-- A cleaning describes the material it started from, and a collection can
-- list several types (seed, capsules/pods/fruit, branches/stems). The cleaning
-- record held only one, so cleaning a multi-type collection lost the rest.
-- batch_cleaning.material_type becomes text[] and the cleaning RPCs take an
-- array. Existing rows become one-element arrays. Output rows
-- (batch_cleaning_output.material_type) stay single-valued.
--
-- The function bodies are the current definitions, unchanged except for the
-- p_material_type parameter type:
--   fn_clean_sub_batch_without_lineage, fn_clean_sub_batch, fn_clean_batch:
--     20261118000004_transfer_inventory_guards.sql
--   fn_update_batch_cleaning: 20260911000003_inventory_operations_and_lineage.sql

ALTER TABLE public.batch_cleaning
  DROP CONSTRAINT IF EXISTS batch_cleaning_material_type_check;

ALTER TABLE public.batch_cleaning
  ALTER COLUMN material_type TYPE text[]
  USING CASE WHEN material_type IS NULL THEN NULL ELSE ARRAY[material_type] END;

ALTER TABLE public.batch_cleaning
  ADD CONSTRAINT batch_cleaning_material_type_check
  CHECK (material_type <@ ARRAY['seed', 'capsules_pods_fruit', 'branches_stems']::text[]);

-- The text signatures would otherwise stay behind as overloads.
DROP FUNCTION public.fn_clean_sub_batch(uuid, interval, text, text, text, boolean, text, uuid[], jsonb);
DROP FUNCTION public.fn_clean_sub_batch_without_lineage(uuid, interval, text, text, text, boolean, text, uuid[], jsonb);
DROP FUNCTION public.fn_clean_batch(uuid, interval, text, text, text, boolean, text, uuid[], jsonb);
DROP FUNCTION public.fn_update_batch_cleaning(uuid, interval, text, text, text, text, uuid[]);

CREATE OR REPLACE FUNCTION public.fn_clean_sub_batch_without_lineage(p_sub_batch_id uuid, p_duration interval DEFAULT NULL::interval, p_material_type text[] DEFAULT NULL::text[], p_material_subtype text DEFAULT NULL::text, p_material_notes text DEFAULT NULL::text, p_is_cleaned boolean DEFAULT false, p_cleaning_notes text DEFAULT NULL::text, p_worker_ids uuid[] DEFAULT '{}'::uuid[], p_outputs jsonb DEFAULT '[]'::jsonb)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_cleaning_id UUID;
  v_output_batch_id UUID;
  v_batch_id UUID;
  v_collection_id UUID;
  v_collection_code TEXT;
  v_input_code TEXT;
  v_input_species_id UUID;
  v_source_collection_code TEXT;
  v_source_ibra_code TEXT;
  v_source_collection_year SMALLINT;
  v_base_code TEXT;
  v_code_pattern TEXT;
  v_output_species_id UUID;
  v_organisation_id UUID;
  v_sub_batch_weight NUMERIC;
  v_effective_weight NUMERIC;
  v_output JSONB;
  v_quality TEXT;
  v_out_material_type TEXT;
  v_out_weight NUMERIC;
  v_increment INTEGER;
  v_batch_code TEXT;
  v_org_count INTEGER;
