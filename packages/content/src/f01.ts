import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/**
 * Every key the F01 simulator (packages/modules/f01) may emit. The content test checks that each
 * one resolves in both locales, so the engine never shows a raw key.
 */
export const F01_MESSAGE_KEYS = [
  // Presets
  'f01.preset.abcStaging.title', 'f01.preset.abcStaging.desc',
  'f01.preset.selectiveCommit.title', 'f01.preset.selectiveCommit.desc',
  'f01.preset.branchMerge.title', 'f01.preset.branchMerge.desc',
  'f01.preset.mergeConflict.title', 'f01.preset.mergeConflict.desc',
  'f01.preset.remotePush.title', 'f01.preset.remotePush.desc',
  'f01.preset.rebaseLinear.title', 'f01.preset.rebaseLinear.desc',
  'f01.preset.featureIntegrate.title', 'f01.preset.featureIntegrate.desc',
  'f01.preset.scratchEmpty.title', 'f01.preset.scratchEmpty.desc',
  // Errors
  'f01.err.notGitRepo', 'f01.err.emptyCommand', 'f01.err.commandTooLong', 'f01.err.unsupportedCommand',
  'f01.err.unsupportedOption', 'f01.err.missingArg', 'f01.err.fileNotFound', 'f01.err.nothingToCommit',
  'f01.err.branchExists', 'f01.err.branchNotFound', 'f01.err.cannotDeleteCurrentBranch',
  'f01.err.unresolvedConflict', 'f01.err.noMergeInProgress', 'f01.err.noRebaseInProgress',
  'f01.err.uncommittedChanges', 'f01.err.nonFastForwardPush', 'f01.err.remoteNotConfigured',
  'f01.err.noCommitsYet', 'f01.err.alreadyOnBranch', 'f01.err.invalidFileName', 'f01.err.maxFilesReached',
  'f01.err.fileTooLarge', 'f01.err.limitReason',
  // Actions
  'f01.act.init', 'f01.act.status', 'f01.act.add', 'f01.act.diff', 'f01.act.diffStaged', 'f01.act.restore',
  'f01.act.restoreStaged', 'f01.act.commit', 'f01.act.log', 'f01.act.branchList', 'f01.act.branchCreate',
  'f01.act.branchDelete', 'f01.act.switch', 'f01.act.switchCreate', 'f01.act.checkout', 'f01.act.mergeFF',
  'f01.act.merge3Way', 'f01.act.mergeConflict', 'f01.act.mergeAbort', 'f01.act.mergeContinue',
  'f01.act.rebase', 'f01.act.rebaseConflict', 'f01.act.rebaseAbort', 'f01.act.rebaseContinue',
  'f01.act.fetch', 'f01.act.pull', 'f01.act.push', 'f01.act.editFile', 'f01.act.createFile',
  'f01.act.deleteFile', 'f01.act.resolveConflict', 'f01.act.commandError',
  // Explanations
  'f01.exp.init', 'f01.exp.status', 'f01.exp.add', 'f01.exp.diff', 'f01.exp.diffStaged', 'f01.exp.restore',
  'f01.exp.restoreStaged', 'f01.exp.commit', 'f01.exp.commitSnapshotDiffers', 'f01.exp.log',
  'f01.exp.branchList', 'f01.exp.branchCreate', 'f01.exp.branchDelete', 'f01.exp.switch',
  'f01.exp.switchCreate', 'f01.exp.checkout', 'f01.exp.mergeFF', 'f01.exp.merge3Way',
  'f01.exp.mergeConflict', 'f01.exp.mergeAbort', 'f01.exp.mergeContinue', 'f01.exp.rebase',
  'f01.exp.rebaseConflict', 'f01.exp.rebaseAbort', 'f01.exp.rebaseContinue', 'f01.exp.fetch',
  'f01.exp.pull', 'f01.exp.push', 'f01.exp.pushRejected', 'f01.exp.editFile', 'f01.exp.createFile',
  'f01.exp.deleteFile', 'f01.exp.resolveConflict', 'f01.exp.commandError',
  // Predictions
  'f01.pred.beforeCommitABC',
  // Grading
  'f01.grade.passStaging', 'f01.grade.failStaging', 'f01.grade.detailIndexTarget',
  'f01.grade.detailDraftExcluded', 'f01.grade.detailDraftLocalPreserved', 'f01.grade.passConflict',
  'f01.grade.failConflict', 'f01.grade.detailNoConflictMarkers', 'f01.grade.detailMergeCompleted',
  'f01.grade.passFeatureIntegrate', 'f01.grade.failFeatureIntegrate', 'f01.grade.detailBranchCreated',
  'f01.grade.detailOnMain', 'f01.grade.detailFeatureMerged', 'f01.grade.detailLocalPreserved',
  'f01.grade.unknownChallenge',
] as const;

