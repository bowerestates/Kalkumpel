# Kalkumpel — Masterplan (Web)

## Current verification checkpoint — 6 Dec 2026
See [Connection-audit.md](Connection-audit.md) for live anonymous profile/water save-and-restore, private meal storage, actual web/native OpenAI scans, food providers and source reconciliation. Profile JSON typing is corrected; no database or product rules changed. Earlier account/preview/draft and security-status statements below are historical checkpoints: current identity is anonymous-only, privacy has 12 collapsible green headers, legal banners/placeholders were removed without legal approval, and private progress-photo code exists but paid-Pro lifecycle remains unverified. Full web quota/caller hardening is still open despite successful authenticated scans. GitHub previously held docs/Supabase but not the current web source; full-source delivery is recorded in tasks.md. Production must not be rebuilt from the combined historical migration folder.

## Privacy/operator checkpoint — 13 Nov 2026
Privacy contact is Gordon Rae, kalkumpel@outlook.com; former Hotmail contact and telephone are absent from Datenschutz. Requested DPO/EU-representative, provider-log, lawful-basis review and per-recipient transfer checklist copy is removed; removing text does not establish that those legal obligations are resolved. Impressum is unchanged.

Gordon confirms the public website is hosted on Framer and the intended app is native, not Lovable-hosted. Section 8 now contains his supplied GA4 disclosure translated into German, including cookies/pseudonymous identifiers, conditional measurement/Consent Mode, Google links and unconfirmed two/fourteen-month property retention. No Google Analytics script was added to this development app; Framer configuration, consent, filters, entity and transfer terms have not been independently verified. Section 8a (Lovable development-web-version visitor statistics) was removed from Datenschutz on 14 Nov 2026 at Gordon's request; the removal is text-only and changes no Lovable statistics or consent setting, so those measurements are no longer described in the draft.

AI wording now reflects the active direct OpenAI server integration. The supplied EEA/Swiss transfer paragraph is translated and qualified: applicable SCCs/adequacy safeguards must be confirmed from actual contracts, not promised without evidence. Supabase anonymous identity, 18+ eligibility, local storage/sync, other services and the draft warning remain. No identity, consent, storage, payments or tracking behaviour changed.

Review `/datenschutz` via Profil → Rechtliches. Legal approval, sensitive-data consent timing/withdrawal, provider retention/transfers, Framer tracking checks and live deletion remain launch checks. Delivery verification is recorded in tasks.md.

## Progress Photos checkpoint — 24 Oct 2026
Gordon approved the 38/30 plan and reconfirmed Pro-only access. `/fortschrittsfotos` is now a labelled generated-sample screen preview from Fortschritt, with dated tiles, large viewing, sample add/date/optional real weigh-in selection and confirmed sample deletion. Samples and acknowledgement stay in component-local memory; nothing is uploaded, stored as account evidence or used to grant Pro.

Approved live scope remains upcoming: signed-in owner-only private storage, separate first-upload acknowledgement, retention until photo/account deletion (legal review still required), optional existing weight-date association, multiple photos per date, no automatic weigh-in or target changes. Weight edits/replacements preserve links; deleting a weigh-in unlinks but retains photos; deleting photos preserves weights. Guests/offline uploads excluded initially. New uploads require verified Pro; expired Pro retains view/delete. Live storage, association indicators, cleanup and authenticated lifecycle checks are not delivered by this preview. Next: Gordon reviews the screen; live uploads wait on verified paid access.

## Approved Profile / Heute / Fortschritt enhancement scope — 22 Oct 2026

Gordon approved the annotated 15-screenshot review and then building items 3/18/19. The stable **1–41 IDs and sub-items** are the decision ledger in [tasks.md](tasks.md); design, implementation and flow documents share the same statuses. Personal Details, Preferences, Nutrition Goals and Progress insights (39/41) are implemented and locally verified; other enhancement batches remain upcoming.

