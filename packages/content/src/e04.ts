import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the E04 simulator may emit. The content test checks both locales for each. */
export const E04_MESSAGE_KEYS = [
  'e04.preset.onemax.title', 'e04.preset.onemax.desc',
  'e04.preset.zeroMut.title', 'e04.preset.zeroMut.desc',
  'e04.act.configure', 'e04.act.evolve',
  'e04.exp.configure', 'e04.exp.evolve',
  'e04.pred.noGlobalGuarantee',
  'e04.err.invalidRate', 'e04.err.limitReason',
  'e04.grade.pass', 'e04.grade.fail',
] as const;

export type E04MessageKey = (typeof E04_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const E04_MESSAGE_PARAMS: Partial<Record<E04MessageKey, readonly string[]>> = {
  'e04.exp.configure': ['mut', 'cross'],
  'e04.exp.evolve': ['gen', 'best', 'mutations'],
};

const messages: Record<E04MessageKey, LocalizedText> = {
  'e04.preset.onemax.title': t('OneMax dengan seed 42', 'OneMax with seed 42'),
  'e04.preset.onemax.desc': t(
    'Enam kromosom biner 8 bit dibuat acak dari seed 42. Fitness = jumlah bit 1 (OneMax), jadi nilai terbaik yang mungkin adalah 8. Seleksi turnamen, crossover 0,8, mutasi 0,1 per bit, dan elitisme 1 individu.',
    'Six random 8-bit binary chromosomes are generated from seed 42. Fitness = the number of 1 bits (OneMax), so the best possible value is 8. Tournament selection, crossover 0.8, mutation 0.1 per bit, and elitism of 1 individual.',
  ),
  'e04.preset.zeroMut.title': t('Tanpa mutasi', 'No mutation'),
  'e04.preset.zeroMut.desc': t(
    'Populasi awal sama (seed 42), tetapi peluang mutasi 0. Anak hanya bisa menyusun ulang gen yang sudah ada pada induknya, tidak bisa memunculkan bit baru.',
    'The same starting population (seed 42), but the mutation probability is 0. Children can only recombine genes their parents already have; no new bit can appear.',
  ),
  'e04.act.configure': t('Atur peluang operator', 'Set operator probabilities'),
  'e04.act.evolve': t('Jalankan generasi', 'Run generations'),
  'e04.exp.configure': t(
    'Peluang mutasi kini {mut} per bit dan peluang crossover {cross} per pasangan. Populasi saat ini tidak berubah; pengaturan baru berlaku mulai generasi berikutnya.',
    'The mutation probability is now {mut} per bit and the crossover probability {cross} per pair. The current population is unchanged; the new settings apply from the next generation.',
  ),
  'e04.exp.evolve': t(
    'Generasi {gen}: fitness terbaik {best} dari 8. Pada generasi terakhir, {mutations} bit dibalik oleh mutasi. Induk dipilih lewat turnamen dua individu, lalu anak dibentuk dengan crossover satu titik dan mutasi.',
    'Generation {gen}: best fitness {best} out of 8. In the last generation, {mutations} bits were flipped by mutation. Parents are picked by two-way tournaments, then children are formed by one-point crossover and mutation.',
  ),
  'e04.pred.noGlobalGuarantee': t(
    'Sebelum melangkah: apakah algoritma genetika pasti menemukan kromosom 11111111 (fitness 8)? Apakah fitness terbaik bisa turun dari satu generasi ke generasi berikutnya?',
    'Before stepping: is the genetic algorithm sure to find the chromosome 11111111 (fitness 8)? Can the best fitness drop from one generation to the next?',
  ),
  'e04.err.invalidRate': t(
    'Peluang harus angka dari 0 sampai 1. Misalnya 0,1 berarti setiap bit punya kesempatan 10% untuk dibalik.',
    'Probabilities must be numbers from 0 to 1. For example 0.1 means each bit has a 10% chance of being flipped.',
  ),
  'e04.err.limitReason': t(
    'Populasi dibatasi 6 kromosom 8 bit dan paling banyak 20 generasi per perintah, agar setiap individu dan setiap bit bisa diperiksa di layar.',
    'The population is capped at 6 chromosomes of 8 bits and at most 20 generations per command, so every individual and every bit can be inspected on screen.',
  ),
  'e04.grade.pass': t(
    'Berhasil. Riwayat evolusi memenuhi syarat misi dan bisa diulang persis dengan seed yang sama.',
    'Well done. The evolution history meets the mission’s conditions and can be repeated exactly with the same seed.',
  ),
  'e04.grade.fail': t(
    'Belum sesuai misi. Periksa jumlah generasi dan pengaturan peluang yang diminta, lalu jalankan lagi dari preset.',
    'Not what the mission asks yet. Check the number of generations and the probability settings it asks for, then run again from the preset.',
  ),
};

export const E04_CONTENT: ModuleContent = {
  moduleId: 'E04',
  contentVersion: 1,
  summary: t(
    'Algoritma genetika (GA) meniru seleksi alam: populasi kandidat solusi dinilai dengan fungsi fitness, individu yang lebih baik lebih sering dipilih menjadi induk, lalu anak dibentuk dengan crossover dan mutasi. Modul ini memakai soal OneMax (memaksimalkan jumlah bit 1) dengan PRNG ber-seed agar setiap langkah bisa diulang dan diperiksa.',
    'A genetic algorithm (GA) imitates natural selection: a population of candidate solutions is scored with a fitness function, better individuals are chosen as parents more often, and children are formed by crossover and mutation. This module uses the OneMax problem (maximise the number of 1 bits) with a seeded PRNG so every step can be repeated and checked.',
  ),
  objectives: [
    t(
      'Menghitung fitness OneMax dan hasil crossover satu titik dengan tangan, misalnya 11|000 × 00|111 → 11111 dan 00000.',
      'Compute OneMax fitness and one-point crossover by hand, for example 11|000 × 00|111 → 11111 and 00000.',
    ),
    t(
      'Menjelaskan peran seleksi, crossover, mutasi, dan elitisme dalam satu generasi.',
      'Explain the roles of selection, crossover, mutation and elitism within one generation.',
    ),
    t(
      'Menjelaskan mengapa GA adalah heuristik tanpa jaminan optimum global dan mengapa seed yang sama menghasilkan jejak yang sama.',
      'Explain why a GA is a heuristic with no global-optimum guarantee, and why the same seed produces the same trace.',
    ),
  ],
  analogy: {
    text: t(
      'Bayangkan lomba resep kue di asrama. Setiap resep dinilai juri (fitness). Resep-resep yang menang di babak adu dua resep (turnamen) dipilih sebagai "induk". Resep baru dibuat dengan mengambil separuh langkah dari satu induk dan separuh dari induk lain (crossover), lalu kadang satu bahan diganti iseng (mutasi). Resep juara selalu disimpan apa adanya untuk babak berikutnya (elitisme).',
      'Picture a dorm cake-recipe contest. Each recipe is scored by judges (fitness). Recipes that win head-to-head rounds of two (tournaments) are chosen as "parents". New recipes are made by taking half the steps from one parent and half from another (crossover), and now and then one ingredient is swapped on a whim (mutation). The champion recipe is always kept unchanged for the next round (elitism).',
    ),
    limits: t(
      'Analogi ini tidak sempurna. Juri lomba kue bisa menilai dengan selera yang berubah, sedangkan fitness GA adalah fungsi tetap yang dihitung tepat. Peserta lomba sengaja memperbaiki resep, sedangkan mutasi GA benar-benar acak dan bisa merusak. Evolusi biologis juga tidak punya tujuan seperti "fitness 8", sementara GA dipakai untuk mengoptimalkan target yang ditentukan manusia. Dan "acak" di sini berasal dari PRNG ber-seed, jadi bisa diulang persis, tidak seperti alam.',
      'This analogy is not perfect. Contest judges can score by shifting taste, while a GA’s fitness is a fixed function computed exactly. Contestants improve recipes on purpose, while GA mutation is truly random and can do harm. Biological evolution also has no goal like "fitness 8", while a GA optimises a target set by people. And "random" here comes from a seeded PRNG, so it can be repeated exactly, unlike nature.',
    ),
  },
  example: t(
    'Kromosom 10110 punya fitness OneMax 3. Dua induk 11000 (fitness 2) dan 00111 (fitness 3) disilangkan dengan titik potong setelah gen ke-2: anak pertama mengambil 11 dari induk pertama dan 111 dari induk kedua → 11111 (fitness 5); anak kedua → 00000 (fitness 0). Crossover bisa menghasilkan anak yang jauh lebih baik atau jauh lebih buruk dari induknya. Mutasi dengan peluang 0,1 lalu membalik setiap bit dengan kesempatan 10%.',
    'The chromosome 10110 has OneMax fitness 3. Two parents 11000 (fitness 2) and 00111 (fitness 3) are crossed with a cut after gene 2: the first child takes 11 from the first parent and 111 from the second → 11111 (fitness 5); the second child → 00000 (fitness 0). Crossover can produce children far better or far worse than their parents. Mutation with probability 0.1 then flips each bit with a 10% chance.',
  ),
  modelLimits: [
    t(
      'Kromosom biner pendek (8 bit), populasi 6, dan fitness OneMax. Soal ini sengaja mudah agar mekanismenya terlihat; GA pada soal nyata (penjadwalan, desain) memakai representasi dan fitness yang jauh lebih rumit.',
      'Short binary chromosomes (8 bits), a population of 6, and OneMax fitness. The problem is easy on purpose so the mechanics are visible; GAs on real problems (scheduling, design) use far more complex representations and fitness.',
    ),
    t(
      'Semua keacakan berasal dari PRNG ber-seed, bukan Math.random. Seed sama → populasi, pasangan, titik potong, dan bit mutasi identik di setiap generasi. Hasil satu seed tidak mewakili perilaku rata-rata GA.',
      'All randomness comes from a seeded PRNG, not Math.random. Same seed → identical population, pairs, cut points and mutated bits in every generation. One seed’s result does not represent a GA’s average behaviour.',
    ),
    t(
      'Operator yang dipakai dinyatakan: seleksi turnamen ukuran 2, crossover satu titik, mutasi bit-flip, dan elitisme 1 individu (aktif di kedua preset). GA nyata punya banyak varian lain (roulette, uniform crossover, adaptive mutation).',
      'The operators used are stated: tournament selection of size 2, one-point crossover, bit-flip mutation and elitism of 1 individual (active in both presets). Real GAs have many other variants (roulette, uniform crossover, adaptive mutation).',
    ),
    t(
      'GA adalah heuristik: tidak ada jaminan menemukan optimum global dalam sejumlah generasi tertentu. Tanpa elitisme, fitness terbaik boleh turun antar-generasi; itu bukan bug.',
      'A GA is a heuristic: there is no guarantee of finding the global optimum within any set number of generations. Without elitism, the best fitness may drop between generations; that is not a bug.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'onemax-seeded',
      title: t('Demo terpandu: satu generasi, lalu lima lagi', 'Guided demo: one generation, then five more'),
      body: t(
        'Populasi awal: enam kromosom 8 bit dari seed 42. Catat fitness terbaiknya.\n\n1. Sebelum generasi pertama, jawab pertanyaan prediksi: apakah GA pasti mencapai 8? Lalu jalankan satu generasi. Kromosom terbaik disalin apa adanya (elitisme). Lima anak lain dibuat dari induk hasil turnamen, crossover, dan mutasi.\n2. Jalankan lima generasi sekaligus. Perhatikan grafik fitness terbaik: dengan elitisme, garisnya tidak pernah turun, tetapi bisa datar beberapa generasi.\n\nMuat ulang preset dan ulangi: hasilnya persis sama, karena seed-nya sama. Untuk melihat perilaku lain, Anda perlu seed lain, bukan sekadar menjalankan ulang.',
        'Starting population: six 8-bit chromosomes from seed 42. Note the best fitness.\n\n1. Before the first generation, answer the prediction question: is the GA sure to reach 8? Then run one generation. The best chromosome is copied unchanged (elitism). The other five children are made from tournament-picked parents, crossover and mutation.\n2. Run five generations at once. Watch the best-fitness chart: with elitism the line never drops, but it can stay flat for several generations.\n\nReload the preset and repeat: the result is exactly the same, because the seed is the same. To see other behaviour you need a different seed, not just a rerun.',
      ),
    },
    {
      id: 'selection-crossover',
      presetId: 'onemax-seeded',
      title: t('Seleksi turnamen dan crossover satu titik', 'Tournament selection and one-point crossover'),
      body: t(
        'Seleksi turnamen ukuran 2: ambil dua individu secara acak, yang fitness-nya lebih tinggi menjadi induk. Individu kuat lebih sering menang, tetapi individu lemah tetap punya peluang terpilih bila lawannya juga lemah. Ini menjaga keragaman.\n\nCrossover satu titik: pilih titik potong acak antara gen ke-1 dan ke-7. Anak mengambil gen sebelum titik itu dari induk pertama dan sisanya dari induk kedua. Dengan peluang 0,8 crossover terjadi; sisanya anak hanya menyalin induk pertama.\n\nCrossover menggabungkan "potongan bagus" dari dua induk. Bila satu induk punya 1 di bagian kiri dan induk lain punya 1 di bagian kanan, anaknya bisa punya keduanya.',
        'Tournament selection of size 2: pick two individuals at random; the one with higher fitness becomes a parent. Strong individuals win more often, but weak ones can still be picked when their opponent is also weak. This keeps diversity.\n\nOne-point crossover: pick a random cut between gene 1 and gene 7. The child takes the genes before the cut from the first parent and the rest from the second. Crossover happens with probability 0.8; otherwise the child just copies the first parent.\n\nCrossover combines "good pieces" from two parents. If one parent has 1s on the left and the other has 1s on the right, the child can get both.',
      ),
    },
    {
      id: 'mutation-diversity',
      presetId: 'zero-mutation',
      title: t('Mutasi dan keragaman gen', 'Mutation and gene diversity'),
      body: t(
        'Crossover hanya menyusun ulang gen yang sudah ada. Bila di posisi ke-3 semua individu bernilai 0, crossover tidak akan pernah menghasilkan 1 di posisi itu. Hanya mutasi yang bisa memunculkannya.\n\nPada preset "Tanpa mutasi", peluang mutasi 0. Setiap gen anak pasti sama dengan gen salah satu induk di posisi yang sama. Bila populasi awal kebetulan kehilangan bit 1 di suatu posisi, fitness 8 mustahil dicapai.\n\nMutasi yang terlalu tinggi juga merugikan: gen bagus terus dirusak, dan GA berubah menjadi pencarian acak. Peluang kecil seperti 1/panjang kromosom (di sini 1/8 ≈ 0,125) sering menjadi titik awal yang wajar.',
        'Crossover only rearranges genes that already exist. If every individual has 0 at position 3, crossover can never produce a 1 there. Only mutation can create it.\n\nIn the "No mutation" preset, the mutation probability is 0. Every gene of a child is exactly a gene of one parent at the same position. If the starting population happens to lack a 1 at some position, fitness 8 is impossible.\n\nToo much mutation hurts as well: good genes keep getting damaged, and the GA turns into random search. A small probability such as 1/chromosome length (here 1/8 ≈ 0.125) is often a reasonable starting point.',
      ),
    },
    {
      id: 'elitism-no-guarantee',
      presetId: 'onemax-seeded',
      title: t('Elitisme dan tidak adanya jaminan', 'Elitism and the lack of a guarantee'),
      body: t(
        'Elitisme menyalin individu terbaik ke generasi berikutnya tanpa perubahan. Akibatnya fitness terbaik tidak pernah turun. Tanpa elitisme, individu terbaik bisa kalah turnamen, rusak oleh mutasi, atau tidak terpilih sama sekali, sehingga fitness terbaik bisa turun. Itu perilaku yang sah, bukan kesalahan.\n\nNamun "tidak pernah turun" tidak sama dengan "pasti mencapai optimum". GA bisa terjebak lama di fitness 7 bila keragaman populasi sudah habis. Untuk OneMax kita tahu jawabannya (11111111), jadi mudah menilai hasil GA. Pada soal nyata, optimum biasanya tidak diketahui, sehingga hasil GA hanya bisa disebut "solusi terbaik yang ditemukan", bukan "solusi optimal".',
        'Elitism copies the best individual into the next generation unchanged. As a result the best fitness never drops. Without elitism, the best individual can lose a tournament, be damaged by mutation or not be picked at all, so the best fitness can drop. That is valid behaviour, not a mistake.\n\nBut "never drops" is not the same as "sure to reach the optimum". A GA can stay stuck at fitness 7 for a long time once the population’s diversity is gone. For OneMax we know the answer (11111111), so it is easy to judge the GA. On real problems the optimum is usually unknown, so a GA’s result can only be called "the best solution found", not "the optimal solution".',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'ga-finds-optimum',
      mistake: t(
        'Menyebut hasil GA sebagai "solusi optimal".',
        'Calling a GA’s result "the optimal solution".',
      ),
      why: t(
        'Grafik fitness yang naik dan mendatar terlihat seperti sudah sampai di puncak.',
        'A fitness chart that rises and flattens looks like it has reached the top.',
      ),
      fix: t(
        'Sebut "solusi terbaik yang ditemukan". Optimum hanya bisa diklaim bila dibuktikan dengan cara lain atau, seperti OneMax, sudah diketahui.',
        'Say "the best solution found". An optimum can only be claimed when proven another way or, as with OneMax, already known.',
      ),
    },
    {
      id: 'drop-is-bug',
      mistake: t(
        'Menganggap fitness terbaik yang turun antar-generasi sebagai bug.',
        'Treating a best fitness that drops between generations as a bug.',
      ),
      why: t(
        'Evolusi sering dibayangkan selalu "maju".',
        'Evolution is often pictured as always "moving forward".',
      ),
      fix: t(
        'Periksa apakah elitisme aktif. Tanpa elitisme, individu terbaik bisa hilang. Dengan elitisme 1, fitness terbaik tidak pernah turun.',
        'Check whether elitism is on. Without it, the best individual can be lost. With elitism of 1, the best fitness never drops.',
      ),
    },
    {
      id: 'crossover-creates-new-bits',
      mistake: t(
        'Mengira crossover bisa memunculkan bit 1 di posisi yang semua induknya bernilai 0.',
        'Thinking crossover can create a 1 bit at a position where every parent has 0.',
      ),
      why: t(
        'Anak hasil crossover terlihat "baru", jadi terkesan bisa membawa apa saja.',
        'A crossover child looks "new", so it seems it could carry anything.',
      ),
      fix: t(
        'Setiap gen anak hasil crossover adalah gen salah satu induk di posisi yang sama. Gen baru hanya datang dari mutasi.',
        'Every gene of a crossover child is a gene of one parent at the same position. New genes only come from mutation.',
      ),
    },
  ],
  challenges: [
    {
      id: 'e04-ch-zero-mutation',
      kind: 'concept',
      difficulty: 'beginner',
      presetId: 'zero-mutation',
      title: t('Buktikan mutasi nol tidak membalik bit', 'Show zero mutation flips no bits'),
      scenario: t(
        'Dalam laporan praktikum, seorang teman menulis bahwa "GA tetap bisa menemukan gen baru walau mutasi dimatikan, karena crossover mencampur gen". Anda diminta memeriksa klaim itu dengan simulasi yang bisa diulang.',
        'In a lab report, a friend wrote that "a GA can still find new genes with mutation turned off, because crossover mixes genes". You are asked to check that claim with a repeatable simulation.',
      ),
      prediction: t(
        'Dengan peluang mutasi 0, berapa bit yang akan dibalik oleh mutasi dalam satu generasi? Bisakah muncul bit 1 di posisi yang semua induknya 0?',
        'With a mutation probability of 0, how many bits will mutation flip in one generation? Can a 1 appear at a position where every parent has 0?',
      ),
      mission: t(
        'Jalankan setidaknya satu generasi dengan peluang mutasi tetap 0 dan tunjukkan bahwa jumlah bit yang dimutasi pada generasi terakhir adalah 0.',
        'Run at least one generation with the mutation probability kept at 0 and show that the number of mutated bits in the last generation is 0.',
      ),
      hints: [
        t(
          'Lihat pengaturan preset: peluang mutasi sudah 0. Jangan mengubahnya.',
          'Look at the preset’s settings: the mutation probability is already 0. Do not change it.',
        ),
        t(
          'Bandingkan setiap gen anak dengan gen induknya di posisi yang sama. Semuanya berasal dari salah satu induk.',
          'Compare each child gene with its parents’ genes at the same position. Every one comes from one of the parents.',
        ),
        t(
          'Jalankan satu generasi atau lebih; penghitung "bit dimutasi" harus tetap 0.',
          'Run one or more generations; the "mutated bits" counter must stay at 0.',
        ),
      ],
      acceptance: t(
        'Setidaknya satu generasi sudah berjalan, peluang mutasi 0, dan jumlah bit yang dimutasi pada generasi terakhir 0.',
        'At least one generation has run, the mutation probability is 0, and the number of mutated bits in the last generation is 0.',
      ),
      discussion: t(
        'Jawaban prediksi: 0 bit, dan tidak: bit 1 tidak bisa muncul di posisi yang semua induknya 0. Klaim teman Anda keliru. Crossover hanya memindahkan gen yang sudah ada; ia mengeksploitasi keragaman, tetapi tidak menciptakannya. Mutasi adalah sumber variasi baru. Karena itu GA tanpa mutasi bisa "membeku" setelah populasi menjadi seragam.',
        'Prediction answer: 0 bits, and no: a 1 cannot appear at a position where every parent has 0. Your friend’s claim is wrong. Crossover only moves existing genes; it exploits diversity but does not create it. Mutation is the source of new variation. That is why a GA without mutation can "freeze" once the population becomes uniform.',
      ),
    },
    {
      id: 'e04-ch-evolve',
      kind: 'application',
      difficulty: 'intermediate',
      presetId: 'onemax-seeded',
      title: t('Evolusikan populasi tanpa kehilangan yang terbaik', 'Evolve the population without losing the best'),
      scenario: t(
        'Anda menyiapkan demo GA untuk adik tingkat. Anda ingin menunjukkan bahwa dengan elitisme, kualitas solusi terbaik tidak pernah memburuk walau operatornya acak.',
        'You are preparing a GA demo for first-year students. You want to show that with elitism, the best solution’s quality never gets worse even though the operators are random.',
      ),
      mission: t(
        'Jalankan setidaknya 3 generasi sehingga fitness terbaik akhir tidak lebih rendah dari fitness terbaik populasi awal. Anda boleh mengatur peluang crossover dan mutasi.',
        'Run at least 3 generations so that the final best fitness is not lower than the starting population’s best fitness. You may set the crossover and mutation probabilities.',
      ),
      hints: [
        t(
          'Catat fitness terbaik generasi 0 sebelum mulai.',
          'Write down generation 0’s best fitness before you start.',
        ),
        t(
          'Elitisme menyalin individu terbaik ke generasi berikutnya, jadi nilai terbaik tidak bisa turun.',
          'Elitism copies the best individual into the next generation, so the best value cannot drop.',
        ),
        t(
          'Jalankan 1 generasi lalu 5 generasi sekaligus (seperti demo), atau 3 generasi langsung.',
          'Run 1 generation and then 5 at once (as in the demo), or 3 generations straight away.',
        ),
      ],
      acceptance: t(
        'Generasi ≥ 3 dan fitness terbaik terakhir ≥ fitness terbaik generasi 0.',
        'Generation ≥ 3 and the latest best fitness ≥ generation 0’s best fitness.',
      ),
      discussion: t(
        'Banyak pengaturan memenuhi misi ini, karena elitisme sendiri sudah menjamin fitness terbaik tidak turun. Bandingkan beberapa pengaturan: mutasi 0,1 biasanya mendaki lebih cepat daripada 0, sedangkan mutasi 0,5 membuat anak hampir acak. Ingat bahwa satu seed hanyalah satu cerita. Untuk menilai pengaturan secara jujur, peneliti menjalankan GA dengan banyak seed dan membandingkan rata-rata serta sebarannya.',
        'Many settings satisfy this mission, because elitism alone guarantees the best fitness does not drop. Compare a few settings: mutation 0.1 usually climbs faster than 0, while mutation 0.5 makes children nearly random. Remember that one seed is just one story. To judge settings fairly, researchers run the GA with many seeds and compare averages and spread.',
      ),
    },
  ],
  quiz: [
    {
      id: 'e04-q1-onemax-crossover',
      prompt: t(
        'Induk 11000 dan 00111 disilangkan dengan titik potong setelah gen ke-2. Apa kedua anaknya dan fitness OneMax-nya?',
        'Parents 11000 and 00111 are crossed with a cut after gene 2. What are the two children and their OneMax fitness?',
      ),
      options: [
        {
          id: 'a',
          text: t('11111 (5) dan 00000 (0)', '11111 (5) and 00000 (0)'),
          feedback: t(
            'Tepat. 11 + 111 dan 00 + 000.',
            'Exactly. 11 + 111 and 00 + 000.',
          ),
        },
        {
          id: 'b',
          text: t('11000 (2) dan 00111 (3)', '11000 (2) and 00111 (3)'),
          feedback: t(
            'Itu induknya sendiri, artinya crossover tidak terjadi.',
            'Those are the parents themselves, meaning no crossover happened.',
          ),
        },
        {
          id: 'c',
          text: t('11011 (4) dan 00100 (1)', '11011 (4) and 00100 (1)'),
          feedback: t(
            'Ini seperti memotong setelah gen ke-3. Titik potongnya setelah gen ke-2.',
            'This is like cutting after gene 3. The cut is after gene 2.',
          ),
        },
        {
          id: 'd',
          text: t('10101 (3) dan 01010 (2)', '10101 (3) and 01010 (2)'),
          feedback: t(
            'Pola selang-seling berasal dari crossover seragam, bukan satu titik.',
            'An alternating pattern comes from uniform crossover, not one-point.',
          ),
        },
      ],
      correctOptionId: 'a',
      explanation: t(
        'Crossover satu titik: anak 1 = dua gen pertama induk 1 (11) + sisa induk 2 (111) = 11111, fitness 5. Anak 2 = 00 + 000 = 00000, fitness 0. Rata-rata fitness tetap 2,5, tetapi salah satu anak jauh lebih baik.',
        'One-point crossover: child 1 = parent 1’s first two genes (11) + the rest of parent 2 (111) = 11111, fitness 5. Child 2 = 00 + 000 = 00000, fitness 0. The average fitness stays 2.5, but one child is much better.',
      ),
    },
    {
      id: 'e04-q2-same-seed',
      prompt: t(
        'Dua mahasiswa menjalankan GA dengan seed 42, pengaturan sama, dan jumlah generasi sama. Apa yang akan mereka lihat?',
        'Two students run the GA with seed 42, the same settings and the same number of generations. What will they see?',
      ),
      options: [
        {
          id: 'a',
          text: t('Hasil yang mirip tetapi tidak sama, karena GA acak', 'Similar but not identical results, because the GA is random'),
          feedback: t(
            'Keacakan di sini berasal dari PRNG ber-seed, yang sepenuhnya bisa diulang.',
            'The randomness here comes from a seeded PRNG, which is fully repeatable.',
          ),
        },
        {
          id: 'b',
          text: t('Jejak yang identik di setiap generasi', 'An identical trace in every generation'),
          feedback: t(
            'Benar. Seed sama menghasilkan urutan angka acak yang sama.',
            'Correct. The same seed yields the same sequence of random numbers.',
          ),
        },
        {
          id: 'c',
          text: t('Keduanya pasti mencapai fitness 8', 'Both are sure to reach fitness 8'),
          feedback: t(
            'Mereka akan melihat hal yang sama, tetapi tidak ada jaminan hal itu fitness 8.',
            'They will see the same thing, but there is no guarantee that it is fitness 8.',
          ),
        },
        {
          id: 'd',
          text: t('Populasi awal sama, tetapi generasi berikutnya berbeda', 'The same starting population, but later generations differ'),
          feedback: t(
            'Seleksi, crossover, dan mutasi juga memakai PRNG yang sama, jadi semuanya sama.',
            'Selection, crossover and mutation also use the same PRNG, so everything matches.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'PRNG ber-seed menghasilkan deret angka yang deterministik. Populasi awal, pasangan turnamen, titik potong, dan bit yang dimutasi semuanya berasal dari deret itu, jadi jejaknya identik. Ini penting untuk eksperimen yang bisa direproduksi dan untuk men-debug.',
        'A seeded PRNG produces a deterministic sequence of numbers. The starting population, tournament pairs, cut points and mutated bits all come from that sequence, so the trace is identical. This matters for reproducible experiments and for debugging.',
      ),
    },
    {
      id: 'e04-q3-elitism-effect',
      prompt: t(
        'Apa efek elitisme 1 individu terhadap fitness terbaik dari generasi ke generasi?',
        'What does elitism of 1 individual do to the best fitness from generation to generation?',
      ),
      options: [
        {
          id: 'a',
          text: t('Menjamin fitness terbaik naik setiap generasi', 'It guarantees the best fitness rises every generation'),
          feedback: t(
            'Fitness terbaik bisa datar beberapa generasi; elitisme hanya mencegahnya turun.',
            'The best fitness can stay flat for several generations; elitism only stops it from dropping.',
          ),
        },
        {
          id: 'b',
          text: t('Menjamin GA mencapai optimum global', 'It guarantees the GA reaches the global optimum'),
          feedback: t(
            'Elitisme menjaga yang terbaik, tetapi tidak menciptakan solusi yang lebih baik.',
            'Elitism keeps the best, but it does not create better solutions.',
          ),
        },
        {
          id: 'c',
          text: t('Menjamin fitness terbaik tidak pernah turun', 'It guarantees the best fitness never drops'),
          feedback: t(
            'Tepat. Individu terbaik selalu ikut ke generasi berikutnya tanpa diubah.',
            'Exactly. The best individual always carries over to the next generation unchanged.',
          ),
        },
        {
          id: 'd',
          text: t('Membuat mutasi tidak berpengaruh', 'It makes mutation have no effect'),
          feedback: t(
            'Mutasi tetap bekerja pada lima anak lainnya.',
            'Mutation still works on the other five children.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Dengan elitisme, kromosom terbaik disalin langsung ke generasi berikutnya, sehingga maksimum fitness tidak bisa turun. Fitness terbaik bisa tetap sama untuk waktu lama, dan GA tetap tanpa jaminan optimum global.',
        'With elitism, the best chromosome is copied straight into the next generation, so the maximum fitness cannot drop. It can stay the same for a long time, and the GA still has no global-optimum guarantee.',
      ),
    },
    {
      id: 'e04-q4-mutation-role',
      prompt: t(
        'Semua kromosom dalam populasi bernilai 0 pada gen ke-5. Operator mana yang bisa menghasilkan anak dengan 1 di gen ke-5?',
        'Every chromosome in the population has 0 at gene 5. Which operator can produce a child with 1 at gene 5?',
      ),
      options: [
        {
          id: 'a',
          text: t('Crossover satu titik', 'One-point crossover'),
          feedback: t(
            'Crossover hanya mengambil gen dari induk di posisi yang sama, dan semuanya 0.',
            'Crossover only takes parents’ genes at the same position, and they are all 0.',
          ),
        },
        {
          id: 'b',
          text: t('Seleksi turnamen', 'Tournament selection'),
          feedback: t(
            'Seleksi hanya memilih individu yang sudah ada; ia tidak mengubah gen.',
            'Selection only picks existing individuals; it does not change genes.',
          ),
        },
        {
          id: 'c',
          text: t('Elitisme', 'Elitism'),
          feedback: t(
            'Elitisme menyalin individu terbaik apa adanya.',
            'Elitism copies the best individual as it is.',
          ),
        },
        {
          id: 'd',
          text: t('Mutasi', 'Mutation'),
          feedback: t(
            'Benar. Membalik bit 0 menjadi 1 hanya bisa dilakukan mutasi.',
            'Correct. Only mutation can flip a 0 bit into a 1.',
          ),
        },
      ],
      correctOptionId: 'd',
      explanation: t(
        'Seleksi memilih, crossover menyusun ulang, elitisme menyalin. Tidak satu pun menciptakan nilai gen baru. Mutasi membalik bit secara acak, sehingga menjadi satu-satunya sumber variasi baru. Dengan peluang mutasi 0, gen ke-5 akan tetap 0 selamanya.',
        'Selection picks, crossover rearranges, elitism copies. None of them creates a new gene value. Mutation flips bits at random, which makes it the only source of new variation. With a mutation probability of 0, gene 5 stays 0 forever.',
      ),
    },
  ],
  glossary: [
    {
      id: 'chromosome',
      term: t('Kromosom', 'Chromosome'),
      definition: t(
        'Representasi satu kandidat solusi; di modul ini berupa string 8 bit.',
        'The representation of one candidate solution; in this module, an 8-bit string.',
      ),
    },
    {
      id: 'fitness',
      term: t('Fitness', 'Fitness'),
      definition: t(
        'Nilai mutu sebuah kromosom. Untuk OneMax: jumlah bit 1.',
        'A chromosome’s quality score. For OneMax: the number of 1 bits.',
      ),
    },
    {
      id: 'crossover',
      term: t('Crossover', 'Crossover'),
      definition: t(
        'Operator yang menggabungkan bagian dua induk menjadi anak; di sini satu titik potong.',
        'The operator that combines parts of two parents into a child; here with one cut point.',
      ),
    },
    {
      id: 'mutation',
      term: t('Mutasi', 'Mutation'),
      definition: t(
        'Operator yang membalik bit secara acak dengan peluang kecil; sumber variasi baru.',
        'The operator that flips bits at random with a small probability; the source of new variation.',
      ),
    },
    {
      id: 'elitism',
      term: t('Elitisme', 'Elitism'),
      definition: t(
        'Menyalin individu terbaik ke generasi berikutnya tanpa perubahan, sehingga fitness terbaik tidak turun.',
        'Copying the best individuals into the next generation unchanged, so the best fitness does not drop.',
      ),
    },
    {
      id: 'seeded-prng',
      term: t('PRNG ber-seed', 'Seeded PRNG'),
      definition: t(
        'Pembangkit angka acak semu yang memberi deret sama untuk seed yang sama, sehingga eksperimen bisa diulang.',
        'A pseudo-random number generator that gives the same sequence for the same seed, so experiments can be repeated.',
      ),
    },
  ],
  sources: [
    {
      id: 'mitchell-1996', title: 'Mitchell, M. An Introduction to Genetic Algorithms (MIT Press, 1996)',
      url: 'https://doi.org/10.7551/mitpress/3927.001.0001', version: 'MIT Press 1996', accessedOn: ACCESSED_ON,
    },
    {
      id: 'holland-1992', title: 'Holland, J. H. Adaptation in Natural and Artificial Systems (MIT Press reprint of the 1975 original)',
      url: 'https://doi.org/10.7551/mitpress/1090.001.0001', version: 'MIT Press 1992', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'population = 6 random 8-bit strings from seed',
    'repeat for each generation:',
    '  next = [best individual]                       // elitism',
    '  while |next| < 6:',
    '    p1 = winner of 2 random picks; p2 = winner of 2 random picks   // tournament',
    '    child = p1; if rand() < p_crossover: cut = randint(1, 7); child = p1[:cut] + p2[cut:]',
    '    for each bit: if rand() < p_mutation: flip it',
    '    next.append(child)',
    '  population = next; fitness(x) = count of 1 bits     // OneMax',
  ],
  messages,
};
