import type { PresetDef } from '@pahamin/contracts';
import { computeCommitId } from './git-ops.ts';
import type { GitAction, GitCommit, GitState } from './types.ts';

function makeCommit(
  parents: string[],
  message: string,
  files: Record<string, string>,
  order: number,
): GitCommit {
  return {
    id: computeCommitId(parents, message, files, order),
    parents,
    message,
    files: { ...files },
    order,
  };
}

function baseRepo(presetId: string): GitState {
  return {
    initialized: true,
    presetId,
    workingTree: {},
    staging: {},
    commits: {},
    branches: { main: null },
    head: { type: 'branch', name: 'main' },
    remote: { name: 'origin', configured: false, branches: {}, commits: {} },
    remoteTracking: {},
    mergeState: null,
    rebaseState: null,
    selectedFile: null,
    terminalHistory: [],
    nextCommitSeq: 1,
  };
}

export function buildPresetState(presetId: string): GitState {
  switch (presetId) {
    case 'scratch-empty': {
      const state = baseRepo('scratch-empty');
      state.initialized = false;
      state.branches = {};
      state.workingTree = { 'README.md': '# Proyek Latihan\nCatatan awal.' };
      state.selectedFile = 'README.md';
      return state;
    }

    case 'abc-staging': {
      const state = baseRepo('abc-staging');
      const f1 = { 'index.html': '<h1>Beranda</h1>\n<p>Selamat datang.</p>' };
      const c1 = makeCommit([], 'Commit awal: Beranda', f1, 1);
      state.commits[c1.id] = c1;
      state.branches.main = c1.id;
      state.workingTree = { ...f1 };
      state.staging = { ...f1 };
      state.selectedFile = 'index.html';
      state.nextCommitSeq = 2;
      return state;
    }

    case 'challenge-selective-commit': {
      const state = baseRepo('challenge-selective-commit');
      const committed = {
        'index.html': '<h1>Beranda</h1>',
        'draft.txt': 'Catatan awal belum diedit',
      };
      const c1 = makeCommit([], 'Inisialisasi halaman', committed, 1);
      state.commits[c1.id] = c1;
      state.branches.main = c1.id;
      // Already staged old revision B on index.html, then edited index.html to C and draft.txt locally
      state.staging = {
        'index.html': '<h1>Beranda kelas</h1>',
        'draft.txt': 'Catatan awal belum diedit',
      };
      state.workingTree = {
        'index.html': '<h1>Beranda kelas A</h1>',
        'draft.txt': 'Draf pribadi jangan di-commit dulu',
      };
      state.selectedFile = 'index.html';
      state.nextCommitSeq = 2;
      return state;
    }

    case 'branch-merge':
    case 'branch-merge-ff': {
      const state = baseRepo('branch-merge');
      const f1 = { 'index.html': '<h1>Portal Kuliah</h1>\n<nav>Beranda</nav>' };
      const c1 = makeCommit([], 'Commit awal', f1, 1);
      const f2 = {
        'index.html': '<h1>Portal Kuliah</h1>\n<nav>Beranda | Jadwal</nav>',
        'jadwal.html': '<section>Jadwal Praktikum</section>',
      };
      const c2 = makeCommit([c1.id], 'Tambah halaman jadwal', f2, 2);
      state.commits[c1.id] = c1;
      state.commits[c2.id] = c2;
      state.branches.main = c1.id;
      state.branches['fitur-jadwal'] = c2.id;
      state.workingTree = { ...f1 };
      state.staging = { ...f1 };
      state.selectedFile = 'index.html';
      state.nextCommitSeq = 3;
      return state;
    }

    case 'merge-conflict': {
      const state = baseRepo('merge-conflict');
      const base = { 'index.html': 'Judul: Beranda\n<p>Portal praktikum.</p>' };
      const c1 = makeCommit([], 'Konfigurasi awal', base, 1);
      const mainFiles = { 'index.html': 'Judul: Beranda Utama\n<p>Portal praktikum.</p>' };
      const cMain = makeCommit([c1.id], 'Ubah judul di main', mainFiles, 2);
      const featFiles = { 'index.html': 'Judul: Halaman Awal\n<p>Portal praktikum.</p>' };
      const cFeat = makeCommit([c1.id], 'Ubah judul di fitur', featFiles, 3);
      state.commits[c1.id] = c1;
      state.commits[cMain.id] = cMain;
      state.commits[cFeat.id] = cFeat;
      state.branches.main = cMain.id;
      state.branches.fitur = cFeat.id;
      state.workingTree = { ...mainFiles };
      state.staging = { ...mainFiles };
      state.selectedFile = 'index.html';
      state.nextCommitSeq = 4;
      return state;
    }

    case 'remote-push':
    case 'remote-push-reject': {
      const state = baseRepo('remote-push');
      const f1 = { 'README.md': '# Lab Git\nVersi 1' };
      const c1 = makeCommit([], 'Commit awal', f1, 1);
      const localFiles = { 'README.md': '# Lab Git\nVersi 1\nTambahan lokal' };
      const cLocal = makeCommit([c1.id], 'Tambah bagian lokal', localFiles, 2);
      const remoteFiles = { 'README.md': '# Lab Git\nVersi 1', 'CHANGELOG.md': 'v1.1 dari rekan tim' };
      const cRemote = makeCommit([c1.id], 'Tambah changelog di remote', remoteFiles, 3);

      state.commits[c1.id] = c1;
      state.commits[cLocal.id] = cLocal;
      state.branches.main = cLocal.id;
      state.remote = {
        name: 'origin',
        configured: true,
        branches: { main: cRemote.id },
        commits: { [c1.id]: c1, [cRemote.id]: cRemote },
      };
      state.remoteTracking = { 'origin/main': c1.id };
      state.workingTree = { ...localFiles };
      state.staging = { ...localFiles };
      state.selectedFile = 'README.md';
      state.nextCommitSeq = 4;
      return state;
    }

    case 'rebase-linear': {
      const state = baseRepo('rebase-linear');
      const f1 = { 'app.ts': 'export const version = 1;' };
      const c1 = makeCommit([], 'Base v1', f1, 1);
      const mainFiles = { 'app.ts': 'export const version = 1;', 'docs.md': 'Panduan penggunaan' };
      const cMain = makeCommit([c1.id], 'Tambah docs di main', mainFiles, 2);
      const featFiles = { 'app.ts': 'export const version = 1;', 'login.ts': 'export function login() { return true; }' };
      const cFeat = makeCommit([c1.id], 'Tambah modul login', featFiles, 3);

      state.commits[c1.id] = c1;
      state.commits[cMain.id] = cMain;
      state.commits[cFeat.id] = cFeat;
      state.branches.main = cMain.id;
      state.branches['fitur-login'] = cFeat.id;
      state.head = { type: 'branch', name: 'fitur-login' };
      state.workingTree = { ...featFiles };
      state.staging = { ...featFiles };
      state.selectedFile = 'login.ts';
      state.nextCommitSeq = 4;
      return state;
    }

    case 'challenge-feature-integrate': {
      const state = baseRepo('challenge-feature-integrate');
      const committed = {
        'index.html': '<h1>Beranda</h1>\n<p>Versi awal.</p>',
      };
      const c1 = makeCommit([], 'Baseline proyek', committed, 1);
      state.commits[c1.id] = c1;
      state.branches.main = c1.id;
      state.staging = { ...committed };
      state.workingTree = {
        'index.html': '<h1>Beranda</h1>\n<p>Versi awal.</p>',
        'notes.txt': 'Catatan lokal eksperimen (jangan di-commit)',
      };
      state.selectedFile = 'index.html';
      state.nextCommitSeq = 2;
      return state;
    }

    default:
      return buildPresetState('abc-staging');
  }
}

