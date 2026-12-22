import type { GradeResult, InputLimits, Simulator, Step } from '@pahamin/contracts';
import {
  cloneState,
  computeCommitId,
  computeStatus,
  computeTreeDiff,
  findCommonAncestor,
  formatDiffText,
  getActiveBranchName,
  getCommitsToReplay,
  getHeadCommitId,
  getHeadFiles,
  getReachableLog,
  hasConflictMarkers,
  isAncestor,
  mergeTrees,
} from './git-ops.ts';
import { isValidBranchName, parseGitCommand } from './parser.ts';
import { buildPresetState, F01_PRESETS } from './presets.ts';
import type { GitAction, GitCommit, GitState } from './types.ts';

const SAFE_FILE_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9._/-]{0,60}$/;

const LIMITS: InputLimits = {
  maxItems: 20,
  maxSteps: 120,
  maxLength: 4000,
  reasonKey: 'f01.err.limitReason',
};

const HELP_TEXT = [
  'Supported commands:',
  '  git init | git status | git add <file|.> | git diff [--staged]',
  '  git restore [--staged] <file> | git commit -m "<msg>" | git log [--oneline]',
  '  git branch [name|-d name] | git switch [-c] <branch> | git checkout [-b] <branch>',
  '  git merge <branch|--abort|--continue> | git rebase <branch|--abort|--continue>',
  '  git fetch [origin] | git pull [origin <branch>] | git push [origin <branch>]',
].join('\n');

function makeStep(
  before: GitState,
  after: GitState,
  actionLabel: string,
  explanationKey: string,
  params: Record<string, string | number>,
  changed: string[],
  unchanged: string[],
  highlights: string[],
  extra?: Pick<Step<GitState>, 'pseudocodeLine' | 'phase' | 'predictionPromptKey' | 'isSimulatorControl'>,
): Step<GitState> {
  return {
    id: '',
    index: 0,
    actionLabel,
    before,
    after,
    changed,
    unchanged,
    explanationKey,
    params,
    highlights,
    ...extra,
  };
}

function pushTerminal(state: GitState, command: string, output: string, isError = false): void {
  state.terminalHistory = [...state.terminalHistory.slice(-49), { command, output, isError }];
}

function hasUncommittedChanges(state: GitState): boolean {
  return computeStatus(state).some((s) => s.staged !== 'unchanged' || s.unstaged === 'modified' || s.unstaged === 'deleted');
}

function replayRebaseQueue(
  next: GitState,
  rawCmd: string,
  before: GitState,
  ontoBranch: string,
  replayedSoFar: number,
): Step<GitState> {
  const rb = next.rebaseState!;
  let replayed = replayedSoFar;

  while (rb.remainingCommitIds.length > 0) {
    const commitId = rb.remainingCommitIds[0]!;
    const orig = next.commits[commitId]!;
    const parentFiles = orig.parents[0] ? (next.commits[orig.parents[0]]?.files ?? {}) : {};
    const ontoFiles = next.commits[rb.replayedHead]?.files ?? {};

    const { merged, conflicts } = mergeTrees(parentFiles, ontoFiles, orig.files, ontoBranch, orig.id);
    if (Object.keys(conflicts).length > 0) {
      rb.conflicts = conflicts;
      next.workingTree = { ...merged };
      next.staging = { ...merged };
      const conflictList = Object.keys(conflicts).join(', ');
      pushTerminal(next, rawCmd, `CONFLICT during rebase on ${orig.id}: ${conflictList}`, true);
      return makeStep(
        before,
        next,
        'f01.act.rebaseConflict',
        'f01.exp.rebaseConflict',
        { files: conflictList },
        Object.keys(conflicts).map((f) => `${f}@working`),
        ['branches'],
        ['graph', 'editor', 'terminal'],
        { phase: 'rebase-conflict' },
      );
    }

    const newId = computeCommitId([rb.replayedHead], orig.message, merged, next.nextCommitSeq);
    const newCommit: GitCommit = {
      id: newId,
      parents: [rb.replayedHead],
      message: orig.message,
      files: { ...merged },
      order: next.nextCommitSeq,
    };
    next.nextCommitSeq += 1;
    next.commits[newId] = newCommit;
    rb.replayedHead = newId;
    rb.remainingCommitIds.shift();
    replayed += 1;
  }

  // Rebase finished cleanly
  next.branches[rb.originalBranch] = rb.replayedHead;
  next.head = { type: 'branch', name: rb.originalBranch };
  const finalFiles = next.commits[rb.replayedHead]?.files ?? {};
  next.workingTree = { ...finalFiles };
  next.staging = { ...finalFiles };
  next.rebaseState = null;

  pushTerminal(next, rawCmd, `Successfully rebased ${rb.originalBranch} onto ${ontoBranch} (${replayed} commit(s)).`);
  return makeStep(
    before,
    next,
    replayedSoFar > 0 ? 'f01.act.rebaseContinue' : 'f01.act.rebase',
    replayedSoFar > 0 ? 'f01.exp.rebaseContinue' : 'f01.exp.rebase',
    { onto: ontoBranch, count: replayed },
    [`branch:${rb.originalBranch}`, 'commits'],
    ['remote'],
    ['graph', 'head'],
    { pseudocodeLine: 9, phase: 'rebase' },
  );
}

