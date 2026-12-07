import crypto from 'node:crypto';
import type {
  Browser,
  BrowserContext,
  Fixtures,
  Page,
  PlaywrightTestArgs,
  PlaywrightTestOptions,
  PlaywrightWorkerArgs,
  PlaywrightWorkerOptions,
  Response,
  TestInfo,
} from '@playwright/test';
import env from '../../utilities/env';
import firstSignIn from '../../utilities/first-sign-in';
import {
  TidepoolApi,
  type Clinic,
  type ClinicMembership,
  type MrnSettings,
  type CustodialPatient,
  type CustodialPatientInput,
  type Datum,
} from '../../utilities/tidepool-api';

/**
 * Throwaway test data: records a test creates for itself and that are removed when it ends,
 * pass or fail.
 *
 * Usage (the fixtures are on the shared `test` from `@fixtures/base`):
 *
 *   test('...', async ({ page, testData }) => {
 *     const patient = await testData.createCustodialPatient('AdminClinicBase');
 *     await testData.uploadData(patient, datums);       // optional
 *     ...
 *   });
 *
 * For patients the test creates through the UI, call `testData.trackPatientsCreatedBy(page)`
 * before submitting the form; teardown then deletes any that the test didn't remove itself.
 *
 * Teardown deletes each tracked patient as a user (`DELETE /auth/user/{id}`), which also
 * deletes its data. Removing a custodial patient from the clinic is NOT enough: if it has
 * data, the clinic keeps the user and its data and only strips its email.
 *
 * Throwaway personal and claimed accounts, and clinics with a chosen tier or MRN settings, need a
 * server session for the target environment (`<ENV>_SERVER_SECRET` or `SERVER_SECRET`); see
 * `hasServerAccess()`. Teardown order: patients, then accounts, then clinics (a clinic can only be
 * deleted once it has no patients, and a claimed account is one of its patients).
 */

let serverApi: Promise<TidepoolApi> | undefined;

/** Whether a server secret is configured for the target environment. */
export const hasServerAccess = (): boolean => Boolean(env.SERVER_SECRET);

/** The server session for this worker, created on first use. */
export function getServerApi(): Promise<TidepoolApi> {
  if (!env.SERVER_SECRET) {
    throw new Error(
      `No server secret for ${env.TARGET_ENV}: set ${env.TARGET_ENV.toUpperCase()}_SERVER_SECRET ` +
        '(or SERVER_SECRET) to create throwaway accounts and clinics.',
    );
  }
  serverApi ??= TidepoolApi.serverLogin(env.SERVER_SECRET);
  return serverApi;
}

export interface PersonalAccount {
  id: string;
  email: string;
  password: string;
  fullName: string;
  /** Signed-in browser state: `browser.newContext({ storageState: account.storageState })`. */
  storageState: Awaited<ReturnType<BrowserContext['storageState']>>;
}

/** A claimed account: added to a clinic as a custodial patient, then claimed by its owner. */
export interface ClaimedAccount extends PersonalAccount {
  /** The clinic it was created in, which keeps view, upload and note access. */
  clinicId: string;
  /** YYYY-MM-DD, as the clinic recorded it. */
  birthDate: string;
}

export interface ClaimedAccountOptions {
  fullName?: string;
  /** YYYY-MM-DD */
  birthDate?: string;
  mrn?: string;
}

/** Username and password of an existing account, e.g. `{ username: env.SHARED_USERNAME, ... }`. */
export interface Login {
  username: string;
  password: string;
}

export interface PersonalAccountOptions {
  fullName?: string;
  /** YYYY-MM-DD */
  birthday?: string;
  /** YYYY-MM-DD */
  diagnosisDate?: string;
  diagnosisType?: string;
}

export interface ClinicOptions {
  name?: string;
  /** Plan tier code, e.g. "tier0300". New clinics start at tier0100. */
  tier?: string;
  mrn?: MrnSettings;
}

/** Prefix for the names of patients this fixture creates, so leftovers are easy to find. */
export const TEST_PATIENT_PREFIX = 'Autotest';

interface TrackedPatient {
  clinicId: string;
  patientId: string;
  label: string;
}

const workspaceKey = (name: string) => name.replace(/[^a-zA-Z0-9]/g, '');

/** Poll `condition` every second until it is true; throw after `timeoutMs`. */
async function waitUntil(condition: () => Promise<boolean>, timeoutMs: number, what: string) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await condition()) return;
    await new Promise(resolve => {
      setTimeout(resolve, 1000);
    });
  }
  throw new Error(`Timed out after ${timeoutMs} ms waiting for ${what}`);
}

