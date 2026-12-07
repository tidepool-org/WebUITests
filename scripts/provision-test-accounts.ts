/**
 * Create, or repair, the static test accounts and clinic workspaces on the QA environments, and
 * write each environment's logins to .env as <ENV>_<ROLE>_USERNAME and <ENV>_<ROLE>_PASSWORD.
 *
 *   npm run provision-accounts              # qa1 to qa5
 *   npm run provision-accounts -- qa2 qa3   # only these
 *
 * Needs <ENV>_SERVER_SECRET in .env for each environment; one without it is skipped.
 *
 * Safe to re-run: it reuses what already exists. Each role has one password in every environment
 * (some environments share accounts; see passwordFor). The password is written to .env before an
 * account is created or changed, so a failure part-way never leaves an account nobody can sign in
 * to. Passwords are never printed.
 *
 * What it sets up in each environment:
 * - CLINICIAN: clinician, admin of "Admin Clinic (Base|Essential|Professional|Enterprise)" and a
 *   member of the four "Member Clinic (...)" workspaces. Each clinic's plan matches its name.
 * - CLINIC_OWNER: clinician, admin of the four Member clinics. Only here so the main clinician can
 *   be a member somewhere; no test signs in as it.
 * - PERSONAL: a personal account with a profile and the synthetic device data in
 *   utilities/seed-data.ts. Any other data set on it is deleted, and an older version of the seed
 *   is replaced, so the specs that read its numbers see only that data.
 * - CLAIMED: added to Admin Clinic (Base) as the custodial patient "Claimed Patient", then claimed,
 *   then shared with SHARED (view and notes).
 * - SHARED: an account with no diabetes profile that the claimed account shares its data with.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { chromium, type Browser } from '@playwright/test';
import { URL_MAP } from '../utilities/env';
import firstSignIn from '../utilities/first-sign-in';
import { SEED_CLIENT_NAME, TANDEM_SEED } from '../utilities/seed-data';
import { TidepoolApi, type DataSet } from '../utilities/tidepool-api';

const ENV_FILE = path.resolve(__dirname, '..', '.env');
const ENV_HEADER = '# Static test accounts, written by scripts/provision-test-accounts.ts';
const QA_ENVS = ['qa1', 'qa2', 'qa3', 'qa4', 'qa5'] as const;
type QaEnv = (typeof QA_ENVS)[number];

interface AccountSpec {
  email: string;
  roles?: string[];
  profile?: Record<string, unknown>;
}

const ACCOUNTS = {
  CLINICIAN: {
    email: 'webuiautomation+uiauto-clinicadmin@tidepool.org',
    roles: ['clinician'],
    profile: { fullName: 'Auto-Clinician', clinic: { role: 'clinic_manager' } },
  },
  CLINIC_OWNER: {
    email: 'webuiautomation+uiauto-clinicowner@tidepool.org',
    roles: ['clinician'],
    profile: { fullName: 'Auto-Clinic Owner', clinic: { role: 'clinic_manager' } },
  },
  PERSONAL: {
    email: 'webuiautomation+uiauto-personal@tidepool.org',
    profile: {
      fullName: 'Personal Patient',
      patient: { birthday: '2000-01-01', diagnosisDate: '2010-01-01', diagnosisType: 'type1' },
    },
  },
  SHARED: {
    email: 'webuiautomation+uiauto-sharedmember@tidepool.org',
    profile: { fullName: 'Shared Member' },
  },
  CLAIMED: { email: 'webuiautomation+uiauto-claimed@tidepool.org' },
} satisfies Record<string, AccountSpec>;
type Role = keyof typeof ACCOUNTS;

const CLAIMED_PATIENT = { fullName: 'Claimed Patient', birthDate: '2000-01-01', mrn: '12344' };

const PLANS = [
  { plan: 'Base', tier: 'tier0100' },
  { plan: 'Essential', tier: 'tier0200' },
  { plan: 'Professional', tier: 'tier0300' },
  { plan: 'Enterprise', tier: 'tier0400' },
];

const CLINIC_DETAILS = {
  country: 'US',
  state: 'CA',
  city: 'Test City',
  address: '123 Test Street',
  postalCode: '12345',
  clinicType: 'provider_practice',
  preferredBgUnits: 'mg/dL' as const,
};

// ---------- .env ----------

const readEnvFile = () => (fs.existsSync(ENV_FILE) ? fs.readFileSync(ENV_FILE, 'utf8') : '');

function getEnvValue(key: string): string | undefined {
  const match = new RegExp(`^${key}=(.*)$`, 'm').exec(readEnvFile());
  return match ? match[1].trim().replace(/^(['"])(.*)\1$/, '$2') : undefined;
}

function setEnvValue(key: string, value: string): void {
  let text = readEnvFile();
  const line = `${key}=${value}`;
  const existing = new RegExp(`^${key}=.*$`, 'm');
  if (existing.test(text)) {
    text = text.replace(existing, () => line);
  } else {
    if (!text.includes(ENV_HEADER)) {
      text += `${text && !text.endsWith('\n') ? '\n' : ''}\n${ENV_HEADER}\n`;
    }
    text += `${line}\n`;
  }
  fs.writeFileSync(ENV_FILE, text, { mode: 0o600 });
}

// ---------- helpers ----------

const newPassword = () => `${crypto.randomBytes(18).toString('base64url')}Aa1!`;

async function poll<T>(get: () => Promise<T | undefined>, what: string, timeoutMs = 30_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const value = await get();
    if (value) return value;
    await new Promise(resolve => {
      setTimeout(resolve, 1000);
    });
  }
  throw new Error(`Timed out after ${timeoutMs} ms waiting for ${what}`);
}

interface EnvContext {
  name: QaEnv;
  baseURL: string;
  server: TidepoolApi;
  browser: Browser;
  log: (message: string) => void;
}

/**
 * The password for a role. Each role uses one password in every environment, because some
 * environments share their accounts (on 2026-12-06 qa2 and qa3 did: same users, separate clinics,
 * profiles and shares), and a password per environment would make each run undo the other's.
 * It is the first password .env holds for this account, or a new one, and it is written to this
 * environment's keys before anything is created.
 */
