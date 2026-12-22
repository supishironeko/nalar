import { isLocale } from './locale.ts';
import type { Locale } from './locale.ts';
import { isModuleId, MODULE_IDS } from './modules.ts';
import type { ModuleId } from './modules.ts';
import {
  CHECKPOINT_PATTERN, checkKeys, isIntegerIn, isRecord, isSafeId, isUniqueIdList, isUtcTimestamp,
} from './validation.ts';
import type { ValidationResult } from './validation.ts';

export const STORAGE_SCHEMA_VERSION = 1;
export const STORAGE_DB_NAME = 'pahamin';

export const STORAGE_LIMITS = {
  lessonsPerModule: 40,
  challengesPerModule: 20,
  activityEntries: 200,
  importBytes: 1_048_576,
  maxRevision: 1_000_000_000,
  maxContentVersion: 100_000,
} as const;

/** Finishing the guided demo is stored as this lesson, so it fits the Sheets columns as they are. */
export const DEMO_LESSON_ID = 'demo';
/** Two of three correct answers, rounded to a whole percentage. */
export const QUIZ_PASS_SCORE = 67;

export type ModuleStatus = 'not_started' | 'opened' | 'in_progress' | 'completed';

/** The part of module progress that leaves the device. One record is one row in the Progress tab. */
export type ProgressRecord = {
  moduleId: ModuleId;
  contentVersion: number;
  completedLessonIds: string[];
  /** Best quiz attempt, 0 to 100. */
  bestScore: number;
  passedChallengeIds: string[];
  bookmark: boolean;
  /** A lesson, preset or step reference. Never learner input. */
  lastCheckpoint: string | null;
  /** Last server revision that included this record. 0 means it never synced. */
  revision: number;
  updatedAt: string;
};

export type ModuleProgress = ProgressRecord & {
  openedAt: string;
  /**
   * Revision an unsynced bookmark change was based on, or null when there is no such change.
   * It lets a merge see a removed bookmark, which a plain union would bring back.
   */
  bookmarkChangedAtRevision: number | null;
};

export type ActivityEntry = {
  at: string;
  moduleId: ModuleId;
  kind: 'opened' | 'lesson_completed' | 'challenge_passed' | 'quiz_submitted';
  refId: string | null;
};

/** `user:` is followed by the internal random ID, never an email address or Google `sub`. */
export type StorageNamespace = 'guest' | `user:${string}`;

export type UserProgressBundle = {
  schemaVersion: typeof STORAGE_SCHEMA_VERSION;
  namespace: StorageNamespace;
  /** Last account revision seen from the server. Always 0 for guests. */
  revision: number;
  updatedAt: string;
  modules: Partial<Record<ModuleId, ModuleProgress>>;
  /** Newest first, local only. */
  activity: ActivityEntry[];
};

export type LocalPreferences = {
  locale: Locale;
  theme: 'system' | 'light' | 'dark';
  motion: 'system' | 'reduced';
  textScale: 'normal' | 'large';
};

export type SyncState = 'local_only' | 'pending' | 'synced' | 'conflict' | 'needs_login' | 'failed';

export type ConflictItem = {
  moduleId: ModuleId;
  field: 'bookmark' | 'content_version';
  local: ProgressRecord;
  cloud: ProgressRecord;
};

export type ConflictResolution =
  | { strategy: 'merge'; choices: Partial<Record<ModuleId, 'local' | 'cloud'>> }
  | { strategy: 'keep_cloud' }
  | { strategy: 'cancel' };

export type ExportEnvelope = {
  format: 'pahamin-progress';
  schemaVersion: typeof STORAGE_SCHEMA_VERSION;
  exportedAt: string;
  source: 'guest' | 'account';
  locale: Locale;
  records: ProgressRecord[];
};

export type CompletionRequirement = { challengeIds: readonly string[] };

export function toQuizScore(correct: number, total: number): number {
  if (!isIntegerIn(total, 1, 100) || !isIntegerIn(correct, 0, total)) {
    throw new RangeError('Quiz score needs 0 <= correct <= total and 1 <= total <= 100');
  }
  return Math.round((correct / total) * 100);
}

