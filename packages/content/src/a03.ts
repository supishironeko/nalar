import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the A03 simulator may emit. The content test checks both locales for each. */
export const A03_MESSAGE_KEYS = [
  'a03.preset.lifoVsFifo.title', 'a03.preset.lifoVsFifo.desc',
  'a03.preset.callUndo.title', 'a03.preset.callUndo.desc',
  'a03.preset.printQueue.title', 'a03.preset.printQueue.desc',
  'a03.act.push', 'a03.act.pop', 'a03.act.enqueue', 'a03.act.dequeue', 'a03.act.peek',
  'a03.exp.push', 'a03.exp.pop', 'a03.exp.popEmpty', 'a03.exp.enqueue', 'a03.exp.dequeue', 'a03.exp.dequeueEmpty',
  'a03.exp.peek',
  'a03.pred.firstOut',
  'a03.err.emptyValue', 'a03.err.full', 'a03.err.limitReason',
  'a03.grade.pass', 'a03.grade.fail',
] as const;

export type A03MessageKey = (typeof A03_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const A03_MESSAGE_PARAMS: Partial<Record<A03MessageKey, readonly string[]>> = {
  'a03.exp.push': ['value'],
  'a03.exp.pop': ['value'],
  'a03.exp.enqueue': ['value'],
  'a03.exp.dequeue': ['value'],
  'a03.exp.peek': ['value'],
};

const messages: Record<A03MessageKey, LocalizedText> = {
  'a03.preset.lifoVsFifo.title': t('LIFO berhadapan dengan FIFO', 'LIFO versus FIFO'),
  'a03.preset.lifoVsFifo.desc': t(
    'Stack dan queue kosong berdampingan. Masukkan nilai yang sama dengan urutan yang sama ke keduanya, lalu keluarkan semuanya dan bandingkan urutan keluarnya.',
    'An empty stack and an empty queue side by side. Put the same values into both in the same order, then take everything out and compare the order they leave in.',
  ),
  'a03.preset.callUndo.title': t('Riwayat undo editor', 'Editor undo history'),
  'a03.preset.callUndo.desc': t(
    'Stack berisi riwayat aksi di sebuah editor teks. Undo selalu membatalkan aksi terakhir, persis seperti pop pada stack. Pola yang sama dipakai call stack saat fungsi kembali.',
    'A stack holds the action history of a text editor. Undo always reverses the latest action, exactly like a pop. The call stack uses the same pattern when functions return.',
  ),
  'a03.preset.printQueue.title': t('Antrean printer lab', 'Lab printer queue'),
  'a03.preset.printQueue.desc': t(
    'Beberapa dokumen menunggu di antrean printer. Dokumen yang dikirim lebih dulu dicetak lebih dulu. Layani semuanya, lalu lihat apa yang terjadi bila dequeue dicoba pada antrean kosong.',
    'Several documents wait in the printer queue. The document sent first prints first. Serve them all, then see what happens when dequeue is tried on an empty queue.',
  ),
  'a03.act.push': t('Push (taruh di atas)', 'Push (put on top)'),
  'a03.act.pop': t('Pop (ambil dari atas)', 'Pop (take from top)'),
  'a03.act.enqueue': t('Enqueue (masuk di belakang)', 'Enqueue (join at the back)'),
  'a03.act.dequeue': t('Dequeue (keluar dari depan)', 'Dequeue (leave from the front)'),
  'a03.act.peek': t('Peek (lihat tanpa mengambil)', 'Peek (look without removing)'),
  'a03.exp.push': t(
    '{value} ditaruh di puncak stack. Ia menjadi elemen pertama yang akan keluar.',
    '{value} is placed on top of the stack. It is now the first element that will come out.',
  ),
  'a03.exp.pop': t(
    '{value} diambil dari puncak stack: elemen yang terakhir masuk keluar lebih dulu (LIFO).',
    '{value} is taken from the top of the stack: the last element in is the first out (LIFO).',
  ),
  'a03.exp.popEmpty': t(
    'Stack kosong, jadi tidak ada yang bisa di-pop (underflow). Stack tetap kosong dan tidak ada yang berubah.',
    'The stack is empty, so there is nothing to pop (underflow). The stack stays empty and nothing changes.',
  ),
  'a03.exp.enqueue': t(
    '{value} masuk di belakang antrean. Ia harus menunggu semua elemen di depannya keluar.',
    '{value} joins the back of the queue. It must wait for every element in front of it to leave.',
  ),
  'a03.exp.dequeue': t(
    '{value} keluar dari depan antrean: elemen yang pertama masuk keluar lebih dulu (FIFO).',
    '{value} leaves from the front of the queue: the first element in is the first out (FIFO).',
  ),
  'a03.exp.dequeueEmpty': t(
    'Antrean kosong, jadi tidak ada yang bisa di-dequeue (underflow). Antrean tetap kosong dan tidak ada yang berubah.',
    'The queue is empty, so there is nothing to dequeue (underflow). The queue stays empty and nothing changes.',
  ),
  'a03.exp.peek': t(
    'Elemen yang akan keluar berikutnya adalah {value}. Peek hanya melihat; ukuran struktur tidak berubah.',
    'The next element to come out is {value}. Peek only looks; the size of the structure does not change.',
  ),
  'a03.pred.firstOut': t(
    'Sebelum mengeluarkan elemen: nilai mana yang akan keluar lebih dulu dari stack, dan nilai mana dari queue?',
    'Before removing anything: which value will come out first from the stack, and which from the queue?',
  ),
  'a03.err.emptyValue': t(
    'Isi nilai terlebih dahulu. Nilai kosong tidak bisa dimasukkan, dan struktur tidak berubah.',
    'Enter a value first. An empty value cannot be inserted, and the structure is unchanged.',
  ),
  'a03.err.full': t(
    'Struktur sudah mencapai kapasitas tampilan. Keluarkan satu elemen dulu sebelum menambah yang baru. Isinya tidak berubah.',
    'The structure has reached its display capacity. Remove one element before adding a new one. Its contents are unchanged.',
  ),
  'a03.err.limitReason': t(
    'Kapasitas dibatasi agar semua elemen terlihat di layar. Stack dan queue nyata biasanya memperbesar diri otomatis.',
    'Capacity is capped so every element fits on screen. Real stacks and queues usually grow automatically.',
  ),
  'a03.grade.pass': t(
    'Berhasil. Urutan keluar sesuai aturan struktur, dan tidak ada operasi pada struktur kosong yang mengubah isinya.',
    'Well done. Elements left in the order the structure dictates, and no operation on an empty structure changed its contents.',
  ),
  'a03.grade.fail': t(
    'Urutan atau isi akhirnya belum sesuai misi. Ingat: stack mengeluarkan yang terakhir masuk, queue mengeluarkan yang pertama masuk. Ulangi dari preset bila perlu.',
    'The order or the final contents do not match the mission yet. Remember: a stack releases the last one in, a queue releases the first one in. Restart from the preset if needed.',
  ),
};

export const A03_CONTENT: ModuleContent = {
  moduleId: 'A03',
  contentVersion: 1,
  summary: t(
    'Stack dan queue adalah dua struktur data yang hanya mengizinkan akses di ujung tertentu. Stack mengeluarkan elemen yang terakhir masuk (LIFO), queue mengeluarkan elemen yang pertama masuk (FIFO). Anda akan mencoba push, pop, enqueue, dequeue, dan peek, termasuk apa yang terjadi saat struktur kosong.',
    'Stacks and queues are two data structures that allow access only at certain ends. A stack releases the element that went in last (LIFO); a queue releases the one that went in first (FIFO). You will try push, pop, enqueue, dequeue and peek, including what happens when the structure is empty.',
  ),
  objectives: [
    t(
      'Memprediksi urutan keluar elemen dari stack (LIFO) dan queue (FIFO) setelah serangkaian operasi.',
      'Predict the order in which elements leave a stack (LIFO) and a queue (FIFO) after a sequence of operations.',
    ),
    t(
      'Menjelaskan perilaku pop, dequeue, dan peek pada struktur kosong, serta memeriksa kondisi kosong sebelum mengambil elemen.',
      'Explain how pop, dequeue and peek behave on an empty structure, and check for emptiness before removing an element.',
    ),
    t(
      'Memilih stack atau queue untuk masalah nyata seperti undo, call stack, antrean printer, dan penelusuran BFS.',
      'Choose a stack or a queue for real problems such as undo, the call stack, a printer queue and BFS traversal.',
    ),
  ],
  analogy: {
    text: t(
      'Stack seperti tumpukan piring di kantin: piring yang terakhir ditaruh di atas adalah yang pertama diambil. Queue seperti antrean di loket pembayaran UKT: orang yang datang lebih dulu dilayani lebih dulu, dan pendatang baru berdiri di belakang.',
      'A stack is like a pile of plates in a canteen: the plate placed on top last is the first one taken. A queue is like the line at a tuition payment counter: whoever arrives first is served first, and newcomers stand at the back.',
    ),
    limits: t(
      'Analogi ini tidak sempurna. Di dunia nyata orang bisa menyerobot antrean atau mengambil piring dari tengah, sedangkan stack dan queue murni hanya mengizinkan akses di ujungnya. Tumpukan piring juga punya batas tinggi fisik, sedangkan struktur di program biasanya bisa membesar (dengan biaya penyalinan sesekali). Peek tidak punya padanan yang rapi: melihat piring teratas tanpa mengangkatnya memang mungkin, tetapi melihat orang terdepan tidak membuatnya dilayani.',
      'The analogy is not perfect. In real life people can cut in line or pull a plate from the middle, while pure stacks and queues allow access only at their ends. A plate pile also has a physical height limit, while structures in programs can usually grow (with an occasional copying cost). Peek has no neat match: you can look at the top plate without lifting it, but looking at the person at the front does not serve them.',
    ),
  },
  example: t(
    'Mulai dari stack dan queue kosong. Stack: push A, push B, lalu pop menghasilkan B, karena B masuk terakhir. Queue: enqueue A, enqueue B, lalu dequeue menghasilkan A, karena A masuk pertama. Bila Anda pop lagi lalu pop sekali lagi pada stack yang sudah kosong, operasi terakhir ditolak sebagai underflow: ukuran tetap 0 dan tidak ada yang berubah.',
    'Start with an empty stack and an empty queue. Stack: push A, push B, then pop returns B, because B went in last. Queue: enqueue A, enqueue B, then dequeue returns A, because A went in first. If you pop again and then once more on the now-empty stack, the last operation is refused as underflow: the size stays 0 and nothing changes.',
  ),
  modelLimits: [
    t(
      'Kapasitas dibatasi agar semua elemen terlihat. Implementasi nyata (larik dinamis, ring buffer, atau linked list) bisa membesar otomatis, dan biaya penyalinan saat larik membesar (amortisasi) tidak divisualisasikan.',
      'Capacity is capped so every element stays visible. Real implementations (dynamic arrays, ring buffers or linked lists) can grow automatically, and the copying cost when an array grows (amortization) is not visualized.',
    ),
    t(
      'Underflow (pop atau dequeue pada struktur kosong) di simulator berupa pesan error tanpa mengubah state. Di bahasa nyata akibatnya beragam: exception (Python IndexError, Java EmptyStackException atau NoSuchElementException) atau nilai kosong seperti undefined di JavaScript.',
      'Underflow (pop or dequeue on an empty structure) is an error message in the simulator that leaves the state unchanged. In real languages the result varies: an exception (Python IndexError, Java EmptyStackException or NoSuchElementException) or an empty value such as undefined in JavaScript.',
    ),
    t(
      'Semua operasi di sini dianggap O(1). Itu benar untuk stack berbasis larik dan queue berbasis ring buffer atau linked list, tetapi tidak untuk queue naif yang menggeser seluruh larik saat dequeue (misalnya Array.prototype.shift di JavaScript yang umumnya O(n)).',
      'Every operation here is treated as O(1). That holds for an array-based stack and a queue built on a ring buffer or linked list, but not for a naive queue that shifts the whole array on dequeue (such as JavaScript Array.prototype.shift, which is generally O(n)).',
    ),
    t(
      'Hanya stack dan queue sederhana yang disimulasikan. Deque, priority queue, dan antrean konkuren yang dipakai banyak thread tidak termasuk.',
      'Only simple stacks and queues are simulated. Deques, priority queues and concurrent queues shared by many threads are not included.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'lifo-vs-fifo',
      title: t('Demo terpandu: nilai sama, urutan keluar berbeda', 'Guided demo: same values, different exit order'),
      body: t(
        'Masukkan A, B, lalu C ke stack (push) dan ke queue (enqueue) dengan urutan yang sama.\n\n1. Sebelum mengeluarkan apa pun, tebak elemen pertama yang keluar dari masing-masing struktur.\n2. Pop dari stack tiga kali: C, B, A. Yang terakhir masuk keluar pertama (LIFO).\n3. Dequeue dari queue tiga kali: A, B, C. Yang pertama masuk keluar pertama (FIFO).\n4. Coba pop sekali lagi pada stack yang sudah kosong. Simulator menolak dengan pesan underflow, dan ukurannya tetap 0.\n\nIsinya sama, operasinya mirip, tetapi aturan "ujung mana yang dipakai" mengubah seluruh perilaku.',
        'Put A, B, then C into the stack (push) and into the queue (enqueue) in the same order.\n\n1. Before removing anything, guess the first element to leave each structure.\n2. Pop from the stack three times: C, B, A. The last in is the first out (LIFO).\n3. Dequeue from the queue three times: A, B, C. The first in is the first out (FIFO).\n4. Try one more pop on the now-empty stack. The simulator refuses with an underflow message, and its size stays 0.\n\nThe contents are the same and the operations look alike, but the rule about "which end is used" changes the whole behaviour.',
      ),
    },
    {
      id: 'stack-ops',
      presetId: 'lifo-vs-fifo',
      title: t('Operasi stack: push, pop, peek', 'Stack operations: push, pop, peek'),
      body: t(
        'Stack hanya punya satu ujung yang bisa diakses, yaitu puncak (top).\n\n- push(x): taruh x di puncak. Ukuran naik satu.\n- pop(): ambil dan kembalikan elemen di puncak. Ukuran turun satu.\n- peek() (kadang disebut top): lihat elemen di puncak tanpa mengambilnya. Ukuran tidak berubah.\n\nPada stack berbasis larik, puncak adalah elemen terakhir larik, sehingga ketiga operasi itu O(1). Peek dua kali berturut-turut selalu memberi nilai yang sama, karena peek tidak mengubah apa pun.',
        'A stack has only one accessible end, the top.\n\n- push(x): place x on top. The size goes up by one.\n- pop(): remove and return the top element. The size goes down by one.\n- peek() (sometimes called top): look at the top element without removing it. The size does not change.\n\nIn an array-based stack the top is the last array element, so all three operations are O(1). Peeking twice in a row always gives the same value, because peek changes nothing.',
      ),
    },
    {
      id: 'queue-ops',
      presetId: 'print-queue',
      title: t('Operasi queue: enqueue, dequeue, peek', 'Queue operations: enqueue, dequeue, peek'),
      body: t(
        'Queue punya dua ujung: elemen masuk di belakang (rear) dan keluar dari depan (front).\n\n- enqueue(x): x berdiri di belakang antrean.\n- dequeue(): ambil dan kembalikan elemen paling depan.\n- peek(): lihat elemen paling depan tanpa mengambilnya.\n\nAgar dequeue tetap O(1), queue biasanya dibuat dengan ring buffer (indeks depan dan belakang yang berputar di larik tetap) atau linked list. Queue naif yang menghapus elemen pertama lalu menggeser semua elemen lain ke kiri membutuhkan O(n) per dequeue.',
        'A queue has two ends: elements join at the back (rear) and leave from the front.\n\n- enqueue(x): x stands at the back of the queue.\n- dequeue(): remove and return the front element.\n- peek(): look at the front element without removing it.\n\nTo keep dequeue O(1), queues are usually built with a ring buffer (front and rear indices that wrap around a fixed array) or a linked list. A naive queue that deletes the first element and shifts every other element left needs O(n) per dequeue.',
      ),
    },
    {
      id: 'empty-safety',
      presetId: 'print-queue',
      title: t('Aman saat kosong: underflow dan pemeriksaan', 'Empty-safe: underflow and checks'),
      body: t(
        'Pop, dequeue, atau peek pada struktur kosong disebut underflow. Tidak ada elemen yang bisa dikembalikan.\n\nDi simulator, operasi itu ditolak dengan pesan dan state tidak berubah sama sekali: ukuran tetap 0. Di program nyata, akibatnya bergantung bahasa: Python melempar IndexError untuk list.pop() pada list kosong, Java melempar exception, dan JavaScript mengembalikan undefined untuk [].pop() tanpa error. Kasus terakhir berbahaya, karena undefined bisa diam-diam mengalir ke perhitungan berikutnya.\n\nKebiasaan yang aman: periksa isEmpty() (atau ukuran > 0) sebelum pop atau dequeue, atau tangani kasus kosong secara eksplisit.',
        'Pop, dequeue or peek on an empty structure is called underflow. There is no element to return.\n\nIn the simulator such an operation is refused with a message and the state does not change at all: the size stays 0. In real programs the result depends on the language: Python raises IndexError for list.pop() on an empty list, Java throws an exception, and JavaScript returns undefined for [].pop() with no error. That last case is dangerous, because undefined can quietly flow into later calculations.\n\nA safe habit: check isEmpty() (or size > 0) before popping or dequeuing, or handle the empty case explicitly.',
      ),
    },
    {
      id: 'applications',
      presetId: 'call-undo',
      title: t('Di mana stack dan queue dipakai', 'Where stacks and queues are used'),
      body: t(
        'Pakai stack bila yang terbaru harus ditangani lebih dulu:\n\n- Undo di editor: aksi terakhir dibatalkan lebih dulu.\n- Call stack: fungsi yang terakhir dipanggil selesai lebih dulu, lalu kendali kembali ke pemanggilnya.\n- Tombol Back di peramban, pencocokan tanda kurung, dan DFS.\n\nPakai queue bila yang lebih dulu datang harus dilayani lebih dulu:\n\n- Antrean printer dan antrean pekerjaan di server.\n- BFS, yang menjelajah graf lapis demi lapis.\n- Ready queue di penjadwal CPU (lihat modul B01).\n\nPertanyaan kuncinya: apakah urutan pelayanan mengikuti urutan kedatangan (queue), atau kebalikannya (stack)?',
        'Use a stack when the newest item must be handled first:\n\n- Undo in an editor: the latest action is reversed first.\n- The call stack: the function called last finishes first, then control returns to its caller.\n- The browser Back button, bracket matching and DFS.\n\nUse a queue when whoever came first must be served first:\n\n- Printer queues and job queues on servers.\n- BFS, which explores a graph layer by layer.\n- The ready queue in a CPU scheduler (see module B01).\n\nThe key question: does the service order follow the arrival order (queue), or the reverse (stack)?',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'stack-queue-swapped',
      mistake: t(
        'Tertukar antara stack dan queue saat memprediksi urutan keluar.',
        'Mixing up stacks and queues when predicting the exit order.',
      ),
      why: t(
        'Keduanya menerima elemen dengan urutan yang sama, jadi mudah lupa bahwa yang berbeda adalah ujung tempat elemen keluar.',
        'Both accept elements in the same order, so it is easy to forget that what differs is the end elements leave from.',
      ),
      fix: t(
        'Ucapkan aturannya sebelum menjawab: stack = terakhir masuk, pertama keluar; queue = pertama masuk, pertama keluar. Lalu tunjuk ujung yang dipakai.',
        'Say the rule before answering: stack = last in, first out; queue = first in, first out. Then point at the end being used.',
      ),
    },
    {
      id: 'peek-removes',
      mistake: t(
        'Mengira peek mengambil elemen seperti pop atau dequeue.',
        'Thinking peek removes the element like pop or dequeue.',
      ),
      why: t(
        'Peek dan pop sama-sama mengembalikan nilai yang sama, sehingga efek sampingnya mudah tertukar.',
        'Peek and pop both return the same value, so their side effects are easy to confuse.',
      ),
      fix: t(
        'Perhatikan penghitung ukuran setelah peek: tidak berubah. Peek dua kali selalu memberi nilai yang sama.',
        'Watch the size counter after peek: it does not change. Two peeks in a row always give the same value.',
      ),
    },
    {
      id: 'ignore-empty',
      mistake: t(
        'Memanggil pop atau dequeue tanpa memeriksa apakah struktur kosong.',
        'Calling pop or dequeue without checking whether the structure is empty.',
      ),
      why: t(
        'Di beberapa bahasa underflow tidak langsung terlihat. JavaScript mengembalikan undefined tanpa error, lalu bug muncul jauh di tempat lain.',
        'In some languages underflow is not visible right away. JavaScript returns undefined with no error, and the bug surfaces far away.',
      ),
      fix: t(
        'Periksa isEmpty() atau ukuran sebelum mengambil elemen, dan tangani kasus kosong secara eksplisit.',
        'Check isEmpty() or the size before removing an element, and handle the empty case explicitly.',
      ),
    },
  ],
  challenges: [
    {
      id: 'a03-ch-order',
      kind: 'concept',
      difficulty: 'beginner',
      presetId: 'lifo-vs-fifo',
      title: t('Urutan keluar yang berbeda', 'A different exit order'),
      scenario: t(
        'Tiga mahasiswa mengumpulkan tugas berurutan: Ani, lalu Budi, lalu Citra. Dosen A menumpuk berkas di meja dan memeriksa dari atas. Dosen B memasukkan berkas ke map antrean dan memeriksa dari depan.',
        'Three students hand in assignments in order: Ani, then Budi, then Citra. Lecturer A piles the papers on the desk and grades from the top. Lecturer B puts the papers in a queue folder and grades from the front.',
      ),
      prediction: t(
        'Berkas siapa yang diperiksa pertama oleh Dosen A, dan berkas siapa yang diperiksa pertama oleh Dosen B?',
        'Whose paper does Lecturer A grade first, and whose paper does Lecturer B grade first?',
      ),
      mission: t(
        'Masukkan Ani, Budi, dan Citra ke stack dan ke queue dengan urutan itu. Keluarkan semua elemen dari keduanya sampai kosong, lalu bandingkan urutan keluarnya.',
        'Put Ani, Budi and Citra into the stack and into the queue in that order. Remove every element from both until they are empty, then compare the exit orders.',
      ),
      hints: [
        t(
          'Dosen A memakai tumpukan, jadi ia bekerja seperti stack. Dosen B memakai antrean, seperti queue.',
          'Lecturer A uses a pile, so they work like a stack. Lecturer B uses a queue folder, like a queue.',
        ),
        t(
          'Pakai peek sebelum setiap pop atau dequeue untuk mengecek tebakan Anda tanpa mengubah isi.',
          'Use peek before each pop or dequeue to check your guess without changing the contents.',
        ),
        t(
          'Stack mengeluarkan Citra, Budi, Ani. Queue mengeluarkan Ani, Budi, Citra. Pastikan keduanya benar-benar kosong di akhir.',
          'The stack releases Citra, Budi, Ani. The queue releases Ani, Budi, Citra. Make sure both are truly empty at the end.',
        ),
      ],
      acceptance: t(
        'Stack mengeluarkan Citra, Budi, Ani dan queue mengeluarkan Ani, Budi, Citra, dan keduanya kosong di akhir. Peek tambahan boleh dilakukan kapan saja.',
        'The stack released Citra, Budi, Ani and the queue released Ani, Budi, Citra, and both are empty at the end. Extra peeks are allowed at any time.',
      ),
      discussion: t(
        'Jawaban prediksi: Dosen A memeriksa Citra lebih dulu (LIFO), Dosen B memeriksa Ani lebih dulu (FIFO). Bila keadilan urutan kedatangan penting, seperti pengumpulan tugas, queue yang tepat. Bila yang terbaru harus ditangani dulu, seperti undo, stack yang tepat.',
        'Prediction answer: Lecturer A grades Citra first (LIFO), Lecturer B grades Ani first (FIFO). When fairness by arrival order matters, as with assignment submission, a queue is right. When the newest item must be handled first, as with undo, a stack is right.',
      ),
    },
    {
      id: 'a03-ch-empty-safe',
      kind: 'application',
      difficulty: 'beginner',
      presetId: 'print-queue',
      title: t('Kosongkan antrean printer dengan aman', 'Empty the printer queue safely'),
      scenario: t(
        'Printer lab menerima beberapa dokumen. Petugas ingin mencetak semuanya sesuai urutan kirim, tanpa membuat program printer mencoba mengambil dokumen dari antrean kosong.',
        'The lab printer has received several documents. The technician wants to print them all in the order they were sent, without letting the printer program try to take a document from an empty queue.',
      ),
      mission: t(
        'Layani semua dokumen dengan dequeue sampai antrean kosong. Gunakan peek atau perhatikan ukuran antrean untuk tahu kapan harus berhenti.',
        'Serve every document with dequeue until the queue is empty. Use peek or watch the queue size to know when to stop.',
      ),
      hints: [
        t(
          'Dokumen mana yang keluar pertama dari antrean: yang paling awal dikirim atau yang terbaru?',
          'Which document leaves the queue first: the earliest sent or the newest?',
        ),
        t(
          'Sebelum setiap dequeue, periksa ukuran atau peek. Jika ukurannya 0, berhenti.',
          'Before each dequeue, check the size or peek. If the size is 0, stop.',
        ),
        t(
          'Lakukan dequeue tepat sebanyak jumlah dokumen awal. Jika Anda mencoba sekali lagi, simulator menolak dan antrean tetap kosong, tetapi program printer yang baik tidak perlu sampai ke situ.',
          'Dequeue exactly as many times as there were documents. If you try once more, the simulator refuses and the queue stays empty, but a good printer program never needs to get there.',
        ),
      ],
      acceptance: t(
        'Semua dokumen keluar sesuai urutan kirim (FIFO), antrean kosong di akhir, dan setiap percobaan dequeue pada antrean kosong (bila ada) tidak mengubah state.',
        'Every document left in the order it was sent (FIFO), the queue is empty at the end, and any dequeue attempt on the empty queue left the state unchanged.',
      ),
      discussion: t(
        'Urutan FIFO menjamin dokumen yang dikirim lebih dulu dicetak lebih dulu. Pemeriksaan kosong adalah bagian dari desain, bukan tambahan. Di Python, dequeue pada antrean kosong melempar exception; di JavaScript, [].shift() mengembalikan undefined tanpa error, sehingga printer bisa mencoba "mencetak" sesuatu yang tidak ada. Memeriksa ukuran sebelum mengambil mencegah keduanya.',
        'FIFO order guarantees the document sent first prints first. The emptiness check is part of the design, not an add-on. In Python, dequeuing an empty queue raises an exception; in JavaScript, [].shift() returns undefined with no error, so the printer might try to "print" something that does not exist. Checking the size before removing prevents both.',
      ),
    },
  ],
  quiz: [
    {
      id: 'a03-q1-lifo-fifo',
      prompt: t(
        'Stack: push A, push B, pop. Queue: enqueue A, enqueue B, dequeue. Nilai apa yang dikembalikan masing-masing operasi terakhir?',
        'Stack: push A, push B, pop. Queue: enqueue A, enqueue B, dequeue. What does each final operation return?',
      ),
      options: [
        {
          id: 'a',
          text: t('Stack mengembalikan A, queue mengembalikan B.', 'The stack returns A, the queue returns B.'),
          feedback: t(
            'Aturannya terbalik. Stack mengeluarkan yang terakhir masuk, queue yang pertama masuk.',
            'The rules are reversed. A stack releases the last one in, a queue the first one in.',
          ),
        },
        {
          id: 'b',
          text: t('Keduanya mengembalikan A.', 'Both return A.'),
          feedback: t(
            'Queue memang mengembalikan A, tetapi pop pada stack mengambil puncak, yaitu B.',
            'The queue does return A, but pop on the stack takes the top, which is B.',
          ),
        },
        {
          id: 'c',
          text: t('Stack mengembalikan B, queue mengembalikan A.', 'The stack returns B, the queue returns A.'),
          feedback: t(
            'Benar. B ada di puncak stack (LIFO), A ada di depan queue (FIFO).',
            'Right. B is on top of the stack (LIFO), A is at the front of the queue (FIFO).',
          ),
        },
        {
          id: 'd',
          text: t('Keduanya mengembalikan B.', 'Both return B.'),
          feedback: t(
            'Pop memang memberi B, tetapi dequeue mengambil dari depan antrean, dan A masuk lebih dulu.',
            'Pop does give B, but dequeue takes from the front, and A went in first.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Setelah push A dan push B, puncak stack adalah B, jadi pop mengembalikan B. Setelah enqueue A dan enqueue B, depan queue adalah A, jadi dequeue mengembalikan A. Sisa di stack adalah A dan sisa di queue adalah B.',
        'After push A and push B, the top of the stack is B, so pop returns B. After enqueue A and enqueue B, the front of the queue is A, so dequeue returns A. What remains is A in the stack and B in the queue.',
      ),
    },
    {
      id: 'a03-q2-empty-pop',
      prompt: t(
        'Stack di simulator kosong (ukuran 0) dan Anda menekan pop. Apa yang terjadi?',
        'The simulator’s stack is empty (size 0) and you press pop. What happens?',
      ),
      options: [
        {
          id: 'a',
          text: t('Ukuran menjadi -1 dan stack menyimpan "utang" satu elemen.', 'The size becomes -1 and the stack owes one element.'),
          feedback: t(
            'Ukuran tidak pernah negatif. Tidak ada elemen yang bisa diambil, jadi operasi ditolak.',
            'A size is never negative. There is no element to take, so the operation is refused.',
          ),
        },
        {
          id: 'b',
          text: t('Pop mengembalikan 0 sebagai nilai bawaan.', 'Pop returns 0 as a default value.'),
          feedback: t(
            'Mengarang nilai bawaan menyembunyikan masalah. 0 bisa saja data yang sah, sehingga tidak bisa dibedakan dari underflow.',
            'Inventing a default hides the problem. 0 could be valid data, so it would be indistinguishable from underflow.',
          ),
        },
        {
          id: 'c',
          text: t('Stack otomatis mengambil elemen dari queue.', 'The stack automatically takes an element from the queue.'),
          feedback: t(
            'Struktur data tidak saling meminjam elemen. Stack dan queue berdiri sendiri.',
            'Data structures do not borrow elements from each other. The stack and queue are independent.',
          ),
        },
        {
          id: 'd',
          text: t('Underflow: muncul pesan error, ukuran tetap 0, dan state tidak berubah.', 'Underflow: an error message appears, the size stays 0, and the state is unchanged.'),
          feedback: t(
            'Tepat. Operasi ditolak tanpa efek samping, sehingga state sebelum dan sesudah sama persis.',
            'Exactly. The operation is refused with no side effect, so the state before and after is identical.',
          ),
        },
      ],
      correctOptionId: 'd',
      explanation: t(
        'Pop pada stack kosong adalah underflow. Simulator menolaknya dengan pesan dan state tetap sama persis. Di bahasa nyata akibatnya beragam: Python dan Java melempar exception, sedangkan JavaScript mengembalikan undefined. Karena itu, periksa isEmpty() sebelum pop.',
        'Popping an empty stack is underflow. The simulator refuses it with a message and the state stays exactly the same. Real languages vary: Python and Java throw an exception, while JavaScript returns undefined. That is why you check isEmpty() before popping.',
      ),
    },
    {
      id: 'a03-q3-applications',
      prompt: t(
        'Pasangan mana yang memilih struktur data dengan tepat untuk ketiga kebutuhan ini: undo di editor, antrean printer, dan BFS pada graf?',
        'Which pairing picks the right data structure for these three needs: undo in an editor, a printer queue, and BFS on a graph?',
      ),
      options: [
        {
          id: 'a',
          text: t('Undo: stack. Printer: queue. BFS: queue.', 'Undo: stack. Printer: queue. BFS: queue.'),
          feedback: t(
            'Benar. Undo membatalkan aksi terbaru, printer melayani yang datang dulu, dan BFS menjelajah lapis demi lapis.',
            'Correct. Undo reverses the newest action, the printer serves whoever came first, and BFS explores layer by layer.',
          ),
        },
        {
          id: 'b',
          text: t('Undo: queue. Printer: stack. BFS: stack.', 'Undo: queue. Printer: stack. BFS: stack.'),
          feedback: t(
            'Undo dengan queue akan membatalkan aksi paling lama lebih dulu, dan printer dengan stack mencetak kiriman terbaru lebih dulu.',
            'Undo with a queue would reverse the oldest action first, and a printer with a stack would print the newest job first.',
          ),
        },
        {
          id: 'c',
          text: t('Undo: stack. Printer: stack. BFS: stack.', 'Undo: stack. Printer: stack. BFS: stack.'),
          feedback: t(
            'Undo sudah tepat, tetapi stack untuk graf menghasilkan DFS, bukan BFS. Printer juga harus adil terhadap urutan kirim.',
            'Undo is right, but a stack on a graph gives DFS, not BFS. The printer must also be fair to the send order.',
          ),
        },
        {
          id: 'd',
          text: t('Ketiganya bisa memakai struktur apa saja; hasilnya sama.', 'All three can use either structure; the result is the same.'),
          feedback: t(
            'Urutan keluar adalah inti perilakunya. Mengganti struktur mengubah apa yang dibatalkan, dicetak, atau dijelajahi lebih dulu.',
            'The exit order is the whole point of the behaviour. Changing the structure changes what is undone, printed or explored first.',
          ),
        },
      ],
      correctOptionId: 'a',
      explanation: t(
        'Undo memakai stack karena aksi terakhir harus dibatalkan lebih dulu. Antrean printer memakai queue agar dokumen yang dikirim lebih dulu dicetak lebih dulu. BFS memakai queue sehingga simpul dikunjungi berdasarkan jarak dari awal; mengganti queue dengan stack mengubah penelusuran menjadi DFS.',
        'Undo uses a stack because the latest action must be reversed first. A printer queue uses a queue so the document sent first prints first. BFS uses a queue so nodes are visited by distance from the start; swapping the queue for a stack turns the traversal into DFS.',
      ),
    },
    {
      id: 'a03-q4-peek',
      prompt: t(
        'Stack berisi A di bawah dan B di atas. Anda menjalankan peek, peek, lalu pop. Apa yang dikembalikan ketiga operasi itu, dan berapa ukuran akhirnya?',
        'A stack holds A at the bottom and B on top. You run peek, peek, then pop. What do the three operations return, and what is the final size?',
      ),
      options: [
        {
          id: 'a',
          text: t('B, A, lalu error; ukuran akhir 0.', 'B, A, then an error; final size 0.'),
          feedback: t(
            'Itu terjadi bila peek mengambil elemen. Peek hanya melihat, jadi peek kedua masih melihat B.',
            'That would happen if peek removed elements. Peek only looks, so the second peek still sees B.',
          ),
        },
        {
          id: 'b',
          text: t('B, B, B; ukuran akhir 1.', 'B, B, B; final size 1.'),
          feedback: t(
            'Betul. Kedua peek melihat puncak tanpa mengubahnya, lalu pop mengambil B dan menyisakan A.',
            'Correct. Both peeks see the top without changing it, then pop removes B and leaves A.',
          ),
        },
        {
          id: 'c',
          text: t('A, A, A; ukuran akhir 1.', 'A, A, A; final size 1.'),
          feedback: t(
            'A ada di dasar stack. Peek dan pop bekerja pada puncak, tempat B berada.',
            'A is at the bottom of the stack. Peek and pop work on the top, where B sits.',
          ),
        },
        {
          id: 'd',
          text: t('B, B, B; ukuran akhir 0.', 'B, B, B; final size 0.'),
          feedback: t(
            'Nilainya benar, tetapi hanya pop yang mengurangi ukuran. Dari 2 elemen, satu pop menyisakan 1.',
            'The values are right, but only pop reduces the size. From 2 elements, one pop leaves 1.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Peek tidak mengubah ukuran, jadi dua peek sama-sama mengembalikan B dan ukurannya tetap 2. Pop kemudian mengembalikan B dan ukuran turun menjadi 1, dengan A sebagai puncak baru.',
        'Peek does not change the size, so both peeks return B and the size stays 2. Pop then returns B and the size drops to 1, with A as the new top.',
      ),
    },
  ],
  glossary: [
    {
      id: 'stack',
      term: t('Stack (tumpukan)', 'Stack'),
      definition: t(
        'Struktur data LIFO: elemen yang terakhir masuk adalah yang pertama keluar. Akses hanya di puncak.',
        'A LIFO data structure: the last element in is the first out. Access is only at the top.',
      ),
    },
    {
      id: 'queue',
      term: t('Queue (antrean)', 'Queue'),
      definition: t(
        'Struktur data FIFO: elemen masuk di belakang dan keluar dari depan, sehingga yang pertama masuk keluar pertama.',
        'A FIFO data structure: elements join at the back and leave from the front, so the first in is the first out.',
      ),
    },
    {
      id: 'lifo-fifo',
      term: t('LIFO dan FIFO', 'LIFO and FIFO'),
      definition: t(
        'Last In, First Out (stack) dan First In, First Out (queue): dua aturan urutan keluar.',
        'Last In, First Out (stack) and First In, First Out (queue): two rules for exit order.',
      ),
    },
    {
      id: 'peek',
      term: t('Peek', 'Peek'),
      definition: t(
        'Melihat elemen yang akan keluar berikutnya tanpa mengambilnya. Ukuran tidak berubah.',
        'Looking at the next element to leave without removing it. The size does not change.',
      ),
    },
    {
      id: 'underflow',
      term: t('Underflow', 'Underflow'),
      definition: t(
        'Upaya pop, dequeue, atau peek pada struktur kosong. Di simulator ditolak tanpa mengubah state.',
        'An attempt to pop, dequeue or peek on an empty structure. The simulator refuses it without changing the state.',
      ),
    },
    {
      id: 'ring-buffer',
      term: t('Ring buffer', 'Ring buffer'),
      definition: t(
        'Larik berukuran tetap dengan indeks depan dan belakang yang berputar, dipakai agar enqueue dan dequeue tetap O(1).',
        'A fixed-size array with front and rear indices that wrap around, used to keep enqueue and dequeue O(1).',
      ),
    },
  ],
  sources: [
    {
      id: 'clrs4', title: 'Cormen, Leiserson, Rivest & Stein, Introduction to Algorithms (§10.1 Stacks and queues)',
      url: 'https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/', version: '4th edition, MIT Press 2022', accessedOn: ACCESSED_ON,
    },
    {
      id: 'algs4', title: 'Sedgewick & Wayne, Algorithms (§1.3 Bags, Queues, and Stacks, booksite)',
      url: 'https://algs4.cs.princeton.edu/home/', version: '4th edition', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'push(S, x):   if S.top == capacity - 1: error "full" (state unchanged)',
    '              S.top = S.top + 1; S[S.top] = x',
    'pop(S):       if S.top == -1: error "underflow" (state unchanged)',
    '              x = S[S.top]; S.top = S.top - 1; return x',
    'enqueue(Q, x): if Q.size == capacity: error "full" (state unchanged)',
    '              Q[Q.rear] = x; Q.rear = (Q.rear + 1) mod capacity; Q.size = Q.size + 1',
    'dequeue(Q):   if Q.size == 0: error "underflow" (state unchanged)',
    '              x = Q[Q.front]; Q.front = (Q.front + 1) mod capacity; Q.size = Q.size - 1; return x',
    'peek(...):    return the next element to leave without changing size',
  ],
  messages,
};
