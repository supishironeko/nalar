import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the E01 simulator may emit. The content test checks both locales for each. */
export const E01_MESSAGE_KEYS = [
  'e01.preset.standard.title', 'e01.preset.standard.desc',
  'e01.preset.degenerate.title', 'e01.preset.degenerate.desc',
  'e01.preset.unbounded.title', 'e01.preset.unbounded.desc',
  'e01.preset.phase1.title', 'e01.preset.phase1.desc',
  'e01.act.load', 'e01.act.solveAll', 'e01.act.pivot',
  'e01.exp.loaded', 'e01.exp.optimal', 'e01.exp.unbounded', 'e01.exp.pivot',
  'e01.pred.leavingVar',
  'e01.err.phase1Required', 'e01.err.limitReason',
  'e01.grade.pass', 'e01.grade.fail',
] as const;

export type E01MessageKey = (typeof E01_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const E01_MESSAGE_PARAMS: Partial<Record<E01MessageKey, readonly string[]>> = {
  'e01.exp.optimal': ['iter', 'z'],
  'e01.exp.unbounded': ['iter', 'z'],
  'e01.exp.pivot': ['iter', 'z'],
};

const messages: Record<E01MessageKey, LocalizedText> = {
  'e01.preset.standard.title': t('Contoh baku: z = 3x + 2y', 'Standard example: z = 3x + 2y'),
  'e01.preset.standard.desc': t(
    'Maksimumkan z = 3x + 2y dengan x + y ≤ 4, x ≤ 2, y ≤ 3, x, y ≥ 0. Basis awal adalah slack s1, s2, s3. Optimumnya z = 10 di (2, 2) setelah dua pivot.',
    'Maximise z = 3x + 2y subject to x + y ≤ 4, x ≤ 2, y ≤ 3, x, y ≥ 0. The starting basis is the slacks s1, s2, s3. The optimum is z = 10 at (2, 2) after two pivots.',
  ),
  'e01.preset.degenerate.title': t('Degenerasi: rasio seri', 'Degeneracy: tied ratios'),
  'e01.preset.degenerate.desc': t(
    'Maksimumkan z = 2x + y dengan x ≤ 2, x + y ≤ 2, y ≤ 3. Uji rasio untuk x memberi seri (2 dan 2), sehingga setelah pivot ada variabel basis bernilai 0 dan pivot berikutnya tidak menaikkan z.',
    'Maximise z = 2x + y subject to x ≤ 2, x + y ≤ 2, y ≤ 3. The ratio test for x gives a tie (2 and 2), so after the pivot a basic variable equals 0 and the next pivot does not raise z.',
  ),
  'e01.preset.unbounded.title': t('Objektif tak berbatas', 'Unbounded objective'),
  'e01.preset.unbounded.desc': t(
    'Maksimumkan z = x + y dengan x − y ≤ 1. Setelah satu pivot, kolom masuk tidak punya koefisien positif sama sekali: z bisa naik tanpa batas.',
    'Maximise z = x + y subject to x − y ≤ 1. After one pivot, the entering column has no positive coefficient at all: z can grow without limit.',
  ),
  'e01.preset.phase1.title': t('Butuh fase I', 'Needs phase I'),
  'e01.preset.phase1.desc': t(
    'Maksimumkan z = 3x + 2y dengan x + y ≥ 2. Titik (0, 0) tidak layak, jadi basis slack tidak bisa dipakai sebagai awal. Simulator menolak soal ini dengan jelas, bukan menghitung jawaban yang salah.',
    'Maximise z = 3x + 2y subject to x + y ≥ 2. The point (0, 0) is infeasible, so the slack basis cannot be the start. The simulator refuses this problem clearly instead of computing a wrong answer.',
  ),
  'e01.act.load': t('Muat soal', 'Load a problem'),
  'e01.act.solveAll': t('Selesaikan sampai berhenti', 'Solve until it stops'),
  'e01.act.pivot': t('Lakukan satu pivot', 'Do one pivot'),
  'e01.exp.loaded': t(
    'Soal dimuat. Tableau awal memakai variabel slack sebagai basis, sehingga titik awalnya (0, 0) dengan z = 0.',
    'The problem is loaded. The starting tableau uses the slack variables as its basis, so the starting point is (0, 0) with z = 0.',
  ),
  'e01.exp.optimal': t(
    'Iterasi {iter}: tidak ada lagi koefisien negatif di baris z, jadi tableau optimal. Nilai z = {z}. Koefisien slack di baris z adalah harga bayangan kendala masing-masing.',
    'Iteration {iter}: no negative coefficient is left in the z row, so the tableau is optimal. z = {z}. The slack coefficients in the z row are the shadow prices of their constraints.',
  ),
  'e01.exp.unbounded': t(
    'Iterasi {iter}: variabel masuk punya koefisien ≤ 0 di semua baris kendala, jadi uji rasio tidak punya calon. Objektif tak berbatas; z = {z} bisa terus dinaikkan.',
    'Iteration {iter}: the entering variable has a coefficient ≤ 0 in every constraint row, so the ratio test has no candidate. The objective is unbounded; z = {z} can keep growing.',
  ),
  'e01.exp.pivot': t(
    'Iterasi {iter}: pivot selesai. Variabel masuk menggantikan variabel keluar di basis, baris-baris lain dieliminasi, dan z sekarang {z}.',
    'Iteration {iter}: the pivot is done. The entering variable replaces the leaving one in the basis, the other rows are eliminated, and z is now {z}.',
  ),
  'e01.pred.leavingVar': t(
    'Sebelum pivot: variabel mana yang masuk (koefisien z paling negatif), dan variabel basis mana yang keluar menurut uji rasio minimum?',
    'Before pivoting: which variable enters (most negative z coefficient), and which basic variable leaves according to the minimum ratio test?',
  ),
  'e01.err.phase1Required': t(
    'Soal ini punya kendala ≥ atau ruas kanan negatif, sehingga basis slack tidak layak. Dibutuhkan fase I (variabel artifisial) atau metode Big-M, dan simulator ini tidak mengimplementasikannya. Ubah kendala menjadi ≤ dengan ruas kanan ≥ 0.',
    'This problem has a ≥ constraint or a negative right-hand side, so the slack basis is infeasible. It needs phase I (artificial variables) or the Big-M method, which this simulator does not implement. Rewrite the constraints as ≤ with a right-hand side ≥ 0.',
  ),
  'e01.err.limitReason': t(
    'Ukuran soal dan jumlah iterasi dibatasi agar seluruh tableau muat di layar. Solver nyata menangani ribuan variabel dengan revised simplex atau metode interior-point.',
    'The problem size and iteration count are capped so the whole tableau fits on screen. Real solvers handle thousands of variables with revised simplex or interior-point methods.',
  ),
  'e01.grade.pass': t(
    'Berhasil. Tableau berakhir optimal dan memenuhi syarat misi.',
    'Well done. The tableau ended optimal and meets the mission’s conditions.',
  ),
  'e01.grade.fail': t(
    'Belum sesuai misi. Pastikan pivot dijalankan sampai tableau optimal pada preset yang diminta, lalu periksa nilai z dan solusinya.',
    'Not what the mission asks yet. Make sure you pivot until the tableau is optimal on the requested preset, then check the z value and the solution.',
  ),
};

export const E01_CONTENT: ModuleContent = {
  moduleId: 'E01',
  contentVersion: 1,
  summary: t(
    'Metode simpleks menyelesaikan program linear dengan berpindah dari satu titik sudut daerah layak ke titik sudut tetangga yang lebih baik. Modul ini menampilkan tableau langkah demi langkah: memilih variabel masuk, uji rasio minimum, pivot, dan cara mengenali optimum, objektif tak berbatas, degenerasi, serta soal yang butuh fase I.',
    'The simplex method solves a linear program by moving from one corner of the feasible region to a better neighbouring corner. This module shows the tableau step by step: choosing the entering variable, the minimum ratio test, pivoting, and how to recognise an optimum, an unbounded objective, degeneracy and problems that need phase I.',
  ),
  objectives: [
    t(
      'Menyusun tableau awal dengan variabel slack untuk soal maksimisasi dengan kendala ≤ dan ruas kanan ≥ 0.',
      'Build the starting tableau with slack variables for a maximisation problem with ≤ constraints and a right-hand side ≥ 0.',
    ),
    t(
      'Memilih variabel masuk (aturan Dantzig) dan variabel keluar (uji rasio minimum), lalu melakukan pivot.',
      'Choose the entering variable (Dantzig’s rule) and the leaving variable (minimum ratio test), then pivot.',
    ),
    t(
      'Mengenali tableau optimal, objektif tak berbatas, pivot degeneratif, dan soal yang membutuhkan fase I atau Big-M.',
      'Recognise an optimal tableau, an unbounded objective, a degenerate pivot, and problems that need phase I or Big-M.',
    ),
  ],
  analogy: {
    text: t(
      'Bayangkan mendaki bukit berbentuk batu permata dengan banyak sisi datar. Anda mulai di satu pojok di dasar (0, 0). Di setiap pojok, Anda melihat rusuk mana yang menanjak paling curam (variabel masuk), berjalan sepanjang rusuk itu sampai menabrak sisi lain (uji rasio), lalu berhenti di pojok baru. Bila tidak ada rusuk yang menanjak lagi, Anda sudah di puncak.',
      'Picture climbing a hill shaped like a cut gemstone with many flat faces. You start at one corner at the bottom (0, 0). At each corner you look for the edge that climbs most steeply (entering variable), walk along it until you hit another face (ratio test), and stop at the new corner. When no edge climbs any more, you are at the top.',
    ),
    limits: t(
      'Analogi ini tidak sempurna. Rusuk "paling curam" menurut aturan Dantzig dilihat per satuan variabel, bukan per jarak tempuh, jadi tidak selalu memberi jalur terpendek ke puncak. Pada degenerasi, Anda bisa "berpindah" ke pojok yang sama tanpa naik sama sekali, dan dengan aturan yang kurang hati-hati bisa berputar terus (cycling). Daerah layak juga bisa tidak berbatas, sehingga tidak ada puncak sama sekali, dan bisa saja kosong sehingga tidak ada pojok untuk memulai.',
      'This analogy is not perfect. The "steepest" edge under Dantzig’s rule is measured per unit of the variable, not per distance walked, so it does not always give the shortest path to the top. Under degeneracy you can "move" to the same corner without climbing at all, and with a careless rule you can circle forever (cycling). The feasible region can also be unbounded, so there is no top at all, or empty, so there is no corner to start from.',
    ),
  },
  example: t(
    'Maksimumkan z = 3x + 2y dengan x + y ≤ 4, x ≤ 2, y ≤ 3. Iterasi 0: basis s1, s2, s3, titik (0, 0), z = 0. Koefisien z paling negatif −3 → x masuk. Rasio: 4/1 = 4, 2/1 = 2 → s2 keluar. Iterasi 1: titik (2, 0), z = 6. Kini −2 → y masuk; rasio 2/1 = 2 (baris s1) dan 3/1 = 3 → s1 keluar. Iterasi 2: titik (2, 2), z = 10, tidak ada koefisien negatif → optimal. Harga bayangan: s1 = 2, s2 = 1, s3 = 0, dan 4·2 + 2·1 + 3·0 = 10 sama dengan z.',
    'Maximise z = 3x + 2y subject to x + y ≤ 4, x ≤ 2, y ≤ 3. Iteration 0: basis s1, s2, s3, point (0, 0), z = 0. The most negative z coefficient is −3 → x enters. Ratios: 4/1 = 4, 2/1 = 2 → s2 leaves. Iteration 1: point (2, 0), z = 6. Now −2 → y enters; ratios 2/1 = 2 (row s1) and 3/1 = 3 → s1 leaves. Iteration 2: point (2, 2), z = 10, no negative coefficient → optimal. Shadow prices: s1 = 2, s2 = 1, s3 = 0, and 4·2 + 2·1 + 3·0 = 10 equals z.',
  ),
  modelLimits: [
    t(
      'Cakupan inti: maksimisasi dengan kendala ≤ dan ruas kanan ≥ 0, sehingga basis awal adalah variabel slack. Kendala ≥, =, atau ruas kanan negatif membutuhkan fase I atau Big-M; simulator menolak soal seperti itu dengan pesan, bukan diam-diam menghitung jawaban yang salah.',
      'Core scope: maximisation with ≤ constraints and a right-hand side ≥ 0, so the starting basis is the slack variables. ≥ or = constraints, or a negative right-hand side, need phase I or Big-M; the simulator refuses such problems with a message instead of silently computing a wrong answer.',
    ),
    t(
      'Aturan pivot dinyatakan: variabel masuk = koefisien z paling negatif (Dantzig), seri dipecah dengan indeks kolom terkecil; variabel keluar = rasio minimum, seri dipecah dengan indeks baris terkecil. Aturan Dantzig secara teori bisa cycling pada soal degeneratif; aturan Bland (1977) menjamin berhenti.',
      'The pivot rule is stated: entering variable = most negative z coefficient (Dantzig), ties broken by smallest column index; leaving variable = minimum ratio, ties broken by smallest row index. In theory Dantzig’s rule can cycle on degenerate problems; Bland’s rule (1977) guarantees termination.',
    ),
    t(
      'Angka dihitung dengan floating-point lalu dibulatkan 4 desimal, dengan toleransi 1e-9 untuk perbandingan dengan nol. Solver nyata (misalnya HiGHS) memakai revised simplex, faktorisasi LU, presolve, dan toleransi numerik yang dirancang khusus.',
      'Numbers are computed in floating point and rounded to 4 decimals, with a tolerance of 1e-9 for comparisons with zero. Real solvers (for example HiGHS) use revised simplex, LU factorisation, presolve and carefully designed numerical tolerances.',
    ),
    t(
      'Soal dibatasi sampai 6 variabel atau kendala dan 20 iterasi pada "selesaikan sampai berhenti". Jumlah iterasi bukan jaminan kecepatan: ada contoh terkenal (Klee-Minty) yang membuat simpleks mengunjungi sangat banyak pojok.',
      'Problems are capped at 6 variables or constraints and 20 iterations for "solve until it stops". Iteration counts are no speed guarantee: there are well-known examples (Klee-Minty) that make simplex visit a huge number of corners.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'oracle-standard',
      title: t('Demo terpandu: dua pivot menuju z = 10', 'Guided demo: two pivots to z = 10'),
      body: t(
        'Tableau awal: baris s1, s2, s3 dan baris z = [−3, −2, 0, 0, 0 | 0].\n\n1. Sebelum pivot pertama, tebak variabel masuk dan keluar. Koefisien paling negatif −3 → x masuk. Rasio RHS/koefisien x: s1 = 4, s2 = 2, s3 tidak punya rasio (koefisien 0). Minimum 2 → s2 keluar. Hasil: x = 2, z = 6, titik (2, 0).\n2. Kini baris z = [0, −2, 0, 3, 0 | 6]. y masuk. Rasio: baris s1 = 2/1 = 2, baris s3 = 3/1 = 3. s1 keluar. Hasil: x = 2, y = 2, s3 = 1, z = 10.\n\nBaris z akhir [0, 0, 2, 1, 0 | 10] tidak punya angka negatif, jadi optimal. Angka 2 dan 1 di kolom s1 dan s2 adalah harga bayangan: menambah ruas kanan x + y ≤ 4 sebanyak 1 satuan akan menaikkan z sebanyak 2.',
        'Starting tableau: rows s1, s2, s3 and the z row = [−3, −2, 0, 0, 0 | 0].\n\n1. Before the first pivot, guess the entering and leaving variables. The most negative coefficient −3 → x enters. Ratios RHS/x-coefficient: s1 = 4, s2 = 2, s3 has no ratio (coefficient 0). Minimum 2 → s2 leaves. Result: x = 2, z = 6, point (2, 0).\n2. Now the z row = [0, −2, 0, 3, 0 | 6]. y enters. Ratios: row s1 = 2/1 = 2, row s3 = 3/1 = 3. s1 leaves. Result: x = 2, y = 2, s3 = 1, z = 10.\n\nThe final z row [0, 0, 2, 1, 0 | 10] has no negative number, so it is optimal. The 2 and 1 in the s1 and s2 columns are shadow prices: raising the right-hand side of x + y ≤ 4 by 1 unit would raise z by 2.',
      ),
    },
    {
      id: 'tableau-anatomy',
      presetId: 'oracle-standard',
      title: t('Anatomi tableau dan variabel slack', 'Anatomy of a tableau and slack variables'),
      body: t(
        'Kendala ≤ diubah menjadi persamaan dengan menambah variabel slack yang ≥ 0: x + y + s1 = 4. Slack adalah "sisa sumber daya". Bila s1 = 0, kendala itu aktif (terpakai penuh).\n\nSetiap baris tableau adalah satu persamaan. Kolom terakhir (RHS) berisi nilai variabel basis. Variabel non-basis bernilai 0. Baris z ditulis sebagai z − 3x − 2y = 0, sehingga koefisien negatif berarti "menaikkan variabel ini masih menambah z".\n\nPada tableau awal, x = y = 0 dan semua slack sama dengan ruas kanan. Itulah titik sudut (0, 0). Karena itu ruas kanan harus ≥ 0: bila negatif, titik awal sudah melanggar kendala.',
        'A ≤ constraint becomes an equation by adding a slack variable ≥ 0: x + y + s1 = 4. Slack is "unused resource". When s1 = 0, that constraint is active (fully used).\n\nEach tableau row is one equation. The last column (RHS) holds the values of the basic variables. Non-basic variables equal 0. The z row is written as z − 3x − 2y = 0, so a negative coefficient means "raising this variable still adds to z".\n\nIn the starting tableau, x = y = 0 and every slack equals its right-hand side. That is the corner (0, 0). This is why the right-hand side must be ≥ 0: if it were negative, the starting point would already break a constraint.',
      ),
    },
    {
      id: 'ratio-test',
      presetId: 'oracle-standard',
      title: t('Uji rasio minimum: mengapa yang terkecil', 'The minimum ratio test: why the smallest'),
      body: t(
        'Saat x masuk dan dinaikkan, setiap variabel basis berubah. Pada baris s2 (x + s2 = 2), s2 = 2 − x. s2 tidak boleh negatif, jadi x paling besar 2. Pada baris s1 (x + y + s1 = 4), x paling besar 4.\n\nRasio RHS/koefisien menunjukkan seberapa jauh variabel masuk bisa naik sebelum variabel basis di baris itu menjadi 0. Kita harus berhenti di batas yang paling cepat tercapai, yaitu rasio terkecil. Memilih rasio yang lebih besar akan membuat sebuah slack negatif, artinya titik baru melanggar kendala.\n\nBaris dengan koefisien ≤ 0 dilewati: menaikkan variabel masuk tidak pernah menurunkan variabel basis di baris itu sampai 0.',
        'When x enters and is raised, every basic variable changes. In row s2 (x + s2 = 2), s2 = 2 − x. s2 may not be negative, so x can be at most 2. In row s1 (x + y + s1 = 4), x can be at most 4.\n\nThe ratio RHS/coefficient shows how far the entering variable can rise before that row’s basic variable hits 0. We must stop at the limit reached first, which is the smallest ratio. Choosing a bigger ratio would make a slack negative, meaning the new point breaks a constraint.\n\nRows with a coefficient ≤ 0 are skipped: raising the entering variable never pushes that row’s basic variable down to 0.',
      ),
    },
    {
      id: 'special-cases',
      presetId: 'degenerate',
      title: t('Degenerasi, tak berbatas, dan fase I', 'Degeneracy, unboundedness and phase I'),
      body: t(
        '- Degenerasi (preset "degenerate"): uji rasio untuk x memberi seri 2 dan 2. Simulator memilih baris terkecil (s1). Setelah pivot, x = 2 dan s2 = 0 padahal s2 masih di basis. Pivot berikutnya (y masuk) punya rasio 0, sehingga z tetap 4. Titiknya tidak berubah, hanya basisnya. Optimum akhir z = 4 di (2, 0).\n- Tak berbatas (preset "unbounded"): setelah x masuk, kolom y tidak punya koefisien positif. Menaikkan y tidak pernah menabrak kendala, jadi z bisa naik tanpa batas.\n- Fase I (preset "needs-phase1"): x + y ≥ 2 membuat (0, 0) tidak layak. Fase I menambah variabel artifisial untuk mencari titik layak lebih dulu. Simulator ini tidak mengimplementasikannya, jadi ia menolak soal dengan pesan.',
        '- Degeneracy ("degenerate" preset): the ratio test for x ties at 2 and 2. The simulator picks the smallest row (s1). After the pivot, x = 2 and s2 = 0 even though s2 is still basic. The next pivot (y enters) has ratio 0, so z stays at 4. The point does not move, only the basis does. The final optimum is z = 4 at (2, 0).\n- Unbounded ("unbounded" preset): after x enters, the y column has no positive coefficient. Raising y never hits a constraint, so z can grow without limit.\n- Phase I ("needs-phase1" preset): x + y ≥ 2 makes (0, 0) infeasible. Phase I adds artificial variables to find a feasible point first. This simulator does not implement it, so it refuses the problem with a message.',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'largest-ratio',
      mistake: t(
        'Memilih baris dengan rasio terbesar karena terasa "lebih maju".',
        'Picking the row with the largest ratio because it feels like "more progress".',
      ),
      why: t(
        'Rasio terbesar memang membuat variabel masuk naik lebih jauh, sehingga z tampak naik lebih banyak.',
        'The largest ratio does let the entering variable rise further, so z seems to rise more.',
      ),
      fix: t(
        'Ambil rasio terkecil. Rasio lebih besar membuat variabel basis lain negatif, sehingga titik barunya tidak layak.',
        'Take the smallest ratio. A larger ratio makes another basic variable negative, so the new point is infeasible.',
      ),
    },
    {
      id: 'negative-coefficient-ratio',
      mistake: t(
        'Menghitung rasio pada baris dengan koefisien nol atau negatif.',
        'Computing a ratio on a row whose coefficient is zero or negative.',
      ),
      why: t(
        'Rumus rasio diterapkan ke semua baris secara mekanis.',
        'The ratio formula gets applied to every row mechanically.',
      ),
      fix: t(
        'Hanya baris dengan koefisien > 0 yang punya rasio. Bila tidak ada satu pun, objektif tak berbatas.',
        'Only rows with a coefficient > 0 get a ratio. If there are none at all, the objective is unbounded.',
      ),
    },
    {
      id: 'ignore-phase1',
      mistake: t(
        'Memasukkan kendala ≥ dengan mengubahnya diam-diam menjadi ≤ atau mengabaikannya.',
        'Entering a ≥ constraint by quietly flipping it to ≤ or ignoring it.',
      ),
      why: t(
        'Tableau slack terasa sebagai satu-satunya cara memulai simpleks.',
        'The slack tableau feels like the only way to start simplex.',
      ),
      fix: t(
        'Kenali bahwa (0, 0) tidak layak bila ada kendala ≥ dengan ruas kanan positif. Gunakan fase I atau Big-M, atau ubah soalnya secara sah sebelum memakai simpleks dasar.',
        'Recognise that (0, 0) is infeasible when there is a ≥ constraint with a positive right-hand side. Use phase I or Big-M, or legitimately reformulate before using basic simplex.',
      ),
    },
  ],
  challenges: [
    {
      id: 'e01-ch-optimum',
      kind: 'concept',
      difficulty: 'beginner',
      presetId: 'oracle-standard',
      title: t('Ikuti pivot sampai optimum', 'Follow the pivots to the optimum'),
      scenario: t(
        'Koperasi mahasiswa membuat kaos (x) dan topi (y). Untung per kaos 3, per topi 2 (ribuan rupiah). Batasan: total produksi x + y ≤ 4 lusin, mesin sablon kaos x ≤ 2, bahan topi y ≤ 3.',
        'The student cooperative makes T-shirts (x) and caps (y). Profit is 3 per T-shirt and 2 per cap (thousand rupiah). Limits: total production x + y ≤ 4 dozen, T-shirt printing x ≤ 2, cap material y ≤ 3.',
      ),
      prediction: t(
        'Pada pivot pertama, variabel mana yang masuk dan mana yang keluar? Pada titik sudut mana simpleks akan berhenti?',
        'On the first pivot, which variable enters and which leaves? At which corner will simplex stop?',
      ),
      mission: t(
        'Jalankan pivot sampai tableau optimal. Sebelum setiap pivot, tuliskan tebakan variabel masuk, rasio tiap baris, dan variabel keluar.',
        'Pivot until the tableau is optimal. Before each pivot, write down your guess for the entering variable, each row’s ratio and the leaving variable.',
      ),
      hints: [
        t(
          'Variabel masuk adalah kolom dengan koefisien paling negatif di baris z.',
          'The entering variable is the column with the most negative coefficient in the z row.',
        ),
        t(
          'Rasio = RHS dibagi koefisien kolom masuk, hanya untuk koefisien positif. Ambil yang terkecil.',
          'Ratio = RHS divided by the entering column’s coefficient, only for positive coefficients. Take the smallest.',
        ),
        t(
          'Pivot 1: x masuk, s2 keluar (rasio 2). Pivot 2: y masuk, s1 keluar (rasio 2). Hasil: (2, 2), z = 10.',
          'Pivot 1: x enters, s2 leaves (ratio 2). Pivot 2: y enters, s1 leaves (ratio 2). Result: (2, 2), z = 10.',
        ),
      ],
      acceptance: t(
        'Tableau optimal dengan z = 10, x = 2, dan y = 2.',
        'The tableau is optimal with z = 10, x = 2 and y = 2.',
      ),
      discussion: t(
        'Jawaban prediksi: x masuk dan s2 keluar, lalu simpleks berhenti di (2, 2). Jalurnya (0, 0) z = 0 → (2, 0) z = 6 → (2, 2) z = 10. Slack s3 = 1 berarti bahan topi masih tersisa satu lusin, jadi kendala itu tidak aktif dan harga bayangannya 0. Menambah kapasitas sablon (s2) menaikkan untung 1 per satuan, menambah kapasitas total (s1) menaikkan 2. Informasi ini sering lebih berharga daripada jawaban optimumnya sendiri.',
        'Prediction answer: x enters and s2 leaves, then simplex stops at (2, 2). The path is (0, 0) z = 0 → (2, 0) z = 6 → (2, 2) z = 10. Slack s3 = 1 means one dozen of cap material is left over, so that constraint is not active and its shadow price is 0. Adding printing capacity (s2) raises profit by 1 per unit, adding total capacity (s1) raises it by 2. This information is often worth more than the optimum itself.',
      ),
    },
    {
      id: 'e01-ch-degenerate',
      kind: 'application',
      difficulty: 'intermediate',
      presetId: 'degenerate',
      title: t('Lewati pivot yang tidak menaikkan z', 'Get through a pivot that does not raise z'),
      scenario: t(
        'Pada soal maksimumkan 2x + y dengan x ≤ 2, x + y ≤ 2, y ≤ 3, seorang teman melihat z tidak naik setelah satu pivot dan mengira programnya macet.',
        'On the problem maximise 2x + y with x ≤ 2, x + y ≤ 2, y ≤ 3, a friend sees z not rise after one pivot and thinks the program is stuck.',
      ),
      mission: t(
        'Selesaikan soal sampai tableau optimal dan tunjukkan bahwa salah satu tableau di jalurnya degeneratif (ada variabel basis bernilai 0 atau rasio seri).',
        'Solve the problem until the tableau is optimal and show that one of the tableaux on the way is degenerate (a basic variable equal to 0, or a tied ratio).',
      ),
      hints: [
        t(
          'Hitung rasio untuk x di baris s1 dan s2. Apa yang terjadi bila keduanya sama?',
          'Compute the ratios for x in rows s1 and s2. What happens when they are equal?',
        ),
        t(
          'Setelah pivot pertama, satu variabel basis bernilai 0. Pivot berikutnya memakai rasio 0, sehingga z tidak berubah.',
          'After the first pivot, one basic variable equals 0. The next pivot uses a ratio of 0, so z does not change.',
        ),
        t(
          'Lakukan pivot terus sampai optimal: z = 4 pada iterasi 1 dan tetap 4 pada iterasi 2, dengan x = 2, y = 0.',
          'Keep pivoting until optimal: z = 4 at iteration 1 and still 4 at iteration 2, with x = 2, y = 0.',
        ),
      ],
      acceptance: t(
        'Tableau akhir optimal dan setidaknya satu tableau di riwayat ditandai degeneratif.',
        'The final tableau is optimal and at least one tableau in the history is marked degenerate.',
      ),
      discussion: t(
        'Pivot degeneratif mengganti basis tanpa memindahkan titik: (2, 0) tetap (2, 0), dan z tetap 4. Ini bukan bug. Bahayanya, dengan aturan Dantzig, rangkaian pivot degeneratif secara teori bisa kembali ke basis yang sama dan berputar selamanya (cycling). Aturan Bland, yang memilih indeks terkecil untuk variabel masuk dan keluar, menjamin simpleks berhenti. Solver nyata juga memakai gangguan kecil (perturbation) untuk menghindarinya.',
        'A degenerate pivot changes the basis without moving the point: (2, 0) stays (2, 0), and z stays 4. This is not a bug. The danger is that, with Dantzig’s rule, a chain of degenerate pivots can in theory return to the same basis and loop forever (cycling). Bland’s rule, which picks the smallest index for both the entering and the leaving variable, guarantees simplex terminates. Real solvers also use small perturbations to avoid it.',
      ),
    },
  ],
  quiz: [
    {
      id: 'e01-q1-leaving-variable',
      prompt: t(
        'Tableau awal z = 3x + 2y dengan baris s1: x + y ≤ 4, s2: x ≤ 2, s3: y ≤ 3. x masuk. Variabel mana yang keluar?',
        'Starting tableau for z = 3x + 2y with rows s1: x + y ≤ 4, s2: x ≤ 2, s3: y ≤ 3. x enters. Which variable leaves?',
      ),
      options: [
        {
          id: 'a',
          text: t('s1, karena baris pertama selalu keluar lebih dulu', 's1, because the first row always leaves first'),
          feedback: t(
            'Posisi baris tidak menentukan; rasio s1 adalah 4, lebih besar dari rasio s2.',
            'Row position does not decide; s1’s ratio is 4, larger than s2’s.',
          ),
        },
        {
          id: 'b',
          text: t('s2, dengan rasio minimum 2', 's2, with the minimum ratio of 2'),
          feedback: t(
            'Tepat. x hanya bisa naik sampai 2 sebelum s2 menjadi 0.',
            'Exactly. x can only rise to 2 before s2 reaches 0.',
          ),
        },
        {
          id: 'c',
          text: t('s3, karena koefisien x di baris itu 0', 's3, because x’s coefficient in that row is 0'),
          feedback: t(
            'Koefisien 0 berarti baris itu tidak membatasi x sama sekali, jadi tidak ikut uji rasio.',
            'A coefficient of 0 means that row does not limit x at all, so it is left out of the ratio test.',
          ),
        },
        {
          id: 'd',
          text: t('y, karena y juga punya koefisien negatif di baris z', 'y, because y also has a negative z coefficient'),
          feedback: t(
            'y bukan variabel basis, jadi tidak bisa keluar. Variabel keluar selalu salah satu variabel basis.',
            'y is not a basic variable, so it cannot leave. The leaving variable is always one of the basic variables.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Rasio hanya dihitung untuk koefisien positif di kolom x: s1 = 4/1 = 4, s2 = 2/1 = 2. Minimum 2 → s2 keluar. Setelah pivot, titiknya (2, 0) dan z = 6.',
        'Ratios are only computed for positive coefficients in the x column: s1 = 4/1 = 4, s2 = 2/1 = 2. Minimum 2 → s2 leaves. After the pivot, the point is (2, 0) and z = 6.',
      ),
    },
    {
      id: 'e01-q2-optimality',
      prompt: t(
        'Untuk soal maksimisasi dalam bentuk tableau ini, kapan sebuah tableau dinyatakan optimal?',
        'For a maximisation problem in this tableau form, when is a tableau declared optimal?',
      ),
      options: [
        {
          id: 'a',
          text: t('Saat semua variabel slack bernilai 0', 'When every slack variable equals 0'),
          feedback: t(
            'Di optimum (2, 2) contoh baku, s3 = 1. Slack tidak harus nol semua.',
            'At the standard example’s optimum (2, 2), s3 = 1. The slacks need not all be zero.',
          ),
        },
        {
          id: 'b',
          text: t('Saat nilai z berhenti naik setelah satu pivot', 'When z stops rising after one pivot'),
          feedback: t(
            'Pivot degeneratif juga tidak menaikkan z, padahal belum tentu optimal.',
            'A degenerate pivot does not raise z either, yet the tableau may not be optimal.',
          ),
        },
        {
          id: 'c',
          text: t('Saat tidak ada koefisien negatif di baris z', 'When there is no negative coefficient in the z row'),
          feedback: t(
            'Benar. Tidak ada variabel non-basis yang bisa menambah z lagi.',
            'Correct. No non-basic variable can add to z any more.',
          ),
        },
        {
          id: 'd',
          text: t('Saat semua variabel keputusan masuk basis', 'When every decision variable is in the basis'),
          feedback: t(
            'Optimum bisa saja punya variabel keputusan bernilai 0 di luar basis.',
            'An optimum may well have a decision variable at 0 outside the basis.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Baris z ditulis sebagai z − Σ cj·xj = nilai. Koefisien negatif berarti menaikkan variabel itu masih menambah z. Bila semua koefisien ≥ 0, tidak ada arah pojok tetangga yang lebih baik, jadi tableau optimal.',
        'The z row is written as z − Σ cj·xj = value. A negative coefficient means raising that variable still adds to z. When every coefficient is ≥ 0, no neighbouring corner is better, so the tableau is optimal.',
      ),
    },
    {
      id: 'e01-q3-unbounded-sign',
      prompt: t(
        'Variabel masuk sudah dipilih, tetapi semua koefisiennya di baris kendala ≤ 0. Apa kesimpulannya?',
        'The entering variable has been chosen, but all its coefficients in the constraint rows are ≤ 0. What is the conclusion?',
      ),
      options: [
        {
          id: 'a',
          text: t('Soal tidak layak; tidak ada titik yang memenuhi kendala', 'The problem is infeasible; no point satisfies the constraints'),
          feedback: t(
            'Tableau ini sudah berada di titik layak; masalahnya justru kebalikannya.',
            'This tableau is already at a feasible point; the problem is the opposite.',
          ),
        },
        {
          id: 'b',
          text: t('Tableau sudah optimal', 'The tableau is already optimal'),
          feedback: t(
            'Masih ada koefisien negatif di baris z, jadi z masih bisa dinaikkan.',
            'There is still a negative coefficient in the z row, so z can still be raised.',
          ),
        },
        {
          id: 'c',
          text: t('Pilih baris dengan rasio negatif terkecil', 'Pick the row with the smallest negative ratio'),
          feedback: t(
            'Rasio negatif tidak membatasi apa pun; baris itu justru makin longgar saat variabel naik.',
            'A negative ratio limits nothing; that row only gets looser as the variable rises.',
          ),
        },
        {
          id: 'd',
          text: t('Objektif tak berbatas: z bisa naik tanpa batas', 'The objective is unbounded: z can grow without limit'),
          feedback: t(
            'Tepat. Tidak ada kendala yang menghentikan kenaikan variabel masuk.',
            'Exactly. No constraint stops the entering variable from rising.',
          ),
        },
      ],
      correctOptionId: 'd',
      explanation: t(
        'Pada preset "unbounded" (maks x + y, x − y ≤ 1), setelah x masuk, kolom y hanya berisi −1. Menaikkan y tidak pernah membuat variabel basis negatif, sehingga z → ∞. Di dunia nyata, ini biasanya tanda ada kendala yang lupa dituliskan.',
        'In the "unbounded" preset (max x + y, x − y ≤ 1), after x enters, the y column only holds −1. Raising y never makes a basic variable negative, so z → ∞. In practice this usually means a constraint was left out of the model.',
      ),
    },
    {
      id: 'e01-q4-phase-one',
      prompt: t(
        'Mengapa soal dengan kendala x + y ≥ 2 tidak bisa langsung dimulai dari basis slack?',
        'Why can a problem with the constraint x + y ≥ 2 not start straight from the slack basis?',
      ),
      options: [
        {
          id: 'a',
          text: t('Karena titik awal (0, 0) melanggar x + y ≥ 2, jadi basis slack tidak layak', 'Because the starting point (0, 0) breaks x + y ≥ 2, so the slack basis is infeasible'),
          feedback: t(
            'Benar. Variabel surplus akan bernilai −2, padahal semua variabel harus ≥ 0.',
            'Correct. The surplus variable would equal −2, yet every variable must be ≥ 0.',
          ),
        },
        {
          id: 'b',
          text: t('Karena simpleks tidak bisa menangani dua variabel', 'Because simplex cannot handle two variables'),
          feedback: t(
            'Contoh baku modul ini juga punya dua variabel dan berjalan normal.',
            'This module’s standard example also has two variables and runs normally.',
          ),
        },
        {
          id: 'c',
          text: t('Karena kendala ≥ selalu membuat soal tak berbatas', 'Because ≥ constraints always make a problem unbounded'),
          feedback: t(
            'Kendala ≥ bisa muncul di soal yang punya optimum berhingga; masalahnya ada di titik awal.',
            '≥ constraints appear in problems with finite optima; the issue is the starting point.',
          ),
        },
        {
          id: 'd',
          text: t('Karena ruas kanan 2 terlalu kecil', 'Because a right-hand side of 2 is too small'),
          feedback: t(
            'Besar kecilnya angka tidak penting; arah tanda ≥ yang membuat (0, 0) tidak layak.',
            'The size of the number does not matter; the ≥ direction is what makes (0, 0) infeasible.',
          ),
        },
      ],
      correctOptionId: 'a',
      explanation: t(
        'x + y ≥ 2 menjadi x + y − e = 2 dengan surplus e ≥ 0. Di (0, 0), e = −2, tidak layak. Fase I menambah variabel artifisial dan lebih dulu meminimumkan jumlahnya untuk mencari titik layak; metode Big-M memberi artifisial penalti besar. Simulator ini tidak mengimplementasikan keduanya, jadi ia menolak soal dengan pesan.',
        'x + y ≥ 2 becomes x + y − e = 2 with surplus e ≥ 0. At (0, 0), e = −2, which is infeasible. Phase I adds artificial variables and first minimises their sum to find a feasible point; the Big-M method gives the artificials a large penalty. This simulator implements neither, so it refuses the problem with a message.',
      ),
    },
  ],
  glossary: [
    {
      id: 'slack-variable',
      term: t('Variabel slack', 'Slack variable'),
      definition: t(
        'Variabel ≥ 0 yang mengubah kendala ≤ menjadi persamaan; nilainya adalah sisa sumber daya.',
        'A variable ≥ 0 that turns a ≤ constraint into an equation; its value is the unused resource.',
      ),
    },
    {
      id: 'basis',
      term: t('Basis', 'Basis'),
      definition: t(
        'Himpunan variabel yang nilainya dibaca dari kolom RHS; variabel lain (non-basis) bernilai 0.',
        'The set of variables whose values are read from the RHS column; the other (non-basic) variables equal 0.',
      ),
    },
    {
      id: 'ratio-test',
      term: t('Uji rasio minimum', 'Minimum ratio test'),
      definition: t(
        'Membagi RHS dengan koefisien positif kolom masuk; rasio terkecil menentukan variabel keluar.',
        'Dividing the RHS by the entering column’s positive coefficients; the smallest ratio picks the leaving variable.',
      ),
    },
    {
      id: 'degeneracy',
      term: t('Degenerasi', 'Degeneracy'),
      definition: t(
        'Keadaan saat variabel basis bernilai 0, sehingga pivot bisa mengganti basis tanpa menaikkan z.',
        'The situation where a basic variable equals 0, so a pivot can change the basis without raising z.',
      ),
    },
    {
      id: 'shadow-price',
      term: t('Harga bayangan', 'Shadow price'),
      definition: t(
        'Kenaikan z bila ruas kanan sebuah kendala ditambah satu satuan; terbaca di baris z kolom slack.',
        'The rise in z when a constraint’s right-hand side is increased by one unit; read from the z row in the slack column.',
      ),
    },
    {
      id: 'phase-one',
      term: t('Fase I', 'Phase I'),
      definition: t(
        'Tahap pencarian titik layak awal dengan variabel artifisial, diperlukan untuk kendala ≥ atau =.',
        'The stage that finds a feasible starting point using artificial variables, needed for ≥ or = constraints.',
      ),
    },
  ],
  sources: [
    {
      id: 'bland-1977', title: 'Bland, R. G. (1977). New finite pivoting rules for the simplex method. Mathematics of Operations Research 2(2):103–107',
      url: 'https://doi.org/10.1287/moor.2.2.103', version: '1977', accessedOn: ACCESSED_ON,
    },
    {
      id: 'vanderbei', title: 'Vanderbei, R. J. Linear Programming: Foundations and Extensions, 5th ed., chapters 2–3',
      url: 'https://doi.org/10.1007/978-3-030-39415-8', version: '5th edition, Springer 2020', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'build tableau: rows [A | I | b], z row [-c | 0 | 0]; basis = slacks   // needs b >= 0 and only <=',
    'loop:',
    '  q = column with the most negative z coefficient (smallest index on ties)',
    '  if none: OPTIMAL; stop',
    '  ratios = b[i] / a[i][q] for every row with a[i][q] > 0',
    '  if no ratios: UNBOUNDED; stop',
    '  r = row with the minimum ratio (smallest row index on ties)',
    '  pivot on (r, q): divide row r by a[r][q]; eliminate column q from every other row; basis[r] = q',
  ],
  messages,
};
