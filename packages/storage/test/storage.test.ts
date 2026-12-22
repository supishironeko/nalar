import { describe, expect, it, vi } from 'vitest';
import { API_VERSION, STORAGE_SCHEMA_VERSION } from '@pahamin/contracts';
import type { ModuleProgress, ProgressRecord } from '@pahamin/contracts';
import {
  applyConflictResolution,
  computeBackoffMs,
  computeMergePreview,
  createMemoryBackend,
  createProgressStore,
  createStorageBackend,
  createSyncClient,
  DEFAULT_PREFERENCES,
} from '../src/index.ts';

function makeRecord(overrides: Partial<ProgressRecord> = {}): ProgressRecord {
  return {
    moduleId: 'F01',
    contentVersion: 1,
    completedLessonIds: ['demo'],
    bestScore: 80,
    passedChallengeIds: ['f01-ch-staging'],
    bookmark: false,
    lastCheckpoint: 'lesson:demo',
    revision: 1,
    updatedAt: '2026-12-22T10:00:00.000Z',
    ...overrides,
  };
}

function makeLocal(overrides: Partial<ModuleProgress> = {}): ModuleProgress {
  return {
    ...makeRecord(),
    openedAt: '2026-12-22T09:00:00.000Z',
    bookmarkChangedAtRevision: null,
    ...overrides,
  };
}

/** Minimal fake IDBFactory so IndexedDB code paths and mid-flight failure fallback are fully exercised. */
function createMockIdbFactory(failOnPut = false): IDBFactory {
  const data = new Map<string, Map<string, unknown>>();
  let failPutArmed = failOnPut;

  const db = {
    objectStoreNames: {
      contains: (name: string) => data.has(name),
    },
    createObjectStore: (name: string) => {
      if (!data.has(name)) data.set(name, new Map());
    },
    transaction(storeName: string) {
      const storeMap = data.get(storeName) ?? new Map<string, unknown>();
      data.set(storeName, storeMap);
      const tx: Record<string, unknown> = {};
      return {
        ...tx,
        objectStore() {
          return {
            get(key: string) {
              const req: Record<string, unknown> = {};
              queueMicrotask(() => {
                req.result = storeMap.get(key);
                (req.onsuccess as (() => void) | undefined)?.();
              });
              return req;
            },
            put(value: unknown, key: string) {
              const req: Record<string, unknown> = {};
              queueMicrotask(() => {
                if (failPutArmed) {
                  failPutArmed = false;
                  req.error = new Error('QuotaExceededError');
                  (req.onerror as (() => void) | undefined)?.();
                } else {
                  storeMap.set(key, structuredClone(value));
                  req.result = key;
                  (req.onsuccess as (() => void) | undefined)?.();
                }
              });
              return req;
            },
            delete(key: string) {
              const req: Record<string, unknown> = {};
              queueMicrotask(() => {
                storeMap.delete(key);
                (req.onsuccess as (() => void) | undefined)?.();
              });
              return req;
            },
            getAllKeys() {
              const req: Record<string, unknown> = {};
              queueMicrotask(() => {
                req.result = [...storeMap.keys()];
                (req.onsuccess as (() => void) | undefined)?.();
              });
              return req;
            },
          };
        },
      };
    },
  };

  return {
    open() {
      const req: Record<string, unknown> = { result: db };
      queueMicrotask(() => {
        (req.onupgradeneeded as (() => void) | undefined)?.();
        (req.onsuccess as (() => void) | undefined)?.();
      });
      return req as unknown as IDBOpenDBRequest;
    },
  } as unknown as IDBFactory;
}

