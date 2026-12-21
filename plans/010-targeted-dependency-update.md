# Plan 010: Targeted dependency update (post pnpm 12 migration)

> **Status: IN PROGRESS. Phases 0–2 done, Phase 3 code done but awaiting
> device smoke test, Phase 4 partly done, Phase 5 started: vitest 4 and zod 4 done (2026-12-21), rest TODO.** Written 2026-12-10 after the pnpm 8 → 12
> migration. Do not execute as one change: land each phase as its own PR so a
> regression is easy to bisect.

## Measured baseline (2026-12-21, Phase 0)

The audit numbers in "Context" below predate the final pnpm 12 migration PR
(#39), which re-resolved the lockfile. Re-measured on `main` at `1e135fa`:

| Check | Baseline | After Phase 1 |
| --- | --- | --- |
| `pnpm audit` | 39 (4 critical, 25 high, 9 moderate, 1 low) | 38 (4 critical, 25 high, 8 moderate, 1 low) |
| `pnpm audit --prod` | 9 (2 critical, 1 high, 5 moderate, 1 low) | 8 (2 critical, 1 high, 4 moderate, 1 low) |
| `pnpm build` | **fails**: 10 TS errors in web, 4 in mobile (pre-existing) | unchanged |
| `pnpm lint` | **fails**: web 142 errors, mobile 39,424 errors | unchanged |
| `pnpm test` | pass: web 65, mobile 229 | unchanged |

Remaining criticals: `@capacitor/android` + `@capacitor/ios` (Phase 3) and
`tinypool` via `vitest` 3.1 (take 3.2.6+). The one `--prod` high is `zod` 3.x.
Build and lint were already red before this plan, so "no worse than baseline"
is the pass bar until they are fixed separately. A build rewrites the committed
`routeTree.gen.ts` files; revert them (`git checkout`) rather than committing.

### Phase 1 outcome

- Removed `ts-jest` from web and mobile (no Jest config or references existed).
- `lodash` already resolves to 4.18.1 (patched), so no change was needed.
- Moved `fake-indexeddb` and `@testing-library/react` to mobile
  `devDependencies` (only vitest setup files and tests import them).
  `vitest-localstorage-mock` was already a devDependency in mobile.
- Kept the `pnpm.overrides` for pbkdf2 / tar-fs as a floor.
- `apps/pwa` has no `package.json`; it is a stale leftover directory.

### Phase 2 outcome

Most of the Phase 2 list had already landed in #39 (`supabase-js`, `mapbox-gl`,
Radix, `@turf`, `zod` stays 3.x, etc. are all current in range). What was left:

> **Update (21 Dec):** those #39 bumps were accidental (the lockfile was
> regenerated while fixing a merge conflict) and broke `tsc` in web and mobile,
> so #45 restored the pre-#39 versions. They are not in this PR any more, and
> still need doing as a separate change with the type fixes they require.
> This PR now moves only the packages listed below, plus the two
> `@tanstack/query-*-storage-persister` packages to 5.108.9 so there is a
> single `@tanstack/query-core`.

- `@tanstack/react-query` and `react-query-persist-client` 5.100.14 → 5.108.9
  across web, mobile and `@nasti/common`. This also removes a duplicate copy
  that `@powersync/tanstack-react-query` had pulled in.
- `@aparajita/capacitor-secure-storage` 8.0.0 → 8.0.1.
- `cmdk` 1.0.0 → 1.1.1 (`@nasti/ui`).
- `zustand` 5.0.0-rc.2 → 5.1.0 (off the release candidate).

Audit unchanged (38 / 8 prod). Build TS errors in web 10 → 8 (two existing
errors cleared, none added); mobile 4. Lint and tests unchanged (web 65,
mobile 229 pass). `vite-plugin-node-polyfills` was left for Phase 4.

## Status

- **Priority**: P1 (Phase 1–2), P2 (Phase 3–5)
- **Effort**: M overall; each phase S–M
- **Risk**: LOW → HIGH by phase (see each phase)
- **Depends on**: pnpm 12 migration PR merged (lockfile v9, `allowBuilds`,
  overrides in `pnpm-workspace.yaml`)
- **Category**: security, maintenance

### Phase 3 outcome (code only; device smoke test still required)