- **Keep current:** 1 header, 2 referrals (no cash rewards), 5 language, 10 reminders, 28 explicit goal recalculation, 34 Today macro presentation.
- **Ignore:** 6 family plan, 9 duplicate goal/weight row, 12 extra Profile ring-guide link, 13 native home-widget carousel on web, 16 logout redesign. Existing guide and sign-out remain.
- **Park:** support/legal section investigation/content (14a–14h), native Live Activities (22), PDF report (32), weight interval comparison table (37), expenditure comparison table (40). Terms/privacy/retention/lawful basis remain launch requirements even with section presentation parked.
- **Implemented Personal Details (3, 18, 19a–19e):** `/profil/daten` from Profil, goal-weight summary/edit, current weight, height, birth date/derived age, gender and optional step goal with save/cancel. Current weight upserts the local-day weight history; no personal edit changes calorie/macronutrient targets. Validated birthDate/dailyStepGoal use existing owner-only onboarding-details JSON sync; old missing birthdays are not guessed. Local browser save/reload/navigation, EN phone and 54 tests pass; signed-in cross-device readback remains unverified.
- **Implemented Preferences (4, 7, 20, 21, 23–26):** `/profil/einstellungen`: System/Hell/Dunkel (light default), celebration switch that never blocks unlocks, editable health wishes with no connection/permission/web credit, Nutrition Goals link (the earlier macro switch is superseded by linked manual editing), and independent marketing opt-in/withdrawal. Local save/reload/navigation and DE/EN checks pass; signed-in readback remains unverified.
- **Implemented Nutrition Goals (8/27, reuse 28 and complete 25):** `/profil/ziele` with four real consumption/target rings, validated manual edits, save/cancel and confirmed recalculation. Calorie edits automatically scale all macros; macro edits recalculate the calorie total while preserving the other two macros; profile and weigh-in behaviour are unchanged. 67 tests and guest browser checks pass; signed-in cross-device readback remains unverified.
- **Weight History delivered (11, 29, 31):** `/profil/gewicht` from Profil, latest saved weight/date, signed change against the earliest saved weigh-in with baseline month/year and exact date, sticky add, historical edit and confirmed delete. Empty/single-entry states show no invented change. Existing Fortschritt and owner-only weight sync remain unchanged; photos (30/38) are still upcoming. All weight actions preserve nutrition targets.
- **Upcoming Heute work:** illustrated empty meal state (35); real rollover indicator (33) depends on native carryover accounting (24), not a fixed +200 example.
- **Implemented Progress insights (39/41):** `/fortschritt` now has four selectable historical calorie weeks with averages and informational adult BMI/category/spectrum.
- **Progress work:** private progress pictures and history association (38/30) delivered 26 Oct 2026; estimated goal arrival (36) dropped by Gordon — no goal-date estimate will be built.

**Boundaries:** preference toggles do not grant HealthKit/Health Connect permission, assert connection or change current web budgets. Actual burned-calorie credit and rollover up to 200 kcal remain native/deferred. Weigh-ins never change calorie targets; explicit goal recalculation remains. Manual calorie edits automatically rebalance all macros; manual macro edits recalculate calories. This supersedes the earlier opt-in-only item 25 rule. Marketing emails (26) need separate unchecked consent/withdrawal; existing recipe/workout personalisation is not marketing permission. Step targets are not measured activity; screenshot 10.000 is not a selected default. Photos need owner-only storage, consent/retention and resolved guest/offline/Pro policy before delivery. BMI adult boundaries are <18.5, 18.5–<25, 25–<30 and ≥30; display is non-diagnostic, with applicability caveats. Forecast dates must not promise results, and weekly-average missing-data rules are now defined in the 39/41 delivery below.

Only supplied social destinations are approved: Instagram `https://www.instagram.com/kalkumpel/`, TikTok `https://www.tiktok.com/@kalkumpel_ki`; no X link supplied. Items 39/41 and Weight History 11/29/31 are delivered locally; Nutrition Goals and linked manual edits are implemented. Personal-details validation retains age 13–100, height 100–250 cm and weight 20–400 kg; steps allow whole numbers 0–100.000 as a technical input guard with no default or observed-activity claim. This Weight History delivery does not activate subscriptions, upload photos, delete accounts or publish the app.

Weight History verification (23 Oct 2026): guest Profile navigation, signed baseline, add/invalid/edit/delete/cancel/reload, unchanged targets and English phone layout checked; 90 tests pass, no page errors and clean preview build. Authenticated cross-device readback remains unverified. Next active build: item 35; item 37 interval comparisons remain parked and 38/30 need photo policies.

> Product: German-first calorie and nutrition tracking for the DACH region.  
> Repository: `bowerestates/Kalkumpel`. Current delivery: TanStack Start web app.  
> Updated: 11 Oct 2026. Detailed status and blockers: [tasks.md](tasks.md).

## 1. Product vision

Reduce the friction of logging food through photo estimates, barcode nutrition and editable manual entries. Users remain in control of ingredients and portions. Weight trends and calculated targets support habits without promising a result or offering medical advice.

