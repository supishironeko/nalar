import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the F03 simulator may emit. The content test checks both locales for each. */
export const F03_MESSAGE_KEYS = [
  'f03.preset.failingTest.title', 'f03.preset.failingTest.desc',
  'f03.preset.rollback.title', 'f03.preset.rollback.desc',
  'f03.act.fixTests', 'f03.act.approval', 'f03.act.rollback', 'f03.act.run',
  'f03.exp.fixedTests', 'f03.exp.approvalSet', 'f03.exp.rollback',
  'f03.exp.blockedByTest', 'f03.exp.blockedByApproval', 'f03.exp.deployed',
  'f03.pred.testFailBlocks',
  'f03.err.unknownArtifact', 'f03.err.limitReason',
  'f03.grade.pass', 'f03.grade.fail',
] as const;

export type F03MessageKey = (typeof F03_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const F03_MESSAGE_PARAMS: Partial<Record<F03MessageKey, readonly string[]>> = {
  'f03.exp.approvalSet': ['granted'],
  'f03.exp.rollback': ['version', 'digest'],
  'f03.exp.blockedByTest': ['runId', 'version'],
  'f03.exp.blockedByApproval': ['runId', 'version'],
  'f03.exp.deployed': ['runId', 'version', 'digest'],
};

const messages: Record<F03MessageKey, LocalizedText> = {
  'f03.preset.failingTest.title': t('Test gagal menahan deploy', 'A failing test blocks the deploy'),
  'f03.preset.failingTest.desc': t(
    'Produksi menjalankan v1. Commit berikutnya membawa unit test yang gagal. Jalankan pipeline, lihat tahap mana yang dilewati, perbaiki test, lalu jalankan lagi.',
    'Production runs v1. The next commit brings a failing unit test. Run the pipeline, see which stages are skipped, fix the test, then run it again.',
  ),
  'f03.preset.rollback.title': t('Siap rollback', 'Ready to roll back'),
  'f03.preset.rollback.desc': t(
    'Produksi menjalankan v1 dengan digest sha256:art-v1-stable dan test sudah lulus. Deploy versi baru, lalu kembalikan produksi ke artefak v1 yang sama persis.',
    'Production runs v1 with digest sha256:art-v1-stable and the tests already pass. Deploy a new version, then return production to the exact same v1 artifact.',
  ),
  'f03.act.fixTests': t('Perbaiki test', 'Fix the tests'),
  'f03.act.approval': t('Atur persetujuan', 'Set the approval'),
  'f03.act.rollback': t('Rollback produksi', 'Roll back production'),
  'f03.act.run': t('Jalankan pipeline', 'Run the pipeline'),
  'f03.exp.fixedTests': t(
    'Test sudah diperbaiki di kode. Belum ada yang berubah di produksi: perbaikan baru berpengaruh setelah pipeline dijalankan lagi dengan commit baru.',
    'The tests are fixed in the code. Nothing has changed in production yet: the fix only takes effect once the pipeline runs again with a new commit.',
  ),
  'f03.exp.approvalSet': t(
    'Persetujuan manual sebelum deploy sekarang: {granted}. Ini kontrol simulator yang meniru keputusan reviewer di tahap approval.',
    'Manual approval before deploy is now: {granted}. This simulator control mimics a reviewer’s decision at the approval stage.',
  ),
  'f03.exp.rollback': t(
    'Produksi dikembalikan ke {version} dengan digest {digest}. Rollback memakai artefak lama yang sudah tersimpan, bukan build ulang, jadi isinya identik dengan yang pernah berjalan.',
    'Production is back on {version} with digest {digest}. A rollback reuses the stored old artifact rather than rebuilding, so its content is identical to what ran before.',
  ),
  'f03.exp.blockedByTest': t(
    'Run #{runId}: test gagal, sehingga build, artifact, approval, dan deploy dilewati. Produksi tetap {version}. Jejak run ini disimpan untuk diperiksa.',
    'Run #{runId}: the tests failed, so build, artifact, approval and deploy were skipped. Production stays on {version}. This run’s record is kept for inspection.',
  ),
  'f03.exp.blockedByApproval': t(
    'Run #{runId}: test dan build lulus dan artefak dibuat, tetapi persetujuan ditolak. Deploy tidak berjalan, jadi produksi tetap {version}. Artefaknya tetap tersimpan.',
    'Run #{runId}: tests and build passed and an artifact was made, but approval was refused. The deploy did not run, so production stays on {version}. The artifact is still stored.',
  ),
  'f03.exp.deployed': t(
    'Run #{runId}: semua tahap lulus. Produksi sekarang menjalankan {version} dengan digest {digest}. Digest adalah sidik jari artefak; artefak yang sama selalu punya digest yang sama.',
    'Run #{runId}: every stage passed. Production now runs {version} with digest {digest}. The digest is the artifact’s fingerprint; the same artifact always has the same digest.',
  ),
  'f03.pred.testFailBlocks': t(
    'Sebelum melihat hasilnya: bila tahap test gagal, apakah tahap build dan deploy tetap berjalan? Versi apa yang akan berjalan di produksi?',
    'Before looking at the result: if the test stage fails, do the build and deploy stages still run? Which version will production be running?',
  ),
  'f03.err.unknownArtifact': t(
    'Versi itu tidak ada di daftar artefak. Rollback hanya bisa ke artefak yang pernah dibuat dan disimpan oleh pipeline.',
    'That version is not in the artifact list. A rollback can only target an artifact the pipeline has built and stored.',
  ),
  'f03.err.limitReason': t(
    'Simulator membatasi jumlah run dan panjang label commit agar riwayat pipeline tetap muat di layar.',
    'The simulator limits the number of runs and the length of commit labels so the pipeline history fits on screen.',
  ),
  'f03.grade.pass': t(
    'Berhasil. Riwayat run dan versi produksi sesuai dengan yang diminta misi.',
    'Well done. The run history and the production version match what the mission asks for.',
  ),
  'f03.grade.fail': t(
    'Belum sesuai misi. Periksa riwayat run, versi produksi, dan digest artefaknya.',
    'Not what the mission asks yet. Check the run history, the production version and its artifact digest.',
  ),
};

export const F03_CONTENT: ModuleContent = {
  moduleId: 'F03',
  contentVersion: 1,
  summary: t(
    'CI/CD adalah jalur otomatis dari commit ke produksi: trigger → lint → test → build → artifact → approval → deploy. Modul ini menunjukkan bahwa tahap yang gagal menahan tahap sesudahnya, bahwa setiap run punya ID dan jejak sendiri, dan bahwa rollback yang benar memakai artefak lama yang sama persis, bukan build ulang.',
    'CI/CD is the automated path from a commit to production: trigger → lint → test → build → artifact → approval → deploy. This module shows that a failing stage holds back every stage after it, that each run has its own ID and record, and that a proper rollback reuses the exact same old artifact rather than rebuilding.',
  ),
  objectives: [
    t(
      'Menjelaskan urutan tahap pipeline dan mengapa test yang gagal membuat build dan deploy dilewati.',
      'Explain the order of pipeline stages and why a failing test causes build and deploy to be skipped.',
    ),
    t(
      'Membedakan run, commit, artefak, dan digest, serta membaca versi yang sedang berjalan di produksi.',
      'Tell apart a run, a commit, an artifact and a digest, and read which version is running in production.',
    ),
    t(
      'Melakukan rollback ke artefak lama dan menjelaskan mengapa digest yang sama membuktikan isinya identik.',
      'Roll back to an old artifact and explain why an identical digest proves its content is the same.',
    ),
  ],
  analogy: {
    text: t(
      'Pipeline CI/CD seperti dapur katering untuk acara kampus. Bahan dicek (lint), masakan dicicipi (test), lalu dimasak dalam jumlah besar dan dikemas dengan label batch (build dan artifact). Koordinator acara menyetujui (approval), baru makanan dikirim (deploy). Bila cicipan gagal, tidak ada yang dimasak besar-besaran. Bila menu baru dikeluhkan, Anda mengirim ulang kotak dari batch lama yang masih tersimpan, bukan memasak ulang dan berharap rasanya sama.',
      'A CI/CD pipeline is like a catering kitchen for a campus event. Ingredients are checked (lint), the dish is tasted (test), then cooked in bulk and packed with a batch label (build and artifact). The event coordinator approves (approval), and only then is the food sent out (deploy). If the tasting fails, nothing gets cooked in bulk. If people complain about a new menu, you resend boxes from the old batch still in storage, instead of cooking again and hoping it tastes the same.',
    ),
    limits: t(
      'Analogi ini tidak sempurna. Makanan basi dan habis, sedangkan artefak digital bisa disimpan dan disalin tanpa berubah sedikit pun; digest membuktikan bahwa salinannya identik bit demi bit. Dapur juga tidak menyimpan catatan lengkap setiap percobaan masak, sedangkan pipeline menyimpan jejak setiap run, termasuk yang gagal. Dan pipeline nyata bisa menjalankan beberapa tahap secara paralel serta melakukan deploy bertahap, hal yang tidak ditunjukkan di sini.',
      'This analogy is not perfect. Food spoils and runs out, while a digital artifact can be stored and copied without changing a single bit; the digest proves the copy is identical bit for bit. A kitchen also does not keep a full record of every cooking attempt, while a pipeline keeps the record of every run, including the failed ones. And real pipelines can run some stages in parallel and deploy gradually, which is not shown here.',
    ),
  },
  example: t(
    'Produksi awal v1 (digest sha256:art-v1-stable). Run #1 dengan test gagal: lint lulus, test gagal, lalu build, artifact, approval, dan deploy dilewati; produksi tetap v1. Setelah test diperbaiki, run #2 lulus semua tahap, membuat artefak v2 dengan digest sha256:art-v2-run2, dan produksi menjadi v2. Jejak run #1 tetap ada. Bila v2 bermasalah, rollback ke v1 mengembalikan digest sha256:art-v1-stable yang sama persis.',
    'Production starts on v1 (digest sha256:art-v1-stable). Run #1 with a failing test: lint passes, test fails, then build, artifact, approval and deploy are skipped; production stays on v1. After the test is fixed, run #2 passes every stage, makes artifact v2 with digest sha256:art-v2-run2, and production becomes v2. Run #1’s record is still there. If v2 misbehaves, rolling back to v1 restores the exact same digest sha256:art-v1-stable.',
  ),
  modelLimits: [
    t(
      'Pipeline berjalan berurutan satu tahap demi satu tahap. Sistem nyata seperti GitHub Actions bisa menjalankan job secara paralel dan mengatur ketergantungan dengan needs.',
      'The pipeline runs strictly one stage after another. Real systems such as GitHub Actions can run jobs in parallel and set dependencies with needs.',
    ),
    t(
      'Hasil test diatur oleh tombol "perbaiki test", bukan dengan menjalankan kode sungguhan. Test nyata juga bisa flaky: kadang lulus, kadang gagal tanpa perubahan kode.',
      'Test results are set by a "fix the tests" button, not by running real code. Real tests can also be flaky: sometimes passing, sometimes failing with no code change.',
    ),
    t(
      'Digest di simulator adalah label buatan seperti sha256:art-v2-run2. Digest nyata adalah hash SHA-256 dari isi artefak, misalnya sebuah image container.',
      'The digest in the simulator is a made-up label such as sha256:art-v2-run2. A real digest is a SHA-256 hash of the artifact’s content, for example a container image.',
    ),
    t(
      'Deploy terjadi seketika ke satu lingkungan produksi. Deploy nyata bisa bertahap (canary, blue-green), dan rollback tidak otomatis membatalkan perubahan database.',
      'The deploy happens instantly to a single production environment. Real deploys can be gradual (canary, blue-green), and a rollback does not automatically undo database changes.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'failing-test',
      title: t('Demo terpandu: gagal, perbaiki, jalankan lagi', 'Guided demo: fail, fix, run again'),
      body: t(
        'Preset menjalankan tiga langkah.\n\n1. Run #1 dengan commit "feat: broken test". Sebelum melihat hasil, tebak: apakah deploy tetap berjalan? Hasilnya, test gagal, sehingga build, artifact, approval, dan deploy dilewati. Produksi tetap v1.\n2. Perbaiki test. Produksi belum berubah, karena perbaikan baru ada di kode.\n3. Run #2 dengan commit "fix: unit tests pass". Semua tahap lulus, artefak v2 dibuat, dan produksi menjadi v2.\n\nPerhatikan bahwa run #2 tidak menimpa run #1. Keduanya tetap tercatat dengan ID berbeda, sehingga tim bisa menelusuri kapan dan mengapa sesuatu gagal.',
        'The preset runs three steps.\n\n1. Run #1 with the commit "feat: broken test". Before looking at the result, guess: does the deploy still run? It does not: the test fails, so build, artifact, approval and deploy are skipped. Production stays on v1.\n2. Fix the tests. Production has not changed yet, because the fix only exists in the code.\n3. Run #2 with the commit "fix: unit tests pass". Every stage passes, artifact v2 is made, and production becomes v2.\n\nNotice that run #2 does not overwrite run #1. Both stay on record with different IDs, so the team can trace when and why something failed.',
      ),
    },
    {
      id: 'stages-as-gates',
      presetId: 'failing-test',
      title: t('Tahap sebagai gerbang', 'Stages as gates'),
      body: t(
        'Setiap tahap adalah gerbang: tahap berikutnya hanya berjalan bila tahap sebelumnya lulus.\n\n- Lint memeriksa gaya dan kesalahan kode yang jelas.\n- Test menjalankan pengujian otomatis.\n- Build menyusun kode menjadi sesuatu yang bisa dijalankan.\n- Artifact menyimpan hasil build dengan digest unik.\n- Approval meminta persetujuan manusia sebelum ke produksi.\n- Deploy memasang artefak itu ke produksi.\n\nUrutan ini disengaja: lebih murah menolak commit yang rusak di tahap test daripada menemukan kerusakannya di produksi. Status "skipped" berarti tahap itu sengaja tidak dijalankan karena gerbang sebelumnya tertutup.',
        'Each stage is a gate: the next stage only runs if the previous one passed.\n\n- Lint checks style and obvious code mistakes.\n- Test runs the automated tests.\n- Build turns the code into something runnable.\n- Artifact stores the build output with a unique digest.\n- Approval asks a human to agree before going to production.\n- Deploy installs that artifact in production.\n\nThis order is deliberate: it is cheaper to reject a broken commit at the test stage than to discover the damage in production. A "skipped" status means the stage was deliberately not run because an earlier gate was closed.',
      ),
    },
    {
      id: 'approval-gate',
      presetId: 'rollback-ready',
      title: t('Gerbang persetujuan', 'The approval gate'),
      body: t(
        'Pada preset ini, test sudah lulus. Atur persetujuan menjadi "no", lalu jalankan pipeline.\n\nHasilnya: test, build, dan artifact lulus, sehingga artefak baru tetap dibuat dan disimpan. Tetapi approval ditolak, sehingga deploy dilewati dan produksi tetap v1.\n\nIni berguna: artefak yang ditolak hari ini tidak perlu di-build ulang besok. Bila reviewer kemudian setuju, artefak yang sama bisa dipakai. Dalam simulator ini, run berikutnya membuat artefak baru; di sistem nyata Anda biasanya bisa menyetujui ulang run yang sama.',
        'In this preset the tests already pass. Set the approval to "no", then run the pipeline.\n\nThe result: test, build and artifact pass, so a new artifact is still made and stored. But approval is refused, so the deploy is skipped and production stays on v1.\n\nThis is useful: an artifact rejected today does not have to be rebuilt tomorrow. If the reviewer agrees later, the same artifact can be used. In this simulator the next run makes a new artifact; in real systems you can usually re-approve the same run.',
      ),
    },
    {
      id: 'rollback-same-digest',
      presetId: 'rollback-ready',
      title: t('Rollback: artefak lama, digest sama', 'Rollback: old artifact, same digest'),
      body: t(
        'Setelah v2 berjalan di produksi, misalkan pengguna melaporkan error. Rollback ke v1.\n\nYang terjadi: produksi kembali ke v1 dengan digest sha256:art-v1-stable, persis sama dengan sebelumnya. Tidak ada build ulang.\n\nMengapa tidak build ulang dari kode v1? Karena build ulang bisa menghasilkan artefak berbeda: dependensi bisa sudah naik versi, alat build bisa berubah, atau ada file yang ikut terbawa. Digest yang sama adalah bukti bahwa yang berjalan sekarang identik dengan yang dulu terbukti baik.\n\nRollback hanya bisa ke versi yang ada di daftar artefak. Versi yang tidak pernah dibuat akan ditolak.',
        'After v2 is running in production, suppose users report errors. Roll back to v1.\n\nWhat happens: production returns to v1 with digest sha256:art-v1-stable, exactly as before. There is no rebuild.\n\nWhy not rebuild from the v1 code? Because a rebuild can produce a different artifact: dependencies may have moved to newer versions, build tools may have changed, or stray files may get included. An identical digest is proof that what runs now is identical to what was proven good before.\n\nA rollback can only target a version in the artifact list. A version that was never built is refused.',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'skip-tests-to-ship',
      mistake: t(
        'Mematikan tahap test supaya deploy cepat jalan.',
        'Turning off the test stage so the deploy can go through quickly.',
      ),
      why: t(
        'Test yang gagal terasa seperti penghalang, bukan informasi.',
        'A failing test feels like an obstacle rather than information.',
      ),
      fix: t(
        'Perbaiki test atau kodenya lewat commit baru. Gerbang test ada justru agar kerusakan tidak sampai ke pengguna.',
        'Fix the test or the code through a new commit. The test gate exists precisely so the damage never reaches users.',
      ),
    },
    {
      id: 'rollback-by-rebuild',
      mistake: t(
        'Melakukan rollback dengan checkout kode lama lalu build ulang.',
        'Rolling back by checking out the old code and rebuilding.',
      ),
      why: t(
        'Kode yang sama terasa pasti menghasilkan program yang sama.',
        'The same code feels certain to produce the same program.',
      ),
      fix: t(
        'Deploy ulang artefak lama yang tersimpan, lalu cek digest-nya sama. Build ulang bisa membawa dependensi atau alat yang berbeda.',
        'Redeploy the stored old artifact, then check its digest matches. A rebuild can pull in different dependencies or tools.',
      ),
    },
    {
      id: 'overwrite-run-history',
      mistake: t(
        'Menganggap run yang berhasil menggantikan run yang gagal sebelumnya.',
        'Assuming a successful run replaces the failed run before it.',
      ),
      why: t(
        'Yang penting terasa hanya hasil terakhir.',
        'Only the latest result seems to matter.',
      ),
      fix: t(
        'Setiap run punya ID sendiri dan jejaknya disimpan. Riwayat kegagalan membantu menelusuri kapan masalah muncul dan siapa yang mengubah apa.',
        'Every run has its own ID and its record is kept. The history of failures helps trace when a problem appeared and who changed what.',
      ),
    },
  ],
  challenges: [
    {
      id: 'f03-ch-gate-and-fix',
      kind: 'concept',
      difficulty: 'beginner',
      presetId: 'failing-test',
      title: t('Gerbang test, lalu perbaiki', 'Test gate, then fix'),
      scenario: t(
        'Teman satu tim mendorong commit dengan test yang gagal dan bertanya mengapa fitur barunya tidak muncul di produksi.',
        'A teammate pushed a commit with a failing test and asks why their new feature does not show up in production.',
      ),
      prediction: t(
        'Pada run dengan test gagal, tahap mana saja yang dilewati, dan versi apa yang tetap berjalan di produksi?',
        'In the run with the failing test, which stages are skipped, and which version keeps running in production?',
      ),
      mission: t(
        'Buat riwayat dengan minimal dua run: satu run yang test-nya gagal dan deploy-nya dilewati, lalu satu run yang berhasil deploy sehingga produksi bukan lagi v1.',
        'Build a history with at least two runs: one where the test fails and the deploy is skipped, then one that deploys successfully so production is no longer v1.',
      ),
      hints: [
        t(
          'Jalankan pipeline sekali tanpa memperbaiki apa pun.',
          'Run the pipeline once without fixing anything.',
        ),
        t(
          'Produksi hanya berubah setelah test lulus. Apa yang harus diubah dulu?',
          'Production only changes after the tests pass. What must change first?',
        ),
        t(
          'Urutannya: run (gagal) → perbaiki test → run (lulus). Produksi menjadi v2.',
          'The order is: run (fails) → fix the tests → run (passes). Production becomes v2.',
        ),
      ],
      acceptance: t(
        'Ada run dengan test gagal dan deploy dilewati, ada run dengan deploy lulus, minimal dua run, dan produksi bukan v1.',
        'There is a run with a failed test and a skipped deploy, a run with a passed deploy, at least two runs, and production is not v1.',
      ),
      discussion: t(
        'Jawaban prediksi: build, artifact, approval, dan deploy dilewati, dan produksi tetap v1. Fitur teman Anda tidak muncul karena gerbang test bekerja sebagaimana mestinya. Setelah perbaikan, run baru membuat artefak v2 dan men-deploy-nya. Run yang gagal tetap tercatat, sehingga tim bisa melihat bahwa ada commit yang sempat ditahan.',
        'Prediction answer: build, artifact, approval and deploy are skipped, and production stays on v1. Your teammate’s feature is missing because the test gate did its job. After the fix, a new run builds artifact v2 and deploys it. The failed run stays on record, so the team can see that a commit was held back.',
      ),
    },
    {
      id: 'f03-ch-rollback',
      kind: 'application',
      difficulty: 'intermediate',
      presetId: 'rollback-ready',
      title: t('Rollback ke artefak yang terbukti baik', 'Roll back to a proven artifact'),
      scenario: t(
        'Versi baru aplikasi KRS baru saja di-deploy, lalu mahasiswa melaporkan tombol simpan tidak berfungsi. Anda perlu memulihkan layanan secepatnya.',
        'A new version of the course registration app has just been deployed, and students report the save button does not work. You need to restore the service as fast as possible.',
      ),
      mission: t(
        'Deploy versi baru sehingga artefak v2 ada, lalu kembalikan produksi ke v1 dengan digest sha256:art-v1-stable.',
        'Deploy a new version so artifact v2 exists, then return production to v1 with digest sha256:art-v1-stable.',
      ),
      hints: [
        t(
          'Pada preset ini test sudah lulus, jadi satu run cukup untuk membuat dan men-deploy v2.',
          'In this preset the tests already pass, so one run is enough to build and deploy v2.',
        ),
        t(
          'Rollback memilih versi dari daftar artefak, bukan menjalankan build baru.',
          'A rollback picks a version from the artifact list rather than running a new build.',
        ),
        t(
          'Jalankan pipeline (produksi menjadi v2), lalu rollback ke v1. Cek digest-nya sha256:art-v1-stable.',
          'Run the pipeline (production becomes v2), then roll back to v1. Check that the digest is sha256:art-v1-stable.',
        ),
      ],
      acceptance: t(
        'Artefak v2 ada di daftar, produksi menjalankan v1, dan digest produksi sha256:art-v1-stable.',
        'Artifact v2 is in the list, production runs v1, and the production digest is sha256:art-v1-stable.',
      ),
      discussion: t(
        'Rollback dengan artefak tersimpan cepat dan dapat diprediksi: tidak perlu menunggu build, dan digest yang sama membuktikan isinya identik dengan versi yang dulu berjalan baik. Setelah layanan pulih, tim bisa memperbaiki bug di commit baru dan mengirimnya lewat pipeline seperti biasa. Ingat bahwa rollback kode tidak otomatis membatalkan migrasi database, jadi perubahan skema perlu direncanakan agar kompatibel ke belakang.',
        'Rolling back with a stored artifact is fast and predictable: no waiting for a build, and an identical digest proves the content matches the version that ran well before. Once the service is restored, the team can fix the bug in a new commit and send it through the pipeline as usual. Remember that rolling back code does not automatically undo a database migration, so schema changes need to be planned to stay backward compatible.',
      ),
    },
  ],
  quiz: [
    {
      id: 'f03-q1-failed-test-stages',
      prompt: t(
        'Pada pipeline trigger → lint → test → build → artifact → approval → deploy, tahap test gagal. Apa yang terjadi pada produksi?',
        'In the pipeline trigger → lint → test → build → artifact → approval → deploy, the test stage fails. What happens to production?',
      ),
      options: [
        {
          id: 'a',
          text: t('Produksi diperbarui, tetapi dengan peringatan', 'Production is updated, but with a warning'),
          feedback: t(
            'Test adalah gerbang. Bila gagal, deploy tidak pernah dijalankan.',
            'Test is a gate. If it fails, the deploy is never run.',
          ),
        },
        {
          id: 'b',
          text: t('Produksi tetap di versi sebelumnya', 'Production stays on the previous version'),
          feedback: t(
            'Benar. Build, artifact, approval, dan deploy dilewati.',
            'Correct. Build, artifact, approval and deploy are skipped.',
          ),
        },
        {
          id: 'c',
          text: t('Produksi dimatikan sampai test diperbaiki', 'Production is shut down until the test is fixed'),
          feedback: t(
            'Versi lama tetap berjalan. Pipeline yang gagal tidak menyentuh produksi.',
            'The old version keeps running. A failed pipeline does not touch production.',
          ),
        },
        {
          id: 'd',
          text: t('Produksi otomatis rollback ke versi lebih lama lagi', 'Production automatically rolls back to an even older version'),
          feedback: t(
            'Tidak ada yang di-deploy, jadi tidak ada yang perlu dikembalikan.',
            'Nothing was deployed, so there is nothing to roll back.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Tahap sesudah test hanya berjalan bila test lulus. Karena deploy dilewati, produksi tetap menjalankan versi yang sudah ada. Run yang gagal tetap tercatat dengan ID-nya sendiri.',
        'The stages after test only run if the test passes. Because the deploy is skipped, production keeps running the existing version. The failed run stays on record with its own ID.',
      ),
    },
    {
      id: 'f03-q2-rollback-digest',
      prompt: t(
        'Mengapa rollback yang benar memakai artefak lama yang tersimpan, bukan build ulang dari kode lama?',
        'Why does a proper rollback use the stored old artifact rather than a rebuild from the old code?',
      ),
      options: [
        {
          id: 'a',
          text: t('Karena kode lama sudah terhapus dari Git', 'Because the old code has been deleted from Git'),
          feedback: t(
            'Kode lama biasanya masih ada di riwayat Git. Alasannya bukan itu.',
            'The old code is usually still in Git history. That is not the reason.',
          ),
        },
        {
          id: 'b',
          text: t('Karena build ulang selalu gagal', 'Because a rebuild always fails'),
          feedback: t(
            'Build ulang biasanya berhasil, tetapi hasilnya belum tentu identik.',
            'A rebuild usually succeeds, but its output is not guaranteed to be identical.',
          ),
        },
        {
          id: 'c',
          text: t('Karena artefak lama dijamin identik dengan yang dulu berjalan baik, terbukti dari digest yang sama', 'Because the old artifact is guaranteed identical to what ran well before, proven by the same digest'),
          feedback: t(
            'Benar. Build ulang bisa membawa dependensi atau alat yang berbeda.',
            'Correct. A rebuild can bring in different dependencies or tools.',
          ),
        },
        {
          id: 'd',
          text: t('Karena artefak lama lebih kecil ukurannya', 'Because the old artifact is smaller'),
          feedback: t(
            'Ukuran tidak relevan. Yang penting kepastian isinya.',
            'Size is irrelevant. What matters is certainty about its content.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Digest adalah hash dari isi artefak. Bila digest produksi setelah rollback sama dengan digest v1 yang dulu, berarti yang berjalan identik bit demi bit. Build ulang tidak memberi jaminan itu.',
        'A digest is a hash of the artifact’s content. If the production digest after rollback equals v1’s old digest, what runs is identical bit for bit. A rebuild gives no such guarantee.',
      ),
    },
    {
      id: 'f03-q3-approval-rejected',
      prompt: t(
        'Test dan build lulus, tetapi reviewer menolak di tahap approval. Mana pernyataan yang benar?',
        'Tests and build pass, but the reviewer refuses at the approval stage. Which statement is true?',
      ),
      options: [
        {
          id: 'a',
          text: t('Artefak tidak pernah dibuat', 'No artifact was ever made'),
          feedback: t(
            'Tahap artifact ada sebelum approval, jadi artefaknya sudah dibuat dan disimpan.',
            'The artifact stage comes before approval, so the artifact was already made and stored.',
          ),
        },
        {
          id: 'b',
          text: t('Produksi tetap di versi lama, tetapi artefak baru sudah tersimpan', 'Production stays on the old version, but the new artifact is stored'),
          feedback: t(
            'Benar. Hanya deploy yang dilewati.',
            'Correct. Only the deploy is skipped.',
          ),
        },
        {
          id: 'c',
          text: t('Produksi diperbarui karena test sudah lulus', 'Production is updated because the tests passed'),
          feedback: t(
            'Approval adalah gerbang tersendiri. Test yang lulus tidak cukup.',
            'Approval is a gate of its own. Passing tests are not enough.',
          ),
        },
        {
          id: 'd',
          text: t('Run itu dihapus dari riwayat', 'The run is removed from the history'),
          feedback: t(
            'Run yang ditolak tetap tercatat, sama seperti run yang gagal.',
            'A refused run stays on record, just like a failed one.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Urutannya test → build → artifact → approval → deploy. Penolakan di approval menghentikan deploy saja. Artefak yang sudah dibuat tetap ada dan run-nya tercatat.',
        'The order is test → build → artifact → approval → deploy. A refusal at approval stops only the deploy. The artifact already made stays, and the run is recorded.',
      ),
    },
    {
      id: 'f03-q4-unknown-version',
      prompt: t(
        'Daftar artefak hanya berisi v1 dan v2. Apa yang terjadi bila Anda meminta rollback ke v7?',
        'The artifact list holds only v1 and v2. What happens if you ask to roll back to v7?',
      ),
      options: [
        {
          id: 'a',
          text: t('Pipeline membuat v7 dari kode terbaru', 'The pipeline builds v7 from the latest code'),
          feedback: t(
            'Rollback tidak membuat artefak baru. Ia hanya memilih yang sudah ada.',
            'A rollback does not build new artifacts. It only picks existing ones.',
          ),
        },
        {
          id: 'b',
          text: t('Produksi kembali ke v1 sebagai gantinya', 'Production goes back to v1 instead'),
          feedback: t(
            'Sistem yang baik tidak menebak; permintaan yang tidak valid ditolak.',
            'A good system does not guess; an invalid request is refused.',
          ),
        },
        {
          id: 'c',
          text: t('Produksi berhenti karena versi tidak ditemukan', 'Production stops because the version is not found'),
          feedback: t(
            'Permintaan ditolak sebelum menyentuh produksi, jadi produksi tetap berjalan.',
            'The request is refused before touching production, so production keeps running.',
          ),
        },
        {
          id: 'd',
          text: t('Permintaan ditolak karena artefak v7 tidak ada', 'The request is refused because artifact v7 does not exist'),
          feedback: t(
            'Benar. Rollback hanya ke artefak yang pernah dibuat dan disimpan.',
            'Correct. A rollback only targets artifacts that were built and stored.',
          ),
        },
      ],
      correctOptionId: 'd',
      explanation: t(
        'Rollback memilih artefak dari daftar yang tersimpan. Bila versinya tidak ada, permintaan ditolak dan produksi tidak berubah. Inilah alasan artefak lama perlu disimpan cukup lama.',
        'A rollback picks an artifact from the stored list. If the version does not exist, the request is refused and production does not change. That is why old artifacts need to be kept long enough.',
      ),
    },
  ],
  glossary: [
    {
      id: 'pipeline',
      term: t('Pipeline', 'Pipeline'),
      definition: t(
        'Rangkaian tahap otomatis dari commit sampai deploy, di mana setiap tahap menjadi gerbang bagi tahap berikutnya.',
        'An automated sequence of stages from commit to deploy, where each stage gates the next.',
      ),
    },
    {
      id: 'artifact',
      term: t('Artefak', 'Artifact'),
      definition: t(
        'Hasil build yang disimpan dan bisa di-deploy, misalnya paket atau image container.',
        'A stored, deployable build output, for example a package or a container image.',
      ),
    },
    {
      id: 'digest',
      term: t('Digest', 'Digest'),
      definition: t(
        'Hash isi artefak (misalnya SHA-256); isi yang sama selalu memberi digest yang sama.',
        'A hash of an artifact’s content (for example SHA-256); the same content always gives the same digest.',
      ),
    },
    {
      id: 'rollback',
      term: t('Rollback', 'Rollback'),
      definition: t(
        'Mengembalikan produksi ke artefak lama yang tersimpan, tanpa build ulang.',
        'Returning production to a stored old artifact, without rebuilding.',
      ),
    },
    {
      id: 'continuous-integration',
      term: t('Continuous Integration', 'Continuous Integration'),
      definition: t(
        'Praktik menggabungkan perubahan ke cabang utama sesering mungkin, dengan build dan test otomatis di setiap perubahan.',
        'The practice of merging changes into the main branch often, with an automated build and test on every change.',
      ),
    },
  ],
  sources: [
    {
      id: 'fowler-ci', title: 'Fowler, M. Continuous Integration',
      url: 'https://martinfowler.com/articles/continuousIntegration.html', version: '2024 revision', accessedOn: ACCESSED_ON,
    },
    {
      id: 'gha-workflow-syntax', title: 'GitHub Actions: Workflow syntax',
      url: 'https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax', version: 'living document', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'runId = nextRunId++',
    'if tests fail: test = failed; build, artifact, approval, deploy = skipped; production unchanged',
    'else: version = "v" + (artifacts + 1); digest = "sha256:art-" + version + "-run" + runId; store artifact',
    '  if approval refused: approval = rejected; deploy = skipped; production unchanged',
    '  else: deploy = passed; production = (version, digest)',
    'rollback(v): if v not in artifacts -> refuse; else production = (v, artifacts[v])',
  ],
  messages,
};
