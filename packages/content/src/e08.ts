import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the E08 simulator may emit. The content test checks both locales for each. */
export const E08_MESSAGE_KEYS = [
  'e08.preset.coin.title', 'e08.preset.coin.desc',
  'e08.preset.dice.title', 'e08.preset.dice.desc',
  'e08.preset.conditional.title', 'e08.preset.conditional.desc',
  'e08.act.setExperiment', 'e08.act.sample',
  'e08.exp.experiment', 'e08.exp.sampled',
  'e08.pred.sampleVsTheory',
  'e08.err.limitReason',
  'e08.grade.pass', 'e08.grade.fail',
] as const;

export type E08MessageKey = (typeof E08_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const E08_MESSAGE_PARAMS: Partial<Record<E08MessageKey, readonly string[]>> = {
  'e08.exp.experiment': ['experiment'],
  'e08.exp.sampled': ['trials', 'emp', 'theo'],
};

const messages: Record<E08MessageKey, LocalizedText> = {
  'e08.preset.coin.title': t('Koin adil', 'A fair coin'),
  'e08.preset.coin.desc': t(
    'Lempar koin adil dengan seed 101. Peluang teoretis muncul angka (H) = 1/2. Amati bagaimana frekuensi relatif bergerak saat jumlah lemparan bertambah.',
    'Toss a fair coin with seed 101. The theoretical probability of heads (H) = 1/2. Watch how the relative frequency moves as the number of tosses grows.',
  ),
  'e08.preset.dice.title': t('Jumlah dua dadu', 'The sum of two dice'),
  'e08.preset.dice.desc': t(
    'Lempar dua dadu dengan seed 202 dan hitung seberapa sering jumlahnya 7. Ada 6 dari 36 pasangan yang berjumlah 7, jadi peluang teoretisnya 1/6 ≈ 0.1667.',
    'Roll two dice with seed 202 and count how often the sum is 7. Six of the 36 pairs sum to 7, so the theoretical probability is 1/6 ≈ 0.1667.',
  ),
  'e08.preset.conditional.title': t('Peluang bersyarat dua dadu', 'Conditional probability with two dice'),
  'e08.preset.conditional.desc': t(
    'Seed 303. Hanya lemparan dengan jumlah ≥ 10 yang dihitung. Di antara lemparan itu, seberapa sering dadu pertama = 6? Peluang teoretisnya P(dadu1 = 6 | jumlah ≥ 10) = 3/6 = 0.5.',
    'Seed 303. Only rolls with a sum ≥ 10 are counted. Among those, how often is the first die a 6? The theoretical probability is P(die1 = 6 | sum ≥ 10) = 3/6 = 0.5.',
  ),
  'e08.act.setExperiment': t('Ganti eksperimen', 'Change the experiment'),
  'e08.act.sample': t('Ambil sampel', 'Draw samples'),
  'e08.exp.experiment': t(
    'Eksperimen diganti ke {experiment}. Hitungan sampel dikosongkan dan generator acak kembali ke seed awal, jadi hasilnya bisa diulang persis.',
    'The experiment is now {experiment}. The sample counts are cleared and the random generator returns to its starting seed, so the results can be repeated exactly.',
  ),
  'e08.exp.sampled': t(
    'Setelah {trials} percobaan, frekuensi relatif = {emp}, sedangkan peluang teoretis = {theo}. Frekuensi adalah hasil sampel ini; peluang adalah nilai model. Keduanya berbeda, dan selisihnya tidak selalu mengecil di setiap langkah.',
    'After {trials} trials, the relative frequency = {emp}, while the theoretical probability = {theo}. The frequency comes from this sample; the probability is the model’s value. They differ, and the gap does not always shrink at every step.',
  ),
  'e08.pred.sampleVsTheory': t(
    'Sebelum mengambil sampel: setelah satu percobaan saja, nilai frekuensi relatif apa yang mungkin muncul? Apakah bisa sama dengan peluang teoretisnya?',
    'Before sampling: after just one trial, what values can the relative frequency take? Can it equal the theoretical probability?',
  ),
  'e08.err.limitReason': t(
    'Jumlah sampel harus bilangan bulat minimal 1, dan total percobaan dibatasi 500 agar grafik dan histogram tetap terbaca. Pilih ulang eksperimen untuk memulai hitungan baru.',
    'The sample count must be a whole number of at least 1, and total trials are capped at 500 so the chart and histogram stay readable. Choose the experiment again to start a fresh count.',
  ),
  'e08.grade.pass': t(
    'Berhasil. Jumlah percobaan dan jenis eksperimen sudah sesuai misi. Bandingkan frekuensi yang Anda dapat dengan peluang teoretisnya.',
    'Well done. The number of trials and the kind of experiment match the mission. Compare the frequency you got with the theoretical probability.',
  ),
  'e08.grade.fail': t(
    'Belum sesuai misi. Periksa jenis eksperimen yang aktif dan apakah jumlah percobaan sudah cukup.',
    'Not what the mission asks yet. Check which experiment is active and whether there are enough trials.',
  ),
};

export const E08_CONTENT: ModuleContent = {
  moduleId: 'E08',
  contentVersion: 1,
  summary: t(
    'Peluang adalah nilai yang diturunkan dari model, sedangkan frekuensi relatif adalah hasil yang diamati dari sampel. Modul ini melempar koin dan dadu dengan generator acak ber-seed, membandingkan keduanya, menunjukkan hukum bilangan besar tanpa melebih-lebihkannya, dan mengenalkan peluang bersyarat.',
    'Probability is a value derived from a model, while relative frequency is what a sample actually shows. This module tosses coins and rolls dice with a seeded random generator, compares the two, shows the law of large numbers without overstating it, and introduces conditional probability.',
  ),
  objectives: [
    t(
      'Menghitung peluang teoretis dengan mencacah hasil yang sama-sama mungkin, misalnya P(jumlah dua dadu = 7) = 6/36.',
      'Compute a theoretical probability by counting equally likely outcomes, for example P(sum of two dice = 7) = 6/36.',
    ),
    t(
      'Membedakan frekuensi relatif sampel dari peluang teoretis, dan menjelaskan apa yang dijanjikan serta tidak dijanjikan hukum bilangan besar.',
      'Tell a sample’s relative frequency apart from the theoretical probability, and explain what the law of large numbers does and does not promise.',
    ),
    t(
      'Menghitung peluang bersyarat dengan membatasi ruang sampel, misalnya P(dadu1 = 6 | jumlah ≥ 10) = 3/6.',
      'Compute a conditional probability by restricting the sample space, for example P(die1 = 6 | sum ≥ 10) = 3/6.',
    ),
  ],
  analogy: {
    text: t(
      'Bayangkan survei rasa favorit es krim di kampus. Proporsi sebenarnya di seluruh kampus adalah "peluang teoretis". Bila Anda bertanya ke lima orang, proporsi jawaban mereka adalah "frekuensi relatif", dan bisa melenceng jauh. Bila bertanya ke lima ratus orang, hasilnya biasanya lebih dekat ke proporsi sebenarnya, tetapi tetap tidak dijamin sama persis.',
      'Picture a campus survey on favourite ice-cream flavours. The true share across the whole campus is the "theoretical probability". If you ask five people, the share of their answers is the "relative frequency", and it can be far off. If you ask five hundred, the result is usually closer to the true share, but it is still not guaranteed to match exactly.',
    ),
    limits: t(
      'Analogi ini tidak sempurna. Survei nyata punya bias: orang yang ditanya bisa bukan sampel acak, dan jawabannya bisa tidak jujur. Di simulator, setiap lemparan benar-benar independen dan koin serta dadunya adil secara sempurna. Selain itu, di survei proporsi sebenarnya biasanya tidak diketahui, sedangkan di sini peluang teoretisnya diketahui persis karena modelnya kita tentukan sendiri.',
      'This analogy is not perfect. Real surveys have bias: the people asked may not be a random sample, and their answers may not be honest. In the simulator every toss is truly independent and the coin and dice are perfectly fair. Also, in a survey the true share is usually unknown, whereas here the theoretical probability is known exactly because we chose the model ourselves.',
    ),
  },
  example: t(
    'Dua dadu punya 36 pasangan hasil yang sama-sama mungkin. Jumlah 7 muncul dari (1,6), (2,5), (3,4), (4,3), (5,2), (6,1): 6 pasangan, jadi P = 6/36 = 1/6 ≈ 0.1667. Jumlah ≥ 10 muncul dari (4,6), (5,5), (6,4), (5,6), (6,5), (6,6): juga 6 pasangan. Tiga di antaranya punya dadu pertama = 6, jadi P(dadu1 = 6 | jumlah ≥ 10) = 3/6 = 0.5. Peluang setidaknya satu 6 = 1 − (5/6)² = 11/36, bukan 2/6.',
    'Two dice have 36 equally likely ordered pairs. A sum of 7 comes from (1,6), (2,5), (3,4), (4,3), (5,2), (6,1): 6 pairs, so P = 6/36 = 1/6 ≈ 0.1667. A sum ≥ 10 comes from (4,6), (5,5), (6,4), (5,6), (6,5), (6,6): also 6 pairs. Three of them have a first die of 6, so P(die1 = 6 | sum ≥ 10) = 3/6 = 0.5. The probability of at least one 6 = 1 − (5/6)² = 11/36, not 2/6.',
  ),
  modelLimits: [
    t(
      'Koin dan dadu dianggap adil sempurna dan setiap percobaan independen. Koin dan dadu fisik punya sedikit bias, dan cara melempar bisa memengaruhi hasilnya.',
      'The coin and dice are treated as perfectly fair and every trial as independent. Physical coins and dice have slight biases, and the way they are thrown can affect the outcome.',
    ),
    t(
      'Keacakan berasal dari generator bilangan acak semu (PRNG) ber-seed: seed yang sama selalu memberi urutan yang sama. Itu berguna untuk belajar dan pengujian, tetapi tidak cocok untuk keamanan atau undian sungguhan.',
      'The randomness comes from a seeded pseudo-random number generator (PRNG): the same seed always gives the same sequence. That is useful for learning and testing, but it is not suitable for security or real lotteries.',
    ),
    t(
      'Total percobaan dibatasi 500. Hukum bilangan besar berbicara tentang n menuju tak hingga, jadi 500 percobaan hanya menunjukkan kecenderungan, bukan bukti.',
      'Total trials are capped at 500. The law of large numbers is about n going to infinity, so 500 trials only show a tendency, not a proof.',
    ),
    t(
      'Eksperimen bersyarat dibuat dengan mengulang lemparan sampai jumlahnya ≥ 10 (rejection sampling). Lemparan yang ditolak tidak ikut dihitung sebagai percobaan.',
      'The conditional experiment is built by re-rolling until the sum is ≥ 10 (rejection sampling). Rejected rolls are not counted as trials.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'fair-coin',
      title: t('Demo terpandu: 1 lemparan, lalu 50 lagi', 'Guided demo: 1 toss, then 50 more'),
      body: t(
        'Preset koin adil mengambil 1 sampel lalu 50 sampel lagi.\n\n1. Sebelum lemparan pertama, tebak: berapa frekuensi relatif setelah satu lemparan? Jawabannya hanya bisa 0 atau 1, karena hasilnya pasti angka atau gambar. Tidak mungkin 0.5.\n2. Setelah 51 lemparan, frekuensi biasanya sudah lebih dekat ke 0.5, tetapi jarang tepat 0.5.\n\nPerhatikan grafik riwayat frekuensi. Garisnya naik turun dan kadang menjauh dari 0.5 sebelum mendekat lagi. Hukum bilangan besar mengatakan frekuensi cenderung mendekati peluang saat n sangat besar; ia tidak mengatakan selisihnya mengecil di setiap langkah.',
        'The fair-coin preset draws 1 sample and then 50 more.\n\n1. Before the first toss, guess: what is the relative frequency after one toss? It can only be 0 or 1, because the outcome is surely heads or tails. It cannot be 0.5.\n2. After 51 tosses, the frequency is usually closer to 0.5, but rarely exactly 0.5.\n\nWatch the frequency history chart. The line goes up and down and sometimes moves away from 0.5 before coming back. The law of large numbers says the frequency tends toward the probability as n gets very large; it does not say the gap shrinks at every step.',
      ),
    },
    {
      id: 'counting-outcomes',
      presetId: 'two-dice-sum',
      title: t('Mencacah 36 pasangan dadu', 'Counting the 36 dice pairs'),
      body: t(
        'Bila semua hasil sama-sama mungkin, P(kejadian) = (banyak hasil yang cocok) / (banyak semua hasil).\n\nDua dadu harus diperlakukan sebagai pasangan terurut: (2,5) dan (5,2) adalah dua hasil berbeda. Dengan begitu ada 6 × 6 = 36 pasangan yang sama-sama mungkin.\n\nJumlah 7 punya 6 pasangan, jumlah 2 hanya punya 1 pasangan (1,1), dan jumlah 12 hanya (6,6). Karena itu histogram jumlah dua dadu berbentuk segitiga dengan puncak di 7, bukan rata.\n\nKesalahan umum adalah mencacah jumlah 2 sampai 12 sebagai 11 hasil yang sama-sama mungkin. Itu salah, karena tiap jumlah punya banyak pasangan yang berbeda.',
        'When all outcomes are equally likely, P(event) = (number of matching outcomes) / (number of all outcomes).\n\nTwo dice must be treated as ordered pairs: (2,5) and (5,2) are two different outcomes. That gives 6 × 6 = 36 equally likely pairs.\n\nA sum of 7 has 6 pairs, a sum of 2 has only 1 pair (1,1), and a sum of 12 only (6,6). That is why the histogram of two-dice sums is a triangle peaking at 7, not flat.\n\nA common mistake is counting the sums 2 to 12 as 11 equally likely outcomes. That is wrong, because each sum has a different number of pairs.',
      ),
    },
    {
      id: 'law-of-large-numbers',
      presetId: 'two-dice-sum',
      title: t('Hukum bilangan besar dan kekeliruan penjudi', 'The law of large numbers and the gambler’s fallacy'),
      body: t(
        'Hukum bilangan besar: bila percobaan independen diulang sangat banyak kali, frekuensi relatif cenderung mendekati peluang teoretisnya.\n\nYang tidak dijanjikan:\n- Selisihnya tidak dijamin mengecil di setiap langkah; grafik bisa menjauh sementara.\n- Hasil sebelumnya tidak "diimbangi". Bila koin sudah lima kali angka, peluang angka pada lemparan berikutnya tetap 1/2. Keyakinan bahwa giliran gambar "sudah waktunya" disebut kekeliruan penjudi (gambler’s fallacy).\n\nYang terjadi sebenarnya adalah pengenceran: penyimpangan awal tetap ada, tetapi menjadi kecil dibanding jumlah percobaan yang terus bertambah.',
        'The law of large numbers: when independent trials are repeated very many times, the relative frequency tends toward the theoretical probability.\n\nWhat it does not promise:\n- The gap is not guaranteed to shrink at every step; the chart can drift away for a while.\n- Earlier results are not "balanced out". If a coin has come up heads five times, the chance of heads on the next toss is still 1/2. Believing tails is "due" is called the gambler’s fallacy.\n\nWhat actually happens is dilution: the early deviation is still there, but it becomes small compared with the ever-growing number of trials.',
      ),
    },
    {
      id: 'conditional-probability',
      presetId: 'conditional-dice',
      title: t('Peluang bersyarat: mempersempit ruang sampel', 'Conditional probability: narrowing the sample space'),
      body: t(
        'P(A | B) dibaca "peluang A jika diketahui B". Rumusnya P(A | B) = P(A dan B) / P(B).\n\nCara intuitif: buang semua hasil yang tidak memenuhi B, lalu hitung ulang di sisa hasilnya. Untuk B = "jumlah ≥ 10", sisa hasilnya 6 pasangan: (4,6), (5,5), (6,4), (5,6), (6,5), (6,6). Di antara enam itu, dadu pertama = 6 pada (6,4), (6,5), (6,6). Jadi P(dadu1 = 6 | jumlah ≥ 10) = 3/6 = 1/2.\n\nBandingkan dengan P(dadu1 = 6) tanpa syarat = 1/6. Informasi "jumlahnya besar" membuat dadu pertama yang besar jauh lebih mungkin. Sebaliknya, P(jumlah = 7 | dadu1 = 3) = 1/6, sama dengan tanpa syarat, karena kedua kejadian itu independen.',
        'P(A | B) is read "the probability of A given B". The formula is P(A | B) = P(A and B) / P(B).\n\nAn intuitive way: throw away every outcome where B fails, then recount among what is left. For B = "sum ≥ 10", 6 pairs remain: (4,6), (5,5), (6,4), (5,6), (6,5), (6,6). Among those six, the first die is 6 in (6,4), (6,5), (6,6). So P(die1 = 6 | sum ≥ 10) = 3/6 = 1/2.\n\nCompare with the unconditional P(die1 = 6) = 1/6. Knowing "the sum is large" makes a large first die far more likely. By contrast, P(sum = 7 | die1 = 3) = 1/6, the same as without the condition, because those two events are independent.',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'frequency-is-probability',
      mistake: t(
        'Menyebut frekuensi relatif dari sampel sebagai "peluangnya".',
        'Calling a sample’s relative frequency "the probability".',
      ),
      why: t(
        'Dalam percakapan sehari-hari keduanya sama-sama disebut "kemungkinan".',
        'In everyday speech both are simply called "the chance".',
      ),
      fix: t(
        'Peluang adalah nilai model (1/6); frekuensi adalah hasil sampel (misalnya 0.18 dari 50 lemparan). Sebut keduanya dengan nama yang berbeda.',
        'Probability is the model’s value (1/6); frequency is a sample’s result (for example 0.18 from 50 rolls). Call them by different names.',
      ),
    },
    {
      id: 'gamblers-fallacy',
      mistake: t(
        'Menganggap setelah banyak angka, gambar menjadi lebih mungkin muncul.',
        'Believing that after many heads, tails becomes more likely.',
      ),
      why: t(
        'Hukum bilangan besar sering disalahpahami sebagai proses yang aktif "menyeimbangkan" hasil.',
        'The law of large numbers is often misread as a process that actively "balances" results.',
      ),
      fix: t(
        'Setiap lemparan independen; peluangnya tetap 1/2. Frekuensi mendekat karena penyimpangan awal diencerkan, bukan dikoreksi.',
        'Each toss is independent; the chance stays 1/2. The frequency approaches because early deviations are diluted, not corrected.',
      ),
    },
    {
      id: 'add-at-least-one',
      mistake: t(
        'Menghitung P(setidaknya satu 6 pada dua dadu) sebagai 1/6 + 1/6 = 2/6.',
        'Computing P(at least one 6 with two dice) as 1/6 + 1/6 = 2/6.',
      ),
      why: t(
        'Menjumlahkan peluang terasa wajar, tetapi pasangan (6,6) terhitung dua kali.',
        'Adding probabilities feels natural, but the pair (6,6) gets counted twice.',
      ),
      fix: t(
        'Pakai komplemen: 1 − P(tidak ada 6) = 1 − (5/6)² = 11/36. Atau kurangi irisannya: 1/6 + 1/6 − 1/36 = 11/36.',
        'Use the complement: 1 − P(no 6) = 1 − (5/6)² = 11/36. Or subtract the overlap: 1/6 + 1/6 − 1/36 = 11/36.',
      ),
    },
  ],
  challenges: [
    {
      id: 'e08-ch-sample-law',
      kind: 'concept',
      difficulty: 'beginner',
      presetId: 'fair-coin',
      title: t('Lihat frekuensi mendekati peluang', 'Watch frequency approach probability'),
      scenario: t(
        'Teman Anda melempar koin 4 kali, mendapat 3 angka, lalu menyimpulkan koin itu condong ke angka dengan peluang 0.75.',
        'Your friend tossed a coin 4 times, got 3 heads, and concluded the coin favours heads with a probability of 0.75.',
      ),
      prediction: t(
        'Setelah 50 lemparan koin adil, apakah frekuensi relatif pasti tepat 0.5? Apakah selisihnya dari 0.5 pasti selalu mengecil dari lemparan ke lemparan?',
        'After 50 tosses of a fair coin, is the relative frequency certainly exactly 0.5? Does its gap from 0.5 always shrink from one toss to the next?',
      ),
      mission: t(
        'Ambil sampel sampai total minimal 50 lemparan, lalu bandingkan frekuensi relatif dengan peluang teoretis 0.5.',
        'Draw samples until there are at least 50 tosses in total, then compare the relative frequency with the theoretical probability of 0.5.',
      ),
      hints: [
        t(
          'Jalankan langkah terpandu: 1 lemparan lalu 50 lemparan. Totalnya 51.',
          'Run the guided steps: 1 toss and then 50 tosses. That makes 51 in total.',
        ),
        t(
          'Perhatikan grafik riwayat frekuensi, bukan hanya angka terakhir.',
          'Look at the frequency history chart, not just the latest number.',
        ),
        t(
          'Cari momen saat garis menjauh dari 0.5 meski jumlah lemparan bertambah. Itu menunjukkan selisihnya tidak mengecil di setiap langkah.',
          'Look for a moment where the line moves away from 0.5 even as tosses increase. That shows the gap does not shrink at every step.',
        ),
      ],
      acceptance: t(
        'Total percobaan minimal 50 dan frekuensi relatif sudah tercatat.',
        'There are at least 50 trials in total and a relative frequency has been recorded.',
      ),
      discussion: t(
        'Jawaban prediksi: tidak dan tidak. Setelah 50 lemparan frekuensi biasanya dekat 0.5, tetapi jarang tepat 0.5, dan grafiknya bisa menjauh sementara. Empat lemparan terlalu sedikit untuk menyimpulkan bias: dengan koin adil, 3 angka dari 4 lemparan terjadi dengan peluang 4/16 = 0.25, jadi sama sekali tidak aneh. Untuk menguji bias secara serius dibutuhkan banyak lemparan dan uji statistik.',
        'Prediction answer: no and no. After 50 tosses the frequency is usually near 0.5, but rarely exactly 0.5, and the chart can drift away for a while. Four tosses are far too few to conclude bias: with a fair coin, 3 heads in 4 tosses happens with probability 4/16 = 0.25, so it is not unusual at all. Testing for bias seriously needs many tosses and a statistical test.',
      ),
    },
    {
      id: 'e08-ch-conditional',
      kind: 'application',
      difficulty: 'intermediate',
      presetId: 'conditional-dice',
      title: t('Ukur peluang bersyarat', 'Measure a conditional probability'),
      scenario: t(
        'Dalam permainan papan, Anda hanya boleh maju bila jumlah dua dadu ≥ 10. Teman Anda bertanya: dari giliran maju itu, seberapa sering dadu pertama menunjukkan 6?',
        'In a board game you may only move when the two dice sum to ≥ 10. Your friend asks: on those moving turns, how often does the first die show a 6?',
      ),
      mission: t(
        'Dengan eksperimen bersyarat aktif, ambil minimal 20 sampel. Bandingkan frekuensinya dengan P(dadu1 = 6 | jumlah ≥ 10) = 0.5.',
        'With the conditional experiment active, draw at least 20 samples. Compare the frequency with P(die1 = 6 | sum ≥ 10) = 0.5.',
      ),
      hints: [
        t(
          'Pastikan eksperimen yang aktif adalah conditional-dice. Bila Anda menggantinya, pilih kembali eksperimen itu.',
          'Make sure the active experiment is conditional-dice. If you changed it, choose that experiment again.',
        ),
        t(
          'Daftar 6 pasangan berjumlah ≥ 10, lalu hitung berapa yang dadu pertamanya 6.',
          'List the 6 pairs that sum to ≥ 10, then count how many have a first die of 6.',
        ),
        t(
          'Ambil sampel 20 sekaligus (atau lebih). Teorinya 3/6 = 0.5; frekuensi Anda akan berada di sekitar nilai itu.',
          'Draw 20 samples at once (or more). The theory is 3/6 = 0.5; your frequency will sit around that value.',
        ),
      ],
      acceptance: t(
        'Eksperimen aktif adalah conditional-dice dengan minimal 20 percobaan, dan peluang teoretisnya 0.5.',
        'The active experiment is conditional-dice with at least 20 trials, and its theoretical probability is 0.5.',
      ),
      discussion: t(
        'Syarat "jumlah ≥ 10" memperkecil ruang sampel dari 36 pasangan menjadi 6, dan tiga di antaranya punya dadu pertama 6. Jadi peluangnya naik dari 1/6 menjadi 1/2. Inilah inti peluang bersyarat: informasi baru mengubah peluang. Di dunia nyata, ide yang sama dipakai untuk menafsirkan hasil tes kesehatan atau filter spam, dan kesalahan umumnya adalah menukar P(A | B) dengan P(B | A).',
        'The condition "sum ≥ 10" shrinks the sample space from 36 pairs to 6, and three of those have a first die of 6. So the chance rises from 1/6 to 1/2. That is the heart of conditional probability: new information changes the probability. In the real world the same idea is used to read medical test results or spam filters, and the classic mistake is swapping P(A | B) with P(B | A).',
      ),
    },
  ],
  quiz: [
    {
      id: 'e08-q1-sum-seven',
      prompt: t(
        'Berapa peluang jumlah dua dadu adil sama dengan 7?',
        'What is the probability that two fair dice sum to 7?',
      ),
      options: [
        {
          id: 'a',
          text: t('1/11', '1/11'),
          feedback: t(
            'Itu menganggap jumlah 2–12 sama-sama mungkin. Padahal tiap jumlah punya banyak pasangan yang berbeda.',
            'That treats the sums 2–12 as equally likely. In fact each sum has a different number of pairs.',
          ),
        },
        {
          id: 'b',
          text: t('1/6', '1/6'),
          feedback: t(
            'Benar. 6 dari 36 pasangan berjumlah 7.',
            'Correct. 6 of the 36 pairs sum to 7.',
          ),
        },
        {
          id: 'c',
          text: t('1/12', '1/12'),
          feedback: t(
            'Itu hanya menghitung 3 pasangan, misalnya menganggap (3,4) dan (4,3) sama. Keduanya hasil berbeda.',
            'That counts only 3 pairs, for example treating (3,4) and (4,3) as the same. They are different outcomes.',
          ),
        },
        {
          id: 'd',
          text: t('7/36', '7/36'),
          feedback: t(
            'Banyaknya pasangan tidak sama dengan nilai jumlahnya. Cacah pasangannya satu per satu.',
            'The number of pairs is not the value of the sum. Count the pairs one by one.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Pasangan berjumlah 7: (1,6), (2,5), (3,4), (4,3), (5,2), (6,1). Ada 6 dari 36 pasangan yang sama-sama mungkin, jadi P = 6/36 = 1/6 ≈ 0.1667.',
        'Pairs summing to 7: (1,6), (2,5), (3,4), (4,3), (5,2), (6,1). That is 6 of 36 equally likely pairs, so P = 6/36 = 1/6 ≈ 0.1667.',
      ),
    },
    {
      id: 'e08-q2-gamblers-fallacy',
      prompt: t(
        'Koin adil sudah menunjukkan angka 5 kali berturut-turut. Berapa peluang lemparan ke-6 menunjukkan gambar?',
        'A fair coin has shown heads 5 times in a row. What is the probability the 6th toss shows tails?',
      ),
      options: [
        {
          id: 'a',
          text: t('Lebih dari 1/2, karena gambar sudah "waktunya"', 'More than 1/2, because tails is "due"'),
          feedback: t(
            'Ini kekeliruan penjudi. Koin tidak punya ingatan.',
            'This is the gambler’s fallacy. A coin has no memory.',
          ),
        },
        {
          id: 'b',
          text: t('Kurang dari 1/2, karena koinnya sedang "panas" ke angka', 'Less than 1/2, because the coin is on a "hot streak" of heads'),
          feedback: t(
            'Untuk koin adil, deretan sebelumnya tidak memengaruhi lemparan berikutnya.',
            'For a fair coin, the earlier streak does not affect the next toss.',
          ),
        },
        {
          id: 'c',
          text: t('Tepat 1/2', 'Exactly 1/2'),
          feedback: t(
            'Benar. Setiap lemparan independen.',
            'Correct. Each toss is independent.',
          ),
        },
        {
          id: 'd',
          text: t('1/64', '1/64'),
          feedback: t(
            '1/64 adalah peluang deretan enam hasil tertentu dari awal, bukan peluang satu lemparan berikutnya.',
            '1/64 is the probability of one particular run of six results from the start, not of the single next toss.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Lemparan koin adil independen, jadi P(gambar) pada lemparan ke-6 tetap 1/2 apa pun hasil sebelumnya. Hukum bilangan besar bekerja dengan pengenceran, bukan dengan memaksa hasil berikutnya mengimbangi.',
        'Fair coin tosses are independent, so P(tails) on the 6th toss stays 1/2 whatever came before. The law of large numbers works by dilution, not by forcing the next results to compensate.',
      ),
    },
    {
      id: 'e08-q3-conditional-dice',
      prompt: t(
        'Dua dadu dilempar dan diketahui jumlahnya ≥ 10. Berapa peluang dadu pertama = 6?',
        'Two dice are rolled and the sum is known to be ≥ 10. What is the probability the first die is a 6?',
      ),
      options: [
        {
          id: 'a',
          text: t('1/6', '1/6'),
          feedback: t(
            'Itu peluang tanpa syarat. Informasi jumlah ≥ 10 mengubahnya.',
            'That is the unconditional probability. Knowing the sum is ≥ 10 changes it.',
          ),
        },
        {
          id: 'b',
          text: t('1/12', '1/12'),
          feedback: t(
            '1/12 adalah P(dadu1 = 6 dan jumlah ≥ 10) = 3/36. Belum dibagi P(jumlah ≥ 10).',
            '1/12 is P(die1 = 6 and sum ≥ 10) = 3/36. It has not been divided by P(sum ≥ 10) yet.',
          ),
        },
        {
          id: 'c',
          text: t('1/2', '1/2'),
          feedback: t(
            'Benar. 3 dari 6 pasangan yang tersisa punya dadu pertama 6.',
            'Correct. 3 of the 6 remaining pairs have a first die of 6.',
          ),
        },
        {
          id: 'd',
          text: t('2/3', '2/3'),
          feedback: t(
            'Cacah ulang: (4,6), (5,5), (6,4), (5,6), (6,5), (6,6). Hanya tiga yang dimulai dengan 6.',
            'Recount: (4,6), (5,5), (6,4), (5,6), (6,5), (6,6). Only three start with a 6.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'P(dadu1 = 6 | jumlah ≥ 10) = P(keduanya) / P(jumlah ≥ 10) = (3/36) / (6/36) = 3/6 = 1/2. Dengan kata lain, batasi ruang sampel ke 6 pasangan berjumlah ≥ 10, lalu hitung yang dadu pertamanya 6.',
        'P(die1 = 6 | sum ≥ 10) = P(both) / P(sum ≥ 10) = (3/36) / (6/36) = 3/6 = 1/2. In other words, restrict the sample space to the 6 pairs summing to ≥ 10, then count those with a first die of 6.',
      ),
    },
    {
      id: 'e08-q4-at-least-one-six',
      prompt: t(
        'Berapa peluang setidaknya satu dari dua dadu menunjukkan 6?',
        'What is the probability that at least one of two dice shows a 6?',
      ),
      options: [
        {
          id: 'a',
          text: t('2/6', '2/6'),
          feedback: t(
            'Menjumlahkan 1/6 + 1/6 menghitung pasangan (6,6) dua kali.',
            'Adding 1/6 + 1/6 counts the pair (6,6) twice.',
          ),
        },
        {
          id: 'b',
          text: t('1/36', '1/36'),
          feedback: t(
            'Itu peluang kedua dadu sama-sama 6, bukan setidaknya satu.',
            'That is the probability both dice are 6, not at least one.',
          ),
        },
        {
          id: 'c',
          text: t('25/36', '25/36'),
          feedback: t(
            'Itu peluang tidak ada 6 sama sekali, yaitu komplemennya.',
            'That is the probability of no 6 at all, the complement.',
          ),
        },
        {
          id: 'd',
          text: t('11/36', '11/36'),
          feedback: t(
            'Benar. 1 − (5/6)² = 1 − 25/36 = 11/36.',
            'Correct. 1 − (5/6)² = 1 − 25/36 = 11/36.',
          ),
        },
      ],
      correctOptionId: 'd',
      explanation: t(
        'Cara termudah memakai komplemen: P(tidak ada 6) = (5/6)·(5/6) = 25/36, jadi P(setidaknya satu 6) = 11/36. Bisa dicek dengan mencacah: 6 pasangan dengan dadu1 = 6, ditambah 6 dengan dadu2 = 6, dikurangi (6,6) yang terhitung dua kali = 11.',
        'The easiest route is the complement: P(no 6) = (5/6)·(5/6) = 25/36, so P(at least one 6) = 11/36. You can check by counting: 6 pairs with die1 = 6, plus 6 with die2 = 6, minus (6,6) counted twice = 11.',
      ),
    },
  ],
  glossary: [
    {
      id: 'sample-space',
      term: t('Ruang sampel', 'Sample space'),
      definition: t(
        'Himpunan semua hasil yang mungkin dari sebuah eksperimen, misalnya 36 pasangan dua dadu.',
        'The set of all possible outcomes of an experiment, for example the 36 pairs of two dice.',
      ),
    },
    {
      id: 'relative-frequency',
      term: t('Frekuensi relatif', 'Relative frequency'),
      definition: t(
        'Banyak kejadian yang diamati dibagi banyak percobaan dalam satu sampel.',
        'The number of observed occurrences divided by the number of trials in one sample.',
      ),
    },
    {
      id: 'law-of-large-numbers',
      term: t('Hukum bilangan besar', 'Law of large numbers'),
      definition: t(
        'Untuk percobaan independen, frekuensi relatif cenderung mendekati peluang saat jumlah percobaan sangat besar.',
        'For independent trials, the relative frequency tends toward the probability as the number of trials gets very large.',
      ),
    },
    {
      id: 'conditional-probability',
      term: t('Peluang bersyarat', 'Conditional probability'),
      definition: t(
        'P(A | B) = P(A dan B) / P(B): peluang A bila B diketahui terjadi.',
        'P(A | B) = P(A and B) / P(B): the probability of A when B is known to have happened.',
      ),
    },
    {
      id: 'independence',
      term: t('Independen', 'Independence'),
      definition: t(
        'Dua kejadian independen bila mengetahui satu tidak mengubah peluang yang lain.',
        'Two events are independent when knowing one does not change the probability of the other.',
      ),
    },
  ],
  sources: [
    {
      id: 'grinstead-snell', title: 'Grinstead, C. M. & Snell, J. L. Introduction to Probability (AMS, GFDL)',
      url: 'https://math.dartmouth.edu/~prob/prob/prob.pdf', version: '2nd revised edition, free PDF', accessedOn: ACCESSED_ON,
    },
    {
      id: 'openintro-stats', title: 'Diez, Çetinkaya-Rundel & Barr. OpenIntro Statistics',
      url: 'https://www.openintro.org/book/os/', version: '4th edition', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'rng = seeded(seed)              // same seed -> same sequence',
    'repeat count times:',
    '  outcome = draw(rng)',
    '  trials += 1; if success(outcome): successes += 1',
    '  frequency = successes / trials   // sample result, not the model value',
    'conditional: redraw until sum >= 10, then count die1 == 6',
  ],
  messages,
};
