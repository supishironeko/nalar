import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the A07 simulator may emit. The content test checks both locales for each. */
export const A07_MESSAGE_KEYS = [
  'a07.preset.compareGrowth.title', 'a07.preset.compareGrowth.desc',
  'a07.preset.edgeZero.title', 'a07.preset.edgeZero.desc',
  'a07.preset.crossover100.title', 'a07.preset.crossover100.desc',
  'a07.act.setN', 'a07.act.toggleOp',
  'a07.exp.setN', 'a07.exp.toggleOp',
  'a07.pred.crossover',
  'a07.err.limitReason', 'a07.err.invalidN',
  'a07.grade.pass', 'a07.grade.fail',
] as const;

export type A07MessageKey = (typeof A07_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const A07_MESSAGE_PARAMS: Partial<Record<A07MessageKey, readonly string[]>> = {
  'a07.exp.setN': ['n', 'linear', 'quadratic'],
  'a07.exp.toggleOp': ['op'],
};

const messages: Record<A07MessageKey, LocalizedText> = {
  'a07.preset.compareGrowth.title': t('Membandingkan laju pertumbuhan', 'Comparing growth rates'),
  'a07.preset.compareGrowth.desc': t(
    'Tiga pola kode pada n = 10: binary search (⌊log₂ n⌋ + 1 perbandingan), satu loop (n langkah), dan loop bersarang (n² langkah). Naikkan n ke 100 dan 1000 untuk melihat jaraknya melebar.',
    'Three code patterns at n = 10: binary search (⌊log₂ n⌋ + 1 comparisons), a single loop (n steps) and a nested loop (n² steps). Raise n to 100 and 1000 to see the gap widen.',
  ),
  'a07.preset.edgeZero.title': t('Masukan kosong: n = 0', 'Empty input: n = 0'),
  'a07.preset.edgeZero.desc': t(
    'Satu loop dan binary search pada n = 0. Loop tidak berjalan sama sekali (0 langkah), dan binary search tidak punya elemen untuk dibandingkan. log₂ 0 tidak terdefinisi, jadi kurva log dimulai dari n = 1.',
    'A single loop and binary search at n = 0. The loop does not run at all (0 steps), and binary search has no element to compare. log₂ 0 is undefined, so the log curve starts at n = 1.',
  ),
  'a07.preset.crossover100.title': t('100n vs n²: titik potong', '100n vs n²: the crossover'),
  'a07.preset.crossover100.desc': t(
    'Program A melakukan 100 operasi untuk setiap elemen (100n). Program B memakai loop bersarang (n²). Grafik menampilkan kurva n dan n²; kalikan nilai satu loop dengan 100 untuk mendapat biaya program A. Dimulai di n = 50.',
    'Program A does 100 operations per element (100n). Program B uses a nested loop (n²). The chart shows the n and n² curves; multiply the single-loop value by 100 to get program A’s cost. It starts at n = 50.',
  ),
  'a07.act.setN': t('Ubah n', 'Set n'),
  'a07.act.toggleOp': t('Tampilkan/sembunyikan pola', 'Show/hide pattern'),
  'a07.exp.setN': t(
    'Pada n = {n}: satu loop melakukan {linear} langkah dan loop bersarang melakukan {quadratic} langkah. Hitungan ini adalah jumlah operasi dasar dalam pseudocode contoh, bukan waktu dalam detik.',
    'At n = {n}: the single loop takes {linear} steps and the nested loop takes {quadratic} steps. These counts are the number of basic operations in the example pseudocode, not time in seconds.',
  ),
  'a07.exp.toggleOp': t(
    'Pola {op} ditampilkan atau disembunyikan pada grafik. Bandingkan bentuk kurvanya, bukan hanya nilainya di satu titik.',
    'The {op} pattern was shown or hidden on the chart. Compare the shape of the curves, not just their value at one point.',
  ),
  'a07.pred.crossover': t(
    'n sekarang 100. Sebelum melihat angkanya, tebak: mana yang lebih besar, 100 × n atau n²?',
    'n is now 100. Before seeing the numbers, guess: which is larger, 100 × n or n²?',
  ),
  'a07.err.limitReason': t(
    'Grafik dibatasi tujuh pola sekaligus agar setiap kurva tetap bisa dibedakan.',
    'The chart is limited to seven patterns at once so every curve stays distinguishable.',
  ),
  'a07.err.invalidN': t(
    'n harus bilangan bulat dari 0 sampai 10.000. Batas atas ini menjaga angka tetap terbaca, terutama untuk pola eksponensial.',
    'n must be a whole number from 0 to 10,000. The upper limit keeps the numbers readable, especially for the exponential pattern.',
  ),
  'a07.grade.pass': t(
    'Berhasil. Nilai n dan pola yang ditampilkan sesuai dengan target tantangan.',
    'Well done. The value of n and the patterns shown match the challenge target.',
  ),
  'a07.grade.fail': t(
    'Belum sesuai. Periksa nilai n dan pola yang sedang ditampilkan terhadap target.',
    'Not yet. Check the value of n and the patterns currently shown against the target.',
  ),
};

export const A07_CONTENT: ModuleContent = {
  moduleId: 'A07',
  contentVersion: 1,
  summary: t(
    'Notasi Big O menggambarkan bagaimana jumlah langkah sebuah algoritma tumbuh ketika ukuran masukan n membesar. Modul ini menghitung langkah untuk beberapa pola kode (konstan, log, linear, n log n, kuadrat, eksponensial) supaya terlihat mengapa bentuk pertumbuhan lebih penting daripada nilai di satu titik.',
    'Big O notation describes how an algorithm’s step count grows as the input size n grows. This module counts steps for several code patterns (constant, log, linear, n log n, quadratic, exponential) so you can see why the shape of growth matters more than the value at one point.',
  ),
  objectives: [
    t(
      'Menghitung jumlah langkah untuk satu loop, loop bersarang, loop segitiga, dan binary search pada n tertentu, termasuk n = 0.',
      'Count the steps for a single loop, a nested loop, a triangular loop and binary search at a given n, including n = 0.',
    ),
    t(
      'Menjelaskan mengapa konstanta dan suku kecil diabaikan dalam Big O, misalnya 2n² + 3n + 1 termasuk Θ(n²).',
      'Explain why constants and smaller terms are dropped in Big O, for example why 2n² + 3n + 1 is in Θ(n²).',
    ),
    t(
      'Menunjukkan bahwa algoritma O(n²) bisa lebih cepat daripada O(n) untuk n kecil, dan menemukan titik potongnya.',
      'Show that an O(n²) algorithm can be faster than an O(n) one for small n, and find the crossover point.',
    ),
  ],
  analogy: {
    text: t(
      'Bayangkan tiga cara mencari nama teman di daftar hadir mahasiswa yang sudah urut abjad. Cara pertama: baca dari atas satu per satu (linear). Cara kedua: buka di tengah, lihat apakah nama itu sebelum atau sesudah, lalu buang separuh daftar (binary search). Cara ketiga: untuk setiap nama, bandingkan dengan semua nama lain untuk mencari yang kembar (kuadrat). Untuk kelas 10 orang, ketiganya terasa cepat. Untuk angkatan 1.000 orang, bedanya sangat terasa.',
      'Picture three ways of finding a friend’s name on an alphabetical attendance list. The first: read from the top one by one (linear). The second: open in the middle, check whether the name is before or after, then discard half the list (binary search). The third: compare every name with every other name to find duplicates (quadratic). For a class of 10, all three feel quick. For a cohort of 1,000, the difference is huge.',
    ),
    limits: t(
      'Analogi ini hanya menangkap jumlah langkah. Kecepatan membaca setiap orang berbeda, sedangkan Big O sengaja mengabaikan konstanta seperti itu. Big O juga tidak mengatakan apa pun tentang waktu nyata di komputer, yang dipengaruhi cache, compiler, dan beban sistem. Dan binary search hanya berlaku bila daftar sudah terurut; mencari di daftar acak tetap butuh membaca satu per satu.',
      'The analogy only captures step counts. People read at different speeds, while Big O deliberately ignores constants like that. Big O also says nothing about real time on a computer, which depends on caches, compilers and system load. And binary search only works when the list is already sorted; searching an unsorted list still means reading one by one.',
    ),
  },
  example: t(
    'Pada n = 1000: satu loop melakukan 1.000 langkah, loop bersarang 1.000.000 langkah, dan binary search paling banyak ⌊log₂ 1000⌋ + 1 = 10 perbandingan. Loop segitiga for j < i pada n = 10 melakukan 45 langkah, separuh dari 100, tetapi tetap Θ(n²). Program A dengan 100n langkah dan program B dengan n² langkah sama-sama 10.000 langkah di n = 100; di bawah itu B lebih cepat.',
    'At n = 1000: a single loop takes 1,000 steps, a nested loop 1,000,000 steps, and binary search at most ⌊log₂ 1000⌋ + 1 = 10 comparisons. The triangular loop for j < i at n = 10 takes 45 steps, half of 100, but is still Θ(n²). Program A with 100n steps and program B with n² steps both take 10,000 steps at n = 100; below that, B is faster.',
  ),
  modelLimits: [
    t(
      'Kurva adalah fungsi matematis dan hitungan langkah adalah jumlah operasi dasar yang didefinisikan dalam pseudocode contoh. Waktu nyata dipengaruhi cache, JIT, garbage collector, dan beban sistem, sehingga stopwatch tidak bisa dipakai sebagai bukti kompleksitas.',
      'The curves are mathematical functions and step counts are the number of basic operations defined in the example pseudocode. Real time depends on caches, JIT compilation, garbage collection and system load, so a stopwatch cannot serve as proof of complexity.',
    ),
    t(
      'O adalah batas atas, Θ adalah batas ketat. Modul ini menghitung kasus terburuk binary search (⌊log₂ n⌋ + 1 perbandingan); kasus terbaik dan rata-rata berbeda.',
      'O is an upper bound, Θ is a tight bound. This module counts binary search’s worst case (⌊log₂ n⌋ + 1 comparisons); the best and average cases differ.',
    ),
    t(
      'Pola eksponensial 2^n dipotong pada n > 20 (ditampilkan 1.048.576) agar grafik tetap terbaca. Nilai sebenarnya terus melonjak.',
      'The exponential pattern 2^n is capped for n > 20 (shown as 1,048,576) so the chart stays readable. The real value keeps soaring.',
    ),
    t(
      'Pola n log n dibulatkan ke bilangan bulat terdekat, dan log₂ 0 tidak terdefinisi sehingga kurva log dimulai dari n = 1.',
      'The n log n pattern is rounded to the nearest whole number, and log₂ 0 is undefined, so the log curve starts at n = 1.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'compare-growth',
      title: t('Demo terpandu: n = 10, 100, 1000', 'Guided demo: n = 10, 100, 1000'),
      body: t(
        'Preset ini menampilkan binary search, satu loop, dan loop bersarang.\n\n1. Pada n = 10: binary search 4 perbandingan, satu loop 10 langkah, loop bersarang 100 langkah. Semuanya kecil.\n2. Naikkan ke n = 100: binary search 7, satu loop 100, loop bersarang 10.000.\n3. Naikkan ke n = 1000: binary search 10, satu loop 1.000, loop bersarang 1.000.000.\n\nPerhatikan cara setiap angka berubah saat n dikali 10. Binary search hanya bertambah sekitar 3. Satu loop ikut dikali 10. Loop bersarang dikali 100. Inilah yang diukur Big O: bukan angkanya, tetapi bagaimana angkanya bertambah ketika n membesar.',
        'This preset shows binary search, a single loop and a nested loop.\n\n1. At n = 10: binary search takes 4 comparisons, the single loop 10 steps, the nested loop 100 steps. All small.\n2. Raise it to n = 100: binary search 7, single loop 100, nested loop 10,000.\n3. Raise it to n = 1000: binary search 10, single loop 1,000, nested loop 1,000,000.\n\nWatch how each number changes when n is multiplied by 10. Binary search grows by only about 3. The single loop is multiplied by 10. The nested loop is multiplied by 100. That is what Big O measures: not the numbers, but how they grow as n gets larger.',
      ),
    },
    {
      id: 'counting-steps',
      presetId: 'edge-zero',
      title: t('Menghitung langkah dari kode', 'Counting steps from code'),
      body: t(
        'Untuk menghitung langkah, tetapkan dulu operasi dasarnya, misalnya satu iterasi isi loop.\n\n- for i < n: isi loop berjalan n kali. Pada n = 0, loop tidak berjalan sama sekali: 0 langkah, tanpa error.\n- for i < n, for j < n: setiap i menjalankan n iterasi j, jadi n × n = n².\n- for i < n, for j < i: i = 0 menjalankan 0 iterasi, i = 1 menjalankan 1, dan seterusnya sampai n − 1. Totalnya 0 + 1 + ... + (n − 1) = n(n − 1)/2. Pada n = 10 hasilnya 45.\n- Binary search membuang separuh daftar di setiap perbandingan. Kasus terburuknya ⌊log₂ n⌋ + 1 perbandingan: 1 untuk n = 1 dan 10 untuk n = 1000. Pada n = 0 tidak ada elemen, jadi 0 perbandingan.\n\nPreset n = 0 sengaja dibuat untuk menguji kasus tepi ini.',
        'To count steps, first fix the basic operation, for example one pass through a loop body.\n\n- for i < n: the body runs n times. At n = 0 the loop does not run at all: 0 steps, no error.\n- for i < n, for j < n: each i runs n iterations of j, so n × n = n².\n- for i < n, for j < i: i = 0 runs 0 iterations, i = 1 runs 1, and so on up to n − 1. The total is 0 + 1 + ... + (n − 1) = n(n − 1)/2. At n = 10 that is 45.\n- Binary search discards half the list at every comparison. Its worst case is ⌊log₂ n⌋ + 1 comparisons: 1 for n = 1 and 10 for n = 1000. At n = 0 there are no elements, so 0 comparisons.\n\nThe n = 0 preset exists to test exactly this edge case.',
      ),
    },
    {
      id: 'drop-constants',
      presetId: 'compare-growth',
      title: t('Mengapa konstanta diabaikan', 'Why constants are dropped'),
      body: t(
        'Misalkan sebuah program melakukan 2n² + 3n + 1 langkah. Pada n = 1000, suku 2n² bernilai 2.000.000, sedangkan 3n + 1 hanya 3.001, kurang dari 0,2%. Semakin besar n, suku terbesar semakin mendominasi. Karena itu kita menulis 2n² + 3n + 1 ∈ Θ(n²).\n\nKonstanta 2 juga diabaikan, karena Big O menjawab pertanyaan "bila n digandakan, kerjanya naik berapa kali?" Untuk n², jawabannya selalu sekitar 4 kali, berapa pun konstantanya.\n\nUrutan pertumbuhan yang umum, dari lambat ke cepat: 1, log n, n, n log n, n², 2^n. Loop segitiga (n(n − 1)/2) dan loop bersarang penuh (n²) berbeda dua kali lipat, tetapi keduanya Θ(n²).',
        'Suppose a program takes 2n² + 3n + 1 steps. At n = 1000, the 2n² term is 2,000,000, while 3n + 1 is only 3,001, less than 0.2%. The larger n gets, the more the biggest term dominates. That is why we write 2n² + 3n + 1 ∈ Θ(n²).\n\nThe constant 2 is dropped too, because Big O answers the question "if n doubles, how many times more work?" For n² the answer is always about 4 times, whatever the constant.\n\nThe common growth orders, from slow to fast: 1, log n, n, n log n, n², 2^n. The triangular loop (n(n − 1)/2) and the full nested loop (n²) differ by a factor of two, but both are Θ(n²).',
      ),
    },
    {
      id: 'crossover',
      presetId: 'crossover-100',
      title: t('Asimtotik vs angka nyata: titik potong', 'Asymptotic vs concrete numbers: the crossover'),
      body: t(
        'Kalimat "O(n²) selalu lebih lambat dari O(n)" salah. Big O hanya membandingkan perilaku untuk n yang cukup besar.\n\nProgram A melakukan 100n langkah (O(n), tetapi dengan konstanta 100). Program B melakukan n² langkah (O(n²)). Pada n = 50: A melakukan 5.000 langkah, B hanya 2.500. B lebih cepat! Keduanya sama di n = 100 (10.000 langkah). Baru di atas 100, A selalu menang, dan jaraknya terus melebar: pada n = 1000, A melakukan 100.000 langkah sedangkan B 1.000.000.\n\nPelajarannya: untuk data kecil, algoritma sederhana dengan Big O lebih buruk bisa menjadi pilihan yang tepat. Banyak pustaka sorting memakai insertion sort (O(n²)) untuk potongan kecil di dalam algoritma O(n log n).',
        'The sentence "O(n²) is always slower than O(n)" is false. Big O only compares behaviour for large enough n.\n\nProgram A takes 100n steps (O(n), but with a constant of 100). Program B takes n² steps (O(n²)). At n = 50: A takes 5,000 steps, B only 2,500. B is faster! They are equal at n = 100 (10,000 steps). Only above 100 does A always win, and the gap keeps widening: at n = 1000, A takes 100,000 steps while B takes 1,000,000.\n\nThe lesson: for small data, a simple algorithm with a worse Big O can be the right choice. Many sorting libraries use insertion sort (O(n²)) for small pieces inside an O(n log n) algorithm.',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'bigo-is-time',
      mistake: t(
        'Membuktikan kompleksitas dengan mengukur waktu program sekali di laptop.',
        'Proving complexity by timing a program once on a laptop.',
      ),
      why: t(
        'Waktu terasa seperti ukuran paling jujur, padahal ia dipengaruhi cache, JIT, dan program lain yang sedang berjalan.',
        'Time feels like the most honest measure, but it depends on caches, JIT compilation and other programs running.',
      ),
      fix: t(
        'Hitung operasi dasar dari kode, atau ukur waktu untuk beberapa n yang berbeda jauh dan lihat bagaimana waktunya bertambah, bukan nilainya di satu titik.',
        'Count basic operations from the code, or time several very different n and look at how the time grows, not its value at one point.',
      ),
    },
    {
      id: 'quadratic-always-slower',
      mistake: t(
        'Menganggap algoritma O(n²) selalu lebih lambat daripada O(n).',
        'Assuming an O(n²) algorithm is always slower than an O(n) one.',
      ),
      why: t(
        'Big O menyembunyikan konstanta, sehingga 100n dan n terlihat sama-sama "O(n)".',
        'Big O hides constants, so 100n and n both look like "O(n)".',
      ),
      fix: t(
        'Untuk keputusan nyata, perhatikan juga konstanta dan ukuran data yang realistis. 100n dan n² berpotongan di n = 100.',
        'For real decisions, also look at the constants and realistic data sizes. 100n and n² cross at n = 100.',
      ),
    },
    {
      id: 'triangle-is-linear',
      mistake: t(
        'Menganggap loop for j < i "lebih ringan" sehingga bukan lagi kuadrat.',
        'Thinking the loop for j < i is "lighter" and so no longer quadratic.',
      ),
      why: t(
        'Loop dalam berjalan makin pendek, sehingga totalnya terasa jauh lebih kecil dari n².',
        'The inner loop runs shorter and shorter, so the total feels much smaller than n².',
      ),
      fix: t(
        'Jumlahkan iterasinya: 0 + 1 + ... + (n − 1) = n(n − 1)/2. Itu masih Θ(n²), hanya dengan konstanta ½.',
        'Sum the iterations: 0 + 1 + ... + (n − 1) = n(n − 1)/2. That is still Θ(n²), just with a constant of ½.',
      ),
    },
  ],
  challenges: [
    {
      id: 'a07-ch-crossover',
      kind: 'concept',
      difficulty: 'beginner',
      presetId: 'crossover-100',
      title: t('Kapan algoritma "lebih baik" benar-benar lebih cepat?', 'When is the "better" algorithm actually faster?'),
      scenario: t(
        'Tim Anda harus memilih antara program A (100n langkah) dan program B (loop bersarang, n² langkah) untuk mengolah daftar peserta. Seseorang berkata, "A pasti selalu lebih cepat karena O(n) lebih baik dari O(n²)."',
        'Your team must choose between program A (100n steps) and program B (a nested loop, n² steps) to process a list of participants. Someone says, "A is always faster because O(n) beats O(n²)."',
      ),
      prediction: t(
        'Pada n berapa 100n dan n² bernilai sama, dan mana yang lebih cepat pada n = 50?',
        'At what n are 100n and n² equal, and which is faster at n = 50?',
      ),
      mission: t(
        'Dengan kurva satu loop dan loop bersarang tetap ditampilkan, naikkan n sampai minimal 100 dan bandingkan 100 × (langkah satu loop) dengan langkah loop bersarang.',
        'With the single-loop and nested-loop curves both shown, raise n to at least 100 and compare 100 × (single-loop steps) with the nested-loop steps.',
      ),
      hints: [
        t(
          'Pada n = 50, hitung 100 × 50 dan 50 × 50. Mana yang lebih kecil?',
          'At n = 50, compute 100 × 50 and 50 × 50. Which is smaller?',
        ),
        t(
          'Kedua biaya sama ketika 100n = n². Bagi kedua sisi dengan n (untuk n > 0).',
          'The two costs are equal when 100n = n². Divide both sides by n (for n > 0).',
        ),
        t(
          'Atur n = 100 tanpa menyembunyikan kurva satu loop dan loop bersarang. Pada titik itu 100 × 100 = 100².',
          'Set n = 100 without hiding the single-loop and nested-loop curves. At that point 100 × 100 = 100².',
        ),
      ],
      acceptance: t(
        'n bernilai 100 atau lebih, dengan pola satu loop dan loop bersarang sama-sama ditampilkan.',
        'n is 100 or more, with the single-loop and nested-loop patterns both shown.',
      ),
      discussion: t(
        'Jawaban prediksi: keduanya sama di n = 100, dan pada n = 50 program B (n²) lebih cepat: 2.500 langkah dibanding 5.000. Klaim "A selalu lebih cepat" hanya benar untuk n > 100. Big O memberi tahu siapa yang menang untuk data besar, bukan untuk setiap ukuran data. Bila daftar peserta tidak pernah melebihi 50 orang, B bisa jadi pilihan yang masuk akal, terutama bila kodenya lebih sederhana.',
        'Prediction answer: they are equal at n = 100, and at n = 50 program B (n²) is faster: 2,500 steps versus 5,000. The claim "A is always faster" only holds for n > 100. Big O tells you who wins for large data, not for every data size. If the participant list never exceeds 50 people, B may be a sensible choice, especially if its code is simpler.',
      ),
    },
    {
      id: 'a07-ch-binary-1000',
      kind: 'application',
      difficulty: 'beginner',
      presetId: 'compare-growth',
      title: t('Binary search pada 1.000 data', 'Binary search on 1,000 items'),
      scenario: t(
        'Bagian akademik menyimpan 1.000 NIM yang sudah terurut. Mereka ingin tahu berapa perbandingan paling banyak yang dibutuhkan binary search untuk menemukan satu NIM, atau memastikan NIM itu tidak ada.',
        'The academic office stores 1,000 sorted student IDs. They want to know the maximum number of comparisons binary search needs to find one ID, or to confirm it is not there.',
      ),
      mission: t(
        'Atur n = 1000 dan baca jumlah perbandingan kasus terburuk binary search.',
        'Set n = 1000 and read binary search’s worst-case comparison count.',
      ),
      hints: [
        t(
          'Setiap perbandingan membuang separuh daftar yang tersisa. Berapa kali 1.000 bisa dibagi dua sampai tersisa 1?',
          'Every comparison discards half of what is left. How many times can 1,000 be halved until 1 is left?',
        ),
        t(
          '2^9 = 512 dan 2^10 = 1.024, jadi ⌊log₂ 1000⌋ = 9.',
          '2^9 = 512 and 2^10 = 1,024, so ⌊log₂ 1000⌋ = 9.',
        ),
        t(
          'Kasus terburuk = ⌊log₂ n⌋ + 1 = 10. Ubah n menjadi 1000 dan cocokkan.',
          'Worst case = ⌊log₂ n⌋ + 1 = 10. Set n to 1000 and compare.',
        ),
      ],
      acceptance: t(
        'n bernilai 1000 dan hitungan binary search yang ditampilkan adalah 10 perbandingan.',
        'n is 1000 and the binary search count shown is 10 comparisons.',
      ),
      discussion: t(
        'Hanya 10 perbandingan untuk 1.000 data, sedangkan pencarian linear bisa butuh 1.000. Bila data menjadi 1.000.000, binary search hanya butuh 20. Syaratnya, data harus sudah terurut. Mengurutkan sendiri butuh sekitar n log n langkah, jadi binary search paling menguntungkan bila data diurutkan sekali lalu dicari berkali-kali.',
        'Only 10 comparisons for 1,000 items, while a linear search could need 1,000. If the data grows to 1,000,000, binary search needs only 20. The condition is that the data must already be sorted. Sorting itself takes about n log n steps, so binary search pays off most when the data is sorted once and searched many times.',
      ),
    },
  ],
  quiz: [
    {
      id: 'a07-q1-binary-1000',
      prompt: t(
        'Berapa perbandingan paling banyak yang dibutuhkan binary search pada 1.000 elemen terurut?',
        'What is the maximum number of comparisons binary search needs on 1,000 sorted elements?',
      ),
      options: [
        {
          id: 'a',
          text: t('500 perbandingan.', '500 comparisons.'),
          feedback: t(
            'Itu rata-rata pencarian linear. Binary search membuang separuh data di setiap langkah.',
            'That is the average for linear search. Binary search discards half the data at every step.',
          ),
        },
        {
          id: 'b',
          text: t('9 perbandingan.', '9 comparisons.'),
          feedback: t(
            '⌊log₂ 1000⌋ = 9, tetapi kasus terburuk perlu satu perbandingan lagi pada elemen terakhir yang tersisa.',
            '⌊log₂ 1000⌋ = 9, but the worst case needs one more comparison on the last remaining element.',
          ),
        },
        {
          id: 'c',
          text: t('10 perbandingan.', '10 comparisons.'),
          feedback: t(
            'Benar. ⌊log₂ 1000⌋ + 1 = 9 + 1 = 10.',
            'Correct. ⌊log₂ 1000⌋ + 1 = 9 + 1 = 10.',
          ),
        },
        {
          id: 'd',
          text: t('1.000 perbandingan.', '1,000 comparisons.'),
          feedback: t(
            'Itu kasus terburuk pencarian linear, bukan binary search.',
            'That is linear search’s worst case, not binary search’s.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Setiap perbandingan memotong sisa kandidat menjadi separuh. Setelah 9 potongan, dari 1.000 tersisa paling banyak 1 elemen, dan perbandingan ke-10 memeriksanya. Rumus kasus terburuknya ⌊log₂ n⌋ + 1.',
        'Every comparison halves the remaining candidates. After 9 halvings, at most 1 of the 1,000 elements is left, and the 10th comparison checks it. The worst-case formula is ⌊log₂ n⌋ + 1.',
      ),
    },
    {
      id: 'a07-q2-triangle',
      prompt: t(
        'Berapa kali isi loop berjalan pada "for i < 10: for j < i: ..." dan apa kelas kompleksitasnya?',
        'How many times does the body run in "for i < 10: for j < i: ..." and what is its complexity class?',
      ),
      options: [
        {
          id: 'a',
          text: t('100 kali, Θ(n²).', '100 times, Θ(n²).'),
          feedback: t(
            '100 adalah loop bersarang penuh (j < n). Di sini j hanya sampai i − 1.',
            '100 is the full nested loop (j < n). Here j only goes up to i − 1.',
          ),
        },
        {
          id: 'b',
          text: t('45 kali, Θ(n²).', '45 times, Θ(n²).'),
          feedback: t(
            'Benar. 0 + 1 + ... + 9 = 45 = n(n − 1)/2, masih kuadrat.',
            'Correct. 0 + 1 + ... + 9 = 45 = n(n − 1)/2, still quadratic.',
          ),
        },
        {
          id: 'c',
          text: t('45 kali, Θ(n).', '45 times, Θ(n).'),
          feedback: t(
            'Angkanya benar, tetapi n(n − 1)/2 tumbuh seperti n², bukan n.',
            'The number is right, but n(n − 1)/2 grows like n², not n.',
          ),
        },
        {
          id: 'd',
          text: t('10 kali, Θ(n).', '10 times, Θ(n).'),
          feedback: t(
            'Itu hanya iterasi loop luar. Loop dalam juga berjalan untuk setiap i.',
            'That counts only the outer loop. The inner loop also runs for each i.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Loop dalam berjalan i kali untuk setiap i dari 0 sampai 9. Totalnya 0 + 1 + ... + 9 = 10 × 9 / 2 = 45. Rumus umumnya n(n − 1)/2 = ½n² − ½n. Suku terbesarnya n², jadi kelasnya Θ(n²).',
        'The inner loop runs i times for each i from 0 to 9. The total is 0 + 1 + ... + 9 = 10 × 9 / 2 = 45. The general formula is n(n − 1)/2 = ½n² − ½n. Its largest term is n², so the class is Θ(n²).',
      ),
    },
    {
      id: 'a07-q3-crossover-50',
      prompt: t(
        'Program A melakukan 100n langkah dan program B melakukan n² langkah. Mana yang lebih cepat pada n = 50?',
        'Program A takes 100n steps and program B takes n² steps. Which is faster at n = 50?',
      ),
      options: [
        {
          id: 'a',
          text: t('A, karena O(n) selalu lebih cepat dari O(n²).', 'A, because O(n) is always faster than O(n²).'),
          feedback: t(
            'Big O hanya berlaku untuk n yang cukup besar. Hitung angkanya untuk n = 50.',
            'Big O only applies for large enough n. Compute the numbers for n = 50.',
          ),
        },
        {
          id: 'b',
          text: t('B, karena 2.500 < 5.000.', 'B, because 2,500 < 5,000.'),
          feedback: t(
            'Benar. A baru lebih cepat setelah n melewati 100.',
            'Correct. A only becomes faster once n passes 100.',
          ),
        },
        {
          id: 'c',
          text: t('Sama cepat, karena keduanya polinomial.', 'Equally fast, because both are polynomial.'),
          feedback: t(
            'Keduanya hanya sama di n = 100.',
            'They are only equal at n = 100.',
          ),
        },
        {
          id: 'd',
          text: t('Tidak bisa dibandingkan tanpa mengukur waktu.', 'They cannot be compared without timing them.'),
          feedback: t(
            'Dengan hitungan langkah yang diketahui, perbandingannya bisa dihitung langsung.',
            'With known step counts, the comparison can be computed directly.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Pada n = 50, A melakukan 100 × 50 = 5.000 langkah dan B melakukan 50² = 2.500 langkah. Keduanya sama ketika 100n = n², yaitu n = 100. Untuk n < 100, B lebih cepat; untuk n > 100, A lebih cepat dan jaraknya terus melebar. Big O menggambarkan perilaku untuk n besar, bukan pemenang di setiap ukuran.',
        'At n = 50, A takes 100 × 50 = 5,000 steps and B takes 50² = 2,500. They are equal when 100n = n², that is n = 100. For n < 100, B is faster; for n > 100, A is faster and the gap keeps widening. Big O describes behaviour for large n, not the winner at every size.',
      ),
    },
    {
      id: 'a07-q4-theta',
      prompt: t(
        'Sebuah algoritma melakukan tepat 2n² + 3n + 1 langkah. Kelas kompleksitas mana yang paling tepat?',
        'An algorithm takes exactly 2n² + 3n + 1 steps. Which complexity class fits best?',
      ),
      options: [
        {
          id: 'a',
          text: t('Θ(2n² + 3n + 1).', 'Θ(2n² + 3n + 1).'),
          feedback: t(
            'Tidak salah secara matematis, tetapi notasi asimtotik ditulis dalam bentuk paling sederhana.',
            'Not mathematically wrong, but asymptotic notation is written in its simplest form.',
          ),
        },
        {
          id: 'b',
          text: t('Θ(n), karena ada suku 3n.', 'Θ(n), because there is a 3n term.'),
          feedback: t(
            'Suku terbesar yang menentukan kelas, dan itu 2n².',
            'The largest term decides the class, and that is 2n².',
          ),
        },
        {
          id: 'c',
          text: t('Θ(n²).', 'Θ(n²).'),
          feedback: t(
            'Benar. Konstanta 2 dan suku 3n + 1 diabaikan.',
            'Correct. The constant 2 and the 3n + 1 terms are dropped.',
          ),
        },
        {
          id: 'd',
          text: t('Θ(n³), karena ada tiga suku.', 'Θ(n³), because there are three terms.'),
          feedback: t(
            'Banyaknya suku tidak menentukan pangkat. Pangkat tertinggi di sini adalah 2.',
            'The number of terms does not set the power. The highest power here is 2.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Untuk n besar, 2n² mendominasi: pada n = 1000, 3n + 1 hanya 3.001 dari total 2.003.001. Konstanta pengali (2) juga diabaikan karena tidak mengubah cara pertumbuhan. Jadi 2n² + 3n + 1 ∈ Θ(n²), yang berarti juga ∈ O(n²).',
        'For large n, 2n² dominates: at n = 1000, 3n + 1 is only 3,001 out of 2,003,001. The multiplying constant (2) is dropped as well because it does not change how the count grows. So 2n² + 3n + 1 ∈ Θ(n²), which also means ∈ O(n²).',
      ),
    },
  ],
  glossary: [
    {
      id: 'big-o',
      term: t('Big O', 'Big O'),
      definition: t(
        'Batas atas laju pertumbuhan: f(n) ∈ O(g(n)) bila f(n) ≤ c · g(n) untuk suatu konstanta c dan semua n yang cukup besar.',
        'An upper bound on growth: f(n) ∈ O(g(n)) if f(n) ≤ c · g(n) for some constant c and all large enough n.',
      ),
    },
    {
      id: 'big-theta',
      term: t('Big Theta (Θ)', 'Big Theta (Θ)'),
      definition: t(
        'Batas ketat: f(n) tumbuh setara dengan g(n), dibatasi dari atas dan bawah oleh kelipatan konstan g(n).',
        'A tight bound: f(n) grows like g(n), bounded above and below by constant multiples of g(n).',
      ),
    },
    {
      id: 'basic-operation',
      term: t('Operasi dasar', 'Basic operation'),
      definition: t(
        'Langkah yang dipilih untuk dihitung, misalnya satu perbandingan atau satu iterasi loop. Hitungan langkah bergantung pada pilihan ini.',
        'The step chosen to be counted, such as one comparison or one loop iteration. Step counts depend on this choice.',
      ),
    },
    {
      id: 'crossover-point',
      term: t('Titik potong', 'Crossover point'),
      definition: t(
        'Ukuran masukan n tempat dua algoritma membutuhkan langkah yang sama. Di bawah dan di atasnya, pemenangnya berbeda.',
        'The input size n where two algorithms take the same number of steps. Below and above it, the winner differs.',
      ),
    },
  ],
  sources: [
    {
      id: 'clrs4', title: 'Cormen, Leiserson, Rivest & Stein, Introduction to Algorithms (Ch. 3 Characterizing Running Times)',
      url: 'https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/', version: '4th edition, MIT Press 2022', accessedOn: ACCESSED_ON,
    },
    {
      id: 'knuth-1976', title: 'Knuth, D. E. (1976) Big Omicron and Big Omega and Big Theta, ACM SIGACT News 8(2):18–24',
      url: 'https://doi.org/10.1145/1008328.1008329', accessedOn: ACCESSED_ON,
    },
    {
      id: 'algs4-analysis', title: 'Sedgewick & Wayne, Algorithms (§1.4 Analysis of Algorithms)',
      url: 'https://algs4.cs.princeton.edu/14analysis/', version: '4th edition', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'single:   for i in 0..n-1: step()                      # n',
    'nested:   for i in 0..n-1: for j in 0..n-1: step()     # n^2',
    'triangle: for i in 0..n-1: for j in 0..i-1: step()     # n(n-1)/2',
    'binary search worst case: floor(log2 n) + 1 comparisons (0 when n = 0)',
    '100n = n^2  <=>  n = 100   (n > 0)',
  ],
  messages,
};