describe('storage backend & store', () => {
  it('supports IndexedDB CRUD and gracefully falls back to memory when writes fail or open is blocked', async () => {
    const idbBackend = await createStorageBackend(createMockIdbFactory(false));
    expect(idbBackend.kind).toBe('indexeddb');
    expect(idbBackend.degraded).toBe(false);
    expect(idbBackend.degradedReason).toBeNull();
    await idbBackend.put('preferences', 'local', { locale: 'en' });
    expect(await idbBackend.get('preferences', 'local')).toEqual({ locale: 'en' });
    expect(await idbBackend.keys('preferences')).toEqual(['local']);
    await idbBackend.delete('preferences', 'local');
    expect(await idbBackend.get('preferences', 'local')).toBeUndefined();

    // Mid-flight quota failure triggers automatic memory fallback
    const quotaBackend = await createStorageBackend(createMockIdbFactory(true));
    await quotaBackend.put('preferences', 'local', { locale: 'id' });
    expect(quotaBackend.kind).toBe('memory');
    expect(quotaBackend.degraded).toBe(true);
    expect(await quotaBackend.get('preferences', 'local')).toEqual({ locale: 'id' });
    expect(await quotaBackend.keys('preferences')).toEqual(['local']);
    await quotaBackend.delete('preferences', 'local');

    // Absent IDB
    const noIdb = await createStorageBackend(undefined);
    expect(noIdb.kind).toBe('memory');
    expect(noIdb.degraded).toBe(true);
    expect(noIdb.degradedReason).toBe('indexeddb_unavailable');

    // Open error & blocked
    const failingFactory = {
      open() {
        const req: Partial<IDBOpenDBRequest> = {};
        queueMicrotask(() => {
          Object.defineProperty(req, 'error', { value: new Error('quota_denied') });
          (req as IDBOpenDBRequest).onerror?.(new Event('error'));
        });
        return req as IDBOpenDBRequest;
      },
    } as unknown as IDBFactory;
    const failed = await createStorageBackend(failingFactory);
    expect(failed.degradedReason).toBe('quota_denied');

    const blockedFactory = {
      open() {
        const req: Partial<IDBOpenDBRequest> = {};
        queueMicrotask(() => {
          (req as IDBOpenDBRequest).onblocked?.(new Event('blocked') as IDBVersionChangeEvent);
        });
        return req as IDBOpenDBRequest;
      },
    } as unknown as IDBFactory;
    const blocked = await createStorageBackend(blockedFactory);
    expect(blocked.degradedReason).toBe('IndexedDB open blocked');
  });

  it('tracks progress without duplicating achievements and isolates namespaces', async () => {
    let tick = 0;
    const store = createProgressStore(createMemoryBackend(), () => `2026-12-22T10:00:${String(tick++).padStart(2, '0')}.000Z`);

    await store.markModuleOpened('guest', 'F01', 1);
    await store.markModuleOpened('guest', 'F01', 1);
    await store.recordLessonCompleted('guest', 'F01', 'demo', 1, 'lesson:demo');
    await store.recordLessonCompleted('guest', 'F01', 'demo', 1);
    await store.recordChallengePassed('guest', 'F01', 'f01-ch-staging', 1);
    await store.recordChallengePassed('guest', 'F01', 'f01-ch-staging', 1);
    await store.recordQuizScore('guest', 'F01', 67, 1);
    await store.recordQuizScore('guest', 'F01', 100, 1);
    await store.recordQuizScore('guest', 'F01', 33, 1);
    await store.setBookmark('guest', 'F01', true, 1);
    await store.setCheckpoint('guest', 'F01', 'preset:abc-staging', 1);

    const { bundle: guest } = await store.loadBundle('guest');
    expect(guest.modules.F01?.completedLessonIds).toEqual(['demo']);
    expect(guest.modules.F01?.passedChallengeIds).toEqual(['f01-ch-staging']);
    expect(guest.modules.F01?.bestScore).toBe(100);
    expect(guest.modules.F01?.bookmark).toBe(true);
    expect(guest.modules.F01?.lastCheckpoint).toBe('preset:abc-staging');

    const { bundle: userA } = await store.loadBundle('user:acct-a');
    expect(userA.modules.F01).toBeUndefined();

    // Preferences defaults and invalid saved values
    expect(await store.loadPreferences()).toEqual(DEFAULT_PREFERENCES);
    await store.backend.put('preferences', 'local', { locale: 'fr', theme: 'neon', motion: 'fast', textScale: 'huge' });
    expect(await store.loadPreferences()).toEqual(DEFAULT_PREFERENCES);
    const savedPrefs = await store.savePreferences({ locale: 'en', theme: 'light', motion: 'reduced', textScale: 'large' });
    expect(savedPrefs).toEqual({ locale: 'en', theme: 'light', motion: 'reduced', textScale: 'large' });
  });

  it('recovers from corrupt storage, exports/imports JSON safely, applies cloud records and resets', async () => {
    const backend = createMemoryBackend();
    await backend.put('bundles', 'guest', { broken: true });
    const store = createProgressStore(backend, () => '2026-12-22T12:00:00.000Z');

    const loaded = await store.loadBundle('guest');
    expect(loaded.recoveredFromCorrupt).toBe(true);
    expect(loaded.bundle.modules).toEqual({});

    await store.recordLessonCompleted('guest', 'F01', 'demo', 1);
    const exported = await store.exportBundle('guest', 'id');
    expect(exported.format).toBe('pahamin-progress');
    expect(exported.schemaVersion).toBe(STORAGE_SCHEMA_VERSION);
    expect(exported.records).toHaveLength(1);

    expect((await store.importJson('user:u1', '{not json')).ok).toBe(false);
    expect((await store.importJson('user:u1', JSON.stringify({ format: 'other' }))).ok).toBe(false);
    expect((await store.importJson('user:u1', 'x'.repeat(1_048_600))).ok).toBe(false);

    const imp = await store.importJson('user:u1', JSON.stringify(exported));
    expect(imp.ok).toBe(true);
    expect(imp.ok ? imp.importedCount : 0).toBe(1);

    // Older timestamp keeps existing bookmark/checkpoint; higher contentVersion replaces record
    const olderExport = {
      ...exported,
      records: [
        {
          ...exported.records[0]!,
          bestScore: 95,
          completedLessonIds: ['demo', 'staging'],
          bookmark: true,
          updatedAt: '2026-12-22T08:00:00.000Z',
        },
      ],
    };
    const imp2 = await store.importJson('user:u1', JSON.stringify(olderExport));
    expect(imp2.ok).toBe(true);
    expect(imp2.ok ? imp2.bundle.modules.F01?.bestScore : 0).toBe(95);
    expect(imp2.ok ? imp2.bundle.modules.F01?.bookmark : true).toBe(false);

    const v2Export = {
      ...exported,
      records: [{ ...exported.records[0]!, contentVersion: 2, bestScore: 60 }],
    };
    const imp3 = await store.importJson('user:u1', JSON.stringify(v2Export));
    expect(imp3.ok ? imp3.bundle.modules.F01?.contentVersion : 0).toBe(2);

    const acctExport = await store.exportBundle('user:u1', 'en');
    expect(acctExport.source).toBe('account');

    const cloudApplied = await store.applyCloudRecords('user:u1', 5, [makeRecord({ revision: 5 }), makeRecord({ moduleId: 'A01', revision: 5 })]);
    expect(cloudApplied.revision).toBe(5);
    expect(Object.keys(cloudApplied.modules)).toEqual(['F01', 'A01']);

    const reset = await store.resetNamespace('user:u1');
    expect(reset.modules).toEqual({});
  });
});

