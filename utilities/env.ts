import dotenv from 'dotenv';
import z from 'zod';

dotenv.config();

const envSchema = z.object({
  BROWSERSTACK_USERNAME: z.string().optional(),
  BROWSERSTACK_ACCESS_KEY: z.string().optional(),
  // Static test accounts. Each can be set per environment (QA2_CLINICIAN_USERNAME, ...), which
  // wins over the unprefixed name (CLINICIAN_USERNAME, ...). `npm run provision-accounts` creates
  // the accounts and writes the per-environment values to .env.
  PERSONAL_USERNAME: z.string().optional(),
  PERSONAL_PASSWORD: z.string().optional(),
  CLAIMED_USERNAME: z.string().optional(),
  CLAIMED_PASSWORD: z.string().optional(),
  SHARED_USERNAME: z.string().optional(),
  SHARED_PASSWORD: z.string().optional(),
  CLINICIAN_USERNAME: z.string().optional(),
  CLINICIAN_PASSWORD: z.string().optional(),
  // Root mailbox for freshly-created test accounts (qa+alias@… all deliver here). Read via
  // IMAP with a Google App Password to fetch Keycloak verification emails.
  NEW_ACCOUNT_USERNAME: z.string().optional(),
  NEW_ACCOUNT_APP_PASSWORD: z.string().optional(),
  TARGET_ENV: z.enum(['qa1', 'qa2', 'qa3', 'qa4', 'qa5', 'production', 'prd', 'int', 'dev1']),
  XRAY_CLIENT_ID: z.string().optional(),
  XRAY_CLIENT_SECRET: z.string().optional(),
  XRAY_PROJECT_KEY: z.string().default('SAND'),
  XRAY_BATCH_SIZE_MB: z.coerce.number().default(1),
  TEST_EXECUTION_KEY: z.string().optional(),
  JIRA_EMAIL: z.string().optional(),
  JIRA_API_KEY: z.string().optional(),
  // Server credentials for test-data setup (throwaway accounts, clinic tiers). Either one
  // SERVER_SECRET for the target environment, or one per environment, e.g. QA2_SERVER_SECRET.
  // Never available for production.
  SERVER_SECRET: z.string().optional(),
  SERVER_NAME: z.string().default('webuitests'),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('❌ Invalid environment variables:\n', parsed.error.format());
  throw new Error('Invalid environment variables. Check your .env file.');
}

export type TargetEnv = typeof parsed.data.TARGET_ENV;

export const URL_MAP: Record<TargetEnv, string> = {
  qa1: 'https://qa1.development.tidepool.org',
  qa2: 'https://qa2.development.tidepool.org',
  qa3: 'https://qa3.development.tidepool.org',
  qa4: 'https://qa4.development.tidepool.org',
  qa5: 'https://qa5.development.tidepool.org',
  production: 'https://app.tidepool.org',
  prd: 'https://app.tidepool.org', // Alias for production
  int: 'https://external.integration.tidepool.org', // Integration environment
  dev1: 'https://dev1.dev.tidepool.org/', // Development environment
};

const IS_PRODUCTION = ['production', 'prd'].includes(parsed.data.TARGET_ENV);
const ENV_PREFIX = parsed.data.TARGET_ENV.toUpperCase();

/** `<ENV>_<name>` if set, else `<name>`. */
const perEnv = (name: string): string | undefined =>
  process.env[`${ENV_PREFIX}_${name}`] || process.env[name] || undefined;

const ACCOUNT_ROLES = ['PERSONAL', 'CLAIMED', 'SHARED', 'CLINICIAN'] as const;
type AccountKey = `${(typeof ACCOUNT_ROLES)[number]}_${'USERNAME' | 'PASSWORD'}`;

const env = {
  ...parsed.data,
  BASE_URL: URL_MAP[parsed.data.TARGET_ENV],
  IS_PRODUCTION,
  SERVER_SECRET: IS_PRODUCTION ? undefined : perEnv('SERVER_SECRET'),
} as Omit<typeof parsed.data, AccountKey> &
  Record<AccountKey, string> & {
    BASE_URL: string;
    IS_PRODUCTION: boolean;
  };

// Account values are checked when first read, so scripts that don't use them (such as
// provision-test-accounts) still load this module.
ACCOUNT_ROLES.flatMap(role => [`${role}_USERNAME`, `${role}_PASSWORD`]).forEach(name => {
  Object.defineProperty(env, name, {
    enumerable: true,
    get() {
      const value = perEnv(name);
      if (!value) {
        throw new Error(
          `Missing ${ENV_PREFIX}_${name} (or ${name}) for ${parsed.data.TARGET_ENV}. ` +
            'Run `npm run provision-accounts`, or copy the value from 1Password into .env.',
        );
      }
      return value;
    },
  });
});

export default env;
