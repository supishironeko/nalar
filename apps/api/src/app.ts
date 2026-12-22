import {
  API_ENDPOINTS,
  API_ERROR_META,
  API_LIMITS,
  API_VERSION,
  parseAuthChallengeRequest,
  parseDeleteAccountRequest,
  parseGoogleAuthRequest,
  parsePutProgressRequest,
  STORAGE_SCHEMA_VERSION,
} from '@pahamin/contracts';
import type {
  AccountExportResponse,
  ApiEndpoint,
  ApiErrorBody,
  ApiErrorCode,
  AuthChallengeResponse,
  DeleteAccountResponse,
  GetProgressResponse,
  GoogleAuthResponse,
  HealthResponse,
  LogoutResponse,
  MeResponse,
  RevisionConflictBody,
} from '@pahamin/contracts';
import { generateOpaqueToken, sha256Hex } from './auth.ts';
import type { IdentityVerifier } from './auth.ts';
import type { SheetsAdapter } from './sheets.ts';
import { createMemoryApiStore } from './store.ts';
import type { ApiStore } from './store.ts';

const ENDPOINTS: readonly ApiEndpoint[] = Object.values(API_ENDPOINTS);

export type RateLimitBucket = { count: number; resetAtMs: number };

export type ApiConfig = {
  environment: 'development' | 'test' | 'staging' | 'production';
  allowedOrigins: string[];
  store: ApiStore;
  verifyIdentity: IdentityVerifier | null;
  sheets: SheetsAdapter | null;
  now?: () => Date;
  rateLimitMaxPerMinute?: number;
  /** Optional shared rate-limit bucket map so Worker isolates retain limits across requests. */
  rateBuckets?: Map<string, RateLimitBucket>;
};

function makeHeaders(origin: string | null): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    Vary: 'Origin',
  };
  if (origin) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS';
    headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization';
  }
  return headers;
}

function json(status: number, body: unknown, origin: string | null): Response {
  return new Response(JSON.stringify(body), { status, headers: makeHeaders(origin) });
}

function fail(
  code: ApiErrorCode,
  origin: string | null,
  details?: string[],
  retryAfterSeconds?: number,
): Response {
  const body: ApiErrorBody = {
    apiVersion: API_VERSION,
    error: {
      code,
      requestId: crypto.randomUUID(),
      ...(details && details.length > 0 ? { details } : {}),
      ...(retryAfterSeconds !== undefined ? { retryAfterSeconds } : {}),
    },
  };
  return json(API_ERROR_META[code].status, body, origin);
}

async function readJsonBody(request: Request): Promise<{ ok: true; value: unknown } | { ok: false; code: ApiErrorCode }> {
  const contentLength = request.headers.get('Content-Length');
  if (contentLength && Number(contentLength) > API_LIMITS.requestBytes) {
    return { ok: false, code: 'PAYLOAD_TOO_LARGE' };
  }
  const buf = await request.arrayBuffer();
  if (buf.byteLength > API_LIMITS.requestBytes) {
    return { ok: false, code: 'PAYLOAD_TOO_LARGE' };
  }
  try {
    const text = new TextDecoder().decode(buf);
    return { ok: true, value: JSON.parse(text) };
  } catch {
    return { ok: false, code: 'BAD_REQUEST' };
  }
}

export async function flushPendingOutbox(
  store: ApiStore,
  sheets: SheetsAdapter | null,
  nowIso: string,
  userId?: string,
): Promise<{ flushed: number; remaining: number }> {
  if (!sheets) return { flushed: 0, remaining: (await store.listPendingOutbox(userId)).length };
  const items = await store.listPendingOutbox(userId);
  let flushed = 0;
  let remaining = 0;
  for (const item of items) {
    try {
      if (item.kind === 'upsert_progress') {
        const records = JSON.parse(item.payloadJson) as GetProgressResponse['records'];
        await sheets.upsertProgress(item.userId, records);
      } else {
        await sheets.deleteUserRows(item.userId);
      }
      await store.markOutboxStatus(item.id, 'committed', nowIso);
      flushed += 1;
    } catch {
      remaining += 1;
    }
  }
  return { flushed, remaining };
}

