import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the E02 simulator may emit. The content test checks both locales for each. */
export const E02_MESSAGE_KEYS = [
  'e02.preset.oracleBounded.title', 'e02.preset.oracleBounded.desc',
  'e02.preset.infeasible.title', 'e02.preset.infeasible.desc',
  'e02.preset.unboundedObj.title', 'e02.preset.unboundedObj.desc',
  'e02.preset.multipleOptima.title', 'e02.preset.multipleOptima.desc',
  'e02.preset.unboundedBoundedOpt.title', 'e02.preset.unboundedBoundedOpt.desc',
  'e02.act.setObjective', 'e02.act.updateConstraint', 'e02.act.evaluate', 'e02.act.selectVertex',
  'e02.exp.bounded', 'e02.exp.infeasible', 'e02.exp.unbounded', 'e02.exp.multipleOptima',
  'e02.exp.unboundedRegionBoundedOpt',
  'e02.pred.cornerOptimum',
  'e02.err.invalidCoeff', 'e02.err.limitReason',
  'e02.grade.pass', 'e02.grade.fail',
] as const;

export type E02MessageKey = (typeof E02_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const E02_MESSAGE_PARAMS: Partial<Record<E02MessageKey, readonly string[]>> = {
  'e02.exp.bounded': ['z', 'x', 'y'],
  'e02.exp.multipleOptima': ['z'],
  'e02.exp.unboundedRegionBoundedOpt': ['z', 'x', 'y'],
};

const messages: Record<E02MessageKey, LocalizedText> = {
  'e02.preset.oracleBounded.title': t('Daerah terbatas, optimum tunggal', 'Bounded region, unique optimum'),
  'e02.preset.oracleBounded.desc': t(
    'Maksimumkan z = 3x + 2y dengan x + y ≤ 4, x ≤ 2, y ≤ 3, x ≥ 0, y ≥ 0. Daerah layak berbentuk segi lima dengan titik sudut (0,0), (2,0), (2,2), (1,3), dan (0,3).',
    'Maximize z = 3x + 2y subject to x + y ≤ 4, x ≤ 2, y ≤ 3, x ≥ 0, y ≥ 0. The feasible region is a pentagon with corners (0,0), (2,0), (2,2), (1,3) and (0,3).',
  ),
  'e02.preset.infeasible.title': t('Tidak layak', 'Infeasible'),
  'e02.preset.infeasible.desc': t(
    'Kendala x + y ≤ 1 dan x + y ≥ 3 (dengan x, y ≥ 0) saling bertentangan. Tidak ada satu titik pun yang memenuhi semuanya, jadi daerah layak kosong.',
    'The constraints x + y ≤ 1 and x + y ≥ 3 (with x, y ≥ 0) contradict each other. No point satisfies all of them, so the feasible region is empty.',
  ),
  'e02.preset.unboundedObj.title': t('Objektif tak berbatas', 'Unbounded objective'),
  'e02.preset.unboundedObj.desc': t(
    'Maksimumkan z = x + y dengan x − y ≤ 1, x ≥ 0, y ≥ 0. Daerahnya terus melebar ke kanan atas, dan z bisa dibuat sebesar apa pun.',
    'Maximize z = x + y subject to x − y ≤ 1, x ≥ 0, y ≥ 0. The region keeps widening toward the upper right, and z can be made as large as you like.',
  ),
  'e02.preset.multipleOptima.title': t('Banyak optimum', 'Multiple optima'),
  'e02.preset.multipleOptima.desc': t(
    'Daerah segi lima yang sama dengan preset pertama, tetapi objektifnya z = 2x + 2y. Garis objektif sejajar dengan sisi x + y = 4, sehingga seluruh ruas dari (2,2) ke (1,3) optimal.',
    'The same pentagon as the first preset, but the objective is z = 2x + 2y. The objective line is parallel to the edge x + y = 4, so the whole segment from (2,2) to (1,3) is optimal.',
  ),
  'e02.preset.unboundedBoundedOpt.title': t('Daerah tak berbatas, optimum terbatas', 'Unbounded region, finite optimum'),
  'e02.preset.unboundedBoundedOpt.desc': t(
    'Minimumkan z = 3x + 2y dengan x + y ≥ 2, x ≥ 0, y ≥ 0. Daerah layaknya tak berbatas, tetapi z tidak bisa turun di bawah 4, yang dicapai di (0, 2).',
    'Minimize z = 3x + 2y subject to x + y ≥ 2, x ≥ 0, y ≥ 0. The feasible region is unbounded, yet z cannot drop below 4, which is reached at (0, 2).',
  ),
  'e02.act.setObjective': t('Atur fungsi objektif', 'Set objective'),
  'e02.act.updateConstraint': t('Ubah kendala', 'Edit constraint'),
  'e02.act.evaluate': t('Evaluasi masalah', 'Evaluate problem'),
  'e02.act.selectVertex': t('Pilih titik sudut', 'Select a corner'),
  'e02.exp.bounded': t(
    'Optimum tunggal: z = {z} di (x, y) = ({x}, {y}). Titik sudut ini memberi nilai objektif terbaik di antara semua titik sudut daerah layak.',
    'Unique optimum: z = {z} at (x, y) = ({x}, {y}). This corner gives the best objective value among all corners of the feasible region.',
  ),
  'e02.exp.infeasible': t(
    'Tidak layak: tidak ada titik yang memenuhi semua kendala sekaligus, jadi daerah layak kosong dan tidak ada optimum. Cari pasangan kendala yang saling bertentangan.',
    'Infeasible: no point satisfies all constraints at once, so the feasible region is empty and there is no optimum. Look for a pair of constraints that contradict each other.',
  ),
  'e02.exp.unbounded': t(
    'Tak berbatas: ada arah di dalam daerah layak yang terus memperbaiki objektif tanpa batas, jadi tidak ada nilai optimum yang berhingga.',
    'Unbounded: there is a direction inside the feasible region that keeps improving the objective without limit, so there is no finite optimal value.',
  ),
  'e02.exp.multipleOptima': t(
    'Banyak optimum: nilai terbaik z = {z} dicapai di lebih dari satu titik sudut, dan juga di setiap titik pada ruas di antara keduanya. Garis objektif sejajar dengan sisi itu.',
    'Multiple optima: the best value z = {z} is reached at more than one corner, and also at every point on the segment between them. The objective line is parallel to that edge.',
  ),
  'e02.exp.unboundedRegionBoundedOpt': t(
    'Daerah layak tak berbatas, tetapi optimumnya berhingga: z = {z} di ({x}, {y}). Arah tak berbatas daerah ini justru memperburuk objektif, jadi tidak ada gunanya bergerak ke sana.',
    'The feasible region is unbounded, but the optimum is finite: z = {z} at ({x}, {y}). The unbounded directions of this region only worsen the objective, so moving along them does not help.',
  ),
  'e02.pred.cornerOptimum': t(
    'Sebelum mengevaluasi: di titik sudut mana menurut Anda nilai objektif terbaik dicapai? Pilih satu titik sudut lalu bandingkan dengan hasilnya.',
    'Before evaluating: at which corner do you think the best objective value is reached? Pick a corner, then compare with the result.',
  ),
  'e02.err.invalidCoeff': t(
    'Koefisien tidak valid. Masukkan bilangan berhingga dalam rentang yang diizinkan, dan pastikan setiap kendala punya setidaknya satu koefisien x atau y yang bukan nol. Masalah sebelumnya tidak berubah.',
    'Invalid coefficient. Enter finite numbers within the allowed range, and make sure every constraint has at least one non-zero x or y coefficient. The previous problem is unchanged.',
  ),
  'e02.err.limitReason': t(
    'Jumlah kendala dan rentang koefisien dibatasi agar daerah layak tetap terlihat di kanvas. Solver nyata menangani ribuan variabel dan kendala.',
    'The number of constraints and the coefficient range are capped so the feasible region stays visible on the canvas. Real solvers handle thousands of variables and constraints.',
  ),
  'e02.grade.pass': t(
    'Berhasil. Klasifikasi dan titik optimum yang Anda pilih sesuai dengan hasil evaluasi.',
    'Well done. Your classification and chosen optimum match the evaluation result.',
  ),
  'e02.grade.fail': t(
    'Belum tepat. Evaluasi nilai objektif di setiap titik sudut, periksa apakah daerahnya kosong atau terbuka, lalu coba lagi.',
    'Not quite. Evaluate the objective at every corner, check whether the region is empty or open, then try again.',
  ),
};

export const E02_CONTENT: ModuleContent = {
  moduleId: 'E02',
  contentVersion: 1,
  summary: t(
    'Pemrograman linear dua variabel bisa diselesaikan dengan menggambar. Setiap kendala memotong bidang menjadi dua, dan irisan semua kendala adalah daerah layak. Modul ini mengajak Anda menemukan titik optimum di titik sudut dan membedakan lima kasus: optimum tunggal, tidak layak, objektif tak berbatas, banyak optimum, serta daerah tak berbatas dengan optimum berhingga.',
    'Two-variable linear programming can be solved by drawing. Each constraint cuts the plane in half, and the intersection of all constraints is the feasible region. This module has you find the optimum at a corner and tell five cases apart: unique optimum, infeasible, unbounded objective, multiple optima, and an unbounded region with a finite optimum.',
  ),
  objectives: [
    t(
      'Menggambar daerah layak dari kendala linear dua variabel dan menentukan titik-titik sudutnya.',
      'Draw the feasible region from two-variable linear constraints and find its corner points.',
    ),
    t(
      'Menemukan optimum dengan mengevaluasi fungsi objektif di setiap titik sudut, berdasarkan teorema titik ekstrem.',
      'Find the optimum by evaluating the objective at every corner, based on the extreme point theorem.',
    ),
    t(
      'Mengklasifikasikan masalah LP sebagai optimum tunggal, tidak layak, objektif tak berbatas, banyak optimum, atau daerah tak berbatas dengan optimum berhingga, beserta alasannya.',
      'Classify an LP problem as unique optimum, infeasible, unbounded objective, multiple optima, or unbounded region with a finite optimum, with reasons.',
    ),
    t(
      'Menjelaskan mengapa daerah tak berbatas tidak otomatis berarti objektif tak berbatas, dengan melihat arah perbaikan fungsi objektif.',
      'Explain why an unbounded region does not automatically mean an unbounded objective, by looking at the direction in which the objective improves.',
    ),
  ],
  analogy: {
    text: t(
      'Bayangkan koperasi mahasiswa yang membuat dua produk, kaos (x) dan tote bag (y), dengan bahan dan jam kerja terbatas. Setiap batasan seperti pagar di lapangan: Anda hanya boleh berdiri di sisi tertentu. Daerah yang dikelilingi semua pagar adalah pilihan produksi yang mungkin. Garis keuntungan seperti garis air yang naik perlahan: titik terakhir yang masih tersentuh air saat garis itu meninggalkan lapangan adalah titik optimum, dan biasanya titik itu adalah sudut pagar.',
      'Picture a student cooperative that makes two products, T-shirts (x) and tote bags (y), with limited material and labour hours. Each limit is like a fence on a field: you may only stand on one side. The area enclosed by all the fences is the set of possible production plans. The profit line is like a water line rising slowly: the last point it touches as it leaves the field is the optimum, and that point is usually a fence corner.',
    ),
    limits: t(
      'Analogi ini berhenti berlaku di beberapa titik. Pagar nyata selalu membentuk lapangan tertutup, sedangkan daerah LP bisa terbuka tanpa batas atau bahkan kosong. Garis air yang naik hanya menggambarkan maksimisasi ke satu arah; untuk minimisasi garisnya bergerak ke arah sebaliknya. Produksi nyata juga sering menuntut bilangan bulat (tidak ada setengah kaos), sedangkan LP mengizinkan nilai pecahan.',
      'The analogy breaks down in a few places. Real fences always enclose a field, while an LP region can be open without limit or even empty. A rising water line pictures maximization in one direction only; for minimization the line moves the other way. Real production also often requires whole numbers (there is no half T-shirt), while LP allows fractional values.',
    ),
  },
  example: t(
    'Maksimumkan z = 3x + 2y dengan x + y ≤ 4, x ≤ 2, y ≤ 3, x, y ≥ 0. Titik sudut daerah layak dan nilai z-nya: (0,0) → 0, (2,0) → 6, (2,2) → 10, (1,3) → 9, (0,3) → 6. Optimum tunggal z = 10 di (2,2). Bila objektifnya diganti z = 2x + 2y, titik (2,2) dan (1,3) sama-sama memberi 8, dan setiap titik pada ruas di antara keduanya juga memberi 8: itulah kasus banyak optimum.',
    'Maximize z = 3x + 2y subject to x + y ≤ 4, x ≤ 2, y ≤ 3, x, y ≥ 0. The corners of the feasible region and their z values: (0,0) → 0, (2,0) → 6, (2,2) → 10, (1,3) → 9, (0,3) → 6. The unique optimum is z = 10 at (2,2). If the objective becomes z = 2x + 2y, the points (2,2) and (1,3) both give 8, and every point on the segment between them also gives 8: that is the multiple-optima case.',
  ),
  modelLimits: [
    t(
      'Hanya dua variabel keputusan, karena daerahnya harus bisa digambar di bidang. Masalah dengan tiga variabel atau lebih diselesaikan dengan metode simpleks (lihat modul E01) atau metode titik interior.',
      'Only two decision variables, because the region must be drawable on a plane. Problems with three or more variables are solved with the simplex method (see module E01) or interior-point methods.',
    ),
    t(
      'Kanvas dibatasi viewport, jadi daerah tak berbatas digambar terpotong dengan penanda "berlanjut". Bagian yang tidak terlihat tetap termasuk daerah layak.',
      'The canvas is limited to the viewport, so an unbounded region is drawn clipped with a "continues" marker. The part you cannot see is still part of the feasible region.',
    ),
    t(
      'Teorema titik ekstrem berlaku bila optimum ada: bila masalah punya optimum dan daerahnya punya titik sudut, setidaknya satu titik sudut optimal. Teorema ini tidak menjamin optimum ada; masalah bisa tidak layak atau tak berbatas.',
      'The extreme point theorem applies when an optimum exists: if the problem has an optimum and its region has a corner, at least one corner is optimal. The theorem does not guarantee that an optimum exists; the problem may be infeasible or unbounded.',
    ),
    t(
      'Variabel kontinu (boleh pecahan). Pemrograman bilangan bulat, kendala nonlinear, dan ketidakpastian data tidak dimodelkan. Perhitungan memakai toleransi numerik kecil, sehingga titik yang tepat berada di garis kendala dianggap layak.',
      'Variables are continuous (fractions allowed). Integer programming, nonlinear constraints and data uncertainty are not modelled. Calculations use a small numerical tolerance, so a point lying exactly on a constraint line counts as feasible.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'oracle-bounded',
      title: t('Demo terpandu: periksa setiap titik sudut', 'Guided demo: check every corner'),
      body: t(
        'Preset ini memaksimumkan z = 3x + 2y pada daerah segi lima.\n\n1. Lihat kelima kendala. Daerah berwarna adalah titik yang memenuhi semuanya sekaligus.\n2. Sebelum mengevaluasi, tebak titik sudut yang memberi z terbesar. Banyak orang memilih (1,3) karena "paling jauh ke atas" atau (0,3).\n3. Pilih setiap titik sudut dan baca nilai z: (0,0) → 0, (2,0) → 6, (2,2) → 10, (1,3) → 9, (0,3) → 6.\n4. Tekan Evaluasi. Optimum tunggal z = 10 di (2,2).\n\nKoefisien x (3) lebih besar daripada koefisien y (2), jadi menambah x lebih menguntungkan. Titik (2,2) memakai x semaksimal mungkin (x ≤ 2) sambil tetap mengisi sisa kapasitas x + y ≤ 4 dengan y.',
        'This preset maximizes z = 3x + 2y over a pentagon.\n\n1. Look at the five constraints. The shaded region is the set of points that satisfy all of them at once.\n2. Before evaluating, guess the corner with the largest z. Many people choose (1,3) because it is "highest up", or (0,3).\n3. Select each corner and read its z value: (0,0) → 0, (2,0) → 6, (2,2) → 10, (1,3) → 9, (0,3) → 6.\n4. Press Evaluate. The unique optimum is z = 10 at (2,2).\n\nThe x coefficient (3) is larger than the y coefficient (2), so adding x pays more. The point (2,2) uses as much x as allowed (x ≤ 2) while still filling the remaining capacity of x + y ≤ 4 with y.',
      ),
    },
    {
      id: 'feasible-region',
      presetId: 'oracle-bounded',
      title: t('Kendala dan daerah layak', 'Constraints and the feasible region'),
      body: t(
        'Setiap kendala linear ax + by ≤ c (atau ≥ c) membagi bidang menjadi dua: setengah bidang yang memenuhi dan yang tidak. Garis ax + by = c adalah batasnya. Untuk menentukan sisi yang benar, uji satu titik, misalnya (0,0): 0 + 0 ≤ 4 benar, jadi (0,0) berada di sisi yang memenuhi x + y ≤ 4.\n\nDaerah layak adalah irisan semua setengah bidang itu, termasuk x ≥ 0 dan y ≥ 0. Irisan setengah bidang selalu cembung: garis lurus di antara dua titik layak tetap berada di dalam daerah.\n\nTitik sudut (titik ekstrem) adalah perpotongan dua garis batas yang juga memenuhi semua kendala lain. Misalnya, x = 2 dan x + y = 4 berpotongan di (2,2), yang memenuhi y ≤ 3. Sebaliknya, x = 2 dan y = 3 berpotongan di (2,3), tetapi 2 + 3 = 5 > 4, jadi (2,3) bukan titik sudut daerah layak.',
        'Each linear constraint ax + by ≤ c (or ≥ c) splits the plane in two: the half-plane that satisfies it and the one that does not. The line ax + by = c is the boundary. To find the right side, test one point, such as (0,0): 0 + 0 ≤ 4 is true, so (0,0) lies on the side satisfying x + y ≤ 4.\n\nThe feasible region is the intersection of all those half-planes, including x ≥ 0 and y ≥ 0. An intersection of half-planes is always convex: the straight segment between two feasible points stays inside the region.\n\nA corner (extreme point) is where two boundary lines meet and every other constraint is also satisfied. For example, x = 2 and x + y = 4 meet at (2,2), which satisfies y ≤ 3. In contrast, x = 2 and y = 3 meet at (2,3), but 2 + 3 = 5 > 4, so (2,3) is not a corner of the feasible region.',
      ),
    },
    {
      id: 'corner-theorem',
      presetId: 'oracle-bounded',
      title: t('Garis objektif dan teorema titik ekstrem', 'The objective line and the extreme point theorem'),
      body: t(
        'Semua titik dengan nilai z yang sama membentuk garis, misalnya 3x + 2y = 6. Menaikkan z menggeser garis itu sejajar ke arah vektor (3, 2). Untuk maksimisasi, geser garis sejauh mungkin sambil masih menyentuh daerah layak. Titik terakhir yang tersentuh adalah optimum.\n\nKarena daerahnya cembung dan objektifnya linear, sentuhan terakhir itu selalu terjadi di titik sudut, atau di sepanjang sisi bila garis objektif sejajar dengan sisi itu. Inilah teorema titik ekstrem: bila optimum ada dan daerah punya titik sudut, salah satu titik sudut pasti optimal. Jadi cukup periksa titik-titik sudut, bukan tak terhingga banyak titik di dalam daerah.\n\nPerhatikan syaratnya: "bila optimum ada". Teorema ini tidak menjamin optimum ada.',
        'All points with the same z value form a line, such as 3x + 2y = 6. Increasing z slides that line parallel in the direction of the vector (3, 2). For maximization, slide the line as far as possible while it still touches the feasible region. The last point it touches is the optimum.\n\nBecause the region is convex and the objective is linear, that last touch always happens at a corner, or along an edge when the objective line is parallel to that edge. This is the extreme point theorem: if an optimum exists and the region has a corner, some corner is optimal. So it is enough to check the corners, not the infinitely many points inside the region.\n\nNote the condition: "if an optimum exists". The theorem does not guarantee one does.',
      ),
    },
    {
      id: 'infeasible',
      presetId: 'infeasible',
      title: t('Kasus tidak layak', 'The infeasible case'),
      body: t(
        'Sebuah LP tidak layak (infeasible) bila tidak ada satu titik pun yang memenuhi semua kendala. Pada preset ini, x + y ≤ 1 meminta jumlah x dan y paling banyak 1, sedangkan x + y ≥ 3 meminta jumlahnya paling sedikit 3. Tidak ada bilangan yang sekaligus ≤ 1 dan ≥ 3, jadi daerah layak kosong.\n\nTidak layak berbeda dengan tak berbatas. Pada masalah tidak layak tidak ada pilihan sama sekali. Pada masalah tak berbatas pilihannya justru terlalu banyak sehingga objektif bisa terus membaik.\n\nDalam praktik, infeasibility biasanya berarti ada kendala yang salah tulis atau target yang mustahil dipenuhi bersamaan. Cara memperbaikinya: cari kendala yang saling bertentangan, lalu longgarkan salah satunya.',
        'An LP is infeasible when no point satisfies every constraint. In this preset, x + y ≤ 1 requires x plus y to be at most 1, while x + y ≥ 3 requires it to be at least 3. No number is both ≤ 1 and ≥ 3, so the feasible region is empty.\n\nInfeasible is different from unbounded. An infeasible problem has no choices at all. An unbounded problem has so many choices that the objective can keep improving.\n\nIn practice, infeasibility usually means a constraint was written wrongly or targets cannot all be met together. To fix it: find the constraints that contradict each other, then relax one of them.',
      ),
    },
    {
      id: 'unbounded',
      presetId: 'unbounded-obj',
      title: t('Objektif tak berbatas', 'Unbounded objective'),
      body: t(
        'Pada preset ini kita memaksimumkan z = x + y dengan x − y ≤ 1 dan x, y ≥ 0. Mulai dari titik layak (1, 0), lalu bergerak ke arah (1, 1): titik (1 + t, t) tetap memenuhi x − y = 1 ≤ 1 dan x, y ≥ 0 untuk setiap t ≥ 0. Nilai z = 1 + 2t terus naik tanpa batas.\n\nSecara umum, objektif tak berbatas terjadi bila daerah layak punya arah tak berbatas yang sekaligus memperbaiki objektif. Simulator melaporkan "tak berbatas", bukan angka optimum. Di model nyata, ini hampir selalu tanda ada kendala yang terlupa, misalnya batas modal atau kapasitas gudang.',
        'In this preset we maximize z = x + y with x − y ≤ 1 and x, y ≥ 0. Start at the feasible point (1, 0), then move in the direction (1, 1): the point (1 + t, t) still satisfies x − y = 1 ≤ 1 and x, y ≥ 0 for every t ≥ 0. The value z = 1 + 2t keeps rising without limit.\n\nIn general, an unbounded objective happens when the feasible region has an unbounded direction that also improves the objective. The simulator reports "unbounded", not an optimal number. In a real model this almost always signals a forgotten constraint, such as a budget or warehouse capacity limit.',
      ),
    },
    {
      id: 'multiple-optima',
      presetId: 'multiple-optima',
      title: t('Banyak optimum', 'Multiple optima'),
      body: t(
        'Ganti objektif preset pertama menjadi z = 2x + 2y. Nilai di titik sudut: (0,0) → 0, (2,0) → 4, (2,2) → 8, (1,3) → 8, (0,3) → 6. Dua titik sudut seri di z = 8.\n\nAlasannya geometris: garis objektif 2x + 2y = 8 sama dengan garis x + y = 4, salah satu sisi daerah. Saat digeser ke arah perbaikan, garis objektif menyentuh seluruh sisi itu sekaligus, bukan hanya satu titik. Akibatnya, setiap titik pada ruas dari (2,2) ke (1,3), misalnya (1,5; 2,5), juga optimal dengan z = 8.\n\nBanyak optimum bukan kesalahan. Justru ini memberi keleluasaan: pengambil keputusan bisa memilih titik mana pun di ruas itu berdasarkan pertimbangan lain yang tidak masuk model.',
        'Change the first preset’s objective to z = 2x + 2y. The corner values: (0,0) → 0, (2,0) → 4, (2,2) → 8, (1,3) → 8, (0,3) → 6. Two corners tie at z = 8.\n\nThe reason is geometric: the objective line 2x + 2y = 8 is the same as the line x + y = 4, one of the region’s edges. As it slides in the improving direction, the objective line touches that whole edge at once, not a single point. So every point on the segment from (2,2) to (1,3), such as (1.5, 2.5), is also optimal with z = 8.\n\nMultiple optima are not an error. They give flexibility: a decision maker can pick any point on that segment based on other considerations not in the model.',
      ),
    },
    {
      id: 'unbounded-region-finite-optimum',
      presetId: 'unbounded-bounded-opt',
      title: t('Daerah tak berbatas, optimum berhingga', 'Unbounded region, finite optimum'),
      body: t(
        'Minimumkan z = 3x + 2y dengan x + y ≥ 2 dan x, y ≥ 0. Daerah layaknya terbuka ke kanan atas tanpa batas, tetapi masalahnya tetap punya optimum.\n\nTitik sudutnya hanya dua: (2,0) → 6 dan (0,2) → 4. Bergerak ke arah tak berbatas mana pun (menambah x atau y) hanya menaikkan z, padahal kita ingin z sekecil mungkin. Karena itu optimumnya berhingga: z = 4 di (0, 2).\n\nPelajarannya: daerah tak berbatas tidak sama dengan objektif tak berbatas. Pertanyaan yang tepat adalah apakah ada arah tak berbatas yang memperbaiki objektif. Pada daerah yang sama, memaksimumkan 3x + 2y memang tak berbatas.',
        'Minimize z = 3x + 2y with x + y ≥ 2 and x, y ≥ 0. The feasible region opens toward the upper right without limit, yet the problem still has an optimum.\n\nThere are only two corners: (2,0) → 6 and (0,2) → 4. Moving in any unbounded direction (adding x or y) only raises z, while we want z as small as possible. So the optimum is finite: z = 4 at (0, 2).\n\nThe lesson: an unbounded region is not the same as an unbounded objective. The right question is whether some unbounded direction improves the objective. On the same region, maximizing 3x + 2y really is unbounded.',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'unbounded-region-means-unbounded',
      mistake: t(
        'Menyimpulkan masalah tak berbatas hanya karena daerah layaknya tak berbatas.',
        'Concluding that a problem is unbounded just because its feasible region is unbounded.',
      ),
      why: t(
        'Gambar yang "terus berlanjut" mudah diartikan sebagai "z bisa terus membaik". Padahal arah tak berbatas itu bisa justru memperburuk objektif.',
        'A picture that "goes on forever" is easy to read as "z can keep improving". But those unbounded directions may only make the objective worse.',
      ),
      fix: t(
        'Periksa arah: apakah ada arah tak berbatas di dalam daerah yang memperbaiki objektif? Pada min 3x + 2y dengan x + y ≥ 2, tidak ada, dan optimumnya 4 di (0, 2).',
        'Check directions: is there an unbounded direction inside the region that improves the objective? For min 3x + 2y with x + y ≥ 2 there is none, and the optimum is 4 at (0, 2).',
      ),
    },
    {
      id: 'skip-corner-check',
      mistake: t(
        'Memilih titik sudut yang "terlihat paling jauh" tanpa menghitung nilai objektifnya.',
        'Picking the corner that "looks farthest out" without computing its objective value.',
      ),
      why: t(
        'Jarak dari titik asal tidak sama dengan nilai objektif. Untuk z = 3x + 2y, titik (1,3) tampak lebih jauh ke atas, tetapi (2,2) memberi z lebih besar.',
        'Distance from the origin is not the objective value. For z = 3x + 2y, (1,3) looks farther up, but (2,2) gives a larger z.',
      ),
      fix: t(
        'Hitung z di setiap titik sudut dan bandingkan, atau geser garis objektif searah vektor koefisiennya.',
        'Compute z at every corner and compare, or slide the objective line along its coefficient vector.',
      ),
    },
    {
      id: 'confuse-infeasible-unbounded',
      mistake: t(
        'Menyamakan "tidak layak" dengan "tak berbatas" karena keduanya tidak punya angka optimum.',
        'Treating "infeasible" and "unbounded" as the same because neither has an optimal number.',
      ),
      why: t(
        'Keduanya memang tidak memberi optimum berhingga, tetapi penyebabnya berlawanan: tidak ada pilihan sama sekali, atau pilihan yang terus membaik tanpa batas.',
        'Neither gives a finite optimum, but for opposite reasons: no choice at all, or choices that keep improving without limit.',
      ),
      fix: t(
        'Tanyakan dulu apakah daerah layak kosong. Bila kosong, masalahnya tidak layak. Bila tidak kosong, baru periksa apakah objektif bisa membaik tanpa batas.',
        'First ask whether the feasible region is empty. If it is, the problem is infeasible. If not, then check whether the objective can improve without limit.',
      ),
    },
    {
      id: 'tie-is-error',
      mistake: t(
        'Menganggap dua titik sudut dengan nilai z sama sebagai kesalahan hitung.',
        'Treating two corners with the same z value as a calculation error.',
      ),
      why: t(
        'Kita terbiasa mencari satu jawaban. Padahal bila garis objektif sejajar dengan sebuah sisi, seluruh sisi itu optimal.',
        'We are used to looking for one answer. But when the objective line is parallel to an edge, that whole edge is optimal.',
      ),
      fix: t(
        'Bandingkan kemiringan garis objektif dengan kemiringan sisi daerah. Bila sama dan sisi itu berada di arah perbaikan, laporkan "banyak optimum" beserta ruasnya.',
        'Compare the objective line’s slope with the slopes of the region’s edges. If they match and that edge lies in the improving direction, report "multiple optima" together with the segment.',
      ),
    },
  ],
  challenges: [
    {
      id: 'e02-ch-optimum',
      kind: 'concept',
      difficulty: 'beginner',
      presetId: 'oracle-bounded',
      title: t('Titik sudut mana yang menang?', 'Which corner wins?'),
      scenario: t(
        'Koperasi membuat kaos (x) dan tote bag (y). Untung per kaos 3 dan per tote bag 2 (dalam puluhan ribu rupiah). Kapasitas jahit x + y ≤ 4, bahan kaos x ≤ 2, dan bahan tote bag y ≤ 3 (dalam lusin per hari).',
        'A cooperative makes T-shirts (x) and tote bags (y). The profit is 3 per T-shirt and 2 per tote bag (in tens of thousands of rupiah). Sewing capacity is x + y ≤ 4, T-shirt material x ≤ 2 and tote-bag material y ≤ 3 (in dozens per day).',
      ),
      prediction: t(
        'Di titik sudut mana keuntungan z = 3x + 2y paling besar, dan berapa nilainya?',
        'At which corner is the profit z = 3x + 2y largest, and what is its value?',
      ),
      mission: t(
        'Pilih setiap titik sudut daerah layak dan catat nilai z-nya, lalu evaluasi masalah dan pilih titik optimumnya.',
        'Select every corner of the feasible region and record its z value, then evaluate the problem and select the optimal corner.',
      ),
      hints: [
        t(
          'Daerah layaknya punya lima titik sudut. Dua di antaranya terletak pada garis x + y = 4.',
          'The feasible region has five corners. Two of them lie on the line x + y = 4.',
        ),
        t(
          'Hitung z di (2,2) dan (1,3). Mana yang lebih besar, dan mengapa koefisien x yang lebih besar penting?',
          'Compute z at (2,2) and at (1,3). Which is larger, and why does the larger x coefficient matter?',
        ),
        t(
          'Nilai di titik sudut: (0,0) → 0, (2,0) → 6, (2,2) → 10, (1,3) → 9, (0,3) → 6.',
          'Corner values: (0,0) → 0, (2,0) → 6, (2,2) → 10, (1,3) → 9, (0,3) → 6.',
        ),
      ],
      acceptance: t(
        'Masalah sudah dievaluasi sebagai optimum tunggal dan titik sudut yang dipilih adalah (2,2) dengan z = 10.',
        'The problem has been evaluated as a unique optimum and the selected corner is (2,2) with z = 10.',
      ),
      discussion: t(
        'Jawaban prediksi: (2,2) dengan z = 10. Banyak yang memilih (1,3) karena terlihat lebih jauh, tetapi nilainya hanya 9. Setiap kaos memberi untung lebih besar, jadi koperasi sebaiknya membuat kaos sebanyak bahan mengizinkan (2 lusin) lalu memakai sisa kapasitas jahit untuk tote bag (2 lusin). Kendala y ≤ 3 tidak aktif di optimum: masih ada sisa bahan tote bag 1 lusin. Hasil ini sama dengan solusi simpleks di modul E01.',
        'Prediction answer: (2,2) with z = 10. Many people pick (1,3) because it looks farther out, but its value is only 9. Each T-shirt earns more, so the cooperative should make as many T-shirts as the material allows (2 dozen) and use the remaining sewing capacity for tote bags (2 dozen). The constraint y ≤ 3 is not binding at the optimum: 1 dozen of tote-bag material is left over. This matches the simplex solution in module E01.',
      ),
    },
    {
      id: 'e02-ch-classify',
      kind: 'application',
      difficulty: 'intermediate',
      presetId: 'infeasible',
      title: t('Diagnosis dan perbaiki model yang mustahil', 'Diagnose and fix an impossible model'),
      scenario: t(
        'Seorang analis menulis dua target produksi: total produksi paling banyak 1 lusin (x + y ≤ 1) karena gudang kecil, dan total produksi paling sedikit 3 lusin (x + y ≥ 3) untuk memenuhi pesanan. Solver menolak menjawab.',
        'An analyst wrote two production targets: total output at most 1 dozen (x + y ≤ 1) because the warehouse is small, and total output at least 3 dozen (x + y ≥ 3) to fill orders. The solver refuses to answer.',
      ),
      mission: t(
        'Evaluasi preset ini dan tentukan klasifikasinya. Tunjukkan kendala mana yang bertentangan, lalu ubah tepat satu kendala agar daerah layak tidak lagi kosong dan evaluasi ulang.',
        'Evaluate this preset and determine its classification. Point out which constraints conflict, then change exactly one constraint so the feasible region is no longer empty, and evaluate again.',
      ),
      hints: [
        t(
          'Apakah daerah berwarna muncul di kanvas? Bila tidak, apa artinya untuk optimum?',
          'Does any shaded region appear on the canvas? If not, what does that mean for the optimum?',
        ),
        t(
          'Bandingkan x + y ≤ 1 dengan x + y ≥ 3. Adakah nilai x + y yang memenuhi keduanya?',
          'Compare x + y ≤ 1 with x + y ≥ 3. Is there any value of x + y that satisfies both?',
        ),
        t(
          'Longgarkan salah satunya, misalnya ubah x + y ≤ 1 menjadi x + y ≤ 4 (gudang diperbesar) atau ubah x + y ≥ 3 menjadi x + y ≥ 1 (pesanan dikurangi), lalu evaluasi lagi.',
          'Relax one of them, for example change x + y ≤ 1 to x + y ≤ 4 (a bigger warehouse) or change x + y ≥ 3 to x + y ≥ 1 (fewer orders), then evaluate again.',
        ),
      ],
      acceptance: t(
        'Evaluasi pertama berstatus tidak layak, lalu setelah tepat satu kendala diubah, evaluasi kedua tidak lagi berstatus tidak layak.',
        'The first evaluation reports infeasible, and after exactly one constraint is changed, the second evaluation no longer reports infeasible.',
      ),
      discussion: t(
        'Model ini tidak layak karena x + y tidak mungkin sekaligus ≤ 1 dan ≥ 3. Tidak ada jumlah iterasi atau solver yang lebih canggih yang bisa memperbaikinya; yang harus diubah adalah modelnya. Pilihan perbaikan adalah keputusan bisnis: memperbesar gudang atau mengurangi pesanan. Perhatikan juga bahwa setelah diperbaiki, hasilnya bisa berupa optimum tunggal, banyak optimum, atau bahkan tak berbatas, tergantung objektif dan kendala yang tersisa. Klasifikasi selalu dimulai dari pertanyaan "apakah daerahnya kosong?".',
        'This model is infeasible because x + y cannot be both ≤ 1 and ≥ 3. No number of iterations or smarter solver can fix it; the model itself must change. The fix is a business decision: enlarge the warehouse or reduce the orders. Also note that after the fix, the result could be a unique optimum, multiple optima or even unbounded, depending on the objective and remaining constraints. Classification always starts with the question "is the region empty?".',
      ),
    },
  ],
  quiz: [
    {
      id: 'e02-q1-corner-optimum',
      prompt: t(
        'Maksimumkan z = 3x + 2y dengan x + y ≤ 4, x ≤ 2, y ≤ 3, x, y ≥ 0. Di mana optimumnya?',
        'Maximize z = 3x + 2y subject to x + y ≤ 4, x ≤ 2, y ≤ 3, x, y ≥ 0. Where is the optimum?',
      ),
      options: [
        {
          id: 'a',
          text: t('(1,3) dengan z = 9.', '(1,3) with z = 9.'),
          feedback: t(
            '(1,3) memang titik sudut, tetapi (2,2) memberi nilai yang lebih besar.',
            '(1,3) is indeed a corner, but (2,2) gives a larger value.',
          ),
        },
        {
          id: 'b',
          text: t('(2,3) dengan z = 12.', '(2,3) with z = 12.'),
          feedback: t(
            '(2,3) melanggar x + y ≤ 4 karena 2 + 3 = 5, jadi titik itu tidak layak.',
            '(2,3) violates x + y ≤ 4 because 2 + 3 = 5, so it is not feasible.',
          ),
        },
        {
          id: 'c',
          text: t('(2,2) dengan z = 10.', '(2,2) with z = 10.'),
          feedback: t(
            'Benar. Ini nilai terbesar di antara kelima titik sudut.',
            'Correct. This is the largest value among the five corners.',
          ),
        },
        {
          id: 'd',
          text: t('(0,3) dengan z = 6.', '(0,3) with z = 6.'),
          feedback: t(
            '(0,3) tidak memakai x sama sekali, padahal x memberi untung per unit paling besar.',
            '(0,3) uses no x at all, even though x earns the most per unit.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Titik sudut: (0,0) → 0, (2,0) → 6, (2,2) → 10, (1,3) → 9, (0,3) → 6. Menurut teorema titik ekstrem, optimum berada di titik sudut, jadi z = 10 di (2,2). Kendala x + y ≤ 4 dan x ≤ 2 aktif di sana, sedangkan y ≤ 3 masih menyisakan 1.',
        'Corners: (0,0) → 0, (2,0) → 6, (2,2) → 10, (1,3) → 9, (0,3) → 6. By the extreme point theorem the optimum is at a corner, so z = 10 at (2,2). The constraints x + y ≤ 4 and x ≤ 2 are binding there, while y ≤ 3 still has 1 to spare.',
      ),
    },
    {
      id: 'e02-q2-multiple',
      prompt: t(
        'Pada daerah yang sama, objektif diganti menjadi maksimumkan z = 2x + 2y. Apa yang terjadi?',
        'On the same region, the objective changes to maximize z = 2x + 2y. What happens?',
      ),
      options: [
        {
          id: 'a',
          text: t('Masalahnya menjadi tidak layak.', 'The problem becomes infeasible.'),
          feedback: t(
            'Mengganti objektif tidak mengubah daerah layak sama sekali. Daerahnya tetap segi lima yang sama.',
            'Changing the objective does not change the feasible region at all. It is still the same pentagon.',
          ),
        },
        {
          id: 'b',
          text: t('Optimum tunggal di (2,2) dengan z = 10.', 'A unique optimum at (2,2) with z = 10.'),
          feedback: t(
            'Itu nilai untuk objektif lama. Dengan 2x + 2y, nilai di (2,2) adalah 8, dan (1,3) juga 8.',
            'That is the value for the old objective. With 2x + 2y, the value at (2,2) is 8, and (1,3) is also 8.',
          ),
        },
        {
          id: 'c',
          text: t('Objektif menjadi tak berbatas.', 'The objective becomes unbounded.'),
          feedback: t(
            'Daerah segi lima ini terbatas, jadi objektif linear apa pun pasti punya optimum berhingga di sana.',
            'This pentagon is bounded, so any linear objective must have a finite optimum on it.',
          ),
        },
        {
          id: 'd',
          text: t('Banyak optimum: z = 8 di seluruh ruas dari (2,2) ke (1,3).', 'Multiple optima: z = 8 along the whole segment from (2,2) to (1,3).'),
          feedback: t(
            'Tepat. Garis objektif sejajar dengan sisi x + y = 4, jadi seluruh sisi itu optimal.',
            'Exactly. The objective line is parallel to the edge x + y = 4, so that whole edge is optimal.',
          ),
        },
      ],
      correctOptionId: 'd',
      explanation: t(
        'Nilai di titik sudut menjadi 0, 4, 8, 8, 6. Garis 2x + 2y = 8 berimpit dengan x + y = 4, sehingga setiap titik di ruas (2,2)–(1,3), misalnya (1,5; 2,5), juga memberi z = 8. Ini kasus banyak optimum, bukan kesalahan hitung.',
        'The corner values become 0, 4, 8, 8, 6. The line 2x + 2y = 8 coincides with x + y = 4, so every point on the segment (2,2)–(1,3), such as (1.5, 2.5), also gives z = 8. This is the multiple-optima case, not a calculation error.',
      ),
    },
    {
      id: 'e02-q3-finite-on-unbounded',
      prompt: t(
        'Minimumkan z = 3x + 2y dengan x + y ≥ 2, x, y ≥ 0. Daerah layaknya tak berbatas. Apa kesimpulan yang benar?',
        'Minimize z = 3x + 2y subject to x + y ≥ 2, x, y ≥ 0. The feasible region is unbounded. What is the correct conclusion?',
      ),
      options: [
        {
          id: 'a',
          text: t('Objektif tak berbatas, karena daerahnya tak berbatas.', 'The objective is unbounded, because the region is unbounded.'),
          feedback: t(
            'Daerah memang terbuka, tetapi bergerak ke arah itu hanya menaikkan z. Untuk minimisasi, itu bukan perbaikan.',
            'The region is open, but moving that way only raises z. For minimization that is not an improvement.',
          ),
        },
        {
          id: 'b',
          text: t('Optimum berhingga z = 4 di (0, 2).', 'A finite optimum z = 4 at (0, 2).'),
          feedback: t(
            'Benar. Dari dua titik sudut, (0,2) memberi 4 dan (2,0) memberi 6, dan tidak ada arah yang menurunkan z lebih jauh.',
            'Correct. Of the two corners, (0,2) gives 4 and (2,0) gives 6, and no direction lowers z further.',
          ),
        },
        {
          id: 'c',
          text: t('Optimum di (0,0) dengan z = 0.', 'The optimum is at (0,0) with z = 0.'),
          feedback: t(
            '(0,0) melanggar x + y ≥ 2, jadi titik itu tidak layak.',
            '(0,0) violates x + y ≥ 2, so it is not feasible.',
          ),
        },
        {
          id: 'd',
          text: t('Optimum di (2,0) dengan z = 6.', 'The optimum is at (2,0) with z = 6.'),
          feedback: t(
            '(2,0) titik sudut yang sah, tetapi untuk minimisasi (0,2) lebih kecil karena koefisien y lebih kecil.',
            '(2,0) is a valid corner, but for minimization (0,2) is smaller because the y coefficient is smaller.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Titik sudut daerah ini hanya (2,0) dan (0,2), dengan z = 6 dan 4. Semua arah tak berbatas di daerah ini menambah x atau y, dan karena koefisien 3 dan 2 positif, z ikut naik. Jadi tidak ada arah yang memperbaiki minimisasi, dan optimumnya berhingga: z = 4 di (0, 2). Daerah tak berbatas tidak sama dengan objektif tak berbatas.',
        'This region’s only corners are (2,0) and (0,2), with z = 6 and 4. Every unbounded direction here adds to x or y, and since the coefficients 3 and 2 are positive, z goes up too. So no direction improves the minimization, and the optimum is finite: z = 4 at (0, 2). An unbounded region is not the same as an unbounded objective.',
      ),
    },
    {
      id: 'e02-q4-unbounded-direction',
      prompt: t(
        'Maksimumkan z = x + y dengan x − y ≤ 1, x, y ≥ 0. Mengapa simulator melaporkan "tak berbatas"?',
        'Maximize z = x + y subject to x − y ≤ 1, x, y ≥ 0. Why does the simulator report "unbounded"?',
      ),
      options: [
        {
          id: 'a',
          text: t('Karena tidak ada titik yang memenuhi semua kendala.', 'Because no point satisfies all constraints.'),
          feedback: t(
            'Itu definisi tidak layak. Di sini (0,0) dan (1,0) jelas layak.',
            'That is the definition of infeasible. Here (0,0) and (1,0) are clearly feasible.',
          ),
        },
        {
          id: 'b',
          text: t('Karena kanvas tidak cukup lebar untuk menampilkan optimum.', 'Because the canvas is not wide enough to show the optimum.'),
          feedback: t(
            'Ukuran kanvas hanya memotong gambar. Klasifikasi dihitung dari kendala, bukan dari layar.',
            'The canvas size only clips the drawing. The classification is computed from the constraints, not the screen.',
          ),
        },
        {
          id: 'c',
          text: t('Karena dua titik sudut memberi nilai z yang sama.', 'Because two corners give the same z value.'),
          feedback: t(
            'Itu tanda banyak optimum. Di sini nilai z terus naik tanpa batas, jadi tidak ada nilai terbaik.',
            'That signals multiple optima. Here z keeps rising without limit, so there is no best value.',
          ),
        },
        {
          id: 'd',
          text: t('Karena titik (1 + t, t) tetap layak untuk setiap t ≥ 0, dan z = 1 + 2t naik tanpa batas.', 'Because the point (1 + t, t) stays feasible for every t ≥ 0, and z = 1 + 2t grows without limit.'),
          feedback: t(
            'Tepat. Ada arah tak berbatas di dalam daerah layak yang terus memperbaiki objektif.',
            'Exactly. There is an unbounded direction inside the feasible region that keeps improving the objective.',
          ),
        },
      ],
      correctOptionId: 'd',
      explanation: t(
        'Sepanjang arah (1,1), selisih x − y tidak berubah, jadi kendala x − y ≤ 1 tetap terpenuhi, sementara x + y terus bertambah. Tidak ada nilai maksimum yang berhingga. Di model nyata, hasil seperti ini hampir selalu berarti ada kendala yang terlupa.',
        'Along the direction (1,1), the difference x − y does not change, so x − y ≤ 1 stays satisfied, while x + y keeps growing. There is no finite maximum. In a real model, a result like this almost always means a constraint was forgotten.',
      ),
    },
    {
      id: 'e02-q5-five-cases',
      prompt: t(
        'Kendala x + y ≤ 1 dan x + y ≥ 3 (dengan x, y ≥ 0) dipakai bersama. Klasifikasi apa yang tepat, apa pun fungsi objektifnya?',
        'The constraints x + y ≤ 1 and x + y ≥ 3 (with x, y ≥ 0) are used together. Which classification is correct, whatever the objective?',
      ),
      options: [
        {
          id: 'a',
          text: t('Tidak layak: daerah layak kosong.', 'Infeasible: the feasible region is empty.'),
          feedback: t(
            'Benar. Tidak ada nilai x + y yang sekaligus ≤ 1 dan ≥ 3.',
            'Correct. No value of x + y is both ≤ 1 and ≥ 3.',
          ),
        },
        {
          id: 'b',
          text: t('Tak berbatas, karena x + y ≥ 3 terbuka ke atas.', 'Unbounded, because x + y ≥ 3 opens upward.'),
          feedback: t(
            'Setengah bidang x + y ≥ 3 memang terbuka, tetapi irisannya dengan x + y ≤ 1 kosong.',
            'The half-plane x + y ≥ 3 is indeed open, but its intersection with x + y ≤ 1 is empty.',
          ),
        },
        {
          id: 'c',
          text: t('Optimum di (0,0), satu-satunya titik yang tersisa.', 'Optimum at (0,0), the only point left.'),
          feedback: t(
            '(0,0) memenuhi x + y ≤ 1 tetapi melanggar x + y ≥ 3.',
            '(0,0) satisfies x + y ≤ 1 but violates x + y ≥ 3.',
          ),
        },
        {
          id: 'd',
          text: t('Bergantung pada fungsi objektif.', 'It depends on the objective function.'),
          feedback: t(
            'Kelayakan hanya ditentukan oleh kendala. Bila daerahnya kosong, objektif apa pun tidak punya titik untuk dievaluasi.',
            'Feasibility is decided by the constraints alone. If the region is empty, no objective has any point to evaluate.',
          ),
        },
      ],
      correctOptionId: 'a',
      explanation: t(
        'Lima kasus LP dua variabel: optimum tunggal, banyak optimum, objektif tak berbatas, daerah tak berbatas dengan optimum berhingga, dan tidak layak. Kelayakan diperiksa lebih dulu dan hanya bergantung pada kendala. Di sini daerahnya kosong, jadi masalahnya tidak layak untuk objektif apa pun. Perbaikannya adalah mengubah model, misalnya melonggarkan salah satu kendala.',
        'The five cases of a two-variable LP: unique optimum, multiple optima, unbounded objective, unbounded region with a finite optimum, and infeasible. Feasibility is checked first and depends on the constraints alone. Here the region is empty, so the problem is infeasible for any objective. The fix is to change the model, for example by relaxing one constraint.',
      ),
    },
  ],
  glossary: [
    {
      id: 'feasible-region',
      term: t('Daerah layak', 'Feasible region'),
      definition: t(
        'Himpunan semua titik yang memenuhi semua kendala sekaligus. Pada LP selalu cembung, dan bisa terbatas, tak berbatas, atau kosong.',
        'The set of all points that satisfy every constraint at once. In LP it is always convex, and may be bounded, unbounded or empty.',
      ),
    },
    {
      id: 'corner-point',
      term: t('Titik sudut (titik ekstrem)', 'Corner point (extreme point)'),
      definition: t(
        'Titik daerah layak di perpotongan dua garis batas yang tidak terletak di tengah ruas antara dua titik layak lain.',
        'A point of the feasible region where two boundary lines meet, and which does not lie in the middle of a segment between two other feasible points.',
      ),
    },
    {
      id: 'objective-function',
      term: t('Fungsi objektif', 'Objective function'),
      definition: t(
        'Fungsi linear yang dimaksimumkan atau diminimumkan, misalnya z = 3x + 2y.',
        'The linear function to maximize or minimize, such as z = 3x + 2y.',
      ),
    },
    {
      id: 'infeasible',
      term: t('Tidak layak (infeasible)', 'Infeasible'),
      definition: t(
        'Masalah LP yang daerah layaknya kosong, sehingga tidak punya solusi sama sekali.',
        'An LP problem whose feasible region is empty, so it has no solution at all.',
      ),
    },
    {
      id: 'unbounded-lp',
      term: t('Tak berbatas (unbounded)', 'Unbounded'),
      definition: t(
        'Masalah LP yang objektifnya bisa terus diperbaiki tanpa batas di dalam daerah layak. Berbeda dengan daerah yang sekadar tak berbatas.',
        'An LP problem whose objective can be improved without limit inside the feasible region. Different from a region that is merely unbounded.',
      ),
    },
    {
      id: 'binding-constraint',
      term: t('Kendala aktif', 'Binding constraint'),
      definition: t(
        'Kendala yang terpenuhi tepat dengan tanda sama dengan di titik optimum. Di (2,2), x + y ≤ 4 dan x ≤ 2 aktif, sedangkan y ≤ 3 tidak.',
        'A constraint that holds with exact equality at the optimum. At (2,2), x + y ≤ 4 and x ≤ 2 are binding, while y ≤ 3 is not.',
      ),
    },
  ],
  sources: [
    {
      id: 'vanderbei-lp', title: 'Vanderbei, R. J., Linear Programming: Foundations and Extensions (ch. 1–2)',
      url: 'https://doi.org/10.1007/978-3-030-39415-8', version: '5th edition, Springer 2020', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'region = intersection of half-planes a_i*x + b_i*y (<= | >=) c_i, plus x >= 0, y >= 0',
    'if region is empty: return INFEASIBLE',
    'corners = feasible intersections of every pair of boundary lines',
    'if some unbounded direction d of region improves the objective: return UNBOUNDED',
    'best = optimum of objective over corners',
    'if more than one corner attains best: return MULTIPLE_OPTIMA(best, optimal edge)',
    'if region is unbounded: return UNBOUNDED_REGION_FINITE_OPTIMUM(best, corner)',
    'return UNIQUE_OPTIMUM(best, corner)',
  ],
  messages,
};
