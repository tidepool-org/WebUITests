import * as fs from 'node:fs';
import { WorkspaceKey } from '@pom/clinician/ClinicianNavigation';
import { test, ALL_WORKSPACE_KEYS } from '../../fixtures/clinic-helpers';
import { createNetworkHelper } from '../../fixtures/network-helpers';
import { TEST_PATIENT_PREFIX } from '../../fixtures/test-data';
import type { CustodialPatient } from '../../../utilities/tidepool-api';
import { TEST_TAGS, createValidatedTags } from '../../fixtures/test-tags';
import { ProfilePage } from '../../../page-objects/patient/ProfilePage';
import ClinicianDashboardPage from '../../../page-objects/clinician/ClinicianDashboardPage';

ALL_WORKSPACE_KEYS.forEach((workspace: WorkspaceKey) => {
  test.describe('Custodial patients are allowed access and modification of profile details', () => {
    // Define the patient search term
    const updatedName = `${TEST_PATIENT_PREFIX} Custodial Updated ${Date.now()}-${workspace}`;
    const updateBirthYear = 1990 + Math.floor(Math.random() * 30);
    const updateBirthDate = `05/20/${updateBirthYear}`;
    const updateMRN = Array.from({ length: 15 }, () =>
      Math.floor(Math.random() * 10).toString(),
    ).join('');
    // Timestamp-based so it can't collide with an address a leftover patient already holds.
    // Must be lowercase to pass email validation.
    const updateEmail = `webuiautomation+updatedprofile${Date.now()}${Math.floor(Math.random() * 1000)}@tidepool.org`;

    // API Test cases require this to capture network activity
    let api: ReturnType<typeof createNetworkHelper>;
    let producerGetCapture: any;

    test(
      `Clinician - Edit Custodial Profile [${workspace}]`,
      {
        tag: createValidatedTags([
          TEST_TAGS.CLINICIAN,
          TEST_TAGS.API,
          TEST_TAGS.UI,
          TEST_TAGS.HIGH,
          TEST_TAGS.API_PROFILE,
        ]),
      },
      async ({ page, testData }, testInfo) => {
        let patient: CustodialPatient;

        // Step 1: Log in to clinician account and setup network capture
        await test.step(
          `Given a new custodial patient exists in workspace ${workspace}`,
          async () => {
            patient = await testData.createCustodialPatient(workspace);
          },
          {
            detail:
              'Create a uniquely named custodial patient in the workspace through the clinic API. It is deleted when the test ends.',
          },
        );

        await test.step(
          'Given clinician has been logged in',
          async () => {
            api = createNetworkHelper(page);
            await api.startCapture();
            await test.clinician.setup(page);
          },
          {
            detail:
              'Log in to Tidepool Web using the automated clinician account credentials stored in 1Password as "UI Auto Clinician".',
          },
        );

        // Step 2: Navigate to workspace
        await test.step(
          `When user navigates to workspace ${workspace}`,
          async () => {
            await test.clinician.navigateToWorkspace(workspace, page);
          },
          { detail: 'Open the workspace switcher and select the target clinic workspace.' },
        );

        // Step 3: Access custodial patient
        await test.step(
          'And user accesses a custodial patient summary',
          async () => {
            await new ClinicianDashboardPage(page).openPatientByName(patient.fullName);
          },
          {
            detail:
              'Search the patient list for the patient by exact name and open their data view.',
          },
        );

        // Step 4: Navigate to profile
        await test.step(
          'And user navigates to Profile Edit page',
          async () => {
            await test.clinician.navigateTo('ProfileEdit', page);
          },
          { detail: 'Open the patient Profile Edit page from the navigation menu.' },
        );

        // Step 5: Capture GET response
        await test.step(
          'Then profile endpoint responds with GET request consistent with schema [no-screenshot]',
          async () => {
            await api.validateEndpointResponse('profile-metadata-get');
          },
          {
            detail:
              'Confirm the profile-metadata GET endpoint responds and the payload matches the expected schema.',
          },
        );

        // Create Profile page for following steps
        const profilePage = new ProfilePage(page);

        // Step 7: Change profile fields (custodial access)
        await test.step(
          'When user updates profile fields',
          async () => {
            // Get current diagnosis index and calculate next one (1-7, wrapping)
            const currentDiagnosisIndex = await profilePage.getCurrentDiagnosisIndex();
            let nextDiagnosisIndex = currentDiagnosisIndex + 1;
            if (nextDiagnosisIndex > 7 || nextDiagnosisIndex === 0) {
              nextDiagnosisIndex = 1;
            }

            // Update fields using ProfilePage methods
            await profilePage.fillFullName(updatedName);
            await profilePage.fillBirthDate(updateBirthDate);
            await profilePage.fillMRN(updateMRN);
            await profilePage.selectDiagnosisType(nextDiagnosisIndex);
            await profilePage.fillEmail(updateEmail);
          },
          {
            detail:
              'Enter new values for the full name, birth date, MRN, and email fields, and select a different diagnosis type.',
          },
        );

        // Step 8: Save profile edit
        await test.step(
          'And user saves profile changes',
          async () => {
            await profilePage.saveProfile();
          },
          { detail: 'Click Save to submit the updated profile.' },
        );

        // Step 13: Navigate to workspace
        await test.step(
          `And user navigates to workspace ${workspace}`,
          async () => {
            await test.clinician.navigateToWorkspace(workspace, page);
            // Wait for patient list to be ready before search interactions
            const dashboard = new ClinicianDashboardPage(page);
            await dashboard.waitForLoadState();
          },
          {
            detail:
              'Open the workspace switcher and select the target clinic workspace, then wait for the patient list to load.',
          },
        );

        // Step 3: Access custodial patient
        await test.step(
          'And user accesses a custodial patient summary',
          async () => {
            await new ClinicianDashboardPage(page).openPatientByName(updatedName);
          },
          {
            detail:
              'Search the patient list for the patient by exact name and open their data view.',
          },
        );

        // Navigate back to Profile Edit page to trigger a fresh GET with updated values
        await test.step(
          'And user navigates to Profile Edit page',
          async () => {
            await test.clinician.navigateTo('ProfileEdit', page);
          },
          {
            detail:
              'Open the patient Profile Edit page again to trigger a fresh load of the saved values.',
          },
        );

        // Step 9: Validate captured response and creation values
        await (test as any).stepNoScreenshot(
          'Then profile endpoint responds with GET request consistent with schema and saved values [no-screenshot]',
          async () => {
            producerGetCapture = await api.validateEndpointResponse('profile-metadata-get');

            // Validate that creation values appear in correct GET response fields
            const expectedFieldValues = {
              fullName: updatedName,
              'patient.birthday': `${updateBirthYear}-05-20`, // API returns birthdate in YYYY-MM-DD format
              'patient.mrn': updateMRN,
              email: updateEmail,
            };

            api.validateResponseFields(producerGetCapture, expectedFieldValues);
          },
          {
            detail:
              'Confirm the profile-metadata GET endpoint responds, matches the expected schema, and the payload reflects the saved profile values.',
          },
        );
        await api.stopCapture();
      },
    );
  });
});
