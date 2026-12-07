# DPFR (Tidepool Platform Requirements) catalog

Source: Jira project DPFR, JQL `project = DPFR ORDER BY key ASC`, pulled read-only on 2026-12-05 via mcp-atlassian. Every issue in the project is included.

## Summary

- **Issues in project:** 473 (keys DPFR-1..DPFR-498; DPFR-35..59 do not exist / were deleted)
- **By issue type:** Functional Requirement: 446, Epic: 22, Non-Functional Requirement: 3, Sub Test Execution: 2
- **Requirements catalogued (Functional + Non-Functional):** 449
- **Requirement status:** Active: 264, Proposed: 182, Deprecated: 2, Dev Ready: 1
- **Epic status:** Proposed: 18, Active: 4 (Active epics: Two-Factor Authentication, Sidebar Statistics, Daily View, Trends View)
- **Requirements with at least one linked Xray test** (`is tested by`, almost all WEB-project Test issues): 231 of 449; 252 distinct test issues (see Appendix A)
- **Requirements with a PROD card link:** 66; **with a BASE risk link (`mitigates`):** 183; **with a WEB/BACK dev card link (`defines`):** 172; **with no links at all:** 60
- **Risk-control component** (Jira Components field): Inherent safety by design: 148, Information for safety: 60, Protective measure: 18, Regulatory compliance: 12, none: 211
- **Testability (my classification):** UI: 202, UI+data: 166, UI+email: 9, UI (network): 8, Uploader: 1, Backend/API: 21, Integration: 14, Mobile app: 21, NFR/Process: 7

### Testability legend

- **UI**: can be checked end-to-end in Tidepool Web (including identity-provider login pages) with ordinary test accounts and typical data.
- **UI+data**: can be checked in Tidepool Web, but only with a controlled or seeded dataset: a specific device (Loop, Trio, twiist, Medtronic, Tandem, Libre, Dexcom), an edge case, a time-based condition, or exact numbers to check against a calculation. I flagged this with keyword rules plus manual overrides, so treat it as approximate.
- **UI+email**: UI flow that also needs an email inbox (verification, invite, reset, notification).
- **UI (network)**: observable in the browser only by intercepting or mocking network calls (error states, analytics/audit events, fetch windows).
- **Backend/API**: platform/service behavior with no direct web UI (bulk CSV API, audit records, stat computation, ingestion).
- **Integration**: needs a third-party system (Redox/HL7, Epic SMART on FHIR, Dexcom/Oura OAuth).
- **Mobile app**: Tidepool Mobile (iOS/Android) app, not Tidepool Web.
- **Uploader**: Tidepool Uploader.
- **NFR/Process**: non-functional/compliance/operations (HIPAA, WCAG, data integrity, study logistics).

### Count per area (Jira epic)

| Group | Epic | Epic status | Reqs | Active | Proposed | Other | With tests | UI-testable (UI / UI+data / UI+email / UI-network) | Not web-UI |
|---|---|---|---|---|---|---|---|---|---|
| 1 | DPFR-495 Authentication and Sessions | Proposed | 1 | 0 | 1 | 0 | 0 | 1 (1/0/0/0) | 0 |
| 1 | DPFR-151 Two-Factor Authentication | Active | 30 | 28 | 1 | 1 | 29 | 27 (26/1/0/0) | 3 |
| 1 | DPFR-1 User & Account Management | Proposed | 13 | 0 | 13 | 0 | 0 | 12 (8/0/4/0) | 1 |
| 1 | DPFR-8 Pwd/Caregiver Account Management | Proposed | 4 | 0 | 4 | 0 | 0 | 4 (3/0/1/0) | 0 |
| 2 | DPFR-3 Data Sharing Workflow | Proposed | 7 | 0 | 7 | 0 | 0 | 6 (3/0/3/0) | 1 |
| 2 | DPFR-64 Clinician & Clinic Management | Proposed | 28 | 0 | 28 | 0 | 1 | 17 (17/0/0/0) | 11 |
| 2 | DPFR-4 TIDE Dashboard | Proposed | 28 | 0 | 28 | 0 | 0 | 27 (15/9/0/3) | 1 |
| 2 | DPFR-98 Population Health Dashboard | Proposed | 6 | 0 | 6 | 0 | 0 | 4 (4/0/0/0) | 2 |
| 3 | DPFR-207 Patient Data Views (General) | Proposed | 16 | 0 | 16 | 0 | 2 | 16 (6/8/0/2) | 0 |
| 3 | DPFR-205 Basics View | Proposed | 28 | 0 | 28 | 0 | 2 | 28 (15/13/0/0) | 0 |
| 3 | DPFR-306 Daily View | Active | 116 | 114 | 0 | 2 | 96 | 116 (53/61/0/2) | 0 |
| 3 | DPFR-447 Trends View | Active | 40 | 39 | 1 | 0 | 32 | 40 (28/11/0/1) | 0 |
| 3 | DPFR-209 Sidebar Statistics | Active | 83 | 83 | 0 | 0 | 66 | 83 (21/62/0/0) | 0 |
| 3 | DPFR-5 Mobile Data Display | Proposed | 1 | 0 | 1 | 0 | 1 | 1 (1/0/0/0) | 0 |
| 3 | DPFR-62 Patient Data Reports and Printing | Proposed | 1 | 0 | 1 | 0 | 1 | 1 (1/0/0/0) | 0 |
| 4 | DPFR-130 C2C Connection (General) | Proposed | 2 | 0 | 2 | 0 | 1 | 2 (0/1/1/0) | 0 |
| 4 | DPFR-9 Dexcom C2C | Proposed | 1 | 0 | 1 | 0 | 0 | 0 (0/0/0/0) | 1 |
| 4 | DPFR-119 OURA C2C | Proposed | 8 | 0 | 8 | 0 | 0 | 0 (0/0/0/0) | 8 |
| 4 | DPFR-7 Informed Consent and Data Donation | Proposed | 1 | 0 | 1 | 0 | 0 | 0 (0/0/0/0) | 1 |
| 5 | DPFR-81 EHR Integration (HL7v2 / Xealth) | Proposed | 7 | 0 | 7 | 0 | 0 | 0 (0/0/0/0) | 7 |
| 5 | DPFR-89 EHR Integration (SMART on FHIR / Direct Connect) | Proposed | 7 | 0 | 7 | 0 | 0 | 0 (0/0/0/0) | 7 |
| 6 | DPFR-6 Tidepool Mobile | Proposed | 21 | 0 | 21 | 0 | 0 | 0 (0/0/0/0) | 21 |
| | **Total** | | **449** | **264** | **182** | **3** | **231** | | |

### Observations on completeness

**Two generations of requirements.** The set splits cleanly in two:
- **Mature, Active (264 requirements):** Two-Factor Authentication (DPFR-151), Sidebar Statistics (DPFR-209), Daily View (DPFR-306) and Trends View (DPFR-447). They are written as precise "Tidepool Web shall ..." statements, many backed by tables, and are heavily traced: 220 of these 264 have linked WEB tests, and many link to BASE risks and WEB/PROD cards.
- **Draft, Proposed (182 requirements):** everything else. This includes account creation, data sharing, clinic management, the TIDE and Population Health dashboards, Basics, general data-view behavior, C2C, EHR, and Mobile. The older ones (roughly DPFR-10..34, 60..80, 95..104) are one-sentence "The system shall ..." stubs with no acceptance detail. Examples:
  - DPFR-15 age gating ("enforce account creation rules by age") does not give the rules.
  - DPFR-2 says "password rules defined in:" and the link is missing.
  - DPFR-70 (tiered features) and DPFR-100 ("additional clinical attributes") are not specific.
  - DPFR-112 says "reconfiguration of the stored parameters" without saying which parameters.

  The newer Proposed items are written in the precise style but are not yet Active: TIDE DPFR-105..118 and 194..204, Basics DPFR-206..237, general views DPFR-210..492, C2C DPFR-129, Mobile DPFR-131..150, and bulk CSV DPFR-184..193.

**Test traceability is concentrated.** Only 10 of the 182 Proposed requirements have any linked test: DPFR-63 (8 tests), 73, 95, 175, 208, 212, 213, 263, 487, 491. Deprecated DPFR-365 also still has one. The following epics have no linked tests at all:
- Account Mgmt (13 requirements)
- Data Sharing (7)
- TIDE Dashboard (28)
- Population Health (6)
- Mobile (21)
- EHR (14)
- Oura (8)
- PwD Account Mgmt (4)
- Dexcom (1)
- Auth & Sessions (1)

Clinic Mgmt has 1 of 28 linked and Basics has 2 of 28.

**44 Active requirements have no linked test:** DPFR-250, 260, 277, 278, 296, 303, 313, 319–328, 338, 341, 343, 346, 356, 363, 366, 374, 381, 388, 390, 396, 402, 409, 431, 434, 435, 436, 441, 473, 476, 478, 481, 483–486. Most of these are recent Daily, Trends and Sidebar edge-case requirements.

**60 requirements have no links of any kind** (no test, risk, PROD or dev card). They are mostly Proposed: Basics (17, mainly DPFR-218..237), Mobile (10), Clinic Mgmt (7) and Population Health (4). Five Sidebar Statistics and four Daily items are also unlinked.

**Linked tests are mostly not executed or passed.** The 252 distinct linked Test issues are almost all in the WEB project. By Jira status they are 198 New, 50 Passed and 4 Closed. The WebUITests Playwright repo has no WEB-/DPFR- keys in its .ts files, so mapping requirements to automation has to go by behavior.

**Data-quality issues:**
- **Duplicates:**
  - DPFR-226 and DPFR-227 have the same title and text ("Filter percentages").
  - DPFR-30 and DPFR-61 have identical descriptions under different titles (personal vs clinician email-initiated signup).
- **Mismatched title:** DPFR-190's summary reads like a test title ("Full mixed file — validates output CSV structure..."), but its description is about defaulting diabetes type to notApplicable.
- **No "shall":** five requirements use should/must instead: DPFR-20, 22, 23, 88, 103.
- **Not implemented:** DPFR-170 (audit record of 2FA events) is in Dev Ready and marked "(Not implemented)".
- **Deprecated:** DPFR-336 and DPFR-365 (Daily) are Deprecated; DPFR-365 still has a linked test.
- **Misfiled items:**
  - The Stacked Daily axis requirements DPFR-496..498 sit under the TIDE Dashboard epic.
  - Two Xray Sub Test Executions (DPFR-493/494) are children of requirement DPFR-285.
  - The "Informed Consent and Data Donation" epic holds only the Oura study consent requirement.
  - "Mobile Data Display" holds a Tidepool Web small-screen requirement (DPFR-208), not a mobile-app one.
- **Epics without descriptions:** 15 of 22 epics have no description (empty or "None").
- **Risk-control category:** 211 of 449 requirements have no risk-control component set.

**Tidepool Web areas with no requirements, or only stubs** (relevant to a web e2e gap analysis):
- **Sign-in, sign-out, session timeout, "remember me", login errors:** only DPFR-2 (registration), DPFR-16 (terms at sign-in) and the 2FA epic.
- **Account Settings:** DPFR-27 (profile fields) and DPFR-31 (password reset) are stubs. Nothing covers changing email, changing password while signed in, or units/target-range editing beyond DPFR-27.
- **BG Log view:** no epic or view-specific requirements. It is covered only by statistics (DPFR-246, 257, 311) and shared tab/refresh/copy items.
- **Devices (pump/CGM settings) view:** no requirements for settings display. Only tabs, URL and Copy-as-text (DPFR-488, 491, 492).
- **Clinic patient list:** search, add/edit patient, patient details, sorting and resend/revoke patient invites are only stubs (DPFR-68, 69, 79, 100, 101).
- **Clinic team management:** clinician invites, roles and site management are stubs (DPFR-66, 67, 74, 77, 78).
- **Workspace and clinic settings:** workspace switching and clinic settings (MRN setting, preferred units, share code) are stubs (DPFR-76, 21, 96, 19).
- **Patient sharing and care team:** invite, accept, revoke and permissions are stubs (DPFR-22..25, 34). Nothing covers upload permission or view-only distinctions beyond DPFR-11.
- **Reports, print and export:** one combined-PDF requirement (DPFR-63), the print/export action lists in Daily and Trends (DPFR-368, 482), and data-export stubs (DPFR-29, 75).
- **Data connections:** Dexcom has one stub (DPFR-28). Generic connection state is DPFR-129 and connection request email is DPFR-73. There is nothing for Abbott/LibreView, twiist or other partners.
- **Not covered at all:** Uploader beyond DPFR-72, prescriptions, notification/email preferences, and data-donation management after signup.


---

## Catalog

Columns: **Key** | **Status** | **Requirement** (Jira summary, then the "shall" statement from the description, trimmed to one line; `[uses should/must]` marks the ones that use no "shall") | **Testability** | **Linked tests** (Xray Test issues linked `is tested by`; `(rel)` = linked only as "relates to") | **Trace** (PROD cards; number of BASE risks mitigated).

## 1. Authentication, sessions & accounts

### DPFR-495: Authentication and Sessions (Proposed, 1 requirement)

> (Epic has no description.)
>
> Note: Single requirement (DPFR-2); sign-in, sign-out and session timeout for Tidepool Web are not specified anywhere else (DPFR-16 covers terms acceptance at sign-in).

| Key | Status | Requirement | Testability | Linked tests | Trace |
|---|---|---|---|---|---|
| DPFR-2 | Proposed | **Account Creation (Self-Initiated) > Email & Password Entry**: The system shall require users to register with a unique email and a password that meets Tidepool's password rules (the referenced rules link is missing from the description). | UI | — | — |

### DPFR-151: Two-Factor Authentication (Active, 30 requirements)

> https://www.figma.com/design/g8xYrHViRt9nd1oXx0OuIF/2FA?node-id=11627-13812&t=PEoyoDzJXxOCzNDU-4

| Key | Status | Requirement | Testability | Linked tests | Trace |
|---|---|---|---|---|---|
| DPFR-152 | Active | **Enrollment eligibility**: Tidepool Web shall allow a clinician user whose account is not managed by an external identity provider (SSO) to enroll a time-based one-time password (TOTP) authenticator as a second authentication factor. | UI | WEB-4684, WEB-4685 | PROD-445 |
| DPFR-153 | Active | **Advisory acknowledgement before enrollment**: Tidepool Web shall require the user to acknowledge the second-factor advisory notice before enrollment proceeds. | UI | WEB-4682, WEB-4683 | PROD-445 |
| DPFR-154 | Active | **Re-authentication window**: Where more than 5 minutes have passed since the user last confirmed their identity, Tidepool Web shall require them to confirm it again before applying a change to their account's authentication settings. | UI | WEB-4691, WEB-4693, WEB-4698, WEB-4699, WEB-4700, WEB-4704 | PROD-448, PROD-449, PROD-450, PROD-451 |
| DPFR-155 | Active | **Single TOTP authenticator**: Tidepool Web shall provide no way for a user to enroll more than one TOTP authenticator on their account. | UI | WEB-4687 | PROD-445 |
| DPFR-156 | Active | **All-or-nothing authentication changes**: Where a change to an account's authentication configuration does not complete, no authenticator, recovery code set, or change to the account's authentication state shall be persisted. | Backend/API | WEB-4687 | PROD-445, PROD-448, PROD-449; 1 risk |
| DPFR-157 | Active | **Second factor required at login**: Where an account has a second factor enrolled, the Tidepool identity provider shall require a valid second factor in addition to the account password before granting a session. | UI | WEB-4681, WEB-4682, WEB-4683 | PROD-446; 1 risk |
| DPFR-158 | Active | **Recovery code as an alternative second factor**: The Tidepool identity provider shall accept an unused recovery code in place of a TOTP code when satisfying the second-factor requirement. | UI | WEB-4690 | PROD-447 |
| DPFR-159 | Active | **Single use of recovery codes**: Each recovery code shall be accepted at most once, and shall be rejected on any subsequent presentation. | UI | WEB-4690 | PROD-447 |
| DPFR-160 | Active | **Browser trust exemption**: Where a user chooses to trust a browser, the Tidepool identity provider shall not require a second factor on that browser for 30 days. | UI+data | WEB-4682, WEB-4683 | PROD-446; 1 risk |
| DPFR-161 | Active | **Revocation of browser trust exemptions**: The Tidepool identity provider shall revoke every browser trust exemption on an account when the user changes their password, when a second factor is added or removed, and when the exemption expires. | UI | WEB-4691, WEB-4700 | PROD-446, PROD-448, PROD-450; 1 risk |
| DPFR-162 | Active | **Recovery code issuance**: Tidepool Web shall issue 12 single-use recovery codes when a second factor is enrolled on an account. | UI | WEB-4687 | PROD-445, PROD-449 |
| DPFR-163 | Active | **Recovery code replacement**: Tidepool Web shall allow a user with a second factor enrolled to replace their recovery code set. | UI | WEB-4692, WEB-4706 | PROD-449 |
| DPFR-164 | Active | **Invalidation of superseded recovery codes**: Issuing a new recovery code set shall invalidate every code in the previous set. | UI | WEB-4692 | PROD-449 |
| DPFR-165 | Active | **Low recovery code warning**: Tidepool Web shall warn the user when 3 or more of their recovery codes have been used. | UI | WEB-4686 | PROD-198 |
| DPFR-166 | Active | **Self-service removal**: Tidepool Web shall allow a user with a second factor enrolled to remove it from their own account and inform the user of the effect on their account security before the removal is enacted. | UI | WEB-4691, WEB-4705 | PROD-448 |
| DPFR-167 | Active | **Enrollment status visible to clinic admins**: Tidepool Web shall show a clinic admin whether each member of the clinics they administer has a second factor enrolled. | UI | WEB-4689 | PROD-452 |
| DPFR-168 | Active | **Enrollment prompt for eligible users**: Tidepool Web shall prompt eligible clinician users who have not enrolled a second factor to do so, and shall not prompt users for whom enrollment would risk loss of clinic administrative access. | UI | WEB-4697, WEB-4701, WEB-4703, WEB-4716 | PROD-453 |
| DPFR-169 | Active | **Persistence of prompt dismissal**: Where a user dismisses or acts on the second-factor enrollment prompt, Tidepool Web shall not present it to that user again, on any session or device. | UI | WEB-4702 | PROD-453 |
| DPFR-170 | Dev Ready | **Audit record of authentication events (Not implemented)**: The Tidepool Platform shall record an audit entry for every second-factor enrollment, removal, recovery code issuance, and authentication attempt. | Backend/API | — | PROD-454; 1 risk |
| DPFR-171 | Active | **Proof of possession at enrollment**: Tidepool Web shall not complete second-factor enrollment until the user has presented a valid code generated by the authenticator being enrolled. | UI | WEB-4687, WEB-4707 | PROD-445 |
| DPFR-172 | Active | **Authenticator naming**: Tidepool Web shall require the user to name the authenticator during enrollment, and shall show that name at the second-factor prompt and in Account Settings. | UI | WEB-4685, WEB-4687 | PROD-445 |
| DPFR-173 | Active | **Recovery code one-time display and acknowledgement**: Tidepool Web shall show the user their recovery codes once, and shall not complete the step until the user confirms they have saved them. | UI | WEB-4687, WEB-4692 | PROD-445, PROD-449 |
| DPFR-174 | Active | **Second-factor failure handling**: Where a user enters an invalid or expired second factor, the Tidepool identity provider shall reject it without indicating which part of the credential was wrong, and shall let the user try again without repeating any completed step. | UI | WEB-4683 | PROD-445, PROD-446, PROD-447, PROD-448, PROD-449, PROD-450, PROD-451 |
| DPFR-175 | Proposed | **Alternative second-factor method**: Where more than one second-factor method is available to an account, the Tidepool identity provider shall allow the user to select which method to use to satisfy the second-factor requirement. | UI | WEB-4690 | — |
| DPFR-176 | Active | **Second factor persists for the session**: Where the second-factor requirement has been satisfied within a session, the Tidepool identity provider shall not require it again for the remainder of that session. | UI | WEB-4682, WEB-4683 | PROD-446 |
| DPFR-177 | Active | **2FA suppressed for externally managed accounts (SSO)**: Where an account is managed by an external identity provider, Tidepool Web shall not present password or second-factor management controls for that account, and shall indicate that those settings are managed externally. | UI | WEB-4688 | PROD-198, PROD-450, PROD-451 |
| DPFR-180 | Active | **Optional session sign out upon enrollment**: Tidepool Web shall offer the user the option to sign out of all their other sessions when second-factor enrollment completes. | UI | WEB-4687 | PROD-445 |
| DPFR-181 | Active | **Second factor on re-authentication**: Where Tidepool Web requires the user to confirm their identity and the user has a second factor, it shall also require a valid second factor, unless the browser is trusted. | UI | WEB-4691, WEB-4692 | PROD-448, PROD-449, PROD-450, PROD-451 |
| DPFR-182 | Active | **Availability of browser trust prompt**: Where a user has a second factor and is signing in normally, the Tidepool identity provider shall offer to trust the browser. | UI | WEB-4682, WEB-4683 | PROD-446; 1 risk |
| DPFR-183 | Active | **Recovery codes removed with second factor removal**: Where a user removes their last second factor, the Tidepool identity provider shall also delete their recovery codes. | Backend/API | WEB-4691 | PROD-448 |

