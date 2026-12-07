import { expect, test } from '@fixtures/base';
import { TEST_TAGS, createValidatedTags } from '@fixtures/test-tags';
import { hasServerAccess, type PersonalAccount } from '@fixtures/test-data';

// Requirement: DPFR-10 (account types) is the closest, but it is Proposed and covers sign-up,
// which this test skips; no DPFR covers a new account's first data view yet.

// Start signed out: this test signs in as its own throwaway account, not the shared one.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Throwaway personal account', () => {
  test.skip(
    !hasServerAccess(),
    'Creating throwaway accounts needs the server secret for the target environment',
  );

  test(
    'Personal - A new personal account opens on its own empty data view',
    {
      tag: createValidatedTags([
        TEST_TAGS.PATIENT,
        TEST_TAGS.PERSONAL,
        TEST_TAGS.UI,
        TEST_TAGS.LOW,
      ]),
    },
    async ({ page, testData }) => {
      let account: PersonalAccount;

      await test.step(
        'Given a new personal account with a profile and no data',
        async () => {
          account = await testData.createPersonalAccount();
        },
        {
          detail:
            'Create a throwaway personal account and profile through the API. It is deleted when the test ends.',
        },
      );

      await test.step(
        'When the person opens Tidepool Web',
        async () => {
          await testData.signIn(page, account);
        },
        { detail: 'Sign in as the new account and open the app.' },
      );

      await test.step(
        'Then their own data view opens with the connect-a-device prompt',
        async () => {
          await expect(page).toHaveURL(new RegExp(`/patients/${account.id}/data`));
          await expect(page.getByText('Connect a Device Account')).toBeVisible();
          await expect(page.getByText(account.fullName).first()).toBeVisible();
        },
        {
          detail:
            "Check the app opens on the new account's own data page, shows its name, and prompts to connect a device.",
        },
      );
    },
  );
});