- Capacitor 8 set aligned on the latest 8.x: `core`, `cli`, `android`, `ios`
  8.4.0 → 8.7.1; `camera` → 8.2.8; `geolocation` → 8.2.6; `status-bar` → 8.0.4.
  `action-sheet`, `sqlite` and `audio-recorder` were already on their latest 8.x.
- Ran `cap update` (not `cap sync`: the mobile build is red on baseline TS
  errors, so there is no fresh web build to copy). Only generated native files
  changed: `capacitor.settings.gradle`, `CapApp-SPM/Package.swift`,
  `Package.resolved`.
- Audit: 38 → 14 overall, 8 → 6 with `--prod`. Both prod criticals
  (`@capacitor/android`, `@capacitor/ios`) are cleared. Remaining 2 criticals
  are dev-only `tinypool` via vitest.
- Verified: JS build/lint/tests unchanged from Phase 2; Android debug sources
  compile (`gradlew :app:compileDebugJavaWithJavac`, using Android Studio's JBR
  and the SDK in `~/Library/Android/sdk`).
- **Not verified:** the iOS build (xcodebuild stalled resolving Swift packages and
  was stopped) and every item in the device smoke test (login/secure storage,
  photo capture, geolocation, audio recording, offline sync).
- **Watch on iOS:** `Package.resolved` now pins `ion-ios-camera` 1.0.4 → 2.0.2
  and `ion-ios-geolocation` 2.1.1 → 3.0.0 (major bumps pulled in under the
  Capacitor camera/geolocation plugins). Test camera and location on a device.

### Phase 4 outcome (partial, by design)

Most named Phase 4 packages were already current (`tailwindcss`/`@tailwindcss/*`,
`posthog-js`, `turbo`, `wrangler`, `@cloudflare/workers-types` in range), so only
what the audit and `pnpm outdated` still showed was taken:

- `vite-plugin-pwa` 0.21.2 → 2.0.0 and `@vite-pwa/assets-generator` 0.2.6 →
  2.0.0 (both support Vite 6), `workbox-core` / `workbox-window` → 7.4.1.
  Clears the three `sharp` highs (single `sharp` 0.35.5 now).
- Dropped the dead `sharp` / `sharp-ico` entries from root `resolutions`
  (pnpm 12 does not read that field; wrangler already resolved a newer sharp).
- Verified with a direct `vite build` in `apps/mobile` (the package `build`
  script stops at `tsc -b` on baseline errors): still `generateSW`, 80 precache
  entries, same three icons. The new generator re-encodes the tracked
  `src/assets/favicon.ico` / `pwa-64x64.png` on build (pixel-identical PNG);
  revert them rather than committing. Service worker behaviour and the offline
  flow still need a manual check in a browser.
- Audit 14 → 11 (prod unchanged at 6).

Corrections to this plan:

- **vitest does not fix `tinypool` at 3.2.x.** vitest 3.x (even 3.2.7) depends on
  `tinypool ^1.1.1`, which is inside the vulnerable range (`<=2.1.0`). Clearing
  the 2 remaining criticals and the vitest/`@vitest/mocker` moderates needs
  vitest 4.1.12+ (Phase 5). They are dev/test-only.
- `vite-plugin-node-polyfills` 0.28 was skipped: the `sha.js` critical is no
  longer in the audit and the remaining `elliptic` low has no patched release.
  Revisit only for non-security reasons.

### Phase 5a outcome: vitest 3 → 4.1.12

- `vitest` ^4.1.12 (web, mobile) and `@vitest/coverage-v8` 4.1.12 (mobile). Chose 4.1.12
  over 5.x: it is the lowest major that fixes the advisories, supports Vite 6, and
  needs only Node 20/22/24 (CI uses 22); 5.x needs Node ^22.12.
- Audit 11 → 6 (prod unchanged at 6): the 2 `tinypool` criticals, `vitest` and
  `@vitest/mocker` moderates and the `coverage-v8` `glob` moderates are cleared. What
  is left is `zod` 3.x (high), `minimatch`/`glob` via `workbox-build` (moderate)
  and the unpatchable `elliptic` (low).