function passwordFor(ctx: EnvContext, role: Role): string {
  const { email } = ACCOUNTS[role];
  const saved = QA_ENVS.map(e => `${e.toUpperCase()}_${role}`)
    .filter(prefix => getEnvValue(`${prefix}_USERNAME`) === email)
    .map(prefix => getEnvValue(`${prefix}_PASSWORD`))
    .find(Boolean);
  const password = saved ?? newPassword();
  const own = `${ctx.name.toUpperCase()}_${role}`;
  setEnvValue(`${own}_USERNAME`, email);
  setEnvValue(`${own}_PASSWORD`, password);
  return password;
}

async function canLogIn(ctx: EnvContext, email: string, password: string): Promise<boolean> {
  try {
    await (await TidepoolApi.login(email, password, ctx.baseURL)).dispose();
    return true;
  } catch {
    return false;
  }
}

/** Log in through the API, completing the one-time terms step in a browser if needed. */
async function signIn(ctx: EnvContext, email: string, password: string): Promise<TidepoolApi> {
  try {
    return await TidepoolApi.login(email, password, ctx.baseURL);
  } catch {
    const { context } = await firstSignIn(ctx.browser, ctx.baseURL, email, password);
    await context.close();
    ctx.log(`  ${email}: accepted the terms`);
    return TidepoolApi.login(email, password, ctx.baseURL);
  }
}

/**
 * Give an existing account the role's password. Logging in fails both for a different password
 * and for an account that hasn't accepted the terms yet; setting the same password again is
 * harmless in the second case.
 */
async function ensurePassword(ctx: EnvContext, role: Role, userId: string, password: string) {
  const { email } = ACCOUNTS[role];
  if (await canLogIn(ctx, email, password)) return;
  await ctx.server.setPassword(userId, password);
  ctx.log(`  ${role}: ${email} already existed; set its password`);
}