/** Poll `get` every second until it returns a value; throw after `timeoutMs`. */
async function waitForValue<T>(
  get: () => Promise<T | undefined>,
  timeoutMs: number,
  what: string,
): Promise<T> {
  let value: T | undefined;
  await waitUntil(
    async () => {
      value = await get();
      return value !== undefined;
    },
    timeoutMs,
    what,
  );
  return value as T;
}

const newPassword = () => `${crypto.randomBytes(15).toString('base64url')}Aa1!`;

export class TestData {
  private readonly patients = new Map<string, TrackedPatient>();

  private readonly createdClinics = new Map<string, string>();

  /** Accounts to delete at teardown, by user id; `clinicId` if the account is a clinic patient. */
  private readonly accounts = new Map<string, { email: string; clinicId?: string }>();

  private clinics?: ClinicMembership[];

  constructor(
    readonly api: TidepoolApi,
    private readonly browser: Browser,
    private readonly testInfo: TestInfo,
  ) {}

  /** A suffix unique to this test run and worker, for names, emails and MRNs. */
  uniqueSuffix(): string {
    const random = Math.floor(Math.random() * 1000)
      .toString()
      .padStart(3, '0');
    return `${Date.now()}${this.testInfo.workerIndex}${random}`;
  }

  /** A digits-only MRN that won't collide in clinics that enforce unique MRNs. */
  uniqueMrn(): string {
    return this.uniqueSuffix().slice(-15);
  }

  /**
   * The id of a clinic the clinician belongs to, by display name ("Admin Clinic (Base)") or
   * workspace key ("AdminClinicBase").
   *
   * Clinician-EditClinicDetails temporarily renames shared workspaces to "<name> Edited". When
   * there is no exact match, a single clinic whose name starts with "<name> " is accepted, and
   * the substitution is recorded as a test annotation.
   */
  async clinicIdFor(workspace: string): Promise<string> {
    this.clinics ??= await this.api.listClinics();
    const matches = (pred: (c: ClinicMembership) => boolean) => this.clinics!.filter(pred);

    const exact = matches(c => c.name === workspace || workspaceKey(c.name) === workspace);
    if (exact.length === 1) return exact[0].id;

    const prefixed = matches(
      c => c.name.startsWith(`${workspace} `) || workspaceKey(c.name).startsWith(workspace),
    );
    if (exact.length === 0 && prefixed.length === 1) {
      this.testInfo.annotations.push({
        type: 'workspace-renamed',
        description: `"${workspace}" resolved to "${prefixed[0].name}" (${prefixed[0].id})`,
      });
      return prefixed[0].id;
    }

    const names = this.clinics.map(c => c.name).join(', ');
    throw new Error(
      `Expected exactly one clinic named "${workspace}" but found ` +
        `${exact.length || prefixed.length}. Clinician's clinics: ${names}`,
    );
  }

  /**
   * Create a custodial patient in a workspace (display name, workspace key or clinic id).
   * Name, birth date and MRN default to unique values; pass any to override.
   */
  async createCustodialPatient(
    workspace: string,
    overrides: Partial<CustodialPatientInput> = {},
  ): Promise<CustodialPatient> {
    const clinicId = /^[0-9a-f]{24}$/.test(workspace)
      ? workspace
      : await this.clinicIdFor(workspace);
    const suffix = this.uniqueSuffix();
    const input: CustodialPatientInput = {
      fullName: `${TEST_PATIENT_PREFIX} Patient ${suffix}`,
      birthDate: '2000-01-01',
      mrn: this.uniqueMrn(),
      ...overrides,
    };
    const patient = await this.api.createCustodialPatient(clinicId, input);
    this.trackPatient(clinicId, patient.id, input.fullName);
    return patient;
  }

  /** Upload device data to a patient this fixture created or is tracking. */
  async uploadData(
    patient: Pick<CustodialPatient, 'id'>,
    datums: Datum[],
    uploadRecord?: Record<string, unknown>,
  ): Promise<string> {
    return this.api.uploadData(patient.id, datums, uploadRecord);
  }

  /**
   * Create a personal (PwD) account with a profile, signed in once so the terms are accepted.
   * Its email is a unique `webuiautomation+personal…` alias. Needs a server session.
   */
  async createPersonalAccount(options: PersonalAccountOptions = {}): Promise<PersonalAccount> {
    const server = await getServerApi();
    const suffix = this.uniqueSuffix();
    const email = `webuiautomation+personal${suffix}@tidepool.org`;
    const password = newPassword();
    const fullName = options.fullName ?? `${TEST_PATIENT_PREFIX} Personal ${suffix}`;

    await TidepoolApi.registerAccount(email, password);
    const user = await server.getUser(email);
    if (!user) throw new Error(`Registered ${email}, but the server can't find it`);
    this.accounts.set(user.userid, { email });
    await server.markEmailVerified(user.userid);

    const { context, page } = await firstSignIn(this.browser, env.BASE_URL, email, password);
    try {
      await page.waitForURL(/\/patients\/new/);
      const userApi = await TidepoolApi.login(email, password);
      try {
        await userApi.putProfile(user.userid, {
          fullName,
          patient: {
            birthday: options.birthday ?? '2000-01-01',
            diagnosisDate: options.diagnosisDate ?? '2010-01-01',
            diagnosisType: options.diagnosisType ?? 'type1',
          },
        });
      } finally {
        await userApi.dispose();
      }
      await page.goto('/');
      await page.waitForURL(new RegExp(`/patients/${user.userid}/data`));
      const storageState = await context.storageState();
      return { id: user.userid, email, password, fullName, storageState };
    } finally {
      await context.close();
    }
  }

