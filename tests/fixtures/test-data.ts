import type {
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
import {
  TidepoolApi,
  type ClinicMembership,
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
 */

/** Prefix for the names of patients this fixture creates, so leftovers are easy to find. */
export const TEST_PATIENT_PREFIX = 'Autotest';

interface TrackedPatient {
  clinicId: string;
  patientId: string;
  label: string;
}

const workspaceKey = (name: string) => name.replace(/[^a-zA-Z0-9]/g, '');

export class TestData {
  private readonly patients = new Map<string, TrackedPatient>();

  private clinics?: ClinicMembership[];

  constructor(
    readonly api: TidepoolApi,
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
   * Delete every tracked patient that still exists. Runs at fixture teardown. Throws an
   * aggregated error naming any patient that could not be removed, after trying all of them.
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
  testData: async ({ clinicianApi }, use, testInfo) => {
    const data = new TestData(clinicianApi, testInfo);
    await use(data);
    await data.cleanup();
  },
};
