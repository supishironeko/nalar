import type { AuthPurpose, Locale, ProgressRecord, UserProfile } from '@pahamin/contracts';

export type StoredUser = UserProfile & {
  googleSubHash: string;
  revision: number;
  updatedAt: string;
  deletedAt: string | null;
};

export type StoredChallenge = {
  challengeId: string;
  nonce: string;
  purpose: AuthPurpose;
  expiresAt: string;
  usedAt: string | null;
};

export type StoredSession = {
  tokenHash: string;
  userId: string;
  expiresAt: string;
  revokedAt: string | null;
  createdAt: string;
};

export type StoredIdempotency = {
  requestHash: string;
  responseJson: string;
  expiresAt: string;
};

export type OutboxItem = {
  id: string;
  userId: string;
  kind: 'upsert_progress' | 'delete_account';
  payloadJson: string;
  attempts: number;
  status: 'pending' | 'committed' | 'cancelled';
  updatedAt: string;
};

export type ApiStore = {
  createChallenge(challenge: StoredChallenge): Promise<void>;
  consumeChallenge(challengeId: string, purpose: AuthPurpose, nowIso: string): Promise<StoredChallenge | null>;

  findUserBySubHash(googleSubHash: string): Promise<StoredUser | null>;
  findUserById(userId: string): Promise<StoredUser | null>;
  upsertUser(user: StoredUser): Promise<void>;

  createSession(session: StoredSession): Promise<void>;
  findSession(tokenHash: string): Promise<StoredSession | null>;
  revokeSession(tokenHash: string, nowIso: string): Promise<void>;
  revokeAllUserSessions(userId: string, nowIso: string): Promise<void>;

  getProgress(userId: string): Promise<{ revision: number; records: ProgressRecord[]; hasPendingOutbox: boolean }>;
  getIdempotency(userId: string, key: string, nowIso: string): Promise<StoredIdempotency | null>;
  commitProgressBatch(params: {
    userId: string;
    baseRevision: number;
    records: ProgressRecord[];
    idempotencyKey: string;
    requestHash: string;
    nowIso: string;
    expiresAt: string;
    outboxId: string;
  }): Promise<
    | { ok: true; revision: number; records: ProgressRecord[]; responseJson: string }
    | { ok: false; conflict: { revision: number; records: ProgressRecord[] } }
  >;

  markOutboxStatus(outboxId: string, status: OutboxItem['status'], nowIso: string): Promise<void>;
  listPendingOutbox(userId?: string): Promise<OutboxItem[]>;
  deleteAccountData(userId: string, nowIso: string): Promise<void>;
};