BEGIN
  IF p_is_cleaned AND p_duration IS NULL THEN
    RAISE EXCEPTION 'Cleaning duration is required';
  END IF;

  -- Lock the bag before reading its eligibility or weight, so a transfer
  -- completing concurrently cannot move the seed after it was read here.
  PERFORM 1
  FROM sub_batches sb
  WHERE sb.id = p_sub_batch_id
  FOR UPDATE;

  SELECT sb.batch_id, sb.weight_grams, b.collection_id, b.organisation_id,
    b.code, b.species_id,
    b.source_collection_code, b.source_ibra_code, b.source_collection_year
  INTO v_batch_id, v_sub_batch_weight, v_collection_id, v_organisation_id,
    v_input_code, v_input_species_id,
    v_source_collection_code, v_source_ibra_code, v_source_collection_year
  FROM sub_batches sb
  JOIN batches b ON b.id = sb.batch_id
  WHERE sb.id = p_sub_batch_id;

  IF v_batch_id IS NULL THEN
    RAISE EXCEPTION 'Sub-batch not found';
  END IF;

  -- Cleaning consumes the bag entirely, so the gate is bag custody, not batch
  -- ownership: the owner of the parent batch has no business cleaning a bag
  -- that is currently in someone else's hands.
  IF NOT is_current_bag_custodian(auth.uid(), p_sub_batch_id) THEN
    RAISE EXCEPTION 'Permission denied: not the current holder of this bag';
  END IF;

  -- A bag reserved for a pending transfer cannot be cleaned.
  PERFORM public.assert_bag_not_reserved(p_sub_batch_id);

  -- Reject rather than resolve. An open assignment is a physical fact about
  -- seed a Testing organisation is holding; consuming the bag would leave that
  -- assignment pointing at material that no longer exists. The software must
  -- not close it unilaterally, and must not move it to a successor bag.
  IF EXISTS (
    SELECT 1
    FROM batch_testing_assignment bta
    WHERE bta.sub_batch_id = p_sub_batch_id
      AND bta.closed_at IS NULL
  ) THEN
    RAISE EXCEPTION 'Cannot clean a bag with an active testing assignment';
  END IF;

  v_effective_weight := v_sub_batch_weight + COALESCE(
    (SELECT SUM(wa.weight_grams)
     FROM batch_weight_adjustments wa
     WHERE wa.sub_batch_id = p_sub_batch_id),
    0
  );

  IF v_effective_weight <= 0 THEN
    RAISE EXCEPTION 'Sub-batch has no weight remaining';
  END IF;

  IF jsonb_array_length(p_outputs) = 0 THEN
    RAISE EXCEPTION 'At least one output is required';
  END IF;

  IF NOT p_is_cleaned THEN
    SELECT COUNT(*)
    INTO v_org_count
    FROM jsonb_array_elements(p_outputs) AS o
    WHERE o->>'quality' != 'ORG';

    IF v_org_count > 0 THEN
      RAISE EXCEPTION 'When not cleaned, only ORG quality output is allowed';
    END IF;
  END IF;

  -- A batch with a collection is numbered from the collection code. One
  -- without (a received, combined or mixed batch) is numbered from its own code
  -- and its outputs carry its species, as fn_clean_batch does.
  IF v_collection_id IS NULL AND (v_input_species_id IS NULL OR v_input_code IS NULL) THEN
    RAISE EXCEPTION 'Parent batch has no collection';
  END IF;

  IF v_collection_id IS NOT NULL THEN
    SELECT code INTO v_base_code
    FROM "collection"
    WHERE id = v_collection_id;

    IF v_base_code IS NULL THEN
      RAISE EXCEPTION 'Collection not found or has no code';
    END IF;
  ELSE
    v_base_code := v_input_code;
    v_output_species_id := v_input_species_id;
  END IF;

  v_code_pattern := regexp_replace(v_base_code, '[.*+?^${}()|[\]\\]', '\\\&', 'g');

  INSERT INTO batch_cleaning (
    input_batch_id, input_sub_batch_id, material_type, material_subtype,
    material_notes, is_cleaned, cleaning_notes,
    worker_ids, duration, created_by, organisation_id
  ) VALUES (
    v_batch_id, p_sub_batch_id, p_material_type, p_material_subtype,
    p_material_notes, p_is_cleaned, p_cleaning_notes,
    COALESCE(p_worker_ids, '{}'::UUID[]), p_duration,
    auth.uid(), v_organisation_id
  )
  RETURNING id INTO v_cleaning_id;

  FOR v_output IN SELECT * FROM jsonb_array_elements(p_outputs)
  LOOP
    v_quality := v_output->>'quality';
    v_out_material_type := v_output->>'material_type';
    v_out_weight := (v_output->>'weight_grams')::NUMERIC;

    SELECT COALESCE(MAX(
      CASE
        WHEN code ~ ('^' || v_code_pattern || '-' || v_quality || '-[0-9]+$')
        THEN CAST(SUBSTRING(code FROM '[0-9]+$') AS INTEGER)
        ELSE 0
      END
    ), 0) + 1
    INTO v_increment
    FROM batches
    WHERE (v_collection_id IS NOT NULL AND collection_id = v_collection_id)
       OR (v_collection_id IS NULL AND collection_id IS NULL AND organisation_id = v_organisation_id);

    v_batch_code := v_base_code || '-' || v_quality || '-' || v_increment::TEXT;

    -- The provenance columns are copied in the INSERT: batches_provenance_guard
    -- rejects later updates, and rejects non-NULL values on insert unless the
    -- caller is the definer owner (this function is SECURITY DEFINER). For a
    -- batch with a collection they are NULL and stay NULL. Outputs get no
    -- received_transfer_item_id: that belongs to the original receipt.
    INSERT INTO batches (
      collection_id, species_id, code, weight_grams, organisation_id,
      source_collection_code, source_ibra_code, source_collection_year
    ) VALUES (
      v_collection_id, v_output_species_id, v_batch_code, v_out_weight, v_organisation_id,
      v_source_collection_code, v_source_ibra_code, v_source_collection_year
    )
    RETURNING id INTO v_output_batch_id;

    INSERT INTO batch_custody (batch_id, organisation_id, notes)
    VALUES (
      v_output_batch_id,
      v_organisation_id,
      'Batch created via sub-batch cleaning'
    );

    INSERT INTO batch_cleaning_output (
      cleaning_id, output_batch_id, quality, material_type, weight_grams
    ) VALUES (
      v_cleaning_id, v_output_batch_id, v_quality, v_out_material_type, v_out_weight
    );

    INSERT INTO sub_batches (batch_id, weight_grams, notes)
    VALUES (v_output_batch_id, v_out_weight, 'Initial sub-batch from cleaning');
  END LOOP;

  INSERT INTO batch_weight_adjustments (
    sub_batch_id, weight_grams, reason, created_by
  ) VALUES (
    p_sub_batch_id,
    -v_effective_weight,
    'Sub-batch cleaned. Fully consumed.',
    auth.uid()
  );

  RETURN v_cleaning_id;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.fn_clean_sub_batch(p_sub_batch_id uuid, p_duration interval DEFAULT NULL::interval, p_material_type text[] DEFAULT NULL::text[], p_material_subtype text DEFAULT NULL::text, p_material_notes text DEFAULT NULL::text, p_is_cleaned boolean DEFAULT false, p_cleaning_notes text DEFAULT NULL::text, p_worker_ids uuid[] DEFAULT '{}'::uuid[], p_outputs jsonb DEFAULT '[]'::jsonb)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_cleaning_id UUID;
  v_prior_adjustment_ids UUID[];
  v_classified_count INTEGER;
