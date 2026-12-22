import {
  DEFAULT_LOCALE,
  parseExportEnvelope,
  parseUserProgressBundle,
  STORAGE_LIMITS,
  STORAGE_SCHEMA_VERSION,
} from '@pahamin/contracts';
import type {
  ActivityEntry,
  ExportEnvelope,
  Locale,
  LocalPreferences,
  ModuleId,
  ModuleProgress,
  ProgressRecord,
  StorageNamespace,
  UserProgressBundle,
} from '@pahamin/contracts';
import type { KeyValueBackend } from './idb.ts';
import { stripLocalFields } from './merge.ts';

export const DEFAULT_PREFERENCES: Readonly<LocalPreferences> = Object.freeze({
  locale: DEFAULT_LOCALE,
  theme: 'system',
  motion: 'system',
  textScale: 'normal',
});

export type ImportResult =
  | { ok: true; importedCount: number; bundle: UserProgressBundle }
  | { ok: false; errors: string[] };

export function createEmptyBundle(namespace: StorageNamespace, nowIso: string): UserProgressBundle {
  return {
    schemaVersion: STORAGE_SCHEMA_VERSION,
    namespace,
    revision: 0,
    updatedAt: nowIso,
    modules: {},
    activity: [],
  };
}

export type ProgressStore = {
  readonly backend: KeyValueBackend;
  loadBundle(namespace: StorageNamespace): Promise<{ bundle: UserProgressBundle; recoveredFromCorrupt: boolean }>;
  saveBundle(bundle: UserProgressBundle): Promise<void>;
  markModuleOpened(namespace: StorageNamespace, moduleId: ModuleId, contentVersion: number): Promise<UserProgressBundle>;
  recordLessonCompleted(
    namespace: StorageNamespace,
    moduleId: ModuleId,
    lessonId: string,
    contentVersion: number,
    checkpoint?: string | null,
  ): Promise<UserProgressBundle>;
  recordChallengePassed(
    namespace: StorageNamespace,
    moduleId: ModuleId,
    challengeId: string,
    contentVersion: number,
  ): Promise<UserProgressBundle>;
  recordQuizScore(
    namespace: StorageNamespace,
    moduleId: ModuleId,
    score: number,
    contentVersion: number,
  ): Promise<UserProgressBundle>;
  setBookmark(
    namespace: StorageNamespace,
    moduleId: ModuleId,
    bookmarked: boolean,
    contentVersion: number,
  ): Promise<UserProgressBundle>;
  setCheckpoint(
    namespace: StorageNamespace,
    moduleId: ModuleId,
    checkpoint: string | null,
    contentVersion: number,
  ): Promise<UserProgressBundle>;
  applyCloudRecords(
    namespace: StorageNamespace,
    revision: number,
    records: readonly ProgressRecord[],
  ): Promise<UserProgressBundle>;
  resetNamespace(namespace: StorageNamespace): Promise<UserProgressBundle>;
  exportBundle(namespace: StorageNamespace, locale: Locale): Promise<ExportEnvelope>;
  importJson(namespace: StorageNamespace, rawJson: string): Promise<ImportResult>;
  loadPreferences(): Promise<LocalPreferences>;
  savePreferences(prefs: Partial<LocalPreferences>): Promise<LocalPreferences>;
};

