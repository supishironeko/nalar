import { API_ENDPOINTS, API_VERSION } from '@pahamin/contracts';
import type {
  ApiErrorBody,
  ConflictItem,
  GetProgressResponse,
  ProgressRecord,
  PutProgressRequest,
  PutProgressResponse,
  RevisionConflictBody,
  StorageNamespace,
  SyncState,
} from '@pahamin/contracts';
import { computeMergePreview, stripLocalFields } from './merge.ts';
import type { ProgressStore } from './store.ts';

export type PendingSyncJob = {
  idempotencyKey: string;
  baseRevision: number;
  records: ProgressRecord[];
  attempts: number;
  nextAttemptAtMs: number;
};

export type SyncOutcome =
  | { state: 'synced'; revision: number }
  | { state: 'pending'; retryAfterMs: number; attempts: number }
  | { state: 'conflict'; cloudRevision: number; cloudRecords: ProgressRecord[]; conflicts: ConflictItem[] }
  | { state: 'needs_login' }
  | { state: 'failed'; code: string };

export type SyncClientOptions = {
  apiBaseUrl: string;
  store: ProgressStore;
  fetchImpl?: typeof fetch;
  nowMs?: () => number;
  random?: () => number;
  uuid?: () => string;
  maxAttempts?: number;
};

export function computeBackoffMs(attempt: number, random: () => number): number {
  const base = Math.min(30_000, 500 * Math.pow(2, Math.max(0, attempt - 1)));
  const jitter = Math.floor(base * 0.25 * random());
  return base + jitter;
}

export function createSyncClient(options: SyncClientOptions) {
  const fetchFn = options.fetchImpl ?? globalThis.fetch;
  const nowMs = options.nowMs ?? (() => Date.now());
  const random = options.random ?? (() => 0.5);
  const uuid = options.uuid ?? (() => crypto.randomUUID());
  const maxAttempts = options.maxAttempts ?? 4;
  const baseUrl = options.apiBaseUrl.replace(/\/+$/, '');

  async function pull(_namespace: StorageNamespace, sessionToken: string): Promise<GetProgressResponse | SyncOutcome> {
    if (!baseUrl) return { state: 'failed', code: 'SERVICE_NOT_CONFIGURED' };
    try {
      const res = await fetchFn(`${baseUrl}${API_ENDPOINTS.getProgress.path}`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${sessionToken}` },
      });
      if (res.status === 401) return { state: 'needs_login' };
      if (!res.ok) {
        const err = (await res.json().catch(() => null)) as ApiErrorBody | null;
        return { state: 'failed', code: err?.error?.code ?? `HTTP_${res.status}` };
      }
      const data = (await res.json()) as GetProgressResponse;
      return data;
    } catch {
      return { state: 'pending', retryAfterMs: computeBackoffMs(1, random), attempts: 1 };
    }
  }

  async function push(namespace: StorageNamespace, sessionToken: string): Promise<SyncOutcome> {
    if (!baseUrl) return { state: 'failed', code: 'SERVICE_NOT_CONFIGURED' };
    const { bundle } = await options.store.loadBundle(namespace);
    const queued = await options.store.backend.get<PendingSyncJob>('syncQueue', namespace);

    const records = queued?.records ?? Object.values(bundle.modules).filter(Boolean).map((m) => stripLocalFields(m!));
    if (records.length === 0) {
      return { state: 'synced', revision: bundle.revision };
    }

    const job: PendingSyncJob = queued ?? {
      idempotencyKey: uuid(),
      baseRevision: bundle.revision,
      records,
      attempts: 0,
      nextAttemptAtMs: nowMs(),
    };

    const body: PutProgressRequest = {
      apiVersion: API_VERSION,
      baseRevision: job.baseRevision,
      idempotencyKey: job.idempotencyKey,
      records: job.records,
    };

    try {
      const res = await fetchFn(`${baseUrl}${API_ENDPOINTS.putProgress.path}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify(body),
      });

      if (res.status === 401) {
        return { state: 'needs_login' };
      }

      if (res.status === 409) {
        const conflictBody = (await res.json()) as RevisionConflictBody;
        await options.store.backend.delete('syncQueue', namespace);
        const preview = computeMergePreview(bundle.modules, conflictBody.current.records);
        return {
          state: 'conflict',
          cloudRevision: conflictBody.current.revision,
          cloudRecords: conflictBody.current.records,
          conflicts: preview.conflicts,
        };
      }

      if (res.status === 429 || res.status >= 500) {
        const attempts = job.attempts + 1;
        const retryAfterMs = computeBackoffMs(attempts, random);
        if (attempts >= maxAttempts) {
          await options.store.backend.put('syncQueue', namespace, {
            ...job,
            attempts,
            nextAttemptAtMs: nowMs() + retryAfterMs,
          });
          return { state: 'failed', code: res.status === 429 ? 'RATE_LIMITED' : 'UPSTREAM_UNAVAILABLE' };
        }
        await options.store.backend.put('syncQueue', namespace, {
          ...job,
          attempts,
          nextAttemptAtMs: nowMs() + retryAfterMs,
        });
        return { state: 'pending', retryAfterMs, attempts };
      }

      if (!res.ok) {
        const err = (await res.json().catch(() => null)) as ApiErrorBody | null;
        return { state: 'failed', code: err?.error?.code ?? `HTTP_${res.status}` };
      }

      const data = (await res.json()) as PutProgressResponse;
      await options.store.backend.delete('syncQueue', namespace);
      await options.store.applyCloudRecords(namespace, data.revision, data.records);
      return { state: 'synced', revision: data.revision };
    } catch {
      const attempts = job.attempts + 1;
      const retryAfterMs = computeBackoffMs(attempts, random);
      await options.store.backend.put('syncQueue', namespace, {
        ...job,
        attempts,
        nextAttemptAtMs: nowMs() + retryAfterMs,
      });
      return attempts >= maxAttempts
        ? { state: 'failed', code: 'NETWORK_ERROR' }
        : { state: 'pending', retryAfterMs, attempts };
    }
  }

  async function clearQueue(namespace: StorageNamespace): Promise<void> {
    await options.store.backend.delete('syncQueue', namespace);
  }

  async function getPendingJob(namespace: StorageNamespace): Promise<PendingSyncJob | undefined> {
    return options.store.backend.get<PendingSyncJob>('syncQueue', namespace);
  }

  return { pull, push, clearQueue, getPendingJob };
}

export type SyncStatusSummary = {
  state: SyncState;
  pendingCount: number;
  lastErrorCode: string | null;
};
