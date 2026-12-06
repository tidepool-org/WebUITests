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
 * - A server session (`POST /auth/serverlogin`, as the support tool orca-remix uses) can look up,
 *   update (`emailVerified`) and delete any non-clinician user, set a clinic's tier
 *   (`POST /v1/clinics/{id}/tier`) and MRN settings (`PUT /v1/clinics/{id}/settings/mrn`). A
 *   clinician token gets 403 on both clinic settings.
 * - `POST /auth/user` creates a personal account but answers HTTP 500 "Error generating the token"
 *   while the account still has setup steps pending; the account exists all the same.
 * - Clinicians can create clinics (`POST /v1/clinics`, always tier0100) and delete them once
 *   they have no patients.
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

export interface ShorelineUser {
  userid: string;
  username: string;
  emails?: string[];
  roles?: string[];
  emailVerified?: boolean;
  termsAccepted?: string;
}

export interface ClinicInput {
  name: string;
  country?: string;
  preferredBgUnits?: 'mg/dL' | 'mmol/L';
  clinicType?: string;
}

export interface Clinic extends Record<string, unknown> {
  id: string;
  name: string;
  tier: string;
}

export interface MrnSettings {
  required: boolean;
  unique: boolean;
}

/** Shoreline's timestamp format: whole seconds and an explicit offset, no milliseconds. */
const shorelineTimestamp = (date = new Date()) => `${date.toISOString().slice(0, 19)}+00:00`;

const basicAuth = (username: string, password: string) =>
  `Basic ${Buffer.from(`${username}:${password}`).toString('base64')}`;

interface ClinicMembershipRow {
  clinic: { id: string; name: string; tier?: string };
  clinician: { roles: string[] };
}

export class TidepoolApi {
  private constructor(
    private readonly context: APIRequestContext,
    readonly session: ApiSession,
    /** Gets a fresh token; used once when a call is rejected with an unexpected 401. */
    private readonly refreshToken?: () => Promise<string>,
  ) {}

  /** Log in with username and password and return a client bound to that session. */
  static async login(
    username: string,
    password: string,
    baseURL: string = env.BASE_URL,
  ): Promise<TidepoolApi> {
    const context = await playwrightRequest.newContext({ baseURL });
    const userLogin = async () => {
      const response = await context.post('/auth/login', {
        headers: { Authorization: basicAuth(username, password) },
      });
      const token = response.headers()['x-tidepool-session-token'];
      if (!response.ok() || !token) {
        throw new Error(`API login for ${username} failed: HTTP ${response.status()}`);
      }
      const body = (await response.json()) as { userid?: string };
      if (!body.userid) throw new Error(`API login for ${username} returned no userid`);
      return { token, userId: body.userid };
    };
    try {
      const session = await userLogin();
      return new TidepoolApi(context, session, async () => (await userLogin()).token);
    } catch (error) {
      await context.dispose();
      throw error;
    }
  }

  /**
   * Log in as a backend service with the environment's server secret. Refuses production.
   * Use only for test-data setup and teardown.
   */
  static async serverLogin(
    secret: string,
    serverName: string = env.SERVER_NAME,
    baseURL: string = env.BASE_URL,
  ): Promise<TidepoolApi> {
    if (env.IS_PRODUCTION || /\/\/app\.tidepool\.org/.test(baseURL)) {
      throw new Error('Server sessions are never used against production');
    }
    const context = await playwrightRequest.newContext({ baseURL });
    const serverLoginOnce = async () => {
      const response = await context.post('/auth/serverlogin', {
        headers: { 'x-tidepool-server-name': serverName, 'x-tidepool-server-secret': secret },
      });
      const token = response.headers()['x-tidepool-session-token'];
      if (!response.ok() || !token) {
        throw new Error(`Server login failed: HTTP ${response.status()}`);
      }
      return token;
    };
    try {
      const token = await serverLoginOnce();
      return new TidepoolApi(context, { token, userId: serverName }, serverLoginOnce);
    } catch (error) {
      await context.dispose();
      throw error;
    }
  }