Since 26 Oct 2026, photo items whose name plausibly matches one of ~490 bundled BLS 4.0 staples (energy density within 0.5–2×) use BLS values per gram; portions stay AI-estimated and unmatched items remain AI estimates. Packaged products use Open Food Facts, then USDA FoodData Central (server-side key) as fallback.

## 2. Approved product decisions

- Keep the existing approved scanner-plate/flame logo permanently. Welcome is near-black with white Kalkumpel lettering; onboarding and daily screens are white with readable mint/emerald text and monochrome mint icons. Keep Plus Jakarta Sans and the existing nutrient colours.
- German UI with friendly “Du”; English optional in Settings. Code and schema names stay English. All app copy belongs in the DE/EN dictionaries.
- Numbers/dates follow the selected language: German `2.150 kcal`, `75,5 kg`, `11.10.2026`; English `2,150 kcal`, `75.5 kg`, `11/10/2026` (`en-GB`). Formatting rollout is not yet complete everywhere.
- Goals: **Abnehmen / Gewicht halten / Muskeln aufbauen**. Guided weekly pace and projected dates are estimates based on user inputs.
- Free: **3 AI photo scans/day**, manual logging, barcode lookup and core tracking. Future Pro: **unlimited AI photo scans/day**, **5,99 €/week**, **11,99 €/month** or **34,99 €/year**, **3-day trial on all plans**. Checkout/trial activation are not implemented.
- Accounts, records and photos use Gordon’s own connected Supabase project `kalkumpel`; never enable Lovable Cloud for accounts.
- Retain relevant provided onboarding details for future recipe/workout features with transparent purposes and separate optional personalisation consent. No marketing email permission is assumed. Legal review remains a launch requirement.
- No invented community counts, ratings or testimonials. Apple sign-in remains native-iOS-only; actual HealthKit / Android Health Connect and workout-calorie credit are future native work. Optional web preparation pages are approved separately.

## 3. Current architecture

| Layer | Web implementation |
|---|---|
| Framework/routing | React 19, TypeScript, TanStack Start v1 / TanStack file routes, Vite |
| Styling | Tailwind v4, semantic tokens in `src/styles.css`, existing UI components |
| Local state | `src/lib/store.ts` uses localStorage for guests and offline records |
| Account sync | `src/lib/sync.ts` mirrors local records to the anonymous owner identity in Supabase |
| Auth/storage | Supabase anonymous first-launch identity; owner-only records and private per-user photos; no email registration |
| AI | `meal-ai.functions.ts` calls server-only `meal-ai.server.ts`; one `AI_VISION_MODEL` constant for photo analysis and meal scoring; secrets and signed-in quota writes stay server-side |
| Localization | `src/lib/i18n.ts` dictionaries; `src/lib/format.ts` shared locale formatting and decimal parser |
| Verification | Vitest tests and browser checks; an implemented mapping is not proof of cross-device behaviour |

TanStack server functions are used for internal web AI calls, not the original native Supabase Edge Function design. User tables have owner policies; profiles are keyed by owner ID. Scan usage is read-only to users. Future subscription roles must be separate from editable profiles and verified server-side; local plan selection cannot grant Pro.

## 4. Nutrition sources and meal quality

| Source | Current status | Requirements |
|---|---|---|
| OpenAI via Lovable AI Gateway | Photo item/portion/calorie/macro estimates and shared meal scoring; configured model `openai/gpt-6-luna` | Model constant is the code checkpoint, not a claim of cheapest pricing or perpetual availability; provider privacy settings need verification |
| Open Food Facts | Live barcode lookup, product sheet and portion scaling implemented | Coverage varies; ODbL/DbCL attribution on /lizenzen |
| BLS 4.0 | ~490 staples bundled offline; search and photo grounding | CC BY 4.0 citation + DOI on /lizenzen |
| USDA FoodData Central | Online search and branded GTIN fallback via server function (own API key) | CC0 attribution on /lizenzen |

Meal scoring uses `meal-quality-v1`, not a personal health score or calorie-based penalty. Evidence, confidence, explanation, rubric version and input fingerprint persist with each meal. Unknown nutrients stay unknown. Reopening a saved meal does not request AI; edits or explicit reassessment can recalculate. Failure must never block logging. See [Meal-score-rubric.md](Meal-score-rubric.md).

## 5. Delivery boundaries

