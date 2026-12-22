import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the A06 simulator may emit. The content test checks both locales for each. */
export const A06_MESSAGE_KEYS = [
  'a06.preset.factorial4.title', 'a06.preset.factorial4.desc',
  'a06.preset.fibonacci5.title', 'a06.preset.fibonacci5.desc',
  'a06.preset.factorial0.title', 'a06.preset.factorial0.desc',
  'a06.act.step', 'a06.act.runAll', 'a06.act.configure',
  'a06.exp.call', 'a06.exp.base', 'a06.exp.return', 'a06.exp.configure',
  'a06.pred.baseCase',
  'a06.err.limitReason', 'a06.err.negativeInput', 'a06.err.depthLimit',
  'a06.grade.pass', 'a06.grade.fail',
] as const;

export type A06MessageKey = (typeof A06_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const A06_MESSAGE_PARAMS: Partial<Record<A06MessageKey, readonly string[]>> = {
  'a06.exp.call': ['fn', 'arg'],
  'a06.exp.base': ['fn', 'arg', 'value'],
  'a06.exp.return': ['fn', 'arg', 'value'],
  'a06.exp.configure': ['fn', 'n'],
};

const messages: Record<A06MessageKey, LocalizedText> = {
  'a06.preset.factorial4.title': t('Faktorial 4', 'Factorial of 4'),
  'a06.preset.factorial4.desc': t(
    'fact(4) = 4 × fact(3), dan seterusnya sampai kasus dasar fact(0) = 1. Lima frame ditumpuk lalu dilepas satu per satu. Hasil akhirnya 24.',
    'fact(4) = 4 × fact(3), and so on down to the base case fact(0) = 1. Five frames are stacked and then released one at a time. The final result is 24.',
  ),
  'a06.preset.fibonacci5.title': t('Fibonacci naif 5', 'Naive Fibonacci of 5'),
  'a06.preset.fibonacci5.desc': t(
    'fib(n) = fib(n − 1) + fib(n − 2) dengan fib(0) = 0 dan fib(1) = 1. Setiap panggilan bercabang dua, sehingga pohon panggilannya berisi banyak hitungan berulang.',
    'fib(n) = fib(n − 1) + fib(n − 2) with fib(0) = 0 and fib(1) = 1. Every call branches in two, so the call tree contains many repeated computations.',
  ),
  'a06.preset.factorial0.title': t('Faktorial 0', 'Factorial of 0'),
  'a06.preset.factorial0.desc': t(
    'Kasus tepi: fact(0) langsung mengenai kasus dasar tanpa memanggil dirinya sendiri. Hanya satu frame yang dibuat.',
    'Edge case: fact(0) hits the base case straight away without calling itself. Only one frame is created.',
  ),
  'a06.act.step': t('Maju satu langkah', 'Step forward'),
  'a06.act.runAll': t('Jalankan sampai selesai', 'Run to the end'),
  'a06.act.configure': t('Atur fungsi dan n', 'Set function and n'),
  'a06.exp.call': t(
    '{fn}({arg}) dipanggil. Frame baru ditumpuk di atas call stack. Frame ini menunggu hasil panggilan di bawahnya sebelum bisa menghitung nilainya sendiri.',
    '{fn}({arg}) is called. A new frame is pushed on top of the call stack. This frame waits for the result of the call below it before it can compute its own value.',
  ),
  'a06.exp.base': t(
    '{fn}({arg}) adalah kasus dasar dan langsung bernilai {value} tanpa memanggil dirinya lagi. Di sinilah tumpukan berhenti bertambah.',
    '{fn}({arg}) is a base case and is immediately {value} without calling itself again. This is where the stack stops growing.',
  ),
  'a06.exp.return': t(
    '{fn}({arg}) selesai dan mengembalikan {value}. Frame-nya dilepas dari call stack, dan nilai itu diteruskan ke frame pemanggil.',
    '{fn}({arg}) finishes and returns {value}. Its frame is popped off the call stack, and the value is passed to the calling frame.',
  ),
  'a06.exp.configure': t(
    'Fungsi diatur ke {fn} dengan n = {n}. Jejak baru disiapkan dari awal. Tekan langkah untuk melihat panggilan pertama.',
    'Function set to {fn} with n = {n}. A fresh trace is prepared from the start. Press step to see the first call.',
  ),
  'a06.pred.baseCase': t(
    'Panggilan ini mengenai kasus dasar. Sebelum melihat hasil, tebak nilai yang dikembalikannya dan berapa frame yang sedang ada di stack.',
    'This call hits a base case. Before seeing the result, guess the value it returns and how many frames are on the stack right now.',
  ),
  'a06.err.limitReason': t(
    'Panjang jejak dibatasi agar setiap frame dan setiap langkah tetap terlihat. Batas ini adalah batas pengajaran, bukan batas stack komputer.',
    'The trace length is capped so every frame and every step stays visible. This is a teaching limit, not the computer’s stack limit.',
  ),
  'a06.err.negativeInput': t(
    'n harus bilangan bulat 0 atau lebih. Faktorial dan Fibonacci tidak didefinisikan untuk bilangan negatif di modul ini, dan tanpa kasus dasar yang tercapai rekursi tidak akan berhenti.',
    'n must be a whole number of 0 or more. Factorial and Fibonacci are not defined for negative numbers in this module, and with no reachable base case the recursion would never stop.',
  ),
  'a06.err.depthLimit': t(
    'n terlalu besar untuk ditampilkan: paling besar 10 untuk faktorial dan 7 untuk Fibonacci naif. Fibonacci naif tumbuh sangat cepat, fib(7) saja sudah 41 panggilan.',
    'n is too large to display: at most 10 for factorial and 7 for naive Fibonacci. Naive Fibonacci grows very fast, fib(7) alone already takes 41 calls.',
  ),
  'a06.grade.pass': t(
    'Berhasil. Jejak sudah selesai dan hasilnya sesuai dengan target tantangan.',
    'Well done. The trace has finished and its result matches the challenge target.',
  ),
  'a06.grade.fail': t(
    'Belum sesuai. Pastikan fungsi dan n sudah benar, lalu jalankan jejak sampai selesai.',
    'Not yet. Make sure the function and n are right, then run the trace to the end.',
  ),
};

export const A06_CONTENT: ModuleContent = {
  moduleId: 'A06',
  contentVersion: 1,
  summary: t(
    'Fungsi rekursif memanggil dirinya sendiri dengan masalah yang lebih kecil sampai mencapai kasus dasar. Modul ini menampilkan call stack dan pohon panggilan untuk faktorial dan Fibonacci, sehingga terlihat kapan frame ditumpuk, kapan dilepas, dan mengapa Fibonacci naif begitu boros.',
    'A recursive function calls itself on a smaller problem until it reaches a base case. This module shows the call stack and the call tree for factorial and Fibonacci, so you can see when frames are pushed, when they are popped, and why naive Fibonacci is so wasteful.',
  ),
  objectives: [
    t(
      'Menunjukkan kasus dasar dan langkah rekursif pada sebuah fungsi, dan menjelaskan apa yang terjadi bila kasus dasar tidak pernah tercapai.',
      'Point out the base case and the recursive step in a function, and explain what happens when the base case is never reached.',
    ),
    t(
      'Menelusuri call stack: kapan frame ditumpuk, kapan dilepas, dan ke mana nilai balik diteruskan.',
      'Trace the call stack: when frames are pushed, when they are popped, and where return values go.',
    ),
    t(
      'Menghitung jumlah panggilan dan kedalaman maksimum untuk faktorial dan Fibonacci naif.',
      'Count the number of calls and the maximum depth for factorial and naive Fibonacci.',
    ),
  ],
  analogy: {
    text: t(
      'Bayangkan Anda duduk di baris terakhir ruang kuliah dan ingin tahu nomor baris Anda. Anda bertanya ke orang di depan, "Kamu baris ke berapa?" Ia juga belum tahu, jadi ia bertanya ke depannya lagi, dan seterusnya. Orang di baris pertama tahu jawabannya tanpa bertanya: 1. Itu kasus dasar. Jawaban lalu dikirim balik ke belakang, masing-masing menambah 1, sampai tiba ke Anda.',
      'Picture sitting in the back row of a lecture hall and wanting to know your row number. You ask the person in front, "Which row are you in?" They do not know either, so they ask the person in front of them, and so on. The person in the first row knows the answer without asking: 1. That is the base case. The answers are then passed back, each person adding 1, until one reaches you.',
    ),
    limits: t(
      'Analogi ini menyederhanakan beberapa hal. Di ruang kuliah setiap orang adalah orang yang berbeda, sedangkan pada rekursi fungsi yang sama dipanggil berulang dengan argumen berbeda, masing-masing dengan frame sendiri. Barisan kursi juga tidak punya batas tinggi, sedangkan call stack komputer punya batas memori sehingga rekursi terlalu dalam menyebabkan stack overflow. Analogi ini juga hanya punya satu cabang, padahal Fibonacci bercabang dua di setiap panggilan.',
      'The analogy simplifies a few things. In a lecture hall each person is a different person, while in recursion the same function is called repeatedly with different arguments, each with its own frame. Rows of seats also have no height limit, while a computer’s call stack has a memory limit, so recursion that goes too deep causes a stack overflow. The analogy also has only one branch, while Fibonacci branches in two at every call.',
    ),
  },
  example: t(
    'fact(4) memanggil fact(3), fact(2), fact(1), lalu fact(0). Itu 5 frame bertumpuk. fact(0) adalah kasus dasar dan mengembalikan 1. Lalu nilai kembali naik: fact(1) = 1 × 1 = 1, fact(2) = 2, fact(3) = 6, fact(4) = 24. Sebaliknya fib(5) naif membuat 15 panggilan untuk hasil 5, dengan kedalaman maksimum 5 frame, karena fib(3) dihitung 2 kali dan fib(2) dihitung 3 kali.',
    'fact(4) calls fact(3), fact(2), fact(1), then fact(0). That is 5 stacked frames. fact(0) is the base case and returns 1. Then values climb back up: fact(1) = 1 × 1 = 1, fact(2) = 2, fact(3) = 6, fact(4) = 24. By contrast, naive fib(5) makes 15 calls for a result of 5, with a maximum depth of 5 frames, because fib(3) is computed 2 times and fib(2) 3 times.',
  ),
  modelLimits: [
    t(
      'Frame digambar sebagai kotak berisi argumen dan nilai balik. Alamat stack, register, variabel lokal lain, dan tail-call optimization tidak dimodelkan.',
      'Frames are drawn as boxes holding the argument and the return value. Stack addresses, registers, other local variables and tail-call optimisation are not modelled.',
    ),
    t(
      'Batas n (10 untuk faktorial, 7 untuk Fibonacci naif) adalah batas pengajaran agar pohon panggilan terbaca, bukan batas stack mesin nyata. Pada program sungguhan, batas kedalaman bergantung pada bahasa dan ukuran stack.',
      'The n limits (10 for factorial, 7 for naive Fibonacci) are teaching limits so the call tree stays readable, not real machine stack limits. In a real program, the depth limit depends on the language and stack size.',
    ),
    t(
      'Konvensi: fact(0) = 1 adalah kasus dasar faktorial; fib(0) = 0 dan fib(1) = 1 adalah kasus dasar Fibonacci. Kedalaman dihitung dalam frame, dengan panggilan pertama = 1.',
      'Conventions: fact(0) = 1 is the factorial base case; fib(0) = 0 and fib(1) = 1 are the Fibonacci base cases. Depth is counted in frames, with the first call = 1.',
    ),
    t(
      'Bilangan di JavaScript kehilangan ketelitian di atas 2^53, jadi faktorial besar butuh BigInt. Batas n di simulator menjaga semua hasil tetap tepat.',
      'JavaScript numbers lose precision above 2^53, so large factorials need BigInt. The simulator’s n limit keeps every result exact.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'factorial-4',
      title: t('Demo terpandu: fact(4) naik dan turun', 'Guided demo: fact(4) going down and up'),
      body: t(
        'Tekan "Maju satu langkah" dua kali, lalu "Jalankan sampai selesai".\n\n1. Langkah pertama: fact(4) dipanggil. Satu frame di stack. Ia belum bisa menghitung 4 × fact(3) karena fact(3) belum diketahui.\n2. Langkah kedua: fact(3) dipanggil. Dua frame di stack. Frame fact(4) menunggu.\n3. Jalankan sampai selesai dan ikuti jejaknya. Stack tumbuh sampai 5 frame saat fact(0) dipanggil. fact(0) adalah kasus dasar dan bernilai 1.\n4. Setelah itu stack mengecil: fact(1) mengembalikan 1, fact(2) mengembalikan 2, fact(3) mengembalikan 6, dan fact(4) mengembalikan 24.\n\nPerhatikan dua fase: fase turun (memanggil, stack bertambah) dan fase naik (mengembalikan, stack berkurang). Perkalian sebenarnya terjadi pada fase naik.',
        'Press "Step forward" twice, then "Run to the end".\n\n1. First step: fact(4) is called. One frame on the stack. It cannot compute 4 × fact(3) yet because fact(3) is unknown.\n2. Second step: fact(3) is called. Two frames on the stack. The fact(4) frame waits.\n3. Run to the end and follow the trace. The stack grows to 5 frames when fact(0) is called. fact(0) is the base case and equals 1.\n4. After that the stack shrinks: fact(1) returns 1, fact(2) returns 2, fact(3) returns 6 and fact(4) returns 24.\n\nNotice the two phases: going down (calling, stack grows) and coming up (returning, stack shrinks). The actual multiplication happens on the way up.',
      ),
    },
    {
      id: 'base-case',
      presetId: 'factorial-0',
      title: t('Kasus dasar: rem darurat rekursi', 'The base case: recursion’s brake'),
      body: t(
        'Setiap fungsi rekursif yang benar punya dua bagian:\n\n- Kasus dasar: input yang jawabannya langsung diketahui tanpa memanggil diri sendiri. Untuk faktorial, fact(0) = 1.\n- Langkah rekursif: memecah masalah menjadi versi yang lebih kecil yang mendekati kasus dasar. Untuk faktorial, fact(n) = n × fact(n − 1).\n\nfact(0) = 1 bukan sekadar kesepakatan. Ia membuat rumus fact(1) = 1 × fact(0) = 1 tetap konsisten, dan sama dengan "hasil kali dari nol bilangan".\n\nBila kasus dasar hilang atau tidak pernah tercapai, misalnya memanggil fact(−1) dengan rumus yang sama, n terus mengecil tanpa pernah mencapai 0. Stack terus bertambah sampai memori stack habis: stack overflow. Simulator menolak n negatif sebelum rekursi dimulai.',
        'Every correct recursive function has two parts:\n\n- Base case: an input whose answer is known directly without calling itself. For factorial, fact(0) = 1.\n- Recursive step: breaking the problem into a smaller version that moves towards the base case. For factorial, fact(n) = n × fact(n − 1).\n\nfact(0) = 1 is not just a convention. It keeps the formula fact(1) = 1 × fact(0) = 1 consistent, and matches "the product of zero numbers".\n\nIf the base case is missing or never reached, for example calling fact(−1) with the same formula, n keeps shrinking without ever reaching 0. The stack keeps growing until stack memory runs out: a stack overflow. The simulator rejects negative n before the recursion starts.',
      ),
    },
    {
      id: 'call-tree',
      presetId: 'fibonacci-5',
      title: t('Pohon panggilan Fibonacci', 'The Fibonacci call tree'),
      body: t(
        'Faktorial membuat satu panggilan per frame, jadi jejaknya berupa garis lurus. Fibonacci naif membuat dua panggilan per frame (kecuali kasus dasar), jadi jejaknya berupa pohon.\n\nJumlah panggilan C(n) memenuhi C(n) = C(n − 1) + C(n − 2) + 1, dengan C(0) = C(1) = 1. Maka C(2) = 3, C(3) = 5, C(4) = 9, C(5) = 15. Jumlah ini tumbuh kira-kira secepat Fibonacci itu sendiri, yaitu eksponensial.\n\nPerhatikan dua angka berbeda:\n- Jumlah panggilan (15 untuk fib(5)): total kerja.\n- Kedalaman maksimum (5 untuk fib(5)): memori stack terbanyak yang dipakai bersamaan.\n\nPemborosannya terlihat di pohon: fib(3) muncul 2 kali, fib(2) 3 kali, fib(1) 5 kali. Teknik memoization menyimpan hasil yang sudah dihitung sehingga fib(n) hanya butuh sekitar n + 1 panggilan berbeda.',
        'Factorial makes one call per frame, so its trace is a straight line. Naive Fibonacci makes two calls per frame (except for base cases), so its trace is a tree.\n\nThe number of calls C(n) satisfies C(n) = C(n − 1) + C(n − 2) + 1, with C(0) = C(1) = 1. So C(2) = 3, C(3) = 5, C(4) = 9, C(5) = 15. This count grows roughly as fast as Fibonacci itself, which is exponential.\n\nNotice two different numbers:\n- Number of calls (15 for fib(5)): the total work.\n- Maximum depth (5 for fib(5)): the most stack memory in use at once.\n\nThe waste shows in the tree: fib(3) appears 2 times, fib(2) 3 times, fib(1) 5 times. Memoization stores results already computed, so fib(n) needs only about n + 1 distinct calls.',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'missing-base-case',
      mistake: t(
        'Menulis langkah rekursif tanpa kasus dasar, atau dengan kasus dasar yang tidak pernah tercapai.',
        'Writing the recursive step without a base case, or with a base case that is never reached.',
      ),
      why: t(
        'Rumus rekursif terasa lengkap di atas kertas, sehingga syarat berhentinya terlupakan. Kasus seperti n negatif juga sering tidak dipikirkan.',
        'The recursive formula feels complete on paper, so the stopping condition is forgotten. Cases such as negative n are often not considered either.',
      ),
      fix: t(
        'Tulis kasus dasar lebih dulu, lalu pastikan setiap panggilan rekursif bergerak mendekatinya. Tolak input yang tidak akan pernah mencapainya.',
        'Write the base case first, then make sure every recursive call moves towards it. Reject inputs that would never reach it.',
      ),
    },
    {
      id: 'calls-equal-depth',
      mistake: t(
        'Menyamakan jumlah panggilan dengan kedalaman stack.',
        'Treating the number of calls as the stack depth.',
      ),
      why: t(
        'Pada faktorial keduanya memang sama (n + 1), sehingga kebiasaan ini terbawa ke fungsi bercabang.',
        'For factorial they really are equal (n + 1), so the habit carries over to branching functions.',
      ),
      fix: t(
        'Pisahkan dua ukuran: jumlah node di pohon panggilan (kerja) dan jalur terpanjang dari akar ke daun (kedalaman). Untuk fib(5): 15 panggilan, kedalaman 5.',
        'Keep two measures apart: the number of nodes in the call tree (work) and the longest path from root to leaf (depth). For fib(5): 15 calls, depth 5.',
      ),
    },
    {
      id: 'work-before-return',
      mistake: t(
        'Mengira perkalian n × fact(n − 1) terjadi saat fungsi dipanggil.',
        'Thinking the multiplication n × fact(n − 1) happens when the function is called.',
      ),
      why: t(
        'Rumus dibaca dari kiri ke kanan, seolah n langsung dikalikan.',
        'The formula is read left to right, as if n were multiplied straight away.',
      ),
      fix: t(
        'Ikuti call stack: frame fact(n) menunggu sampai fact(n − 1) mengembalikan nilai, baru mengalikan. Semua perkalian terjadi pada fase naik.',
        'Follow the call stack: the fact(n) frame waits until fact(n − 1) returns, then multiplies. Every multiplication happens on the way back up.',
      ),
    },
  ],
  challenges: [
    {
      id: 'a06-ch-fib-calls',
      kind: 'concept',
      difficulty: 'intermediate',
      presetId: 'fibonacci-5',
      title: t('Berapa kali fib dipanggil?', 'How many times is fib called?'),
      scenario: t(
        'Teman sekelompok menulis fib(n) rekursif untuk tugas praktikum. Untuk n = 5 hasilnya benar, yaitu 5, dan ia menyimpulkan fungsinya "hanya bekerja 5 kali".',
        'A teammate writes a recursive fib(n) for a lab assignment. For n = 5 the result is correct, namely 5, and they conclude the function "only does 5 units of work".',
      ),
      prediction: t(
        'Berapa kali fib dipanggil secara total untuk menghitung fib(5), dan berapa frame paling banyak berada di stack bersamaan?',
        'How many times in total is fib called to compute fib(5), and how many frames are on the stack at most at the same time?',
      ),
      mission: t(
        'Jalankan fib(5) sampai selesai dan hitung jumlah panggilannya dari pohon panggilan.',
        'Run fib(5) to the end and count its calls from the call tree.',
      ),
      hints: [
        t(
          'Setiap panggilan fib(n) dengan n ≥ 2 membuat dua panggilan baru: fib(n − 1) dan fib(n − 2).',
          'Every call fib(n) with n ≥ 2 makes two new calls: fib(n − 1) and fib(n − 2).',
        ),
        t(
          'Hitung dari bawah: C(0) = C(1) = 1, dan C(n) = C(n − 1) + C(n − 2) + 1.',
          'Count from the bottom: C(0) = C(1) = 1, and C(n) = C(n − 1) + C(n − 2) + 1.',
        ),
        t(
          'C(2) = 3, C(3) = 5, C(4) = 9, jadi C(5) = 9 + 5 + 1 = 15. Tekan "Jalankan sampai selesai" dan cocokkan dengan pohon.',
          'C(2) = 3, C(3) = 5, C(4) = 9, so C(5) = 9 + 5 + 1 = 15. Press "Run to the end" and compare with the tree.',
        ),
      ],
      acceptance: t(
        'Jejak fib(5) sudah selesai dengan hasil 5 dan total 15 panggilan.',
        'The fib(5) trace has finished with result 5 and 15 calls in total.',
      ),
      discussion: t(
        'Jawaban prediksi: 15 panggilan dan kedalaman maksimum 5 frame. Hasil fib(5) = 5 tidak memberi tahu berapa kerja yang dilakukan. Pohon panggilan menunjukkan banyak hitungan berulang: fib(3) dua kali, fib(2) tiga kali. Untuk fib(30), jumlah panggilannya sudah lebih dari 2,6 juta. Menyimpan hasil yang sudah dihitung (memoization) atau menghitung dari bawah ke atas dengan perulangan mengubah kerja ini menjadi sebanding dengan n.',
        'Prediction answer: 15 calls and a maximum depth of 5 frames. The result fib(5) = 5 says nothing about how much work was done. The call tree shows many repeated computations: fib(3) twice, fib(2) three times. For fib(30) the number of calls is already more than 2.6 million. Storing computed results (memoization) or computing bottom-up with a loop makes this work proportional to n.',
      ),
    },
    {
      id: 'a06-ch-fact-zero',
      kind: 'application',
      difficulty: 'beginner',
      presetId: 'factorial-0',
      title: t('Uji kasus tepi n = 0', 'Test the edge case n = 0'),
      scenario: t(
        'Kode faktorial seorang teman bekerja untuk n = 1 sampai 10, tetapi ia belum pernah mengujinya dengan n = 0. Dosen meminta bukti bahwa kasus tepi ini benar.',
        'A friend’s factorial code works for n = 1 to 10, but they never tested it with n = 0. The lecturer asks for evidence that this edge case is right.',
      ),
      mission: t(
        'Jalankan fact(0) sampai selesai dan tunjukkan hasil serta jumlah frame yang dibuat.',
        'Run fact(0) to the end and show the result and the number of frames created.',
      ),
      hints: [
        t(
          'Apakah fact(0) perlu memanggil fact(−1)? Lihat kasus dasarnya.',
          'Does fact(0) need to call fact(−1)? Look at the base case.',
        ),
        t(
          'Kasus dasar faktorial adalah n = 0, dengan nilai 1.',
          'The factorial base case is n = 0, with value 1.',
        ),
        t(
          'Tekan "Jalankan sampai selesai". Hanya satu frame dibuat, dan hasilnya 1.',
          'Press "Run to the end". Only one frame is created, and the result is 1.',
        ),
      ],
      acceptance: t(
        'Jejak fact(0) sudah selesai dengan hasil akhir 1.',
        'The fact(0) trace has finished with a final result of 1.',
      ),
      discussion: t(
        'fact(0) = 1 dan hanya membuat satu frame, karena langsung mengenai kasus dasar. Kode yang memakai kasus dasar n = 1 akan bekerja untuk n ≥ 1 tetapi memanggil fact(−1) untuk n = 0 dan tidak pernah berhenti. Pelajaran umumnya: selalu uji input terkecil yang sah (0, list kosong, string kosong), karena di sanalah kasus dasar diuji.',
        'fact(0) = 1 and creates only one frame, because it hits the base case right away. Code that uses n = 1 as its base case works for n ≥ 1 but calls fact(−1) for n = 0 and never stops. The general lesson: always test the smallest valid input (0, an empty list, an empty string), because that is where the base case gets tested.',
      ),
    },
  ],
  quiz: [
    {
      id: 'a06-q1-fact-zero',
      prompt: t(
        'Dengan definisi fact(0) = 1 dan fact(n) = n × fact(n − 1), berapa nilai fact(0) dan berapa frame yang dibuat?',
        'With the definition fact(0) = 1 and fact(n) = n × fact(n − 1), what is fact(0) and how many frames are created?',
      ),
      options: [
        {
          id: 'a',
          text: t('0, dengan satu frame.', '0, with one frame.'),
          feedback: t(
            'Kasus dasarnya bernilai 1, bukan 0. Bila 0, semua faktorial lain juga akan menjadi 0.',
            'The base case is 1, not 0. If it were 0, every other factorial would become 0 too.',
          ),
        },
        {
          id: 'b',
          text: t('1, dengan satu frame.', '1, with one frame.'),
          feedback: t(
            'Benar. fact(0) langsung mengenai kasus dasar tanpa memanggil dirinya lagi.',
            'Correct. fact(0) hits the base case straight away without calling itself again.',
          ),
        },
        {
          id: 'c',
          text: t('1, dengan dua frame: fact(0) dan fact(−1).', '1, with two frames: fact(0) and fact(−1).'),
          feedback: t(
            'Kasus dasar mencegah panggilan ke fact(−1).',
            'The base case prevents the call to fact(−1).',
          ),
        },
        {
          id: 'd',
          text: t('Tidak terdefinisi, jadi program berhenti dengan error.', 'Undefined, so the program stops with an error.'),
          feedback: t(
            'fact(0) terdefinisi dan bernilai 1. Yang ditolak simulator adalah n negatif.',
            'fact(0) is defined and equals 1. What the simulator rejects is negative n.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Untuk faktorial, jumlah frame fact(n) adalah n + 1. Untuk n = 0, hanya ada satu frame, dan nilainya 1 karena itu kasus dasar. Nilai 1 juga membuat fact(1) = 1 × fact(0) = 1 tetap benar.',
        'For factorial, the number of frames for fact(n) is n + 1. For n = 0 there is just one frame, and its value is 1 because it is the base case. The value 1 also keeps fact(1) = 1 × fact(0) = 1 correct.',
      ),
    },
    {
      id: 'a06-q2-fib-calls',
      prompt: t(
        'Fibonacci naif dengan fib(0) = 0 dan fib(1) = 1. Berapa total panggilan fib untuk menghitung fib(5)?',
        'Naive Fibonacci with fib(0) = 0 and fib(1) = 1. How many fib calls in total does computing fib(5) take?',
      ),
      options: [
        {
          id: 'a',
          text: t('5 panggilan.', '5 calls.'),
          feedback: t(
            '5 adalah hasil fib(5), bukan jumlah panggilannya.',
            '5 is the value of fib(5), not the number of calls.',
          ),
        },
        {
          id: 'b',
          text: t('6 panggilan, satu untuk setiap n dari 0 sampai 5.', '6 calls, one for each n from 0 to 5.'),
          feedback: t(
            'Itu jumlah panggilan bila hasil disimpan (memoization). Versi naif menghitung ulang nilai yang sama.',
            'That is the call count with memoization. The naive version recomputes the same values.',
          ),
        },
        {
          id: 'c',
          text: t('15 panggilan.', '15 calls.'),
          feedback: t(
            'Benar. C(5) = C(4) + C(3) + 1 = 9 + 5 + 1.',
            'Correct. C(5) = C(4) + C(3) + 1 = 9 + 5 + 1.',
          ),
        },
        {
          id: 'd',
          text: t('32 panggilan, karena 2^5.', '32 calls, because 2^5.'),
          feedback: t(
            '2^5 adalah batas atas kasar. Cabang fib(n − 2) lebih pendek, sehingga jumlah sebenarnya lebih kecil.',
            '2^5 is a rough upper bound. The fib(n − 2) branch is shorter, so the real count is smaller.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Jumlah panggilan memenuhi C(n) = C(n − 1) + C(n − 2) + 1 dengan C(0) = C(1) = 1. Jadi C(2) = 3, C(3) = 5, C(4) = 9, C(5) = 15. Hitungan ini tumbuh eksponensial, itulah sebabnya Fibonacci naif cepat menjadi lambat.',
        'The call count satisfies C(n) = C(n − 1) + C(n − 2) + 1 with C(0) = C(1) = 1. So C(2) = 3, C(3) = 5, C(4) = 9, C(5) = 15. This count grows exponentially, which is why naive Fibonacci quickly becomes slow.',
      ),
    },
    {
      id: 'a06-q3-max-depth',
      prompt: t(
        'Saat menghitung fact(4), berapa frame paling banyak berada di call stack pada saat yang sama?',
        'While computing fact(4), what is the largest number of frames on the call stack at the same time?',
      ),
      options: [
        {
          id: 'a',
          text: t('4 frame.', '4 frames.'),
          feedback: t(
            'Jangan lupa frame kasus dasar fact(0). Rantainya fact(4), fact(3), fact(2), fact(1), fact(0).',
            'Do not forget the base-case frame fact(0). The chain is fact(4), fact(3), fact(2), fact(1), fact(0).',
          ),
        },
        {
          id: 'b',
          text: t('5 frame.', '5 frames.'),
          feedback: t(
            'Benar. Kelima frame menumpuk tepat saat fact(0) sedang berjalan.',
            'Correct. All five frames are stacked exactly while fact(0) is running.',
          ),
        },
        {
          id: 'c',
          text: t('1 frame, karena setiap frame dilepas sebelum yang berikutnya dibuat.', '1 frame, because each frame is popped before the next is made.'),
          feedback: t(
            'Frame pemanggil tetap di stack sambil menunggu hasil panggilan di bawahnya.',
            'A calling frame stays on the stack while it waits for the result of the call below it.',
          ),
        },
        {
          id: 'd',
          text: t('24 frame, sama dengan hasilnya.', '24 frames, the same as the result.'),
          feedback: t(
            'Hasil 24 tidak ada hubungannya dengan jumlah frame. Jumlah frame bergantung pada n.',
            'The result 24 has nothing to do with the frame count. The frame count depends on n.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Setiap frame fact(k) menunggu fact(k − 1) selesai, jadi semua frame dari fact(4) sampai fact(0) bertumpuk bersamaan: 5 frame. Setelah fact(0) mengembalikan 1, frame dilepas satu per satu. Kedalaman ini menentukan memori stack yang dibutuhkan.',
        'Each fact(k) frame waits for fact(k − 1) to finish, so every frame from fact(4) down to fact(0) is stacked at once: 5 frames. After fact(0) returns 1, frames are popped one by one. This depth decides how much stack memory is needed.',
      ),
    },
    {
      id: 'a06-q4-no-base-case',
      prompt: t(
        'Sebuah fungsi rekursif dipanggil dengan input yang tidak pernah mencapai kasus dasarnya. Apa yang akhirnya terjadi pada program nyata?',
        'A recursive function is called with an input that never reaches its base case. What eventually happens in a real program?',
      ),
      options: [
        {
          id: 'a',
          text: t('Fungsi mengembalikan 0 secara otomatis.', 'The function returns 0 automatically.'),
          feedback: t(
            'Tidak ada nilai otomatis. Fungsi terus memanggil dirinya sendiri.',
            'There is no automatic value. The function keeps calling itself.',
          ),
        },
        {
          id: 'b',
          text: t('Stack terus bertambah sampai memori stack habis (stack overflow).', 'The stack keeps growing until stack memory runs out (stack overflow).'),
          feedback: t(
            'Benar. Setiap panggilan menambah frame yang tidak pernah dilepas.',
            'Correct. Every call adds a frame that is never popped.',
          ),
        },
        {
          id: 'c',
          text: t('Compiler selalu menolak kode seperti itu sebelum dijalankan.', 'The compiler always rejects such code before it runs.'),
          feedback: t(
            'Compiler umumnya tidak bisa membuktikan apakah rekursi berhenti untuk setiap input.',
            'A compiler generally cannot prove whether recursion stops for every input.',
          ),
        },
        {
          id: 'd',
          text: t('Fungsi berhenti setelah tepat 1.000 panggilan di semua bahasa.', 'The function stops after exactly 1,000 calls in every language.'),
          feedback: t(
            'Batas kedalaman berbeda-beda antarbahasa dan bergantung pada ukuran stack. Tidak ada angka universal.',
            'The depth limit differs between languages and depends on stack size. There is no universal number.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Tanpa kasus dasar yang tercapai, setiap panggilan membuat panggilan baru, dan tidak ada frame yang pernah selesai. Stack tumbuh sampai batas memorinya, lalu program gagal dengan stack overflow (misalnya RangeError di JavaScript atau RecursionError di Python). Simulator mencegahnya dengan menolak input seperti n negatif sebelum rekursi dimulai.',
        'With no reachable base case, every call makes a new call, and no frame ever finishes. The stack grows to its memory limit and the program fails with a stack overflow (for example RangeError in JavaScript or RecursionError in Python). The simulator prevents this by rejecting inputs such as negative n before the recursion starts.',
      ),
    },
  ],
  glossary: [
    {
      id: 'base-case',
      term: t('Kasus dasar', 'Base case'),
      definition: t(
        'Input yang jawabannya langsung diketahui tanpa memanggil fungsi itu lagi. Menghentikan rekursi.',
        'An input whose answer is known directly without calling the function again. It stops the recursion.',
      ),
    },
    {
      id: 'call-stack',
      term: t('Call stack', 'Call stack'),
      definition: t(
        'Tumpukan frame panggilan fungsi yang sedang aktif. Panggilan baru ditumpuk di atas, dan frame dilepas saat fungsi selesai.',
        'The stack of currently active function call frames. A new call is pushed on top, and a frame is popped when its function finishes.',
      ),
    },
    {
      id: 'stack-frame',
      term: t('Frame', 'Stack frame'),
      definition: t(
        'Catatan satu panggilan fungsi: argumen, variabel lokal, dan tempat nilai balik harus dikirim.',
        'The record of one function call: its arguments, local variables and where its return value must go.',
      ),
    },
    {
      id: 'stack-overflow',
      term: t('Stack overflow', 'Stack overflow'),
      definition: t(
        'Kegagalan saat call stack melebihi batas memorinya, biasanya karena rekursi terlalu dalam atau tidak pernah berhenti.',
        'A failure when the call stack exceeds its memory limit, usually because recursion goes too deep or never stops.',
      ),
    },
    {
      id: 'memoization',
      term: t('Memoization', 'Memoization'),
      definition: t(
        'Menyimpan hasil panggilan yang sudah dihitung agar panggilan dengan argumen sama tidak dihitung ulang.',
        'Storing the results of calls already computed so calls with the same argument are not recomputed.',
      ),
    },
  ],
  sources: [
    {
      id: 'clrs4', title: 'Cormen, Leiserson, Rivest & Stein, Introduction to Algorithms (§2.3 Designing algorithms, Ch. 4 recurrences)',
      url: 'https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/', version: '4th edition, MIT Press 2022', accessedOn: ACCESSED_ON,
    },
    {
      id: 'sicp', title: 'Abelson & Sussman, Structure and Interpretation of Computer Programs (§1.2 Procedures and the Processes They Generate)',
      url: 'https://mitpress.mit.edu/9780262510875/structure-and-interpretation-of-computer-programs/', version: '2nd edition, MIT Press 1996', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'fact(n): if n = 0: return 1        # base case',
    '         return n * fact(n - 1)     # recursive step, multiplies on the way back',
    'fib(n):  if n <= 1: return n        # base cases fib(0) = 0, fib(1) = 1',
    '         return fib(n - 1) + fib(n - 2)',
    'calls C(n) = C(n - 1) + C(n - 2) + 1, C(0) = C(1) = 1  -> C(5) = 15',
  ],
  messages,
};
