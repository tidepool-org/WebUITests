# Tidepool Web — Clinician UI Feature Inventory (qa2)

Explored: 2026-12-05, https://qa2.development.tidepool.org, as the shared QA clinician test account (display name "QA Test Clinic Admin").
App version (About dialog): **1.105.0-qa2**, "Latest Software Release Date: 2026-12-05", UDI `(01)00884400418012(11)261205(8012)1.105.0-3d4776a`.
Method: read-only exploration with Playwright MCP accessibility snapshots. Nothing saved/sent/deleted unless noted.

Legend: **[assert]** = things a test can check. **[data]** = test data needed. **[obs]** = observation (broken/slow/flaky/oddity).

---

## 0. Global / cross-cutting

- Keycloak host: `https://auth.qa.tidepool.org/realms/qa2/...` (client_id `blip`, PKCE, `response_mode=fragment`). App host: `https://qa2.development.tidepool.org`.
- Unauthenticated hit on `/` redirects to Keycloak `.../protocol/openid-connect/auth?...`.
- After login, clinician with multiple clinics lands on **`/workspaces`**.
- Third-party chat widget (Zendesk-like) injected as iframes on every app page: "Hi. Need any help?" bubble, "Close message from company", "Open messaging window". **[obs]** Can intercept clicks in the bottom-right corner; tests may need to hide/close it.
- **[obs] Console errors on every app load**: 404s for `GET /v1/clinics/{clinicId}/settings/ehr` and `GET /v1/clinics/{clinicId}/settings/mrn` for nearly every clinic the user belongs to (27 errors on first `/workspaces` load), plus `GET /v1/clinicians/{userId}/invites` 404 when there are no pending invites. Any "fail on console error" fixture (exceptionLogger) must allow-list these.

## 1. Login / Registration (Keycloak, realm `qa2`)

Route patterns: `auth.qa.tidepool.org/realms/qa2/protocol/openid-connect/auth?...` (start), `.../login-actions/authenticate?execution=...` (steps), `.../login-actions/registration?...`, `.../login-actions/reset-credentials?...`, `.../login-actions/restart?...` ("Not you?" / "Log In").
Page title on all Keycloak pages: "Sign in to Tidepool". Banner text "Tidepool".

### 1.1 Step 1 — Email (identity-first)
- Heading **"Log in to Tidepool"** (h1).
- Textbox **"Email"** (placeholder "Enter email", autofocused).
- Checkbox **"Remember me"**.
- Button **"Next"** (Enter key also submits).
- "Don't have an account?" + link **"Sign Up"**.
- Footer links: **"Get Support"** -> https://support.tidepool.org/, **"Privacy and Terms of Use"** -> https://tidepool.org/legal/; floating **"Help"** link -> http://support.tidepool.org/ (note: http, not https).
- Validation **[assert]**:
  - Empty email + Next -> field `aria-invalid`, message **"Please specify email."**
  - Unknown email -> **"This email doesn't belong to an account yet."** (**[obs]** account enumeration: reveals whether an email is registered.)
  - Malformed email (`notanemail`) -> same message "This email doesn't belong to an account yet." (no format validation message).

### 1.2 Step 2 — Password
- Shows the entered email as static text + link **"Not you?"** (restarts flow, `login-actions/restart?...&skip_logout=false`).
- Textbox **"Password"** + **"Show password"** toggle button.
- Link **"Forgot your password?"**.
- Button **"Next"**.
- Validation **[assert]**: empty password + Next -> **"Invalid username or password."** (field invalid). (Did not try wrong password to avoid lockout on shared account; expect the same message.)
- Successful login -> redirect to app `/` then `/workspaces` (multi-clinic clinician). ~3-5 s.
- No 2FA prompt was shown for this account (2FA/OTP step not observed; if enabled for an account it would appear after the password step).

### 1.3 Forgot password
- Heading **"Forgot Your Password?"**, text "We will send you a link to reset your password at the following email.", shows the email + "Not you?" link, button **"Next"** (sends email — not submitted).
- Route `.../login-actions/reset-credentials?...`.

### 1.4 Sign Up
- Step A: heading **"Which kind of account do you need?"**; radios **"Personal Account"** ("You want to manage your diabetes data. You are caring for or supporting someone with diabetes.") and **"Clinician Account"** ("You are a doctor, nurse, or other clinical or administrative staff who wants to use Tidepool at your clinic."). **"Next"** disabled until a radio is chosen.
- Step B (clinician): heading **"Create Your Clinician Tidepool Account"**; fields **Email**, **Password** (+Show password), **Confirm password** (+Show password); checkbox **"I accept the terms of the Tidepool Applications Terms of Use and Privacy Policy"** with links to https://tidepool.org/terms-of-use and https://tidepool.org/privacy-policy; **"Create Account"** disabled until the terms box is checked (no other client-side validation). Links: "Already have an account? **Log In**", "Need to manage data for yourself or someone you care for? Create a **Personal Account** instead." (`registrations/restart?...&role=patient`).
- Step B (personal): heading **"Create Your Personal Tidepool Account"**; Email/Password/Confirm password; **no terms checkbox**; "Create Account" disabled until fields filled; link "Create a **Clinician Account** instead" (`role=clinician`).
- Server-side validation on submit **[assert]** (clinician form, submitted with bad data — no account created):
  - "Invalid email address."
  - "Invalid password: minimum length 8."
  - "Password confirmation doesn't match."
  - After error the password fields are cleared and the terms checkbox is reset (Create Account disabled again).

## 2. Workspaces (`/workspaces`) and navigation chrome

