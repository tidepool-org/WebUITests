# Web UI automation roadmap

Working plan for bringing this suite to the point where it covers a large share of Tidepool Web's frontend. It is built from the gap analysis done on 2026-12-05, which compared the repo, the DPFR requirements in Jira and the qa2 UI (build 1.105.0-qa2), and from the QA lead's review of that analysis.

This work lands on one long-running branch and pull request. Each phase is ticked off here as it is completed.

Reference material:

- [`reference/dpfr-catalog.md`](reference/dpfr-catalog.md): every DPFR requirement, with its status, whether it can be tested through the web UI, and its linked Xray tests.
- [`reference/ui-inventory.md`](reference/ui-inventory.md): a screen-by-screen inventory of qa2, covering selectors, validation messages and the test data each screen needs. Items marked **[obs]** were seen once and not re-checked.

## Where we are (2026-12-05)

- There are 16 spec files, 23 scenarios and 51 test runs. Most of the runs come from 4 specs that each run once per workspace, across 8 workspaces.
- Fully covered: 3 of the 34 feature areas identified. Partly covered: 10. Not covered: 21.
- The four Active DPFR epics have almost no automation: Daily (116 requirements), Sidebar Statistics (83), Trends (40) and 2FA (30).
- **No automated test is linked to a requirement.**
  - Results go to Xray project QAE as Test issues, and each test is matched to its issue by its title.
  - A few older QAE tests link to manual WEB tests, for example QAE-678 → WEB-2860 → DPFR-95. None link to a DPFR directly.
  - The tests currently being reported (QAE-846 to QAE-890, created 2026-11-16) have no links at all.
  - When a title changes, a new Test issue is created and the history stays on the old one. Examples of these duplicates are QAE-841 / QAE-890, QAE-839 / QAE-846 and QAE-727 / QAE-884.

## Conventions for every new or changed test

1. **Link it to its requirement.**
   - For each DPFR the test covers, add `TEST_TAGS.RELATED('DPFR-123')`.
   - If no requirement exists, say so in the PR description and raise it with the requirements owner. Don't invent a key.
   - Until the reporter work in Phase 0 is done, these tags are recorded but not yet sent to Xray.
2. **Own your data.**
   - Create the patient, clinic or other record the test changes through the API in a fixture.
   - Remove it in `cleanupStep` or in fixture teardown, never in a normal step.
   - Never edit a shared account in a test that runs in parallel with others.
3. **No silent fallbacks.**
   - If a helper can't find what it was asked for, it fails and says what it was looking for.
   - Don't use empty `catch` blocks.
   - Navigate by URL and ID, not by searching for a name.
4. **Locators:** use `data-testid` first, then role and accessible name, then text. CSS class or ID selectors are allowed only as a temporary workaround. Mark each one with `// TODO(testid): <element>` so the blip request below can collect them.
5. **Waits must prove the outcome.**
   - Don't use `waitForTimeout`.
   - Wait for the state that shows the action worked: a web-first assertion on the value that changed, or `waitForResponse` on the request that saves it.
   - Waiting for an element to become visible isn't enough when that element was already on the page before the action.
   - Each new wait must be checked by making it fail on purpose at least once. Break the condition and confirm the test fails at that wait.

## Phase 0: Stabilise

- [ ] **Nightly run.**
  - Add a CircleCI scheduled pipeline that runs the full tagged suite against qa2 every night through the same create-execution, test and Xray-upload jobs as `commit-workflow`.
  - Today's `scheduled-test` job skips the Xray upload, so either reuse the commit jobs or remove it.
  - No post-deploy trigger. Environments are redeployed too often, and the QA team already starts runs from Jira (the `triggerIssue` webhook parameter).
- [ ] **Requirement links in Xray.**
  - Change `utilities/xray-json-reporter.ts` so that `@jira(KEY)` tags are sent as `testInfo.requirementKeys`.
  - Give each test a stable Xray identity (its QAE key as a tag, sent as `testKey`) so renaming a test no longer creates a duplicate.
  - Clean up the existing duplicates in QAE.