- Breaking changes hit, all fixed in this change:
  - `test.deps.optimizer.web` was renamed `client`. The old key is silently ignored, which
    stopped the node-polyfill shims being pre-bundled and failed 2 mobile test files
    (`Failed to resolve import "vite-plugin-node-polyfills/shims/buffer"`). Renamed in
    both `vite.config.ts` files.
  - `vi.fn()` implementations used with `new` must be `function`/`class`, not arrows
    (`storageUpload.test.ts`, 2 tests).
  - `vi.restoreAllMocks()` no longer clears `vi.fn()` call history, so
    `deleteRetryQueue.test.ts` leaked a call between tests. Now `vi.resetAllMocks()`.
  - `ReturnType<typeof vi.fn>` is no longer assignable to a callable type
    (`connector.test.ts`); typed as `Mock<(sql, args) => Promise<unknown>>`.
- Verified: web 65 and mobile 229 tests pass, `vitest run --coverage` works, build TS
  errors identical to Phase 4 (8 web, 4 mobile), lint identical.
- Gotcha: running tests regenerates `routeTree.gen.ts`; if a build follows, it reports
  spurious `TS2820` errors in three route files. Revert the generated files
  (`git checkout`) before building.

### Phase 5b outcome: zod 3 → 4, `@hookform/resolvers` 4 → 5

- `zod` ^3.23.8 → ^4.6.7 (web, mobile, `@nasti/common`); `@hookform/resolvers` ^4.1 → ^5.9.2
  (5.x is the first line with zod 4 support; 6/7 are not needed).
- Audit 11 → 5 (prod 6 → 5): the last high is gone. Nothing high or critical remains;
  what is left is `minimatch`/`glob` via `workbox-build` (moderate) and `elliptic` (low).
- Changes made:
  - `required_error` / `invalid_type_error` removed in v4 → `error` functions (4 forms).
    **Gotcha:** a schema-level `error` function is inherited by chained `.min()/.max()`,
    so it must return `undefined` for non-`invalid_type` issues or an out-of-range
    latitude is reported as "must be a number".
  - `z.string().uuid()` → `z.guid()`: v4's `uuid()` is RFC-strict and would reject
    seed/test ids; `guid()` matches v3 behaviour.
  - `z.ZodIssueCode.custom` → `"custom"` (deprecated).
  - New `zodFormResolver` helper (`apps/{web,mobile}/src/lib/zodFormResolver.ts`).
    resolvers 5 types `zodResolver` on the schema *input*; forms typed on the *output*
    (`useForm<z.infer<...>>`) no longer line up wherever a schema coerces,
    preprocesses, defaults or transforms. The helper restores the resolvers 4 typing
    (runtime identical). Used only in forms that needed it.
  - `TripFilterData`: v4 infers a required key for a transform that may return
    `undefined` (v3: optional), so `dateFrom`/`dateTo` are made optional explicitly.
  - `BatchSplitForm` no longer needs its `as Resolver<...>` cast (clears a baseline error).
- Behaviour intentionally changed: an empty weight in the split form now says
  "Weight is required" (v3 fell back to "Required"). Default zod messages are reworded
  (e.g. "Too big: expected number to be <=90"); custom messages are unchanged.
- Verified: build TS errors 12 → 11 (none new), lint and tests unchanged (web 65,
  mobile 229). A side-by-side harness ran the repo's schema patterns (preprocess, coerce,
  default, transform + refine, guid, enum, nativeEnum, datetime, superRefine) through
  `zod/v3` and zod 4: 72 cases agree on accept/reject, parsed data and failing paths.
- **Not verified:** the forms in a browser or on a device (collection, scouting note,
  quality test, container, batch cleaning/split, trip filter, offline auth snapshot).

## Context

After the pnpm 12 migration the lockfile deliberately kept every pre-existing
resolved version (converted with pnpm 9 `--lockfile-only`, so nothing moved).
That means the audit baseline is the real, unchanged state of the repo:

- `pnpm audit`: 214 findings (8 critical, 112 high, 74 moderate, 20 low).
- `pnpm audit --prod`: 108 findings (4 critical, 50 high).
- 77 direct dependencies have newer versions; several are major bumps.

Most findings are transitive and sit in build/test tooling, not code shipped
to users. The ones that reach shipped code or native binaries are called out
as "ships" below and should go first.

The existing `pnpm.overrides` (pbkdf2, tar-fs) are now redundant with the
lockfile; they only act as a floor. Keep or drop them in Phase 1, don't spend
time on them.

## Approach

1. Fix what ships to users or devices first, then dev tooling.
2. Prefer in-range bumps (`pnpm update`) before majors; they clear most
   transitive advisories for free.