describe('merge and conflict resolution', () => {
  it('handles local-only, cloud-only, matching, un-bookmarking, and cloud-newer timestamps', () => {
    const local = {
      F01: makeLocal({
        completedLessonIds: ['demo', 'staging'],
        passedChallengeIds: ['f01-ch-staging'],
        bestScore: 70,
        bookmark: false,
        bookmarkChangedAtRevision: 2,
        revision: 2,
        updatedAt: '2026-12-22T11:00:00.000Z',
      }),
      A01: makeLocal({ moduleId: 'A01', bookmark: true, bookmarkChangedAtRevision: null, updatedAt: '2026-12-22T09:00:00.000Z' }),
      A03: makeLocal({ moduleId: 'A03' }),
    };
    const cloud = [
      makeRecord({
        completedLessonIds: ['demo', 'branching'],
        passedChallengeIds: ['f01-ch-conflict'],
        bestScore: 90,
        bookmark: true,
        revision: 2,
        updatedAt: '2026-12-22T10:30:00.000Z',
      }),
      makeRecord({
        moduleId: 'A01',
        bookmark: false,
        lastCheckpoint: 'lesson:sort',
        updatedAt: '2026-12-22T12:00:00.000Z',
      }),
      makeRecord({ moduleId: 'B01' }),
    ];

    const preview = computeMergePreview(local, cloud);
    expect(preview.conflicts).toHaveLength(0);
    expect(preview.merged.find((r) => r.moduleId === 'F01')?.bookmark).toBe(false);
    expect(preview.merged.find((r) => r.moduleId === 'A01')?.bookmark).toBe(false);
    expect(preview.merged.find((r) => r.moduleId === 'A01')?.lastCheckpoint).toBe('lesson:sort');
    expect(preview.merged.find((r) => r.moduleId === 'A03')).toBeDefined();
    expect(preview.merged.find((r) => r.moduleId === 'B01')).toBeDefined();
  });

  it('flags bookmark and contentVersion conflicts and applies all resolution strategies', () => {
    const local = {
      F01: makeLocal({ bookmark: false, bookmarkChangedAtRevision: 1, revision: 1, updatedAt: '2026-12-22T08:00:00.000Z' }),
      A01: makeLocal({ moduleId: 'A01', contentVersion: 2, bestScore: 100 }),
      B01: makeLocal({ moduleId: 'B01', contentVersion: 1, bestScore: 40 }),
    };
    const cloud = [
      makeRecord({ moduleId: 'F01', bookmark: true, revision: 3, updatedAt: '2026-12-22T12:00:00.000Z' }),
      makeRecord({ moduleId: 'A01', contentVersion: 1, bestScore: 50 }),
      makeRecord({ moduleId: 'B01', contentVersion: 2, bestScore: 80 }),
    ];

    const preview = computeMergePreview(local, cloud);
    expect(preview.conflicts.map((c) => `${c.moduleId}:${c.field}`).sort()).toEqual([
      'A01:content_version',
      'B01:content_version',
      'F01:bookmark',
    ]);

    expect(applyConflictResolution(local, cloud, { strategy: 'cancel' })).toBeNull();
    expect(applyConflictResolution(local, cloud, { strategy: 'keep_cloud' })?.find((r) => r.moduleId === 'A01')?.bestScore).toBe(50);

    const resolved = applyConflictResolution(local, cloud, {
      strategy: 'merge',
      choices: { F01: 'local', A01: 'cloud', B01: 'local' },
    });
    expect(resolved?.find((r) => r.moduleId === 'F01')?.bookmark).toBe(false);
    expect(resolved?.find((r) => r.moduleId === 'A01')?.contentVersion).toBe(1);
    expect(resolved?.find((r) => r.moduleId === 'B01')?.contentVersion).toBe(1);

    // Also test cloud choice on bookmark conflict & local choice on higher contentVersion
    const resolvedFlip = applyConflictResolution(local, cloud, {
      strategy: 'merge',
      choices: { F01: 'cloud', A01: 'local', B01: 'cloud' },
    });
    expect(resolvedFlip?.find((r) => r.moduleId === 'F01')?.bookmark).toBe(true);
    expect(resolvedFlip?.find((r) => r.moduleId === 'A01')?.contentVersion).toBe(2);
    expect(resolvedFlip?.find((r) => r.moduleId === 'B01')?.contentVersion).toBe(2);

    // Non-matching timestamps with null lastCheckpoint fallback
    const localNewer = {
      F01: makeLocal({ bookmark: false, bookmarkChangedAtRevision: 1, revision: 1, lastCheckpoint: null, updatedAt: '2026-12-22T14:00:00.000Z' }),
    };
    const cloudOlder = [makeRecord({ moduleId: 'F01', bookmark: true, revision: 3, lastCheckpoint: 'lesson:init', updatedAt: '2026-12-22T10:00:00.000Z' })];
    const pNewer = computeMergePreview(localNewer, cloudOlder);
    expect(pNewer.merged[0]?.bookmark).toBe(false);
    expect(pNewer.merged[0]?.lastCheckpoint).toBe('lesson:init');

    // Merge with omitted choice retains default preview winner
    const resolvedDefault = applyConflictResolution(local, cloud, { strategy: 'merge', choices: {} });
    expect(resolvedDefault?.find((r) => r.moduleId === 'F01')?.bookmark).toBe(true);
  });
});

