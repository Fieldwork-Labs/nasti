# Handoff: seed ownership transfer, SQL and edge functions done

## Goal

Implement the approved plan `docs/plans/2026-11-18-transfer.md`: an organisation permanently gives seed bags (or a weighed part) to another organisation, which receives a new batch with limited provenance. The user asked to create a branch and delegate work to sonnet-class subagents where appropriate. In this session the user scoped the work to plan §6 steps 0–5, then a checkpoint.

## Status

- **Done and committed** on branch `feat/transfer` (from `main`; nothing pushed):
  - `aadc707` docs: the plan and the transfer handoffs, plus the user's IBRA/species/year decision written into the plan
  - `3320cf4` edge functions (plan §3)
  - `e948a32` Migration A (enums) and Migration B (schema, plan §1)
  - `d5c9561` inventory guards, storage RPC and received-bag cleaning (§2.8, §2.10)
  - `1a6283e` lifecycle and provenance RPCs (§2.1–2.7, §2.9)
  - `5af35aa` fix: whole-batch merge and mix rejected collectionless batches explicitly
  - `b5971fe` pgTAP suites, the concurrency recipe, and fixes to existing tests
- **Waiting on the user (plan §6 step 4 checkpoint):** apply the four migrations, regenerate `packages/common/types/database.ts`, and run `pnpm test:db`. Nothing has ever run against a database, so expect first-run failures from typos or wrong expectations.
- **Not started:** web UI (plan §4 and §6 step 6), Vitest tests, in-app verification (§6 step 7).

## Decisions

- **Shared collection facts (user, this session).** The recipient gets the source collection's IBRA region, species and collection year, and nothing else from the collection. Stored as protected columns `batches.source_ibra_code` and `batches.source_collection_year`, alongside `source_collection_code` and `received_transfer_item_id`. Cleaning and onward transfer carry them forward.
- **Mix and combine of received seed:** deferred by the user, so disabled in v1. The UI must disable them with "Seed received from another organisation can't be mixed or combined yet". In SQL, `fn_mix_batches` now raises 'Only batches derived from a collection can be mixed'. `fn_merge_batches` rejects collectionless sources with 'All batches must be derived from the same collection'.
- **Migration layout.** The user said to split only if needed, preferring fewer files. Four files exist: A (enums) and B split three ways so the lifecycle and guards work could be delegated in parallel.
- **Commits per phase**, approved by the user. Don't push.
- **Choices the subagents made, flagged to the user and not yet confirmed:**
  - A combined batch source with no `source_collection_code` uses the batch's own `code` as the collection code; IBRA and year stay NULL.
  - Completion inserts a `batch_custody` row for the received batch. The memory notes say `batch_custody` is redundant, so this may be dropped.
  - `fn_update_batch_storage_record` can't clear notes to NULL, only to `''`.
  - A send to an org that hasn't opted in raises 42501. A non-quality test projects `result` as NULL.
- **Edge emails** link to `${FRONTEND_URL}/settings/transfer-partners`, so the web Transfer partners page must use that route.

## Dead ends

- `deno check` fails on an unrelated `npm:openai` resolution error in `edge-runtime.d.ts`. The edge agent type-checked temporary copies with that import line stripped. Running deno also added `"workspaces"` to the root `package.json` and created `deno.lock`. Both were reverted; don't commit them.
- No SQL parser was available, and a pip install was denied. `dblink` isn't enabled, so concurrency cases are a manual two-`psql` recipe.

## Files

- `docs/plans/2026-11-18-transfer.md`: the spec. §6 is the order of work.
- `supabase/migrations/20261118000001_transfer_enums.sql`: Migration A.
- `supabase/migrations/20261118000002_transfer_schema.sql`: link `kind` and testing-only policies; `accepts_transfers` and its guard trigger; the `ownership_transfer`, `ownership_transfer_item` and `sub_batch_reservation` tables; `is_bag_reserved` and `assert_bag_not_reserved`; the `batches_provenance_guard` trigger (insert only from definer functions, immutable afterwards); the snapshot tables; the redefined `fn_assign_bags_for_testing` and `validate_sub_batch_lineage_edge`.
- `supabase/migrations/20261118000003_transfer_lifecycle.sql`:
  - Public RPCs: `fn_transfer_directory`, `fn_send_bags_for_transfer`, `fn_respond_transfer_link_request`, `fn_cancel_ownership_transfer`, `fn_set_accepts_transfers`, `fn_received_batch_provenance`, `fn_received_batch_storage_history`.
  - UI helpers: `fn_list_transfer_link_requests`, `fn_sub_batch_reservations`, `fn_received_batch_sources`.
  - Internal: `fn_complete_ownership_transfer`, `fn_close_storage_for_transfer`.