3. Use `pnpm.overrides` (now in `pnpm-workspace.yaml`) only for transitive
   packages whose parent has no fixed release yet. Each override gets a
   comment saying which advisory and which parent it is waiting on.
4. One phase per PR. After each: `pnpm install`, `pnpm build`, `pnpm lint`,
   `pnpm test`, `pnpm audit --prod` and record the count in the PR.
5. Never run `pnpm update --latest` across the workspace.

## Phase 0: baseline (no code change)

- On a clean checkout, record `pnpm build`, `pnpm lint`, `pnpm test`
  results and `pnpm audit` / `pnpm audit --prod` counts so later phases have
  something to compare against. Known: 2 PWA test files already fail against
  UAT data locally.
- Confirm `pnpm install --frozen-lockfile` passes in CI on the migration PR.

## Phase 1: remove dead dependencies (LOW risk)

Removing a package removes its whole advisory tree.

- **`ts-jest`** (mobile `dependencies`, web `devDependencies`): drags in
  `jest`, `ejs`, `jake`, `minimatch`, `cross-spawn` (critical), `picomatch`,
  `brace-expansion`, `js-yaml`, `browserslist`, `@babel/*`. The repo tests
  with Vitest and no Jest config was found. Verify nothing references it
  (`grep -rn "jest" apps packages --include=*.ts --include=*.json`), then
  remove from both apps.
- **`lodash`** in mobile (and web): advisory fixed in 4.18.1. First check
  whether it is imported at all; if used, switch to the targeted bump, or to
  native helpers / `lodash-es` where trivial.
- **`vitest-localstorage-mock`, `fake-indexeddb`, `@testing-library/react`**
  sit in mobile `dependencies`. Move to `devDependencies` (not a security
  issue, but they inflate `--prod` audit noise and the production tree).
- Decide on the `pnpm.overrides` for pbkdf2/tar-fs: drop them, or keep as a
  floor.

Expected effect: removes the cross-spawn critical and most of the high
findings in `--prod`.

## Phase 2: in-range and patch bumps of runtime deps (LOW risk)

Everything below is a minor/patch bump within semver, but with no major
version change, so no code changes are expected.

- `@supabase/supabase-js` 2.49.1 → 2.120.0 (fixes `ws`, `auth-js`; **ships**).
  Large minor gap, so read the changelog and run the Supabase-touching tests.
- `@radix-ui/*` (all), `@headlessui/react`, `@floating-ui/react`, `cmdk`,
  `react-select`, `react-hook-form`, `embla-carousel-react`, `idb`,
  `minisearch`, `@turf/*` 7.2 → 7.5, `@tanstack/react-query*` and
  persisters 5.100 → 5.108, `@capacitor-community/sqlite`,
  `@aparajita/capacitor-secure-storage` 8.0.0 → 8.0.1.
- `mapbox-gl` 3.10 → 3.36 (fixes `protocol-buffers-schema`; **ships**). Visual
  check of maps in web and mobile.
- `zod` 3.x: advisory patched only in 4.6.6. Zod 4 is a major with API
  changes, so treat it as its own item in Phase 5. In the meantime check
  whether the vulnerable code path is reachable (it is a validation DoS
  class issue; input comes from our own forms and Supabase).
- `zustand` 5.0.0-rc.2 → 5.1.0 (move off the release candidate).

Order inside the phase: supabase-js, then mapbox-gl, then the UI libraries,
then the rest, running build/lint/test between groups.

## Phase 3: native shell security (MEDIUM risk, needs device testing)

`@capacitor/android` and `@capacitor/ios` 8.4.0 carry **critical**
advisories (patched in 8.4.3) and are reachable via
`@aparajita/capacitor-secure-storage`.

- Bump the whole Capacitor 8 set to the latest 8.x patch together
  (`core`, `cli`, `android`, `ios`, `camera`, `geolocation`, `status-bar`,
  `action-sheet`, plugins) so versions stay aligned.
- `pnpm --filter nasti-mobile exec cap sync`, rebuild the APK
  (`build-android-apk.yml`) and smoke-test on a device: login (secure
  storage), photo capture, geolocation, audio recording, offline sync.
- Capacitor 9 is available. Do **not** combine it with this phase; see
  Phase 5.

## Phase 4: build toolchain (MEDIUM risk)

