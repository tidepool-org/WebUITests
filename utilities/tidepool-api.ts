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
 *
 * Verified on qa2 on 2026-12-06:
 * - A custodial patient created with an email has a pending signup confirmation, which a server
 *   session can read (`GET /confirm/signup/{userId}`). Accepting it with a password and the
 *   patient's birthday (`PUT /confirm/accept/signup/{key}`, no session) is the claim: the account
 *   loses the custodial role, is verified, and the clinic keeps view, upload and note. That is the
 *   same state as an account claimed through the emailed link.
 * - Accounts registered through the API still have to accept the terms once in the browser
 *   (a Keycloak required action) before `POST /auth/login` works; until then it answers 401.
 * - Deleting a user (`DELETE /auth/user/{id}`, and `DELETE /v1/users/{id}` as orca-remix does)
 *   removes the login and the clinic links, but not the data shares the user granted, nor its
 *   profile: the people it shared with still list it, 25 minutes later. So remove shares first.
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

/** A data set as `GET /v1/users/{id}/data_sets` lists it. */
export interface DataSet extends Record<string, unknown> {
  id?: string;
  uploadId?: string;
  dataState?: string;
  state?: string;
  client?: { name?: string; version?: string; private?: Record<string, unknown> };
}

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
  state?: string;
  city?: string;
  address?: string;
  postalCode?: string;
  website?: string;
  preferredBgUnits?: 'mg/dL' | 'mmol/L';
  clinicType?: string;
}

export interface ClinicianRecord {
  id?: string;
  inviteId?: string;
  email: string;
  name?: string;
  roles: string[];
}

export interface ClinicianInvite {
  key: string;
  clinicId: string;
  email: string;
  status?: string;
}