export const F01_PRESETS: PresetDef<GitState, GitAction>[] = [
  {
    id: 'abc-staging',
    titleKey: 'f01.preset.abcStaging.title',
    descriptionKey: 'f01.preset.abcStaging.desc',
    seed: 1,
    guidedSteps: [
      { type: 'edit_file', path: 'index.html', content: '<h1>Beranda kelas</h1>\n<p>Selamat datang.</p>' },
      { type: 'command', raw: 'git add index.html' },
      { type: 'edit_file', path: 'index.html', content: '<h1>Beranda kelas A</h1>\n<p>Selamat datang.</p>' },
      { type: 'command', raw: 'git commit -m "Perbarui judul"' },
    ],
  },
  {
    id: 'challenge-selective-commit',
    titleKey: 'f01.preset.selectiveCommit.title',
    descriptionKey: 'f01.preset.selectiveCommit.desc',
    seed: 2,
  },
  {
    id: 'branch-merge',
    titleKey: 'f01.preset.branchMerge.title',
    descriptionKey: 'f01.preset.branchMerge.desc',
    seed: 3,
  },
  {
    id: 'merge-conflict',
    titleKey: 'f01.preset.mergeConflict.title',
    descriptionKey: 'f01.preset.mergeConflict.desc',
    seed: 4,
  },
  {
    id: 'remote-push',
    titleKey: 'f01.preset.remotePush.title',
    descriptionKey: 'f01.preset.remotePush.desc',
    seed: 5,
  },
  {
    id: 'rebase-linear',
    titleKey: 'f01.preset.rebaseLinear.title',
    descriptionKey: 'f01.preset.rebaseLinear.desc',
    seed: 6,
  },
  {
    id: 'challenge-feature-integrate',
    titleKey: 'f01.preset.featureIntegrate.title',
    descriptionKey: 'f01.preset.featureIntegrate.desc',
    seed: 7,
  },
  {
    id: 'scratch-empty',
    titleKey: 'f01.preset.scratchEmpty.title',
    descriptionKey: 'f01.preset.scratchEmpty.desc',
    seed: 8,
  },
];
