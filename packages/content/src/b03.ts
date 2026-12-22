import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the B03 simulator may emit. The content test checks both locales for each. */
export const B03_MESSAGE_KEYS = [
  'b03.preset.singleInstance.title', 'b03.preset.singleInstance.desc',
  'b03.preset.multiInstance.title', 'b03.preset.multiInstance.desc',
  'b03.act.request', 'b03.act.release',
  'b03.exp.safe', 'b03.exp.cycleNoDeadlock', 'b03.exp.deadlockDetected',
  'b03.pred.cycleDeadlock',
  'b03.err.limitReason', 'b03.err.invalidTarget', 'b03.err.notHeld',
  'b03.grade.pass', 'b03.grade.fail',
] as const;

export type B03MessageKey = (typeof B03_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const B03_MESSAGE_PARAMS: Partial<Record<B03MessageKey, readonly string[]>> = {
  'b03.exp.safe': ['processId', 'resourceId'],
  'b03.exp.cycleNoDeadlock': ['processId', 'resourceId'],
  'b03.exp.deadlockDetected': ['processId', 'resourceId'],
};

const messages: Record<B03MessageKey, LocalizedText> = {
  'b03.preset.singleInstance.title': t('Dua proses, dua sumber daya tunggal', 'Two processes, two single resources'),
  'b03.preset.singleInstance.desc': t(
    'R1 dan R2 masing-masing hanya punya 1 instans. P1 memegang R1 dan sedang menunggu R2. P2 memegang R2. Belum ada deadlock, karena P2 tidak menunggu apa pun.',
    'R1 and R2 each have only 1 instance. P1 holds R1 and is waiting for R2. P2 holds R2. There is no deadlock yet, because P2 is not waiting for anything.',
  ),
  'b03.preset.multiInstance.title': t('Siklus tanpa deadlock', 'A cycle without deadlock'),
  'b03.preset.multiInstance.desc': t(
    'R1 punya 2 instans, R2 punya 1. P1 memegang satu R1 dan menunggu R2. P2 memegang R2 dan menunggu R1. P3 memegang satu R1 tanpa menunggu apa pun. Graf punya siklus P1 → R2 → P2 → R1 → P1, tetapi P3 masih bisa selesai.',
    'R1 has 2 instances, R2 has 1. P1 holds one R1 and waits for R2. P2 holds R2 and waits for R1. P3 holds one R1 and waits for nothing. The graph has the cycle P1 → R2 → P2 → R1 → P1, but P3 can still finish.',
  ),
  'b03.act.request': t('Minta sumber daya', 'Request resource'),
  'b03.act.release': t('Lepaskan sumber daya', 'Release resource'),
  'b03.exp.safe': t(
    '{processId} meminta atau melepas {resourceId}. Tidak ada siklus di graf, dan semua proses bisa selesai dalam suatu urutan. Sistem bebas deadlock.',
    '{processId} requested or released {resourceId}. There is no cycle in the graph, and every process can finish in some order. The system is deadlock-free.',
  ),
  'b03.exp.cycleNoDeadlock': t(
    '{processId} meminta atau melepas {resourceId}. Graf punya siklus, tetapi algoritma deteksi masih menemukan urutan selesai untuk semua proses. Dengan sumber daya berinstans banyak, siklus belum tentu deadlock.',
    '{processId} requested or released {resourceId}. The graph has a cycle, but the detection algorithm still finds a finishing order for every process. With multi-instance resources, a cycle is not necessarily a deadlock.',
  ),
  'b03.exp.deadlockDetected': t(
    '{processId} meminta atau melepas {resourceId}, dan sekarang ada proses yang tidak akan pernah bisa selesai: masing-masing menunggu sumber daya yang dipegang proses lain dalam kelompok itu. Ini deadlock.',
    '{processId} requested or released {resourceId}, and now some processes can never finish: each waits for a resource held by another process in that group. This is a deadlock.',
  ),
  'b03.pred.cycleDeadlock': t(
    'Sebelum melihat hasil: apakah permintaan ini akan membentuk siklus di graf, dan bila ya, apakah siklus itu berarti deadlock?',
    'Before seeing the result: will this request form a cycle in the graph, and if so, does that cycle mean deadlock?',
  ),
  'b03.err.limitReason': t(
    'Jumlah proses dan sumber daya dibatasi agar setiap panah di graf tetap terbaca.',
    'The number of processes and resources is capped so every arrow in the graph stays readable.',
  ),
  'b03.err.invalidTarget': t(
    'Proses atau sumber daya itu tidak ada dalam skenario ini.',
    'That process or resource does not exist in this scenario.',
  ),
  'b03.err.notHeld': t(
    'Proses itu tidak sedang memegang sumber daya tersebut, jadi tidak ada yang bisa dilepaskan.',
    'That process is not holding that resource, so there is nothing to release.',
  ),
  'b03.grade.pass': t(
    'Berhasil. Keadaan graf sesuai dengan target tantangan.',
    'Well done. The graph’s state matches the challenge target.',
  ),
  'b03.grade.fail': t(
    'Belum sesuai. Periksa siapa memegang apa, siapa menunggu apa, lalu jalankan algoritma deteksi di kepala Anda.',
    'Not yet. Check who holds what and who waits for what, then run the detection algorithm in your head.',
  ),
};

export const B03_CONTENT: ModuleContent = {
  moduleId: 'B03',
  contentVersion: 1,
  summary: t(
    'Deadlock terjadi ketika sekelompok proses saling menunggu sumber daya yang dipegang anggota lain sehingga tidak ada yang bisa lanjut. Modul ini memakai resource allocation graph dan algoritma deteksi untuk menunjukkan kapan siklus berarti deadlock dan kapan tidak.',
    'A deadlock happens when a group of processes each wait for a resource held by another member, so none can continue. This module uses a resource allocation graph and a detection algorithm to show when a cycle means deadlock and when it does not.',
  ),
  objectives: [
    t(
      'Membaca resource allocation graph: panah permintaan (proses → sumber daya) dan panah alokasi (sumber daya → proses).',
      'Read a resource allocation graph: request edges (process → resource) and assignment edges (resource → process).',
    ),
    t(
      'Menjelaskan mengapa siklus berarti deadlock bila setiap sumber daya hanya punya satu instans, tetapi belum tentu bila ada banyak instans.',
      'Explain why a cycle means deadlock when every resource has a single instance, but not necessarily when there are several instances.',
    ),
    t(
      'Menjalankan algoritma deteksi (Available, Allocation, Request) dan memecahkan deadlock dengan melepaskan sumber daya.',
      'Run the detection algorithm (Available, Allocation, Request) and break a deadlock by releasing a resource.',
    ),
  ],
  analogy: {
    text: t(
      'Bayangkan dua mahasiswa di perpustakaan. Ani memegang buku Kalkulus dan butuh buku Fisika untuk menyelesaikan tugasnya. Budi memegang buku Fisika dan butuh buku Kalkulus. Masing-masing menunggu yang lain mengembalikan buku lebih dulu, dan tidak ada yang mau melepas bukunya sebelum selesai. Keduanya menunggu selamanya.',
      'Picture two students in the library. Ani holds the Calculus book and needs the Physics book to finish her assignment. Budi holds the Physics book and needs the Calculus book. Each waits for the other to return a book first, and neither will give up their book before finishing. Both wait forever.',
    ),
    limits: t(
      'Analogi ini cocok untuk sumber daya berinstans tunggal. Bila perpustakaan punya dua salinan buku Kalkulus dan salinan kedua dipinjam mahasiswa ketiga yang akan segera mengembalikannya, siklus menunggu yang sama tidak lagi berarti macet selamanya. Manusia juga bisa berunding atau menyerah, sedangkan proses dalam model ini tidak pernah melepas sumber daya kecuali diminta secara eksplisit.',
      'The analogy fits single-instance resources. If the library has two copies of the Calculus book and the second copy is borrowed by a third student who will soon return it, the same waiting cycle no longer means stuck forever. People can also negotiate or give up, while processes in this model never release a resource unless explicitly told to.',
    ),
  },
  example: t(
    'Satu instans: P1 memegang R1 dan menunggu R2; P2 memegang R2 lalu meminta R1. Siklus P1 → R2 → P2 → R1 → P1 terbentuk, dan karena setiap sumber daya hanya satu, ini deadlock. Banyak instans: R1 = 2, R2 = 1; P1 memegang R1 dan menunggu R2, P2 memegang R2 dan menunggu R1, P3 memegang R1 tanpa menunggu. Siklus yang sama ada, tetapi Available = (R1: 0, R2: 0), P3 selesai lebih dulu sehingga Work = (1, 0), lalu P2 bisa selesai sehingga Work = (1, 1), lalu P1 selesai. Tidak ada deadlock.',
    'Single instance: P1 holds R1 and waits for R2; P2 holds R2 and then requests R1. The cycle P1 → R2 → P2 → R1 → P1 forms, and since each resource has only one instance, this is a deadlock. Multiple instances: R1 = 2, R2 = 1; P1 holds R1 and waits for R2, P2 holds R2 and waits for R1, P3 holds R1 and waits for nothing. The same cycle exists, but Available = (R1: 0, R2: 0), P3 finishes first so Work = (1, 0), then P2 can finish so Work = (1, 1), then P1 finishes. No deadlock.',
  ),
  modelLimits: [
    t(
      'Siklus pada graf berarti deadlock hanya bila setiap sumber daya punya satu instans. Dengan banyak instans, siklus adalah syarat perlu tetapi tidak cukup, sehingga simulator memakai algoritma deteksi berbasis matriks Available, Allocation, dan Request.',
      'A cycle in the graph means deadlock only when every resource has one instance. With several instances, a cycle is necessary but not sufficient, so the simulator uses a detection algorithm based on the Available, Allocation and Request matrices.',
    ),
    t(
      'Setiap permintaan meminta satu instans. Bila instans masih ada, permintaan langsung dipenuhi; bila tidak, proses menunggu. Saat sumber daya dilepas, instans diberikan ke proses menunggu pertama menurut urutan nama proses.',
      'Each request asks for one instance. If an instance is free, the request is granted at once; otherwise the process waits. When a resource is released, the instance goes to the first waiting process in process-name order.',
    ),
    t(
      'Algoritma deteksi menganggap proses yang tidak menunggu apa pun akan selesai dan melepas semua yang dipegangnya. Proses nyata bisa meminta sumber daya baru kapan saja.',
      'The detection algorithm assumes a process waiting for nothing will finish and release everything it holds. Real processes can request new resources at any time.',
    ),
    t(
      'Sistem operasi umumnya tidak mendeteksi deadlock antaraplikasi. Pencegahan di dunia nyata biasanya memakai urutan penguncian yang tetap, timeout, atau pendeteksi deadlock di basis data.',
      'Operating systems generally do not detect deadlocks between applications. Real-world prevention usually relies on a fixed lock order, timeouts or the deadlock detector inside a database.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'single-instance',
      title: t('Demo terpandu: satu permintaan yang mengunci semuanya', 'Guided demo: one request that locks everything'),
      body: t(
        'Keadaan awal: P1 memegang R1 dan menunggu R2. P2 memegang R2. Panahnya: R1 → P1 (alokasi), P1 → R2 (permintaan), R2 → P2 (alokasi). Belum ada siklus.\n\nSekarang P2 meminta R1. Sebelum melihat hasil, tebak apakah ini deadlock.\n\nR1 hanya punya 1 instans dan sedang dipegang P1, jadi P2 harus menunggu. Muncul panah P2 → R1, dan siklus lengkap terbentuk: P1 → R2 → P2 → R1 → P1. P1 menunggu P2 melepas R2, P2 menunggu P1 melepas R1. Karena setiap sumber daya hanya satu, tidak ada jalan keluar: deadlock.\n\nKeempat syarat Coffman terpenuhi: mutual exclusion (satu instans hanya untuk satu proses), hold and wait (memegang sambil menunggu), no preemption (tidak ada yang merebut), dan circular wait (siklus).',
        'Starting state: P1 holds R1 and waits for R2. P2 holds R2. The edges: R1 → P1 (assignment), P1 → R2 (request), R2 → P2 (assignment). No cycle yet.\n\nNow P2 requests R1. Before seeing the result, guess whether this is a deadlock.\n\nR1 has only 1 instance and P1 holds it, so P2 must wait. The edge P2 → R1 appears, and a full cycle forms: P1 → R2 → P2 → R1 → P1. P1 waits for P2 to release R2, and P2 waits for P1 to release R1. Since each resource has only one instance, there is no way out: deadlock.\n\nAll four Coffman conditions hold: mutual exclusion (one instance serves one process), hold and wait (holding while waiting), no preemption (nobody takes a resource away), and circular wait (the cycle).',
      ),
    },
    {
      id: 'cycle-not-deadlock',
      presetId: 'multi-instance-cycle',
      title: t('Siklus yang bukan deadlock', 'A cycle that is not a deadlock'),
      body: t(
        'Pada preset ini graf jelas punya siklus P1 → R2 → P2 → R1 → P1. Namun R1 punya 2 instans, dan instans kedua dipegang P3 yang tidak menunggu apa pun.\n\nJalankan algoritma deteksi dengan tangan:\n1. Available = (R1: 0, R2: 0), karena semua instans sedang dipegang.\n2. Cari proses yang permintaannya ≤ Available. P3 meminta (0, 0), jadi P3 bisa selesai. Ia melepas R1: Work = (1, 0).\n3. P2 meminta R1 = 1 ≤ 1, jadi P2 bisa selesai dan melepas yang dipegangnya, yaitu R2: Work = (1, 0) + (0, 1) = (1, 1).\n4. P1 meminta R2 = 1 ≤ 1, jadi P1 juga selesai.\n\nSemua proses selesai dalam urutan P3, P2, P1. Tidak ada deadlock walau siklus ada. Inilah sebabnya "ada siklus" tidak cukup sebagai bukti deadlock bila sumber daya punya banyak instans.',
        'In this preset the graph clearly has the cycle P1 → R2 → P2 → R1 → P1. But R1 has 2 instances, and the second one is held by P3, which waits for nothing.\n\nRun the detection algorithm by hand:\n1. Available = (R1: 0, R2: 0), since every instance is held.\n2. Find a process whose request ≤ Available. P3 requests (0, 0), so P3 can finish. It releases R1: Work = (1, 0).\n3. P2 requests R1 = 1 ≤ 1, so P2 can finish and release what it holds, namely R2: Work = (1, 0) + (0, 1) = (1, 1).\n4. P1 requests R2 = 1 ≤ 1, so P1 finishes too.\n\nEvery process finishes in the order P3, P2, P1. No deadlock even though a cycle exists. That is why "there is a cycle" is not enough to prove deadlock when resources have several instances.',
      ),
    },
    {
      id: 'breaking-deadlock',
      presetId: 'single-instance',
      title: t('Memecahkan dan mencegah deadlock', 'Breaking and preventing deadlock'),
      body: t(
        'Setelah deadlock terjadi, salah satu cara memulihkannya adalah memaksa sebuah proses melepas sumber dayanya (atau menghentikan proses itu). Di simulator, lepaskan R1 dari P1: R1 langsung diberikan ke P2 yang menunggu. P2 kini memegang R1 dan R2, bisa selesai, lalu melepas keduanya sehingga P1 mendapat R2.\n\nMencegah lebih murah daripada memulihkan. Cukup patahkan salah satu syarat Coffman. Cara yang paling sering dipakai adalah mematahkan circular wait dengan urutan penguncian tetap: semua proses selalu meminta R1 sebelum R2. Dengan aturan itu, P2 tidak mungkin memegang R2 sambil menunggu R1, sehingga siklus tidak bisa terbentuk.',
        'Once a deadlock has happened, one way to recover is to force a process to release its resources (or to terminate that process). In the simulator, release R1 from P1: R1 goes straight to the waiting P2. P2 now holds R1 and R2, can finish, and then releases both so P1 gets R2.\n\nPreventing is cheaper than recovering. It is enough to break one Coffman condition. The most common approach breaks circular wait with a fixed lock order: every process always requests R1 before R2. Under that rule, P2 can never hold R2 while waiting for R1, so the cycle cannot form.',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'cycle-always-deadlock',
      mistake: t(
        'Menyimpulkan deadlock hanya karena graf punya siklus.',
        'Concluding deadlock just because the graph has a cycle.',
      ),
      why: t(
        'Contoh pertama yang biasanya diajarkan memakai sumber daya berinstans tunggal, dan di sana siklus memang sama dengan deadlock.',
        'The first example usually taught uses single-instance resources, where a cycle really does equal deadlock.',
      ),
      fix: t(
        'Periksa jumlah instans. Bila ada sumber daya berinstans banyak, jalankan algoritma deteksi dan cari urutan selesai sebelum menyimpulkan.',
        'Check the instance counts. If any resource has several instances, run the detection algorithm and look for a finishing order before concluding.',
      ),
    },
    {
      id: 'confuse-edges',
      mistake: t(
        'Tertukar arah panah: menggambar permintaan sebagai sumber daya → proses.',
        'Mixing up edge directions: drawing a request as resource → process.',
      ),
      why: t(
        'Kedua jenis panah menghubungkan proses dan sumber daya yang sama, hanya arahnya yang berbeda.',
        'Both edge types connect the same process and resource; only the direction differs.',
      ),
      fix: t(
        'Ingat: panah dari proses berarti "saya menunggu ini", panah ke proses berarti "ini sedang saya pegang".',
        'Remember: an edge from a process means "I am waiting for this", an edge into a process means "I am holding this".',
      ),
    },
    {
      id: 'wait-for-release',
      mistake: t(
        'Berharap deadlock akan selesai sendiri bila ditunggu cukup lama.',
        'Expecting a deadlock to resolve itself if you wait long enough.',
      ),
      why: t(
        'Antrean biasa memang akhirnya bergerak, sehingga deadlock disangka hanya antrean yang lambat.',
        'An ordinary queue does eventually move, so a deadlock is mistaken for a slow queue.',
      ),
      fix: t(
        'Pada deadlock, setiap proses dalam siklus menunggu proses lain dalam siklus yang sama. Tanpa campur tangan dari luar (melepas, merebut, atau menghentikan proses), keadaan ini tidak pernah berubah.',
        'In a deadlock, every process in the cycle waits for another process in the same cycle. Without outside intervention (releasing, preempting or terminating a process), the state never changes.',
      ),
    },
  ],
  challenges: [
    {
      id: 'b03-ch-trigger-deadlock',
      kind: 'concept',
      difficulty: 'beginner',
      presetId: 'single-instance',
      title: t('Satu permintaan terlalu banyak', 'One request too many'),
      scenario: t(
        'Dua program praktikum berbagi printer (R1) dan scanner (R2), masing-masing hanya satu unit. Program P1 sudah memegang printer dan menunggu scanner. Program P2 memegang scanner dan ingin mencetak.',
        'Two lab programs share a printer (R1) and a scanner (R2), one unit each. Program P1 already holds the printer and is waiting for the scanner. Program P2 holds the scanner and wants to print.',
      ),
      prediction: t(
        'Bila P2 meminta printer (R1), apakah terjadi deadlock? Proses mana saja yang terjebak?',
        'If P2 requests the printer (R1), is there a deadlock? Which processes are stuck?',
      ),
      mission: t(
        'Buat keadaan deadlock yang melibatkan setidaknya dua proses dengan satu permintaan.',
        'Create a deadlock involving at least two processes with a single request.',
      ),
      hints: [
        t(
          'Siapa yang sedang memegang R1, dan berapa instans R1 yang ada?',
          'Who is holding R1 right now, and how many instances of R1 exist?',
        ),
        t(
          'Bila P2 menunggu sesuatu yang dipegang P1 sementara P1 menunggu sesuatu yang dipegang P2, siklus terbentuk.',
          'If P2 waits for something P1 holds while P1 waits for something P2 holds, a cycle forms.',
        ),
        t(
          'Pilih P2, lalu minta R1. Graf akan menunjukkan siklus P1 → R2 → P2 → R1 → P1.',
          'Choose P2, then request R1. The graph will show the cycle P1 → R2 → P2 → R1 → P1.',
        ),
      ],
      acceptance: t(
        'Algoritma deteksi melaporkan deadlock dengan setidaknya dua proses yang tidak bisa selesai.',
        'The detection algorithm reports a deadlock with at least two processes that cannot finish.',
      ),
      discussion: t(
        'Jawaban prediksi: ya, P1 dan P2 sama-sama terjebak. Karena printer dan scanner masing-masing hanya satu, siklus di graf langsung berarti deadlock. Keempat syarat Coffman terpenuhi. Dalam praktik, aturan "semua program meminta printer sebelum scanner" mencegah situasi ini, karena P2 tidak akan memegang scanner sambil menunggu printer.',
        'Prediction answer: yes, P1 and P2 are both stuck. Because there is only one printer and one scanner, the cycle in the graph immediately means deadlock. All four Coffman conditions hold. In practice, the rule "every program requests the printer before the scanner" prevents this, since P2 would never hold the scanner while waiting for the printer.',
      ),
    },
    {
      id: 'b03-ch-break-deadlock',
      kind: 'application',
      difficulty: 'intermediate',
      presetId: 'single-instance',
      title: t('Pulihkan sistem yang macet', 'Recover a stuck system'),
      scenario: t(
        'Setelah P2 meminta printer, kedua program praktikum macet. Asisten laboratorium boleh memaksa satu program melepas satu perangkat.',
        'After P2 requested the printer, both lab programs are stuck. The lab assistant may force one program to release one device.',
      ),
      mission: t(
        'Picu deadlock dengan P2 meminta R1 (bila belum), lalu lepaskan satu sumber daya sehingga semua proses bisa selesai.',
        'Trigger the deadlock by having P2 request R1 (if not done yet), then release one resource so that every process can finish.',
      ),
      hints: [
        t(
          'Untuk memutus siklus, cukup hilangkan satu panah alokasi di dalamnya.',
          'To break the cycle, it is enough to remove one assignment edge inside it.',
        ),
        t(
          'Saat sumber daya dilepas, simulator langsung memberikannya ke proses yang sedang menunggu sumber daya itu.',
          'When a resource is released, the simulator hands it straight to the process waiting for it.',
        ),
        t(
          'Lepaskan R1 dari P1 (atau R2 dari P2). Proses lain mendapat sumber daya itu, selesai, lalu melepas semuanya.',
          'Release R1 from P1 (or R2 from P2). The other process gets it, finishes, and then releases everything.',
        ),
      ],
      acceptance: t(
        'Tidak ada deadlock, dan algoritma deteksi menemukan urutan selesai yang memuat semua proses.',
        'There is no deadlock, and the detection algorithm finds a finishing order that includes every process.',
      ),
      discussion: t(
        'Melepas R1 dari P1 memberi R1 ke P2. P2 sekarang memegang R1 dan R2, tidak menunggu apa pun, sehingga bisa selesai dan melepas keduanya. P1 lalu mendapat R2 (dan bisa meminta R1 lagi). Di sistem nyata, "memaksa melepas" bisa berarti rollback transaksi atau menghentikan proses, dan pekerjaan proses itu bisa hilang. Itulah sebabnya pencegahan dengan urutan penguncian tetap lebih disukai daripada pemulihan.',
        'Releasing R1 from P1 gives R1 to P2. P2 now holds R1 and R2 and waits for nothing, so it can finish and release both. P1 then gets R2 (and can request R1 again). In a real system, "forcing a release" can mean rolling back a transaction or terminating a process, and that process’s work may be lost. That is why prevention with a fixed lock order is preferred over recovery.',
      ),
    },
  ],
  quiz: [
    {
      id: 'b03-q1-single-instance-cycle',
      prompt: t(
        'Semua sumber daya hanya punya satu instans, dan resource allocation graph memuat siklus. Apa kesimpulannya?',
        'Every resource has only one instance, and the resource allocation graph contains a cycle. What can you conclude?',
      ),
      options: [
        {
          id: 'a',
          text: t('Pasti deadlock.', 'There is definitely a deadlock.'),
          feedback: t(
            'Benar. Dengan satu instans per sumber daya, siklus adalah syarat perlu dan cukup.',
            'Correct. With one instance per resource, a cycle is both necessary and sufficient.',
          ),
        },
        {
          id: 'b',
          text: t('Mungkin deadlock; perlu algoritma deteksi.', 'Possibly a deadlock; the detection algorithm is needed.'),
          feedback: t(
            'Itu berlaku bila ada sumber daya berinstans banyak. Di sini setiap sumber daya hanya satu.',
            'That applies when some resource has several instances. Here every resource has just one.',
          ),
        },
        {
          id: 'c',
          text: t('Tidak deadlock, karena siklus bisa diputar balik.', 'No deadlock, because the cycle can be reversed.'),
          feedback: t(
            'Arah panah punya arti (menunggu vs memegang) dan tidak bisa dibalik begitu saja.',
            'Edge direction has meaning (waiting vs holding) and cannot simply be reversed.',
          ),
        },
        {
          id: 'd',
          text: t('Tidak bisa disimpulkan tanpa tahu urutan waktu permintaan.', 'Nothing can be concluded without the timing of the requests.'),
          feedback: t(
            'Graf saat ini sudah cukup. Urutan waktu menjelaskan bagaimana deadlock terjadi, bukan apakah ia ada.',
            'The current graph is enough. Timing explains how the deadlock happened, not whether it exists.',
          ),
        },
      ],
      correctOptionId: 'a',
      explanation: t(
        'Bila setiap sumber daya hanya satu, setiap proses dalam siklus menunggu satu-satunya instans yang dipegang proses berikutnya dalam siklus. Tidak ada instans lain yang bisa membebaskan mereka, jadi semuanya terjebak.',
        'When every resource has one instance, each process in the cycle waits for the only instance held by the next process in the cycle. No other instance can free them, so they are all stuck.',
      ),
    },
    {
      id: 'b03-q2-multi-instance',
      prompt: t(
        'R1 = 2 instans, R2 = 1. P1 memegang R1 dan menunggu R2; P2 memegang R2 dan menunggu R1; P3 memegang R1 tanpa menunggu. Apakah ada deadlock?',
        'R1 = 2 instances, R2 = 1. P1 holds R1 and waits for R2; P2 holds R2 and waits for R1; P3 holds R1 and waits for nothing. Is there a deadlock?',
      ),
      options: [
        {
          id: 'a',
          text: t('Ya, karena ada siklus P1 → R2 → P2 → R1 → P1.', 'Yes, because there is the cycle P1 → R2 → P2 → R1 → P1.'),
          feedback: t(
            'Siklusnya memang ada, tetapi R1 punya dua instans dan salah satunya akan dilepas P3.',
            'The cycle is there, but R1 has two instances and P3 will release one of them.',
          ),
        },
        {
          id: 'b',
          text: t('Ya, karena Available = (0, 0).', 'Yes, because Available = (0, 0).'),
          feedback: t(
            'Available nol bukan berarti deadlock. Yang penting apakah ada proses yang bisa selesai.',
            'Zero available does not mean deadlock. What matters is whether some process can finish.',
          ),
        },
        {
          id: 'c',
          text: t('Tidak. P3 selesai, lalu P2, lalu P1.', 'No. P3 finishes, then P2, then P1.'),
          feedback: t(
            'Benar. Algoritma deteksi menemukan urutan selesai untuk semua proses.',
            'Correct. The detection algorithm finds a finishing order for every process.',
          ),
        },
        {
          id: 'd',
          text: t('Tidak, karena P3 tidak termasuk dalam siklus sehingga graf tidak lengkap.', 'No, because P3 is not in the cycle, so the graph is incomplete.'),
          feedback: t(
            'Graf itu lengkap. Alasannya bukan kelengkapan graf, tetapi bahwa P3 bisa selesai dan melepas R1.',
            'The graph is complete. The reason is not completeness, but that P3 can finish and release R1.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Available = (0, 0). P3 tidak meminta apa pun, jadi ia selesai dan melepas R1: Work = (1, 0). P2 meminta R1 = 1 ≤ 1, jadi ia selesai dan Work menjadi (1, 1). P1 meminta R2 = 1 ≤ 1, jadi ia juga selesai. Dengan sumber daya berinstans banyak, siklus tidak cukup untuk menyimpulkan deadlock.',
        'Available = (0, 0). P3 requests nothing, so it finishes and releases R1: Work = (1, 0). P2 requests R1 = 1 ≤ 1, so it finishes and Work becomes (1, 1). P1 requests R2 = 1 ≤ 1, so it finishes too. With multi-instance resources, a cycle is not enough to conclude deadlock.',
      ),
    },
    {
      id: 'b03-q3-coffman',
      prompt: t(
        'Mana yang BUKAN salah satu dari empat syarat Coffman untuk deadlock?',
        'Which of these is NOT one of the four Coffman conditions for deadlock?',
      ),
      options: [
        {
          id: 'a',
          text: t('Hold and wait: memegang sumber daya sambil menunggu yang lain.', 'Hold and wait: holding a resource while waiting for another.'),
          feedback: t(
            'Ini salah satu syarat. Proses harus memegang sesuatu sambil menunggu.',
            'This is one of the conditions. A process must hold something while waiting.',
          ),
        },
        {
          id: 'b',
          text: t('Starvation: sebuah proses tidak pernah mendapat giliran CPU.', 'Starvation: a process never gets a turn on the CPU.'),
          feedback: t(
            'Benar, ini bukan syarat deadlock. Starvation adalah masalah penjadwalan yang berbeda.',
            'Correct, this is not a deadlock condition. Starvation is a different scheduling problem.',
          ),
        },
        {
          id: 'c',
          text: t('No preemption: sumber daya tidak bisa direbut paksa.', 'No preemption: resources cannot be taken away by force.'),
          feedback: t(
            'Ini salah satu syarat. Bila sumber daya bisa direbut, siklus bisa diputus.',
            'This is one of the conditions. If resources could be taken away, the cycle could be broken.',
          ),
        },
        {
          id: 'd',
          text: t('Circular wait: rantai proses yang saling menunggu membentuk siklus.', 'Circular wait: a chain of processes waiting on each other forms a cycle.'),
          feedback: t(
            'Ini salah satu syarat, dan paling sering dipatahkan dengan urutan penguncian tetap.',
            'This is one of the conditions, and it is the one most often broken with a fixed lock order.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Empat syarat Coffman adalah mutual exclusion, hold and wait, no preemption, dan circular wait. Keempatnya harus terpenuhi bersamaan agar deadlock terjadi. Starvation berbeda: proses bisa terus tertunda walau sistem secara keseluruhan tetap berjalan.',
        'The four Coffman conditions are mutual exclusion, hold and wait, no preemption and circular wait. All four must hold at once for a deadlock to occur. Starvation is different: a process can be postponed indefinitely while the system as a whole keeps running.',
      ),
    },
    {
      id: 'b03-q4-lock-order',
      prompt: t(
        'Dua thread sering mengunci kunci A dan B. Perubahan mana yang paling sederhana untuk mencegah deadlock di antara keduanya?',
        'Two threads often lock locks A and B. Which change is the simplest way to prevent a deadlock between them?',
      ),
      options: [
        {
          id: 'a',
          text: t('Menambah satu instans lagi untuk setiap kunci.', 'Adding one more instance of each lock.'),
          feedback: t(
            'Kunci (mutex) pada dasarnya hanya punya satu pemegang. Menggandakannya merusak tujuan kunci itu sendiri.',
            'A lock (mutex) by nature has a single holder. Duplicating it defeats the point of the lock.',
          ),
        },
        {
          id: 'b',
          text: t('Memeriksa deadlock setiap satu jam.', 'Checking for deadlock once an hour.'),
          feedback: t(
            'Itu deteksi, bukan pencegahan, dan selama satu jam sistem bisa macet.',
            'That is detection, not prevention, and the system could be stuck for an hour.',
          ),
        },
        {
          id: 'c',
          text: t('Mewajibkan semua thread selalu mengunci A sebelum B.', 'Requiring every thread to always lock A before B.'),
          feedback: t(
            'Benar. Urutan tetap mematahkan circular wait.',
            'Correct. A fixed order breaks circular wait.',
          ),
        },
        {
          id: 'd',
          text: t('Menjalankan thread dengan prioritas lebih tinggi.', 'Running the threads at a higher priority.'),
          feedback: t(
            'Prioritas mengubah urutan penjadwalan, tetapi tidak mencegah dua thread saling menunggu.',
            'Priority changes scheduling order, but does not stop two threads waiting on each other.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Deadlock A–B terjadi ketika thread 1 memegang A dan menunggu B, sementara thread 2 memegang B dan menunggu A. Bila semua thread wajib mengunci A lebih dulu, thread yang memegang B pasti sudah memegang A, sehingga siklus tidak mungkin terbentuk.',
        'An A–B deadlock happens when thread 1 holds A and waits for B while thread 2 holds B and waits for A. If every thread must lock A first, any thread holding B already holds A, so a cycle cannot form.',
      ),
    },
  ],
  glossary: [
    {
      id: 'deadlock',
      term: t('Deadlock', 'Deadlock'),
      definition: t(
        'Keadaan ketika sekelompok proses saling menunggu sumber daya yang dipegang anggota lain kelompok itu, sehingga tidak ada yang bisa lanjut.',
        'A state in which a group of processes each wait for a resource held by another member of the group, so none can proceed.',
      ),
    },
    {
      id: 'rag',
      term: t('Resource allocation graph', 'Resource allocation graph'),
      definition: t(
        'Graf berarah dengan panah proses → sumber daya untuk permintaan dan sumber daya → proses untuk alokasi.',
        'A directed graph with process → resource edges for requests and resource → process edges for assignments.',
      ),
    },
    {
      id: 'coffman-conditions',
      term: t('Syarat Coffman', 'Coffman conditions'),
      definition: t(
        'Empat syarat yang harus terpenuhi bersamaan agar deadlock terjadi: mutual exclusion, hold and wait, no preemption, circular wait.',
        'Four conditions that must hold together for a deadlock: mutual exclusion, hold and wait, no preemption, circular wait.',
      ),
    },
    {
      id: 'detection-algorithm',
      term: t('Algoritma deteksi deadlock', 'Deadlock detection algorithm'),
      definition: t(
        'Algoritma yang berulang kali mencari proses dengan Request ≤ Work, menganggapnya selesai, dan menambahkan Allocation-nya ke Work. Proses yang tersisa adalah yang deadlock.',
        'An algorithm that repeatedly finds a process with Request ≤ Work, treats it as finished and adds its Allocation to Work. The processes left over are the deadlocked ones.',
      ),
    },
  ],
  sources: [
    {
      id: 'coffman-1971', title: 'Coffman, Elphick & Shoshani (1971) System Deadlocks, ACM Computing Surveys 3(2):67–78',
      url: 'https://doi.org/10.1145/356586.356588', accessedOn: ACCESSED_ON,
    },
    {
      id: 'os-concepts-10', title: 'Silberschatz, Galvin & Gagne, Operating System Concepts (Ch. 8 Deadlocks)',
      url: 'https://www.os-book.com/OS10/', version: '10th edition, Wiley 2018', accessedOn: ACCESSED_ON,
    },
    {
      id: 'ostep', title: 'Arpaci-Dusseau & Arpaci-Dusseau, Operating Systems: Three Easy Pieces (Ch. 32 Common Concurrency Problems)',
      url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/', version: 'Version 1.10', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'Work <- Available; Finish[p] <- false for every p',
    'repeat:',
    '  find p with Finish[p] = false and Request[p] <= Work',
    '  if found: Work <- Work + Allocation[p]; Finish[p] <- true',
    'until no such p',
    'deadlocked <- every p with Finish[p] = false',
    'single instance per resource: cycle in graph <=> deadlock',
  ],
  messages,
};