  /**
   * Register a personal account (`POST /auth/user`, no session needed). Shoreline answers
   * HTTP 500 "Error generating the token" when the new account still has setup steps pending
   * (unverified email, terms); the account exists in that case too, so both outcomes succeed.
   */
  static async registerAccount(
    email: string,
    password: string,
    baseURL: string = env.BASE_URL,
  ): Promise<void> {
    const context = await playwrightRequest.newContext({ baseURL });
    try {
      const response = await context.post('/auth/user', {
        data: { username: email, emails: [email], password },
      });
      const text = await response.text();
      const pendingSetup = response.status() === 500 && text.includes('Error generating the token');
      if (response.status() !== 201 && !pendingSetup) {
        throw new Error(`POST /auth/user -> HTTP ${response.status()}: ${text.slice(0, 300)}`);
      }
    } finally {
      await context.dispose();
    }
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

  /**
   * Send a request and throw unless the status is one of `expected`. An unexpected 401 gets one
   * retry with a fresh token, since sessions expire during long runs.
   */
  private async call<T>(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    path: string,
    { data, expected = [200] }: { data?: unknown; expected?: number[] } = {},
  ): Promise<{ status: number; body: T }> {
    let response = await this.send(method, path, data);
    if (response.status() === 401 && !expected.includes(401) && this.refreshToken) {
      this.session.token = await this.refreshToken();
      response = await this.send(method, path, data);
    }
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

  /** A user by email or id (`GET /auth/user/{emailOrId}`), or undefined if there is none. */
  async getUser(emailOrId: string): Promise<ShorelineUser | undefined> {
    const { status, body } = await this.call<ShorelineUser>(
      'GET',
      `/auth/user/${encodeURIComponent(emailOrId)}`,
      { expected: [200, 404] },
    );
    return status === 404 ? undefined : body;
  }

  /** Mark a user's email verified. Needs a server session. */
  async markEmailVerified(userId: string): Promise<void> {
    await this.call('PUT', `/auth/user/${userId}`, {
      data: { updates: { emailVerified: true, termsAccepted: shorelineTimestamp() } },
    });
  }

  /** Create or replace a user's profile (`PUT /metadata/{userId}/profile`). */
  async putProfile(userId: string, profile: Record<string, unknown>): Promise<void> {
    await this.call('PUT', `/metadata/${userId}/profile`, { data: profile });
  }

  /** Create a clinic. The logged-in clinician becomes its admin. New clinics are tier0100. */
  async createClinic(input: ClinicInput): Promise<Clinic> {
    const { body } = await this.call<Clinic>('POST', '/v1/clinics', {
      data: { country: 'US', preferredBgUnits: 'mg/dL', clinicType: 'provider_practice', ...input },
    });
    return body;
  }

  async getClinic(clinicId: string): Promise<Clinic | undefined> {
    const { status, body } = await this.call<Clinic>('GET', `/v1/clinics/${clinicId}`, {
      expected: [200, 404],
    });
    return status === 404 ? undefined : body;
  }

  /** Set a clinic's plan tier, e.g. "tier0300". Needs a server session. */
  async setClinicTier(clinicId: string, tier: string): Promise<void> {
    await this.call('POST', `/v1/clinics/${clinicId}/tier`, { data: { tier } });
  }

  /** Set whether a clinic requires and/or enforces unique MRNs. Needs a server session. */
  async setMrnSettings(clinicId: string, settings: MrnSettings): Promise<void> {
    await this.call('PUT', `/v1/clinics/${clinicId}/settings/mrn`, { data: settings });
  }

  /** Delete a clinic. Only allowed for an admin, and only once it has no patients. */
  async deleteClinic(clinicId: string): Promise<void> {
    await this.call('DELETE', `/v1/clinics/${clinicId}`, { expected: [200, 204] });
  }

  /**
   * Delete a user the logged-in user owns or is custodian of, or any non-clinician user with a
   * server session. Deletion of data and links happens asynchronously after the 204.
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
