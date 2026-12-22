import { describe, expect, it } from 'vitest';
import { createSimulationSession } from '@pahamin/engine';
import { f01Simulator, getHeadCommitId, getHeadFiles } from '../src/index.ts';

describe('F01 GitVisualizer simulator', () => {
  it('enforces the A/B/C snapshot invariant before and after commit without -a', () => {
    const session = createSimulationSession(f01Simulator, 'abc-staging', 1);
    const initial = session.getSnapshot().state;
    expect(getHeadFiles(initial)['index.html']).toContain('Beranda');

    // Edit A -> B
    session.dispatch({ type: 'edit_file', path: 'index.html', content: '<h1>Beranda kelas</h1>' });
    // Stage B (copy to staging, working tree stays B!)
    const addRes = session.dispatch({ type: 'command', raw: 'git add index.html' });
    expect(addRes.ok).toBe(true);
    expect(session.getSnapshot().state.workingTree['index.html']).toBe('<h1>Beranda kelas</h1>');
    expect(session.getSnapshot().state.staging['index.html']).toBe('<h1>Beranda kelas</h1>');

    // Edit B -> C
    session.dispatch({ type: 'edit_file', path: 'index.html', content: '<h1>Beranda kelas A</h1>' });
    const beforeCommit = session.getSnapshot().state;
    expect(beforeCommit.workingTree['index.html']).toBe('<h1>Beranda kelas A</h1>');
    expect(beforeCommit.staging['index.html']).toBe('<h1>Beranda kelas</h1>');
    expect(getHeadFiles(beforeCommit)['index.html']).toContain('<h1>Beranda</h1>');

    // Commit without -a: HEAD & index = B, working tree = C!
    const commitRes = session.dispatch({ type: 'command', raw: 'git commit -m "Perbarui judul"' });
    expect(commitRes.ok).toBe(true);
    const commitStep = commitRes.ok ? commitRes.step : null;
    expect(commitStep?.predictionPromptKey).toBe('f01.pred.beforeCommitABC');
    expect(commitStep?.explanationKey).toBe('f01.exp.commitSnapshotDiffers');
    const afterCommit = session.getSnapshot().state;
    expect(getHeadFiles(afterCommit)['index.html']).toBe('<h1>Beranda kelas</h1>');
    expect(afterCommit.staging['index.html']).toBe('<h1>Beranda kelas</h1>');
    expect(afterCommit.workingTree['index.html']).toBe('<h1>Beranda kelas A</h1>');
  });

  it('distinguishes git branch vs git switch -c and fast-forward vs 3-way merge', () => {
    const session = createSimulationSession(f01Simulator, 'abc-staging', 1);
    const headBefore = getHeadCommitId(session.getSnapshot().state);

    // git branch fitur creates pointer without moving HEAD
    session.dispatch({ type: 'command', raw: 'git branch fitur' });
    expect(session.getSnapshot().state.branches.fitur).toBe(headBefore);
    expect(session.getSnapshot().state.head).toEqual({ type: 'branch', name: 'main' });

    // git switch -c fitur-login moves HEAD without creating a commit
    const commitsBefore = Object.keys(session.getSnapshot().state.commits).length;
    session.dispatch({ type: 'command', raw: 'git switch -c fitur-login' });
    expect(session.getSnapshot().state.head).toEqual({ type: 'branch', name: 'fitur-login' });
    expect(Object.keys(session.getSnapshot().state.commits).length).toBe(commitsBefore);

    // Fast-forward merge creates NO new commit
    const ffSession = createSimulationSession(f01Simulator, 'branch-merge', 3);
    const ffCommitsBefore = Object.keys(ffSession.getSnapshot().state.commits).length;
    const ffTarget = ffSession.getSnapshot().state.branches['fitur-jadwal'];
    ffSession.dispatch({ type: 'command', raw: 'git merge fitur-jadwal' });
    expect(Object.keys(ffSession.getSnapshot().state.commits).length).toBe(ffCommitsBefore);
    expect(ffSession.getSnapshot().state.branches.main).toBe(ffTarget);

    // 3-way non-conflicting merge creates a 2-parent commit in [main, feature] order
    const mSession = createSimulationSession(f01Simulator, 'branch-merge', 3);
    mSession.dispatch({ type: 'create_file', path: 'kontak.html', content: '<p>Kontak</p>' });
    mSession.dispatch({ type: 'command', raw: 'git add kontak.html' });
    mSession.dispatch({ type: 'command', raw: 'git commit -m "Tambah kontak"' });
    const mainHead = mSession.getSnapshot().state.branches.main!;
    const featHead = mSession.getSnapshot().state.branches['fitur-jadwal']!;
    mSession.dispatch({ type: 'command', raw: 'git merge fitur-jadwal' });
    const mergeId = mSession.getSnapshot().state.branches.main!;
    const mergeCommit = mSession.getSnapshot().state.commits[mergeId]!;
    expect(mergeCommit.parents).toEqual([mainHead, featHead]);
  });

  it('handles merge conflicts, resolution, abort, and passes f01-ch-conflict', () => {
    const session = createSimulationSession(f01Simulator, 'merge-conflict', 4);
    session.dispatch({ type: 'command', raw: 'git merge fitur' });
    expect(session.getSnapshot().state.mergeState).not.toBeNull();
    expect(session.getSnapshot().state.workingTree['index.html']).toContain('<<<<<<< HEAD');

    // Abort restores clean state
    session.dispatch({ type: 'command', raw: 'git merge --abort' });
    expect(session.getSnapshot().state.mergeState).toBeNull();
    expect(session.getSnapshot().state.workingTree['index.html']).not.toContain('<<<<<<<');

    // Merge again, resolve, stage, commit
    session.dispatch({ type: 'command', raw: 'git merge fitur' });
    session.dispatch({
      type: 'resolve_conflict',
      path: 'index.html',
      content: 'Judul: Beranda Utama\nHalaman Awal\n<p>Portal praktikum.</p>',
    });
    session.dispatch({ type: 'command', raw: 'git add index.html' });
    session.dispatch({ type: 'command', raw: 'git commit -m "Selesaikan konflik judul"' });
    expect(session.grade('f01-ch-conflict').passed).toBe(true);
  });

  it('handles rebase with new commit identity and preserved content', () => {
    const session = createSimulationSession(f01Simulator, 'rebase-linear', 6);
    const oldFeatId = session.getSnapshot().state.branches['fitur-login']!;
    const oldLoginContent = session.getSnapshot().state.commits[oldFeatId]!.files['login.ts'];
    const mainId = session.getSnapshot().state.branches.main!;

    session.dispatch({ type: 'command', raw: 'git rebase main' });
    const newFeatId = session.getSnapshot().state.branches['fitur-login']!;
    expect(newFeatId).not.toBe(oldFeatId);
    const rebased = session.getSnapshot().state.commits[newFeatId]!;
    expect(rebased.parents).toEqual([mainId]);
    expect(rebased.files['login.ts']).toBe(oldLoginContent);
    expect(rebased.files['docs.md']).toBe('Panduan penggunaan');
  });

  it('handles remote fetch without modifying working tree and rejects non-FF push', () => {
    const session = createSimulationSession(f01Simulator, 'remote-push', 5);
    const remoteBefore = session.getSnapshot().state.remote.branches.main;

    // Push rejected when remote is ahead
    const pushRej = session.dispatch({ type: 'command', raw: 'git push origin main' });
    expect(pushRej.ok).toBe(true);
    expect(pushRej.ok ? pushRej.step.explanationKey : null).toBe('f01.exp.pushRejected');
    expect(session.getSnapshot().state.remote.branches.main).toBe(remoteBefore);

    // Fetch updates origin/main without changing working tree or local main
    const wtBefore = structuredClone(session.getSnapshot().state.workingTree);
    const localBefore = session.getSnapshot().state.branches.main;
    session.dispatch({ type: 'command', raw: 'git fetch origin' });
    expect(session.getSnapshot().state.remoteTracking['origin/main']).toBe(remoteBefore);
    expect(session.getSnapshot().state.workingTree).toEqual(wtBefore);
    expect(session.getSnapshot().state.branches.main).toBe(localBefore);

    // Merge origin/main then push succeeds
    session.dispatch({ type: 'command', raw: 'git merge origin/main' });
    session.dispatch({ type: 'command', raw: 'git push origin main' });
    expect(session.getSnapshot().state.remote.branches.main).toBe(session.getSnapshot().state.branches.main);
  });

  it('never mutates repo state on unsupported commands or flags', () => {
    const session = createSimulationSession(f01Simulator, 'abc-staging', 1);
    const before = session.getSnapshot().state;
    session.dispatch({ type: 'command', raw: 'git commit -a -m "nope"' });
    session.dispatch({ type: 'command', raw: 'rm -rf /' });
    session.dispatch({ type: 'command', raw: 'git bisect start' });
    const after = session.getSnapshot().state;
    expect(after.commits).toEqual(before.commits);
    expect(after.branches).toEqual(before.branches);
    expect(after.workingTree).toEqual(before.workingTree);
    expect(after.staging).toEqual(before.staging);
    expect(after.head).toEqual(before.head);
  });

  it('grades f01-ch-staging and f01-ch-feature-integrate across multiple valid strategies', () => {
    // Strategy 1: direct git add index.html + commit
    const s1 = createSimulationSession(f01Simulator, 'challenge-selective-commit', 2);
    expect(s1.grade('f01-ch-staging').passed).toBe(false);
    s1.dispatch({ type: 'command', raw: 'git add index.html' });
    s1.dispatch({ type: 'command', raw: 'git commit -m "Judul kelas A"' });
    expect(s1.grade('f01-ch-staging').passed).toBe(true);

    // Strategy 2: git add . then restore --staged draft.txt then commit!
    const s2 = createSimulationSession(f01Simulator, 'challenge-selective-commit', 2);
    s2.dispatch({ type: 'command', raw: 'git add .' });
    s2.dispatch({ type: 'command', raw: 'git restore --staged draft.txt' });
    s2.dispatch({ type: 'command', raw: 'git commit -m "Commit selektif"' });
    expect(s2.grade('f01-ch-staging').passed).toBe(true);

    // Final challenge: create branch, edit index.html, stage only index.html, commit, switch main, merge
    const s3 = createSimulationSession(f01Simulator, 'challenge-feature-integrate', 7);
    s3.dispatch({ type: 'command', raw: 'git switch -c fitur-siap' });
    s3.dispatch({
      type: 'edit_file',
      path: 'index.html',
      content: '<h1>Beranda</h1>\n<p>Versi dengan fitur baru.</p>',
    });
    s3.dispatch({ type: 'command', raw: 'git add index.html' });
    s3.dispatch({ type: 'command', raw: 'git commit -m "Aktifkan fitur"' });
    s3.dispatch({ type: 'command', raw: 'git switch main' });
    s3.dispatch({ type: 'command', raw: 'git merge fitur-siap' });
    expect(s3.grade('f01-ch-feature-integrate').passed).toBe(true);

    // Scratch init + param serialization
    const scratch = createSimulationSession(f01Simulator, 'scratch-empty', 8);
    expect(scratch.getSnapshot().state.initialized).toBe(false);
    scratch.dispatch({ type: 'command', raw: 'git init' });
    expect(scratch.getSnapshot().state.initialized).toBe(true);
    expect(f01Simulator.serializeParams?.(scratch.getSnapshot().state)).toEqual({ preset: 'scratch-empty' });
    expect(f01Simulator.deserializeParams?.({ preset: 'bad' })).toBeNull();
    expect(f01Simulator.deserializeParams?.({ preset: 'abc-staging' })?.presetId).toBe('abc-staging');
  });
});