export function createProgressStore(
  backend: KeyValueBackend,
  now: () => string = () => new Date().toISOString(),
): ProgressStore {
  function pushActivity(bundle: UserProgressBundle, entry: ActivityEntry): ActivityEntry[] {
    return [entry, ...bundle.activity].slice(0, STORAGE_LIMITS.activityEntries);
  }

  function ensureModule(
    bundle: UserProgressBundle,
    moduleId: ModuleId,
    contentVersion: number,
    timestamp: string,
  ): ModuleProgress {
    const existing = bundle.modules[moduleId];
    if (existing) return existing;
    return {
      moduleId,
      contentVersion,
      completedLessonIds: [],
      bestScore: 0,
      passedChallengeIds: [],
      bookmark: false,
      lastCheckpoint: null,
      revision: 0,
      updatedAt: timestamp,
      openedAt: timestamp,
      bookmarkChangedAtRevision: null,
    };
  }

  async function loadBundle(
    namespace: StorageNamespace,
  ): Promise<{ bundle: UserProgressBundle; recoveredFromCorrupt: boolean }> {
    const raw = await backend.get<unknown>('bundles', namespace);
    if (raw === undefined) {
      return { bundle: createEmptyBundle(namespace, now()), recoveredFromCorrupt: false };
    }
    const parsed = parseUserProgressBundle(raw);
    if (!parsed.ok || parsed.value.namespace !== namespace) {
      const fresh = createEmptyBundle(namespace, now());
      await backend.put('bundles', namespace, fresh);
      return { bundle: fresh, recoveredFromCorrupt: true };
    }
    return { bundle: parsed.value, recoveredFromCorrupt: false };
  }

  async function saveBundle(bundle: UserProgressBundle): Promise<void> {
    await backend.put('bundles', bundle.namespace, bundle);
  }

  async function mutateModule(
    namespace: StorageNamespace,
    moduleId: ModuleId,
    contentVersion: number,
    updater: (current: ModuleProgress, ts: string) => { next: ModuleProgress; activity?: ActivityEntry },
  ): Promise<UserProgressBundle> {
    const { bundle } = await loadBundle(namespace);
    const ts = now();
    const base = ensureModule(bundle, moduleId, contentVersion, ts);
    const { next, activity } = updater(base, ts);
    const updated: UserProgressBundle = {
      ...bundle,
      updatedAt: ts,
      modules: { ...bundle.modules, [moduleId]: next },
      activity: activity ? pushActivity(bundle, activity) : bundle.activity,
    };
    await saveBundle(updated);
    return updated;
  }

  return {
    backend,
    loadBundle,
    saveBundle,

    markModuleOpened(namespace, moduleId, contentVersion) {
      return mutateModule(namespace, moduleId, contentVersion, (cur, ts) => {
        const isFirstOpen = cur.openedAt === ts && cur.completedLessonIds.length === 0 && cur.bestScore === 0;
        return {
          next: { ...cur, updatedAt: ts },
          activity: isFirstOpen ? { at: ts, moduleId, kind: 'opened', refId: null } : undefined,
        };
      });
    },

    recordLessonCompleted(namespace, moduleId, lessonId, contentVersion, checkpoint) {
      return mutateModule(namespace, moduleId, contentVersion, (cur, ts) => {
        const already = cur.completedLessonIds.includes(lessonId);
        const completedLessonIds = already
          ? cur.completedLessonIds
          : [...cur.completedLessonIds, lessonId].slice(0, STORAGE_LIMITS.lessonsPerModule);
        return {
          next: {
            ...cur,
            contentVersion,
            completedLessonIds,
            lastCheckpoint: checkpoint !== undefined ? checkpoint : cur.lastCheckpoint,
            updatedAt: ts,
          },
          activity: already ? undefined : { at: ts, moduleId, kind: 'lesson_completed', refId: lessonId },
        };
      });
    },

    recordChallengePassed(namespace, moduleId, challengeId, contentVersion) {
      return mutateModule(namespace, moduleId, contentVersion, (cur, ts) => {
        const already = cur.passedChallengeIds.includes(challengeId);
        const passedChallengeIds = already
          ? cur.passedChallengeIds
          : [...cur.passedChallengeIds, challengeId].slice(0, STORAGE_LIMITS.challengesPerModule);
        return {
          next: {
            ...cur,
            contentVersion,
            passedChallengeIds,
            updatedAt: ts,
          },
          activity: already ? undefined : { at: ts, moduleId, kind: 'challenge_passed', refId: challengeId },
        };
      });
    },

    recordQuizScore(namespace, moduleId, score, contentVersion) {
      const clamped = Math.max(0, Math.min(100, Math.round(score)));
      return mutateModule(namespace, moduleId, contentVersion, (cur, ts) => ({
        next: {
          ...cur,
          contentVersion,
          bestScore: Math.max(cur.bestScore, clamped),
          updatedAt: ts,
        },
        activity: { at: ts, moduleId, kind: 'quiz_submitted', refId: String(clamped) },
      }));
    },

    setBookmark(namespace, moduleId, bookmarked, contentVersion) {
      return mutateModule(namespace, moduleId, contentVersion, (cur, ts) => ({
        next: {
          ...cur,
          contentVersion,
          bookmark: bookmarked,
          bookmarkChangedAtRevision: cur.revision,
          updatedAt: ts,
        },
      }));
    },

    setCheckpoint(namespace, moduleId, checkpoint, contentVersion) {
      return mutateModule(namespace, moduleId, contentVersion, (cur, ts) => ({
        next: {
          ...cur,
          contentVersion,
          lastCheckpoint: checkpoint,
          updatedAt: ts,
        },
      }));
    },

    async applyCloudRecords(namespace, revision, records) {
      const { bundle } = await loadBundle(namespace);
      const ts = now();
      const modules: Partial<Record<ModuleId, ModuleProgress>> = {};
      for (const rec of records) {
        const prev = bundle.modules[rec.moduleId];
        modules[rec.moduleId] = {
          ...rec,
          openedAt: prev?.openedAt ?? rec.updatedAt,
          bookmarkChangedAtRevision: null,
        };
      }
      const next: UserProgressBundle = {
        ...bundle,
        revision,
        updatedAt: ts,
        modules,
      };
      await saveBundle(next);
      return next;
    },

    async resetNamespace(namespace) {
      const empty = createEmptyBundle(namespace, now());
      await saveBundle(empty);
      await backend.delete('syncQueue', namespace);
      return empty;
    },

    async exportBundle(namespace, locale) {
      const { bundle } = await loadBundle(namespace);
      const records = Object.values(bundle.modules)
        .filter((m): m is ModuleProgress => Boolean(m))
        .map(stripLocalFields);
      return {
        format: 'pahamin-progress',
        schemaVersion: STORAGE_SCHEMA_VERSION,
        exportedAt: now(),
        source: namespace === 'guest' ? 'guest' : 'account',
        locale,
        records,
      };
    },

    async importJson(namespace, rawJson) {
      const byteLength = new TextEncoder().encode(rawJson).byteLength;
      if (byteLength > STORAGE_LIMITS.importBytes) {
        return { ok: false, errors: ['import: file exceeds 1 MiB limit'] };
      }
      let decoded: unknown;
      try {
        decoded = JSON.parse(rawJson);
      } catch {
        return { ok: false, errors: ['import: invalid JSON'] };
      }
      const parsed = parseExportEnvelope(decoded);
      if (!parsed.ok) {
        return { ok: false, errors: parsed.errors };
      }

      const { bundle } = await loadBundle(namespace);
      const ts = now();
      const nextModules: Partial<Record<ModuleId, ModuleProgress>> = { ...bundle.modules };
      for (const rec of parsed.value.records) {
        const existing = nextModules[rec.moduleId];
        if (!existing) {
          nextModules[rec.moduleId] = {
            ...rec,
            openedAt: rec.updatedAt,
            bookmarkChangedAtRevision: null,
          };
        } else if (existing.contentVersion === rec.contentVersion) {
          const lessons = [...new Set([...existing.completedLessonIds, ...rec.completedLessonIds])].slice(
            0,
            STORAGE_LIMITS.lessonsPerModule,
          );
          const challenges = [...new Set([...existing.passedChallengeIds, ...rec.passedChallengeIds])].slice(
            0,
            STORAGE_LIMITS.challengesPerModule,
          );
          nextModules[rec.moduleId] = {
            ...existing,
            completedLessonIds: lessons,
            passedChallengeIds: challenges,
            bestScore: Math.max(existing.bestScore, rec.bestScore),
            bookmark: rec.updatedAt >= existing.updatedAt ? rec.bookmark : existing.bookmark,
            lastCheckpoint: rec.updatedAt >= existing.updatedAt ? rec.lastCheckpoint : existing.lastCheckpoint,
            updatedAt: ts,
          };
        } else if (rec.contentVersion > existing.contentVersion) {
          nextModules[rec.moduleId] = {
            ...rec,
            openedAt: existing.openedAt,
            bookmarkChangedAtRevision: null,
          };
        }
      }
      const updated: UserProgressBundle = {
        ...bundle,
        updatedAt: ts,
        modules: nextModules,
      };
      await saveBundle(updated);
      return { ok: true, importedCount: parsed.value.records.length, bundle: updated };
    },

    async loadPreferences() {
      const saved = await backend.get<Partial<LocalPreferences>>('preferences', 'local');
      if (!saved || typeof saved !== 'object') return { ...DEFAULT_PREFERENCES };
      return {
        locale: saved.locale === 'en' ? 'en' : 'id',
        theme: saved.theme === 'light' || saved.theme === 'dark' ? saved.theme : 'system',
        motion: saved.motion === 'reduced' ? 'reduced' : 'system',
        textScale: saved.textScale === 'large' ? 'large' : 'normal',
      };
    },

    async savePreferences(prefs) {
      const current = await this.loadPreferences();
      const next: LocalPreferences = { ...current, ...prefs };
      await backend.put('preferences', 'local', next);
      return next;
    },
  };
}
