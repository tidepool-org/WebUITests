# Tidepool Web (blip) feature-gating inventory

Read on 2026-12-05 from the remote default branches:

| Repo | Branch | Commit |
|---|---|---|
| blip | origin/develop | 112d48809 (2026-12-02) |
| clinic | origin/master | 09d777c5 (2026-10-30) |
| platform | origin/master | 384337e04 (2026-11-10) |
| viz | origin/develop | a8c0c98d (2026-11-16) |
| tideline | origin/develop | 6dc4b78d (no gating found) |

Paths are relative to each repo. "(inferred)" marks conclusions that were reasoned out rather than read directly in the code.

---

## Key findings (corrections to the starting assumptions)

1. **Backend has no per-feature *entitlement* flags, but it does have per-clinic settings and per-user state that gate UI.**
   - The clinic service (master and all remote branches) has no `entitlements`/`features` field for TIDE, summary or RPM.
   - It does store per-clinic settings that change the UI, and only backend services can write them (`PUT /v1/clinics/:id/settings/:settings`). Examples: MRN required/unique, EHR and patient count (see Clinic settings below).
   - Per-user backend state also gates UI. For example, Oura appears only for a user who already has an Oura data source (see the data-connections row).
   - Details: `clinic.entitlements` in blip is computed client-side from the `tier` string by `clinicTierDetails()` (`app/core/clinicUtils.js:131-245`). It is stored into redux via `setClinicUIDetails` (`app/redux/actions/async.js:2235, 3224`; reducer `app/redux/reducers/misc.js:1070-1075`).
2. **Per-clinic variation comes from two places, not three:**
   - **Sub-tier codes.** `tier` is a free string. `TierV1 string` is declared at `api/gen_types.go:2073` (clinic) and the repo writes it unvalidated (`clinics/repository/repo.go:461-477`). blip maps sub-tiers such as `tier0201` (Essential + summary dashboard), `tier0302` (Professional without TIDE) and `tier0301/0303` (Professional + TIDE + RPM) to different bundles.
   - **LaunchDarkly flags.** Most UI features use `LD flag OR tier entitlement`. LD can target by clinic id, name or tier, and by user id, role or admin status (see section 1). This is the mechanism that lets one clinic get another tier's feature (inferred: the "sales turns it on" path is LD clinic targeting, not a backend flag).
3. **Display names.** blip shows Base / Essential / Professional / Enterprise. The clinic service's `tierDescription` (Free/Standard/Premium/Enterprise, `clinics/tiers.go:5-10`) is not used by blip. `tier0300` is "Professional" in blip.
4. **Prescriptions (Tidepool Loop Start Orders) are LaunchDarkly-only.** `entitlements.prescriptions` is `false` for every tier (`clinicUtils.js:168`, never overridden).
5. **The backend enforces tier in exactly two places:**
   - Patient-list export: `CLINIC_ADMIN` and tier in the exact set {tier0200, tier0300, tier0400} (`auth/policy.rego:20-25, 38-40, 448-455`).
   - Patient-count hard limit: custodial patients, US clinic, tier `""`/`tier0100` only, HTTP 402 (`clinics/clinics.go:150-166`, `patients/service/service.go:442-481`).
   - TIDE, summary dashboard and RPM are UI-only gates. Their backend endpoints check only clinic membership (`policy.rego:352-358, 368-374`; platform `data/service/api/v1/summary.go:30, 79-123`).

---

## (a) Feature gating table

Legend for the "How a test can control it" column:

- **Clinician API**: settable with a normal clinician session token. Admin = `CLINIC_ADMIN` in that clinic.
- **Backend-only**: needs a server/service token (`serverAccess`).
- **LD**: LaunchDarkly dashboard targeting.
- **Static account**: needs a pre-provisioned account.
- **Data**: needs patient data or summary state.

### Clinic workspace: tier, LD and combinations