/** The only definition of "completed". Derive the status; do not store it. */
export function deriveModuleStatus(
  progress: ModuleProgress | undefined,
  requirement: CompletionRequirement,
): ModuleStatus {
  if (!progress) return 'not_started';
  const demoDone = progress.completedLessonIds.includes(DEMO_LESSON_ID);
  const challengesDone =
    requirement.challengeIds.length > 0 &&
    requirement.challengeIds.every((id) => progress.passedChallengeIds.includes(id));
  if (demoDone && challengesDone && progress.bestScore >= QUIZ_PASS_SCORE) return 'completed';
  const started =
    progress.completedLessonIds.length > 0 || progress.passedChallengeIds.length > 0 || progress.bestScore > 0;
  return started ? 'in_progress' : 'opened';
}

const RECORD_KEYS = [
  'moduleId', 'contentVersion', 'completedLessonIds', 'bestScore', 'passedChallengeIds',
  'bookmark', 'lastCheckpoint', 'revision', 'updatedAt',
] as const;

export function parseProgressRecord(value: unknown, path = 'record'): ValidationResult<ProgressRecord> {
  if (!isRecord(value)) return { ok: false, errors: [`${path}: expected an object`] };
  const errors = checkKeys(value, RECORD_KEYS, [], path);
  const expect = (valid: boolean, key: (typeof RECORD_KEYS)[number], rule: string) => {
    if (Object.hasOwn(value, key) && !valid) errors.push(`${path}.${key}: ${rule}`);
  };
  expect(isModuleId(value.moduleId), 'moduleId', 'unknown module');
  expect(isIntegerIn(value.contentVersion, 1, STORAGE_LIMITS.maxContentVersion), 'contentVersion', 'positive integer');
  expect(
    isUniqueIdList(value.completedLessonIds, STORAGE_LIMITS.lessonsPerModule),
    'completedLessonIds', `at most ${STORAGE_LIMITS.lessonsPerModule} unique IDs`,
  );
  expect(isIntegerIn(value.bestScore, 0, 100), 'bestScore', 'integer from 0 to 100');
  expect(
    isUniqueIdList(value.passedChallengeIds, STORAGE_LIMITS.challengesPerModule),
    'passedChallengeIds', `at most ${STORAGE_LIMITS.challengesPerModule} unique IDs`,
  );
  expect(typeof value.bookmark === 'boolean', 'bookmark', 'boolean');
  expect(
    value.lastCheckpoint === null ||
      (typeof value.lastCheckpoint === 'string' && CHECKPOINT_PATTERN.test(value.lastCheckpoint)),
    'lastCheckpoint', 'null or a checkpoint reference',
  );
  expect(isIntegerIn(value.revision, 0, STORAGE_LIMITS.maxRevision), 'revision', 'non-negative integer');
  expect(isUtcTimestamp(value.updatedAt), 'updatedAt', 'UTC timestamp');
  return errors.length > 0 ? { ok: false, errors } : { ok: true, value: value as ProgressRecord };
}

export function parseProgressRecords(value: unknown, path = 'records'): ValidationResult<ProgressRecord[]> {
  if (!Array.isArray(value)) return { ok: false, errors: [`${path}: expected an array`] };
  if (value.length > MODULE_IDS.length) return { ok: false, errors: [`${path}: at most ${MODULE_IDS.length} records`] };
  const errors: string[] = [];
  const records: ProgressRecord[] = [];
  const seen = new Set<ModuleId>();
  value.forEach((item, index) => {
    const result = parseProgressRecord(item, `${path}[${index}]`);
    if (!result.ok) {
      errors.push(...result.errors);
      return;
    }
    if (seen.has(result.value.moduleId)) errors.push(`${path}[${index}].moduleId: duplicate module`);
    seen.add(result.value.moduleId);
    records.push(result.value);
  });
  return errors.length > 0 ? { ok: false, errors } : { ok: true, value: records };
}

const MODULE_LOCAL_KEYS = ['openedAt', 'bookmarkChangedAtRevision'] as const;
const ACTIVITY_KINDS: readonly unknown[] = ['opened', 'lesson_completed', 'challenge_passed', 'quiz_submitted'];