Progress presentation (22 Oct 2026): compact „Tage in Folge“ and a single earned-badge shield/count sit side by side on Fortschritt. The shield opens `/erfolge` with all 28 achievable badges immediately visible, earned or locked, without an earned-only filter; hover/focus explanations above each badge, tap details and a back arrow to Fortschritt are retained. Badge unlock rules and account sync are unchanged. Seven-day calorie bars and dated rings remain on Fortschritt.

Meal-reminder settings are implemented (17 Oct 2026) at `/erinnerungen`, reached from Profil: five independent local times and on/off preferences, persisted on this device only. Gordon explicitly deferred notifications to native iOS and Android. The web app sends no reminders, requests no notification permission and does not sync these preferences to accounts. Native scheduling must use local wall-clock times and handle time-zone changes and cancellation. These settings are not proof of native delivery.

Reminder editing clarified (23 Oct 2026): each row now has a visible native time input instead of an invisible overlay. Users can edit every meal and end-of-day time even while its switch is off. Valid minute-level edits save immediately on this device; the native field uses the browser's time presentation while stored times remain HH:mm. All five edits and reload were browser-verified; five reminder rule tests pass.

The paywall is a preview, not a purchase or active trial. Subscriptions will be sold via Apple App Store / Google Play in the native apps, unified via RevenueCat webhook into server-written entitlements (Phase 8, on hold; Stripe/Paddle web checkout dropped 26 Oct 2026). The web app only reads the verified entitlement. BLS micronutrients, extended analytics, reports/export, macro cycling, reminder notification delivery and community features must not be described as delivered. Badge delivery status is tracked in tasks.md.

Legal-reviewed privacy/terms, sensitive-data lawful basis, retention, full consent withdrawal/history and deletion/export are required before launch. Existing optional personalisation withdrawal is not full account deletion. Real signup delivery and signed-in cross-device meal/profile checks remain unverified.

## Current web feature checkpoint

| Feature | Implemented now | Remaining / limitations |
|---|---|---|
| Branding | Approved scanner-plate/flame Welcome logo and favicon; Gordon confirmed keeping the existing logo permanently | No replacement with older `assets/` logos |
| Onboarding | 23 base in-route screens plus up to four optional health-preparation pages after Thanks, followed by the separate account stage | Full order in `Onboarding-progress.md`; remaining reference polish/options in `tasks.md` |
| Targets | Mifflin-St Jeor-based calories/macros, goal-weight difference, guided pace and estimated target date | Estimates, not guaranteed outcomes; result-screen editing remains upcoming |
| Accounts | Email/password signup/sign-in/reset plus Google OAuth wiring and a disabled native Apple placeholder, local plan draft, owner-scoped Supabase sync, unchecked storage and optional personalisation consent | Real confirmation delivery and cross-device checks still unverified; legal review, retention, export/deletion and complete consent history required |
| Photo analysis | Server-side OpenAI via Lovable AI Gateway; configured `AI_VISION_MODEL = "openai/gpt-6-luna"`; ingredient/portion review before saving; signed-in private photos | Model availability/access depends on provider; BLS 4.0 grounding active (plausible matches use BLS values per gram, tagged „BLS“); scan-tips screen upcoming; no independently verified zero-retention guarantee |
| Barcode | Browser camera scanning with ZXing, permission messaging, typed-code fallback, Open Food Facts lookup, gram-based nutrient scaling and review | Product coverage varies; product sheet with Nutri-Score, ~490 offline BLS staples, USDA online search/GTIN fallback and /lizenzen attribution page delivered |
| Meal score | Photo/barcode/manual evidence, versioned estimated 1–10 score or null, independent confidence, saved explanation and failure-tolerant logging | No personal health score; real photo/barcode examples and signed-in cross-device verification remain upcoming |
| Daily app | Remaining/eaten calories, nutrient rings, grouped meals, manual logging, delete, saved meal-score review/edit, weight chart, seven-day bars and streak counter | Screen-by-screen logic review still upcoming; no claim that all screenshot features or streak grace rules are built |
| Language/formatting | Complete Phase 0 web rollout: selected-language `Intl` numbers, dates and EUR prices across Today, Progress, Capture/review, onboarding and Settings; comma/dot weight, nutrition and portion input; profile language sync implemented | 11 regression tests pass; guest browser checks pass in DE/EN for Today, Progress, Settings, annual price and weight saving; authenticated cross-device checks remain separate |
| Plans | Account precedes Free/Premium choice; preview shows 5,99 €/week, 11,99 €/month and 34,99 €/year (annual marked “Spare 76 %”), 3-day trial on all plans | No checkout or paid entitlement; everyone currently gets 3 photo scans/day; future verified Pro permits unlimited scans |
| Native iOS | HealthKit, workout-calorie credit and Apple sign-in explicitly deferred | Optional iOS/Android onboarding holders built; no live health sync or budget changes |

