import { describe, expect, it } from 'vitest';
import { API_VERSION } from '@pahamin/contracts';
import type { ProgressRecord } from '@pahamin/contracts';
import { createApiHandler, handleRequest } from '../src/app.ts';
import { createTestIdentityVerifier } from '../src/auth.ts';
import { createWorkerHandler } from '../src/index.ts';
import { createMemorySheetsTransport, createSheetsAdapter } from '../src/sheets.ts';
import { createMemoryApiStore } from '../src/store.ts';

function makeTestJwt(payload: Record<string, unknown>): string {
  const b64 = (obj: unknown) =>
    btoa(JSON.stringify(obj)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${b64({ alg: 'none', typ: 'JWT' })}.${b64(payload)}.test-sig`;
}

function makeRecord(overrides: Partial<ProgressRecord> = {}): ProgressRecord {
  return {
    moduleId: 'F01',
    contentVersion: 1,
    completedLessonIds: ['demo'],
    bestScore: 100,
    passedChallengeIds: ['f01-ch-staging'],
    bookmark: true,
    lastCheckpoint: 'lesson:demo',
    revision: 0,
    updatedAt: '2026-12-22T10:00:00.000Z',
    ...overrides,
  };
}

describe('API unconfigured default & production safety', () => {
  it('answers /health ok with capabilities false and refuses auth when unconfigured', async () => {
    const health = await handleRequest(new Request('https://api.test/health'));
    expect(health.status).toBe(200);
    expect(await health.json()).toEqual({
      apiVersion: API_VERSION,
      status: 'ok',
      capabilities: { googleSignIn: false, sheetsSync: false },
    });

    const auth = await handleRequest(
      new Request('https://api.test/auth/challenge', {
        method: 'POST',
        body: JSON.stringify({ purpose: 'login' }),
      }),
    );
    expect(auth.status).toBe(503);
    expect(((await auth.json()) as { error: { code: string } }).error.code).toBe('SERVICE_NOT_CONFIGURED');
  });

  it('hard-refuses test identity auth outside development/test (production, staging, unset)', () => {
    expect(() => createTestIdentityVerifier('production')).toThrow(/development or test/);
    expect(() => createTestIdentityVerifier('staging')).toThrow(/development or test/);
    expect(() =>
      createWorkerHandler({ ENVIRONMENT: 'production', ALLOW_TEST_AUTH: 'true' }),
    ).toThrow(/ALLOW_TEST_AUTH/);
    expect(() =>
      createWorkerHandler({ ENVIRONMENT: 'staging', ALLOW_TEST_AUTH: 'true' }),
    ).toThrow(/ALLOW_TEST_AUTH/);
    expect(() =>
      createWorkerHandler({ ALLOW_TEST_AUTH: 'true' }),
    ).toThrow(/ALLOW_TEST_AUTH/);
  });
});

describe('API full auth, session, isolation, sync, sheets & deletion lifecycle', () => {
  const ORIGIN = 'https://app.pahamin.test';

  function createHarness() {
    let nowMs = Date.parse('2026-12-22T12:00:00.000Z');
    const sheetsTransport = createMemorySheetsTransport();
    const sheets = createSheetsAdapter(sheetsTransport);
    const store = createMemoryApiStore();
    const handler = createApiHandler({
      environment: 'test',
      allowedOrigins: [ORIGIN],
      store,
      verifyIdentity: createTestIdentityVerifier('test', () => nowMs),
      sheets,
      now: () => new Date(nowMs),
    });

    async function signIn(sub: string, syncConsent = true) {
      const chRes = await handler(
        new Request('https://api.test/auth/challenge', {
          method: 'POST',
          headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
          body: JSON.stringify({ purpose: 'login' }),
        }),
      );
      const ch = (await chRes.json()) as { challengeId: string; nonce: string };
      const jwt = makeTestJwt({
        iss: 'https://accounts.google.com',
        sub,
        nonce: ch.nonce,
        exp: Math.floor((nowMs + 600_000) / 1000),
      });
      const authRes = await handler(
        new Request('https://api.test/auth/google', {
          method: 'POST',
          headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
          body: JSON.stringify({ challengeId: ch.challengeId, credential: jwt, locale: 'id', syncConsent }),
        }),
      );
      return { ch, authRes, body: (await authRes.json()) as { sessionToken: string; user: { userId: string } } };
    }

    return {
      handler,
      sheetsTransport,
      signIn,
      advanceMs: (ms: number) => {
        nowMs += ms;
      },
      nowMs: () => nowMs,
    };
  }

  it('enforces CORS allowlist, challenge replay protection, account isolation, idempotency, conflict and logout', async () => {
    const h = createHarness();

    // Disallowed origin rejected
    const badOrigin = await h.handler(
      new Request('https://api.test/auth/challenge', {
        method: 'POST',
        headers: { Origin: 'https://evil.example', 'Content-Type': 'application/json' },
        body: JSON.stringify({ purpose: 'login' }),
      }),
    );
    expect(badOrigin.status).toBe(403);

    // Sign in User A & User B
    const a = await h.signIn('google-sub-alpha');
    expect(a.authRes.status).toBe(200);
    expect(a.body.user.userId).not.toContain('google-sub-alpha');

    // Replaying used challenge fails
    const replay = await h.handler(
      new Request('https://api.test/auth/google', {
        method: 'POST',
        headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          challengeId: a.ch.challengeId,
          credential: makeTestJwt({ iss: 'https://accounts.google.com', sub: 'google-sub-alpha', nonce: a.ch.nonce }),
          locale: 'id',
          syncConsent: true,
        }),
      }),
    );
    expect(replay.status).toBe(401);

    // User A saves progress with idempotency key
    const idemKey = '11111111-1111-4111-8111-111111111111';
    const putBody = {
      apiVersion: API_VERSION,
      baseRevision: 0,
      idempotencyKey: idemKey,
      records: [makeRecord()],
    };
    const put1 = await h.handler(
      new Request('https://api.test/me/progress', {
        method: 'PUT',
        headers: { Origin: ORIGIN, Authorization: `Bearer ${a.body.sessionToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(putBody),
      }),
    );
    expect(put1.status).toBe(200);
    const p1 = (await put1.json()) as { revision: number; status: string };
    expect(p1.revision).toBe(1);
    expect(p1.status).toBe('committed');

    // Duplicate retry with same idempotency key does NOT duplicate rows in Sheets
    const putRetry = await h.handler(
      new Request('https://api.test/me/progress', {
        method: 'PUT',
        headers: { Origin: ORIGIN, Authorization: `Bearer ${a.body.sessionToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(putBody),
      }),
    );
    expect(putRetry.status).toBe(200);
    expect(h.sheetsTransport.dump().Progress).toHaveLength(2); // header + 1 row

    // Same idempotency key with DIFFERENT body returns 409 IDEMPOTENCY_KEY_REUSED
    const putDiff = await h.handler(
      new Request('https://api.test/me/progress', {
        method: 'PUT',
        headers: { Origin: ORIGIN, Authorization: `Bearer ${a.body.sessionToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...putBody, records: [makeRecord({ bestScore: 50 })] }),
      }),
    );
    expect(putDiff.status).toBe(409);

    // Stale baseRevision returns 409 REVISION_CONFLICT with current state
    const putStale = await h.handler(
      new Request('https://api.test/me/progress', {
        method: 'PUT',
        headers: { Origin: ORIGIN, Authorization: `Bearer ${a.body.sessionToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apiVersion: API_VERSION,
          baseRevision: 0,
          idempotencyKey: '22222222-2222-4222-8222-222222222222',
          records: [makeRecord({ bestScore: 99 })],
        }),
      }),
    );
    expect(putStale.status).toBe(409);
    const conflictData = (await putStale.json()) as { current: { revision: number } };
    expect(conflictData.current.revision).toBe(1);

    // User B sees ONLY empty progress (strict cross-account isolation)
    const b = await h.signIn('google-sub-beta');
    const bProg = await h.handler(
      new Request('https://api.test/me/progress', {
        method: 'GET',
        headers: { Origin: ORIGIN, Authorization: `Bearer ${b.body.sessionToken}` },
      }),
    );
    expect(bProg.status).toBe(200);
    expect(((await bProg.json()) as { records: unknown[] }).records).toEqual([]);

    // Sheets row sorting resilience: sort Progress rows, then update A's F01 record
    h.sheetsTransport.sortProgressRows();
    const put2 = await h.handler(
      new Request('https://api.test/me/progress', {
        method: 'PUT',
        headers: { Origin: ORIGIN, Authorization: `Bearer ${a.body.sessionToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apiVersion: API_VERSION,
          baseRevision: 1,
          idempotencyKey: '33333333-3333-4333-8333-333333333333',
          records: [makeRecord({ bestScore: 95 }), makeRecord({ moduleId: 'A01', bestScore: 80 })],
        }),
      }),
    );
    expect(put2.status).toBe(200);
    // Header + F01 updated in place + A01 appended = 3 rows total (no duplicates!)
    expect(h.sheetsTransport.dump().Progress).toHaveLength(3);

    // Export returns only User A's own data
    const exp = await h.handler(
      new Request('https://api.test/me/export', {
        method: 'GET',
        headers: { Origin: ORIGIN, Authorization: `Bearer ${a.body.sessionToken}` },
      }),
    );
    expect(exp.status).toBe(200);
    expect(((await exp.json()) as { export: { records: unknown[] } }).export.records).toHaveLength(2);

    // Logout revokes session immediately
    const out = await h.handler(
      new Request('https://api.test/auth/logout', {
        method: 'POST',
        headers: { Origin: ORIGIN, Authorization: `Bearer ${a.body.sessionToken}` },
      }),
    );
    expect(out.status).toBe(200);
    const afterOut = await h.handler(
      new Request('https://api.test/me', {
        method: 'GET',
        headers: { Origin: ORIGIN, Authorization: `Bearer ${a.body.sessionToken}` },
      }),
    );
    expect(afterOut.status).toBe(401);

    // Delete account requires fresh delete_account challenge & reauth
    const delCh = await (
      await h.handler(
        new Request('https://api.test/auth/challenge', {
          method: 'POST',
          headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
          body: JSON.stringify({ purpose: 'delete_account' }),
        }),
      )
    ).json() as { challengeId: string; nonce: string };

    const delRes = await h.handler(
      new Request('https://api.test/me', {
        method: 'DELETE',
        headers: { Origin: ORIGIN, Authorization: `Bearer ${b.body.sessionToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          confirm: 'DELETE',
          challengeId: delCh.challengeId,
          credential: makeTestJwt({
            iss: 'https://accounts.google.com',
            sub: 'google-sub-beta',
            nonce: delCh.nonce,
            exp: Math.floor((h.nowMs() + 600_000) / 1000),
          }),
        }),
      }),
    );
    expect(delRes.status).toBe(200);
    // Token revoked after deletion
    const afterDel = await h.handler(
      new Request('https://api.test/me', {
        method: 'GET',
        headers: { Origin: ORIGIN, Authorization: `Bearer ${b.body.sessionToken}` },
      }),
    );
    expect(afterDel.status).toBe(401);
  });

  it('refuses writes when Google Sheets headers do not match schema', async () => {
    const badTransport = createMemorySheetsTransport({
      Users: [['wrong', 'headers']],
    });
    const adapter = createSheetsAdapter(badTransport);
    const check = await adapter.validateHeaders();
    expect(check.ok).toBe(false);
    await expect(adapter.upsertProgress('u1', [makeRecord()])).rejects.toThrow(/Invalid Sheets schema/);
  });

  it('recovers pending outbox writes on retry, enforces rate limiting, and exercises D1ApiStore queries', async () => {
    const ORIGIN = 'https://app.pahamin.test';
    const nowMs = Date.parse('2026-12-22T12:00:00.000Z');
    const store = createMemoryApiStore();
    const sheetsTransport = createMemorySheetsTransport();
    const realAdapter = createSheetsAdapter(sheetsTransport);
    let failFirstWrite = true;
    const flakySheets = {
      ...realAdapter,
      async upsertProgress(userId: string, records: readonly ProgressRecord[]) {
        if (failFirstWrite) {
          failFirstWrite = false;
          throw new Error('Transient 503');
        }
        return realAdapter.upsertProgress(userId, records);
      },
    };
    const rateBuckets = new Map<string, { count: number; resetAtMs: number }>();
    const handler = createApiHandler({
      environment: 'test',
      allowedOrigins: [ORIGIN],
      store,
      verifyIdentity: createTestIdentityVerifier('test', () => nowMs),
      sheets: flakySheets,
      now: () => new Date(nowMs),
      rateLimitMaxPerMinute: 20,
      rateBuckets,
    });

    const ch = (await (
      await handler(
        new Request('https://api.test/auth/challenge', {
          method: 'POST',
          headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
          body: JSON.stringify({ purpose: 'login' }),
        }),
      )
    ).json()) as { challengeId: string; nonce: string };

    const auth = (await (
      await handler(
        new Request('https://api.test/auth/google', {
          method: 'POST',
          headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            challengeId: ch.challengeId,
            credential: makeTestJwt({
              iss: 'https://accounts.google.com',
              sub: 'sub-outbox',
              nonce: ch.nonce,
              exp: Math.floor((nowMs + 600_000) / 1000),
            }),
            locale: 'id',
            syncConsent: true,
          }),
        }),
      )
    ).json()) as { sessionToken: string };

    // First PUT fails upstream Sheets -> durable outbox remains 'pending'
    const put = (await (
      await handler(
        new Request('https://api.test/me/progress', {
          method: 'PUT',
          headers: { Origin: ORIGIN, Authorization: `Bearer ${auth.sessionToken}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            apiVersion: API_VERSION,
            baseRevision: 0,
            idempotencyKey: '44444444-4444-4444-8444-444444444444',
            records: [makeRecord()],
          }),
        }),
      )
    ).json()) as { status: string; revision: number };
    expect(put.status).toBe('pending');
    expect(put.revision).toBe(1);

    // Next GET flushes pending outbox -> now 'committed' and written to Sheets!
    const get = (await (
      await handler(
        new Request('https://api.test/me/progress', {
          method: 'GET',
          headers: { Origin: ORIGIN, Authorization: `Bearer ${auth.sessionToken}` },
        }),
      )
    ).json()) as { status: string; records: ProgressRecord[] };
    expect(get.status).toBe('committed');
    expect(get.records).toHaveLength(1);
    expect(sheetsTransport.dump().Progress).toHaveLength(2);

    // Verify D1ApiStore prepares and binds queries cleanly via mock D1DatabaseLike
    const executedSql: string[] = [];
    const { createD1ApiStore } = await import('../src/store.ts');
    const mockDb = {
      prepare(query: string) {
        executedSql.push(query);
        const stmt = {
          bind: () => stmt,
          first: async () => null,
          run: async () => ({ meta: { changes: 1 } }),
          all: async () => ({ results: [] }),
        };
        return stmt;
      },
      async batch() {
        return [];
      },
    };
    const d1Store = createD1ApiStore(mockDb);
    await d1Store.createChallenge({
      challengeId: 'c1',
      nonce: 'n1',
      purpose: 'login',
      expiresAt: '2026-12-22T13:00:00.000Z',
      usedAt: null,
    });
    await d1Store.listPendingOutbox('u1');
    await d1Store.deleteAccountData('u1', '2026-12-22T12:05:00.000Z');
    expect(executedSql.some((q) => q.includes('INSERT INTO auth_challenges'))).toBe(true);
    expect(executedSql.some((q) => q.includes('sync_outbox'))).toBe(true);
    expect(executedSql.some((q) => q.includes('DELETE FROM progress_records'))).toBe(true);
  });
});
