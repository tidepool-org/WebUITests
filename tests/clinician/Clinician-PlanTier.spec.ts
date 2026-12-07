import { expect } from '@fixtures/base';
import { test } from '@fixtures/clinic-helpers';
import { TEST_TAGS, createValidatedTags } from '@fixtures/test-tags';
import { hasServerAccess } from '@fixtures/test-data';
import WorkspacesPage from '@pom/clinician/WorkspacesPage';

// Requirement: no DPFR covers the plan shown in the clinic workspace header yet.
// Plan names come from blip app/core/clinicUtils.js (clinicPlansNames); every Base variant
// displays "Base".
const PLANS = [
  { tier: 'tier0100', plan: 'Base' },
  { tier: 'tier0200', plan: 'Essential' },
  { tier: 'tier0300', plan: 'Professional' },
  { tier: 'tier0400', plan: 'Enterprise' },
];

test.describe('Clinic plan tier', () => {
  test.skip(
    !hasServerAccess(),
    'Setting a clinic tier needs the server secret for the target environment',
  );

  PLANS.forEach(({ tier, plan }) => {
    test(
      `Clinician - Workspace header shows the ${plan} plan [${tier}]`,
      { tag: createValidatedTags([TEST_TAGS.CLINICIAN, TEST_TAGS.UI, TEST_TAGS.MEDIUM]) },
      async ({ page, testData }) => {
        let clinicName = '';

        await test.step(
          `Given a new clinic on plan tier ${tier}`,
          async () => {
            clinicName = (await testData.createClinic({ tier })).name;
          },
          {
            detail:
              'Create a throwaway clinic with the clinician as admin and set its plan tier through the API. It is deleted when the test ends.',
          },
        );

        await test.step(
          'When the clinician opens that workspace',
          async () => {
            const workspaces = new WorkspacesPage(page);
            await workspaces.goto();
            await workspaces.waitUntilLoaded();
            await workspaces.visitClinic(clinicName);
            await page.waitForURL(/\/clinic-workspace/);
          },
          { detail: 'Open the workspace list and go to the new clinic.' },
        );

        await test.step(
          `Then the workspace header shows the ${plan} plan`,
          async () => {
            await expect(page.locator('#clinicProfilePlan')).toHaveText(plan);
          },
          { detail: `Check the plan pill next to "Plan:" in the workspace header reads ${plan}.` },
        );
      },
    );
  });
});
