import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the D04 simulator may emit. */
export const D04_MESSAGE_KEYS = [
  'd04.preset.equalityVsRange.title', 'd04.preset.equalityVsRange.desc',
  'd04.preset.insertOverhead.title', 'd04.preset.insertOverhead.desc',
  'd04.act.configure',
  'd04.exp.indexWins', 'd04.exp.scanWins',
  'd04.pred.rangeCost',
  'd04.err.limitReason', 'd04.err.invalidSelectivity', 'd04.err.invalidIndexCount',
  'd04.grade.pass', 'd04.grade.fail',
] as const;

export type D04MessageKey = (typeof D04_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const D04_MESSAGE_PARAMS: Partial<Record<D04MessageKey, readonly string[]>> = {
  'd04.exp.indexWins': ['scanPages', 'indexPages'],
  'd04.exp.scanWins': ['scanPages', 'indexPages'],
};

const messages: Record<D04MessageKey, LocalizedText> = {
  'd04.preset.equalityVsRange.title': t('Cari satu baris vs cari banyak baris', 'Find one row vs find many rows'),
  'd04.preset.equalityVsRange.desc': t(
    'Tabel 10.000 baris, 100 baris per halaman (100 halaman data), dengan indeks B+-tree non-clustered. Bandingkan biaya mencari satu NIM dengan biaya mengambil rentang yang mencakup 30% tabel.',
    'A 10,000-row table, 100 rows per page (100 data pages), with a non-clustered B+-tree index. Compare the cost of finding one student ID with the cost of fetching a range that covers 30% of the table.',
  ),
  'd04.preset.insertOverhead.title': t('Biaya indeks saat menulis', 'The cost of indexes on writes'),
  'd04.preset.insertOverhead.desc': t(
    'Menambah satu baris ke tabel yang punya 3 indeks. Setiap indeks harus ikut diperbarui. Ubah jumlah indeks (0 sampai 10) dan lihat jumlah halaman yang ditulis.',
    'Inserting one row into a table with 3 indexes. Every index must be updated too. Change the number of indexes (0 to 10) and watch the number of pages written.',
  ),
  'd04.act.configure': t('Atur skenario', 'Set up scenario'),
  'd04.exp.indexWins': t(
    'Indeks lebih murah: {indexPages} halaman lewat indeks dibanding {scanPages} halaman bila membaca seluruh tabel. Untuk mencari sedikit baris, menelusuri pohon lalu melompat ke halaman data jauh lebih hemat.',
    'The index is cheaper: {indexPages} pages through the index versus {scanPages} pages to read the whole table. For finding a few rows, walking the tree and then jumping to the data page saves a lot.',
  ),
  'd04.exp.scanWins': t(
    'Indeks tidak lebih murah di sini: {indexPages} halaman lewat indeks dibanding {scanPages} halaman tanpa indeks. Untuk rentang lebar, setiap baris yang cocok bisa memaksa satu lompatan halaman acak; untuk INSERT, setiap indeks menambah satu halaman yang ditulis.',
    'The index is not cheaper here: {indexPages} pages through the index versus {scanPages} pages without it. For a wide range, each matching row can force one random page jump; for an INSERT, each index adds one more page to write.',
  ),
  'd04.pred.rangeCost': t(
    'Sebelum melihat angka: untuk rentang ini, berapa halaman yang dibaca indeks (1 akar + halaman daun + satu halaman data per baris cocok)? Apakah lebih kecil dari 100 halaman table scan?',
    'Before seeing the numbers: for this range, how many pages does the index read (1 root + leaf pages + one data page per matching row)? Is that below the 100 pages of a table scan?',
  ),
  'd04.err.limitReason': t(
    'Model ini memakai ukuran tetap (10.000 baris, 100 baris per halaman) dan paling banyak 60 langkah, supaya angkanya mudah dihitung ulang dengan tangan.',
    'This model uses fixed sizes (10,000 rows, 100 rows per page) and at most 60 steps, so the numbers are easy to recompute by hand.',
  ),
  'd04.err.invalidSelectivity': t(
    'Selektivitas harus antara 1% dan 100% dari tabel.',
    'Selectivity must be between 1% and 100% of the table.',
  ),
  'd04.err.invalidIndexCount': t(
    'Jumlah indeks harus antara 0 dan 10.',
    'The number of indexes must be between 0 and 10.',
  ),
  'd04.grade.pass': t(
    'Berhasil. Skenario dan biaya halamannya memenuhi target tantangan.',
    'Well done. The scenario and its page costs meet the challenge target.',
  ),
  'd04.grade.fail': t(
    'Belum sesuai. Periksa mode, persentase, atau jumlah indeks, lalu bandingkan kedua angka halaman.',
    'Not yet. Check the mode, the percentage or the index count, then compare the two page counts.',
  ),
};

export const D04_CONTENT: ModuleContent = {
  moduleId: 'D04',
  contentVersion: 1,
  summary: t(
    'Indeks membantu basis data menemukan baris tanpa membaca seluruh tabel, tetapi tidak selalu lebih cepat. Di lab ini Anda menghitung halaman yang dibaca indeks B+-tree dan table scan, menemukan kapan scan justru menang, dan melihat biaya indeks saat menulis data.',
    'An index helps a database find rows without reading the whole table, but it is not always faster. In this lab you count the pages read by a B+-tree index and by a table scan, find when the scan actually wins, and see what indexes cost when writing data.',
  ),
  objectives: [
    t(
      'Menghitung biaya halaman pencarian satu baris lewat indeks dan lewat table scan pada model sederhana.',
      'Compute the page cost of a single-row lookup through an index and through a table scan in a simple model.',
    ),
    t(
      'Menjelaskan mengapa indeks non-clustered kalah dari table scan untuk rentang yang lebar.',
      'Explain why a non-clustered index loses to a table scan for a wide range.',
    ),
    t(
      'Menimbang keuntungan baca dari indeks terhadap biaya tambahannya saat INSERT.',
      'Weigh an index’s read benefit against its extra cost on INSERT.',
    ),
  ],
  analogy: {
    text: t(
      'Indeks seperti indeks di belakang buku teks. Untuk mencari satu istilah, Anda buka indeks, temukan nomor halaman, lalu langsung ke halaman itu: tiga kali buka, bukan membaca seluruh buku. Tetapi bila Anda butuh semua halaman yang menyebut kata "data", dan kata itu muncul di 300 tempat, bolak-balik antara indeks dan halaman 300 kali lebih lama daripada membaca buku dari depan sampai belakang.',
      'An index is like the index at the back of a textbook. To find one term, you open the index, find the page number, then go straight to that page: three openings instead of reading the whole book. But if you need every page that mentions the word "data", and it appears in 300 places, flipping back and forth 300 times takes longer than reading the book cover to cover.',
    ),
    limits: t(
      'Analogi ini mengabaikan beberapa hal. Di disk, membaca halaman berurutan jauh lebih cepat daripada membaca halaman acak, dan model lab ini menghitung keduanya sama. Basis data juga menyimpan halaman yang sering dipakai di memori (buffer pool), sehingga halaman yang sama tidak dibaca dua kali dari disk. Dan berbeda dengan indeks buku, indeks basis data harus diperbarui setiap kali data berubah.',
      'The analogy leaves some things out. On disk, reading pages in order is much faster than reading random pages, and this lab’s model counts both the same. Databases also keep frequently used pages in memory (the buffer pool), so the same page is not read from disk twice. And unlike a book index, a database index must be updated every time the data changes.',
    ),
  },
  example: t(
    'Tabel 10.000 baris, 100 baris per halaman: table scan membaca 100 halaman. Mencari satu NIM unik lewat indeks: 1 halaman akar + 1 halaman daun + 1 halaman data = 3 halaman. Mengambil rentang 30% (3.000 baris) lewat indeks non-clustered: 1 akar + 30 daun + 3.000 halaman data (satu per baris, karena baris tersebar) = 3.031 halaman, jauh lebih mahal daripada 100 halaman scan. INSERT satu baris ke tabel dengan 3 indeks menulis 1 halaman data + 3 halaman daun indeks = 4 halaman.',
    'A 10,000-row table, 100 rows per page: a table scan reads 100 pages. Finding one unique student ID through an index: 1 root page + 1 leaf page + 1 data page = 3 pages. Fetching a 30% range (3,000 rows) through a non-clustered index: 1 root + 30 leaves + 3,000 data pages (one per row, because the rows are scattered) = 3,031 pages, far more than the scan’s 100. Inserting one row into a table with 3 indexes writes 1 data page + 3 index leaf pages = 4 pages.',
  ),
  modelLimits: [
    t(
      'Ini model halaman ilustratif, bukan query planner sungguhan. Ukurannya tetap: 10.000 baris, 100 baris per halaman, B+-tree setinggi 2 (1 akar + 100 daun).',
      'This is an illustrative page model, not a real query planner. Its sizes are fixed: 10,000 rows, 100 rows per page, a B+-tree of height 2 (1 root + 100 leaves).',
    ),
    t(
      'Model menganggap setiap baris cocok berada di halaman data yang berbeda (indeks non-clustered, tanpa cache). Indeks clustered, buffer pool, dan bitmap scan bisa sangat menurunkan biaya rentang di basis data nyata.',
      'The model assumes each matching row sits on a different data page (non-clustered index, no cache). Clustered indexes, the buffer pool and bitmap scans can lower range costs a lot in real databases.',
    ),
    t(
      'Semua halaman dihitung sama mahal. Di disk nyata, baca berurutan (seperti table scan) jauh lebih murah per halaman daripada baca acak, sehingga titik impas sebenarnya bisa lebih rendah lagi.',
      'Every page counts as equally expensive. On real disks, sequential reads (like a table scan) are much cheaper per page than random reads, so the real break-even point can be even lower.',
    ),
    t(
      'Biaya INSERT hanya menghitung halaman daun yang ditulis. Pemecahan halaman (page split), log, dan penguncian tidak dimodelkan.',
      'The INSERT cost only counts leaf pages written. Page splits, logging and locking are not modelled.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'equality-vs-range',
      title: t('Demo terpandu: satu baris lalu 30%', 'Guided demo: one row, then 30%'),
      body: t(
        'Demo ini menjalankan dua skenario:\n1. Pencarian kesamaan pada kolom unik (WHERE nim = 101): indeks membaca 3 halaman, table scan 100 halaman. Indeks menang telak.\n2. Rentang 30% (misalnya WHERE angkatan BETWEEN ... yang cocok dengan 3.000 baris): indeks membaca 1 + 30 + 3.000 = 3.031 halaman, table scan tetap 100. Scan menang.\n\nPerhatikan bahwa biaya table scan tidak berubah: ia selalu membaca semua halaman. Biaya indeks tumbuh seiring jumlah baris yang cocok.',
        'This demo runs two scenarios:\n1. An equality lookup on a unique column (WHERE nim = 101): the index reads 3 pages, the table scan 100 pages. The index wins easily.\n2. A 30% range (for example a WHERE angkatan BETWEEN ... that matches 3,000 rows): the index reads 1 + 30 + 3,000 = 3,031 pages, the table scan still 100. The scan wins.\n\nNotice that the table scan cost does not change: it always reads every page. The index cost grows with the number of matching rows.',
      ),
    },
    {
      id: 'bplus-tree-cost',
      presetId: 'equality-vs-range',
      title: t('Dari mana angka 3 halaman?', 'Where do the 3 pages come from?'),
      body: t(
        'B+-tree menyimpan kunci terurut. Di model ini, setiap halaman daun menunjuk ke 100 baris, dan satu halaman akar menunjuk ke 100 daun. Pohon setinggi 2 cukup untuk 10.000 baris.\n\nMencari NIM = 101:\n1. Baca akar: tentukan daun mana yang memuat 101.\n2. Baca daun itu: temukan alamat baris (halaman data + posisi).\n3. Baca halaman data itu.\n\nTotal 3 halaman. Karena setiap tingkat pohon mengalikan jangkauan dengan 100, tabel 1.000.000 baris hanya butuh satu tingkat tambahan, jadi 4 halaman. Itulah kekuatan indeks: biayanya tumbuh secara logaritmik, sementara table scan tumbuh linear.',
        'A B+-tree stores keys in order. In this model, each leaf page points to 100 rows, and one root page points to 100 leaves. A tree of height 2 is enough for 10,000 rows.\n\nFinding NIM = 101:\n1. Read the root: decide which leaf holds 101.\n2. Read that leaf: find the row address (data page + slot).\n3. Read that data page.\n\nThree pages in total. Because each tree level multiplies the reach by 100, a 1,000,000-row table needs only one more level, so 4 pages. That is the strength of an index: its cost grows logarithmically, while a table scan grows linearly.',
      ),
    },
    {
      id: 'selectivity',
      presetId: 'equality-vs-range',
      title: t('Selektivitas: kapan indeks berhenti membantu', 'Selectivity: when the index stops helping'),
      body: t(
        'Selektivitas adalah persentase baris yang cocok. Untuk indeks non-clustered, baris yang cocok tersebar di banyak halaman data, sehingga model menghitung satu halaman data per baris.\n\nBiaya indeks = 1 akar + ceil(baris cocok / 100) daun + baris cocok.\n- 1% (100 baris): 1 + 1 + 100 = 102 halaman, sudah lebih dari 100 halaman scan.\n- 30% (3.000 baris): 1 + 30 + 3.000 = 3.031 halaman.\n\nDi model ini, indeks non-clustered kalah untuk rentang berapa pun mulai 1%. Basis data nyata memakai statistik untuk memperkirakan selektivitas dan memilih rencana; itulah sebabnya query planner kadang "mengabaikan" indeks yang Anda buat, dan itu sering keputusan yang benar.',
        'Selectivity is the percentage of rows that match. With a non-clustered index, matching rows are spread over many data pages, so the model counts one data page per row.\n\nIndex cost = 1 root + ceil(matching rows / 100) leaves + matching rows.\n- 1% (100 rows): 1 + 1 + 100 = 102 pages, already more than the 100-page scan.\n- 30% (3,000 rows): 1 + 30 + 3,000 = 3,031 pages.\n\nIn this model, the non-clustered index loses for any range from 1% up. Real databases use statistics to estimate selectivity and pick a plan; that is why a query planner sometimes "ignores" an index you created, and that is often the right call.',
      ),
    },
    {
      id: 'write-cost',
      presetId: 'insert-overhead',
      title: t('Indeks tidak gratis saat menulis', 'Indexes are not free on writes'),
      body: t(
        'Setiap INSERT harus menulis baris ke halaman data dan menambahkan kuncinya ke setiap indeks. Di model ini:\n\nhalaman ditulis = 1 + jumlah indeks\n\n- 0 indeks: 1 halaman.\n- 3 indeks: 4 halaman.\n- 10 indeks: 11 halaman.\n\nUPDATE pada kolom yang diindeks dan DELETE juga harus memperbarui indeks. Karena itu, membuat indeks untuk setiap kolom bukan strategi yang baik. Buat indeks untuk kolom yang sering dipakai di WHERE atau JOIN dengan selektivitas tinggi, dan pertimbangkan seberapa sering tabel itu ditulis.',
        'Every INSERT must write the row to a data page and add its key to every index. In this model:\n\npages written = 1 + number of indexes\n\n- 0 indexes: 1 page.\n- 3 indexes: 4 pages.\n- 10 indexes: 11 pages.\n\nAn UPDATE on an indexed column and a DELETE must update the indexes too. That is why indexing every column is not a good strategy. Index columns that are often used in WHERE or JOIN with high selectivity, and consider how often the table is written.',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'index-always-faster',
      mistake: t(
        'Menganggap kueri dengan indeks selalu lebih cepat daripada table scan.',
        'Assuming a query that uses an index is always faster than a table scan.',
      ),
      why: t(
        'Contoh pertama yang kita pelajari hampir selalu pencarian satu baris, tempat indeks memang menang telak.',
        'The first example we learn is almost always a single-row lookup, where the index really does win easily.',
      ),
      fix: t(
        'Perkirakan jumlah baris yang cocok. Bila banyak dan indeksnya non-clustered, hitung satu lompatan halaman per baris dan bandingkan dengan jumlah halaman tabel.',
        'Estimate how many rows match. If there are many and the index is non-clustered, count one page jump per row and compare that with the table’s page count.',
      ),
    },
    {
      id: 'index-every-column',
      mistake: t(
        'Membuat indeks untuk setiap kolom "supaya aman".',
        'Creating an index on every column "just to be safe".',
      ),
      why: t(
        'Biaya indeks saat membaca terlihat jelas, sedangkan biayanya saat menulis tidak langsung terasa.',
        'An index’s read benefit is easy to see, while its write cost is not felt right away.',
      ),
      fix: t(
        'Setiap indeks menambah halaman yang ditulis pada INSERT, UPDATE, dan DELETE, serta memakan ruang. Pilih indeks berdasarkan kueri yang benar-benar sering dijalankan.',
        'Every index adds pages written on INSERT, UPDATE and DELETE, and takes space. Choose indexes based on the queries that actually run often.',
      ),
    },
    {
      id: 'ignore-selectivity',
      mistake: t(
        'Mengindeks kolom dengan sedikit nilai berbeda, seperti jenis kelamin atau status aktif, dan berharap kueri menjadi cepat.',
        'Indexing a column with few distinct values, such as gender or an active flag, and expecting queries to become fast.',
      ),
      why: t(
        'Kolom itu sering muncul di WHERE, sehingga terasa seperti kandidat indeks yang bagus.',
        'Such columns appear often in WHERE, so they feel like good index candidates.',
      ),
      fix: t(
        'Bila satu nilai mencakup setengah tabel, selektivitasnya 50%, dan scan biasanya lebih murah. Indeks paling berguna untuk kolom dengan banyak nilai berbeda.',
        'If one value covers half the table, selectivity is 50%, and a scan is usually cheaper. Indexes help most on columns with many distinct values.',
      ),
    },
  ],
  challenges: [
    {
      id: 'd04-ch-scan-beats-index',
      kind: 'concept',
      difficulty: 'intermediate',
      presetId: 'equality-vs-range',
      title: t('Saat table scan menang', 'When the table scan wins'),
      scenario: t(
        'Tim Anda menambahkan indeks pada kolom angkatan, lalu heran karena laporan "semua mahasiswa angkatan 2022 sampai 2024" tidak menjadi lebih cepat. Rentang itu mencakup sekitar 30% tabel.',
        'Your team added an index on the angkatan (cohort) column, then wondered why the report "all students from 2022 to 2024" did not get faster. That range covers about 30% of the table.',
      ),
      prediction: t(
        'Untuk rentang 30% dari 10.000 baris, berapa halaman yang dibaca lewat indeks non-clustered? Lebih besar atau lebih kecil dari 100?',
        'For a 30% range of 10,000 rows, how many pages are read through the non-clustered index? More or fewer than 100?',
      ),
      mission: t(
        'Atur skenario rentang dengan selektivitas 30% dan tunjukkan bahwa table scan lebih murah.',
        'Set up the range scenario at 30% selectivity and show that the table scan is cheaper.',
      ),
      hints: [
        t(
          'Pilih mode rentang, bukan pencarian kesamaan.',
          'Choose the range mode, not the equality lookup.',
        ),
        t(
          '30% dari 10.000 adalah 3.000 baris. Indeks non-clustered membaca satu halaman data per baris.',
          '30% of 10,000 is 3,000 rows. A non-clustered index reads one data page per row.',
        ),
        t(
          'Mode rentang, selektivitas 30: indeks 1 + 30 + 3.000 = 3.031 halaman, scan 100 halaman.',
          'Range mode, selectivity 30: index 1 + 30 + 3,000 = 3,031 pages, scan 100 pages.',
        ),
      ],
      acceptance: t(
        'Mode rentang aktif, table scan menjadi strategi yang lebih murah, dan biaya indeks paling sedikit 3.031 halaman.',
        'Range mode is active, the table scan is the cheaper strategy, and the index cost is at least 3,031 pages.',
      ),
      discussion: t(
        'Jawaban prediksi: 3.031 halaman, sekitar 30 kali lipat biaya scan. Indeks menghemat langkah mencari baris, tetapi tidak bisa menghindari mengambil setiap baris dari halaman datanya. Bila barisnya tersebar, setiap baris berarti satu lompatan. Itulah sebabnya basis data nyata memilih table scan untuk kueri seperti ini, walaupun indeksnya ada.',
        'Prediction answer: 3,031 pages, about 30 times the scan cost. An index saves the work of locating rows, but it cannot avoid fetching each row from its data page. If the rows are scattered, every row means one jump. That is why real databases choose a table scan for a query like this, even though the index exists.',
      ),
    },
    {
      id: 'd04-ch-write-cost',
      kind: 'application',
      difficulty: 'beginner',
      presetId: 'insert-overhead',
      title: t('Hitung biaya INSERT', 'Count the INSERT cost'),
      scenario: t(
        'Tabel log presensi menerima ribuan INSERT per jam dan hampir tidak pernah dicari. Seseorang mengusulkan tiga indeks "untuk berjaga-jaga".',
        'An attendance log table receives thousands of INSERTs per hour and is almost never searched. Someone proposes three indexes "just in case".',
      ),
      mission: t(
        'Atur skenario INSERT dengan paling sedikit satu indeks, lalu tunjukkan bahwa halaman yang ditulis lewat indeks lebih banyak daripada menulis tabel saja.',
        'Set up the INSERT scenario with at least one index, then show that more pages are written with the indexes than for the table alone.',
      ),
      hints: [
        t(
          'Pilih mode INSERT. Tabel saja ditulis 1 halaman.',
          'Choose the INSERT mode. The table alone is written in 1 page.',
        ),
        t(
          'Setiap indeks menambah 1 halaman daun yang ditulis.',
          'Each index adds 1 leaf page to write.',
        ),
        t(
          'Dengan 3 indeks: 1 + 3 = 4 halaman, dibanding 1 halaman tanpa indeks. Dengan 0 indeks keduanya seri.',
          'With 3 indexes: 1 + 3 = 4 pages, versus 1 page without indexes. With 0 indexes they tie.',
        ),
      ],
      acceptance: t(
        'Mode INSERT aktif dan halaman yang ditulis lewat indeks lebih banyak daripada halaman tabel saja.',
        'INSERT mode is active and the pages written with indexes exceed the table-only pages.',
      ),
      discussion: t(
        'Untuk tabel yang sangat sering ditulis dan jarang dibaca, setiap indeks memperlambat setiap INSERT tanpa memberi manfaat. Dengan 3 indeks, setiap INSERT menulis 4 kali lebih banyak halaman. Indeks adalah kompromi: bayar saat menulis, untung saat membaca. Pilih yang sesuai pola penggunaan tabel.',
        'For a table that is written very often and rarely read, every index slows every INSERT with no benefit. With 3 indexes, each INSERT writes 4 times as many pages. An index is a trade-off: pay on writes, gain on reads. Choose what fits how the table is used.',
      ),
    },
  ],
  quiz: [
    {
      id: 'd04-q1-equality-pages',
      prompt: t(
        'Dengan B+-tree setinggi 2 (akar + daun) di atas 100 halaman data, berapa halaman yang dibaca untuk mencari satu NIM unik?',
        'With a B+-tree of height 2 (root + leaves) over 100 data pages, how many pages are read to find one unique student ID?',
      ),
      options: [
        {
          id: 'a',
          text: t('1 halaman', '1 page'),
          feedback: t('Indeks tidak menyimpan baris lengkap; masih perlu daun dan halaman data.', 'The index does not hold the full row; the leaf and data page are still needed.'),
        },
        {
          id: 'b',
          text: t('2 halaman', '2 pages'),
          feedback: t('Akar dan daun hanya memberi alamat baris. Barisnya ada di halaman data.', 'The root and leaf only give the row address. The row lives on a data page.'),
        },
        {
          id: 'c',
          text: t('3 halaman', '3 pages'),
          feedback: t('Benar. Akar, daun, lalu halaman data.', 'Correct. Root, leaf, then the data page.'),
        },
        {
          id: 'd',
          text: t('100 halaman', '100 pages'),
          feedback: t('Itu biaya table scan, yang membaca setiap halaman.', 'That is the table scan cost, which reads every page.'),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Pencarian lewat B+-tree turun satu halaman per tingkat (akar, lalu daun), lalu membaca halaman data yang ditunjuk: 1 + 1 + 1 = 3. Table scan harus membaca semua 100 halaman karena tidak tahu di mana barisnya.',
        'A B+-tree lookup goes down one page per level (root, then leaf), then reads the data page it points to: 1 + 1 + 1 = 3. A table scan must read all 100 pages because it does not know where the row is.',
      ),
    },
    {
      id: 'd04-q2-range-30',
      prompt: t(
        'Rentang yang cocok dengan 3.000 dari 10.000 baris diambil lewat indeks non-clustered. Mengapa table scan (100 halaman) lebih murah?',
        'A range matching 3,000 of 10,000 rows is fetched through a non-clustered index. Why is a table scan (100 pages) cheaper?',
      ),
      options: [
        {
          id: 'a',
          text: t('Indeks rusak bila dipakai untuk rentang.', 'Indexes break when used for ranges.'),
          feedback: t('B+-tree justru mendukung rentang dengan baik; masalahnya di pengambilan baris.', 'B+-trees support ranges well; the problem is fetching the rows.'),
        },
        {
          id: 'b',
          text: t('Setiap baris cocok bisa berada di halaman data berbeda, jadi sekitar 3.000 lompatan halaman.', 'Each matching row can sit on a different data page, so about 3,000 page jumps.'),
          feedback: t('Benar. 1 + 30 + 3.000 = 3.031 halaman.', 'Correct. 1 + 30 + 3,000 = 3,031 pages.'),
        },
        {
          id: 'c',
          text: t('Table scan membaca lebih sedikit baris.', 'A table scan reads fewer rows.'),
          feedback: t('Table scan membaca semua 10.000 baris, tetapi hanya dalam 100 halaman.', 'A table scan reads all 10,000 rows, but in only 100 pages.'),
        },
        {
          id: 'd',
          text: t('Daun indeks terlalu banyak untuk dibaca.', 'There are too many index leaves to read.'),
          feedback: t('Daunnya hanya 30 halaman. Biaya besarnya ada di halaman data.', 'The leaves are only 30 pages. The big cost is in the data pages.'),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Biaya ditentukan oleh jumlah halaman, bukan jumlah baris. Table scan membaca 10.000 baris dalam 100 halaman berurutan. Indeks non-clustered menemukan 3.000 alamat dengan murah, tetapi lalu melompat ke halaman data untuk setiap baris, sekitar 3.000 kali.',
        'Cost is set by pages, not rows. A table scan reads 10,000 rows in 100 consecutive pages. A non-clustered index finds 3,000 addresses cheaply, but then jumps to a data page for each row, about 3,000 times.',
      ),
    },
    {
      id: 'd04-q3-insert-indexes',
      prompt: t(
        'Di model lab, berapa halaman yang ditulis saat INSERT satu baris ke tabel dengan 4 indeks?',
        'In the lab model, how many pages are written when inserting one row into a table with 4 indexes?',
      ),
      options: [
        {
          id: 'a',
          text: t('1 halaman', '1 page'),
          feedback: t('Itu hanya halaman data. Indeks juga harus diperbarui.', 'That is only the data page. The indexes must be updated too.'),
        },
        {
          id: 'b',
          text: t('4 halaman', '4 pages'),
          feedback: t('Jangan lupa halaman data barisnya sendiri.', 'Do not forget the row’s own data page.'),
        },
        {
          id: 'c',
          text: t('5 halaman', '5 pages'),
          feedback: t('Benar. 1 halaman data + 4 halaman daun indeks.', 'Correct. 1 data page + 4 index leaf pages.'),
        },
        {
          id: 'd',
          text: t('11 halaman', '11 pages'),
          feedback: t('Itu biaya untuk 10 indeks, bukan 4.', 'That is the cost for 10 indexes, not 4.'),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Halaman ditulis = 1 + jumlah indeks. Setiap indeks menyimpan salinan kunci yang harus ditambahkan di tempat yang benar. Itulah sebabnya tabel yang sangat sering ditulis sebaiknya punya sedikit indeks.',
        'Pages written = 1 + number of indexes. Every index keeps a copy of the key that must be added in the right place. That is why tables written very often should have few indexes.',
      ),
    },
    {
      id: 'd04-q4-planner',
      prompt: t(
        'Anda membuat indeks pada kolom status yang hanya bernilai "aktif" atau "lulus", dengan 50% baris di setiap nilai. EXPLAIN menunjukkan basis data tetap memakai table scan. Apa penjelasan yang paling masuk akal?',
        'You index a status column that only holds "active" or "graduated", with 50% of rows each. EXPLAIN shows the database still uses a table scan. What is the most likely explanation?',
      ),
      options: [
        {
          id: 'a',
          text: t('Indeksnya belum selesai dibuat.', 'The index has not finished building.'),
          feedback: t('Mungkin saja, tetapi bukan alasan utama untuk kasus ini.', 'Possible, but not the main reason in this case.'),
        },
        {
          id: 'b',
          text: t('Query planner memperkirakan 50% baris cocok, dan scan lebih murah untuk selektivitas setinggi itu.', 'The planner estimates 50% of rows match, and a scan is cheaper at that selectivity.'),
          feedback: t('Benar. Planner yang baik memang menolak indeks dalam kasus ini.', 'Correct. A good planner does turn the index down here.'),
        },
        {
          id: 'c',
          text: t('Indeks hanya bekerja untuk kolom angka.', 'Indexes only work on numeric columns.'),
          feedback: t('Indeks bisa dibuat untuk teks juga.', 'Indexes work on text columns too.'),
        },
        {
          id: 'd',
          text: t('Basis data selalu memakai scan untuk tabel di atas 1.000 baris.', 'Databases always scan tables over 1,000 rows.'),
          feedback: t('Justru tabel besar yang paling diuntungkan indeks, bila selektivitasnya rendah.', 'Large tables benefit most from indexes, when selectivity is low.'),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Query planner memakai statistik untuk memperkirakan berapa baris yang cocok. Untuk 50% baris, mengambil setiap baris lewat indeks butuh jauh lebih banyak halaman daripada membaca tabel secara berurutan. Indeks berguna untuk kolom dengan banyak nilai berbeda, di mana setiap nilai hanya cocok dengan sedikit baris.',
        'The query planner uses statistics to estimate how many rows match. For 50% of rows, fetching each row through the index needs far more pages than reading the table in order. Indexes help on columns with many distinct values, where each value matches only a few rows.',
      ),
    },
  ],
  glossary: [
    {
      id: 'bplus-tree',
      term: t('B+-tree', 'B+-tree'),
      definition: t(
        'Struktur indeks berbentuk pohon seimbang yang menyimpan kunci terurut; semua alamat baris ada di halaman daun.',
        'A balanced tree index structure that keeps keys in order; every row address lives in the leaf pages.',
      ),
    },
    {
      id: 'table-scan',
      term: t('Table scan', 'Table scan'),
      definition: t(
        'Membaca setiap halaman tabel dari awal sampai akhir dan memeriksa setiap baris.',
        'Reading every page of a table from start to end and checking every row.',
      ),
    },
    {
      id: 'selectivity',
      term: t('Selektivitas', 'Selectivity'),
      definition: t(
        'Bagian baris tabel yang cocok dengan sebuah kondisi, biasanya dinyatakan dalam persen.',
        'The share of a table’s rows that match a condition, usually given as a percentage.',
      ),
    },
    {
      id: 'non-clustered-index',
      term: t('Indeks non-clustered', 'Non-clustered index'),
      definition: t(
        'Indeks yang urutannya terpisah dari urutan fisik baris, sehingga baris yang berurutan di indeks bisa tersebar di banyak halaman data.',
        'An index whose order is separate from the physical row order, so rows next to each other in the index can be spread over many data pages.',
      ),
    },
  ],
  sources: [
    {
      id: 'bayer-mccreight-1972', title: 'Bayer, R. & McCreight, E. (1972). Organization and Maintenance of Large Ordered Indexes. Acta Informatica 1(3)',
      url: 'https://doi.org/10.1007/BF00288683', accessedOn: ACCESSED_ON,
    },
    {
      id: 'postgres-indexes', title: 'PostgreSQL Documentation: Chapter 11 Indexes',
      url: 'https://www.postgresql.org/docs/current/indexes.html', accessedOn: ACCESSED_ON,
    },
    {
      id: 'dsc7', title: 'Silberschatz, Korth & Sudarshan, Database System Concepts (Ch. 14 Indexing)',
      url: 'https://www.db-book.com/', version: '7th edition, McGraw-Hill 2019', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'dataPages = ceil(totalRows / rowsPerPage)            // 10000 / 100 = 100',
    'tableScan = dataPages',
    'equalityIndex = 1 root + 1 leaf + 1 data page          // = 3',
    'rangeIndex = 1 + ceil(matched / rowsPerPage) + matched // 30%: 1 + 30 + 3000 = 3031',
    'insertPages = 1 + indexCount                         // 3 indexes: 4',
    'choose the plan with fewer pages',
  ],
  messages,
};
