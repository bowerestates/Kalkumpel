# Current task

## Connection and source audit — 6 Dec 2026
- [x] Verify GitHub access, current app source, documentation and Supabase files; upload all 200 current safe files and verify exact remote fingerprints (commit 8ffa8f9324644034d2aa1a90964cccc100a8a307).
- [x] Check live anonymous identity, owner profile read/write, private storage, OpenAI and food-data services; record failures and unverified flows.
- [x] Correct the profile-sync type error and run regression tests; compare production schema/migration ledger without rebuilding or changing existing production data.
- [x] Record evidence and remaining launch risks in docs/tasks.md and docs/Connection-audit.md.
Separate launch follow-ups (outside this connection/source audit): web caller verification, atomic/error-checked scan quota, sync pagination/resilience; paid-Pro/native/contract checks require further setup or approval. These remain open in docs/tasks.md, not claimed complete by this audit.

## Privacy section revisions — 13 Nov 2026
- [x] Updated supplied contact/removal/AI-transfer sections and GA4 disclosure for Gordon's Framer website; separately scoped actual Lovable development publication statistics.
- [x] Verified privacy text/links/back navigation and phone fit with no page errors; updated affected documentation, uploaded and verified exact GitHub matches.
- [ ] Framer analytics/consent/retention and AI transfer contracts require external confirmation before publication.

## Direct OpenAI provider activation — 13 Nov 2026
- [x] Add `OPENAI_API_KEY` (secure form), `AI_PROVIDER=openai` and `OPENAI_MODEL=gpt-4o-mini` secrets; `gpt-5-mini` needs OpenAI organization verification.
- [x] Send reasoning parameters only to reasoning-capable models; key the access-state blocklist to the active model.
- [x] Live end-to-end scan through direct OpenAI verified: HTTP 200, German analysis with BLS grounding, quota `used: 1, limit: 3`; 94 tests pass, build OK.
- [ ] Upload updated ledger/roadmap to GitHub and verify exact remote matches.

## Supplied privacy policy — 13 Nov 2026
- [x] Remove the withdrawal-form placeholder copy from AGB § 5 Widerrufsrecht; section now states the statutory right and Apple/Google refund procedures only (13 Nov 2026).
- [x] Remove the telephone number from Datenschutzerklärung only; retain email contacts and unchanged Impressum.
- [x] Uploaded and verified the telephone-removal documentation revision on GitHub.
- [x] Adapt the supplied policy to the German legal page, anonymous identity, 18+ eligibility and actual services; fill matching business details in Impressum/AGB without changing data handling.
- [x] Verified legal-page rendering and navigation; updated affected documentation, uploaded to GitHub and verified exact remote copies (13 Nov 2026).
- [ ] Legal approval and provider transfer/retention details await Gordon and his legal adviser.

## Migration reconciliation — 3 Nov 2026
- [x] Compare historical and current migrations with read-only production schema metadata; document a single authoritative rebuild approach without applying SQL or changing production data.
- [x] Record exact conflicts, isolated rebuild steps and remaining test requirements in documentation; delivery includes GitHub upload and exact verification.
- [ ] Isolated rebuild/testing waits for a separate development project and test-only configuration; production remains untouched. Analysis/scoring authentication and atomic quota hardening are separate upcoming work.

## Supabase source upload — 2 Nov 2026
- [x] Upload the ten current SQL migrations and current project configuration to `bowerestates/Kalkumpel`; preserve historical repository files and document that the two migration histories must not be run together. Commit `528e0ebd47f594d524ceaba7e4d88311c4763cdd`; README added.
- [x] Verify every uploaded file against the local copy: all twelve Git blob fingerprints and exact remote downloads match. Completion recorded in `docs/tasks.md`; ledger upload/verification follows.

## Phase 8 — started 26 Oct 2026
- [x] Check subscription requirements, existing integrations, Pro plan and payment eligibility.
- [x] Provider decided: native Apple/Google subscriptions via RevenueCat webhook; Stripe/Paddle dropped (26 Oct 2026).
- [ ] Store accounts, products and RevenueCat project (waiting on Gordon).
- [ ] Entitlement schema, webhook endpoint and web paywall status (next build step).
- [ ] Upload the Phase 8 checkpoint to GitHub and verify exact matches.

- [x] Place the uploaded Kalkumpel wordmark left-aligned on every app page via the shared Shell brand row (25 Oct 2026); onboarding/welcome keep approved branding, dark mode uses a pale-mint chip, favicon regenerated from the same upload; 90 tests pass, browser-verified.
- [ ] Gordon reviews the wordmark placement; item 35 (Heute empty meal state) is delivered and item 36 (estimated goal arrival date) was dropped 26 Oct 2026.
- [x] Align the wordmark's left edge with the page titles (Erfassen/Fortschritt/Profil): the transparent border was trimmed from the asset and the chip re-padded, so the lettering now sits on the content margin (ink x 24 vs title x 22) and the dark-mode chip edge lines up with the cards.

