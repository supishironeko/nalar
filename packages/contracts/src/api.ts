import { isLocale } from './locale.ts';
import type { Locale } from './locale.ts';
import { parseProgressRecords, STORAGE_LIMITS } from './progress.ts';
import type { ExportEnvelope, ProgressRecord } from './progress.ts';
import { checkKeys, isIntegerIn, isRecord } from './validation.ts';
import type { ValidationResult } from './validation.ts';

export const API_VERSION = 1;

export const API_LIMITS = {
  requestBytes: 65_536,
  credentialLength: 8_192,
  challengeTtlSeconds: 300,
  sessionTtlSeconds: 3_600,
} as const;

/** Stable codes. Clients translate the code; servers never send prose or internal details. */
export const API_ERROR_META = {
  BAD_REQUEST: { status: 400, retryable: false },
  VALIDATION_FAILED: { status: 422, retryable: false },
  UNSUPPORTED_VERSION: { status: 400, retryable: false },
  UNAUTHENTICATED: { status: 401, retryable: false },
  SESSION_EXPIRED: { status: 401, retryable: false },
  CHALLENGE_INVALID: { status: 401, retryable: false },
  GOOGLE_TOKEN_INVALID: { status: 401, retryable: false },
  REAUTH_REQUIRED: { status: 403, retryable: false },
  CONSENT_REQUIRED: { status: 403, retryable: false },
  ORIGIN_NOT_ALLOWED: { status: 403, retryable: false },
  NOT_FOUND: { status: 404, retryable: false },
  METHOD_NOT_ALLOWED: { status: 405, retryable: false },
  REVISION_CONFLICT: { status: 409, retryable: false },
  IDEMPOTENCY_KEY_REUSED: { status: 409, retryable: false },
  PAYLOAD_TOO_LARGE: { status: 413, retryable: false },
  RATE_LIMITED: { status: 429, retryable: true },
  INTERNAL_ERROR: { status: 500, retryable: true },
  SERVICE_NOT_CONFIGURED: { status: 503, retryable: false },
  UPSTREAM_UNAVAILABLE: { status: 503, retryable: true },
  UPSTREAM_TIMEOUT: { status: 504, retryable: true },
} as const satisfies Record<string, { status: number; retryable: boolean }>;

export type ApiErrorCode = keyof typeof API_ERROR_META;

export type ApiErrorBody = {
  apiVersion: typeof API_VERSION;
  error: {
    code: ApiErrorCode;
    requestId: string;
    retryAfterSeconds?: number;
    /** Field paths and rules only. Submitted values are never echoed. */
    details?: string[];
  };
};

type Versioned = { apiVersion: typeof API_VERSION };

/** GET /health. Capability flags only: no names, IDs or reasons from the configuration. */
export type HealthResponse = Versioned & {
  status: 'ok' | 'degraded';
  capabilities: { googleSignIn: boolean; sheetsSync: boolean };
};

/** POST /auth/challenge */
export type AuthPurpose = 'login' | 'delete_account';
export type AuthChallengeRequest = { purpose: AuthPurpose };
export type AuthChallengeResponse = Versioned & {
  /** Kept in page memory and sent back with the credential. */
  challengeId: string;
  /** Passed to Google Identity Services and checked against the ID token's `nonce`. */
  nonce: string;
  expiresAt: string;
};

/** POST /auth/google */
export type GoogleAuthRequest = {
  challengeId: string;
  /** Google ID token. Verify it, then discard it: never store or log it. */
  credential: string;
  locale: Locale;
  /** False signs in without creating any row in the spreadsheet. */
  syncConsent: boolean;
};
export type UserProfile = {
  /** Random internal ID. Not the Google `sub`. */
  userId: string;
  locale: Locale;
  createdAt: string;
  syncConsentAt: string | null;
};
export type GoogleAuthResponse = Versioned & {
  /** Opaque bearer token. Memory only: never a URL, localStorage, IndexedDB or log. */
  sessionToken: string;
  expiresAt: string;
  user: UserProfile;
};

/** GET /me */
export type MeResponse = Versioned & {
  user: UserProfile;
  sync: { enabled: boolean; reason: 'ready' | 'consent_missing' | 'not_configured' };
};

/** POST /auth/logout */
export type LogoutResponse = Versioned & { revoked: true };

/** `pending` is durable in the queue but not yet written to the spreadsheet. */
export type WriteStatus = 'committed' | 'pending';

/** GET /me/progress */
export type GetProgressResponse = Versioned & {
  revision: number;
  status: WriteStatus;
  records: ProgressRecord[];
};

/** PUT /me/progress. Records that are not listed stay as they are. */
export type PutProgressRequest = {
  apiVersion: typeof API_VERSION;
  baseRevision: number;
  /** UUID. Repeating it with the same body returns the first result again. */
  idempotencyKey: string;
  records: ProgressRecord[];
};
export type PutProgressResponse = GetProgressResponse;
/** 409 REVISION_CONFLICT includes the current state, so the client can merge without another read. */
export type RevisionConflictBody = ApiErrorBody & {
  current: { revision: number; records: ProgressRecord[] };
};

