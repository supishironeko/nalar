import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the D03 simulator may emit. */
export const D03_MESSAGE_KEYS = [
  'd03.preset.krsNormal.title', 'd03.preset.krsNormal.desc',
  'd03.preset.spurious.title', 'd03.preset.spurious.desc',
  'd03.act.setStage',
  'd03.exp.unnormalized', 'd03.exp.1nf', 'd03.exp.2nf', 'd03.exp.3nf', 'd03.exp.spurious',
  'd03.pred.transitive',
  'd03.err.limitReason',
  'd03.grade.pass', 'd03.grade.fail',
] as const;

export type D03MessageKey = (typeof D03_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const D03_MESSAGE_PARAMS: Partial<Record<D03MessageKey, readonly string[]>> = {
  'd03.exp.unnormalized': ['tables'],
  'd03.exp.1nf': ['tables', 'rows'],
  'd03.exp.2nf': ['tables', 'rows'],
  'd03.exp.3nf': ['tables', 'rows'],
  'd03.exp.spurious': ['tables', 'rows'],
};

const messages: Record<D03MessageKey, LocalizedText> = {
  'd03.preset.krsNormal.title': t('Normalisasi data KRS', 'Normalising KRS data'),
  'd03.preset.krsNormal.desc': t(
    'Satu tabel KRS mentah berisi data mahasiswa, kaprodi, dan daftar mata kuliah dalam satu sel. Langkah demi langkah, ubah menjadi 1NF, 2NF, lalu 3NF dan amati anomali apa yang hilang di setiap tahap.',
    'One raw KRS (course enrolment) table holds student data, the head of program, and a list of courses packed into one cell. Step by step, turn it into 1NF, 2NF and then 3NF, and watch which anomaly disappears at each stage.',
  ),
  'd03.preset.spurious.title': t('Dekomposisi yang merusak data', 'A decomposition that corrupts data'),
  'd03.preset.spurious.desc': t(
    'Tabel KRS dipecah menjadi KRS_Bad1(NIM, Nilai) dan KRS_Bad2(KodeMK, Nilai). Kolom yang sama di keduanya hanya Nilai. Gabungkan kembali dan periksa apakah datanya masih sama.',
    'The KRS table has been split into KRS_Bad1(NIM, Nilai) and KRS_Bad2(KodeMK, Nilai). The only shared column is Nilai (grade). Join them back and check whether the data is still the same.',
  ),
  'd03.act.setStage': t('Pindah tahap normalisasi', 'Change normalisation stage'),
  'd03.exp.unnormalized': t(
    'Bentuk belum normal: {tables} tabel dengan kolom MataKuliah_List yang menyimpan beberapa mata kuliah dalam satu sel (grup berulang). Mencari siapa saja yang mengambil IF102 harus memecah teks, bukan sekadar memfilter kolom.',
    'Unnormalised form: {tables} table with a MataKuliah_List column that stores several courses in one cell (a repeating group). Finding who takes IF102 means splitting text instead of simply filtering a column.',
  ),
  'd03.exp.1nf': t(
    '1NF: {tables} tabel dengan satu nilai per sel, kunci gabungan NIM + KodeMK, dan {rows} baris. Tetapi Nama hanya bergantung pada NIM dan NamaMK hanya pada KodeMK (ketergantungan parsial), sehingga data Ani tertulis dua kali.',
    '1NF: {tables} table with one value per cell, the composite key NIM + KodeMK, and {rows} rows. But Nama depends only on NIM and NamaMK only on KodeMK (partial dependencies), so Ani’s data is written twice.',
  ),
  'd03.exp.2nf': t(
    '2NF: {tables} tabel (Mahasiswa, MataKuliah, KRS). Ketergantungan parsial sudah hilang, dan join kembali menghasilkan {rows} baris yang sama. Masih tersisa NIM → Prodi → Kaprodi: Kaprodi tercatat di setiap mahasiswa prodi itu.',
    '2NF: {tables} tables (Mahasiswa, MataKuliah, KRS). The partial dependencies are gone, and joining back gives the same {rows} rows. NIM → Prodi → Kaprodi still remains: Kaprodi is recorded on every student of that program.',
  ),
  'd03.exp.3nf': t(
    '3NF: {tables} tabel (Mahasiswa, Prodi, MataKuliah, KRS). Kaprodi kini disimpan sekali per prodi. Tidak ada pelanggaran tersisa, dan join kembali tetap menghasilkan {rows} baris asli: dekomposisi ini lossless.',
    '3NF: {tables} tables (Mahasiswa, Prodi, MataKuliah, KRS). Kaprodi is now stored once per program. No violations remain, and joining back still gives the original {rows} rows: this decomposition is lossless.',
  ),
  'd03.exp.spurious': t(
    'Dekomposisi buruk: {tables} tabel yang hanya berbagi kolom Nilai. Join pada Nilai memasangkan setiap NIM bernilai A dengan setiap mata kuliah bernilai A, menghasilkan {rows} baris. Sebagian baris itu tidak pernah ada di data asli (spurious tuple), jadi dekomposisi ini lossy.',
    'A bad decomposition: {tables} tables that share only the Nilai column. Joining on Nilai pairs every student with grade A with every course with grade A, giving {rows} rows. Some of those rows never existed in the original data (spurious tuples), so this decomposition is lossy.',
  ),
  'd03.pred.transitive': t(
    'Sebelum melihat skema 2NF: ketergantungan mana yang masih tersisa setelah ketergantungan parsial dihilangkan, dan kolom mana yang masih berulang?',
    'Before seeing the 2NF schema: which dependency is still left after the partial dependencies are removed, and which column still repeats?',
  ),
  'd03.err.limitReason': t(
    'Lab ini memakai data KRS contoh yang kecil dan tetap (paling banyak 10 tabel), supaya setiap tahap mudah dibandingkan.',
    'This lab uses small, fixed KRS sample data (at most 10 tables), so every stage is easy to compare.',
  ),
  'd03.grade.pass': t(
    'Berhasil. Skema saat ini memenuhi target tantangan.',
    'Well done. The current schema meets the challenge target.',
  ),
  'd03.grade.fail': t(
    'Belum sesuai. Periksa tahap, daftar pelanggaran, dan status lossless, lalu coba lagi.',
    'Not yet. Check the stage, the list of violations and the lossless status, then try again.',
  ),
};

export const D03_CONTENT: ModuleContent = {
  moduleId: 'D03',
  contentVersion: 1,
  summary: t(
    'Normalisasi memecah tabel yang menyimpan fakta berulang menjadi beberapa tabel kecil, sehingga setiap fakta disimpan sekali. Di lab ini Anda membawa data KRS dari bentuk mentah ke 1NF, 2NF, dan 3NF, lalu melihat dekomposisi buruk yang menciptakan baris palsu saat digabung kembali.',
    'Normalisation splits a table that stores repeated facts into several smaller tables, so each fact is stored once. In this lab you take KRS (course enrolment) data from a raw form to 1NF, 2NF and 3NF, then look at a bad decomposition that creates fake rows when joined back.',
  ),
  objectives: [
    t(
      'Mengenali grup berulang, ketergantungan parsial, dan ketergantungan transitif dari daftar ketergantungan fungsional.',
      'Recognise repeating groups, partial dependencies and transitive dependencies from a list of functional dependencies.',
    ),
    t(
      'Memecah tabel KRS menjadi skema 3NF dan menjelaskan anomali yang dicegah di setiap tahap.',
      'Decompose the KRS table into a 3NF schema and explain which anomaly each stage prevents.',
    ),
    t(
      'Membedakan dekomposisi lossless dari dekomposisi lossy yang menghasilkan spurious tuple.',
      'Tell a lossless decomposition apart from a lossy one that produces spurious tuples.',
    ),
  ],
  analogy: {
    text: t(
      'Bayangkan buku catatan kelas yang setiap barisnya menulis ulang nama mahasiswa, prodi, nama kaprodi, dan nama mata kuliah. Saat kaprodi IF berganti, Anda harus mencoret puluhan baris, dan satu baris yang terlewat membuat catatan saling bertentangan. Normalisasi seperti memisahkan catatan itu ke beberapa buku: buku mahasiswa, buku prodi, buku mata kuliah, dan buku KRS yang hanya mencatat siapa mengambil apa. Nama kaprodi ditulis sekali di buku prodi.',
      'Picture a class notebook where every line rewrites the student’s name, program, head of program and course name. When the head of the IF program changes, you have to cross out dozens of lines, and one missed line makes the notes contradict each other. Normalisation is like splitting those notes into several books: a student book, a program book, a course book, and a KRS book that only records who takes what. The head of program’s name is written once, in the program book.',
    ),
    limits: t(
      'Analogi ini tidak memperlihatkan bahwa pemisahan harus mengikuti ketergantungan fungsional. Memisahkan buku secara asal, misalnya hanya menyimpan "NIM dan nilai" di satu buku dan "mata kuliah dan nilai" di buku lain, membuat Anda tidak bisa lagi tahu nilai mana milik siapa. Analogi juga tidak menunjukkan biaya normalisasi: kueri yang dulu membaca satu tabel kini perlu JOIN beberapa tabel.',
      'The analogy does not show that the split must follow functional dependencies. Splitting books carelessly, for example keeping only "student and grade" in one book and "course and grade" in another, leaves you unable to tell which grade belongs to whom. It also hides the cost of normalisation: a query that used to read one table now needs to JOIN several.',
    ),
  },
  example: t(
    'Ketergantungan fungsional pada data KRS: NIM → Nama, Prodi; Prodi → Kaprodi; KodeMK → NamaMK, SKS; {NIM, KodeMK} → Nilai. Tabel datar 1NF dengan kunci {NIM, KodeMK} melanggar 2NF karena Nama hanya bergantung pada NIM. Setelah dipecah (2NF), NIM → Prodi → Kaprodi masih transitif. 3NF memindahkan Kaprodi ke tabel Prodi(Prodi, Kaprodi), sehingga skemanya menjadi Mahasiswa(NIM, Nama, Prodi), Prodi(Prodi, Kaprodi), MataKuliah(KodeMK, NamaMK, SKS), dan KRS(NIM, KodeMK, Nilai). Join keempatnya menghasilkan kembali 4 baris KRS yang asli.',
    'Functional dependencies in the KRS data: NIM → Nama, Prodi; Prodi → Kaprodi; KodeMK → NamaMK, SKS; {NIM, KodeMK} → Nilai. The flat 1NF table with key {NIM, KodeMK} breaks 2NF because Nama depends only on NIM. After the split (2NF), NIM → Prodi → Kaprodi is still transitive. 3NF moves Kaprodi into the table Prodi(Prodi, Kaprodi), so the schema becomes Mahasiswa(NIM, Nama, Prodi), Prodi(Prodi, Kaprodi), MataKuliah(KodeMK, NamaMK, SKS) and KRS(NIM, KodeMK, Nilai). Joining all four gives back the original 4 KRS rows.',
  ),
  modelLimits: [
    t(
      'Lab ini memperlihatkan tahap yang sudah disiapkan untuk satu set data KRS. Ia tidak menghitung dekomposisi dari ketergantungan fungsional yang Anda masukkan sendiri.',
      'This lab shows prepared stages for one KRS data set. It does not compute a decomposition from functional dependencies you enter yourself.',
    ),
    t(
      'Hanya 1NF, 2NF, dan 3NF yang dibahas. BCNF, 4NF, dan bentuk normal yang lebih tinggi ada, tetapi di luar cakupan modul ini.',
      'Only 1NF, 2NF and 3NF are covered. BCNF, 4NF and higher normal forms exist but are outside this module.',
    ),
    t(
      'Ketergantungan fungsional adalah aturan tentang dunia nyata (misalnya "setiap prodi punya satu kaprodi"), bukan sesuatu yang bisa dibuktikan dari beberapa baris contoh. Data contoh hanya bisa membantah sebuah FD, tidak bisa membuktikannya.',
      'Functional dependencies are rules about the real world (for example "each program has one head"), not something a few sample rows can prove. Sample data can only disprove an FD, never prove it.',
    ),
    t(
      'Normalisasi penuh tidak selalu menjadi pilihan akhir. Sistem pelaporan kadang sengaja melakukan denormalisasi demi kecepatan baca, dengan biaya menjaga salinan data tetap konsisten.',
      'Full normalisation is not always the final choice. Reporting systems sometimes denormalise on purpose for read speed, at the cost of keeping the copies consistent.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'krs-normal-forms',
      title: t('Demo terpandu: dari KRS mentah ke 3NF', 'Guided demo: from raw KRS to 3NF'),
      body: t(
        'Demo ini berpindah tahap tiga kali:\n1. 1NF: kolom MataKuliah_List dipecah sehingga setiap baris berisi satu mata kuliah. Kunci menjadi {NIM, KodeMK}. Nama Ani kini muncul dua kali.\n2. 2NF: kolom yang hanya bergantung pada NIM pindah ke tabel Mahasiswa, dan kolom yang hanya bergantung pada KodeMK pindah ke MataKuliah. KRS hanya menyimpan NIM, KodeMK, dan Nilai.\n3. 3NF: Kaprodi bergantung pada Prodi, bukan langsung pada NIM, jadi Kaprodi pindah ke tabel Prodi.\n\nDi setiap tahap, perhatikan daftar pelanggaran yang tersisa dan jumlah baris saat semua tabel digabung kembali. Angka itu harus tetap 4.',
        'This demo changes stage three times:\n1. 1NF: the MataKuliah_List column is split so each row holds one course. The key becomes {NIM, KodeMK}. Ani’s name now appears twice.\n2. 2NF: columns that depend only on NIM move to the Mahasiswa table, and columns that depend only on KodeMK move to MataKuliah. KRS keeps only NIM, KodeMK and Nilai.\n3. 3NF: Kaprodi depends on Prodi, not directly on NIM, so Kaprodi moves to the Prodi table.\n\nAt each stage, watch the remaining violations and the row count when all tables are joined back. That number must stay 4.',
      ),
    },
    {
      id: 'functional-dependency',
      presetId: 'krs-normal-forms',
      title: t('Ketergantungan fungsional dan tiga jenis masalah', 'Functional dependencies and three kinds of problem'),
      body: t(
        'X → Y dibaca "X menentukan Y": dua baris dengan X yang sama pasti punya Y yang sama. Contoh: NIM → Nama.\n\nTiga masalah yang diperbaiki normalisasi:\n- Grup berulang (melanggar 1NF): satu sel berisi daftar, seperti "IF101(A), IF102(B)".\n- Ketergantungan parsial (melanggar 2NF): kolom bergantung pada sebagian kunci gabungan. Dengan kunci {NIM, KodeMK}, Nama hanya butuh NIM.\n- Ketergantungan transitif (melanggar 3NF): kolom bukan kunci bergantung pada kolom bukan kunci lain. NIM → Prodi dan Prodi → Kaprodi, jadi Kaprodi bergantung pada NIM hanya melalui Prodi.\n\nAkibat praktisnya disebut anomali: anomali update (mengubah kaprodi di banyak baris), anomali insert (prodi baru tidak bisa dicatat sebelum punya mahasiswa), dan anomali delete (menghapus mahasiswa terakhir sebuah prodi ikut menghapus nama kaprodinya).',
        'X → Y reads "X determines Y": two rows with the same X must have the same Y. Example: NIM → Nama.\n\nThree problems that normalisation fixes:\n- Repeating group (breaks 1NF): one cell holds a list, such as "IF101(A), IF102(B)".\n- Partial dependency (breaks 2NF): a column depends on part of a composite key. With key {NIM, KodeMK}, Nama only needs NIM.\n- Transitive dependency (breaks 3NF): a non-key column depends on another non-key column. NIM → Prodi and Prodi → Kaprodi, so Kaprodi depends on NIM only through Prodi.\n\nThe practical consequences are called anomalies: the update anomaly (changing the head of program in many rows), the insert anomaly (a new program cannot be recorded before it has a student), and the delete anomaly (deleting a program’s last student also deletes its head’s name).',
      ),
    },
    {
      id: 'lossless-join',
      presetId: 'spurious-join',
      title: t('Dekomposisi lossless dan spurious tuple', 'Lossless decomposition and spurious tuples'),
      body: t(
        'Memecah tabel hanya aman bila join kembali menghasilkan tepat data asli. Dekomposisi seperti itu disebut lossless.\n\nAturan praktis: kolom yang dipakai bersama oleh dua tabel hasil pecahan harus menjadi kunci di salah satu tabel itu. Di skema 3NF, KRS dan Mahasiswa berbagi NIM, dan NIM adalah kunci Mahasiswa. Aman.\n\nDi preset ini, KRS_Bad1(NIM, Nilai) dan KRS_Bad2(KodeMK, Nilai) hanya berbagi Nilai, dan Nilai bukan kunci apa pun. Join pada Nilai memasangkan setiap NIM bernilai A dengan setiap mata kuliah bernilai A: 2 × 2 = 4 baris. Data asli tidak berisi semua kombinasi itu, jadi sebagian baris adalah spurious tuple. Ironisnya, data tidak "hilang"; justru muncul baris palsu, dan kita tidak bisa lagi membedakan mana yang benar.',
        'Splitting a table is only safe if joining back gives exactly the original data. Such a decomposition is called lossless.\n\nA rule of thumb: the column the two pieces share must be a key of one of those pieces. In the 3NF schema, KRS and Mahasiswa share NIM, and NIM is the key of Mahasiswa. Safe.\n\nIn this preset, KRS_Bad1(NIM, Nilai) and KRS_Bad2(KodeMK, Nilai) share only Nilai, and Nilai is not a key of either. Joining on Nilai pairs every student with grade A with every course with grade A: 2 × 2 = 4 rows. The original data does not contain all those combinations, so some rows are spurious tuples. Ironically, no data goes "missing"; fake rows appear instead, and we can no longer tell which ones are true.',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'split-any-columns',
      mistake: t(
        'Memecah tabel berdasarkan kolom yang "terlihat mirip", tanpa melihat ketergantungan fungsional.',
        'Splitting a table by columns that "look related", without looking at functional dependencies.',
      ),
      why: t(
        'Tujuan normalisasi sering diingat sebagai "membuat tabel lebih kecil", sehingga pemecahan apa pun terasa benar.',
        'The goal of normalisation is often remembered as "making tables smaller", so any split feels right.',
      ),
      fix: t(
        'Tulis dulu daftar FD. Pecah berdasarkan penentu (sisi kiri FD), dan pastikan kolom bersama menjadi kunci di salah satu tabel supaya join tetap lossless.',
        'Write the list of FDs first. Split by determinant (the left side of each FD), and make sure the shared column is a key in one of the tables so the join stays lossless.',
      ),
    },
    {
      id: 'stop-at-2nf',
      mistake: t(
        'Berhenti di 2NF karena semua kolom "sudah bergantung pada kunci".',
        'Stopping at 2NF because every column "already depends on the key".',
      ),
      why: t(
        'Kaprodi memang bisa dicari dari NIM, sehingga ketergantungan transitif NIM → Prodi → Kaprodi tidak terlihat sebagai masalah.',
        'Kaprodi can indeed be found from NIM, so the transitive dependency NIM → Prodi → Kaprodi does not look like a problem.',
      ),
      fix: t(
        'Untuk setiap kolom bukan kunci, tanyakan: apakah ia ditentukan oleh kolom bukan kunci lain? Bila ya, pindahkan ke tabel dengan penentu itu sebagai kunci.',
        'For each non-key column, ask: is it determined by another non-key column? If so, move it into a table keyed by that determinant.',
      ),
    },
    {
      id: 'fd-from-sample',
      mistake: t(
        'Menyimpulkan FD dari data contoh, misalnya "Nilai → KodeMK" karena kebetulan semua nilai A milik mata kuliah tertentu.',
        'Inferring an FD from sample data, for example "Nilai → KodeMK" because every A happens to belong to certain courses.',
      ),
      why: t(
        'Data contoh yang kecil sering memperlihatkan pola kebetulan.',
        'Small sample data often shows accidental patterns.',
      ),
      fix: t(
        'Ambil FD dari aturan bisnis: "satu NIM hanya untuk satu mahasiswa", "satu prodi punya satu kaprodi". Data hanya dipakai untuk membantah, bukan membuktikan.',
        'Take FDs from business rules: "one NIM belongs to one student", "one program has one head". Data is only used to disprove, not to prove.',
      ),
    },
  ],
  challenges: [
    {
      id: 'd03-ch-spot-spurious',
      kind: 'concept',
      difficulty: 'intermediate',
      presetId: 'spurious-join',
      title: t('Temukan baris palsu', 'Find the fake rows'),
      scenario: t(
        'Seorang teman ingin menghemat kolom dan memecah KRS menjadi KRS_Bad1(NIM, Nilai) dan KRS_Bad2(KodeMK, Nilai). Ia yakin datanya aman karena "semua kolom masih ada".',
        'A friend wants to save columns and splits KRS into KRS_Bad1(NIM, Nilai) and KRS_Bad2(KodeMK, Nilai). They are sure the data is safe because "every column is still there".',
      ),
      prediction: t(
        'KRS_Bad1 berisi (101, A) dan (102, A); KRS_Bad2 berisi (IF101, A) dan (IF102, A). Bila keduanya di-join pada Nilai, berapa baris hasilnya?',
        'KRS_Bad1 holds (101, A) and (102, A); KRS_Bad2 holds (IF101, A) and (IF102, A). If they are joined on Nilai, how many rows come out?',
      ),
      mission: t(
        'Buka preset dekomposisi buruk, bandingkan hasil join dengan jumlah baris yang Anda prediksi, dan pastikan simulator menandai dekomposisi ini sebagai lossy.',
        'Open the bad-decomposition preset, compare the join result with your predicted row count, and confirm the simulator marks this decomposition as lossy.',
      ),
      hints: [
        t(
          'Join pada Nilai memasangkan setiap baris kiri dengan setiap baris kanan yang nilainya sama.',
          'A join on Nilai pairs every left row with every right row that has the same grade.',
        ),
        t(
          'Kedua baris kiri bernilai A dan kedua baris kanan bernilai A, jadi setiap pasangan cocok.',
          'Both left rows have grade A and both right rows have grade A, so every pair matches.',
        ),
        t(
          'Hasilnya 2 × 2 = 4 baris. Tetap di tahap spurious; status lossless harus "tidak".',
          'The result is 2 × 2 = 4 rows. Stay on the spurious stage; the lossless status should read "no".',
        ),
      ],
      acceptance: t(
        'Tahap saat ini adalah spurious dan dekomposisinya tercatat tidak lossless.',
        'The current stage is spurious and the decomposition is recorded as not lossless.',
      ),
      discussion: t(
        'Jawaban prediksi: 4 baris. Join menghasilkan, misalnya, (102, IF102, A), padahal tidak ada bukti mahasiswa 102 pernah mengambil IF102. Masalahnya, kolom bersama Nilai bukan kunci di tabel mana pun, sehingga ia tidak bisa menyambungkan baris yang tepat. Bandingkan dengan skema 3NF: KRS menyimpan NIM dan KodeMK bersama, dan tabel lain disambungkan lewat kunci.',
        'Prediction answer: 4 rows. The join produces, for example, (102, IF102, A), although nothing shows student 102 ever took IF102. The problem is that the shared column Nilai is not a key in either table, so it cannot connect the right rows. Compare the 3NF schema: KRS keeps NIM and KodeMK together, and the other tables connect through keys.',
      ),
    },
    {
      id: 'd03-ch-reach-3nf',
      kind: 'application',
      difficulty: 'beginner',
      presetId: 'krs-normal-forms',
      title: t('Bawa KRS ke 3NF', 'Bring KRS to 3NF'),
      scenario: t(
        'Bagian akademik mengeluh: setiap kali kaprodi berganti, puluhan baris KRS harus diubah dan selalu ada yang terlewat. Mereka meminta skema yang menyimpan setiap fakta satu kali.',
        'The academic office complains: every time a head of program changes, dozens of KRS rows must be edited and some are always missed. They ask for a schema that stores each fact once.',
      ),
      mission: t(
        'Mulai dari tabel mentah dan naikkan tahapnya sampai tidak ada pelanggaran tersisa, sementara join kembali tetap menghasilkan 4 baris asli.',
        'Start from the raw table and raise the stage until no violations remain, while joining back still gives the 4 original rows.',
      ),
      hints: [
        t(
          'Mulai dari 1NF: satu nilai per sel. Lalu periksa ketergantungan parsial.',
          'Start with 1NF: one value per cell. Then look for partial dependencies.',
        ),
        t(
          'Di 2NF masih ada satu pelanggaran. Kolom mana yang bergantung pada Prodi, bukan pada NIM?',
          'At 2NF one violation remains. Which column depends on Prodi rather than on NIM?',
        ),
        t(
          'Pilih tahap 3NF: empat tabel Mahasiswa, Prodi, MataKuliah, dan KRS, tanpa pelanggaran.',
          'Choose the 3NF stage: four tables Mahasiswa, Prodi, MataKuliah and KRS, with no violations.',
        ),
      ],
      acceptance: t(
        'Tahap 3NF, daftar pelanggaran kosong, dekomposisi lossless, dan join kembali menghasilkan 4 baris.',
        'Stage 3NF, an empty violation list, a lossless decomposition, and a join back of 4 rows.',
      ),
      discussion: t(
        'Di 3NF, mengganti kaprodi IF cukup mengubah satu baris di tabel Prodi. Prodi baru juga bisa dicatat sebelum punya mahasiswa, dan menghapus mahasiswa terakhir tidak menghapus data kaprodi. Biayanya: laporan "nama mahasiswa beserta kaprodinya" kini butuh JOIN Mahasiswa dengan Prodi.',
        'In 3NF, changing the head of IF means editing one row in the Prodi table. A new program can also be recorded before it has students, and deleting the last student no longer deletes the head’s data. The cost: a report of "student name with their head of program" now needs a JOIN of Mahasiswa and Prodi.',
      ),
    },
  ],
  quiz: [
    {
      id: 'd03-q1-partial-dependency',
      prompt: t(
        'Tabel KRS_Flat punya kunci {NIM, KodeMK} dan kolom Nama, NamaMK, Nilai. Kolom mana yang hanya bergantung penuh pada seluruh kunci?',
        'Table KRS_Flat has key {NIM, KodeMK} and columns Nama, NamaMK, Nilai. Which column depends fully on the whole key?',
      ),
      options: [
        {
          id: 'a',
          text: t('Nama', 'Nama'),
          feedback: t('Nama cukup ditentukan oleh NIM saja. Itu ketergantungan parsial.', 'Nama is determined by NIM alone. That is a partial dependency.'),
        },
        {
          id: 'b',
          text: t('NamaMK', 'NamaMK'),
          feedback: t('NamaMK cukup ditentukan oleh KodeMK saja.', 'NamaMK is determined by KodeMK alone.'),
        },
        {
          id: 'c',
          text: t('Nilai', 'Nilai'),
          feedback: t(
            'Benar. Nilai butuh NIM dan KodeMK sekaligus: nilai siapa, untuk mata kuliah apa.',
            'Correct. Nilai needs both NIM and KodeMK: whose grade, for which course.',
          ),
        },
        {
          id: 'd',
          text: t('Ketiganya', 'All three'),
          feedback: t('Dua di antaranya bergantung pada sebagian kunci saja.', 'Two of them depend on only part of the key.'),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Ketergantungan parsial terjadi bila kolom bergantung pada sebagian kunci gabungan. NIM → Nama dan KodeMK → NamaMK adalah parsial, sehingga 2NF memindahkan keduanya ke tabel Mahasiswa dan MataKuliah. Hanya {NIM, KodeMK} → Nilai yang tetap di tabel KRS.',
        'A partial dependency happens when a column depends on part of a composite key. NIM → Nama and KodeMK → NamaMK are partial, so 2NF moves them to the Mahasiswa and MataKuliah tables. Only {NIM, KodeMK} → Nilai stays in KRS.',
      ),
    },
    {
      id: 'd03-q2-transitive',
      prompt: t(
        'Tabel Mahasiswa(NIM, Nama, Prodi, Kaprodi) sudah 2NF. Mengapa ia belum 3NF?',
        'Table Mahasiswa(NIM, Nama, Prodi, Kaprodi) is already in 2NF. Why is it not yet in 3NF?',
      ),
      options: [
        {
          id: 'a',
          text: t('Kuncinya hanya satu kolom.', 'Its key is a single column.'),
          feedback: t('Kunci satu kolom justru membuat ketergantungan parsial mustahil.', 'A single-column key actually makes partial dependencies impossible.'),
        },
        {
          id: 'b',
          text: t('Kaprodi ditentukan oleh Prodi, yang bukan kunci.', 'Kaprodi is determined by Prodi, which is not a key.'),
          feedback: t(
            'Benar. NIM → Prodi → Kaprodi adalah ketergantungan transitif.',
            'Correct. NIM → Prodi → Kaprodi is a transitive dependency.',
          ),
        },
        {
          id: 'c',
          text: t('Nama bisa sama untuk dua mahasiswa.', 'Two students can share a name.'),
          feedback: t('Itu wajar dan tidak melanggar bentuk normal mana pun.', 'That is normal and breaks no normal form.'),
        },
        {
          id: 'd',
          text: t('Ada sel yang berisi daftar mata kuliah.', 'A cell holds a list of courses.'),
          feedback: t('Itu masalah 1NF, dan tabel ini tidak memilikinya.', 'That is a 1NF problem, and this table does not have it.'),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        '3NF melarang kolom bukan kunci bergantung pada kolom bukan kunci lain. Karena Prodi → Kaprodi, nama kaprodi berulang untuk setiap mahasiswa prodi itu. Solusinya tabel Prodi(Prodi, Kaprodi), dan Mahasiswa hanya menyimpan Prodi sebagai rujukan.',
        '3NF forbids a non-key column from depending on another non-key column. Because Prodi → Kaprodi, the head’s name repeats for every student of that program. The fix is a table Prodi(Prodi, Kaprodi), with Mahasiswa keeping only Prodi as a reference.',
      ),
    },
    {
      id: 'd03-q3-lossy-join',
      prompt: t(
        'Dua tabel hasil pecahan hanya berbagi kolom Nilai, dan Nilai bukan kunci di keduanya. Apa yang terjadi saat keduanya di-join kembali?',
        'Two decomposed tables share only the Nilai column, and Nilai is a key in neither. What happens when they are joined back?',
      ),
      options: [
        {
          id: 'a',
          text: t('Beberapa baris asli hilang.', 'Some original rows disappear.'),
          feedback: t(
            'Join pada kolom bersama tidak membuang baris yang cocok. Masalahnya justru kebalikannya.',
            'A join on the shared column does not drop matching rows. The problem is the opposite.',
          ),
        },
        {
          id: 'b',
          text: t('Hasilnya persis sama dengan tabel asli.', 'The result is exactly the original table.'),
          feedback: t('Itu hanya terjamin bila kolom bersama menjadi kunci di salah satu tabel.', 'That is only guaranteed when the shared column is a key in one of the tables.'),
        },
        {
          id: 'c',
          text: t('Muncul baris yang tidak pernah ada di data asli.', 'Rows appear that never existed in the original data.'),
          feedback: t(
            'Benar. Itulah spurious tuple; dekomposisinya lossy.',
            'Correct. Those are spurious tuples; the decomposition is lossy.',
          ),
        },
        {
          id: 'd',
          text: t('Basis data menolak join karena tidak ada kunci asing.', 'The database refuses the join because there is no foreign key.'),
          feedback: t('JOIN tidak membutuhkan kunci asing; ia hanya membandingkan nilai kolom.', 'JOIN does not need a foreign key; it only compares column values.'),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Join memasangkan setiap baris yang nilainya cocok. Bila kolom bersama bukan kunci, satu nilai cocok dengan banyak baris di kedua sisi dan menghasilkan kombinasi yang tidak pernah ada. "Lossy" di sini berarti informasi tentang pasangan mana yang benar hilang, walaupun jumlah barisnya bertambah.',
        'A join pairs every row whose values match. If the shared column is not a key, one value matches many rows on both sides and produces combinations that never existed. "Lossy" here means the information about which pairs are true is lost, even though the row count grows.',
      ),
    },
    {
      id: 'd03-q4-anomaly',
      prompt: t(
        'Di tabel KRS datar, Prodi SI hanya punya satu mahasiswa, Citra. Bila baris Citra dihapus, apa yang ikut hilang?',
        'In the flat KRS table, the SI program has only one student, Citra. If Citra’s row is deleted, what else disappears?',
      ),
      options: [
        {
          id: 'a',
          text: t('Tidak ada, hanya data Citra.', 'Nothing, only Citra’s data.'),
          feedback: t('Data lain yang hanya tersimpan di baris itu ikut terhapus.', 'Other data stored only in that row is deleted too.'),
        },
        {
          id: 'b',
          text: t('Fakta bahwa kaprodi SI adalah Dr. Sari.', 'The fact that the head of SI is Dr. Sari.'),
          feedback: t(
            'Benar. Itu anomali delete, yang dicegah dengan tabel Prodi tersendiri.',
            'Correct. That is a delete anomaly, prevented by a separate Prodi table.',
          ),
        },
        {
          id: 'c',
          text: t('Semua nilai mata kuliah IF102.', 'Every grade for course IF102.'),
          feedback: t('Ani juga mengambil IF102, jadi nilainya tetap ada di baris lain.', 'Ani also takes IF102, so that grade remains in another row.'),
        },
        {
          id: 'd',
          text: t('Seluruh tabel ikut kosong.', 'The whole table becomes empty.'),
          feedback: t('DELETE dengan WHERE hanya menghapus baris yang cocok.', 'A DELETE with WHERE only removes the matching rows.'),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Bila satu fakta (kaprodi SI) hanya tersimpan bersama fakta lain (KRS Citra), menghapus yang satu ikut menghapus yang lain. Ini anomali delete. Di skema 3NF, Prodi(SI, Dr. Sari) disimpan di tabelnya sendiri dan tetap ada walaupun prodi itu sedang tidak punya mahasiswa.',
        'When one fact (the head of SI) is stored only together with another (Citra’s enrolment), deleting one deletes the other. This is a delete anomaly. In the 3NF schema, Prodi(SI, Dr. Sari) lives in its own table and remains even when the program has no students.',
      ),
    },
  ],
  glossary: [
    {
      id: 'functional-dependency',
      term: t('Ketergantungan fungsional (FD)', 'Functional dependency (FD)'),
      definition: t(
        'Aturan X → Y: dua baris dengan nilai X yang sama pasti punya nilai Y yang sama.',
        'A rule X → Y: two rows with the same X value must have the same Y value.',
      ),
    },
    {
      id: 'transitive-dependency',
      term: t('Ketergantungan transitif', 'Transitive dependency'),
      definition: t(
        'Kolom bukan kunci yang ditentukan oleh kolom bukan kunci lain, seperti NIM → Prodi → Kaprodi.',
        'A non-key column determined by another non-key column, as in NIM → Prodi → Kaprodi.',
      ),
    },
    {
      id: 'lossless-decomposition',
      term: t('Dekomposisi lossless', 'Lossless decomposition'),
      definition: t(
        'Pemecahan tabel yang bila di-join kembali menghasilkan tepat tabel asli, tanpa baris hilang atau baris palsu.',
        'A table split that, when joined back, gives exactly the original table, with no missing or fake rows.',
      ),
    },
    {
      id: 'spurious-tuple',
      term: t('Spurious tuple', 'Spurious tuple'),
      definition: t(
        'Baris palsu yang muncul saat join dekomposisi lossy; tidak pernah ada di data asli.',
        'A fake row produced by joining a lossy decomposition; it never existed in the original data.',
      ),
    },
  ],
  sources: [
    {
      id: 'codd-1970', title: 'Codd, E. F. (1970). A Relational Model of Data for Large Shared Data Banks. Communications of the ACM 13(6)',
      url: 'https://doi.org/10.1145/362384.362685', accessedOn: ACCESSED_ON,
    },
    {
      id: 'dsc7', title: 'Silberschatz, Korth & Sudarshan, Database System Concepts (Ch. 7 Relational Database Design)',
      url: 'https://www.db-book.com/', version: '7th edition, McGraw-Hill 2019', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'FDs: NIM → Nama, Prodi;  Prodi → Kaprodi;  KodeMK → NamaMK, SKS;  {NIM, KodeMK} → Nilai',
    '1NF: KRS_Flat(NIM, Nama, Prodi, Kaprodi, KodeMK, NamaMK, SKS, Nilai)   -- one value per cell',
    '2NF: Mahasiswa(NIM, Nama, Prodi, Kaprodi) | MataKuliah(KodeMK, NamaMK, SKS) | KRS(NIM, KodeMK, Nilai)',
    '3NF: Mahasiswa(NIM, Nama, Prodi) | Prodi(Prodi, Kaprodi) | MataKuliah(KodeMK, NamaMK, SKS) | KRS(NIM, KodeMK, Nilai)',
    'lossless check: the shared column of every split must be a key of one side',
  ],
  messages,
};
