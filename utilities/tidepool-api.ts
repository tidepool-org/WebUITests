import { APIRequestContext, APIResponse, request as playwrightRequest } from '@playwright/test';
import env from './env';

/**
 * Minimal Tidepool API client for test-data setup and teardown.
 *
 * Built on Playwright's APIRequestContext so every call shows up in traces. Paths follow the
 * TidepoolApi reference (github.com/tidepool-org/TidepoolApi). Errors name the method, path and
 * status, never the session token.
 *
 * Behaviour verified on qa2 on 2026-12-05:
 * - `POST /auth/login` with Basic auth returns a session token in `x-tidepool-session-token`.
 * - Clinic membership grants every clinician (admin or member) custodian/view/upload/note on the
 *   clinic's custodial patients, but those permissions take ~0.5-1 s to propagate after the
 *   patient is created. Calls made before then get 401/403, so create waits for them.
 * - `DELETE /auth/user/{id}` by a custodian deletes the user, its data and its clinic links
 *   (asynchronously; the clinic patient 404s within ~5 s). Clinician accounts can never be
 *   deleted this way.
 * - An upload record without an explicit deduplicator gets HTTP 500.
 */

export interface ApiSession {
  token: string;
  userId: string;
}

export interface ClinicMembership {
  id: string;
  name: string;
  tier?: string;
  roles: string[];
}

export interface CustodialPatientInput {
  fullName: string;
  /** YYYY-MM-DD */
  birthDate: string;
  mrn?: string;
  email?: string;
}

export interface CustodialPatient extends CustodialPatientInput {
  id: string;
  clinicId: string;
}

/** A Tidepool device datum (cbg, smbg, basal, bolus, ...). See the TidepoolApi data models. */
export type Datum = Record<string, unknown> & { type: string; time: string };

export type Permission = 'custodian' | 'view' | 'upload' | 'note';

const UPLOAD_CHUNK_SIZE = 1000;
const CLIENT_NAME = 'org.tidepool.webuitests';
const CLIENT_VERSION = '0.1.0';

const sleep = (ms: number) =>
  new Promise<void>(resolve => {
    setTimeout(resolve, ms);
  });

/** Upload-record device tags implied by the datum types being uploaded. */
function deviceTagsFor(datums: Datum[]): string[] {
  const types = new Set(datums.map(d => d.type));
  const tags = new Set<string>();
  if (types.has('cbg')) tags.add('cgm');
  if (types.has('smbg')) tags.add('bgm');
  if (['basal', 'bolus', 'wizard', 'pumpSettings'].some(t => types.has(t)))
    tags.add('insulin-pump');
  return tags.size ? [...tags] : ['cgm'];
}

interface ClinicMembershipRow {
  clinic: { id: string; name: string; tier?: string };
  clinician: { roles: string[] };
}

export class TidepoolApi {
  private constructor(
    private readonly context: APIRequestContext,
    readonly session: ApiSession,
  ) {}

  /** Log in with username and password and return a client bound to that session. */
  static async login(
    username: string,
    password: string,
    baseURL: string = env.BASE_URL,
  ): Promise<TidepoolApi> {
    const context = await playwrightRequest.newContext({ baseURL });
    const response = await context.post('/auth/login', {
      headers: {
        Authorization: `Basic ${Buffer.from(`${username}:${password}`).toString('base64')}`,
      },
    });
    const token = response.headers()['x-tidepool-session-token'];
    if (!response.ok() || !token) {
      await context.dispose();
      throw new Error(`API login for ${username} failed: HTTP ${response.status()}`);
    }
    const body = (await response.json()) as { userid?: string };
    if (!body.userid) {
      await context.dispose();
      throw new Error(`API login for ${username} returned no userid`);
    }
    return new TidepoolApi(context, { token, userId: body.userid });
  }

  async dispose(): Promise<void> {
    await this.context.dispose();
  }

  get userId(): string {
    return this.session.userId;
  }

  private async send(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    path: string,
    data?: unknown,
  ): Promise<APIResponse> {
    return this.context.fetch(path, {
      method,
      headers: { 'x-tidepool-session-token': this.session.token },
      data,
    });
  }

  /** Send a request and throw a TidepoolApiError unless the status is one of `expected`. */
  private async call<T>(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    path: string,
    { data, expected = [200] }: { data?: unknown; expected?: number[] } = {},
  ): Promise<{ status: number; body: T }> {
    const response = await this.send(method, path, data);
    const text = await response.text();
    if (!expected.includes(response.status())) {
      throw new Error(`${method} ${path} -> HTTP ${response.status()}: ${text.slice(0, 500)}`);
    }
    let body: unknown = text;
    try {
      body = text ? JSON.parse(text) : undefined;
    } catch {
      // Not JSON; return the raw text.
    }
    return { status: response.status(), body: body as T };
  }

  /** Every clinic the logged-in clinician belongs to, with their roles in it. */
  async listClinics(): Promise<ClinicMembership[]> {
    const clinics: ClinicMembership[] = [];
    const limit = 100;
    // The service caps the page size, so keep paging until a page comes back empty.
    for (let offset = 0; ; offset += limit) {
      const { body } = await this.call<ClinicMembershipRow[]>(
        'GET',
        `/v1/clinicians/${this.userId}/clinics?limit=${limit}&offset=${offset}`,
      );
      if (!body?.length) break;
      clinics.push(
        ...body.map(row => ({
          id: row.clinic.id,
          name: row.clinic.name,
          tier: row.clinic.tier,
          roles: row.clinician.roles,
        })),
      );
    }
    return clinics;
  }