/** GET /me/export */
export type AccountExportResponse = Versioned & { export: ExportEnvelope };

/** DELETE /me. Needs a new Google sign-in made with a `delete_account` challenge. */
export type DeleteAccountRequest = { confirm: 'DELETE'; challengeId: string; credential: string };
export type DeleteAccountResponse = Versioned & {
  deleted: true;
  /** True while spreadsheet rows are still being removed. Queued writes are already cancelled. */
  spreadsheetCleanupPending: boolean;
};

export type ApiEndpoint = {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  auth: 'none' | 'session';
};

export const API_ENDPOINTS = {
  health: { method: 'GET', path: '/health', auth: 'none' },
  authChallenge: { method: 'POST', path: '/auth/challenge', auth: 'none' },
  authGoogle: { method: 'POST', path: '/auth/google', auth: 'none' },
  me: { method: 'GET', path: '/me', auth: 'session' },
  logout: { method: 'POST', path: '/auth/logout', auth: 'session' },
  getProgress: { method: 'GET', path: '/me/progress', auth: 'session' },
  putProgress: { method: 'PUT', path: '/me/progress', auth: 'session' },
  exportData: { method: 'GET', path: '/me/export', auth: 'session' },
  deleteAccount: { method: 'DELETE', path: '/me', auth: 'session' },
} as const satisfies Record<string, ApiEndpoint>;

const OPAQUE_ID_PATTERN = /^[A-Za-z0-9_-]{16,128}$/;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
/** Shape of a compact JWS only. Passing this says nothing about whether the token is genuine. */
const COMPACT_JWS_PATTERN = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;

const matches = (value: unknown, pattern: RegExp): boolean => typeof value === 'string' && pattern.test(value);
const isCredential = (value: unknown): boolean =>
  typeof value === 'string' && value.length <= API_LIMITS.credentialLength && COMPACT_JWS_PATTERN.test(value);

function finish<T>(value: unknown, errors: string[]): ValidationResult<T> {
  return errors.length > 0 ? { ok: false, errors } : { ok: true, value: value as T };
}

export function parseAuthChallengeRequest(value: unknown): ValidationResult<AuthChallengeRequest> {
  if (!isRecord(value)) return { ok: false, errors: ['body: expected an object'] };
  const errors = checkKeys(value, ['purpose'], [], 'body');
  if (value.purpose !== 'login' && value.purpose !== 'delete_account') errors.push('body.purpose: unknown purpose');
  return finish(value, errors);
}

export function parseGoogleAuthRequest(value: unknown): ValidationResult<GoogleAuthRequest> {
  if (!isRecord(value)) return { ok: false, errors: ['body: expected an object'] };
  const errors = checkKeys(value, ['challengeId', 'credential', 'locale', 'syncConsent'], [], 'body');
  if (!matches(value.challengeId, OPAQUE_ID_PATTERN)) errors.push('body.challengeId: invalid');
  if (!isCredential(value.credential)) errors.push('body.credential: invalid');
  if (!isLocale(value.locale)) errors.push('body.locale: id or en');
  if (typeof value.syncConsent !== 'boolean') errors.push('body.syncConsent: boolean');
  return finish(value, errors);
}

export function parsePutProgressRequest(value: unknown): ValidationResult<PutProgressRequest> {
  if (!isRecord(value)) return { ok: false, errors: ['body: expected an object'] };
  if (value.apiVersion !== API_VERSION) return { ok: false, errors: ['body.apiVersion: unsupported version'] };
  const errors = checkKeys(value, ['apiVersion', 'baseRevision', 'idempotencyKey', 'records'], [], 'body');
  if (!isIntegerIn(value.baseRevision, 0, STORAGE_LIMITS.maxRevision)) {
    errors.push('body.baseRevision: non-negative integer');
  }
  if (!matches(value.idempotencyKey, UUID_PATTERN)) errors.push('body.idempotencyKey: UUID');
  const records = parseProgressRecords(value.records, 'body.records');
  if (!records.ok) errors.push(...records.errors);
  else if (records.value.length === 0) errors.push('body.records: at least one record');
  return finish(value, errors);
}

export function parseDeleteAccountRequest(value: unknown): ValidationResult<DeleteAccountRequest> {
  if (!isRecord(value)) return { ok: false, errors: ['body: expected an object'] };
  const errors = checkKeys(value, ['confirm', 'challengeId', 'credential'], [], 'body');
  if (value.confirm !== 'DELETE') errors.push('body.confirm: must be DELETE');
  if (!matches(value.challengeId, OPAQUE_ID_PATTERN)) errors.push('body.challengeId: invalid');
  if (!isCredential(value.credential)) errors.push('body.credential: invalid');
  return finish(value, errors);
}
