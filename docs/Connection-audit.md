# Kalkumpel connection and source audit — 6 December 2026

## Verified live

- Gordon's GitHub API connection returned HTTP 200 for `bowerestates/Kalkumpel/main`. Initial remote head: `3c4f3f588a9c879e1edfce5690f02e04b1db0601` (17 November 2026).
- All ten existing documentation files and all twelve current Supabase source files initially matched GitHub exactly. The current web `src/` tree was absent: 161 files missing. Across 199 safe local files, 22 matched, 170 were absent and seven differed. This was not a complete web-source backup.
- Anonymous Supabase sign-in created a disposable device identity. The actual app saved an onboarded test profile and 250 ml of water; owner-authenticated reads confirmed both. Clearing the local app store while keeping that device session restored the profile and water through the UI.
- Private `meal-photos`: owner upload, signed read with identical bytes, and deletion succeeded. `has_pro` returned false and non-Pro upload to `progress-photos` was correctly rejected. Paid Pro upload/view/deletion remains unverified; no entitlement was granted.
- Direct OpenAI is configured with `gpt-4o-mini` at `https://api.openai.com/v1/responses`; a live request returned 200. A clear generated plated meal returned 200 through the authenticated native scan route with three food items and usage 1/3. Requests without a bearer token returned 401. Non-food/packaging test images returned 422.
- Actual web flow: upload a meal photo → review identified ingredients/nutrition → receive a meal score → save → return to Heute. Supabase readback confirmed one positive-calorie meal, its score and private photo path. No browser page errors or failed web responses occurred.
- USDA FoodData Central search returned 200 with results using the stored key. Open Food Facts returned 200 and a known barcode product. Hardware-camera/barcode capture and native device integrations were not tested.
- All disposable test identities, their rows and uploaded photos were removed. No existing user's records were edited. Tests used the production services with synthetic data, not a database rebuild.

## Supabase state

The production migration ledger still contains the ten saved October migrations, matching the ten local filenames. Production has ten public tables, all with RLS enabled, six public functions and two private buckets with 10 MiB limits and no MIME allowlist. Current policies include owner isolation, read-only usage/entitlements, server-written referrals and Pro-gated progress upload. No database migration, policy change, ledger repair or function deployment was necessary for this source audit.

The ten current migrations/configuration/README are source, not a backup of user data, hosted Auth configuration, storage objects or secrets. Historical June/July/early-October migrations and the old Edge Function remain in GitHub for reference; do not replay the combined folder. Follow `Supabase-rebuild.md` only in a separate development project.

## Correction and verification

The updated Supabase SDK exposed nullable JSON type casts in profile synchronization. Both required profile JSON fields now have non-null JSON types; delayed writes narrow their owner ID without non-null assertions. No consent, target, ownership or entitlement rule changed. The preview reports `build OK`; all 94 existing tests pass. Content routes were inspected for their leaf metadata.

## Remaining launch checks

- Scan accounting is still a separate read followed by upsert, not atomic. The web analysis function still accepts a null token and `runMealScan` skips caller/quota verification in that case. `scoreMeal` has no caller verification. The native route's required token does not fix these sibling web paths. Earlier completion wording must not be taken as proof of full quota/auth hardening. These changes need a separate implementation with regression/security tests and, for atomic accounting, an approved database migration.
- Normal sync reads are unbounded and initial read/write errors are not comprehensively surfaced; resilience and histories beyond Supabase's 1,000-row default remain follow-ups.
- Full paid-Pro photo lifecycle, referral redemption, app account deletion and isolated clean rebuild were not exercised. Only narrowly scoped test cleanup was performed.
- Published deployment and native store/RevenueCat/Health/notifications remain unverified or deferred. An API upload does not establish Lovable's two-way Git sync or publish the app.
- Provider region, DPA/contracts, Framer analytics configuration and legal approval are not verified by successful connection tests.

## Source delivery

Delivered all 200 current safe web source/configuration/assets/tests and documentation files to `bowerestates/Kalkumpel/main` in commit `8ffa8f9324644034d2aa1a90964cccc100a8a307`; all 200 matched fresh remote Git blob fingerprints. Unrelated historical files are preserved. Credentials, `.env`, caches, generated route/build output, dependency folders and repository metadata are excluded. This result and the completion ledger are saved in a follow-up documentation delivery and reverified against the final remote head.

How to retest: open Heute → Wasserkonsum, add water and reload; Erfassen → Foto, upload a clear meal, review and save; confirm the diary entry and score. Test on a disposable identity to avoid altering personal records.