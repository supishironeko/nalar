import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the E05 simulator may emit. The content test checks both locales for each. */
export const E05_MESSAGE_KEYS = [
  'e05.preset.fiveCities.title', 'e05.preset.fiveCities.desc',
  'e05.preset.squareFour.title', 'e05.preset.squareFour.desc',
  'e05.act.addCity', 'e05.act.solve',
  'e05.exp.addCity', 'e05.exp.solved',
  'e05.pred.nnOptimal',
  'e05.err.invalidCoord', 'e05.err.exactTooLarge', 'e05.err.limitReason',
  'e05.grade.pass', 'e05.grade.fail',
] as const;

export type E05MessageKey = (typeof E05_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const E05_MESSAGE_PARAMS: Partial<Record<E05MessageKey, readonly string[]>> = {
  'e05.exp.addCity': ['id'],
  'e05.exp.solved': ['method', 'length'],
};

const messages: Record<E05MessageKey, LocalizedText> = {
  'e05.preset.fiveCities.title': t('Lima kota: tetangga terdekat belum optimal', 'Five cities: nearest neighbour is not optimal'),
  'e05.preset.fiveCities.desc': t(
    'Kota A(0,0), B(0,3), C(4,3), D(4,0), E(1,1), mulai dan kembali ke A. Tetangga terdekat menghasilkan 14,6503, sedangkan tur optimal 14,5765. Coba 2-opt untuk menutup selisihnya.',
    'Cities A(0,0), B(0,3), C(4,3), D(4,0), E(1,1), starting and ending at A. Nearest neighbour gives 14.6503, while the optimal tour is 14.5765. Try 2-opt to close the gap.',
  ),
  'e05.preset.squareFour.title': t('Empat titik persegi panjang', 'Four corners of a rectangle'),
  'e05.preset.squareFour.desc': t(
    'Hanya A, B, C, D di sudut persegi panjang 4 × 3. Di sini tetangga terdekat kebetulan langsung menemukan tur optimal sepanjang 14 (keliling persegi panjang).',
    'Only A, B, C, D at the corners of a 4 × 3 rectangle. Here nearest neighbour happens to find the optimal tour straight away, length 14 (the rectangle’s perimeter).',
  ),
  'e05.act.addCity': t('Tambah kota', 'Add a city'),
  'e05.act.solve': t('Cari tur', 'Find a tour'),
  'e05.exp.addCity': t(
    'Kota {id} ditambahkan. Tur lama dihapus karena tidak lagi mengunjungi semua kota.',
    'City {id} was added. The old tour is cleared because it no longer visits every city.',
  ),
  'e05.exp.solved': t(
    'Metode {method} menghasilkan tur sepanjang {length}. Tur mulai dan berakhir di A dan mengunjungi setiap kota tepat sekali. Bila jumlah kota cukup kecil, panjang optimal eksak ditampilkan sebagai pembanding.',
    'The {method} method produced a tour of length {length}. The tour starts and ends at A and visits every city exactly once. When there are few enough cities, the exact optimal length is shown for comparison.',
  ),
  'e05.pred.nnOptimal': t(
    'Sebelum melangkah: apakah tetangga terdekat dari A selalu menghasilkan tur terpendek? Tebak urutan kota yang akan dipilihnya.',
    'Before stepping: does nearest neighbour from A always produce the shortest tour? Guess the order in which it will pick the cities.',
  ),
  'e05.err.invalidCoord': t(
    'Koordinat kota harus angka berhingga. Masukkan x dan y sebagai bilangan, misalnya (2, 1).',
    'City coordinates must be finite numbers. Enter x and y as numbers, for example (2, 1).',
  ),
  'e05.err.exactTooLarge': t(
    'Metode eksak di simulator mencoba semua urutan, dan hanya diizinkan sampai 8 kota. Dengan 9 kota sudah ada 40.320 urutan dari A; angkanya meledak cepat. Pakai tetangga terdekat atau 2-opt.',
    'The simulator’s exact method tries every ordering and is only allowed up to 8 cities. With 9 cities there are already 40,320 orderings from A; the count explodes fast. Use nearest neighbour or 2-opt.',
  ),
  'e05.err.limitReason': t(
    'Jumlah kota dibatasi sampai 9 agar peta terbaca dan perbandingan dengan tur eksak masih mungkin untuk kasus kecil.',
    'The number of cities is capped at 9 so the map stays readable and comparison with the exact tour is still possible for small cases.',
  ),
  'e05.grade.pass': t(
    'Berhasil. Tur terakhir memenuhi syarat misi dan merupakan siklus tertutup yang mengunjungi setiap kota tepat sekali.',
    'Well done. The last tour meets the mission’s conditions and is a closed cycle visiting every city exactly once.',
  ),
  'e05.grade.fail': t(
    'Belum sesuai misi. Periksa metode yang dipakai dan apakah tur sudah dihitung untuk kota-kota pada preset ini.',
    'Not what the mission asks yet. Check the method used and whether a tour has been computed for this preset’s cities.',
  ),
};

export const E05_CONTENT: ModuleContent = {
  moduleId: 'E05',
  contentVersion: 1,
  summary: t(
    'Traveling Salesman Problem (TSP) mencari tur terpendek yang mengunjungi setiap kota tepat sekali lalu kembali ke awal. Jumlah tur tumbuh secara faktorial, jadi solusi eksak hanya praktis untuk sedikit kota. Modul ini membandingkan heuristik tetangga terdekat, perbaikan 2-opt, dan pencarian eksak, lengkap dengan selisihnya terhadap optimum.',
    'The Traveling Salesman Problem (TSP) looks for the shortest tour that visits every city exactly once and returns to the start. The number of tours grows factorially, so exact solutions are only practical for a few cities. This module compares the nearest-neighbour heuristic, 2-opt improvement and exact search, along with their gap to the optimum.',
  ),
  objectives: [
    t(
      'Menghitung jumlah tur berbeda untuk n kota simetris, (n − 1)!/2, dan menjelaskan mengapa brute force cepat menjadi mustahil.',
      'Count the distinct tours for n symmetric cities, (n − 1)!/2, and explain why brute force quickly becomes impossible.',
    ),
    t(
      'Menjalankan heuristik tetangga terdekat dengan tangan dan menghitung panjang turnya.',
      'Run the nearest-neighbour heuristic by hand and compute its tour length.',
    ),
    t(
      'Menjelaskan cara kerja 2-opt (membalik segmen untuk menghapus persilangan) dan menghitung selisih persen terhadap optimum eksak.',
      'Explain how 2-opt works (reversing a segment to remove a crossing) and compute the percentage gap to the exact optimum.',
    ),
  ],
  analogy: {
    text: t(
      'Bayangkan kurir paket kampus yang harus mampir ke lima gedung lalu kembali ke pos. Cara cepatnya: dari posisi sekarang, selalu datangi gedung terdekat yang belum dikunjungi (tetangga terdekat). Setelah rute jadi, kurir melihat peta dan menemukan dua jalan yang saling bersilangan; dengan membalik urutan beberapa gedung, persilangan itu hilang dan rutenya memendek (2-opt).',
      'Picture a campus parcel courier who must stop at five buildings and return to base. The quick way: from where you are, always go to the nearest building not yet visited (nearest neighbour). Once the route is done, the courier looks at the map and finds two paths that cross; by reversing the order of a few buildings, the crossing disappears and the route gets shorter (2-opt).',
    ),
    limits: t(
      'Analogi ini tidak sempurna. Kurir sungguhan memakai jalan, bukan garis lurus, sehingga jaraknya tidak Euclidean dan bisa berbeda arah (jalan satu arah). Kurir juga punya batas waktu, kapasitas, dan kemacetan yang berubah. Dan di dunia nyata, "melihat peta lalu memperbaiki" bisa diulang dengan banyak cara; 2-opt hanya satu jenis perbaikan dan bisa berhenti di rute yang belum terpendek.',
      'This analogy is not perfect. A real courier uses roads, not straight lines, so distances are not Euclidean and can differ by direction (one-way streets). Couriers also face time windows, capacity and changing traffic. And in reality, "looking at the map and improving" can be done in many ways; 2-opt is just one kind of improvement and can stop at a route that is not the shortest.',
    ),
  },
  example: t(
    'Kota A(0,0), B(0,3), C(4,3), D(4,0), E(1,1). Tetangga terdekat dari A: kota terdekat E (√2), dari E ke B (√5), lalu C (4), lalu D (3), kembali ke A (4). Total √2 + √5 + 4 + 3 + 4 = 14,6503. Tur optimal A → B → C → D → E → A = 3 + 4 + 3 + √10 + √2 = 14,5765. Selisih 0,0738, sekitar 0,51%. 2-opt membalik segmen E–B–C–D pada tur tetangga terdekat menjadi A → E → D → C → B → A, sepanjang 14,5765, yaitu tur optimal yang ditempuh terbalik.',
    'Cities A(0,0), B(0,3), C(4,3), D(4,0), E(1,1). Nearest neighbour from A: nearest city E (√2), from E to B (√5), then C (4), then D (3), back to A (4). Total √2 + √5 + 4 + 3 + 4 = 14.6503. The optimal tour A → B → C → D → E → A = 3 + 4 + 3 + √10 + √2 = 14.5765. The gap is 0.0738, about 0.51%. 2-opt reverses the segment E–B–C–D of the nearest-neighbour tour into A → E → D → C → B → A, length 14.5765, which is the optimal tour travelled backwards.',
  ),
  modelLimits: [
    t(
      'Jarak Euclidean simetris di bidang datar (jarak A ke B sama dengan B ke A). Jaringan jalan, jarak tidak simetris, jendela waktu, dan kapasitas kendaraan tidak dimodelkan.',
      'Symmetric Euclidean distances on a flat plane (A to B equals B to A). Road networks, asymmetric distances, time windows and vehicle capacity are not modelled.',
    ),
    t(
      'Solusi eksak mencoba semua (n − 1)! urutan dari A dan hanya diizinkan sampai 8 kota. Selisih terhadap optimum hanya ditampilkan bila acuan eksak tersedia. Solver nyata seperti Concorde memakai branch-and-cut; Held-Karp (pemrograman dinamis) berjalan dalam O(n²·2ⁿ).',
      'The exact solution tries all (n − 1)! orderings from A and is only allowed up to 8 cities. The gap to the optimum is shown only when an exact reference exists. Real solvers such as Concorde use branch-and-cut; Held-Karp (dynamic programming) runs in O(n²·2ⁿ).',
    ),
    t(
      'Tetangga terdekat selalu mulai dari A dan memecah seri jarak dengan urutan kota. 2-opt memakai perbaikan pertama yang ditemukan dan berhenti saat tidak ada pertukaran yang memendekkan tur (optimum lokal 2-opt).',
      'Nearest neighbour always starts at A and breaks distance ties by city order. 2-opt applies the first improvement it finds and stops when no swap shortens the tour (a 2-opt local optimum).',
    ),
    t(
      'Panjang tur dibulatkan 4 desimal dan dibandingkan dengan toleransi kecil. Heuristik yang lebih kuat (Or-opt, Lin-Kernighan, LKH) tidak disertakan.',
      'Tour lengths are rounded to 4 decimals and compared with a small tolerance. Stronger heuristics (Or-opt, Lin-Kernighan, LKH) are not included.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'five-cities-oracle',
      title: t('Demo terpandu: tetangga terdekat, lalu 2-opt', 'Guided demo: nearest neighbour, then 2-opt'),
      body: t(
        'Lima kota, mulai dari A.\n\n1. Sebelum menghitung, tebak urutan tetangga terdekat. Dari A, jarak ke E = √2 ≈ 1,41 paling kecil. Dari E, B = √5 ≈ 2,24 lebih dekat daripada D = √10 ≈ 3,16. Lalu C, lalu D, kembali ke A. Panjang 14,6503. Pembanding eksak 14,5765, selisih 0,51%.\n2. Jalankan 2-opt. Ia mencoba membalik setiap segmen tur dan menerima pembalikan yang memendekkan tur. Hasil: A → E → D → C → B → A = 14,5765, sama dengan optimum.\n\nPerhatikan langkah serakah di awal: memilih E karena paling dekat terasa bijak, tetapi memaksa perjalanan panjang D → A di akhir. 2-opt memperbaikinya dengan mengubah urutan kunjungan.',
        'Five cities, starting at A.\n\n1. Before computing, guess the nearest-neighbour order. From A, the distance to E = √2 ≈ 1.41 is smallest. From E, B = √5 ≈ 2.24 is closer than D = √10 ≈ 3.16. Then C, then D, back to A. Length 14.6503. The exact reference is 14.5765, a 0.51% gap.\n2. Run 2-opt. It tries reversing every segment of the tour and accepts reversals that shorten it. Result: A → E → D → C → B → A = 14.5765, equal to the optimum.\n\nNotice the greedy step at the start: picking E because it is closest feels wise, but it forces the long D → A trip at the end. 2-opt fixes this by changing the visiting order.',
      ),
    },
    {
      id: 'factorial-growth',
      presetId: 'five-cities-oracle',
      title: t('Mengapa jumlah tur meledak', 'Why the number of tours explodes'),
      body: t(
        'Dengan kota awal tetap, ada (n − 1)! urutan. Karena tur dan kebalikannya sama panjang, jumlah tur berbeda adalah (n − 1)!/2.\n\n- n = 5: 4!/2 = 12 tur.\n- n = 9: 8!/2 = 20.160 tur.\n- n = 15: 14!/2 ≈ 43,6 miliar tur.\n- n = 30: lebih dari 10³⁰ tur.\n\nKomputer yang memeriksa satu miliar tur per detik butuh puluhan detik untuk 15 kota, tetapi lebih lama dari umur alam semesta untuk 30 kota. Itulah mengapa TSP disebut NP-hard dan mengapa heuristik dipakai di praktik. Simulator membatasi metode eksak sampai 8 kota.',
        'With a fixed starting city there are (n − 1)! orderings. Because a tour and its reverse have the same length, the number of distinct tours is (n − 1)!/2.\n\n- n = 5: 4!/2 = 12 tours.\n- n = 9: 8!/2 = 20,160 tours.\n- n = 15: 14!/2 ≈ 43.6 billion tours.\n- n = 30: more than 10³⁰ tours.\n\nA computer checking a billion tours per second needs tens of seconds for 15 cities, but longer than the age of the universe for 30. That is why TSP is called NP-hard and why heuristics are used in practice. The simulator limits the exact method to 8 cities.',
      ),
    },
    {
      id: 'two-opt',
      presetId: 'five-cities-oracle',
      title: t('2-opt: menghapus persilangan', '2-opt: removing crossings'),
      body: t(
        '2-opt mengambil dua sisi tur, misalnya (a, b) dan (c, d), lalu menggantinya dengan (a, c) dan (b, d). Caranya: membalik urutan kota di antara keduanya. Bila dua sisi saling bersilangan di peta, penggantian ini selalu memendekkan tur (ketidaksamaan segitiga).\n\n2-opt mengulang pertukaran ini selama masih ada yang memendekkan tur. Saat berhenti, tur disebut "optimal terhadap 2-opt": tidak ada satu pembalikan pun yang membantu. Itu belum tentu optimum global. Pada lima kota contoh, 2-opt kebetulan sampai ke optimum; pada peta yang lebih besar, sering tersisa selisih beberapa persen.',
        '2-opt takes two edges of the tour, say (a, b) and (c, d), and replaces them with (a, c) and (b, d). It does this by reversing the order of the cities between them. When two edges cross on the map, this swap always shortens the tour (triangle inequality).\n\n2-opt repeats such swaps as long as one shortens the tour. When it stops, the tour is "2-optimal": no single reversal helps. That is not necessarily the global optimum. On the five example cities 2-opt happens to reach the optimum; on bigger maps a gap of a few percent often remains.',
      ),
    },
    {
      id: 'gap-measure',
      presetId: 'square-four',
      title: t('Mengukur mutu heuristik dengan selisih', 'Measuring heuristic quality with the gap'),
      body: t(
        'Selisih (gap) = (panjang heuristik − panjang optimum) / panjang optimum × 100%. Untuk lima kota: (14,6503 − 14,5765) / 14,5765 ≈ 0,51%.\n\nPada preset empat titik persegi panjang, tetangga terdekat dari A memilih B (3), lalu C (4), lalu D (3), kembali ke A (4): total 14 = keliling persegi panjang = optimum. Gap 0%. Ini contoh bahwa heuristik bisa saja optimal, tetapi tidak ada jaminan.\n\nGap hanya bisa dihitung bila optimum diketahui. Pada soal besar, peneliti membandingkan dengan batas bawah (lower bound) yang terbukti, sehingga yang dilaporkan adalah "paling buruk sekian persen dari optimum".',
        'Gap = (heuristic length − optimal length) / optimal length × 100%. For the five cities: (14.6503 − 14.5765) / 14.5765 ≈ 0.51%.\n\nIn the four-corner rectangle preset, nearest neighbour from A picks B (3), then C (4), then D (3), back to A (4): total 14 = the rectangle’s perimeter = optimum. Gap 0%. This shows a heuristic can be optimal, but there is no guarantee.\n\nThe gap can only be computed when the optimum is known. On large problems, researchers compare against a proven lower bound, so what they report is "at worst this many percent from optimal".',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'greedy-is-optimal',
      mistake: t(
        'Menganggap memilih kota terdekat di setiap langkah pasti memberi tur terpendek.',
        'Assuming that picking the nearest city at every step must give the shortest tour.',
      ),
      why: t(
        'Setiap langkah memang lokal-terbaik, jadi totalnya terasa pasti terbaik.',
        'Each step is locally best, so the total feels like it must be best.',
      ),
      fix: t(
        'Ingat contoh lima kota: tetangga terdekat 14,6503, optimum 14,5765. Pilihan serakah di awal bisa memaksa jalan panjang di akhir.',
        'Recall the five-city example: nearest neighbour 14.6503, optimum 14.5765. A greedy choice early on can force a long leg at the end.',
      ),
    },
    {
      id: 'count-tours-n-factorial',
      mistake: t(
        'Menghitung jumlah tur untuk 5 kota sebagai 5! = 120.',
        'Counting the tours for 5 cities as 5! = 120.',
      ),
      why: t(
        'Menyusun 5 benda memang punya 5! urutan, dan mudah lupa bahwa tur adalah siklus.',
        'Arranging 5 objects does have 5! orders, and it is easy to forget a tour is a cycle.',
      ),
      fix: t(
        'Tetapkan kota awal (bagi n) dan anggap arah bolak-balik sama (bagi 2): (5 − 1)!/2 = 12.',
        'Fix the starting city (divide by n) and treat both directions as the same (divide by 2): (5 − 1)!/2 = 12.',
      ),
    },
    {
      id: 'two-opt-global',
      mistake: t(
        'Mengira 2-opt selalu berakhir di optimum global.',
        'Thinking 2-opt always ends at the global optimum.',
      ),
      why: t(
        'Pada contoh kecil di modul ini 2-opt memang sampai ke optimum.',
        'On the small example in this module 2-opt does reach the optimum.',
      ),
      fix: t(
        '2-opt berhenti di optimum lokal: tidak ada satu pembalikan yang membantu. Pada peta besar, sering masih ada selisih dari optimum.',
        '2-opt stops at a local optimum: no single reversal helps. On big maps, a gap to the optimum often remains.',
      ),
    },
  ],
  challenges: [
    {
      id: 'e05-ch-compare-gap',
      kind: 'concept',
      difficulty: 'beginner',
      presetId: 'five-cities-oracle',
      title: t('Ukur seberapa jauh tetangga terdekat dari optimum', 'Measure how far nearest neighbour is from optimal'),
      scenario: t(
        'Unit logistik kampus memakai aturan "selalu ke gedung terdekat" untuk kurir. Kepala unit ingin tahu berapa persen rute itu lebih panjang dari rute terbaik pada lima titik antar.',
        'The campus logistics unit uses the rule "always go to the nearest building" for its courier. The head of the unit wants to know how many percent longer that route is than the best route on five delivery points.',
      ),
      prediction: t(
        'Berapa panjang tur tetangga terdekat dari A, dan berapa persen selisihnya dari tur optimal 14,5765?',
        'What is the length of the nearest-neighbour tour from A, and how many percent is its gap from the optimal tour of 14.5765?',
      ),
      mission: t(
        'Hitung sebuah tur untuk lima kota dengan pembanding eksak yang tersedia, lalu catat panjang tur, panjang optimum, dan selisih persennya.',
        'Compute a tour for the five cities with the exact reference available, then note the tour length, the optimal length and the percentage gap.',
      ),
      hints: [
        t(
          'Mulai dari A dan selalu pilih kota terdekat yang belum dikunjungi. Hitung jarak dengan √(Δx² + Δy²).',
          'Start at A and always pick the nearest unvisited city. Compute distances with √(Δx² + Δy²).',
        ),
        t(
          'Urutannya A → E → B → C → D → A. Jumlahkan √2 + √5 + 4 + 3 + 4.',
          'The order is A → E → B → C → D → A. Add √2 + √5 + 4 + 3 + 4.',
        ),
        t(
          'Panjang 14,6503. Gap = (14,6503 − 14,5765)/14,5765 × 100% ≈ 0,51%.',
          'Length 14.6503. Gap = (14.6503 − 14.5765)/14.5765 × 100% ≈ 0.51%.',
        ),
      ],
      acceptance: t(
        'Sebuah tur tertutup sudah dihitung (mulai dan berakhir di kota yang sama) dan panjang optimum eksak tersedia sebagai pembanding.',
        'A closed tour has been computed (starting and ending at the same city) and the exact optimal length is available for comparison.',
      ),
      discussion: t(
        'Jawaban prediksi: 14,6503, sekitar 0,51% lebih panjang dari optimum. Untuk lima titik selisihnya kecil, tetapi pada ratusan titik, tetangga terdekat biasanya berakhir sekitar 20–25% di atas optimum. Bagi unit logistik, selisih beberapa persen per hari bisa berarti banyak bahan bakar per tahun, sehingga perbaikan seperti 2-opt layak dipakai.',
        'Prediction answer: 14.6503, about 0.51% longer than optimal. For five points the gap is small, but on hundreds of points nearest neighbour typically ends up around 20–25% above optimal. For a logistics unit, a few percent a day can add up to a lot of fuel per year, so improvements such as 2-opt are worth using.',
      ),
    },
    {
      id: 'e05-ch-improve-2opt',
      kind: 'application',
      difficulty: 'intermediate',
      presetId: 'five-cities-oracle',
      title: t('Perpendek rute dengan 2-opt', 'Shorten the route with 2-opt'),
      scenario: t(
        'Setelah melihat selisih 0,51%, kepala unit logistik meminta rute yang lebih pendek tanpa mencoba semua kemungkinan secara manual.',
        'Having seen the 0.51% gap, the head of logistics asks for a shorter route without trying every possibility by hand.',
      ),
      mission: t(
        'Hasilkan tur sepanjang 14,5765 untuk lima kota dengan metode 2-opt atau eksak.',
        'Produce a tour of length 14.5765 for the five cities using 2-opt or the exact method.',
      ),
      hints: [
        t(
          'Lihat tur tetangga terdekat di peta. Adakah dua garis yang bersilangan atau sisi yang terlalu panjang?',
          'Look at the nearest-neighbour tour on the map. Are there two lines that cross, or an edge that is too long?',
        ),
        t(
          '2-opt membalik urutan sebagian kota. Membalik E–B–C–D menjadi D–C–B–E menghapus sisi panjang D → A.',
          '2-opt reverses part of the visiting order. Reversing E–B–C–D into D–C–B–E removes the long D → A edge.',
        ),
        t(
          'Pilih metode 2-opt lalu cari tur. Hasilnya A → E → D → C → B → A = 14,5765. Metode eksak juga sah.',
          'Pick the 2-opt method and find a tour. The result is A → E → D → C → B → A = 14.5765. The exact method is also valid.',
        ),
      ],
      acceptance: t(
        'Tur terakhir dihitung dengan 2-opt atau eksak dan panjangnya 14,5765 (toleransi 0,001).',
        'The last tour was computed with 2-opt or the exact method and its length is 14.5765 (tolerance 0.001).',
      ),
      discussion: t(
        'Dua jalan sah: 2-opt memperbaiki tur heuristik secara lokal, sedangkan metode eksak memeriksa semua urutan. Untuk lima kota keduanya cepat. Untuk 50 kota, metode eksak brute force mustahil, sementara 2-opt tetap berjalan cepat dan biasanya memberi tur beberapa persen dari optimum. Tur 2-opt di sini adalah tur optimal yang ditempuh terbalik, dan karena jaraknya simetris, panjangnya sama.',
        'Both paths are valid: 2-opt improves a heuristic tour locally, while the exact method checks every ordering. For five cities both are quick. For 50 cities brute-force exact search is impossible, while 2-opt still runs fast and usually lands within a few percent of optimal. The 2-opt tour here is the optimal tour travelled in reverse, and because distances are symmetric, its length is the same.',
      ),
    },
  ],
  quiz: [
    {
      id: 'e05-q1-tour-count',
      prompt: t(
        'Berapa banyak tur berbeda untuk 5 kota dengan jarak simetris?',
        'How many distinct tours are there for 5 cities with symmetric distances?',
      ),
      options: [
        {
          id: 'a',
          text: t('120 tur', '120 tours'),
          feedback: t(
            '5! menghitung setiap kota awal dan setiap arah sebagai tur berbeda.',
            '5! counts every starting city and every direction as a different tour.',
          ),
        },
        {
          id: 'b',
          text: t('24 tur', '24 tours'),
          feedback: t(
            '(5 − 1)! = 24 sudah menetapkan kota awal, tetapi tur dan kebalikannya masih dihitung dua kali.',
            '(5 − 1)! = 24 fixes the starting city, but a tour and its reverse are still counted twice.',
          ),
        },
        {
          id: 'c',
          text: t('12 tur', '12 tours'),
          feedback: t(
            'Tepat. (5 − 1)!/2 = 12.',
            'Exactly. (5 − 1)!/2 = 12.',
          ),
        },
        {
          id: 'd',
          text: t('25 tur', '25 tours'),
          feedback: t(
            '5² menghitung pasangan kota, bukan urutan kunjungan.',
            '5² counts pairs of cities, not visiting orders.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Tetapkan kota awal: (n − 1)! urutan. Arah maju dan mundur memberi panjang yang sama: bagi 2. Untuk n = 5: 24/2 = 12. Untuk n = 9 angkanya sudah 20.160.',
        'Fix the starting city: (n − 1)! orderings. Forward and backward give the same length: divide by 2. For n = 5: 24/2 = 12. For n = 9 the number is already 20,160.',
      ),
    },
    {
      id: 'e05-q2-nn-first-pick',
      prompt: t(
        'Kota A(0,0), B(0,3), C(4,3), D(4,0), E(1,1). Kota mana yang dikunjungi pertama oleh tetangga terdekat dari A, dan berapa jaraknya?',
        'Cities A(0,0), B(0,3), C(4,3), D(4,0), E(1,1). Which city does nearest neighbour from A visit first, and how far is it?',
      ),
      options: [
        {
          id: 'a',
          text: t('B, jarak 3', 'B, distance 3'),
          feedback: t(
            'B memang dekat, tetapi E lebih dekat lagi.',
            'B is close, but E is closer still.',
          ),
        },
        {
          id: 'b',
          text: t('E, jarak √2 ≈ 1,41', 'E, distance √2 ≈ 1.41'),
          feedback: t(
            'Benar. √(1² + 1²) = √2, paling kecil dari semua jarak dari A.',
            'Correct. √(1² + 1²) = √2, the smallest of all distances from A.',
          ),
        },
        {
          id: 'c',
          text: t('D, jarak 4', 'D, distance 4'),
          feedback: t(
            'D berjarak 4, lebih jauh dari B (3) dan E (√2).',
            'D is 4 away, further than B (3) and E (√2).',
          ),
        },
        {
          id: 'd',
          text: t('C, jarak 5', 'C, distance 5'),
          feedback: t(
            'C justru kota terjauh dari A.',
            'C is in fact the farthest city from A.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Jarak dari A: B = 3, C = 5, D = 4, E = √2 ≈ 1,41. Tetangga terdekat memilih E. Turnya kemudian A → E → B → C → D → A dengan panjang 14,6503.',
        'Distances from A: B = 3, C = 5, D = 4, E = √2 ≈ 1.41. Nearest neighbour picks E. The tour then goes A → E → B → C → D → A with length 14.6503.',
      ),
    },
    {
      id: 'e05-q3-gap-percent',
      prompt: t(
        'Heuristik menghasilkan 14,6503 dan optimum eksak 14,5765. Berapa selisih persennya?',
        'A heuristic gives 14.6503 and the exact optimum is 14.5765. What is the percentage gap?',
      ),
      options: [
        {
          id: 'a',
          text: t('Sekitar 7,38%', 'About 7.38%'),
          feedback: t(
            '0,0738 adalah selisih mutlak; ia harus dibagi panjang optimum sebelum dikali 100.',
            '0.0738 is the absolute gap; it must be divided by the optimal length before multiplying by 100.',
          ),
        },
        {
          id: 'b',
          text: t('Sekitar 0,07%', 'About 0.07%'),
          feedback: t(
            'Ini seperti membagi selisih dengan 100, bukan dengan panjang optimum.',
            'This is like dividing the gap by 100 instead of by the optimal length.',
          ),
        },
        {
          id: 'c',
          text: t('Sekitar 0,51%', 'About 0.51%'),
          feedback: t(
            'Tepat. 0,0738/14,5765 × 100% ≈ 0,51%.',
            'Exactly. 0.0738/14.5765 × 100% ≈ 0.51%.',
          ),
        },
        {
          id: 'd',
          text: t('Tepat 1%', 'Exactly 1%'),
          feedback: t(
            'Hitung ulang: selisihnya kurang dari separuh persen.',
            'Recompute: the gap is less than half a percent.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Gap = (heuristik − optimum)/optimum × 100% = (14,6503 − 14,5765)/14,5765 × 100% ≈ 0,51%. Gap hanya bisa dihitung bila optimum diketahui, misalnya dari metode eksak pada sedikit kota.',
        'Gap = (heuristic − optimum)/optimum × 100% = (14.6503 − 14.5765)/14.5765 × 100% ≈ 0.51%. The gap can only be computed when the optimum is known, for example from the exact method on a few cities.',
      ),
    },
    {
      id: 'e05-q4-two-opt-stop',
      prompt: t(
        'Kapan 2-opt berhenti, dan apa yang dijamin oleh tur hasilnya?',
        'When does 2-opt stop, and what does its resulting tour guarantee?',
      ),
      options: [
        {
          id: 'a',
          text: t('Setelah mencoba semua tur; hasilnya optimum global', 'After trying every tour; the result is the global optimum'),
          feedback: t(
            'Itu brute force. 2-opt hanya mencoba pembalikan segmen dari tur saat ini.',
            'That is brute force. 2-opt only tries segment reversals of the current tour.',
          ),
        },
        {
          id: 'b',
          text: t('Setelah satu kali pembalikan; hasilnya pasti lebih pendek dari optimum', 'After one reversal; the result is surely shorter than optimal'),
          feedback: t(
            'Tidak ada tur yang lebih pendek dari optimum, dan 2-opt bisa melakukan banyak pembalikan.',
            'No tour is shorter than the optimum, and 2-opt can perform many reversals.',
          ),
        },
        {
          id: 'c',
          text: t('Setelah 10 iterasi tetap; hasilnya selalu sama dengan tetangga terdekat', 'After a fixed 10 iterations; the result always equals nearest neighbour'),
          feedback: t(
            '2-opt tidak dibatasi jumlah iterasi tetap, dan pada contoh ini hasilnya berbeda dari tetangga terdekat.',
            '2-opt is not bound to a fixed iteration count, and in this example its result differs from nearest neighbour.',
          ),
        },
        {
          id: 'd',
          text: t('Saat tidak ada pembalikan segmen yang memendekkan tur; hasilnya optimum lokal', 'When no segment reversal shortens the tour; the result is a local optimum'),
          feedback: t(
            'Benar. Tur 2-optimal belum tentu optimum global.',
            'Correct. A 2-optimal tour is not necessarily the global optimum.',
          ),
        },
      ],
      correctOptionId: 'd',
      explanation: t(
        '2-opt terus menerima pembalikan yang memendekkan tur dan berhenti saat tidak ada lagi. Tur itu optimal terhadap lingkungan 2-opt, tetapi bisa saja ada tur lebih pendek yang butuh perubahan lebih besar (misalnya 3-opt atau Lin-Kernighan).',
        '2-opt keeps accepting reversals that shorten the tour and stops when none is left. That tour is optimal with respect to the 2-opt neighbourhood, but a shorter tour may still exist that needs a bigger change (for example 3-opt or Lin-Kernighan).',
      ),
    },
  ],
  glossary: [
    {
      id: 'tour',
      term: t('Tur', 'Tour'),
      definition: t(
        'Siklus yang mengunjungi setiap kota tepat sekali lalu kembali ke kota awal.',
        'A cycle that visits every city exactly once and returns to the starting city.',
      ),
    },
    {
      id: 'nearest-neighbour',
      term: t('Tetangga terdekat', 'Nearest neighbour'),
      definition: t(
        'Heuristik serakah: dari kota sekarang, selalu pergi ke kota terdekat yang belum dikunjungi.',
        'A greedy heuristic: from the current city, always go to the nearest unvisited city.',
      ),
    },
    {
      id: 'two-opt',
      term: t('2-opt', '2-opt'),
      definition: t(
        'Perbaikan lokal yang mengganti dua sisi tur dengan membalik segmen di antaranya.',
        'A local improvement that replaces two tour edges by reversing the segment between them.',
      ),
    },
    {
      id: 'optimality-gap',
      term: t('Selisih terhadap optimum (gap)', 'Optimality gap'),
      definition: t(
        '(panjang heuristik − panjang optimum)/panjang optimum × 100%.',
        '(heuristic length − optimal length)/optimal length × 100%.',
      ),
    },
    {
      id: 'np-hard',
      term: t('NP-hard', 'NP-hard'),
      definition: t(
        'Kelas soal yang tidak diketahui punya algoritma waktu polinomial; TSP termasuk di dalamnya.',
        'A class of problems with no known polynomial-time algorithm; TSP belongs to it.',
      ),
    },
  ],
  sources: [
    {
      id: 'croes-1958', title: 'Croes, G. A. (1958). A method for solving traveling-salesman problems. Operations Research 6(6):791–812',
      url: 'https://doi.org/10.1287/opre.6.6.791', version: '1958', accessedOn: ACCESSED_ON,
    },
    {
      id: 'held-karp-1962', title: 'Held, M. & Karp, R. M. (1962). A dynamic programming approach to sequencing problems. J. SIAM 10(1):196–210',
      url: 'https://doi.org/10.1137/0110015', version: '1962', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'nearest_neighbour: tour = [A]; while unvisited: tour.append(closest unvisited to tour[-1]); close the cycle',
    'two_opt(tour): repeat while improved:',
    '  for i in 1..n-2, k in i+1..n-1:',
    '    candidate = tour[:i] + reverse(tour[i..k]) + tour[k+1:]',
    '    if length(candidate) < length(tour): tour = candidate; improved = true',
    'exact (n <= 8): try every ordering of the other cities after A; keep the shortest',
    'gap% = (length - optimum) / optimum * 100',
  ],
  messages,
};