function applyCommand(state: GitState, raw: string): Step<GitState> {
  const parsed = parseGitCommand(raw);
  const next = cloneState(state);

  if (!parsed.ok) {
    // Unsupported / malformed commands NEVER mutate repo state!
    pushTerminal(next, raw, `Error: ${parsed.errorKey}`, true);
    return makeStep(
      state,
      next,
      'f01.act.commandError',
      'f01.exp.commandError',
      { reason: parsed.errorKey, ...parsed.params },
      [],
      ['workingTree', 'staging', 'head', 'branches'],
      ['terminal'],
    );
  }

  const cmd = parsed.cmd;

  if (cmd.kind === 'help') {
    pushTerminal(next, raw, HELP_TEXT);
    return makeStep(state, next, 'f01.act.status', 'f01.exp.status', {}, [], ['workingTree', 'staging', 'head'], ['terminal']);
  }

  if (cmd.kind === 'init') {
    next.initialized = true;
    if (!Object.hasOwn(next.branches, 'main')) next.branches.main = null;
    next.head = { type: 'branch', name: 'main' };
    pushTerminal(next, raw, 'Initialized empty virtual Git repository on branch main.');
    return makeStep(
      state,
      next,
      'f01.act.init',
      'f01.exp.init',
      {},
      ['initialized', 'head'],
      ['workingTree'],
      ['graph', 'head', 'terminal'],
      { pseudocodeLine: 1, phase: 'init' },
    );
  }

  if (!next.initialized) {
    pushTerminal(next, raw, 'fatal: not a git repository (run "git init" first)', true);
    return makeStep(state, next, 'f01.act.commandError', 'f01.exp.commandError', { reason: 'f01.err.notGitRepo' }, [], ['workingTree'], ['terminal']);
  }

  switch (cmd.kind) {
    case 'status': {
      const branch = getActiveBranchName(next) ?? `HEAD detached at ${getHeadCommitId(next)}`;
      const statuses = computeStatus(next);
      const lines = [`On branch ${branch}`];
      const staged = statuses.filter((s) => s.staged !== 'unchanged');
      const unstaged = statuses.filter((s) => s.unstaged === 'modified' || s.unstaged === 'deleted');
      const untracked = statuses.filter((s) => s.unstaged === 'untracked');
      const conflicted = statuses.filter((s) => s.conflicted);
      if (conflicted.length > 0) lines.push(`Unmerged paths: ${conflicted.map((c) => c.path).join(', ')}`);
      if (staged.length > 0) lines.push(`Changes to be committed: ${staged.map((s) => `${s.staged} ${s.path}`).join(', ')}`);
      if (unstaged.length > 0) lines.push(`Changes not staged: ${unstaged.map((s) => `${s.unstaged} ${s.path}`).join(', ')}`);
      if (untracked.length > 0) lines.push(`Untracked files: ${untracked.map((s) => s.path).join(', ')}`);
      if (staged.length === 0 && unstaged.length === 0 && untracked.length === 0 && conflicted.length === 0) {
        lines.push('nothing to commit, working tree clean');
      }
      pushTerminal(next, raw, lines.join('\n'));
      return makeStep(
        state,
        next,
        'f01.act.status',
        'f01.exp.status',
        {},
        [],
        ['workingTree', 'staging', 'head'],
        ['workingTree', 'staging', 'head'],
        { pseudocodeLine: 2 },
      );
    }

    case 'add': {
      const stagedFiles: string[] = [];
      const addAll = cmd.targets.includes('.') || cmd.targets.includes('-A') || cmd.targets.includes('--all');
      if (addAll) {
        const allPaths = [...new Set([...Object.keys(next.workingTree), ...Object.keys(next.staging)])].sort();
        for (const p of allPaths) {
          if (Object.hasOwn(next.workingTree, p)) {
            if (hasConflictMarkers(next.workingTree[p]!)) {
              pushTerminal(next, raw, `error: ${p} still contains conflict markers`, true);
              return makeStep(state, next, 'f01.act.commandError', 'f01.exp.commandError', { reason: 'f01.err.unresolvedConflict' }, [], ['staging'], ['editor']);
            }
            next.staging[p] = next.workingTree[p]!;
            stagedFiles.push(p);
          } else {
            delete next.staging[p];
            stagedFiles.push(p);
          }
          if (next.mergeState?.conflicts[p]) delete next.mergeState.conflicts[p];
          if (next.rebaseState?.conflicts[p]) delete next.rebaseState.conflicts[p];
        }
      } else {
        for (const target of cmd.targets) {
          const inWork = Object.hasOwn(next.workingTree, target);
          const inIndex = Object.hasOwn(next.staging, target);
          if (!inWork && !inIndex) {
            pushTerminal(next, raw, `fatal: pathspec '${target}' did not match any files`, true);
            return makeStep(state, next, 'f01.act.commandError', 'f01.exp.commandError', { reason: 'f01.err.fileNotFound', file: target }, [], ['workingTree', 'staging'], ['terminal']);
          }
          if (inWork) {
            if (hasConflictMarkers(next.workingTree[target]!)) {
              pushTerminal(next, raw, `error: ${target} still contains conflict markers`, true);
              return makeStep(state, next, 'f01.act.commandError', 'f01.exp.commandError', { reason: 'f01.err.unresolvedConflict' }, [], ['staging'], ['editor']);
            }
            next.staging[target] = next.workingTree[target]!;
          } else {
            delete next.staging[target];
          }
          if (next.mergeState?.conflicts[target]) delete next.mergeState.conflicts[target];
          if (next.rebaseState?.conflicts[target]) delete next.rebaseState.conflicts[target];
          stagedFiles.push(target);
        }
      }
      const list = stagedFiles.join(', ') || '(none)';
      pushTerminal(next, raw, `Staged snapshot for: ${list}`);
      return makeStep(
        state,
        next,
        'f01.act.add',
        'f01.exp.add',
        { files: list },
        stagedFiles.map((f) => `${f}@staging`),
        ['workingTree', 'head'],
        ['staging', 'workingTree'],
        { pseudocodeLine: 3, phase: 'staging' },
      );
    }

    case 'diff': {
      const diffs = cmd.staged
        ? computeTreeDiff(getHeadFiles(next), next.staging)
        : computeTreeDiff(next.staging, next.workingTree);
      pushTerminal(next, raw, formatDiffText(diffs));
      return makeStep(
        state,
        next,
        cmd.staged ? 'f01.act.diffStaged' : 'f01.act.diff',
        cmd.staged ? 'f01.exp.diffStaged' : 'f01.exp.diff',
        {},
        [],
        ['workingTree', 'staging', 'head'],
        cmd.staged ? ['head', 'staging', 'diff'] : ['staging', 'workingTree', 'diff'],
        { pseudocodeLine: 4 },
      );
    }

    case 'restore': {
      const headFiles = getHeadFiles(next);
      for (const file of cmd.targets) {
        if (cmd.staged) {
          if (!Object.hasOwn(next.staging, file) && !Object.hasOwn(headFiles, file)) {
            pushTerminal(next, raw, `error: pathspec '${file}' did not match any file(s)`, true);
            return makeStep(state, next, 'f01.act.commandError', 'f01.exp.commandError', { reason: 'f01.err.fileNotFound', file }, [], ['staging'], ['terminal']);
          }
          if (Object.hasOwn(headFiles, file)) next.staging[file] = headFiles[file]!;
          else delete next.staging[file];
        } else {
          if (!Object.hasOwn(next.staging, file)) {
            pushTerminal(next, raw, `error: pathspec '${file}' is not tracked in staging`, true);
            return makeStep(state, next, 'f01.act.commandError', 'f01.exp.commandError', { reason: 'f01.err.fileNotFound', file }, [], ['workingTree'], ['terminal']);
          }
          next.workingTree[file] = next.staging[file]!;
        }
      }
      const list = cmd.targets.join(', ');
      pushTerminal(next, raw, cmd.staged ? `Unstaged ${list} (staging matches HEAD).` : `Restored ${list} in working tree from staging.`);
      return makeStep(
        state,
        next,
        cmd.staged ? 'f01.act.restoreStaged' : 'f01.act.restore',
        cmd.staged ? 'f01.exp.restoreStaged' : 'f01.exp.restore',
        { file: list },
        cmd.targets.map((f) => `${f}@${cmd.staged ? 'staging' : 'working'}`),
        cmd.staged ? ['workingTree', 'head'] : ['staging', 'head'],
        cmd.staged ? ['staging'] : ['workingTree'],
      );
    }

    case 'commit': {
      if (next.mergeState && Object.keys(next.mergeState.conflicts).length > 0) {
        pushTerminal(next, raw, 'error: Committing is not possible because you have unmerged files.', true);
        return makeStep(state, next, 'f01.act.commandError', 'f01.exp.commandError', { reason: 'f01.err.unresolvedConflict' }, [], ['head'], ['editor']);
      }
      if (next.rebaseState) {
        pushTerminal(next, raw, 'error: Rebase in progress. Use git rebase --continue or --abort.', true);
        return makeStep(state, next, 'f01.act.commandError', 'f01.exp.commandError', { reason: 'f01.err.unresolvedConflict' }, [], ['head'], ['terminal']);
      }

      const headId = getHeadCommitId(next);
      const headFiles = getHeadFiles(next);
      const stagedDiff = computeTreeDiff(headFiles, next.staging);
      if (stagedDiff.length === 0 && !next.mergeState) {
        pushTerminal(next, raw, 'nothing to commit (stage changes with git add first)', true);
        return makeStep(state, next, 'f01.act.commandError', 'f01.exp.commandError', { reason: 'f01.err.nothingToCommit' }, [], ['head', 'staging'], ['staging']);
      }

      const parents: string[] = [];
      if (headId) parents.push(headId);
      if (next.mergeState) parents.push(next.mergeState.targetCommitId);

      const newId = computeCommitId(parents, cmd.message, next.staging, next.nextCommitSeq);
      const commit: GitCommit = {
        id: newId,
        parents,
        message: cmd.message,
        files: { ...next.staging },
        order: next.nextCommitSeq,
      };
      next.nextCommitSeq += 1;
      next.commits[newId] = commit;

      if (next.head.type === 'branch') {
        next.branches[next.head.name] = newId;
      } else {
        next.head = { type: 'detached', commitId: newId };
      }
      const wasMerge = next.mergeState !== null;
      next.mergeState = null;

      // Detect if workingTree differs from committed staging (the core A/B/C insight!)
      const wtDiff = computeTreeDiff(next.staging, next.workingTree);
      const differs = wtDiff.length > 0;
      const firstDiffFile = wtDiff[0]?.path ?? '';
      pushTerminal(next, raw, `[${getActiveBranchName(next) ?? 'detached'} ${newId}] ${cmd.message}`);

      return makeStep(
        state,
        next,
        wasMerge ? 'f01.act.mergeContinue' : 'f01.act.commit',
        differs ? 'f01.exp.commitSnapshotDiffers' : wasMerge ? 'f01.exp.mergeContinue' : 'f01.exp.commit',
        differs ? { hash: newId, message: cmd.message, file: firstDiffFile } : { hash: newId, message: cmd.message },
        ['head', `commit:${newId}`],
        differs ? ['workingTree', 'staging'] : ['staging'],
        ['graph', 'head', 'staging', ...(differs ? ['workingTree'] : [])],
        {
          pseudocodeLine: 5,
          phase: 'commit',
          predictionPromptKey: differs ? 'f01.pred.beforeCommitABC' : undefined,
        },
      );
    }

    case 'log': {
      const log = getReachableLog(next);
      if (log.length === 0) {
        pushTerminal(next, raw, 'fatal: your current branch does not have any commits yet', true);
        return makeStep(state, next, 'f01.act.commandError', 'f01.exp.commandError', { reason: 'f01.err.noCommitsYet' }, [], ['head'], ['terminal']);
      }
      const text = log
        .map((c) => (cmd.oneline ? `${c.id} ${c.message}` : `commit ${c.id}\n  parents: ${c.parents.join(', ') || '(root)'}\n  ${c.message}`))
        .join('\n');
      pushTerminal(next, raw, text);
      return makeStep(state, next, 'f01.act.log', 'f01.exp.log', { count: log.length }, [], ['head'], ['graph', 'terminal']);
    }

    case 'branch_list': {
      const active = getActiveBranchName(next);
      const list = Object.keys(next.branches)
        .sort()
        .map((b) => (b === active ? `* ${b}` : `  ${b}`))
        .join('\n');
      pushTerminal(next, raw, list || '(no branches)');
      return makeStep(state, next, 'f01.act.branchList', 'f01.exp.branchList', { current: active ?? 'HEAD' }, [], ['head', 'branches'], ['graph']);
    }

    case 'branch_create': {
      const headId = getHeadCommitId(next);
      if (!headId) {
        pushTerminal(next, raw, 'fatal: not a valid object name (make a commit first)', true);
        return makeStep(state, next, 'f01.act.commandError', 'f01.exp.commandError', { reason: 'f01.err.noCommitsYet' }, [], ['branches'], ['terminal']);
      }
      if (!isValidBranchName(cmd.name)) {
        pushTerminal(next, raw, `fatal: '${cmd.name}' is not a valid branch name`, true);
        return makeStep(state, next, 'f01.act.commandError', 'f01.exp.commandError', { reason: 'f01.err.invalidFileName' }, [], ['branches'], ['terminal']);
      }
      if (Object.hasOwn(next.branches, cmd.name)) {
        pushTerminal(next, raw, `fatal: a branch named '${cmd.name}' already exists`, true);
        return makeStep(state, next, 'f01.act.commandError', 'f01.exp.commandError', { reason: 'f01.err.branchExists', branch: cmd.name }, [], ['branches'], ['terminal']);
      }
      next.branches[cmd.name] = headId;
      const current = getActiveBranchName(next) ?? headId;
      pushTerminal(next, raw, `Created branch '${cmd.name}' at ${headId} (HEAD stays on '${current}').`);
      return makeStep(
        state,
        next,
        'f01.act.branchCreate',
        'f01.exp.branchCreate',
        { branch: cmd.name, current },
        [`branch:${cmd.name}`],
        ['head', 'workingTree', 'staging'],
        ['graph', 'head'],
        { pseudocodeLine: 6, phase: 'branch' },
      );
    }

    case 'branch_delete': {
      if (!Object.hasOwn(next.branches, cmd.name)) {
        pushTerminal(next, raw, `error: branch '${cmd.name}' not found.`, true);
        return makeStep(state, next, 'f01.act.commandError', 'f01.exp.commandError', { reason: 'f01.err.branchNotFound', branch: cmd.name }, [], ['branches'], ['terminal']);
      }
      if (getActiveBranchName(next) === cmd.name) {
        pushTerminal(next, raw, `error: cannot delete branch '${cmd.name}' checked out at HEAD.`, true);
        return makeStep(state, next, 'f01.act.commandError', 'f01.exp.commandError', { reason: 'f01.err.cannotDeleteCurrentBranch', branch: cmd.name }, [], ['branches'], ['terminal']);
      }
      delete next.branches[cmd.name];
      pushTerminal(next, raw, `Deleted branch ${cmd.name}.`);
      return makeStep(state, next, 'f01.act.branchDelete', 'f01.exp.branchDelete', { branch: cmd.name }, [`branch:${cmd.name}`], ['head', 'commits'], ['graph']);
    }

    case 'switch':
    case 'checkout': {
      if (next.mergeState || next.rebaseState) {
        pushTerminal(next, raw, 'error: resolve or abort current merge/rebase before switching branches.', true);
        return makeStep(state, next, 'f01.act.commandError', 'f01.exp.commandError', { reason: 'f01.err.unresolvedConflict' }, [], ['head'], ['terminal']);
      }
      if (cmd.create) {
        const headId = getHeadCommitId(next);
        if (!headId) {
          pushTerminal(next, raw, 'fatal: cannot create branch before first commit.', true);
          return makeStep(state, next, 'f01.act.commandError', 'f01.exp.commandError', { reason: 'f01.err.noCommitsYet' }, [], ['head'], ['terminal']);
        }
        if (!isValidBranchName(cmd.name)) {
          pushTerminal(next, raw, `fatal: invalid branch name '${cmd.name}'`, true);
          return makeStep(state, next, 'f01.act.commandError', 'f01.exp.commandError', { reason: 'f01.err.invalidFileName' }, [], ['head'], ['terminal']);
        }
        if (Object.hasOwn(next.branches, cmd.name)) {
          pushTerminal(next, raw, `fatal: a branch named '${cmd.name}' already exists`, true);
          return makeStep(state, next, 'f01.act.commandError', 'f01.exp.commandError', { reason: 'f01.err.branchExists', branch: cmd.name }, [], ['head'], ['terminal']);
        }
        next.branches[cmd.name] = headId;
        next.head = { type: 'branch', name: cmd.name };
        pushTerminal(next, raw, `Switched to a new branch '${cmd.name}' (no new commit created).`);
        return makeStep(
          state,
          next,
          'f01.act.switchCreate',
          'f01.exp.switchCreate',
          { branch: cmd.name },
          [`branch:${cmd.name}`, 'head'],
          ['commits', 'workingTree', 'staging'],
          ['graph', 'head'],
          { pseudocodeLine: 6, phase: 'branch' },
        );
      }

      if (!Object.hasOwn(next.branches, cmd.name)) {
        pushTerminal(next, raw, `error: branch '${cmd.name}' not found.`, true);
        return makeStep(state, next, 'f01.act.commandError', 'f01.exp.commandError', { reason: 'f01.err.branchNotFound', branch: cmd.name }, [], ['head'], ['terminal']);
      }
      if (getActiveBranchName(next) === cmd.name) {
        pushTerminal(next, raw, `Already on '${cmd.name}'.`);
        return makeStep(state, next, 'f01.act.switch', 'f01.exp.switch', { branch: cmd.name }, [], ['head', 'workingTree'], ['head']);
      }
      // Preserve unstaged local changes on untouched files, block if staged or conflicting modified tracked file differs across branches
      const curHeadFiles = getHeadFiles(next);
      const targetId = next.branches[cmd.name];
      const targetFiles = targetId ? (next.commits[targetId]?.files ?? {}) : {};
      for (const path of Object.keys(next.workingTree)) {
        const dirtyLocal = next.workingTree[path] !== curHeadFiles[path];
        if (dirtyLocal && curHeadFiles[path] !== targetFiles[path]) {
          pushTerminal(next, raw, `error: your local changes to '${path}' would be overwritten by switching branches.`, true);
          return makeStep(state, next, 'f01.act.commandError', 'f01.exp.commandError', { reason: 'f01.err.uncommittedChanges' }, [], ['head', 'workingTree'], ['workingTree']);
        }
      }
      const nextWorking: Record<string, string> = { ...targetFiles };
      for (const [path, content] of Object.entries(next.workingTree)) {
        if (!Object.hasOwn(curHeadFiles, path) || content !== curHeadFiles[path]) {
          nextWorking[path] = content;
        }
      }
      next.head = { type: 'branch', name: cmd.name };
      next.workingTree = nextWorking;
      next.staging = { ...targetFiles };
      pushTerminal(next, raw, `Switched to branch '${cmd.name}'.`);
      return makeStep(
        state,
        next,
        cmd.kind === 'checkout' ? 'f01.act.checkout' : 'f01.act.switch',
        cmd.kind === 'checkout' ? 'f01.exp.checkout' : 'f01.exp.switch',
        { branch: cmd.name },
        ['head', 'workingTree', 'staging'],
        ['commits'],
        ['graph', 'head'],
        { pseudocodeLine: 6, phase: 'branch' },
      );
    }

    case 'merge_abort': {
      if (!next.mergeState) {
        pushTerminal(next, raw, 'fatal: There is no merge to abort.', true);
        return makeStep(state, next, 'f01.act.commandError', 'f01.exp.commandError', { reason: 'f01.err.noMergeInProgress' }, [], ['head'], ['terminal']);
      }
      const headFiles = getHeadFiles(next);
      next.workingTree = { ...headFiles };
      next.staging = { ...headFiles };
      next.mergeState = null;
      pushTerminal(next, raw, 'Merge aborted. Working tree and staging restored to HEAD.');
      return makeStep(state, next, 'f01.act.mergeAbort', 'f01.exp.mergeAbort', {}, ['workingTree', 'staging'], ['head', 'commits'], ['graph', 'editor']);
    }

    case 'merge_continue': {
      if (!next.mergeState) {
        pushTerminal(next, raw, 'fatal: There is no merge in progress.', true);
        return makeStep(state, next, 'f01.act.commandError', 'f01.exp.commandError', { reason: 'f01.err.noMergeInProgress' }, [], ['head'], ['terminal']);
      }
      return applyCommand(state, `git commit -m "Merge branch '${next.mergeState.targetBranch}'"`);
    }

    case 'merge': {
      const currentBranch = getActiveBranchName(next);
      const headId = getHeadCommitId(next);
      if (!currentBranch || !headId) {
        pushTerminal(next, raw, 'fatal: cannot merge without an active branch and commit.', true);
        return makeStep(state, next, 'f01.act.commandError', 'f01.exp.commandError', { reason: 'f01.err.noCommitsYet' }, [], ['head'], ['terminal']);
      }
      if (next.mergeState || next.rebaseState) {
        pushTerminal(next, raw, 'error: merge or rebase already in progress.', true);
        return makeStep(state, next, 'f01.act.commandError', 'f01.exp.commandError', { reason: 'f01.err.unresolvedConflict' }, [], ['head'], ['terminal']);
      }

      const targetId = next.branches[cmd.branch] ?? next.remoteTracking[cmd.branch] ?? null;
      if (!targetId || !next.commits[targetId]) {
        pushTerminal(next, raw, `merge: ${cmd.branch} - not something we can merge`, true);
        return makeStep(state, next, 'f01.act.commandError', 'f01.exp.commandError', { reason: 'f01.err.branchNotFound', branch: cmd.branch }, [], ['head'], ['terminal']);
      }
      if (targetId === headId || isAncestor(next.commits, targetId, headId)) {
        pushTerminal(next, raw, 'Already up to date.');
        return makeStep(state, next, 'f01.act.mergeFF', 'f01.exp.mergeFF', { branch: cmd.branch, target: headId }, [], ['head', 'commits'], ['graph']);
      }

      // Fast-forward merge (no merge commit!)
      if (isAncestor(next.commits, headId, targetId)) {
        const curFiles = getHeadFiles(next);
        const targetFiles = next.commits[targetId]!.files;
        const preservedWork: Record<string, string> = { ...targetFiles };
        for (const [p, v] of Object.entries(next.workingTree)) {
          if (v !== curFiles[p] && curFiles[p] === targetFiles[p]) preservedWork[p] = v;
        }
        next.branches[currentBranch] = targetId;
        next.workingTree = preservedWork;
        next.staging = { ...targetFiles };
        pushTerminal(next, raw, `Fast-forward ${headId}..${targetId} (no new commit created).`);
        return makeStep(
          state,
          next,
          'f01.act.mergeFF',
          'f01.exp.mergeFF',
          { branch: cmd.branch, target: targetId },
          [`branch:${currentBranch}`, 'workingTree', 'staging'],
          ['commits'],
          ['graph', 'head'],
          { pseudocodeLine: 7, phase: 'merge-ff' },
        );
      }

      // 3-way merge
      const baseId = findCommonAncestor(next.commits, headId, targetId);
      const baseFiles = baseId ? (next.commits[baseId]?.files ?? {}) : {};
      const oursFiles = next.commits[headId]!.files;
      const theirsFiles = next.commits[targetId]!.files;

      const { merged, conflicts } = mergeTrees(baseFiles, oursFiles, theirsFiles, 'HEAD', cmd.branch);

      if (Object.keys(conflicts).length > 0) {
        next.workingTree = { ...merged };
        next.staging = { ...oursFiles };
        next.mergeState = { targetBranch: cmd.branch, targetCommitId: targetId, conflicts };
        const conflictList = Object.keys(conflicts).join(', ');
        pushTerminal(next, raw, `CONFLICT (content): Merge conflict in ${conflictList}\nFix conflicts, then git add and git commit.`, true);
        return makeStep(
          state,
          next,
          'f01.act.mergeConflict',
          'f01.exp.mergeConflict',
          { files: conflictList },
          Object.keys(conflicts).map((f) => `${f}@working`),
          ['head', 'commits'],
          ['graph', 'editor', 'terminal'],
          { pseudocodeLine: 8, phase: 'conflict' },
        );
      }

      const mergeMsg = `Merge branch '${cmd.branch}' into ${currentBranch}`;
      const newId = computeCommitId([headId, targetId], mergeMsg, merged, next.nextCommitSeq);
      const mergeCommit: GitCommit = {
        id: newId,
        parents: [headId, targetId],
        message: mergeMsg,
        files: { ...merged },
        order: next.nextCommitSeq,
      };
      next.nextCommitSeq += 1;
      next.commits[newId] = mergeCommit;
      next.branches[currentBranch] = newId;
      // Preserve local untracked/unstaged files untouched by merge
      const preservedWork: Record<string, string> = { ...merged };
      for (const [p, v] of Object.entries(next.workingTree)) {
        if (v !== oursFiles[p] && oursFiles[p] === merged[p]) preservedWork[p] = v;
      }
      next.workingTree = preservedWork;
      next.staging = { ...merged };

      pushTerminal(next, raw, `Merge made by 3-way strategy. Commit ${newId} (parents: ${headId}, ${targetId}).`);
      return makeStep(
        state,
        next,
        'f01.act.merge3Way',
        'f01.exp.merge3Way',
        { branch: cmd.branch, hash: newId },
        [`commit:${newId}`, `branch:${currentBranch}`],
        ['remote'],
        ['graph', 'head'],
        { pseudocodeLine: 7, phase: 'merge-3way' },
      );
    }

    case 'rebase_abort': {
      if (!next.rebaseState) {
        pushTerminal(next, raw, 'fatal: No rebase in progress.', true);
        return makeStep(state, next, 'f01.act.commandError', 'f01.exp.commandError', { reason: 'f01.err.noRebaseInProgress' }, [], ['head'], ['terminal']);
      }
      const rb = next.rebaseState;
      next.branches[rb.originalBranch] = rb.originalHead;
      next.head = { type: 'branch', name: rb.originalBranch };
      const origFiles = next.commits[rb.originalHead]?.files ?? {};
      next.workingTree = { ...origFiles };
      next.staging = { ...origFiles };
      next.rebaseState = null;
      pushTerminal(next, raw, `Rebase aborted; restored ${rb.originalBranch} to ${rb.originalHead}.`);
      return makeStep(state, next, 'f01.act.rebaseAbort', 'f01.exp.rebaseAbort', {}, ['head', 'workingTree', 'staging'], ['commits'], ['graph']);
    }

    case 'rebase_continue': {
      if (!next.rebaseState) {
        pushTerminal(next, raw, 'fatal: No rebase in progress.', true);
        return makeStep(state, next, 'f01.act.commandError', 'f01.exp.commandError', { reason: 'f01.err.noRebaseInProgress' }, [], ['head'], ['terminal']);
      }
      if (Object.keys(next.rebaseState.conflicts).length > 0) {
        pushTerminal(next, raw, 'error: resolve conflicts and git add before git rebase --continue.', true);
        return makeStep(state, next, 'f01.act.commandError', 'f01.exp.commandError', { reason: 'f01.err.unresolvedConflict' }, [], ['head'], ['editor']);
      }
      const rb = next.rebaseState;
      const currentCommitId = rb.remainingCommitIds.shift()!;
      const orig = next.commits[currentCommitId]!;
      const newId = computeCommitId([rb.replayedHead], orig.message, next.staging, next.nextCommitSeq);
      next.commits[newId] = {
        id: newId,
        parents: [rb.replayedHead],
        message: orig.message,
        files: { ...next.staging },
        order: next.nextCommitSeq,
      };
      next.nextCommitSeq += 1;
      rb.replayedHead = newId;
      return replayRebaseQueue(next, raw, state, rb.ontoBranch, 1);
    }

    case 'rebase': {
      const currentBranch = getActiveBranchName(next);
      const headId = getHeadCommitId(next);
      if (!currentBranch || !headId) {
        pushTerminal(next, raw, 'fatal: rebase requires an active branch with commits.', true);
        return makeStep(state, next, 'f01.act.commandError', 'f01.exp.commandError', { reason: 'f01.err.noCommitsYet' }, [], ['head'], ['terminal']);
      }
      if (hasUncommittedChanges(next)) {
        pushTerminal(next, raw, 'error: cannot rebase with uncommitted changes.', true);
        return makeStep(state, next, 'f01.act.commandError', 'f01.exp.commandError', { reason: 'f01.err.uncommittedChanges' }, [], ['head'], ['workingTree']);
      }
      const ontoId = next.branches[cmd.branch] ?? next.remoteTracking[cmd.branch] ?? null;
      if (!ontoId || !next.commits[ontoId]) {
        pushTerminal(next, raw, `fatal: invalid upstream '${cmd.branch}'`, true);
        return makeStep(state, next, 'f01.act.commandError', 'f01.exp.commandError', { reason: 'f01.err.branchNotFound', branch: cmd.branch }, [], ['head'], ['terminal']);
      }
      const toReplay = getCommitsToReplay(next.commits, headId, ontoId);
      if (toReplay.length === 0) {
        pushTerminal(next, raw, `Current branch ${currentBranch} is up to date.`);
        return makeStep(state, next, 'f01.act.rebase', 'f01.exp.rebase', { onto: cmd.branch, count: 0 }, [], ['head', 'commits'], ['graph']);
      }

      next.rebaseState = {
        ontoBranch: cmd.branch,
        ontoCommitId: ontoId,
        originalBranch: currentBranch,
        originalHead: headId,
        remainingCommitIds: toReplay.map((c) => c.id),
        replayedHead: ontoId,
        conflicts: {},
      };
      return replayRebaseQueue(next, raw, state, cmd.branch, 0);
    }

    case 'fetch': {
      if (!next.remote.configured || cmd.remote !== next.remote.name) {
        pushTerminal(next, raw, `fatal: '${cmd.remote}' does not appear to be a configured virtual remote`, true);
        return makeStep(state, next, 'f01.act.commandError', 'f01.exp.commandError', { reason: 'f01.err.remoteNotConfigured' }, [], ['remote'], ['terminal']);
      }
      for (const [id, c] of Object.entries(next.remote.commits)) {
        if (!next.commits[id]) next.commits[id] = structuredClone(c);
      }
      for (const [b, id] of Object.entries(next.remote.branches)) {
        next.remoteTracking[`${next.remote.name}/${b}`] = id;
      }
      const fetchedBranch = Object.keys(next.remote.branches)[0] ?? 'main';
      pushTerminal(next, raw, `Fetched ${next.remote.name}/${fetchedBranch} without modifying working tree or local branches.`);
      return makeStep(
        state,
        next,
        'f01.act.fetch',
        'f01.exp.fetch',
        { branch: `${next.remote.name}/${fetchedBranch}` },
        ['remoteTracking'],
        ['head', 'workingTree', 'staging'],
        ['graph', 'remote'],
        { phase: 'remote' },
      );
    }

    case 'pull': {
      if (!next.remote.configured || cmd.remote !== next.remote.name) {
        pushTerminal(next, raw, `fatal: '${cmd.remote}' is not configured`, true);
        return makeStep(state, next, 'f01.act.commandError', 'f01.exp.commandError', { reason: 'f01.err.remoteNotConfigured' }, [], ['remote'], ['terminal']);
      }
      const fetchedStep = applyCommand(state, `git fetch ${cmd.remote}`);
      const branch = cmd.branch ?? getActiveBranchName(fetchedStep.after) ?? 'main';
      const tracking = `${cmd.remote}/${branch}`;
      const mergedStep = applyCommand(fetchedStep.after, `git merge ${tracking}`);
      return {
        ...mergedStep,
        before: state,
        actionLabel: mergedStep.after.mergeState ? 'f01.act.mergeConflict' : 'f01.act.pull',
        explanationKey: mergedStep.after.mergeState ? 'f01.exp.mergeConflict' : 'f01.exp.pull',
        params: mergedStep.after.mergeState ? mergedStep.params : { branch: tracking },
      };
    }

    case 'push': {
      if (!next.remote.configured || cmd.remote !== next.remote.name) {
        pushTerminal(next, raw, `fatal: '${cmd.remote}' is not configured`, true);
        return makeStep(state, next, 'f01.act.commandError', 'f01.exp.commandError', { reason: 'f01.err.remoteNotConfigured' }, [], ['remote'], ['terminal']);
      }
      const branch = cmd.branch ?? getActiveBranchName(next);
      if (!branch || !next.branches[branch]) {
        pushTerminal(next, raw, 'error: no commits on active branch to push.', true);
        return makeStep(state, next, 'f01.act.commandError', 'f01.exp.commandError', { reason: 'f01.err.noCommitsYet' }, [], ['remote'], ['terminal']);
      }
      const localId = next.branches[branch]!;
      const remoteId = next.remote.branches[branch];

      // Non-fast-forward rejection if remote has commits not in local ancestry!
      if (remoteId && remoteId !== localId && !isAncestor(next.commits, remoteId, localId)) {
        pushTerminal(
          next,
          raw,
          `! [rejected] ${branch} -> ${branch} (non-fast-forward). Run git fetch and integrate remote changes first.`,
          true,
        );
        return makeStep(
          state,
          next,
          'f01.act.commandError',
          'f01.exp.pushRejected',
          { branch },
          [],
          ['remote', 'branches', 'head'],
          ['graph', 'remote', 'terminal'],
          { phase: 'remote-reject' },
        );
      }

      // Copy reachable commits to virtual remote
      const ancestors = getReachableLog({ ...next, head: { type: 'branch', name: branch } });
      for (const c of ancestors) next.remote.commits[c.id] = structuredClone(c);
      next.remote.branches[branch] = localId;
      next.remoteTracking[`${next.remote.name}/${branch}`] = localId;
      pushTerminal(next, raw, `Pushed ${branch} (${localId}) to ${next.remote.name}/${branch}.`);
      return makeStep(
        state,
        next,
        'f01.act.push',
        'f01.exp.push',
        { branch, hash: localId },
        [`remote:${branch}`, 'remoteTracking'],
        ['workingTree', 'staging'],
        ['graph', 'remote'],
        { phase: 'remote' },
      );
    }
  }
}