- [x] Review Progress Photos (38) and weigh-in association (30); Gordon confirmed Pro-only access.
- [x] Approve diary proposal and build Stage 1 labelled sample preview; add/view/cancel/delete/back/phone fit verified, 13 regression tests pass, preview build clean.
- [x] Upload preview documentation and verify all seven affected files exactly on Kalkumpel GitHub, including final completion records.
- [ ] Gordon reviews diary preview before live photo delivery; real uploads remain blocked by verified Pro access.
- [ ] Enable private upload/view/delete and weight-date associations after server-verified Pro access exists; verify owner isolation and account/photo deletion. Full implementation and agreed-document GitHub delivery remain upcoming.

- [x] Build Batch D items 11, 29 and 31: `/profil/gewicht`, latest real weight/date/earliest-entry baseline change, sticky add, historical edit/confirmed delete and unchanged nutrition goals; item 30 photos and item 37 comparisons remain deferred.
- [x] Verify guest Weight History add/invalid/edit/delete/cancel/reload/back and English phone layout; 90 tests pass, no page errors, preview build clean; affected documents updated. Cross-device account checks unverified.
- [x] Upload Batch D documents and verify exact GitHub copies; all seven affected files match on Kalkumpel main, including completion records.

- [x] Prepare a Heute-only light-appearance preview of the darker green #0d2b01; retain mint, flame, nutrient colours, Welcome and Dark.
- [ ] Apply to remaining light-appearance pages only after Gordon approves the Heute preview; final documentation delivery follows approval.

- [x] Replace the reminders screen's native time picker with a custom always-24-hour popup (`TimePicker`): tapping the time pill opens hour/minute columns that auto-scroll to the stored value, selected values highlighted in emerald instead of system blue, "Fertig" closes; pick/close/reload browser-verified, 83 tests, build OK.
- [x] Update Design-guidelines and tasks.md with the picker change, upload to Kalkumpel GitHub and verify exact remote matches.

- [x] Align dropdown backgrounds with the mint/emerald palette using dedicated `--dropdown`/`--dropdown-item` tokens plus theme `color-scheme`; light/dark open-list checks pass, 83 tests, documents updated.
- [x] Upload dropdown palette documentation to GitHub and verify exact copies.

- [x] Make every reminder time visibly editable; all five independent edits/reload and 375 px fit browser-verified, five reminder tests pass; affected documents updated.
- [x] Upload reminder editability documents to GitHub and verify exact copies; all six files matched, including completion records.

- [x] Build and verify historical weekly calorie averages (39) and informational adult BMI (41) before Weight History; 82 tests, DE/EN browser/reload/weight-edit checks pass, targets unchanged.
- [x] Update affected documents, upload to GitHub and verify exact remote matches for items 39/41; all seven files verified including the completion record.

- [x] Link manual nutrition edits: nutrient edits update calorie total; calorie edits scale all nutrients; preview, 69 tests and browser save/reload/invalid checks pass; documentation updated.
- [x] Upload and verify linked-edit documentation on GitHub; all seven files matched.

- [x] Build and verify Nutrition Goals (8/27, reuse 28 and saved opt-in 25): manual edits, validation, off/on rebalance, confirmed recalculation, rings, persistence and back navigation.
- [x] Update affected documentation, upload to GitHub and verify exact remote matches for Nutrition Goals; all seven files verified.

- [x] Build and locally verify item 4 Preferences with 7/20/21/23–26: 59 tests, persistence, consent withdrawal, unlocks with celebrations off, DE/EN light/dark. Account readback remains unverified.
- [x] Update documents, upload them to GitHub and verify exact matches.

- [x] Build and locally verify Personal Details (3, 18, 19): six fields, save/cancel/back/reload, invalid-weight rejection, DE desktop/EN phone; targets unchanged, 54 tests pass, clean preview. Account readback remains unverified (external unmanaged Supabase).
- [x] Update affected product/architecture documents, upload to GitHub and verify exact matches for Personal Details; all seven files match, including follow-up completion records.

- [x] Record the agreed 41-item Profile/Heute/Fortschritt review in tasks, design, masterplan, implementation and flow documents; feature builds remain upcoming.
- [x] Upload this review documentation to Kalkumpel main and verify exact remote matches; six files passed fingerprint and decoded-content comparisons (22 Oct 2026), including a follow-up completion-record delivery.