### 2.1 Global header (all app pages)
- Logo link -> `/`.
- **Workspace switcher** button — accessible name "<Current Workspace> Open navigation menu" (e.g. "Private Workspace Open navigation menu", "QA Tier 4 Clinic (TIDE) Workspace Open navigation menu"). Opens a list of buttons "<Clinic Name> Workspace" for each clinic + "Private Workspace" (current one marked "Selected").
- **User menu** button — accessible name "<User full name> Choose workspace" (e.g. "QA Test Clinic Admin Choose workspace"). **[obs] a11y: the two header buttons' aria labels look swapped** ("Open navigation menu" on the workspace switcher, "Choose workspace" on the user-name menu). Menu items: each "<Clinic> Workspace", **"Manage Workspaces"**, **"Private Workspace"**, **"Account Settings"**, **"Logout"**.
- Footer: **"Get Support"** (https://support.tidepool.org/) and **"About"** button -> dialog "About Tidepool": Version (e.g. "Version 1.105.0-qa2"), "Tidepool Data Platform", "Latest Software Release Date: YYYY-MM-DD", UDI string, Manufacturer "Tidepool Project / 555 Bryant St., #429, Palo Alto, CA 94301", links "Privacy and Terms of Use" (tidepool.org/legal), "X" (x.com/tidepool_org), "Facebook"; "close dialog" button. **[assert]** version string matches deployed build.
- Chat widget iframes (see §0).

### 2.2 Workspaces page `/workspaces`
- Heading **"Welcome To Tidepool"** (h2); card heading **"Clinic Workspace"** (h3) "View, share and manage patient data"; button **"Create a New Clinic"**.
- One row per clinic membership: clinic name (h4) + **"Leave Clinic"** + **"Go To Workspace"**. The QA account belongs to 14 clinics: 2.71 uploader clinic, A Tide Clinic (No Sidedrawer), API Generated Clinic, QA Tier 1 Clinic, QA Tier 2 Clinic, QA Tier 4 Clinic (TIDE), Seagull Clinic, Uploader clinic- v2.64- Tier 3 clinic, uploader-2.66 … Uploader-2.70, uploader-v2.65.
- **Pending clinic invites** for the clinician would appear here (Accept/Decline) — not present for this account (`/v1/clinicians/{id}/invites` 404). **[data]** needs a pending clinician invite.
- **Leave Clinic** when the user is the only admin -> dialog **"Unable to leave <Clinic>"**: "Before you remove yourself from <Clinic>, please assign Admin permissions to at least one other Clinic member." + **"OK"** / "close dialog". (Confirm-leave variant for non-sole-admin not reachable with this account — every clinic tried showed the "Unable" dialog.) **[data]** a clinic with a 2nd admin to see the confirm-leave dialog.
- "Go To Workspace" -> `/clinic-workspace` (selected clinic kept in app state, not in URL).

### 2.3 Create new clinic `/clinic-details/new`
- Heading **"Create your Clinic Workspace"**; explainer text; link **"skip this step for now"** -> `/workspaces`.
- Fields: **Clinic Name** (text), **"What best describes your team?"** (select: Select one / Provider Practice / Healthcare System / Veterinary Clinic / Research Organization / Other), **Country** (select, ~250 countries, default "United States of America"), **State** (select of US states/territories; presumably switches per country), **Address**, **City**, **Zip code**, **Website (optional)** (placeholder "Website"), radiogroup **"Preferred blood glucose units"** (mg/dL / mmol/L), checkbox "By creating this clinic, your Tidepool account will become the default administrator. …" (id `adminAcknowledge`).
- Buttons **"Back"**, **"Create Workspace"** (disabled until valid + acknowledged).
- Inline validation on blur **[assert]**: "Please enter an organization name", "Please enter an address", "Please enter a valid website address with https:// at the beginning". (Zip "abc" did not error on blur.)
- **[obs] flaky-click**: clicking the acknowledge checkbox input directly is intercepted by an overlaid SVG (Playwright click times out); click the label text instead.

## 3. Clinic workspace (`/clinic-workspace…`) — explored in "QA Tier 4 Clinic (TIDE)" (Enterprise plan, 229 patients)

### 3.1 Clinic header bar (all clinic-workspace tabs)
- Clinic name; **"Share Code:"** value (e.g. `938G-ZFGZ-TPBT`) + icon button **"Copy Share Code"**; **"Plan:"** badge (aria "plan name", e.g. "Enterprise"); **"Patient Accounts: N"** (229).
- Button **"Workspace Settings"** -> `/clinic-admin` (see §4).
- On non-list pages (e.g. `/prescriptions/new`) a **"View Patient List"** button (`#profileNavigationButton`) replaces the tabs.

### 3.2 Tabs (tablist "Clinic workspace tabs")
| Tab | Route | Notes |
|---|---|---|
| Patient List | `/clinic-workspace` or `/clinic-workspace/patients` (used after Back from a patient / tab click) | default |
| TIDE Dashboard | `/clinic-workspace/tide-dashboard` | Tier-gated (only on TIDE-enabled clinics) |
| Invites (N) | `/clinic-workspace/invites` | count in label |
| Tidepool Loop Start Orders | `/clinic-workspace/prescriptions` | feature-flagged/tier-gated |
Tab presence varies by clinic tier/flags — **[assert]** per clinic tier (Tier 1/2/3/4 clinics exist in qa2 for this).

### 3.3 Patient List tab
**Initial state [assert]:** list is *hidden* by default for large clinics — text "Type a patient name in the search box or click Show All to display all patients." and an eye icon **"Toggle visibility"** (acts as "Show All"). After toggling, a **"Refresh patients list"** icon appears next to it. Visibility toggle state persists across navigation in the session.

**Toolbar controls**
- **"Add New Patient"** button (see 3.3.6).
- **Search** textbox (accessible name "Search", positioned at right end of the tab strip). Searches name and MRN (MRN `CLAUDEQA-TRIO` -> 1 hit). Debounced server-side search (~1 s).
  - Results banner **[assert]**: "Showing 11 patients that match your search" / "Showing 1 patient that matches your search" (singular/plural) + **"Clear Search"** link.
  - No results: "Showing 0 patients that match your search", "There are no patient accounts that match your search", "Clear Search".
- "Filter By" filter buttons (each opens a popover with "close dialog", **Clear**, **Apply**; active filter shows a "filter count" badge on the button, e.g. "Tags 1"):
  1. **Tags** (`Filter by patient tags`): text "Only patients with ALL of the tags you select below will be shown."; button **"Edit Tags"** (jumps to workspace tag management); in-popover **Search** box; checkbox per clinic tag (qa2 Tier4: -70, -Run, >, >70, ru, Run, runn, stackeddaily, tand, Tandemm, Test, TIDE); checkbox **"Patients without any tags"**. AND semantics.
  2. **Clinic Sites** (`Filter by clinic sites`, testid `site-filter-dropdown`): "Any patient with one or more of the clinic sites you select below will be shown."; **"Edit Sites"** button; Search box; checkbox per site (Alpha, BLARR, Bravo 3, Charlie, Thing); **"Patients without any sites"**. OR semantics. Search no-match: "No sites found that match your search. Check your spelling or try a different search."
  3. **Data Recency** (`Filter by last upload`, testid `data-recency-filter-dropdown`): "Device Type" radios **CGM / BGM**; "Data Recency — Tidepool will only show patients who have data within the selected number of days." radios **Today / Within 2 days / Within 14 days / Within 30 days**. **Apply disabled until both a device type and a recency are chosen.**
  4. **% CGM Use** (`Filter by cgm use`): radios **"Less than 70%" / "70% or more"**; Apply disabled until one chosen.
  5. **% Time in Range** (`Filter by Time in Range`): note "Only patients using the standard target range will be included."; checkboxes (units follow clinic BG units):
     - Very Low — "Greater than 1% Time <54 mg/dL"
     - Low — "Greater than 4% Time <70 mg/dL"
     - Not meeting TIR — "Less than 70% Time between 70-180 mg/dL"
     - High — "Greater than 25% Time >180 mg/dL"
     - Very High — "Greater than 5% Time >250 mg/dL"
- **Summary period**: label "Summarizing" + button **"Summarizing 14 days of data"** (`Filter by summary period duration`) -> popover "Summarizing Data — Tidepool will generate health summaries for the selected number of days." radios **24 hours / 7 days / 14 days (default) / 30 days**, **Cancel / Apply** (Apply disabled until changed).
- **Export** button (`Export options`, popover `#exportDropdown`) -> **"RPM Report"** and **"Patient List"** (`#export-patient-list`).
  - *Patient List* -> toast "Your patient list will download shortly." and downloads `patients-<epoch>.csv`. CSV: 2-line metadata header (`Report Date Time, Exported By, Exported By, Clinic Name, Workspace ID, Days of CGM Data Summarized, Total Patients`) then columns: Patient Name, Patient User ID, MRN, Date of Birth, Patient Email, Custodial Status, Account Created Date, Clinician Who Created Account, Clinic Sites, Patient Tags, Assigned Glycemic Range, Diabetes Type, Dexcom Status, Dexcom Last Modified Date, Abbott Status, Abbott Last Modified Date, Twiist Status, Twiist Last Modified Date, CGM Last Data Date, CGM Active Wear Time (%), CGM Days with Data, CGM Hours with Data, CGM Average Glucose mg/dL, CGM GMI (%), CGM Standard Deviation (mg/dL), CGM Coefficient of Variation (%), CGM Time in Level 2/Level 1 Hypoglycemia (%), CGM Time in Target (%), CGM Time in Level 1/Level 2 Hyperglycemia (%), BGM Last Data Date, BGM Average Glucose, BGM Readings/Day, BGM Total Readings, BGM Low Events, BGM High Events. **[obs]** export contained all 229 patients even though a tag+recency filter was active showing 1 patient (verify whether export should respect filters); metadata header has duplicate "Exported By" column name (name + email).
  - *RPM Report* -> dialog (`#rpmReportConfig`) heading **"RPM Report"**: "Set the start date (30 days max)", "By default, this range is 30 days. Adjust the end date to shorten the range. The start date is limited to 59 days prior to today."; date-range picker **Start Date** (`#rpm-report-start-date`, default today-29) / **End Date** (`#rpm-report-end-date`, default today) + **"Clear Dates"**; "Confirm your clinic's timezone" select (`#timezone`, ~600 IANA zones; defaulted to "Africa/Asmera" for this clinic — **[obs]** odd default); disclaimer "…will include all patients currently shown in the patient list. It will be downloaded as a .csv file…"; **Cancel** (`#configureRpmReportCancel`) / **Generate Report** (`#configureRpmReportConfirm`). A hidden `#rpmReportLimitInner` dialog exists (RPM report patient-count limit; `#rpmReportLimitClose`). **[obs] a11y:** the RPM dialog's accessible name is "Remove".
- **Active filter summary row [assert]**: "Showing N patient(s)" + chips such as "with | CGM data within 14 days" (x "Remove CGM data within 14 days filter") and "tagged | TIDE" (x "Remove TIDE filter") + **"Reset All Filters"** button. Filters persist across tab switches within the session.

**Table** (`table` accessible name "peopletablelabel" — **[obs]** raw i18n key leaking as aria label):
- Column headers: **Patient Details** (sortable), **Data Recency** (sortable, default sort = Data Recency desc, arrow icon), **Patient Tags**, group header **CGM** containing **GMI** (sortable) and **% Time in Range**, group header **BGM** containing **Avg. Glucose (mg/dL)** (sortable), **Lows** (sortable), **Highs** (sortable), "more info" icon (tooltip: "Low Events are a count of any BGM readings that are below 54 mg/dL / High Events are a count of any BGM readings that are above 250 mg/dL / Events are summed up over the currently selected time duration"), actions column.
- Sorting: header buttons; `aria-sort="ascending"/"descending"` set on `th` **[assert]**. Server-side sort.
- Row cells:
  - Patient Details: name + "DOB: YYYY-MM-DD" + ", MRN: …" + ", Type 1" (diabetes type if set). Row is clickable -> patient data view.
  - Data Recency: "CGM: Today" / "CGM: 30 days ago" / "CGM: 2026-11-04" and/or "BGM: …" (relative wording for recent, absolute date for older; color-coded). **[obs] bug: several rows show "BGM: 1969-12-31"** (epoch/null date rendering — e.g. Tiam Tidalwave, Tobias T Loop, Padmini Pinniped).
  - Patient Tags: up to 2 tag pills + "+N" overflow + pencil icon (testid `edit-tags-icon`, opens Edit Patient Details dialog); rows without tags show **"+ Add"** button (opens the same dialog).
  - GMI: "6.4 %" or "--".
  - % Time in Range: stacked bar (`.range-summary-bars` with segments `-veryLow/-low/-target/-high/-veryHigh`, `data-width` attrs). **Hatched bar = CGM use < 70%**. Hover popover **[assert]**: "1 % <54 | 3 % 54-69 | 83 % 70-180 | 11 % 181-250 | 2 % >250 | Units in mg/dL | % CGM Use: 96 %". Patients on non-standard range show "Alternate range in use" + "more info" tooltip: "TIR Unavailable: An Older/High Risk or Pregnancy target range is being used for this patient and the % TIR calculation is not available in this dashboard."
  - BGM Avg. Glucose: e.g. "134" + "<1 reading/day" / "159" + "3 readings/day"; Lows: "low" icon + count.
  - Actions: button "info" (testid `action-menu-<patientId>-icon`) -> menu `#action-menu-<id>` with: **Edit Patient Details** (`#edit-<id>`), **Manage Device Connections** (`#edit-data-connections-<id>`), **Print Report** (`#print-patient-data-<id>`), **Send Upload Reminder** (`#send-upload-reminder-<id>`), **Remove Patient** (`#delete-<id>`).
- Pagination: 50 rows/page; nav with "Go to previous page Previous" (disabled on p1), page number buttons 1..5, "Next Go to next page". **[data]** >50 patients.
- **[obs]** a persistent hidden "Loading..." text node sits above the table (may confuse text-based waits).
- **[obs] test data**: many duplicate-named patients (e.g. 17x "Beyincé Bathysphere", 9x "Cäcilia Coelacanth", 7x "Daniel Deepwater") — name-based selectors must be unique-aware.

#### 3.3.1 Edit Patient Details dialog (row menu or tag pencil)
- Heading "Edit Patient Details", section "Patient Details". Fields: **Full Name** (`#fullName`), **Birthdate** (`#birthDate`, mm/dd/yyyy), **MRN** (`#mrn`), **Email (optional)** (`#email`; **disabled for claimed/non-custodial patients**), **Diabetes Type (optional)** (react-select `#patient-form-select-diabetes-type`: Type 1, Type 2, Type 3c, Gestational, Pre-diabetes, LADA (Type 1.5), MODY/Monogenic, Other), **Target Range** (`#patient-form-select-target-range-preset`: "Standard (Type 1 and 2): 70-180 mg/dL", "Older/High Risk (Type 1 and 2): 70-180 mg/dL", "Pregnancy (Type 1): 63-140 mg/dL", "Pregnancy (Gestational and Type 2): 63-140 mg/dL"; helper "Target ranges follow ADA guidelines. Setting an alternate range will be used when viewing patient data, but will not be available in the dashboard view."), **Tags** (multi-select of existing clinic tags only — typing an unknown tag shows "No options", no create), **Sites** (multi-select).
- Buttons **Cancel** (`#editPatientCancel`), **Save Changes** (`#editPatientConfirm`, disabled until dirty & valid).
- Validation **[assert]**: empty name -> "Please enter the patient's full name"; bad date (13/45/2050) -> "Please enter a valid date in the requested format"; future date -> "Please enter a date prior to today"; MRN rules (when clinic MRN settings enabled) -> "Patient's MRN is invalid. MRN must meet the following criteria: All upper case letters or numbers / Maximum length: 25 characters / No spaces"; bad email -> "Please enter a valid email address".
- **[obs]** pressing Escape while a react-select menu is open closes the entire dialog (discarding edits, no confirm). Open react-select menus overlay and intercept clicks on following fields.

#### 3.3.2 Manage Device Connections dialog
- Heading "Manage Device Connections" (`#data-connections-title`); patient block (`#patient-details-fullName`, `#patient-details-birthDate`, `#patient-details-mrn` — shows "MRN: -" when empty).
- "Connect a Device Account — Invite patients to authorize syncing from these accounts. Only available in the US at this time."
- One row per provider: `#data-connection-dexcom`, `#data-connection-twiist`, `#data-connection-abbott` (logos are `img` with **no alt text** — **[obs] a11y**). Per-row state text/button: "Connected", **"Email Invite"** button (sends a connection request email — not clicked), and (per other rows/TIDE) "Invite Sent", "Invite Expired" (+ presumably "Resend Invite"/"Disconnected"/"Error"). **[data]** patients in each state (connected, pending, expired, error) and with/without email.
- Footer text "Have other devices with data to view? Tidepool supports over 85 devices… search for this patient in **Tidepool Uploader**…" (`#data-connections-restrictions-link` -> https://tidepool.org/products/tidepool-uploader/), button **Done** (`#data-connections-close`).

#### 3.3.3 Send Upload Reminder dialog
- Heading "Send Upload Reminder"; text "An upload reminder was last sent to <Name> on 06/04/2025 at 1:06 pm.Are you sure you want to send an upload reminder email?" (**[obs]** missing space after "pm."). Buttons **Cancel** / **Send** (`#resend-upload-reminder`). Only for patients with email. (Not sent.)

#### 3.3.4 Remove Patient dialog
- Heading "Remove <Name>"; "Are you sure you want to remove patient: <Name> from your list?" "You will no longer be able to see or comment on their data."; **Cancel** (`#patientRemoveCancel`) / **Remove** (`#patientRemoveConfirm`). (Cancelled.)

#### 3.3.5 Print Report dialog (row menu; same dialog as patient-view "Print"/"Get Report")
- Heading "Print Report". Sections, each with an enable checkbox (`name=enabled-<key>`, all checked by default), preset-day buttons and a custom date-range picker (Start/End Date + "Clear Dates"):
  - **AGP Report (CGM)** — presets 7 / 14 / 30 days (`#days-agpCGM-0..2`); custom range 90 days max.
  - **AGP Report (BGM)** — presets 14 / 30 days.
  - **Basics Chart** — 14 / 21 / 30 / 90 days (date inputs include time, e.g. "Nov 21, 2026 (7:00 AM)" — **[obs]** inconsistent format vs other sections).
  - **Daily Charts** — 14 / 21 / 30 / 90 days.
  - **BG Log Chart** — 14 / 21 / 30 / 90 days.
  - **Device Settings** (checkbox only).
  - **Tags** ("50 tags max") and **Clinic Sites** ("50 clinic sites max") checkboxes (include on report).
  - Buttons **Cancel** / **Print** (generates PDF in new tab).
  - Opening it loads patient data (fires `GET /metadata/{id}/settings` 404 and `GET /message/notes/{id}?starttime…` 404 for patients without them).

#### 3.3.6 Add New Patient dialog
- Heading "Add New Patient Account" / "Patient Details". Fields as Edit dialog with placeholders: Full Name ("Full Name"), Birthdate ("mm/dd/yyyy"), MRN ("MRN"), Email (optional, "Email") + helper "Adding the patient's email lets them upload data at home or connect other diabetes device accounts to share data with you on an ongoing basis.", Diabetes Type, Target Range (default "Standard (Type 1 and 2): 70-180 mg/dL"), Tags ("Add a Tag"), Sites ("Add a Site").
- Buttons **Cancel** (`#addPatientCancel`) / **Add Patient** (`#addPatientConfirm`, disabled until valid).
- Same inline validation messages as 3.3.1. Server-side duplicate checks (existing email/MRN) only on submit — not exercised. Successful add (not done) would create a custodial patient and, if email given, send an invite.

### 3.4 TIDE Dashboard tab (`/clinic-workspace/tide-dashboard`)
- Filters: **Tags**, **Clinic Sites**, **Data Recency** (`#last-data-filter-trigger`, popover `#lastDataFilters`: Today / Within 2 days / **Within 7 days** / Within 14 days — note different options than Patient List), **Summarizing 14 days of data**. (First-visit configuration dialog likely exists but was not shown since config already saved.)
- Category radiogroup: **Very Low** (default; "≥ 1% Time below 54 mg/dL"), **Low** ("≥ 4% Time below 70 mg/dL"), **Drop in TIR** ("Large Drop in Time in Range ≥ 15%"), **High** ("≥ 25% Time above 180 mg/dL"), **Very High** ("≥ 5% Time above 250 mg/dL"), **Low CGM Wear** ("< 70%"; table gains "CGM Use" column), **Meeting Targets** (no criteria text).
- Summary line "Showing N patient(s) | with | CGM data within 7 days".
- Patients table (`tideDashboardPatientsTable`): Patient Details (name/DOB/MRN), Avg Gluc., % Time < 54 (sortable), % Time < 70, Time in Range (bar), % TIR 70-180, % Δ TIR, Tags, Last Reviewed (date), More Options (menu: Edit Patient Details, Manage Device Connections). Footer "Showing patients 1 - 1 of 1" + pagination.
- **"Device Issues (N)"** collapsible section (icon "Data Issues Open Icon") with table `tideDashboardDataIssuesTable`: Patient Details (name + email), **Dexcom Connection Status** ("Invite Sent", "Invite Expired" with icon, "Connected"), Days Since Last Data, Tags, Last Reviewed ("19 days ago" / date / "-"), info menu.
- **[data]** TIDE needs patients in each category with fresh CGM data (only 1 patient had CGM within 7 days on qa2), patients with Dexcom connection states.

### 3.5 Invites tab (`/clinic-workspace/invites`)
- Table columns: Name, Birthday, (actions). Empty state **[assert]**: "There are no invites. Refresh to check for pending invites." + **Refresh** button. Tab label shows count "Invites (0)". **[data]** a patient-initiated share invite to the clinic (would show Accept/Decline).

### 3.6 Tidepool Loop Start Orders tab (`/clinic-workspace/prescriptions`)
- **"Create New Tidepool Loop Start Order"** button -> `/prescriptions/new`; **"Search Entries"** textbox; "Filter By" + **Status** filter (popover `#filterState`: Draft, Pending Approval, Submitted, Claimed, Expired, "Deselect All", "Apply").
- Table "Prescription List": Name, MRN (sortable), Date of birth (sortable), Status (sortable), Activation Code, actions. Empty: "There are no prescriptions to show."
- **[obs] BROKEN on qa2:** `/prescriptions/new` hangs on "Loading..." indefinitely — `GET /v1/devices/pumps` and `GET /v1/devices/cgms` return **503**. The app's error reporter then calls `GET /metrics/thisuser/blip - application error?...response[req][header][x-tidepool-session-token]=<JWT>...` which fails **431** — **[obs] security: the session token is being placed in a metrics URL query string.**

### 3.7 Patient tag & site management (opened from filter popovers' "Edit Tags"/"Edit Sites")
- **Edit Tags** dialog: "Add a Tag - You may add up to 50 tags" textbox (`#name`, **maxlength 20**) + **Add** (disabled when empty; enabled for a duplicate name — duplicate presumably rejected server-side, not tested); "Tags (12) - Click on the edit icon to rename the tag or trash icon to delete it."; table Name / Patients with Tag (count, testid `tag-<id>-numPatients`); per-row icons `edit-tag-button-<id>` and `delete-tag-button-<id>`; **Done** (`#edit-patient-tags-dialog-done`). Closing returns to the still-open Tags filter popover.
  - Rename -> dialog **'Update "<tag>"'**: "The tag's name will be updated for any patients associated with it." textbox prefilled; **Cancel** (`#patientTagUpdateCancel`) / **Update** (`#patient-tag-update-confirm`).
  - Delete -> dialog **'Remove "<tag>"'**: 'Are you sure you want to remove the tag: "<tag>" from the workspace?' **Cancel** (`#patientTagRemoveCancel`) / **Remove** (`#patientTagRemoveConfirm`).
- **Edit Sites** dialog: same pattern — "Add a Site - You may add up to 50 sites" (`#name`, **maxlength 200** — inconsistent with tags' 20), "Sites (5) - Click on the edit icon to rename the site or trash icon to delete it.", Name / Patients with Site, `edit-site-button-<id>`, `delete-site-button-<id>`, `site-<id>-numPatients`, **Done**.
- Tag/site management is **not** on the Workspace Settings page in this build — only reachable from the filter popovers (and possibly the TIDE filters).

## 4. Workspace Settings / clinic admin (`/clinic-admin`)

### 4.1 Workspace Details card
- Heading "Workspace Settings"; card "Workspace Details" (clinic icon) with **Edit** button; read-only lines: clinic name, "Type : Research Organization", "Address : 1235 going, plainfield AZ, 45203, US", "Preferred blood glucose units : mg/dL". **[assert]** values reflect saved profile.
- **Edit Workspace Details** dialog: **Clinic Name** (`#name`), **What best describes your team?** (`#clinicType`), **Country** (`#country`), **State** (`#state`; label switches to **"Province"** and options to Canadian provinces when Country=Canada), **Address** (`#address`), **City** (`#city`), **Zip code** (`#postalCode`, label "Postal code" for non-US), **Website (optional)** (`#website`), **Preferred blood glucose units** radios (`#preferredBgUnits-0` mg/dL / `#preferredBgUnits-1` mmol/L), **Cancel** / **Save Changes** (`#editClinicProfileSubmit`; enabled even when pristine; disabled when invalid). Validation: empty name -> "Please enter an organization name". Form resets on reopen. (Not saved.)
- **Not present in UI** for this clinic/build: plan/tier management, MRN settings (MRN rules are enforced via `/v1/clinics/{id}/settings/mrn`, which 404s for most clinics), EHR settings, patient-count limits. **[obs]** stray hidden form label text ("Clinic Name / Address / City / Zip code / Website (optional)") rendered at the end of the `/clinic-admin` body.

### 4.2 Clinic Members
- Buttons **"Invite New Clinic Team Member"** (-> `/clinic-invite`) and **"Export List"** (downloads `<Clinic Name>-YYYY-MM-DD HH_MM_SS <TZ>.csv` with columns Name, Email, Admin?, Pending?, Created, Updated, 2FA Enabled, 2FA Enabled On).
- **Search by Name** textbox (client-side filter; matches name and email). No match: "There are no results to show."
- Table "Clinician Table": columns **Name**, **Status**, **Permission**, **Role**, **Security** (all sortable header buttons) + actions. Row examples: pending invite row shows email only + Status "Invite sent" + Role "Clinic Member"; active rows show name + email, Permission "Prescriber" (when Loop finalization permission granted), Role "Clinic Admin"/"Clinic Member", Security "2FA Enabled" (icon w/ tooltip). Row testids `clinicianTable-row-<n>-more`.
- Row action menu (`#action-menu` — **[obs] duplicate DOM id per row**; menu does **not** close on Escape, only on backdrop click):
  - Active member: **Edit Clinician Information** (`#edit-<userId>` -> `/clinician-edit`), **Remove User** (`#delete-<userId>`) -> dialog "Remove <Name>": "<Name> will lose all access to this clinic workspace and patient list. Are you sure you want to remove this user?" **Cancel** / **Remove User**.
  - Pending invite: **Resend Invite** (`#resendInvite-<inviteId>`) and **Revoke Invite** (`#deleteInvite-<inviteId>`) — not clicked (they send/delete; may not confirm). **[data]** pending clinician invite (one exists on qa2).
  - Self row (QA Test Clinic Admin) has the same menu; removing self/last admin should be blocked — not tested.

### 4.3 Edit clinician (`/clinician-edit`, state-driven — no id in URL)
- Header with member name + email and a **Remove User** button.
- Role radios (`name=clinicianType`): **Clinic Admin** (`CLINIC_ADMIN`) "Clinic admins have complete access to a workspace and can manage patients, clinicians and the clinic profile." / **Clinic Member** (`CLINIC_MEMBER`) "Clinic members have limited access to a workspace and can only manage patients."
- Checkbox **"Tidepool Loop Start Orders Finalization Permission"** (`#prescriberPermission`) — shown on Loop-enabled clinics.
- Link-button **"Learn more about clinician roles and permissions"** -> dialog "Clinician Roles and Permissions" listing: Clinic Admin can: Edit clinic details; Add and remove clinician users; Change clinician permissions; Create patient accounts; Accept patient share invites; Remove patients from patient list; View and upload patient data. Clinic Member can: Create patient accounts; Accept patient share invites; View and upload patient data; View clinic members. **Close**.
- **Back** (`#cancel`), **Update Member** (`#submit`). Unsaved-change confirm dialog (`#confirmDialogCancel` / `#confirmDialogExit`) exists.
- **[obs] flaky-click**: role radio inputs are covered by a styled div — click the label text.

### 4.4 Invite team member (`/clinic-invite`)
- Heading "Invite Team Members"; **Email** textbox (`#email`, placeholder "Enter email address"); role radios (no default selected); Loop finalization permission checkbox; "Learn more…" link; **Back** / **Invite Member** (`#submit`, disabled until valid email + role).
- Validation **[assert]**: "Please enter a valid email address".
- Back with unsaved input -> dialog **"Unsaved Invite"**: "There are unsaved changes to this clinician invite which will be lost if you navigate away. Are you sure you want to discard this invite?" **Cancel** (`#confirmDialogCancel`) / **Discard Invite** (`#confirmDialogExit`).

## 5. Patient data views (`/patients/{patientId}/data[/view]`)

Explored with "Dexcom Account Data-diadata" (Dexcom API CGM only, data through today; id `3ecdf8ff-…`) and pump patients (see 5.9).

### 5.1 Entry & routes
- Click a row in Patient List / TIDE -> `/patients/{id}/data`. Default view for this CGM-only patient was **Trends** (URL stays `/data`).
- Per-view routes: `/data/basics`, `/data/daily?datetime=<epoch ms>`, `/data/bgLog?datetime=<epoch ms>`, `/data/trends` (default), `/data/settings` (Devices).
- **[obs]** Daily date navigation (prev/next) updates the title (e.g. "Sat, Dec 5, 2026" -> "Fri, Dec 4, 2026") but **does not update the `datetime` query param** — deep links/refresh won't reflect the viewed date.

### 5.2 Patient header (`#navPatientHeader`)
- **Back** (`#navPatientHeader_backButton`) -> clinic patient list. Patient name; "DOB: YYYY-MM-DD"; "MRN: …"; "Diabetes Type: Type 1" (only when set).
- **View Data** (`#navPatientHeader_viewDataButton`), **Edit Patient Details** (`#navPatientHeader_profileButton` -> same Edit Patient Details dialog as §3.3.1), **Upload Data** (`#navPatientHeader_uploadButton` -> dialog **"Launching Uploader"**: "If you don't yet have the Tidepool Uploader, please install the appropriate version below" + **Download for Mac** / **Download for PC**; also attempts to launch the desktop Uploader via protocol handler).

### 5.3 Data-source banners
- **"Data Source Reconnect Invite banner"** (`#dataSourceReconnectInvite`): warning icon + "Tidepool is no longer receiving Dexcom data from your patient's account. Would you like to email them an invite to reconnect?" + **"Invite to Reconnect"** (sends email — not clicked) + **"Close banner"** (dismissed during exploration; may persist per user). **[data]** patient with a Dexcom connection in error state. Other banners likely exist for other providers/states (Abbott/twiist, "data connection pending", "Add device"), not observed.

### 5.4 Sub-nav (all views)
- Tabs (links with classes `js-basics`, `js-daily`, `js-bgLog`, `js-trends`, `js-settings`): **Basics**, **Daily**, **BG Log**, **Trends**, **Devices**; active tab has `patient-data-subnav-active`.
- Date range/title + navigation links **back** (`a.js-back`), **next** (`a.js-next`), **most recent** (`a.js-most-recent`); next/most-recent get `patient-data-subnav-disabled` at the latest date. **[obs] a11y:** these three nav links have no accessible name (empty link text).
  - Basics/Trends title: "Nov 21, 2026 (8:00 AM) - Dec 5, 2026 (8:00 AM)"; Daily: "Sat, Dec 5, 2026"; BG Log: date range.
- **Export Data** (`a.js-export`) and **Print** (`a.printview-print-icon`, aria "Print PDF report").
- Right-rail controls common to most views: **Refresh** button, **Copy as text** button (copies stats summary to clipboard), **BGM / CGM** two-option toggle (`.TwoOptionToggle--*`; disabled when the patient has only one source; **[obs] a11y:** not a button/switch role), **Filter Devices N** expander -> region with one checkbox per upload/data set (e.g. 4x "Dexcom (from Dexcom Account)" — **[obs]** indistinguishable duplicate labels).
- Stats (ids `#Stat--<key>`), each with "Hover for more info" icon tooltip:
  - `timeInRange` "Avg. Daily Time In Range" (5 bars + legend <54 / 54-69 / 70-180 / 181-250 / >250 mg/dL; collapsible chevron). Tooltip: "Time in Range (TIR): Percentage of time readings falling within the target range over the selected period. How we calculate this: Percentages are calculated using deduplicated data, rounded to the nearest whole percent. In rare cases where rounding causes totals to exceed or fall short of 100%, we add or subtract 1% from the High (181-250 mg/dL) category per AGP guidance to maintain consistency."
  - `averageGlucose` "Avg. Glucose (CGM)" (e.g. 129 mg/dL, slider marker), `sensorUsage` "Sensor Usage" (96 %), `totalInsulin` "Avg. Daily Insulin Ratio" (Basal/Bolus/Other donut; "--" without pump), `averageDailyDose` "Avg. Daily Insulin" (0.0 U) with **Weight** spinbutton + units combobox (kg/lb) and computed "Daily Dose ÷ Weight" ("--U/kg") — weight input is local-only, "Avg. Daily Carbs" (Basics), `glucoseManagementIndicator` "GMI (CGM)" (6.4 %), `standardDev` "Std. Deviation (CGM)" ("( 83 - 175 )" range + 46 mg/dL), `coefficientOfVariation` "CV (CGM)" (36 %).
  - Daily view uses per-day variants: "Time In Range", "Total Insulin", "Total Carbs".
  - BG Log stats: "Avg. Daily Readings In Range", "Avg. Glucose (BGM)", "Std. Deviation (BGM)", "CV (BGM)".
- **[obs]** A visible-to-text "Loading..." node persists on every data view after load.

### 5.5 Trends (`/data/trends`, default)
- Domain buttons **1 week / 2 weeks / 4 weeks** + caption "14 days in view".
- Day-of-week filters: weekday checkbox + M Tu W Th F chips; weekend checkbox + Sa Su chips (`#trendsSubNav`).
- CGM chart (`#cbgTrends`, `#cbgSlices`, 30-min bins `#cbgSlice-<msOfDay>-{top10,bottom10,upper15,lower15,innerQuartiles}`, `#cbgMedian-median`), y-axis 54/70/180/250, x-axis 12 am…9 pm.
- Legend/visibility checkboxes: **100% of Readings**, **80% of Readings**, **50% of Readings**, **Median** (all checked by default).
- Hover a slice -> tooltip with time window ("1:00 pm - 1:30 pm") and percentile values; hovering a day's trace dot -> date tooltip ("Thursday, December 3"). Date-trace circles (`#cbgDateTraces circle`) overlay slices and intercept hover — target circles or use `force`.
- BGM mode (when toggle enabled) shows SMBG trends instead. **[data]** patient with both BGM and CGM to exercise toggle.

### 5.6 Basics (`/data/basics`)
- Sections: **BG readings** (Avg per day, Total, Meter, Manual, Calibrations, Below 54 mg/dL, Above 250 mg/dL with counts and %), calendar heat-grid Mon–Sun with dates for the 14-day range (+ trailing days), **Insulin** ("There are no bolus events to display for this date range."), **Site Changes** ("This section requires data from an insulin pump, so there's nothing to display."), **Basals** ("There are no basal events to display for this date range."). With pump data these become per-day calendars with counts; Site Changes has a source selector (cannula/tubing fill) for some pumps. **[data]** pump patient.

### 5.7 Daily (`/data/daily?datetime=…`)
- Title "Sat, Dec 5, 2026"; scrollable multi-day timeline with day labels ("Sunday, November 29" …).
- Pools (ids): `poolEvents` (Events / notes row), `poolBG` (Glucose mg/dL; cbg circles classed `d3-bg-{very-low,low,target,high,very-high}`, smbg circles), `poolBolus` (Insulin U & Carbohydrates g; legend delivered / undelivered / carbs), `poolBasal` (Basal Rates U/hr; delivered / scheduled). Guideline labels 70 / 180 / 250.
- Hover CGM point -> tooltip "7:25 am | Glucose (mg/dL) | 80". (Bolus/basal/carb/device-event tooltips need pump data.)
- **Notes**: clicking an empty spot in the Events pool (cursor "cell") opens the new-note form (`.messageform`): datetime label "December 5 at 1:29 pm" + **Change** link (reveals `input[type=time].messageform-time` and `input[type=date].messageform-date`), textarea placeholder "Type a new note here ...", **Cancel** / **Post** (Post disabled while empty). Existing notes render as icons in the Events pool and open a thread with replies. (Nothing posted.) **[data]** a patient with existing notes ("Claude QA Notes Only" exists on qa2). An overlay div (`#tidelineMain`) intercepts Playwright clicks on the pool — dispatch click on the `#poolEvents_fill rect`.

### 5.8 BG Log (`/data/bgLog?datetime=…`)
- Empty state (no SMBG): "The BG Log view shows a history of your finger stick BG data, but it looks like you haven't uploaded finger stick data yet." / "To see your data in the BG Log view, upload your pump or BG meter." / "If you just uploaded, try refreshing." + **Refresh**. **[obs]** patient-facing wording ("your") shown to clinicians.
- Controls: **Values** toggle (show numeric values), Copy as text, BGM stats. **[data]** BGM patient for the populated grid & hover tooltips.

### 5.9 Devices (`/data/settings`)
- **Devices** section: **Add a Device** (opens Manage Device Connections dialog §3.3.2), per-connection status line e.g. "Error Connecting - Last update 3 minutes ago" + **Resend Invite**.
- **Therapy Settings** empty state: "This section shows basal rates, carb ratios, sensitivity factors, and more. To see Therapy Settings, upload data from a pump. If you just uploaded try refreshing." + Refresh. (Populated pump settings: see §5.11.)
- Fires `GET /message/notes/{id}?starttime=&endtime=` with empty params -> 404 (**[obs]**).

### 5.10 Export Data dialog ("Export Patient Data")
- "Export data from the last" presets **14 days / 30 days / 90 days** (`#export-days-0..2`); "Or select a custom date range (90 days max)" (`#export-start-date` / `#export-end-date`, react-dates range picker with month nav "Move backward/forward to switch to the previous/next month", future dates blocked, **[obs]** day cells announce "…as your check-in date" — react-dates default hotel phrasing); **Units** radios mg/dL / mmol/L (`#bgUnits_mg/dL`, `#bgUnits_mmol/L`); **File Type** radios Excel / JSON (`#format_excel`, `#format_json`); **Cancel** / **Export**.
- Exported 14 days Excel -> `TidepoolExport.xlsx` (~0.5 MB) with sheets "EXPORT ERROR", "CGM", "Device Event". **[obs]** the "EXPORT ERROR" sheet says "Due to the size of your export, Tidepool was unable to retrieve all of your data at one time. If your data appears incomplete, try the export again using a smaller date range." — even for only 14 days (this patient has 4 duplicate Dexcom data sets).

### 5.11 Print (patient view)
- Same "Print Report" dialog as §3.3.5. In patient view the trailing checkboxes were **Device Settings** and **Tags** (no Clinic Sites for a patient with no sites). **[obs]** unchecking every report still leaves **Print** enabled (no "select at least one" validation).
- Print -> opens a new tab (`about:blank` then `blob:https://qa2…/<uuid>` PDF) after ~5-10 s. **[assert]** new page with blob URL / PDF content type.

### 5.12 Pump patient specifics (e.g. "Claude QA Tandem", "Claude QA Tidepool Loop")
- **Default view is Basics** for pump patients (Trends for CGM-only).
- Header shows "Diabetes Type: —" when unset.
- **Banner** for custodial patients without email: "Add <Name>'s email to invite them to upload and view data from home" + **Add Email** -> dialog **"Add a Patient Email"**: "Patient Email Address" (`#email`, placeholder "Email Address"), "Please set the email address for this patient account.", "We will send an invitation to this email address. Please note that the recipient will be given the opportunity to claim this Tidepool account.", **Cancel** (`#patient-email-modal-close`) / **Send Invite** (`#patient-email-modal-submit`, disabled until valid). (Not sent.) **[obs]** duplicate `#email` ids exist in DOM (hidden Edit Patient dialog + this one).
- Basics with pump: "BG readings — This section requires data from a blood-glucose meter, so there's nothing to display."; **Insulin** (Avg per day, Total, Calculator, Correction, Override, Manual, Extended, Interrupted, Underride, Automated + calendar); **Site Changes** with source selector **Cannula Fill / Tubing Fill** (selection is persisted to the patient's settings — not clicked) and per-day "10days", "x4" annotations; **Basals** (or empty state).
- Extra stats: "Avg. Daily Time In Automation" (Manual / Automation, % and duration), "Avg. Daily Time In Activity" (Sleep / Exercise), "Avg. Daily Carbs". GMI shows "--" when sensor usage is low (38%).
- Daily (pump): sub-nav date has a calendar icon (aria "Choose custom date range") -> dialog **"Chart Date"** "Select a specific day" single-date picker (`#chart-date`) + "Clear Date" + **Cancel / Apply**. Events row has a "+" add-note icon. Legends: Glucose low…high dots; Insulin "carbs / undelivered / delivered / automated"; Basal "scheduled / delivered / automated". Tooltips: bolus "9:00 am | Delivered | 0.300 | U"; preset/override marker "2:00 pm - 3:42 pm | Preset | Workout | Correction Range (mg/dL) | 140-160". Elements: `g.d3-bolus-group#bolus_group_<hash>`, `g.d3-basal-group`, `g.d3-basal-marker-group-override-physicalActivity-…`. Hover via dispatching `mouseover` on the inner rect is reliable.
- **Daily URL inconsistency [obs]:** sometimes `/data/daily?datetime=<ms>` and sometimes `/data/daily` with no param.
- Devices (pump with settings, Tidepool Loop): when no data connection — "Connect a Device Account — Does your patient have a Dexcom, FreeStyle Libre, or twiist account? Automatically sync data from these accounts with the patient's permission." card. **Therapy Settings**: device dropdown (`#device-selection`, popover `#deviceSelection` with device list + Cancel/Apply), "— View settings from" period dropdown (`#settings-selection`, popover `#settingsSelection` "Past therapy settings" list e.g. "Oct 21, 2026 - Nov 04, 2026 : Active for 14 days" + Cancel/Apply), "more info" tooltip (`#device-settings-info`: "If multiple device settings changes were made in a single day, only the final settings are shown."), "Active at Upload on Oct 21, 2026", **Copy as text**, tables: **Basal Rates** U/hr (Start time / Value / Total), **Correction Range** mg/dL (Start time / Low / High), **Carb Ratios** g/U, **Insulin Sensitivities** mg/dL/U, **Insulin Settings** (Maximum Basal Rate, Maximum Bolus, Insulin Duration). Device-specific layouts exist per manufacturer (Tandem, Medtronic, Omnipod, Animas, Loop, twiist…) — qa2 has "Claude QA <Manufacturer>" patients for each. **[data]**
- Patient with **no data at all** ("Claude QA Notes Only") -> "Welcome" empty state: "Connect a Device Account …", "Upload Data Directly with Tidepool Uploader — Tidepool Uploader supports over 85 devices. Download Tidepool Uploader to get started.", "Already uploaded? **Click to reload.**", "Need help? Email us at **support@tidepool.org** or visit our **help page**." (http://support.tidepool.org/), **Refresh**.

## 6. Account settings (`/profile`)
- Reached via user menu -> **Account Settings**. **Back** (`#account-settings-back`) goes to `/workspaces` (not to the previous page).
- Heading "Account Settings"; external link **"Get support managing your account"** -> https://support.tidepool.org/hc/en-us/articles/360029368972-How-to-Change-your-Account-information.
- **Profile & Security Settings** card: full name, "Email address: …", "Job title: Clinic Manager"; **Edit Personal Details** button.
  - Dialog "Edit Personal Details": **Name** (`#fullName`), **Email** read-only + **Update Email** button, **Job title (optional)** select (`#role`: Select a job title, Clinic Manager, Diabetes Educator, Dietician, Endocrinologist, Front Desk, Health Professions Student, IT/Technology, Medical Assistant, Nurse/Nurse Practitioner, Primary Care Physician, Physician Assistant, Pharmacist, Other), **Cancel** / **Save Changes**. Validation: empty name -> "Please enter your full name" (Save disabled).
  - **Update Email** -> Keycloak `…/auth?…&kc_action=UPDATE_EMAIL` -> "Please re-authenticate to continue" (email + Next, then password) -> page **"Update email"**: "Enter your new email address to update your account." **New email** (prefilled), checkbox "Log out of all other devices and active sessions", **Cancel** / **Update Email**. Cancel -> `/login?dest=/profile#…kc_action_status=cancelled…` -> back to `/profile#state=…&code=…` (**[obs]** OAuth `code`/`session_state` left in the URL fragment).
- **Security** section:
  - "Manage password — Last updated Sep 1, 2026 (3:50pm)" + **Update Password** -> Keycloak required action `UPDATE_PASSWORD`: heading "Enter new password", **New password** / **Confirm password** (+Show password), checkbox "Log out of all other devices and active sessions", **Cancel** / **Update Password**. (Cancelled; no re-auth prompt when recently authenticated.)
  - "Two-factor authentication (2FA) — Disabled" + explainer + **Set up 2FA** -> dialog **"Before setting up 2FA"**: "Only set up two-factor authentication (2FA) on individual clinic accounts. Create separate accounts for each team member before continuing." / "Verify there are at least two clinic admins in your clinic workspace. This helps ensure your clinic can recover access if an admin is ever locked out." **Cancel** / **I understand** (-> Keycloak TOTP setup; not continued). Enabled state would show "Enabled" + disable option. **[data]** a 2FA-enabled clinician (pragna C on qa2) to cover the 2FA login step & member "2FA Enabled" badge.
- No language, units, or notification-preference settings exist for clinician accounts in this build.

## 7. Private Workspace (`/patients`)
- Switcher option "Private Workspace" -> `/patients`. Heading "Patients", **Add New Patient**, **Search**, **Toggle visibility** (Show All); same "Type a patient name in the search box or click Show All…" initial text.
- Table: **Patient Details** (name + email), **Birthday**, **MRN**, actions (testids `peopleTable-row-<n>-fullName/-birthDate/-mrn/-more`). Row menu has only **Remove Patient** (`#delete-<id>`). qa2: 3 directly-shared patients.
- Add New Patient (private): simpler form — Full Name, Birthdate, **MRN (optional)**, Email (optional) + helper text; no diabetes type/target range/tags/sites. **Cancel** / **Add Patient**.

## 8. Tier / plan differences (same clinician, different clinics)
| Clinic (qa2) | Plan badge | Header count | Tabs | Patient list |
|---|---|---|---|---|
| QA Tier 1 Clinic | **Base** | "Patient Accounts: 2 **(248 remaining)**" | Patient List, Invites | Simple table: Patient Details (name+email), Birthday, MRN, actions; Search (`#patients-search`); **no filters/summary/export**; row menu: Edit Patient Details, Manage Device Connections, Print Report, Remove Patient (**no Send Upload Reminder**) |
| QA Tier 2 Clinic | **Essential** | "Patient Accounts: 16" | Patient List, **Invites (1)** | Simple table + **Export** button; no filters |
| QA Tier 4 Clinic (TIDE) | **Enterprise** | "Patient Accounts: 229" | Patient List, TIDE Dashboard, Invites, Tidepool Loop Start Orders | Full dashboard (§3.3) |
- Base-plan Workspace Settings adds a **"Workspace Plan"** card: "Base — This plan allows for a limited number of patient accounts." + **"Unlock plans"** link (`#clinicPatientLimitResolutionLink` -> https://tidepool.org/providers/tidepoolplus/plans, new tab). Clinician table has no "Permission" column on non-Loop clinics.
- **[obs]** header patient count vs rows shown differs by one in Tier 1 (2 vs 3 rows) and Tier 2 (16 vs 17 rows) — verify counting rules (pending/custodial?).
- Tier 2 **Invites (1)** — a real pending patient share invite ("1 2", Birthday 2025-05-01) with **Decline** / **Accept** buttons (not clicked). Good **[data]** fixture for invite tests but accepting/declining consumes it.
- Patient-limit reached states (Base plan at 250) — not reachable here. **[data]**

## 9. TIDE patient drawer (`/clinic-workspace/tide-dashboard?drawerPatientId=<id>&drawerTab=<0|1>`)
- Clicking a TIDE patients-table row opens a right **MUI Drawer** (deep-linkable via query params).
- Header: patient name, DOB, "Last Reviewed 2025-04-08", **Mark Reviewed** button (updates review state — not clicked), **close** (aria "close") — closing strips the query params.
- Tabs: **Overview** (`drawerTab=0`), **Stacked Daily View** (`drawerTab=1`); buttons **View Data** (-> patient data view) and **Copy as Text**.
- Overview: "Tidepool Summary: Changes Since Last Time Period" (previous 14-day window, e.g. "November 8 - November 21, 2026 (14 days)") with rows Time in Very Low / Low / Target / High / Very High / Time CGM Active, each "Did not change" / "Increased by 5%" / "Decreased by 4%" + "Was N%"; embedded **AGP Report** (CapturAGP v5.0): "Time in Ranges — Goals for Type 1 and Type 2 Diabetes", Time Range, Time CGM Active 96.2%, Average Glucose (Goal <154 mg/dL) 127 mg/dL, GMI (Goal <7%) 6.3%, Glucose Variability (Goal <= 36%) 35.7%, AGP chart, Daily Glucose Profiles, IDC copyright line.
- Stacked Daily View: one mini glucose chart per day (newest first), "Showing 7 of 14 days", **View More**, **Back to Top**.
- **[obs]** the drawer's metrics for the same patient (Avg 127 / GMI 6.3% for Nov 22–Dec 5) differ slightly from the patient Trends view (129 / 6.4% for "Nov 21 8:00 AM – Dec 5 8:00 AM") because the windows differ — a cross-view consistency test should align date ranges.

## 10. Session, routing & error handling
- Unknown route (e.g. `/this-route-does-not-exist`) while logged in -> `/login` -> silently re-auths -> lands on `/clinic-workspace` (last selected clinic is remembered). **No 404 page.**
- Deep link while logged out (`/clinic-workspace`, `/patients/{id}/data/trends`) -> `/login?dest=<encoded path>` -> Keycloak -> after auth returns to the dest. **[assert]** dest round-trip.
- Hard reload resets the patient-list "Show All" visibility toggle (it persists only within the SPA session).
- Keycloak access token lifetime ~180 s; the app refreshes it silently ("[KEYCLOAK] Refreshing token: forced refresh … Token expires in 180 s" logs). Long-running tests rely on this refresh.
- `silent-check-sso.html` iframe warning: "An iframe which has both allow-scripts and allow-same-origin…".
- **Logout** (user menu) -> `/` -> Keycloak login step 1. After logout, protected routes redirect to login.
- **[obs] error reporter leaks token & fails:** on deep-linking to a patient the app probes `GET /v1/clinics/{clinicId}/patients/{patientId}` for **every** clinic the clinician belongs to (13x 404), and each failure fires `GET /metrics/thisuser/blip - application error?...response[req][header][x-tidepool-session-token]=<JWT>…` which returns **431 Request Header Fields Too Large**. Console showed 56 errors on that single page load.
- Other recurring console noise to allow-list: `/v1/clinics/{id}/settings/ehr` 404, `/v1/clinics/{id}/settings/mrn` 404, `/v1/clinicians/{userId}/invites` 404, `/confirm/invite/{userId}` 404, `/metadata/{patientId}/settings` 404, `/message/notes/{patientId}?starttime…` 404, LaunchDarkly "bootstrap data did not include flag metadata" warning, react-i18next "You will need to pass in an i18next instance" warning, MUI "Blocked aria-hidden on an element because its descendant retained focus" warnings when dialogs/popovers close.
- No unsupported-browser screen observed (Chromium). No global maintenance/announcement banner observed.

## 11. Test-data checklist (what a suite needs on the target env)
- Clinician in **multiple clinics** of different tiers (Base/Essential/Enterprise+TIDE+Loop) and as **sole admin** (Leave-clinic blocked) + a clinic with **2 admins** (Leave-clinic confirm path).
- **Pending clinician invite** to the user (workspaces page accept/decline) and **pending clinician invite from the clinic** (Resend/Revoke).
- **Pending patient share invite** to a clinic (Invites tab Accept/Decline) — exists in QA Tier 2 Clinic.
- Patients with: CGM data within today/2/7/14/30 days; BGM-only; CGM+BGM (toggle); pump with settings per manufacturer (Tandem, Medtronic, Omnipod, Loop, twiist, Animas…); **no data** (Welcome empty state); notes/messages; alternate target ranges (Older/High Risk, Pregnancy) for "Alternate range in use"; low CGM wear (<70%, hatched bar); each TIDE category; Dexcom/Abbott/twiist connections in Connected / Invite Sent / Invite Expired / Error states; custodial without email (Add Email banner); claimed (email disabled in edit form); tags & sites assigned; >50 patients for pagination; unique names (qa2 has many duplicates).
- A 2FA-enabled clinician for the 2FA login prompt.
- Clinic MRN settings enabled vs disabled (MRN validation differs).

## 12. Consolidated observations (broken / flaky / odd)
1. **Broken:** `/prescriptions/new` (Create New Tidepool Loop Start Order) spins forever — `/v1/devices/pumps` & `/v1/devices/cgms` return 503.
2. **Security-ish:** client error reporter puts the `x-tidepool-session-token` JWT in a `/metrics/...` URL query string (and gets 431). Patient deep links probe every clinic (N x 404). OAuth `code`/`session_state` left in `/profile#…` after Keycloak actions. Login step 1 reveals whether an email is registered.
3. **Data display bug:** "BGM: 1969-12-31" in Data Recency for several patients (epoch/null).
4. **Export:** patient-list CSV ignores active filters (229 rows with 1 shown); 14-day patient Excel export includes an "EXPORT ERROR" sheet ("Due to the size of your export…").
5. Daily view prev/next does not update `?datetime=`; `/data/daily` sometimes has no `datetime` param.
6. Print dialog allows Print with every section unchecked.
7. Patient count in clinic header off by one vs rows (Tier 1 & 2).
8. RPM Report default timezone "Africa/Asmera".
9. Copy/typo: "…at 1:06 pm.Are you sure…" (missing space); BG Log empty state addresses the clinician as the patient ("your finger stick BG data").
10. **A11y:** swapped header button labels ("Open navigation menu"/"Choose workspace"); table aria-labels are raw keys ("peopletablelabel", "tideDashboardPatientsTable"); RPM dialog named "Remove"; data-connection logos lack alt; sub-nav prev/next/most-recent links have no names; BGM/CGM toggle not a button/switch; react-dates "check-in date" phrasing; duplicate DOM ids (`#action-menu` per clinician row, two `#email` inputs); `i18n="[object Object]"` attribute rendered in TIR cells.
11. **Flaky-click hazards for Playwright:** chat widget iframe (bottom-right) intercepts clicks on menu items near the bottom (e.g. clinician "Edit Clinician Information") — close it first or hide via CSS; styled checkbox/radio inputs are covered by SVG/div overlays (click labels); open react-select menus overlay subsequent fields; action menus on `/clinic-admin` & TIDE don't close on Escape (click the invisible backdrop `#action-menu > div:first-child`); Trends date-trace circles intercept hovers on slices; Daily events pool is covered by `#tidelineMain` overlay (dispatch events on SVG elements); persistent hidden "Loading..." text on list/data pages; PDF print takes ~5-10 s and opens `about:blank` before the blob URL.
12. Inconsistencies: tag name maxlength 20 vs site name maxlength 200; Data Recency options differ between Patient List (Today/2/14/30) and TIDE (Today/2/7/14); patient-list and TIDE patient-view metrics use different windows; Back from Account Settings always goes to `/workspaces`.

## 13. Actions taken during exploration that touched state (for transparency)
- Downloaded (read-only) a patient-list CSV, a clinician-list CSV, one patient Excel export and one PDF print (files were saved under the repo's `.playwright-mcp/` scratch dir by the MCP server and deleted afterwards).
- Applied/cleared list filters and summary toggles (client-side view state only).
- Dismissed the Dexcom "Invite to Reconnect" banner on "Dexcom Account Data-diadata" and the chat-widget greeting bubble (dismissal may persist for this user).
- Re-authenticated once in Keycloak for the Update Email flow (then cancelled). No profile, patient, clinic, member, tag, site, invite, or password data was saved, sent, or deleted.