export const f01Simulator: Simulator<GitState, GitAction> = {
  id: 'F01',
  version: 1,
  limits: LIMITS,
  presets: F01_PRESETS,

  init(presetId: string): GitState {
    return buildPresetState(presetId);
  },

  validate(state: GitState, action: GitAction): string[] {
    if (action.type === 'command') {
      if (action.raw.trim().length === 0) return ['f01.err.emptyCommand'];
      if (action.raw.length > 240) return ['f01.err.commandTooLong'];
      return [];
    }
    if (!SAFE_FILE_PATTERN.test(action.path)) return ['f01.err.invalidFileName'];
    if (action.type === 'create_file') {
      if (Object.keys(state.workingTree).length >= LIMITS.maxItems) return ['f01.err.maxFilesReached'];
      if (action.content.length > LIMITS.maxLength) return ['f01.err.fileTooLarge'];
      return [];
    }
    if (action.type === 'edit_file' || action.type === 'resolve_conflict') {
      if (!Object.hasOwn(state.workingTree, action.path)) return ['f01.err.fileNotFound'];
      if (action.content.length > LIMITS.maxLength) return ['f01.err.fileTooLarge'];
      return [];
    }
    if (action.type === 'delete_file') {
      if (!Object.hasOwn(state.workingTree, action.path)) return ['f01.err.fileNotFound'];
      return [];
    }
    return [];
  },

  apply(state: GitState, action: GitAction): Step<GitState> {
    if (action.type === 'command') {
      return applyCommand(state, action.raw);
    }

    const next = cloneState(state);
    if (action.type === 'create_file') {
      next.workingTree[action.path] = action.content;
      next.selectedFile = action.path;
      return makeStep(
        state,
        next,
        'f01.act.createFile',
        'f01.exp.createFile',
        { file: action.path },
        [`${action.path}@working`],
        ['staging', 'head'],
        ['workingTree', 'editor'],
        { isSimulatorControl: true },
      );
    }
    if (action.type === 'delete_file') {
      delete next.workingTree[action.path];
      if (next.selectedFile === action.path) {
        next.selectedFile = Object.keys(next.workingTree)[0] ?? null;
      }
      return makeStep(
        state,
        next,
        'f01.act.deleteFile',
        'f01.exp.deleteFile',
        { file: action.path },
        [`${action.path}@working`],
        ['staging', 'head'],
        ['workingTree'],
        { isSimulatorControl: true },
      );
    }
    if (action.type === 'resolve_conflict') {
      next.workingTree[action.path] = action.content;
      next.selectedFile = action.path;
      return makeStep(
        state,
        next,
        'f01.act.resolveConflict',
        'f01.exp.resolveConflict',
        { file: action.path },
        [`${action.path}@working`],
        ['staging', 'head'],
        ['editor', 'workingTree'],
        { isSimulatorControl: true, phase: 'conflict-resolve' },
      );
    }

    // edit_file
    next.workingTree[action.path] = action.content;
    next.selectedFile = action.path;
    return makeStep(
      state,
      next,
      'f01.act.editFile',
      'f01.exp.editFile',
      { file: action.path },
      [`${action.path}@working`],
      ['staging', 'head'],
      ['workingTree', 'editor'],
      { isSimulatorControl: true },
    );
  },

  grade(state: GitState, challengeId: string): GradeResult {
    const headId = getHeadCommitId(state);
    const headCommit = headId ? state.commits[headId] : undefined;

    if (challengeId === 'f01-ch-staging') {
      const details: string[] = [];
      const indexHasTarget = Boolean(headCommit?.files['index.html']?.includes('Beranda kelas A'));
      if (!indexHasTarget) details.push('f01.grade.detailIndexTarget');

      const draftCommittedOld = headCommit?.files['draft.txt'] === 'Catatan awal belum diedit';
      if (!draftCommittedOld) details.push('f01.grade.detailDraftExcluded');

      const draftLocalPreserved = state.workingTree['draft.txt'] === 'Draf pribadi jangan di-commit dulu';
      if (!draftLocalPreserved) details.push('f01.grade.detailDraftLocalPreserved');

      return details.length === 0
        ? { passed: true, feedbackKey: 'f01.grade.passStaging' }
        : { passed: false, feedbackKey: 'f01.grade.failStaging', details };
    }

    if (challengeId === 'f01-ch-conflict') {
      const details: string[] = [];
      const mergeDone = state.mergeState === null && Boolean(headCommit && headCommit.parents.length === 2);
      if (!mergeDone) details.push('f01.grade.detailMergeCompleted');

      const anyMarkers = Object.values(state.workingTree).some(hasConflictMarkers)
        || Object.values(headCommit?.files ?? {}).some(hasConflictMarkers);
      if (anyMarkers) details.push('f01.grade.detailNoConflictMarkers');

      return details.length === 0
        ? { passed: true, feedbackKey: 'f01.grade.passConflict' }
        : { passed: false, feedbackKey: 'f01.grade.failConflict', details };
    }

    if (challengeId === 'f01-ch-feature-integrate') {
      const details: string[] = [];
      const extraBranches = Object.keys(state.branches).filter((b) => b !== 'main');
      const mainId = state.branches.main;
      const mainCommit = mainId ? state.commits[mainId] : undefined;
      const rootCommit = Object.values(state.commits).find((c) => c.parents.length === 0);

      if (extraBranches.length === 0) details.push('f01.grade.detailBranchCreated');

      const onMain = getActiveBranchName(state) === 'main';
      if (!onMain) details.push('f01.grade.detailOnMain');

      const branchIntegrated = Boolean(
        mainId &&
          rootCommit &&
          mainId !== rootCommit.id &&
          extraBranches.some((b) => {
            const bId = state.branches[b];
            return Boolean(bId && bId !== rootCommit.id && isAncestor(state.commits, bId, mainId));
          }),
      );
      const nonNotesChanged = Boolean(
        mainCommit &&
          rootCommit &&
          Object.keys(mainCommit.files).some(
            (p) => p !== 'notes.txt' && mainCommit.files[p] !== rootCommit.files[p],
          ),
      );
      if (!branchIntegrated || !nonNotesChanged) details.push('f01.grade.detailFeatureMerged');

      const notesNotCommitted = Object.values(state.commits).every((c) => !Object.hasOwn(c.files, 'notes.txt'));
      const localNotesPreserved =
        state.workingTree['notes.txt'] === 'Catatan lokal eksperimen (jangan di-commit)' && notesNotCommitted;
      if (!localNotesPreserved) details.push('f01.grade.detailLocalPreserved');

      return details.length === 0
        ? { passed: true, feedbackKey: 'f01.grade.passFeatureIntegrate' }
        : { passed: false, feedbackKey: 'f01.grade.failFeatureIntegrate', details };
    }

    return { passed: false, feedbackKey: 'f01.grade.unknownChallenge' };
  },

  summarizeState(state: GitState): Record<string, string | number> {
    const statuses = computeStatus(state);
    return {
      initialized: state.initialized ? 'yes' : 'no',
      branch: getActiveBranchName(state) ?? 'detached',
      headCommit: getHeadCommitId(state) ?? 'none',
      commitCount: Object.keys(state.commits).length,
      branchCount: Object.keys(state.branches).length,
      stagedChanges: statuses.filter((s) => s.staged !== 'unchanged').length,
      unstagedChanges: statuses.filter((s) => s.unstaged !== 'unchanged').length,
      conflicts: Object.keys(state.mergeState?.conflicts ?? state.rebaseState?.conflicts ?? {}).length,
    };
  },

  serializeParams(state: GitState): Record<string, string> {
    return { preset: state.presetId };
  },

  deserializeParams(params: Record<string, string>): GitState | null {
    const preset = params.preset;
    if (!preset || !F01_PRESETS.some((p) => p.id === preset)) return null;
    return buildPresetState(preset);
  },
};
