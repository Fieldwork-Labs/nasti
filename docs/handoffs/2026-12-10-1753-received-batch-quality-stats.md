# Handoff: quality stats for received batches

## Goal
Seed batches received from another organisation should show the same "Latest Quality Statistics" block as the originator's inventory view, using the same component.

## Status
- Done: code change made, `tsc --noEmit` and ESLint clean (run from `apps/web`).
- Not done: not verified in the running app; not committed (branch `feat/transfer`, change is uncommitted).

## Decisions
- Client-side fix, no DB change. Reason: the user reviews and applies migrations themselves (see memory: no `db reset`/push/psql/type regen). Alternative left open: change the `active_batches` view to fall back to the transfer snapshot.
- Reuse the existing `LatestQualityStatistics` component rather than building a new one, so the two views can't drift.
- Source of data: most recent `type === "quality"` test with statistics in `useReceivedBatchProvenance(batchId).tests` (full statistics jsonb is projected by the provenance function in `supabase/migrations/20261118000003_transfer_lifecycle.sql`).
- If TSW (`tpsu`) or PLS is missing from the snapshot, the block is hidden; other missing fields default to 0.

## Cause
`active_batches.latest_quality_statistics` reads only the batch's own tests (and split-parent/merge inheritance). A received batch is created by the transfer with no tests, so the field is null; its results exist only in the provenance snapshot.

## Files
- `apps/web/src/routes/_private/inventory/-components/BatchTableRow/Common/index.tsx` — `BatchExpandedDetails` now renders `LatestQualityStatistics` when the view has stats, otherwise `ReceivedLatestQualityStatistics` (new, plus `...Content` and `isNumber`); import of `useReceivedBatchProvenance` added.
- `apps/web/src/components/transfers/BatchProvenance.tsx` — existing provenance panel, shows "Tests before transfer" (unchanged).
- `apps/web/src/hooks/useTransfers.ts` — `ProvenanceTest`, `useReceivedBatchSources`, `useReceivedBatchProvenance`.

## Verification
- `cd apps/web && npx tsc --noEmit -p .` — passes.
- `npx eslint src/routes/_private/inventory/-components/BatchTableRow/Common/index.tsx` — passes.
- Manual: expand a received batch row in Inventory; should show Latest Quality Statistics (TSW, PLS, PSU Number, PLS Number). Note root `.env.local` points web at a tunnel (override to 127.0.0.1 before signing in) and local edge functions need `supabase functions serve`.

## Next steps
1. Verify in the app with a received batch that has a quality test in its snapshot.
2. Decide on the "Tested" status badge (`BatchStatusField` in the same file uses `latest_quality_statistics`, so received batches don't get it); extend if wanted.
3. Commit when the user asks (unrelated modified files exist in the tree: workflows, package.json, pnpm files — don't include them).

## Open questions
- Should the "Tested" badge also appear on received batches?
- Prefer a DB-view fallback over the client-side one?