  /**
   * Create a claimed account: the clinician adds a custodial patient with a unique
   * `webuiautomation+claimed…` email to `workspace` (display name, workspace key or clinic id),
   * then the account is claimed with a password, the way the emailed link does it, and signed in
   * once to accept the terms. The clinic keeps view, upload and note access. Deleted at teardown.
   * Needs a server session.
   */
  async createClaimedAccount(
    workspace: string,
    options: ClaimedAccountOptions = {},
  ): Promise<ClaimedAccount> {
    const server = await getServerApi();
    const suffix = this.uniqueSuffix();
    const email = `webuiautomation+claimed${suffix}@tidepool.org`;
    const password = newPassword();
    const fullName = options.fullName ?? `${TEST_PATIENT_PREFIX} Claimed ${suffix}`;
    const birthDate = options.birthDate ?? '2000-01-01';

    const patient = await this.createCustodialPatient(workspace, {
      fullName,
      birthDate,
      email,
      ...(options.mrn ? { mrn: options.mrn } : {}),
    });
    // Once claimed, the clinic is no longer the account's custodian, so teardown deletes it as an
    // account (server session) rather than as a custodial patient.
    this.patients.delete(patient.id);
    this.accounts.set(patient.id, { email, clinicId: patient.clinicId });

    // The clinic service creates the claim signup asynchronously (~1 s on qa2, over 30 s on qa4).
    const signup = await waitForValue(
      () => server.getPendingSignup(patient.id),
      120_000,
      `the claim signup for ${email}`,
    );
    await TidepoolApi.acceptCustodialSignup(signup.key, password, birthDate);

    const { context, page } = await firstSignIn(this.browser, env.BASE_URL, email, password);
    try {
      await page.waitForURL(new RegExp(`/patients/${patient.id}/data`));
      const storageState = await context.storageState();
      return {
        id: patient.id,
        email,
        password,
        fullName,
        birthDate,
        clinicId: patient.clinicId,
        storageState,
      };
    } finally {
      await context.close();
    }
  }

  /**
   * Share an account's data with another account, through the same invite the app's Share
   * button sends, accepted by the other account. The share ends when the owner is deleted.
   */
  async shareWith(
    owner: Pick<PersonalAccount, 'id' | 'email' | 'password'>,
    member: Login,
    permissions: Partial<Record<'view' | 'note' | 'upload', object>> = { view: {}, note: {} },
  ): Promise<void> {
    const ownerApi = await TidepoolApi.login(owner.email, owner.password);
    const memberApi = await TidepoolApi.login(member.username, member.password);
    try {
      await ownerApi.inviteToCareTeam(member.username, permissions);
      const invite = await waitForValue(
        async () => (await memberApi.listReceivedInvites()).find(i => i.creatorId === owner.id),
        30_000,
        `the share invite from ${owner.email} to ${member.username}`,
      );
      await memberApi.acceptCareTeamInvite(invite);
    } finally {
      await ownerApi.dispose();
      await memberApi.dispose();
    }
  }

  /**
   * Sign a page in as a throwaway account by swapping in its session cookies, then open the app.
   * Use with `test.use({ storageState: { cookies: [], origins: [] } })` so the page starts empty.
   */
  async signIn(page: Page, account: PersonalAccount): Promise<void> {
    await page.context().clearCookies();
    await page.context().addCookies(account.storageState.cookies);
    await page.goto('/');
  }

  /**
   * Create a clinic with the shared clinician as its admin, optionally setting its plan tier and
   * MRN settings (those two need a server session). Deleted at teardown, after its patients.
   */
  async createClinic(options: ClinicOptions = {}): Promise<Clinic> {
    const name = options.name ?? `${TEST_PATIENT_PREFIX} Clinic ${this.uniqueSuffix()}`;
    const clinic = await this.api.createClinic({ name });
    this.createdClinics.set(clinic.id, name);
    this.clinics = undefined; // the clinician's clinic list just changed
    if (options.tier || options.mrn) {
      const server = await getServerApi();
      if (options.tier) await server.setClinicTier(clinic.id, options.tier);
      if (options.mrn) await server.setMrnSettings(clinic.id, options.mrn);
    }
    return { ...clinic, tier: options.tier ?? clinic.tier };
  }