export interface CareTeamInvite {
  key: string;
  email: string;
  creatorId: string;
  status?: string;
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
    { roles, baseURL = env.BASE_URL }: { roles?: string[]; baseURL?: string } = {},
  ): Promise<void> {
    const context = await playwrightRequest.newContext({ baseURL });
    try {
      const response = await context.post('/auth/user', {
        data: { username: email, emails: [email], password, ...(roles ? { roles } : {}) },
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

  /**
   * Claim a custodial account: accept its pending signup with a password and the birthday the
   * clinic recorded (YYYY-MM-DD). No session needed; the key comes from `getPendingSignup`.
   */
  static async acceptCustodialSignup(
    key: string,
    password: string,
    birthday: string,
    baseURL: string = env.BASE_URL,
  ): Promise<void> {
    const context = await playwrightRequest.newContext({ baseURL });
    try {
      const response = await context.put(`/confirm/accept/signup/${key}`, {
        data: { password, birthday },
      });
      if (!response.ok()) {
        const text = await response.text();
        throw new Error(
          `Claiming the account failed: HTTP ${response.status()}: ${text.slice(0, 300)}`,
        );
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

  /** The user's data sets (upload records), newest first. */
  async listDataSets(userId: string): Promise<DataSet[]> {
    const { body } = await this.call<DataSet[]>('GET', `/v1/users/${userId}/data_sets?size=1000`);
    return body ?? [];
  }

  /** All of the user's data with `time` from `startDate` to `endDate` (ISO 8601). */
  async getData(userId: string, startDate: string, endDate: string): Promise<Datum[]> {
    const query = new URLSearchParams({ startDate, endDate });
    const { body } = await this.call<Datum[]>('GET', `/data/${userId}?${query}`);
    return body ?? [];
  }

  /** Delete a data set and all of its data. */
  async deleteDataSet(dataSetId: string): Promise<void> {
    await this.call('DELETE', `/v1/datasets/${dataSetId}`, { expected: [200, 204] });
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

  /** Replace a user's roles, e.g. ["clinician"]. Needs a server session. */
  async setRoles(userId: string, roles: string[]): Promise<void> {
    await this.call('PUT', `/auth/user/${userId}`, { data: { updates: { roles } } });
  }

  /** Set a user's password. Needs a server session. */
  async setPassword(userId: string, password: string): Promise<void> {
    await this.call('PUT', `/auth/user/${userId}`, { data: { updates: { password } } });
  }

  /** A user's profile, or undefined if it has none yet. */
  async getProfile(userId: string): Promise<Record<string, unknown> | undefined> {
    const { status, body } = await this.call<Record<string, unknown>>(
      'GET',
      `/metadata/${userId}/profile`,
      { expected: [200, 404] },
    );
    return status === 404 ? undefined : body;
  }

  /** The clinic's patients whose name, email or MRN matches `search` (first 100). */
  async searchClinicPatients(
    clinicId: string,
    search: string,
  ): Promise<(CustodialPatient & { permissions?: Record<string, object> })[]> {
    const { body } = await this.call<{ data?: CustodialPatient[] }>(
      'GET',
      `/v1/clinics/${clinicId}/patients?search=${encodeURIComponent(search)}&limit=100`,
    );
    return body?.data ?? [];
  }

  /** The clinic's clinicians and the clinicians it has invited. */
  async listClinicians(clinicId: string): Promise<ClinicianRecord[]> {
    const { body } = await this.call<ClinicianRecord[]>(
      'GET',
      `/v1/clinics/${clinicId}/clinicians?limit=100`,
    );
    return body ?? [];
  }

  /** Invite a clinician to a clinic, e.g. with roles ["CLINIC_MEMBER"]. Admins only. */
  async inviteClinician(clinicId: string, email: string, roles: string[]): Promise<void> {
    await this.call('POST', `/v1/clinics/${clinicId}/invites/clinicians`, {
      data: { email, roles },
    });
  }

  /** The logged-in clinician's pending clinic invites. */
  async listClinicianInvites(): Promise<ClinicianInvite[]> {
    const { status, body } = await this.call<ClinicianInvite[]>(
      'GET',
      `/v1/clinicians/${this.userId}/invites`,
      { expected: [200, 404] },
    );
    return status === 404 ? [] : (body ?? []);
  }

  /** Accept a clinic invite as the logged-in clinician. */
  async acceptClinicianInvite(inviteId: string): Promise<void> {
    await this.call('PUT', `/v1/clinicians/${this.userId}/invites/${inviteId}`);
  }

  /** A user's pending signup confirmation (its `key` claims a custodial account). Server only. */
  async getPendingSignup(userId: string): Promise<{ key: string; clinicId?: string } | undefined> {
    const { status, body } = await this.call<{ key: string; clinicId?: string }>(
      'GET',
      `/confirm/signup/${userId}`,
      { expected: [200, 404] },
    );
    return status === 404 ? undefined : body;
  }

  /** Invite someone to the logged-in user's care team, e.g. `{ view: {}, note: {} }`. */
  async inviteToCareTeam(email: string, permissions: Partial<Record<Permission, object>>) {
    await this.call('POST', `/confirm/send/invite/${this.userId}`, {
      data: { email, permissions },
    });
  }

  /** Care-team invites the logged-in user has received and not yet answered. */
  async listReceivedInvites(): Promise<CareTeamInvite[]> {
    const { status, body } = await this.call<CareTeamInvite[]>(
      'GET',
      `/confirm/invitations/${this.userId}`,
      { expected: [200, 404] },
    );
    return status === 404 ? [] : (body ?? []);
  }

  /** Accept a care-team invite as the logged-in user. */
  async acceptCareTeamInvite(invite: CareTeamInvite): Promise<void> {
    await this.call('PUT', `/confirm/accept/invite/${this.userId}/${invite.creatorId}`, {
      data: { key: invite.key },
    });
  }

  /** Share the logged-in user's data with a clinic through the clinic's share code. */
  async shareWithClinic(shareCode: string, permissions: Partial<Record<Permission, object>>) {
    await this.call('POST', `/confirm/send/invite/${this.userId}/clinic`, {
      data: { shareCode, permissions },
    });
  }

  /** Pending requests from patients to share their data with a clinic. */
  async listPatientInvites(clinicId: string): Promise<CareTeamInvite[]> {
    const { status, body } = await this.call<CareTeamInvite[]>(
      'GET',
      `/v1/clinics/${clinicId}/invites/patients`,
      { expected: [200, 404] },
    );
    return status === 404 ? [] : (body ?? []);
  }

  /** Accept a patient's request to share their data with a clinic. Clinic members. */
  async acceptPatientInvite(clinicId: string, inviteKey: string): Promise<void> {
    await this.call('PUT', `/v1/clinics/${clinicId}/invites/patients/${inviteKey}`);
  }

  /** Everyone with access to `userId`, and their permissions. */
  async listAccess(userId: string): Promise<Record<string, Partial<Record<Permission, object>>>> {
    const { body } = await this.call<Record<string, Partial<Record<Permission, object>>>>(
      'GET',
      `/access/${userId}`,
    );
    return body ?? {};
  }

  /** Everyone `userId` has access to, and the permissions they hold. */
  async listGroups(userId: string): Promise<Record<string, Partial<Record<Permission, object>>>> {
    const { body } = await this.call<Record<string, Partial<Record<Permission, object>>>>(
      'GET',
      `/access/groups/${userId}`,
    );
    return body ?? {};
  }

  /** Remove every permission `granteeId` holds on `ownerId`'s data (gatekeeper, empty body). */
  async revokeAccess(ownerId: string, granteeId: string): Promise<void> {
    await this.call('POST', `/access/${ownerId}/${granteeId}`, { data: {} });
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
