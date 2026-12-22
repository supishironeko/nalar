import { STORAGE_LIMITS } from '@pahamin/contracts';
import type {
  ConflictItem,
  ConflictResolution,
  ModuleId,
  ModuleProgress,
  ProgressRecord,
} from '@pahamin/contracts';

export function stripLocalFields(progress: ModuleProgress): ProgressRecord {
  return {
    moduleId: progress.moduleId,
    contentVersion: progress.contentVersion,
    completedLessonIds: [...progress.completedLessonIds],
    bestScore: progress.bestScore,
    passedChallengeIds: [...progress.passedChallengeIds],
    bookmark: progress.bookmark,
    lastCheckpoint: progress.lastCheckpoint,
    revision: progress.revision,
    updatedAt: progress.updatedAt,
  };
}

function uniqueUnion(a: readonly string[], b: readonly string[], cap: number): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of [...a, ...b]) {
    if (!seen.has(item)) {
      seen.add(item);
      out.push(item);
      if (out.length >= cap) break;
    }
  }
  return out;
}

export type MergePreview = {
  merged: ProgressRecord[];
  conflicts: ConflictItem[];
};

/**
 * Pure deterministic merge between local module progress and cloud records.
 * - Lessons and challenges combine via union when contentVersion matches.
 * - Best score takes Math.max when contentVersion matches.
 * - Bookmarks respect revision-based local edits (including un-bookmarking),
 *   raising a conflict when both local and cloud changed concurrently.
 * - Content version mismatch always surfaces a conflict for explicit user choice.
 */
export function computeMergePreview(
  localModules: Partial<Record<ModuleId, ModuleProgress>>,
  cloudRecords: readonly ProgressRecord[],
): MergePreview {
  const cloudMap = new Map<ModuleId, ProgressRecord>();
  for (const rec of cloudRecords) cloudMap.set(rec.moduleId, rec);

  const allIds = new Set<ModuleId>([
    ...(Object.keys(localModules) as ModuleId[]),
    ...cloudMap.keys(),
  ]);

  const merged: ProgressRecord[] = [];
  const conflicts: ConflictItem[] = [];

  for (const moduleId of allIds) {
    const local = localModules[moduleId];
    const cloud = cloudMap.get(moduleId);

    if (local && !cloud) {
      merged.push(stripLocalFields(local));
      continue;
    }
    if (!local && cloud) {
      merged.push({ ...cloud });
      continue;
    }
    if (!local || !cloud) continue;

    if (local.contentVersion !== cloud.contentVersion) {
      conflicts.push({
        moduleId,
        field: 'content_version',
        local: stripLocalFields(local),
        cloud: { ...cloud },
      });
      merged.push(local.contentVersion > cloud.contentVersion ? stripLocalFields(local) : { ...cloud });
      continue;
    }

    let bookmark = cloud.bookmark;
    if (local.bookmark !== cloud.bookmark) {
      if (local.bookmarkChangedAtRevision !== null) {
        if (local.bookmarkChangedAtRevision === cloud.revision) {
          bookmark = local.bookmark;
        } else {
          conflicts.push({
            moduleId,
            field: 'bookmark',
            local: stripLocalFields(local),
            cloud: { ...cloud },
          });
          bookmark = local.updatedAt >= cloud.updatedAt ? local.bookmark : cloud.bookmark;
        }
      } else {
        bookmark = cloud.bookmark;
      }
    }

    const newerCheckpoint =
      local.updatedAt >= cloud.updatedAt
        ? (local.lastCheckpoint ?? cloud.lastCheckpoint)
        : (cloud.lastCheckpoint ?? local.lastCheckpoint);

    merged.push({
      moduleId,
      contentVersion: cloud.contentVersion,
      completedLessonIds: uniqueUnion(
        local.completedLessonIds,
        cloud.completedLessonIds,
        STORAGE_LIMITS.lessonsPerModule,
      ),
      bestScore: Math.max(local.bestScore, cloud.bestScore),
      passedChallengeIds: uniqueUnion(
        local.passedChallengeIds,
        cloud.passedChallengeIds,
        STORAGE_LIMITS.challengesPerModule,
      ),
      bookmark,
      lastCheckpoint: newerCheckpoint,
      revision: Math.max(local.revision, cloud.revision),
      updatedAt: local.updatedAt >= cloud.updatedAt ? local.updatedAt : cloud.updatedAt,
    });
  }

  return { merged, conflicts };
}

export function applyConflictResolution(
  localModules: Partial<Record<ModuleId, ModuleProgress>>,
  cloudRecords: readonly ProgressRecord[],
  resolution: ConflictResolution,
): ProgressRecord[] | null {
  if (resolution.strategy === 'cancel') return null;
  if (resolution.strategy === 'keep_cloud') {
    return cloudRecords.map((rec) => ({ ...rec }));
  }

  const preview = computeMergePreview(localModules, cloudRecords);
  const conflictMap = new Map<ModuleId, ConflictItem>();
  for (const item of preview.conflicts) conflictMap.set(item.moduleId, item);

  return preview.merged.map((record) => {
    const conflict = conflictMap.get(record.moduleId);
    if (!conflict) return record;
    const choice = resolution.choices[record.moduleId];
    if (!choice) return record;

    if (conflict.field === 'content_version') {
      return choice === 'local' ? { ...conflict.local } : { ...conflict.cloud };
    }
    return {
      ...record,
      bookmark: choice === 'local' ? conflict.local.bookmark : conflict.cloud.bookmark,
    };
  });
}