| Feature | Where in UI | Gate type | Exact gate | How a test can control it | Source refs |
|---|---|---|---|---|---|
| TIDE Dashboard tab | `/clinic-workspace/tide-dashboard` tab "TIDE Dashboard" | LD OR tier | Tab shows if `showTideDashboard \|\| clinic.entitlements.tideDashboard \|\| tab param == tide-dashboard`. Page renders if `entitlements.tideDashboard \|\| (LD context has clinic.tier && showTideDashboard)`. Redirects to patients if entitlements exist with tideDashboard=false AND LD loaded AND flag false. Entitlement true for tier0301, 0303, 0400. | Tier: backend-only. Flag: LD (target the clinic id or tier). Without either, a direct URL shows a blank page or redirects. | blip `app/pages/clinicworkspace/clinicworkspace.js:31,44-48,57-61`; `TideDashboardV2/useAuthorizationGate.js:5-24`; `TideDashboardV2/TideDashboardV2.js:62,76-78`; `app/routes.js:470` (`/dashboard/tide` redirect); `clinicUtils.js:223-237` |
| TIDE V2 contents (Last Reviewed column, tags column, patient drawer) | Inside the TIDE tab | None beyond the TIDE gate | Always rendered once authorized. The legacy flags `showTideDashboardLastReviewed`, `showTideDashboardPatientDrawer` and `tideDashboardCategories` are read only in the unrouted legacy `app/pages/dashboard/TideDashboard.js` (inferred dead code: nothing imports `pages/dashboard`). | Same as TIDE tab | `TideDashboardV2/useTableColumns.js:120-132`; `TideDashboardV2.js:110-142`; legacy `app/pages/dashboard/TideDashboard.js:142-162,352-426,736` |
| Summary dashboard on the patient list ("showSummaryData") | `/clinic-workspace/patients`: Data Recency, Patient Tags, GMI, % Time in Range, BGM columns; filter bar (Tags, Sites, Data Recency, CGM Use, Time in Range); "Summarizing" period picker; refresh icon; DOB/MRN subline; default sort `-lastData` | LD OR tier | `showSummaryData = !!(showSummaryDashboard \|\| clinic.entitlements.summaryDashboard)`. Entitlement true for tier0201, 0202, 0300-0303, 0400. | Tier: backend-only. LD: `showSummaryDashboard` | `ClinicPatients.js:568-571,586-587,968-972,1392-1467,2730-2838,2421-2428`; `clinicUtils.js:211-237` |
| Send Upload Reminder (row menu) | Patient list row "more" menu | LD/tier + data | `showSummaryData && patient.email && !patient.permissions.custodian` | Summary gate as above. Patient must be a claimed (non-custodial) patient with an email. | `ClinicPatients.js:281-294` |
| Last Reviewed column (patient list) | Patient list column "Last Reviewed" with review toggle | LD only (plus summary) | `showSummaryData && showSummaryDashboardLastReviewed` | LD `showSummaryDashboardLastReviewed`, plus a summary gate. Setting reviews: `PUT/DELETE /v1/clinics/:id/patients/:pid/reviews` (any clinic member). | `ClinicPatients.js:2840-2850`; clinic `auth/policy.rego:794-808` |
| RPM Report | Patient list "Export" dropdown > "RPM Report" and its config/limit dialogs | LD OR tier, AND summary | `showSummaryData && (showRpmReport \|\| entitlements.rpmReport)`. Entitlement true for tier0301, 0302, 0303, 0400. | Tier: backend-only. LD `showRpmReport`. The backend (`GET /v1/clinics/:id/reports/realtime`, platform) has no tier check, so a clinician token can call it directly. | `ClinicPatients.js:571,1470-1485,2996-2997`; `components/ExportDropdown.js:73-83`; platform `data/service/api/v1/summary.go:30,79-123` |
| Export Patient List (CSV) | Patient list "Export" dropdown > "Patient List" | Tier + role (UI); tier + role (backend) | UI: `isClinicAdmin && entitlements.exportPatientList` (true for tier0200-0400 including sub-tiers). Backend: `CLINIC_ADMIN` AND tier in {tier0200, tier0300, tier0400} exactly. (Inferred: tier0201, 0202, 0301, 0302, 0303 admins see the menu item but get a 403.) | Tier: backend-only. Role: admin token. | `ClinicPatients.js:572`; `ExportDropdown.js:87-97`; `redux/features/patientListExport/patientListExportApi.js:9`; clinic `auth/policy.rego:20-25,38-40,448-455` |
| "Extremely High" TIR range | Time in Range filter option "Extremely High" (patient list); extreme-high segment in TIR bar (patient list and TIDE) | LD only | `showExtremeHigh`. Once LD has a clinic context and the flag is false, any saved `timeInExtremeHighPercent` filter is pruned. | LD `showExtremeHigh` | `components/filters/TimeInRangeFilterDropdown.js:43-49,90,109`; `ClinicPatients.js:1096-1108,2567`; `TideDashboardV2/Cells.js:81-91` |
| CPT 95251 line in CGM clipboard text | TIDE patient drawer, "copy CGM" clipboard button | LD only | `showCpt95251` is passed to viz `agpCGMText`. It adds a "Meets ≥72-hour requirement for CPT 95251" line. | LD `showCpt95251`. Data: ≥72 h of CGM changes which line appears. | blip `components/PatientDrawer/MenuBar/CGMClipboardButton.js:20-26`; viz `src/utils/agp/data.js:45,128-142` |
| Tags / Sites selectors in Add/Edit Patient | Add/Edit Patient dialog "Tags" and "Sites" sections | Tier only + data | `entitlements.patientTags && clinic.patientTags.length` and `entitlements.clinicSites && clinic.sites.length`. LD `showSummaryDashboard` is not consulted. (Inferred inconsistency: an LD-only summary clinic gets tag/site filters on the list but no selectors in the form.) | Tier: backend-only. Tags: any member can create (`POST /v1/clinics/:id/patient_tags`). Sites: admin (`POST /v1/clinics/:id/sites`). | `components/clinic/PatientForm/PatientForm.js:86-89,382-404`; clinic `policy.rego:584-656,810-847` |
| Target-range help text in patient form | Add/Edit Patient, below the glycemic range select | Tier only | Text differs when `entitlements.summaryDashboard` | Tier: backend-only | `PatientForm.js:86,374-377` |
| Open patient modal on accepting a share invite | Invites tab, Accept | Tier or clinic MRN setting | `clinic.mrnSettings.required \|\| entitlements.summaryDashboard` | Tier and MRN settings: backend-only | `pages/share/PatientInvites.js:63` |
| Plan pill and patient count in header | Clinic workspace header: "Plan: <name>", "Patient Accounts: N (X remaining)", warning pill, "Unlock plans" link | Tier + country + patientCountSettings + patientCounts | `clinicUIDetails()`: `display.planName` is hidden for internationalBase (tier01xx with non-US country). `display.patientLimit` is shown only for tier0100. Warnings appear when remaining ≤ 40 or the limit is reached (default limit 250). | Clinician API: any user can `POST /v1/clinics`, which creates the clinic at tier0100 with hardLimit 250. An admin can `PUT /v1/clinics/:id` to change `country`, flipping US Base and International Base. Limit and tier: backend-only. Counts: add or remove custodial patients. | `components/clinic/ClinicWorkspaceHeader.js:31,135-185`; `clinicUtils.js:131-160,188-206,247-351`; `core/constants.js:101-103`; clinic `api/clinics.go:53-86`, `api/mappers.go:30-58`, `clinics/clinics.go:276-286` |
| Workspace plan panel | Clinic Admin (`/clinic-admin`), "Workspace Settings", plan box with limit description, feedback and resolution link | Tier + country + patientCountSettings | `display.workspacePlan` is true for tier0100, 0102 and 0103. Text varies: Base, Honored Base (future `hardLimit.startDate`), Active-sales Base (US with no hardLimit). | Same as above | `pages/clinicadmin/clinicadmin.js:709,759-808`; `clinicUtils.js:141-160,274-334` |
| Add New Patient disabled and limit popover; Patient Limit banner | Patient list "Add New Patient" button; app banner "PatientLimit" | Tier + counts | `clinic.patientLimitEnforced && ui.warnings.limitReached` (tier0100 only). The backend returns 402 on custodial patient create when `plan` count ≥ `hardLimit.plan` (US + default tier only). | Fill a new US clinic to 250 custodial patients (Clinician API), or set a lower limit (backend-only `PUT /v1/clinics/:id/settings/patient_count`). | `ClinicPatients.js:1314-1362`; `providers/AppBanner/AppBannerProvider.js:169-172`; clinic `patients/service/service.go:442-481`, `clinics/clinics.go:150-166` |
| Tidepool Loop Start Orders (Prescriptions) tab and pages | `/clinic-workspace/prescriptions` tab; `/prescriptions/new`, `/prescriptions/:id` | LD only (entitlement always false) | Tab: `showPrescriptions \|\| tab param == prescriptions`. Pages redirect if `entitlements && !entitlements.prescriptions && LD-clinic-loaded && !showPrescriptions`. | LD `showPrescriptions` | `clinicworkspace.js:39-42,67-71`; `pages/prescription/Prescriptions.js:68-85`; `pages/prescription/PrescriptionForm.js:304-317`; `clinicUtils.js:168` |
| Prescriber permission UI | Clinic Admin "Permission" column; Invite Clinician and Edit Clinician "Prescriber" checkbox | LD (UI) + admin role | `showPrescriptions` (column and checkbox); the pages are admin flows | LD for visibility. The role itself is settable by an admin with `PUT /v1/clinics/:id/clinicians/:cid` (roles include `PRESCRIBER`) even when the flag is off. | `clinicadmin.js:72,633-643`; `clinicianedit/clinicianedit.js:48,120-146,317`; `clinicinvite/clinicinvite.js:42,81-102,219`; clinic `policy.rego:292-300` |
| Send Final vs Save Pending start order | Prescription form last step ("Send Final" vs "Save Pending" Tidepool Loop Start Order) | Role (`PRESCRIBER`) | `isPrescriber = clinic.clinicians[me].roles includes 'PRESCRIBER'`. The backend (platform) allows state `submitted` only for prescribers. | Admin token sets `PRESCRIBER` (Clinician API). Also requires the `showPrescriptions` LD flag to reach the page. | `PrescriptionForm.js:303,457-459,583`; `prescriptionFormConstants.js:649-655`; platform `prescription/api/v1.go:34`, `prescription/revision.go:64-69`, `clinics/clinician.go:9-19` |
| Merge Workspaces | `/workspaces` "Merge Workspaces" link and `MergeWorkspacesDialog` | LD + role (+ backend version) | `showWorkspaceMerge && adminWorkspaces.length > 0`. The API `POST /v1/clinics/:target/reports/merge`, `GET …/reports/duplicates` and `POST …/merge` is backend-only on clinic master. Admin-of-both permission exists only on clinic branch `BACK-4617-merge-workspaces-permissions` (unmerged as of 2026-11-30). | LD for visibility. Execution depends on the deployed clinic version (inferred: 403 on master). | `pages/workspaces/workspaces.js:60,67,489-500,576-586`; `redux/features/workspaceMerge/workspaceMergeApi.js:13-35`; clinic `policy.rego:212-218,513-519` |
| Data connections: Dexcom, Abbott, twiist | Patient Devices/Settings data connections; clinician invite flows | None (hard-coded) | `getActiveProviders()` defaults all four providers to `true`. No LD or env gate. | n/a | `components/datasources/DataConnections.js:42-124` |
| Data connection: Oura | Patient's own data connections only | **Per-user backend state** | Provider has `requiresLoggedInUser: true` and `requiresExistingDataSource: true`. It is hidden from clinicians and from patients without an Oura data source. platform creates the data source when the Ripple-study ring order is delivered (`oura/shopify/processor.go` `onRingDelivered`). Enrolment runs through Jotform, Customer.io consent and Shopify (`oura/jotform`). | **Backend-only.** `POST /v1/users/:userId/data_sources` is service-only (platform `data/service/api/v1/data_source.go` `CreateSource`). A test needs a static account whose Oura data source was created by the backend. | blip `DataConnections.js:77-92,364-373`; platform `oura/shopify/processor.go:386-410` |
| SMART on FHIR (EHR launch) mode | Hides navbar menu, footer links, Back button, Upload; locks patient fields | Launch context | `state.blip.smartOnFhirData` set by the `/smart-on-fhir` route after EHR auth | Needs an EHR/SMART launch (static environment setup) | `routes.js:426,463`; `components/navbar/DesktopNavbar/NavigationMenu.js:123`; `components/clinic/EditPatientDialog.js:56-63`; `components/navpatientheader/index.js:52,71` |

