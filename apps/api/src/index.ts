import { createApiHandler, flushPendingOutbox } from './app.ts';
import type { RateLimitBucket } from './app.ts';
import { createGoogleIdentityVerifier, createTestIdentityVerifier } from './auth.ts';
import { createGoogleSheetsTransport, createSheetsAdapter } from './sheets.ts';
import { createD1ApiStore, createMemoryApiStore } from './store.ts';
import type { D1DatabaseLike } from './store.ts';

/** Isolate-scoped rate limit map so limits persist across requests inside the same Worker instance. */
const isolateRateBuckets = new Map<string, RateLimitBucket>();

export interface WorkerEnv {
  ENVIRONMENT?: 'development' | 'test' | 'staging' | 'production';
  ALLOWED_ORIGINS?: string;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_SERVICE_ACCOUNT_EMAIL?: string;
  GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?: string;
  GOOGLE_SHEETS_SPREADSHEET_ID?: string;
  ALLOW_TEST_AUTH?: string;
  DB?: D1DatabaseLike;
}

export function createWorkerHandler(env: WorkerEnv) {
  // Fail closed: default to production when ENVIRONMENT is unset
  const environment = env.ENVIRONMENT ?? 'production';
  const allowedOrigins = (env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  if (env.ALLOW_TEST_AUTH === 'true' && environment !== 'development' && environment !== 'test') {
    throw new Error('Fatal misconfiguration: ALLOW_TEST_AUTH is only allowed in development or test environments');
  }

  const verifyIdentity = env.GOOGLE_CLIENT_ID
    ? createGoogleIdentityVerifier(env.GOOGLE_CLIENT_ID)
    : env.ALLOW_TEST_AUTH === 'true'
      ? createTestIdentityVerifier(environment)
      : null;

  const sheets =
    env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
    env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY &&
    env.GOOGLE_SHEETS_SPREADSHEET_ID
      ? createSheetsAdapter(
          createGoogleSheetsTransport({
            serviceAccountEmail: env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
            privateKeyPem: env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY,
            spreadsheetId: env.GOOGLE_SHEETS_SPREADSHEET_ID,
          }),
        )
      : null;

  const store = env.DB ? createD1ApiStore(env.DB) : createMemoryApiStore();

  return createApiHandler({
    environment,
    allowedOrigins,
    store,
    verifyIdentity,
    sheets,
    rateBuckets: isolateRateBuckets,
  });
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const handler = createWorkerHandler(env);
    return handler(request);
  },
  async scheduled(_controller: unknown, env: WorkerEnv): Promise<void> {
    if (
      !env.DB ||
      !env.GOOGLE_SERVICE_ACCOUNT_EMAIL ||
      !env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY ||
      !env.GOOGLE_SHEETS_SPREADSHEET_ID
    ) {
      return;
    }
    const store = createD1ApiStore(env.DB);
    const sheets = createSheetsAdapter(
      createGoogleSheetsTransport({
        serviceAccountEmail: env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
        privateKeyPem: env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY,
        spreadsheetId: env.GOOGLE_SHEETS_SPREADSHEET_ID,
      }),
    );
    await flushPendingOutbox(store, sheets, new Date().toISOString());
  },
};
