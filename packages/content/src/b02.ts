import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the B02 simulator may emit. The content test checks both locales for each. */
export const B02_MESSAGE_KEYS = [
  'b02.preset.oracleHoles.title', 'b02.preset.oracleHoles.desc',
  'b02.preset.coalesceDemo.title', 'b02.preset.coalesceDemo.desc',
  'b02.act.setStrategy', 'b02.act.allocate', 'b02.act.free',
  'b02.exp.strategy', 'b02.exp.allocated', 'b02.exp.fragmentationFail', 'b02.exp.free', 'b02.exp.coalesce',
  'b02.pred.fragmentation',
  'b02.err.limitReason', 'b02.err.invalidSize', 'b02.err.invalidProcess', 'b02.err.duplicateProcess', 'b02.err.notFound',
  'b02.grade.pass', 'b02.grade.fail',
] as const;

export type B02MessageKey = (typeof B02_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const B02_MESSAGE_PARAMS: Partial<Record<B02MessageKey, readonly string[]>> = {
  'b02.exp.strategy': ['strategy'],
  'b02.exp.allocated': ['processId', 'size', 'start'],
  'b02.exp.fragmentationFail': ['size', 'free', 'largest'],
  'b02.exp.free': ['processId'],
  'b02.exp.coalesce': ['processId', 'merged'],
};

const messages: Record<B02MessageKey, LocalizedText> = {
  'b02.preset.oracleHoles.title': t('Lima hole tetap', 'Five fixed holes'),
  'b02.preset.oracleHoles.desc': t(
    'Memori 1700 unit berisi lima hole bebas berurutan: 100, 500, 200, 300, 600. Hole dipisahkan batas tetap sehingga tidak bisa digabung. Permintaan demo: P1 = 212, P2 = 417, P3 = 112, P4 = 426.',
    'A 1700-unit memory with five free holes in address order: 100, 500, 200, 300, 600. The holes are separated by fixed boundaries, so they cannot merge. Demo requests: P1 = 212, P2 = 417, P3 = 112, P4 = 426.',
  ),
  'b02.preset.coalesceDemo.title': t('Bebaskan lalu gabungkan', 'Free, then merge'),
  'b02.preset.coalesceDemo.desc': t(
    'Memori 1000 unit yang bersambung: A = 300 di alamat 0, B = 200 di 300, C = 100 di 500, dan hole 400 di 600. Membebaskan blok yang bersebelahan dengan hole membuat hole-hole itu bergabung.',
    'A contiguous 1000-unit memory: A = 300 at address 0, B = 200 at 300, C = 100 at 500, and a 400 hole at 600. Freeing blocks next to a hole makes those holes merge.',
  ),
  'b02.act.setStrategy': t('Pilih strategi', 'Choose strategy'),
  'b02.act.allocate': t('Alokasikan', 'Allocate'),
  'b02.act.free': t('Bebaskan', 'Free'),
  'b02.exp.strategy': t(
    'Strategi diatur ke {strategy}. Memori dikembalikan ke keadaan awal preset agar perbandingan antarstrategi adil.',
    'Strategy set to {strategy}. Memory is reset to the preset’s starting state so strategies can be compared fairly.',
  ),
  'b02.exp.allocated': t(
    '{processId} mendapat {size} unit mulai alamat {start}. Sisa hole yang dipakai, bila ada, tetap menjadi hole yang lebih kecil.',
    '{processId} got {size} units starting at address {start}. Whatever is left of the hole used, if anything, stays as a smaller hole.',
  ),
  'b02.exp.fragmentationFail': t(
    'Permintaan {size} unit gagal. Total memori bebas {free} unit, tetapi hole terbesar hanya {largest} unit. Bila total bebas cukup tetapi tidak ada satu hole yang cukup, inilah fragmentasi eksternal.',
    'The request for {size} units failed. Total free memory is {free} units, but the largest hole is only {largest} units. When the total is enough but no single hole is, that is external fragmentation.',
  ),
  'b02.exp.free': t(
    'Blok milik {processId} dibebaskan dan menjadi hole. Tidak ada hole yang bersebelahan dengannya, jadi tidak ada penggabungan.',
    'The block owned by {processId} was freed and became a hole. No hole sits right next to it, so nothing merged.',
  ),
  'b02.exp.coalesce': t(
    'Blok milik {processId} dibebaskan, lalu hole yang bersebelahan digabung ({merged} penggabungan). Satu hole besar lebih berguna daripada beberapa hole kecil.',
    'The block owned by {processId} was freed, then adjacent holes were merged ({merged} merges). One big hole is more useful than several small ones.',
  ),
  'b02.pred.fragmentation': t(
    'Permintaan ini gagal. Sebelum membaca penjelasan, tebak: apakah total memori bebas benar-benar kurang, atau memorinya ada tetapi terpecah-pecah?',
    'This request failed. Before reading the explanation, guess: is total free memory really too small, or is the memory there but broken into pieces?',
  ),
  'b02.err.limitReason': t(
    'Jumlah blok dibatasi agar peta memori tetap terbaca. Allocator nyata mengelola jutaan blok.',
    'The number of blocks is capped so the memory map stays readable. Real allocators manage millions of blocks.',
  ),
  'b02.err.invalidSize': t(
    'Ukuran permintaan harus bilangan bulat lebih dari 0.',
    'The request size must be a whole number greater than 0.',
  ),
  'b02.err.invalidProcess': t(
    'Nama proses tidak boleh kosong.',
    'The process name cannot be empty.',
  ),
  'b02.err.duplicateProcess': t(
    'Proses dengan nama itu sudah memegang blok memori. Pakai nama lain atau bebaskan blok lamanya dulu.',
    'A process with that name already holds a memory block. Use another name or free its old block first.',
  ),
  'b02.err.notFound': t(
    'Tidak ada blok yang dipegang proses itu, jadi tidak ada yang bisa dibebaskan.',
    'No block is held by that process, so there is nothing to free.',
  ),
  'b02.grade.pass': t(
    'Berhasil. Keadaan memori sesuai dengan target tantangan.',
    'Well done. The memory state matches the challenge target.',
  ),
  'b02.grade.fail': t(
    'Belum sesuai. Periksa strategi, proses yang mendapat memori, dan apakah hole sudah tergabung.',
    'Not yet. Check the strategy, which processes got memory, and whether holes have merged.',
  ),
};

export const B02_CONTENT: ModuleContent = {
  moduleId: 'B02',
  contentVersion: 1,
  summary: t(
    'Sistem operasi harus memilih hole bebas mana yang dipakai untuk setiap permintaan memori. Modul ini membandingkan First Fit, Best Fit, dan Worst Fit pada deret permintaan yang sama, dan menunjukkan fragmentasi eksternal serta penggabungan (coalescing) hole yang bersebelahan.',
    'The operating system must choose which free hole to use for every memory request. This module compares First Fit, Best Fit and Worst Fit on the same request sequence, and shows external fragmentation and the merging (coalescing) of adjacent holes.',
  ),
  objectives: [
    t(
      'Menelusuri penempatan First Fit, Best Fit, dan Worst Fit untuk satu deret permintaan dan menghitung hole yang tersisa.',
      'Trace First Fit, Best Fit and Worst Fit placements for one request sequence and compute the holes left over.',
    ),
    t(
      'Menjelaskan fragmentasi eksternal: permintaan gagal walau total memori bebas cukup.',
      'Explain external fragmentation: a request fails even though total free memory is enough.',
    ),
    t(
      'Menjelaskan kapan hole bisa digabung dan mengapa penggabungan membantu permintaan besar.',
      'Explain when holes can merge and why merging helps large requests.',
    ),
  ],
  analogy: {
    text: t(
      'Bayangkan kursi kosong di aula saat seminar. Setiap rombongan mahasiswa ingin duduk berdampingan dalam satu baris. First Fit menaruh rombongan di deretan kosong pertama yang cukup. Best Fit mencari deretan kosong yang paling pas agar sisa kursi sedikit. Worst Fit memilih deretan kosong terpanjang. Bila kursi kosong tersebar di banyak baris pendek, rombongan besar tidak bisa duduk bersama walau total kursi kosongnya banyak.',
      'Picture empty seats in a hall during a seminar. Each group of students wants to sit together in one row. First Fit puts a group in the first empty stretch that is long enough. Best Fit looks for the empty stretch that fits most tightly so few seats are left over. Worst Fit picks the longest empty stretch. If empty seats are scattered over many short stretches, a big group cannot sit together even though the total number of empty seats is large.',
    ),
    limits: t(
      'Analogi ini berhenti berlaku di beberapa titik. Di aula, orang bisa bergeser untuk merapatkan kursi kosong, sedangkan blok memori yang sedang dipakai proses tidak bisa dipindah begitu saja tanpa compaction yang mahal. Kursi juga berukuran sama, sedangkan blok memori bisa berukuran apa saja. Allocator nyata juga menyimpan metadata dan menyelaraskan alamat, yang tidak ada dalam analogi ini.',
      'The analogy breaks down in places. In a hall people can shuffle along to close up empty seats, while memory blocks in use by a process cannot simply be moved without costly compaction. Seats are all the same size, while memory blocks can be any size. Real allocators also store metadata and align addresses, which this analogy leaves out.',
    ),
  },
  example: t(
    'Hole [100, 500, 200, 300, 600], permintaan 212, 417, 112, 426. First Fit: 212 di hole 500 (sisa 288), 417 di hole 600 (sisa 183), 112 di sisa 288 (sisa 176), lalu 426 GAGAL walau total bebas 959, karena hole terbesar hanya 300. Best Fit: 212 di 300, 417 di 500, 112 di 200, 426 di 600; semua berhasil dan sisa bebas 533. Worst Fit: 212 di 600, 417 di 500, 112 di sisa 388, lalu 426 gagal.',
    'Holes [100, 500, 200, 300, 600], requests 212, 417, 112, 426. First Fit: 212 into the 500 hole (288 left), 417 into the 600 hole (183 left), 112 into the 288 remainder (176 left), then 426 FAILS even though 959 is free, because the largest hole is only 300. Best Fit: 212 into 300, 417 into 500, 112 into 200, 426 into 600; all succeed and 533 stays free. Worst Fit: 212 into 600, 417 into 500, 112 into the 388 remainder, then 426 fails.',
  ),
  modelLimits: [
    t(
      'Satu ruang alamat bersambung tanpa paging, tanpa header blok, dan tanpa penyelarasan alamat (alignment). Blok dialokasikan dari awal hole, dan sisa hole tetap di belakangnya.',
      'A single contiguous address space with no paging, no block headers and no address alignment. A block is allocated from the start of a hole, and the rest of the hole stays after it.',
    ),
    t(
      'Fragmentasi internal tidak dimodelkan: setiap proses mendapat tepat ukuran yang diminta. Allocator nyata membulatkan ukuran ke kelas tertentu sehingga ada ruang terbuang di dalam blok.',
      'Internal fragmentation is not modelled: every process gets exactly the size it asked for. Real allocators round sizes up to classes, so some space inside a block is wasted.',
    ),
    t(
      'Penggabungan hanya untuk hole yang benar-benar bersebelahan. Pada preset lima hole, hole dipisahkan batas tetap dan tidak pernah tergabung. Compaction (memindahkan blok terpakai) tidak disimulasikan.',
      'Merging only happens for holes that are truly adjacent. In the five-hole preset, holes are separated by fixed boundaries and never merge. Compaction (moving used blocks) is not simulated.',
    ),
    t(
      'Mengganti strategi mengembalikan memori ke keadaan awal preset. Allocator nyata (glibc malloc, jemalloc, buddy dan slab allocator di kernel) memakai kelas ukuran, bin, dan metadata yang jauh lebih rumit.',
      'Changing strategy resets memory to the preset’s starting state. Real allocators (glibc malloc, jemalloc, the kernel’s buddy and slab allocators) use size classes, bins and far more elaborate metadata.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'oracle-holes',
      title: t('Demo terpandu: First Fit gagal di permintaan terakhir', 'Guided demo: First Fit fails on the last request'),
      body: t(
        'Strategi awal adalah First Fit: telusuri hole dari alamat terkecil dan pakai yang pertama cukup.\n\n1. P1 = 212: hole 100 terlalu kecil, hole 500 cukup. Sisa 288.\n2. P2 = 417: hole 100, 288, 200, 300 terlalu kecil. Hole 600 cukup. Sisa 183.\n3. P3 = 112: hole 100 terlalu kecil, sisa 288 cukup. Sisa 176.\n4. P4 = 426: hole yang tersisa 100, 176, 200, 300, 183. Tidak ada yang mencapai 426. Gagal.\n\nSebelum membaca penjelasan, jumlahkan hole yang tersisa: 100 + 176 + 200 + 300 + 183 = 959. Memori bebasnya hampir dua kali lipat permintaan, tetapi terpecah-pecah. Inilah fragmentasi eksternal. Invarian tetap berlaku: terpakai 741 + bebas 959 = 1700.',
        'The starting strategy is First Fit: scan holes from the lowest address and use the first one that is big enough.\n\n1. P1 = 212: hole 100 is too small, hole 500 fits. 288 left.\n2. P2 = 417: holes 100, 288, 200, 300 are too small. Hole 600 fits. 183 left.\n3. P3 = 112: hole 100 is too small, the 288 remainder fits. 176 left.\n4. P4 = 426: the remaining holes are 100, 176, 200, 300, 183. None reaches 426. It fails.\n\nBefore reading the explanation, add up the remaining holes: 100 + 176 + 200 + 300 + 183 = 959. Free memory is almost twice the request, but it is broken into pieces. That is external fragmentation. The invariant still holds: used 741 + free 959 = 1700.',
      ),
    },
    {
      id: 'three-strategies',
      presetId: 'oracle-holes',
      title: t('Tiga strategi, tiga hasil', 'Three strategies, three outcomes'),
      body: t(
        'Ganti strategi lalu ulangi permintaan yang sama. Memori kembali ke keadaan awal setiap kali strategi diganti.\n\n- First Fit: pakai hole pertama yang cukup. Cepat karena berhenti mencari begitu ketemu. Pada data ini 426 gagal.\n- Best Fit: pakai hole terkecil yang masih cukup. 212 → 300 (sisa 88), 417 → 500 (sisa 83), 112 → 200 (sisa 88), 426 → 600 (sisa 174). Semua berhasil. Hole besar disimpan untuk permintaan besar.\n- Worst Fit: pakai hole terbesar. 212 → 600 (sisa 388), 417 → 500 (sisa 83), 112 → sisa 388 (sisa 276), 426 gagal. Ide di balik Worst Fit adalah menyisakan potongan besar, tetapi di sini ia justru menghabiskan hole terbesar terlalu awal.\n\nTidak ada strategi yang selalu menang. Best Fit sering meninggalkan serpihan kecil (di sini 83 dan 88) yang hampir tidak pernah terpakai lagi.',
        'Change the strategy and repeat the same requests. Memory resets to its starting state whenever the strategy changes.\n\n- First Fit: use the first hole that is big enough. Fast, because it stops searching as soon as it finds one. On this data 426 fails.\n- Best Fit: use the smallest hole that is still big enough. 212 → 300 (88 left), 417 → 500 (83 left), 112 → 200 (88 left), 426 → 600 (174 left). All succeed. Big holes are kept for big requests.\n- Worst Fit: use the largest hole. 212 → 600 (388 left), 417 → 500 (83 left), 112 → the 388 remainder (276 left), 426 fails. The idea behind Worst Fit is to leave big pieces, but here it uses up the largest hole too early.\n\nNo strategy always wins. Best Fit often leaves tiny slivers (83 and 88 here) that are rarely usable again.',
      ),
    },
    {
      id: 'coalescing',
      presetId: 'coalesce-demo',
      title: t('Penggabungan hole yang bersebelahan', 'Merging adjacent holes'),
      body: t(
        'Pada preset ini memori bersambung: A [0, 300), B [300, 500), C [500, 600), hole [600, 1000).\n\n1. Bebaskan B. Hole baru [300, 500) = 200 muncul, tetapi C masih berada di antara hole itu dan hole [600, 1000). Total bebas 600, hole terbesar 400. Permintaan 500 akan gagal.\n2. Bebaskan C. Sekarang [300, 500), [500, 600), dan [600, 1000) bersebelahan, jadi ketiganya digabung menjadi satu hole [300, 1000) = 700.\n3. Alokasikan 500. Berhasil, mulai alamat 300.\n\nPenggabungan hanya mungkin bila hole benar-benar bersebelahan. Membebaskan memori tanpa menggabungkan hole akan menumpuk serpihan kecil, dan fragmentasi makin parah seiring waktu.',
        'In this preset memory is contiguous: A [0, 300), B [300, 500), C [500, 600), hole [600, 1000).\n\n1. Free B. A new hole [300, 500) = 200 appears, but C still sits between it and the [600, 1000) hole. Total free is 600, largest hole 400. A request for 500 would fail.\n2. Free C. Now [300, 500), [500, 600) and [600, 1000) are adjacent, so all three merge into one hole [300, 1000) = 700.\n3. Allocate 500. It succeeds, starting at address 300.\n\nMerging is only possible when holes are truly adjacent. Freeing memory without merging holes piles up small slivers, and fragmentation gets worse over time.',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'total-free-is-enough',
      mistake: t(
        'Menganggap permintaan pasti berhasil bila total memori bebas lebih besar dari permintaan.',
        'Assuming a request must succeed when total free memory exceeds the request.',
      ),
      why: t(
        'Total bebas mudah dihitung dan terasa seperti ukuran "memori yang tersedia".',
        'Total free memory is easy to compute and feels like the measure of "available memory".',
      ),
      fix: t(
        'Pada alokasi bersambung, yang menentukan adalah hole terbesar. Bandingkan permintaan dengan hole terbesar, bukan dengan total bebas.',
        'With contiguous allocation, the largest hole is what matters. Compare the request with the largest hole, not with the total free.',
      ),
    },
    {
      id: 'best-fit-always-best',
      mistake: t(
        'Mengira Best Fit selalu strategi terbaik karena namanya.',
        'Thinking Best Fit is always the best strategy because of its name.',
      ),
      why: t(
        'Pada contoh di modul ini Best Fit memang satu-satunya yang berhasil, sehingga mudah digeneralisasi.',
        'In this module’s example Best Fit really is the only one that succeeds, so it is easy to generalise.',
      ),
      fix: t(
        'Ingat bahwa hasilnya bergantung pada deret permintaan. Best Fit harus memeriksa semua hole dan cenderung meninggalkan serpihan kecil yang sulit dipakai.',
        'Remember that the outcome depends on the request sequence. Best Fit must check every hole and tends to leave small slivers that are hard to use.',
      ),
    },
    {
      id: 'merge-non-adjacent',
      mistake: t(
        'Menggabungkan dua hole yang tidak bersebelahan.',
        'Merging two holes that are not adjacent.',
      ),
      why: t(
        'Pada diagram, dua hole terlihat dekat walau ada blok terpakai di antaranya.',
        'On a diagram, two holes look close even with a used block between them.',
      ),
      fix: t(
        'Hole bisa digabung hanya bila alamat akhir hole pertama sama dengan alamat awal hole kedua. Periksa batas alamatnya, bukan jarak di gambar.',
        'Holes can merge only when the end address of the first equals the start address of the second. Check the address bounds, not the distance on the picture.',
      ),
    },
  ],
  challenges: [
    {
      id: 'b02-ch-best-fit',
      kind: 'concept',
      difficulty: 'beginner',
      presetId: 'oracle-holes',
      title: t('Muat keempat proses', 'Fit all four processes'),
      scenario: t(
        'Server praktikum menerima empat proses berurutan: P1 = 212, P2 = 417, P3 = 112, P4 = 426. Dengan First Fit, P4 selalu gagal dan mahasiswa yang menjalankannya harus menunggu.',
        'A lab server receives four processes in order: P1 = 212, P2 = 417, P3 = 112, P4 = 426. With First Fit, P4 always fails and the student running it must wait.',
      ),
      prediction: t(
        'Dengan Best Fit, di hole mana setiap permintaan ditempatkan, dan apakah P4 = 426 berhasil?',
        'With Best Fit, which hole does each request land in, and does P4 = 426 succeed?',
      ),
      mission: t(
        'Pilih strategi yang membuat P1, P2, P3, dan P4 semuanya mendapat memori, lalu alokasikan keempatnya dengan nama dan ukuran di atas.',
        'Choose the strategy that lets P1, P2, P3 and P4 all get memory, then allocate all four with the names and sizes above.',
      ),
      hints: [
        t(
          'First Fit menghabiskan hole 600 untuk P2. Strategi mana yang menyimpan hole besar untuk permintaan besar?',
          'First Fit uses up the 600 hole for P2. Which strategy saves big holes for big requests?',
        ),
        t(
          'Best Fit memilih hole terkecil yang masih cukup. Untuk 212, hole terkecil yang cukup adalah 300.',
          'Best Fit picks the smallest hole that is still big enough. For 212, the smallest hole that fits is 300.',
        ),
        t(
          'Pilih Best Fit, lalu alokasikan P1 = 212, P2 = 417, P3 = 112, P4 = 426. Hasilnya 212 → 300, 417 → 500, 112 → 200, 426 → 600.',
          'Choose Best Fit, then allocate P1 = 212, P2 = 417, P3 = 112, P4 = 426. The result is 212 → 300, 417 → 500, 112 → 200, 426 → 600.',
        ),
      ],
      acceptance: t(
        'Strategi Best Fit aktif dan P1, P2, P3, serta P4 masing-masing memegang blok memori.',
        'The Best Fit strategy is active and P1, P2, P3 and P4 each hold a memory block.',
      ),
      discussion: t(
        'Jawaban prediksi: 212 → hole 300, 417 → hole 500, 112 → hole 200, dan 426 → hole 600; semua berhasil, dengan sisa bebas 533 (100, 83, 88, 88, 174). Best Fit berhasil karena tidak memakai hole 600 sampai benar-benar dibutuhkan. Namun Best Fit juga meninggalkan serpihan 83 dan 88 yang kecil sekali. Dengan deret permintaan lain, First Fit bisa unggul. Pelajarannya: strategi alokasi adalah kompromi, dan hasilnya bergantung pada pola permintaan.',
        'Prediction answer: 212 → hole 300, 417 → hole 500, 112 → hole 200 and 426 → hole 600; all succeed, with 533 left free (100, 83, 88, 88, 174). Best Fit succeeds because it does not touch the 600 hole until it is really needed. But Best Fit also leaves very small slivers of 83 and 88. With a different request sequence, First Fit can come out ahead. The lesson: an allocation strategy is a trade-off, and the result depends on the request pattern.',
      ),
    },
    {
      id: 'b02-ch-coalesce',
      kind: 'application',
      difficulty: 'beginner',
      presetId: 'coalesce-demo',
      title: t('Buat ruang untuk proses besar', 'Make room for a big process'),
      scenario: t(
        'Memori berisi A = 300, B = 200, C = 100, dan hole 400. Proses baru D butuh 500 unit bersambung. Proses B dan C sudah selesai dan boleh dibebaskan.',
        'Memory holds A = 300, B = 200, C = 100 and a 400 hole. A new process D needs 500 contiguous units. Processes B and C have finished and may be freed.',
      ),
      mission: t(
        'Bebaskan blok yang perlu agar hole bergabung, lalu alokasikan proses D berukuran minimal 500.',
        'Free the blocks needed so holes merge, then allocate a process D of at least 500.',
      ),
      hints: [
        t(
          'Saat ini hole terbesar 400. Blok mana yang bersebelahan langsung dengan hole itu?',
          'Right now the largest hole is 400. Which block sits right next to that hole?',
        ),
        t(
          'Membebaskan B saja belum cukup, karena C masih memisahkan hole B dari hole 400.',
          'Freeing B alone is not enough, because C still separates B’s hole from the 400 hole.',
        ),
        t(
          'Bebaskan C (atau B lalu C). Hole bergabung menjadi 500 atau 700, lalu alokasikan D = 500.',
          'Free C (or B then C). The holes merge into 500 or 700, then allocate D = 500.',
        ),
      ],
      acceptance: t(
        'Setidaknya satu penggabungan hole sudah terjadi, dan ada proses yang memegang blok berukuran 500 atau lebih.',
        'At least one hole merge has happened, and some process holds a block of 500 or more.',
      ),
      discussion: t(
        'Membebaskan C saja sudah cukup: [500, 600) bergabung dengan [600, 1000) menjadi hole 500. Membebaskan B dan C menghasilkan hole 700 di alamat 300, yang memberi sisa ruang 200 setelah D. Perhatikan bahwa membebaskan B saja membuat total bebas 600 tetapi hole terbesar tetap 400, sehingga D tetap gagal. Allocator nyata menggabungkan hole yang bersebelahan setiap kali blok dibebaskan karena alasan ini.',
        'Freeing C alone is enough: [500, 600) merges with [600, 1000) into a 500 hole. Freeing B and C gives a 700 hole at address 300, leaving 200 spare after D. Notice that freeing only B makes 600 free in total but the largest hole stays 400, so D still fails. Real allocators merge adjacent holes every time a block is freed for exactly this reason.',
      ),
    },
  ],
  quiz: [
    {
      id: 'b02-q1-external-fragmentation',
      prompt: t(
        'Setelah First Fit menempatkan 212, 417, dan 112, permintaan 426 gagal padahal total memori bebas 959. Mengapa?',
        'After First Fit places 212, 417 and 112, a request for 426 fails even though 959 is free in total. Why?',
      ),
      options: [
        {
          id: 'a',
          text: t('Karena memori bebas tersebar di beberapa hole dan yang terbesar hanya 300.', 'Because free memory is spread over several holes and the largest is only 300.'),
          feedback: t(
            'Benar. Inilah fragmentasi eksternal.',
            'Correct. This is external fragmentation.',
          ),
        },
        {
          id: 'b',
          text: t('Karena First Fit tidak boleh dipakai untuk permintaan di atas 400.', 'Because First Fit may not be used for requests above 400.'),
          feedback: t(
            'Tidak ada batas ukuran untuk First Fit. Masalahnya ada pada bentuk hole yang tersisa.',
            'First Fit has no size limit. The problem is the shape of the holes that are left.',
          ),
        },
        {
          id: 'c',
          text: t('Karena ada fragmentasi internal di dalam blok P1, P2, dan P3.', 'Because there is internal fragmentation inside the P1, P2 and P3 blocks.'),
          feedback: t(
            'Model ini memberi setiap proses ukuran yang tepat, jadi tidak ada fragmentasi internal.',
            'This model gives each process exactly its size, so there is no internal fragmentation.',
          ),
        },
        {
          id: 'd',
          text: t('Karena memori yang terpakai lebih besar dari memori bebas.', 'Because used memory is larger than free memory.'),
          feedback: t(
            'Terpakai 741 dan bebas 959, jadi justru memori bebas lebih besar.',
            'Used is 741 and free is 959, so free memory is actually larger.',
          ),
        },
      ],
      correctOptionId: 'a',
      explanation: t(
        'Hole yang tersisa adalah 100, 176, 200, 300, dan 183. Jumlahnya 959, tetapi alokasi bersambung butuh satu hole yang cukup besar, dan yang terbesar hanya 300. Ruang bebas yang terpecah sehingga tidak bisa memenuhi permintaan disebut fragmentasi eksternal.',
        'The remaining holes are 100, 176, 200, 300 and 183. They add up to 959, but contiguous allocation needs one hole that is big enough, and the largest is only 300. Free space broken up so that it cannot serve a request is called external fragmentation.',
      ),
    },
    {
      id: 'b02-q2-best-fit-212',
      prompt: t(
        'Hole bebas: 100, 500, 200, 300, 600. Dengan Best Fit, di hole mana permintaan 212 ditempatkan?',
        'Free holes: 100, 500, 200, 300, 600. With Best Fit, which hole does a 212 request go into?',
      ),
      options: [
        {
          id: 'a',
          text: t('Hole 500, karena itu hole pertama yang cukup.', 'The 500 hole, because it is the first one that fits.'),
          feedback: t(
            'Itu aturan First Fit.',
            'That is the First Fit rule.',
          ),
        },
        {
          id: 'b',
          text: t('Hole 600, karena itu hole terbesar.', 'The 600 hole, because it is the largest.'),
          feedback: t(
            'Itu aturan Worst Fit.',
            'That is the Worst Fit rule.',
          ),
        },
        {
          id: 'c',
          text: t('Hole 200, karena paling dekat dengan 212.', 'The 200 hole, because it is closest to 212.'),
          feedback: t(
            'Hole 200 terlalu kecil untuk 212. Best Fit hanya memilih dari hole yang cukup.',
            'The 200 hole is too small for 212. Best Fit only chooses among holes that fit.',
          ),
        },
        {
          id: 'd',
          text: t('Hole 300, karena itu hole terkecil yang masih cukup.', 'The 300 hole, because it is the smallest one that still fits.'),
          feedback: t(
            'Benar. Sisanya hanya 88.',
            'Correct. Only 88 is left over.',
          ),
        },
      ],
      correctOptionId: 'd',
      explanation: t(
        'Hole yang cukup untuk 212 adalah 500, 300, dan 600. Best Fit memilih yang terkecil di antaranya, yaitu 300, sehingga sisa yang terbuang paling sedikit (88). Hole 500 dan 600 tetap utuh untuk permintaan besar berikutnya.',
        'The holes that fit 212 are 500, 300 and 600. Best Fit picks the smallest of them, 300, so the leftover is as small as possible (88). The 500 and 600 holes stay whole for later large requests.',
      ),
    },
    {
      id: 'b02-q3-coalesce-condition',
      prompt: t(
        'Memori: A [0, 300), B [300, 500) bebas, C [500, 600) terpakai, hole [600, 1000). Setelah C dibebaskan, hole terbesar berukuran berapa?',
        'Memory: A [0, 300), B [300, 500) free, C [500, 600) used, hole [600, 1000). After C is freed, how big is the largest hole?',
      ),
      options: [
        {
          id: 'a',
          text: t('400, karena hole tidak pernah digabung.', '400, because holes never merge.'),
          feedback: t(
            'Hole yang bersebelahan digabung setelah blok dibebaskan.',
            'Adjacent holes are merged after a block is freed.',
          ),
        },
        {
          id: 'b',
          text: t('500, gabungan C dan hole [600, 1000) saja.', '500, merging only C and the [600, 1000) hole.'),
          feedback: t(
            'Hole B [300, 500) juga bersebelahan dengan C, jadi ikut tergabung.',
            'The B hole [300, 500) is also adjacent to C, so it merges too.',
          ),
        },
        {
          id: 'c',
          text: t('700, karena [300, 500), [500, 600), dan [600, 1000) bersebelahan.', '700, because [300, 500), [500, 600) and [600, 1000) are adjacent.'),
          feedback: t(
            'Benar. Ketiganya menjadi satu hole [300, 1000).',
            'Correct. All three become one hole [300, 1000).',
          ),
        },
        {
          id: 'd',
          text: t('1000, seluruh memori menjadi bebas.', '1000, all memory becomes free.'),
          feedback: t(
            'A masih memegang [0, 300), jadi tidak seluruh memori bebas.',
            'A still holds [0, 300), so not all memory is free.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Setelah C dibebaskan, ada tiga hole dengan batas alamat yang bersambung: 300–500, 500–600, dan 600–1000. Hole bersebelahan digabung menjadi satu hole 300–1000 berukuran 700. A tetap memegang 0–300 dan memisahkan hole ini dari awal memori.',
        'Once C is freed, there are three holes with touching address bounds: 300–500, 500–600 and 600–1000. Adjacent holes merge into one hole 300–1000 of size 700. A still holds 0–300 and separates this hole from the start of memory.',
      ),
    },
    {
      id: 'b02-q4-worst-fit',
      prompt: t(
        'Dengan Worst Fit pada hole 100, 500, 200, 300, 600 dan permintaan 212, 417, 112, 426, apa yang terjadi pada 426?',
        'With Worst Fit on holes 100, 500, 200, 300, 600 and requests 212, 417, 112, 426, what happens to 426?',
      ),
      options: [
        {
          id: 'a',
          text: t('Berhasil di hole 600.', 'It succeeds in the 600 hole.'),
          feedback: t(
            'Hole 600 sudah dipakai 212 di langkah pertama, karena Worst Fit memilih hole terbesar.',
            'The 600 hole was already used by 212 in the first step, because Worst Fit picks the largest hole.',
          ),
        },
        {
          id: 'b',
          text: t('Gagal, karena hole terbesar yang tersisa hanya 300.', 'It fails, because the largest remaining hole is only 300.'),
          feedback: t(
            'Benar. Hole yang tersisa 100, 83, 200, 300, 276.',
            'Correct. The remaining holes are 100, 83, 200, 300, 276.',
          ),
        },
        {
          id: 'c',
          text: t('Berhasil di sisa hole 500.', 'It succeeds in what is left of the 500 hole.'),
          feedback: t(
            'Sisa hole 500 hanya 83 setelah 417 ditempatkan di sana.',
            'Only 83 of the 500 hole is left after 417 is placed there.',
          ),
        },
        {
          id: 'd',
          text: t('Gagal, karena total memori bebas kurang dari 426.', 'It fails, because total free memory is below 426.'),
          feedback: t(
            'Total bebas 959, jauh di atas 426. Penyebabnya fragmentasi, bukan kekurangan total.',
            'Total free is 959, well above 426. The cause is fragmentation, not a shortage in total.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Worst Fit: 212 → hole 600 (sisa 388), 417 → hole 500 (sisa 83), 112 → sisa 388 (sisa 276). Hole yang tersisa 100, 83, 200, 300, 276 dengan total 959, tetapi yang terbesar 300. Jadi 426 gagal, sama seperti First Fit, walau sisa hole-nya berbeda.',
        'Worst Fit: 212 → hole 600 (388 left), 417 → hole 500 (83 left), 112 → the 388 remainder (276 left). The remaining holes are 100, 83, 200, 300, 276, totalling 959, but the largest is 300. So 426 fails, just as with First Fit, although the leftover holes differ.',
      ),
    },
  ],
  glossary: [
    {
      id: 'hole',
      term: t('Hole', 'Hole'),
      definition: t(
        'Rentang alamat memori bersambung yang sedang bebas dan bisa diberikan ke proses.',
        'A contiguous range of memory addresses that is currently free and can be given to a process.',
      ),
    },
    {
      id: 'external-fragmentation',
      term: t('Fragmentasi eksternal', 'External fragmentation'),
      definition: t(
        'Keadaan ketika total memori bebas cukup tetapi terpecah menjadi hole-hole yang masing-masing terlalu kecil untuk sebuah permintaan.',
        'The situation where total free memory is enough but is split into holes that are each too small for a request.',
      ),
    },
    {
      id: 'internal-fragmentation',
      term: t('Fragmentasi internal', 'Internal fragmentation'),
      definition: t(
        'Ruang terbuang di dalam blok yang sudah dialokasikan karena blok lebih besar dari yang diminta. Tidak dimodelkan di modul ini.',
        'Space wasted inside an allocated block because the block is larger than requested. Not modelled in this module.',
      ),
    },
    {
      id: 'coalescing',
      term: t('Penggabungan (coalescing)', 'Coalescing'),
      definition: t(
        'Menyatukan hole yang bersebelahan menjadi satu hole yang lebih besar setelah sebuah blok dibebaskan.',
        'Joining adjacent holes into one larger hole after a block is freed.',
      ),
    },
  ],
  sources: [
    {
      id: 'os-concepts-10', title: 'Silberschatz, Galvin & Gagne, Operating System Concepts (§9.2 Contiguous Memory Allocation)',
      url: 'https://www.os-book.com/OS10/', version: '10th edition, Wiley 2018', accessedOn: ACCESSED_ON,
    },
    {
      id: 'ostep-17', title: 'Arpaci-Dusseau & Arpaci-Dusseau, Operating Systems: Three Easy Pieces (Ch. 17 Free-Space Management)',
      url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/', version: 'Version 1.10', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'allocate(size): candidates <- holes with hole.size >= size (in address order)',
    '  first fit: pick candidates[0]; best fit: smallest; worst fit: largest',
    '  if none: fail (external fragmentation if total free >= size)',
    '  split hole: [start, start + size) used, remainder stays a hole',
    'free(p): mark p’s block as a hole; merge with neighbours whose bounds touch',
    'invariant: used + free = total',
  ],
  messages,
};