- `supabase/migrations/20261118000004_transfer_inventory_guards.sql`: reservation triggers; lock-first ordering in split, merge, mix, clean and storage functions; `fn_update_batch_storage_record(p_storage_id, p_location_id, p_notes)`, which replaces direct `batch_storage` updates (both update policies dropped, UPDATE revoked); the collectionless branch in `fn_clean_sub_batch_without_lineage`.
- `supabase/functions/send_bags_for_transfer/`, `respond_transfer_link_request/`, `_shared/mailgun.ts`: the edge wrappers and the shared Mailgun helper. `send_invitation` and `resend_invitation` now use the helper too.
- `supabase/tests/ownership_transfer.sql` (plan 227), `ownership_transfer_provenance.sql` (plan 70), `supabase/tests/concurrency/ownership_transfer_concurrency.md`.
- Existing tests changed: `storage_relationship_tenancy.sql`, `sub_batch_testing_assignments.sql`, `rls_contracts.sql` (plan 17 → 18).

### RPC return shapes the web UI will consume

- `fn_list_transfer_link_requests()` returns jsonb with these keys:
  - `incoming_requests[{request_id, requesting_org_name, created_at, bags[{transfer_id, weight_grams, species_name, collection_code}]}]`
  - `incoming_request_count`
  - `outgoing_transfers[{transfer_id, recipient_org_name, link_request_id, created_at, notes, items[...]}]`
  - `outgoing_links`, `incoming_links`
- `fn_received_batch_provenance(p_batch_id)` returns jsonb:
  - `{batch_id, species_name, source_collection_code, source_ibra_code, source_ibra_name, source_collection_year}`
  - `chain[{hop, sender_org_name, transferred_at}]`
  - `tests[{type, quality_test_type, statistics, result, tested_at, performed_by_org_name, hop}]`
- `fn_sub_batch_reservations()` returns rows `(sub_batch_id, transfer_id, recipient_org_name)`.
- `fn_received_batch_sources()` returns rows `(batch_id, sender_org_name, received_at)`.
- `fn_cancel_ownership_transfer` returns `{transfer_id, status, link_request_cancelled, already_cancelled}`.
- `fn_set_accepts_transfers` returns `{accepts_transfers, changed, cancelled_request_ids, cancelled_transfer_ids}`.
- `ownership_transfer` has column-level SELECT grants (not on `request_fingerprint`), so `select=*` fails for clients. Name the columns.

## Verification

Nothing has run. After the user applies the migrations:

```bash
pnpm test:db
```

After the web work:

```bash
pnpm --filter=@nasti/web exec vitest run
```

```bash
pnpm --filter=@nasti/web exec tsc -b
```

Tests that depend on implementation details are the first to check on failure:
- Link-isolation tests assume the BEFORE trigger fires before the RLS WITH CHECK.
- Forged-pointer tests disable a trigger.
- Storage-snapshot tests backdate lineage rows by disabling `sub_batch_lineage_reject_rewrite`.

## Next steps

1. When the user reports that migrations are applied and types regenerated, run `pnpm test:db` and fix failures in the migrations or tests. The two new transfer test files are the most likely sources.
2. Run the concurrency recipe in `supabase/tests/concurrency/ownership_transfer_concurrency.md` if the user allows two `psql` sessions, and record which cases ran.
3. Web UI, in plan §6 step 6 order:
   1. Settings toggle via `fn_set_accepts_transfers`. Stop sending `accepts_transfers` in the ordinary org update.
   2. `/settings/transfer-partners` page, with the incoming request count on its nav item.
   3. Basket action Transfer… and route `/inventory/transfer`.
   4. Reserved and received badges.
   5. Switch `useUpdateStorageRecord` (`apps/web/src/hooks/useBatchStorage.ts:376`) to `fn_update_batch_storage_record`.
   6. Owned view for testing orgs (`BatchFiltersContext.tsx:109`), and the `tests!inner` fix in `apps/web/src/hooks/useBatches.ts:193`.
   7. `useCleanSubBatch`, and disable mix and combine for received seed.
   8. Provenance section on batch detail, and the transfer event in `BatchHistory`.
   9. Add `.eq('kind','testing')` in `apps/web/src/hooks/useTestingOrgs.ts`.
   Delegate to sonnet subagents where the parts are independent.
4. Vitest for pure helpers, then verify in the app (plan §6 step 7).

## Open questions

- Keep the combined-batch code fallback and the `batch_custody` insert on completion?
- Should notes be clearable to NULL through `fn_update_batch_storage_record`?

## Standing instructions

- Don't apply DB changes: no `supabase db reset`, push, psql or type regeneration. Write migrations only; the user applies them and regenerates types. Hand-edit `database.ts` only if code won't compile otherwise, and say so.
- Don't run `prettier --write` on TanStack route files while `pnpm dev` runs.
- Code style: `Boolean(x)` not `!!x`, no semicolons in TS, avoid `any`, prefer `const`, Tailwind only. Read "You Might Not Need an Effect" before writing a `useEffect`.
- Commit per phase on `feat/transfer` and end commit messages with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Don't push.
- Don't commit the unrelated untracked handoffs `2026-11-17-1712-port-fieldbook-offline-fixes.md` and `2026-11-18-indexeddb-query-cache.md`.
