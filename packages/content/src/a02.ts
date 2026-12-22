import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the A02 simulator may emit. The content test checks both locales for each. */
export const A02_MESSAGE_KEYS = [
  'a02.preset.weightedOracle.title', 'a02.preset.weightedOracle.desc',
  'a02.preset.deadEnd.title', 'a02.preset.deadEnd.desc',
  'a02.act.setAlgorithm', 'a02.act.toggleWall', 'a02.act.setWeight', 'a02.act.run',
  'a02.exp.config', 'a02.exp.gridEdited', 'a02.exp.found', 'a02.exp.unreachable',
  'a02.pred.stepsVsCost',
  'a02.err.limitReason', 'a02.err.negativeWeight', 'a02.err.cannotWallEndpoint',
  'a02.grade.pass', 'a02.grade.fail',
] as const;

export type A02MessageKey = (typeof A02_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const A02_MESSAGE_PARAMS: Partial<Record<A02MessageKey, readonly string[]>> = {
  'a02.exp.config': ['algorithm'],
  'a02.exp.gridEdited': ['cell'],
  'a02.exp.found': ['algorithm', 'steps', 'cost'],
  'a02.exp.unreachable': ['algorithm'],
};

const messages: Record<A02MessageKey, LocalizedText> = {
  'a02.preset.weightedOracle.title': t('Langkah sedikit vs biaya murah', 'Few steps vs low cost'),
  'a02.preset.weightedOracle.desc': t(
    'Grid 3×3, mulai S = (0,0), tujuan G = (0,2). Sel (0,1) berbobot 10, sel lain berbobot 1. Biaya jalur = jumlah bobot sel yang dimasuki (sel awal tidak dihitung).',
    '3×3 grid, start S = (0,0), goal G = (0,2). Cell (0,1) has weight 10, every other cell has weight 1. Path cost = sum of the weights of the cells entered (the start cell is not counted).',
  ),
  'a02.preset.deadEnd.title': t('Tujuan terkurung', 'Walled-in goal'),
  'a02.preset.deadEnd.desc': t(
    'Grid 3×3 yang sama, tetapi sel (0,1) dan (1,2) adalah tembok. Kedua tetangga G tertutup, jadi G tidak bisa dicapai dari S.',
    'The same 3×3 grid, but cells (0,1) and (1,2) are walls. Both neighbours of G are blocked, so G cannot be reached from S.',
  ),
  'a02.act.setAlgorithm': t('Pilih algoritma', 'Choose algorithm'),
  'a02.act.toggleWall': t('Pasang/lepas tembok', 'Toggle wall'),
  'a02.act.setWeight': t('Ubah bobot sel', 'Set cell weight'),
  'a02.act.run': t('Jalankan pencarian', 'Run search'),
  'a02.exp.config': t(
    'Algoritma diatur ke {algorithm}. Hasil sebelumnya dihapus. Jalankan lagi untuk melihat sel yang dijelajahi dan jalur yang dipilih.',
    'Algorithm set to {algorithm}. The previous result is cleared. Run again to see the explored cells and the chosen path.',
  ),
  'a02.exp.gridEdited': t(
    'Sel {cell} diubah. Grid berubah, jadi hasil lama tidak berlaku lagi dan pencarian perlu dijalankan ulang.',
    'Cell {cell} changed. The grid is different now, so the old result no longer holds and the search must run again.',
  ),
  'a02.exp.found': t(
    '{algorithm} menemukan jalur: {steps} langkah dengan biaya total {cost}. Langkah = jumlah perpindahan antarsel. Biaya = jumlah bobot sel yang dimasuki. Keduanya tidak selalu sejalan.',
    '{algorithm} found a path: {steps} steps with a total cost of {cost}. Steps = number of moves between cells. Cost = sum of the weights of the cells entered. The two do not always agree.',
  ),
  'a02.exp.unreachable': t(
    '{algorithm} sudah menjelajahi semua sel yang bisa dicapai dari S, tetapi G tidak termasuk. Tidak ada jalur. Sel yang diwarnai menunjukkan seberapa jauh pencarian berjalan sebelum menyerah.',
    '{algorithm} explored every cell reachable from S, but G was not among them. There is no path. The coloured cells show how far the search went before giving up.',
  ),
  'a02.pred.stepsVsCost': t(
    'Sebelum menjalankan: apakah jalur dengan langkah paling sedikit juga jalur dengan biaya paling murah? Tebak langkah dan biayanya.',
    'Before running: is the path with the fewest steps also the cheapest path? Guess its steps and cost.',
  ),
  'a02.err.limitReason': t(
    'Ukuran grid dan jumlah langkah dibatasi agar setiap sel yang dijelajahi tetap terlihat. Peta navigasi nyata punya jutaan simpul.',
    'Grid size and step count are capped so every explored cell stays visible. Real navigation maps have millions of nodes.',
  ),
  'a02.err.negativeWeight': t(
    'Bobot sel harus bilangan antara 1 dan 100. Bobot nol atau negatif ditolak, karena Dijkstra dan A* hanya menjamin jalur termurah bila semua bobot nonnegatif.',
    'A cell weight must be a number from 1 to 100. Zero or negative weights are rejected, because Dijkstra and A* only guarantee the cheapest path when every weight is non-negative.',
  ),
  'a02.err.cannotWallEndpoint': t(
    'Sel awal (S) dan sel tujuan (G) tidak boleh dijadikan tembok. Pilih sel lain.',
    'The start cell (S) and the goal cell (G) cannot become walls. Pick another cell.',
  ),
  'a02.grade.pass': t(
    'Berhasil. Hasil pencarian sesuai dengan yang diminta tantangan.',
    'Well done. The search result matches what the challenge asked for.',
  ),
  'a02.grade.fail': t(
    'Belum sesuai. Periksa algoritma yang dipilih, jalankan pencarian, lalu bandingkan langkah dan biaya dengan target.',
    'Not yet. Check the chosen algorithm, run the search, then compare the steps and cost with the target.',
  ),
};

export const A02_CONTENT: ModuleContent = {
  moduleId: 'A02',
  contentVersion: 1,
  summary: t(
    'Pencarian jalur mencari rute dari titik awal ke tujuan di sebuah grid. Modul ini membandingkan BFS, DFS, Dijkstra, dan A* pada grid kecil berbobot, supaya terlihat beda antara jalur dengan langkah paling sedikit dan jalur dengan biaya paling murah.',
    'Pathfinding looks for a route from a start to a goal on a grid. This module compares BFS, DFS, Dijkstra and A* on a small weighted grid, so you can see the difference between the path with the fewest steps and the path with the lowest cost.',
  ),
  objectives: [
    t(
      'Membedakan jumlah langkah dan biaya jalur, lalu menjelaskan mengapa BFS meminimalkan langkah sedangkan Dijkstra meminimalkan biaya.',
      'Tell path steps apart from path cost, and explain why BFS minimises steps while Dijkstra minimises cost.',
    ),
    t(
      'Menjelaskan kapan A* dijamin menemukan jalur termurah (heuristik admissible) dan apa akibatnya bila heuristik melebih-lebihkan jarak.',
      'Explain when A* is guaranteed to find the cheapest path (an admissible heuristic) and what happens when the heuristic overestimates the distance.',
    ),
    t(
      'Mengenali kasus tujuan tidak terjangkau dan membaca sel yang sudah dijelajahi sebagai bukti bahwa pencarian sudah tuntas.',
      'Recognise an unreachable goal and read the explored cells as evidence that the search was exhaustive.',
    ),
  ],
  analogy: {
    text: t(
      'Bayangkan Anda mencari jalan dari gerbang kampus ke perpustakaan. BFS seperti bertanya "gedung mana yang bisa dicapai dalam 1 belokan, lalu 2 belokan, dan seterusnya". Dijkstra seperti menghitung waktu tempuh sebenarnya, sehingga ia mau memutar lewat koridor beratap daripada menembus lapangan becek yang lambat. A* sama dengan Dijkstra, tetapi juga melirik papan petunjuk arah supaya tidak membuang waktu ke arah yang jelas menjauh.',
      'Picture finding your way from the campus gate to the library. BFS is like asking "which buildings can I reach in 1 turn, then 2 turns, and so on". Dijkstra is like counting the real travel time, so it will detour through a covered corridor rather than cross a slow, muddy field. A* does the same as Dijkstra but also glances at the direction signs so it does not waste time heading clearly away.',
    ),
    limits: t(
      'Analogi ini tidak sepenuhnya tepat. Di grid simulator, setiap sel punya bobot tetap dan hanya ada empat arah gerak, sedangkan jalan kampus punya belokan bebas dan waktu tempuh yang berubah-ubah. Papan petunjuk di dunia nyata bisa salah, sedangkan A* hanya dijamin optimal bila heuristiknya tidak pernah melebih-lebihkan sisa biaya. Orang juga bisa melihat seluruh peta sekaligus, sedangkan algoritma hanya tahu sel yang sudah ia jelajahi.',
      'The analogy is not exact. On the simulator grid every cell has a fixed weight and there are only four directions of movement, while campus paths allow free turns and travel times that change. Real signs can be wrong, while A* is only guaranteed optimal when its heuristic never overestimates the remaining cost. A person can also see the whole map at once, while the algorithm only knows the cells it has already explored.',
    ),
  },
  example: t(
    'Pada grid 3×3 dengan S = (0,0), G = (0,2), dan sel (0,1) berbobot 10: BFS memilih S→(0,1)→G, yaitu 2 langkah dengan biaya 10 + 1 = 11. Dijkstra memilih S→(1,0)→(1,1)→(1,2)→G, yaitu 4 langkah dengan biaya 4. A* dengan heuristik Manhattan (bobot 1) juga mendapat biaya 4. Bila heuristik dikali 10, A* tidak lagi admissible dan kembali memilih jalur berbiaya 11.',
    'On a 3×3 grid with S = (0,0), G = (0,2) and cell (0,1) weighted 10: BFS picks S→(0,1)→G, 2 steps with cost 10 + 1 = 11. Dijkstra picks S→(1,0)→(1,1)→(1,2)→G, 4 steps with cost 4. A* with the Manhattan heuristic (weight 1) also gets cost 4. When the heuristic is multiplied by 10, A* is no longer admissible and goes back to the cost-11 path.',
  ),
  modelLimits: [
    t(
      'Grid 4 arah (atas, kanan, bawah, kiri) dengan bobot per sel antara 1 dan 100. Gerak diagonal, any-angle, dan bobot yang berubah seiring waktu tidak dimodelkan.',
      'A 4-direction grid (up, right, down, left) with per-cell weights from 1 to 100. Diagonal moves, any-angle movement and weights that change over time are not modelled.',
    ),
    t(
      'Konvensi biaya: biaya = jumlah bobot sel yang dimasuki, sel awal tidak dihitung. Urutan tetangga tetap (atas, kanan, bawah, kiri) memengaruhi jalur DFS dan pilihan saat seri.',
      'Cost convention: cost = sum of the weights of the cells entered, the start cell is not counted. The fixed neighbour order (up, right, down, left) affects the DFS path and choices when costs tie.',
    ),
    t(
      'A* optimal hanya bila heuristik admissible, yaitu tidak pernah melebihi biaya sebenarnya ke tujuan. Simulator memakai jarak Manhattan dikali bobot heuristik. Bobot di atas 1 sengaja dibuat untuk menunjukkan heuristik yang tidak admissible.',
      'A* is optimal only when the heuristic is admissible, meaning it never exceeds the true cost to the goal. The simulator uses Manhattan distance times a heuristic weight. Weights above 1 are there on purpose to show an inadmissible heuristic.',
    ),
    t(
      'Navigasi nyata memakai graf jalan dengan jutaan simpul, praproses seperti contraction hierarchies, dan data lalu lintas. Antrean prioritas di simulator diurutkan ulang setiap langkah demi kejelasan, bukan demi kecepatan.',
      'Real navigation uses road graphs with millions of nodes, preprocessing such as contraction hierarchies, and traffic data. The simulator re-sorts its priority queue at every step for clarity, not for speed.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'weighted-oracle',
      title: t('Demo terpandu: dua jalur, dua juara', 'Guided demo: two paths, two winners'),
      body: t(
        'Preset ini punya satu sel mahal, (0,1) berbobot 10, tepat di antara S dan G.\n\n1. Pilih BFS lalu jalankan. BFS menyebar lapis demi lapis dan berhenti saat G pertama kali tercapai. Jalurnya S→(0,1)→G: 2 langkah, tetapi biayanya 10 + 1 = 11.\n2. Pilih Dijkstra lalu jalankan. Dijkstra selalu memperluas sel dengan biaya terkumpul paling kecil. Ia memutar lewat baris bawah: S→(1,0)→(1,1)→(1,2)→G. Jalurnya 4 langkah, tetapi biayanya hanya 4.\n\nPelajarannya: "terpendek" punya dua arti. BFS menang dalam jumlah langkah, Dijkstra menang dalam biaya. Pada grid tanpa bobot (semua bobot 1), keduanya memberi biaya yang sama.',
        'This preset has one expensive cell, (0,1) with weight 10, right between S and G.\n\n1. Choose BFS and run it. BFS spreads layer by layer and stops as soon as it first reaches G. Its path is S→(0,1)→G: 2 steps, but the cost is 10 + 1 = 11.\n2. Choose Dijkstra and run it. Dijkstra always expands the cell with the smallest accumulated cost. It detours along the lower row: S→(1,0)→(1,1)→(1,2)→G. The path is 4 steps, but the cost is only 4.\n\nThe lesson: "shortest" has two meanings. BFS wins on step count, Dijkstra wins on cost. On an unweighted grid (every weight 1), both give the same cost.',
      ),
    },
    {
      id: 'bfs-dfs',
      presetId: 'weighted-oracle',
      title: t('BFS dan DFS: antrean vs tumpukan', 'BFS and DFS: queue vs stack'),
      body: t(
        'BFS dan DFS sama-sama mengabaikan bobot. Bedanya hanya pada struktur data penampung sel yang menunggu diperiksa (frontier).\n\n- BFS memakai queue (FIFO). Sel yang ditemukan lebih dulu diperiksa lebih dulu, sehingga pencarian menyebar seperti riak air. Akibatnya jalur pertama yang menyentuh G pasti punya langkah paling sedikit.\n- DFS memakai stack (LIFO). Sel yang terakhir ditemukan diperiksa lebih dulu, sehingga pencarian menyusuri satu lorong sampai buntu baru mundur. DFS tetap menemukan G bila G terjangkau, tetapi jalurnya tidak dijamin terpendek, baik dalam langkah maupun biaya.\n\nCoba jalankan DFS pada preset ini dan bandingkan urutan sel yang dijelajahi dengan BFS.',
        'BFS and DFS both ignore weights. The only difference is the data structure holding the cells waiting to be examined (the frontier).\n\n- BFS uses a queue (FIFO). Cells found earlier are examined earlier, so the search spreads like ripples in water. As a result, the first path that touches G always has the fewest steps.\n- DFS uses a stack (LIFO). The cell found last is examined first, so the search follows one corridor to a dead end before backing up. DFS still finds G whenever G is reachable, but its path is not guaranteed to be shortest, in steps or in cost.\n\nTry running DFS on this preset and compare its order of explored cells with BFS.',
      ),
    },
    {
      id: 'dijkstra-astar',
      presetId: 'weighted-oracle',
      title: t('Dijkstra dan A*: biaya + perkiraan', 'Dijkstra and A*: cost + estimate'),
      body: t(
        'Dijkstra menyimpan g(n), yaitu biaya termurah yang sudah diketahui dari S ke sel n, dan selalu memperluas sel dengan g terkecil. Karena semua bobot nonnegatif, saat sebuah sel diambil dari antrean, biayanya sudah final.\n\nA* memakai f(n) = g(n) + h(n). h(n) adalah perkiraan sisa biaya ke G. Simulator memakai jarak Manhattan |Δbaris| + |Δkolom| dikali bobot heuristik. Dengan bobot 1, h tidak pernah melebihi biaya sebenarnya, karena setiap langkah berbiaya minimal 1. Heuristik seperti ini disebut admissible, dan A* dijamin menemukan biaya optimal (di sini 4) sambil biasanya menjelajahi lebih sedikit sel daripada Dijkstra.\n\nUbah bobot heuristik menjadi 10. Sekarang h melebih-lebihkan sisa biaya, A* terburu-buru ke arah G, dan kembali memilih jalur berbiaya 11. Lebih cepat tidak sama dengan benar.',
        'Dijkstra keeps g(n), the cheapest known cost from S to cell n, and always expands the cell with the smallest g. Because every weight is non-negative, once a cell is taken from the queue its cost is final.\n\nA* uses f(n) = g(n) + h(n). h(n) is an estimate of the remaining cost to G. The simulator uses Manhattan distance |Δrow| + |Δcol| times a heuristic weight. With weight 1, h never exceeds the real cost, because every step costs at least 1. Such a heuristic is called admissible, and A* is guaranteed to find the optimal cost (4 here) while usually exploring fewer cells than Dijkstra.\n\nChange the heuristic weight to 10. Now h overestimates the remaining cost, A* rushes towards G and goes back to the cost-11 path. Faster is not the same as correct.',
      ),
    },
    {
      id: 'unreachable',
      presetId: 'dead-end',
      title: t('Saat tujuan tidak terjangkau', 'When the goal is unreachable'),
      body: t(
        'Pada preset "Tujuan terkurung", tembok di (0,1) dan (1,2) menutup kedua tetangga G. Tidak ada urutan langkah 4 arah yang bisa masuk ke G.\n\nSemua algoritma di modul ini bersifat lengkap pada grid terbatas: bila jalur ada, mereka menemukannya; bila tidak ada, mereka berhenti setelah frontier kosong. Jalankan BFS dan lihat sel yang diwarnai: (0,0), (1,0), (1,1), (2,0), (2,1), (2,2). Itulah seluruh wilayah yang terhubung dengan S. Karena G tidak termasuk, laporan "tidak terjangkau" adalah jawaban yang benar, bukan kegagalan program.\n\nDalam kode nyata, kasus ini harus ditangani secara eksplisit, misalnya dengan mengembalikan null atau daftar kosong, bukan dengan perulangan tanpa akhir.',
        'In the "Walled-in goal" preset, walls at (0,1) and (1,2) close off both neighbours of G. No sequence of 4-direction moves can enter G.\n\nEvery algorithm in this module is complete on a finite grid: if a path exists they find it; if not, they stop once the frontier is empty. Run BFS and look at the coloured cells: (0,0), (1,0), (1,1), (2,0), (2,1), (2,2). That is the whole region connected to S. Since G is not in it, "unreachable" is the correct answer, not a program failure.\n\nIn real code this case must be handled explicitly, for example by returning null or an empty list, not by looping forever.',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'bfs-is-cheapest',
      mistake: t(
        'Menganggap BFS selalu menemukan jalur termurah.',
        'Assuming BFS always finds the cheapest path.',
      ),
      why: t(
        'Pada grid tanpa bobot, langkah paling sedikit memang sama dengan biaya termurah, sehingga kebiasaan ini terbawa ke grid berbobot.',
        'On an unweighted grid the fewest steps does equal the lowest cost, so the habit carries over to weighted grids.',
      ),
      fix: t(
        'Tanyakan dulu apa yang diminimalkan. Untuk biaya pada grid berbobot nonnegatif, pakai Dijkstra atau A* dengan heuristik admissible.',
        'First ask what is being minimised. For cost on a grid with non-negative weights, use Dijkstra or A* with an admissible heuristic.',
      ),
    },
    {
      id: 'astar-always-optimal',
      mistake: t(
        'Mengira A* selalu optimal apa pun heuristiknya.',
        'Thinking A* is always optimal, whatever the heuristic.',
      ),
      why: t(
        'A* sering diperkenalkan sebagai "Dijkstra yang lebih pintar", sehingga syarat heuristiknya terlupakan.',
        'A* is often introduced as "a smarter Dijkstra", so the condition on its heuristic gets forgotten.',
      ),
      fix: t(
        'Periksa bahwa h(n) tidak pernah melebihi biaya sebenarnya ke tujuan. Pada grid 4 arah dengan bobot minimal 1, jarak Manhattan × 1 memenuhi syarat ini, sedangkan Manhattan × 10 tidak.',
        'Check that h(n) never exceeds the true cost to the goal. On a 4-direction grid with minimum weight 1, Manhattan distance × 1 meets this condition, while Manhattan × 10 does not.',
      ),
    },
    {
      id: 'count-start-cell',
      mistake: t(
        'Ikut menjumlahkan bobot sel awal, atau menyamakan jumlah sel di jalur dengan jumlah langkah.',
        'Adding the start cell’s weight too, or equating the number of cells on the path with the number of steps.',
      ),
      why: t(
        'Jalur S→(0,1)→G berisi 3 sel, sehingga mudah terhitung 3 langkah atau biaya 1 + 10 + 1.',
        'The path S→(0,1)→G contains 3 cells, so it is easy to count 3 steps or a cost of 1 + 10 + 1.',
      ),
      fix: t(
        'Langkah = jumlah sel di jalur − 1. Biaya = jumlah bobot sel yang dimasuki, tanpa sel awal. Untuk S→(0,1)→G: 2 langkah, biaya 10 + 1 = 11.',
        'Steps = cells on the path − 1. Cost = sum of the weights of the cells entered, without the start. For S→(0,1)→G: 2 steps, cost 10 + 1 = 11.',
      ),
    },
  ],
  challenges: [
    {
      id: 'a02-ch-optimal-cost',
      kind: 'concept',
      difficulty: 'intermediate',
      presetId: 'weighted-oracle',
      title: t('Jalur termurah, bukan terpendek', 'Cheapest, not shortest'),
      scenario: t(
        'Seorang teman membuat fitur rute di aplikasi denah kampus. Ia memakai BFS dan berkata, "BFS sudah pasti memberi rute terbaik." Sel (0,1) adalah lapangan becek yang 10 kali lebih lambat dilewati.',
        'A friend is building a route feature for a campus map app. They use BFS and say, "BFS is guaranteed to give the best route." Cell (0,1) is a muddy field that is 10 times slower to cross.',
      ),
      prediction: t(
        'Berapa biaya jalur yang dipilih BFS, dan berapa biaya jalur termurah yang sebenarnya?',
        'What is the cost of the path BFS picks, and what is the cost of the truly cheapest path?',
      ),
      mission: t(
        'Temukan jalur dengan biaya total paling kecil dari S ke G. Pilih algoritma yang menjamin biaya optimal, jalankan, dan bandingkan dengan hasil BFS.',
        'Find the path with the smallest total cost from S to G. Choose an algorithm that guarantees the optimal cost, run it, and compare it with the BFS result.',
      ),
      hints: [
        t(
          'Jalankan BFS dulu dan catat langkah serta biayanya. Apakah BFS pernah melihat bobot sel?',
          'Run BFS first and note its steps and cost. Does BFS ever look at cell weights?',
        ),
        t(
          'Algoritma yang selalu memperluas sel dengan biaya terkumpul terkecil menjamin biaya optimal bila semua bobot nonnegatif.',
          'An algorithm that always expands the cell with the smallest accumulated cost guarantees the optimal cost when every weight is non-negative.',
        ),
        t(
          'Pilih Dijkstra, atau A* dengan bobot heuristik 1, lalu jalankan. Jalurnya memutar lewat baris bawah dengan biaya 4.',
          'Choose Dijkstra, or A* with heuristic weight 1, then run it. The path detours along the lower row with cost 4.',
        ),
      ],
      acceptance: t(
        'Pencarian terakhir dijalankan dengan Dijkstra atau A* berbobot heuristik 1, menemukan jalur, dan biaya totalnya 4.',
        'The last search was run with Dijkstra or with A* at heuristic weight 1, found a path, and its total cost is 4.',
      ),
      discussion: t(
        'Jawaban prediksi: BFS memilih jalur 2 langkah berbiaya 11, sedangkan jalur termurah berbiaya 4 dengan 4 langkah. Klaim teman Anda benar hanya untuk grid tanpa bobot. Begitu sel punya bobot berbeda, BFS tetap mengoptimalkan jumlah langkah, bukan biaya. A* dengan heuristik Manhattan × 1 juga mencapai 4 karena heuristiknya admissible. Bila bobot heuristik dinaikkan menjadi 10, A* kembali ke biaya 11: heuristik yang terlalu optimis soal jarak justru membuat hasil tidak optimal.',
        'Prediction answer: BFS picks the 2-step path costing 11, while the cheapest path costs 4 with 4 steps. Your friend’s claim is true only on an unweighted grid. Once cells have different weights, BFS still optimises step count, not cost. A* with the Manhattan × 1 heuristic also reaches 4 because its heuristic is admissible. If the heuristic weight is raised to 10, A* goes back to cost 11: a heuristic that overestimates the distance makes the result non-optimal.',
      ),
    },
    {
      id: 'a02-ch-dead-end',
      kind: 'application',
      difficulty: 'beginner',
      presetId: 'dead-end',
      title: t('Buktikan tujuan tak terjangkau', 'Prove the goal is unreachable'),
      scenario: t(
        'Robot pengantar dokumen di gedung jurusan harus mencapai ruang G. Dua pintu menuju G sedang ditutup (tembok di (0,1) dan (1,2)). Operator ingin tahu apakah robot akan berputar-putar selamanya atau melapor dengan jelas.',
        'A document-delivery robot in the department building must reach room G. Two doors to G are closed (walls at (0,1) and (1,2)). The operator wants to know whether the robot will wander forever or report clearly.',
      ),
      mission: t(
        'Jalankan pencarian pada preset ini dan tunjukkan bahwa algoritma berhenti dengan laporan "tidak terjangkau" setelah menjelajahi sel yang bisa dicapai.',
        'Run a search on this preset and show that the algorithm stops with an "unreachable" report after exploring the reachable cells.',
      ),
      hints: [
        t(
          'Lihat tetangga G. Ada berapa jalan masuk yang masih terbuka?',
          'Look at G’s neighbours. How many ways in are still open?',
        ),
        t(
          'Algoritma pencarian berhenti saat frontier kosong. Sel yang diwarnai adalah seluruh wilayah yang terhubung dengan S.',
          'A search algorithm stops when the frontier is empty. The coloured cells are the whole region connected to S.',
        ),
        t(
          'Tekan "Jalankan pencarian" dengan algoritma apa pun. Hasilnya tidak terjangkau, dengan 6 sel dijelajahi.',
          'Press "Run search" with any algorithm. The result is unreachable, with 6 cells explored.',
        ),
      ],
      acceptance: t(
        'Pencarian sudah dijalankan, hasilnya tidak menemukan jalur, dan setidaknya satu sel tercatat sebagai sudah dijelajahi.',
        'A search has been run, its result found no path, and at least one cell is recorded as explored.',
      ),
      discussion: t(
        'Sel yang terhubung dengan S hanyalah (0,0), (1,0), (1,1), (2,0), (2,1), dan (2,2). G tidak termasuk, jadi "tidak terjangkau" adalah jawaban yang benar dan pasti. Ini berlaku untuk BFS, DFS, Dijkstra, dan A*, karena semuanya lengkap pada grid terbatas. Pelajaran praktisnya: program harus menyiapkan jalur keluar untuk kasus ini, misalnya robot melapor ke operator, bukan terus mencoba.',
        'The cells connected to S are only (0,0), (1,0), (1,1), (2,0), (2,1) and (2,2). G is not among them, so "unreachable" is the correct and certain answer. This holds for BFS, DFS, Dijkstra and A*, because all of them are complete on a finite grid. The practical lesson: a program needs an exit path for this case, such as the robot reporting to the operator, instead of trying forever.',
      ),
    },
  ],
  quiz: [
    {
      id: 'a02-q1-bfs-cost',
      prompt: t(
        'Grid 3×3, S = (0,0), G = (0,2), sel (0,1) berbobot 10, sel lain berbobot 1. Berapa langkah dan biaya jalur yang dipilih BFS?',
        '3×3 grid, S = (0,0), G = (0,2), cell (0,1) weighs 10, every other cell weighs 1. How many steps and what cost does the BFS path have?',
      ),
      options: [
        {
          id: 'a',
          text: t('2 langkah, biaya 11.', '2 steps, cost 11.'),
          feedback: t(
            'Benar. BFS mengambil jalur S→(0,1)→G tanpa melihat bobot: 10 + 1 = 11.',
            'Correct. BFS takes S→(0,1)→G without looking at weights: 10 + 1 = 11.',
          ),
        },
        {
          id: 'b',
          text: t('4 langkah, biaya 4.', '4 steps, cost 4.'),
          feedback: t(
            'Itu jalur Dijkstra. BFS berhenti pada jalur dengan langkah paling sedikit.',
            'That is the Dijkstra path. BFS stops at the path with the fewest steps.',
          ),
        },
        {
          id: 'c',
          text: t('3 langkah, biaya 12.', '3 steps, cost 12.'),
          feedback: t(
            'Itu menghitung sel awal sebagai langkah dan sebagai biaya. Sel awal tidak dihitung.',
            'That counts the start cell as a step and as cost. The start cell is not counted.',
          ),
        },
        {
          id: 'd',
          text: t('2 langkah, biaya 2.', '2 steps, cost 2.'),
          feedback: t(
            'Langkahnya benar, tetapi sel (0,1) berbobot 10, jadi biayanya bukan 2.',
            'The step count is right, but cell (0,1) weighs 10, so the cost is not 2.',
          ),
        },
      ],
      correctOptionId: 'a',
      explanation: t(
        'BFS memperlakukan setiap perpindahan sama, sehingga ia menemukan jalur dengan langkah paling sedikit: S→(0,1)→G, 2 langkah. Biayanya 10 (masuk ke (0,1)) + 1 (masuk ke G) = 11. Jalur termurah sebenarnya berbiaya 4 dan butuh 4 langkah.',
        'BFS treats every move the same, so it finds the path with the fewest steps: S→(0,1)→G, 2 steps. Its cost is 10 (entering (0,1)) + 1 (entering G) = 11. The truly cheapest path costs 4 and takes 4 steps.',
      ),
    },
    {
      id: 'a02-q2-admissible',
      prompt: t(
        'Kapan A* dijamin menemukan jalur dengan biaya paling kecil?',
        'When is A* guaranteed to find the lowest-cost path?',
      ),
      options: [
        {
          id: 'a',
          text: t('Selalu, karena A* memakai heuristik.', 'Always, because A* uses a heuristic.'),
          feedback: t(
            'Heuristik justru bisa merusak optimalitas bila ia melebih-lebihkan sisa biaya.',
            'A heuristic can actually break optimality if it overestimates the remaining cost.',
          ),
        },
        {
          id: 'b',
          text: t('Bila heuristiknya tidak pernah melebihi biaya sebenarnya ke tujuan.', 'When its heuristic never exceeds the true cost to the goal.'),
          feedback: t(
            'Tepat. Heuristik seperti ini disebut admissible.',
            'Exactly. Such a heuristic is called admissible.',
          ),
        },
        {
          id: 'c',
          text: t('Bila grid tidak punya tembok.', 'When the grid has no walls.'),
          feedback: t(
            'Tembok tidak menentukan optimalitas A*. Syaratnya ada pada heuristik.',
            'Walls do not decide whether A* is optimal. The condition is on the heuristic.',
          ),
        },
        {
          id: 'd',
          text: t('Bila heuristiknya selalu lebih besar dari jarak sebenarnya.', 'When its heuristic is always larger than the real distance.'),
          feedback: t(
            'Itu kebalikannya. Heuristik yang terlalu besar membuat A* bisa memilih jalur mahal, seperti biaya 11 pada bobot heuristik 10.',
            'That is the opposite. An oversized heuristic lets A* pick an expensive path, like cost 11 at heuristic weight 10.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'A* mengurutkan sel berdasarkan f = g + h. Bila h tidak pernah melebih-lebihkan sisa biaya (admissible), A* tidak akan berhenti di tujuan lewat jalur mahal sebelum jalur yang lebih murah dipertimbangkan. Di modul ini, Manhattan × 1 admissible dan memberi biaya 4, sedangkan Manhattan × 10 tidak admissible dan memberi biaya 11.',
        'A* orders cells by f = g + h. If h never overestimates the remaining cost (admissible), A* cannot stop at the goal via an expensive path before a cheaper one is considered. In this module, Manhattan × 1 is admissible and gives cost 4, while Manhattan × 10 is not and gives cost 11.',
      ),
    },
    {
      id: 'a02-q3-negative-weight',
      prompt: t(
        'Mengapa simulator menolak bobot sel negatif?',
        'Why does the simulator reject negative cell weights?',
      ),
      options: [
        {
          id: 'a',
          text: t('Karena grid tidak bisa menggambar angka negatif.', 'Because the grid cannot draw negative numbers.'),
          feedback: t(
            'Masalahnya bukan tampilan, tetapi kebenaran algoritma.',
            'The issue is not display, it is the correctness of the algorithm.',
          ),
        },
        {
          id: 'b',
          text: t('Karena BFS akan menjadi lebih lambat.', 'Because BFS would become slower.'),
          feedback: t(
            'BFS tidak memakai bobot sama sekali, jadi bobot negatif tidak mengubah kecepatannya.',
            'BFS does not use weights at all, so negative weights do not change its speed.',
          ),
        },
        {
          id: 'c',
          text: t('Karena Dijkstra menganggap biaya sel yang sudah diambil dari antrean sudah final, dan bobot negatif bisa membuatnya lebih murah belakangan.', 'Because Dijkstra treats the cost of a cell taken from the queue as final, and a negative weight could make it cheaper later.'),
          feedback: t(
            'Benar. Untuk bobot negatif dibutuhkan algoritma lain, misalnya Bellman–Ford.',
            'Correct. Negative weights need a different algorithm, such as Bellman–Ford.',
          ),
        },
        {
          id: 'd',
          text: t('Karena jalur dengan biaya negatif selalu ilegal di dunia nyata.', 'Because negative-cost paths are always illegal in the real world.'),
          feedback: t(
            'Biaya negatif bisa bermakna di masalah lain, misalnya keuntungan. Alasannya adalah asumsi Dijkstra dan A*.',
            'Negative costs can make sense in other problems, such as profits. The reason is the assumption behind Dijkstra and A*.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Dijkstra bergantung pada sifat bahwa menambah langkah tidak pernah menurunkan biaya. Dengan bobot nonnegatif, sel yang diambil dengan g terkecil tidak mungkin dicapai lebih murah nanti. Bobot negatif mematahkan sifat ini. Karena itu simulator membatasi bobot pada 1–100, dan masalah berbobot negatif memakai algoritma seperti Bellman–Ford.',
        'Dijkstra relies on the property that adding steps never lowers the cost. With non-negative weights, a cell taken with the smallest g cannot be reached more cheaply later. Negative weights break that property. That is why the simulator limits weights to 1–100, and problems with negative weights use algorithms such as Bellman–Ford.',
      ),
    },
    {
      id: 'a02-q4-dead-end-report',
      prompt: t(
        'Pada preset dengan tembok di (0,1) dan (1,2), apa yang dilaporkan BFS?',
        'On the preset with walls at (0,1) and (1,2), what does BFS report?',
      ),
      options: [
        {
          id: 'a',
          text: t('Jalur lewat (1,1) dengan biaya 3.', 'A path through (1,1) with cost 3.'),
          feedback: t(
            'Dari (1,1) tidak ada jalan ke G, karena (1,2) adalah tembok.',
            'There is no way from (1,1) to G, because (1,2) is a wall.',
          ),
        },
        {
          id: 'b',
          text: t('Tidak terjangkau, setelah menjelajahi 6 sel yang terhubung dengan S.', 'Unreachable, after exploring the 6 cells connected to S.'),
          feedback: t(
            'Benar. Frontier habis tanpa pernah menyentuh G.',
            'Correct. The frontier ran out without ever touching G.',
          ),
        },
        {
          id: 'c',
          text: t('BFS berputar tanpa henti.', 'BFS loops forever.'),
          feedback: t(
            'BFS menandai sel yang sudah dikunjungi, jadi pada grid terbatas ia selalu berhenti.',
            'BFS marks visited cells, so on a finite grid it always stops.',
          ),
        },
        {
          id: 'd',
          text: t('Tidak terjangkau, tanpa menjelajahi satu sel pun.', 'Unreachable, without exploring a single cell.'),
          feedback: t(
            'BFS tidak bisa tahu G tertutup tanpa menjelajah. Ia membuktikannya dengan menjelajahi seluruh wilayah yang terhubung.',
            'BFS cannot know G is closed off without exploring. It proves it by exploring the whole connected region.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Tetangga G hanya (0,1) dan (1,2), dan keduanya tembok. BFS menjelajahi (0,0), (1,0), (1,1), (2,0), (2,1), (2,2), lalu frontier kosong. Karena G tidak pernah tercapai, laporan "tidak terjangkau" adalah hasil yang benar dari pencarian yang tuntas.',
        'G’s only neighbours are (0,1) and (1,2), and both are walls. BFS explores (0,0), (1,0), (1,1), (2,0), (2,1), (2,2), then the frontier is empty. Since G was never reached, "unreachable" is the correct result of an exhaustive search.',
      ),
    },
  ],
  glossary: [
    {
      id: 'frontier',
      term: t('Frontier', 'Frontier'),
      definition: t(
        'Kumpulan sel yang sudah ditemukan tetapi belum diperiksa. BFS menyimpannya dalam queue, DFS dalam stack, Dijkstra dan A* dalam antrean prioritas.',
        'The set of cells found but not yet examined. BFS keeps it in a queue, DFS in a stack, Dijkstra and A* in a priority queue.',
      ),
    },
    {
      id: 'path-cost',
      term: t('Biaya jalur', 'Path cost'),
      definition: t(
        'Jumlah bobot sel yang dimasuki sepanjang jalur, tanpa sel awal. Berbeda dari jumlah langkah.',
        'The sum of the weights of the cells entered along a path, without the start cell. Different from the step count.',
      ),
    },
    {
      id: 'heuristic',
      term: t('Heuristik h(n)', 'Heuristic h(n)'),
      definition: t(
        'Perkiraan sisa biaya dari sel n ke tujuan. A* menjumlahkannya dengan biaya yang sudah ditempuh: f(n) = g(n) + h(n).',
        'An estimate of the remaining cost from cell n to the goal. A* adds it to the cost so far: f(n) = g(n) + h(n).',
      ),
    },
    {
      id: 'admissible',
      term: t('Heuristik admissible', 'Admissible heuristic'),
      definition: t(
        'Heuristik yang tidak pernah melebihi biaya sebenarnya ke tujuan. Syarat agar A* dijamin optimal.',
        'A heuristic that never exceeds the true cost to the goal. The condition for A* to be guaranteed optimal.',
      ),
    },
    {
      id: 'manhattan-distance',
      term: t('Jarak Manhattan', 'Manhattan distance'),
      definition: t(
        '|Δbaris| + |Δkolom| antara dua sel. Pada grid 4 arah, ini jumlah langkah minimum bila tidak ada tembok.',
        '|Δrow| + |Δcol| between two cells. On a 4-direction grid it is the minimum number of steps when there are no walls.',
      ),
    },
  ],
  sources: [
    {
      id: 'dijkstra-1959', title: 'Dijkstra, E. W. (1959) A note on two problems in connexion with graphs, Numerische Mathematik 1:269–271',
      url: 'https://doi.org/10.1007/BF01386390', accessedOn: ACCESSED_ON,
    },
    {
      id: 'hart-nilsson-raphael-1968', title: 'Hart, Nilsson & Raphael (1968) A Formal Basis for the Heuristic Determination of Minimum Cost Paths, IEEE Trans. SSC 4(2):100–107',
      url: 'https://doi.org/10.1109/TSSC.1968.300136', accessedOn: ACCESSED_ON,
    },
    {
      id: 'clrs4', title: 'Cormen, Leiserson, Rivest & Stein, Introduction to Algorithms (Ch. 20 BFS/DFS, Ch. 22 Dijkstra)',
      url: 'https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/', version: '4th edition, MIT Press 2022', accessedOn: ACCESSED_ON,
    },
    {
      id: 'algs4', title: 'Sedgewick & Wayne, Algorithms (companion site, §4.1 and §4.4)',
      url: 'https://algs4.cs.princeton.edu/home/', version: '4th edition', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'frontier <- [S]; parent[S] <- none',
    'while frontier not empty:',
    '  cur <- take(frontier)   # BFS: oldest, DFS: newest, Dijkstra: min g, A*: min g + h',
    '  if cur = G: return path(cur)',
    '  for nb in neighbours(cur) (up, right, down, left), not wall:',
    '    g2 <- g[cur] + weight(nb)',
    '    if g2 < g[nb]: g[nb] <- g2; parent[nb] <- cur; add(frontier, nb)',
    'return unreachable',
  ],
  messages,
};