Mostly dev-time, but `vite`, `rollup`, `postcss`, `nanoid`, `serialize-javascript`
and `sha.js` end up in or around the shipped bundle.

- `@tailwindcss/vite`, `@tailwindcss/postcss`, `tailwindcss` 4.0.12 → 4.3.x
  (pulls patched `vite`, `postcss`, `nanoid`). Check class output visually;
  Tailwind 4 minors occasionally change generated CSS.
- `vite-plugin-node-polyfills` 0.23 → 0.28 (clears `sha.js` critical,
  `bn.js`, `qs`, `elliptic`'s parent). Test any code relying on `Buffer` /
  `crypto` polyfills in web and common.
- `vite-plugin-pwa` / `workbox-*` 7.3 → 7.4 (`serialize-javascript`,
  `fast-uri`, `@babel/plugin-transform-modules-systemjs`). Verify the service
  worker still builds and the offline PWA flow works.
- `sharp` via `@vite-pwa/assets-generator`: 0.32.6 → needs `>=0.35`.
  `@vite-pwa/assets-generator` 2.0.0 is a major; check it still generates
  icons, or drop it if icons are committed.
- `turbo` 2.4.4 → 2.x latest (low/moderate advisories). Run
  `pnpm dlx @turbo/codemod migrate` only if turbo says so.
- `posthog-js` 1.258 → 1.458 (`preact`, `fflate`; **ships**). Check init
  options still match.
- `wrangler` 4.40 → latest 4.x (`undici`, `miniflare`). Also bump
  `@cloudflare/workers-types` within the 4.x line only.

## Phase 5: major upgrades, one at a time (HIGH risk, schedule separately)

Each of these deserves its own plan or PR with a migration read-through:

| Package | From → To | Why / watch for |
| --- | --- | --- |
| `zod` | 3 → 4 | closes the high advisory; error format and `z.string().email()` etc. changed. `@hookform/resolvers` must move with it (4 → 5+). |
| `@powersync/web` / `react` / `capacitor` / `tanstack-react-query` | 1.x → 2.x | sync engine, highest blast radius. Needs offline sync regression testing and a matching PowerSync service version. |
| `@sentry/react`, `@sentry/vite-plugin` | 9 / 3 → 11 | init and integrations API changes; verify source map upload. |
| `@tanstack/react-router` + `router-plugin` + `router-devtools` | 1.112 → 1.17x | large gap; route tree generation and the scaffold-clobbering caveat when the dev server runs. |
| Capacitor | 8 → 9 | native projects need re-sync; do after Phase 3 is stable. |
| `eslint` 9 → 10, `@eslint/js`, `eslint-plugin-react-hooks` 5 → 7, `typescript-eslint` | lint rules change and may flag existing code. Clears `flatted`, `js-yaml`, `ajv` advisories. |
| `vitest` + `@vitest/coverage-v8` | 3.1 → 4/5 | the `vitest` critical advisory is patched in 3.2.6, so first take 3.2.x (Phase 4 candidate), and major only later. |
| `@vitejs/plugin-react` | 4 → 6 | pairs with the Vite major; check Vite version support. |
| `@commitlint/*`, `@changesets/cli` | 19 → 21, 2 → 3 | dev-only; low urgency. |

## Verification per phase

    pnpm install
    pnpm build
    pnpm lint
    pnpm test
    pnpm audit --prod        # record count before/after
    pnpm outdated -r         # record what remains

Manual: web app login + a transfer flow; mobile PWA offline cycle; native
build and device smoke test for Phase 3.

## STOP conditions

- A bump changes generated Supabase types or breaks `supabase-js` auth /
  realtime behaviour: stop and report.
- PowerSync, Sentry or router upgrades surface behaviour changes beyond
  type errors: stop, split into their own plan.
- `pnpm audit` count goes **up** after a phase: stop and investigate (a new
  transitive version may have pulled in a fresh advisory).

## Notes for the executor

- pnpm 12 ignores the `pnpm` field in `package.json`; settings and overrides
  live in `pnpm-workspace.yaml`.
- New packages with build scripts need an entry in `allowBuilds`
  (`pnpm approve-builds`).
- To keep resolved versions stable when only the pnpm version changes,
  convert lockfiles with an intermediate pnpm (see the migration PR notes);
  a plain `pnpm install` on a v6 lockfile re-resolves everything.