export function createApiHandler(config: ApiConfig) {
  const now = config.now ?? (() => new Date());
  const rateLimitMax = config.rateLimitMaxPerMinute ?? 60;
  const rateBuckets = config.rateBuckets ?? new Map<string, RateLimitBucket>();

  function checkRateLimit(key: string): boolean {
    const t = now().getTime();
    const existing = rateBuckets.get(key);
    if (!existing || existing.resetAtMs <= t) {
      rateBuckets.set(key, { count: 1, resetAtMs: t + 60_000 });
      return true;
    }
    if (existing.count >= rateLimitMax) return false;
    existing.count += 1;
    return true;
  }

  function resolveOrigin(request: Request): { allowed: boolean; headerOrigin: string | null } {
    const reqOrigin = request.headers.get('Origin');
    if (!reqOrigin) return { allowed: true, headerOrigin: null };
    if (config.allowedOrigins.includes(reqOrigin)) {
      return { allowed: true, headerOrigin: reqOrigin };
    }
    return { allowed: false, headerOrigin: null };
  }

  async function requireSession(request: Request, origin: string | null) {
    const authHeader = request.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return { ok: false as const, response: fail('UNAUTHENTICATED', origin) };
    }
    const token = authHeader.slice(7).trim();
    if (!token) return { ok: false as const, response: fail('UNAUTHENTICATED', origin) };
    const tokenHash = await sha256Hex(token);
    const session = await config.store.findSession(tokenHash);
    const nowIso = now().toISOString();
    if (!session || session.revokedAt !== null) {
      return { ok: false as const, response: fail('UNAUTHENTICATED', origin) };
    }
    if (session.expiresAt <= nowIso) {
      return { ok: false as const, response: fail('SESSION_EXPIRED', origin) };
    }
    const user = await config.store.findUserById(session.userId);
    if (!user) {
      return { ok: false as const, response: fail('UNAUTHENTICATED', origin) };
    }
    return { ok: true as const, session, user, tokenHash };
  }

  return async function handleRequest(request: Request): Promise<Response> {
    const { allowed, headerOrigin } = resolveOrigin(request);
    if (request.method === 'OPTIONS') {
      if (!allowed) return fail('ORIGIN_NOT_ALLOWED', null);
      return new Response(null, { status: 204, headers: makeHeaders(headerOrigin) });
    }

    const { pathname } = new URL(request.url);
    const routes = ENDPOINTS.filter((ep) => ep.path === pathname);
    if (routes.length === 0) return fail('NOT_FOUND', headerOrigin);
    if (!routes.some((ep) => ep.method === request.method)) return fail('METHOD_NOT_ALLOWED', headerOrigin);

    if (pathname === API_ENDPOINTS.health.path) {
      const health: HealthResponse = {
        apiVersion: API_VERSION,
        status: 'ok',
        capabilities: {
          googleSignIn: config.verifyIdentity !== null,
          sheetsSync: config.sheets !== null,
        },
      };
      return json(200, health, headerOrigin);
    }

    if (!allowed) return fail('ORIGIN_NOT_ALLOWED', null);

    const clientIp = request.headers.get('CF-Connecting-IP') ?? 'local';
    if (!checkRateLimit(`${clientIp}:${pathname}`)) {
      return fail('RATE_LIMITED', headerOrigin, undefined, 60);
    }

    if (!config.verifyIdentity) {
      return fail('SERVICE_NOT_CONFIGURED', headerOrigin);
    }

    const nowDate = now();
    const nowIso = nowDate.toISOString();

    if (pathname === API_ENDPOINTS.authChallenge.path) {
      const body = await readJsonBody(request);
      if (!body.ok) return fail(body.code, headerOrigin);
      const parsed = parseAuthChallengeRequest(body.value);
      if (!parsed.ok) return fail('VALIDATION_FAILED', headerOrigin, parsed.errors);

      const challengeId = generateOpaqueToken(24);
      const nonce = generateOpaqueToken(24);
      const expiresAt = new Date(nowDate.getTime() + API_LIMITS.challengeTtlSeconds * 1000).toISOString();
      await config.store.createChallenge({
        challengeId,
        nonce,
        purpose: parsed.value.purpose,
        expiresAt,
        usedAt: null,
      });
      const res: AuthChallengeResponse = { apiVersion: API_VERSION, challengeId, nonce, expiresAt };
      return json(200, res, headerOrigin);
    }

    if (pathname === API_ENDPOINTS.authGoogle.path) {
      const body = await readJsonBody(request);
      if (!body.ok) return fail(body.code, headerOrigin);
      const parsed = parseGoogleAuthRequest(body.value);
      if (!parsed.ok) return fail('VALIDATION_FAILED', headerOrigin, parsed.errors);

      const challenge = await config.store.consumeChallenge(parsed.value.challengeId, 'login', nowIso);
      if (!challenge) return fail('CHALLENGE_INVALID', headerOrigin);

      const identity = await config.verifyIdentity(parsed.value.credential, challenge.nonce);
      if (!identity) return fail('GOOGLE_TOKEN_INVALID', headerOrigin);

      const subHash = await sha256Hex(identity.sub);
      let user = await config.store.findUserBySubHash(subHash);
      if (!user) {
        user = {
          userId: `u_${generateOpaqueToken(18)}`,
          googleSubHash: subHash,
          locale: parsed.value.locale,
          createdAt: nowIso,
          updatedAt: nowIso,
          syncConsentAt: parsed.value.syncConsent ? nowIso : null,
          revision: 0,
          deletedAt: null,
        };
      } else {
        user = {
          ...user,
          locale: parsed.value.locale,
          syncConsentAt: parsed.value.syncConsent ? (user.syncConsentAt ?? nowIso) : user.syncConsentAt,
          updatedAt: nowIso,
        };
      }
      await config.store.upsertUser(user);

      if (user.syncConsentAt && config.sheets) {
        try {
          await config.sheets.upsertUser(user, nowIso);
        } catch {
          // Non-fatal on login: user still authenticates; sync remains degraded/pending
        }
      }

      const rawToken = generateOpaqueToken(32);
      const tokenHash = await sha256Hex(rawToken);
      const expiresAt = new Date(nowDate.getTime() + API_LIMITS.sessionTtlSeconds * 1000).toISOString();
      await config.store.createSession({
        tokenHash,
        userId: user.userId,
        expiresAt,
        revokedAt: null,
        createdAt: nowIso,
      });

      const res: GoogleAuthResponse = {
        apiVersion: API_VERSION,
        sessionToken: rawToken,
        expiresAt,
        user: {
          userId: user.userId,
          locale: user.locale,
          createdAt: user.createdAt,
          syncConsentAt: user.syncConsentAt,
        },
      };
      return json(200, res, headerOrigin);
    }

    // All remaining routes require an active authenticated session
    const auth = await requireSession(request, headerOrigin);
    if (!auth.ok) return auth.response;

    if (request.method === 'GET' && pathname === API_ENDPOINTS.me.path) {
      const syncEnabled = Boolean(auth.user.syncConsentAt && config.sheets);
      const reason = !config.sheets
        ? 'not_configured'
        : !auth.user.syncConsentAt
          ? 'consent_missing'
          : 'ready';
      const res: MeResponse = {
        apiVersion: API_VERSION,
        user: {
          userId: auth.user.userId,
          locale: auth.user.locale,
          createdAt: auth.user.createdAt,
          syncConsentAt: auth.user.syncConsentAt,
        },
        sync: { enabled: syncEnabled, reason },
      };
      return json(200, res, headerOrigin);
    }

    if (request.method === 'POST' && pathname === API_ENDPOINTS.logout.path) {
      await config.store.revokeSession(auth.tokenHash, nowIso);
      const res: LogoutResponse = { apiVersion: API_VERSION, revoked: true };
      return json(200, res, headerOrigin);
    }

    if (request.method === 'GET' && pathname === API_ENDPOINTS.getProgress.path) {
      if (config.sheets) {
        await flushPendingOutbox(config.store, config.sheets, nowIso, auth.user.userId);
      }
      const data = await config.store.getProgress(auth.user.userId);
      const res: GetProgressResponse = {
        apiVersion: API_VERSION,
        revision: data.revision,
        status: data.hasPendingOutbox ? 'pending' : 'committed',
        records: data.records,
      };
      return json(200, res, headerOrigin);
    }

    if (request.method === 'PUT' && pathname === API_ENDPOINTS.putProgress.path) {
      if (!auth.user.syncConsentAt) return fail('CONSENT_REQUIRED', headerOrigin);

      const body = await readJsonBody(request);
      if (!body.ok) return fail(body.code, headerOrigin);
      const parsed = parsePutProgressRequest(body.value);
      if (!parsed.ok) {
        const isVersion = parsed.errors.some((e) => e.includes('apiVersion'));
        return fail(isVersion ? 'UNSUPPORTED_VERSION' : 'VALIDATION_FAILED', headerOrigin, parsed.errors);
      }

      const requestHash = await sha256Hex(
        JSON.stringify({ baseRevision: parsed.value.baseRevision, records: parsed.value.records }),
      );
      const existingIdemp = await config.store.getIdempotency(auth.user.userId, parsed.value.idempotencyKey, nowIso);
      if (existingIdemp) {
        if (existingIdemp.requestHash !== requestHash) {
          return fail('IDEMPOTENCY_KEY_REUSED', headerOrigin);
        }
        return new Response(existingIdemp.responseJson, { status: 200, headers: makeHeaders(headerOrigin) });
      }

      const outboxId = generateOpaqueToken(16);
      const idempExpires = new Date(nowDate.getTime() + 24 * 3600 * 1000).toISOString();
      const committed = await config.store.commitProgressBatch({
        userId: auth.user.userId,
        baseRevision: parsed.value.baseRevision,
        records: parsed.value.records,
        idempotencyKey: parsed.value.idempotencyKey,
        requestHash,
        nowIso,
        expiresAt: idempExpires,
        outboxId,
      });

      if (!committed.ok) {
        const conflictBody: RevisionConflictBody = {
          apiVersion: API_VERSION,
          error: { code: 'REVISION_CONFLICT', requestId: crypto.randomUUID() },
          current: committed.conflict,
        };
        return json(409, conflictBody, headerOrigin);
      }

      let status: 'committed' | 'pending' = 'pending';
      if (config.sheets) {
        try {
          await config.sheets.upsertProgress(auth.user.userId, committed.records);
          await config.store.markOutboxStatus(outboxId, 'committed', nowIso);
          status = 'committed';
        } catch {
          // Durable outbox stays 'pending' for retry without losing learner progress
          status = 'pending';
        }
      }

      const res: GetProgressResponse = {
        apiVersion: API_VERSION,
        revision: committed.revision,
        status,
        records: committed.records,
      };
      return json(200, res, headerOrigin);
    }

    if (request.method === 'GET' && pathname === API_ENDPOINTS.exportData.path) {
      const data = await config.store.getProgress(auth.user.userId);
      const res: AccountExportResponse = {
        apiVersion: API_VERSION,
        export: {
          format: 'pahamin-progress',
          schemaVersion: STORAGE_SCHEMA_VERSION,
          exportedAt: nowIso,
          source: 'account',
          locale: auth.user.locale,
          records: data.records,
        },
      };
      return json(200, res, headerOrigin);
    }

    if (request.method === 'DELETE' && pathname === API_ENDPOINTS.deleteAccount.path) {
      const body = await readJsonBody(request);
      if (!body.ok) return fail(body.code, headerOrigin);
      const parsed = parseDeleteAccountRequest(body.value);
      if (!parsed.ok) return fail('VALIDATION_FAILED', headerOrigin, parsed.errors);

      const challenge = await config.store.consumeChallenge(parsed.value.challengeId, 'delete_account', nowIso);
      if (!challenge) return fail('REAUTH_REQUIRED', headerOrigin);

      const identity = await config.verifyIdentity(parsed.value.credential, challenge.nonce);
      if (!identity) return fail('GOOGLE_TOKEN_INVALID', headerOrigin);
      const subHash = await sha256Hex(identity.sub);
      if (subHash !== auth.user.googleSubHash) return fail('REAUTH_REQUIRED', headerOrigin);

      await config.store.deleteAccountData(auth.user.userId, nowIso);
      let spreadsheetCleanupPending = false;
      if (config.sheets) {
        try {
          await config.sheets.deleteUserRows(auth.user.userId);
        } catch {
          spreadsheetCleanupPending = true;
        }
      }
      const res: DeleteAccountResponse = {
        apiVersion: API_VERSION,
        deleted: true,
        spreadsheetCleanupPending,
      };
      return json(200, res, headerOrigin);
    }

    return fail('NOT_FOUND', headerOrigin);
  };
}

/** Default unconfigured handler (returns SERVICE_NOT_CONFIGURED on auth endpoints). */
const unconfiguredHandler = createApiHandler({
  environment: 'development',
  allowedOrigins: [],
  store: createMemoryApiStore(),
  verifyIdentity: null,
  sheets: null,
});

export async function handleRequest(request: Request): Promise<Response> {
  return unconfiguredHandler(request);
}