export function createMemoryApiStore(): ApiStore {
  const usersById = new Map<string, StoredUser>();
  const userIdBySub = new Map<string, string>();
  const challenges = new Map<string, StoredChallenge>();
  const sessions = new Map<string, StoredSession>();
  const progressByUser = new Map<string, Map<string, ProgressRecord>>();
  const idempotency = new Map<string, StoredIdempotency>();
  const outbox = new Map<string, OutboxItem>();

  return {
    async createChallenge(ch) {
      challenges.set(ch.challengeId, { ...ch });
    },

    async consumeChallenge(challengeId, purpose, nowIso) {
      const ch = challenges.get(challengeId);
      if (!ch || ch.purpose !== purpose || ch.usedAt !== null || ch.expiresAt <= nowIso) {
        return null;
      }
      ch.usedAt = nowIso;
      return { ...ch };
    },

    async findUserBySubHash(googleSubHash) {
      const id = userIdBySub.get(googleSubHash);
      if (!id) return null;
      const u = usersById.get(id);
      return u && !u.deletedAt ? { ...u } : null;
    },

    async findUserById(userId) {
      const u = usersById.get(userId);
      return u && !u.deletedAt ? { ...u } : null;
    },

    async upsertUser(user) {
      usersById.set(user.userId, { ...user });
      if (!user.deletedAt) userIdBySub.set(user.googleSubHash, user.userId);
    },

    async createSession(session) {
      sessions.set(session.tokenHash, { ...session });
    },

    async findSession(tokenHash) {
      const s = sessions.get(tokenHash);
      return s ? { ...s } : null;
    },

    async revokeSession(tokenHash, nowIso) {
      const s = sessions.get(tokenHash);
      if (s && !s.revokedAt) s.revokedAt = nowIso;
    },

    async revokeAllUserSessions(userId, nowIso) {
      for (const s of sessions.values()) {
        if (s.userId === userId && !s.revokedAt) s.revokedAt = nowIso;
      }
    },

    async getProgress(userId) {
      const user = usersById.get(userId);
      const map = progressByUser.get(userId);
      const records = map ? [...map.values()].map((r) => ({ ...r })) : [];
      const hasPendingOutbox = [...outbox.values()].some(
        (item) => item.userId === userId && item.status === 'pending',
      );
      return { revision: user?.revision ?? 0, records, hasPendingOutbox };
    },

    async getIdempotency(userId, key, nowIso) {
      const rec = idempotency.get(`${userId}:${key}`);
      if (!rec || rec.expiresAt <= nowIso) return null;
      return { ...rec };
    },

    async commitProgressBatch(params) {
      const user = usersById.get(params.userId);
      if (!user || user.deletedAt) {
        return { ok: false, conflict: { revision: 0, records: [] } };
      }
      const map = progressByUser.get(params.userId) ?? new Map<string, ProgressRecord>();
      if (user.revision !== params.baseRevision) {
        return { ok: false, conflict: { revision: user.revision, records: [...map.values()] } };
      }

      const nextRev = user.revision + 1;
      for (const rec of params.records) {
        map.set(rec.moduleId, { ...rec, revision: nextRev, updatedAt: params.nowIso });
      }
      progressByUser.set(params.userId, map);
      user.revision = nextRev;
      user.updatedAt = params.nowIso;

      const allRecords = [...map.values()].map((r) => ({ ...r }));
      const responseJson = JSON.stringify({
        apiVersion: 1,
        revision: nextRev,
        status: 'pending',
        records: allRecords,
      });

      idempotency.set(`${params.userId}:${params.idempotencyKey}`, {
        requestHash: params.requestHash,
        responseJson,
        expiresAt: params.expiresAt,
      });

      outbox.set(params.outboxId, {
        id: params.outboxId,
        userId: params.userId,
        kind: 'upsert_progress',
        payloadJson: JSON.stringify(allRecords),
        attempts: 0,
        status: 'pending',
        updatedAt: params.nowIso,
      });

      return { ok: true, revision: nextRev, records: allRecords, responseJson };
    },

    async markOutboxStatus(outboxId, status, nowIso) {
      const item = outbox.get(outboxId);
      if (item) {
        item.status = status;
        item.updatedAt = nowIso;
      }
    },

    async listPendingOutbox(userId) {
      return [...outbox.values()]
        .filter((item) => item.status === 'pending' && (!userId || item.userId === userId))
        .map((item) => ({ ...item }));
    },

    async deleteAccountData(userId, nowIso) {
      const user = usersById.get(userId);
      if (user) {
        user.deletedAt = nowIso;
        user.updatedAt = nowIso;
        userIdBySub.delete(user.googleSubHash);
      }
      progressByUser.delete(userId);
      for (const s of sessions.values()) {
        if (s.userId === userId) s.revokedAt = nowIso;
      }
      for (const item of outbox.values()) {
        if (item.userId === userId && item.status === 'pending') {
          item.status = 'cancelled';
          item.updatedAt = nowIso;
        }
      }
      for (const key of idempotency.keys()) {
        if (key.startsWith(`${userId}:`)) idempotency.delete(key);
      }
    },
  };
}

export type D1PreparedStatementLike = {
  bind(...values: unknown[]): D1PreparedStatementLike;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<{ meta: { changes?: number } }>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
};

export type D1DatabaseLike = {
  prepare(query: string): D1PreparedStatementLike;
  batch<T = unknown>(statements: D1PreparedStatementLike[]): Promise<T[]>;
};

