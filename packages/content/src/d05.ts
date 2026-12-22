import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the D05 simulator may emit. */
export const D05_MESSAGE_KEYS = [
  'd05.preset.rollbackIso.title', 'd05.preset.rollbackIso.desc',
  'd05.preset.dirtyRead.title', 'd05.preset.dirtyRead.desc',
  'd05.act.setIsolation', 'd05.act.begin', 'd05.act.update', 'd05.act.read', 'd05.act.commit', 'd05.act.rollback',
  'd05.exp.isolation', 'd05.exp.begin', 'd05.exp.update', 'd05.exp.read', 'd05.exp.dirtyRead',
  'd05.exp.commit', 'd05.exp.rollback',
  'd05.pred.visibility',
  'd05.err.limitReason', 'd05.err.noActiveTx',
  'd05.grade.pass', 'd05.grade.fail',
] as const;

export type D05MessageKey = (typeof D05_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const D05_MESSAGE_PARAMS: Partial<Record<D05MessageKey, readonly string[]>> = {
  'd05.exp.isolation': ['level'],
  'd05.exp.begin': ['session'],
  'd05.exp.update': ['session', 'a', 'b'],
  'd05.exp.read': ['session', 'value', 'level'],
  'd05.exp.dirtyRead': ['session', 'value', 'level'],
  'd05.exp.commit': ['session', 'a', 'b'],
  'd05.exp.rollback': ['session', 'a', 'b'],
};

const messages: Record<D05MessageKey, LocalizedText> = {
  'd05.preset.rollbackIso.title': t('Transfer, baca, lalu rollback', 'Transfer, read, then roll back'),
  'd05.preset.rollbackIso.desc': t(
    'Rekening A berisi 100 dan B berisi 50. Sesi S1 memindahkan 30 dari A ke B, sesi S2 membaca saldo A, lalu S1 membatalkan transaksinya. Isolasi awal: READ_COMMITTED.',
    'Account A holds 100 and B holds 50. Session S1 moves 30 from A to B, session S2 reads A’s balance, then S1 cancels its transaction. Starting isolation: READ_COMMITTED.',
  ),
  'd05.preset.dirtyRead.title': t('Membaca data yang belum di-commit', 'Reading data that is not committed yet'),
  'd05.preset.dirtyRead.desc': t(
    'Data yang sama (A = 100, B = 50) dengan isolasi READ_UNCOMMITTED. Biarkan S1 mentransfer tanpa commit, lalu minta S2 membaca A, dan bandingkan dengan READ_COMMITTED.',
    'The same data (A = 100, B = 50) with READ_UNCOMMITTED isolation. Let S1 transfer without committing, then have S2 read A, and compare with READ_COMMITTED.',
  ),
  'd05.act.setIsolation': t('Ubah tingkat isolasi', 'Change isolation level'),
  'd05.act.begin': t('Mulai transaksi (BEGIN)', 'Start transaction (BEGIN)'),
  'd05.act.update': t('Transfer 30 dari A ke B', 'Transfer 30 from A to B'),
  'd05.act.read': t('Baca saldo A', 'Read balance A'),
  'd05.act.commit': t('Simpan permanen (COMMIT)', 'Make permanent (COMMIT)'),
  'd05.act.rollback': t('Batalkan (ROLLBACK)', 'Cancel (ROLLBACK)'),
  'd05.exp.isolation': t(
    'Tingkat isolasi kini {level}. Ini menentukan apa yang boleh dilihat sebuah sesi dari perubahan sesi lain yang belum di-commit.',
    'The isolation level is now {level}. It decides what one session may see of another session’s uncommitted changes.',
  ),
  'd05.exp.begin': t(
    '{session} memulai transaksi. Perubahan berikutnya dari {session} bersifat sementara sampai COMMIT atau ROLLBACK.',
    '{session} starts a transaction. Its next changes are temporary until COMMIT or ROLLBACK.',
  ),
  'd05.exp.update': t(
    '{session} memindahkan 30: dalam transaksinya, A = {a} dan B = {b}. Ini belum di-commit, jadi data permanen belum berubah dan total A + B tetap 150.',
    '{session} moves 30: inside its transaction, A = {a} and B = {b}. This is not committed, so the permanent data has not changed and A + B still totals 150.',
  ),
  'd05.exp.read': t(
    '{session} membaca A = {value} dengan isolasi {level}. Sesi lain tidak melihat perubahan yang belum di-commit; sebuah sesi selalu melihat perubahannya sendiri.',
    '{session} reads A = {value} under {level}. Other sessions do not see uncommitted changes; a session always sees its own changes.',
  ),
  'd05.exp.dirtyRead': t(
    '{session} membaca A = {value} dengan isolasi {level}. Dalam skenario ini sudah terjadi dirty read: setidaknya satu pembacaan melihat perubahan yang belum di-commit. Bila transaksi itu di-rollback, nilai yang dibaca tidak pernah benar-benar ada.',
    '{session} reads A = {value} under {level}. A dirty read has already happened in this scenario: at least one read saw a change that was not committed. If that transaction rolls back, the value read never really existed.',
  ),
  'd05.exp.commit': t(
    '{session} melakukan COMMIT. Data permanen kini A = {a} dan B = {b}. Semua sesi akan melihat nilai ini, dan totalnya tetap 150.',
    '{session} commits. The permanent data is now A = {a} and B = {b}. Every session will see these values, and the total is still 150.',
  ),
  'd05.exp.rollback': t(
    '{session} melakukan ROLLBACK. Perubahan sementaranya dibuang, dan data permanen tetap A = {a} dan B = {b}, seolah transfer tidak pernah terjadi.',
    '{session} rolls back. Its temporary changes are discarded, and the permanent data stays A = {a} and B = {b}, as if the transfer never happened.',
  ),
  'd05.pred.visibility': t(
    'Transfer ini belum di-commit. Bila sesi lain membaca A sekarang, nilai apa yang ia lihat pada tingkat isolasi saat ini: 100 atau 70?',
    'This transfer is not committed. If another session reads A now, which value does it see at the current isolation level: 100 or 70?',
  ),
  'd05.err.limitReason': t(
    'Lab ini memakai dua sesi (S1, S2), dua rekening, dan paling banyak 80 langkah supaya alurnya mudah diikuti.',
    'This lab uses two sessions (S1, S2), two accounts and at most 80 steps so the flow stays easy to follow.',
  ),
  'd05.err.noActiveTx': t(
    'Sesi ini belum punya transaksi aktif. Jalankan BEGIN dulu sebelum transfer, COMMIT, atau ROLLBACK.',
    'This session has no active transaction. Run BEGIN first before a transfer, COMMIT or ROLLBACK.',
  ),
  'd05.grade.pass': t(
    'Berhasil. Saldo dan hasil baca sesuai dengan target tantangan.',
    'Well done. The balances and reads match the challenge target.',
  ),
  'd05.grade.fail': t(
    'Belum sesuai. Periksa saldo permanen A dan B, nilai yang dibaca S2, dan apakah transaksi sudah di-commit atau di-rollback.',
    'Not yet. Check the permanent balances of A and B, the value S2 read, and whether the transaction was committed or rolled back.',
  ),
};

export const D05_CONTENT: ModuleContent = {
  moduleId: 'D05',
  contentVersion: 1,
  summary: t(
    'Transaksi mengelompokkan beberapa perubahan agar berhasil semua atau batal semua. Di lab ini dua sesi bekerja pada rekening yang sama: Anda menjalankan BEGIN, transfer, COMMIT, dan ROLLBACK, lalu melihat bagaimana tingkat isolasi menentukan apakah sesi lain bisa membaca perubahan yang belum di-commit.',
    'A transaction groups several changes so they all succeed or all cancel. In this lab two sessions work on the same accounts: you run BEGIN, a transfer, COMMIT and ROLLBACK, then see how the isolation level decides whether another session can read uncommitted changes.',
  ),
  objectives: [
    t(
      'Menjelaskan atomicity: transfer yang di-rollback tidak meninggalkan perubahan apa pun.',
      'Explain atomicity: a rolled-back transfer leaves no change at all.',
    ),
    t(
      'Membedakan perubahan yang sudah dan belum di-commit, serta siapa yang bisa melihatnya.',
      'Tell committed from uncommitted changes, and who can see each.',
    ),
    t(
      'Mengenali dirty read dan tingkat isolasi yang mengizinkan atau mencegahnya.',
      'Recognise a dirty read and the isolation levels that allow or prevent it.',
    ),
  ],
  analogy: {
    text: t(
      'Bayangkan mengisi formulir pindah dana di bank. Selama formulir masih di meja Anda, Anda bisa melihat angka baru yang Anda tulis, tetapi pegawai lain masih melihat saldo lama di sistem. Saat Anda menyerahkan formulir (COMMIT), saldo baru berlaku untuk semua orang. Bila Anda merobek formulir (ROLLBACK), tidak ada yang berubah. READ_UNCOMMITTED seperti pegawai lain mengintip formulir di meja Anda sebelum Anda yakin akan menyerahkannya.',
      'Picture filling in a funds-transfer form at a bank. While the form is still on your desk, you can see the new numbers you wrote, but other staff still see the old balance in the system. When you hand the form in (COMMIT), the new balance applies to everyone. If you tear the form up (ROLLBACK), nothing changes. READ_UNCOMMITTED is like another clerk peeking at the form on your desk before you are sure you will hand it in.',
    ),
    limits: t(
      'Analogi ini menyederhanakan banyak hal. Basis data nyata menjalankan ribuan transaksi bersamaan dengan kunci (lock) atau beberapa versi data (MVCC), bukan formulir di meja. Analogi juga tidak menjelaskan kegagalan sistem: basis data memakai log untuk memastikan perubahan yang sudah di-commit tetap ada walaupun listrik padam (durability).',
      'The analogy simplifies a lot. Real databases run thousands of transactions at once using locks or multiple data versions (MVCC), not forms on a desk. It also skips system failures: databases use a log to make sure committed changes survive even a power cut (durability).',
    ),
  },
  example: t(
    'A = 100, B = 50, isolasi READ_COMMITTED. S1: BEGIN, lalu transfer 30, sehingga di dalam S1 A = 70 dan B = 80. S2 membaca A dan mendapat 100, karena perubahan S1 belum di-commit. S1 melakukan ROLLBACK: data tetap A = 100, B = 50. Bila skenario yang sama dijalankan dengan READ_UNCOMMITTED, S2 membaca 70, nilai yang lalu dibatalkan. Itulah dirty read. Bila S1 melakukan COMMIT, data menjadi A = 70, B = 80, dan totalnya tetap 150.',
    'A = 100, B = 50, READ_COMMITTED isolation. S1: BEGIN, then transfer 30, so inside S1 A = 70 and B = 80. S2 reads A and gets 100, because S1’s change is not committed. S1 rolls back: the data stays A = 100, B = 50. If the same scenario runs under READ_UNCOMMITTED, S2 reads 70, a value that is then cancelled. That is a dirty read. If S1 commits instead, the data becomes A = 70, B = 80, and the total is still 150.',
  ),
  modelLimits: [
    t(
      'Lab ini mensimulasikan aturan visibilitas, bukan mesin transaksi sungguhan. Tidak ada lock, menunggu, deadlock, atau log.',
      'This lab simulates visibility rules, not a real transaction engine. There are no locks, waits, deadlocks or logs.',
    ),
    t(
      'Hanya tiga tingkat isolasi yang dimodelkan: READ_UNCOMMITTED, READ_COMMITTED, dan REPEATABLE_READ. SERIALIZABLE dan anomali seperti phantom read dan write skew tidak dibahas.',
      'Only three isolation levels are modelled: READ_UNCOMMITTED, READ_COMMITTED and REPEATABLE_READ. SERIALIZABLE and anomalies such as phantom reads and write skew are not covered.',
    ),
    t(
      'Bila kedua sesi sama-sama mentransfer lalu commit, commit terakhir menimpa yang pertama tanpa peringatan (lost update). Basis data nyata mencegah ini dengan lock atau membatalkan salah satu transaksi.',
      'If both sessions transfer and then commit, the last commit silently overwrites the first (a lost update). Real databases prevent this with locks or by aborting one of the transactions.',
    ),
    t(
      'Perilaku setiap tingkat isolasi berbeda antar produk. Misalnya PostgreSQL memperlakukan READ UNCOMMITTED sama seperti READ COMMITTED, sehingga dirty read tidak pernah terjadi di sana.',
      'Each isolation level behaves differently across products. For example, PostgreSQL treats READ UNCOMMITTED the same as READ COMMITTED, so dirty reads never happen there.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'rollback-and-isolation',
      title: t('Demo terpandu: transfer yang dibatalkan', 'Guided demo: a cancelled transfer'),
      body: t(
        'Demo ini menjalankan empat langkah dengan isolasi READ_COMMITTED:\n1. S1: BEGIN.\n2. S1: transfer 30. Di dalam S1, A = 70 dan B = 80. Data permanen masih A = 100, B = 50.\n3. S2: baca A. Hasilnya 100, karena perubahan S1 belum di-commit.\n4. S1: ROLLBACK. Perubahan sementara dibuang. Data tetap A = 100, B = 50.\n\nPerhatikan bahwa total A + B selalu 150 di setiap langkah, baik dilihat dari dalam S1 maupun dari data permanen. Transfer tidak pernah "setengah jadi".',
        'This demo runs four steps under READ_COMMITTED:\n1. S1: BEGIN.\n2. S1: transfer 30. Inside S1, A = 70 and B = 80. The permanent data is still A = 100, B = 50.\n3. S2: read A. The result is 100, because S1’s change is not committed.\n4. S1: ROLLBACK. The temporary changes are discarded. The data stays A = 100, B = 50.\n\nNotice that A + B always totals 150 at every step, whether seen from inside S1 or from the permanent data. The transfer is never "half done".',
      ),
    },
    {
      id: 'acid-atomicity',
      presetId: 'rollback-and-isolation',
      title: t('ACID: semua atau tidak sama sekali', 'ACID: all or nothing'),
      body: t(
        'Transfer terdiri dari dua perubahan: A dikurangi 30 dan B ditambah 30. Bila hanya yang pertama yang tersimpan, 30 hilang begitu saja. Transaksi mencegah hal itu.\n\nEmpat sifat ACID:\n- Atomicity: semua perubahan dalam transaksi berhasil bersama atau batal bersama.\n- Consistency: aturan data (misalnya total uang tetap) terjaga dari satu keadaan sah ke keadaan sah berikutnya.\n- Isolation: transaksi yang berjalan bersamaan tidak saling mengganggu, sesuai tingkat isolasinya.\n- Durability: setelah COMMIT, perubahan tetap ada walaupun sistem mati.\n\nLab ini fokus pada atomicity (COMMIT dan ROLLBACK) dan isolation (apa yang dilihat sesi lain).',
        'A transfer is two changes: subtract 30 from A and add 30 to B. If only the first were saved, 30 would simply vanish. Transactions prevent that.\n\nThe four ACID properties:\n- Atomicity: every change in a transaction succeeds together or cancels together.\n- Consistency: data rules (such as a constant total of money) hold from one valid state to the next.\n- Isolation: transactions running at the same time do not interfere, according to their isolation level.\n- Durability: after COMMIT, the change survives even if the system crashes.\n\nThis lab focuses on atomicity (COMMIT and ROLLBACK) and isolation (what other sessions see).',
      ),
    },
    {
      id: 'isolation-levels',
      presetId: 'dirty-read-demo',
      title: t('Tingkat isolasi dan dirty read', 'Isolation levels and dirty reads'),
      body: t(
        'Tingkat isolasi menentukan apa yang dilihat sesi lain:\n- READ_UNCOMMITTED: sesi lain boleh membaca perubahan yang belum di-commit. Cepat, tetapi bisa terjadi dirty read.\n- READ_COMMITTED: sesi lain hanya melihat data yang sudah di-commit. Dirty read tidak terjadi.\n- REPEATABLE_READ: dalam satu transaksi, sesi membaca dari snapshot saat BEGIN, sehingga membaca A dua kali selalu memberi hasil yang sama walaupun sesi lain melakukan COMMIT di tengahnya.\n\nCoba di preset ini: S1 BEGIN, S1 transfer, lalu S2 baca A. Dengan READ_UNCOMMITTED, S2 mendapat 70. Bila S1 lalu melakukan ROLLBACK, angka 70 itu tidak pernah menjadi kenyataan, padahal S2 mungkin sudah memakainya, misalnya untuk menolak penarikan uang.',
        'The isolation level decides what other sessions see:\n- READ_UNCOMMITTED: other sessions may read uncommitted changes. Fast, but dirty reads can happen.\n- READ_COMMITTED: other sessions only see committed data. No dirty reads.\n- REPEATABLE_READ: within one transaction, a session reads from the snapshot taken at BEGIN, so reading A twice always gives the same result even if another session commits in between.\n\nTry it in this preset: S1 BEGIN, S1 transfer, then S2 reads A. Under READ_UNCOMMITTED, S2 gets 70. If S1 then rolls back, that 70 never became real, yet S2 may already have used it, for example to refuse a withdrawal.',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'forget-begin',
      mistake: t(
        'Menjalankan beberapa UPDATE terkait tanpa transaksi, lalu berharap bisa membatalkannya bila salah.',
        'Running several related UPDATEs without a transaction, then expecting to undo them if something goes wrong.',
      ),
      why: t(
        'Di banyak alat, setiap perintah langsung di-commit secara otomatis (autocommit), sehingga tidak terasa bedanya sampai terjadi kesalahan.',
        'In many tools, each command is committed automatically (autocommit), so the difference is not felt until something goes wrong.',
      ),
      fix: t(
        'Mulai dengan BEGIN, jalankan semua perubahan, periksa hasilnya, lalu COMMIT atau ROLLBACK. Di lab ini, transfer tanpa BEGIN ditolak.',
        'Start with BEGIN, run every change, check the result, then COMMIT or ROLLBACK. In this lab, a transfer without BEGIN is refused.',
      ),
    },
    {
      id: 'own-view-is-global',
      mistake: t(
        'Mengira perubahan yang terlihat di sesi sendiri sudah terlihat oleh semua orang.',
        'Assuming a change visible in your own session is already visible to everyone.',
      ),
      why: t(
        'Sesi selalu melihat perubahannya sendiri, sehingga dari dalam semuanya tampak sudah tersimpan.',
        'A session always sees its own changes, so from the inside everything looks saved.',
      ),
      fix: t(
        'Ingat bahwa perubahan baru menjadi permanen dan terlihat oleh sesi lain (pada READ_COMMITTED) setelah COMMIT.',
        'Remember that a change only becomes permanent and visible to other sessions (under READ_COMMITTED) after COMMIT.',
      ),
    },
    {
      id: 'uncommitted-for-speed',
      mistake: t(
        'Memakai READ_UNCOMMITTED untuk laporan keuangan supaya lebih cepat.',
        'Using READ_UNCOMMITTED for financial reports to make them faster.',
      ),
      why: t(
        'Tingkat isolasi yang lebih rendah memang mengurangi penguncian dan menunggu.',
        'A lower isolation level does reduce locking and waiting.',
      ),
      fix: t(
        'Laporan bisa memuat angka dari transaksi yang nantinya dibatalkan. Gunakan READ_COMMITTED atau lebih tinggi untuk data yang harus benar.',
        'The report can include numbers from transactions that are later cancelled. Use READ_COMMITTED or higher for data that must be correct.',
      ),
    },
  ],
  challenges: [
    {
      id: 'd05-ch-rollback',
      kind: 'concept',
      difficulty: 'beginner',
      presetId: 'rollback-and-isolation',
      title: t('Apa yang dilihat S2?', 'What does S2 see?'),
      scenario: t(
        'S1 sedang memproses transfer 30 dari A ke B, tetapi lalu sistem mendeteksi kesalahan dan transfer harus dibatalkan. Di tengah proses itu, S2 mengecek saldo A untuk laporan.',
        'S1 is processing a transfer of 30 from A to B, but then the system detects an error and the transfer must be cancelled. In the middle of it, S2 checks A’s balance for a report.',
      ),
      prediction: t(
        'Dengan isolasi READ_COMMITTED, bila S2 membaca A setelah S1 transfer tetapi sebelum S1 commit, nilai berapa yang ia dapat? Lalu berapa saldo A dan B setelah S1 ROLLBACK?',
        'Under READ_COMMITTED, if S2 reads A after S1 transfers but before S1 commits, what value does it get? And what are A and B after S1 rolls back?',
      ),
      mission: t(
        'Jalankan BEGIN dan transfer di S1, minta S2 membaca A, lalu batalkan transaksi S1.',
        'Run BEGIN and the transfer in S1, have S2 read A, then cancel S1’s transaction.',
      ),
      hints: [
        t(
          'Perubahan S1 bersifat sementara sampai S1 melakukan COMMIT.',
          'S1’s change is temporary until S1 commits.',
        ),
        t(
          'Pastikan S2 membaca A sebelum Anda menekan ROLLBACK di S1, dan isolasinya READ_COMMITTED.',
          'Make sure S2 reads A before you press ROLLBACK in S1, and that the isolation is READ_COMMITTED.',
        ),
        t(
          'Urutannya: S1 BEGIN, S1 transfer, S2 baca A (100), S1 ROLLBACK (A = 100, B = 50).',
          'The order: S1 BEGIN, S1 transfer, S2 reads A (100), S1 ROLLBACK (A = 100, B = 50).',
        ),
      ],
      acceptance: t(
        'Sebuah ROLLBACK sudah terjadi, data permanen A = 100 dan B = 50, dan pembacaan terakhir S2 adalah 100.',
        'A rollback has happened, the permanent data is A = 100 and B = 50, and S2’s last read is 100.',
      ),
      discussion: t(
        'Jawaban prediksi: S2 membaca 100, dan setelah ROLLBACK saldo tetap A = 100, B = 50. Karena S2 tidak pernah melihat angka 70, laporannya tetap benar walaupun transfer dibatalkan. Ulangi dengan READ_UNCOMMITTED: S2 membaca 70, lalu angka itu dibatalkan. Itulah alasan READ_COMMITTED menjadi tingkat bawaan di banyak basis data.',
        'Prediction answer: S2 reads 100, and after the rollback the balances stay A = 100, B = 50. Because S2 never saw 70, its report stays correct even though the transfer was cancelled. Repeat it under READ_UNCOMMITTED: S2 reads 70, and then that number is cancelled. That is why READ_COMMITTED is the default level in many databases.',
      ),
    },
    {
      id: 'd05-ch-commit-balance',
      kind: 'application',
      difficulty: 'beginner',
      presetId: 'rollback-and-isolation',
      title: t('Selesaikan transfer', 'Finish the transfer'),
      scenario: t(
        'Kali ini transfer 30 dari A ke B sah dan harus disimpan permanen.',
        'This time the transfer of 30 from A to B is valid and must be saved permanently.',
      ),
      mission: t(
        'Jalankan transfer di sebuah sesi dan simpan secara permanen sehingga data menjadi A = 70 dan B = 80.',
        'Run the transfer in one session and save it permanently so the data becomes A = 70 and B = 80.',
      ),
      hints: [
        t(
          'Transfer hanya boleh dijalankan di dalam transaksi aktif.',
          'A transfer may only run inside an active transaction.',
        ),
        t(
          'Setelah transfer, perubahannya masih sementara. Langkah apa yang membuatnya permanen?',
          'After the transfer, the change is still temporary. Which step makes it permanent?',
        ),
        t(
          'S1 BEGIN, S1 transfer, S1 COMMIT. Transfer sekali saja: dua kali transfer membuat A = 40.',
          'S1 BEGIN, S1 transfer, S1 COMMIT. Transfer only once: two transfers make A = 40.',
        ),
      ],
      acceptance: t(
        'Data permanen A = 70 dan B = 80, dengan total tetap 150.',
        'The permanent data is A = 70 and B = 80, with the total still 150.',
      ),
      discussion: t(
        'Setelah COMMIT, S2 membaca A = 70 pada tingkat isolasi mana pun, karena nilai itu kini permanen. Total 150 tidak berubah di setiap langkah: inilah consistency yang dijaga oleh atomicity. Bila transfer dijalankan tanpa BEGIN, lab menolaknya, karena perubahan dua rekening harus selalu menjadi satu kesatuan.',
        'After the COMMIT, S2 reads A = 70 at any isolation level, because the value is now permanent. The total of 150 never changes at any step: that is consistency, protected by atomicity. If the transfer is run without BEGIN, the lab refuses it, because a change to two accounts must always be one unit.',
      ),
    },
  ],
  quiz: [
    {
      id: 'd05-q1-rollback-result',
      prompt: t(
        'A = 100, B = 50. S1 menjalankan BEGIN, transfer 30 dari A ke B, lalu ROLLBACK. Berapa saldo permanen sesudahnya?',
        'A = 100, B = 50. S1 runs BEGIN, transfers 30 from A to B, then ROLLBACK. What are the permanent balances afterwards?',
      ),
      options: [
        {
          id: 'a',
          text: t('A = 70, B = 80', 'A = 70, B = 80'),
          feedback: t('Itu hasil bila S1 melakukan COMMIT.', 'That is the result if S1 commits.'),
        },
        {
          id: 'b',
          text: t('A = 70, B = 50', 'A = 70, B = 50'),
          feedback: t(
            'Transaksi tidak pernah membatalkan setengah perubahan. Bagian A tidak tertinggal.',
            'A transaction never cancels half a change. The A part is not left behind.',
          ),
        },
        {
          id: 'c',
          text: t('A = 100, B = 50', 'A = 100, B = 50'),
          feedback: t('Benar. ROLLBACK membuang semua perubahan transaksi.', 'Correct. ROLLBACK discards every change in the transaction.'),
        },
        {
          id: 'd',
          text: t('A = 100, B = 80', 'A = 100, B = 80'),
          feedback: t('Uang tidak muncul dari mana-mana: total harus tetap 150.', 'Money does not appear from nowhere: the total must stay 150.'),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Atomicity menjamin semua perubahan dalam transaksi berlaku bersama atau batal bersama. ROLLBACK membatalkan pengurangan A dan penambahan B sekaligus, sehingga data kembali ke keadaan sebelum BEGIN.',
        'Atomicity guarantees that every change in a transaction applies together or cancels together. ROLLBACK cancels both the subtraction from A and the addition to B, so the data returns to its state before BEGIN.',
      ),
    },
    {
      id: 'd05-q2-dirty-read',
      prompt: t(
        'S1 mentransfer 30 dari A (semula 100) tetapi belum commit. S2 membaca A dan mendapat 70. Tingkat isolasi apa yang sedang dipakai?',
        'S1 transfers 30 from A (originally 100) but has not committed. S2 reads A and gets 70. Which isolation level is in use?',
      ),
      options: [
        {
          id: 'a',
          text: t('READ_UNCOMMITTED', 'READ_UNCOMMITTED'),
          feedback: t('Benar. Hanya tingkat ini yang mengizinkan dirty read.', 'Correct. Only this level allows dirty reads.'),
        },
        {
          id: 'b',
          text: t('READ_COMMITTED', 'READ_COMMITTED'),
          feedback: t('Pada tingkat ini S2 hanya melihat data yang sudah di-commit, yaitu 100.', 'At this level S2 only sees committed data, which is 100.'),
        },
        {
          id: 'c',
          text: t('REPEATABLE_READ', 'REPEATABLE_READ'),
          feedback: t('Tingkat ini lebih ketat dari READ_COMMITTED, jadi juga tidak mengizinkan dirty read.', 'This level is stricter than READ_COMMITTED, so it also forbids dirty reads.'),
        },
        {
          id: 'd',
          text: t('Tidak bisa terjadi di tingkat mana pun.', 'It cannot happen at any level.'),
          feedback: t('Bisa, di tingkat isolasi paling rendah.', 'It can, at the lowest isolation level.'),
        },
      ],
      correctOptionId: 'a',
      explanation: t(
        'Membaca perubahan yang belum di-commit disebut dirty read. READ_UNCOMMITTED mengizinkannya; READ_COMMITTED dan tingkat di atasnya mencegahnya. Bahayanya: bila S1 melakukan ROLLBACK, S2 sudah memakai angka 70 yang tidak pernah benar-benar ada.',
        'Reading an uncommitted change is called a dirty read. READ_UNCOMMITTED allows it; READ_COMMITTED and above prevent it. The danger: if S1 rolls back, S2 has already used a 70 that never really existed.',
      ),
    },
    {
      id: 'd05-q3-own-changes',
      prompt: t(
        'Dalam transaksinya yang belum di-commit, S1 sudah mentransfer 30 dari A (semula 100). S1 lalu membaca A. Berapa yang ia lihat?',
        'In its uncommitted transaction, S1 has already transferred 30 from A (originally 100). S1 then reads A. What does it see?',
      ),
      options: [
        {
          id: 'a',
          text: t('100, karena belum di-commit.', '100, because it is not committed.'),
          feedback: t('Aturan "belum di-commit" berlaku untuk sesi lain, bukan sesi yang mengubahnya.', 'The "not committed" rule applies to other sessions, not to the session that made the change.'),
        },
        {
          id: 'b',
          text: t('70, karena sesi selalu melihat perubahannya sendiri.', '70, because a session always sees its own changes.'),
          feedback: t('Benar. Tanpa itu, sebuah transaksi tidak bisa memeriksa hasil kerjanya sendiri.', 'Correct. Without that, a transaction could not check its own work.'),
        },
        {
          id: 'c',
          text: t('Error, karena data sedang dikunci.', 'An error, because the data is locked.'),
          feedback: t('Sesi pemilik kunci tetap boleh membaca datanya sendiri.', 'The session holding the lock may still read its own data.'),
        },
        {
          id: 'd',
          text: t('Tergantung tingkat isolasi.', 'It depends on the isolation level.'),
          feedback: t('Tingkat isolasi mengatur pandangan antar sesi, bukan pandangan sesi terhadap dirinya sendiri.', 'The isolation level governs what sessions see of each other, not what a session sees of itself.'),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Sebuah sesi selalu melihat perubahannya sendiri, pada tingkat isolasi apa pun. Tingkat isolasi hanya mengatur apakah sesi lain boleh melihat perubahan itu sebelum COMMIT.',
        'A session always sees its own changes, at any isolation level. The isolation level only governs whether other sessions may see those changes before COMMIT.',
      ),
    },
    {
      id: 'd05-q4-repeatable-read',
      prompt: t(
        'Dengan REPEATABLE_READ, S2 menjalankan BEGIN lalu membaca A = 100. S1 kemudian mentransfer 30 dan melakukan COMMIT. S2 membaca A lagi dalam transaksi yang sama. Hasilnya?',
        'Under REPEATABLE_READ, S2 runs BEGIN and reads A = 100. S1 then transfers 30 and commits. S2 reads A again in the same transaction. What is the result?',
      ),
      options: [
        {
          id: 'a',
          text: t('70, karena S1 sudah commit.', '70, because S1 has committed.'),
          feedback: t('Itu perilaku READ_COMMITTED. REPEATABLE_READ membaca dari snapshot.', 'That is READ_COMMITTED behaviour. REPEATABLE_READ reads from a snapshot.'),
        },
        {
          id: 'b',
          text: t('100, karena S2 membaca dari snapshot saat BEGIN.', '100, because S2 reads from its snapshot taken at BEGIN.'),
          feedback: t('Benar. Dua pembacaan dalam satu transaksi memberi hasil yang sama.', 'Correct. Two reads in one transaction give the same result.'),
        },
        {
          id: 'c',
          text: t('Error, karena datanya berubah.', 'An error, because the data changed.'),
          feedback: t('Membaca tidak gagal; S2 hanya melihat versi lama.', 'The read does not fail; S2 simply sees the older version.'),
        },
        {
          id: 'd',
          text: t('130, karena transfer dijumlahkan.', '130, because the transfer is added.'),
          feedback: t('Transfer mengurangi A, bukan menambahnya.', 'The transfer subtracts from A, it does not add.'),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'REPEATABLE_READ memberi transaksi pandangan tetap sejak BEGIN. S2 terus melihat A = 100 sampai transaksinya selesai, walaupun S1 sudah commit. Setelah S2 commit atau rollback dan membaca lagi, ia melihat 70.',
        'REPEATABLE_READ gives a transaction a fixed view from BEGIN. S2 keeps seeing A = 100 until its transaction ends, even though S1 has committed. Once S2 commits or rolls back and reads again, it sees 70.',
      ),
    },
  ],
  glossary: [
    {
      id: 'transaction',
      term: t('Transaksi', 'Transaction'),
      definition: t(
        'Sekumpulan operasi basis data yang diperlakukan sebagai satu unit: berhasil semua (COMMIT) atau batal semua (ROLLBACK).',
        'A group of database operations treated as one unit: all succeed (COMMIT) or all cancel (ROLLBACK).',
      ),
    },
    {
      id: 'isolation-level',
      term: t('Tingkat isolasi', 'Isolation level'),
      definition: t(
        'Pengaturan yang menentukan perubahan transaksi lain mana yang boleh terlihat oleh sebuah transaksi.',
        'A setting that decides which of another transaction’s changes a transaction may see.',
      ),
    },
    {
      id: 'dirty-read',
      term: t('Dirty read', 'Dirty read'),
      definition: t(
        'Membaca perubahan transaksi lain yang belum di-commit dan mungkin masih dibatalkan.',
        'Reading another transaction’s change that is not committed and may still be cancelled.',
      ),
    },
    {
      id: 'acid',
      term: t('ACID', 'ACID'),
      definition: t(
        'Atomicity, Consistency, Isolation, Durability: empat jaminan yang diberikan transaksi basis data.',
        'Atomicity, Consistency, Isolation, Durability: the four guarantees a database transaction provides.',
      ),
    },
  ],
  sources: [
    {
      id: 'berenson-1995', title: 'Berenson, H. et al. (1995). A Critique of ANSI SQL Isolation Levels. ACM SIGMOD',
      url: 'https://doi.org/10.1145/223784.223785', accessedOn: ACCESSED_ON,
    },
    {
      id: 'postgres-isolation', title: 'PostgreSQL Documentation: 13.2 Transaction Isolation',
      url: 'https://www.postgresql.org/docs/current/transaction-iso.html', accessedOn: ACCESSED_ON,
    },
    {
      id: 'dsc7', title: 'Silberschatz, Korth & Sudarshan, Database System Concepts (Ch. 17 Transactions)',
      url: 'https://www.db-book.com/', version: '7th edition, McGraw-Hill 2019', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'BEGIN                          -- S1 starts a transaction',
    'UPDATE akun SET saldo = saldo - 30 WHERE id = \'A\'   -- S1 sees A = 70',
    'UPDATE akun SET saldo = saldo + 30 WHERE id = \'B\'   -- S1 sees B = 80',
    '-- S2 reads A: 100 under READ_COMMITTED, 70 under READ_UNCOMMITTED (dirty read)',
    'COMMIT    -- A = 70, B = 80 for everyone',
    '-- or ROLLBACK: A = 100, B = 50, as if nothing happened',
  ],
  messages,
};
