import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the E06 simulator may emit. The content test checks both locales for each. */
export const E06_MESSAGE_KEYS = [
  'e06.preset.balanced.title', 'e06.preset.balanced.desc',
  'e06.preset.unbalanced.title', 'e06.preset.unbalanced.desc',
  'e06.act.setSupply', 'e06.act.solve',
  'e06.exp.supplyUpdated', 'e06.exp.solved', 'e06.exp.solvedDummy',
  'e06.pred.initialVsOpt',
  'e06.err.invalidSupply', 'e06.err.limitReason',
  'e06.grade.pass', 'e06.grade.fail',
] as const;

export type E06MessageKey = (typeof E06_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const E06_MESSAGE_PARAMS: Partial<Record<E06MessageKey, readonly string[]>> = {
  'e06.exp.supplyUpdated': ['index', 'value'],
  'e06.exp.solved': ['method', 'cost'],
  'e06.exp.solvedDummy': ['method', 'cost'],
};

const messages: Record<E06MessageKey, LocalizedText> = {
  'e06.preset.balanced.title': t('Tiga gudang, empat kota (seimbang)', 'Three warehouses, four towns (balanced)'),
  'e06.preset.balanced.desc': t(
    'Pasokan S1 = 7, S2 = 9, S3 = 18; permintaan D1 = 5, D2 = 8, D3 = 7, D4 = 14. Total 34 = 34. Bandingkan biaya solusi awal dari Northwest Corner, Least Cost, dan VAM dengan optimum terbukti 743.',
    'Supply S1 = 7, S2 = 9, S3 = 18; demand D1 = 5, D2 = 8, D3 = 7, D4 = 14. Total 34 = 34. Compare the cost of the initial solutions from Northwest Corner, Least Cost and VAM with the proven optimum of 743.',
  ),
  'e06.preset.unbalanced.title': t('Pasokan berlebih: kolom dummy', 'Excess supply: a dummy column'),
  'e06.preset.unbalanced.desc': t(
    'Pasokan S3 naik menjadi 24, sehingga total pasokan 40 melebihi permintaan 34. Simulator menambah kolom dummy D5 = 6 dengan biaya 0 yang berarti "tidak dikirim".',
    'Supply at S3 rises to 24, so total supply 40 exceeds demand 34. The simulator adds a dummy column D5 = 6 with cost 0, meaning "not shipped".',
  ),
  'e06.act.setSupply': t('Ubah pasokan', 'Change supply'),
  'e06.act.solve': t('Hitung solusi awal', 'Compute an initial solution'),
  'e06.exp.supplyUpdated': t(
    'Pasokan S{index} diubah menjadi {value}. Solusi lama dihapus; hitung ulang untuk melihat apakah soalnya masih seimbang.',
    'Supply at S{index} is now {value}. The old solution is cleared; compute again to see whether the problem is still balanced.',
  ),
  'e06.exp.solved': t(
    'Metode {method} menghasilkan solusi awal layak dengan total biaya {cost}. Ini belum tentu optimum: optimalitas harus diuji dengan MODI atau stepping-stone.',
    'The {method} method produced a feasible initial solution with total cost {cost}. This is not necessarily optimal: optimality must be tested with MODI or stepping-stone.',
  ),
  'e06.exp.solvedDummy': t(
    'Soal tidak seimbang, jadi baris atau kolom dummy berbiaya 0 ditambahkan. Metode {method} menghasilkan solusi awal dengan total biaya {cost}. Unit di sel dummy berarti tidak benar-benar dikirim.',
    'The problem is unbalanced, so a dummy row or column with cost 0 is added. The {method} method produced an initial solution with total cost {cost}. Units in dummy cells are not actually shipped.',
  ),
  'e06.pred.initialVsOpt': t(
    'Sebelum menghitung: metode mana yang Anda duga memberi biaya terendah, dan apakah hasilnya sudah pasti optimum?',
    'Before computing: which method do you expect to give the lowest cost, and is its result guaranteed to be optimal?',
  ),
  'e06.err.invalidSupply': t(
    'Pasokan harus bilangan bulat positif dan nomor gudangnya harus ada di tabel.',
    'Supply must be a positive whole number and the warehouse number must exist in the table.',
  ),
  'e06.err.limitReason': t(
    'Ukuran tabel dibatasi (paling banyak 6 baris atau kolom) agar setiap sel dan alokasinya terbaca di layar.',
    'The table size is capped (at most 6 rows or columns) so every cell and its allocation is readable on screen.',
  ),
  'e06.grade.pass': t(
    'Berhasil. Metode dan total biaya sesuai misi, dan solusinya tetap ditandai sebagai solusi awal, bukan optimum terbukti.',
    'Well done. The method and total cost match the mission, and the solution is still labelled as an initial solution, not a proven optimum.',
  ),
  'e06.grade.fail': t(
    'Belum sesuai misi. Periksa metode yang dipilih dan data pasokan, lalu hitung solusi awal lagi.',
    'Not what the mission asks yet. Check the chosen method and the supply data, then compute the initial solution again.',
  ),
};

export const E06_CONTENT: ModuleContent = {
  moduleId: 'E06',
  contentVersion: 1,
  summary: t(
    'Masalah transportasi mencari cara mengirim barang dari beberapa sumber ke beberapa tujuan dengan biaya total terkecil. Modul ini membandingkan tiga metode solusi awal (Northwest Corner, Least Cost, dan Vogel’s Approximation Method), menunjukkan cara menyeimbangkan soal dengan dummy, dan menegaskan bahwa solusi awal belum tentu optimum.',
    'The transportation problem looks for the cheapest way to ship goods from several sources to several destinations. This module compares three initial-solution methods (Northwest Corner, Least Cost and Vogel’s Approximation Method), shows how to balance a problem with a dummy, and stresses that an initial solution is not necessarily optimal.',
  ),
  objectives: [
    t(
      'Menyusun solusi awal dengan Northwest Corner, Least Cost, dan VAM, lalu menghitung total biayanya.',
      'Build an initial solution with Northwest Corner, Least Cost and VAM, and compute its total cost.',
    ),
    t(
      'Menyeimbangkan soal yang pasokan dan permintaannya tidak sama dengan baris atau kolom dummy berbiaya 0.',
      'Balance a problem whose supply and demand differ by adding a dummy row or column with cost 0.',
    ),
    t(
      'Membedakan solusi awal layak dari optimum terbukti dan menyebut cara mengujinya (MODI atau stepping-stone).',
      'Tell a feasible initial solution apart from a proven optimum, and name how to test it (MODI or stepping-stone).',
    ),
  ],
  analogy: {
    text: t(
      'Bayangkan tiga dapur umum yang harus mengirim nasi kotak ke empat posko bencana. Setiap rute punya ongkos per kotak. Cara paling malas: isi tabel dari pojok kiri atas tanpa melihat ongkos (Northwest Corner). Cara lebih cermat: selalu pakai rute termurah yang masih tersisa (Least Cost). Cara paling hati-hati: dahulukan posko yang akan "paling rugi" bila rute termurahnya terlewat (VAM).',
      'Picture three community kitchens that must send boxed meals to four disaster posts. Each route has a cost per box. The laziest way: fill the table from the top-left corner without looking at costs (Northwest Corner). A more careful way: always use the cheapest route still open (Least Cost). The most cautious way: serve first the post that would "lose the most" if its cheapest route were missed (VAM).',
    ),
    limits: t(
      'Analogi ini tidak sempurna. Dapur sungguhan menghadapi waktu tempuh, kapasitas kendaraan, dan ongkos yang tidak sebanding dengan jumlah kotak (misalnya diskon atau biaya tetap per truk), sedangkan model ini menganggap ongkos per unit tetap dan linear. Posko yang "paling rugi" juga dinilai dari selisih ongkos saja, bukan dari urgensi kebutuhan. Dan tidak satu pun dari tiga cara ini menjamin rencana termurah; mereka hanya titik awal yang baik.',
      'This analogy is not perfect. Real kitchens face travel times, vehicle capacity and costs that are not proportional to the number of boxes (for example discounts or a fixed cost per truck), while this model assumes a fixed, linear cost per unit. The post that would "lose the most" is also judged by cost differences only, not by urgency of need. And none of the three ways guarantees the cheapest plan; they are only good starting points.',
    ),
  },
  example: t(
    'Data seimbang (34 = 34). Northwest Corner: S1D1 = 5, S1D2 = 2, S2D2 = 6, S2D3 = 3, S3D3 = 4, S3D4 = 14 → biaya 1015. Least Cost: mulai dari sel termurah S3D2 (8), lalu S1D4 (10), dan seterusnya → biaya 814. VAM: S1D1 = 5, S1D4 = 2, S2D3 = 7, S2D4 = 2, S3D2 = 8, S3D4 = 10 → biaya 779. Optimum terbukti lewat uji MODI: S1D1 = 5, S1D4 = 2, S2D2 = 2, S2D3 = 7, S3D2 = 6, S3D4 = 12 → biaya 743. Semua solusi mengisi 6 sel = m + n − 1.',
    'Balanced data (34 = 34). Northwest Corner: S1D1 = 5, S1D2 = 2, S2D2 = 6, S2D3 = 3, S3D3 = 4, S3D4 = 14 → cost 1015. Least Cost: start at the cheapest cell S3D2 (8), then S1D4 (10), and so on → cost 814. VAM: S1D1 = 5, S1D4 = 2, S2D3 = 7, S2D4 = 2, S3D2 = 8, S3D4 = 10 → cost 779. The optimum, proven by the MODI test: S1D1 = 5, S1D4 = 2, S2D2 = 2, S2D3 = 7, S3D2 = 6, S3D4 = 12 → cost 743. Every solution fills 6 cells = m + n − 1.',
  ),
  modelLimits: [
    t(
      'Northwest Corner, Least Cost, dan VAM menghasilkan solusi awal layak, bukan optimum terbukti. Simulator selalu menandai hasilnya sebagai solusi awal; uji MODI atau stepping-stone tidak dijalankan, dan optimum 743 untuk data contoh dihitung terpisah sebagai acuan.',
      'Northwest Corner, Least Cost and VAM produce feasible initial solutions, not proven optima. The simulator always labels its result as an initial solution; no MODI or stepping-stone test is run, and the optimum of 743 for the example data was computed separately as a reference.',
    ),
    t(
      'Aturan seri dinyatakan karena memengaruhi hasil: Least Cost memilih sel termurah pertama menurut urutan baris lalu kolom; VAM memilih penalti terbesar pertama, baris diperiksa sebelum kolom; penalti = selisih dua biaya terkecil, dan bila tinggal satu sel, penaltinya biaya sel itu.',
      'Tie-break rules are stated because they affect the result: Least Cost picks the first cheapest cell in row-then-column order; VAM picks the first largest penalty, checking rows before columns; penalty = the difference of the two smallest costs, and when only one cell is left, its cost.',
    ),
    t(
      'Ketidakseimbangan diatasi dengan dummy berbiaya 0. Pada skenario nyata, barang yang tidak dikirim bisa punya biaya simpan atau penalti; nilai itu harus dimasukkan ke sel dummy bila skenarionya menyebut.',
      'Imbalance is handled with a dummy at cost 0. In real scenarios, unshipped goods may carry storage costs or penalties; those values should go into the dummy cells when the scenario calls for it.',
    ),
    t(
      'Biaya dianggap linear per unit, tanpa kapasitas rute, biaya tetap, atau rute antara (transshipment). Solusi degeneratif (sel terisi kurang dari m + n − 1) perlu ditangani khusus saat uji optimalitas.',
      'Costs are assumed linear per unit, with no route capacities, fixed costs or intermediate stops (transshipment). Degenerate solutions (fewer than m + n − 1 filled cells) need special handling during optimality tests.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'balanced-oracle',
      title: t('Demo terpandu: 1015, lalu 779', 'Guided demo: 1015, then 779'),
      body: t(
        'Demo ini menghitung dua solusi awal untuk data yang sama.\n\n1. Sebelum menghitung, jawab pertanyaan prediksi. Lalu jalankan Northwest Corner: alokasi mulai dari S1D1 dan bergerak ke kanan atau ke bawah setiap kali pasokan atau permintaan habis. Biaya 1015. Metode ini tidak pernah melihat tabel biaya.\n2. Jalankan VAM. Penalti pertama terbesar ada di kolom D2 (30 − 8 = 22), jadi S3D2 diisi 8. Lalu D1 (penalti 21) → S1D1 = 5, dan seterusnya. Biaya 779.\n\nKeduanya layak (semua pasokan dan permintaan terpenuhi) dan mengisi 6 sel. Tetapi selisihnya 236. Optimum terbukti 743, jadi VAM pun masih 36 lebih mahal.',
        'This demo computes two initial solutions for the same data.\n\n1. Before computing, answer the prediction question. Then run Northwest Corner: allocation starts at S1D1 and moves right or down whenever a supply or demand runs out. Cost 1015. This method never looks at the cost table.\n2. Run VAM. The first largest penalty is in column D2 (30 − 8 = 22), so S3D2 gets 8. Then D1 (penalty 21) → S1D1 = 5, and so on. Cost 779.\n\nBoth are feasible (every supply and demand is met) and fill 6 cells. But they differ by 236. The proven optimum is 743, so even VAM is still 36 more expensive.',
      ),
    },
    {
      id: 'three-methods',
      presetId: 'balanced-oracle',
      title: t('Tiga metode solusi awal', 'Three initial-solution methods'),
      body: t(
        '- Northwest Corner (NWC): mulai di sel kiri atas, isi sebanyak mungkin (minimum dari sisa pasokan dan permintaan), lalu geser ke kanan bila permintaan habis atau ke bawah bila pasokan habis. Cepat, tetapi buta biaya.\n- Least Cost: pilih sel termurah yang barisnya dan kolomnya masih aktif, isi sebanyak mungkin, ulangi. Biasanya lebih baik dari NWC.\n- VAM: untuk setiap baris dan kolom aktif, hitung penalti = selisih dua biaya terkecil. Pilih baris/kolom dengan penalti terbesar, lalu isi sel termurahnya. Penalti besar berarti "bila sel termurah ini tidak dipakai sekarang, kita akan rugi banyak nanti".\n\nPada data contoh: NWC 1015, Least Cost 814, VAM 779. VAM sering paling dekat ke optimum, tetapi itu kecenderungan, bukan jaminan.',
        '- Northwest Corner (NWC): start at the top-left cell, fill as much as possible (the minimum of remaining supply and demand), then move right when the demand runs out or down when the supply runs out. Fast, but blind to cost.\n- Least Cost: pick the cheapest cell whose row and column are still active, fill as much as possible, repeat. Usually better than NWC.\n- VAM: for each active row and column, compute penalty = the difference of the two smallest costs. Pick the row/column with the largest penalty, then fill its cheapest cell. A large penalty means "if this cheapest cell is not used now, we will lose a lot later".\n\nOn the example data: NWC 1015, Least Cost 814, VAM 779. VAM is often closest to the optimum, but that is a tendency, not a guarantee.',
      ),
    },
    {
      id: 'dummy-balance',
      presetId: 'unbalanced-dummy',
      title: t('Menyeimbangkan dengan dummy', 'Balancing with a dummy'),
      body: t(
        'Metode di modul ini butuh total pasokan = total permintaan. Bila pasokan berlebih (40 > 34), tambah kolom tujuan dummy sebesar selisihnya (6) dengan biaya 0. Bila permintaan berlebih, tambah baris sumber dummy.\n\nPada preset tidak seimbang, NWC tetap memberi 1015: alokasinya sama dengan sebelumnya ditambah S3D5 = 6 di kolom dummy. Artinya 6 unit dari S3 tidak dikirim ke mana pun.\n\nHati-hati dengan Least Cost: sel dummy berbiaya 0 selalu terlihat paling murah, sehingga metode ini mengisinya lebih dulu. Pada data ini Least Cost menaruh 6 unit dummy di S1 dan biayanya naik menjadi 874, padahal S1 justru punya rute murah. Biaya 0 pada dummy itu asumsi; bila skenario menyebut biaya simpan, pakai nilai itu.',
        'The methods in this module need total supply = total demand. When supply is in excess (40 > 34), add a dummy destination column for the difference (6) with cost 0. When demand is in excess, add a dummy source row.\n\nIn the unbalanced preset, NWC still gives 1015: the allocation is the same as before plus S3D5 = 6 in the dummy column. That means 6 units from S3 are not shipped anywhere.\n\nBe careful with Least Cost: zero-cost dummy cells always look cheapest, so the method fills them first. On this data Least Cost puts the 6 dummy units at S1 and its cost rises to 874, even though S1 has cheap real routes. The cost of 0 on the dummy is an assumption; if the scenario names a storage cost, use that value.',
      ),
    },
    {
      id: 'optimality-test',
      presetId: 'balanced-oracle',
      title: t('Dari solusi awal ke optimum: MODI', 'From an initial solution to the optimum: MODI'),
      body: t(
        'Metode MODI (modified distribution) memeriksa apakah solusi awal bisa diperbaiki.\n\n1. Untuk setiap sel terisi, cari bilangan u (baris) dan v (kolom) dengan u_i + v_j = biaya sel itu.\n2. Untuk setiap sel kosong, hitung biaya tereduksi = biaya − u_i − v_j.\n3. Bila semua biaya tereduksi ≥ 0, solusinya optimal. Bila ada yang negatif, alihkan unit lewat sebuah lintasan tertutup dan ulangi.\n\nUntuk solusi 743 pada data contoh: u = (0, 32, 10), v = (19, −2, 8, 10). Semua biaya tereduksi sel kosong positif (misalnya S1D2 = 30 − 0 − (−2) = 32), jadi 743 adalah optimum, bahkan satu-satunya. Simulator ini tidak menjalankan MODI; ia hanya memberi solusi awal.',
        'The MODI (modified distribution) method checks whether an initial solution can be improved.\n\n1. For each filled cell, find numbers u (row) and v (column) with u_i + v_j = that cell’s cost.\n2. For each empty cell, compute the reduced cost = cost − u_i − v_j.\n3. If every reduced cost is ≥ 0, the solution is optimal. If one is negative, shift units along a closed path and repeat.\n\nFor the 743 solution on the example data: u = (0, 32, 10), v = (19, −2, 8, 10). Every empty cell’s reduced cost is positive (for example S1D2 = 30 − 0 − (−2) = 32), so 743 is the optimum, and the only one. This simulator does not run MODI; it only gives initial solutions.',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'initial-is-optimal',
      mistake: t(
        'Melaporkan hasil VAM sebagai biaya minimum.',
        'Reporting the VAM result as the minimum cost.',
      ),
      why: t(
        'VAM sering sangat dekat ke optimum, dan pada beberapa soal latihan bahkan tepat optimum.',
        'VAM is often very close to the optimum, and on some exercises it is exactly optimal.',
      ),
      fix: t(
        'Sebut "solusi awal" sampai diuji dengan MODI atau stepping-stone. Pada data contoh, VAM 779 sedangkan optimum 743.',
        'Call it an "initial solution" until it is tested with MODI or stepping-stone. On the example data, VAM gives 779 while the optimum is 743.',
      ),
    },
    {
      id: 'vam-penalty-wrong',
      mistake: t(
        'Menghitung penalti VAM sebagai selisih biaya terbesar dan terkecil.',
        'Computing a VAM penalty as the difference between the largest and smallest costs.',
      ),
      why: t(
        'Kata "selisih" terdengar seperti rentang nilai di baris itu.',
        'The word "difference" sounds like the range of values in that row.',
      ),
      fix: t(
        'Penalti = biaya terkecil kedua − biaya terkecil, di antara sel yang masih aktif. Untuk kolom D2 (30, 30, 8): 30 − 8 = 22.',
        'Penalty = second-smallest cost − smallest cost, among cells still active. For column D2 (30, 30, 8): 30 − 8 = 22.',
      ),
    },
    {
      id: 'forget-dummy',
      mistake: t(
        'Menjalankan metode pada soal tidak seimbang tanpa menambah dummy.',
        'Running a method on an unbalanced problem without adding a dummy.',
      ),
      why: t(
        'Langkah penyeimbangan mudah terlewat karena tabelnya terlihat lengkap.',
        'The balancing step is easy to skip because the table looks complete.',
      ),
      fix: t(
        'Jumlahkan pasokan dan permintaan lebih dulu. Bila berbeda, tambahkan baris atau kolom dummy sebesar selisihnya.',
        'Add up supply and demand first. If they differ, add a dummy row or column for the difference.',
      ),
    },
  ],
  challenges: [
    {
      id: 'e06-ch-vam',
      kind: 'concept',
      difficulty: 'intermediate',
      presetId: 'balanced-oracle',
      title: t('Hitung VAM dan bandingkan dengan optimum', 'Compute VAM and compare it with the optimum'),
      scenario: t(
        'Koperasi distribusi beras kampus punya tiga gudang dan empat kantin. Manajer melihat rencana pengiriman dari metode pojok kiri atas memakan biaya 1015 dan bertanya apakah ada cara lebih cerdas.',
        'The campus rice distribution cooperative has three warehouses and four canteens. The manager sees that the shipping plan from the top-left-corner method costs 1015 and asks whether there is a smarter way.',
      ),
      prediction: t(
        'Berapa penalti terbesar pada langkah VAM pertama, dan sel mana yang diisi? Apakah hasil VAM sama dengan optimum 743?',
        'What is the largest penalty in the first VAM step, and which cell is filled? Does the VAM result equal the optimum of 743?',
      ),
      mission: t(
        'Hitung solusi awal dengan VAM untuk data seimbang. Sebelum melihat hasilnya, hitung penalti langkah pertama dengan tangan.',
        'Compute the initial solution with VAM for the balanced data. Before looking at the result, work out the first step’s penalties by hand.',
      ),
      hints: [
        t(
          'Penalti setiap baris dan kolom = biaya terkecil kedua − biaya terkecil.',
          'Each row’s and column’s penalty = second-smallest cost − smallest cost.',
        ),
        t(
          'Kolom D2 berisi 30, 30, 8 → penalti 22. Itu yang terbesar; isi sel termurahnya, S3D2, sebanyak 8.',
          'Column D2 holds 30, 30, 8 → penalty 22. That is the largest; fill its cheapest cell, S3D2, with 8.',
        ),
        t(
          'Pilih metode VAM dan hitung. Totalnya 779, masih 36 di atas optimum 743.',
          'Pick the VAM method and compute. The total is 779, still 36 above the optimum of 743.',
        ),
      ],
      acceptance: t(
        'Metode yang dipakai adalah VAM dan total biayanya 779.',
        'The method used is VAM and the total cost is 779.',
      ),
      discussion: t(
        'Jawaban prediksi: penalti terbesar 22 di kolom D2, sel S3D2 diisi 8, dan tidak, VAM memberi 779, bukan 743. VAM menghemat 236 dibanding NWC, tetapi masih 36 (sekitar 4,8%) di atas optimum. Untuk sampai ke 743, uji MODI akan menemukan sel dengan biaya tereduksi negatif dan mengalihkan unit. Pelajarannya: heuristik yang bagus memberi titik awal yang bagus, bukan jawaban akhir.',
        'Prediction answer: the largest penalty is 22 in column D2, cell S3D2 gets 8, and no, VAM gives 779, not 743. VAM saves 236 compared with NWC, but is still 36 (about 4.8%) above the optimum. To reach 743, the MODI test would find a cell with a negative reduced cost and shift units. The lesson: a good heuristic gives a good starting point, not the final answer.',
      ),
    },
    {
      id: 'e06-ch-dummy',
      kind: 'application',
      difficulty: 'beginner',
      presetId: 'unbalanced-dummy',
      title: t('Tangani pasokan berlebih', 'Handle excess supply'),
      scenario: t(
        'Panen sedang bagus: gudang S3 kini punya 24 ton, sehingga total pasokan 40 ton sedangkan kantin hanya butuh 34 ton. Manajer ingin rencana awal yang jelas menunjukkan berapa ton yang tidak terkirim.',
        'The harvest is good: warehouse S3 now holds 24 tonnes, so total supply is 40 tonnes while the canteens only need 34. The manager wants an initial plan that clearly shows how many tonnes are not shipped.',
      ),
      mission: t(
        'Hitung solusi awal Northwest Corner untuk data tidak seimbang. Pastikan kolom dummy ditambahkan dan total biayanya 1015.',
        'Compute the Northwest Corner initial solution for the unbalanced data. Make sure a dummy column is added and the total cost is 1015.',
      ),
      hints: [
        t(
          'Jumlahkan pasokan (7 + 9 + 24) dan permintaan (5 + 8 + 7 + 14). Berapa selisihnya?',
          'Add up supply (7 + 9 + 24) and demand (5 + 8 + 7 + 14). What is the difference?',
        ),
        t(
          'Selisih 6 menjadi kolom dummy D5 berbiaya 0. Simulator menambahkannya otomatis.',
          'The difference of 6 becomes a dummy column D5 with cost 0. The simulator adds it automatically.',
        ),
        t(
          'Pilih Northwest Corner dan hitung. Alokasinya sama seperti data seimbang ditambah S3D5 = 6; biaya tetap 1015.',
          'Pick Northwest Corner and compute. The allocation matches the balanced data plus S3D5 = 6; the cost stays 1015.',
        ),
      ],
      acceptance: t(
        'Solusi memuat kolom dummy permintaan dan total biayanya 1015.',
        'The solution contains a dummy demand column and its total cost is 1015.',
      ),
      discussion: t(
        'Dummy membuat soal tidak seimbang bisa diselesaikan dengan metode yang sama. Pada NWC, biaya tidak berubah karena 6 ton dummy berakhir di sel berbiaya 0. Bandingkan dengan Least Cost pada data ini: ia mengisi dummy lebih dulu dari S1 dan biayanya naik menjadi 874. Di dunia nyata, 6 ton yang "tidak dikirim" mungkin butuh gudang; bila ada biaya simpan, sel dummy seharusnya memuat biaya itu, bukan 0.',
        'A dummy lets an unbalanced problem be solved with the same methods. With NWC the cost does not change, because the 6 dummy tonnes end up in zero-cost cells. Compare Least Cost on this data: it fills the dummy first from S1 and its cost rises to 874. In reality the 6 "unshipped" tonnes may need storage; if there is a storage cost, the dummy cells should hold that cost, not 0.',
      ),
    },
  ],
  quiz: [
    {
      id: 'e06-q1-nwc-first-cell',
      prompt: t(
        'Pada data seimbang (pasokan S1 = 7, permintaan D1 = 5), berapa unit yang diisi Northwest Corner di S1D1, dan ke mana langkah berikutnya?',
        'On the balanced data (supply S1 = 7, demand D1 = 5), how many units does Northwest Corner put in S1D1, and where does it go next?',
      ),
      options: [
        {
          id: 'a',
          text: t('7 unit, lalu turun ke S2D1', '7 units, then down to S2D1'),
          feedback: t(
            'D1 hanya butuh 5, jadi tidak bisa menerima 7.',
            'D1 only needs 5, so it cannot take 7.',
          ),
        },
        {
          id: 'b',
          text: t('5 unit, lalu turun ke S2D1', '5 units, then down to S2D1'),
          feedback: t(
            'Jumlahnya benar, tetapi yang habis adalah permintaan D1, jadi geser ke kanan.',
            'The amount is right, but it is D1’s demand that ran out, so move right.',
          ),
        },
        {
          id: 'c',
          text: t('5 unit, lalu ke kanan ke S1D2', '5 units, then right to S1D2'),
          feedback: t(
            'Tepat. min(7, 5) = 5; D1 terpenuhi, S1 masih punya 2.',
            'Exactly. min(7, 5) = 5; D1 is met, S1 still has 2.',
          ),
        },
        {
          id: 'd',
          text: t('Sel dengan biaya terkecil lebih dulu', 'The cheapest cell first'),
          feedback: t(
            'Itu Least Cost. Northwest Corner selalu mulai di pojok kiri atas tanpa melihat biaya.',
            'That is Least Cost. Northwest Corner always starts at the top-left corner without looking at costs.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'NWC mengisi min(sisa pasokan, sisa permintaan) = min(7, 5) = 5. Permintaan D1 habis, jadi bergerak ke kanan: S1D2 mendapat sisa 2 dari S1. Lalu turun ke S2D2, dan seterusnya, sampai total 1015.',
        'NWC fills min(remaining supply, remaining demand) = min(7, 5) = 5. D1’s demand is used up, so it moves right: S1D2 gets S1’s remaining 2. Then it goes down to S2D2, and so on, for a total of 1015.',
      ),
    },
    {
      id: 'e06-q2-vam-penalty',
      prompt: t(
        'Kolom D2 punya biaya 30 (S1), 30 (S2), dan 8 (S3). Berapa penalti VAM kolom itu?',
        'Column D2 has costs 30 (S1), 30 (S2) and 8 (S3). What is that column’s VAM penalty?',
      ),
      options: [
        {
          id: 'a',
          text: t('Penalti 0, karena dua biaya terbesar sama', 'Penalty 0, because the two largest costs are equal'),
          feedback: t(
            'Penalti memakai dua biaya terkecil, bukan dua terbesar.',
            'The penalty uses the two smallest costs, not the two largest.',
          ),
        },
        {
          id: 'b',
          text: t('Penalti 22', 'Penalty 22'),
          feedback: t(
            'Benar. Terkecil kedua 30 dikurangi terkecil 8.',
            'Correct. Second-smallest 30 minus smallest 8.',
          ),
        },
        {
          id: 'c',
          text: t('Penalti 8, biaya terkecilnya', 'Penalty 8, its smallest cost'),
          feedback: t(
            'Biaya sendiri hanya dipakai bila tinggal satu sel aktif di kolom itu.',
            'A cell’s own cost is only used when it is the last active cell in that column.',
          ),
        },
        {
          id: 'd',
          text: t('Penalti 68, jumlah semua biaya', 'Penalty 68, the sum of every cost'),
          feedback: t(
            'Penalti adalah selisih, bukan jumlah.',
            'A penalty is a difference, not a sum.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Penalti VAM = biaya terkecil kedua − biaya terkecil = 30 − 8 = 22. Itu penalti terbesar pada langkah pertama, sehingga sel termurah di D2, yaitu S3D2, diisi min(18, 8) = 8.',
        'VAM penalty = second-smallest cost − smallest cost = 30 − 8 = 22. That is the largest penalty in the first step, so D2’s cheapest cell, S3D2, gets min(18, 8) = 8.',
      ),
    },
    {
      id: 'e06-q3-initial-vs-optimum',
      prompt: t(
        'NWC memberi 1015, Least Cost 814, VAM 779. Pernyataan mana yang benar?',
        'NWC gives 1015, Least Cost 814, VAM 779. Which statement is true?',
      ),
      options: [
        {
          id: 'a',
          text: t('779 pasti biaya minimum karena paling kecil di antara ketiganya', '779 must be the minimum cost because it is the smallest of the three'),
          feedback: t(
            'Paling kecil di antara tiga solusi awal belum tentu paling kecil di antara semua solusi layak.',
            'Smallest of three initial solutions is not necessarily smallest of all feasible solutions.',
          ),
        },
        {
          id: 'b',
          text: t('Ketiganya tidak layak karena biayanya berbeda', 'All three are infeasible because their costs differ'),
          feedback: t(
            'Biaya berbeda tidak membuat solusi tidak layak; ketiganya memenuhi semua pasokan dan permintaan.',
            'Different costs do not make a solution infeasible; all three meet every supply and demand.',
          ),
        },
        {
          id: 'c',
          text: t('Ketiganya solusi awal layak; optimum harus diuji, dan di sini optimumnya 743', 'All three are feasible initial solutions; the optimum must be tested, and here it is 743'),
          feedback: t(
            'Tepat. MODI membuktikan 743 adalah optimum untuk data ini.',
            'Exactly. MODI proves 743 is the optimum for this data.',
          ),
        },
        {
          id: 'd',
          text: t('NWC selalu yang terburuk, jadi tidak boleh dipakai', 'NWC is always the worst, so it must never be used'),
          feedback: t(
            'NWC biasanya kurang baik, tetapi sah sebagai titik awal untuk MODI dan sangat cepat.',
            'NWC is usually weaker, but it is a valid, very fast starting point for MODI.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Ketiga metode menghasilkan solusi awal layak dengan 6 sel terisi (m + n − 1). Tidak satu pun menjamin optimum. Uji MODI dengan u = (0, 32, 10) dan v = (19, −2, 8, 10) menunjukkan semua biaya tereduksi positif untuk solusi 743, jadi itulah optimumnya.',
        'All three methods give feasible initial solutions with 6 filled cells (m + n − 1). None guarantees the optimum. The MODI test with u = (0, 32, 10) and v = (19, −2, 8, 10) shows every reduced cost is positive for the 743 solution, so that is the optimum.',
      ),
    },
    {
      id: 'e06-q4-dummy-size',
      prompt: t(
        'Pasokan total 40 dan permintaan total 34. Apa yang harus ditambahkan sebelum menjalankan metode transportasi?',
        'Total supply is 40 and total demand is 34. What must be added before running a transportation method?',
      ),
      options: [
        {
          id: 'a',
          text: t('Baris sumber dummy dengan pasokan 6', 'A dummy source row with supply 6'),
          feedback: t(
            'Baris dummy dipakai bila permintaan yang berlebih. Di sini pasokan yang berlebih.',
            'A dummy row is for excess demand. Here it is supply that is in excess.',
          ),
        },
        {
          id: 'b',
          text: t('Tidak ada; metode bisa berjalan langsung', 'Nothing; the method can run as is'),
          feedback: t(
            'Metode di modul ini mengandaikan soal seimbang; tanpa dummy, 6 unit tidak punya tempat.',
            'The methods here assume a balanced problem; without a dummy, 6 units have nowhere to go.',
          ),
        },
        {
          id: 'c',
          text: t('Kurangi pasokan gudang terbesar sebanyak 6', 'Cut the biggest warehouse’s supply by 6'),
          feedback: t(
            'Mengubah data aslinya menyembunyikan informasi; dummy justru mencatat unit yang tidak terkirim.',
            'Changing the original data hides information; a dummy records the unshipped units instead.',
          ),
        },
        {
          id: 'd',
          text: t('Kolom tujuan dummy dengan permintaan 6 dan biaya 0', 'A dummy destination column with demand 6 and cost 0'),
          feedback: t(
            'Benar. Unit di kolom dummy adalah unit yang tidak dikirim.',
            'Correct. Units in the dummy column are units that are not shipped.',
          ),
        },
      ],
      correctOptionId: 'd',
      explanation: t(
        'Pasokan berlebih 40 − 34 = 6 ditampung kolom dummy D5 = 6 dengan biaya 0 (atau biaya simpan bila skenario menyebutnya). Pada preset ini NWC memberi 1015 dengan S3D5 = 6.',
        'The excess supply of 40 − 34 = 6 goes into a dummy column D5 = 6 with cost 0 (or a storage cost if the scenario gives one). In this preset NWC gives 1015 with S3D5 = 6.',
      ),
    },
  ],
  glossary: [
    {
      id: 'transportation-problem',
      term: t('Masalah transportasi', 'Transportation problem'),
      definition: t(
        'Program linear khusus untuk mengirim barang dari m sumber ke n tujuan dengan biaya total minimum.',
        'A special linear program for shipping goods from m sources to n destinations at minimum total cost.',
      ),
    },
    {
      id: 'initial-feasible-solution',
      term: t('Solusi awal layak', 'Initial feasible solution'),
      definition: t(
        'Alokasi yang memenuhi semua pasokan dan permintaan, dipakai sebagai titik awal; belum tentu optimum.',
        'An allocation that meets every supply and demand, used as a starting point; not necessarily optimal.',
      ),
    },
    {
      id: 'vam',
      term: t('VAM (Vogel’s Approximation Method)', 'VAM (Vogel’s Approximation Method)'),
      definition: t(
        'Metode solusi awal yang mendahulukan baris/kolom dengan penalti (selisih dua biaya terkecil) terbesar.',
        'An initial-solution method that serves first the row/column with the largest penalty (difference of the two smallest costs).',
      ),
    },
    {
      id: 'dummy-row-column',
      term: t('Baris/kolom dummy', 'Dummy row/column'),
      definition: t(
        'Sumber atau tujuan fiktif berbiaya 0 (atau penalti) yang menyeimbangkan total pasokan dan permintaan.',
        'A fictional source or destination at cost 0 (or a penalty) that balances total supply and demand.',
      ),
    },
    {
      id: 'modi',
      term: t('MODI (modified distribution)', 'MODI (modified distribution)'),
      definition: t(
        'Uji optimalitas memakai potensial u dan v; solusi optimal bila semua biaya tereduksi sel kosong ≥ 0.',
        'An optimality test using potentials u and v; the solution is optimal when every empty cell’s reduced cost is ≥ 0.',
      ),
    },
  ],
  sources: [
    {
      id: 'hitchcock-1941', title: 'Hitchcock, F. L. (1941). The distribution of a product from several sources to numerous localities. J. Math. Phys. 20:224–230',
      url: 'https://doi.org/10.1002/sapm1941201224', version: '1941', accessedOn: ACCESSED_ON,
    },
    {
      id: 'vanderbei-transport', title: 'Vanderbei, R. J. Linear Programming: Foundations and Extensions, 5th ed. (network flow and transportation problems)',
      url: 'https://doi.org/10.1007/978-3-030-39415-8', version: '5th edition, Springer 2020', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'if sum(supply) != sum(demand): add a dummy row or column (cost 0) for the difference',
    'NWC: i = j = 0; while cells remain: q = min(s[i], d[j]); x[i][j] = q; move right if d[j] == 0 else down',
    'LeastCost: repeat: pick the cheapest active cell (row-then-column order on ties); allocate min(s, d)',
    'VAM: repeat: penalty = 2nd smallest - smallest cost per active row/column (1 cell left: its cost)',
    '     take the largest penalty (rows before columns on ties); allocate min(s, d) to its cheapest cell',
    'result = initial feasible solution; prove optimality separately (MODI / stepping-stone)',
  ],
  messages,
};