### Role, user and account gates

| Feature | Where in UI | Gate type | Exact gate | How a test can control it | Source refs |
|---|---|---|---|---|---|
| Clinician vs personal experience | Workspace switcher menu (clinic workspaces, Manage Workspaces), landing route, 2FA row, job title, LD `user.role` | Account role | `isClinicianAccount`: user.roles ∩ {clinic, migrated_clinic, clinician} or `isClinicMember`. `clinicFlowActive` is true when roles include `clinician`, or the user has clinics or clinician invites. | Static account (role chosen at signup). Inferred: a personal user who accepts a clinician invite also becomes "clinic flow active". | `core/personutils.js:48-51`; `redux/reducers/misc.js:1154-1168`; `NavigationMenu.js:90-112` |
| Clinic admin vs member | Remove Patient (row menu); Export Patient List; edit/delete tags and sites in filter dropdowns; Clinic Admin: Security (MFA) column, row actions, edit workspace, invite and manage clinicians; Leave/Delete workspace logic | Clinic role | `clinic.clinicians[me].roles includes 'CLINIC_ADMIN'` (`useIsClinicAdmin`). Backend write endpoints require `CLINIC_ADMIN` (`write_access_roles`). | Clinician API: an admin sets roles with `PUT /v1/clinics/:id/clinicians/:cid`. A clinic always needs ≥1 admin. | `pages/clinicworkspace/useIsClinicAdmin.js`; `ClinicPatients.js:296-309`; `clinicPatientsFilters/FilterByTags.js:20,38`; `FilterBySites.js:20,38`; `clinicadmin.js:128,654-675,719,840`; `workspaces.js:180,203,262`; clinic `policy.rego:11-18,292-300` |
| Patient-level permissions (upload/share/edit profile) | Patient header: Upload button, Share; profile editing; email field editable only for custodial patients | Per-patient permission | `canUpload = permissions.root \|\| perms has 'upload'`; `canShare = permissions.root`; email editable if `permissions.custodian` | Use the patient's own account (root), a share invite with or without upload permission, or a custodial clinic patient. Inferred: permissions are granted through share invites. | `core/navutils.js:25-32`; `components/navpatientheader/index.js:49-52,87-91`; `components/clinic/PatientForm/PatientForm.js:243` |
| SSO-managed account | Profile: Security shows SSO notice (no Update Password or 2FA); Edit Personal Details hides "Update Email"; no Enable-2FA banner | User role | `user.roles includes 'brokered'` | Static account (IdP-brokered login) | `personutils.js:53-55`; `pages/userprofile/userprofile.js:603-606,855-876`; `EditPersonalDetailsDialog.js:121-140`; `AppBannerProvider.js:54-75` |
| 2FA (TOTP) row and "Enable 2FA" banner | Profile "Security"; app banner `Enable2fa` | Role + Keycloak credential state | Row: clinician and not SSO. Banner: clinician, not SSO, not sole admin of the selected clinic, and Keycloak shows no OTP credential. | Static account, or set up TOTP via the Keycloak `CONFIGURE_TOTP` action (interactive). Avoid the banner by using a sole-admin clinic. | `userprofile.js:597-606,864-876`; `SetupTwoFactorInstructionsDialog.js:18`; `redux/features/mfaStatus/mfaStatusApi.js`; `AppBannerProvider.js:54-75,174-177` |
| Clinic admin "Security" (MFA) column values | Clinic Admin clinician table | Backend clinician `securityProfile.mfaEnabled` | Admin-only column; values come from the clinic service | `PATCH /v1/clinicians/:userId/securityProfile` is backend-only (driven by Keycloak events) | `clinicadmin.js:281-305,528,654-663`; clinic `policy.rego:489-495`, `api/mappers.go:163-193` |
| SSO-required clinic invites | `/workspaces`: invite shows "Link Account", or a disabled Accept with an error | Clinic membership restrictions | `invite.restrictions.canAccept`; `restrictions.requiredIdp` | Backend-only: `PUT /v1/clinics/:id/membership_restrictions` | `workspaces.js:373-395`; clinic `policy.rego:666-688` |
| Patient-side banners (Uploader, Share Data, Donate, Share Proceeds, Update Type, Clinic Using Alt Range, Data Source Reconnect/Just Connected, Add Email, Send Verification) | Banner strip on patient data views | Data + per-user preferences | Each banner has a data condition, then is suppressed by preference keys `clicked<Id>BannerTime`, `dismissed<Id>BannerTime`, `seen<Id>BannerCount` (> maxUniqueDaysShown), `dismissedClinicAltRangeBannerTime-<clinicId>`, `clickedDonateBannerTime`/`dismissedDonateBannerTime` | Clinician/patient API with the user's own token: metadata preferences (platform-client `addOrUpdatePreferences`; path inferred `/metadata/:userId/preferences`) | `AppBannerProvider.js:84-197,226-266`; `appBannerHelpers.js:4`; `appBanners.js` interactionIds |
| Legacy clinician migration | `/clinic-details/migrate` flow | Clinic field `canMigrate` + legacy role | `clinic.canMigrate` (from clinic service) | Static legacy account | `pages/clinicdetails/clinicdetails.js:174,242`; `routes.js:166,341` |