function parseActivity(value: unknown, path: string): string[] {
  if (!isRecord(value)) return [`${path}: expected an object`];
  const errors = checkKeys(value, ['at', 'moduleId', 'kind', 'refId'], [], path);
  const valid =
    isUtcTimestamp(value.at) &&
    isModuleId(value.moduleId) &&
    ACTIVITY_KINDS.includes(value.kind) &&
    (value.refId === null || isSafeId(value.refId));
  if (errors.length === 0 && !valid) errors.push(`${path}: invalid entry`);
  return errors;
}

/** Checks what IndexedDB returns, since another tab or an older build may have written it. */
export function parseUserProgressBundle(value: unknown): ValidationResult<UserProgressBundle> {
  if (!isRecord(value)) return { ok: false, errors: ['bundle: expected an object'] };
  if (value.schemaVersion !== STORAGE_SCHEMA_VERSION) {
    return { ok: false, errors: ['bundle.schemaVersion: unsupported version'] };
  }
  const errors = checkKeys(
    value, ['schemaVersion', 'namespace', 'revision', 'updatedAt', 'modules', 'activity'], [], 'bundle',
  );
  const { namespace } = value;
  if (namespace !== 'guest' && !(typeof namespace === 'string' && namespace.startsWith('user:') && isSafeId(namespace.slice(5)))) {
    errors.push('bundle.namespace: invalid');
  }
  if (!isIntegerIn(value.revision, 0, STORAGE_LIMITS.maxRevision)) errors.push('bundle.revision: non-negative integer');
  if (!isUtcTimestamp(value.updatedAt)) errors.push('bundle.updatedAt: UTC timestamp');

  if (!isRecord(value.modules)) {
    errors.push('bundle.modules: expected an object');
  } else {
    for (const [id, module] of Object.entries(value.modules)) {
      const path = isModuleId(id) ? `bundle.modules.${id}` : 'bundle.modules[unknown]';
      if (!isRecord(module)) {
        errors.push(`${path}: expected an object`);
        continue;
      }
      const { openedAt, bookmarkChangedAtRevision, ...record } = module;
      errors.push(...checkKeys(module, MODULE_LOCAL_KEYS, RECORD_KEYS, path));
      if (!isUtcTimestamp(openedAt)) errors.push(`${path}.openedAt: UTC timestamp`);
      if (
        bookmarkChangedAtRevision !== null &&
        !isIntegerIn(bookmarkChangedAtRevision, 0, STORAGE_LIMITS.maxRevision)
      ) {
        errors.push(`${path}.bookmarkChangedAtRevision: null or a revision`);
      }
      const parsed = parseProgressRecord(record, path);
      if (!parsed.ok) errors.push(...parsed.errors);
      else if (parsed.value.moduleId !== id) errors.push(`${path}: key does not match moduleId`);
    }
  }

  if (!Array.isArray(value.activity) || value.activity.length > STORAGE_LIMITS.activityEntries) {
    errors.push(`bundle.activity: at most ${STORAGE_LIMITS.activityEntries} entries`);
  } else {
    value.activity.forEach((entry, index) => errors.push(...parseActivity(entry, `bundle.activity[${index}]`)));
  }
  return errors.length > 0 ? { ok: false, errors } : { ok: true, value: value as UserProgressBundle };
}

export function parseExportEnvelope(value: unknown): ValidationResult<ExportEnvelope> {
  if (!isRecord(value)) return { ok: false, errors: ['export: expected an object'] };
  if (value.format !== 'pahamin-progress') return { ok: false, errors: ['export.format: not a progress export'] };
  if (value.schemaVersion !== STORAGE_SCHEMA_VERSION) {
    return { ok: false, errors: ['export.schemaVersion: unsupported version'] };
  }
  const errors = checkKeys(
    value, ['format', 'schemaVersion', 'exportedAt', 'source', 'locale', 'records'], [], 'export',
  );
  if (!isUtcTimestamp(value.exportedAt)) errors.push('export.exportedAt: UTC timestamp');
  if (value.source !== 'guest' && value.source !== 'account') errors.push('export.source: guest or account');
  if (!isLocale(value.locale)) errors.push('export.locale: id or en');
  const records = parseProgressRecords(value.records, 'export.records');
  if (!records.ok) errors.push(...records.errors);
  return errors.length > 0 ? { ok: false, errors } : { ok: true, value: value as ExportEnvelope };
}