### DPFR-1: User & Account Management (Proposed, 13 requirements)

> This epic covers creation, validation, and lifecycle management of Tidepool Web user accounts. It defines the supported account types, age gating, consent flows, and identity verification requirements. It ensures that patients, caregivers, and clinicians can create and manage accounts in a secure, compliant, and auditable way.

| Key | Status | Requirement | Testability | Linked tests | Trace |
|---|---|---|---|---|---|
| DPFR-10 | Proposed | **Account Creation (Self-Initiated) > Account Type Selection**: The system shall support two primary account types: Personal and Clinician. | UI | — | 1 risk |
| DPFR-11 | Proposed | **Personal Account Creation > Caregiver Variant**: The system shall allow creation of caregiver accounts with the addition of the cared-for person’s name and view-only accounts with the sole intent of viewing another users data via a data sharing mechanism. | UI | — | 1 risk |
| DPFR-12 | Proposed | **Account Creation (Self-Initiated) > Account creation entry point**: The system shall provide an account creation process accessible to any unauthenticated visitor to Tidepool Web. | UI | — | 1 risk |
| DPFR-13 | Proposed | **Personal Account Creation > Profile Completion**: The system shall require personal account users to provide name (required), diabetes type, DOB (required), diagnosis date(required), and optional data donation consent. | UI | — | 2 risks |
| DPFR-14 | Proposed | **Personal Account Creation > Data Donation**: The system shall provide an option during signup for PwDs and their Caregivers to consent to data donation for research purposes. | UI | — | 1 risk |
| DPFR-15 | Proposed | **Personal Account Creation > Age Gating**: The system shall enforce account creation rules by age. | UI | — | — |
| DPFR-16 | Proposed | **Terms & policies consent**: The Tidepool identity provider shall not complete sign-in until the user has accepted the Tidepool Terms of Use and Privacy Policy. | UI | — | 2 risks |
| DPFR-17 | Proposed | **Personal Account Creation > Email Verification**: The system shall require verification of the registered email before login. | UI+email | — | 1 risk |
| DPFR-18 | Proposed | **Clinician Account Creation > Email Verification**: The system shall require clinicians to verify their registered email before first login. | UI+email | — | 1 risk |
| DPFR-30 | Proposed | **Personal Account Creation > Email-Initiated Signup**: The system shall allow account creation via email invitations sent by a clinician or personal user. | UI+email | — | 1 risk |
| DPFR-60 | Proposed | **Clinician Account Creation > Clinician profile details**: The system shall require clinician users to complete a profile post email verification before creating or joining a clinic. | UI | — | 1 risk |
| DPFR-61 | Proposed | **Clinician Account Creation > Email-Initiated Signup**: The system shall allow account creation via email invitations sent by a clinician or personal user. | UI+email | — | 1 risk |
| DPFR-97 | Proposed | (NFR) **Account Creation > HIPAA Compliance**: All account creation workflows shall comply with HIPAA | NFR/Process | — | — |

### DPFR-8: Pwd/Caregiver Account Management (Proposed, 4 requirements)

> (Epic has no description.)

| Key | Status | Requirement | Testability | Linked tests | Trace |
|---|---|---|---|---|---|
| DPFR-27 | Proposed | **Profile Management**: Users shall be able to modify name, DOB, diagnosis date, diabetes type, target range, and preferred units | UI | — | 3 risks |
| DPFR-29 | Proposed | **Data Export**: Users shall be able to export their data in CSV or JSON format with configurable date ranges | UI | — | 8 risks |
| DPFR-31 | Proposed | **Password Management**: The system shall provide self-service password reset via email. | UI+email | — | 1 risk |
| DPFR-32 | Proposed | **Data Deletion**: The system shall allow users to request to permenently delete their account and associated data. | UI | — | — |

## 2. Data sharing, clinics & clinic dashboards

### DPFR-3: Data Sharing Workflow (Proposed, 7 requirements)

> (Epic has no description.)

| Key | Status | Requirement | Testability | Linked tests | Trace |
|---|---|---|---|---|---|
| DPFR-20 | Proposed | **Clinic Data Sharing > Email Notifications**: [uses 'should'] Clinic admins shall receive an email notification when a user shares data with their clinic. | UI+email | — | 2 risks |
| DPFR-22 | Proposed | **Care Team Sharing**: [uses 'should'] Users shall be able to share their data with individual care team members. | UI | — | 1 risk |
| DPFR-23 | Proposed | **Clinic Data Sharing > Resending Invites**: [uses 'should'] The system shall allow care team invites to be resent. | UI+email | — | 1 risk |
| DPFR-24 | Proposed | **Accept Invites**: Users shall be able to accept invitation from individuals and authorize sharing. | UI | — | 1 risk |
| DPFR-25 | Proposed | **Revoke or Modify Data Sharing Permissions**: Users shall be able to revoke invitations or share access with clinics or individual users. | UI | — | 2 risks |
| DPFR-33 | Proposed | **Accessbility Compliance**: The web UI shall meet WCAG 2.1 A guidelines for all data sharing workflow screens. | NFR/Process | — | 4 risks |
| DPFR-34 | Proposed | **Care Team Sharing > Resending Invites**: The system shall allow a share invite from a user with data to be resent at any time. | UI+email | — | 1 risk |

### DPFR-64: Clinician & Clinic Management (Proposed, 28 requirements)

> This epic defines how clinicians interact with Tidepool Web through clinics. It includes creation and management of clinics, mandatory clinic details, clinician roles (admin vs. member), custodial patient management, clinic tier features, and data sharing mechanisms. It ensures that clinics can securely onboard clinicians and patients, manage access. It also includes initial workspace features su…
>
> Note: DPFR-184..193 (bulk patient creation from CSV) are platform/API requirements filed here.

| Key | Status | Requirement | Testability | Linked tests | Trace |
|---|---|---|---|---|---|
| DPFR-19 | Proposed | **Clinic Share Code**: The system shall generate a unique share code for each clinic that patients can use to share their account with the clinic. | UI | — | 1 risk |
| DPFR-21 | Proposed | **MRN Required**: The system shall allow clinics to enable setting requiring an unique MRN (Medical Record Number) entry for all new custodial patients. | UI | — | 2 risks |
| DPFR-65 | Proposed | **Clinic Creation**: The system shall allow a clinician to create one or more clinics and automatically assign the creating clinician as Clinic Admin. | UI | — | 1 risk |
| DPFR-66 | Proposed | **Clinic Membership > Add and Remove**: The system shall allow Clinic Admins to add and remove clinician members from a clinic. | UI | — | 1 risk |
| DPFR-67 | Proposed | **Role Assignment**: The system shall support two clinician roles: Clinic Admin and Clinic Member, each with defined permissions. | UI | — | 3 risks |
| DPFR-68 | Proposed | **Patient Management > Custodial patient creation**: The system shall allow clinicians to create custodial patients associated with their clinic. | UI | — | — |
| DPFR-69 | Proposed | **Patient Managment > Patient Removal**: The system shall allow Clinic Admins to remove a patient from the clinic’s patient list. | UI | — | — |
| DPFR-70 | Proposed | **Tiered feature Access**: The system shall enforce feature availability based on clinic subscription tier. | UI | — | PROD-338, PROD-339, PROD-340, PROD-341 |
| DPFR-72 | Proposed | **Data upload permissions**: The system shall allow clinicians to upload device data on behalf of custodial patients, and for fully owned patients where write-permissions are granted. | Uploader | — | 4 risks |
| DPFR-74 | Proposed | **Clinic Membership > Invitation Management**: The system shall allow Clinic Admins to resend or revoke a pending clinician invitation. | UI | — | 3 risks |
| DPFR-75 | Proposed | **Data Export**: The system shall allow clinicians to export patient data as CSV or PDF. | UI | — | 6 risks |
| DPFR-76 | Proposed | **Multi-clinic switching**: The system shall allow a clinician who is a member of multiple clinics to switch their active clinic context. | UI | — | — |
| DPFR-77 | Proposed | **Clinic Sites > Site Creation**: The system shall allow Clinic Admins to create one or more Sites under a clinic to represent distinct organizational units (e.g., locations, trial cohorts). | UI | — | — |
| DPFR-78 | Proposed | **Clinic Sites > Site Assignment**: The system shall allow all clinic members (admins and members) to assign patients to one or more Sites within the clinic. | UI | — | — |
| DPFR-79 | Proposed | **Clinic Sites > Site Filtering**: The system shall provide clinicians the ability to filter patient lists by Site to support scalable organization and search. | UI | — | — |
| DPFR-80 | Proposed | **Clinic Creation > Post Initial Profile Setup**: The system shall guide newly created clinicians to clinic creation or invites based on their invitation status (clinic invitation) and provide an exit if the clinician is directed to create a clinic. | UI | — | — |
| DPFR-95 | Proposed | **Clinic Creation > Required Clinic details**: The system shall require mandatory clinic information to create a clinic workspace. | UI | WEB-2860 | PROD-62 |
| DPFR-96 | Proposed | **Preferred Units**: The system shall allow clinics to define preferred blood glucose units (mg/dL or mmol/L). | UI | — | 1 risk |
| DPFR-184 | Proposed | **Bulk patient creation from a file**: The Tidepool Platform shall create a custodial patient account in a chosen clinic for each eligible row of a bulk patient CSV file. | Backend/API | — | — |
| DPFR-185 | Proposed | **Bulk Patient Creation CSV - Validation-only run by default**: The Tidepool Platform shall create no patient accounts from a bulk patient CSV file unless the request explicitly asks for creation. | Backend/API | — | — |
| DPFR-186 | Proposed | **Bulk Patient Creation CSV - Required columns block the whole file**: The Tidepool Platform shall create no patient accounts from a bulk patient CSV file when any column is missing from the following – Name, Birthdate, MRN – and shall report the missing column(s). | Backend/API | — | — |
| DPFR-187 | Proposed | **Bulk Patient Creation CSV - Skip duplicate MRN in clinic**: The Tidepool Platform shall not create a patient from a bulk CSV row whose MRN matches a patient already in the destination clinic, whether or not the clinic requires unique MRNs. | Backend/API | — | — |
| DPFR-188 | Proposed | **Bulk Patient Creation CSV - Skip email already in use**: The Tidepool Platform shall not create a patient from a bulk CSV row whose email address belongs to an existing Tidepool account. | Backend/API | — | — |
| DPFR-189 | Proposed | **Bulk Patient Creation CSV - Skip rows repeated within a file**: The Tidepool Platform shall not create a patient from any bulk CSV row whose MRN or email address also appears on another row of the same file. | Backend/API | — | — |
| DPFR-190 | Proposed | **Bulk Patient Create: Full mixed file — validates output CSV structure and summary totals across all conditions (dry run + real run)**: The Tidepool Platform shall create a bulk-imported patient with a notApplicable diabetes type when the row's diabetes type is blank or not a supported value. | Backend/API | — | — |
| DPFR-191 | Proposed | **Bulk Patient Creation CSV - Invite only created patients**: The Tidepool Platform shall send the account invitation email to a bulk-imported patient only after that patient's account has been created, and only once per creation. | Backend/API | — | — |
| DPFR-192 | Proposed | **Bulk Patient Creation CSV - Result file for every row**: The Tidepool Platform shall return a result file that lists every input row with its outcome, the reason any row was not created, and whether an invitation email was sent. | Backend/API | — | — |
| DPFR-193 | Proposed | **Bulk Patient Creation CSV - Clinic Admin Scope**: The Tidepool Platform shall accept bulk patient creation requests only from clinic admins of the destination clinic. | Backend/API | — | — |

### DPFR-4: TIDE Dashboard (Proposed, 28 requirements)

> The TIDE Dashboard enables entitled clinic users to triage and monitor subsets of patients by applying clinic-defined patient tags , enforcing data‑recency constraints, computing standardized glucose metrics over a configurable summary period , and automatically categorizing patients into clinically relevant groups for prioritization. This is a feature available to certain clinicians using the ht…
>
> Note: Also contains DPFR-496..498 (Stacked Daily glucose axis), which look misfiled: they describe a Stacked Daily data view, not the TIDE Dashboard.

| Key | Status | Requirement | Testability | Linked tests | Trace |
|---|---|---|---|---|---|
| DPFR-104 | Proposed | **Feature Access Control**: The system shall restrict access to the TIDE Dashboard to authorized clinical organizations that possess the necessary feature entitlement or access permission. | UI | — | — |
| DPFR-105 | Proposed | **No Patient Tag Dependency**: Tidepool Web shall include patients regardless of their tags when no tag is selected in the TIDE Dashboard tag filter. | UI | — | PROD-439 |
| DPFR-106 | Proposed | **Default TIDE filters**: Tidepool Web shall open the TIDE Dashboard with Data Recency set to 7 days and the summary period set to 14 days when a clinician has no saved filters for that clinic. | UI | — | PROD-430, PROD-439 |
| DPFR-108 | Proposed | **Patient Categorization**: Tidepool Web shall place each patient in the first TIDE category whose condition they meet: Very Low (TBR<54 >=1%), Low (TBR<70 >=4%), Large Drop in TIR (>=15 pts), High (TAR>180 >=25%), Very High (TAR>250 >=5%), Low CGM Wear (<70%), Meeting Targets. | UI+data | — | PROD-300; 1 risk |
| DPFR-109 | Proposed | **One place per patient**: Tidepool Web shall show a patient in either one TIDE category or Device Issues, not both. | UI+data | — | PROD-442, PROD-522; 1 risk |
| DPFR-110 | Proposed | **Category tab order**: Tidepool Web shall show the TIDE categories in this order: Very Low, Low, Drop in TIR, High, Very High, Low CGM Wear, Meeting Targets. | UI | — | PROD-300, PROD-430, PROD-442; 1 risk |
| DPFR-111 | Proposed | **Filters retained between visits**: Tidepool Web shall restore a clinician's last Tags, Clinic Sites, Data Recency, and summary period selections for a clinic when that clinician returns to the TIDE Dashboard in the same browser. | UI | — | PROD-439 |
| DPFR-112 | Proposed | **Reconfiguration**: The system shall allow reconfiguration of the stored parameters at any time. | UI | — | 2 risks |
| DPFR-113 | Proposed | **Device Issues inclusion**: Tidepool Web shall list in Device Issues each patient who has a Dexcom connection and no CGM data within the selected Data Recency period. | UI+data | — | PROD-520, PROD-522; 4 risks |
| DPFR-114 | Proposed | **Patient drawer**: Tidepool Web shall open a side drawer showing a patient's CGM statistics for the selected summary period when a clinician selects that patient in a TIDE category. | UI | — | PROD-337, PROD-504; 1 risk |
| DPFR-115 | Proposed | **Dashboard refreshes on filter change**: Tidepool Web shall update the TIDE Dashboard patients whenever a clinician changes a filter or category. | UI | — | PROD-439; 1 risk |
| DPFR-116 | Proposed | **Fixed glucose bounds**: The Tidepool Platform shall use these bounds for TIDE statistics: below 3.0 mmol/L (54 mg/dL), below 3.9 mmol/L (70 mg/dL), above 10.0 mmol/L (180 mg/dL), and above 13.9 mmol/L (250 mg/dL). | Backend/API | — | PROD-348; 1 risk |
| DPFR-117 | Proposed | **Event Logging**: The system shall record key clinician interactions related to the TIDE Dashboard, including configuration, patient selection, and dashboard navigation, for audit and analytical purposes. | UI (network) | — | — |
| DPFR-118 | Proposed | **Patient Review**: Tidepool Web shall let a clinician mark a patient as reviewed from the TIDE Dashboard. | UI | — | PROD-108 |
| DPFR-194 | Proposed | **TIDE page size**: Tidepool Web shall show at most 12 patients on each page of a TIDE Dashboard category. | UI+data | — | PROD-430 |
| DPFR-195 | Proposed | **Category with missing TIR change**: Tidepool Web shall place a patient with no change in time in range in the first later TIDE category their displayed values meet. | UI+data | — | PROD-348; 1 risk |
| DPFR-196 | Proposed | **Dashboard load error message**: Tidepool Web shall show an error message when TIDE Dashboard patients cannot be loaded. | UI (network) | — | PROD-430; 11 risks |
| DPFR-197 | Proposed | **No stale rows after failed filter**: Tidepool Web shall stop showing previous patient rows when the request for a newly applied TIDE Dashboard filter fails. | UI (network) | — | PROD-439; 6 risks |
| DPFR-198 | Proposed | **Device Issues order**: Tidepool Web shall order Device Issues by days since last data, highest first, with patients who never sent data last. | UI+data | — | PROD-522; 2 risks |
| DPFR-199 | Proposed | **Device Issues follows filters**: Tidepool Web shall limit Device Issues to patients matching the selected Tags, Clinic Sites, and Data Recency filters. | UI | — | PROD-522; 1 risk |
| DPFR-200 | Proposed | **Device Issues ignores summary period**: Tidepool Web shall show the same Device Issues patients for every summary period. | UI | — | PROD-522; 1 risk |
| DPFR-201 | Proposed | **Patient identifiers on rows**: Tidepool Web shall show each patient's full name, date of birth, and MRN where one exists on every TIDE Dashboard row. | UI | — | PROD-521, PROD-522; 4 risks |
| DPFR-202 | Proposed | **Actions stay on selected patient**: Tidepool Web shall apply a Mark Reviewed, Undo, or Edit Patient action only to the patient the clinician selected. | UI | — | PROD-430 |
| DPFR-203 | Proposed | **Tag filter matches all**: Tidepool Web shall list only patients who have every tag selected in the TIDE Dashboard tag filter. | UI | — | PROD-439 |
| DPFR-204 | Proposed | **Patients without any sites**: Tidepool Web shall list only patients with no clinic sites when Patients without any sites is selected. | UI | — | PROD-439 |
| DPFR-496 | Proposed | **Stacked Daily glucose axis range**: Tidepool Web shall draw the glucose axis of every chart in the Stacked Daily view from 40 to 401 mg/dL (2.16 to 22.26 mmol/L), whatever readings the day contains. | UI+data | — | — |
| DPFR-497 | Proposed | **Stacked Daily readings outside the axis**: Tidepool Web shall draw a Stacked Daily reading that falls outside the glucose axis at the nearest edge of its chart, with the reading's measured value shown in its details. | UI+data | — | — |
| DPFR-498 | Proposed | **Stacked Daily glucose axis labels**: Tidepool Web shall label the glucose axis of every Stacked Daily chart at the lower target bound, the upper target bound and, when the patient's target range defines one, the very-high threshold, whatever readings the day contains. | UI+data | — | — |

### DPFR-98: Population Health Dashboard (Proposed, 6 requirements)

> This epic covers the premium Population Health Dashboard feature, which extends the basic patient list with enhanced columns, filters, metrics, and reporting. It provides clinicians with aggregate patient data views to support population-level insights, triage, and decision-making.