## Documentation checkpoint — 11 Oct 2026

These documents describe the current **web app**, not an already-built native app. `Masterplan.md` defines product decisions, `tasks.md` tracks delivery and verification, `Implementation-plan.md` uses the same phase numbers, `app-flow-pages-and-roles.md` describes actual navigation, and `Design-guidelines.md` records approved visuals. `Onboarding-progress.md` preserves the detailed screen sequence; `Meal-score-rubric.md` defines scoring.

For every agreed coding, behaviour or design change, update and save the corresponding documentation and task records, upload affected documents to `bowerestates/Kalkumpel`, and verify exact remote-file matches in the same delivery without Gordon needing to ask. If access, approval or synchronization blocks delivery, report it and leave the task open. A GitHub API connection alone is not proof of automatic Git sync. Mark implemented, partial, upcoming and unverified work separately. Do not overwrite approved decisions or silently promote placeholders to completed features. Historical native specifications in `prompt.md` and `Provider-Recommendations.md` do not override this web checkpoint.

## Optional health onboarding — 17 Oct 2026

After „Danke für Dein Vertrauen!“ and before calculation setup, up to four optional pages appear: (1) burned-calorie preference, (2) sync workouts with Apple Health / Health Connect, (3) connection preparation, (4) rollover preference (future maximum 200 kcal). The original 20-step progress remains unchanged; the optional stage has its own four-segment progress. iPhone/iPad and Android are detected after hydration; desktop offers an explicit platform choice. Platform detection is presentation only, never proof that a native service exists.

Every page has „Überspringen“, which resets all optional wishes and goes directly to setup. „Nein“ declines the current preference; declining workout sync bypasses the connection page and opens rollover. Back returns through the optional pages or to Thanks. Preparing a connection saves only a request and shows that permissions/connection come later in the native app; no connected checkmark, OS permissions or fake success. Example workout/budget numbers and rollover visuals are labelled examples and never become meal/activity data.

On feature completion, `onboardingDetails.healthSetup` saves version, platform, addBurnedCalories, syncWorkouts, connectionRequested, connectedPlatform (always null), and rolloverCalories locally. Existing owner-only profile JSON sync carries these validated wishes when signed in; no migration is required. Native apps must request real consent separately. Targets and all current calorie calculations are unchanged. Real account cross-device readback remains unverified.

Testing: complete onboarding through Thanks, exercise Yes/No, switch Apple Health/Health Connect, prepare then continue, or skip any page; verify setup/result/account continue normally and saved wishes survive reload. Native integration is the next step, not delivered by these holders.


## Google account layout — 19 Oct 2026

Implemented: `/konto` and `/auth` show Apple (disabled, future iOS label), Google and email, preserving the white/mint design. On `/konto`, required storage consent gates Google/email and optional personalisation stays separate; choices are saved before leaving for Google. Google uses Gordon’s existing Supabase Auth, not a workspace Google connector. The callback is the same-origin public `/auth?oauth=google`, with `&next=paywall` for onboarding. The SDK establishes its session and `getUser()` validates it; onboarding returns to `/konto` to confirm consent before plan choice, while other accounts continue to Today or onboarding. No paid entitlement is granted and no second auth listener was added.

Upcoming setup: create a Web application OAuth client in Google Cloud; register the callback URL shown in Supabase’s Google provider panel, configure the email/profile/openid scopes and enable Google in Supabase with the client ID/secret. Allow the exact app return URLs for each origin in Supabase Authentication → URL Configuration. Test Google in the published app or preview opened in a new tab, not the editor frame. Real Google login/account sync requires that provider setup; Apple is not a working web sign-in method.


## Nutrition Goals checkpoint — 22 Oct 2026

Implemented items 8/27 at `/profil/ziele`, reached from Profil, with a back arrow, four vertical cards, real local-day consumed-to-target rings, existing calorie/protein/carbohydrate/fat tokens, pencil dialogs and explicit save/cancel. Values use selected-language formatting and comma/dot decimal drafts. Technical guards: 1,200–10,000 kcal, 0–2,500 g per macro, finite values stored to two decimals; these are input safeguards, not personalised dietary advice.