- [ ] **Each test gets its own data.**
  - Add API fixtures that create and remove clinic patients, custodial patients and clinics.
  - Move the specs that edit the shared personal or claimed accounts into a serial project.
  - Deletion rules from reading the service code (see the decisions log below for details):
    - Clinician accounts can't be deleted.
    - Personal accounts are deleted with `DELETE /user/{id}` plus the account password.
    - Custodial patients that have data must be deleted as users. Removing them from the clinic leaves an orphaned account that still holds the data.
  - Check once on qa2 that a member clinician can delete a clinic's custodial patient through `DELETE /user/{id}`.
  - **Progress, 2026-12-05.**
    - **Verified on qa2:**
      - Any clinician, admin or member, gets custodian, view, upload and note permissions on the clinic's custodial patients. The permissions arrive 0.5 to 1 s after the patient is created, and calls made before then get 401/403.
      - `DELETE /auth/user/{id}` then removes the patient, with or without data. The clinic stops listing the patient within 5 s.
      - Uploading data needs an explicit `deduplicator` on the upload record, or the data service answers HTTP 500.
    - **Added:**
      - `utilities/tidepool-api.ts`: an API client. It logs in with `POST /auth/login`, lists clinics, creates custodial patients, waits for permissions, uploads data in chunks and deletes users.
      - `tests/fixtures/test-data.ts`: the `testData` and `clinicianApi` fixtures, available on the shared `test`. `createCustodialPatient`, `uploadData` and `trackPatientsCreatedBy(page)` all register patients, and teardown deletes every one of them, pass or fail.
      - `ClinicianDashboardPage.openPatientByName`: strict, with no fallback. `expectPatientListed` retries the search until the patient appears.
    - **Converted:**
      - Clinician-AddAndDeletePatient now tracks the patient it creates through the UI, so Member workspaces no longer leak one per run, and it uses a unique MRN. Before this change, Member Clinic (Base) on qa2 held 34 leaked "New Patient…" patients.
      - Clinician-EditCustodialProfile creates its own patient instead of editing the shared "Custodial Patient" in all 8 workspaces at once.
    - **Open issue:** in a Member workspace, AddAndDeletePatient's renamed patient sometimes never appears in the patient-list search. It failed 1 of 3 runs, even with 30 s of retries; the next 4 member runs passed.
      - **What the traces show.** The test saves its edit straight to the clinic record (`PUT /v1/clinics/{id}/patients/{id}` → 200). The patient list searches on the server, so a rename that saved would show up at once. The list's refresh icon makes the same request as a new search (`ClinicPatients.js` `handleRefreshPatients`), so neither refreshing nor retrying helps when the save didn't take effect.
      - **Related behaviour.** The patient profile page writes to the patient's own profile, and also to the clinic record when a clinic is selected (`patientprofile.js:136-139`). A rename saved only to the profile never reaches the clinic list; clinic-worker syncs clinic → profile, not the other way.
      - **One suspected cause, removed.** The update email used a random 0–9999 suffix, and 141 of those addresses are already held by leftover patients. That gave a ~1.4% chance of an email clash per run. The suffix is now timestamp-based in both specs.
      - **Next step.** If it happens again, keep the trace. Consider setting `trace: 'retain-on-failure'` in CI; `on-first-retry` loses the failing attempt whenever the retry passes.
    - **Server-session fixtures (2026-12-05).**
      - With the environment's server secret (`<ENV>_SERVER_SECRET` or `SERVER_SECRET`, never available for production), `testData` can also create:
        - **Throwaway personal accounts:** `createPersonalAccount()`. It registers the account through the API, completes the first sign-in (age and terms) in a separate browser context, adds the profile, and deletes the account at teardown. `signIn(page, account)` swaps the account's session into a test's page.
        - **Throwaway clinics:** `createClinic({ tier, mrn })`. The shared clinician is the admin, and the plan tier and MRN settings are set through the API. A clinician token can't do either (403). The clinic is deleted at teardown, after its patients.
      - The requests mirror the support tool orca-remix.
      - Specs with no secret configured are skipped with a reason. CI needs the secrets added as protected CircleCI environment variables.
      - **New specs:**
        - `Clinician-PlanTier`: the workspace header shows the plan for tier0100, 0200, 0300 and 0400 (no DPFR covers this yet).
        - `Personal-NewAccount`: a new account opens on its own empty data view (DPFR-10 is the closest requirement; it is Proposed and covers sign-up).
    - **Flakes fixed along the way:**
      - The Add Patient dialog sometimes lost the typed birthdate, which left "Add Patient" disabled. Each field is now refilled until its value sticks.
      - AddAndDeletePatient runs 55–63 s because of fixed sleeps in `searchForPatient` and `closeBringDataDialog`. It now has CI's 120 s budget locally too, until those sleeps are replaced.
    - **Still to do:**
      - Convert EditClinicDetails to a throwaway clinic (`createClinic`), so it stops renaming the shared workspaces.
      - Convert FilterPatientsByName, which depends on the shared "Filter Patient A/B" patients and on both appearing on page 1.
      - Move the specs that edit the shared personal and claimed accounts into a serial project.
      - Write a one-off sweep for the leftovers already on qa2.