// ---------- accounts ----------

async function ensureAccount(ctx: EnvContext, role: Exclude<Role, 'CLAIMED'>) {
  const spec: AccountSpec = ACCOUNTS[role];
  const password = passwordFor(ctx, role);
  let user = await ctx.server.getUser(spec.email);
  if (!user) {
    await TidepoolApi.registerAccount(spec.email, password, {
      roles: spec.roles,
      baseURL: ctx.baseURL,
    });
    user = await poll(() => ctx.server.getUser(spec.email), `${spec.email} to exist`);
    ctx.log(`  ${role}: created ${spec.email}`);
  } else {
    await ensurePassword(ctx, role, user.userid, password);
  }
  if (spec.roles && !spec.roles.every(r => user.roles?.includes(r))) {
    await ctx.server.setRoles(user.userid, spec.roles);
    ctx.log(`  ${role}: set roles ${spec.roles.join(', ')}`);
  }
  if (!user.emailVerified) await ctx.server.markEmailVerified(user.userid);

  const api = await signIn(ctx, spec.email, password);
  if (spec.profile && !(await api.getProfile(user.userid))) {
    await api.putProfile(user.userid, spec.profile);
    ctx.log(`  ${role}: added profile`);
  }
  return api;
}

/**
 * The claimed account: added to `clinicId` as a custodial patient and claimed. Where the account
 * already exists because another environment shares this one's accounts, it is added to this
 * environment's clinic through the clinic's share code instead.
 */
async function ensureClaimed(ctx: EnvContext, clinician: TidepoolApi, clinicId: string) {
  const { email } = ACCOUNTS.CLAIMED;
  const password = passwordFor(ctx, 'CLAIMED');
  let user = await ctx.server.getUser(email);
  if (!user) {
    await clinician.createCustodialPatient(clinicId, { ...CLAIMED_PATIENT, email });
    user = await poll(() => ctx.server.getUser(email), `${email} to exist`);
    ctx.log(`  CLAIMED: added "${CLAIMED_PATIENT.fullName}" to Admin Clinic (Base)`);
  }
  if (user.roles?.includes('custodial_account')) {
    // The clinic service creates the signup asynchronously; on qa4 it took over 30 s.
    const signup = await poll(
      () => ctx.server.getPendingSignup(user.userid),
      `the claim signup for ${email}`,
      180_000,
    );
    await TidepoolApi.acceptCustodialSignup(
      signup.key,
      password,
      CLAIMED_PATIENT.birthDate,
      ctx.baseURL,
    );
    ctx.log(`  CLAIMED: claimed ${email}`);
  } else {
    await ensurePassword(ctx, 'CLAIMED', user.userid, password);
  }
  const claimed = await signIn(ctx, email, password);

  if (!(await claimed.getProfile(claimed.userId))) {
    await claimed.putProfile(claimed.userId, {
      fullName: CLAIMED_PATIENT.fullName,
      patient: { birthday: CLAIMED_PATIENT.birthDate },
    });
    ctx.log('  CLAIMED: added profile');
  }
  if (!(await clinician.getClinicPatient(clinicId, claimed.userId))) {
    const clinic = await clinician.getClinic(clinicId);
    await claimed.shareWithClinic(String(clinic?.shareCode), { view: {}, note: {}, upload: {} });
    const invite = await poll(
      async () =>
        (await clinician.listPatientInvites(clinicId)).find(i => i.creatorId === claimed.userId),
      'the request from CLAIMED to share with Admin Clinic (Base)',
    );
    await clinician.acceptPatientInvite(clinicId, invite.key);
    ctx.log('  CLAIMED: shared its data with Admin Clinic (Base) through the share code');
  }
  return claimed;
}

// ---------- clinics ----------