### Clinic settings (non-tier clinic fields)

| Feature | Where in UI | Gate type | Exact gate | How a test can control it | Source refs |
|---|---|---|---|---|---|
| MRN required/unique | "MRN" vs "MRN (optional)" label and validation in Add/Edit Patient, Patient Email, Invites; MRN error marker in list | Clinic setting | `clinic.mrnSettings.required/unique` (`GET /v1/clinics/:id/settings/mrn`) | Backend-only (`PUT /v1/clinics/:id/settings/:settings` is service-only) | `PatientForm.js:74,106,307`; `ClinicPatients.js:371`; `clinicUtils.js:422-447`; clinic `policy.rego:690-736` |
| Clinic BG units | Units in patient list, TIDE, TIR filter labels, glycemic range select, PDF override, RPM | Clinic field | `clinic.preferredBgUnits` (default mg/dL) | Clinician API (admin): `PUT /v1/clinics/:id` (`preferredBgUnits`) | `ClinicPatients.js:937`; `TideDashboardV2/Cells.js:66,79`; `core/usePrintPDF/helpers.js:112`; clinic `api/mappers.go:51`, `policy.rego:188-194` |
| Clinic timezone | RPM report config default timezone | Clinic field | `clinic.timezone` | Clinician API (admin): `PUT /v1/clinics/:id` | `components/clinic/RpmReportConfigForm.js:122`; clinic `api/mappers.go:52-55` |
| Clinic country | Base-plan variant (US vs International Base); backend patient-limit applicability | Clinic field | `country !== 'US'` → `tier0101` (plan pill hidden, no limit). Backend: limit applies only if US (nil/empty country counts as US). | Clinician API (admin): `PUT /v1/clinics/:id` (`country`) | `clinicUtils.js:141-153`; clinic `clinics/clinics.go:144-166` |
| Patient tags / sites catalogue | Tags/Sites filters, columns, selectors | Clinic data | `clinic.patientTags`, `clinic.sites` (max 50 each) | Clinician API: tags create/update by any member, delete by admin; sites create/update/delete by admin | `clinicUtils.js:108-119`; clinic `policy.rego:584-656,810-847` |

