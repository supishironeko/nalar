import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the D02 simulator may emit. The content test checks both locales for each. */
export const D02_MESSAGE_KEYS = [
  'd02.preset.oracleDupsNull.title', 'd02.preset.oracleDupsNull.desc',
  'd02.preset.cleanOneToMany.title', 'd02.preset.cleanOneToMany.desc',
  'd02.preset.allUnmatched.title', 'd02.preset.allUnmatched.desc',
  'd02.act.setJoinType', 'd02.act.runAll',
  'd02.exp.inner', 'd02.exp.left', 'd02.exp.right', 'd02.exp.fullOuter', 'd02.exp.nullNoMatch',
  'd02.pred.nullMatch',
  'd02.err.limitReason',
  'd02.grade.pass', 'd02.grade.fail',
] as const;

export type D02MessageKey = (typeof D02_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const D02_MESSAGE_PARAMS: Partial<Record<D02MessageKey, readonly string[]>> = {
  'd02.exp.inner': ['count'],
  'd02.exp.left': ['count'],
  'd02.exp.right': ['count'],
  'd02.exp.fullOuter': ['count'],
};

const messages: Record<D02MessageKey, LocalizedText> = {
  'd02.preset.oracleDupsNull.title': t('Duplikat dan NULL', 'Duplicates and NULLs'),
  'd02.preset.oracleDupsNull.desc': t(
    'L: l1(k=1), l2(2), l3(2), l4(3), l5(NULL). R: r1(k=2), r2(2), r3(4), r4(NULL). Kondisi L.k = R.k. Kunci 2 muncul dua kali di kedua tabel, dan kedua tabel punya baris NULL.',
    'L: l1(k=1), l2(2), l3(2), l4(3), l5(NULL). R: r1(k=2), r2(2), r3(4), r4(NULL). Condition L.k = R.k. Key 2 appears twice in both tables, and both tables have a NULL row.',
  ),
  'd02.preset.cleanOneToMany.title': t('Satu ke banyak yang rapi', 'Clean one-to-many'),
  'd02.preset.cleanOneToMany.desc': t(
    'Tabel induk dengan kunci unik dan tabel anak yang setiap barisnya merujuk tepat satu induk, tanpa NULL. Setiap baris anak muncul tepat sekali di INNER JOIN.',
    'A parent table with unique keys and a child table whose every row points to exactly one parent, with no NULLs. Each child row appears exactly once in the INNER JOIN.',
  ),
  'd02.preset.allUnmatched.title': t('Tidak ada yang cocok', 'Nothing matches'),
  'd02.preset.allUnmatched.desc': t(
    'Kedua tabel tidak punya satu pun nilai kunci yang sama. INNER JOIN kosong, sedangkan outer join tetap menampilkan baris dengan sisi lawan berisi NULL.',
    'The two tables share no key value at all. The INNER JOIN is empty, while outer joins still show rows with the other side filled with NULL.',
  ),
  'd02.act.setJoinType': t('Pilih jenis JOIN', 'Choose join type'),
  'd02.act.runAll': t('Jalankan semua jenis JOIN', 'Run every join type'),
  'd02.exp.inner': t(
    'INNER JOIN menghasilkan {count} baris: satu baris untuk setiap pasangan (baris L, baris R) yang kuncinya sama. Baris tanpa pasangan tidak ikut.',
    'INNER JOIN returns {count} rows: one row for every (L row, R row) pair with equal keys. Rows without a partner are left out.',
  ),
  'd02.exp.left': t(
    'LEFT JOIN menghasilkan {count} baris: semua pasangan INNER ditambah setiap baris L yang tidak punya pasangan, dengan kolom R berisi NULL.',
    'LEFT JOIN returns {count} rows: every INNER pair plus each L row with no partner, with the R columns set to NULL.',
  ),
  'd02.exp.right': t(
    'RIGHT JOIN menghasilkan {count} baris: semua pasangan INNER ditambah setiap baris R yang tidak punya pasangan, dengan kolom L berisi NULL.',
    'RIGHT JOIN returns {count} rows: every INNER pair plus each R row with no partner, with the L columns set to NULL.',
  ),
  'd02.exp.fullOuter': t(
    'FULL OUTER JOIN menghasilkan {count} baris: pasangan INNER + baris L tanpa pasangan + baris R tanpa pasangan.',
    'FULL OUTER JOIN returns {count} rows: INNER pairs + unmatched L rows + unmatched R rows.',
  ),
  'd02.exp.nullNoMatch': t(
    'NULL tidak berpasangan dengan NULL. Di SQL, NULL = NULL bernilai UNKNOWN (bukan TRUE), sehingga kondisi JOIN tidak terpenuhi. Baris NULL hanya muncul di outer join sebagai baris tanpa pasangan.',
    'NULL does not pair with NULL. In SQL, NULL = NULL evaluates to UNKNOWN (not TRUE), so the join condition fails. NULL rows only appear in outer joins as unmatched rows.',
  ),
  'd02.pred.nullMatch': t(
    'Sebelum menjalankan: apakah l5 (k = NULL) akan dipasangkan dengan r4 (k = NULL)? Tebak dulu, lalu lihat garis penghubungnya.',
    'Before running: will l5 (k = NULL) be paired with r4 (k = NULL)? Guess first, then look at the connecting lines.',
  ),
  'd02.err.limitReason': t(
    'Jumlah baris dibatasi agar setiap garis pasangan terlihat jelas. Basis data nyata menggabungkan jutaan baris dengan indeks dan algoritma join khusus.',
    'The row count is capped so every pairing line stays visible. Real databases join millions of rows using indexes and dedicated join algorithms.',
  ),
  'd02.grade.pass': t(
    'Berhasil. Jumlah baris dan pasangan yang Anda tunjukkan sesuai dengan hasil JOIN.',
    'Well done. The row counts and pairs you identified match the join results.',
  ),
  'd02.grade.fail': t(
    'Belum sesuai. Hitung ulang pasangan per nilai kunci, ingat bahwa NULL tidak pernah cocok, lalu coba lagi.',
    'Not matching yet. Recount the pairs for each key value, remember that NULL never matches, then try again.',
  ),
};

export const D02_CONTENT: ModuleContent = {
  moduleId: 'D02',
  contentVersion: 1,
  summary: t(
    'JOIN menggabungkan baris dari dua tabel berdasarkan kondisi. Modul ini menggambar setiap pasangan baris sebagai garis, sehingga Anda bisa melihat mengapa kunci duplikat melipatgandakan baris, mengapa NULL tidak pernah berpasangan, dan apa beda INNER, LEFT, RIGHT, dan FULL OUTER JOIN.',
    'A JOIN combines rows from two tables based on a condition. This module draws every row pair as a line, so you can see why duplicate keys multiply rows, why NULL never pairs, and how INNER, LEFT, RIGHT and FULL OUTER JOIN differ.',
  ),
  objectives: [
    t(
      'Menghitung jumlah baris hasil INNER, LEFT, RIGHT, dan FULL OUTER JOIN, termasuk saat ada kunci duplikat dan NULL.',
      'Compute the number of result rows for INNER, LEFT, RIGHT and FULL OUTER JOIN, including when there are duplicate keys and NULLs.',
    ),
    t(
      'Menjelaskan mengapa NULL tidak berpasangan dengan NULL berdasarkan logika tiga nilai SQL.',
      'Explain why NULL does not pair with NULL, based on SQL’s three-valued logic.',
    ),
    t(
      'Menjelaskan mengapa diagram Venn menyesatkan untuk JOIN dan memakai invarian FULL = INNER + kiri tanpa pasangan + kanan tanpa pasangan untuk memeriksa hasil.',
      'Explain why Venn diagrams mislead for joins, and use the invariant FULL = INNER + unmatched left + unmatched right to check results.',
    ),
    t(
      'Menemukan baris yang tidak punya pasangan dengan LEFT JOIN dan pemeriksaan IS NULL pada kolom kunci tabel kanan.',
      'Find rows with no partner using a LEFT JOIN and an IS NULL check on the right table’s key column.',
    ),
  ],
  analogy: {
    text: t(
      'Bayangkan panitia mencocokkan daftar peserta lomba (L) dengan daftar meja (R) berdasarkan nomor kelompok. Setiap peserta ditarik garis ke setiap meja yang nomornya sama. INNER JOIN hanya mencatat garis yang terbentuk. LEFT JOIN juga mencatat peserta yang tidak kebagian meja. RIGHT JOIN mencatat meja yang tidak ditempati. FULL OUTER JOIN mencatat semuanya.',
      'Picture organizers matching a list of contestants (L) with a list of tables (R) by group number. Each contestant gets a line to every table with the same number. INNER JOIN records only the lines drawn. LEFT JOIN also records contestants left without a table. RIGHT JOIN records tables nobody sits at. FULL OUTER JOIN records all of them.',
    ),
    limits: t(
      'Analogi ini berhenti berlaku di beberapa titik. Di dunia nyata satu peserta duduk di satu meja, sedangkan JOIN membuat satu baris untuk setiap pasangan: bila dua peserta dan dua meja bernomor sama, hasilnya empat baris, bukan dua. Panitia mungkin menganggap dua orang "tanpa nomor" sekelompok, sedangkan SQL tidak pernah memasangkan NULL dengan NULL. Urutan baris hasil juga tidak dijamin tanpa ORDER BY.',
      'The analogy breaks down in a few places. In real life one contestant sits at one table, while a JOIN makes one row for every pair: if two contestants and two tables share a number, the result is four rows, not two. Organizers might put two people "without a number" together, while SQL never pairs NULL with NULL. The order of result rows is also not guaranteed without ORDER BY.',
    ),
  },
  example: t(
    'L berisi l1(k=1), l2(2), l3(2), l4(3), l5(NULL); R berisi r1(2), r2(2), r3(4), r4(NULL). Dengan L.k = R.k, hanya kunci 2 yang cocok. l2 dan l3 masing-masing berpasangan dengan r1 dan r2, jadi INNER JOIN menghasilkan 4 baris. LEFT JOIN menambah l1, l4, l5 (kolom R berisi NULL): 7 baris. RIGHT JOIN menambah r3 dan r4: 6 baris. FULL OUTER JOIN: 4 + 3 + 2 = 9 baris. l5 dan r4 sama-sama NULL tetapi tidak berpasangan.',
    'L holds l1(k=1), l2(2), l3(2), l4(3), l5(NULL); R holds r1(2), r2(2), r3(4), r4(NULL). With L.k = R.k, only key 2 matches. l2 and l3 each pair with r1 and r2, so the INNER JOIN returns 4 rows. LEFT JOIN adds l1, l4, l5 (R columns are NULL): 7 rows. RIGHT JOIN adds r3 and r4: 6 rows. FULL OUTER JOIN: 4 + 3 + 2 = 9 rows. l5 and r4 are both NULL but do not pair.',
  ),
  modelLimits: [
    t(
      'Hanya equi-join pada satu kolom (L.k = R.k). Join dengan beberapa kolom, kondisi selain kesetaraan, NATURAL JOIN, USING, dan self-join tidak disimulasikan.',
      'Only equi-joins on one column (L.k = R.k). Multi-column joins, non-equality conditions, NATURAL JOIN, USING and self-joins are not simulated.',
    ),
    t(
      'Logika tiga nilai SQL: NULL = NULL bernilai UNKNOWN sehingga tidak berpasangan. Operator khusus seperti IS NOT DISTINCT FROM (atau IS di SQLite) yang menganggap dua NULL sama tidak dipakai di sini.',
      'SQL three-valued logic: NULL = NULL is UNKNOWN, so the rows do not pair. Special operators such as IS NOT DISTINCT FROM (or IS in SQLite) that treat two NULLs as equal are not used here.',
    ),
    t(
      'Diagram Venn menyesatkan untuk JOIN: lingkaran menggambarkan himpunan nilai, padahal JOIN menghasilkan pasangan baris. Kunci duplikat melipatgandakan baris dan NULL yang tampak "ada di kedua sisi" tidak pernah cocok. Karena itu visual utama modul ini adalah garis antarbaris.',
      'Venn diagrams mislead for joins: circles depict sets of values, while a join produces pairs of rows. Duplicate keys multiply rows, and a NULL that seems to be "on both sides" never matches. That is why this module’s main visual is lines between rows.',
    ),
    t(
      'Urutan baris hasil tanpa ORDER BY tidak dijamin oleh SQL; simulator menampilkan urutan yang mudah dibaca. Algoritma join nyata (nested loop, hash join, merge join) dan peran indeks tidak divisualisasikan.',
      'SQL does not guarantee result row order without ORDER BY; the simulator shows an easy-to-read order. Real join algorithms (nested loop, hash join, merge join) and the role of indexes are not visualized.',
    ),
    t(
      'Di SQLite, RIGHT JOIN dan FULL OUTER JOIN baru didukung sejak versi 3.39.0. Sistem lain (PostgreSQL, SQL Server) sudah lama mendukungnya; MySQL tidak punya FULL OUTER JOIN dan biasanya menirunya dengan UNION.',
      'In SQLite, RIGHT JOIN and FULL OUTER JOIN are supported only since version 3.39.0. Other systems (PostgreSQL, SQL Server) have long supported them; MySQL has no FULL OUTER JOIN and usually emulates it with UNION.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'oracle-dups-null',
      title: t('Demo terpandu: satu kunci, empat baris', 'Guided demo: one key, four rows'),
      body: t(
        'Pilih INNER JOIN dan perhatikan garis yang terbentuk antara tabel L dan R.\n\n1. Sebelum menjalankan, tebak berapa baris hasilnya. Banyak orang menjawab 1 ("hanya kunci 2 yang sama") atau 2.\n2. Jalankan. Kunci 2 ada di l2 dan l3 (kiri) serta r1 dan r2 (kanan). Setiap baris kiri bergaris ke setiap baris kanan yang cocok: l2–r1, l2–r2, l3–r1, l3–r2. Hasilnya 4 baris.\n3. Lihat l5 dan r4. Keduanya berkunci NULL, tetapi tidak ada garis di antara keduanya.\n\nJadi jumlah baris JOIN dihitung per nilai kunci: (jumlah baris kiri dengan kunci itu) × (jumlah baris kanan dengan kunci itu), lalu dijumlahkan. Di sini 2 × 2 = 4.',
        'Choose INNER JOIN and watch the lines drawn between tables L and R.\n\n1. Before running, guess how many result rows there will be. Many people answer 1 ("only key 2 is shared") or 2.\n2. Run it. Key 2 is in l2 and l3 (left) and in r1 and r2 (right). Each left row gets a line to each matching right row: l2–r1, l2–r2, l3–r1, l3–r2. The result is 4 rows.\n3. Look at l5 and r4. Both have a NULL key, yet there is no line between them.\n\nSo a join’s row count is computed per key value: (left rows with that key) × (right rows with that key), then summed. Here 2 × 2 = 4.',
      ),
    },
    {
      id: 'inner-join',
      presetId: 'clean-one-to-many',
      title: t('INNER JOIN dan kardinalitas', 'INNER JOIN and cardinality'),
      body: t(
        'INNER JOIN mengembalikan satu baris untuk setiap pasangan baris yang memenuhi kondisi. Baris yang tidak punya pasangan hilang dari hasil.\n\nPada relasi satu-ke-banyak yang rapi (misalnya prodi dan mahasiswa, dengan setiap mahasiswa merujuk tepat satu prodi yang ada), setiap baris anak muncul tepat sekali. Jumlah baris INNER JOIN = jumlah baris anak.\n\nMasalah muncul bila kunci di kedua sisi tidak unik. Bila sebuah nilai muncul a kali di kiri dan b kali di kanan, nilai itu menyumbang a × b baris. Ini sumber umum "data berlipat" pada laporan, misalnya total penjualan yang tiba-tiba dua kali lipat setelah JOIN. Sebelum JOIN, periksa apakah kolom kunci setidaknya di satu sisi unik.',
        'INNER JOIN returns one row for every pair of rows that satisfies the condition. Rows without a partner vanish from the result.\n\nIn a clean one-to-many relationship (for example study programs and students, where every student points to exactly one existing program), each child row appears exactly once. INNER JOIN row count = child row count.\n\nTrouble starts when keys are not unique on either side. If a value appears a times on the left and b times on the right, it contributes a × b rows. This is a common source of "multiplied data" in reports, such as a sales total that suddenly doubles after a join. Before joining, check whether the key column is unique on at least one side.',
      ),
    },
    {
      id: 'outer-joins',
      presetId: 'oracle-dups-null',
      title: t('LEFT, RIGHT, dan FULL OUTER JOIN', 'LEFT, RIGHT and FULL OUTER JOIN'),
      body: t(
        'Outer join mempertahankan baris yang tidak punya pasangan dan mengisi kolom sisi lawan dengan NULL.\n\n- LEFT JOIN: semua pasangan INNER + setiap baris kiri tanpa pasangan. Pada preset ini: 4 + l1, l4, l5 = 7 baris.\n- RIGHT JOIN: semua pasangan INNER + setiap baris kanan tanpa pasangan: 4 + r3, r4 = 6 baris. RIGHT JOIN sama dengan LEFT JOIN dengan urutan tabel dibalik.\n- FULL OUTER JOIN: keduanya sekaligus: 4 + 3 + 2 = 9 baris.\n\nInvarian untuk memeriksa hasil: FULL = INNER + kiri tanpa pasangan + kanan tanpa pasangan. Bila angka Anda tidak memenuhi persamaan ini, ada pasangan yang terlewat atau terhitung dua kali.',
        'Outer joins keep rows that have no partner and fill the other side’s columns with NULL.\n\n- LEFT JOIN: every INNER pair + each left row with no partner. In this preset: 4 + l1, l4, l5 = 7 rows.\n- RIGHT JOIN: every INNER pair + each right row with no partner: 4 + r3, r4 = 6 rows. A RIGHT JOIN is a LEFT JOIN with the table order reversed.\n- FULL OUTER JOIN: both at once: 4 + 3 + 2 = 9 rows.\n\nAn invariant for checking results: FULL = INNER + unmatched left + unmatched right. If your numbers do not satisfy this equation, a pair was missed or counted twice.',
      ),
    },
    {
      id: 'null-semantics',
      presetId: 'oracle-dups-null',
      title: t('Mengapa NULL tidak berpasangan', 'Why NULL does not pair'),
      body: t(
        'NULL di SQL berarti "nilai tidak diketahui", bukan nilai kosong biasa. Membandingkan dua nilai yang tidak diketahui tidak bisa menghasilkan TRUE: NULL = NULL bernilai UNKNOWN. JOIN hanya memasangkan baris bila kondisinya TRUE, jadi l5 (NULL) dan r4 (NULL) tidak pernah berpasangan.\n\nAkibatnya, di INNER JOIN baris NULL hilang. Di LEFT JOIN, l5 muncul sebagai baris tanpa pasangan dengan kolom R berisi NULL. Di FULL OUTER JOIN, l5 dan r4 muncul sebagai dua baris terpisah, bukan satu baris gabungan.\n\nAturan yang sama berlaku di WHERE: WHERE k = NULL tidak pernah mengembalikan baris. Untuk mencari NULL, pakai WHERE k IS NULL.',
        'NULL in SQL means "unknown value", not an ordinary empty value. Comparing two unknown values cannot give TRUE: NULL = NULL evaluates to UNKNOWN. A join pairs rows only when its condition is TRUE, so l5 (NULL) and r4 (NULL) never pair.\n\nAs a result, NULL rows disappear in an INNER JOIN. In a LEFT JOIN, l5 appears as an unmatched row with NULL R columns. In a FULL OUTER JOIN, l5 and r4 appear as two separate rows, not one combined row.\n\nThe same rule applies in WHERE: WHERE k = NULL never returns a row. To find NULLs, use WHERE k IS NULL.',
      ),
    },
    {
      id: 'venn-misleading',
      presetId: 'oracle-dups-null',
      title: t('Mengapa diagram Venn menyesatkan', 'Why Venn diagrams mislead'),
      body: t(
        'JOIN sering digambar sebagai dua lingkaran yang beririsan: INNER di tengah, LEFT seluruh lingkaran kiri, dan seterusnya. Gambar itu membuat tiga salah paham.\n\n1. Venn menggambarkan himpunan nilai, padahal JOIN menghasilkan pasangan baris. Irisan nilai kunci di preset ini hanya {2}, satu nilai, tetapi INNER JOIN menghasilkan 4 baris.\n2. Venn tidak bisa membuat hasil lebih besar dari tabel asalnya. JOIN bisa: dengan kunci duplikat, INNER JOIN bisa melebihi jumlah baris tabel mana pun.\n3. NULL tampak ada di kedua lingkaran, seolah-olah beririsan. Padahal NULL tidak pernah cocok.\n\nVenn masih berguna sebagai pengingat baris mana yang dipertahankan oleh setiap jenis outer join. Untuk menghitung jumlah baris, pakai garis antarbaris dan rumus per kunci.',
        'Joins are often drawn as two overlapping circles: INNER in the middle, LEFT as the whole left circle, and so on. The picture causes three misunderstandings.\n\n1. Venn diagrams depict sets of values, while a join produces pairs of rows. The overlap of key values in this preset is just {2}, a single value, yet the INNER JOIN returns 4 rows.\n2. A Venn diagram cannot make a result larger than its source tables. A join can: with duplicate keys, an INNER JOIN can exceed the row count of either table.\n3. NULL seems to sit in both circles, as if it overlapped. In fact NULL never matches.\n\nVenn diagrams are still a useful reminder of which rows each outer join keeps. To count rows, use lines between rows and the per-key formula.',
      ),
    },
    {
      id: 'anti-join',
      presetId: 'all-unmatched',
      title: t('Mencari baris tanpa pasangan', 'Finding rows with no partner'),
      body: t(
        'Pertanyaan seperti "mahasiswa mana yang belum mengambil mata kuliah apa pun?" dijawab dengan LEFT JOIN lalu menyaring baris yang sisi kanannya NULL:\n\nSELECT L.id FROM L LEFT JOIN R ON L.k = R.k WHERE R.id IS NULL;\n\nPeriksa kolom yang tidak mungkin NULL pada baris R yang asli, biasanya kunci primernya (R.id). Bila Anda memeriksa kolom yang memang boleh NULL, baris R asli yang kebetulan NULL bisa tertukar dengan "tidak ada pasangan".\n\nPada preset "Tidak ada yang cocok", tidak ada kunci yang sama sama sekali: INNER JOIN kosong, LEFT JOIN = semua baris kiri, RIGHT JOIN = semua baris kanan, dan FULL OUTER JOIN = jumlah baris kedua tabel.',
        'Questions like "which students have not taken any course?" are answered with a LEFT JOIN, then filtering rows whose right side is NULL:\n\nSELECT L.id FROM L LEFT JOIN R ON L.k = R.k WHERE R.id IS NULL;\n\nCheck a column that can never be NULL in a genuine R row, usually its primary key (R.id). If you check a column that is allowed to be NULL, a genuine R row that happens to hold NULL can be mistaken for "no partner".\n\nIn the "Nothing matches" preset, no key is shared at all: the INNER JOIN is empty, the LEFT JOIN = every left row, the RIGHT JOIN = every right row, and the FULL OUTER JOIN = the row counts of both tables added together.',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'join-count-as-set',
      mistake: t(
        'Menghitung baris INNER JOIN sebagai jumlah nilai kunci yang sama.',
        'Counting INNER JOIN rows as the number of shared key values.',
      ),
      why: t(
        'Diagram Venn mengajarkan "irisan", sehingga kunci 2 terasa seperti satu baris. JOIN justru membuat satu baris per pasangan.',
        'Venn diagrams teach "intersection", so key 2 feels like one row. A join actually makes one row per pair.',
      ),
      fix: t(
        'Hitung per kunci: (baris kiri dengan kunci itu) × (baris kanan dengan kunci itu). Untuk kunci 2: 2 × 2 = 4.',
        'Count per key: (left rows with that key) × (right rows with that key). For key 2: 2 × 2 = 4.',
      ),
    },
    {
      id: 'null-equals-null',
      mistake: t(
        'Mengira dua baris dengan kunci NULL akan berpasangan.',
        'Expecting two rows with NULL keys to pair.',
      ),
      why: t(
        'Di banyak bahasa pemrograman, null == null bernilai true. Di SQL, NULL = NULL bernilai UNKNOWN.',
        'In many programming languages, null == null is true. In SQL, NULL = NULL is UNKNOWN.',
      ),
      fix: t(
        'Ingat logika tiga nilai SQL. Bila memang perlu menganggap dua NULL sama, gunakan operator khusus seperti IS NOT DISTINCT FROM dan sebutkan alasannya.',
        'Remember SQL’s three-valued logic. If two NULLs truly must count as equal, use a special operator such as IS NOT DISTINCT FROM and state why.',
      ),
    },
    {
      id: 'where-kills-left-join',
      mistake: t(
        'Menaruh syarat pada kolom tabel kanan di WHERE setelah LEFT JOIN, lalu heran baris tanpa pasangan hilang.',
        'Putting a condition on a right-table column in WHERE after a LEFT JOIN, then wondering why unmatched rows vanished.',
      ),
      why: t(
        'Baris tanpa pasangan punya kolom kanan NULL. Syarat seperti WHERE R.k = 2 bernilai UNKNOWN untuk baris itu, sehingga baris itu tersaring dan LEFT JOIN berperilaku seperti INNER JOIN.',
        'Unmatched rows have NULL right columns. A condition such as WHERE R.k = 2 is UNKNOWN for them, so they are filtered out and the LEFT JOIN behaves like an INNER JOIN.',
      ),
      fix: t(
        'Taruh syarat untuk tabel kanan di klausa ON bila baris tanpa pasangan harus tetap ada. Pakai WHERE R.id IS NULL hanya bila memang ingin mencari baris tanpa pasangan.',
        'Put right-table conditions in the ON clause when unmatched rows must stay. Use WHERE R.id IS NULL only when you actually want the unmatched rows.',
      ),
    },
  ],
  challenges: [
    {
      id: 'd02-ch-cardinality',
      kind: 'concept',
      difficulty: 'intermediate',
      presetId: 'oracle-dups-null',
      title: t('Berapa baris sebenarnya?', 'How many rows, really?'),
      scenario: t(
        'Rekan Anda menggambar Venn untuk L dan R dan berkata, "Irisannya cuma kunci 2, jadi INNER JOIN pasti satu baris, dan FULL OUTER JOIN tinggal 5 + 4 − 1 = 8 baris."',
        'Your colleague draws a Venn diagram for L and R and says, "The overlap is only key 2, so the INNER JOIN must be one row, and the FULL OUTER JOIN is just 5 + 4 − 1 = 8 rows."',
      ),
      prediction: t(
        'Berapa baris yang dihasilkan INNER JOIN dan FULL OUTER JOIN pada preset ini?',
        'How many rows do the INNER JOIN and the FULL OUTER JOIN return on this preset?',
      ),
      mission: t(
        'Jalankan keempat jenis JOIN. Catat jumlah baris masing-masing dan tunjukkan bahwa FULL = INNER + kiri tanpa pasangan + kanan tanpa pasangan.',
        'Run all four join types. Record each row count and show that FULL = INNER + unmatched left + unmatched right.',
      ),
      hints: [
        t(
          'Hitung garis, bukan nilai. Berapa baris kiri yang berkunci 2, dan berapa baris kanan yang berkunci 2?',
          'Count lines, not values. How many left rows have key 2, and how many right rows have key 2?',
        ),
        t(
          'Baris berkunci NULL tidak punya garis sama sekali, walau ada NULL di kedua tabel.',
          'Rows with a NULL key get no line at all, even though both tables contain a NULL.',
        ),
        t(
          'INNER = 2 × 2 = 4. Kiri tanpa pasangan: l1, l4, l5. Kanan tanpa pasangan: r3, r4. FULL = 4 + 3 + 2.',
          'INNER = 2 × 2 = 4. Unmatched left: l1, l4, l5. Unmatched right: r3, r4. FULL = 4 + 3 + 2.',
        ),
      ],
      acceptance: t(
        'Keempat JOIN sudah dijalankan dengan hasil INNER 4, LEFT 7, RIGHT 6, dan FULL OUTER 9 baris, dan 9 = 4 + 3 + 2 terlihat dari garis serta baris NULL di hasil.',
        'All four joins have been run with INNER 4, LEFT 7, RIGHT 6 and FULL OUTER 9 rows, and 9 = 4 + 3 + 2 is visible from the lines and the NULL-filled rows.',
      ),
      discussion: t(
        'Jawaban prediksi: INNER 4 baris dan FULL OUTER 9 baris. Rumus Venn rekan Anda (5 + 4 − 1) memperlakukan JOIN seperti gabungan himpunan nilai. Dua hal membuatnya salah: kunci 2 muncul dua kali di setiap sisi sehingga menghasilkan 2 × 2 pasangan, dan NULL tidak pernah cocok sehingga l5 dan r4 masing-masing menjadi baris tersendiri. Rumus yang aman adalah menghitung pasangan per kunci, lalu menambahkan baris tanpa pasangan.',
        'Prediction answer: INNER 4 rows and FULL OUTER 9 rows. Your colleague’s Venn formula (5 + 4 − 1) treats a join like a union of value sets. Two things break it: key 2 appears twice on each side, giving 2 × 2 pairs, and NULL never matches, so l5 and r4 each become a separate row. The safe method is to count pairs per key, then add the unmatched rows.',
      ),
    },
    {
      id: 'd02-ch-left-unmatched',
      kind: 'application',
      difficulty: 'intermediate',
      presetId: 'oracle-dups-null',
      title: t('Siapa yang tidak punya pasangan?', 'Who has no partner?'),
      scenario: t(
        'L adalah daftar mahasiswa dan R adalah daftar pendaftaran kegiatan, dihubungkan oleh kolom k. Bagian kemahasiswaan ingin daftar mahasiswa di L yang tidak cocok dengan pendaftaran mana pun, termasuk yang datanya belum lengkap (k kosong).',
        'L is a list of students and R is a list of activity registrations, linked by column k. Student affairs wants the list of students in L who match no registration at all, including those whose data is incomplete (k missing).',
      ),
      mission: t(
        'Pakai LEFT JOIN untuk menemukan semua baris L yang tidak punya pasangan di R. Tunjukkan baris-baris itu dan jelaskan mengapa l5 termasuk di dalamnya.',
        'Use a LEFT JOIN to find every L row with no partner in R. Point out those rows and explain why l5 is among them.',
      ),
      hints: [
        t(
          'Jalankan LEFT JOIN. Baris mana yang kolom R-nya seluruhnya NULL?',
          'Run the LEFT JOIN. Which rows have every R column set to NULL?',
        ),
        t(
          'Dalam SQL, saringan yang tepat adalah WHERE R.id IS NULL, karena R.id tidak pernah NULL pada baris R yang asli.',
          'In SQL, the right filter is WHERE R.id IS NULL, because R.id is never NULL in a genuine R row.',
        ),
        t(
          'Hasilnya l1 (kunci 1 tidak ada di R), l4 (kunci 3 tidak ada di R), dan l5 (NULL tidak cocok dengan apa pun, termasuk r4).',
          'The result is l1 (key 1 is not in R), l4 (key 3 is not in R) and l5 (NULL matches nothing, including r4).',
        ),
      ],
      acceptance: t(
        'LEFT JOIN sudah dijalankan (7 baris) dan baris L tanpa pasangan yang ditunjukkan tepat l1, l4, dan l5, tidak lebih dan tidak kurang.',
        'The LEFT JOIN has been run (7 rows) and the unmatched L rows identified are exactly l1, l4 and l5, no more and no fewer.',
      ),
      discussion: t(
        'Pola LEFT JOIN + IS NULL disebut anti-join: "baris kiri yang tidak punya pasangan". l5 termasuk karena kuncinya NULL, dan NULL = NULL bernilai UNKNOWN, sehingga ia tidak cocok bahkan dengan r4. Dalam kasus nyata, mahasiswa dengan k kosong mungkin perlu dilaporkan terpisah sebagai "data belum lengkap", bukan sekadar "belum mendaftar". Satu kesalahan umum: menulis WHERE R.k = NULL, yang tidak pernah mengembalikan baris.',
        'The LEFT JOIN + IS NULL pattern is called an anti-join: "left rows with no partner". l5 is included because its key is NULL, and NULL = NULL is UNKNOWN, so it does not match even r4. In a real case, students with a missing k may need a separate report as "incomplete data", not just "not registered". A common error: writing WHERE R.k = NULL, which never returns a row.',
      ),
    },
  ],
  quiz: [
    {
      id: 'd02-q1-inner-count',
      prompt: t(
        'L: l1(1), l2(2), l3(2), l4(3), l5(NULL). R: r1(2), r2(2), r3(4), r4(NULL). Berapa baris hasil L INNER JOIN R ON L.k = R.k?',
        'L: l1(1), l2(2), l3(2), l4(3), l5(NULL). R: r1(2), r2(2), r3(4), r4(NULL). How many rows does L INNER JOIN R ON L.k = R.k return?',
      ),
      options: [
        {
          id: 'a',
          text: t('1 baris, karena hanya kunci 2 yang sama.', '1 row, because only key 2 is shared.'),
          feedback: t(
            'Itu menghitung nilai kunci, bukan pasangan baris. Kunci 2 ada di dua baris kiri dan dua baris kanan.',
            'That counts key values, not row pairs. Key 2 is in two left rows and two right rows.',
          ),
        },
        {
          id: 'b',
          text: t('2 baris, satu untuk l2 dan satu untuk l3.', '2 rows, one for l2 and one for l3.'),
          feedback: t(
            'Setiap baris kiri berpasangan dengan setiap baris kanan yang cocok, jadi l2 dan l3 masing-masing punya dua pasangan.',
            'Each left row pairs with every matching right row, so l2 and l3 each have two partners.',
          ),
        },
        {
          id: 'c',
          text: t('4 baris: l2–r1, l2–r2, l3–r1, l3–r2.', '4 rows: l2–r1, l2–r2, l3–r1, l3–r2.'),
          feedback: t(
            'Benar. 2 baris kiri × 2 baris kanan untuk kunci 2, dan NULL tidak menambah pasangan.',
            'Correct. 2 left rows × 2 right rows for key 2, and NULL adds no pair.',
          ),
        },
        {
          id: 'd',
          text: t('5 baris: 4 pasangan kunci 2 ditambah l5–r4.', '5 rows: the 4 key-2 pairs plus l5–r4.'),
          feedback: t(
            'NULL = NULL bernilai UNKNOWN, bukan TRUE, jadi l5 dan r4 tidak berpasangan.',
            'NULL = NULL is UNKNOWN, not TRUE, so l5 and r4 do not pair.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Jumlah baris INNER JOIN = Σ per kunci (baris kiri berkunci itu × baris kanan berkunci itu). Hanya kunci 2 yang muncul di kedua sisi: 2 × 2 = 4. Kunci 1, 3, dan 4 hanya ada di satu sisi, dan NULL tidak pernah cocok.',
        'INNER JOIN row count = Σ over keys (left rows with that key × right rows with that key). Only key 2 appears on both sides: 2 × 2 = 4. Keys 1, 3 and 4 exist on one side only, and NULL never matches.',
      ),
    },
    {
      id: 'd02-q2-full-outer',
      prompt: t(
        'Pada data yang sama, berapa baris FULL OUTER JOIN, dan dari mana asalnya?',
        'On the same data, how many rows does the FULL OUTER JOIN return, and where do they come from?',
      ),
      options: [
        {
          id: 'a',
          text: t('8 baris = 5 + 4 − 1.', '8 rows = 5 + 4 − 1.'),
          feedback: t(
            'Rumus gabungan himpunan tidak berlaku untuk pasangan baris yang berlipat.',
            'The set-union formula does not apply when row pairs multiply.',
          ),
        },
        {
          id: 'b',
          text: t('9 baris = 4 pasangan + 3 baris kiri tanpa pasangan + 2 baris kanan tanpa pasangan.', '9 rows = 4 pairs + 3 unmatched left rows + 2 unmatched right rows.'),
          feedback: t(
            'Tepat. Inilah invarian FULL = INNER + kiri tanpa pasangan + kanan tanpa pasangan.',
            'Exactly. This is the invariant FULL = INNER + unmatched left + unmatched right.',
          ),
        },
        {
          id: 'c',
          text: t('20 baris = 5 × 4.', '20 rows = 5 × 4.'),
          feedback: t(
            'Itu CROSS JOIN, yang memasangkan setiap baris tanpa kondisi. FULL OUTER JOIN tetap memakai kondisi L.k = R.k.',
            'That is a CROSS JOIN, which pairs every row with no condition. FULL OUTER JOIN still uses the condition L.k = R.k.',
          ),
        },
        {
          id: 'd',
          text: t('8 baris = 4 pasangan + 3 + 2 − 1 baris NULL yang digabung.', '8 rows = 4 pairs + 3 + 2 − 1 merged NULL row.'),
          feedback: t(
            'l5 dan r4 tidak digabung menjadi satu baris, karena NULL tidak cocok dengan NULL. Keduanya muncul terpisah.',
            'l5 and r4 are not merged into one row, because NULL does not match NULL. They appear separately.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'INNER = 4. Kiri tanpa pasangan: l1, l4, l5 (3). Kanan tanpa pasangan: r3, r4 (2). FULL OUTER = 4 + 3 + 2 = 9. Sebagai pembanding, LEFT = 7, RIGHT = 6, dan CROSS JOIN tanpa kondisi = 5 × 4 = 20.',
        'INNER = 4. Unmatched left: l1, l4, l5 (3). Unmatched right: r3, r4 (2). FULL OUTER = 4 + 3 + 2 = 9. For comparison, LEFT = 7, RIGHT = 6, and a CROSS JOIN with no condition = 5 × 4 = 20.',
      ),
    },
    {
      id: 'd02-q3-null-pair',
      prompt: t(
        'Mengapa baris l5 (k = NULL) tidak berpasangan dengan r4 (k = NULL) pada kondisi L.k = R.k?',
        'Why does row l5 (k = NULL) not pair with r4 (k = NULL) under the condition L.k = R.k?',
      ),
      options: [
        {
          id: 'a',
          text: t('Karena SQL menghapus semua baris NULL sebelum JOIN.', 'Because SQL deletes every NULL row before the join.'),
          feedback: t(
            'Baris NULL tidak dihapus. l5 tetap muncul di LEFT dan FULL OUTER JOIN sebagai baris tanpa pasangan.',
            'NULL rows are not deleted. l5 still appears in the LEFT and FULL OUTER JOIN as an unmatched row.',
          ),
        },
        {
          id: 'b',
          text: t('Karena NULL dianggap 0 dan 0 tidak ada di R.', 'Because NULL is treated as 0 and 0 is not in R.'),
          feedback: t(
            'NULL bukan 0. NULL berarti nilai tidak diketahui.',
            'NULL is not 0. NULL means the value is unknown.',
          ),
        },
        {
          id: 'c',
          text: t('Karena NULL = NULL bernilai UNKNOWN, dan JOIN hanya memasangkan baris yang kondisinya TRUE.', 'Because NULL = NULL is UNKNOWN, and a join pairs rows only when the condition is TRUE.'),
          feedback: t(
            'Benar. Ini logika tiga nilai SQL: TRUE, FALSE, dan UNKNOWN.',
            'Correct. This is SQL’s three-valued logic: TRUE, FALSE and UNKNOWN.',
          ),
        },
        {
          id: 'd',
          text: t('Karena kolom k harus berupa kunci primer.', 'Because column k must be a primary key.'),
          feedback: t(
            'JOIN boleh memakai kolom apa pun. Lagi pula, kunci primer tidak boleh NULL sama sekali.',
            'A join may use any column. Besides, a primary key may not be NULL at all.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'SQL memakai logika tiga nilai. Perbandingan apa pun dengan NULL, termasuk NULL = NULL, bernilai UNKNOWN. JOIN dan WHERE hanya meloloskan baris yang kondisinya TRUE. Karena itu l5 dan r4 tidak berpasangan, tetapi tetap muncul terpisah di outer join yang sesuai. Untuk mencari NULL, gunakan IS NULL.',
        'SQL uses three-valued logic. Any comparison with NULL, including NULL = NULL, is UNKNOWN. JOIN and WHERE pass only rows whose condition is TRUE. So l5 and r4 do not pair, but each still appears separately in the matching outer join. To find NULLs, use IS NULL.',
      ),
    },
    {
      id: 'd02-q4-venn',
      prompt: t(
        'Apa kelemahan utama diagram Venn untuk menjelaskan JOIN?',
        'What is the main weakness of Venn diagrams for explaining joins?',
      ),
      options: [
        {
          id: 'a',
          text: t('Venn tidak bisa menggambar LEFT JOIN.', 'Venn diagrams cannot depict a LEFT JOIN.'),
          feedback: t(
            'Venn bisa menyorot seluruh lingkaran kiri. Masalahnya ada pada jumlah baris, bukan pada bentuknya.',
            'A Venn diagram can shade the whole left circle. The problem is the row count, not the shape.',
          ),
        },
        {
          id: 'b',
          text: t('Venn hanya cocok untuk tabel kecil.', 'Venn diagrams only suit small tables.'),
          feedback: t(
            'Ukuran bukan masalahnya. Venn sudah salah menghitung pada tabel berisi lima baris di modul ini.',
            'Size is not the issue. The Venn picture already miscounts on the five-row table in this module.',
          ),
        },
        {
          id: 'c',
          text: t('Venn menggambar himpunan nilai, padahal JOIN menghasilkan pasangan baris yang bisa berlipat karena duplikat, dan NULL tidak pernah cocok.', 'Venn diagrams depict sets of values, while a join produces row pairs that multiply with duplicates, and NULL never matches.'),
          feedback: t(
            'Tepat. Irisan {2} tampak seperti satu baris, padahal hasilnya 4, dan NULL tampak ada di kedua sisi tanpa pernah berpasangan.',
            'Exactly. The overlap {2} looks like one row though the result is 4, and NULL seems to be on both sides without ever pairing.',
          ),
        },
        {
          id: 'd',
          text: t('Venn tidak menunjukkan urutan kolom hasil.', 'Venn diagrams do not show the column order of the result.'),
          feedback: t(
            'Urutan kolom bukan inti JOIN. Yang disesatkan Venn adalah kardinalitas dan perlakuan NULL.',
            'Column order is not the point of a join. What Venn diagrams mislead about is cardinality and NULL handling.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Diagram Venn adalah gambar operasi himpunan, dan himpunan tidak punya duplikat. JOIN adalah operasi atas baris: setiap pasangan yang memenuhi kondisi menjadi satu baris hasil, sehingga kunci duplikat melipatgandakan hasil. NULL juga tidak cocok dengan NULL. Venn boleh dipakai sebagai pengingat baris mana yang dipertahankan outer join, tetapi tidak untuk menghitung baris.',
        'A Venn diagram pictures set operations, and sets have no duplicates. A join operates on rows: every pair satisfying the condition becomes one result row, so duplicate keys multiply the result. NULL also does not match NULL. Venn diagrams are fine as a reminder of which rows an outer join keeps, but not for counting rows.',
      ),
    },
    {
      id: 'd02-q5-no-shared-keys',
      prompt: t(
        'Tabel A berisi 3 baris dan tabel B berisi 2 baris, tanpa satu pun nilai kunci yang sama dan tanpa NULL. Berapa baris INNER JOIN dan FULL OUTER JOIN?',
        'Table A has 3 rows and table B has 2 rows, with no key value in common and no NULLs. How many rows do the INNER JOIN and the FULL OUTER JOIN return?',
      ),
      options: [
        {
          id: 'a',
          text: t('INNER 0, FULL OUTER 5.', 'INNER 0, FULL OUTER 5.'),
          feedback: t(
            'Benar. Tidak ada pasangan, jadi FULL OUTER hanya berisi semua baris tanpa pasangan dari kedua sisi.',
            'Right. There are no pairs, so FULL OUTER holds only the unmatched rows from both sides.',
          ),
        },
        {
          id: 'b',
          text: t('INNER 0, FULL OUTER 6.', 'INNER 0, FULL OUTER 6.'),
          feedback: t(
            '6 = 3 × 2 adalah CROSS JOIN. FULL OUTER JOIN tanpa pasangan hanya menambahkan baris, bukan mengalikan.',
            '6 = 3 × 2 is the CROSS JOIN. A FULL OUTER JOIN with no pairs only adds rows, it does not multiply them.',
          ),
        },
        {
          id: 'c',
          text: t('INNER 0, FULL OUTER 0.', 'INNER 0, FULL OUTER 0.'),
          feedback: t(
            'Outer join justru mempertahankan baris tanpa pasangan, dengan sisi lawan diisi NULL.',
            'Outer joins exist precisely to keep unmatched rows, with the other side filled with NULL.',
          ),
        },
        {
          id: 'd',
          text: t('INNER 2, FULL OUTER 3.', 'INNER 2, FULL OUTER 3.'),
          feedback: t(
            'INNER JOIN hanya berisi pasangan yang cocok, dan di sini tidak ada satu pun.',
            'An INNER JOIN holds only matching pairs, and here there are none.',
          ),
        },
      ],
      correctOptionId: 'a',
      explanation: t(
        'Tanpa kunci yang sama, INNER JOIN kosong. LEFT JOIN = 3 baris (semua baris A dengan kolom B berisi NULL), RIGHT JOIN = 2 baris, dan FULL OUTER JOIN = 0 + 3 + 2 = 5 baris. Invarian FULL = INNER + kiri tanpa pasangan + kanan tanpa pasangan tetap berlaku.',
        'With no shared key, the INNER JOIN is empty. LEFT JOIN = 3 rows (every A row with NULL B columns), RIGHT JOIN = 2 rows, and FULL OUTER JOIN = 0 + 3 + 2 = 5 rows. The invariant FULL = INNER + unmatched left + unmatched right still holds.',
      ),
    },
  ],
  glossary: [
    {
      id: 'inner-join',
      term: t('INNER JOIN', 'INNER JOIN'),
      definition: t(
        'Menghasilkan satu baris untuk setiap pasangan baris yang memenuhi kondisi. Baris tanpa pasangan tidak ikut.',
        'Returns one row for every pair of rows that satisfies the condition. Unmatched rows are left out.',
      ),
    },
    {
      id: 'outer-join',
      term: t('Outer join (LEFT, RIGHT, FULL)', 'Outer join (LEFT, RIGHT, FULL)'),
      definition: t(
        'JOIN yang juga mempertahankan baris tanpa pasangan dari sisi kiri, kanan, atau keduanya, dengan kolom sisi lawan berisi NULL.',
        'A join that also keeps unmatched rows from the left side, the right side or both, with the other side’s columns set to NULL.',
      ),
    },
    {
      id: 'cardinality',
      term: t('Kardinalitas hasil', 'Result cardinality'),
      definition: t(
        'Jumlah baris hasil. Untuk equi-join: Σ per kunci (baris kiri × baris kanan dengan kunci itu), ditambah baris tanpa pasangan pada outer join.',
        'The number of result rows. For an equi-join: Σ over keys (left rows × right rows with that key), plus unmatched rows for outer joins.',
      ),
    },
    {
      id: 'three-valued-logic',
      term: t('Logika tiga nilai', 'Three-valued logic'),
      definition: t(
        'Logika SQL dengan nilai TRUE, FALSE, dan UNKNOWN. Perbandingan dengan NULL menghasilkan UNKNOWN.',
        'SQL’s logic with the values TRUE, FALSE and UNKNOWN. A comparison with NULL yields UNKNOWN.',
      ),
    },
    {
      id: 'anti-join',
      term: t('Anti-join', 'Anti-join'),
      definition: t(
        'Mencari baris di satu tabel yang tidak punya pasangan di tabel lain, misalnya LEFT JOIN ... WHERE R.id IS NULL.',
        'Finding rows in one table that have no partner in another, for example LEFT JOIN ... WHERE R.id IS NULL.',
      ),
    },
  ],
  sources: [
    {
      id: 'dsc7', title: 'Silberschatz, Korth & Sudarshan, Database System Concepts (§4.1 Join Expressions)',
      url: 'https://www.db-book.com/', version: '7th edition, McGraw-Hill 2019', accessedOn: ACCESSED_ON,
    },
    {
      id: 'sqlite-select', title: 'SQLite: SELECT (join operator and join constraints)',
      url: 'https://sqlite.org/lang_select.html', accessedOn: ACCESSED_ON,
    },
    {
      id: 'sqlite-3-39', title: 'SQLite release 3.39.0 (adds RIGHT and FULL OUTER JOIN)',
      url: 'https://sqlite.org/releaselog/3_39_0.html', version: '3.39.0', accessedOn: ACCESSED_ON,
    },
    {
      id: 'codd-1970', title: 'Codd, E. F. (1970) A Relational Model of Data for Large Shared Data Banks, CACM 13(6):377–387',
      url: 'https://doi.org/10.1145/362384.362685', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'INNER: for each l in L: for each r in R: if l.k = r.k is TRUE: emit (l, r)',
    'LEFT:  INNER rows + for each l with no partner: emit (l, NULL...)',
    'RIGHT: INNER rows + for each r with no partner: emit (NULL..., r)',
    'FULL:  INNER rows + unmatched L rows + unmatched R rows',
    'NULL = NULL  -> UNKNOWN (never TRUE), so NULL keys never pair',
    'SELECT L.id FROM L LEFT JOIN R ON L.k = R.k WHERE R.id IS NULL;  -- anti-join',
  ],
  messages,
};