| Key | Status | Requirement | Testability | Linked tests | Trace |
|---|---|---|---|---|---|
| DPFR-99 | Proposed | **Dashboard access by tier**: The system shall provide access to the Population Health Dashboard only to clinics with eligible subscription tiers. | UI | — | — |
| DPFR-100 | Proposed | **Enhanced patient clinical attributes**: The system shall extend the patient list with additional clinical attributes. | UI | — | — |
| DPFR-101 | Proposed | **Data filtering and sorting**: The system shall allow clinicians to filter and sort the patient list by key attributes. | UI | — | — |
| DPFR-102 | Proposed | **Patient tags management**: The system shall allow clinicians to view and manage custom patient tags as part of the dashboard. | UI | — | — |
| DPFR-103 | Proposed | (NFR) **Data integrity**: [uses 'must'] All values displayed in the Population Health dashboard shall match the patient-level records in Tidepool Web. | NFR/Process | — | 6 risks |
| DPFR-107 | Proposed | **Patient Data Aggregation**: The Tidepool Platform shall calculate each patient's CGM statistics over 1, 7, 14, and 30 days. | Backend/API | — | 1 risk |

## 3. Patient data views (Tidepool Web)

### DPFR-207: Patient Data Views (General) (Proposed, 16 requirements)

> (Epic has no description.)

| Key | Status | Requirement | Testability | Linked tests | Trace |
|---|---|---|---|---|---|
| DPFR-210 | Proposed | **Initial data view by device type and mobile**: Upon initial load of the patient data views without a view in the URL, Tidepool Web shall open the data view listed in the table for the first condition that applies. | UI+data | — | 2 risks |
| DPFR-217 | Proposed | **Patient time zone for data views**: Tidepool Web shall display a patient's data in the first applicable time zone: timezone URL parameter; latest upload's zone (when newer than/consistent with latest datum); latest datum's zone; latest Tidepool Mobile time-change event; latest upload; viewer's browser zone. | UI+data | — | 3 risks |
| DPFR-242 | Proposed | **Deselected devices excluded from statistics**: Tidepool Web shall exclude data from every device unchecked under Filter Devices from the charts and summary statistics in Basics, Daily, BG Log, and Trends. | UI+data | — | 4 risks |
| DPFR-243 | Proposed | **Duplicate devices excluded by default**: Tidepool Web shall deselect by default a pre-Control-IQ Tandem device when data from the same pump also exists under its Control-IQ device ID, and any HealthKit twiist device. | UI+data | — | 3 risks |
| DPFR-262 | Proposed | **Glucose units in data views**: Tidepool Web shall display glucose values in the BG units given by the page's units URL parameter when present, otherwise in the clinic's preferred BG units when the patient is viewed in a clinic workspace that has preferred units, otherwise in the patient's own BG units setting, otherwise in mg/dL. | UI | — | 1 risk |
| DPFR-263 | Proposed | **Glycemic range thresholds by assigned range**: In a clinic workspace, Tidepool Web shall classify glucose using the patient's assigned glycemic range thresholds (Standard 54/70-180/250; Older/High Risk 70-180/250; Pregnancy T1 and GDM/T2 54/63-140 mg/dL). | UI+data | WEB-4158 | — |
| DPFR-272 | Proposed | **BGM readings that duplicate CGM excluded**: When more than 10 BGM readings in a single data fetch have exactly the same value as a CGM reading taken within 500 milliseconds, Tidepool Web shall exclude those BGM readings from all data views and statistics. | UI+data | — | 4 risks |
| DPFR-301 | Proposed | **Medtronic carb exchange conversion**: For Medtronic 5- and 7-series records entered in exchanges, Tidepool Web shall convert the stored grams back to exchanges by dividing by 15 and rounding to the nearest 0.5. | UI+data | — | — |
| DPFR-307 | Proposed | **Device filter shared across views**: Tidepool Web shall apply the Filter Devices selection to every data view, and shall reset it to the default when the user refreshes the patient's data, reloads the page, or opens a different patient. | UI | — | 4 risks |
| DPFR-329 | Proposed | **Initial patient data fetch window**: When the user opens a patient's data views, Tidepool Web shall first fetch that patient's data for the date window listed in the table. | UI (network) | — | 5 risks |
| DPFR-333 | Proposed | **Patient data fetch failure**: When fetching a patient's data fails, Tidepool Web shall show the error message listed in the table for that failure. | UI (network) | — | 13 risks |
| DPFR-488 | Proposed | **Data view tabs**: Tidepool Web shall show the view tabs 'Basics', 'Daily', 'BG Log', 'Trends' and 'Devices', in that order, in every patient data view, with the current view's tab in the active style. | UI | — | 1 risk |
| DPFR-489 | Proposed | **Reload patient data from a data view**: Tidepool Web shall offer 'Refresh' in the Basics, Daily, BG Log, Trends and Devices views, and shall reload the patient's data from the server when the user clicks it. | UI | — | 7 risks |
| DPFR-490 | Proposed | **No-data page instead of data views**: When the patient has no data, or only notes, Tidepool Web shall show the no-data page instead of any patient data view. | UI | — | 4 risks |
| DPFR-491 | Proposed | **Copy data as text availability**: Tidepool Web shall offer 'Copy as text' in the Basics, BG Log and Trends views, and in Devices when the patient has pump settings, and not in Daily. | UI+data | WEB-1033, WEB-2505 | 2 risks |
| DPFR-492 | Proposed | **Open a data view from its URL**: When the page URL is /patients/<patient id>/data/<view> , Tidepool Web shall open that view for the patient, where <view> is basics, daily, bgLog, trends or settings (Devices). | UI | — | 1 risk |

### DPFR-205: Basics View (Proposed, 28 requirements)

> (Epic has no description.)

| Key | Status | Requirement | Testability | Linked tests | Trace |
|---|---|---|---|---|---|
| DPFR-71 | Proposed | **Basics available to every user with view access**: Tidepool Web shall show the same Basics view to every user who can view the patient's data, whether the patient, a care-team member, or a clinician. | UI | — | — |
| DPFR-206 | Proposed | **Default 14-day range ending at latest data**: Tidepool Web shall show Basics for 14 days ending at the start of the hour after the patient's most recent basal, bolus, CGM, device event, BGM, or bolus calculator record. | UI+data | — | — |
| DPFR-211 | Proposed | **Switching to Basics returns to latest data**: When the user switches to Basics from another view, Tidepool Web shall end the Basics period at the patient's most recent data, regardless of the date shown in the previous view. | UI | — | — |
| DPFR-212 | Proposed | **Date range presets**: Tidepool Web shall offer Basics date range presets of 14, 21, 30, and 90 days, each ending at the patient's most recent data. | UI | WEB-4243, WEB-4244, WEB-4245 | — |
| DPFR-213 | Proposed | **Custom date range limited to 90 days**: Tidepool Web shall prevent the user from selecting a custom Basics date range longer than 90 days. | UI | WEB-4248 | — |
| DPFR-214 | Proposed | **No dates after latest data**: Tidepool Web shall prevent the user from selecting a Basics date after the patient's most recent data or after today. | UI | — | — |
| DPFR-215 | Proposed | **No previous/next paging in Basics**: Tidepool Web shall not provide previous-period or next-period navigation in Basics. | UI | — | — |
| DPFR-216 | Proposed | **Basics date title**: Tidepool Web shall title Basics with the start and end of the period as 'MMM D, YYYY - MMM D, YYYY', adding the time as '(h:mm A)' when either end is not at midnight. | UI+data | — | 3 risks |
| DPFR-218 | Proposed | **Basics sections and order**: Tidepool Web shall show the Basics sections in this order: BG readings, Insulin, Site Changes, Basals. | UI+data | — | — |
| DPFR-219 | Proposed | **Calendar layout**: Tidepool Web shall lay out each Basics section as a calendar of whole Monday-to-Sunday weeks covering the period, shading days outside the period. | UI | — | — |
| DPFR-220 | Proposed | **Day cell event dots**: Tidepool Web shall show one dot per event in a Basics day cell for up to 9 events, and for more than 9 events show 8 dots followed by smaller dots, up to 17 events in total. | UI | — | — |
| DPFR-221 | Proposed | **Hovering a day shows the count**: When the user hovers over a Basics day that has data, Tidepool Web shall show the date and the exact number of events for the selected filter. | UI | — | 1 risk |
| DPFR-222 | Proposed | **Clicking a day opens Daily**: When the user clicks a Basics day that has data, Tidepool Web shall open the Daily view for that date. | UI | — | — |
| DPFR-223 | Proposed | **Summary filter affects calendar values**: When the user selects a summary filter in a Basics section, Tidepool Web shall show each day's count for that filter in the section's calendar. | UI | — | — |
| DPFR-224 | Proposed | **Zero-count filters inactive**: Tidepool Web shall show a Basics summary filter with a count of zero as inactive and not selectable. | UI | — | — |
| DPFR-225 | Proposed | **Average per day counts every day**: Tidepool Web shall calculate a Basics section's 'Avg per day' as the section total divided by the number of days in the period, including days without data, rounded to a whole number. | UI+data | — | — |
| DPFR-226 | Proposed | **Filter percentages**: Tidepool Web shall show each Basics BG readings and Insulin filter count with its percentage of the section total. | UI | — | — |
| DPFR-227 | Proposed | **Filter percentages**: Tidepool Web shall show each Basics BG readings and Insulin filter count with its percentage of the section total. | UI | — | — |
| DPFR-228 | Proposed | **BG readings filters**: Tidepool Web shall show these BG readings filters: Avg per day, Meter, Manual, Calibrations, Below <very-low threshold>, and Above <very-high threshold>, using the low and high target bounds when the assigned range has no very-low or very-high threshold. | UI | — | — |
| DPFR-229 | Proposed | **Meter vs manual readings**: Tidepool Web shall count a BGM reading as Manual when it was entered by hand or came from a Dexcom API data set, and as Meter otherwise. | UI+data | — | — |
| DPFR-230 | Proposed | **Insulin filters (default)**: Tidepool Web shall show these Insulin filters for pumps without a device-specific list: Avg per day, Calculator, Correction, Override, Manual, Extended, Interrupted, Underride. | UI+data | — | 1 risk |
| DPFR-231 | Proposed | **Insulin filters for Loop and Trio**: For Tidepool Loop, DIY Loop, and Trio, Tidepool Web shall label the calculator filter 'Meal' and omit the 'Extended' filter. | UI+data | — | — |
| DPFR-232 | Proposed | **Insulin filters for twiist**: For twiist, Tidepool Web shall label the calculator filter 'Meal' and add a 'One-Button Bolus' filter. | UI+data | — | — |
| DPFR-233 | Proposed | **Automated boluses separate from totals**: For pumps that deliver automated boluses (Tandem Control-IQ, DIY Loop, Trio), Tidepool Web shall show an 'Automated' filter and exclude automated boluses from the Insulin total and 'Avg per day'. | UI+data | — | — |
| DPFR-234 | Proposed | **Logged insulin counted in Insulin section**: Tidepool Web shall count insulin doses recorded without a pump (Tidepool data type insulin ), such as doses logged in a Dexcom app or receiver or entered manually in Loop, in the Basics Insulin section. | UI+data | — | 1 risk |
| DPFR-235 | Proposed | **Basals filters**: Tidepool Web shall show these Basals filters: Basal Events, Temp Basals, Suspends, the pump's automation-exit label, and Automated Suspend, hiding the last two when their count is zero. | UI+data | — | — |
| DPFR-236 | Proposed | **Automation-exit label by manufacturer**: Tidepool Web shall label the automation-exit filter 'Auto Mode Exited' for Medtronic, 'Automation Exited' for Tandem, 'Automation Off' for Tidepool Loop, DIY Loop, twiist, and Trio, and 'Automated Exited' for other pumps. | UI+data | — | 1 risk |
| DPFR-237 | Proposed | **Basal event counting**: Tidepool Web shall count Basals events per day as temp basals, suspends, and exits from automated delivery, counting back-to-back suspends as one suspend. | UI+data | — | — |

### DPFR-306: Daily View (Active, 116 requirements)

> (Epic has no description.)