export function createD1ApiStore(db: D1DatabaseLike): ApiStore {
  return {
    async createChallenge(ch) {
      await db
        .prepare('INSERT INTO auth_challenges (challenge_id, nonce, purpose, expires_at, used_at) VALUES (?, ?, ?, ?, NULL)')
        .bind(ch.challengeId, ch.nonce, ch.purpose, ch.expiresAt)
        .run();
    },

    async consumeChallenge(challengeId, purpose, nowIso) {
      const res = await db
        .prepare(
          'UPDATE auth_challenges SET used_at = ? WHERE challenge_id = ? AND purpose = ? AND used_at IS NULL AND expires_at > ? RETURNING challenge_id, nonce, purpose, expires_at, used_at',
        )
        .bind(nowIso, challengeId, purpose, nowIso)
        .first<{ challenge_id: string; nonce: string; purpose: AuthPurpose; expires_at: string; used_at: string }>();
      if (!res) return null;
      return {
        challengeId: res.challenge_id,
        nonce: res.nonce,
        purpose: res.purpose,
        expiresAt: res.expires_at,
        usedAt: res.used_at,
      };
    },

    async findUserBySubHash(googleSubHash) {
      const row = await db
        .prepare('SELECT * FROM users WHERE google_sub_hash = ? AND deleted_at IS NULL')
        .bind(googleSubHash)
        .first<Record<string, unknown>>();
      if (!row) return null;
      return {
        userId: String(row.user_id),
        googleSubHash: String(row.google_sub_hash),
        locale: (row.locale === 'en' ? 'en' : 'id') as Locale,
        syncConsentAt: row.sync_consent_at ? String(row.sync_consent_at) : null,
        revision: Number(row.revision),
        createdAt: String(row.created_at),
        updatedAt: String(row.updated_at),
        deletedAt: null,
      };
    },

    async findUserById(userId) {
      const row = await db
        .prepare('SELECT * FROM users WHERE user_id = ? AND deleted_at IS NULL')
        .bind(userId)
        .first<Record<string, unknown>>();
      if (!row) return null;
      return {
        userId: String(row.user_id),
        googleSubHash: String(row.google_sub_hash),
        locale: (row.locale === 'en' ? 'en' : 'id') as Locale,
        syncConsentAt: row.sync_consent_at ? String(row.sync_consent_at) : null,
        revision: Number(row.revision),
        createdAt: String(row.created_at),
        updatedAt: String(row.updated_at),
        deletedAt: null,
      };
    },

    async upsertUser(user) {
      await db
        .prepare(
          'INSERT INTO users (user_id, google_sub_hash, locale, sync_consent_at, revision, created_at, updated_at, deleted_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET locale = excluded.locale, sync_consent_at = excluded.sync_consent_at, updated_at = excluded.updated_at',
        )
        .bind(
          user.userId,
          user.googleSubHash,
          user.locale,
          user.syncConsentAt,
          user.revision,
          user.createdAt,
          user.updatedAt,
          user.deletedAt,
        )
        .run();
    },

    async createSession(session) {
      await db
        .prepare('INSERT INTO sessions (token_hash, user_id, expires_at, revoked_at, created_at) VALUES (?, ?, ?, NULL, ?)')
        .bind(session.tokenHash, session.userId, session.expiresAt, session.createdAt)
        .run();
    },

    async findSession(tokenHash) {
      const row = await db
        .prepare('SELECT * FROM sessions WHERE token_hash = ?')
        .bind(tokenHash)
        .first<Record<string, unknown>>();
      if (!row) return null;
      return {
        tokenHash: String(row.token_hash),
        userId: String(row.user_id),
        expiresAt: String(row.expires_at),
        revokedAt: row.revoked_at ? String(row.revoked_at) : null,
        createdAt: String(row.created_at),
      };
    },

    async revokeSession(tokenHash, nowIso) {
      await db.prepare('UPDATE sessions SET revoked_at = ? WHERE token_hash = ? AND revoked_at IS NULL').bind(nowIso, tokenHash).run();
    },

    async revokeAllUserSessions(userId, nowIso) {
      await db.prepare('UPDATE sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL').bind(nowIso, userId).run();
    },

    async getProgress(userId) {
      const user = await db.prepare('SELECT revision FROM users WHERE user_id = ? AND deleted_at IS NULL').bind(userId).first<{ revision: number }>();
      const rows = await db.prepare('SELECT * FROM progress_records WHERE user_id = ?').bind(userId).all<Record<string, unknown>>();
      const outboxPending = await db
        .prepare("SELECT 1 FROM sync_outbox WHERE user_id = ? AND status = 'pending' LIMIT 1")
        .bind(userId)
        .first();
      const records: ProgressRecord[] = rows.results.map((r: Record<string, unknown>) => ({
        moduleId: String(r.module_id) as ProgressRecord['moduleId'],
        contentVersion: Number(r.content_version),
        completedLessonIds: JSON.parse(String(r.completed_lesson_ids)) as string[],
        bestScore: Number(r.best_score),
        passedChallengeIds: JSON.parse(String(r.passed_challenge_ids)) as string[],
        bookmark: Boolean(r.bookmark),
        lastCheckpoint: r.last_checkpoint ? String(r.last_checkpoint) : null,
        revision: Number(r.revision),
        updatedAt: String(r.updated_at),
      }));
      return { revision: user?.revision ?? 0, records, hasPendingOutbox: Boolean(outboxPending) };
    },

    async getIdempotency(userId, key, nowIso) {
      const row = await db
        .prepare('SELECT request_hash, response_json, expires_at FROM idempotency_keys WHERE user_id = ? AND idempotency_key = ? AND expires_at > ?')
        .bind(userId, key, nowIso)
        .first<{ request_hash: string; response_json: string; expires_at: string }>();
      if (!row) return null;
      return { requestHash: row.request_hash, responseJson: row.response_json, expiresAt: row.expires_at };
    },

    async commitProgressBatch(params) {
      const nextRev = params.baseRevision + 1;
      // Conditional atomic revision bump
      const bumped = await db
        .prepare('UPDATE users SET revision = ?, updated_at = ? WHERE user_id = ? AND revision = ? AND deleted_at IS NULL')
        .bind(nextRev, params.nowIso, params.userId, params.baseRevision)
        .run();
      if (!bumped.meta.changes) {
        const current = await this.getProgress(params.userId);
        return { ok: false, conflict: { revision: current.revision, records: current.records } };
      }
      const stmts: D1PreparedStatementLike[] = params.records.map((rec) =>
        db
          .prepare(
            'INSERT INTO progress_records (user_id, module_id, content_version, completed_lesson_ids, best_score, passed_challenge_ids, bookmark, last_checkpoint, revision, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(user_id, module_id) DO UPDATE SET content_version = excluded.content_version, completed_lesson_ids = excluded.completed_lesson_ids, best_score = excluded.best_score, passed_challenge_ids = excluded.passed_challenge_ids, bookmark = excluded.bookmark, last_checkpoint = excluded.last_checkpoint, revision = excluded.revision, updated_at = excluded.updated_at',
          )
          .bind(
            params.userId,
            rec.moduleId,
            rec.contentVersion,
            JSON.stringify(rec.completedLessonIds),
            rec.bestScore,
            JSON.stringify(rec.passedChallengeIds),
            rec.bookmark ? 1 : 0,
            rec.lastCheckpoint,
            nextRev,
            params.nowIso,
          ),
      );
      await db.batch(stmts);
      const latest = await this.getProgress(params.userId);
      const responseJson = JSON.stringify({
        apiVersion: 1,
        revision: nextRev,
        status: 'pending',
        records: latest.records,
      });
      await db.batch([
        db
          .prepare('INSERT OR REPLACE INTO idempotency_keys (user_id, idempotency_key, request_hash, response_json, expires_at) VALUES (?, ?, ?, ?, ?)')
          .bind(params.userId, params.idempotencyKey, params.requestHash, responseJson, params.expiresAt),
        db
          .prepare("INSERT INTO sync_outbox (id, user_id, kind, payload_json, attempts, status, updated_at) VALUES (?, ?, 'upsert_progress', ?, 0, 'pending', ?)")
          .bind(params.outboxId, params.userId, JSON.stringify(latest.records), params.nowIso),
      ]);
      return { ok: true, revision: nextRev, records: latest.records, responseJson };
    },

    async markOutboxStatus(outboxId, status, nowIso) {
      await db.prepare('UPDATE sync_outbox SET status = ?, updated_at = ? WHERE id = ?').bind(status, nowIso, outboxId).run();
    },

    async listPendingOutbox(userId) {
      const stmt = userId
        ? db.prepare("SELECT * FROM sync_outbox WHERE status = 'pending' AND user_id = ?").bind(userId)
        : db.prepare("SELECT * FROM sync_outbox WHERE status = 'pending'");
      const rows = await stmt.all<Record<string, unknown>>();
      return rows.results.map((r) => ({
        id: String(r.id),
        userId: String(r.user_id),
        kind: (r.kind === 'delete_account' ? 'delete_account' : 'upsert_progress') as OutboxItem['kind'],
        payloadJson: String(r.payload_json),
        attempts: Number(r.attempts),
        status: 'pending' as const,
        updatedAt: String(r.updated_at),
      }));
    },

    async deleteAccountData(userId, nowIso) {
      await db.batch([
        db.prepare('UPDATE users SET deleted_at = ?, updated_at = ? WHERE user_id = ?').bind(nowIso, nowIso, userId),
        db.prepare('DELETE FROM progress_records WHERE user_id = ?').bind(userId),
        db.prepare('UPDATE sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL').bind(nowIso, userId),
        db.prepare("UPDATE sync_outbox SET status = 'cancelled', updated_at = ? WHERE user_id = ? AND status = 'pending'").bind(nowIso, userId),
        db.prepare('DELETE FROM idempotency_keys WHERE user_id = ?').bind(userId),
      ]);
    },
  };
}
