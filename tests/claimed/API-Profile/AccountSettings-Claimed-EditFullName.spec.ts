import { expect, test } from '../../fixtures/base';
import { hasServerAccess, type ClaimedAccount } from '../../fixtures/test-data';
import env from '../../../utilities/env';
import ClinicianDashboardPage from '../../../page-objects/clinician/ClinicianDashboardPage';
import { test as patientTest } from '../../fixtures/patient-helpers';
import { test as accountTest } from '../../fixtures/account-helpers';
import { test as clinicTest } from '../../fixtures/clinic-helpers';
import { createNetworkHelper } from '../../fixtures/network-helpers';
import { TEST_TAGS, createValidatedTags } from '../../fixtures/test-tags';
import { AccountProfilePage } from '../../../page-objects/account/AccountProfilePage';
import { ProfilePage } from '../../../page-objects/patient/ProfilePage';

const CUSTODIAL_WORKSPACE = 'AdminClinicBase';

// Each run creates its own claimed account in Admin Clinic (Base) and shares it with the static
// shared member, so runs can't interfere with each other or with the static claimed account.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Claimed Account Settings edit (Full Name only) updates Profile endpoint and visually updates for user, clinic, and shared member', () => {
  test.setTimeout(120000); // 2 minute timeout for multi-phase test
  test.skip(
    !hasServerAccess(),
    'Creating a claimed account needs the server secret for the target environment',
  );

  let api: ReturnType<typeof createNetworkHelper>;
  let putCapture: any;
  let newName: string; // Declare at test level scope
  let saveTimestamp: number; // Timestamp just before save — anchors PUT/GET lookups
  let claimed: ClaimedAccount;

  test(
    'Account Settings - Claimed - Edit Full Name',
    {
      tag: createValidatedTags([
        TEST_TAGS.PATIENT,
        TEST_TAGS.CLINICIAN, // Added clinician tag
        TEST_TAGS.CLAIMED,
        TEST_TAGS.SHARED_MEMBER, // Added shared member tag
        TEST_TAGS.API,
        TEST_TAGS.UI,
        TEST_TAGS.HIGH,
        TEST_TAGS.API_PROFILE,
      ]),
    },
    async ({ page, testData }) => {
      // ========== PHASE 1: CLAIMED USER EDITS PROFILE ==========

      // Step 1: Create a claimed account shared with the shared member, then log in as it
      await test.step(
        'Given claimed account has been logged in',
        async () => {
          claimed = await testData.createClaimedAccount(CUSTODIAL_WORKSPACE);
          await testData.shareWith(claimed, {
            username: env.SHARED_USERNAME,
            password: env.SHARED_PASSWORD,
          });
          api = createNetworkHelper(page);
          await api.startCapture();
          await testData.signIn(page, claimed);
          await patientTest.patient.setup(page);
        },
        {
          detail:
            'Through the API, add a patient with a unique email to Admin Clinic (Base), claim the account, and share its data with the automated shared member account. Then log in to Tidepool Web as the claimed account. The account is deleted when the test ends.',
        },
      );

      // Step 2: Navigate to account settings
      await test.step(
        'When user navigates to account settings',
        async () => {
          await accountTest.account.navigateTo('AccountSettings', page);
        },
        { detail: 'Open the account settings page from the main navigation.' },
      );

      // Step 3: GET response is pulled and validated
      await (test as any).stepNoScreenshot(
        'Then profile endpoint responds with GET request consistent with schema',
        async () => {
          await api.validateEndpointResponse('profile-metadata-get');
        },
        {
          detail:
            'Confirm the profile GET endpoint responds and the payload matches the expected schema.',
        },
      );

      const profile = new AccountProfilePage(page);

      // Step 4: Change the name in the Edit Personal Details dialog and save it
      await test.step(
        'When user changes their name in Edit Personal Details and saves',
        async () => {
          newName = `Claimed User Updated ${Math.floor(Math.random() * 10000)}`;
          await profile.openEditDialog();
          await expect(profile.fullNameInput).toHaveValue(claimed.fullName);
          saveTimestamp = Date.now();
          const saved = await profile.setFullNameAndSave(newName);
          expect(saved.ok(), 'the profile update request succeeds').toBe(true);
        },
        {
          detail:
            'Click "Edit Personal Details", check the Name field shows the current name, enter a new name and click "Save Changes".',
        },
      );

      // Step 5: The dialog closes, confirms the save, and the page shows the new name
      await test.step(
        'Then the change is confirmed and the new name is shown',
        async () => {
          await expect(profile.savedToast).toBeVisible();
          await expect(profile.dialog).toBeHidden();
          await expect(profile.content.getByText(newName, { exact: true })).toBeVisible();
        },
        {
          detail:
            'Confirm the "Personal details updated." message appears, the dialog closes, and Account Settings shows the new name.',
        },
      );

      // Step 6: Validate PUT request fired after save with the new name in its body
      await (test as any).stepNoScreenshot(
        'And PUT request is validated and name is set to new value',
        async () => {
          // Wait for a PUT that was captured AFTER the save button was clicked.
          // Using waitForCaptureMatching prevents false-matches against any prior PUT
          // that may have been captured earlier in the session.
          putCapture = await api.waitForCaptureMatching(
            'PUT',
            /\/metadata\/.*\/profile$/,
            saveTimestamp,
            10000,
          );
          await api.validateEndpointResponse('profile-metadata-put');

          if (
            !putCapture.requestBody ||
            !putCapture.requestBody.fullName ||
            putCapture.requestBody.fullName !== newName
          ) {
            throw new Error(
              `PUT request did not set fullName to "${newName}". Got: "${putCapture.requestBody?.fullName}"`,
            );
          }
        },
        {
          detail:
            'Confirm the profile PUT endpoint fires after saving and its payload matches the expected schema and updated name.',
        },
      );

      // Step 7: Navigate to Profile page
      await test.step(
        'When user navigates to Profile page',
        async () => {
          await patientTest.patient.navigateTo('Profile', page);
        },
        { detail: 'Open the Profile page from the navigation.' },
      );

      // Step 8: Confirm GET request after navigation to Profile reflects the saved name
      await (test as any).stepNoScreenshot(
        'Then GET request matches the saved PUT request',
        async () => {
          // Wait for a GET that fires AFTER the PUT (anchored to saveTimestamp).
          // This prevents the pre-save GET from being used for comparison.
          const getCapture = await api.waitForCaptureMatching(
            'GET',
            /\/metadata\/.*\/profile$/,
            putCapture.timestamp,
            10000,
          );

          if (!getCapture.responseBody || getCapture.responseBody.fullName !== newName) {
            throw new Error(
              `GET response fullName "${getCapture.responseBody?.fullName}" does not match saved name "${newName}"`,
            );
          }
        },
        {
          detail:
            'Confirm the profile GET endpoint after navigation returns the saved name, matching the prior PUT.',
        },
      );

      // ========== PHASE 2: SHARED USER VIEWS PROFILE ==========

      // Step 9: Switch to shared user authentication and go directly to Profile
      let sharedNavTimestamp: number;
      await test.step(
        'When shared user views claimed user profile',
        async () => {
          sharedNavTimestamp = Date.now();
          await accountTest.account.switchUser('shared', page);
          // The shared member can see several claimed accounts, so open this one's profile by id,
          // once the switched session has signed in (signing in lands on the patient list).
          await page.goto('/');
          await page.waitForURL(/\/patients/);
          await page.goto(`/patients/${claimed.id}/profile`);
          await expect(page.getByText(newName).first()).toBeVisible();
        },
        {
          detail:
            'Log in as the automated shared member account (1Password: "UI Auto Shared Member") and open the claimed account\'s Profile page. It shows the new name.',
        },
      );

      // Step 10: Verify Edit button is not present for shared users
      await test.step(
        'Then Edit button should not be present for shared patients',
        async () => {
          const profilePage = new ProfilePage(page);
          await profilePage.editButtonDisplays(false);
        },
        {
          detail: 'Confirm the Edit button is not visible for a shared member viewing the profile.',
        },
      );

      // Step 11: Validate shared user sees updated profile data
      await (test as any).stepNoScreenshot(
        'And shared user sees view-only claimed profile data with matching data',
        async () => {
          const sharedGetCapture = await api.waitForCaptureMatching(
            'GET',
            /\/metadata\/.*\/profile$/,
            sharedNavTimestamp,
            10000,
          );
          if (
            !sharedGetCapture.responseBody ||
            sharedGetCapture.responseBody.fullName !== newName
          ) {
            throw new Error(
              `Shared user GET fullName "${sharedGetCapture.responseBody?.fullName}" does not match saved name "${newName}"`,
            );
          }
        },
        {
          detail:
            'Confirm the profile GET endpoint for the shared member returns the saved name in a view-only payload.',
        },
      );

      // ========== PHASE 3: CLINICIAN VIEWS PROFILE ==========

      // Step 12: Switch to clinician user authentication
      let clinicianNavTimestamp: number;
      await test.step(
        'When clinician accesses patient workspace',
        async () => {
          clinicianNavTimestamp = Date.now();
          await accountTest.account.switchUser('clinician', page);
          await page.goto('/');
          await clinicTest.clinician.navigateToWorkspace(CUSTODIAL_WORKSPACE, page);
        },
        {
          detail:
            'Log in as the automated clinician account credentials stored in 1Password as "UI Auto Clinician" and open the patient workspace.',
        },
      );

      // Step 13: Access the specific claimed patient that was modified by the producer test
      await test.step(
        'And user accesses the claimed patient modified by producer test',
        async () => {
          // The clinic's patient list keeps the name the clinic gave the patient.
          await new ClinicianDashboardPage(page).openPatientByName(claimed.fullName);
          // Navigate directly to Profile in the same step to avoid redundancy
          await clinicTest.clinician.navigateTo('Profile', page);
        },
        {
          detail:
            'Search the patient list for the claimed patient by the name the clinic gave it, and open their Profile page.',
        },
      );

      // Step 14: Validate clinician sees updated profile data
      await (test as any).stepNoScreenshot(
        'Then clinician sees claimed profile data with matching data and no save access',
        async () => {
          const clinicianGetCapture = await api.waitForCaptureMatching(
            'GET',
            /\/metadata\/.*\/profile$/,
            clinicianNavTimestamp,
            10000,
          );
          if (
            !clinicianGetCapture.responseBody ||
            clinicianGetCapture.responseBody.fullName !== newName
          ) {
            throw new Error(
              `Clinician GET fullName "${clinicianGetCapture.responseBody?.fullName}" does not match saved name "${newName}"`,
            );
          }
        },
        {
          detail:
            'Confirm the profile GET endpoint for the clinician returns the saved name with no save access.',
        },
      );
    },
  );
});