BEGIN
  -- Lock the bag before snapshotting its adjustments (see the inner function,
  -- which also refuses a reserved bag).
  PERFORM 1
  FROM public.sub_batches sb
  WHERE sb.id = p_sub_batch_id
  FOR UPDATE;

  SELECT COALESCE(array_agg(adjustment.id), '{}'::UUID[])
  INTO v_prior_adjustment_ids
  FROM public.batch_weight_adjustments adjustment
  WHERE adjustment.sub_batch_id = p_sub_batch_id;

  v_cleaning_id := public.fn_clean_sub_batch_without_lineage(
    p_sub_batch_id,
    p_duration,
    p_material_type,
    p_material_subtype,
    p_material_notes,
    p_is_cleaned,
    p_cleaning_notes,
    p_worker_ids,
    p_outputs
  );

  INSERT INTO public.sub_batch_lineage (
    source_sub_batch_id,
    derived_sub_batch_id,
    operation_kind,
    operation_id,
    created_by
  )
  SELECT
    p_sub_batch_id,
    output_bag.id,
    'cleaning',
    v_cleaning_id,
    auth.uid()
  FROM public.batch_cleaning_output output
  INNER JOIN public.sub_batches output_bag
    ON output_bag.batch_id = output.output_batch_id
  WHERE output.cleaning_id = v_cleaning_id;

  UPDATE public.batch_weight_adjustments adjustment
  SET
    kind = 'cleaning',
    lineage_operation_id = v_cleaning_id
  WHERE adjustment.sub_batch_id = p_sub_batch_id
    AND adjustment.id <> ALL (v_prior_adjustment_ids);

  GET DIAGNOSTICS v_classified_count = ROW_COUNT;
  IF v_classified_count != 1 THEN
    RAISE EXCEPTION 'Sub-batch cleaning must create one source adjustment';
  END IF;

  RETURN v_cleaning_id;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.fn_clean_batch(p_input_batch_id uuid, p_duration interval DEFAULT NULL::interval, p_material_type text[] DEFAULT NULL::text[], p_material_subtype text DEFAULT NULL::text, p_material_notes text DEFAULT NULL::text, p_is_cleaned boolean DEFAULT false, p_cleaning_notes text DEFAULT NULL::text, p_worker_ids uuid[] DEFAULT '{}'::uuid[], p_outputs jsonb DEFAULT '[]'::jsonb)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_cleaning_id UUID;
  v_output_batch_id UUID;
  v_collection_id UUID;
  v_input_code TEXT;
  v_input_species_id UUID;
  v_source_collection_code TEXT;
  v_source_ibra_code TEXT;
  v_source_collection_year SMALLINT;
  v_base_code TEXT;
  v_code_pattern TEXT;
  v_output_species_id UUID;
  v_organisation_id UUID;
  v_sub_batch_count INTEGER;
  v_output JSONB;
  v_quality TEXT;
  v_out_material_type TEXT;
  v_out_weight NUMERIC;
  v_increment INTEGER;
  v_batch_code TEXT;
  v_org_count INTEGER;
