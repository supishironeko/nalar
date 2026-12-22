import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the D01 simulator may emit. Error keys are also used as step explanations. */
export const D01_MESSAGE_KEYS = [
  'd01.preset.campusSeed.title', 'd01.preset.campusSeed.desc',
  'd01.preset.nullAggregate.title', 'd01.preset.nullAggregate.desc',
  'd01.act.execute',
  'd01.exp.executed',
  'd01.pred.nullCount',
  'd01.err.limitReason', 'd01.err.invalidQuery', 'd01.err.forbiddenSql', 'd01.err.tableNotFound',
  'd01.grade.pass', 'd01.grade.fail',
] as const;

export type D01MessageKey = (typeof D01_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const D01_MESSAGE_PARAMS: Partial<Record<D01MessageKey, readonly string[]>> = {
  'd01.exp.executed': ['rows', 'affected'],
};

const messages: Record<D01MessageKey, LocalizedText> = {
  'd01.preset.campusSeed.title': t('Data kampus contoh', 'Sample campus data'),
  'd01.preset.campusSeed.desc': t(
    'Tabel mahasiswa(nim, nama, prodi, angkatan) berisi 5 baris dan tabel krs(nim, kode_mk, nilai) berisi 4 baris, satu di antaranya bernilai NULL. Semua nama dan nomor fiktif.',
    'Table mahasiswa(nim, nama, prodi, angkatan) holds 5 rows and table krs(nim, kode_mk, nilai) holds 4 rows, one of them with a NULL grade. All names and numbers are fictional.',
  ),
  'd01.preset.nullAggregate.title': t('NULL dan fungsi agregat', 'NULL and aggregate functions'),
  'd01.preset.nullAggregate.desc': t(
    'Data yang sama, dengan kueri awal SELECT COUNT(*), COUNT(nilai), AVG(nilai) FROM krs. Satu nilai belum diisi (NULL). Apakah ia ikut dihitung?',
    'The same data, with the starting query SELECT COUNT(*), COUNT(nilai), AVG(nilai) FROM krs. One grade has not been entered yet (NULL). Does it get counted?',
  ),
  'd01.act.execute': t('Jalankan kueri', 'Run query'),
  'd01.exp.executed': t(
    'Kueri berhasil. Hasil berisi {rows} baris, dan {affected} baris tabel diubah. SELECT tidak pernah mengubah tabel; INSERT, UPDATE, dan DELETE mengubahnya.',
    'The query succeeded. The result holds {rows} rows, and {affected} table rows were changed. SELECT never changes a table; INSERT, UPDATE and DELETE do.',
  ),
  'd01.pred.nullCount': t(
    'Sebelum melihat hasil, tebak berapa baris yang akan muncul. Bila kueri memakai kolom nilai, tebak juga apakah baris dengan nilai NULL ikut dihitung.',
    'Before seeing the result, guess how many rows will appear. If the query uses the nilai column, also guess whether the row with a NULL grade is counted.',
  ),
  'd01.err.limitReason': t(
    'Kueri paling panjang 500 karakter dan tabel paling banyak 50 baris. Batas ini menjaga lab tetap cepat dan aman di browser.',
    'Queries are at most 500 characters and tables at most 50 rows. These limits keep the lab fast and safe in the browser.',
  ),
  'd01.err.invalidQuery': t(
    'Kueri kosong atau tidak dikenali oleh lab ini. Lab mendukung SELECT dari satu tabel (dengan WHERE, GROUP BY, ORDER BY), INSERT satu baris, UPDATE satu kolom, dan DELETE. Periksa ejaan dan tanda kurung.',
    'The query is empty or not recognised by this lab. The lab supports SELECT from one table (with WHERE, GROUP BY, ORDER BY), single-row INSERT, single-column UPDATE and DELETE. Check the spelling and parentheses.',
  ),
  'd01.err.forbiddenSql': t(
    'Perintah ini ditolak sebelum dijalankan. ATTACH, DETACH, PRAGMA, load_extension, VACUUM, CREATE TRIGGER, dan DROP DATABASE bisa menyentuh hal di luar data latihan, jadi lab memblokirnya.',
    'This command was refused before running. ATTACH, DETACH, PRAGMA, load_extension, VACUUM, CREATE TRIGGER and DROP DATABASE can reach beyond the practice data, so the lab blocks them.',
  ),
  'd01.err.tableNotFound': t(
    'Tabel itu tidak ada. Lab ini hanya punya tabel mahasiswa dan krs.',
    'That table does not exist. This lab only has the tables mahasiswa and krs.',
  ),
  'd01.grade.pass': t(
    'Berhasil. Hasil kueri atau isi tabel sesuai dengan target tantangan.',
    'Well done. The query result or table contents match the challenge target.',
  ),
  'd01.grade.fail': t(
    'Belum sesuai. Periksa kueri terakhir dan hasilnya terhadap target, lalu coba lagi.',
    'Not yet. Check the last query and its result against the target, then try again.',
  ),
};

export const D01_CONTENT: ModuleContent = {
  moduleId: 'D01',
  contentVersion: 1,
  summary: t(
    'SQL adalah bahasa untuk bertanya dan mengubah data di basis data relasional. Di lab ini Anda menulis kueri SELECT, GROUP BY, INSERT, UPDATE, dan DELETE pada data kampus fiktif, dan melihat bagaimana NULL memengaruhi fungsi agregat seperti COUNT dan AVG.',
    'SQL is the language for asking questions about, and changing, data in a relational database. In this lab you write SELECT, GROUP BY, INSERT, UPDATE and DELETE queries on fictional campus data, and see how NULL affects aggregate functions such as COUNT and AVG.',
  ),
  objectives: [
    t(
      'Menulis SELECT dengan WHERE, ORDER BY, dan GROUP BY untuk menjawab pertanyaan sederhana tentang data.',
      'Write SELECT with WHERE, ORDER BY and GROUP BY to answer simple questions about data.',
    ),
    t(
      'Menjelaskan beda COUNT(*) dan COUNT(kolom), serta bagaimana AVG mengabaikan NULL.',
      'Explain the difference between COUNT(*) and COUNT(column), and how AVG ignores NULL.',
    ),
    t(
      'Mengubah data dengan UPDATE dan DELETE secara aman, dengan WHERE yang menyaring tepat baris yang dimaksud.',
      'Change data safely with UPDATE and DELETE, using a WHERE that targets exactly the intended rows.',
    ),
  ],
  analogy: {
    text: t(
      'Bayangkan bagian akademik menyimpan data di lemari arsip dengan laci berlabel "mahasiswa" dan "krs". SELECT seperti meminta petugas, "Tolong ambilkan kartu semua mahasiswa prodi IF, urutkan berdasarkan NIM." GROUP BY seperti meminta petugas menumpuk kartu per prodi lalu menghitung setiap tumpukan. UPDATE seperti menghapus dan menulis ulang satu isian di kartu tertentu.',
      'Picture the academic office keeping records in a filing cabinet with drawers labelled "mahasiswa" and "krs". SELECT is like asking the clerk, "Please fetch the cards of every IF student, sorted by student ID." GROUP BY is like asking the clerk to stack the cards by study program and count each stack. UPDATE is like erasing and rewriting one field on a particular card.',
    ),
    limits: t(
      'Analogi ini berhenti berlaku di beberapa titik. Petugas bisa menebak maksud Anda, sedangkan SQL melakukan persis apa yang tertulis: UPDATE tanpa WHERE mengubah semua kartu. Kartu dengan isian kosong mungkin dianggap "0" oleh petugas, sedangkan NULL di SQL berarti tidak diketahui dan diabaikan oleh AVG. Basis data nyata juga memakai indeks dan transaksi, bukan membalik kartu satu per satu.',
      'The analogy breaks down in places. A clerk can guess what you meant, while SQL does exactly what is written: an UPDATE without WHERE changes every card. A clerk might treat a blank field as "0", while NULL in SQL means unknown and is ignored by AVG. Real databases also use indexes and transactions, not flipping cards one by one.',
    ),
  },
  example: t(
    'SELECT prodi, COUNT(*) FROM mahasiswa GROUP BY prodi ORDER BY prodi menghasilkan dua baris: (IF, 3) dan (SI, 2). SELECT COUNT(*), COUNT(nilai), AVG(nilai) FROM krs menghasilkan 4, 3, dan 81.6667: COUNT(*) menghitung semua baris, COUNT(nilai) melewati baris NULL, dan AVG = (85 + 70 + 90) / 3 = 245 / 3. UPDATE mahasiswa SET prodi = \'TI\' WHERE nim = 105 mengubah tepat 1 baris.',
    'SELECT prodi, COUNT(*) FROM mahasiswa GROUP BY prodi ORDER BY prodi returns two rows: (IF, 3) and (SI, 2). SELECT COUNT(*), COUNT(nilai), AVG(nilai) FROM krs returns 4, 3 and 81.6667: COUNT(*) counts every row, COUNT(nilai) skips the NULL row, and AVG = (85 + 70 + 90) / 3 = 245 / 3. UPDATE mahasiswa SET prodi = \'TI\' WHERE nim = 105 changes exactly 1 row.',
  ),
  modelLimits: [
    t(
      'Lab ini menjalankan evaluator SQL kecil di browser, bukan SQLite lengkap. Yang didukung: SELECT dari satu tabel dengan WHERE (kondisi digabung AND), GROUP BY satu kolom, ORDER BY satu kolom; fungsi COUNT, SUM, AVG, MIN, MAX; INSERT satu baris; UPDATE satu kolom; DELETE. JOIN, OR, subkueri, HAVING, dan alias tidak didukung.',
      'This lab runs a small SQL evaluator in the browser, not full SQLite. Supported: SELECT from one table with WHERE (conditions joined by AND), GROUP BY one column, ORDER BY one column; the functions COUNT, SUM, AVG, MIN, MAX; single-row INSERT; single-column UPDATE; DELETE. JOIN, OR, subqueries, HAVING and aliases are not supported.',
    ),
    t(
      'NULL mengikuti aturan SQL untuk kasus yang didukung: perbandingan dengan NULL tidak pernah benar, IS NULL dan IS NOT NULL dipakai untuk mencarinya, dan fungsi agregat selain COUNT(*) mengabaikan NULL. Hasil AVG dibulatkan ke 4 angka desimal.',
      'NULL follows SQL rules for the supported cases: a comparison with NULL is never true, IS NULL and IS NOT NULL are used to find it, and every aggregate except COUNT(*) ignores NULL. AVG results are rounded to 4 decimal places.',
    ),
    t(
      'Data adalah sandbox di memori. Perubahan tidak disimpan ke server, dan memulai ulang preset mengembalikan data contoh. Perintah berbahaya (ATTACH, DETACH, PRAGMA, load_extension, VACUUM, CREATE TRIGGER, DROP DATABASE) ditolak sebelum dijalankan; penolakan ini adalah aturan lab, bukan fitur bawaan SQL.',
      'The data is an in-memory sandbox. Changes are not saved to a server, and restarting the preset restores the sample data. Dangerous commands (ATTACH, DETACH, PRAGMA, load_extension, VACUUM, CREATE TRIGGER, DROP DATABASE) are refused before running; this refusal is a lab rule, not a built-in SQL feature.',
    ),
    t(
      'Dialek basis data nyata berbeda-beda (SQLite, PostgreSQL, MySQL), misalnya dalam tipe data dan urutan NULL saat ORDER BY. Lab ini menaruh NULL di akhir urutan naik.',
      'Real database dialects differ (SQLite, PostgreSQL, MySQL), for example in data types and where NULL sorts under ORDER BY. This lab puts NULL at the end of an ascending sort.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'campus-seed',
      title: t('Demo terpandu: menghitung mahasiswa per prodi', 'Guided demo: counting students per program'),
      body: t(
        'Kueri demo: SELECT prodi, COUNT(*) FROM mahasiswa GROUP BY prodi ORDER BY prodi\n\nBaca kueri ini dari klausa yang dijalankan lebih dulu:\n1. FROM mahasiswa: ambil kelima baris tabel mahasiswa.\n2. GROUP BY prodi: kelompokkan baris berdasarkan prodi. Ada dua kelompok: IF (Ani, Budi, Eka) dan SI (Citra, Dedi).\n3. SELECT prodi, COUNT(*): untuk setiap kelompok, tampilkan nama prodi dan jumlah barisnya.\n4. ORDER BY prodi: urutkan hasilnya.\n\nHasilnya (IF, 3) dan (SI, 2). Perhatikan bahwa hasil GROUP BY punya satu baris per kelompok, bukan satu baris per mahasiswa.',
        'Demo query: SELECT prodi, COUNT(*) FROM mahasiswa GROUP BY prodi ORDER BY prodi\n\nRead the query in the order its clauses run:\n1. FROM mahasiswa: take all five rows of the mahasiswa table.\n2. GROUP BY prodi: group the rows by study program. There are two groups: IF (Ani, Budi, Eka) and SI (Citra, Dedi).\n3. SELECT prodi, COUNT(*): for each group, show the program name and its row count.\n4. ORDER BY prodi: sort the result.\n\nThe result is (IF, 3) and (SI, 2). Notice that a GROUP BY result has one row per group, not one row per student.',
      ),
    },
    {
      id: 'select-where',
      presetId: 'campus-seed',
      title: t('SELECT dan WHERE', 'SELECT and WHERE'),
      body: t(
        'SELECT memilih kolom, WHERE memilih baris.\n\n- SELECT nama, angkatan FROM mahasiswa: semua baris, dua kolom.\n- SELECT nama FROM mahasiswa WHERE angkatan = 2024: hanya baris yang angkatannya 2024, yaitu Ani, Citra, dan Dedi.\n- SELECT COUNT(*) FROM mahasiswa WHERE angkatan = 2024: satu baris berisi 3.\n- WHERE prodi = \'IF\' AND angkatan = 2024: kedua syarat harus benar, jadi hanya Ani.\n\nTeks ditulis dalam tanda kutip tunggal (\'IF\'), angka tanpa kutip. Urutan baris hasil tanpa ORDER BY tidak dijamin oleh SQL, jadi tambahkan ORDER BY bila urutan penting.',
        'SELECT picks columns, WHERE picks rows.\n\n- SELECT nama, angkatan FROM mahasiswa: every row, two columns.\n- SELECT nama FROM mahasiswa WHERE angkatan = 2024: only rows from the 2024 cohort, namely Ani, Citra and Dedi.\n- SELECT COUNT(*) FROM mahasiswa WHERE angkatan = 2024: one row holding 3.\n- WHERE prodi = \'IF\' AND angkatan = 2024: both conditions must be true, so only Ani.\n\nText goes in single quotes (\'IF\'), numbers without quotes. SQL does not guarantee result row order without ORDER BY, so add ORDER BY when order matters.',
      ),
    },
    {
      id: 'null-aggregates',
      presetId: 'null-aggregate',
      title: t('NULL dan fungsi agregat', 'NULL and aggregate functions'),
      body: t(
        'Tabel krs punya 4 baris, dan nilai mata kuliah IF102 milik NIM 101 masih NULL (belum diisi).\n\nSELECT COUNT(*), COUNT(nilai), AVG(nilai) FROM krs menghasilkan:\n- COUNT(*) = 4: menghitung baris, apa pun isinya.\n- COUNT(nilai) = 3: menghitung nilai yang tidak NULL.\n- AVG(nilai) = 81.6667: (85 + 70 + 90) / 3. Baris NULL tidak ikut dijumlah dan tidak ikut membagi.\n\nBila NULL dianggap 0, rata-ratanya menjadi 245 / 4 = 61.25, angka yang sangat berbeda dan salah, karena nilai itu belum diketahui, bukan nol.\n\nUntuk mencari baris yang nilainya kosong, pakai WHERE nilai IS NULL. WHERE nilai = NULL tidak pernah mengembalikan baris, karena perbandingan apa pun dengan NULL tidak bernilai benar.',
        'The krs table has 4 rows, and the IF102 grade for student 101 is still NULL (not entered yet).\n\nSELECT COUNT(*), COUNT(nilai), AVG(nilai) FROM krs returns:\n- COUNT(*) = 4: counts rows, whatever they contain.\n- COUNT(nilai) = 3: counts grades that are not NULL.\n- AVG(nilai) = 81.6667: (85 + 70 + 90) / 3. The NULL row is left out of both the sum and the divisor.\n\nIf NULL were treated as 0, the average would be 245 / 4 = 61.25, a very different and wrong number, because that grade is unknown, not zero.\n\nTo find rows with a missing grade, use WHERE nilai IS NULL. WHERE nilai = NULL never returns a row, because any comparison with NULL is not true.',
      ),
    },
    {
      id: 'changing-data',
      presetId: 'campus-seed',
      title: t('INSERT, UPDATE, dan DELETE', 'INSERT, UPDATE and DELETE'),
      body: t(
        'Tiga perintah mengubah isi tabel:\n\n- INSERT INTO mahasiswa (nim, nama, prodi, angkatan) VALUES (106, \'Fajar\', \'SI\', 2025) menambah satu baris.\n- UPDATE mahasiswa SET prodi = \'TI\' WHERE nim = 105 mengubah kolom prodi pada baris yang cocok.\n- DELETE FROM krs WHERE nilai IS NULL menghapus baris yang cocok.\n\nWHERE adalah pengaman. UPDATE mahasiswa SET prodi = \'TI\' tanpa WHERE mengubah kelima baris. DELETE FROM mahasiswa tanpa WHERE menghapus semuanya. Kebiasaan yang baik: jalankan dulu SELECT dengan WHERE yang sama untuk melihat baris mana yang akan terkena, baru jalankan UPDATE atau DELETE.\n\nPenjelasan setiap kueri menampilkan jumlah baris yang diubah. Untuk UPDATE di atas, angkanya harus 1.',
        'Three commands change a table’s contents:\n\n- INSERT INTO mahasiswa (nim, nama, prodi, angkatan) VALUES (106, \'Fajar\', \'SI\', 2025) adds one row.\n- UPDATE mahasiswa SET prodi = \'TI\' WHERE nim = 105 changes the prodi column in the matching row.\n- DELETE FROM krs WHERE nilai IS NULL removes the matching rows.\n\nWHERE is the safety catch. UPDATE mahasiswa SET prodi = \'TI\' without WHERE changes all five rows. DELETE FROM mahasiswa without WHERE removes everything. A good habit: first run a SELECT with the same WHERE to see which rows will be affected, then run the UPDATE or DELETE.\n\nEach query’s explanation shows how many rows were changed. For the UPDATE above, that number must be 1.',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'update-without-where',
      mistake: t(
        'Menjalankan UPDATE atau DELETE tanpa WHERE.',
        'Running UPDATE or DELETE without WHERE.',
      ),
      why: t(
        'Saat menulis, kita memikirkan satu baris yang ingin diubah, sehingga lupa bahwa SQL berlaku untuk semua baris yang cocok, dan tanpa WHERE semua baris cocok.',
        'While writing, we think of the one row we want to change, and forget that SQL applies to every matching row, and with no WHERE every row matches.',
      ),
      fix: t(
        'Tulis WHERE lebih dulu, uji dengan SELECT, lalu periksa jumlah baris yang diubah setelah perintah dijalankan.',
        'Write the WHERE first, test it with a SELECT, then check the number of changed rows after running the command.',
      ),
    },
    {
      id: 'null-as-zero',
      mistake: t(
        'Menganggap NULL sama dengan 0 saat menghitung rata-rata atau jumlah.',
        'Treating NULL as 0 when computing an average or a total.',
      ),
      why: t(
        'Di spreadsheet, sel kosong sering dihitung sebagai 0.',
        'In spreadsheets, an empty cell is often counted as 0.',
      ),
      fix: t(
        'Ingat bahwa NULL berarti tidak diketahui. AVG dan SUM melewatinya. Bila Anda memang ingin menganggapnya 0, nyatakan secara eksplisit, misalnya dengan COALESCE(nilai, 0) di basis data yang mendukungnya.',
        'Remember that NULL means unknown. AVG and SUM skip it. If you really want to treat it as 0, say so explicitly, for example with COALESCE(nilai, 0) in a database that supports it.',
      ),
    },
    {
      id: 'equals-null',
      mistake: t(
        'Menulis WHERE nilai = NULL untuk mencari data yang kosong.',
        'Writing WHERE nilai = NULL to find missing data.',
      ),
      why: t(
        'Di banyak bahasa pemrograman, x == null adalah cara biasa memeriksa nilai kosong.',
        'In many programming languages, x == null is the usual way to check for a missing value.',
      ),
      fix: t(
        'Pakai WHERE nilai IS NULL. Perbandingan dengan = terhadap NULL tidak pernah bernilai benar, sehingga kueri itu selalu kosong.',
        'Use WHERE nilai IS NULL. Comparing with = against NULL is never true, so that query is always empty.',
      ),
    },
  ],
  challenges: [
    {
      id: 'd01-ch-group-by',
      kind: 'concept',
      difficulty: 'beginner',
      presetId: 'campus-seed',
      title: t('Berapa mahasiswa per prodi?', 'How many students per program?'),
      scenario: t(
        'Kaprodi meminta rekap jumlah mahasiswa untuk setiap program studi. Seorang teman menulis SELECT COUNT(*) FROM mahasiswa dan mendapat 5, tetapi Kaprodi butuh angka terpisah per prodi.',
        'The head of department asks for a count of students per study program. A friend writes SELECT COUNT(*) FROM mahasiswa and gets 5, but the department head needs a separate number for each program.',
      ),
      prediction: t(
        'Bila hasilnya dikelompokkan per prodi, ada berapa baris hasil dan berapa angka di setiap baris?',
        'If the result is grouped by program, how many result rows are there and what number is in each row?',
      ),
      mission: t(
        'Tulis dan jalankan kueri yang menghasilkan satu baris per prodi beserta jumlah mahasiswanya.',
        'Write and run a query that returns one row per program together with its number of students.',
      ),
      hints: [
        t(
          'COUNT(*) tanpa pengelompokan menghitung seluruh tabel menjadi satu angka.',
          'COUNT(*) without grouping counts the whole table as one number.',
        ),
        t(
          'Tambahkan GROUP BY prodi, dan tampilkan kolom prodi di SELECT supaya setiap angka punya label.',
          'Add GROUP BY prodi, and show the prodi column in SELECT so each number has a label.',
        ),
        t(
          'SELECT prodi, COUNT(*) FROM mahasiswa GROUP BY prodi ORDER BY prodi',
          'SELECT prodi, COUNT(*) FROM mahasiswa GROUP BY prodi ORDER BY prodi',
        ),
      ],
      acceptance: t(
        'Hasil kueri terakhir berisi tepat dua baris: IF dengan 3 dan SI dengan 2.',
        'The last query result holds exactly two rows: IF with 3 and SI with 2.',
      ),
      discussion: t(
        'Jawaban prediksi: dua baris, (IF, 3) dan (SI, 2). GROUP BY mengubah "satu angka untuk seluruh tabel" menjadi "satu angka per kelompok". Jumlah baris hasil sama dengan jumlah nilai prodi yang berbeda, dan 3 + 2 = 5 cocok dengan COUNT(*) teman Anda. Pemeriksaan silang seperti ini membantu menangkap kesalahan, misalnya WHERE yang tidak sengaja membuang baris.',
        'Prediction answer: two rows, (IF, 3) and (SI, 2). GROUP BY turns "one number for the whole table" into "one number per group". The number of result rows equals the number of distinct programs, and 3 + 2 = 5 matches your friend’s COUNT(*). Cross-checks like this help catch mistakes, such as a WHERE that drops rows by accident.',
      ),
    },
    {
      id: 'd01-ch-update-row',
      kind: 'application',
      difficulty: 'beginner',
      presetId: 'campus-seed',
      title: t('Pindah prodi', 'Change of program'),
      scenario: t(
        'Eka (NIM 105) resmi pindah dari prodi IF ke prodi TI. Bagian akademik meminta Anda memperbarui datanya tanpa mengubah data mahasiswa lain.',
        'Eka (student 105) has officially moved from the IF program to the TI program. The academic office asks you to update the record without changing any other student’s data.',
      ),
      mission: t(
        'Ubah prodi mahasiswa dengan NIM 105 menjadi \'TI\' dengan satu perintah UPDATE.',
        'Change the program of student 105 to \'TI\' with a single UPDATE command.',
      ),
      hints: [
        t(
          'Kolom mana yang mengidentifikasi satu mahasiswa secara unik?',
          'Which column identifies one student uniquely?',
        ),
        t(
          'Pakai WHERE nim = 105 supaya hanya satu baris yang terkena. Teks TI ditulis dengan kutip tunggal.',
          'Use WHERE nim = 105 so only one row is affected. The text TI goes in single quotes.',
        ),
        t(
          'UPDATE mahasiswa SET prodi = \'TI\' WHERE nim = 105. Penjelasan harus menunjukkan 1 baris diubah.',
          'UPDATE mahasiswa SET prodi = \'TI\' WHERE nim = 105. The explanation should show 1 row changed.',
        ),
      ],
      acceptance: t(
        'Baris dengan NIM 105 di tabel mahasiswa memiliki prodi \'TI\'.',
        'The row with nim 105 in the mahasiswa table has prodi \'TI\'.',
      ),
      discussion: t(
        'NIM dipakai di WHERE karena nilainya unik untuk setiap mahasiswa. WHERE nama = \'Eka\' juga berhasil di data contoh, tetapi di data nyata bisa ada dua mahasiswa bernama sama. Setelah UPDATE, jalankan SELECT prodi, COUNT(*) FROM mahasiswa GROUP BY prodi: sekarang hasilnya (IF, 2), (SI, 2), (TI, 1). Bila Anda tidak sengaja lupa WHERE, kelima mahasiswa menjadi TI; mulai ulang preset untuk memulihkan data contoh.',
        'nim is used in WHERE because its value is unique for each student. WHERE nama = \'Eka\' also works on the sample data, but real data can have two students with the same name. After the UPDATE, run SELECT prodi, COUNT(*) FROM mahasiswa GROUP BY prodi: the result is now (IF, 2), (SI, 2), (TI, 1). If you accidentally forgot the WHERE, all five students become TI; restart the preset to restore the sample data.',
      ),
    },
  ],
  quiz: [
    {
      id: 'd01-q1-count-avg-null',
      prompt: t(
        'Tabel krs berisi nilai 85, NULL, 70, 90. Apa hasil SELECT COUNT(*), COUNT(nilai), AVG(nilai) FROM krs?',
        'The krs table holds grades 85, NULL, 70, 90. What does SELECT COUNT(*), COUNT(nilai), AVG(nilai) FROM krs return?',
      ),
      options: [
        {
          id: 'a',
          text: t('4, 4, 61.25', '4, 4, 61.25'),
          feedback: t(
            'Ini memperlakukan NULL sebagai 0. COUNT(nilai) dan AVG melewati NULL.',
            'This treats NULL as 0. COUNT(nilai) and AVG skip NULL.',
          ),
        },
        {
          id: 'b',
          text: t('3, 3, 81.6667', '3, 3, 81.6667'),
          feedback: t(
            'COUNT(*) menghitung baris, termasuk baris yang nilainya NULL.',
            'COUNT(*) counts rows, including the row whose grade is NULL.',
          ),
        },
        {
          id: 'c',
          text: t('4, 3, 81.6667', '4, 3, 81.6667'),
          feedback: t(
            'Benar. 4 baris, 3 nilai yang diketahui, rata-rata 245 / 3.',
            'Correct. 4 rows, 3 known grades, average 245 / 3.',
          ),
        },
        {
          id: 'd',
          text: t('4, 3, NULL', '4, 3, NULL'),
          feedback: t(
            'AVG hanya NULL bila semua nilainya NULL. Di sini ada tiga nilai yang diketahui.',
            'AVG is only NULL when every value is NULL. Here three grades are known.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'COUNT(*) menghitung semua baris: 4. COUNT(nilai) hanya menghitung nilai yang tidak NULL: 3. AVG(nilai) menjumlahkan nilai yang tidak NULL dan membaginya dengan banyaknya: (85 + 70 + 90) / 3 = 81.6667. Menganggap NULL sebagai 0 akan memberi 61.25, angka yang salah.',
        'COUNT(*) counts every row: 4. COUNT(nilai) counts only non-NULL values: 3. AVG(nilai) sums the non-NULL values and divides by how many there are: (85 + 70 + 90) / 3 = 81.6667. Treating NULL as 0 would give 61.25, which is wrong.',
      ),
    },
    {
      id: 'd01-q2-group-by-rows',
      prompt: t(
        'Tabel mahasiswa berisi 3 mahasiswa IF dan 2 mahasiswa SI. Berapa baris hasil SELECT prodi, COUNT(*) FROM mahasiswa GROUP BY prodi?',
        'The mahasiswa table holds 3 IF students and 2 SI students. How many rows does SELECT prodi, COUNT(*) FROM mahasiswa GROUP BY prodi return?',
      ),
      options: [
        {
          id: 'a',
          text: t('5 baris, satu per mahasiswa.', '5 rows, one per student.'),
          feedback: t(
            'GROUP BY menggabungkan baris dengan prodi yang sama menjadi satu baris hasil.',
            'GROUP BY merges rows with the same program into one result row.',
          ),
        },
        {
          id: 'b',
          text: t('1 baris berisi 5.', '1 row holding 5.'),
          feedback: t(
            'Itu hasil COUNT(*) tanpa GROUP BY.',
            'That is the result of COUNT(*) without GROUP BY.',
          ),
        },
        {
          id: 'c',
          text: t('2 baris: (IF, 3) dan (SI, 2).', '2 rows: (IF, 3) and (SI, 2).'),
          feedback: t(
            'Benar. Satu baris per nilai prodi yang berbeda.',
            'Correct. One row per distinct program value.',
          ),
        },
        {
          id: 'd',
          text: t('3 baris, karena IF punya 3 mahasiswa.', '3 rows, because IF has 3 students.'),
          feedback: t(
            'Jumlah baris hasil mengikuti jumlah kelompok, bukan ukuran kelompok terbesar.',
            'The number of result rows follows the number of groups, not the size of the largest group.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'GROUP BY prodi membentuk satu kelompok per nilai prodi yang berbeda. Ada dua nilai (IF dan SI), jadi ada dua baris hasil. COUNT(*) dihitung per kelompok: IF berisi 3 baris, SI berisi 2.',
        'GROUP BY prodi forms one group per distinct program value. There are two values (IF and SI), so there are two result rows. COUNT(*) is computed per group: IF has 3 rows, SI has 2.',
      ),
    },
    {
      id: 'd01-q3-update-no-where',
      prompt: t(
        'Apa akibat menjalankan UPDATE mahasiswa SET prodi = \'TI\' tanpa klausa WHERE pada tabel berisi 5 mahasiswa?',
        'What happens when you run UPDATE mahasiswa SET prodi = \'TI\' with no WHERE clause on a table of 5 students?',
      ),
      options: [
        {
          id: 'a',
          text: t('Tidak ada yang berubah, karena WHERE wajib ada.', 'Nothing changes, because WHERE is required.'),
          feedback: t(
            'WHERE tidak wajib. Tanpa WHERE, perintah berlaku untuk semua baris.',
            'WHERE is optional. Without it, the command applies to every row.',
          ),
        },
        {
          id: 'b',
          text: t('Hanya baris pertama yang berubah.', 'Only the first row changes.'),
          feedback: t(
            'SQL bekerja pada himpunan baris, bukan baris pertama saja.',
            'SQL works on sets of rows, not just the first row.',
          ),
        },
        {
          id: 'c',
          text: t('Kelima mahasiswa menjadi prodi TI.', 'All five students become TI.'),
          feedback: t(
            'Benar. Penjelasan akan menunjukkan 5 baris diubah.',
            'Correct. The explanation will show 5 rows changed.',
          ),
        },
        {
          id: 'd',
          text: t('Basis data menolak perintah itu dengan error.', 'The database refuses the command with an error.'),
          feedback: t(
            'Perintah itu sah. Itulah yang membuatnya berbahaya.',
            'The command is valid. That is exactly what makes it dangerous.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Tanpa WHERE, semua baris memenuhi syarat, jadi UPDATE mengubah kelimanya. Kebiasaan aman: jalankan SELECT dengan WHERE yang sama lebih dulu, lalu periksa jumlah baris yang diubah setelah UPDATE. Di lab ini, memulai ulang preset memulihkan data; di basis data nyata, Anda butuh transaksi atau cadangan.',
        'Without WHERE, every row qualifies, so the UPDATE changes all five. A safe habit: run a SELECT with the same WHERE first, then check the number of changed rows after the UPDATE. In this lab, restarting the preset restores the data; in a real database you need a transaction or a backup.',
      ),
    },
    {
      id: 'd01-q4-is-null',
      prompt: t(
        'Kueri mana yang menemukan baris krs yang nilainya belum diisi (NULL)?',
        'Which query finds the krs rows whose grade has not been entered (NULL)?',
      ),
      options: [
        {
          id: 'a',
          text: t('SELECT * FROM krs WHERE nilai = NULL', 'SELECT * FROM krs WHERE nilai = NULL'),
          feedback: t(
            'Perbandingan = dengan NULL tidak pernah benar, jadi hasilnya selalu kosong.',
            'An = comparison with NULL is never true, so the result is always empty.',
          ),
        },
        {
          id: 'b',
          text: t('SELECT * FROM krs WHERE nilai IS NULL', 'SELECT * FROM krs WHERE nilai IS NULL'),
          feedback: t(
            'Benar. IS NULL adalah cara yang tepat untuk mencari NULL.',
            'Correct. IS NULL is the right way to look for NULL.',
          ),
        },
        {
          id: 'c',
          text: t('SELECT * FROM krs WHERE nilai = 0', 'SELECT * FROM krs WHERE nilai = 0'),
          feedback: t(
            'NULL bukan 0. Kueri ini mencari nilai nol yang benar-benar diisi.',
            'NULL is not 0. This query looks for grades that really were entered as zero.',
          ),
        },
        {
          id: 'd',
          text: t('SELECT * FROM krs WHERE nilai = \'\'', 'SELECT * FROM krs WHERE nilai = \'\''),
          feedback: t(
            'String kosong juga berbeda dari NULL.',
            'An empty string is also different from NULL.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'NULL berarti nilainya tidak diketahui, sehingga nilai = NULL bernilai UNKNOWN, bukan TRUE, dan WHERE hanya meloloskan baris yang kondisinya TRUE. Operator IS NULL dibuat khusus untuk memeriksa NULL. Pada data contoh, hasilnya satu baris: NIM 101, IF102.',
        'NULL means the value is unknown, so nilai = NULL evaluates to UNKNOWN, not TRUE, and WHERE only keeps rows whose condition is TRUE. The IS NULL operator exists specifically to check for NULL. On the sample data, the result is one row: student 101, IF102.',
      ),
    },
  ],
  glossary: [
    {
      id: 'aggregate-function',
      term: t('Fungsi agregat', 'Aggregate function'),
      definition: t(
        'Fungsi yang meringkas banyak baris menjadi satu nilai, seperti COUNT, SUM, AVG, MIN, dan MAX.',
        'A function that summarises many rows into one value, such as COUNT, SUM, AVG, MIN and MAX.',
      ),
    },
    {
      id: 'group-by',
      term: t('GROUP BY', 'GROUP BY'),
      definition: t(
        'Klausa yang mengelompokkan baris dengan nilai kolom yang sama, sehingga fungsi agregat dihitung per kelompok.',
        'A clause that groups rows with the same column value, so aggregate functions are computed per group.',
      ),
    },
    {
      id: 'null',
      term: t('NULL', 'NULL'),
      definition: t(
        'Penanda bahwa nilai tidak diketahui atau belum ada. Bukan 0 dan bukan string kosong.',
        'A marker that a value is unknown or missing. Not 0 and not an empty string.',
      ),
    },
    {
      id: 'where-clause',
      term: t('WHERE', 'WHERE'),
      definition: t(
        'Klausa yang menyaring baris: hanya baris yang kondisinya bernilai TRUE yang dipakai oleh SELECT, UPDATE, atau DELETE.',
        'A clause that filters rows: only rows whose condition is TRUE are used by SELECT, UPDATE or DELETE.',
      ),
    },
  ],
  sources: [
    {
      id: 'sqlite-select', title: 'SQLite: SELECT (query syntax, GROUP BY, aggregate functions)',
      url: 'https://sqlite.org/lang_select.html', accessedOn: ACCESSED_ON,
    },
    {
      id: 'sqlite-aggfunc', title: 'SQLite: Built-in Aggregate Functions (NULL handling of count, avg, sum)',
      url: 'https://sqlite.org/lang_aggfunc.html', accessedOn: ACCESSED_ON,
    },
    {
      id: 'dsc7', title: 'Silberschatz, Korth & Sudarshan, Database System Concepts (Ch. 3 Introduction to SQL)',
      url: 'https://www.db-book.com/', version: '7th edition, McGraw-Hill 2019', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'SELECT prodi, COUNT(*) FROM mahasiswa GROUP BY prodi ORDER BY prodi;   -- (IF, 3), (SI, 2)',
    'SELECT COUNT(*), COUNT(nilai), AVG(nilai) FROM krs;                    -- 4, 3, 81.6667',
    'SELECT * FROM krs WHERE nilai IS NULL;                                 -- never "= NULL"',
    "UPDATE mahasiswa SET prodi = 'TI' WHERE nim = 105;                     -- 1 row changed",
    'DELETE FROM krs WHERE nilai IS NULL;                                   -- WHERE is the safety catch',
  ],
  messages,
};
