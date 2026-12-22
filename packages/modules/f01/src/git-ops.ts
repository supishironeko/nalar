import type { ConflictFile, FileDiff, FileDiffLine, GitCommit, GitFileStatus, GitState } from './types.ts';

export const CONFLICT_START = '<<<<<<< ';
export const CONFLICT_MID = '=======';
export const CONFLICT_END = '>>>>>>> ';

/** Deterministic short hash (7 hex chars) derived from commit content + parents + sequence. */
export function computeCommitId(
  parents: readonly string[],
  message: string,
  files: Record<string, string>,
  seq: number,
): string {
  const keys = Object.keys(files).sort();
  const payload = `${seq}|${parents.join(',')}|${message}|${keys.map((k) => `${k}:${files[k]}`).join('\u0000')}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < payload.length; i += 1) {
    const c = payload.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= c + i;
    h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
  }
  const combined = ((h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0'));
  return combined.slice(0, 7);
}

export function cloneState(state: GitState): GitState {
  return structuredClone(state);
}

export function getHeadCommitId(state: GitState): string | null {
  if (!state.initialized) return null;
  if (state.head.type === 'detached') return state.head.commitId;
  return state.branches[state.head.name] ?? null;
}

export function getHeadFiles(state: GitState): Record<string, string> {
  const id = getHeadCommitId(state);
  if (!id) return {};
  return state.commits[id]?.files ?? {};
}

export function getActiveBranchName(state: GitState): string | null {
  return state.head.type === 'branch' ? state.head.name : null;
}

export function getAncestors(commits: Record<string, GitCommit>, startId: string | null): Map<string, number> {
  const dist = new Map<string, number>();
  if (!startId || !commits[startId]) return dist;
  const queue: Array<[string, number]> = [[startId, 0]];
  dist.set(startId, 0);
  while (queue.length > 0) {
    const [cur, d] = queue.shift()!;
    const commit = commits[cur];
    if (!commit) continue;
    for (const p of commit.parents) {
      if (!dist.has(p) && commits[p]) {
        dist.set(p, d + 1);
        queue.push([p, d + 1]);
      }
    }
  }
  return dist;
}

export function isAncestor(commits: Record<string, GitCommit>, ancestorId: string, descendantId: string): boolean {
  return getAncestors(commits, descendantId).has(ancestorId);
}

export function findCommonAncestor(
  commits: Record<string, GitCommit>,
  aId: string,
  bId: string,
): string | null {
  const ancA = getAncestors(commits, aId);
  const ancB = getAncestors(commits, bId);
  let bestId: string | null = null;
  let bestScore = Infinity;
  for (const [id, dA] of ancA) {
    const dB = ancB.get(id);
    if (dB !== undefined && dA + dB < bestScore) {
      bestScore = dA + dB;
      bestId = id;
    }
  }
  return bestId;
}

export function computeLineDiff(beforeText: string | undefined, afterText: string | undefined): FileDiffLine[] {
  const a = beforeText === undefined ? [] : beforeText.split('\n');
  const b = afterText === undefined ? [] : afterText.split('\n');
  const lines: FileDiffLine[] = [];
  const maxLen = Math.max(a.length, b.length);
  for (let i = 0; i < maxLen; i += 1) {
    const left = a[i];
    const right = b[i];
    if (left === right && left !== undefined) {
      lines.push({ kind: 'context', text: left });
    } else {
      if (left !== undefined) lines.push({ kind: 'remove', text: left });
      if (right !== undefined) lines.push({ kind: 'add', text: right });
    }
  }
  return lines;
}

export function computeTreeDiff(
  fromFiles: Record<string, string>,
  toFiles: Record<string, string>,
): FileDiff[] {
  const allPaths = [...new Set([...Object.keys(fromFiles), ...Object.keys(toFiles)])].sort();
  const diffs: FileDiff[] = [];
  for (const path of allPaths) {
    const before = fromFiles[path];
    const after = toFiles[path];
    if (before === after) continue;
    const status = before === undefined ? 'added' : after === undefined ? 'deleted' : 'modified';
    diffs.push({ path, status, lines: computeLineDiff(before, after) });
  }
  return diffs;
}

export function formatDiffText(diffs: readonly FileDiff[]): string {
  if (diffs.length === 0) return '(no differences)';
  return diffs
    .map((d) => {
      const header = `--- a/${d.path}\n+++ b/${d.path}`;
      const body = d.lines
        .map((l) => (l.kind === 'add' ? `+${l.text}` : l.kind === 'remove' ? `-${l.text}` : ` ${l.text}`))
        .join('\n');
      return `${header}\n${body}`;
    })
    .join('\n\n');
}

export function computeStatus(state: GitState): GitFileStatus[] {
  const headFiles = getHeadFiles(state);
  const conflicts = state.mergeState?.conflicts ?? state.rebaseState?.conflicts ?? {};
  const allPaths = [
    ...new Set([...Object.keys(headFiles), ...Object.keys(state.staging), ...Object.keys(state.workingTree)]),
  ].sort();

  return allPaths.map((path) => {
    const inHead = Object.hasOwn(headFiles, path);
    const inIndex = Object.hasOwn(state.staging, path);
    const inWork = Object.hasOwn(state.workingTree, path);

    let staged: GitFileStatus['staged'] = 'unchanged';
    if (!inHead && inIndex) staged = 'added';
    else if (inHead && !inIndex) staged = 'deleted';
    else if (inHead && inIndex && headFiles[path] !== state.staging[path]) staged = 'modified';

    let unstaged: GitFileStatus['unstaged'] = 'unchanged';
    if (!inIndex && inWork) unstaged = 'untracked';
    else if (inIndex && !inWork) unstaged = 'deleted';
    else if (inIndex && inWork && state.staging[path] !== state.workingTree[path]) unstaged = 'modified';

    return {
      path,
      staged,
      unstaged,
      conflicted: Object.hasOwn(conflicts, path),
    };
  });
}

export function hasConflictMarkers(text: string): boolean {
  return text.includes(CONFLICT_START) || text.includes(CONFLICT_END) || /^=======$/m.test(text);
}

/**
 * Deterministic 3-way merge of two file trees against a common ancestor base tree.
 * Cleanly merges non-overlapping line edits; generates standard conflict markers when
 * both sides edit the same line differently.
 */
export function mergeTrees(
  baseFiles: Record<string, string>,
  oursFiles: Record<string, string>,
  theirsFiles: Record<string, string>,
  oursLabel: string,
  theirsLabel: string,
): { merged: Record<string, string>; conflicts: Record<string, ConflictFile> } {
  const allPaths = [
    ...new Set([...Object.keys(baseFiles), ...Object.keys(oursFiles), ...Object.keys(theirsFiles)]),
  ].sort();
  const merged: Record<string, string> = {};
  const conflicts: Record<string, ConflictFile> = {};

  for (const path of allPaths) {
    const base = baseFiles[path];
    const ours = oursFiles[path];
    const theirs = theirsFiles[path];

    if (ours === theirs) {
      if (ours !== undefined) merged[path] = ours;
      continue;
    }
    if (ours === base) {
      if (theirs !== undefined) merged[path] = theirs;
      continue;
    }
    if (theirs === base) {
      if (ours !== undefined) merged[path] = ours;
      continue;
    }

    // Both sides changed this file. Attempt line-by-line non-overlapping merge.
    const baseLines = (base ?? '').split('\n');
    const oursLines = (ours ?? '').split('\n');
    const theirsLines = (theirs ?? '').split('\n');
    const maxLen = Math.max(baseLines.length, oursLines.length, theirsLines.length);

    let conflicted = false;
    const outLines: string[] = [];

    for (let i = 0; i < maxLen; i += 1) {
      const b = baseLines[i];
      const o = oursLines[i];
      const t = theirsLines[i];
      if (o === t) {
        if (o !== undefined) outLines.push(o);
      } else if (o === b) {
        if (t !== undefined) outLines.push(t);
      } else if (t === b) {
        if (o !== undefined) outLines.push(o);
      } else {
        conflicted = true;
        outLines.push(`${CONFLICT_START}${oursLabel}`);
        if (o !== undefined) outLines.push(o);
        outLines.push(CONFLICT_MID);
        if (t !== undefined) outLines.push(t);
        outLines.push(`${CONFLICT_END}${theirsLabel}`);
      }
    }

    merged[path] = outLines.join('\n');
    if (conflicted) {
      conflicts[path] = {
        path,
        base: base ?? '',
        ours: ours ?? '',
        theirs: theirs ?? '',
        oursLabel,
        theirsLabel,
      };
    }
  }

  return { merged, conflicts };
}

export function getReachableLog(state: GitState): GitCommit[] {
  const headId = getHeadCommitId(state);
  if (!headId) return [];
  const ancestors = getAncestors(state.commits, headId);
  return [...ancestors.keys()]
    .map((id) => state.commits[id]!)
    .sort((a, b) => b.order - a.order);
}

/** Collect commits on `branchHead` that are not reachable from `ontoId`, oldest first. */
export function getCommitsToReplay(
  commits: Record<string, GitCommit>,
  branchHead: string,
  ontoId: string,
): GitCommit[] {
  const ontoAncestors = getAncestors(commits, ontoId);
  const headAncestors = getAncestors(commits, branchHead);
  return [...headAncestors.keys()]
    .filter((id) => !ontoAncestors.has(id))
    .map((id) => commits[id]!)
    .sort((a, b) => a.order - b.order);
}