- [ ] **Remove silent fallbacks and empty catches.**
  - `findAndAccessPatientByPartialName` falls back to any patient.
  - `navigateTo` in `clinic-helpers.ts` has an empty catch.
  - `patient-helpers.ts` has a 523-line navigation fallback chain.
  - The step wrapper in `base.ts` hides step failures from the HTML report.
- [ ] **Replace the 27 `waitForTimeout` calls** with waits that follow convention 5.
- [ ] **Request `data-testid` attributes from the web team.**
  - Open a PR or issue on the blip repo that lists exactly which elements need test IDs: charts, stat tiles, date arrows, table rows and so on. Build the list from the `TODO(testid)` markers.
  - Until that merges, work around it with role and text locators, keeping CSS selectors narrow and marked.
- [ ] **Test email and accounts.**
  - **Decision (2026-12-05).** All test accounts and test email move to the `webuiautomation@tidepool.org` mailbox, using `+alias` addresses. That mailbox exists so automation doesn't spam the QA team's `qa@tidepool.org` inbox.
  - **Today:**
    - The static accounts still use `qa+uiauto-*@tidepool.org` (personal, claimed, shared member, clinician).
    - Claimed-EditEmail sends to `qa+ClaimedEmailEdit@tidepool.org`.
    - Generated patients and accounts already use `webuiautomation+…` aliases.
  - **Parallel editing: more accounts, not serial runs.** A serial project doesn't stop overlap: CI splits tests across 4 machines running at the same time, and separate pipelines can run at once. It also gets slower as tests are added. Instead:
    - **Personal:** create a fresh account per worker or test through the API (`POST /auth/user`, then profile and terms), and delete it at teardown with `DELETE /auth/user/{id}` and its password.
    - **Claimed:** claiming goes through an emailed invite, so keep a small pool, one per parallel slot (CI is 4 shards × 2 workers = 8 per environment). Each test takes the account for its slot. Also check whether a personal account shared with the clinic is close enough for the profile-edit tests.
    - **Shared member and clinician:** one static account each per environment. Clinicians can't be deleted, and clinics and patients are already throwaway.
  - Since the email is the login, migrating means creating new `webuiautomation+` accounts. Do that together with the pool work, in qa1 to qa5, and record them in an environment matrix. Credentials stay in CI and `.env` secrets, never in the repo.
