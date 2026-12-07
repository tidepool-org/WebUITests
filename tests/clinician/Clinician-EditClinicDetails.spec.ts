import { expect, test } from '@fixtures/base';
import { TEST_TAGS, createValidatedTags } from '@fixtures/test-tags';
import WorkspaceSettingsPage from '@pom/clinician/WorkspaceSettingsPage';
import WorkspacesPage from '@pom/clinician/WorkspacesPage';
import ClinicCreationPage from '@pom/clinician/ClinicCreationPage';
import type { Page } from '@playwright/test';

// Requirement: DPFR-67 (Clinic Admin and Clinic Member roles, each with defined permissions).
//
// Only an admin can edit a clinic's details. blip shows the Edit button when the clinician is an
// admin (app/pages/clinicadmin/clinicadmin.js, `isClinicAdmin`) and the plan plays no part, so one
// admin test and one member test cover it; they used to run in all eight shared workspaces.
//
// The admin test edits a throwaway clinic, deleted when the test ends, instead of renaming the
// shared workspaces and changing them back. The member test only reads Member Clinic (Base).

const MEMBER_WORKSPACE = 'Member Clinic (Base)';

/** Open a workspace from the workspace list, then its Workspace Settings page. */
async function openWorkspaceSettings(page: Page, clinicName: string) {
  const workspaces = new WorkspacesPage(page);
  await workspaces.goto();
  await workspaces.waitUntilLoaded();
  await workspaces.visitClinic(clinicName);
  await page.waitForURL(/\/clinic-workspace/);
  await page.getByRole('button', { name: 'Workspace Settings' }).click();
  const settings = new WorkspaceSettingsPage(page);
  // The clinic's name proves the settings page has loaded with this clinic's details.
  await expect(settings.clinicName).toHaveText(clinicName);
  return settings;
}

test.describe('Clinic details: admins can edit them, members can only view them', () => {
  test(
    'Clinician - Edit Clinic Details [admin]',
    {
      tag: createValidatedTags([
        TEST_TAGS.CLINICIAN,
        TEST_TAGS.UI,
        TEST_TAGS.API,
        TEST_TAGS.MEDIUM,
        TEST_TAGS.RELATED('DPFR-67'),
      ]),
    },
    async ({ page, testData }) => {
      let clinicId = '';
      let clinicName = '';
      let settings: WorkspaceSettingsPage;
      const stamp = Date.now();
      const edited = {
        clinicName: '', // "<new clinic's name> Edited", set once the clinic exists
        clinicType: 'Healthcare System',
        state: 'Oregon',
        address: `Street # ${stamp}`,
        city: `City ${stamp}`,
        zipCode: `Zip ${stamp}`,
        website: `https://www.clinic-${stamp}.com`,
      };

      await test.step(
        'Given the clinician is the admin of a new clinic',
        async () => {
          const clinic = await testData.createClinic();
          clinicId = clinic.id;
          clinicName = clinic.name;
          edited.clinicName = `${clinicName} Edited`;
        },
        {
          detail:
            'Create a throwaway clinic through the API; the clinician who creates it is its admin. It is deleted when the test ends.',
        },
      );

      await test.step(
        'When the clinician opens its Workspace Settings',
        async () => {
          settings = await openWorkspaceSettings(page, clinicName);
        },
        { detail: 'From the workspace list, open the new clinic, then Workspace Settings.' },
      );

      const form = new ClinicCreationPage(page);

      await test.step(
        'Then the Edit button is shown and opens the clinic details form',
        async () => {
          await expect(settings.editDetailsButton).toBeVisible();
          await settings.editDetailsButton.click();
          await expect(settings.editClinicModalTitle).toBeVisible();
          await expect(form.clinicNameInput).toHaveValue(clinicName);
        },
        {
          detail:
            'Confirm the Edit Details button is visible, click it, and check the Edit Workspace Details form opens with the current name filled in.',
        },
      );

      await test.step(
        'When the clinician changes every field and saves',
        async () => {
          await form.fillClinicForm(edited);
          await form.selectBloodGlucoseUnit('mmol/L');
          const saved = page.waitForResponse(
            response =>
              response.request().method() === 'PUT' &&
              response.url().endsWith(`/v1/clinics/${clinicId}`),
            { timeout: 15_000 },
          );
          await settings.saveChangesButton.click();
          expect((await saved).ok(), 'the clinic update request succeeds').toBe(true);
          await expect(settings.editClinicModal).toBeHidden();
        },
        {
          detail:
            'Change the name, type, state, address, city, ZIP code and website, switch the glucose units to mmol/L, and click Save Changes. The save request must succeed and the form must close.',
        },
      );

      await test.step(
        'Then the workspace settings show the new details',
        async () => {
          await expect(settings.clinicName).toHaveText(edited.clinicName);
          await expect(settings.clinicType).toContainText(edited.clinicType);
          await expect(settings.clinicAddress).toContainText(edited.address);
          await expect(settings.clinicAddress).toContainText(edited.city);
          await expect(settings.clinicAddress).toContainText('OR');
          await expect(settings.clinicAddress).toContainText(edited.zipCode);
          await expect(settings.clinicWebsite).toContainText(edited.website);
          await expect(settings.clinicPreferredBloodGlucose).toContainText('mmol/L');
        },
        {
          detail:
            'Confirm the page shows the new name, type, address (including the state, OR), website and mmol/L units.',
        },
      );

      await test.step(
        'And the clinic record has the new details',
        async () => {
          const clinic = await testData.api.getClinic(clinicId);
          expect(clinic).toMatchObject({
            name: edited.clinicName,
            clinicType: 'healthcare_system',
            state: 'OR',
            address: edited.address,
            city: edited.city,
            postalCode: edited.zipCode,
            website: edited.website,
            preferredBgUnits: 'mmol/L',
          });
        },
        { detail: 'Read the clinic through the API and confirm every change was saved.' },
      );
    },
  );

  test(
    'Clinician - Clinic members cannot edit clinic details [member]',
    {
      tag: createValidatedTags([
        TEST_TAGS.CLINICIAN,
        TEST_TAGS.UI,
        TEST_TAGS.MEDIUM,
        TEST_TAGS.RELATED('DPFR-67'),
      ]),
    },
    async ({ page }) => {
      let settings: WorkspaceSettingsPage;

      await test.step(
        `Given the clinician opens the Workspace Settings of ${MEMBER_WORKSPACE}, where they are a member`,
        async () => {
          settings = await openWorkspaceSettings(page, MEMBER_WORKSPACE);
        },
        {
          detail: `From the workspace list, open ${MEMBER_WORKSPACE}, then Workspace Settings. The page has loaded once it shows the clinic's name.`,
        },
      );

      await test.step(
        'Then there is no Edit button',
        async () => {
          await expect(settings.clinicAddress).toBeVisible();
          await expect(settings.editDetailsButton).toHaveCount(0);
        },
        {
          detail:
            'Confirm the clinic details are shown and no Edit Details button is present: members have read-only access.',
        },
      );
    },
  );
});