async function ensureClinic(ctx: EnvContext, admin: TidepoolApi, name: string, tier: string) {
  const mine = (await admin.listClinics()).filter(
    c => c.name === name && c.roles.includes('CLINIC_ADMIN'),
  );
  if (mine.length > 1) {
    throw new Error(`${name}: the admin has ${mine.length} clinics with this name; expected one`);
  }
  let id = mine[0]?.id;
  let currentTier = mine[0]?.tier;
  if (!id) {
    const clinic = await admin.createClinic({ name, ...CLINIC_DETAILS });
    id = clinic.id;
    currentTier = clinic.tier;
    ctx.log(`  created "${name}"`);
  }
  if (currentTier !== tier) {
    await ctx.server.setClinicTier(id, tier);
    ctx.log(`  "${name}": plan ${currentTier} -> ${tier}`);
  }
  return id;
}

async function ensureMember(
  ctx: EnvContext,
  owner: TidepoolApi,
  member: TidepoolApi,
  clinicId: string,
  name: string,
) {
  if ((await member.listClinics()).some(c => c.id === clinicId)) return;
  const findInvite = async () =>
    (await member.listClinicianInvites()).find(invite => invite.clinicId === clinicId);
  let invite = await findInvite();
  if (!invite) {
    await owner.inviteClinician(clinicId, ACCOUNTS.CLINICIAN.email, ['CLINIC_MEMBER']);
    invite = await poll(findInvite, `the invite to "${name}"`);
  }
  await member.acceptClinicianInvite(invite.key);
  ctx.log(`  CLINICIAN joined "${name}" as a member`);
}

async function ensureShared(ctx: EnvContext, claimed: TidepoolApi, shared: TidepoolApi) {
  const access = await ctx.server.listAccess(claimed.userId);
  if (access[shared.userId]?.view) return;
  const findInvite = async () =>
    (await shared.listReceivedInvites()).find(invite => invite.creatorId === claimed.userId);
  let invite = await findInvite();
  if (!invite) {
    await claimed.inviteToCareTeam(ACCOUNTS.SHARED.email, { view: {}, note: {} });
    invite = await poll(findInvite, 'the care-team invite from CLAIMED to SHARED');
  }
  await shared.acceptCareTeamInvite(invite);
  ctx.log('  CLAIMED shared its data with SHARED (view, notes)');
}

/**
 * Remove shares the shared member still holds to accounts that no longer exist. Tests share
 * throwaway claimed accounts with it and remove the share at teardown; this catches any left by a
 * run that stopped before teardown, since deleting an account leaves its shares in place.
 */
async function pruneDeletedShares(ctx: EnvContext, shared: TidepoolApi) {
  const groups = Object.keys(await ctx.server.listGroups(shared.userId));
  let removed = 0;
  for (const ownerId of groups.filter(id => id !== shared.userId)) {
    if (!(await ctx.server.getUser(ownerId))) {
      await ctx.server.revokeAccess(ownerId, shared.userId);
      removed += 1;
    }
  }
  if (removed) ctx.log(`  SHARED: removed access to ${removed} deleted account(s)`);
}

// ---------- main ----------

// ---------- personal account data ----------

/**
 * Give the personal account the current seed data set and no other data. Neither listing a data
 * set nor fetching it says whether it was closed, so a seed data set only counts as current once
 * it holds every record; one cut short by a failed run is replaced.
 */
