import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the E03 simulator may emit. The content test checks both locales for each. */
export const E03_MESSAGE_KEYS = [
  'e03.preset.convex.title', 'e03.preset.convex.desc',
  'e03.preset.diverge.title', 'e03.preset.diverge.desc',
  'e03.preset.overshoot.title', 'e03.preset.overshoot.desc',
  'e03.act.configure', 'e03.act.run', 'e03.act.step',
  'e03.exp.configure', 'e03.exp.diverged', 'e03.exp.converged', 'e03.exp.step',
  'e03.pred.firstStep',
  'e03.err.invalidLr', 'e03.err.invalidX0', 'e03.err.limitReason',
  'e03.grade.pass', 'e03.grade.fail',
] as const;

export type E03MessageKey = (typeof E03_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const E03_MESSAGE_PARAMS: Partial<Record<E03MessageKey, readonly string[]>> = {
  'e03.exp.configure': ['lr', 'x0'],
  'e03.exp.diverged': ['step', 'x', 'grad'],
  'e03.exp.converged': ['step', 'x', 'grad'],
  'e03.exp.step': ['step', 'x', 'grad'],
};

const messages: Record<E03MessageKey, LocalizedText> = {
  'e03.preset.convex.title': t('f(x) = x², laju 0,25', 'f(x) = x², rate 0.25'),
  'e03.preset.convex.desc': t(
    'Mulai dari x₀ = 4 dengan laju belajar η = 0,25. Setiap langkah mengalikan x dengan 1 − 2η = 0,5, jadi x mendekati minimum di 0 dengan mulus. Berhenti saat |f′(x)| < 0,01.',
    'Start from x₀ = 4 with learning rate η = 0.25. Each step multiplies x by 1 − 2η = 0.5, so x approaches the minimum at 0 smoothly. Stop when |f′(x)| < 0.01.',
  ),
  'e03.preset.diverge.title': t('Laju terlalu besar: divergen', 'Rate too large: divergence'),
  'e03.preset.diverge.desc': t(
    'Fungsi dan titik awal sama, tetapi η = 1,25. Faktor 1 − 2η = −1,5 membuat x melompat ke seberang dan makin jauh: 4, −6, 9, −13,5. Perbaiki lajunya.',
    'Same function and start, but η = 1.25. The factor 1 − 2η = −1.5 makes x jump across and further away: 4, −6, 9, −13.5. Fix the rate.',
  ),
  'e03.preset.overshoot.title': t('Melewati minimum tetapi tetap konvergen', 'Overshooting but still converging'),
  'e03.preset.overshoot.desc': t(
    'Dengan η = 0,75, faktornya −0,5: x berpindah sisi setiap langkah (4, −2, 1, −0,5), tetapi jaraknya ke 0 terus mengecil, jadi tetap konvergen.',
    'With η = 0.75 the factor is −0.5: x switches sides every step (4, −2, 1, −0.5), but its distance to 0 keeps shrinking, so it still converges.',
  ),
  'e03.act.configure': t('Atur laju dan titik awal', 'Set the rate and starting point'),
  'e03.act.run': t('Jalankan sampai berhenti', 'Run until it stops'),
  'e03.act.step': t('Satu langkah', 'One step'),
  'e03.exp.configure': t(
    'Pengaturan baru: η = {lr}, x₀ = {x0}. Lintasan dimulai ulang dari titik awal ini.',
    'New settings: η = {lr}, x₀ = {x0}. The trajectory restarts from this starting point.',
  ),
  'e03.exp.diverged': t(
    'Langkah {step}: x = {x}, f′(x) = {grad}. Jaraknya ke minimum terus membesar, jadi proses dinyatakan divergen. Laju belajar terlalu besar untuk fungsi ini.',
    'Step {step}: x = {x}, f′(x) = {grad}. The distance to the minimum keeps growing, so the run is declared divergent. The learning rate is too large for this function.',
  ),
  'e03.exp.converged': t(
    'Langkah {step}: x = {x}, f′(x) = {grad}. Besar gradien sudah di bawah ambang henti, jadi proses berhenti. Ini titik stasioner, belum tentu minimum global.',
    'Step {step}: x = {x}, f′(x) = {grad}. The gradient’s size is below the stopping threshold, so the run stops. This is a stationary point, not necessarily the global minimum.',
  ),
  'e03.exp.step': t(
    'Langkah {step}: x = {x}, f′(x) = {grad}. Aturannya x_baru = x − η·f′(x): bergerak berlawanan arah gradien sejauh η kali kemiringannya.',
    'Step {step}: x = {x}, f′(x) = {grad}. The rule is x_new = x − η·f′(x): move against the gradient by η times the slope.',
  ),
  'e03.pred.firstStep': t(
    'Sebelum melangkah: dengan x saat ini dan η yang dipilih, berapa nilai x setelah satu langkah? Apakah x akan pindah ke sisi lain minimum?',
    'Before stepping: with the current x and the chosen η, what will x be after one step? Will x cross to the other side of the minimum?',
  ),
  'e03.err.invalidLr': t(
    'Laju belajar harus angka lebih dari 0 dan paling besar 5. η ≤ 0 tidak bergerak menurun sama sekali.',
    'The learning rate must be a number greater than 0 and at most 5. η ≤ 0 does not move downhill at all.',
  ),
  'e03.err.invalidX0': t(
    'Titik awal harus angka berhingga antara −100 dan 100 agar kurva tetap terlihat di layar.',
    'The starting point must be a finite number between −100 and 100 so the curve stays visible on screen.',
  ),
  'e03.err.limitReason': t(
    'Jumlah langkah dibatasi (paling banyak 50 per jalankan) agar lintasan tetap terbaca dan proses divergen tidak berjalan tanpa akhir.',
    'The number of steps is capped (at most 50 per run) so the trajectory stays readable and divergent runs do not go on forever.',
  ),
  'e03.grade.pass': t(
    'Berhasil. Proses berhenti karena |f′(x)| di bawah ambang, dengan pengaturan yang diminta misi.',
    'Well done. The run stopped because |f′(x)| fell below the threshold, with the settings the mission asked for.',
  ),
  'e03.grade.fail': t(
    'Belum sesuai misi. Proses belum konvergen atau lajunya belum memenuhi syarat. Periksa η, lalu jalankan sampai berhenti.',
    'Not what the mission asks yet. The run has not converged or the rate does not meet the condition. Check η, then run until it stops.',
  ),
};

export const E03_CONTENT: ModuleContent = {
  moduleId: 'E03',
  contentVersion: 1,
  summary: t(
    'Gradient descent mencari minimum fungsi dengan melangkah berulang kali berlawanan arah gradien: x_baru = x − η·f′(x). Modul ini menunjukkan bagaimana laju belajar η menentukan apakah langkah-langkah itu mendekat dengan mulus, melompat-lompat tetapi tetap mendekat, berosilasi, atau menjauh tanpa batas.',
    'Gradient descent looks for a function’s minimum by stepping repeatedly against the gradient: x_new = x − η·f′(x). This module shows how the learning rate η decides whether those steps close in smoothly, bounce around but still close in, oscillate, or run away without limit.',
  ),
  objectives: [
    t(
      'Menghitung satu langkah gradient descent dengan tangan untuk f(x) = x², misalnya x₀ = 4, η = 0,25 → x₁ = 2.',
      'Compute one gradient descent step by hand for f(x) = x², for example x₀ = 4, η = 0.25 → x₁ = 2.',
    ),
    t(
      'Menjelaskan mengapa pada f(x) = x² gradient descent konvergen tepat bila 0 < η < 1, dan mengenali overshoot, osilasi, serta divergensi.',
      'Explain why gradient descent on f(x) = x² converges exactly when 0 < η < 1, and recognise overshoot, oscillation and divergence.',
    ),
    t(
      'Membedakan "gradien kecil" (titik stasioner) dari minimum global, terutama pada fungsi non-konveks.',
      'Tell a "small gradient" (stationary point) apart from a global minimum, especially on non-convex functions.',
    ),
  ],
  analogy: {
    text: t(
      'Bayangkan turun dari lereng bukit dalam kabut tebal. Anda tidak melihat dasar lembah, hanya kemiringan tanah di bawah kaki (gradien). Anda melangkah ke arah yang menurun, dan panjang langkah Anda sebanding dengan kecuraman tanah dikali satu angka tetap (laju belajar). Langkah terlalu pendek membuat perjalanan lama; langkah terlalu panjang membuat Anda melompati dasar lembah dan mendarat di lereng seberang yang lebih tinggi.',
      'Picture walking down a hillside in thick fog. You cannot see the bottom of the valley, only the slope under your feet (the gradient). You step downhill, and your stride is proportional to how steep the ground is times a fixed number (the learning rate). Strides that are too short make the trip slow; strides that are too long make you jump over the valley floor and land higher up on the opposite slope.',
    ),
    limits: t(
      'Analogi ini tidak sempurna. Pendaki sungguhan akan memperpendek langkah saat merasa terlalu jauh, sedangkan gradient descent dasar memakai η yang sama di setiap langkah tanpa menengok hasilnya. Lembah nyata juga bisa punya banyak cekungan (minimum lokal) dan dataran datar (titik pelana), dan pendaki dalam kabut bisa berhenti di cekungan kecil tanpa tahu ada lembah yang lebih dalam. Pada model pembelajaran mesin, "bukit"-nya punya jutaan dimensi, bukan satu.',
      'This analogy is not perfect. A real hiker would shorten their stride on feeling they went too far, while basic gradient descent uses the same η every step without checking the result. Real terrain can also have many hollows (local minima) and flat passes (saddle points), and a hiker in fog can stop in a small hollow without knowing a deeper valley exists. In machine learning models the "hill" has millions of dimensions, not one.',
    ),
  },
  example: t(
    'f(x) = x², jadi f′(x) = 2x dan x_baru = x − η·2x = x·(1 − 2η). Dari x₀ = 4: dengan η = 0,25 faktornya 0,5 → 2, 1, 0,5 (konvergen mulus). Dengan η = 0,5 faktornya 0 → langsung 0 dalam satu langkah. Dengan η = 0,75 faktornya −0,5 → −2, 1, −0,5 (melewati 0 tetapi mendekat). Dengan η = 1 faktornya −1 → −4, 4, −4 (osilasi abadi). Dengan η = 1,25 faktornya −1,5 → −6, 9, −13,5 (divergen).',
    'f(x) = x², so f′(x) = 2x and x_new = x − η·2x = x·(1 − 2η). From x₀ = 4: with η = 0.25 the factor is 0.5 → 2, 1, 0.5 (smooth convergence). With η = 0.5 the factor is 0 → straight to 0 in one step. With η = 0.75 the factor is −0.5 → −2, 1, −0.5 (overshoots 0 but closes in). With η = 1 the factor is −1 → −4, 4, −4 (endless oscillation). With η = 1.25 the factor is −1.5 → −6, 9, −13.5 (divergence).',
  ),
  modelLimits: [
    t(
      'Fungsi satu variabel dengan gradien analitik: f(x) = x² (konveks) dan f(x) = x⁴ − 3x² + 2 (non-konveks, dua minimum di x = ±√1,5 dan maksimum lokal di 0). Model nyata punya jutaan parameter dan gradien dihitung otomatis.',
      'One-variable functions with analytic gradients: f(x) = x² (convex) and f(x) = x⁴ − 3x² + 2 (non-convex, two minima at x = ±√1.5 and a local maximum at 0). Real models have millions of parameters and gradients computed automatically.',
    ),
    t(
      'Laju belajar tetap, tanpa momentum, Adam, jadwal laju, atau line search. Variasi itu dipakai di praktik justru untuk menghindari masalah yang terlihat di modul ini.',
      'A fixed learning rate, with no momentum, Adam, rate schedules or line search. Those variants are used in practice precisely to avoid the problems seen in this module.',
    ),
    t(
      'Aturan henti: |f′(x)| < 0,01. Divergen dinyatakan bila |x| tumbuh lebih dari 10% per langkah setelah tiga langkah atau melampaui 10⁶; osilasi dinyatakan bila |x| tidak berubah. Ambang ini pilihan pengajaran, bukan standar.',
      'Stopping rule: |f′(x)| < 0.01. Divergence is declared when |x| grows by more than 10% per step after three steps or passes 10⁶; oscillation is declared when |x| does not change. These thresholds are teaching choices, not a standard.',
    ),
    t(
      'Angka ditampilkan dibulatkan 4 desimal. Konvergensi ke minimum global hanya dijamin untuk fungsi konveks dengan laju yang memadai; pada fungsi non-konveks, gradient descent bisa berhenti di minimum lokal atau di titik dengan gradien nol yang bukan minimum.',
      'Numbers are shown rounded to 4 decimals. Convergence to the global minimum is only guaranteed for convex functions with a suitable rate; on non-convex functions, gradient descent can stop at a local minimum or at a zero-gradient point that is not a minimum.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'convex-converge',
      title: t('Demo terpandu: dari 4 menuju 0', 'Guided demo: from 4 toward 0'),
      body: t(
        'Preset: f(x) = x², x₀ = 4, η = 0,25.\n\n1. Sebelum langkah pertama, hitung sendiri: f′(4) = 8, jadi x₁ = 4 − 0,25·8 = 2.\n2. Langkah pertama berjalan: x = 2, f′ = 4.\n3. "Jalankan sampai berhenti": x menjadi 1, 0,5, 0,25, … setiap langkah separuhnya. Di langkah 9, |f′| = 0,015625 masih ≥ 0,01. Di langkah 10, x = 0,00390625 dan |f′| = 0,0078125 < 0,01, jadi proses berhenti.\n\nPerhatikan: x tidak pernah tepat 0. Gradient descent berhenti karena aturan henti kita, bukan karena sampai tepat di minimum.',
        'Preset: f(x) = x², x₀ = 4, η = 0.25.\n\n1. Before the first step, work it out: f′(4) = 8, so x₁ = 4 − 0.25·8 = 2.\n2. The first step runs: x = 2, f′ = 4.\n3. "Run until it stops": x becomes 1, 0.5, 0.25, … halving each step. At step 9, |f′| = 0.015625 is still ≥ 0.01. At step 10, x = 0.00390625 and |f′| = 0.0078125 < 0.01, so the run stops.\n\nNotice: x never hits exactly 0. Gradient descent stops because of our stopping rule, not because it landed exactly on the minimum.',
      ),
    },
    {
      id: 'update-rule',
      presetId: 'convex-converge',
      title: t('Aturan pembaruan dan arti gradien', 'The update rule and what the gradient means'),
      body: t(
        'Gradien f′(x) memberi tahu dua hal: arahnya (positif berarti fungsi naik ke kanan) dan kecuramannya. Untuk turun, kita bergerak ke arah sebaliknya: x_baru = x − η·f′(x).\n\n- Di x = 4, f′ = 8 > 0: fungsi naik ke kanan, jadi kita bergerak ke kiri.\n- Di x = −2, f′ = −4 < 0: fungsi naik ke kiri, jadi kita bergerak ke kanan.\n- Di dekat minimum, f′ mendekati 0, sehingga langkah otomatis memendek walaupun η tetap.\n\nη (laju belajar) adalah satu-satunya "tombol" di sini. Ia mengubah kemiringan menjadi panjang langkah.',
        'The gradient f′(x) tells two things: its direction (positive means the function rises to the right) and its steepness. To go down, we move the opposite way: x_new = x − η·f′(x).\n\n- At x = 4, f′ = 8 > 0: the function rises to the right, so we move left.\n- At x = −2, f′ = −4 < 0: the function rises to the left, so we move right.\n- Near the minimum, f′ approaches 0, so steps shorten automatically even though η is fixed.\n\nη (the learning rate) is the only "knob" here. It turns the slope into a stride length.',
      ),
    },
    {
      id: 'learning-rate-regimes',
      presetId: 'overshoot-lr',
      title: t('Empat perilaku laju belajar', 'Four learning-rate behaviours'),
      body: t(
        'Untuk f(x) = x², setiap langkah mengalikan x dengan r = 1 − 2η. Nilai r menentukan perilakunya:\n\n- 0 < r < 1 (0 < η < 0,5): mendekat dari satu sisi, mulus.\n- r = 0 (η = 0,5): tepat sampai di 0 dalam satu langkah.\n- −1 < r < 0 (0,5 < η < 1): melewati 0 dan berpindah sisi, tetapi jaraknya mengecil (overshoot yang konvergen).\n- r = −1 (η = 1): melompat bolak-balik antara 4 dan −4 selamanya.\n- r < −1 (η > 1): jaraknya membesar setiap langkah, divergen.\n\nJadi syarat konvergen untuk x² adalah |1 − 2η| < 1, atau 0 < η < 1. Pada fungsi lain batasnya berbeda: makin curam lengkungan fungsi, makin kecil η yang aman.',
        'For f(x) = x², each step multiplies x by r = 1 − 2η. The value of r decides the behaviour:\n\n- 0 < r < 1 (0 < η < 0.5): closes in from one side, smoothly.\n- r = 0 (η = 0.5): lands exactly on 0 in one step.\n- −1 < r < 0 (0.5 < η < 1): crosses 0 and switches sides, but the distance shrinks (convergent overshoot).\n- r = −1 (η = 1): bounces between 4 and −4 forever.\n- r < −1 (η > 1): the distance grows every step, divergence.\n\nSo the convergence condition for x² is |1 − 2η| < 1, that is 0 < η < 1. For other functions the limit differs: the more sharply a function curves, the smaller the safe η.',
      ),
    },
    {
      id: 'non-convex',
      presetId: 'convex-converge',
      title: t('Fungsi non-konveks dan titik stasioner', 'Non-convex functions and stationary points'),
      body: t(
        'Ganti fungsi ke f(x) = x⁴ − 3x² + 2 lewat pengaturan. Gradiennya f′(x) = 4x³ − 6x, nol di tiga tempat: x = 0 (puncak lokal) dan x = ±√1,5 ≈ ±1,2247 (dua lembah).\n\n- Mulai dari x₀ positif: gradient descent menuju lembah kanan, +1,2247.\n- Mulai dari x₀ negatif: menuju lembah kiri.\n- Mulai tepat di x₀ = 0: gradien sudah 0, jadi proses langsung "berhenti", padahal itu puncak, bukan lembah.\n\nPelajarannya: aturan henti |f′| kecil hanya menjamin titik stasioner. Pada fungsi ini kedua lembah kebetulan sama dalam, tetapi pada fungsi lain, lembah tempat Anda berhenti bisa lebih dangkal dari lembah terbaik. Itulah alasan pelatihan model sering dicoba dari beberapa titik awal.',
        'Switch the function to f(x) = x⁴ − 3x² + 2 in the settings. Its gradient f′(x) = 4x³ − 6x is zero in three places: x = 0 (a local peak) and x = ±√1.5 ≈ ±1.2247 (two valleys).\n\n- Start from a positive x₀: gradient descent heads to the right valley, +1.2247.\n- Start from a negative x₀: it heads to the left valley.\n- Start exactly at x₀ = 0: the gradient is already 0, so the run "stops" at once, even though it is a peak, not a valley.\n\nThe lesson: a small-|f′| stopping rule only guarantees a stationary point. On this function both valleys happen to be equally deep, but on other functions the valley you stop in can be shallower than the best one. That is why model training is often tried from several starting points.',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'bigger-rate-faster',
      mistake: t(
        'Mengira laju belajar yang lebih besar selalu membuat konvergensi lebih cepat.',
        'Thinking a larger learning rate always makes convergence faster.',
      ),
      why: t(
        'Langkah lebih panjang memang terdengar lebih cepat sampai, dan pada awalnya sering terlihat begitu.',
        'Longer strides do sound like arriving sooner, and early on it often looks that way.',
      ),
      fix: t(
        'Periksa faktor r = 1 − 2η untuk x². η = 1,25 memberi |r| = 1,5 > 1, sehingga x menjauh: 4, −6, 9, −13,5. Ada batas atas yang aman.',
        'Check the factor r = 1 − 2η for x². η = 1.25 gives |r| = 1.5 > 1, so x runs away: 4, −6, 9, −13.5. There is a safe upper limit.',
      ),
    },
    {
      id: 'sign-of-update',
      mistake: t(
        'Menambahkan gradien (x + η·f′) alih-alih menguranginya.',
        'Adding the gradient (x + η·f′) instead of subtracting it.',
      ),
      why: t(
        'Gradien menunjuk ke arah fungsi naik, dan mudah lupa bahwa kita ingin turun.',
        'The gradient points where the function rises, and it is easy to forget that we want to go down.',
      ),
      fix: t(
        'Selalu x_baru = x − η·f′(x). Cek cepat: di x = 4 pada x², langkah harus menuju 0, bukan menjauh.',
        'Always x_new = x − η·f′(x). Quick check: at x = 4 on x², the step must head toward 0, not away.',
      ),
    },
    {
      id: 'zero-gradient-is-minimum',
      mistake: t(
        'Menganggap setiap titik tempat gradient descent berhenti adalah minimum global.',
        'Assuming every point where gradient descent stops is the global minimum.',
      ),
      why: t(
        'Pada x² memang hanya ada satu titik dengan gradien nol, dan itu minimum, jadi kebiasaan ini terbentuk dari contoh sederhana.',
        'On x² there is only one zero-gradient point, and it is the minimum, so this habit forms from the simple example.',
      ),
      fix: t(
        'Gradien nol berarti titik stasioner: bisa minimum lokal, maksimum, atau titik pelana. Pada x⁴ − 3x² + 2, mulai dari x₀ = 0 berhenti di puncak.',
        'A zero gradient means a stationary point: it could be a local minimum, a maximum or a saddle point. On x⁴ − 3x² + 2, starting from x₀ = 0 stops at a peak.',
      ),
    },
  ],
  challenges: [
    {
      id: 'e03-ch-converge',
      kind: 'concept',
      difficulty: 'beginner',
      presetId: 'convex-converge',
      title: t('Prediksi berapa langkah sampai berhenti', 'Predict how many steps until it stops'),
      scenario: t(
        'Dalam tugas pembelajaran mesin, Anda melatih model paling sederhana: satu parameter dengan fungsi rugi f(x) = x². Asisten bertanya berapa langkah yang dibutuhkan sebelum |f′| < 0,01 bila mulai dari 4 dengan η = 0,25.',
        'In a machine learning assignment, you train the simplest possible model: one parameter with loss f(x) = x². The assistant asks how many steps are needed before |f′| < 0.01 when starting from 4 with η = 0.25.',
      ),
      prediction: t(
        'Berapa x₁ setelah langkah pertama, dan pada langkah ke berapa proses berhenti?',
        'What is x₁ after the first step, and at which step does the run stop?',
      ),
      mission: t(
        'Jalankan gradient descent sampai berhenti karena |f′(x)| < 0,01. Bandingkan nilai x di setiap langkah dengan tebakan Anda.',
        'Run gradient descent until it stops because |f′(x)| < 0.01. Compare the value of x at each step with your guesses.',
      ),
      hints: [
        t(
          'f′(x) = 2x, jadi x_baru = x·(1 − 2·0,25) = x·0,5. Setiap langkah membagi dua.',
          'f′(x) = 2x, so x_new = x·(1 − 2·0.25) = x·0.5. Each step halves x.',
        ),
        t(
          'Proses berhenti saat |2x| < 0,01, yaitu |x| < 0,005. Cari n terkecil dengan 4·0,5ⁿ < 0,005.',
          'The run stops when |2x| < 0.01, that is |x| < 0.005. Find the smallest n with 4·0.5ⁿ < 0.005.',
        ),
        t(
          'x₁ = 2. 4·0,5⁹ = 0,0078 masih ≥ 0,005, sedangkan 4·0,5¹⁰ = 0,0039 < 0,005. Jawabannya langkah 10.',
          'x₁ = 2. 4·0.5⁹ = 0.0078 is still ≥ 0.005, while 4·0.5¹⁰ = 0.0039 < 0.005. The answer is step 10.',
        ),
      ],
      acceptance: t(
        'Proses berstatus konvergen dan |f′(x)| terakhir di bawah ambang henti 0,01.',
        'The run is marked converged and the last |f′(x)| is below the 0.01 stopping threshold.',
      ),
      discussion: t(
        'Jawaban prediksi: x₁ = 2 dan proses berhenti di langkah 10 dengan x = 0,00390625. Konvergensi di sini bersifat geometris: setiap langkah memangkas jarak separuhnya, jadi memperketat ambang 10 kali lipat hanya menambah sekitar 3–4 langkah. Pada fungsi yang lebih datar di dekat minimum, misalnya x⁴, gradien mengecil jauh lebih cepat dan konvergensinya bisa sangat lambat.',
        'Prediction answer: x₁ = 2 and the run stops at step 10 with x = 0.00390625. Convergence here is geometric: each step halves the distance, so tightening the threshold tenfold only adds about 3–4 steps. On functions that are flatter near the minimum, such as x⁴, the gradient shrinks much faster and convergence can be very slow.',
      ),
    },
    {
      id: 'e03-ch-fix-divergence',
      kind: 'application',
      difficulty: 'intermediate',
      presetId: 'diverge-lr',
      title: t('Selamatkan pelatihan yang meledak', 'Rescue a training run that blew up'),
      scenario: t(
        'Teman sekelompok Anda memakai η = 1,25 dan melaporkan nilai rugi yang terus membesar sampai muncul angka raksasa. Ia bertanya apakah fungsinya salah.',
        'Your teammate used η = 1.25 and reports a loss that keeps growing until huge numbers appear. They ask whether the function is wrong.',
      ),
      mission: t(
        'Ubah laju belajar sehingga proses konvergen, lalu jalankan sampai berhenti. Laju akhir harus di bawah 1.',
        'Change the learning rate so the run converges, then run it until it stops. The final rate must be below 1.',
      ),
      hints: [
        t(
          'Jalankan dulu dengan η = 1,25 dan amati tanda serta besar x di setiap langkah.',
          'First run with η = 1.25 and watch the sign and size of x at each step.',
        ),
        t(
          'Untuk x², faktor tiap langkah adalah 1 − 2η. Konvergen butuh |1 − 2η| < 1.',
          'For x², the per-step factor is 1 − 2η. Convergence needs |1 − 2η| < 1.',
        ),
        t(
          'Pilih η di antara 0 dan 1, misalnya 0,25 atau 0,75, lalu jalankan sampai berhenti.',
          'Pick η between 0 and 1, for example 0.25 or 0.75, then run until it stops.',
        ),
      ],
      acceptance: t(
        'Proses berstatus konvergen dengan laju belajar kurang dari 1.',
        'The run is marked converged with a learning rate below 1.',
      ),
      discussion: t(
        'Fungsinya tidak salah; lajunya yang terlalu besar. Dengan η = 1,25 setiap langkah mengalikan x dengan −1,5, sehingga jaraknya tumbuh 50% per langkah. Banyak nilai sah: η = 0,25 mendekat mulus, η = 0,75 berosilasi tetapi tetap konvergen, dan η = 0,5 tepat satu langkah. Di praktik, gejala "rugi meledak jadi NaN" sering diatasi pertama-tama dengan menurunkan laju belajar.',
        'The function is fine; the rate is too large. With η = 1.25 each step multiplies x by −1.5, so the distance grows 50% per step. Many values work: η = 0.25 closes in smoothly, η = 0.75 oscillates but still converges, and η = 0.5 takes exactly one step. In practice the symptom "loss explodes to NaN" is often fixed first by lowering the learning rate.',
      ),
    },
  ],
  quiz: [
    {
      id: 'e03-q1-first-update',
      prompt: t(
        'f(x) = x², x₀ = 4, η = 0,25. Berapa x₁?',
        'f(x) = x², x₀ = 4, η = 0.25. What is x₁?',
      ),
      options: [
        {
          id: 'a',
          text: t('x₁ = 6', 'x₁ = 6'),
          feedback: t(
            'Itu hasil bila gradien ditambahkan. Gradient descent mengurangi η·f′(x).',
            'That is what you get by adding the gradient. Gradient descent subtracts η·f′(x).',
          ),
        },
        {
          id: 'b',
          text: t('x₁ = 3,75', 'x₁ = 3.75'),
          feedback: t(
            'Ini seperti mengurangi η saja. Langkahnya η dikali gradien f′(4) = 8.',
            'This is like subtracting η alone. The step is η times the gradient f′(4) = 8.',
          ),
        },
        {
          id: 'c',
          text: t('x₁ = 2', 'x₁ = 2'),
          feedback: t(
            'Tepat. 4 − 0,25·8 = 2.',
            'Exactly. 4 − 0.25·8 = 2.',
          ),
        },
        {
          id: 'd',
          text: t('x₁ = 0', 'x₁ = 0'),
          feedback: t(
            'Sampai di 0 dalam satu langkah hanya terjadi bila η = 0,5.',
            'Reaching 0 in one step only happens when η = 0.5.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'f′(x) = 2x, jadi f′(4) = 8. x₁ = x₀ − η·f′(x₀) = 4 − 0,25·8 = 2. Secara umum untuk x², x_baru = x·(1 − 2η) = x·0,5.',
        'f′(x) = 2x, so f′(4) = 8. x₁ = x₀ − η·f′(x₀) = 4 − 0.25·8 = 2. In general for x², x_new = x·(1 − 2η) = x·0.5.',
      ),
    },
    {
      id: 'e03-q2-convergence-range',
      prompt: t(
        'Untuk f(x) = x², rentang laju belajar mana yang membuat gradient descent konvergen dari titik awal mana pun selain 0?',
        'For f(x) = x², which learning-rate range makes gradient descent converge from any starting point other than 0?',
      ),
      options: [
        {
          id: 'a',
          text: t('0 < η < 0,5 saja', '0 < η < 0.5 only'),
          feedback: t(
            'Rentang ini konvergen tanpa overshoot, tetapi 0,5 ≤ η < 1 juga konvergen walau berpindah sisi.',
            'This range converges without overshoot, but 0.5 ≤ η < 1 also converges while switching sides.',
          ),
        },
        {
          id: 'b',
          text: t('0 < η < 1', '0 < η < 1'),
          feedback: t(
            'Benar. Syaratnya |1 − 2η| < 1.',
            'Correct. The condition is |1 − 2η| < 1.',
          ),
        },
        {
          id: 'c',
          text: t('0 < η ≤ 1', '0 < η ≤ 1'),
          feedback: t(
            'Pada η = 1, x melompat antara 4 dan −4 selamanya, jadi tidak konvergen.',
            'At η = 1, x bounces between 4 and −4 forever, so it does not converge.',
          ),
        },
        {
          id: 'd',
          text: t('η berapa pun asal positif', 'Any η as long as it is positive'),
          feedback: t(
            'η = 1,25 adalah contoh positif yang divergen: 4, −6, 9, −13,5.',
            'η = 1.25 is a positive example that diverges: 4, −6, 9, −13.5.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Setiap langkah mengalikan x dengan 1 − 2η. Jarak ke 0 mengecil bila |1 − 2η| < 1, yaitu 0 < η < 1. η = 1 memberi osilasi abadi dan η > 1 memberi divergensi.',
        'Each step multiplies x by 1 − 2η. The distance to 0 shrinks when |1 − 2η| < 1, that is 0 < η < 1. η = 1 gives endless oscillation and η > 1 gives divergence.',
      ),
    },
    {
      id: 'e03-q3-overshoot',
      prompt: t(
        'Dengan η = 0,75 pada x² dari x₀ = 4, lintasannya 4, −2, 1, −0,5, … Bagaimana menggambarkan perilaku ini?',
        'With η = 0.75 on x² from x₀ = 4, the trajectory is 4, −2, 1, −0.5, … How would you describe this behaviour?',
      ),
      options: [
        {
          id: 'a',
          text: t('Divergen, karena tanda x terus berganti', 'Divergent, because the sign of x keeps flipping'),
          feedback: t(
            'Berganti tanda tidak sama dengan menjauh; |x| justru mengecil 4, 2, 1, 0,5.',
            'Flipping sign is not the same as moving away; |x| actually shrinks 4, 2, 1, 0.5.',
          ),
        },
        {
          id: 'b',
          text: t('Osilasi abadi tanpa mendekat', 'Endless oscillation without closing in'),
          feedback: t(
            'Osilasi abadi terjadi pada η = 1, saat |x| tetap 4.',
            'Endless oscillation happens at η = 1, where |x| stays at 4.',
          ),
        },
        {
          id: 'c',
          text: t('Berhenti di minimum lokal', 'Stuck in a local minimum'),
          feedback: t(
            'x² hanya punya satu minimum, dan lintasan ini terus mendekatinya.',
            'x² has only one minimum, and this trajectory keeps closing in on it.',
          ),
        },
        {
          id: 'd',
          text: t('Overshoot yang tetap konvergen', 'Overshoot that still converges'),
          feedback: t(
            'Tepat. x melewati 0 setiap langkah tetapi jaraknya ke 0 terus berkurang.',
            'Exactly. x crosses 0 every step but its distance to 0 keeps shrinking.',
          ),
        },
      ],
      correctOptionId: 'd',
      explanation: t(
        'Faktornya 1 − 2·0,75 = −0,5. Tanda negatif membuat x berpindah sisi, dan besarnya 0,5 membuat jarak berkurang separuh. Proses ini berhenti di langkah 10, sama cepatnya dengan η = 0,25, hanya jalurnya zig-zag.',
        'The factor is 1 − 2·0.75 = −0.5. The negative sign makes x switch sides, and its size of 0.5 halves the distance. This run stops at step 10, just as fast as η = 0.25, only along a zig-zag path.',
      ),
    },
    {
      id: 'e03-q4-stationary-peak',
      prompt: t(
        'Pada f(x) = x⁴ − 3x² + 2, gradient descent dimulai tepat di x₀ = 0 dan langsung berhenti. Mengapa?',
        'On f(x) = x⁴ − 3x² + 2, gradient descent starts exactly at x₀ = 0 and stops at once. Why?',
      ),
      options: [
        {
          id: 'a',
          text: t('Karena 0 adalah minimum global fungsi itu', 'Because 0 is the function’s global minimum'),
          feedback: t(
            'f(0) = 2, sedangkan f(±√1,5) = −0,25. Titik 0 justru puncak lokal.',
            'f(0) = 2, while f(±√1.5) = −0.25. The point 0 is in fact a local peak.',
          ),
        },
        {
          id: 'b',
          text: t('Karena f′(0) = 0, sehingga aturan henti terpenuhi walaupun titik itu puncak lokal', 'Because f′(0) = 0, so the stopping rule is met even though the point is a local peak'),
          feedback: t(
            'Benar. Gradien nol hanya berarti titik stasioner.',
            'Correct. A zero gradient only means a stationary point.',
          ),
        },
        {
          id: 'c',
          text: t('Karena laju belajarnya terlalu kecil', 'Because the learning rate is too small'),
          feedback: t(
            'η berapa pun dikali gradien 0 tetap 0; masalahnya bukan di laju.',
            'Any η times a zero gradient is still 0; the rate is not the issue.',
          ),
        },
        {
          id: 'd',
          text: t('Karena fungsi non-konveks tidak bisa diturunkan', 'Because non-convex functions cannot be differentiated'),
          feedback: t(
            'Fungsi ini mulus dan turunannya 4x³ − 6x; konveks atau tidak bukan soal bisa diturunkan.',
            'This function is smooth with derivative 4x³ − 6x; convexity has nothing to do with differentiability.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'f′(x) = 4x³ − 6x bernilai 0 di x = 0 dan x = ±√1,5. Aturan henti |f′| < 0,01 langsung terpenuhi di 0, padahal f(0) = 2 adalah puncak lokal. Gradient descent hanya menjamin titik stasioner; memulai sedikit di samping 0 akan membawanya ke salah satu lembah.',
        'f′(x) = 4x³ − 6x is 0 at x = 0 and x = ±√1.5. The stopping rule |f′| < 0.01 is met immediately at 0, even though f(0) = 2 is a local peak. Gradient descent only guarantees a stationary point; starting slightly to one side of 0 would carry it into one of the valleys.',
      ),
    },
  ],
  glossary: [
    {
      id: 'gradient',
      term: t('Gradien (turunan)', 'Gradient (derivative)'),
      definition: t(
        'Kemiringan fungsi di sebuah titik; tandanya menunjuk arah fungsi naik.',
        'The slope of a function at a point; its sign points the way the function rises.',
      ),
    },
    {
      id: 'learning-rate',
      term: t('Laju belajar (η)', 'Learning rate (η)'),
      definition: t(
        'Pengali yang mengubah gradien menjadi panjang langkah. Terlalu kecil lambat, terlalu besar divergen.',
        'The multiplier that turns the gradient into a step length. Too small is slow, too large diverges.',
      ),
    },
    {
      id: 'convex-function',
      term: t('Fungsi konveks', 'Convex function'),
      definition: t(
        'Fungsi berbentuk "mangkuk" tanpa cekungan lain; setiap minimum lokalnya juga minimum global.',
        'A "bowl-shaped" function with no other hollows; every local minimum is also a global minimum.',
      ),
    },
    {
      id: 'stationary-point',
      term: t('Titik stasioner', 'Stationary point'),
      definition: t(
        'Titik dengan gradien nol: bisa minimum, maksimum, atau titik pelana.',
        'A point with zero gradient: it may be a minimum, a maximum or a saddle point.',
      ),
    },
    {
      id: 'divergence',
      term: t('Divergensi', 'Divergence'),
      definition: t(
        'Keadaan saat langkah-langkah makin menjauh dari minimum, biasanya karena laju belajar terlalu besar.',
        'The situation where steps move ever further from the minimum, usually because the learning rate is too large.',
      ),
    },
  ],
  sources: [
    {
      id: 'boyd-vandenberghe', title: 'Boyd, S. & Vandenberghe, L. Convex Optimization, §9.3 Gradient descent method',
      url: 'https://web.stanford.edu/~boyd/cvxbook/', version: 'Cambridge University Press 2004', accessedOn: ACCESSED_ON,
    },
    {
      id: 'goodfellow-dl', title: 'Goodfellow, I., Bengio, Y. & Courville, A. Deep Learning, §4.3 Gradient-Based Optimization',
      url: 'https://www.deeplearningbook.org/', version: 'MIT Press 2016', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'x = x0',
    'repeat at most 50 times:',
    '  g = f_prime(x)',
    '  if |g| < 0.01: CONVERGED (stationary point); stop',
    '  x = x - eta * g',
    '  if |x| grows by more than 10% per step after step 3 or |x| > 1e6: DIVERGED; stop',
    'for f(x) = x^2: x_next = x * (1 - 2 * eta); converges iff 0 < eta < 1',
  ],
  messages,
};