describe('sync client', () => {
  it('handles unconfigured URL, empty push, retries, maxAttempts, 4xx, 409, 401 and network errors', async () => {
    expect(computeBackoffMs(1, () => 0)).toBe(500);
    expect(computeBackoffMs(3, () => 1)).toBe(2500);

    const store = createProgressStore(createMemoryBackend(), () => '2026-12-22T12:00:00.000Z');
    const unconfigured = createSyncClient({ apiBaseUrl: '', store });
    expect(await unconfigured.pull('user:u1', 'tok')).toEqual({ state: 'failed', code: 'SERVICE_NOT_CONFIGURED' });
    expect(await unconfigured.push('user:u1', 'tok')).toEqual({ state: 'failed', code: 'SERVICE_NOT_CONFIGURED' });

    const seenKeys: string[] = [];
    const responses: Array<Response | Error> = [
      new Response(JSON.stringify({ apiVersion: API_VERSION, revision: 0, status: 'committed', records: [] }), { status: 200 }),
      new Response(JSON.stringify({ apiVersion: API_VERSION, error: { code: 'RATE_LIMITED', requestId: 'r1' } }), { status: 429 }),
      new Response(
        JSON.stringify({ apiVersion: API_VERSION, revision: 1, status: 'committed', records: [makeRecord({ revision: 1 })] }),
        { status: 200 },
      ),
      new Response(
        JSON.stringify({
          apiVersion: API_VERSION,
          error: { code: 'REVISION_CONFLICT', requestId: 'r3' },
          current: { revision: 4, records: [makeRecord({ revision: 4, bookmark: true })] },
        }),
        { status: 409 },
      ),
      new Response(JSON.stringify({ apiVersion: API_VERSION, error: { code: 'SESSION_EXPIRED', requestId: 'r4' } }), { status: 401 }),
      new Response(JSON.stringify({ apiVersion: API_VERSION, error: { code: 'CONSENT_REQUIRED', requestId: 'r5' } }), { status: 403 }),
      new Response(JSON.stringify({ apiVersion: API_VERSION, error: { code: 'UPSTREAM_UNAVAILABLE', requestId: 'r6' } }), { status: 503 }),
      new Response(JSON.stringify({ apiVersion: API_VERSION, error: { code: 'UPSTREAM_UNAVAILABLE', requestId: 'r7' } }), { status: 503 }),
      new Error('offline'),
      new Error('offline'),
      new Response(JSON.stringify({ apiVersion: API_VERSION, error: { code: 'INTERNAL_ERROR', requestId: 'r8' } }), { status: 500 }),
      new Error('pull offline'),
      new Response(JSON.stringify({ apiVersion: API_VERSION, error: { code: 'SESSION_EXPIRED', requestId: 'r9' } }), { status: 401 }),
    ];

    const fetchMock = vi.fn<typeof fetch>(async (_url, init) => {
      if (init?.body) {
        const parsed = JSON.parse(String(init.body)) as { idempotencyKey: string };
        seenKeys.push(parsed.idempotencyKey);
      }
      const next = responses.shift();
      if (next instanceof Error) throw next;
      return next!;
    });

    const client = createSyncClient({
      apiBaseUrl: 'https://api.example.test/',
      store,
      fetchImpl: fetchMock,
      uuid: () => '11111111-1111-4111-8111-111111111111',
      random: () => 0,
      maxAttempts: 2,
    });

    // Empty bundle push is synced immediately
    expect(await client.push('user:u1', 'tok')).toEqual({ state: 'synced', revision: 0 });
    // Pull ok
    const pulled = await client.pull('user:u1', 'tok');
    expect('revision' in pulled).toBe(true);

    await store.recordLessonCompleted('user:u1', 'F01', 'demo', 1);
    expect((await client.push('user:u1', 'tok')).state).toBe('pending');
    expect(await client.getPendingJob('user:u1')).toBeDefined();
    expect(await client.push('user:u1', 'tok')).toEqual({ state: 'synced', revision: 1 });
    expect(seenKeys).toEqual([
      '11111111-1111-4111-8111-111111111111',
      '11111111-1111-4111-8111-111111111111',
    ]);

    expect((await client.push('user:u1', 'tok')).state).toBe('conflict');
    expect(await client.push('user:u1', 'tok')).toEqual({ state: 'needs_login' });
    expect(await client.push('user:u1', 'tok')).toEqual({ state: 'failed', code: 'CONSENT_REQUIRED' });

    // Exhaust maxAttempts=2 on 503
    expect((await client.push('user:u1', 'tok')).state).toBe('pending');
    expect(await client.push('user:u1', 'tok')).toEqual({ state: 'failed', code: 'UPSTREAM_UNAVAILABLE' });
    await client.clearQueue('user:u1');

    // Network errors exhaust maxAttempts=2
    expect((await client.push('user:u1', 'tok')).state).toBe('pending');
    expect(await client.push('user:u1', 'tok')).toEqual({ state: 'failed', code: 'NETWORK_ERROR' });
    await client.clearQueue('user:u1');

    // Pull error paths: 500, network error, 401
    expect(await client.pull('user:u1', 'tok')).toEqual({ state: 'failed', code: 'INTERNAL_ERROR' });
    expect((await client.pull('user:u1', 'tok') as { state: string }).state).toBe('pending');
    expect(await client.pull('user:u1', 'tok')).toEqual({ state: 'needs_login' });
  });
});