### Environment and build configuration

| Feature | Where in UI | Gate type | Exact gate | How a test can control it | Source refs |
|---|---|---|---|---|---|
| LaunchDarkly client and project/env | All LD-gated features | Build-time env config | `LAUNCHDARKLY_CLIENT_TOKEN` is baked into the bundle by webpack DefinePlugin as `__LAUNCHDARKLY_CLIENT_TOKEN__`. It is a Docker build ARG passed once per image build by tools `artifact.sh` (`--build-arg LAUNCHDARKLY_CLIENT_TOKEN`). Inferred: images deployed to several envs share one LD environment. | Not controllable per test; see open questions | blip `webpack.config.js:25,150`; `config.webpack.js:33`; `Dockerfile:13-19,81-94`; `artifact.sh` → tidepool-org/tools `artifact/artifact.sh:50` |
| Disable LD context updates | Whole app | URL query | `?noLaunchDarkly=<any>` makes the middleware skip context updates. The context stays `user:anon` / `clinic:none`, so tier-dependent "LD loaded" checks stay false and redirect guards never fire. | Add the query param to the URL | `redux/utils/launchDarklyMiddleware.js:28-33` |
| LD local overrides | None currently | Dead code | `useLaunchDarklyFlagOverrides()` merges localStorage `launchDarklyOverrides`, but no component uses it (only unit tests) | Not usable today (inferred) | `core/hooks.js:218-226` |
| i18n / language | Browser-locale default language; user preference `displayLanguageCode` applied | Build-time env | `I18N_ENABLED` (default false) | Build-time only | `config.app.js:57`; `config.webpack.js:29`; `core/language.js:9-20`; `pages/app/app.js:336-337` |
| Pendo analytics and in-app guides | Pendo guides and tooltips can overlay UI (inferred from Pendo's role) | Build-time env + URL | `PENDO_ENABLED` (default true); `?noPendo` skips the middleware. The env label comes from a hostname map (qa1-5, int, prd, dev, local). | Add `?noPendo=true` to the URL | `config.app.js:58`; `redux/utils/pendoMiddleware.js:39-51,62-66` |
| Env/version label | Version string with env suffix (non-prd) | API host | Derived from the `API_HOST` first subdomain; omitted for `app` | n/a (display only) | `pages/app/app.js:255-280` |
| RX_ENABLED | None | Unused | Passed as a build-arg by tools `artifact.sh` but not referenced in blip develop | n/a | tools `artifact/artifact.sh:50`; no hits in blip |

---

## Supporting detail

### 1. LaunchDarkly initialisation and context

- **Provider.** `asyncWithLDProvider({ clientSideID: __LAUNCHDARKLY_CLIENT_TOKEN__, context: ldContext, options: { streaming: false, bootstrap: LAUNCHDARKLY_FLAG_DEFAULTS }, flags: LAUNCHDARKLY_FLAG_DEFAULTS })` (`app/bootstrap.js:102-126`). SDK `launchdarkly-react-client-sdk@3.0.9` (`package.json:123`).
- **Initial context.** Multi-context `{ kind: 'multi', clinic: { key: 'none' }, user: { key: 'anon' } }` (`redux/utils/launchDarklyMiddleware.js:13-20`).
- **`LOGIN_SUCCESS`** (`launchDarklyMiddleware.js:36-70`):
  - User context: `{ key: <userid> for clinicians, 'anon' for personal users, role: 'clinician'|'personal', application: 'Web' }`.
  - If the clinician belongs to exactly one clinic, the middleware also sets `user.permission: 'administrator'|'member'` and `clinic: { key: clinic.id, name, tier, application: 'Web' }`.
  - Clinicians in more than one clinic keep `clinic: none` until a clinic is selected.
- **`SELECT_CLINIC_SUCCESS`** sets `clinic { key, name, tier, application }` and `user.permission` (`launchDarklyMiddleware.js:72-96`). Selecting the private workspace or a null clinic resets the clinic context to `none`.
- **`LOGOUT_SUCCESS`** resets both contexts to the defaults (`launchDarklyMiddleware.js:98-101`).
- **Re-identify.** `ldClient.identify(ldContext)` runs only when the user key or clinic key changes (`pages/app/app.js:114-122`). Inferred: a tier change on the same clinic, or a flag change in the dashboard, is not picked up until reload or re-identify, because `streaming: false`.
- **Targetable attributes.** user: key (clinician userid only; all personal users share `anon`), role, permission, application. clinic: key (clinic id), name, tier, application. There is no environment attribute in the context. Actual targeting rules live in the LD dashboard and are not visible in code.
- **"LD loaded" heuristic.** Several gates treat `ldClient.getContext()?.clinic?.tier` being truthy as "LD has the clinic context" (`useAuthorizationGate.js:8`, `Prescriptions.js:84`, `PrescriptionForm.js:316`, `ClinicPatients.js:1100`).

### 2. Clinic tier → blip plan and entitlements (`app/core/clinicUtils.js:121-245`)

**Base-tier re-mapping.** It applies when the stored tier starts with `tier01`; the default is `tier0100` (`constants.js:101`). The first matching rule wins:

1. `country !== 'US'` → `tier0101`, International Base.
2. US and no `patientCountSettings.hardLimit` → `tier0103`, Active-sales Base.
3. US and `hardLimit.startDate` in the future → `tier0102`, Honored Base.
4. Otherwise the stored tier is kept.

| Effective tier | Plan name shown | Plan pill | Patient limit UI / enforced | rpmReport | summaryDashboard | tideDashboard | patientTags | clinicSites | exportPatientList (UI) | Backend export allowed |
|---|---|---|---|---|---|---|---|---|---|---|
| tier0100 | Base | yes | yes / yes (default 250) | – | – | – | – | – | – | no |
| tier0101 | Base (International) | **hidden** | no | – | – | – | – | – | – | no |
| tier0102 | Base (Honored) | yes | plan panel + warnings, not enforced in UI | – | – | – | – | – | – | no |
| tier0103 | Base (Active sales) | yes | plan panel ("Change to plan in progress") | – | – | – | – | – | – | no |
| tier0200 | Essential | yes | no | – | – | – | – | – | ✓ | **yes** |
| tier0201 | Essential | yes | no | – | ✓ | – | ✓ | ✓ | ✓ | no (inferred 403) |
| tier0202 | Professional | yes | no | – | ✓ | – | ✓ | ✓ | ✓ | no (inferred 403) |
| tier0300 | Professional | yes | no | – | ✓ | – | ✓ | ✓ | ✓ | **yes** |
| tier0301 | Professional | yes | no | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | no (inferred 403) |
| tier0302 | Professional | yes | no | ✓ | ✓ | – | ✓ | ✓ | ✓ | no (inferred 403) |
| tier0303 | Professional | yes | no | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | no (inferred 403) |
| tier0400 | Enterprise | yes | no | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | **yes** |
| any other string | (blank) | yes | no | – | – | – | – | – | – | no |

`entitlements.prescriptions` is `false` in every row.

Backend enforcement of the patient limit: `DoesClinicRequirePatientCountSettings = US && tier in {"", "tier0100"}`. `GET …/settings/patient_count` returns unlimited settings otherwise (`clinics/clinics.go:150-166`). Inferred: a stored `tier0102` or `tier0103` is therefore never enforced by the backend.

### 3. Who can change each clinic field (clinic service `auth/policy.rego`, master)

| Field / action | Endpoint | Allowed caller | Policy lines |
|---|---|---|---|
| Create clinic (tier defaults to tier0100; hardLimit 250 set by `NewClinicWithDefaults`) | `POST /v1/clinics` | Any authenticated user | 52-58; `api/clinics.go:53-86`; `clinics/clinics.go:276-286,320-325` |
| name, address, country, clinicType, clinicSize, phone, website, `preferredBgUnits`, `timezone` | `PUT /v1/clinics/:id` | CLINIC_ADMIN or backend | 172-194; `api/mappers.go:30-58` (tier is not mapped) |
| tier | `POST /v1/clinics/:id/tier` | Backend only | 204-210 |
| MRN / EHR / patient-count settings | `PUT /v1/clinics/:id/settings/:settings` | Backend only (members may GET mrn, ehr, patient_count) | 690-736 |
| Membership restrictions (SSO `requiredIdp`) | `PUT /v1/clinics/:id/membership_restrictions` | Backend only (admin may GET) | 666-688 |
| Clinician roles (CLINIC_ADMIN / CLINIC_MEMBER / PRESCRIBER) | `PUT /v1/clinics/:id/clinicians/:cid` | CLINIC_ADMIN or backend | 292-310 |
| Clinician security profile (MFA) | `PATCH /v1/clinicians/:uid/securityProfile` | Backend only | 489-495 |
| Patient tags | `POST`/`PUT /patient_tags` | Members; `DELETE` admin | 584-656 |
| Sites | `POST`/`PUT`/`DELETE /sites` | Admin | 810-847 |
| Suppressed notifications | `POST /v1/clinics/:id/suppressed_notifications` | Admin or backend (not read by blip) | 220-234 |
| Patient export | `GET /v1/clinics/:id/export/patients` | Admin AND tier ∈ {0200, 0300, 0400} | 448-455 |
| Merge report / merge | `POST …/reports/merge`, `POST …/merge` | Backend only on master | 212-218, 513-519 |
| Bulk patient creation | `POST /v1/clinics/:id/bulk/patients` | Admin or backend (no blip UI found) | 865-878 |

---

## (b) LaunchDarkly flag keys and defaults

Defaults come from `LAUNCHDARKLY_FLAG_DEFAULTS` in `app/bootstrap.js:102-114`. They are used as `bootstrap` values, which is what the UI sees before LD responds and, inferred, when LD is unreachable or the token is empty.

| Flag key | Default | Gates | Combined with |
|---|---|---|---|
| `showCpt95251` | `false` | CPT 95251 line in the TIDE patient-drawer CGM clipboard text | – |
| `showExtremeHigh` | `false` | "Extremely High" TIR filter option and TIR bar segment (patient list, TIDE) | – |
| `showPrescriptions` | `false` | Tidepool Loop Start Orders tab and pages; prescriber column and checkboxes | OR `entitlements.prescriptions` (always false) |
| `showRpmReport` | `false` | RPM Report in the Export menu | OR `entitlements.rpmReport`; AND showSummaryData |
| `showSummaryDashboard` | `false` | Summary dashboard patient list (columns, filters, period, upload reminder) | OR `entitlements.summaryDashboard` |
| `showSummaryDashboardLastReviewed` | `false` | "Last Reviewed" column on the patient list | AND showSummaryData |
| `showTideDashboard` | `false` | TIDE Dashboard tab and page | OR `entitlements.tideDashboard` |
| `showTideDashboardLastReviewed` | `false` | Legacy unrouted `pages/dashboard/TideDashboard.js` only (inferred no effect) | – |
| `showTideDashboardPatientDrawer` | `false` | Legacy unrouted TIDE only (inferred no effect) | – |
| `showWorkspaceMerge` | `false` | "Merge Workspaces" on `/workspaces` | AND admin of ≥1 clinic |
| `tideDashboardCategories` | `null` | Legacy unrouted TIDE only (inferred no effect) | – |

No other flag keys are read anywhere in blip, viz or tideline (`useFlags`/`useLDClient`/`withLDConsumer` search).

---

## (c) Open questions

1. **LD environment per Tidepool env.** The client-side ID is a build-time secret baked into the image (tools `artifact.sh` passes one `LAUNCHDARKLY_CLIENT_TOKEN`). No per-env values were found in blip, cluster-dev, tools-private or clinic-worker. Whether qa1-qa5, int and prd use the same LD environment, and therefore share flag targeting, is unknown. The context has no environment attribute, so env-specific targeting would have to use clinic or user ids.
2. **Actual LD targeting rules.** Which flags are on by tier, which by clinic id, and which globally cannot be determined from code. Someone with LD dashboard access needs to export them.
3. **Who sets `tier` in practice.** `POST /v1/clinics/:id/tier` is backend-only. No caller was found in clinic, platform or clinic-worker (likely an internal admin or sales tool). Which sub-tier codes (tier0201, 0202, 0301-0303) actually exist on QA clinics is unknown.
4. **Export Patient List mismatch.** The UI shows the menu item for tier0201, 0202, 0301, 0302 and 0303, but the policy allows only tier0200, 0300 and 0400. Inferred 403 for those; not verified at runtime.
5. **Workspace merge backend.** blip develop calls the user-session merge, report and duplicates endpoints. Clinic master allows them only for backend services; the admin-of-both rule is on unmerged branch `BACK-4617-merge-workspaces-permissions`. Which clinic build runs on each QA env is unknown.
6. **LD failure behaviour.** What `ldClient.getContext()` returns when LD init fails, which affects the redirect guards in TIDE and Prescriptions, depends on SDK internals. Not verified.
7. **Tags/Sites selector inconsistency.** The Add/Edit Patient form uses tier entitlements only, while the list filters use `LD OR tier`. Not verified in the UI.
8. **2FA / SSO account provisioning.** Whether test accounts can be put into the "2FA enabled" or "brokered (SSO)" state via an API (Keycloak admin) is outside these repos.
9. **Legacy TIDE flags.** `showTideDashboardLastReviewed`, `showTideDashboardPatientDrawer` and `tideDashboardCategories` remain in the defaults and are read only by the unrouted `pages/dashboard/TideDashboard.js`. It needs confirming that this file is intentionally dead.