  /** Make sure a patient created some other way (e.g. through the UI) is removed at teardown. */
  trackPatient(clinicId: string, patientId: string, label = patientId): void {
    this.patients.set(patientId, { clinicId, patientId, label });
  }

  /**
   * Track every patient this page creates through the clinic API
   * (`POST /v1/clinics/{clinicId}/patients`) from now until the test ends.
   */
  trackPatientsCreatedBy(page: Page): void {
    page.on('response', async (response: Response) => {
      const request = response.request();
      const match = /\/v1\/clinics\/([0-9a-f]{24})\/patients(?:\?.*)?$/.exec(response.url());
      if (request.method() !== 'POST' || !match || !response.ok()) return;
      try {
        const body = (await response.json()) as { id?: string; fullName?: string };
        if (body?.id) this.trackPatient(match[1], body.id, body.fullName ?? body.id);
      } catch (error) {
        // The page closed before the body could be read, so this patient can't be cleaned up.
        // Record it so the leak is visible in the report.
        this.testInfo.annotations.push({
          type: 'untracked-patient',
          description: `Patient created in clinic ${match[1]} could not be tracked for cleanup: ${
            (error as Error).message
          }`,
        });
      }
    });
  }

  /**
   * Delete every tracked patient, then account, then created clinic, that still exists. Runs at
   * fixture teardown. Throws an aggregated error naming anything that could not be removed,
   * after trying all of them.
   */
  async cleanup(): Promise<void> {
    const failures: string[] = [];
    for (const { clinicId, patientId, label } of this.patients.values()) {
      try {
        // Skip patients the test already removed (e.g. through the UI's Remove Patient).
        if (await this.api.getClinicPatient(clinicId, patientId)) {
          await this.api.waitForPermissions(patientId, ['custodian']);
          await this.api.deleteUser(patientId);
          await this.api.waitForPatientRemoved(clinicId, patientId);
        }
      } catch (error) {
        failures.push(`${label} (${patientId} in clinic ${clinicId}): ${(error as Error).message}`);
      }
    }
    this.patients.clear();

    for (const [userId, { email, clinicId }] of this.accounts) {
      try {
        const server = await getServerApi();
        if (await server.getUser(userId)) {
          // Deleting the account doesn't remove the shares it granted (see tidepool-api.ts), so
          // the static shared member would keep listing it.
          const grantees = Object.keys(await server.listAccess(userId)).filter(id => id !== userId);
          for (const granteeId of grantees) await server.revokeAccess(userId, granteeId);
          await server.deleteUser(userId);
          await waitUntil(
            async () => !(await server.getUser(userId)),
            30_000,
            `account ${userId} to be deleted`,
          );
        }
        // A clinic can't be deleted while it still lists the account as a patient.
        if (clinicId) await this.api.waitForPatientRemoved(clinicId, userId);
      } catch (error) {
        failures.push(`account ${email} (${userId}): ${(error as Error).message}`);
      }
    }
    this.accounts.clear();

    for (const [clinicId, name] of this.createdClinics) {
      try {
        if (await this.api.getClinic(clinicId)) await this.api.deleteClinic(clinicId);
      } catch (error) {
        failures.push(`clinic ${name} (${clinicId}): ${(error as Error).message}`);
      }
    }
    this.createdClinics.clear();

    if (failures.length) {
      throw new Error(`Test-data cleanup failed for:\n  ${failures.join('\n  ')}`);
    }
  }
}

export interface TestDataFixtures {
  /** Throwaway records for this test, removed at teardown. See {@link TestData}. */
  testData: TestData;
}

export interface TestDataWorkerFixtures {
  /** API session for the shared clinician account, one login per worker. */
  clinicianApi: TidepoolApi;
}

/** Fixture definitions, spread into the `test.extend` call in base.ts. */
export const testDataFixtureDefinitions: Fixtures<
  TestDataFixtures,
  TestDataWorkerFixtures,
  PlaywrightTestArgs & PlaywrightTestOptions,
  PlaywrightWorkerArgs & PlaywrightWorkerOptions
> = {
  clinicianApi: [
    // eslint-disable-next-line no-empty-pattern
    async ({}, use) => {
      const api = await TidepoolApi.login(env.CLINICIAN_USERNAME, env.CLINICIAN_PASSWORD);
      await use(api);
      await api.dispose();
    },
    { scope: 'worker' },
  ],
  testData: async ({ clinicianApi, browser }, use, testInfo) => {
    const data = new TestData(clinicianApi, browser, testInfo);
    await use(data);
    await data.cleanup();
  },
};
