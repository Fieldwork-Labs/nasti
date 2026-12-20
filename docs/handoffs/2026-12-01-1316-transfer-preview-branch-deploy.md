# Handoff: transfer preview branch deploy

## Goal

Deploy the transfer feature (`feat/transfer`) as a Supabase preview branch. It is a preview only, and PowerSync will never connect to it.

## Status

- **Done:** the first error (`role "powersync_role" does not exist`, SQLSTATE 42704) is fixed. A guard that creates `powersync_role NOLOGIN` if missing is in `supabase/migrations/20260602000000_powersync.sql`, committed as `6a30921 chore: fix powersync role` and pushed.
- **Diagnosed, waiting on the user:** the second error, `duplicate key value violates unique constraint "buckets_pkey"` (`Key (id)=(species-profile-photos) already exists`). I told the user to delete and recreate the `transfers` preview branch. No result reported yet.
- **Not started:** making the bucket inserts safe to re-run. Offered, not accepted.
- **Not verified:** no clean end-to-end migration run on a preview branch has happened, so later migrations may still fail.

## Findings

Branch logs (UTC) on 2026-12-01:

1. 10:30:11: first run created the `species-profile-photos` bucket and its policy.
2. 10:30:13: same run failed at `20260602000000_powersync.sql` on the missing role.
3. 11:22:08 onwards: migrations replayed from the start and hit `buckets_pkey` (again at 11:22:41).

At the time of checking, the branch recorded migrations only up to `20260105000000`, had no `powersync_role`, had only the `species-profile-photos` bucket, and had only the `allow_org_access` and `allow_org_access_scouting_notes_photos` storage policies. Inference, not confirmed: the database was reset between runs, which clears tables, migration history and dependent policies but leaves `storage.buckets` rows.

## Decisions

- Don't skip the powersync migration. Supabase has no per-branch skip for one migration, and `20260706000000_personnel.sql` and `20260911000005_permissions_rls_and_integrations.sql` also grant to `powersync_role`.
- Use a `NOLOGIN` placeholder role in the existing migration. Production already recorded that version, so it won't re-run. Locally `supabase/roles.sql` creates the role first, so the guard does nothing.
- Don't run `supabase db push --include-roles` against hosted databases: `roles.sql` creates a `LOGIN REPLICATION BYPASSRLS` role with password `powersync`.
- The user had commented out the powersync migration; they restored it with `git restore --staged --worktree`.

## Files

- `supabase/migrations/20260602000000_powersync.sql`: has the role guard, grants and the `powersync` publication. Its header comment does not yet say that a new real environment needs `ALTER ROLE powersync_role WITH LOGIN REPLICATION BYPASSRLS PASSWORD '…'`.
- `supabase/migrations/20260105000001_create_species_photos_bucket.sql`: the failing bucket insert.
- `supabase/migrations/20260618000000_create_audio_tables.sql` (about line 210): `collection-audio` bucket insert and policy, same re-run risk.
- `supabase/migrations/20260911000005_permissions_rls_and_integrations.sql` (about line 22): `batch-cleaning-photos` bucket insert, same risk.
- `supabase/roles.sql`: local-only role creation.

## Verification

Supabase identifiers:

- Production project `NASTI`: `kcnbphxvnqcskppjyqtf`.
- Preview branch `transfers`: project ref `tcdmbvicdmzxbczovoot`, git branch `feat/transfer`, last seen status `MIGRATIONS_FAILED`. Recreating it changes the ref.

Check state with the Supabase MCP `list_branches` on the production project, then read-only `execute_sql` / `query_logs` on the branch ref (`supabase_migrations.schema_migrations`, `storage.buckets`, `postgres_logs`).

## Next steps

1. Run `list_branches` for `kcnbphxvnqcskppjyqtf` to see whether `transfers` was recreated and what its status is.
2. If it failed again, read the new ref's `postgres_logs` for the failing migration.
3. If the user wants it, add `ON CONFLICT (id) DO NOTHING` to the three bucket inserts. Note this does not cover `CREATE POLICY` statements that might survive a reset.
4. After a successful run, remind the user to update preview environment variables with the new ref and keys, and re-add any edge function secrets set by hand on the old branch.

## Open questions

- Should the bucket inserts be made safe to re-run?

## Standing instructions

- Don't apply database changes (no `db reset`, `db push`, `psql`, or gen-types regen). The user reviews and applies migrations. Only read-only queries were run here, and nothing on any database was changed.