- [ ] **Simple seeded data.**
  - **This repo is public for now.** Commit only synthetic data, or data whose source has agreed to it.
    - The DiaDataApp Loop patient (tobias) comes from an internal employee who has agreed, so it can be used.
    - Donated datasets and other data taken from Mongo must not be committed while the repo is public, because the donation contract doesn't cover public release. Either make the repo private first, which needs a GitHub org owner, or keep that data in a private store and fetch it when seeding.
  - **Request shape.** Follow the `TidepoolApi` data service reference and DiaDataApp's upload sequence:
    1. Create an upload record with `POST /v1/users/{userId}/datasets`.
    2. Send the data with `POST /v1/datasets/{id}/data`, in chunks of up to 1000 datums.
    3. Close the data set with `PUT /v1/datasets/{id}` and `{"dataState":"closed"}`.
  - **Timestamps.** Shift them by whole days so readings keep their time of day, and so the data ends "now".
  - **Copies.** When the same data is uploaded more than once, rewrite the ids, as DiaDataApp does.
  - **Start small.** A synthetic generator covering upload, CGM, SMBG, basal, bolus and wizard data is enough for device-specific stats. Later, swap in real per-device snippets from Mongo, such as a Tandem bolus or a Dexcom G6 reading.
  - **Loop data.** The web app fetches only dosing decisions whose reason is `normalBolus`, `simpleBolus`, `watchBolus` or `oneButtonBolus` (blip `app/redux/actions/async.js:1049-1050`).
    - viz joins a bolus to its dosing decision through an association, or else to the nearest one within 1 minute with a matching `requestedBolus.normal`. It attaches pump settings through the decision's `pumpSettings` association, and carbs through `food` associations (viz `src/utils/DataUtil.js:338,401-470,483`).
    - So for display tests we can drop the automated `loop` decisions. The DiaDataApp Loop patient (tobias) goes from 118.9 MB to 10.1 MB for 31 days by doing this, and the web shows exactly the same thing.
    - Keep the full decision stream for export tests, because export may include every decision (not yet checked).
  - **MRNs.** "MRN required" and "MRN unique" are per-clinic backend settings. Clinic members can read them with `GET /v1/clinics/:id/settings/mrn`, but only backend services can change them.
    - Fixtures must read the setting and generate unique MRNs. Every created patient currently uses `123456789`.
    - On qa2, QA Tier 4 Clinic (TIDE) enforces unique MRNs, according to DiaDataApp's known issues.
- [ ] **Cut the workspace fan-out.**
  - Run the generic specs (patient add, edit and delete; custodial edit; clinic edit; filter by name) in one admin workspace and one member workspace only.
  - Tier gating is still TBD. [`reference/feature-gating.md`](reference/feature-gating.md) maps it:
    - **There are no backend feature flags.** blip works out a clinic's entitlements in the browser from its `tier` string (`app/core/clinicUtils.js`).
    - **Sub-tiers are different bundles.** For example, tier0201 is Essential plus the summary dashboard, tier0302 is Professional plus RPM without TIDE, and tier0301/0303 add TIDE.
    - **LaunchDarkly can add features on top of the tier.** `showTideDashboard`, `showSummaryDashboard` and `showRpmReport` are each "LD flag OR tier entitlement". The LD context includes clinic id and tier, so a single clinic can be targeted.
    - **Some features are LaunchDarkly only:** Extreme High, Last Reviewed, CPT 95251, Workspace Merge and Start Orders.
    - **The backend enforces tier in only two places.** One is the patient-list CSV export, which is allowed only for an admin at exactly tier0200, tier0300 or tier0400. The other is the Base custodial patient limit.
  - Tiers can only be changed by backend services (`POST /v1/clinics/:clinicId/tier`), so testing tiers needs fixed clinics at each tier code that matters.
  - A clinic admin can change `country`, which switches between US Base and International Base.
  - New clinics always start at tier0100.
- [ ] **DPFR tags** on every existing spec, following convention 1.
- [ ] **Patient-DisplayFunctionality (TBD).**
  - Run it and sort its failures.
  - Then decide: tag and fix it, merge the useful parts into another spec, or delete it.
  - **Triaged 2026-12-05: all 5 tests fail on qa2.** Causes:
    - **Wrong data.** The shared personal account now holds only about 2 weeks of CGM data (Jul 24 to Aug 7, 2025). It has no pump or fingerstick data, so Basics shows "you haven't uploaded device data yet". All five tests assume pump and BGM data: bolus, basal and site-change calendars, BGM readings in range, and basal and bolus insulin totals.
    - **Wrong landing page.** `BasicsPage.goto()` opens `/patients/data/basics`, which redirects to `/patients/{id}/data`. That shows Trends, the default view for CGM-only data, not Basics.
    - **Changed BGM/CGM toggle.** `TwoOptionToggle--active` no longer exists. The toggle is disabled when there is only one BG source, and the active option is shown by the thumb position (`TwoOptionToggle--rightThumb` = CGM).
    - **Expected values don't match.** The tests expect 71% / 90% in range and 14.7 U basal, but the current CGM data shows 99% in range.
    - **No baselines.** None of the 4 screenshot assertions has a committed baseline.
    - **Known bug.** The "other CGM tooltip" test reads the Time in Range header while hovering over Total Insulin.
    - **Failures reported against the wrong step.** In the three calendar tests the failure is reported at the chart-container wait, but the real failure is the step before it, because the calendar never renders. This is the step-wrapper problem described above.
    - **Side evidence.** The shared personal account is currently named "Personal Patient Updated 283". The profile-edit tests rename it, which supports moving those tests into a serial project.
  - **Recommendation:** keep what these tests are meant to check: Basics → Daily navigation, the site-change source setting, and the stat tooltips. They map to the Basics and Sidebar Statistics DPFRs. Don't repair them against the shared account. Rebuild them as the first user of the seeded-data generator:
    - Use one custodial patient with pump, CGM and BGM data.
    - Calculate expected stats from the seed instead of hard-coding them.
    - Assert values rather than screenshots.
    - Delete the current spec once the rebuilt one lands.