BEGIN
  IF p_is_cleaned AND p_duration IS NULL THEN
    RAISE EXCEPTION 'Cleaning duration is required';
  END IF;

  SELECT b.collection_id, b.organisation_id, b.code, b.species_id,
    b.source_collection_code, b.source_ibra_code, b.source_collection_year
  INTO v_collection_id, v_organisation_id, v_input_code, v_input_species_id,
    v_source_collection_code, v_source_ibra_code, v_source_collection_year
  FROM batches b
  WHERE b.id = p_input_batch_id;

  IF v_organisation_id IS NULL THEN
    RAISE EXCEPTION 'Input batch not found';
  END IF;

  IF v_collection_id IS NULL AND (v_input_species_id IS NULL OR v_input_code IS NULL) THEN
    RAISE EXCEPTION 'Input batch has no collection';
  END IF;

  IF NOT is_current_custodian(auth.uid(), p_input_batch_id) THEN
    RAISE EXCEPTION 'Permission denied: not current custodian of batch';
  END IF;

  SELECT COUNT(*) INTO v_sub_batch_count
  FROM sub_batches WHERE batch_id = p_input_batch_id;

  IF v_sub_batch_count > 0 THEN
    RAISE EXCEPTION 'Cannot clean a batch that already has sub-batches. Use fn_clean_sub_batch instead.';
  END IF;

  IF jsonb_array_length(p_outputs) = 0 THEN
    RAISE EXCEPTION 'At least one output is required';
  END IF;

  IF NOT p_is_cleaned THEN
    SELECT COUNT(*)
    INTO v_org_count
    FROM jsonb_array_elements(p_outputs) AS o
    WHERE o->>'quality' != 'ORG';

    IF v_org_count > 0 THEN
      RAISE EXCEPTION 'When not cleaned, only ORG quality output is allowed';
    END IF;
  END IF;

  IF v_collection_id IS NOT NULL THEN
    SELECT code INTO v_base_code
    FROM "collection"
    WHERE id = v_collection_id;

    IF v_base_code IS NULL THEN
      RAISE EXCEPTION 'Collection not found or has no code';
    END IF;
  ELSE
    v_base_code := v_input_code;
    v_output_species_id := v_input_species_id;
  END IF;

  v_code_pattern := regexp_replace(v_base_code, '[.*+?^${}()|[\]\\]', '\\\&', 'g');

  INSERT INTO batch_cleaning (
    input_batch_id, material_type, material_subtype,
    material_notes, is_cleaned, cleaning_notes,
    worker_ids, duration, created_by, organisation_id
  ) VALUES (
    p_input_batch_id, p_material_type, p_material_subtype,
    p_material_notes, p_is_cleaned, p_cleaning_notes,
    COALESCE(p_worker_ids, '{}'::UUID[]), p_duration,
    auth.uid(), v_organisation_id
  )
  RETURNING id INTO v_cleaning_id;

  FOR v_output IN SELECT * FROM jsonb_array_elements(p_outputs)
  LOOP
    v_quality := v_output->>'quality';
    v_out_material_type := v_output->>'material_type';
    v_out_weight := (v_output->>'weight_grams')::NUMERIC;

    SELECT COALESCE(MAX(
      CASE
        WHEN code ~ ('^' || v_code_pattern || '-' || v_quality || '-[0-9]+$')
        THEN CAST(SUBSTRING(code FROM '[0-9]+$') AS INTEGER)
        ELSE 0
      END
    ), 0) + 1
    INTO v_increment
    FROM batches
    WHERE (v_collection_id IS NOT NULL AND collection_id = v_collection_id)
       OR (v_collection_id IS NULL AND collection_id IS NULL AND organisation_id = v_organisation_id);

    v_batch_code := v_base_code || '-' || v_quality || '-' || v_increment::TEXT;

    -- The provenance columns are copied in the INSERT: batches_provenance_guard
    -- rejects later updates, and rejects non-NULL values on insert unless the
    -- caller is the definer owner (this function is SECURITY DEFINER). For a
    -- batch with a collection they are NULL and stay NULL.
    INSERT INTO batches (
      collection_id, species_id, code, weight_grams, organisation_id,
      source_collection_code, source_ibra_code, source_collection_year
    ) VALUES (
      v_collection_id, v_output_species_id, v_batch_code, v_out_weight, v_organisation_id,
      v_source_collection_code, v_source_ibra_code, v_source_collection_year
    )
    RETURNING id INTO v_output_batch_id;

    INSERT INTO batch_custody (batch_id, organisation_id, notes)
    VALUES (v_output_batch_id, v_organisation_id, 'Batch created via cleaning');

    INSERT INTO batch_cleaning_output (
      cleaning_id, output_batch_id, quality, material_type, weight_grams
    ) VALUES (
      v_cleaning_id, v_output_batch_id, v_quality, v_out_material_type, v_out_weight
    );

    INSERT INTO sub_batches (batch_id, weight_grams, notes)
    VALUES (v_output_batch_id, v_out_weight, 'Initial sub-batch from cleaning');
  END LOOP;

  RETURN v_cleaning_id;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.fn_update_batch_cleaning(p_cleaning_id uuid, p_duration interval DEFAULT NULL::interval, p_material_type text[] DEFAULT NULL::text[], p_material_subtype text DEFAULT NULL::text, p_material_notes text DEFAULT NULL::text, p_cleaning_notes text DEFAULT NULL::text, p_worker_ids uuid[] DEFAULT '{}'::uuid[])
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_is_cleaned BOOLEAN;
  v_organisation_id UUID;