export type F01MessageKey = (typeof F01_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const F01_MESSAGE_PARAMS: Partial<Record<F01MessageKey, readonly string[]>> = {
  'f01.err.unsupportedCommand': ['command'],
  'f01.err.unsupportedOption': ['option'],
  'f01.err.missingArg': ['usage'],
  'f01.err.fileNotFound': ['file'],
  'f01.err.branchExists': ['branch'],
  'f01.err.branchNotFound': ['branch'],
  'f01.err.cannotDeleteCurrentBranch': ['branch'],
  'f01.err.nonFastForwardPush': ['branch'],
  'f01.err.alreadyOnBranch': ['branch'],
  'f01.exp.add': ['files'],
  'f01.exp.restore': ['file'],
  'f01.exp.restoreStaged': ['file'],
  'f01.exp.commit': ['hash', 'message'],
  'f01.exp.commitSnapshotDiffers': ['hash', 'message', 'file'],
  'f01.exp.log': ['count'],
  'f01.exp.branchList': ['current'],
  'f01.exp.branchCreate': ['branch', 'current'],
  'f01.exp.branchDelete': ['branch'],
  'f01.exp.switch': ['branch'],
  'f01.exp.switchCreate': ['branch'],
  'f01.exp.checkout': ['branch'],
  'f01.exp.mergeFF': ['branch', 'target'],
  'f01.exp.merge3Way': ['branch', 'hash'],
  'f01.exp.mergeConflict': ['files'],
  'f01.exp.mergeContinue': ['hash'],
  'f01.exp.rebase': ['onto', 'count'],
  'f01.exp.rebaseConflict': ['files'],
  'f01.exp.rebaseContinue': ['count'],
  'f01.exp.fetch': ['branch'],
  'f01.exp.pull': ['branch'],
  'f01.exp.push': ['branch', 'hash'],
  'f01.exp.pushRejected': ['branch'],
  'f01.exp.editFile': ['file'],
  'f01.exp.createFile': ['file'],
  'f01.exp.deleteFile': ['file'],
  'f01.exp.resolveConflict': ['file'],
  'f01.exp.commandError': ['reason'],
};

const messages: Record<F01MessageKey, LocalizedText> = {
  // ── Presets ────────────────────────────────────────────────────────────────
  'f01.preset.abcStaging.title': t('Eksperimen A/B/C', 'The A/B/C experiment'),
  'f01.preset.abcStaging.desc': t(
    'index.html berisi versi A yang sudah di-commit. Ubah ke B, jalankan git add, ubah lagi ke C, lalu commit. Amati isi working tree, staging area, dan HEAD di setiap langkah.',
    'index.html holds version A, already committed. Change it to B, run git add, change it again to C, then commit. Watch the working tree, staging area and HEAD at every step.',
  ),
  'f01.preset.selectiveCommit.title': t('Commit terpilih', 'Selective commit'),
  'f01.preset.selectiveCommit.desc': t(
    'index.html dan draft.txt sama-sama berubah dan belum di-stage. Rekam hanya perubahan yang dituju, sementara draft tetap tinggal di working tree.',
    'index.html and draft.txt both changed and are not staged. Record only the change you mean to, while the draft stays in the working tree.',
  ),
  'f01.preset.branchMerge.title': t('Cabang dan merge', 'Branches and merging'),
  'f01.preset.branchMerge.desc': t(
    'Repo dengan beberapa commit di main. Buat cabang, commit di sana, lalu gabungkan kembali dan bandingkan fast-forward dengan merge commit.',
    'A repo with a few commits on main. Create a branch, commit on it, then merge it back and compare a fast-forward with a merge commit.',
  ),
  'f01.preset.mergeConflict.title': t('Konflik merge', 'Merge conflict'),
  'f01.preset.mergeConflict.desc': t(
    'main dan fitur mengubah baris yang sama di index.html. Merge akan berhenti dengan konflik yang harus Anda selesaikan sendiri.',
    'main and fitur changed the same line of index.html. The merge will stop with a conflict that you must resolve yourself.',
  ),
  'f01.preset.remotePush.title': t('Remote: fetch, pull, push', 'Remotes: fetch, pull, push'),
  'f01.preset.remotePush.desc': t(
    'Repo lokal tersambung ke remote fiktif origin yang sudah lebih maju. Coba fetch, pull, dan push, termasuk push yang ditolak.',
    'A local repo connected to a fictional remote origin that is already ahead. Try fetch, pull and push, including a rejected push.',
  ),
  'f01.preset.rebaseLinear.title': t('Rebase menjadi riwayat lurus', 'Rebase into a straight history'),
  'f01.preset.rebaseLinear.desc': t(
    'main dan fitur bercabang dari commit yang sama. Rebase fitur ke atas main dan perhatikan bahwa commit fitur mendapat hash baru.',
    'main and fitur branched from the same commit. Rebase fitur onto main and notice that the fitur commits get new hashes.',
  ),
  'f01.preset.featureIntegrate.title': t('Tugas akhir: integrasi fitur', 'Final task: integrate a feature'),
  'f01.preset.featureIntegrate.desc': t(
    'notes.txt punya perubahan lokal yang harus tetap utuh. Kerjakan fitur di cabang baru, commit perubahan terpilih, lalu integrasikan ke main.',
    'notes.txt has a local change that must stay intact. Build a feature on a new branch, commit the selected change, then integrate it into main.',
  ),
  'f01.preset.scratchEmpty.title': t('Mulai dari nol', 'Start from scratch'),
  'f01.preset.scratchEmpty.desc': t(
    'Folder kosong yang belum menjadi repo Git. Jalankan git init lalu bereksperimen bebas.',
    'An empty folder that is not a Git repo yet. Run git init and experiment freely.',
  ),

  // ── Errors ─────────────────────────────────────────────────────────────────
  'f01.err.notGitRepo': t(
    'Folder ini belum menjadi repo Git. Jalankan git init terlebih dahulu.',
    'This folder is not a Git repo yet. Run git init first.',
  ),
  'f01.err.emptyCommand': t('Perintah kosong. Ketik perintah, misalnya git status.', 'Empty command. Type a command, for example git status.'),
  'f01.err.commandTooLong': t(
    'Perintah terlalu panjang untuk simulator ini. Persingkat lalu coba lagi.',
    'The command is too long for this simulator. Shorten it and try again.',
  ),
  'f01.err.unsupportedCommand': t(
    'Perintah {command} tidak didukung simulator ini. Ketik help untuk melihat daftar perintah yang tersedia. State tidak berubah.',
    'The command {command} is not supported by this simulator. Type help to see the available commands. The state did not change.',
  ),
  'f01.err.unsupportedOption': t(
    'Opsi {option} tidak didukung di simulator ini (di Git asli mungkin ada). State tidak berubah.',
    'The option {option} is not supported in this simulator (real Git may have it). The state did not change.',
  ),
  'f01.err.missingArg': t('Argumen kurang. Cara pakai: {usage}', 'Missing argument. Usage: {usage}'),
  'f01.err.fileNotFound': t(
    'Berkas {file} tidak ditemukan di working tree maupun di staging area.',
    'The file {file} was not found in the working tree or the staging area.',
  ),
  'f01.err.nothingToCommit': t(
    'Tidak ada yang bisa di-commit: staging area sama persis dengan HEAD. Gunakan git add untuk menyiapkan perubahan.',
    'Nothing to commit: the staging area matches HEAD exactly. Use git add to stage a change.',
  ),
  'f01.err.branchExists': t('Cabang {branch} sudah ada. Pilih nama lain atau pindah dengan git switch {branch}.', 'The branch {branch} already exists. Pick another name or move to it with git switch {branch}.'),
  'f01.err.branchNotFound': t(
    'Cabang {branch} tidak ada. Lihat daftar cabang dengan git branch, atau buat dengan git switch -c {branch}.',
    'The branch {branch} does not exist. List branches with git branch, or create it with git switch -c {branch}.',
  ),
  'f01.err.cannotDeleteCurrentBranch': t(
    'Tidak bisa menghapus cabang {branch} karena HEAD sedang berada di sana. Pindah ke cabang lain dulu.',
    'Cannot delete the branch {branch} because HEAD is on it. Switch to another branch first.',
  ),
  'f01.err.unresolvedConflict': t(
    'Masih ada konflik yang belum diselesaikan. Hapus penanda konflik, simpan isi yang benar, lalu git add berkasnya sebelum melanjutkan.',
    'There are still unresolved conflicts. Remove the conflict markers, keep the correct content, then git add the file before continuing.',
  ),
  'f01.err.noMergeInProgress': t('Tidak ada merge yang sedang berlangsung.', 'There is no merge in progress.'),
  'f01.err.noRebaseInProgress': t('Tidak ada rebase yang sedang berlangsung.', 'There is no rebase in progress.'),
  'f01.err.uncommittedChanges': t(
    'Ada perubahan yang belum di-commit dan akan tertimpa oleh operasi ini. Commit perubahan itu atau kembalikan dulu.',
    'There are uncommitted changes that this operation would overwrite. Commit them or restore them first.',
  ),
  'f01.err.nonFastForwardPush': t(
    'Push ke {branch} ditolak (non-fast-forward): remote punya commit yang belum ada di lokal. Jalankan git fetch, gabungkan, lalu push lagi.',
    'Push to {branch} was rejected (non-fast-forward): the remote has commits you do not have locally. Run git fetch, integrate them, then push again.',
  ),
  'f01.err.remoteNotConfigured': t(
    'Remote origin belum dikonfigurasi di preset ini. Pilih preset remote untuk berlatih fetch, pull, dan push.',
    'No origin remote is configured in this preset. Choose the remote preset to practice fetch, pull and push.',
  ),
  'f01.err.noCommitsYet': t(
    'Belum ada commit di repo ini. Buat commit pertama dengan git add lalu git commit -m "pesan".',
    'This repo has no commits yet. Make the first one with git add, then git commit -m "message".',
  ),
  'f01.err.alreadyOnBranch': t('Anda sudah berada di cabang {branch}.', 'You are already on the branch {branch}.'),
  'f01.err.invalidFileName': t(
    'Nama berkas tidak valid. Gunakan huruf, angka, titik, garis bawah, atau tanda hubung, tanpa folder.',
    'Invalid file name. Use letters, digits, dots, underscores or hyphens, with no folders.',
  ),
  'f01.err.maxFilesReached': t(
    'Batas jumlah berkas di simulator sudah tercapai. Hapus berkas yang tidak dipakai.',
    'The simulator has reached its file limit. Delete a file you no longer need.',
  ),
  'f01.err.fileTooLarge': t(
    'Isi berkas terlalu besar untuk simulator ini. Persingkat isinya.',
    'The file content is too large for this simulator. Shorten it.',
  ),
  'f01.err.limitReason': t(
    'Batas ini menjaga simulasi tetap cepat dan dapat dibaca di peramban. Git asli tidak memiliki batas sekecil ini.',
    'This limit keeps the simulation fast and readable in the browser. Real Git has no limit this small.',
  ),

  // ── Actions (short labels for the history list) ────────────────────────────
  'f01.act.init': t('Membuat repo', 'Create repo'),
  'f01.act.status': t('Melihat status', 'Show status'),
  'f01.act.add': t('Menyiapkan perubahan (stage)', 'Stage changes'),
  'f01.act.diff': t('Diff working tree vs index', 'Diff working tree vs index'),
  'f01.act.diffStaged': t('Diff index vs HEAD', 'Diff index vs HEAD'),
  'f01.act.restore': t('Mengembalikan berkas di working tree', 'Restore working-tree file'),
  'f01.act.restoreStaged': t('Membatalkan stage', 'Unstage'),
  'f01.act.commit': t('Membuat commit', 'Commit'),
  'f01.act.log': t('Melihat riwayat', 'Show history'),
  'f01.act.branchList': t('Daftar cabang', 'List branches'),
  'f01.act.branchCreate': t('Membuat cabang', 'Create branch'),
  'f01.act.branchDelete': t('Menghapus cabang', 'Delete branch'),
  'f01.act.switch': t('Pindah cabang', 'Switch branch'),
  'f01.act.switchCreate': t('Membuat dan pindah cabang', 'Create and switch branch'),
  'f01.act.checkout': t('Checkout cabang', 'Check out branch'),
  'f01.act.mergeFF': t('Merge fast-forward', 'Fast-forward merge'),
  'f01.act.merge3Way': t('Merge commit (3-way)', 'Merge commit (3-way)'),
  'f01.act.mergeConflict': t('Merge berhenti: konflik', 'Merge stopped: conflict'),
  'f01.act.mergeAbort': t('Membatalkan merge', 'Abort merge'),
  'f01.act.mergeContinue': t('Melanjutkan merge', 'Continue merge'),
  'f01.act.rebase': t('Rebase', 'Rebase'),
  'f01.act.rebaseConflict': t('Rebase berhenti: konflik', 'Rebase stopped: conflict'),
  'f01.act.rebaseAbort': t('Membatalkan rebase', 'Abort rebase'),
  'f01.act.rebaseContinue': t('Melanjutkan rebase', 'Continue rebase'),
  'f01.act.fetch': t('Fetch dari remote', 'Fetch from remote'),
  'f01.act.pull': t('Pull dari remote', 'Pull from remote'),
  'f01.act.push': t('Push ke remote', 'Push to remote'),
  'f01.act.editFile': t('Mengubah berkas', 'Edit file'),
  'f01.act.createFile': t('Membuat berkas', 'Create file'),
  'f01.act.deleteFile': t('Menghapus berkas', 'Delete file'),
  'f01.act.resolveConflict': t('Menyelesaikan konflik', 'Resolve conflict'),
  'f01.act.commandError': t('Perintah gagal', 'Command failed'),

  // ── Explanations (what changed and what stayed the same) ───────────────────
  'f01.exp.init': t(
    'git init membuat repo kosong. Sekarang ada tiga area: working tree (berkas Anda), staging area (index), dan riwayat commit. HEAD menunjuk ke main, tetapi belum ada commit.',
    'git init created an empty repo. There are now three areas: the working tree (your files), the staging area (index) and the commit history. HEAD points to main, but there are no commits yet.',
  ),
  'f01.exp.status': t(
    'git status hanya membaca: ia membandingkan working tree dengan index, dan index dengan HEAD. Tidak ada yang berubah.',
    'git status only reads: it compares the working tree with the index, and the index with HEAD. Nothing changed.',
  ),
  'f01.exp.add': t(
    'git add menyalin isi {files} dari working tree ke staging area. Berkas di working tree tetap ada dan tidak berubah. Isi inilah yang akan direkam commit berikutnya.',
    'git add copied the contents of {files} from the working tree into the staging area. The working-tree files are still there, unchanged. This is the content the next commit will record.',
  ),
  'f01.exp.diff': t(
    'git diff menampilkan perbedaan working tree dengan staging area: perubahan yang belum di-stage. Tidak ada yang berubah.',
    'git diff shows how the working tree differs from the staging area: changes not yet staged. Nothing changed.',
  ),
  'f01.exp.diffStaged': t(
    'git diff --staged menampilkan perbedaan staging area dengan HEAD: perubahan yang akan masuk commit berikutnya. Tidak ada yang berubah.',
    'git diff --staged shows how the staging area differs from HEAD: the changes the next commit will record. Nothing changed.',
  ),
  'f01.exp.restore': t(
    'git restore {file} menimpa {file} di working tree dengan isi dari staging area. Perubahan yang belum di-stage hilang. Di Git asli ini destruktif dan tidak bisa di-undo.',
    'git restore {file} overwrote {file} in the working tree with the staging-area copy. Unstaged changes are gone. In real Git this is destructive and cannot be undone.',
  ),
  'f01.exp.restoreStaged': t(
    'git restore --staged {file} mengembalikan isi {file} di staging area ke versi HEAD. Working tree tidak disentuh, jadi editan Anda masih ada.',
    'git restore --staged {file} reset {file} in the staging area to the HEAD version. The working tree was not touched, so your edits are still there.',
  ),
  'f01.exp.commit': t(
    'Commit {hash} ("{message}") merekam snapshot staging area. Cabang aktif dan HEAD maju ke commit ini, dan parent-nya adalah commit sebelumnya.',
    'Commit {hash} ("{message}") recorded the staging-area snapshot. The current branch and HEAD moved to it, and its parent is the previous commit.',
  ),
  'f01.exp.commitSnapshotDiffers': t(
    'Commit {hash} ("{message}") merekam isi staging area, bukan working tree. {file} di working tree berbeda dari yang baru direkam, jadi perubahan itu belum masuk commit.',
    'Commit {hash} ("{message}") recorded the staging area, not the working tree. {file} in the working tree differs from what was just recorded, so that change is not in the commit yet.',
  ),
  'f01.exp.log': t(
    'git log menampilkan {count} commit yang dapat dicapai dari HEAD, dari yang terbaru ke yang terlama. Tidak ada yang berubah.',
    'git log lists {count} commits reachable from HEAD, newest first. Nothing changed.',
  ),
  'f01.exp.branchList': t(
    'Daftar cabang. Tanda * menunjukkan cabang aktif: {current}. Tidak ada yang berubah.',
    'Branch list. The * marks the current branch: {current}. Nothing changed.',
  ),
  'f01.exp.branchCreate': t(
    'git branch {branch} membuat penunjuk baru ke commit yang sama dengan {current}. HEAD tetap di {current}: Anda belum pindah, dan tidak ada commit baru.',
    'git branch {branch} created a new pointer at the same commit as {current}. HEAD stays on {current}: you did not move, and no commit was created.',
  ),
  'f01.exp.branchDelete': t(
    'Cabang {branch} dihapus. Yang hilang hanya nama penunjuknya; commit yang masih dicapai cabang lain tetap ada.',
    'The branch {branch} was deleted. Only the pointer name is gone; commits still reachable from other branches remain.',
  ),
  'f01.exp.switch': t(
    'HEAD sekarang menunjuk ke {branch}. Working tree dan staging area diisi snapshot commit terakhir cabang itu. Perubahan lokal yang tidak bentrok ikut terbawa.',
    'HEAD now points to {branch}. The working tree and staging area were filled from that branch’s latest commit. Local changes that do not clash came along.',
  ),
  'f01.exp.switchCreate': t(
    'git switch -c {branch} membuat cabang baru di commit saat ini lalu memindahkan HEAD ke sana. Tidak ada commit baru, dan berkas Anda tidak berubah.',
    'git switch -c {branch} created a new branch at the current commit and moved HEAD to it. No commit was created, and your files did not change.',
  ),
  'f01.exp.checkout': t(
    'git checkout {branch} memindahkan HEAD ke {branch}, sama seperti git switch {branch}. Git modern menyarankan git switch karena checkout punya banyak arti lain.',
    'git checkout {branch} moved HEAD to {branch}, the same as git switch {branch}. Modern Git recommends git switch because checkout has many other meanings.',
  ),
  'f01.exp.mergeFF': t(
    'Fast-forward: {target} tidak punya commit baru sejak {branch} bercabang, jadi {target} cukup digeser maju ke commit terakhir {branch}. Tidak ada commit baru.',
    'Fast-forward: {target} had no new commits since {branch} branched off, so {target} simply moved ahead to the latest commit of {branch}. No new commit was created.',
  ),
  'f01.exp.merge3Way': t(
    'Kedua cabang punya commit sendiri, jadi Git membandingkan keduanya dengan merge base dan membuat merge commit {hash} dengan dua parent: ujung cabang aktif dan ujung {branch}.',
    'Both branches had their own commits, so Git compared them with the merge base and created merge commit {hash} with two parents: the tip of the current branch and the tip of {branch}.',
  ),
  'f01.exp.mergeConflict': t(
    'Merge berhenti karena konflik di {files}: kedua cabang mengubah baris yang sama. Cabang aktif belum bergerak dan belum ada commit baru. Edit berkas, hapus penanda <<<<<<<, =======, >>>>>>>, lalu git add dan git commit (atau git merge --abort).',
    'The merge stopped because of a conflict in {files}: both branches changed the same lines. The current branch has not moved and no commit exists yet. Edit the file, remove the <<<<<<<, =======, >>>>>>> markers, then git add and git commit (or git merge --abort).',
  ),
  'f01.exp.mergeAbort': t(
    'Merge dibatalkan. Working tree, staging area, dan HEAD kembali persis seperti sebelum merge.',
    'The merge was aborted. The working tree, staging area and HEAD are back exactly as they were before the merge.',
  ),
  'f01.exp.mergeContinue': t(
    'Konflik selesai dan merge commit {hash} dibuat dengan dua parent. Cabang aktif kini menunjuk ke commit ini.',
    'The conflict is resolved and merge commit {hash} was created with two parents. The current branch now points to it.',
  ),
  'f01.exp.rebase': t(
    'Rebase memutar ulang {count} commit di atas {onto}. Hasilnya commit baru dengan hash baru, walaupun isi perubahannya sama. Commit lama tidak lagi dicapai cabang ini.',
    'Rebase replayed {count} commits on top of {onto}. The results are new commits with new hashes, even though the changes are the same. The old commits are no longer reachable from this branch.',
  ),
  'f01.exp.rebaseConflict': t(
    'Rebase berhenti karena konflik di {files}. Selesaikan konflik, git add berkasnya, lalu git rebase --continue (atau git rebase --abort).',
    'The rebase stopped because of a conflict in {files}. Resolve it, git add the file, then git rebase --continue (or git rebase --abort).',
  ),
  'f01.exp.rebaseAbort': t(
    'Rebase dibatalkan. Cabang kembali ke commit semula seperti sebelum rebase dimulai.',
    'The rebase was aborted. The branch is back at its original commit, as before the rebase started.',
  ),
  'f01.exp.rebaseContinue': t(
    'Rebase dilanjutkan dan selesai: {count} commit kini berada di atas basis baru, masing-masing dengan hash baru.',
    'The rebase continued and finished: {count} commits now sit on the new base, each with a new hash.',
  ),
  'f01.exp.fetch': t(
    'git fetch mengunduh commit baru dari remote dan menggeser origin/{branch}. Cabang lokal {branch} dan working tree tidak berubah.',
    'git fetch downloaded new commits from the remote and moved origin/{branch}. The local branch {branch} and the working tree did not change.',
  ),
  'f01.exp.pull': t(
    'git pull = git fetch lalu git merge origin/{branch}. Cabang lokal {branch} dan working tree kini memuat commit dari remote. Catatan: Git asli modern dapat meminta konfigurasi pull.rebase atau pull.ff bila riwayat bercabang.',
    'git pull = git fetch, then git merge origin/{branch}. The local branch {branch} and the working tree now include the remote commits. Note: modern real Git may ask you to set pull.rebase or pull.ff when histories have diverged.',
  ),
  'f01.exp.push': t(
    'git push mengirim commit lokal ke remote. {branch} di remote dan origin/{branch} kini menunjuk ke {hash}.',
    'git push sent local commits to the remote. {branch} on the remote and origin/{branch} now point to {hash}.',
  ),
  'f01.exp.pushRejected': t(
    'Push ke {branch} ditolak karena remote punya commit yang tidak ada di lokal. Remote tidak berubah sama sekali. Pulihkan dengan git fetch, gabungkan origin/{branch}, lalu push lagi.',
    'Push to {branch} was rejected because the remote has commits you do not have. Nothing on the remote changed. Recover with git fetch, integrate origin/{branch}, then push again.',
  ),
  'f01.exp.editFile': t(
    '{file} berubah di working tree saja. Staging area dan commit belum tahu perubahan ini sampai Anda menjalankan git add.',
    '{file} changed in the working tree only. The staging area and commits do not know about it until you run git add.',
  ),
  'f01.exp.createFile': t(
    '{file} dibuat di working tree sebagai berkas untracked. Git belum melacaknya sampai Anda menjalankan git add.',
    '{file} was created in the working tree as an untracked file. Git does not track it until you run git add.',
  ),
  'f01.exp.deleteFile': t(
    '{file} dihapus dari working tree. Versi di staging area dan commit lama masih ada; git add {file} akan menyiapkan penghapusan ini.',
    '{file} was deleted from the working tree. The staging-area copy and old commits still have it; git add {file} stages the deletion.',
  ),
  'f01.exp.resolveConflict': t(
    'Penanda konflik di {file} sudah hilang. Jalankan git add {file} untuk menandai konflik selesai.',
    'The conflict markers in {file} are gone. Run git add {file} to mark the conflict as resolved.',
  ),
  'f01.exp.commandError': t(
    'Perintah tidak dijalankan: {reason}. Repo tidak berubah sama sekali.',
    'The command did not run: {reason}. The repo did not change at all.',
  ),

  // ── Predictions ────────────────────────────────────────────────────────────
  'f01.pred.beforeCommitABC': t(
    'Sekarang working tree berisi C, staging area berisi B, dan HEAD berisi A. Jika Anda menjalankan git commit -m "Perbarui judul", versi mana yang akan direkam?',
    'Right now the working tree holds C, the staging area holds B and HEAD holds A. If you run git commit -m "Update title", which version will be recorded?',
  ),

  // ── Grading ────────────────────────────────────────────────────────────────
  'f01.grade.passStaging': t(
    'Berhasil! Commit baru memuat "Beranda kelas A" di index.html, draft.txt di commit tidak berubah, dan draft lokal Anda masih aman.',
    'Well done! The new commit has "Beranda kelas A" in index.html, draft.txt in the commit is unchanged, and your local draft is still safe.',
  ),
  'f01.grade.failStaging': t(
    'Belum tepat. Periksa daftar di bawah, perbaiki staging area, lalu buat commit lagi. Anda boleh mengulang dari preset kapan saja.',
    'Not quite. Check the list below, fix the staging area, then commit again. You can restart from the preset at any time.',
  ),
  'f01.grade.detailIndexTarget': t(
    'Commit terbaru harus memuat index.html dengan isi "Beranda kelas A".',
    'The latest commit must contain index.html with "Beranda kelas A".',
  ),
  'f01.grade.detailDraftExcluded': t(
    'draft.txt di commit terbaru harus sama dengan commit sebelumnya. Jika terlanjur ikut, keluarkan dengan git restore --staged draft.txt sebelum commit.',
    'draft.txt in the latest commit must match the previous commit. If it slipped in, take it out with git restore --staged draft.txt before committing.',
  ),
  'f01.grade.detailDraftLocalPreserved': t(
    'Perubahan draft.txt di working tree harus tetap ada. Jangan jalankan git restore draft.txt.',
    'The draft.txt change in the working tree must still be there. Do not run git restore draft.txt.',
  ),
  'f01.grade.passConflict': t(
    'Berhasil! Konflik selesai tanpa penanda tersisa dan merge commit dua parent sudah dibuat.',
    'Well done! The conflict is resolved with no leftover markers, and a two-parent merge commit was created.',
  ),
  'f01.grade.failConflict': t(
    'Merge belum selesai dengan bersih. Periksa daftar di bawah.',
    'The merge has not finished cleanly yet. Check the list below.',
  ),
  'f01.grade.detailNoConflictMarkers': t(
    'Tidak boleh ada penanda <<<<<<<, =======, atau >>>>>>> di berkas mana pun.',
    'No file may contain <<<<<<<, ======= or >>>>>>> markers.',
  ),
  'f01.grade.detailMergeCompleted': t(
    'main harus menunjuk ke merge commit dengan dua parent, dan tidak boleh ada merge yang masih berlangsung.',
    'main must point to a merge commit with two parents, and no merge may still be in progress.',
  ),
  'f01.grade.passFeatureIntegrate': t(
    'Berhasil! Fitur dikerjakan di cabang sendiri, sudah terintegrasi ke main, dan notes.txt lokal Anda tetap utuh.',
    'Well done! The feature was built on its own branch, is integrated into main, and your local notes.txt is intact.',
  ),
  'f01.grade.failFeatureIntegrate': t(
    'Tugas akhir belum lengkap. Periksa daftar di bawah; urutan perintah boleh berbeda selama hasil akhirnya benar.',
    'The final task is not complete yet. Check the list below; your command order may differ as long as the end state is right.',
  ),
  'f01.grade.detailBranchCreated': t(
    'Harus ada cabang fitur selain main yang memuat commit perubahan Anda.',
    'There must be a feature branch other than main that contains your change commit.',
  ),
  'f01.grade.detailOnMain': t('HEAD harus kembali berada di main.', 'HEAD must be back on main.'),
  'f01.grade.detailFeatureMerged': t(
    'Commit fitur harus dapat dicapai dari main (lewat fast-forward atau merge commit).',
    'The feature commit must be reachable from main (through a fast-forward or a merge commit).',
  ),
  'f01.grade.detailLocalPreserved': t(
    'Perubahan lokal notes.txt harus tetap ada di working tree dan tidak boleh masuk commit mana pun.',
    'The local notes.txt change must still be in the working tree and must not be in any commit.',
  ),
  'f01.grade.unknownChallenge': t(
    'Tantangan ini tidak dikenal oleh simulator F01.',
    'This challenge is not known to the F01 simulator.',
  ),
};

export const F01_CONTENT: ModuleContent = {
  moduleId: 'F01',
  contentVersion: 1,
  summary: t(
    'GitVisualizer memperlihatkan bagaimana Git merekam pekerjaan Anda lewat tiga area: working tree, staging area (index), dan riwayat commit. Anda akan mencoba commit, cabang, merge, konflik, remote, dan rebase di repo virtual, lalu melihat graf commit berubah di setiap langkah.',
    'GitVisualizer shows how Git records your work through three areas: the working tree, the staging area (index) and the commit history. You will try commits, branches, merges, conflicts, remotes and rebase in a virtual repo and watch the commit graph change at every step.',
  ),
  objectives: [
    t(
      'Menentukan isi working tree, staging area, dan HEAD setelah urutan edit, git add, dan git commit, termasuk menjelaskan mengapa commit mengambil isi staging area.',
      'Determine the contents of the working tree, staging area and HEAD after a sequence of edits, git add and git commit, and explain why a commit takes the staging-area contents.',
    ),
    t(
      'Membedakan git branch dan git switch -c berdasarkan posisi HEAD dan jumlah commit, serta memprediksi apakah sebuah merge akan fast-forward atau membuat merge commit dua parent.',
      'Tell git branch and git switch -c apart by where HEAD ends up and how many commits exist, and predict whether a merge will fast-forward or create a two-parent merge commit.',
    ),
    t(
      'Menyelesaikan konflik merge tanpa penanda tersisa dan menyelesaikan merge commit, atau membatalkannya dengan git merge --abort.',
      'Resolve a merge conflict with no leftover markers and finish the merge commit, or cancel it with git merge --abort.',
    ),
    t(
      'Menjelaskan efek git fetch, git pull, git push, dan git rebase pada cabang lokal, origin/main, dan identitas commit, serta mengenali kapan operasi itu berisiko di Git asli.',
      'Explain how git fetch, git pull, git push and git rebase affect the local branch, origin/main and commit identity, and recognize when these operations are risky in real Git.',
    ),
  ],
  analogy: {
    text: t(
      'Bayangkan buku catatan praktikum dengan album foto. Meja kerja Anda adalah working tree: Anda bebas mencoret dan mengubah. Staging area adalah meja foto: Anda memilih halaman mana yang akan difoto dan memotretnya. Commit adalah foto yang ditempel ke album dengan keterangan dan tanggal. Foto yang sudah ditempel tidak berubah walau catatan di meja terus Anda ubah. Cabang adalah pembatas buku yang menandai halaman album terakhir dari satu alur percobaan, dan HEAD adalah jari Anda yang menunjuk pembatas yang sedang dipakai.',
      'Picture a lab notebook with a photo album. Your desk is the working tree: you can scribble and change anything. The staging area is the photo table: you choose which pages to photograph and take the shot. A commit is the photo glued into the album with a caption and date. A glued photo does not change even if you keep editing the notes on your desk. A branch is a bookmark marking the latest album page of one line of experiments, and HEAD is your finger pointing at the bookmark you are using.',
    ),
    limits: t(
      'Analogi ini berhenti berlaku di beberapa titik. Memotret tidak memindahkan kertas: git add menyalin isi, dan berkas di working tree tetap ada. Album fisik tidak bisa digabung, sedangkan Git bisa menggabungkan dua alur (merge) dan bahkan memotret ulang foto lama di atas halaman baru (rebase) sehingga fotonya menjadi foto baru dengan identitas baru. Git juga menyimpan snapshot setiap berkas, bukan foto satu halaman, dan identitas commit dihitung dari isinya, bukan dari tanggal.',
      'The analogy breaks down in a few places. Taking a photo does not move the paper: git add copies content, and the working-tree file stays. A physical album cannot be combined, while Git can join two lines of work (merge) and even re-shoot old photos onto new pages (rebase), which makes them new photos with new identities. Git also stores a snapshot of every file, not a picture of one page, and a commit’s identity is computed from its contents, not its date.',
    ),
  },
  example: t(
    'index.html berisi "A" dan sudah di-commit. Anda mengubahnya menjadi "B" lalu menjalankan git add index.html: staging area kini berisi B, working tree tetap B, HEAD masih A. Anda mengubah lagi menjadi "C" tanpa git add. Sebelum commit: working tree C, staging area B, HEAD A. Setelah git commit -m "Perbarui judul": HEAD dan staging area berisi B, working tree tetap C. Perubahan ke C belum masuk commit karena belum di-stage.',
    'index.html holds "A" and is already committed. You change it to "B" and run git add index.html: the staging area now holds B, the working tree stays B, HEAD is still A. You change it again to "C" without git add. Before committing: working tree C, staging area B, HEAD A. After git commit -m "Update title": HEAD and the staging area hold B, the working tree is still C. The change to C is not in the commit because it was never staged.',
  ),
  modelLimits: [
    t(
      'Repo ini virtual dan hidup di memori peramban. Tidak ada shell, proses OS, folder .git asli, hooks, packfile, submodule, stash, tag, atau reflog yang bisa dilihat.',
      'This repo is virtual and lives in browser memory. There is no shell, OS process, real .git folder, hooks, packfiles, submodules, stash, tags or visible reflog.',
    ),
    t(
      'Hanya subset perintah yang didukung: init, status, add, diff, diff --staged, restore, restore --staged, commit -m, log, branch, switch, switch -c, checkout <cabang>, merge, rebase, fetch, pull, dan push. Opsi lain menampilkan saran dan tidak mengubah state.',
      'Only a subset of commands is supported: init, status, add, diff, diff --staged, restore, restore --staged, commit -m, log, branch, switch, switch -c, checkout <branch>, merge, rebase, fetch, pull and push. Other options show a suggestion and leave the state unchanged.',
    ),
    t(
      'Hash commit di simulator adalah pengenal pendek buatan, bukan SHA-1 atau SHA-256 Git asli. Yang dipertahankan hanyalah konsepnya: isi, parent, atau metadata berbeda menghasilkan hash berbeda.',
      'Commit hashes in the simulator are short made-up identifiers, not real Git SHA-1 or SHA-256. Only the idea is kept: different contents, parents or metadata give a different hash.',
    ),
    t(
      'Merge memakai perbandingan per baris yang sederhana. Git asli memakai strategi ort dengan deteksi rename dan algoritma diff yang lebih canggih, jadi batas konflik bisa berbeda pada kasus rumit.',
      'Merging uses a simple line-by-line comparison. Real Git uses the ort strategy with rename detection and smarter diff algorithms, so conflict boundaries can differ in complex cases.',
    ),
    t(
      'Remote origin adalah objek fiktif di memori: tidak ada jaringan atau autentikasi. git pull di sini selalu berarti fetch lalu merge; Git asli modern bisa meminta konfigurasi pull.rebase atau pull.ff dan menolak pull pada riwayat yang bercabang.',
      'The origin remote is a fictional in-memory object: there is no network or authentication. Here git pull always means fetch then merge; modern real Git may ask for pull.rebase or pull.ff and refuse to pull diverged histories.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'abc-staging',
      title: t('Demo terpandu: apa yang berubah setelah git add?', 'Guided demo: what changes after git add?'),
      body: t(
        'Kita mulai dari index.html berisi versi A yang sudah di-commit. Ikuti empat langkah dan perhatikan tiga kolom: working tree, staging area, dan HEAD.\n\n1. Ubah isi menjadi B. Hanya working tree yang berubah.\n2. Jalankan git add index.html. Isi B disalin ke staging area. Berkas di working tree tidak hilang.\n3. Ubah lagi menjadi C. Sekarang working tree C, staging area B, HEAD A.\n4. Sebelum menjalankan git commit -m "Perbarui judul", tebak versi mana yang akan direkam.\n\nJawabannya B. Commit merekam isi staging area, bukan isi working tree. Setelah commit, HEAD dan staging area berisi B, sedangkan C masih menunggu di working tree.',
        'We start with index.html holding version A, already committed. Follow four steps and watch three columns: working tree, staging area and HEAD.\n\n1. Change the content to B. Only the working tree changes.\n2. Run git add index.html. The B content is copied into the staging area. The working-tree file does not disappear.\n3. Change it again to C. Now the working tree is C, the staging area is B and HEAD is A.\n4. Before running git commit -m "Update title", guess which version will be recorded.\n\nThe answer is B. A commit records the staging area, not the working tree. After the commit, HEAD and the staging area hold B, while C is still waiting in the working tree.',
      ),
    },
    {
      id: 'version-control',
      presetId: 'scratch-empty',
      title: t('Mengapa kontrol versi penting', 'Why version control matters'),
      body: t(
        'Tanpa kontrol versi, kita sering menyimpan laporan_final.docx, laporan_final2.docx, dan laporan_final_benar.docx. Sulit tahu mana yang terbaru, apa yang berubah, dan siapa yang mengubahnya.\n\nKontrol versi merekam riwayat sebagai rangkaian snapshot. Setiap snapshot (commit) punya pesan, penulis, waktu, dan penunjuk ke snapshot sebelumnya. Dengan begitu Anda bisa membandingkan versi, kembali ke versi lama, dan bekerja paralel di cabang tanpa saling menimpa.\n\nGit adalah sistem kontrol versi terdistribusi: setiap salinan repo menyimpan riwayat lengkap, jadi Anda tetap bisa commit tanpa internet dan menyinkronkannya nanti.',
        'Without version control we end up with report_final.docx, report_final2.docx and report_final_really.docx. It is hard to know which is newest, what changed and who changed it.\n\nVersion control records history as a series of snapshots. Each snapshot (commit) has a message, an author, a time and a link to the previous snapshot. That lets you compare versions, return to an old one and work in parallel on branches without overwriting each other.\n\nGit is a distributed version control system: every copy of a repo stores the full history, so you can commit offline and sync later.',
      ),
    },
    {
      id: 'init',
      presetId: 'scratch-empty',
      title: t('git init dan tiga area kerja', 'git init and the three areas'),
      body: t(
        'git init mengubah folder biasa menjadi repo Git. Di Git asli, perintah ini membuat folder tersembunyi .git yang menyimpan riwayat.\n\nSetelah init, Anda bekerja dengan tiga area:\n- Working tree: berkas yang Anda lihat dan edit.\n- Staging area (index): snapshot yang sedang Anda siapkan untuk commit berikutnya.\n- Riwayat commit: snapshot yang sudah direkam, dengan HEAD menunjuk posisi Anda.\n\nRepo baru belum punya commit. HEAD sudah menunjuk ke cabang main, tetapi main belum menunjuk ke commit apa pun. Karena itu git log akan memberi tahu bahwa belum ada commit.',
        'git init turns an ordinary folder into a Git repo. In real Git it creates a hidden .git folder that stores the history.\n\nAfter init you work with three areas:\n- Working tree: the files you see and edit.\n- Staging area (index): the snapshot you are preparing for the next commit.\n- Commit history: the snapshots already recorded, with HEAD marking where you are.\n\nA new repo has no commits. HEAD already points to the main branch, but main does not point to any commit yet. That is why git log reports that there are no commits.',
      ),
    },
    {
      id: 'staging',
      presetId: 'challenge-selective-commit',
      title: t('git add, git status, dan git restore --staged', 'git add, git status and git restore --staged'),
      body: t(
        'git add <berkas> menyalin isi berkas saat ini ke staging area. Ini salinan, bukan pemindahan: berkas di working tree tetap ada. Jika Anda mengedit lagi setelah git add, editan baru itu belum ikut sampai Anda menjalankan git add lagi.\n\ngit status membandingkan dua pasang area: working tree dengan index ("Changes not staged") dan index dengan HEAD ("Changes to be committed"). Satu berkas bisa muncul di kedua daftar sekaligus.\n\ngit restore --staged <berkas> membatalkan stage: isi index untuk berkas itu kembali ke versi HEAD, sedangkan working tree tidak disentuh. Ini aman. Sebaliknya, git restore <berkas> (tanpa --staged) menimpa working tree dengan isi index, dan di Git asli editan yang belum di-stage hilang permanen.\n\nHati-hati dengan git add . karena perintah ini menyiapkan semua perubahan, termasuk draf yang tidak ingin Anda rekam.',
        'git add <file> copies the file’s current content into the staging area. It is a copy, not a move: the working-tree file stays. If you edit again after git add, the new edit is not included until you run git add again.\n\ngit status compares two pairs of areas: the working tree with the index ("Changes not staged") and the index with HEAD ("Changes to be committed"). One file can show up in both lists at once.\n\ngit restore --staged <file> unstages: the index copy of that file goes back to the HEAD version, and the working tree is not touched. This is safe. In contrast, git restore <file> (without --staged) overwrites the working tree with the index copy, and in real Git unstaged edits are lost for good.\n\nBe careful with git add . because it stages every change, including drafts you did not mean to record.',
      ),
    },
    {
      id: 'commit-diff',
      presetId: 'abc-staging',
      title: t('git commit -m, git diff, git diff --staged, dan git log', 'git commit -m, git diff, git diff --staged and git log'),
      body: t(
        'git commit -m "pesan" merekam snapshot staging area sebagai commit baru. Commit itu menunjuk ke parent (commit sebelumnya), dan cabang aktif ikut maju. Jika index sama persis dengan HEAD, tidak ada yang bisa di-commit.\n\nDua perintah diff menjawab dua pertanyaan berbeda:\n- git diff: apa yang sudah saya ubah tetapi belum di-stage? (working tree vs index)\n- git diff --staged: apa yang akan masuk ke commit berikutnya? (index vs HEAD)\n\nBiasakan menjalankan git diff --staged sebelum commit. Itu cara paling cepat memastikan isi commit sesuai niat Anda.\n\ngit log menampilkan commit yang dapat dicapai dari HEAD, dari terbaru ke terlama, lengkap dengan hash dan pesannya. Simulator ini tidak membuka editor, jadi commit selalu memakai -m.',
        'git commit -m "message" records the staging-area snapshot as a new commit. That commit points to its parent (the previous commit), and the current branch moves forward. If the index matches HEAD exactly, there is nothing to commit.\n\nThe two diff commands answer two different questions:\n- git diff: what have I changed but not staged? (working tree vs index)\n- git diff --staged: what will the next commit record? (index vs HEAD)\n\nMake a habit of running git diff --staged before committing. It is the quickest way to check that the commit matches what you intend.\n\ngit log lists the commits reachable from HEAD, newest first, with their hashes and messages. This simulator does not open an editor, so commits always use -m.',
      ),
    },
    {
      id: 'branching',
      presetId: 'branch-merge',
      title: t('git branch, git switch, git switch -c, dan HEAD', 'git branch, git switch, git switch -c and HEAD'),
      body: t(
        'Cabang di Git hanyalah nama yang menunjuk ke satu commit. Membuat cabang tidak menyalin berkas dan tidak membuat commit.\n\n- git branch fitur membuat penunjuk fitur di commit saat ini. HEAD tetap di cabang lama, jadi commit berikutnya masih masuk ke cabang lama.\n- git switch fitur memindahkan HEAD ke fitur dan mengisi working tree dengan snapshot cabang itu.\n- git switch -c fitur-login melakukan keduanya: membuat cabang lalu pindah. Jumlah commit tetap sama.\n\nHEAD biasanya menunjuk ke cabang, dan cabang menunjuk ke commit. Saat Anda commit, cabang yang ditunjuk HEAD maju ke commit baru, sementara cabang lain diam di tempat. git checkout <cabang> juga bisa dipakai untuk pindah, tetapi git switch lebih jelas karena checkout punya banyak arti lain.',
        'A Git branch is just a name that points to one commit. Creating a branch does not copy files and does not create a commit.\n\n- git branch fitur creates a fitur pointer at the current commit. HEAD stays on the old branch, so the next commit still goes to the old branch.\n- git switch fitur moves HEAD to fitur and fills the working tree with that branch’s snapshot.\n- git switch -c fitur-login does both: creates the branch, then switches. The number of commits stays the same.\n\nHEAD usually points to a branch, and the branch points to a commit. When you commit, the branch HEAD points to moves to the new commit while other branches stay put. git checkout <branch> also switches, but git switch is clearer because checkout has many other meanings.',
      ),
    },
    {
      id: 'merge',
      presetId: 'branch-merge',
      title: t('Fast-forward dan merge commit 3-way', 'Fast-forward and 3-way merge commits'),
      body: t(
        'git merge fitur menggabungkan riwayat fitur ke cabang aktif. Hasilnya tergantung bentuk graf.\n\nFast-forward: jika cabang aktif tidak punya commit baru sejak fitur bercabang, Git cukup menggeser penunjuk cabang aktif ke ujung fitur. Tidak ada commit baru.\n\nMerge 3-way: jika kedua cabang punya commit sendiri, Git mencari merge base (leluhur bersama terdekat), membandingkan kedua ujung dengan base, lalu membuat merge commit dengan dua parent. Perubahan pada berkas atau baris berbeda digabung otomatis.\n\nCara cepat menebak: lihat graf. Satu garis lurus ke depan berarti fast-forward; dua garis yang berpisah berarti merge commit.',
        'git merge fitur combines fitur’s history into the current branch. The result depends on the shape of the graph.\n\nFast-forward: if the current branch has no new commits since fitur branched off, Git simply moves the current branch pointer to the tip of fitur. No new commit is created.\n\n3-way merge: if both branches have their own commits, Git finds the merge base (the nearest common ancestor), compares both tips against it and creates a merge commit with two parents. Changes to different files or different lines are combined automatically.\n\nA quick way to guess: look at the graph. One straight line ahead means fast-forward; two lines that split apart mean a merge commit.',
      ),
    },
    {
      id: 'conflict',
      presetId: 'merge-conflict',
      title: t('Konflik merge dan penyelesaiannya', 'Merge conflicts and how to resolve them'),
      body: t(
        'Konflik terjadi ketika kedua cabang mengubah baris yang sama secara berbeda. Git tidak menebak; ia berhenti dan menulis kedua versi di berkas:\n\n<<<<<<< HEAD\nJudul: Beranda Utama\n=======\nJudul: Halaman Awal\n>>>>>>> fitur\n\nSelama konflik, merge sedang berlangsung, cabang aktif belum bergerak, dan belum ada commit baru. git commit akan ditolak sampai konflik ditandai selesai.\n\nLangkah penyelesaian: edit berkas menjadi isi yang benar dan hapus ketiga jenis penanda, jalankan git add <berkas>, lalu git commit untuk membuat merge commit dua parent. Jika ingin mundur, git merge --abort mengembalikan semuanya seperti sebelum merge.\n\nCatatan: Git asli menerima git add walau penanda masih tertinggal di berkas. Jadi periksa isinya sendiri sebelum menandai selesai.',
        'A conflict happens when both branches change the same lines in different ways. Git does not guess; it stops and writes both versions into the file:\n\n<<<<<<< HEAD\nJudul: Beranda Utama\n=======\nJudul: Halaman Awal\n>>>>>>> fitur\n\nDuring a conflict the merge is in progress, the current branch has not moved and no new commit exists. git commit is refused until the conflict is marked as resolved.\n\nTo resolve it: edit the file to the correct content and remove all three kinds of markers, run git add <file>, then git commit to create the two-parent merge commit. To back out, git merge --abort restores everything to how it was before the merge.\n\nNote: real Git accepts git add even when markers are still in the file. So check the content yourself before marking it resolved.',
      ),
    },
    {
      id: 'remote',
      presetId: 'remote-push',
      title: t('git fetch, git pull, git push, dan push yang ditolak', 'git fetch, git pull, git push and rejected pushes'),
      body: t(
        'Remote adalah salinan repo di tempat lain, biasanya bernama origin. Git menyimpan posisi terakhir yang diketahui dari cabang remote sebagai remote-tracking ref, misalnya origin/main.\n\n- git fetch mengunduh commit baru dan menggeser origin/main. Cabang lokal main dan working tree tidak berubah. Ini aman untuk "mengintip" dulu.\n- git pull = git fetch lalu menggabungkan origin/main ke cabang lokal. Di simulator, penggabungan memakai merge.\n- git push mengirim commit lokal dan menggeser cabang di remote.\n\nPush ditolak (non-fast-forward) bila remote sudah punya commit yang tidak ada di lokal. Remote tidak berubah sama sekali. Pulihkan dengan git fetch, gabungkan origin/main (merge), lalu push lagi. Jangan memaksa push karena bisa menghapus pekerjaan orang lain.',
        'A remote is a copy of the repo somewhere else, usually named origin. Git keeps the last known position of a remote branch as a remote-tracking ref, such as origin/main.\n\n- git fetch downloads new commits and moves origin/main. The local main branch and the working tree do not change. It is a safe way to look first.\n- git pull = git fetch, then integrate origin/main into the local branch. In the simulator this integration is a merge.\n- git push uploads local commits and moves the branch on the remote.\n\nA push is rejected (non-fast-forward) when the remote has commits you do not have locally. Nothing on the remote changes. Recover with git fetch, integrate origin/main (merge), then push again. Do not force the push, because that can erase other people’s work.',
      ),
    },
    {
      id: 'rebase',
      presetId: 'rebase-linear',
      title: t('git rebase, identitas commit baru, dan risikonya di Git asli', 'git rebase, new commit identities and the risk in real Git'),
      body: t(
        'git rebase main (dijalankan di cabang fitur) mengambil commit yang hanya ada di fitur lalu memutarnya ulang satu per satu di atas ujung main. Hasilnya riwayat lurus tanpa merge commit.\n\nPenting: commit hasil rebase adalah commit baru. Isi perubahannya sama, tetapi parent-nya berbeda, sehingga hash-nya juga berbeda (C2 menjadi C2\'). Commit lama tidak lagi dicapai dari cabang mana pun; di Git asli masih bisa ditemukan lewat reflog untuk sementara.\n\nKarena identitasnya berganti, jangan rebase commit yang sudah di-push dan dipakai orang lain. Rekan Anda masih memegang commit lama, dan riwayat akan bercabang dua dengan isi yang sama. Aturan sederhananya: rebase hanya untuk commit lokal yang belum dibagikan.\n\nJika rebase berhenti karena konflik, selesaikan seperti merge, git add berkasnya, lalu git rebase --continue, atau batalkan dengan git rebase --abort.',
        'git rebase main (run on the fitur branch) takes the commits that exist only on fitur and replays them one by one on top of the tip of main. The result is a straight history with no merge commit.\n\nImportant: rebased commits are new commits. The changes are the same, but their parent differs, so their hash differs too (C2 becomes C2\'). The old commits are no longer reachable from any branch; in real Git they can still be found through the reflog for a while.\n\nBecause their identity changes, do not rebase commits that have been pushed and used by others. Your teammates still hold the old commits, and history splits into two copies of the same work. The simple rule: rebase only local commits you have not shared.\n\nIf a rebase stops on a conflict, resolve it as you would for a merge, git add the file, then git rebase --continue, or cancel with git rebase --abort.',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'add-moves-file',
      mistake: t(
        'Mengira git add memindahkan atau menghapus berkas dari working tree.',
        'Thinking git add moves the file out of the working tree or deletes it.',
      ),
      why: t(
        'Kata "add" dan diagram panah sering terbaca seperti memindahkan. Padahal git add hanya menyalin isi saat ini ke staging area.',
        'The word "add" and arrow diagrams often read like a move. In fact git add only copies the current content into the staging area.',
      ),
      fix: t(
        'Setelah git add, buka berkasnya: isinya masih ada. Jalankan git status dan git diff --staged untuk melihat salinan yang sudah disiapkan.',
        'After git add, open the file: its content is still there. Run git status and git diff --staged to see the staged copy.',
      ),
    },
    {
      id: 'edit-after-add',
      mistake: t(
        'Mengedit berkas setelah git add lalu berharap commit otomatis mengambil editan terbaru.',
        'Editing a file after git add and expecting the commit to pick up the latest edit automatically.',
      ),
      why: t(
        'Commit merekam isi staging area saat commit dibuat. Staging area menyimpan isi pada saat git add terakhir dijalankan, bukan isi terbaru di working tree.',
        'A commit records the staging area at commit time. The staging area holds the content from the last git add, not the newest working-tree content.',
      ),
      fix: t(
        'Jalankan git diff sebelum commit. Jika masih ada perubahan yang belum di-stage, jalankan git add <berkas> lagi, lalu cek dengan git diff --staged.',
        'Run git diff before committing. If unstaged changes remain, run git add <file> again, then check with git diff --staged.',
      ),
    },
    {
      id: 'add-dot-drafts',
      mistake: t(
        'Memakai git add . lalu tanpa sadar ikut menyiapkan berkas draf atau catatan pribadi.',
        'Using git add . and accidentally staging draft files or personal notes along the way.',
      ),
      why: t(
        'git add . menyiapkan semua perubahan di folder saat ini, bukan hanya berkas yang sedang Anda pikirkan.',
        'git add . stages every change in the current folder, not just the file you have in mind.',
      ),
      fix: t(
        'Sebutkan berkas secara eksplisit, misalnya git add index.html. Jika draf terlanjur ikut, keluarkan dengan git restore --staged draft.txt sebelum commit; isi draf di working tree tetap aman.',
        'Name files explicitly, for example git add index.html. If a draft slipped in, take it out with git restore --staged draft.txt before committing; the draft in the working tree stays safe.',
      ),
    },
    {
      id: 'rebase-shared',
      mistake: t(
        'Me-rebase commit yang sudah di-push dan dipakai rekan satu tim.',
        'Rebasing commits that were already pushed and are used by teammates.',
      ),
      why: t(
        'Rebase membuat commit baru dengan hash baru. Rekan Anda masih punya commit lama, jadi riwayat bercabang dan isi yang sama muncul dua kali. Push biasa akan ditolak, dan memaksanya bisa menghapus pekerjaan orang lain.',
        'Rebase makes new commits with new hashes. Your teammates still have the old ones, so history splits and the same work appears twice. A normal push is rejected, and forcing it can erase other people’s work.',
      ),
      fix: t(
        'Rebase hanya commit lokal yang belum dibagikan. Untuk cabang bersama, gunakan merge.',
        'Rebase only local commits you have not shared. For shared branches, use merge.',
      ),
    },
    {
      id: 'restore-without-staged',
      mistake: t(
        'Menjalankan git restore <berkas> padahal maksudnya hanya membatalkan stage.',
        'Running git restore <file> when you only meant to unstage it.',
      ),
      why: t(
        'Tanpa --staged, git restore menimpa working tree dengan isi index. Di Git asli, editan yang belum di-stage hilang dan tidak bisa dikembalikan.',
        'Without --staged, git restore overwrites the working tree with the index copy. In real Git, unstaged edits are lost and cannot be recovered.',
      ),
      fix: t(
        'Untuk membatalkan stage, pakai git restore --staged <berkas>. Baca ulang perintah sebelum menekan Enter.',
        'To unstage, use git restore --staged <file>. Reread the command before pressing Enter.',
      ),
    },
    {
      id: 'fetch-equals-pull',
      mistake: t(
        'Mengira git fetch sudah memperbarui cabang lokal dan berkas di working tree.',
        'Thinking git fetch already updates the local branch and the working-tree files.',
      ),
      why: t(
        'git fetch hanya mengunduh commit dan menggeser origin/main. Cabang lokal main baru berubah setelah Anda menggabungkan (merge) atau menjalankan git pull.',
        'git fetch only downloads commits and moves origin/main. The local main changes only after you merge or run git pull.',
      ),
      fix: t(
        'Setelah fetch, bandingkan main dengan origin/main di graf, lalu jalankan git merge origin/main atau git pull bila sudah yakin.',
        'After fetching, compare main with origin/main in the graph, then run git merge origin/main or git pull when you are ready.',
      ),
    },
  ],
  challenges: [
    {
      id: 'f01-ch-staging',
      kind: 'concept',
      difficulty: 'beginner',
      presetId: 'challenge-selective-commit',
      title: t('Kenapa perbaikan terakhir belum masuk commit?', 'Why didn’t my last fix make it into the commit?'),
      scenario: t(
        'Seorang mahasiswa menyimpan judul "Beranda" di commit pertama. Ia menggantinya dengan "Beranda kelas", menjalankan git add index.html, lalu mengubahnya lagi menjadi "Beranda kelas A". Di saat yang sama ia juga sedang menulis draft.txt yang belum siap direkam.',
        'A student saved the title "Beranda" in the first commit. They changed it to "Beranda kelas", ran git add index.html, then changed it again to "Beranda kelas A". At the same time they are writing draft.txt, which is not ready to be recorded.',
      ),
      prediction: t(
        'Jika sekarang menjalankan git commit -m "Perbarui judul", versi index.html mana yang masuk ke commit: "Beranda", "Beranda kelas", atau "Beranda kelas A"?',
        'If you run git commit -m "Update title" now, which version of index.html goes into the commit: "Beranda", "Beranda kelas" or "Beranda kelas A"?',
      ),
      mission: t(
        'Di preset ini index.html berisi "Beranda kelas A" dan draft.txt juga berubah, keduanya belum di-stage. Buat commit yang memuat "Beranda kelas A" di index.html tanpa memasukkan perubahan draft.txt, dan biarkan perubahan draft.txt tetap ada di working tree.',
        'In this preset index.html holds "Beranda kelas A" and draft.txt has also changed, both unstaged. Make a commit that records "Beranda kelas A" in index.html without including the draft.txt change, and keep the draft.txt change in the working tree.',
      ),
      hints: [
        t(
          'Bandingkan git diff dengan git diff --staged. Mana yang menunjukkan apa yang akan direkam commit?',
          'Compare git diff with git diff --staged. Which one shows what the commit will record?',
        ),
        t(
          'Commit hanya merekam staging area. Periksa isi yang akan direkam dengan git status dan git diff --staged sebelum commit.',
          'A commit records only the staging area. Check what will be recorded with git status and git diff --staged before committing.',
        ),
        t(
          'Perbarui staging hanya untuk berkas yang dituju: git add index.html, lalu git commit -m "Beranda kelas A". Jika draft.txt terlanjur ikut, keluarkan dengan git restore --staged draft.txt.',
          'Update the staging area only for the target file: git add index.html, then git commit -m "Beranda kelas A". If draft.txt slipped in, take it out with git restore --staged draft.txt.',
        ),
      ],
      acceptance: t(
        'Ada commit baru yang parent-nya commit sebelumnya; di commit itu index.html berisi "Beranda kelas A" dan draft.txt sama dengan commit sebelumnya; draft.txt di working tree masih memuat perubahan lokal. Urutan perintah mana pun yang mencapai keadaan ini diterima.',
        'There is a new commit whose parent is the previous commit; in it index.html holds "Beranda kelas A" and draft.txt matches the previous commit; draft.txt in the working tree still has the local change. Any command sequence that reaches this state is accepted.',
      ),
      discussion: t(
        'Jawaban prediksi: "Beranda kelas", karena commit biasa mengambil isi staging area, sedangkan "Beranda kelas A" masih di working tree. Untuk misi, ada beberapa jalan sah: git add index.html lalu commit, atau git add . lalu git restore --staged draft.txt sebelum commit. Jika Anda menjalankan git add . lalu langsung commit, draft ikut terekam; perbaiki dengan commit baru atau ulangi preset. Pelajarannya: periksa git diff --staged sebelum commit, dan sebutkan berkas secara eksplisit.',
        'Prediction answer: "Beranda kelas", because a normal commit takes the staging area, while "Beranda kelas A" is still in the working tree. For the mission there are several valid paths: git add index.html then commit, or git add . then git restore --staged draft.txt before committing. If you ran git add . and committed right away, the draft got recorded; fix it with a new commit or restart the preset. The lesson: check git diff --staged before committing, and name files explicitly.',
      ),
    },
    {
      id: 'f01-ch-conflict',
      kind: 'application',
      difficulty: 'intermediate',
      presetId: 'merge-conflict',
      title: t('Selesaikan konflik judul', 'Resolve the title conflict'),
      scenario: t(
        'Di main, judul index.html diubah menjadi "Judul: Beranda Utama". Di cabang fitur, baris yang sama diubah menjadi "Judul: Halaman Awal". Tim sepakat judul akhirnya "Judul: Beranda Utama" dengan subjudul "Halaman Awal" di baris berikutnya.',
        'On main, the index.html title was changed to "Judul: Beranda Utama". On the fitur branch, the same line was changed to "Judul: Halaman Awal". The team agreed the final title is "Judul: Beranda Utama" with the subtitle "Halaman Awal" on the next line.',
      ),
      mission: t(
        'Dari main, gabungkan cabang fitur. Selesaikan konflik sehingga tidak ada penanda konflik tersisa, lalu selesaikan merge commit.',
        'From main, merge the fitur branch. Resolve the conflict so no conflict markers remain, then finish the merge commit.',
      ),
      hints: [
        t(
          'Jalankan git merge fitur, lalu git status. Berkas mana yang berstatus "both modified"?',
          'Run git merge fitur, then git status. Which file is "both modified"?',
        ),
        t(
          'Buka berkas itu. Bagian di antara <<<<<<< HEAD dan ======= adalah versi main; bagian di antara ======= dan >>>>>>> fitur adalah versi fitur. Tulis isi akhir yang disepakati dan hapus ketiga penanda.',
          'Open that file. The part between <<<<<<< HEAD and ======= is the main version; the part between ======= and >>>>>>> fitur is the fitur version. Write the agreed final content and delete all three markers.',
        ),
        t(
          'Setelah berkas bersih, jalankan git add index.html lalu git commit -m "Gabungkan fitur". Jika ingin mulai ulang, git merge --abort mengembalikan keadaan sebelum merge.',
          'Once the file is clean, run git add index.html, then git commit -m "Merge fitur". To start over, git merge --abort restores the state from before the merge.',
        ),
      ],
      acceptance: t(
        'main menunjuk ke merge commit dengan dua parent (ujung main lama dan ujung fitur), tidak ada merge yang masih berlangsung, dan tidak ada penanda <<<<<<<, =======, atau >>>>>>> di berkas mana pun.',
        'main points to a merge commit with two parents (the old tip of main and the tip of fitur), no merge is still in progress, and no file contains <<<<<<<, ======= or >>>>>>> markers.',
      ),
      discussion: t(
        'Konflik bukan error yang harus ditakuti: Git hanya menolak menebak ketika dua orang mengubah baris yang sama. Selama konflik, main belum bergerak, jadi Anda selalu bisa mundur dengan git merge --abort. Perhatikan bahwa Git asli tetap menerima git add walau penanda masih ada, jadi tanggung jawab memeriksa isi ada pada Anda. Merge commit yang dihasilkan punya dua parent, yang terlihat di graf sebagai dua garis yang bertemu.',
        'A conflict is not an error to fear: Git just refuses to guess when two people change the same line. During the conflict main has not moved, so you can always back out with git merge --abort. Note that real Git still accepts git add while markers remain, so checking the content is your job. The resulting merge commit has two parents, which shows in the graph as two lines joining.',
      ),
    },
    {
      id: 'f01-ch-feature-integrate',
      kind: 'application',
      difficulty: 'intermediate',
      presetId: 'challenge-feature-integrate',
      title: t('Tugas akhir: kerjakan fitur di cabang lalu integrasikan', 'Final task: build a feature on a branch, then integrate it'),
      scenario: t(
        'Anda berada di main. notes.txt berisi catatan pribadi yang belum di-commit dan tidak boleh masuk riwayat. Anda diminta menambahkan fitur kecil ke situs tanpa mengganggu catatan itu.',
        'You are on main. notes.txt holds personal notes that are not committed and must never enter the history. You are asked to add a small feature to the site without disturbing those notes.',
      ),
      mission: t(
        'Buat cabang baru, ubah satu berkas selain notes.txt (misalnya index.html), siapkan hanya perubahan itu, commit, kembali ke main, lalu integrasikan cabang fitur ke main. Perubahan lokal notes.txt harus tetap utuh di working tree.',
        'Create a new branch, change one file other than notes.txt (for example index.html), stage only that change, commit, return to main, then integrate the feature branch into main. The local notes.txt change must stay intact in the working tree.',
      ),
      hints: [
        t(
          'Mulailah dengan git switch -c dan nama cabang pilihan Anda. Perubahan lokal notes.txt ikut terbawa ke cabang baru tanpa hilang.',
          'Start with git switch -c and a branch name of your choice. The local notes.txt change comes along to the new branch without being lost.',
        ),
        t(
          'Setelah mengedit, jangan pakai git add . karena notes.txt akan ikut. Sebutkan berkasnya, lalu cek dengan git diff --staged sebelum commit.',
          'After editing, avoid git add . because notes.txt would be included. Name the file, then check with git diff --staged before committing.',
        ),
        t(
          'Kembali dengan git switch main, lalu git merge <cabang-fitur>. Karena main tidak bergerak, hasilnya fast-forward. Akhiri dengan git status: notes.txt harus masih tercatat sebagai perubahan yang belum di-stage.',
          'Go back with git switch main, then git merge <feature-branch>. Since main did not move, the result is a fast-forward. Finish with git status: notes.txt should still show as an unstaged change.',
        ),
      ],
      acceptance: t(
        'Ada cabang selain main yang memuat commit fitur Anda; HEAD berada di main; commit fitur dapat dicapai dari main (lewat fast-forward atau merge commit); notes.txt di working tree masih memuat perubahan lokal dan tidak ada di commit mana pun. Penilaian memakai graf dan isi berkas, bukan urutan perintah.',
        'A branch other than main contains your feature commit; HEAD is on main; the feature commit is reachable from main (through a fast-forward or a merge commit); notes.txt in the working tree still has the local change and is not in any commit. Grading uses the graph and file contents, not the command order.',
      ),
      discussion: t(
        'Alur ini adalah pola harian di tim: kerjakan perubahan di cabang terpisah, rekam hanya yang dimaksud, lalu gabungkan ke main. Perubahan yang belum di-commit tidak terikat ke cabang mana pun, jadi ikut berpindah saat Anda switch selama tidak bentrok. Karena main diam selama Anda bekerja, merge menjadi fast-forward. Seandainya main sempat maju, Anda akan mendapat merge commit dua parent; keduanya sah untuk tugas ini.',
        'This flow is an everyday team pattern: work on a separate branch, record only what you mean to, then merge into main. Uncommitted changes are not tied to any branch, so they move with you when you switch as long as nothing clashes. Because main stayed still while you worked, the merge is a fast-forward. Had main moved ahead, you would get a two-parent merge commit; both are valid for this task.',
      ),
    },
  ],
  quiz: [
    {
      id: 'f01-q1-abc',
      prompt: t(
        'index.html di HEAD berisi A. Anda mengubahnya menjadi B, menjalankan git add index.html, lalu mengubahnya menjadi C. Apa isi commit baru setelah git commit -m "Perbarui"?',
        'index.html in HEAD holds A. You change it to B, run git add index.html, then change it to C. What does the new commit contain after git commit -m "Update"?',
      ),
      options: [
        {
          id: 'a',
          text: t('C, karena itu versi terbaru di working tree.', 'C, because it is the newest version in the working tree.'),
          feedback: t(
            'Belum tepat. Commit tidak membaca working tree; C belum pernah di-stage.',
            'Not quite. A commit does not read the working tree; C was never staged.',
          ),
        },
        {
          id: 'b',
          text: t('B, karena commit merekam isi staging area.', 'B, because a commit records the staging area.'),
          feedback: t(
            'Tepat. B ada di staging area saat commit, jadi B yang direkam. C tetap di working tree.',
            'Correct. B was in the staging area at commit time, so B is recorded. C stays in the working tree.',
          ),
        },
        {
          id: 'c',
          text: t('A, karena git add terhapus saat berkas diedit lagi.', 'A, because git add is undone when the file is edited again.'),
          feedback: t(
            'Belum tepat. Mengedit working tree tidak menghapus isi staging area; B masih disiapkan.',
            'Not quite. Editing the working tree does not clear the staging area; B is still staged.',
          ),
        },
        {
          id: 'd',
          text: t('Commit ditolak karena berkas berubah setelah git add.', 'The commit is refused because the file changed after git add.'),
          feedback: t(
            'Belum tepat. Git mengizinkan commit; status hanya akan menunjukkan berkas sebagai staged sekaligus modified.',
            'Not quite. Git allows the commit; status just shows the file as both staged and modified.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Sebelum commit: working tree C, staging area B, HEAD A. Commit tanpa -a mengambil staging area, jadi setelahnya HEAD dan staging area berisi B, sedangkan working tree tetap C. Jumlah commit bertambah tepat satu.',
        'Before the commit: working tree C, staging area B, HEAD A. A commit without -a takes the staging area, so afterwards HEAD and the staging area hold B while the working tree stays C. The commit count goes up by exactly one.',
      ),
    },
    {
      id: 'f01-q2-branch',
      prompt: t(
        'Anda di main. Apa perbedaan git branch fitur dengan git switch -c fitur?',
        'You are on main. How does git branch fitur differ from git switch -c fitur?',
      ),
      options: [
        {
          id: 'a',
          text: t(
            'git branch fitur membuat commit kosong baru; git switch -c fitur tidak.',
            'git branch fitur creates a new empty commit; git switch -c fitur does not.',
          ),
          feedback: t(
            'Belum tepat. Tidak satu pun dari keduanya membuat commit; cabang hanyalah penunjuk.',
            'Not quite. Neither creates a commit; a branch is only a pointer.',
          ),
        },
        {
          id: 'b',
          text: t(
            'Keduanya sama persis: membuat cabang dan memindahkan HEAD.',
            'They are exactly the same: both create a branch and move HEAD.',
          ),
          feedback: t(
            'Belum tepat. git branch fitur tidak memindahkan HEAD; Anda tetap di main.',
            'Not quite. git branch fitur does not move HEAD; you stay on main.',
          ),
        },
        {
          id: 'c',
          text: t(
            'Keduanya membuat cabang fitur di commit saat ini, tetapi hanya git switch -c fitur yang memindahkan HEAD ke fitur. Jumlah commit tetap.',
            'Both create fitur at the current commit, but only git switch -c fitur moves HEAD to fitur. The commit count stays the same.',
          ),
          feedback: t(
            'Tepat. Membuat cabang hanya menambah penunjuk; switch -c juga memindahkan HEAD.',
            'Correct. Creating a branch only adds a pointer; switch -c also moves HEAD.',
          ),
        },
        {
          id: 'd',
          text: t(
            'git switch -c fitur menyalin semua berkas ke folder baru bernama fitur.',
            'git switch -c fitur copies every file into a new folder named fitur.',
          ),
          feedback: t(
            'Belum tepat. Git tidak membuat folder baru untuk cabang; working tree tetap satu.',
            'Not quite. Git does not create a folder per branch; there is still one working tree.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Cabang adalah nama yang menunjuk ke commit. git branch fitur menambah penunjuk fitur, HEAD tetap di main. git switch -c fitur menambah penunjuk yang sama lalu memindahkan HEAD ke fitur. Tidak ada commit baru di kedua kasus, dan berkas tidak berubah.',
        'A branch is a name pointing to a commit. git branch fitur adds the fitur pointer and HEAD stays on main. git switch -c fitur adds the same pointer and then moves HEAD to fitur. Neither creates a commit, and the files do not change.',
      ),
    },
    {
      id: 'f01-q3-merge',
      prompt: t(
        'Berapa parent yang dimiliki commit hasil merge pada fast-forward dan pada merge 3-way?',
        'How many parents does the merge result have in a fast-forward and in a 3-way merge?',
      ),
      options: [
        {
          id: 'a',
          text: t(
            'Fast-forward tidak membuat commit baru (cabang hanya digeser); merge 3-way membuat merge commit dengan dua parent.',
            'A fast-forward creates no new commit (the branch just moves); a 3-way merge creates a merge commit with two parents.',
          ),
          feedback: t(
            'Tepat. Fast-forward hanya menggeser penunjuk; merge 3-way menyatukan dua ujung dalam satu commit baru.',
            'Correct. A fast-forward only moves the pointer; a 3-way merge joins two tips in one new commit.',
          ),
        },
        {
          id: 'b',
          text: t('Keduanya membuat commit baru dengan satu parent.', 'Both create a new commit with one parent.'),
          feedback: t(
            'Belum tepat. Merge 3-way perlu dua parent agar kedua riwayat tercatat.',
            'Not quite. A 3-way merge needs two parents so both histories are recorded.',
          ),
        },
        {
          id: 'c',
          text: t(
            'Fast-forward membuat commit dengan dua parent; merge 3-way dengan tiga parent.',
            'A fast-forward creates a commit with two parents; a 3-way merge one with three parents.',
          ),
          feedback: t(
            'Belum tepat. "3-way" berarti tiga snapshot dibandingkan (base dan dua ujung), bukan tiga parent.',
            'Not quite. "3-way" means three snapshots are compared (the base and two tips), not three parents.',
          ),
        },
        {
          id: 'd',
          text: t(
            'Keduanya selalu membuat merge commit dengan dua parent.',
            'Both always create a merge commit with two parents.',
          ),
          feedback: t(
            'Belum tepat. Bila cabang aktif tidak punya commit baru, Git cukup fast-forward tanpa commit baru.',
            'Not quite. If the current branch has no new commits, Git just fast-forwards with no new commit.',
          ),
        },
      ],
      correctOptionId: 'a',
      explanation: t(
        'Jika main tidak bergerak sejak fitur bercabang, git merge fitur cukup menggeser main ke ujung fitur (fast-forward), jadi jumlah commit tetap. Jika keduanya punya commit sendiri, Git membandingkan merge base dan kedua ujung (tiga snapshot), lalu membuat merge commit dengan dua parent.',
        'If main has not moved since fitur branched off, git merge fitur just moves main to the tip of fitur (fast-forward), so the commit count stays the same. If both have their own commits, Git compares the merge base and both tips (three snapshots), then creates a merge commit with two parents.',
      ),
    },
    {
      id: 'f01-q4-fetch',
      prompt: t(
        'Remote origin punya commit baru R1. Anda menjalankan git fetch. Apa yang berubah?',
        'The origin remote has a new commit R1. You run git fetch. What changes?',
      ),
      options: [
        {
          id: 'a',
          text: t(
            'main lokal dan working tree langsung berisi R1.',
            'The local main and the working tree immediately contain R1.',
          ),
          feedback: t(
            'Belum tepat. Itu efek git pull (fetch lalu merge), bukan git fetch saja.',
            'Not quite. That is what git pull does (fetch, then merge), not git fetch alone.',
          ),
        },
        {
          id: 'b',
          text: t('Tidak ada yang berubah sama sekali.', 'Nothing changes at all.'),
          feedback: t(
            'Belum tepat. fetch memang mengunduh R1 dan menggeser origin/main.',
            'Not quite. fetch does download R1 and moves origin/main.',
          ),
        },
        {
          id: 'c',
          text: t(
            'Remote menerima commit lokal Anda.',
            'The remote receives your local commits.',
          ),
          feedback: t(
            'Belum tepat. Mengirim ke remote adalah tugas git push.',
            'Not quite. Sending to the remote is the job of git push.',
          ),
        },
        {
          id: 'd',
          text: t(
            'origin/main bergeser ke R1, sedangkan main lokal dan working tree tetap.',
            'origin/main moves to R1, while the local main and the working tree stay the same.',
          ),
          feedback: t(
            'Tepat. fetch hanya memperbarui remote-tracking ref; penggabungan dilakukan terpisah.',
            'Correct. fetch only updates the remote-tracking ref; integrating happens separately.',
          ),
        },
      ],
      correctOptionId: 'd',
      explanation: t(
        'git fetch mengunduh commit dan memperbarui origin/main, tetapi tidak menyentuh main lokal atau working tree. git pull menjalankan fetch lalu menggabungkan origin/main ke cabang lokal (di simulator lewat merge), sehingga main dan working tree ikut berubah.',
        'git fetch downloads commits and updates origin/main, but it does not touch the local main or the working tree. git pull runs fetch and then integrates origin/main into the local branch (a merge in the simulator), so main and the working tree change too.',
      ),
    },
    {
      id: 'f01-q5-rebase',
      prompt: t(
        'Di cabang fitur ada commit C2. Anda menjalankan git rebase main. Pernyataan mana yang benar?',
        'The fitur branch has commit C2. You run git rebase main. Which statement is true?',
      ),
      options: [
        {
          id: 'a',
          text: t(
            'C2 dipindahkan apa adanya, jadi hash-nya tetap sama.',
            'C2 is moved as is, so its hash stays the same.',
          ),
          feedback: t(
            'Belum tepat. Parent C2 berubah, dan hash dihitung dari isi termasuk parent, jadi hash-nya berubah.',
            'Not quite. C2’s parent changes, and the hash covers the contents including the parent, so the hash changes.',
          ),
        },
        {
          id: 'b',
          text: t(
            'Rebase membuat commit baru C2\' dengan parent ujung main dan hash baru; berbahaya bila C2 sudah dibagikan ke orang lain.',
            'Rebase creates a new commit C2\' whose parent is the tip of main and which has a new hash; risky if C2 was already shared.',
          ),
          feedback: t(
            'Tepat. Isinya sama tetapi identitasnya baru, jadi rekan yang masih memegang C2 akan bingung.',
            'Correct. The changes are the same but the identity is new, so teammates still holding C2 get confused.',
          ),
        },
        {
          id: 'c',
          text: t(
            'Rebase membuat merge commit dengan dua parent.',
            'Rebase creates a merge commit with two parents.',
          ),
          feedback: t(
            'Belum tepat. Rebase menghasilkan riwayat lurus tanpa merge commit.',
            'Not quite. Rebase produces a straight history with no merge commit.',
          ),
        },
        {
          id: 'd',
          text: t(
            'Rebase aman untuk cabang bersama karena isi perubahan tidak berubah.',
            'Rebase is safe for shared branches because the changes stay the same.',
          ),
          feedback: t(
            'Belum tepat. Yang penting bukan hanya isi, tetapi identitas commit yang sudah dipegang orang lain.',
            'Not quite. What matters is not only the content but the commit identities others already hold.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Rebase memutar ulang C2 di atas ujung main dan menghasilkan C2\' dengan parent baru, sehingga hash-nya berbeda walau perubahannya sama. main tidak bergerak, dan C2 lama tidak lagi dicapai dari cabang mana pun. Karena itu rebase hanya untuk commit lokal yang belum di-push.',
        'Rebase replays C2 on top of main’s tip and produces C2\' with a new parent, so its hash differs even though the change is the same. main does not move, and the old C2 is no longer reachable from any branch. That is why rebase is only for local commits not yet pushed.',
      ),
    },
  ],
  glossary: [
    {
      id: 'working-tree',
      term: t('Working tree', 'Working tree'),
      definition: t(
        'Berkas di folder proyek yang Anda lihat dan edit. Perubahan di sini belum direkam sampai di-stage dan di-commit.',
        'The files in the project folder that you see and edit. Changes here are not recorded until they are staged and committed.',
      ),
    },
    {
      id: 'staging-area',
      term: t('Staging area (index)', 'Staging area (index)'),
      definition: t(
        'Snapshot yang disiapkan untuk commit berikutnya. git add menyalin isi berkas ke sini, git restore --staged mengembalikannya ke versi HEAD.',
        'The snapshot prepared for the next commit. git add copies file contents into it; git restore --staged resets it to the HEAD version.',
      ),
    },
    {
      id: 'head',
      term: t('HEAD', 'HEAD'),
      definition: t(
        'Penanda posisi Anda. Biasanya menunjuk ke cabang aktif, yang menunjuk ke commit terakhir cabang itu.',
        'The marker for where you are. It usually points to the current branch, which points to that branch’s latest commit.',
      ),
    },
    {
      id: 'commit-snapshot',
      term: t('Commit (snapshot)', 'Commit (snapshot)'),
      definition: t(
        'Rekaman lengkap isi staging area pada satu waktu, dengan pesan, penulis, dan parent. Git menyimpan snapshot, bukan sekadar daftar perbedaan.',
        'A full record of the staging area at one moment, with a message, an author and a parent. Git stores snapshots, not just lists of differences.',
      ),
    },
    {
      id: 'branch',
      term: t('Branch (cabang)', 'Branch'),
      definition: t(
        'Nama yang menunjuk ke satu commit dan ikut maju saat Anda commit di cabang itu.',
        'A name that points to one commit and moves forward when you commit on it.',
      ),
    },
    {
      id: 'merge-base',
      term: t('Merge base', 'Merge base'),
      definition: t(
        'Leluhur bersama terdekat dari dua cabang; titik pembanding dalam merge 3-way.',
        'The nearest common ancestor of two branches; the reference point in a 3-way merge.',
      ),
    },
    {
      id: 'fast-forward',
      term: t('Fast-forward', 'Fast-forward'),
      definition: t(
        'Merge yang cukup menggeser penunjuk cabang maju karena cabang aktif tidak punya commit baru. Tidak ada commit baru.',
        'A merge that just moves the branch pointer ahead because the current branch has no new commits. No new commit is created.',
      ),
    },
    {
      id: 'three-way-merge',
      term: t('Merge 3-way', '3-way merge'),
      definition: t(
        'Merge yang membandingkan merge base dengan kedua ujung cabang, lalu membuat merge commit dengan dua parent.',
        'A merge that compares the merge base with both branch tips, then creates a merge commit with two parents.',
      ),
    },
    {
      id: 'conflict-marker',
      term: t('Penanda konflik', 'Conflict marker'),
      definition: t(
        'Baris <<<<<<<, =======, dan >>>>>>> yang ditulis Git ke berkas untuk memisahkan dua versi yang bentrok. Harus dihapus sebelum menandai konflik selesai.',
        'The <<<<<<<, ======= and >>>>>>> lines Git writes into a file to separate two clashing versions. They must be removed before marking the conflict resolved.',
      ),
    },
    {
      id: 'rebase',
      term: t('Rebase', 'Rebase'),
      definition: t(
        'Memutar ulang commit sebuah cabang di atas basis baru. Menghasilkan commit baru dengan hash baru.',
        'Replaying a branch’s commits on top of a new base. It produces new commits with new hashes.',
      ),
    },
    {
      id: 'remote-tracking-ref',
      term: t('Remote-tracking ref (origin/main)', 'Remote-tracking ref (origin/main)'),
      definition: t(
        'Catatan lokal tentang posisi terakhir cabang di remote yang diketahui. git fetch memperbaruinya; Anda tidak commit langsung ke sana.',
        'A local record of the last known position of a branch on the remote. git fetch updates it; you never commit to it directly.',
      ),
    },
    {
      id: 'non-fast-forward',
      term: t('Push non-fast-forward', 'Non-fast-forward push'),
      definition: t(
        'Push yang ditolak karena remote punya commit yang tidak ada di lokal. Pulihkan dengan fetch, gabungkan, lalu push lagi.',
        'A push rejected because the remote has commits you lack locally. Recover by fetching, integrating, then pushing again.',
      ),
    },
  ],
  sources: [
    { id: 'git-docs', title: 'Git Reference Manual', url: 'https://git-scm.com/docs', accessedOn: ACCESSED_ON },
    { id: 'gitglossary', title: 'gitglossary: A Git Glossary', url: 'https://git-scm.com/docs/gitglossary', accessedOn: ACCESSED_ON },
    { id: 'git-add', title: 'git-add documentation', url: 'https://git-scm.com/docs/git-add', accessedOn: ACCESSED_ON },
    { id: 'git-status', title: 'git-status documentation', url: 'https://git-scm.com/docs/git-status', accessedOn: ACCESSED_ON },
    { id: 'git-diff', title: 'git-diff documentation', url: 'https://git-scm.com/docs/git-diff', accessedOn: ACCESSED_ON },
    { id: 'git-restore', title: 'git-restore documentation', url: 'https://git-scm.com/docs/git-restore', accessedOn: ACCESSED_ON },
    { id: 'git-switch', title: 'git-switch documentation', url: 'https://git-scm.com/docs/git-switch', accessedOn: ACCESSED_ON },
    { id: 'git-merge', title: 'git-merge documentation', url: 'https://git-scm.com/docs/git-merge', accessedOn: ACCESSED_ON },
    { id: 'git-rebase', title: 'git-rebase documentation', url: 'https://git-scm.com/docs/git-rebase', accessedOn: ACCESSED_ON },
    { id: 'git-fetch', title: 'git-fetch documentation', url: 'https://git-scm.com/docs/git-fetch', accessedOn: ACCESSED_ON },
    { id: 'git-pull', title: 'git-pull documentation', url: 'https://git-scm.com/docs/git-pull', accessedOn: ACCESSED_ON },
    { id: 'git-push', title: 'git-push documentation', url: 'https://git-scm.com/docs/git-push', accessedOn: ACCESSED_ON },
    {
      id: 'pro-git', title: 'Chacon & Straub, Pro Git', url: 'https://git-scm.com/book/en/v2',
      version: '2nd edition (online, CC BY-NC-SA 3.0)', accessedOn: ACCESSED_ON,
    },
    {
      id: 'pro-git-objects', title: 'Pro Git §10.2 Git Internals: Git Objects',
      url: 'https://git-scm.com/book/en/v2/Git-Internals-Git-Objects', version: '2nd edition', accessedOn: ACCESSED_ON,
    },
    {
      id: 'git-hash-transition', title: 'Git hash function transition',
      url: 'https://git-scm.com/docs/hash-function-transition', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'git init                      # working tree, index, history',
    'edit index.html               # working tree changes only',
    'git status                    # compare WT↔index and index↔HEAD',
    'git diff                      # WT vs index (unstaged)',
    'git add index.html            # copy WT snapshot → index',
    'git diff --staged             # index vs HEAD (what will be committed)',
    'git commit -m "message"       # index → new commit; branch and HEAD advance',
    'git switch -c fitur           # new branch pointer + move HEAD',
    'git switch main               # move HEAD back',
    'git merge fitur               # fast-forward or two-parent merge commit',
    'git fetch                     # update origin/main only',
    'git push                      # send commits; rejected if remote is ahead',
  ],
  messages,
};