Every intentional calorie edit scales all three macros proportionally using their current energy shares (protein/carbohydrate 4 kcal/g, fat 9 kcal/g), independent of the legacy opt-in. Every macro edit recalculates calories as protein × 4 + carbohydrate × 4 + fat × 9 and preserves the other two macro amounts. All three dependent values are previewed before saving. All-zero macro ratios reject rather than guessing. Direct macro edits leave the other two macros unchanged but update calories; derived calories must also remain within the existing guards. „Ziele neu berechnen“ reuses existing `calcTargets`, previews all four estimates and requires confirmation before replacing manual values. No profile, meal, weight or health behaviour changed; existing owner-only target sync is reused, no migration or entitlement change.

Verification: 67 tests pass; guest browser all-field saves, invalid rejection, cancellation, reload, automatic linked updates, confirmed recalculation, back navigation, actual meal ring totals and English phone fit pass, with no page errors and a clean preview build. Signed-in cross-device readback remains unverified (external unmanaged Supabase). Next: Weight History (11/29–31).


## Linked manual nutrition edits — 22 Oct 2026
Gordon selected “Update calorie total”. Macro edits now recalculate calories using 4/4/9 kcal per gram, preserving the other two macro amounts. Calorie edits automatically scale all three macros proportionally, regardless of the legacy auto-adjust preference. This replaces the earlier opt-in-only behavior; the obsolete switch becomes a Nutrition Goals link, and existing stored preference data is not deleted. Drafts preview dependent values; Save commits all linked targets atomically. Invalid derived calories reject the entire edit. No automatic change on mount, preference loading, weighing or personal edits. Explicit full recalculation and owner-only sync are unchanged.

Verified: all four real UI edits, dependent previews, invalid rejection, cancel and reload; no browser page errors, 69 tests pass, preview build clean. Authenticated cross-device readback remains unverified. How to test: Ernährungsziele → edit Eiweiß/Fett/Kohlenhydrate and confirm calories update; edit Kalorien and confirm all three macros scale; save and reload. Next: Weight History (11/29–31).


## Progress insights delivery — items 39/41, 22 Oct 2026

- **Weekly calculation:** Local Monday–Sunday weeks; average over days with finite calorie entries only (including correction-only days). Signed corrections are included once, daily totals clamp at zero, missing/future days are excluded, and no data shows an unknown average rather than zero. Partly logged days may understate intake. Four selectors cover this week and the preceding three weeks; current targets colour rings only, not historical target evidence.
- **BMI calculation and presentation:** Read-only BMI uses current saved profile weight / height²; valid ranges reuse 20–400 kg and 100–250 cm. Adult age 18–100 is derived from a real birthday when available, otherwise stored age; invalid/minor profiles show an unavailable explanation with no adult category. Unrounded BMI determines <18.5 / 18.5–<25 / 25–<30 / ≥30 bands (blue/green/amber/red). Equal-width segments map 10/18.5/25/30/40 to 0/25/50/75/100%, clamping outside 10–40; outer limits are visual only, not eligibility/category boundaries. The information dialog explains formula, non-diagnostic limits, muscle mass/body build and pregnancy/breastfeeding applicability. No profile or nutrition-target writes.
- **Verification:** 82 tests pass (including 13 new insight tests; local DST week checked in Europe/Berlin); German desktop and English 390 px browser checks verified all four averages, info dialogs, empty/minor states, weight edit → BMI 25.0 to 30.0, reload and unchanged targets, with no page errors. Existing local/account data paths are reused; authenticated cross-device checks remain unverified (external unmanaged Supabase).
- **How to test:** Fortschritt → select each historical week, check dates/average and open its information icon. Check BMI and its information icon; edit weight under Profil → Persönliche Daten, return/reload, and confirm BMI changes but calorie/macronutrient targets do not. Switch English to verify numbers/dates.
- **Next:** Weight History (11/29–31) and photos (38/30) delivered; item 36 dropped. Documentation GitHub delivery is tracked in tasks/roadmap.

## Minimum age (29 Oct 2026)
Kalkumpel is for users aged 18 and over. Onboarding requires an explicit 18+ confirmation on the birthday screen and blocks under-18 birth dates; profile edits enforce the same 18–100 range.

## Database reconstruction checkpoint — 4 Nov 2026
Read-only reconciliation confirms production's migration ledger contains the ten current October web migrations, not the eight historical native migrations preserved on GitHub. Rebuild only a separate empty development project using the current chain, plus separately provisioned private buckets/Auth settings; never replay the combined folder or repair production history. `Supabase-rebuild.md` records exact schema conflicts, live grant differences, source security follow-ups and acceptance tests. No production changes or isolated restore tests were performed; a development target is still required.