## Phase 1: Coverage that needs no new infrastructure

- 2FA enrollment and login, using a TOTP library.
- Clinic members: invite, edit, remove, and the admin and member permissions.
- Patient-list filters, tags and sites.
- Plan-tier gating, once the gating inventory exists.
- The data-view shell: navigation and empty states.
- Sign-in, sign-out and session handling.

## Phase 2: Seeded-data harness

Daily, Trends, Sidebar Statistics, TIDE, Basics, Devices, Print and Export, built on the Phase 0 generator. There are two kinds of seeded data:

- **Small, per test:** data each test creates and removes itself. Covers most cases, including which stats appear for which device type.
- **Large or long history:** fixed accounts seeded once per environment by a separate, idempotent script that isn't part of the test run. Tests only read from these accounts and fail straight away if they aren't seeded.

## Phase 3: Email and partner flows

Sharing invites, forgot password and the account-claim flow, all through the IMAP reader. Then partner accounts such as Tandem and Medtronic, with OAuth mocked where possible.

## Decisions log

- **2026-12-05.** Nightly runs only. On-demand runs are started by QA from Jira, and there is no post-deploy trigger.
- **2026-12-05.** Tests that are missing `data-testid`s work around it for now, and a blip PR or issue asks the web team for them.
- **2026-12-05.** Deletion behaviour, read from the current default branches. These need confirming on qa2 before we rely on them:
  - `DELETE /user/{id}` in shoreline refuses accounts with the clinic or clinician role, even with a server token.
  - Personal accounts: the account password is required. Deletion is asynchronous. All of the user's data, including data marked inactive, is permanently deleted, together with their data sources, summaries, profile, sharing permissions, messages, clinic memberships and Keycloak user.
  - Removing a custodial patient from a clinic (clinic-worker `patientdeletions`) deletes the user only if they have no data sets. Otherwise it removes the email and keeps the user and all their data.
  - Gatekeeper gives every member clinician of a clinic the clinic's permissions on its patients, including custodian. So a clinic member should be able to delete that clinic's custodial patients as users without a password.
  - A clinic can be deleted by a clinician only when it has no patients other than the demo patient.
  - Deleting an upload (`DELETE /v1/datasets/{id}`) permanently removes its data points and keeps only the upload record, marked deleted.
  - Deleting selected data points, and archiving overlapping data when it is uploaded again, keeps the old points marked `_active: false`. Read APIs never return them.

## Open questions

- **LaunchDarkly setup for QA.**
  - Which LD environment does each QA environment use? The client ID is fixed when the image is built, so qa1 to qa5 and int may all share one.
  - What targeting rules are live?
  - Can QA have test clinics targeted on and off for each flag?
  - These need someone with access to the LD dashboard.
- **Tier codes on QA clinics.** Which sub-tier codes exist on the QA clinics, and who or what tool sets `tier` (it's backend-only)? From that, choose the fixed tier clinics. The candidates are one per distinct bundle: tier0100, 0200, 0201, 0300, 0301, 0302 and 0400.
- **Possible bug to verify on qa2:** the UI offers the patient-list export to admins on tier0201, 0202, 0301, 0302 and 0303, but the backend allows it only for tier0200, 0300 and 0400. Those admins would get a 403.
- **Seed data source.** Which repo is the starting point for generating simple data: `TidepoolApi` (data models), `qa-api-uploader-helper` (upload tooling) or another one?