BEGIN
  SELECT bc.is_cleaned, bc.organisation_id
  INTO v_is_cleaned, v_organisation_id
  FROM batch_cleaning bc
  WHERE bc.id = p_cleaning_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Cleaning record not found';
  END IF;

  IF v_organisation_id IS DISTINCT FROM get_user_organisation_id() THEN
    RAISE EXCEPTION 'Permission denied: cleaning record belongs to another organisation';
  END IF;

  IF v_is_cleaned AND p_duration IS NULL THEN
    RAISE EXCEPTION 'Cleaning duration is required';
  END IF;

  UPDATE batch_cleaning
  SET
    material_type = p_material_type,
    material_subtype = CASE
      WHEN p_material_type IS NULL THEN NULL
      ELSE p_material_subtype
    END,
    material_notes = p_material_notes,
    cleaning_notes = p_cleaning_notes,
    worker_ids = COALESCE(p_worker_ids, '{}'::UUID[]),
    duration = p_duration
  WHERE id = p_cleaning_id;

  RETURN p_cleaning_id;
END;
$function$
;

-- Restate the grants, as the original signatures had them: a function created
-- here starts out executable by PUBLIC, anon and authenticated.
REVOKE ALL ON FUNCTION public.fn_clean_sub_batch_without_lineage(uuid, interval, text[], text, text, boolean, text, uuid[], jsonb) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.fn_clean_sub_batch(uuid, interval, text[], text, text, boolean, text, uuid[], jsonb) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.fn_update_batch_cleaning(uuid, interval, text[], text, text, text, uuid[]) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.fn_clean_batch(uuid, interval, text[], text, text, boolean, text, uuid[], jsonb) FROM PUBLIC, anon;