async function ensureSeedData(ctx: EnvContext, personal: TidepoolApi) {
  const seed = TANDEM_SEED;
  const sets = await personal.listDataSets(personal.userId);
  const candidate = sets.find(
    set =>
      set.client?.name === SEED_CLIENT_NAME &&
      set.client?.version === seed.version &&
      set.client?.private?.dataset === seed.name,
  );
  let keep: DataSet | undefined;
  if (candidate) {
    const margin = 60_000;
    const stored = await personal.getData(
      personal.userId,
      new Date(Date.parse(seed.range.start) - margin).toISOString(),
      new Date(Date.parse(seed.range.end) + margin).toISOString(),
    );
    const records = stored.filter(
      d => d.uploadId === candidate.uploadId && d.type !== 'upload',
    ).length;
    if (records === seed.datums.length) keep = candidate;
    else
      ctx.log(
        `  PERSONAL: ${seed.name} ${seed.version} holds ${records} of ${seed.datums.length} records`,
      );
  }
  for (const set of sets.filter(s => s !== keep)) {
    const id = set.uploadId ?? set.id;
    if (!id) throw new Error(`A data set on PERSONAL has no id: ${JSON.stringify(set)}`);
    await personal.deleteDataSet(id);
    ctx.log(`  PERSONAL: deleted data set ${id} (${set.client?.name} ${set.client?.version})`);
  }
  if (keep) return;
  const id = await personal.uploadData(personal.userId, seed.datums, seed.uploadRecord);
  ctx.log(
    `  PERSONAL: uploaded ${seed.name} ${seed.version} (${seed.datums.length} records) as ${id}`,
  );
}

async function provision(name: QaEnv, browser: Browser) {
  const log = (message: string) => console.log(`[${name}] ${message}`);
  const secret = getEnvValue(`${name.toUpperCase()}_SERVER_SECRET`);
  if (!secret) {
    log(`skipped: no ${name.toUpperCase()}_SERVER_SECRET in .env`);
    return;
  }
  const baseURL = URL_MAP[name];
  const server = await TidepoolApi.serverLogin(secret, undefined, baseURL);
  const ctx: EnvContext = { name, baseURL, server, browser, log };
  const sessions: TidepoolApi[] = [server];
  try {
    log('accounts');
    const clinician = await ensureAccount(ctx, 'CLINICIAN');
    const owner = await ensureAccount(ctx, 'CLINIC_OWNER');
    const personal = await ensureAccount(ctx, 'PERSONAL');
    const shared = await ensureAccount(ctx, 'SHARED');
    sessions.push(clinician, owner, personal, shared);

    log('personal account data');
    await ensureSeedData(ctx, personal);

    log('workspaces');
    const adminClinics: Record<string, string> = {};
    for (const { plan, tier } of PLANS) {
      adminClinics[plan] = await ensureClinic(ctx, clinician, `Admin Clinic (${plan})`, tier);
      const memberName = `Member Clinic (${plan})`;
      const memberId = await ensureClinic(ctx, owner, memberName, tier);
      await ensureMember(ctx, owner, clinician, memberId, memberName);
    }

    log('claimed account');
    const claimed = await ensureClaimed(ctx, clinician, adminClinics.Base);
    sessions.push(claimed);
    await ensureShared(ctx, claimed, shared);
    await pruneDeletedShares(ctx, shared);

    const clinics = await clinician.listClinics();
    const summary = clinics
      .filter(c => /^(Admin|Member) Clinic \(/.test(c.name))
      .map(c => `${c.name} ${c.tier} ${c.roles.join('/')}`)
      .sort();
    log(`done. CLINICIAN workspaces: ${summary.join('; ')}`);
  } finally {
    await Promise.all(sessions.map(s => s.dispose()));
  }
}

async function main() {
  const requested = process.argv.slice(2);
  const unknown = requested.filter(e => !(QA_ENVS as readonly string[]).includes(e));
  if (unknown.length) throw new Error(`Unknown environment(s): ${unknown.join(', ')}`);
  const envs = (requested.length ? requested : QA_ENVS) as QaEnv[];

  const browser = await chromium.launch();
  const failed: string[] = [];
  try {
    for (const name of envs) {
      try {
        await provision(name, browser);
      } catch (error) {
        failed.push(name);
        console.error(`[${name}] FAILED: ${(error as Error).message}`);
      }
    }
  } finally {
    await browser.close();
  }
  console.log(`\nLogins are in ${ENV_FILE} as <ENV>_<ROLE>_USERNAME / _PASSWORD.`);
  if (failed.length) {
    throw new Error(
      `Failed: ${failed.join(', ')}. Fix the cause and re-run; finished steps are kept.`,
    );
  }
}

main().catch(error => {
  console.error((error as Error).message);
  process.exitCode = 1;
});
