import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the B04 simulator may emit. The content test checks both locales for each. */
export const B04_MESSAGE_KEYS = [
  'b04.preset.classic20.title', 'b04.preset.classic20.desc',
  'b04.preset.belady.title', 'b04.preset.belady.desc',
  'b04.act.config', 'b04.act.run',
  'b04.exp.config', 'b04.exp.run', 'b04.exp.optimal',
  'b04.pred.faultCount',
  'b04.err.limitReason', 'b04.err.invalidFrames',
  'b04.grade.pass', 'b04.grade.fail',
] as const;

export type B04MessageKey = (typeof B04_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const B04_MESSAGE_PARAMS: Partial<Record<B04MessageKey, readonly string[]>> = {
  'b04.exp.config': ['algorithm', 'frames'],
  'b04.exp.run': ['algorithm', 'faults', 'hits'],
  'b04.exp.optimal': ['faults', 'hits'],
};

const messages: Record<B04MessageKey, LocalizedText> = {
  'b04.preset.classic20.title': t('Deret klasik 20 referensi', 'The classic 20-reference string'),
  'b04.preset.classic20.desc': t(
    'Deret 7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1 dengan 3 frame. Cocok untuk membandingkan FIFO, LRU, dan Optimal pada data yang sama.',
    'The string 7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1 with 3 frames. Good for comparing FIFO, LRU and Optimal on the same data.',
  ),
  'b04.preset.belady.title': t('Anomali Belady', 'Belady’s anomaly'),
  'b04.preset.belady.desc': t(
    'Deret 1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5. Dengan FIFO, menambah frame dari 3 ke 4 justru menambah page fault.',
    'The string 1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5. With FIFO, adding a frame (from 3 to 4) actually increases page faults.',
  ),
  'b04.act.config': t('Atur algoritma dan frame', 'Set algorithm and frames'),
  'b04.act.run': t('Jalankan', 'Run'),
  'b04.exp.config': t(
    'Algoritma {algorithm} dengan {frames} frame. Hasil lama dihapus; jalankan lagi untuk mengisi tabel frame.',
    'Algorithm {algorithm} with {frames} frames. The old result is cleared; run again to fill the frame table.',
  ),
  'b04.exp.run': t(
    '{algorithm} selesai: {faults} page fault dan {hits} hit. Setiap referensi pasti salah satunya, jadi fault + hit = panjang deret.',
    '{algorithm} finished: {faults} page faults and {hits} hits. Every reference is one or the other, so faults + hits = string length.',
  ),
  'b04.exp.optimal': t(
    'Optimal selesai: {faults} page fault dan {hits} hit. Untuk setiap penggantian, Optimal melihat ke depan dan membuang halaman yang paling lama tidak dipakai lagi. Ini batas bawah, bukan algoritma yang bisa dipakai OS sungguhan.',
    'Optimal finished: {faults} page faults and {hits} hits. For each replacement, Optimal looks ahead and evicts the page not needed for the longest time. This is a lower bound, not an algorithm a real OS can use.',
  ),
  'b04.pred.faultCount': t(
    'Sebelum menjalankan, tebak berapa page fault yang akan terjadi. Ingat bahwa frame awalnya kosong.',
    'Before running, guess how many page faults there will be. Remember that the frames start empty.',
  ),
  'b04.err.limitReason': t(
    'Deret referensi dibatasi 1 sampai 30 halaman agar tabel frame tetap terbaca di layar.',
    'The reference string is limited to 1 to 30 pages so the frame table stays readable on screen.',
  ),
  'b04.err.invalidFrames': t(
    'Jumlah frame harus bilangan bulat dari 1 sampai 8.',
    'The number of frames must be a whole number from 1 to 8.',
  ),
  'b04.grade.pass': t(
    'Berhasil. Algoritma, jumlah frame, dan jumlah page fault sesuai dengan target.',
    'Well done. The algorithm, frame count and number of page faults match the target.',
  ),
  'b04.grade.fail': t(
    'Belum sesuai. Periksa algoritma dan jumlah frame, lalu jalankan lagi dan hitung page fault-nya.',
    'Not yet. Check the algorithm and the frame count, then run again and count the page faults.',
  ),
};

export const B04_CONTENT: ModuleContent = {
  moduleId: 'B04',
  contentVersion: 1,
  summary: t(
    'Saat halaman yang dibutuhkan tidak ada di memori dan semua frame penuh, sistem operasi harus memilih halaman yang dibuang. Modul ini membandingkan FIFO, LRU, dan Optimal pada deret referensi yang sama, termasuk anomali Belady: menambah frame bisa menambah page fault pada FIFO.',
    'When a needed page is not in memory and every frame is full, the operating system must choose a page to evict. This module compares FIFO, LRU and Optimal on the same reference string, including Belady’s anomaly: adding frames can increase page faults under FIFO.',
  ),
  objectives: [
    t(
      'Menelusuri isi frame langkah demi langkah untuk FIFO, LRU, dan Optimal, lalu menghitung page fault dan hit.',
      'Trace frame contents step by step for FIFO, LRU and Optimal, then count page faults and hits.',
    ),
    t(
      'Menjelaskan mengapa Optimal tidak bisa diterapkan secara langsung tetapi tetap berguna sebagai pembanding.',
      'Explain why Optimal cannot be implemented directly but is still useful as a benchmark.',
    ),
    t(
      'Menunjukkan anomali Belady dengan FIFO dan menjelaskan mengapa LRU tidak mengalaminya.',
      'Demonstrate Belady’s anomaly with FIFO and explain why LRU does not suffer from it.',
    ),
  ],
  analogy: {
    text: t(
      'Bayangkan meja belajar yang hanya muat tiga buku, sedangkan buku lain ada di rak di seberang ruangan. Setiap kali butuh buku yang tidak ada di meja (page fault), Anda harus berjalan ke rak dan, bila meja penuh, mengembalikan satu buku. FIFO mengembalikan buku yang paling lama di meja. LRU mengembalikan buku yang paling lama tidak dibuka. Optimal mengembalikan buku yang paling lama lagi baru akan dibutuhkan, seolah Anda sudah tahu jadwal belajar ke depan.',
      'Picture a study desk that fits only three books, while the rest sit on a shelf across the room. Each time you need a book not on the desk (a page fault), you must walk to the shelf and, if the desk is full, put one book back. FIFO returns the book that has been on the desk longest. LRU returns the book not opened for the longest time. Optimal returns the book that will not be needed again for the longest time, as if you already knew your study plan.',
    ),
    limits: t(
      'Analogi ini menyederhanakan beberapa hal. Mengambil buku dari rak butuh beberapa detik, sedangkan page fault nyata bisa jutaan kali lebih lambat dari akses memori biasa karena melibatkan disk. Buku yang Anda coret-coret harus dicatat ulang sebelum dikembalikan; di OS nyata ini adalah halaman "dirty" yang harus ditulis ke disk, dan modul ini tidak memodelkannya. Selain itu, OS menjalankan banyak proses yang berebut frame, sedangkan meja ini hanya milik Anda.',
      'The analogy simplifies a few things. Fetching a book from the shelf takes seconds, while a real page fault can be millions of times slower than a normal memory access because it involves the disk. A book you scribbled in must be copied out before returning it; in a real OS that is a "dirty" page that must be written to disk, which this module does not model. An OS also runs many processes competing for frames, while this desk is yours alone.',
    ),
  },
  example: t(
    'Deret klasik 7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1 dengan 3 frame: FIFO menghasilkan 15 fault, LRU 12 fault, dan Optimal 9 fault. Deret 1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5 dengan FIFO: 9 fault pada 3 frame, tetapi 10 fault pada 4 frame. Itulah anomali Belady.',
    'The classic string 7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1 with 3 frames: FIFO gives 15 faults, LRU 12 faults and Optimal 9 faults. The string 1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5 with FIFO: 9 faults with 3 frames, but 10 faults with 4 frames. That is Belady’s anomaly.',
  ),
  modelLimits: [
    t(
      'Satu proses dengan jumlah frame tetap. Tidak ada dirty bit, penulisan balik ke disk, TLB, atau prefetch. Fault awal saat frame masih kosong tetap dihitung sebagai fault.',
      'One process with a fixed number of frames. There is no dirty bit, write-back to disk, TLB or prefetching. The initial faults while frames are still empty do count as faults.',
    ),
    t(
      'Optimal (algoritma MIN dari Belady) tidak bisa diterapkan secara online karena membutuhkan seluruh referensi masa depan. Simulator menandai bahwa Optimal "mengintip" ke depan. Bila beberapa halaman tidak pernah dipakai lagi, yang dibuang adalah yang paling awal dimuat.',
      'Optimal (Belady’s MIN algorithm) cannot be implemented online because it needs every future reference. The simulator marks that Optimal "peeks" ahead. When several pages are never used again, the one loaded earliest is evicted.',
    ),
    t(
      'LRU di sini tepat: setiap akses mencatat waktunya. OS nyata memakai aproksimasi LRU yang lebih murah, seperti algoritma clock (second-chance) atau dua daftar LRU di Linux.',
      'LRU here is exact: every access records its time. Real operating systems use cheaper LRU approximations, such as the clock (second-chance) algorithm or Linux’s two LRU lists.',
    ),
    t(
      'Jumlah frame 1 sampai 8 dan deret 1 sampai 30 referensi, agar tabel tetap terbaca.',
      'Frame counts from 1 to 8 and strings of 1 to 30 references, so the table stays readable.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'classic-20',
      title: t('Demo terpandu: FIFO lalu LRU', 'Guided demo: FIFO, then LRU'),
      body: t(
        'Deret klasik dengan 3 frame.\n\n1. Jalankan FIFO. Tiga referensi pertama (7, 0, 1) selalu fault karena frame masih kosong. Referensi ke-4 (2) membuang 7, halaman yang paling awal masuk. Referensi ke-5 (0) adalah hit. Teruskan sampai akhir: FIFO menghasilkan 15 fault dan 5 hit.\n2. Ganti ke LRU dengan 3 frame, lalu jalankan. Pada referensi ke-6 (3), FIFO membuang 0 karena 0 masuk paling awal, padahal 0 baru saja dipakai di referensi ke-5. LRU justru membuang 1, yang paling lama tidak dipakai. Akibatnya referensi ke-7 (0) menjadi hit di LRU. Total LRU: 12 fault dan 8 hit.\n\nPerhatikan invarian di kedua hasil: fault + hit = 20, panjang deret.',
        'The classic string with 3 frames.\n\n1. Run FIFO. The first three references (7, 0, 1) are always faults because the frames start empty. The 4th reference (2) evicts 7, the page that arrived first. The 5th reference (0) is a hit. Continue to the end: FIFO gives 15 faults and 5 hits.\n2. Switch to LRU with 3 frames, then run. At the 6th reference (3), FIFO evicts 0 because 0 arrived earliest, even though 0 was just used at the 5th reference. LRU evicts 1 instead, the page unused for the longest time. As a result the 7th reference (0) is a hit under LRU. LRU total: 12 faults and 8 hits.\n\nNotice the invariant in both results: faults + hits = 20, the string length.',
      ),
    },
    {
      id: 'optimal',
      presetId: 'classic-20',
      title: t('Optimal: juara yang tidak mungkin', 'Optimal: the impossible champion'),
      body: t(
        'Optimal membuang halaman yang akan dipakai paling lama lagi, atau tidak dipakai lagi sama sekali. Pada deret klasik dengan 3 frame, Optimal hanya menghasilkan 9 fault. Tidak ada algoritma lain yang bisa lebih sedikit pada deret yang sama dan jumlah frame yang sama.\n\nMasalahnya, untuk memilih korban Optimal harus tahu referensi di masa depan. Sistem operasi tidak tahu halaman mana yang akan diminta program berikutnya. Karena itu Optimal dipakai sebagai batas bawah: bila LRU menghasilkan 12 dan Optimal 9, maka paling banyak 3 fault yang masih bisa dihemat oleh algoritma apa pun pada deret ini.',
        'Optimal evicts the page that will be used furthest in the future, or never again. On the classic string with 3 frames, Optimal gives only 9 faults. No other algorithm can do better on the same string with the same number of frames.\n\nThe catch: to choose a victim, Optimal must know future references. An operating system does not know which page a program will ask for next. So Optimal serves as a lower bound: if LRU gives 12 and Optimal gives 9, then at most 3 faults could still be saved by any algorithm on this string.',
      ),
    },
    {
      id: 'belady',
      presetId: 'belady-anomaly',
      title: t('Anomali Belady: lebih banyak frame, lebih banyak fault', 'Belady’s anomaly: more frames, more faults'),
      body: t(
        'Intuisinya, menambah memori seharusnya mengurangi page fault. Untuk FIFO, intuisi ini bisa salah.\n\nPada deret 1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5:\n- FIFO dengan 3 frame: 9 fault.\n- FIFO dengan 4 frame: 10 fault.\n\nPenyebabnya, FIFO hanya melihat waktu masuk, bukan pemakaian. Dengan 4 frame, halaman 1 dan 2 bertahan lebih lama di awal, tetapi akibatnya mereka keluar tepat sebelum dibutuhkan lagi.\n\nLRU dan Optimal tidak pernah mengalami anomali ini. Keduanya termasuk "stack algorithm": isi frame dengan k frame selalu merupakan bagian dari isi frame dengan k + 1 frame, sehingga menambah frame tidak pernah menambah fault. Pada deret ini LRU menghasilkan 10 lalu 8, dan Optimal 7 lalu 6.',
        'Intuitively, adding memory should reduce page faults. For FIFO, that intuition can be wrong.\n\nOn the string 1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5:\n- FIFO with 3 frames: 9 faults.\n- FIFO with 4 frames: 10 faults.\n\nThe cause: FIFO only looks at arrival time, not at use. With 4 frames, pages 1 and 2 survive longer early on, but as a result they leave just before they are needed again.\n\nLRU and Optimal never show this anomaly. Both are "stack algorithms": the frame contents with k frames are always a subset of the contents with k + 1 frames, so adding a frame can never add a fault. On this string LRU gives 10 then 8, and Optimal 7 then 6.',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'skip-cold-faults',
      mistake: t(
        'Tidak menghitung fault saat frame masih kosong.',
        'Not counting faults while the frames are still empty.',
      ),
      why: t(
        'Tidak ada halaman yang dibuang, sehingga terasa bukan "penggantian".',
        'No page is evicted, so it does not feel like a "replacement".',
      ),
      fix: t(
        'Page fault berarti halaman tidak ada di memori, dibuang atau tidak. Tiga referensi pertama pada 3 frame kosong selalu fault.',
        'A page fault means the page is not in memory, whether or not something is evicted. The first three references to 3 empty frames are always faults.',
      ),
    },
    {
      id: 'fifo-like-lru',
      mistake: t(
        'Memperbarui "waktu masuk" halaman di FIFO setiap kali terjadi hit.',
        'Updating a page’s "arrival time" under FIFO every time it is hit.',
      ),
      why: t(
        'Mencampur aturan FIFO dengan LRU, karena keduanya sama-sama memakai catatan waktu.',
        'Mixing FIFO’s rule with LRU’s, since both keep a timestamp.',
      ),
      fix: t(
        'FIFO hanya mencatat kapan halaman dimuat, dan hit tidak mengubahnya. LRU mencatat kapan halaman terakhir dipakai, dan hit memperbaruinya.',
        'FIFO only records when a page was loaded, and a hit does not change it. LRU records when a page was last used, and a hit updates it.',
      ),
    },
    {
      id: 'more-frames-always-better',
      mistake: t(
        'Menganggap menambah frame selalu mengurangi page fault.',
        'Assuming more frames always means fewer page faults.',
      ),
      why: t(
        'Untuk LRU dan Optimal pernyataan itu benar, sehingga mudah digeneralisasi ke semua algoritma.',
        'For LRU and Optimal the statement is true, so it is easy to generalise to every algorithm.',
      ),
      fix: t(
        'Ingat anomali Belady: dengan FIFO, deret 1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5 menghasilkan 9 fault pada 3 frame dan 10 pada 4 frame.',
        'Remember Belady’s anomaly: under FIFO, the string 1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5 gives 9 faults with 3 frames and 10 with 4.',
      ),
    },
  ],
  challenges: [
    {
      id: 'b04-ch-belady',
      kind: 'concept',
      difficulty: 'intermediate',
      presetId: 'belady-anomaly',
      title: t('Tambah memori, tambah masalah?', 'More memory, more trouble?'),
      scenario: t(
        'Laboratorium menambah RAM server lama dan berharap program praktikum lebih jarang mengakses disk. Server itu memakai penggantian halaman FIFO. Ternyata log menunjukkan page fault justru bertambah.',
        'The lab adds RAM to an old server, hoping the lab programs will hit the disk less often. The server uses FIFO page replacement. The logs show page faults actually went up.',
      ),
      prediction: t(
        'Dengan FIFO pada deret 1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5, berapa page fault pada 3 frame dan pada 4 frame?',
        'With FIFO on the string 1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5, how many page faults are there with 3 frames and with 4 frames?',
      ),
      mission: t(
        'Jalankan FIFO dengan 3 frame, lalu dengan 4 frame, dan tunjukkan bahwa 4 frame menghasilkan lebih banyak fault.',
        'Run FIFO with 3 frames, then with 4 frames, and show that 4 frames give more faults.',
      ),
      hints: [
        t(
          'Jalankan dulu konfigurasi awal (FIFO, 3 frame) dan catat jumlah fault-nya.',
          'First run the starting configuration (FIFO, 3 frames) and note the fault count.',
        ),
        t(
          'Ubah jumlah frame menjadi 4 tetapi biarkan algoritma tetap FIFO.',
          'Change the frame count to 4 but keep the algorithm as FIFO.',
        ),
        t(
          'Jalankan lagi. 3 frame memberi 9 fault, 4 frame memberi 10 fault.',
          'Run again. 3 frames give 9 faults, 4 frames give 10 faults.',
        ),
      ],
      acceptance: t(
        'FIFO dengan 4 frame sudah dijalankan pada deret ini dan menghasilkan 10 page fault.',
        'FIFO with 4 frames has been run on this string and produced 10 page faults.',
      ),
      discussion: t(
        'Jawaban prediksi: 9 fault pada 3 frame dan 10 fault pada 4 frame. FIFO tidak peduli halaman mana yang sering dipakai, hanya mana yang paling lama di memori. Dengan 4 frame, urutan pembuangan bergeser sehingga halaman 1 dan 2 keluar tepat sebelum dipakai lagi. Algoritma seperti LRU (10 lalu 8) tidak mengalami anomali ini. Bagi laboratorium, solusinya bukan mengurangi RAM, tetapi memakai algoritma yang memperhatikan pemakaian.',
        'Prediction answer: 9 faults with 3 frames and 10 faults with 4 frames. FIFO does not care which pages are used often, only which has been in memory longest. With 4 frames, the eviction order shifts so that pages 1 and 2 leave just before they are used again. An algorithm like LRU (10 then 8) does not suffer this anomaly. For the lab, the fix is not to remove RAM but to use an algorithm that pays attention to usage.',
      ),
    },
    {
      id: 'b04-ch-optimal',
      kind: 'application',
      difficulty: 'intermediate',
      presetId: 'classic-20',
      title: t('Cari batas bawahnya', 'Find the lower bound'),
      scenario: t(
        'Tim Anda membandingkan algoritma penggantian halaman untuk laporan praktikum. FIFO menghasilkan 15 fault dan LRU 12 fault pada deret klasik dengan 3 frame. Dosen bertanya, "Berapa fault paling sedikit yang mungkin dicapai?"',
        'Your team compares page replacement algorithms for a lab report. FIFO gives 15 faults and LRU 12 faults on the classic string with 3 frames. The lecturer asks, "What is the fewest faults any algorithm could achieve?"',
      ),
      mission: t(
        'Jalankan algoritma yang memberi jumlah page fault paling sedikit pada deret klasik dengan 3 frame.',
        'Run the algorithm that gives the fewest page faults on the classic string with 3 frames.',
      ),
      hints: [
        t(
          'Algoritma mana yang boleh "melihat ke depan" ke referensi yang belum terjadi?',
          'Which algorithm is allowed to "look ahead" at references that have not happened yet?',
        ),
        t(
          'Optimal membuang halaman yang paling lama lagi baru dipakai. Pertahankan jumlah frame 3.',
          'Optimal evicts the page that will be used furthest in the future. Keep the frame count at 3.',
        ),
        t(
          'Atur algoritma ke Optimal dengan 3 frame, lalu jalankan. Hasilnya 9 fault.',
          'Set the algorithm to Optimal with 3 frames, then run. The result is 9 faults.',
        ),
      ],
      acceptance: t(
        'Optimal dengan 3 frame sudah dijalankan pada deret klasik dan menghasilkan 9 page fault.',
        'Optimal with 3 frames has been run on the classic string and produced 9 page faults.',
      ),
      discussion: t(
        'Optimal menghasilkan 9 fault, batas bawah untuk deret dan jumlah frame ini. LRU (12) hanya 3 fault di atas batas itu, sedangkan FIFO (15) 6 fault di atasnya. Dalam laporan, Optimal tidak boleh diusulkan sebagai algoritma untuk OS sungguhan, karena ia butuh informasi masa depan. Gunanya untuk mengukur seberapa jauh algoritma nyata dari hasil terbaik yang mungkin.',
        'Optimal gives 9 faults, the lower bound for this string and frame count. LRU (12) is only 3 faults above that bound, while FIFO (15) is 6 above it. In the report, Optimal must not be proposed as an algorithm for a real OS, because it needs future information. Its use is to measure how far real algorithms are from the best possible result.',
      ),
    },
  ],
  quiz: [
    {
      id: 'b04-q1-fifo-classic',
      prompt: t(
        'Deret 7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1 dengan 3 frame yang awalnya kosong. Berapa page fault yang dihasilkan FIFO?',
        'The string 7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1 with 3 initially empty frames. How many page faults does FIFO produce?',
      ),
      options: [
        {
          id: 'a',
          text: t('9 fault.', '9 faults.'),
          feedback: t(
            '9 adalah hasil Optimal, yang melihat ke depan. FIFO jauh lebih buruk.',
            '9 is Optimal’s result, which looks ahead. FIFO does much worse.',
          ),
        },
        {
          id: 'b',
          text: t('12 fault.', '12 faults.'),
          feedback: t(
            '12 adalah hasil LRU. FIFO membuang 0 di referensi ke-6 padahal 0 baru saja dipakai.',
            '12 is LRU’s result. FIFO evicts 0 at the 6th reference even though 0 was just used.',
          ),
        },
        {
          id: 'c',
          text: t('15 fault.', '15 faults.'),
          feedback: t(
            'Benar. FIFO menghasilkan 15 fault dan 5 hit.',
            'Correct. FIFO gives 15 faults and 5 hits.',
          ),
        },
        {
          id: 'd',
          text: t('12 fault, karena 3 fault awal tidak dihitung.', '12 faults, because the first 3 faults do not count.'),
          feedback: t(
            'Fault saat frame kosong tetap dihitung. Tanpa memuat halaman, tidak ada yang bisa dibaca.',
            'Faults with empty frames do count. Without loading the page, nothing can be read.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'FIFO pada deret ini menghasilkan jejak F F F F H F F F F F F H H F F H H F F F: 15 fault dan 5 hit. Sebagai pembanding, LRU menghasilkan 12 fault dan Optimal 9 fault. Dalam semua kasus, fault + hit = 20.',
        'FIFO on this string gives the trace F F F F H F F F F F F H H F F H H F F F: 15 faults and 5 hits. For comparison, LRU gives 12 faults and Optimal 9. In every case, faults + hits = 20.',
      ),
    },
    {
      id: 'b04-q2-belady-numbers',
      prompt: t(
        'Dengan FIFO pada deret 1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5, berapa page fault pada 3 frame dan pada 4 frame?',
        'With FIFO on the string 1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5, how many page faults are there with 3 frames and with 4 frames?',
      ),
      options: [
        {
          id: 'a',
          text: t('3 frame: 10, 4 frame: 9.', '3 frames: 10, 4 frames: 9.'),
          feedback: t(
            'Angkanya tertukar. Yang mengejutkan justru 4 frame lebih buruk.',
            'The numbers are swapped. The surprise is that 4 frames do worse.',
          ),
        },
        {
          id: 'b',
          text: t('3 frame: 9, 4 frame: 10.', '3 frames: 9, 4 frames: 10.'),
          feedback: t(
            'Benar. Ini anomali Belady.',
            'Correct. This is Belady’s anomaly.',
          ),
        },
        {
          id: 'c',
          text: t('3 frame: 9, 4 frame: 8.', '3 frames: 9, 4 frames: 8.'),
          feedback: t(
            'Penurunan seperti itu terjadi pada LRU (10 lalu 8), bukan FIFO.',
            'A drop like that happens with LRU (10 then 8), not FIFO.',
          ),
        },
        {
          id: 'd',
          text: t('Sama-sama 12, karena setiap referensi fault.', 'Both 12, because every reference faults.'),
          feedback: t(
            'Ada hit pada kedua konfigurasi, misalnya referensi kedua ke 1 dan 2 pada 3 frame.',
            'There are hits in both configurations, such as the second references to 1 and 2 with 3 frames.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'FIFO dengan 3 frame menghasilkan 9 fault, dan dengan 4 frame 10 fault. Menambah frame mengubah urutan pembuangan FIFO sehingga halaman keluar tepat sebelum dipakai lagi. LRU dan Optimal adalah stack algorithm dan tidak pernah memburuk saat frame ditambah.',
        'FIFO with 3 frames gives 9 faults, and with 4 frames 10 faults. Adding a frame changes FIFO’s eviction order so pages leave just before they are used again. LRU and Optimal are stack algorithms and never get worse when frames are added.',
      ),
    },
    {
      id: 'b04-q3-optimal-online',
      prompt: t(
        'Mengapa sistem operasi sungguhan tidak memakai algoritma Optimal?',
        'Why do real operating systems not use the Optimal algorithm?',
      ),
      options: [
        {
          id: 'a',
          text: t('Karena Optimal menghasilkan terlalu banyak page fault.', 'Because Optimal produces too many page faults.'),
          feedback: t(
            'Justru sebaliknya: tidak ada algoritma yang menghasilkan lebih sedikit fault daripada Optimal.',
            'Quite the opposite: no algorithm produces fewer faults than Optimal.',
          ),
        },
        {
          id: 'b',
          text: t('Karena Optimal hanya bekerja dengan 3 frame.', 'Because Optimal only works with 3 frames.'),
          feedback: t(
            'Optimal bekerja dengan jumlah frame berapa pun.',
            'Optimal works with any number of frames.',
          ),
        },
        {
          id: 'c',
          text: t('Karena Optimal membutuhkan urutan referensi di masa depan, yang tidak diketahui OS.', 'Because Optimal needs the future order of references, which the OS does not know.'),
          feedback: t(
            'Benar. Karena itu Optimal dipakai sebagai batas bawah pembanding.',
            'Correct. That is why Optimal is used as a lower bound for comparison.',
          ),
        },
        {
          id: 'd',
          text: t('Karena Optimal mengalami anomali Belady.', 'Because Optimal suffers from Belady’s anomaly.'),
          feedback: t(
            'Optimal tidak pernah mengalami anomali Belady. Yang mengalaminya adalah FIFO.',
            'Optimal never suffers from Belady’s anomaly. FIFO does.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Untuk memilih korban, Optimal harus tahu kapan setiap halaman akan dipakai lagi. OS hanya melihat referensi yang sudah terjadi, bukan yang akan datang. Optimal tetap berguna sebagai batas bawah: pada deret klasik dengan 3 frame, ia menunjukkan bahwa 9 fault adalah yang terbaik yang mungkin.',
        'To pick a victim, Optimal must know when each page will be used next. An OS only sees references that have already happened, not future ones. Optimal is still useful as a lower bound: on the classic string with 3 frames, it shows that 9 faults is the best possible.',
      ),
    },
    {
      id: 'b04-q4-lru-hit',
      prompt: t(
        'Frame berisi halaman 0, 1, 2 (dimuat dalam urutan itu). Halaman 0 baru saja dipakai lagi, lalu datang referensi ke halaman 3. Halaman mana yang dibuang FIFO dan mana yang dibuang LRU?',
        'The frames hold pages 0, 1, 2 (loaded in that order). Page 0 was just used again, then a reference to page 3 arrives. Which page does FIFO evict, and which does LRU evict?',
      ),
      options: [
        {
          id: 'a',
          text: t('FIFO membuang 0, LRU membuang 1.', 'FIFO evicts 0, LRU evicts 1.'),
          feedback: t(
            'Benar. FIFO melihat waktu masuk, LRU melihat waktu pemakaian terakhir.',
            'Correct. FIFO looks at arrival time, LRU at time of last use.',
          ),
        },
        {
          id: 'b',
          text: t('Keduanya membuang 0.', 'Both evict 0.'),
          feedback: t(
            'LRU memperhatikan bahwa 0 baru saja dipakai, sehingga 0 justru paling aman di LRU.',
            'LRU notices that 0 was just used, so 0 is the safest page under LRU.',
          ),
        },
        {
          id: 'c',
          text: t('FIFO membuang 2, LRU membuang 0.', 'FIFO evicts 2, LRU evicts 0.'),
          feedback: t(
            'FIFO membuang yang paling awal masuk (0), dan LRU tidak akan membuang halaman yang baru dipakai.',
            'FIFO evicts the earliest arrival (0), and LRU would not evict the page just used.',
          ),
        },
        {
          id: 'd',
          text: t('Keduanya membuang 1.', 'Both evict 1.'),
          feedback: t(
            'Itu benar untuk LRU saja. FIFO tidak memperbarui catatan saat terjadi hit.',
            'That is right for LRU only. FIFO does not update its record on a hit.',
          ),
        },
      ],
      correctOptionId: 'a',
      explanation: t(
        'FIFO hanya mencatat waktu muat: 0 dimuat paling awal, jadi 0 dibuang walau baru dipakai. LRU mencatat waktu pemakaian terakhir: setelah 0 dipakai, urutan dari yang paling lama tidak dipakai adalah 1, 2, 0, jadi 1 dibuang. Situasi ini persis terjadi pada referensi ke-6 deret klasik.',
        'FIFO only records load time: 0 was loaded earliest, so 0 is evicted even though it was just used. LRU records last use: after 0 is used, the order from least recently used is 1, 2, 0, so 1 is evicted. This exact situation happens at the 6th reference of the classic string.',
      ),
    },
  ],
  glossary: [
    {
      id: 'page-fault',
      term: t('Page fault', 'Page fault'),
      definition: t(
        'Kejadian ketika halaman yang dibutuhkan tidak ada di frame memori dan harus dimuat dari penyimpanan.',
        'The event when a needed page is not in a memory frame and must be loaded from storage.',
      ),
    },
    {
      id: 'frame',
      term: t('Frame', 'Frame'),
      definition: t(
        'Slot berukuran tetap di memori fisik yang bisa menampung satu halaman.',
        'A fixed-size slot in physical memory that can hold one page.',
      ),
    },
    {
      id: 'lru',
      term: t('LRU (least recently used)', 'LRU (least recently used)'),
      definition: t(
        'Membuang halaman yang paling lama tidak dipakai. Mengandalkan anggapan bahwa masa lalu dekat meramalkan masa depan dekat.',
        'Evicts the page unused for the longest time. Relies on the idea that the recent past predicts the near future.',
      ),
    },
    {
      id: 'belady-anomaly',
      term: t('Anomali Belady', 'Belady’s anomaly'),
      definition: t(
        'Gejala ketika menambah frame justru menambah page fault. Bisa terjadi pada FIFO, tidak pernah pada LRU atau Optimal.',
        'The effect where adding frames increases page faults. It can happen with FIFO, never with LRU or Optimal.',
      ),
    },
  ],
  sources: [
    {
      id: 'belady-1966', title: 'Belady, L. A. (1966) A study of replacement algorithms for a virtual-storage computer, IBM Systems Journal 5(2):78–101',
      url: 'https://doi.org/10.1147/sj.52.0078', accessedOn: ACCESSED_ON,
    },
    {
      id: 'os-concepts-10', title: 'Silberschatz, Galvin & Gagne, Operating System Concepts (§10.4 Page Replacement)',
      url: 'https://www.os-book.com/OS10/', version: '10th edition, Wiley 2018', accessedOn: ACCESSED_ON,
    },
    {
      id: 'ostep-22', title: 'Arpaci-Dusseau & Arpaci-Dusseau, Operating Systems: Three Easy Pieces (Ch. 22 Beyond Physical Memory: Policies)',
      url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/', version: 'Version 1.10', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'for each page p in references:',
    '  if p in frames: hit; (LRU) lastUsed[p] <- now',
    '  else: fault',
    '    if a frame is empty: load p there',
    '    else evict FIFO: earliest loaded | LRU: least recently used | OPT: next use furthest away',
    'invariant: hits + faults = length(references)',
  ],
  messages,
};