| Key | Status | Requirement | Testability | Linked tests | Trace |
|---|---|---|---|---|---|
| DPFR-330 | Active | **Out-of-range readings drawn as glucose reading at stored value**: In the Glucose chart, Tidepool Web shall draw a CGM or BGM reading with a bg/out-of-range annotation at its stored value and in its glycemic range color, without an annotation marker. | UI+data | BACK-3828 | — |
| DPFR-331 | Active | **Basal data gap left empty**: When there is a time gap between two basal segments, Tidepool Web shall break the basal line and show no fill, line or basal details for the gap. | UI+data | WEB-906 | — |
| DPFR-332 | Active | **Basal details on selection**: Tidepool Web shall show the details of a basal segment, and highlight that segment, while the user points to or selects any part of the Basal Rates chart's height within that segment's time span, and remove both when the user moves away. | UI | WEB-906 | — |
| DPFR-334 | Active | **Insulin & Carbohydrates chart legend**: Tidepool Web shall include in the legend of the Daily Insulin & Carbohydrates chart an entry for each mark type listed in the table below, with a sample in the color and fill or border pattern used for that mark type, only when the entry's condition is met by the data loaded for the chart (not only… | UI | WEB-904, WEB-1141 | 2 risks |
| DPFR-335 | Active | **Basal details content**: Tidepool Web shall show, in the details for a basal segment, the information listed in the table, each only when its source data exists. | UI | WEB-3186 | — |
| DPFR-336 | Deprecated | **No in-chart insulin or carb totals**: Tidepool Web shall not draw daily insulin or carb totals, averages or counts inside the Daily Insulin & Carbohydrates chart. | UI | — | — |
| DPFR-337 | Active | **Calculator record joined to bolus**: Tidepool Web shall join a bolus calculator record to the bolus whose id the calculator record references and present the pair once, as a calculator bolus whose insulin amounts come from the bolus and whose carb amount and the details the user sees when pointing to or selecting it come from the calc… | UI+data | WEB-904 | — |
| DPFR-338 | Active | **Item details stay fully visible**: Tidepool Web shall position the details the user sees when pointing to or selecting a Daily item next to that item, opening them toward the inside of the view when the item is near either end of the 24 hours shown, for every item type except food carbs. | UI | — | — |
| DPFR-339 | Active | **Basal segments across midnight**: Tidepool Web shall keep a basal segment that crosses midnight or the edge of the visible 24-hour window whole, with the results listed in the table. | UI+data | WEB-3550 | — |
| DPFR-340 | Active | **Daily charts and their units**: Tidepool Web shall show the Daily charts listed in the table on the same 24-hour time axis, each identified by name and showing the units listed for it. | UI | WEB-904, WEB-905, WEB-906 | 2 risks |
| DPFR-341 | Active | **Records overlapping loaded range start**: When the latest basal, or the latest pump settings override, that starts before the start of the loaded Daily data ends after that start, Tidepool Web shall include it in the Basal Rates chart with its start moved to the start of the loaded Daily data. | UI+data | — | — |
| DPFR-342 | Active | **Times in item details**: Tidepool Web shall show the times listed in the table, in the details the user sees when pointing to or selecting a Daily item, in the patient's display time zone and to the minute. | UI | WEB-1764, WEB-1766 | 1 risk |
| DPFR-343 | Active | **Incomplete suspend basal annotation**: When a deviceEvent annotated 'status/incomplete-tuple' starts within a basal segment (inclusive of the segment's start and end), Tidepool Web shall add to that basal the annotation text "Within this basal segment, we are omitting a suspend event that didn't end. | UI+data | — | 1 risk |
| DPFR-344 | Active | **No data after latest-data day**: Tidepool Web shall not draw, in any Daily chart, a record timed at or after the first local midnight (patient time zone) at or after the latest end (time plus duration) of the latest basal, bolus, CGM reading, device event, food, insulin, note, BGM reading or bolus calculator record. | UI+data | WEB-1161 | — |
| DPFR-345 | Active | **Opening the Daily view**: Tidepool Web shall let the user switch to the Daily view from the other patient data views and open it directly through the URL /patients/<patient id>/data/daily . | UI | WEB-3327, WEB-3332 | — |
| DPFR-346 | Active | **Cross-upload calculator duplicate dropped**: When a bolus calculator record references a bolus from a different upload, Tidepool Web shall exclude that calculator record from the Daily view. | UI+data | — | 1 risk |
| DPFR-347 | Active | **Loop/Trio bolus dosing decision match**: For a bolus in a continuous Loop or Trio data set, Tidepool Web shall attach the manual-bolus dosing decision chosen by the match rule in the table below, or no decision when none qualifies. | UI+data | WEB-3136 | — |
| DPFR-348 | Active | **Values taken from dosing decision**: For a Loop or Trio bolus with a matched dosing decision (see DPFR-347 ), Tidepool Web shall take the values listed in the table below from the source shown, using the fallback when the first source is absent. | UI+data | WEB-3136, WEB-3755, WEB-3779, WEB-3815, WEB-3878 | 1 risk |
| DPFR-349 | Active | **Recommended amount source**: Tidepool Web shall take a bolus's recommended amount from its dosing decision's recommendedBolus amount (normal plus extended when amount is absent) when the bolus has a dosing decision, and otherwise from its bolus calculator record's recommended net, or recommended carb plus correction when net i… | UI+data | WEB-3732, WEB-3733 | — |
| DPFR-350 | Active | **PLGS suspend and resume markers**: Tidepool Web shall mark the start and end of a pump suspend in the Basal Rates chart only for the suspend sources listed in the table. | UI+data | WEB-906 | — |
| DPFR-351 | Active | **Override start and duration shown**: For each pump settings override in the loaded Daily data, Tidepool Web shall mark its start in the Basal Rates chart with the source's marker letter (e.g., Tandem Z/E; Loop/twiist W/P) and its duration, styled by override type. | UI+data | WEB-3157 | — |
| DPFR-352 | Active | **Override details on selection**: Tidepool Web shall show the details of a pump settings override, and de-emphasize the other override markers, while the user points to or selects that override's marker, its start line or the band along the top of the Basal Rates chart over its duration, and remove the details and restore all marke… | UI+data | WEB-3157 | — |
| DPFR-353 | Active | **Day shown when entering Daily**: When the user moves into Daily from another data view through an entry point listed in the table, Tidepool Web shall show the 24 hours that end at the first local midnight (patient time zone) at or after the date and time listed for that entry point. | UI+data | WEB-1084, WEB-1131, WEB-1165, WEB-4411, WEB-4412, WEB-4413 | — |
| DPFR-354 | Active | **Charts shown when empty**: Tidepool Web shall show every Daily chart, identified by name, for every shown day, as an empty chart with no data marks on days and for patients with no data of that chart's type. | UI | WEB-1406, WEB-1471 | 1 risk |
| DPFR-355 | Active | **Time axis labels**: Tidepool Web shall label the Daily time axis in the patient's local time with the time-of-day and date labels listed in the table. | UI | WEB-1406, WEB-1471 | — |
| DPFR-356 | Active | **Time-of-day background shading**: Tidepool Web shall shade the background of each Daily data chart by local time of day so that overnight hours are darker than midday hours, keeping the shading and the time-axis ticks aligned to local clock time on daylight saving time change days. | UI+data | — | 1 risk |
| DPFR-357 | Active | **Food record decision lineage**: For a food record from a continuous Loop or Trio data set, Tidepool Web shall link every manual-bolus dosing decision that meets one of the link rules in the table below, treat the latest linked decision as the current decision and, when two or more are linked, treat the earliest as the original de… | UI+data | WEB-4576, WEB-4601, WEB-4604, WEB-4605, WEB-4606, WEB-4609 | — |
| DPFR-358 | Active | **Daily date title**: Tidepool Web shall show on Daily the full date, including year, at the center of the visible 24 hours, in the patient's time zone, updating it whenever the view moves. | UI | WEB-907 | 1 risk |
| DPFR-359 | Active | **Carbs-edited and entry-time flags**: Tidepool Web shall flag a Loop or Trio food record as carbs-edited and as entry-time-differs according to the rules in the table below, using the decisions linked by DPFR-357 . | UI+data | WEB-4601, WEB-4604 | 1 risk |
| DPFR-360 | Active | **Automated and one-button classification**: Tidepool Web shall classify a bolus as automated when its subType is automated, and as one-button when its deliveryContext is oneButton or its dosing decision reason is oneButtonBolus. | UI+data | WEB-3673, WEB-4745, WEB-4746 | — |
| DPFR-361 | Active | **Loop, Trio and twiist identification**: Tidepool Web shall identify a record as Tidepool Loop, DIY Loop, twiist or Trio by the rules in the table below, matching the origin name when present and otherwise the client name. | UI+data | WEB-3136 | — |
| DPFR-362 | Active | **Override details content**: Tidepool Web shall show, in the details for a pump settings override, only the information listed in the table, each only when its source data exists. | UI+data | WEB-3157, WEB-3528 | 1 risk |
| DPFR-363 | Active | **Tandem midnight override stitching**: When an override annotated 'tandem/pumpSettingsOverride/fabricated-from-new-day' follows, in the loaded data, an override that is not annotated (or one already extended this way), Tidepool Web shall draw and describe them as one override ending at the fabricated override's end. | UI+data | — | — |
| DPFR-364 | Active | **Override end when ongoing or future**: When an override has no duration, or its programmed end is later than the current time, Tidepool Web shall end it at the end of the patient's latest diabetes datum (its time plus duration), and no later than the current time in the patient's time zone. | UI+data | WEB-3235, WEB-3236 | — |
| DPFR-365 | Deprecated | **Loop override durations in seconds**: Tidepool Web shall treat the duration of pumpSettingsOverride records from Tidepool Loop and DIY Loop as seconds, and from all other sources as milliseconds. | UI+data | WEB-3235 | — |
| DPFR-366 | Active | **Basal details and overrides styled by record type**: Tidepool Web shall style the details for a basal segment or pump settings override by record type, so that temp and suspend basals look different from other basals and sleep, pre-meal and physical-activity overrides match the style of their own marker. | UI+data | — | PROD-125 |
| DPFR-367 | Active | **Empty Basal Rates chart**: When the loaded Daily data has no basal records, Tidepool Web shall still show the Basal Rates chart with its name and key, and show no basal rate line, fill, rate-axis values or basal details. | UI | WEB-906 | 1 risk |
| DPFR-368 | Active | **Print and export from Daily**: Tidepool Web shall offer from Daily the actions listed in the table and no other export action. | UI | WEB-2669 | 2 risks |
| DPFR-369 | Active | **Medtronic exchange ratio display**: For Medtronic ('MedT-') calculator records entered in exchanges, Tidepool Web shall show carbs as grams/15 rounded to 0.5 exch and the I:C ratio as 15/gram-ratio rounded to 0.1 U/exch, with a discrepancy footnote. | UI+data | WEB-1141 | — |
| DPFR-370 | Active | **Daily same for roles; EHR limits**: Tidepool Web shall show the Daily elements listed in the table to each viewer of a patient's Daily view. | UI | WEB-3327, WEB-3332 | — |
| DPFR-371 | Active | **Bolus and logged insulin marks**: Tidepool Web shall draw each bolus, calculator bolus and logged insulin record as a mark at its time, rising from the chart's 0 U level to its amount on the insulin scale, with the dose types in the table below visually distinguishable from each other. | UI+data | WEB-904, WEB-3740, WEB-4361, WEB-4364 | 1 risk |
| DPFR-372 | Active | **Step to previous or next day**: When the user moves the Daily view to the previous or next day, Tidepool Web shall move it exactly 24 hours earlier or later, ignoring further previous-day, next-day and most-recent-day requests until the move is complete. | UI | WEB-907 | — |
| DPFR-373 | Active | **Undelivered and extended bolus marks**: Tidepool Web shall mark the interrupted and extended parts of a bolus as listed in the table below, each only when its trigger is met. | UI+data | WEB-3558, WEB-3797, WEB-3819, WEB-3820, WEB-3821 | — |
| DPFR-374 | Active | **End of data limit**: Tidepool Web shall apply the end-of-data results listed in the table, where the end point is the first local midnight following the patient's most recent displayed Daily data. | UI+data | — | 1 risk |
| DPFR-375 | Active | **Bolus recommendation override and underride markers**: For a bolus with a recommended amount whose programmed amount is at least 0.01 U more than the recommended amount (an override) or at least 0.01 U less (an underride), Tidepool Web shall mark the bolus as listed in the table below, with the override and underride markers distinguishable from each o… | UI+data | WEB-3579, WEB-3732, WEB-3733, WEB-3738, WEB-3739 | — |
| DPFR-376 | Active | **Pan the view freely**: Tidepool Web shall let the user pan the Daily view by any amount, with the results listed in the table, always keeping a 24-hour span visible. | UI | WEB-907, WEB-1007, WEB-4210 | — |
| DPFR-377 | Active | **Pump alarms shown on Daily**: Tidepool Web shall show a pump alarm in the Daily Events chart only for a twiist alarm device event whose alarm type is listed in the table below. | UI+data | WEB-3888 | — |
| DPFR-378 | Active | **Pump alarm details**: Tidepool Web shall show, in the details the user sees when pointing to or selecting a pump alarm, the lines listed in the table below. | UI+data | WEB-3888 | — |
| DPFR-379 | Active | **Event type classification and precedence**: Tidepool Web shall show a data record as at most one Daily event, of the first type in the table below whose condition the record meets. | UI | WEB-4367, WEB-4368 | — |
| DPFR-380 | Active | **Event items placed at times**: Tidepool Web shall show each Daily event item listed in the table below at its time in the Events chart, with each item type visually distinguishable from the other types. | UI | WEB-903, WEB-3888, WEB-4367, WEB-4368 | — |
| DPFR-381 | Active | **Pump shutdown explanation**: Tidepool Web shall show, in the details the user sees when pointing to or selecting a pump shutdown event, the statement 'Prior to this time, the pump was shut down' and the text 'Tidepool does not show data from before a pump is shut down. | UI+data | — | 2 risks |
| DPFR-382 | Active | **Health event details**: Tidepool Web shall show, in the details the user sees when pointing to or selecting a health event, the lines listed in the table below. | UI+data | WEB-4367, WEB-4368 | — |
| DPFR-383 | Active | **Data loaded around shown day**: Tidepool Web shall load Daily data as listed in the table when the shown day reaches the listed point. | UI (network) | WEB-907, WEB-1131 | 1 risk |
| DPFR-384 | Active | **Carb markers**: Tidepool Web shall draw carb markers in the Insulin & Carbohydrates chart as listed in the table below. | UI | WEB-904, WEB-1126, WEB-1141, WEB-3144, WEB-4358, WEB-4359, WEB-4601, WEB-4602, WEB-4603, WEB-4604, WEB-4605 | 1 risk |
| DPFR-385 | Active | **Daily loading indicators**: Tidepool Web shall show a loading indicator on Daily in each case listed in the table, and only in those cases. | UI | WEB-907 | 1 risk |
| DPFR-386 | Active | **Dose and carb stacking order**: Tidepool Web shall stack the marks in the Insulin & Carbohydrates chart in the order listed in the table below (bottom first), and within each layer draw larger doses first so smaller doses at the same time stay visible and selectable. | UI | WEB-3558 | 1 risk |
| DPFR-387 | Active | **Choose a specific day**: Tidepool Web shall let the user choose a specific day to show in Daily, with the results listed in the table. | UI | WEB-1554, WEB-1555, WEB-1556, WEB-1557, WEB-1558, WEB-1559 | — |
| DPFR-388 | Active | **Insulin & Carbohydrates chart vertical scale**: Tidepool Web shall scale the Insulin & Carbohydrates chart from 0 U at the baseline to the largest programmed-or-recommended bolus or logged insulin dose in the data loaded for the chart, placing that maximum at the position listed in the table below. | UI+data | — | — |
| DPFR-389 | Active | **No choosing days after data**: Tidepool Web shall not let the user choose, as a specific day for Daily, any day after the patient's most recent Daily data or after today in the patient's time zone. | UI | WEB-1554 | — |
| DPFR-390 | Active | **Selected dose emphasis**: While the user is pointing to or has selected a bolus, calculator record (dose or carb marker) or logged insulin record, Tidepool Web shall de-emphasize all other bolus, calculator and insulin marks, and restore them when the user stops pointing to or selecting it. | UI+data | — | 1 risk |
| DPFR-391 | Active | **Daily on narrow screens**: On narrow screens, Tidepool Web shall show the Daily page elements as listed in the table. | UI | WEB-3444, WEB-3629, WEB-3630, WEB-3669 | 1 risk |
| DPFR-392 | Active | **Exercise event details**: Tidepool Web shall show, in the details the user sees when pointing to or selecting an exercise event, the lines listed in the table below. | UI+data | WEB-4367, WEB-4368 | — |
| DPFR-393 | Active | **Daily site change type**: Tidepool Web shall set the patient's Daily site change type from the manufacturer of the patient's most recent pump upload as listed in the table below. | UI+data | WEB-4765, WEB-4766, WEB-4798 | — |
| DPFR-394 | Active | **Basics site change pick applies**: Tidepool Web shall draw Daily site changes using the site change type most recently picked in Basics during the current visit to the patient's data, saving that pick to the patient's settings only when the user is the patient or has custodial access, and otherwise using the patient's saved site cha… | UI+data | WEB-4762, WEB-4763, WEB-4764 | — |
| DPFR-395 | Active | **Reload patient data from Daily**: When the user reloads the patient's data from Daily, Tidepool Web shall reload the patient's data from the server, stay on Daily, reset the BG source and device filter to their defaults, and show the 24 hours that end at the start of the hour after the patient's most recent Daily data. | UI | WEB-908 | 3 risks |
| DPFR-396 | Active | **Redraw on window resize**: When the browser window is resized, Tidepool Web shall redraw the Daily chart to the new width while keeping the same 24 hours in view. | UI | — | 1 risk |
| DPFR-397 | Active | **No-data page instead of Daily**: When the patient has no data, or only notes, Tidepool Web shall show the no-data page instead of Daily. | UI | WEB-1056, WEB-1425, WEB-1718 | 4 risks |
| DPFR-398 | Active | **Day persisted when leaving Daily**: When the user switches from Daily to a data view listed in the table, Tidepool Web shall open that view at the date listed for it. | UI | WEB-1131 | — |
| DPFR-399 | Active | **Return to most recent day**: When the user returns the Daily view to the most recent day, Tidepool Web shall show the 24 hours ending at the first local midnight following the patient's most recent displayed Daily data, loading data first only when that day is not already loaded. | UI+data | WEB-907 | — |
| DPFR-400 | Active | **Site change records drawn**: Tidepool Web shall draw a device event as a Daily site change only when the type it maps to in the table below equals the patient's Daily site change type ( DPFR-393 ). | UI+data | WEB-4762, WEB-4763, WEB-4764 | 1 risk |
| DPFR-401 | Active | **Bolus details time and type**: Tidepool Web shall show, in the details the user sees when pointing to or selecting a bolus, the bolus time and type labels listed in the table below, framing automated-bolus details distinctly from other bolus details. | UI+data | WEB-3673, WEB-4745 | — |
| DPFR-402 | Active | **Site changes within 5 minutes**: Tidepool Web shall draw a Daily site change only when it is at least 5 minutes after the previous drawn site change of the same type. | UI+data | — | — |
| DPFR-403 | Active | **Bolus details layout selection**: Tidepool Web shall use the calculator details layout for a bolus calculator record or a bolus with a matched dosing decision, the logged-insulin details layout for an insulin record, and the plain bolus details layout for every other bolus. | UI+data | WEB-3136 | — |
| DPFR-404 | Active | **Site change details**: Tidepool Web shall show, in the details the user sees when pointing to or selecting a Daily site change, the lines listed in the table below. | UI+data | WEB-4762, WEB-4763, WEB-4764 | — |
| DPFR-405 | Active | **Plain bolus details content**: Tidepool Web shall show, in the plain bolus details layout ( DPFR-403 ), the lines listed in the table below, each only when its condition is met. | UI | WEB-3558, WEB-3740, WEB-3797, WEB-3819, WEB-3820, WEB-3821 | — |
| DPFR-406 | Active | **Calculator bolus details displayed per device**: Tidepool Web shall show, in the calculator details layout, the dose lines listed in the table below, each only when its condition is met, together with the settings lines of DPFR-415 . | UI+data | WEB-3579, WEB-3580, WEB-3738, WEB-3739, WEB-3789, WEB-3815, WEB-4604 | 1 risk |
| DPFR-407 | Active | **Days since previous site change**: Tidepool Web shall calculate a Daily site change's days since the previous site change of the same type as the number of calendar days between them in the patient's time zone, using any earlier site change of that type in the fetched data, or leave it empty when the fetched data holds no earlier on… | UI+data | WEB-4762, WEB-4763, WEB-4764 | — |
| DPFR-408 | Active | **Glucose readings drawn in chart**: Tidepool Web shall draw in the Daily Glucose chart every CGM reading and every BGM reading for the displayed day, except the readings excluded by the rules in the table below. | UI | WEB-905, WEB-909, WEB-3560, WEB-4393 | — |
| DPFR-409 | Active | **Time change details**: Tidepool Web shall show, in the details the user sees when pointing to or selecting a device time change, the lines listed in the table below. | UI+data | — | — |
| DPFR-410 | Active | **CGM and BGM readings distinguishable**: Tidepool Web shall draw CGM readings and BGM readings in the Daily Glucose chart so that the two types are visually distinguishable from each other, with BGM readings never hidden behind CGM readings and with each type drawn the same way for every device and data source. | UI | WEB-905, WEB-3560, WEB-3576, WEB-3577 | — |
| DPFR-411 | Active | **Events explanation availability**: Tidepool Web shall offer an explanation of which kinds of events the Events chart displays only when the displayed Daily date range contains a pump alarm or a site change of the patient's Daily site change type. | UI+data | WEB-3888 | 1 risk |
| DPFR-412 | Active | **Glucose position on daily chart**: Tidepool Web shall place each CGM and BGM reading horizontally at its time in the patient's display time zone and vertically at its value on the Glucose y-axis, drawing readings above the axis maximum at the top edge of the chart (see DPFR-422 ). | UI | WEB-905 | — |
| DPFR-413 | Active | **Reading color by glycemic range**: Tidepool Web shall color each CGM and BGM reading, and the range-color accent of the details the user sees when pointing to or selecting it, with the color of the reading's glycemic range in the table below, one distinct color per range matching the Glucose chart legend ( DPFR-425 ), using the thre… | UI | WEB-905, WEB-1519 | — |
| DPFR-414 | Active | **Target range bounds marked**: Tidepool Web shall mark the lower target bound and the upper target bound in effect ( DPFR-263 ) across the full width of the Daily Glucose chart, and no other threshold (in particular not the very-low or very-high threshold). | UI | WEB-888, WEB-905 | 1 risk |
| DPFR-415 | Active | **Calculator bolus details settings displayed**: Tidepool Web shall show, in the calculator details layout, the ratio, sensitivity and target lines listed in the table below, each only when its condition is met. | UI+data | WEB-3136 | 2 risks |
| DPFR-416 | Active | **Logged insulin details displayed**: Tidepool Web shall show, in the logged-insulin details layout, the lines listed in the table below. | UI+data | WEB-4361, WEB-4364 | 1 risk |
| DPFR-417 | Active | **Food carb details displayed**: Tidepool Web shall show, in the details the user sees when pointing to or selecting a food carb marker, the eaten time and lines listed in the table below, each only when its condition is met. | UI | WEB-3144, WEB-4358, WEB-4359, WEB-4601, WEB-4602, WEB-4603, WEB-4606, WEB-4608 | 1 risk |
| DPFR-418 | Active | **Food entry and edit times**: Tidepool Web shall show, in the food carb details of a Loop or Trio food record with a linked decision, the time lines listed in the table below, as h:mm am/pm in the display time zone. | UI+data | WEB-4603, WEB-4604, WEB-4605, WEB-4607, WEB-4609 | 1 risk |
| DPFR-419 | Active | **Note preview**: Tidepool Web shall show, in the preview the user sees when pointing to a note, the lines listed in the table below. | UI | WEB-903 | — |
| DPFR-420 | Active | **Open a note's thread**: When the user opens a note, Tidepool Web shall mark that note as selected on the Daily chart and show its thread with the note and then its replies from oldest to newest, each with the fields listed in the table below. | UI | WEB-903 | — |
| DPFR-421 | Active | **Start a new note**: Tidepool Web shall open the new note form with the timestamp listed in the table below for each way the user starts a note. | UI | WEB-903 | 1 risk |
| DPFR-422 | Active | **Glucose y-axis range**: Tidepool Web shall set the Daily Glucose y-axis range from the CGM and BGM readings loaded for the Daily chart (the CGM and BGM readings loaded for the Daily chart: the displayed day plus the 6 days before and after it, see DPFR-383 ) as shown in the table below. | UI | WEB-905 | — |
| DPFR-423 | Active | **Glucose y-axis tick values**: Tidepool Web shall label the Glucose y-axis with the tick values listed in the table below: the lower target bound, the upper target bound and, when the highest loaded reading is at or above it, the very-high threshold, plus the current-behavior exceptions marked in the table. | UI | WEB-905 | — |
| DPFR-424 | Active | **Glucose chart units and precision**: Tidepool Web shall show every Glucose chart value — reading positions, y-axis tick labels, target bound markers and the glucose values in the details of CGM and BGM readings — in the BG units in effect ( DPFR-262 ), with the precision in the table below. | UI | WEB-1635, WEB-3566, WEB-3865 | 2 risks |
| DPFR-425 | Active | **Glucose chart legend**: Tidepool Web shall show a Glucose chart legend that presents each of the five range colors used for the readings ( DPFR-413 ), ordered from very low to very high, with the low end and the high end labeled. | UI | WEB-905 | 3 risks |
| DPFR-426 | Active | **Note form contents and saving**: Tidepool Web shall show each note form with the timestamp and starting text listed in the table below, let the user cancel it without saving, indicate while it is saving, and allow saving only while its text contains at least one character. | UI | WEB-903 | 1 risk |
| DPFR-427 | Active | **Post a new note**: When the user posts a new note, Tidepool Web shall save it to the patient's account with the author and timestamp, close the form, and show the note on the Daily chart at that time without a page reload. | UI | WEB-903 | — |
| DPFR-428 | Active | **Reply to a note**: When the user posts a reply in the note thread, Tidepool Web shall add the reply with the user's full name at the end of the thread. | UI | WEB-903 | — |
| DPFR-429 | Active | **Bolus details value precision**: Tidepool Web shall format insulin and glucose values in bolus details as listed in the table below. | UI | WEB-3579, WEB-3580 | — |
| DPFR-430 | Active | **Basal key: delivered and scheduled**: Tidepool Web shall show, with the Daily Basal Rates chart and for every pump maker, a key that identifies how delivered basal and scheduled basal are drawn in that chart. | UI+data | WEB-1406, WEB-1471, WEB-3187 | 1 risk |
| DPFR-431 | Active | **Basal y-axis scale and ticks**: Tidepool Web shall scale the Daily Basal Rates chart linearly from 0 U/hr at the bottom to 1.1 times the highest basal rate in the loaded Daily data (the displayed day plus up to 6 days before and after) at the top, and label the rate axis with the values in the table. | UI | — | — |
| DPFR-432 | Active | **Automated/manual change markers**: When the loaded Daily data (the displayed day plus up to 6 days before and after) contains both automated and manual basal delivery, Tidepool Web shall mark in the Basal Rates chart, at the time of each change between them, which delivery mode starts, as listed in the table. | UI+data | WEB-3186, WEB-3187 | — |
| DPFR-433 | Active | **Suspend without rate drawn at zero**: When a basal with deliveryType 'suspend' has no rate, a null rate or a rate of 0, Tidepool Web shall treat its rate as 0 U/hr. | UI+data | WEB-3201 | — |
| DPFR-434 | Active | **Edit own note or reply**: Tidepool Web shall let the author of a note edit its text, date and time, and the author of a reply edit only its text, from the note thread, restoring the previous text and time without saving when the author cancels the edit. | UI | — | 1 risk |
| DPFR-435 | Active | **Note thread load failure**: When a note thread cannot be loaded, Tidepool Web shall show the dismissible message 'Something went wrong while fetching a message thread.' and not open the thread. | UI (network) | — | 4 risks |
| DPFR-436 | Active | **Note times in patient zone**: Tidepool Web shall display and accept note dates and times in the patient's display time zone. | UI | — | — |
| DPFR-437 | Active | **Emphasis of the selected reading**: While the user points to or selects a CGM or BGM reading, Tidepool Web shall change the appearance of the readings as listed in the table below, restoring every reading's normal appearance once the user no longer points to or selects it. | UI | WEB-905(rel) | 2 risks |
| DPFR-438 | Active | **CGM reading details**: While the user points to or selects a CGM reading, and only then, Tidepool Web shall show the details of that reading with the lines in the table below, each only when its 'shown when' condition is met. | UI | WEB-1766 | 3 risks |
| DPFR-439 | Active | **BGM reading details**: While the user points to or selects a BGM reading, and only then, Tidepool Web shall show the details of that reading with the lines in the table below, each only when its 'shown when' condition is met. | UI | WEB-1764 | 3 risks |
| DPFR-440 | Active | **Dexcom BGM shown as Manual**: Tidepool Web shall show 'Manual' as the 'Source' of any BGM reading that came from a Dexcom data set, whatever the reading's subType. | UI+data | WEB-4365, WEB-4366 | — |
| DPFR-441 | Active | **Unknown-duration basal ends at now**: When a basal has the annotation 'basal/unknown-duration' and a finite duration, Tidepool Web shall end it, and its suppressed basal, at the earlier of its own end and the current time. | UI+data | — | — |
| DPFR-442 | Active | **Scheduled rate shown under temp**: When a basal has a suppressed basal, Tidepool Web shall draw a distinguishable scheduled-rate line over its span at the nearest scheduled rate in the suppressed chain (0 U/hr when the nearest is automated; no line when neither exists). | UI+data | WEB-906, WEB-3187 | — |
| DPFR-443 | Active | **twiist scheduled rate from settings**: When a twiist automated or temp basal has no suppressed basal, Tidepool Web shall give it a suppressed scheduled basal whose rate comes from the active basal schedule of the latest twiist pump settings with the same deviceId at or before the basal's start. | UI+data | WEB-3749 | — |
| DPFR-444 | Active | **twiist basal split at schedule**: When a twiist automated or temp basal that receives a generated scheduled basal ( DPFR-443 ) spans more than one basal schedule segment, Tidepool Web shall split it into one basal per schedule segment, each with that segment's scheduled rate. | UI+data | WEB-3749 | — |
| DPFR-445 | Active | **Basal shading by delivery type**: Tidepool Web shall shade each basal segment whose rate is not 0 U/hr from 0 U/hr up to its rate, so that the delivery types in the table are distinguishable. | UI | WEB-906, WEB-3186, WEB-3187 | — |
| DPFR-446 | Active | **Delivered basal rate line**: Tidepool Web shall draw a line along the delivered basal rate, joined from one segment to the next only when the next starts exactly where the previous one ended in the same delivery group, with automated groups distinguishable from manual groups as defined in the table. | UI+data | WEB-906 | — |

### DPFR-447: Trends View (Active, 40 requirements)

> (Epic has no description.)

| Key | Status | Requirement | Testability | Linked tests | Trace |
|---|---|---|---|---|---|
| DPFR-448 | Active | **Opening the Trends view**: Tidepool Web shall let the user switch to the Trends view from the other patient data views and open it directly through the URL /patients/<patient id>/data/trends . | UI | WEB-3329, WEB-3334 | — |
| DPFR-449 | Active | **Trends period length options**: Tidepool Web shall let the user set the Trends period to 1 week (7 days), 2 weeks (14 days) or 4 weeks (28 days), with 2 weeks selected when Trends first opens. | UI | WEB-1439 | — |
| DPFR-450 | Active | **Changing period length keeps the end of the displayed period**: When the user changes the Trends period length, Tidepool Web shall keep the end of the displayed period fixed and recalculate the start based on the new period length. | UI | WEB-1439 | — |
| DPFR-451 | Active | **Step to previous or next period**: Tidepool Web shall let the user move the Trends view one period earlier or one period later, where one period is the selected number of calendar days in the patient's time zone. | UI | WEB-1163 | — |
| DPFR-452 | Active | **End of data limit**: Tidepool Web shall not let the Trends period end later than the top of the hour after the patient's most recent CGM or BGM reading. | UI | WEB-1163 | 1 risk |
| DPFR-453 | Active | **Trends date title**: Tidepool Web shall show the start and end of the displayed Trends period, in the patient's time zone, as the Trends date title. | UI | WEB-4246 | — |
| DPFR-454 | Active | **Days of the week shown**: Tidepool Web shall show in the Trends chart only readings from the days of the week the user has selected (all seven when Trends first opens), deciding each reading's day of the week in the patient's time zone. | UI | WEB-2637 | — |
| DPFR-455 | Active | **Weekday and weekend groups**: Tidepool Web shall let the user include or exclude all weekdays (Monday to Friday) as a group, and all weekend days (Saturday and Sunday) as a group. | UI | WEB-2637 | — |
| DPFR-456 | Active | **Days in view count**: Tidepool Web shall show the number of days the Trends chart covers, calculated as the number of weeks in the period multiplied by the number of selected days of the week. | UI+data | WEB-2637 | — |
| DPFR-457 | Active | **Message when every day is excluded**: When the user excludes every day of the week, Tidepool Web shall show a message in the Trends chart indicating that all of the data has been excluded. | UI | WEB-2637 | 1 risk |
| DPFR-458 | Active | **Message when the period has no readings**: When the Trends period has no readings from the chosen BG source on the chosen days, Tidepool Web shall show a message in the chart saying there is no data of that type for the period. | UI | WEB-2637, WEB-3354 | — |
| DPFR-459 | Active | **One BG source in the chart**: Tidepool Web shall show only the readings of the BG source selected for Trends (CGM or BGM) in the Trends chart. | UI | WEB-2637, WEB-3760 | — |
| DPFR-460 | Active | **Low CGM coverage opens Trends on BGM**: When the user first opens Trends after the patient’s data loads, Tidepool Web shall set the Trends data source to BGM if both of these are true: CGM readings cover less than 50% of the Trends period. | UI+data | WEB-892, WEB-2762 | — |
| DPFR-461 | Active | **Trends chart uses 5-minute-or-longer CGM**: Tidepool Web shall exclude CGM readings with a sample interval shorter than 5 minutes from the Trends chart. | UI+data | WEB-3823 | — |
| DPFR-462 | Active | **Shared time-of-day axis**: Tidepool Web shall plot the readings from every day in the Trends period on one shared time-of-day axis, running from midnight to midnight in the patient's time zone. | UI+data | WEB-892, WEB-2625 | — |
| DPFR-463 | Active | **CGM 30-minute intervals**: When CGM is selected, Tidepool Web shall group the period's CGM readings into 48 consecutive 30-minute time-of-day intervals starting at midnight, each including its start time and excluding its end time, and summarize each interval separately. | UI+data | WEB-3760 | — |
| DPFR-464 | Active | **CGM percentile bands and median**: For each 30-minute interval, Tidepool Web shall show the median CGM reading and bands spanning the minimum to the maximum (100% of readings), the 10th to the 90th percentile (80%), and the 25th to the 75th percentile (50%). | UI+data | WEB-892, WEB-2186, WEB-2190 | — |
| DPFR-465 | Active | **Show or hide CGM bands**: Tidepool Web shall let the user show or hide the 100%, 80% and 50% bands and the median independently, with all four shown when Trends first opens. | UI+data | WEB-892, WEB-987, WEB-3463 | — |
| DPFR-466 | Active | **CGM interval values on pointing**: When the user points at a segment of a CGM interval's bands, Tidepool Web shall show the interval's start and end times and the glucose values at the top and bottom of that segment. | UI | WEB-3760 | — |
| DPFR-467 | Active | **CGM daily traces for an interval**: When the user points at a segment of a CGM interval's bands, Tidepool Web shall overlay the full-day CGM trace of each day that has a reading inside that segment's glucose range during that interval. | UI | WEB-3760 | — |
| DPFR-468 | Active | **Date of a CGM trace**: Tidepool Web shall let the user identify the date of any individual CGM daily trace. | UI | WEB-3760 | — |
| DPFR-469 | Active | **BGM range and average**: When Range & Average is on, Tidepool Web shall show, for each 3-hour time-of-day interval starting at midnight, the lowest, highest and mean BGM reading in that interval. | UI+data | WEB-2762, WEB-3760 | — |
| DPFR-470 | Active | **Group BGM readings**: When Group is on, Tidepool Web shall plot each BGM reading at the middle of its 3-hour time-of-day interval instead of at its exact time. | UI | WEB-888, WEB-2762 | — |
| DPFR-471 | Active | **Connect each day's BGM readings**: Tidepool Web shall let the user link each day’s BGM readings in time order, so the readings from a single day can be followed and told apart from other days. | UI | WEB-888 | — |
| DPFR-472 | Active | **BGM reading details with linking off**: When linking is off (“Lines” in the current design), Tidepool Web shall let the user see a BGM reading’s date, time, value, and source. | UI | WEB-3760 | — |
| DPFR-473 | Active | **BGM day date with Lines on**: When linking is on (“Lines” feature in the current design), Tidepool Web shall let the user see the date and day of the week of a linked day, and the value of each reading on that day. | UI | — | — |
| DPFR-474 | Active | **BGM range values on pointing**: When the user points at a BGM range or average, Tidepool Web shall show the interval's start and end times and its highest, lowest and average values. | UI | WEB-3760 | — |
| DPFR-475 | Active | **BGM readings at their time of day**: When BGM is selected, Tidepool Web shall plot each BGM reading in the Trends period individually at its time of day, unless Group is on ( DPFR-470 ). | UI | WEB-2625, WEB-3760 | — |
| DPFR-476 | Active | **Open Daily from a Trends day**: Tidepool Web shall let the user go from a day in Trends to that day in Daily. | UI | — | — |
| DPFR-477 | Active | **Reading color by glycemic range**: Tidepool Web shall color each CGM interval median, CGM daily-trace reading, BGM reading and BGM interval average in Trends with the color of its glycemic range ( DPFR-263 , DPFR-266 ), as shown in the table. | UI+data | WEB-4137, WEB-4138, WEB-4139 | — |
| DPFR-478 | Active | **Glucose y-axis range**: Tidepool Web shall scale the Trends glucose axis up to 400 mg/dL (22.5 mmol/L), starting from the lower of the lowest threshold of the patient's range and the lowest reading in the period, counting both CGM and BGM readings even when only one BG source is shown. | UI | — | — |
| DPFR-479 | Active | **Glucose y-axis labels**: Tidepool Web shall label the Trends glucose axis at the lower and upper target bounds of the patient's range and, when the range defines them, at the very-low and very-high thresholds. | UI | WEB-4137, WEB-4138, WEB-4139 | — |
| DPFR-480 | Active | **Trends values units and precision**: Tidepool Web shall show every Trends glucose value (axis labels, interval and range labels, and reading details) in the BG units in effect ( DPFR-262 ), as a whole number in mg/dL or to one decimal place in mmol/L, rounded with banker's rounding. | UI+data | WEB-4137, WEB-4139 | 1 risk |
| DPFR-481 | Active | **'High' and 'Low' for out-of-range values**: Where the period's readings carry a device out-of-range annotation, Tidepool Web shall show 'High' or 'Low' in place of any Trends label value beyond the annotated threshold. | UI+data | — | 1 risk |
| DPFR-482 | Active | **Print and export from Trends**: Tidepool Web shall offer from Trends the actions listed in the table. | UI | WEB-2437, WEB-2438, WEB-2668 | 2 risks |
| DPFR-483 | Active | **Reload patient data from Trends**: When the user clicks 'Refresh' in Trends, Tidepool Web shall reload the patient's data from the server, stay on Trends, and show the most recent period with every Trends setting back at its default: 2 weeks, all days of the week, the default BG source, and the default chart options. | UI | — | 2 risks |
| DPFR-484 | Active | **Trends settings kept for the session**: Tidepool Web shall keep the Trends period length, selected days of the week and chart options while the user moves between the patient's data views, and shall reset them to their defaults when the user clicks 'Refresh' or reloads the page. | UI | — | — |
| DPFR-485 | Active | **Trends loading indicator**: While Tidepool Web fetches older patient data for the Trends period, it shall show a loading indicator over the Trends chart. | UI | — | 2 risks |
| DPFR-486 | Active | **Redraw on window resize**: When the browser window is resized, Tidepool Web shall redraw the Trends chart to fit the new width. | UI | — | — |
| DPFR-487 | Proposed | **Trends analytics events**: Tidepool Web shall record an analytics event when the user opens Trends, switches its BG source, turns a Trends chart option on or off, or copies the Trends text. | UI (network) | WEB-2489 | — |

### DPFR-209: Sidebar Statistics (Active, 83 requirements)

> (Epic has no description.)
>
> Note: Sub Test Executions DPFR-493 and DPFR-494 (Closed) are children of DPFR-285; they are Xray artifacts, not requirements.

| Key | Status | Requirement | Testability | Linked tests | Trace |
|---|---|---|---|---|---|
| DPFR-238 | Active | **Summary statistics panel in data views**: Tidepool Web shall display a summary statistics panel beside the chart in the Basics, Daily, BG Log, and Trends views. | UI | WEB-888, WEB-1060 | 1 risk |
| DPFR-239 | Active | **Override label and categories vary by manufacturer**: Tidepool Web shall name the time-in-override statistic and its categories with the latest pump's terms: 'Activity' with Sleep and Exercise for Tandem; 'Preset' with Workout and Pre-Meal for Tidepool Loop and twiist; 'Preset' with Pre-Meal for DIY Loop; and 'Settings Override' with Sleep, Exercise,… | UI+data | WEB-1396, WEB-1397, WEB-1398, WEB-1417, WEB-1418, WEB-1419 | 2 risks |
| DPFR-240 | Active | **Statistics limited to displayed date range**: Tidepool Web shall calculate each summary statistic from the data in the date range the view is displaying, including records at the start of that range and excluding records at its end. | UI+data | WEB-1071, WEB-4210 | 1 risk |
| DPFR-241 | Active | **Statistics update when date range changes**: Tidepool Web shall recalculate the summary statistics each time the displayed date range changes. | UI | WEB-1007, WEB-1071, WEB-1131 | — |
| DPFR-244 | Active | **Trends weekday filter applies to statistics**: Tidepool Web shall calculate Trends summary statistics using only data from the days of the week selected in the Trends view, with days of the week determined in the patient's time zone. | UI+data | WEB-1439, WEB-4281 | 1 risk |
| DPFR-245 | Active | **Default BG source**: Tidepool Web shall select CGM as the default BG source for Basics, Daily, and Trends when any CGM data has been loaded for the patient, and BGM otherwise. | UI | WEB-892, WEB-2762 | — |
| DPFR-246 | Active | **BG Log statistics use BGM only**: Tidepool Web shall calculate BG Log summary statistics from BGM data only. | UI+data | WEB-947, WEB-1510 | — |
| DPFR-247 | Active | **BGM/CGM toggle shown**: Tidepool Web shall display a BGM/CGM toggle in the Basics, Daily, and Trends statistics panels when any CGM or BGM data has been loaded for the patient, and shall hide it otherwise. | UI | WEB-909, WEB-929 | — |
| DPFR-248 | Active | **BGM/CGM toggle inactive with one source**: Tidepool Web shall disable the BGM/CGM toggle when the patient has only one of CGM or BGM data. | UI | WEB-2762 | — |
| DPFR-249 | Active | **Switching BG source recalculates statistics**: When the user switches the BGM/CGM toggle, Tidepool Web shall recalculate the glucose statistics from the newly selected data type. | UI | WEB-909 | — |
| DPFR-250 | Active | **BG source selection per view and per session**: Tidepool Web shall keep a separate BG source selection for each of Basics, Daily, and Trends, and shall reset each to its default when the user refreshes the patient's data, reloads the page, or opens a different patient. | UI | — | — |
| DPFR-251 | Active | **Basics statistics (CGM)**: With CGM selected, Tidepool Web shall show the Basics statistics in a defined order: Time In Range, Avg. Glucose, Sensor Usage, Avg. Daily Insulin Ratio, Time In Automation*, Time In Override*, Avg. Daily Carbs, GMI, Std. Deviation, CV. | UI+data | WEB-888, WEB-1032, WEB-1787 | — |
| DPFR-252 | Active | **Time In Automation shown for automated basal pumps**: Tidepool Web shall display the time-in-automation statistic only when the latest pump is one of: Medtronic model 1580, 1581, 1582, 1780, 1781, or 1782; Tandem with Control-IQ; DIY Loop; Tidepool Loop; twiist; or Trio. | UI+data | WEB-1165, WEB-3190, WEB-3197 | — |
| DPFR-253 | Active | **Time In Override shown for override-capable pumps**: Tidepool Web shall display the time-in-override statistic only when the latest pump is Tandem with Control-IQ, DIY Loop, Tidepool Loop, or twiist. | UI+data | WEB-1165, WEB-3151, WEB-3161 | — |
| DPFR-254 | Active | **Basics statistics (BGM)**: With BGM selected, Tidepool Web shall show the Basics statistics in a defined order: Readings In Range, Avg. Glucose, Avg. Daily Insulin Ratio, Time In Automation*, Time In Override*, Avg. Daily Carbs, Std. Deviation, CV. | UI+data | WEB-888, WEB-1032, WEB-1786 | — |
| DPFR-255 | Active | **Daily statistics (CGM)**: With CGM selected, Tidepool Web shall show the Daily statistics in a defined order: Time In Range, Avg. Glucose, Total Insulin, Time In Automation*, Time In Override*, Total Carbs, Std. Deviation, CV. | UI+data | WEB-912, WEB-917 | — |
| DPFR-256 | Active | **Daily statistics (BGM)**: With BGM selected, Tidepool Web shall show the Daily statistics in a defined order: Readings In Range, Avg. Glucose, Total Insulin, Time In Automation*, Time In Override*, Total Carbs. | UI+data | WEB-910, WEB-911 | — |
| DPFR-257 | Active | **BG Log statistics**: Tidepool Web shall display these statistics in the BG Log panel, in this order: Readings In Range, Avg. Glucose (BGM), Std. Deviation (BGM), CV (BGM). | UI+data | WEB-888, WEB-947, WEB-948, WEB-949, WEB-951, WEB-1970 | — |
| DPFR-258 | Active | **Trends statistics (CGM)**: With CGM selected, Tidepool Web shall show the Trends statistics in a defined order: Time In Range, Avg. Glucose, Sensor Usage, Avg. Daily Insulin Ratio, Time In Automation*, Time In Override*, GMI, Std. Deviation, CV. | UI+data | WEB-888, WEB-1033 | — |
| DPFR-259 | Active | **Trends statistics (BGM)**: With BGM selected, Tidepool Web shall show the Trends statistics in a defined order: Readings In Range, Avg. Glucose, Avg. Daily Insulin Ratio, Time In Automation*, Time In Override*, Std. Deviation, CV. | UI+data | WEB-888 | — |
| DPFR-260 | Active | **Pump identified from latest pump upload**: Tidepool Web shall determine the pump manufacturer and pump capabilities used for statistics and labels from the upload that contains the patient's most recent basal or bolus record. | UI+data | — | 5 risks |
| DPFR-261 | Active | **Automation label by manufacturer**: Tidepool Web shall name the time-in-automation statistic and its bars with the latest pump's term: 'Auto Mode' for Medtronic; 'Automation' for Tandem, Tidepool Loop, DIY Loop, twiist, and Trio; 'Automated' for all others; with 'Manual' for non-automated time. | UI+data | WEB-1165, WEB-3190, WEB-3197 | 2 risks |
| DPFR-264 | Active | **Personal target range outside clinic context**: When a patient's data is viewed outside a clinic workspace, Tidepool Web shall use the patient's own target range, defaulting to 70–180 mg/dL (3.9–10.0 mmol/L), with very-low 54 mg/dL (3.0 mmol/L) and very-high 250 mg/dL (13.9 mmol/L). | UI | WEB-868, WEB-1510, WEB-1519 | — |
| DPFR-265 | Active | **Glucose values rounded before classification**: Tidepool Web shall round each glucose value with banker's rounding to a whole number in mg/dL, or to one decimal place in mmol/L, before classifying it into a range. | UI+data | WEB-3696, WEB-3865 | 2 risks |
| DPFR-266 | Active | **Range boundaries**: Tidepool Web shall classify a rounded glucose value as very low when it is below the very-low threshold, low when it is below the lower target bound, in target when it is between the lower and upper target bounds inclusive, high when it is above the upper target bound, and very high when it is abov… | UI+data | WEB-3696, WEB-3865 | — |
| DPFR-267 | Active | **mmol/L to mg/dL conversion factor**: Tidepool Web shall convert glucose values between mmol/L and mg/dL using a factor of 18.01559 mg/dL per mmol/L. | UI+data | WEB-3865 | PROD-268; 2 risks |
| DPFR-268 | Active | **Alternate range indicator**: When the target range's lower or upper bound differs from the Standard range, Tidepool Web shall display 'Alternate range in use (<low>-<high> <units>)' on the expanded Time In Range and Readings In Range statistics. | UI | WEB-4139, WEB-4140 | 2 risks |
| DPFR-269 | Active | **Only 5-minute-or-longer CGM data in statistics**: Tidepool Web shall exclude CGM readings with a sample interval shorter than 5 minutes from every CGM-based statistic. | UI+data | WEB-3823 | 3 risks |
| DPFR-270 | Active | **Default CGM sample interval**: When a CGM reading has no sample interval, Tidepool Web shall treat it as 15 minutes for FreeStyle Libre devices other than FreeStyle Libre 3 uploaded directly, and as 5 minutes for all other devices, including Libre data received through the LibreView connection. | UI+data | WEB-4052 | 1 risk |
| DPFR-271 | Active | **Overlapping CGM readings deduplicated**: Tidepool Web shall keep the earliest CGM reading, then ignore every later reading that starts less than one sample interval minus 10 seconds after the most recently kept reading. | UI+data | WEB-4043, WEB-4044, WEB-4045, WEB-4046, WEB-4047, WEB-4048, WEB-4049, WEB-4050, WEB-4051, WEB-4052, WEB-4053, WEB-4054, WEB-4055, WEB-4056, WEB-4057, WEB-4058, WEB-4059, WEB-4060, WEB-4061, WEB-4062, WEB-4063 | 5 risks |
| DPFR-273 | Active | **Time In Range calculation**: Tidepool Web shall calculate each Time In Range percentage as the total sample time of the CGM readings in that range divided by the total sample time of all CGM readings in the period. | UI+data | WEB-912, WEB-934 | 2 risks |
| DPFR-274 | Active | **Time In Range bands**: Tidepool Web shall show Time In Range as separate bars for very low, low, target, high, and very high, omitting the very-low or very-high bar when the assigned range has no such threshold. | UI | WEB-912, WEB-934 | 3 risks |
| DPFR-275 | Active | **Range percentages rounded to whole percent**: Tidepool Web shall display each Time In Range and Readings In Range percentage rounded to a whole percent using banker's rounding. | UI+data | WEB-4256, WEB-4257 | — |
| DPFR-276 | Active | **Range percentages sum to 100%**: When the rounded Time In Range or Readings In Range percentages sum to between 98% and 102% inclusive, Tidepool Web shall add the difference to the high band (above target, not very high) so the percentages sum to 100%. | UI+data | WEB-4256, WEB-4257, WEB-4379 | — |
| DPFR-277 | Active | **No adjustment when percentages are far from 100%**: When the rounded Time In Range or Readings In Range percentages sum to less than 98% or more than 102%, Tidepool Web shall display the unadjusted percentages. | UI+data | — | — |
| DPFR-278 | Active | **Range statistics show percentages only**: Tidepool Web shall show Time In Range and Readings In Range in the statistics panel as percentages, without hour or reading-count values beside each band. | UI | — | 1 risk |
| DPFR-279 | Active | **Readings In Range calculation**: Tidepool Web shall calculate each Readings In Range percentage as the number of BGM readings in that range divided by the number of BGM readings in the period. | UI+data | WEB-910, WEB-932 | 2 risks |
| DPFR-280 | Active | **Range statistic titles by period length**: Tidepool Web shall title the range statistics 'Avg. Daily Time In Range' and 'Avg. Daily Readings In Range' when the displayed period is longer than one day, and 'Time In Range' and 'Readings In Range' otherwise. | UI | WEB-932, WEB-934 | — |
| DPFR-281 | Active | **BGM reading count shown**: When BGM is the selected BG source, Tidepool Web shall state the number of BGM readings used in the information tooltip of the Avg. Glucose, Readings In Range, Std. Deviation, and CV statistics. | UI+data | WEB-911, WEB-947, WEB-948 | — |
| DPFR-282 | Active | **Average glucose calculation**: Tidepool Web shall calculate Avg. Glucose as the mean of the glucose readings of the selected BG source in the period. | UI+data | WEB-911, WEB-913, WEB-933, WEB-935 | 2 risks |
| DPFR-283 | Active | **Glucose value display precision**: Tidepool Web shall display Avg. Glucose and Std. Deviation as whole numbers in mg/dL and to one decimal place in mmol/L, rounded with banker's rounding. | UI+data | WEB-3696 | 2 risks |
| DPFR-284 | Active | **Standard deviation calculation**: Tidepool Web shall calculate Std. Deviation as the sample standard deviation of the selected source's glucose readings in the period. | UI+data | WEB-914 | 2 risks |
| DPFR-285 | Active | **Minimum 30 readings for SD and CV**: Tidepool Web shall show Std. Deviation and CV as '--' when fewer than 30 readings of the selected source fall in the period. | UI+data | WEB-4297, WEB-4298, WEB-4299, WEB-4300, WEB-4306, WEB-4307, WEB-4308, WEB-4309 | 1 risk |
| DPFR-286 | Active | **CV calculation**: Tidepool Web shall calculate CV as Std. Deviation divided by Avg. Glucose, multiplied by 100, and display it as a whole-number percentage rounded half up. | UI+data | WEB-915 | 2 risks |
| DPFR-287 | Active | **CV target threshold**: Tidepool Web shall display CV in the in-target color when the unrounded CV is 36% or lower, and in the above-range color when it is higher than 36%. | UI+data | WEB-915 | 1 risk |
| DPFR-288 | Active | **GMI calculation**: Tidepool Web shall calculate GMI as 3.31 + 0.02392 × mean CGM glucose in mg/dL, converting the mean from mmol/L where needed, and display it as a percentage to one decimal place, rounded half up. | UI+data | WEB-937 | 2 risks |
| DPFR-289 | Active | **GMI minimum data**: Tidepool Web shall show GMI as '--' when the period is shorter than 14 days or contains less than 9.8 days (70% of 14 days) of CGM data. | UI+data | WEB-937 | 4 risks |
| DPFR-290 | Active | **Sensor usage calculation**: Tidepool Web shall calculate Sensor Usage as the total sample time of CGM readings in the period divided by the number of days in the period × 24 hours, displayed as a whole percent. | UI+data | WEB-936 | 1 risk |
| DPFR-291 | Active | **Total insulin components**: Tidepool Web shall calculate total insulin as the sum of basal insulin delivered, bolus insulin delivered, and insulin logged outside a connected pump in the period. | UI+data | WEB-916, WEB-938 | 1 risk |
| DPFR-292 | Active | **Insulin split shown as percentages**: Tidepool Web shall show the basal, bolus, and other insulin amounts each as a percentage of total insulin, and show the other-insulin bar only when other insulin exists. | UI | WEB-916 | 1 risk |
| DPFR-293 | Active | **Daily insulin and carb averages use days with data**: For a period longer than one day, Tidepool Web shall average insulin and carb totals over the number of calendar days in the patient's time zone that contain insulin data (or carb data), subtracting one day when the period starts mid-day and both the first and last calendar days contain data. | UI+data | WEB-938, WEB-939, WEB-3597, WEB-3598, WEB-4540 | 2 risks |
| DPFR-294 | Active | **Insulin statistic titles**: Tidepool Web shall title the insulin statistic 'Total Insulin' in Daily, and 'Avg. Daily Insulin Ratio' (collapsed: 'Avg. Daily Insulin') in Basics and Trends. | UI | WEB-938 | — |
| DPFR-295 | Active | **Daily dose per weight**: In Basics and Trends, Tidepool Web shall let the user enter a weight in kg or lb and display average daily insulin divided by weight in U/kg to two decimal places. | UI+data | WEB-938 | — |
| DPFR-296 | Active | **Weight entry not saved**: Tidepool Web shall keep the entered weight only while the view stays open, and shall not store it in the patient's account or in the browser. | UI+data | — | 1 risk |
| DPFR-297 | Active | **Time in automation calculation**: Tidepool Web shall calculate time in automation as the duration of basal delivery in automated mode divided by the total basal duration in the period, counting temp basals and suspends that interrupt automated delivery as automated. | UI+data | WEB-3190, WEB-3197, WEB-3203 | PROD-117 |
| DPFR-298 | Active | **Time in override calculation**: Tidepool Web shall calculate time in each override category as the duration of that category's overrides within the period divided by the number of days in the period × 24 hours, ending an override that has no end at the end of the patient's latest diabetes record or at the end of the period, which… | UI+data | WEB-1417, WEB-3151, WEB-3161 | — |
| DPFR-299 | Active | **Carb total sources**: Tidepool Web shall calculate carbs as the sum of carb entries from bolus calculator records and the net carbohydrate of food records in the period. | UI+data | WEB-917, WEB-939 | — |
| DPFR-300 | Active | **Carb units**: Tidepool Web shall display carb totals in grams as a whole number rounded half up with 'g', and in exchanges to at most one decimal place with 'exch', showing both when both exist. | UI+data | WEB-917 | 1 risk |
| DPFR-302 | Active | **Carb statistic titles**: Tidepool Web shall title the carb statistic 'Avg. Daily Carbs' when the period is longer than one day, and 'Total Carbs' otherwise. | UI | WEB-917, WEB-939 | — |
| DPFR-303 | Active | **Empty statistic placeholder**: Tidepool Web shall display '--' and grey out a statistic when it has no data in the period, except for Sensor Usage and Time In Override. | UI+data | — | 4 risks |
| DPFR-304 | Active | **Information tooltip for each statistic**: Tidepool Web shall show an information tooltip for each statistic that describes what the statistic shows. | UI | WEB-934, WEB-936, WEB-1088 | 5 risks |
| DPFR-305 | Active | **Collapsible statistics remembered**: Tidepool Web shall let the user collapse and expand the Time In Range, Readings In Range, insulin, time-in-automation, and time-in-override statistics, and shall remember each one's state per view in the browser. | UI+data | WEB-932, WEB-1410, WEB-1436 | — |
| DPFR-308 | Active | **Days in a period**: Tidepool Web shall count the days in a statistics period as the number of whole 24-hour spans it covers, rounded to the nearest whole number, excluding in Trends any day whose weekday is deselected. | UI+data | WEB-4281 | — |
| DPFR-309 | Active | **Daily statistics period**: In Daily, Tidepool Web shall calculate the summary statistics over the 24 hours ending at the right edge of the visible chart. | UI+data | WEB-1007, WEB-3550, WEB-4210 | — |
| DPFR-310 | Active | **Trends statistics period**: Tidepool Web shall calculate Trends statistics over the 1-, 2-, or 4-week span selected in Trends, defaulting to 2 weeks and ending at the top of the hour after the patient's most recent CGM or BGM reading. | UI+data | WEB-892, WEB-1439, WEB-4281 | — |
| DPFR-311 | Active | **BG Log statistics period**: Tidepool Web shall calculate BG Log statistics over a 14-day period. | UI+data | WEB-1970 | — |
| DPFR-312 | Active | **Records overlapping the period start**: Tidepool Web shall include in duration-based statistics the part of a basal or override that started before the period and continues into it. | UI+data | WEB-3550 | — |
| DPFR-313 | Active | **Latest pump fallback**: When the patient has no basal or bolus records, Tidepool Web shall determine the pump used for statistics and labels from the most recent insulin-pump upload. | UI+data | — | 6 risks |
| DPFR-314 | Active | **Collapsed statistic summaries**: When a statistic is collapsed, Tidepool Web shall show only its summary value: the in-target percentage for Time In Range and Readings In Range, total units for insulin, the automated percentage for Time In Automation, and the combined override percentage for Time In Override. | UI+data | WEB-932, WEB-1383, WEB-1389 | — |
| DPFR-315 | Active | **Bar statistic hover highlights the selected bar**: When the user hovers over a bar in a statistic, Tidepool Web shall replace the statistic title with that bar's name and and dim the other bars in that statistic. | UI | WEB-912, WEB-916, WEB-1383 | 4 risks |
| DPFR-316 | Active | **Automation and override durations**: Tidepool Web shall show the duration beside each Time In Automation and Time In Override bar in hours and minutes, as a daily average when the period is longer than one day. | UI+data | WEB-3151, WEB-3188, WEB-3190 | — |
| DPFR-317 | Active | **Insulin unit values**: Tidepool Web shall show the units of insulin beside each insulin bar to one decimal place. | UI | WEB-916, WEB-938 | 1 risk |
| DPFR-318 | Active | **Total insulin in Daily statistic title**: In Daily, Tidepool Web shall show total insulin in units, to one decimal place, in the Total Insulin statistic title. | UI | WEB-916 | — |
| DPFR-319 | Active | **Average glucose color**: Tidepool Web shall color the Avg. Glucose value as below range, in target, or above range according to the target range in use. | UI | — | — |
| DPFR-320 | Active | **Standard deviation range display**: Tidepool Web shall show Std. Deviation together with the range Avg. Glucose minus SD to Avg. Glucose plus SD, coloring each end by its glucose range. | UI+data | — | 1 risk |
| DPFR-321 | Active | **Not-enough-data explanation**: When a statistic shows '--' because there is too little data, Tidepool Web shall explain in its information tooltip that there is not enough data in the view to calculate it. | UI+data | — | 6 risks |
| DPFR-322 | Active | **Carb entry count**: Tidepool Web shall state the number of carb entries used in the carbs statistic's information tooltip. | UI | — | — |
| DPFR-323 | Active | **Invalid weight entry**: When the entered weight is empty, zero, or negative, Tidepool Web shall show the daily dose per weight as '--'. | UI+data | — | — |
| DPFR-324 | Active | **Panel with no BG data**: When no BGM or CGM data has been loaded for the patient, Tidepool Web shall leave Time In Range, Readings In Range, Sensor Usage, and GMI out of the statistics panel. | UI+data | — | — |
| DPFR-325 | Active | **Insulin percentages not adjusted to 100%**: Tidepool Web shall round each insulin percentage independently, without adjusting them to sum to 100%. | UI+data | — | — |
| DPFR-326 | Active | **Glucose units label**: Tidepool Web shall show the BG units beside Avg. Glucose and Std. Deviation. | UI+data | — | 3 risks |
| DPFR-327 | Active | **Sensor Usage with no CGM data**: When there is no CGM data in the period, Tidepool Web shall show Sensor Usage as 0%. | UI+data | — | — |
| DPFR-328 | Active | **Time In Override with no overrides**: When there are no overrides in the period, Tidepool Web shall show Time In Override as 0% with grey bars. | UI+data | — | — |

### DPFR-5: Mobile Data Display (Proposed, 1 requirement)

> (Epic has no description.)
>
> Note: Single requirement; mobile-browser layout of Tidepool Web (not the mobile app).

| Key | Status | Requirement | Testability | Linked tests | Trace |
|---|---|---|---|---|---|
| DPFR-208 | Proposed | **Only sidebar stats are displayed for mobile devices**: Below the mobile layout width, Tidepool Web shall hide the Basics calendar sections and show only the statistics panel. | UI | WEB-3444, WEB-3669 | — |

### DPFR-62: Patient Data Reports and Printing (Proposed, 1 requirement)

> (Epic has no description.)
>
> Note: Only one requirement (combined PDF report) for all of reports/printing; Daily/Trends print actions live in DPFR-368/482.

| Key | Status | Requirement | Testability | Linked tests | Trace |
|---|---|---|---|---|---|
| DPFR-63 | Proposed | **Combined Multi-Section PDF Report**: Tidepool Web shall generate a single combined PDF report for a patient, composed of independently configurable sections, each with its own date range where applicable, initiated from each supported entry point in the application. | UI | WEB-1092, WEB-3026, WEB-3027, WEB-4158, WEB-4247, WEB-4251, WEB-4447, WEB-4658 | PROD-317, PROD-331, PROD-516; 9 risks |

## 4. Data connections (C2C) & research

### DPFR-130: C2C Connection (General) (Proposed, 2 requirements)

> (Epic has no description.)
>
> Note: Generic C2C connection behavior; DPFR-73 (connection request emails) also lives here.

| Key | Status | Requirement | Testability | Linked tests | Trace |
|---|---|---|---|---|---|
| DPFR-73 | Proposed | **Data Connection Requests**: Tidepool Web shall let a clinic member email a patient a request to connect the patient's account at a supported provider. | UI+email | WEB-4630 | 3 risks |
| DPFR-129 | Proposed | **Shared C2C Connection Behavior**: Tidepool Web shall show a patient the state of each data connection (not connected, connected/awaiting data, connected/no data found, connected with last-data time, error) and the matching action (Connect, Disconnect, Reconnect). | UI+data | — | 1 risk |

### DPFR-9: Dexcom C2C (Proposed, 1 requirement)

> (Epic has no description.)
>
> Note: Single requirement (DPFR-28), no description beyond one sentence; no risks/tests.

| Key | Status | Requirement | Testability | Linked tests | Trace |
|---|---|---|---|---|---|
| DPFR-28 | Proposed | **Tidepool Web > PwD Features**: Users shall be able to log in to Dexcom account and authorize Tidepool connection | Integration | — | 3 risks |

### DPFR-119: OURA C2C (Proposed, 8 requirements)

> (Epic has no description.)

| Key | Status | Requirement | Testability | Linked tests | Trace |
|---|---|---|---|---|---|
| DPFR-120 | Proposed | **Eligibility and Recruitment**: Tidepool shall recruit and onboard eligible participants by inviting a defined candidate set to an eligibility survey that determines study eligibility and captures required consents and supplemental information. | NFR/Process | — | PROD-277, PROD-345, PROD-497, PROD-498 |
| DPFR-122 | Proposed | **Ring Fulfillment**: Upon becoming eligible, a participant shall be able to obtain an Oura sizing kit and then a ring at no product cost, and Tidepool shall track each order through to delivery to advance the participant to account linking. | NFR/Process | — | PROD-350 |
| DPFR-123 | Proposed | **Account Linking & OAuth Connection**: An eligible participant shall be able to connect their Oura account to Tidepool via OAuth, after acknowledging the reproductive-health screen, and shall be able to choose which data types to share. | Integration | — | PROD-501 |
| DPFR-124 | Proposed | **Oura Connection State & Disconnect**: Tidepool shall display the participant's Oura connection state and allow disconnect/reconnect. | Integration | — | PROD-280, PROD-502 |
| DPFR-125 | Proposed | **Data Ingestion & Scope Authorization**: Tidepool shall ingest Oura data only for the data types the participant authorized, via historic backfill, webhook updates, and periodic polling for types not delivered by webhook. | Backend/API | — | PROD-280, PROD-503 |
| DPFR-126 | Proposed | **Raw Data Storage & Retention**: Oura data shall be stored in the raw data store for future analysis, with an integrity digest, and shall be archivable to long-term storage per the raw-data lifecycle. | Backend/API | — | PROD-302 |
| DPFR-127 | Proposed | **Lifecycle Messaging & Journey Tracking**: Tidepool shall send the recruitment, reminder, ordering, and connection emails on defined cadences (stopping on completion/disqualification) and shall track journey progress. | Backend/API | — | PROD-494, PROD-499, PROD-500, PROD-501 |
| DPFR-128 | Proposed | **Security & Webhook Integrity**: Tidepool shall verify inbound Oura webhook subscriptions and notification signatures, harden the subscription secret, and validate connection redirect URLs against open-redirect attacks. | Backend/API | — | 2 risks |

### DPFR-7: Informed Consent and Data Donation (Proposed, 1 requirement)

> (Epic has no description.)
>
> Note: Single requirement (DPFR-121) that is about the Oura/RIPPLE study consent; no web data-donation requirements here (signup data donation is DPFR-14).

| Key | Status | Requirement | Testability | Linked tests | Trace |
|---|---|---|---|---|---|
| DPFR-121 | Proposed | **Informed Consent (BDDP v2 + RIPPLE)**: Tidepool shall capture, version, and store each participant's study consent (BDDP, RIPPLE, ect), and shall ensure data pulls include only participants with current, active consent. | NFR/Process | — | PROD-346, PROD-417 |

## 5. EHR integrations

### DPFR-81: EHR Integration (HL7v2 / Xealth) (Proposed, 7 requirements)

> This epic covers Tidepool’s EHR integrations using Redox and Xealth. These integrations shall enable patient enrollment, delivery of Tidepool reports into the EHR, discrete metric delivery via flowsheets, and result/error reporting. Configuration shall be managed on a per-clinic workspace with secure Redox source/destination IDs.

| Key | Status | Requirement | Testability | Linked tests | Trace |
|---|---|---|---|---|---|
| DPFR-82 | Proposed | **Patient enrollment via Orders (HL7v2 ORM)**: The system shall accept HL7v2 ORM messages from Redox to enroll patients in Tidepool or request report changes. | Integration | — | — |
| DPFR-83 | Proposed | **Report delivery via Notes (HL7v2 MDM)**: The system shall deliver PDF reports to the clinic EHR using HL7v2 MDM messages. | Integration | — | 5 risks |
| DPFR-84 | Proposed | **Discrete metrics via Flowsheets (HL7v2 ORU)**: The system shall send summary statistics (e.g., GMI, TIR, Avg Glucose) to the EHR flowsheet. | Integration | — | 5 risks |
| DPFR-85 | Proposed | **Scheduled and on-upload reports**: The system shall support scheduled cadence (1d, 7d, 14d, 30d, DISABLED) and optional on-upload report delivery. | Integration | — | 4 risks |
| DPFR-86 | Proposed | **Replace or Append Reports**: The system shall support configuration to replace or append multiple reports created in quick succession. | Integration | — | 3 risks |
| DPFR-87 | Proposed | **Patient tags from EHR**: The system shall optionally ingest and apply patient tags from HL7 orders if configured. | Integration | — | — |
| DPFR-88 | Proposed | (NFR) **Data integrity**: [uses 'must'] MRN and DOB shall be the source of truth for EHR patient matching. | NFR/Process | — | 1 risk |

### DPFR-89: EHR Integration (SMART on FHIR / Direct Connect) (Proposed, 7 requirements)

> This epic covers Tidepool’s SMART on FHIR–based Direct Connect product. Direct Connect allows clinicians in Epic EHR systems to open a Tidepool patient’s interactive data views from within the EHR. The feature leverages SMART on FHIR app launch protocols, clinician authentication via SSO, and patient matching by MRN/DOB.

| Key | Status | Requirement | Testability | Linked tests | Trace |
|---|---|---|---|---|---|
| DPFR-90 | Proposed | **App installation and prerequisites**: The system shall support Direct Connect as a SMART on FHIR app available for Epic customers with FHIR APIs enabled and SSO configured. | Integration | — | — |
| DPFR-91 | Proposed | **Authorized clinician access**: The system shall restrict Direct Connect access to clinicians in the health system’s Active Directory group who have Tidepool clinician accounts. | Integration | — | — |
| DPFR-92 | Proposed | **Launch context parameters**: The system shall accept launch context parameters ( clinicID , iss , launch , patient , provider ) in the Direct Connect URL. | Integration | — | PROD-133 |
| DPFR-93 | Proposed | **Patient matching**: The system shall match the patient in the EHR to a Tidepool record using MRN + DOB. | Integration | — | 3 risks |
| DPFR-94 | Proposed | **Locked-down patient view**: The system shall display the selected patient’s Tidepool data in an embedded browser session with navigation restricted to that patient only. | Integration | — | 1 risk |
| DPFR-178 | Proposed | **Durable external identity**: The Tidepool Platform shall identify a clinician arriving through an EHR integration by the combination of the validated SMART issuer and the stable clinician identifier supplied in the launch, and shall not treat the supplied email address as an identifier. | Backend/API | — | — |
| DPFR-179 | Proposed | **Automatic account provisioning**: When an EHR launch presents a validated SMART issuer, stable clinician ID, authorized role and permitted-domain email with no matching Tidepool account, the Tidepool Platform shall create a clinician account and associate it with the issuer and ID. | Backend/API | — | — |

## 6. Tidepool Mobile app

### DPFR-6: Tidepool Mobile (Proposed, 21 requirements)

> (Epic has no description.)

| Key | Status | Requirement | Testability | Linked tests | Trace |
|---|---|---|---|---|---|
| DPFR-26 | Proposed | **Health data sync to the user's own account (iOS)**: On iOS, Tidepool Mobile shall read the user's glucose, insulin, carbohydrate, and workout data from Apple HealthKit and upload it to that same user's Tidepool account, using read-only access. | Mobile app | — | 6 risks |
| DPFR-131 | Proposed | **No dosing calculation or therapy recommendation**: Tidepool Mobile shall not perform insulin dosing calculations and shall not present therapy recommendations to the user. | Mobile app | — | 2 risks |
| DPFR-132 | Proposed | **Browser-delegated authentication only**: Tidepool Mobile shall authenticate users through the OAuth2 authorization-code flow with PKCE against the Tidepool identity provider, and shall not collect a user password within the application. | Mobile app | — | 1 risk |
| DPFR-133 | Proposed | **Per-environment endpoint discovery**: Tidepool Mobile shall resolve the identity provider's endpoints dynamically for the selected server environment and shall not rely on a hardcoded token endpoint. | Mobile app | — | 1 risk |
| DPFR-134 | Proposed | **Unattended session restore at launch**: On launch, Tidepool Mobile shall restore a previously established session without user interaction and shall route the user to the notes list when restore succeeds, or to the sign-in screen when it does not. | Mobile app | — | 1 risk |
| DPFR-135 | Proposed | **Sign-out clears session and cached health data**: Sign-out shall terminate the active session, stop any in-progress data upload before the session is cleared, and delete all locally cached health data, while preserving the selected environment and the user's data-sync preference. | Mobile app | — | 7 risks |
| DPFR-136 | Proposed | **Server environment selection and persistence**: Tidepool Mobile shall operate against a single selected Tidepool server environment, shall default to production when no other environment is available or discovery fails, and shall retain the user's selection across app restarts and sign-out. | Mobile app | — | 1 risk |
| DPFR-137 | Proposed | **Sign-in outcome feedback**: When a sign-in attempt fails, Tidepool Mobile shall present the failure reason and leave the user on the sign-in screen; when the user cancels sign-in, the app shall return the user to a usable sign-in screen without presenting an error. | Mobile app | — | — |
| DPFR-138 | Proposed | **Token refresh on expiry**: When a Tidepool API request is rejected for an expired session, Tidepool Mobile shall refresh the session once and replay the request; concurrent rejections shall share a single refresh; and a failed refresh shall surface the original request error. | Mobile app | — | 3 risks |
| DPFR-139 | Proposed | **Session credential storage**: Tidepool Mobile shall store session credentials in application-private storage that is not accessible to other applications on the device and is excluded from device backups. | Mobile app | — | — |
| DPFR-140 | Proposed | **Notes list order for the selected profile**: Tidepool Mobile shall display the notes belonging to the currently selected profile in reverse chronological order, identified by that profile's name. | Mobile app | — | — |
| DPFR-141 | Proposed | **Note creation with user-set timestamp**: A user shall be able to create a note consisting of free text and a timestamp; the timestamp shall default to the current time and its abiltiy to be set in the future shall be limited to the end of the current calendar day for the current Tidepool mobile user. | Mobile app | — | — |
| DPFR-142 | Proposed | **Note content validation**: Tidepool Mobile shall reject a note whose text is empty or contains only whitespace, and shall remove leading and trailing whitespace from note text before saving. | Mobile app | — | — |
| DPFR-143 | Proposed | **Unsaved-change protection**: When a user attempts to leave the note editor with unsaved changes, Tidepool Mobile shall require an explicit choice between continuing to edit and discarding the changes. | Mobile app | — | — |
| DPFR-144 | Proposed | **Destructive action confirmation**: Deletion of a note or a comment shall require an explicit confirmation from the user before the deletion is performed. | Mobile app | — | 1 risk |
| DPFR-145 | Proposed | **Note write failure handling**: When a note or comment create, update, or delete fails, Tidepool Mobile shall present the failure reason, leave the locally displayed content unchanged, and keep the user in the editor. | Mobile app | — | 6 risks |
| DPFR-146 | Proposed | **Threaded comments on a note**: Tidepool Mobile shall display comments belonging to a note in chronological order beneath that note, and shall not display the note itself as one of its own comments. | Mobile app | — | — |
| DPFR-147 | Proposed | **Authorship-limited editing**: Tidepool Mobile shall offer edit and delete actions for a note or comment only to the user who authored it, and shall attribute content authored by another user to that author by name. | Mobile app | — | — |
| DPFR-148 | Proposed | **Hashtag entry and display**: Tidepool Mobile shall visually distinguish hashtags within note and comment text, and shall offer the user a selectable list of hashtags when composing a note, ordered by how frequently that profile has used them. | Mobile app | — | — |
| DPFR-149 | Proposed | **Viewable profile list**: Tidepool Mobile shall present the user with the list of profiles they are authorized to view and shall allow the user to select which profile's data is displayed. | Mobile app | — | — |
| DPFR-150 | Proposed | **Profile switch clears prior profile data**: On switching the selected profile, Tidepool Mobile shall clear all displayed notes, comments, and device data belonging to the previous profile before displaying any data for the newly selected profile. | Mobile app | — | 1 risk |

---

## Appendix A: Linked test issues (from DPFR issue links)

Test status here is the Jira workflow status of the Test issue as shown in the link data, not an execution result.

| Test | Status | Summary | Requirements |
|---|---|---|---|
| BACK-3828 | Closed | Freestyle Libre High and Low annotations - SMBG and CBG (Libreview Connection) | DPFR-330 |
| WEB-868 | Passed | Profile - Target Range (Automated UI) | DPFR-264 |
| WEB-888 | New | QA2 Smoke Test (UI) | DPFR-238, DPFR-251, DPFR-254, DPFR-257, DPFR-258, DPFR-259, DPFR-414, DPFR-470, DPFR-471 |
| WEB-892 | New | Existing User Login (Personal DSA) (CGM data Only/Trends View)(base) | DPFR-245, DPFR-310, DPFR-460, DPFR-462, DPFR-464, DPFR-465 |
| WEB-903 | Passed | Note Creation (Automated UI) | DPFR-380, DPFR-419, DPFR-420, DPFR-421, DPFR-426, DPFR-427, DPFR-428 |
| WEB-904 | Passed | Daily - Bolus U & Carbohydrates (Automated UI) | DPFR-334, DPFR-337, DPFR-340, DPFR-371, DPFR-384 |
| WEB-905 | Passed | Daily - Blood Glucose Chart (Automated UI) | DPFR-340, DPFR-408, DPFR-410, DPFR-412, DPFR-413, DPFR-414, DPFR-422, DPFR-423, DPFR-425, DPFR-437 |
| WEB-906 | Passed | Daily - Basal Rates Chart (Automated UI) | DPFR-331, DPFR-332, DPFR-340, DPFR-350, DPFR-367, DPFR-442, DPFR-445, DPFR-446 |
| WEB-907 | Passed | Daily - Day Selection (Automated UI) | DPFR-358, DPFR-372, DPFR-376, DPFR-383, DPFR-385, DPFR-399 |
| WEB-908 | Passed | Daily - Refresh Button (Automated UI) | DPFR-395 |
| WEB-909 | Passed | BGM/CGM Toggle -Daily (Automated UI) | DPFR-247, DPFR-249, DPFR-408 |
| WEB-910 | Passed | BGM Widget - Readings in Range -Daily (Automated UI) | DPFR-256, DPFR-279 |
| WEB-911 | Passed | BGM Widget - Avg. Glucose -Daily (Automated UI) | DPFR-256, DPFR-281, DPFR-282 |
| WEB-912 | Passed | Daily - CGM Widget - Time in Range (Automated UI) | DPFR-255, DPFR-273, DPFR-274, DPFR-315 |
| WEB-913 | Passed | CGM Widget - Avg. Glucose - Daily (Automated UI) | DPFR-282 |
| WEB-914 | Passed | CGM Widget - Standard Deviation - Daily (Automated UI) | DPFR-284 |
| WEB-915 | Passed | CGM Widget - CV - Daily (Automated UI) | DPFR-286, DPFR-287 |
| WEB-916 | Passed | Widget - Total Insulin - Daily (Automated UI) | DPFR-291, DPFR-292, DPFR-315, DPFR-317, DPFR-318 |
| WEB-917 | Passed | Widget - Total Carbs - Daily (Automated UI) | DPFR-255, DPFR-299, DPFR-300, DPFR-302 |
| WEB-929 | Passed | Basics - BGM/CGM Toggle (Automated UI) | DPFR-247 |
| WEB-932 | Passed | Avg. Daily Readings in Range - Basics | DPFR-279, DPFR-280, DPFR-305, DPFR-314 |
| WEB-933 | Passed | Basics - BGM Widget - Avg. Glucose (Automated UI) | DPFR-282 |
| WEB-934 | Passed | Basics - CGM Widget - Avg. Daily Time in Range (Automated UI) | DPFR-273, DPFR-274, DPFR-280, DPFR-304 |
| WEB-935 | Passed | Basics - CGM Widget - Avg. Glucose (Automated UI) | DPFR-282 |
| WEB-936 | Passed | Basics - CGM Widget - Sensor Usage (Automated UI) | DPFR-290, DPFR-304 |
| WEB-937 | Passed | Basics - CGM Widget - GMI (Automated Visual) | DPFR-288, DPFR-289 |
| WEB-938 | Passed | Basics - Widget - Avg. Daily Total Insulin (Automated UI) | DPFR-291, DPFR-293, DPFR-294, DPFR-295, DPFR-317 |
| WEB-939 | Passed | Basics - Widget - Avg. Daily Carbs (Automated UI) | DPFR-293, DPFR-299, DPFR-302 |
| WEB-947 | Passed | BG Log - Widget - Avg. Daily Reading in Range (Automated UI) | DPFR-246, DPFR-257, DPFR-281 |
| WEB-948 | Passed | BG Log - Widget - Avg. Glucose (BGM) - (Automated UI) | DPFR-257, DPFR-281 |
| WEB-949 | Passed | BG Log - Widget - Std. Deviation (BGM) (Automated Visual) | DPFR-257 |
| WEB-951 | Passed | BG Log - Widget CV (BGM) (Automated Visual) | DPFR-257 |
| WEB-987 | Passed | Upload CBG data | DPFR-465 |
| WEB-1007 | Passed | Agg Stats - Animations while Scrolling in Daily View | DPFR-241, DPFR-309, DPFR-376 |
| WEB-1032 | Passed | Copy As Text - Basics View (BGM and CGM) | DPFR-251, DPFR-254 |
| WEB-1033 | Passed | Copy As Text - Trends View (BGM and CGM) | DPFR-258, DPFR-491 |
| WEB-1056 | New | Clinician Resend Verification Email Banner on  a new Custodial Account(Single Clinic) (no patient data yet) | DPFR-397 |
| WEB-1060 | New | E2E - Clinician Navigation - Manual | DPFR-238 |
| WEB-1071 | Passed | Use Basics Date Range calendar to display different ranges of data on the basics view | DPFR-240, DPFR-241 |
| WEB-1084 | Passed | Exploratory Test - Bug fix BG log View double-clicking on BG log entry mavigates to incorrect day on daily view | DPFR-353 |
| WEB-1088 | Passed | Basics view widget - CV (BGM and CGM) | DPFR-304 |
| WEB-1092 | New | Exploratory Test - PDF pop-up blocker on low latency network | DPFR-63 |
| WEB-1126 | Passed | Check carb data in Daily tab rounds to fit in rendered circle | DPFR-384 |
| WEB-1131 | Passed | Bug Regression Test: Verify date range selector in basics view fetches the correct data for past data | DPFR-241, DPFR-353, DPFR-383, DPFR-398 |
| WEB-1141 | Passed | Test: Viewing Exchanges in Tidepool Web | DPFR-334, DPFR-369, DPFR-384 |
| WEB-1161 | New | Verify data view defaults to latest datum available | DPFR-344 |
| WEB-1163 | New | Viewing data during DST, does not result in the ability to scroll into the future (Trends View) and that other views present accurate data | DPFR-451, DPFR-452 |
| WEB-1165 | Passed | Control-IQ implementation (frontend implementation ) | DPFR-252, DPFR-253, DPFR-261, DPFR-353 |
| WEB-1383 | New | Avg. Daily Readings in Range - Daily | DPFR-314, DPFR-315 |
| WEB-1389 | New | Daily - CGM Widget - Total Insulin (Manual) | DPFR-314 |
| WEB-1396 | New | Basics - BGM Widget - Avg. Daily Time In Activity (Manual) | DPFR-239 |
| WEB-1397 | New | Daily - BGM Widget - Time In Activity (Manual) | DPFR-239 |
| WEB-1398 | New | Trends - BGM Widget - Avg. Daily Time In Activity (Manual) | DPFR-239 |
| WEB-1406 | New | Patient (DSA) BG log - Widget - Test Filter Devices - Manual | DPFR-354, DPFR-355, DPFR-430 |
| WEB-1410 | New | Different clinician users will see the same widget state if they are logging in on the same browser | DPFR-305 |
| WEB-1417 | New | Daily - CGM Widget - Avg. Daily Time In Activity (Manual) | DPFR-239, DPFR-298 |
| WEB-1418 | New | Basics - CGM Widget - Avg. Daily Time In Activity (Manual) | DPFR-239 |
| WEB-1419 | New | Trends - CGM Widget - Avg. Daily Time In Activity (Manual) | DPFR-239 |
| WEB-1425 | New | Create custodial user from clinic patient list - Single Clinic | DPFR-397 |
| WEB-1436 | New | Clinician Data View - Widget States | DPFR-305 |
| WEB-1439 | New | Trends View - Date selection Widget State | DPFR-244, DPFR-310, DPFR-449, DPFR-450 |
| WEB-1471 | New | Patient Basics Page - BG readings, Bolusing, (Infusion site Changes), and Basals Calendar | DPFR-354, DPFR-355, DPFR-430 |
| WEB-1510 | New | DSA views another DSA with custom BG range (180-250 mg/dL) | DPFR-246, DPFR-264 |
| WEB-1519 | New | Legacy Clinician views patient with default BG range (70-180 mg/dL) | DPFR-264, DPFR-413 |
| WEB-1554 | New | Tests to Verify single date picker in Daily View- DSA User | DPFR-387, DPFR-389 |
| WEB-1555 | New | Test to verify single date picker in Daily view- Legacy clinician views DSA user data | DPFR-387 |
| WEB-1556 | New | Test to Verify single date picker in Daily View- Legacy Clinician views custodial patient data | DPFR-387 |
| WEB-1557 | New | Test to Verify single date picker in Daily View- Clinic team member views DSA User data | DPFR-387 |
| WEB-1558 | New | Test to Verify single date picker in Daily View- Clinic member views custodial patient data | DPFR-387 |
| WEB-1559 | New | Test to Verify single date picker in Daily View- DSA Views another DSA shared data | DPFR-387 |
| WEB-1635 | New | Tests to verify fix for preferred BG units displayed correctly in Clinic Patient Summary List | DPFR-424 |
| WEB-1718 | Passed | Patient claims account from Clinic Invite through new Custodial Account (Single Clinic admin) | DPFR-397 |
| WEB-1764 | New | Other BGM tooltip functionality | DPFR-342, DPFR-439 |
| WEB-1766 | New | Other CGM tooltip functionality | DPFR-342, DPFR-438 |
| WEB-1786 | New | verify sidebar and BGM agg stat elements present | DPFR-254 |
| WEB-1787 | New | verify sidebar and CGM agg stat elements present | DPFR-251 |
| WEB-1970 | New | Copy as Text - BG Log | DPFR-257, DPFR-311 |
| WEB-2186 | New | AGP CGM - AGP profile comparison (dexcom) | DPFR-464 |
| WEB-2190 | New | AGP - CGM date selection | DPFR-464 |
| WEB-2437 | New | Print from trends view | DPFR-482 |
| WEB-2438 | New | Trends - Print View (bgm toggle) | DPFR-482 |
| WEB-2489 | New | Kissmetric events (clinic id) | DPFR-487 |
| WEB-2505 | New | Copy as text (trends page) | DPFR-491 |
| WEB-2625 | New | AGP BGM - AGP graph validation , <30 readings | DPFR-462, DPFR-475 |
| WEB-2637 | New | Trends View - date checkboxes | DPFR-454, DPFR-455, DPFR-456, DPFR-457, DPFR-458, DPFR-459 |
| WEB-2668 | New | Trends - Print View (cgm toggle) | DPFR-482 |
| WEB-2669 | New | Print View - Basics, Daily, Trends (dataToggle) | DPFR-368 |
| WEB-2762 | New | Existing User Login (Personal DSA) (BG data Only/BG Log View)(Base) | DPFR-245, DPFR-248, DPFR-460, DPFR-469, DPFR-470 |
| WEB-2860 | New | Create Base Clinic (location: US) | DPFR-95 |
| WEB-3026 | New | Print PDF (90 days) (dsa) | DPFR-63 |
| WEB-3027 | New | Print PDF (90 days) (clinic) | DPFR-63 |
| WEB-3136 | New | Loop Bolus (daily view) | DPFR-347, DPFR-348, DPFR-361, DPFR-403, DPFR-415 |
| WEB-3144 | New | Loop Carbs Data (Daily View) | DPFR-384, DPFR-417 |
| WEB-3151 | New | Loop preset mode (Basics View) | DPFR-253, DPFR-298, DPFR-316 |
| WEB-3157 | New | Loop preset mode (daily view) | DPFR-351, DPFR-352, DPFR-362 |
| WEB-3161 | New | Loop Time in Preset stat (Daily view) | DPFR-253, DPFR-298 |
| WEB-3186 | New | Loop Basals (daily view)(closed loop off) | DPFR-335, DPFR-432, DPFR-445 |
| WEB-3187 | New | Loop Basals (daily view)(closed loop on) | DPFR-430, DPFR-432, DPFR-442, DPFR-445 |
| WEB-3188 | New | Loop Basals (daily view)(Time in Automation) | DPFR-316 |
| WEB-3190 | New | Loop Basals (basics view)(average daily time in automation) | DPFR-252, DPFR-261, DPFR-297, DPFR-316 |
| WEB-3197 | New | Loop basal (time in automation)(daily view) | DPFR-252, DPFR-261, DPFR-297 |
| WEB-3201 | New | Loop basal (time in automation)(daily view)(suspend) | DPFR-433 |
| WEB-3203 | New | Loop basal (time in automation)(daily view)(pump communication failure)(closed loop on) | DPFR-297 |
| WEB-3235 | New | Loop preset mode (workout 1 hour) (daily view)(pdf) | DPFR-364, DPFR-365 |
| WEB-3236 | New | Loop preset mode (workout 2 hour) (daily view)(pdf) | DPFR-364 |
| WEB-3327 | New | Daily- Navigation bar (patient) | DPFR-345, DPFR-370 |
| WEB-3329 | New | Trends- Navigation bar (patient) | DPFR-448 |
| WEB-3332 | New | Daily- Navigation bar (clinician) | DPFR-345, DPFR-370 |
| WEB-3334 | New | Trends- Navigation bar (clinician) | DPFR-448 |
| WEB-3354 | New | Data view (no cgm data first 30 days, only insulin data) | DPFR-458 |
| WEB-3444 | Passed | Mobile Responsive Views - Nav Bar (iphone)(cgm data) | DPFR-208, DPFR-391 |
| WEB-3463 | New | Single Clinic Navigation Pages (using a Personal DSA member with CGM data Only/Trends View) | DPFR-465 |
| WEB-3528 | New | Loop custom preset (daily view) | DPFR-362 |
| WEB-3550 | New | Basals lasting longer than 24 hours (daily view) | DPFR-309, DPFR-312, DPFR-339 |
| WEB-3558 | New | Dual bolus (twiist) | DPFR-373, DPFR-386, DPFR-405 |
| WEB-3560 | New | CBG data (daily view) (twiist) | DPFR-408, DPFR-410 |
| WEB-3566 | New | Glucose labeling accross platform | DPFR-424 |
| WEB-3576 | New | CBG data (daily view) (sampleInterval 5 minutes) (fsl2) | DPFR-410 |
| WEB-3577 | New | CBG data (daily view) (sampleInterval 5 minutes) (dexcom) | DPFR-410 |
| WEB-3579 | New | Override bolus (rounding precision) | DPFR-375, DPFR-406, DPFR-429 |
| WEB-3580 | New | Underride bolus (rounding precision) | DPFR-406, DPFR-429 |
| WEB-3597 | New | Insulin stats (days with no data)(trends) | DPFR-293 |
| WEB-3598 | New | Carb stats (days with no data) | DPFR-293 |
| WEB-3629 | New | Summary stats widget (swipe up/down) (mobile)(safari) | DPFR-391 |
| WEB-3630 | New | Summary Stats widget (swipe up/down)(mobile)(chrome) | DPFR-391 |
| WEB-3669 | Passed | Mobile Responsive Views - Nav Bar (iphone)(pump data) | DPFR-208, DPFR-391 |
| WEB-3673 | Passed | One button bolus (twiist) | DPFR-360, DPFR-401 |
| WEB-3696 | New | glycemic range threshold | DPFR-265, DPFR-266, DPFR-283 |
| WEB-3732 | New | Vizualize Bolus Underride- No carb data (Generic)(Apex) | DPFR-349, DPFR-375 |
| WEB-3733 | New | Vizualize Bolus Override- No carb data (Generic)(Apex) | DPFR-349, DPFR-375 |
| WEB-3738 | New | Vizualize Bolus Underride- With Carb Entry (Generic)(Apex) | DPFR-375, DPFR-406 |
| WEB-3739 | New | Vizualize Bolus Override- With Carb Entry (Generic)(Apex) | DPFR-375, DPFR-406 |
| WEB-3740 | New | Vizualize Bolus Normal- Without Carb Entry (Generic)(Apex) | DPFR-371, DPFR-405 |
| WEB-3749 | New | scheduled basal (twiist) | DPFR-443, DPFR-444 |
| WEB-3755 | Passed | Test Support new dosing decision requested bolus with normal, extended and dual duration properties | DPFR-348 |
| WEB-3760 | New | Trends View - hover over data | DPFR-459, DPFR-463, DPFR-466, DPFR-467, DPFR-468, DPFR-469, DPFR-472, DPFR-474, DPFR-475 |
| WEB-3779 | Passed | Test Use dosing decision bgHistorical instead of bgForecast for BG input within bolus tooltips | DPFR-348 |
| WEB-3789 | Passed | twiist normal bolus (bgforecast variation) | DPFR-406 |
| WEB-3797 | New | Vizualize Dual Wave Bolus- With Carb Entry (Generic)(Apex) | DPFR-373, DPFR-405 |
| WEB-3815 | Closed | Test Open Loop Boluses with 0 IOB display IOB in the bolus tooltip [Apex] | DPFR-348, DPFR-406 |
| WEB-3819 | New | Dual/square bolus (tandem) | DPFR-373, DPFR-405 |
| WEB-3820 | New | Dual/square bolus (medtronic) | DPFR-373, DPFR-405 |
| WEB-3821 | New | twiist dual bolus (completely interrupted extended portion) | DPFR-373, DPFR-405 |
| WEB-3823 | Closed | Toggle between 1 and 5 minute twiist CGM data [twiist] | DPFR-269, DPFR-461 |
| WEB-3865 | New | BG value classfication | DPFR-265, DPFR-266, DPFR-267, DPFR-424 |
| WEB-3878 | Passed | Test Edited Carbs are Being Lost/Not Displayed in Bolus Tooltip for twiist | DPFR-348 |
| WEB-3888 | New | twiist pump alarms (daily view) | DPFR-377, DPFR-378, DPFR-380, DPFR-411 |
| WEB-4043 | New | cgm deduplication validation - Test 1: Perfect Sequential Chain (5 min) | DPFR-271 |
| WEB-4044 | New | cgm deduplication validation - Test 2: Perfect Sequential Chain (15 min) | DPFR-271 |
| WEB-4045 | New | cgm deduplication validation - Test 3: Duplicates with 5 min intervals | DPFR-271 |
| WEB-4046 | New | cgm deduplication validation - Test 4: Within Tolerance (15 min) | DPFR-271 |
| WEB-4047 | New | cgm deduplication validation - Test 5: Just Outside Tolerance (5 min) | DPFR-271 |
| WEB-4048 | New | cgm deduplication validation - Test 6: Gap in Data (15 min) | DPFR-271 |
| WEB-4049 | New | cgm deduplication validation - Test 7: Mixed Intervals | DPFR-271 |
| WEB-4050 | New | cgm deduplication validation - Test 8: Multiple Duplicates (15 min) | DPFR-271 |
| WEB-4051 | New | cgm deduplication validation - Test 9: Edge at Window Boundary (5 min) | DPFR-271 |
| WEB-4052 | New | cgm deduplication validation - Test 10: Missing sampleInterval | DPFR-270, DPFR-271 |
| WEB-4053 | New | cgm deduplication validation - Test 11: Two Devices Interleaved* | DPFR-271 |
| WEB-4054 | New | cgm deduplication validation - Test 12: Complete Overlap | DPFR-271 |
| WEB-4055 | New | cgm deduplication validation - Test 13: Partial Overlap | DPFR-271 |
| WEB-4056 | New | cgm deduplication validation - Test 14: Back-to-Back Different Intervals | DPFR-271 |
| WEB-4057 | New | cgm deduplication validation - Test 15: Overlapping Windows | DPFR-271 |
| WEB-4058 | New | cgm deduplication validation - Test 16: Rapid Fire During Long Interval | DPFR-271 |
| WEB-4059 | New | cgm deduplication validation - Test 17: Two Devices Overlapping* | DPFR-271 |
| WEB-4060 | New | cgm deduplication validation - Test 18: Alternating Long/Short | DPFR-271 |
| WEB-4061 | New | cgm deduplication validation - Test 19: Long then Cluster of Short | DPFR-271 |
| WEB-4062 | New | cgm deduplication validation - Test 20: Multiple Readings Same Period | DPFR-271 |
| WEB-4063 | New | cgm deduplication validation - Test 21: Short Bridges Long Intervals | DPFR-271 |
| WEB-4137 | New | Alternative Range - Save - Standard | DPFR-477, DPFR-479, DPFR-480 |
| WEB-4138 | New | Alternative Range - Save - Older / High-Risk | DPFR-477, DPFR-479 |
| WEB-4139 | New | Alternative Range - Save - Pregnancy – Type 1 | DPFR-268, DPFR-477, DPFR-479, DPFR-480 |
| WEB-4140 | New | Alternative Range - Save - Pregnancy – GDM / Type 2 | DPFR-268 |
| WEB-4158 | New | AGP report - alternative ranges | DPFR-63, DPFR-263 |
| WEB-4210 | New | Insulin and Carb stats - panning (daily view) | DPFR-240, DPFR-309, DPFR-376 |
| WEB-4243 | New | Basics view - date selector - preset values (last data type = CGM) | DPFR-212 |
| WEB-4244 | New | Basics view - date selector - preset values (last data type = BGM) | DPFR-212 |
| WEB-4245 | New | Basics view - date selector - preset values (last data type = insulin) | DPFR-212 |
| WEB-4246 | New | Trends View - range display with hours | DPFR-453 |
| WEB-4247 | New | PDF report - basics chart date and time display for partial days | DPFR-63 |
| WEB-4248 | Passed | Basics view - custom range date (no partial days) | DPFR-213 |
| WEB-4251 | New | PDF reports - date selection (BG log) | DPFR-63 |
| WEB-4256 | New | TIR stats sum to 100 (rounded values total below 100) | DPFR-275, DPFR-276 |
| WEB-4257 | New | TIR stats sum to 100 (rounded values total above 100) | DPFR-275, DPFR-276 |
| WEB-4281 | New | CGM sensor usage - Trends View | DPFR-244, DPFR-308, DPFR-310 |
| WEB-4297 | New | Basics view (insufficient sd/cv) (<30 CGM points uploaded across 7 day) | DPFR-285 |
| WEB-4298 | New | Basics view (insufficient sd/cv) (<30 CGM points uploaded across 1 day) | DPFR-285 |
| WEB-4299 | New | Basics view (insufficient sd/cv) (<30 BGM points uploaded across 7 day) | DPFR-285 |
| WEB-4300 | New | Basics view (insufficient sd/cv) (<30 BGM points uploaded across 1 day) | DPFR-285 |
| WEB-4306 | New | Trends view (insufficient sd/cv) (<30 CGM points uploaded across 7 day) | DPFR-285 |
| WEB-4307 | New | Trends view (insufficient sd/cv) (<30 CGM points uploaded across 1 day) | DPFR-285 |
| WEB-4308 | New | Trends view (insufficient sd/cv) (<30 BGM points uploaded across 7 day) | DPFR-285 |
| WEB-4309 | New | Trends view (insufficient sd/cv) (<30 BGM points uploaded across 1 day) | DPFR-285 |
| WEB-4358 | New | Carbohydrates Data from Dexcom G6/G7 clarity (API) or Dexcom G6 Receivers (Via Uploader) - Patient | DPFR-384, DPFR-417 |
| WEB-4359 | New | Carbohydrates Data from Dexcom G6/G7 clarity (API) or Dexcom Receivers (Via Uploader) - Clinician | DPFR-384, DPFR-417 |
| WEB-4361 | New | Insulin Events from Dexcom G6/G7 clarity (API) or Dexcom Receivers (Via Uploader) - Patient | DPFR-371, DPFR-416 |
| WEB-4364 | New | Insulin Events from Dexcom G6/G7 clarity (API) or Dexcom Receivers (Via Uploader) - Clinician | DPFR-371, DPFR-416 |
| WEB-4365 | New | Manual BG Events from Dexcom G6/G7 clarity (API) or Dexcom Receivers (Via Uploader) - Patient | DPFR-440 |
| WEB-4366 | New | Manual BG Events from Dexcom G6/G7 clarity (API) or Dexcom Receivers (Via Uploader) - Clinician | DPFR-440 |
| WEB-4367 | New | Physical activity & other events from Dexcom G6/G7 clarity (API) or Dexcom Receivers (Via Uploader) - Patient | DPFR-379, DPFR-380, DPFR-382, DPFR-392 |
| WEB-4368 | New | Physical activity & other events from Dexcom G6/G7 clarity (API) or Dexcom Receivers (Via Uploader) - Clinician | DPFR-379, DPFR-380, DPFR-382, DPFR-392 |
| WEB-4379 | New | TIR stats sum to 100 (rounded values total above 100) (high value initially 0) | DPFR-276 |
| WEB-4393 | New | Removal of 1-min/5-min Toggle From Daily View for twiist users | DPFR-408 |
| WEB-4411 | New | should display daily chart when selecting a date from basics page | DPFR-353 |
| WEB-4412 | New | should display daily chart when selecting a date from basics page | DPFR-353 |
| WEB-4413 | New | should display daily chart when selecting a date from basics page | DPFR-353 |
| WEB-4447 | Passed | Test DASH PDM upload results in user unable to generate PDF for "Device Settings" | DPFR-63 |
| WEB-4540 | New | Insulin stats (days with no data)(basics) | DPFR-293 |
| WEB-4576 | New | Carb modifications | DPFR-357 |
| WEB-4601 | New | edited carb entry: number of grams eaten modified(reduced carbs) | DPFR-357, DPFR-359, DPFR-384, DPFR-417 |
| WEB-4602 | New | edited carb entry: number of grams eaten modified (increased carbs) | DPFR-384, DPFR-417 |
| WEB-4603 | New | edited carb entry: number of grams eaten modified (deleted carbs) | DPFR-384, DPFR-417, DPFR-418 |
| WEB-4604 | New | edited carb entry: time carbs were eaten modified (backdate time of existing carb entry) | DPFR-357, DPFR-359, DPFR-384, DPFR-406, DPFR-418 |
| WEB-4605 | New | edited carb entry: time carbs were eaten modified (postdated time of existing carb entry) | DPFR-357, DPFR-384, DPFR-418 |
| WEB-4606 | New | carb entry edited two times: number of grams eaten modified (increased carbs) | DPFR-357, DPFR-417 |
| WEB-4607 | New | edited carb entry: time carbs were eaten and number of grams | DPFR-418 |
| WEB-4608 | New | carb entry edited two times: number of grams eaten modified (decreased carbs) | DPFR-417 |
| WEB-4609 | New | edited carb entry: time carbs were eaten modified two times in a row (backdate time of existing carb entry, then postdated time of existing carb entry) | DPFR-357, DPFR-418 |
| WEB-4630 | Closed | Clinician sends C2C invites to patients | DPFR-73 |
| WEB-4658 | New | Print PDF from patient list | DPFR-63 |
| WEB-4681 | New | 2fa login (2fa not enabled) | DPFR-157 |
| WEB-4682 | New | 2fa login (2fa enabled) (trust this device opt in) | DPFR-153, DPFR-157, DPFR-160, DPFR-176, DPFR-182 |
| WEB-4683 | New | 2fa login (2fa enabled)(trust this device opt out) | DPFR-153, DPFR-157, DPFR-160, DPFR-174, DPFR-176, DPFR-182 |
| WEB-4684 | New | 2fa profile section (2FA not enabled) | DPFR-152 |
| WEB-4685 | New | 2fa profile section (non-sso) | DPFR-152, DPFR-172 |
| WEB-4686 | New | 2fa profile section (non-sso)(3 or more recovery codes used) | DPFR-165 |
| WEB-4687 | New | 2fa profile section (set up 2fa) | DPFR-155, DPFR-156, DPFR-162, DPFR-171, DPFR-172, DPFR-173, DPFR-180 |
| WEB-4688 | New | 2fa profile section (sso) | DPFR-177 |
| WEB-4689 | New | 2fa workspace settings | DPFR-167 |
| WEB-4690 | New | 2fa Login with Recovery Codes | DPFR-158, DPFR-159, DPFR-175 |
| WEB-4691 | New | 2fa Disable 2FA from Account Settings | DPFR-154, DPFR-161, DPFR-166, DPFR-181, DPFR-183 |
| WEB-4692 | New | 2fa Regenerate Recovery Codes | DPFR-163, DPFR-164, DPFR-173, DPFR-181 |
| WEB-4693 | New | 2fa Password Update from Account Settings | DPFR-154 |
| WEB-4697 | New | workspace banner not visible- (non-SSO) (sole admin) | DPFR-168 |
| WEB-4698 | New | 2FA Account Settings- Update Email Address (non-SSO) | DPFR-154 |
| WEB-4699 | New | 2FA Account Settings- Update Email Address (non-SSO) (Cancel) | DPFR-154 |
| WEB-4700 | New | 2fa update password | DPFR-154, DPFR-161 |
| WEB-4701 | New | Workspace banner visible (non sso) (2fa not yet enabled) | DPFR-168 |
| WEB-4702 | New | Dismiss Workspace banner  (non-sso) ( 2fa not enabled) | DPFR-169 |
| WEB-4703 | New | workspace banner not visible- (SSO) | DPFR-168 |
| WEB-4704 | New | 2FA Account Settings- Update Email Address (non-SSO) (mobile) | DPFR-154 |
| WEB-4705 | New | 2fa Disable 2FA from Account Settings (mobile) | DPFR-166 |
| WEB-4706 | New | 2fa Regenerate Recovery Codes (mobile) | DPFR-163 |
| WEB-4707 | New | 2fa profile section (set up 2fa)(mobile) | DPFR-171 |
| WEB-4716 | New | workspace banner not visible- (non-SSO) (2fa enabled) | DPFR-168 |
| WEB-4745 | New | One button bolus (tandem) | DPFR-360, DPFR-401 |
| WEB-4746 | New | One button bolus (medtronic-600 series) | DPFR-360 |
| WEB-4762 | New | Infusion site (daily view)(medtronic) | DPFR-394, DPFR-400, DPFR-404, DPFR-407 |
| WEB-4763 | New | Infusion site (daily view)(tandem) | DPFR-394, DPFR-400, DPFR-404, DPFR-407 |
| WEB-4764 | New | Infusion site (daily view)(twiist) | DPFR-394, DPFR-400, DPFR-404, DPFR-407 |
| WEB-4765 | New | Infusion site (daily view)(omnipod) | DPFR-393 |
| WEB-4766 | New | Infusion site (daily view)(loop) | DPFR-393 |
| WEB-4798 | New | PDF: Infusion site (daily view)(multiple pump uploads)(crowded legend) | DPFR-393 |

## Appendix B: Non-requirement issues in DPFR

- DPFR-493 (Sub Test Execution, Closed), child of DPFR-285: Sub-test: Display '--' for Std. Deviation and CV with 29 BGM readings
- DPFR-494 (Sub Test Execution, Closed), child of DPFR-285: Sub-test: Display Std. Deviation and CV values with 30 BGM readings