## Profile review build queue (22 Oct 2026)
- [x] Personal details and goal-weight editing (3, 18, 19).
- [x] Preferences and safe health-preparation settings (4, 7, 20, 21, 23–26).
- [x] Nutrition-goal page (8, 27), confirmed recalculation (28) and automatic linked edits (supersedes former item 25 opt-in); 67 tests and guest UI checks pass, cross-device readback unverified.
- [x] Weight-history page (11, 29, 31), locally verified; supplied social links (15) and account deletion (17) delivered previously (hosted deletion readback remains unverified). Photos (30/38) remain upcoming.
- [ ] Heute empty state (35); rollover indicator (33) waits for native accounting (24), not a fabricated web credit.
- [x] Historical weekly calorie averages (39), BMI view (41).
- [x] Private photos/history (38, 30) delivered 26 Oct 2026; goal-date estimate (36) dropped by Gordon.

## Previous deliveries

- [x] Use the red Kalkumpel flame for Tage in Folge; desktop/phone appearance and badge navigation verified; documentation synchronized and exact GitHub matches verified.

- [x] Open all 28 achievable badges immediately from the single progress icon; hover, detail, back and mobile checks pass; 12 badge tests pass; documentation synchronized and verified.

- [x] Compact Fortschritt streak summary and move badges behind one icon to a dedicated page, preserving explanations and back navigation.
- [x] Verify badge navigation, earned/empty views and phone layout; 18 badge/streak tests pass. Update documents, upload and verify exact GitHub matches (22 Oct 2026).

- [x] Add Google sign-in alongside email and a native Apple placeholder on both account pages; consent rules, public-return wiring and disabled-provider fallback verified (45 tests).
- [x] Update account-flow documentation, upload to GitHub and verify exact matching files.
- [ ] Google provider activation and real sign-in/account verification: hosted settings confirm Google is off; waits on Gordon’s Supabase/Google Cloud setup.

- [x] Build four optional platform-aware health onboarding holders after Thanks, with safe skipping and saved preferences.
- [x] Verify phone/desktop health onboarding flows and preference reload, reconcile documents, upload and verify exact GitHub matches (all nine docs plus AGENTS.md and roadmap.md; 41 regression tests pass). Real native health access and cross-device account readback remain upcoming.

- [x] Build local reminder time settings and switches; notifications deferred to native apps.
- [x] Verify reminder persistence and sync matching documentation to GitHub (all nine docs plus AGENTS.md and roadmap.md match; 36 tests pass).

- [x] Harmonize Design-guidelines, Implementation-plan, app-flow-pages-and-roles and Masterplan with verified web features and remaining work.
- [x] Record the ongoing documentation checkpoint rule and reconcile tasks.md.
- [x] Complete remaining Phase 0 locale displays and decimal inputs; 11 tests pass, guest DE/EN browser display/weight checks pass and preview build is clean.
- [x] Upload current documentation and verify exact matches on Kalkumpel main (Phase 0 completion delivery, 11 Oct 2026).

- [x] Add the onboarding save-progress/email account stage with the existing white/mint design.
- [x] Save provided onboarding details for future personalised recipes/workouts with separate optional consent; record legal-review and payment blockers in tasks.md.

- [x] Onboarding pages complete; documentation, design notes and task list updated (11 Oct 2026).
- [x] Ringfarben erklärt guide shows sample dates: current week with real dated rings plus a sample date and kcal example per colour; docs synced and blob-verified on Kalkumpel main (17 Oct 2026).
- [x] Remove the "Ringfarben erklärt" link from the Heute week strip while keeping the coloured day rings; the guide stays reachable from Fortschritt (18 Oct 2026).
- [x] Move the „So funktioniert's“ guide trigger from a floating badge to a full-width card button directly above „Schnell korrigieren“ on Heute, edge-aligned with that card; docs synced and blob-verified (22 Oct 2026).


## Next: in-app logic review
- [ ] Review (Heute, Erfassen, Fortschritt, Profil done) Heute, Erfassen, Fortschritt, Profil/Einstellungen and Paywall screen by screen; build missing functionality as found.

## Waiting on Gordon
- [x] Verify external Kalkumpel GitHub documentation against saved project files (11 Oct 2026): checked main; harmonized files differ, so synchronization is not complete.
- [x] Upload all nine latest docs to Kalkumpel main and verify exact Git blob matches (11 Oct 2026, commit 46ca996cea7eeb011e767f643706fdd1dbb427eb); unrelated repository files preserved. Publish and verify the tasks completion record in a follow-up documentation commit.
- [x] Record that future agreed changes include documentation updates, GitHub upload and remote verification without a separate request.
- [ ] Legal-reviewed privacy/terms, retention/deletion and sensitive-data consent requirements before launch.
- [ ] Real email-confirmation and cross-device profile check (external Supabase sign-in required).
- [ ] Paid checkout and native Apple sign-in remain upcoming, not activated by this screen.
- [ ] Signed-in cross-device meal-score check and real photo/barcode examples (needs Gordon's sign-in and example meals).