  /**
   * Create a custodial patient in a clinic, then wait until the clinician's permissions on it
   * have propagated so it can be uploaded to and deleted straight away.
   */
  async createCustodialPatient(
    clinicId: string,
    input: CustodialPatientInput,
  ): Promise<CustodialPatient> {
    const { body } = await this.call<{ id: string }>('POST', `/v1/clinics/${clinicId}/patients`, {
      data: input,
    });
    await this.waitForPermissions(body.id, ['custodian', 'upload']);
    return { ...input, id: body.id, clinicId };
  }

  /** The clinic's record of a patient, or undefined if the clinic has no such patient (404). */
  async getClinicPatient(
    clinicId: string,
    patientId: string,
  ): Promise<Record<string, unknown> | undefined> {
    const { status, body } = await this.call<Record<string, unknown>>(
      'GET',
      `/v1/clinics/${clinicId}/patients/${patientId}`,
      { expected: [200, 404] },
    );
    return status === 404 ? undefined : body;
  }

  /** The logged-in user's permissions on another user, or {} if they have none. */
  async getPermissions(targetUserId: string): Promise<Partial<Record<Permission, object>>> {
    const { status, body } = await this.call<Partial<Record<Permission, object>>>(
      'GET',
      `/access/${targetUserId}/${this.userId}`,
      { expected: [200, 401, 404] },
    );
    return status === 200 && body ? body : {};
  }

  /** Poll until the logged-in user holds every permission in `needed` on `targetUserId`. */
  async waitForPermissions(
    targetUserId: string,
    needed: Permission[],
    timeoutMs = 15_000,
  ): Promise<void> {
    const deadline = Date.now() + timeoutMs;
    let held: Partial<Record<Permission, object>> = {};
    while (Date.now() < deadline) {
      const current = await this.getPermissions(targetUserId);
      if (needed.every(p => p in current)) return;
      held = current;
      await sleep(250);
    }
    throw new Error(
      `Permissions [${needed.join(', ')}] on user ${targetUserId} did not propagate within ` +
        `${timeoutMs} ms (held: [${Object.keys(held).join(', ')}])`,
    );
  }

  /**
   * Upload device data to a user as one closed data set: create the upload record, post the
   * datums in chunks of 1000, then close it. Datums without a deviceId get the data set's.
   * @returns The data set id.
   */
  async uploadData(
    userId: string,
    datums: Datum[],
    uploadRecord: Record<string, unknown> = {},
  ): Promise<string> {
    const deviceId = `webuitests-${Date.now()}`;
    const now = new Date();
    const deviceTime = now.toISOString().slice(0, 19);
    const record = {
      type: 'upload',
      client: { name: CLIENT_NAME, version: CLIENT_VERSION },
      computerTime: deviceTime,
      deviceTime,
      time: now.toISOString(),
      timezone: 'UTC',
      timezoneOffset: 0,
      conversionOffset: 0,
      timeProcessing: 'utc-bootstrapping',
      version: CLIENT_VERSION,
      deviceTags: deviceTagsFor(datums),
      deviceManufacturers: ['Tidepool'],
      deviceModel: 'WebUITests synthetic',
      deviceSerialNumber: 'webuitests',
      deviceId,
      // Required: without an explicit deduplicator the data service answers HTTP 500.
      deduplicator: { name: 'org.tidepool.deduplicator.dataset.delete.origin' },
      ...uploadRecord,
    };
    const { body } = await this.call<{ data?: { id?: string; uploadId?: string } }>(
      'POST',
      `/v1/users/${userId}/datasets`,
      { data: record, expected: [201] },
    );
    const dataSetId = body?.data?.id ?? body?.data?.uploadId;
    if (!dataSetId) throw new Error(`Creating a data set for ${userId} returned no id`);

    const withDevice = datums.map(d => ({ deviceId: record.deviceId, ...d }));
    for (let i = 0; i < withDevice.length; i += UPLOAD_CHUNK_SIZE) {
      await this.call('POST', `/v1/datasets/${dataSetId}/data`, {
        data: withDevice.slice(i, i + UPLOAD_CHUNK_SIZE),
      });
    }
    await this.call('PUT', `/v1/datasets/${dataSetId}`, { data: { dataState: 'closed' } });
    return dataSetId;
  }

  /**
   * Delete a user the logged-in user owns or is custodian of. Deletion of data and links
   * happens asynchronously after the 204.
   */
  async deleteUser(userId: string): Promise<void> {
    await this.call('DELETE', `/auth/user/${userId}`, { expected: [204] });
  }

  /** Poll until the clinic no longer lists the patient. */
  async waitForPatientRemoved(clinicId: string, patientId: string, timeoutMs = 30_000) {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      if (!(await this.getClinicPatient(clinicId, patientId))) return;
      await sleep(1000);
    }
    throw new Error(
      `Patient ${patientId} was still in clinic ${clinicId} ${timeoutMs} ms after deletion`,
    );
  }
}
