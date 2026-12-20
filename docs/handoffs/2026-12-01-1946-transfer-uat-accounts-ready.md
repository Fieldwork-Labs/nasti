# Handoff: UAT accounts on the `transfers` preview branch

## Goal

The user deployed the Supabase preview branch as a testing environment for the new transfer features and asked for UAT users and organisations: two general organisations and one testing organisation, each with a user who owns and administers it. That request is done. UAT itself is the user's next activity.

## Status

Finished:

- Connected to the preview branch and confirmed read and write access (role `postgres`).
- Created three users and three organisations by SQL (`auth.users`, `auth.identities`, `public.organisation`, `public.org_user`). Each user is Admin and `owner_id`.

| Organisation | `is_testing_provider` | Login email |
|---|---|---|
| UAT General A | false | `uat-general-a@example.com` |
| UAT General B | false | `uat-general-b@example.com` |
| UAT Testing Lab | true | `uat-testing@example.com` |

- Passwords are in `uat-credentials.local` at the repo root (git-ignored by `*.local`), and the file was sent to the user.

State of the new data:

- `accepts_transfers` is false on all three, left that way so the opt-in step can be tested.
- No inventory, bags or organisation links were created.
- Pre-existing seed accounts `chid@test.com` ("Chid's Org") and `chid.inventory@test.com` ("Chid's Testing Provider") were left unchanged.

Not done: nobody has signed in to the app as any of the new users.

## Decisions

- Inserted directly by SQL rather than through sign-up or invitations. `@example.com` addresses receive no mail, so password reset will not work for them.
- Passwords were recorded in a file rather than repeated in chat. The user said it does not matter if these throwaway passwords end up in logs, as no real data will be stored.

## Dead ends

- `get_project` on `tcdmbvicdmzxbczovoot` returns "Project not found". It is a branch ref: find it with `list_branches` on the parent; `execute_sql` against the ref works.
- Simulating a user in SQL with only `sub` and `role` claims gives null from `get_user_organisation_id()` and `has_org_permission()`. Both read `app_metadata` from the JWT, so build the claims with `public.custom_access_token_hook(...)` first.

## Files

- `uat-credentials.local`: the three logins and passwords.
- `supabase/setup_uat_testing_organisations.sql`: older local-only UAT setup; shows the auth row shape. Not run this session.
- `supabase/config.toml`: `[auth.hook.custom_access_token]` is enabled here.
- `docs/handoffs/2026-12-01-1316-transfer-preview-branch-deploy.md`: earlier deploy work. Its `MIGRATIONS_FAILED` status is out of date.

## Verification

Identifiers:

- Production project `NASTI`: `kcnbphxvnqcskppjyqtf`.
- Preview branch `transfers`: ref `tcdmbvicdmzxbczovoot`, git branch `feat/transfer`. Recreating the branch changes the ref and loses these accounts.

Last results (2026-12-01):

- `list_branches`: `FUNCTIONS_DEPLOYED`, preview project `ACTIVE_HEALTHY`.
- 48 recorded migrations, latest `20261130000001`.
- All three: password hash matches, email confirmed, email identity and `person` row present.
- With hook-generated claims: each resolves to its own organisation as Admin, with `inventory` and `collections` true.
- Unverified: that the access token hook is enabled in the preview branch's auth config.

## Next steps

1. Wait for the user's UAT findings. If a login succeeds but shows no organisation, check that the custom access token hook is enabled on the preview branch.
2. Before a transfer can be tested, the receiving organisation needs "Accept seed transfers" switched on in its organisation details, and the sending organisation (General A or B) needs some bags. Neither has been asked for as setup.

## Open questions

- Does the user want sample inventory seeded for UAT?
