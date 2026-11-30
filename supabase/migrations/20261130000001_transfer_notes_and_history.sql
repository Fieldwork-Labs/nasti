-- Ownership transfer: what each side can read back afterwards.
--
-- Additive only: three new read functions, no existing object changes.
--
--   fn_transfer_history          the sender's record of closed transfers, which
--                                outlives the batch the seed came from
--   fn_incoming_transfer_notes   the sender's notes on requests still waiting
--   fn_received_batch_note       the sender's note on a received batch
--
-- Each is SECURITY DEFINER because neither side can read the other's
-- organisation or transfer rows. They return names and the same limited facts
-- as the existing transfer functions.

-- The caller organisation's outgoing transfers that are no longer pending,
-- newest first. Needs the inventory permission, like sending and cancelling.
-- status is completed, declined, cancelled (by the sender) or
-- recipient_stopped_accepting (closed by the recipient opting out).
-- Returns:
--   [ { transfer_id, recipient_org_name, status, created_at, resolved_at,
--       notes, items: [ { sub_batch_id, batch_code, weight_grams,
--                         species_name, collection_code } ] } ]
CREATE OR REPLACE FUNCTION public.fn_transfer_history()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_org_id uuid := public.fn_transfer_resolve_caller('inventory');
  v_history jsonb;
BEGIN
  SELECT COALESCE(
    jsonb_agg(
      jsonb_build_object(
        'transfer_id', ot.id,
        'recipient_org_name', ro.name,
        'status', CASE
          -- Only the recipient opting out lets someone outside the sending
          -- organisation cancel a transfer.
          WHEN ot.status = 'cancelled' AND EXISTS (
            SELECT 1
            FROM public.org_user ou
            WHERE ou.user_id = ot.resolved_by
              AND ou.organisation_id = ot.recipient_org_id
          ) THEN 'recipient_stopped_accepting'
          ELSE ot.status
        END,
        'created_at', ot.created_at,
        'resolved_at', ot.resolved_at,
        'notes', ot.notes,
        'items', COALESCE(
          (
            SELECT jsonb_agg(
              jsonb_build_object(
                'sub_batch_id', oti.sub_batch_id,
                'batch_code', b.code,
                'weight_grams', oti.weight_grams,
                'species_name', f.species_name,
                'collection_code', f.collection_code
              )
              ORDER BY oti.sub_batch_id
            )
            FROM public.ownership_transfer_item oti
            INNER JOIN public.sub_batches sb ON sb.id = oti.sub_batch_id
            INNER JOIN public.batches b ON b.id = sb.batch_id
            CROSS JOIN LATERAL public.fn_transfer_source_facts(sb.batch_id) f
            WHERE oti.transfer_id = ot.id
          ),
          '[]'::jsonb
        )
      )
      ORDER BY COALESCE(ot.resolved_at, ot.created_at) DESC, ot.id
    ),
    '[]'::jsonb
  )
    INTO v_history
  FROM public.ownership_transfer ot
  INNER JOIN public.organisation ro ON ro.id = ot.recipient_org_id
  WHERE ot.sender_org_id = v_org_id
    AND ot.status <> 'pending_link';

  RETURN v_history;
END;
$function$
;

-- Notes on transfers waiting for the caller organisation to accept. Admin only,
-- matching who can see and answer the requests.
CREATE OR REPLACE FUNCTION public.fn_incoming_transfer_notes()
 RETURNS TABLE(transfer_id uuid, notes text)
 LANGUAGE plpgsql
 STABLE
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
#variable_conflict use_column
DECLARE
  v_org_id uuid := public.fn_transfer_resolve_caller('admin');
BEGIN
  RETURN QUERY
  SELECT ot.id, ot.notes
  FROM public.ownership_transfer ot
  WHERE ot.recipient_org_id = v_org_id
    AND ot.status = 'pending_link'
    AND ot.notes IS NOT NULL;
END;
$function$
;

-- The note sent with the transfer that created a received batch, or NULL. Only
-- the direct sender's note: earlier hops' notes were addressed to others.
-- Authorised like fn_received_batch_provenance (P0002 otherwise).
CREATE OR REPLACE FUNCTION public.fn_received_batch_note(p_batch_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_chain uuid[] := public.fn_transfer_authorise_received_batch(p_batch_id);
  v_notes text;
BEGIN
  SELECT ot.notes
    INTO v_notes
  FROM public.ownership_transfer_item oti
  INNER JOIN public.ownership_transfer ot ON ot.id = oti.transfer_id
  WHERE oti.id = v_chain[1];

  RETURN v_notes;
END;
$function$
;

REVOKE ALL ON FUNCTION public.fn_transfer_history() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.fn_incoming_transfer_notes() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.fn_received_batch_note(uuid) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.fn_transfer_history() TO authenticated;
GRANT EXECUTE ON FUNCTION public.fn_incoming_transfer_notes() TO authenticated;
GRANT EXECUTE ON FUNCTION public.fn_received_batch_note(uuid) TO authenticated;
