import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the A04 simulator may emit. The content test checks both locales for each. */
export const A04_MESSAGE_KEYS = [
  'a04.preset.threeNodes.title', 'a04.preset.threeNodes.desc',
  'a04.preset.singleNode.title', 'a04.preset.singleNode.desc',
  'a04.preset.doublyList.title', 'a04.preset.doublyList.desc',
  'a04.act.insertHead', 'a04.act.insertTail', 'a04.act.insertAfter',
  'a04.act.deleteHead', 'a04.act.deleteTail', 'a04.act.deleteValue', 'a04.act.traverse',
  'a04.exp.insert', 'a04.exp.insertAfter', 'a04.exp.delete', 'a04.exp.traverse',
  'a04.pred.pointerRewire',
  'a04.err.limitReason', 'a04.err.emptyList', 'a04.err.notFound',
  'a04.grade.pass', 'a04.grade.fail',
] as const;

export type A04MessageKey = (typeof A04_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const A04_MESSAGE_PARAMS: Partial<Record<A04MessageKey, readonly string[]>> = {
  'a04.exp.insert': ['value'],
  'a04.exp.insertAfter': ['value', 'target'],
  'a04.exp.delete': ['value'],
  'a04.exp.traverse': ['count'],
};

const messages: Record<A04MessageKey, LocalizedText> = {
  'a04.preset.threeNodes.title': t('Tiga node: 10 → 20 → 30', 'Three nodes: 10 → 20 → 30'),
  'a04.preset.threeNodes.desc': t(
    'Singly linked list berisi 10, 20, 30. head menunjuk 10, tail menunjuk 30, dan 30.next = null.',
    'A singly linked list holding 10, 20, 30. head points to 10, tail points to 30, and 30.next = null.',
  ),
  'a04.preset.singleNode.title': t('Hanya satu node', 'Just one node'),
  'a04.preset.singleNode.desc': t(
    'List berisi satu node bernilai 7. head dan tail menunjuk node yang sama. Kasus tepi ini sering membuat program lupa memperbarui tail.',
    'A list with a single node holding 7. head and tail point to the same node. This edge case often makes programs forget to update tail.',
  ),
  'a04.preset.doublyList.title': t('Doubly linked list', 'Doubly linked list'),
  'a04.preset.doublyList.desc': t(
    'List 10, 20, 30 dengan dua panah per node: next ke node berikutnya dan prev ke node sebelumnya. 10.prev = null dan 30.next = null.',
    'The list 10, 20, 30 with two arrows per node: next to the following node and prev to the previous one. 10.prev = null and 30.next = null.',
  ),
  'a04.act.insertHead': t('Sisipkan di head', 'Insert at head'),
  'a04.act.insertTail': t('Sisipkan di tail', 'Insert at tail'),
  'a04.act.insertAfter': t('Sisipkan setelah nilai', 'Insert after value'),
  'a04.act.deleteHead': t('Hapus head', 'Delete head'),
  'a04.act.deleteTail': t('Hapus tail', 'Delete tail'),
  'a04.act.deleteValue': t('Hapus nilai', 'Delete value'),
  'a04.act.traverse': t('Telusuri dari head', 'Traverse from head'),
  'a04.exp.insert': t(
    'Node baru bernilai {value} disisipkan. Hanya panah di sekitar node baru yang berubah. Node lain tidak perlu digeser, berbeda dengan array.',
    'A new node holding {value} was inserted. Only the arrows around the new node changed. The other nodes did not have to shift, unlike in an array.',
  ),
  'a04.exp.insertAfter': t(
    'Node {value} disisipkan setelah node {target}. Urutannya penting: pertama {value}.next diarahkan ke node sesudah {target}, baru kemudian {target}.next diarahkan ke {value}. Bila urutannya dibalik, sisa list hilang.',
    'Node {value} was inserted after node {target}. The order matters: first {value}.next is pointed at the node after {target}, and only then is {target}.next pointed at {value}. Reversing the order loses the rest of the list.',
  ),
  'a04.exp.delete': t(
    'Node bernilai {value} dilepas dari rantai. Node sebelumnya kini menunjuk langsung ke node sesudahnya. Bila node itu head atau tail, penunjuk head atau tail ikut diperbarui.',
    'The node holding {value} was unlinked. The node before it now points straight to the node after it. If it was the head or the tail, the head or tail pointer is updated too.',
  ),
  'a04.exp.traverse': t(
    'Penelusuran dimulai dari head dan mengikuti next sampai bertemu null. Jumlah node yang dikunjungi: {count}. Angka ini harus sama dengan ukuran list.',
    'The traversal starts at head and follows next until it meets null. Nodes visited: {count}. This number must equal the list size.',
  ),
  'a04.pred.pointerRewire': t(
    'Sebelum melihat hasil: panah mana saja yang berubah, dan panah mana yang harus diubah lebih dulu agar tidak ada node yang hilang?',
    'Before seeing the result: which arrows change, and which arrow must be changed first so that no node is lost?',
  ),
  'a04.err.limitReason': t(
    'List dibatasi 12 node agar setiap panah tetap terbaca di layar. List nyata bisa berisi jutaan node.',
    'The list is capped at 12 nodes so every arrow stays readable on screen. Real lists can hold millions of nodes.',
  ),
  'a04.err.emptyList': t(
    'List kosong (head = null), jadi tidak ada node yang bisa dihapus. List tetap tidak berubah.',
    'The list is empty (head = null), so there is no node to delete. The list stays unchanged.',
  ),
  'a04.err.notFound': t(
    'Nilai itu tidak ada di list. Penelusuran dari head sampai null tidak menemukannya, jadi list tidak diubah.',
    'That value is not in the list. A traversal from head to null did not find it, so the list was not changed.',
  ),
  'a04.grade.pass': t(
    'Berhasil. Isi list, head, dan tail sesuai dengan target tantangan.',
    'Well done. The list contents, head and tail match the challenge target.',
  ),
  'a04.grade.fail': t(
    'Belum sesuai. Telusuri list dari head, lalu periksa isi, head, dan tail terhadap target.',
    'Not yet. Traverse the list from head, then check its contents, head and tail against the target.',
  ),
};

export const A04_CONTENT: ModuleContent = {
  moduleId: 'A04',
  contentVersion: 1,
  summary: t(
    'Linked list menyimpan data sebagai rantai node. Setiap node menyimpan nilai dan penunjuk (pointer) ke node berikutnya. Modul ini menunjukkan panah mana yang berubah saat menyisipkan dan menghapus, termasuk kasus tepi seperti list satu node.',
    'A linked list stores data as a chain of nodes. Each node holds a value and a pointer to the next node. This module shows which arrows change when inserting and deleting, including edge cases such as a one-node list.',
  ),
  objectives: [
    t(
      'Menjelaskan peran head, tail, dan next, serta invarian bahwa penelusuran dari head berakhir di null setelah tepat sebanyak ukuran list.',
      'Explain the roles of head, tail and next, and the invariant that a traversal from head ends at null after exactly as many nodes as the list size.',
    ),
    t(
      'Menyisipkan node di tengah list dengan urutan pengubahan pointer yang aman.',
      'Insert a node in the middle of a list with a safe order of pointer updates.',
    ),
    t(
      'Menangani kasus tepi: menghapus node terakhir yang tersisa, menghapus dari list kosong, dan menghapus tail pada singly linked list.',
      'Handle edge cases: deleting the last remaining node, deleting from an empty list, and deleting the tail of a singly linked list.',
    ),
  ],
  analogy: {
    text: t(
      'Bayangkan perburuan harta karun di kampus. Setiap amplop berisi satu petunjuk (nilai) dan alamat amplop berikutnya (next). Panitia hanya memberi tahu lokasi amplop pertama (head). Untuk menambah amplop di tengah, Anda cukup menulis ulang alamat di satu amplop, tidak perlu memindahkan amplop lain.',
      'Picture a treasure hunt on campus. Each envelope holds one clue (the value) and the location of the next envelope (next). The organisers only tell you where the first envelope is (head). To add an envelope in the middle, you just rewrite the address in one envelope, without moving any others.',
    ),
    limits: t(
      'Analogi ini tidak sempurna. Di memori komputer, "alamat" adalah referensi yang dikelola bahasa pemrograman, bukan lokasi yang bisa Anda lihat. Simulator ini juga tidak menampilkan alamat memori nyata, garbage collection, atau kebocoran memori. Dalam perburuan harta karun Anda bisa melihat amplop lain di sekitar, sedangkan program hanya bisa mencapai node dengan mengikuti panah dari head.',
      'The analogy is not perfect. In computer memory an "address" is a reference managed by the programming language, not a place you can look at. The simulator also does not show real memory addresses, garbage collection or memory leaks. In a treasure hunt you can see other envelopes nearby, while a program can only reach a node by following arrows from head.',
    ),
  },
  example: t(
    'List 10 → 20 → 30. Untuk menyisipkan 25 setelah 20: buat node 25, set 25.next = 20.next (yaitu 30), lalu set 20.next = 25. Hasilnya 10 → 20 → 25 → 30, head tetap 10, tail tetap 30, ukuran 4. Bila list hanya berisi 7 lalu 7 dihapus, head dan tail sama-sama harus menjadi null.',
    'List 10 → 20 → 30. To insert 25 after 20: create node 25, set 25.next = 20.next (that is, 30), then set 20.next = 25. The result is 10 → 20 → 25 → 30, head stays 10, tail stays 30, size 4. If the list holds only 7 and 7 is deleted, head and tail must both become null.',
  ),
  modelLimits: [
    t(
      'Pointer digambar sebagai panah ke node berlabel. Tidak ada alamat memori nyata, alokasi, garbage collection, atau kebocoran memori.',
      'Pointers are drawn as arrows to labelled nodes. There are no real memory addresses, allocation, garbage collection or memory leaks.',
    ),
    t(
      'Varian yang dipakai: singly linked list dengan penunjuk head dan tail, tanpa node sentinel. Preset doubly menambahkan panah prev. Varian lain (circular, dengan sentinel) tidak disimulasikan.',
      'Variant used: a singly linked list with head and tail pointers, no sentinel node. The doubly preset adds prev arrows. Other variants (circular, with a sentinel) are not simulated.',
    ),
    t(
      'Simulator menampilkan keadaan sebelum dan sesudah setiap operasi, bukan setiap penugasan pointer satu per satu. Urutan penugasan yang aman dijelaskan di teks penjelasan.',
      'The simulator shows the state before and after each operation, not every single pointer assignment. The safe order of assignments is described in the explanation text.',
    ),
    t(
      'Bila sebuah nilai muncul lebih dari sekali, "sisipkan setelah" dan "hapus nilai" bekerja pada kemunculan pertama dari head. List dibatasi 12 node.',
      'When a value appears more than once, "insert after" and "delete value" act on the first occurrence from head. The list is capped at 12 nodes.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'three-nodes',
      title: t('Demo terpandu: sisip di tengah, lalu hapus head', 'Guided demo: insert in the middle, then delete head'),
      body: t(
        'Mulai dari 10 → 20 → 30.\n\n1. Sisipkan 25 setelah 20. Sebelum melihat hasil, tebak panah mana yang berubah. Jawabannya hanya dua: 25.next menunjuk 30, lalu 20.next menunjuk 25. Node 10 dan 30 tidak disentuh.\n2. Hapus head. Penunjuk head berpindah dari 10 ke 20. Node 10 tidak lagi bisa dicapai dari head, jadi ia keluar dari list.\n\nHasil akhirnya 20 → 25 → 30. Perhatikan bahwa tidak ada node yang "digeser". Pada array, menyisipkan di tengah membuat semua elemen di belakangnya bergeser satu posisi.',
        'Start from 10 → 20 → 30.\n\n1. Insert 25 after 20. Before seeing the result, guess which arrows change. There are only two: 25.next points to 30, then 20.next points to 25. Nodes 10 and 30 are not touched.\n2. Delete head. The head pointer moves from 10 to 20. Node 10 can no longer be reached from head, so it leaves the list.\n\nThe final result is 20 → 25 → 30. Notice that no node was "shifted". In an array, inserting in the middle shifts every later element by one position.',
      ),
    },
    {
      id: 'pointer-order',
      presetId: 'three-nodes',
      title: t('Urutan pengubahan pointer', 'The order of pointer updates'),
      body: t(
        'Menyisipkan node baru N setelah node T butuh dua penugasan:\n\n1. N.next = T.next\n2. T.next = N\n\nBila langkah 2 dikerjakan lebih dulu, T.next sudah menunjuk N sebelum alamat node sesudah T disimpan. Akibatnya N.next = T.next menjadi N.next = N, dan seluruh sisa list (30 dan seterusnya) hilang karena tidak ada lagi panah yang menuju ke sana.\n\nAturan praktis: simpan dulu sambungan yang akan diputus, baru putus. Pada doubly linked list ada empat penugasan (N.next, N.prev, T.next, dan node sesudahnya.prev), dan aturan yang sama berlaku.',
        'Inserting a new node N after node T takes two assignments:\n\n1. N.next = T.next\n2. T.next = N\n\nIf step 2 runs first, T.next already points to N before the address of the node after T has been saved. Then N.next = T.next becomes N.next = N, and the whole rest of the list (30 and beyond) is lost because no arrow leads there any more.\n\nRule of thumb: save the link you are about to break, then break it. A doubly linked list needs four assignments (N.next, N.prev, T.next and the following node’s prev), and the same rule applies.',
      ),
    },
    {
      id: 'edge-cases',
      presetId: 'single-node',
      title: t('Kasus tepi: satu node dan list kosong', 'Edge cases: one node and an empty list'),
      body: t(
        'Pada list satu node, head dan tail menunjuk node yang sama. Saat node itu dihapus:\n\n- head harus menjadi null, dan\n- tail juga harus menjadi null.\n\nKode yang hanya menulis head = head.next akan membuat head = null tetapi membiarkan tail masih menunjuk node yang sudah dihapus. Sisipan di tail berikutnya lalu menyambung ke node "hantu".\n\nSetelah list kosong, perintah hapus apa pun harus ditolak dengan pesan yang jelas dan list tetap kosong. Simulator melakukan hal ini. Coba hapus head dua kali pada preset ini.',
        'In a one-node list, head and tail point to the same node. When that node is deleted:\n\n- head must become null, and\n- tail must become null too.\n\nCode that only writes head = head.next makes head null but leaves tail pointing to the deleted node. The next insert at the tail then links to a "ghost" node.\n\nOnce the list is empty, any delete must be refused with a clear message and the list must stay empty. The simulator does exactly this. Try deleting the head twice on this preset.',
      ),
    },
    {
      id: 'singly-vs-doubly',
      presetId: 'doubly-list',
      title: t('Singly vs doubly: biaya menghapus tail', 'Singly vs doubly: the cost of deleting the tail'),
      body: t(
        'Pada singly linked list dengan penunjuk tail, menyisipkan di tail cepat: tail.next = N, lalu tail = N. Menghapus tail lain cerita. Kita harus mengubah node sebelum tail agar next-nya null, dan satu-satunya cara menemukannya adalah menelusuri dari head. Biayanya sebanding dengan panjang list, O(n).\n\nDoubly linked list menyimpan prev di setiap node, jadi node sebelum tail langsung diketahui lewat tail.prev. Menghapus tail menjadi O(1). Harganya: setiap node butuh satu pointer tambahan, dan setiap sisipan atau penghapusan harus memperbarui dua kali lebih banyak panah.\n\nBandingkan juga dengan array: akses elemen ke-i pada array langsung, sedangkan pada linked list harus berjalan i langkah dari head.',
        'In a singly linked list with a tail pointer, inserting at the tail is quick: tail.next = N, then tail = N. Deleting the tail is another story. We must change the node before the tail so its next is null, and the only way to find it is to walk from head. The cost grows with the list length, O(n).\n\nA doubly linked list stores prev in every node, so the node before the tail is known straight away through tail.prev. Deleting the tail becomes O(1). The price: every node needs one extra pointer, and every insert or delete must update twice as many arrows.\n\nCompare with an array too: reaching element i in an array is direct, while in a linked list you must walk i steps from head.',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'rewire-wrong-order',
      mistake: t(
        'Mengubah T.next = N sebelum menyimpan T.next ke N.next saat menyisipkan.',
        'Setting T.next = N before copying T.next into N.next when inserting.',
      ),
      why: t(
        'Kedua penugasan tampak setara, padahal penugasan pertama menimpa satu-satunya jalan ke sisa list.',
        'The two assignments look interchangeable, but the first one overwrites the only route to the rest of the list.',
      ),
      fix: t(
        'Selalu kerjakan N.next = T.next lebih dulu, baru T.next = N. Gambar panahnya di kertas sebelum menulis kode.',
        'Always do N.next = T.next first, then T.next = N. Draw the arrows on paper before writing the code.',
      ),
    },
    {
      id: 'stale-tail',
      mistake: t(
        'Menghapus node terakhir yang tersisa tetapi lupa mengosongkan tail.',
        'Deleting the last remaining node but forgetting to clear tail.',
      ),
      why: t(
        'Pada list panjang, menghapus head tidak pernah menyentuh tail, sehingga kasus satu node mudah terlewat.',
        'In a long list, deleting the head never touches tail, so the one-node case is easy to miss.',
      ),
      fix: t(
        'Setelah menghapus, periksa: bila head menjadi null, tail juga harus null. Uji kasus list satu node secara khusus.',
        'After deleting, check: if head became null, tail must be null too. Test the one-node list on purpose.',
      ),
    },
    {
      id: 'tail-pointer-delete',
      mistake: t(
        'Mengira penunjuk tail membuat penghapusan tail pada singly linked list menjadi O(1).',
        'Thinking a tail pointer makes deleting the tail of a singly linked list O(1).',
      ),
      why: t(
        'tail memang menunjuk node terakhir, tetapi yang perlu diubah adalah node sebelumnya, dan singly linked list tidak punya panah mundur.',
        'tail does point to the last node, but the node that must change is the one before it, and a singly linked list has no backward arrow.',
      ),
      fix: t(
        'Untuk singly linked list, hapus tail butuh penelusuran O(n). Pakai doubly linked list bila penghapusan di tail sering dilakukan.',
        'In a singly linked list, deleting the tail needs an O(n) walk. Use a doubly linked list when deleting at the tail is frequent.',
      ),
    },
  ],
  challenges: [
    {
      id: 'a04-ch-insert-middle',
      kind: 'concept',
      difficulty: 'beginner',
      presetId: 'three-nodes',
      title: t('Sisipkan tanpa memutus rantai', 'Insert without breaking the chain'),
      scenario: t(
        'Daftar antrean konsultasi dosen wali disimpan sebagai linked list 10 → 20 → 30 (nomor mahasiswa). Mahasiswa nomor 25 harus masuk tepat setelah nomor 20 karena sudah membuat janji.',
        'An advising queue is stored as the linked list 10 → 20 → 30 (student numbers). Student 25 must go right after student 20 because they booked an appointment.',
      ),
      prediction: t(
        'Berapa banyak panah yang harus berubah, dan panah mana yang harus diubah lebih dulu?',
        'How many arrows must change, and which one must be changed first?',
      ),
      mission: t(
        'Ubah list menjadi 10 → 20 → 25 → 30 dengan head tetap 10 dan tail tetap 30.',
        'Turn the list into 10 → 20 → 25 → 30 with head still at 10 and tail still at 30.',
      ),
      hints: [
        t(
          'Node 25 harus berada di antara 20 dan 30. Node mana yang menjadi "T" (node sebelum posisi sisipan)?',
          'Node 25 must sit between 20 and 30. Which node is "T" (the node before the insertion point)?',
        ),
        t(
          'Gunakan operasi "Sisipkan setelah nilai", bukan sisip di head atau tail.',
          'Use the "Insert after value" operation, not insert at head or tail.',
        ),
        t(
          'Sisipkan 25 setelah 20. Dua panah berubah: 25.next = 30 lebih dulu, lalu 20.next = 25.',
          'Insert 25 after 20. Two arrows change: 25.next = 30 first, then 20.next = 25.',
        ),
      ],
      acceptance: t(
        'Penelusuran dari head menghasilkan tepat 10, 20, 25, 30.',
        'A traversal from head gives exactly 10, 20, 25, 30.',
      ),
      discussion: t(
        'Jawaban prediksi: hanya dua panah yang berubah, dan 25.next = 20.next harus dikerjakan sebelum 20.next = 25. Bila urutannya dibalik, 25 akan menunjuk dirinya sendiri dan 30 tidak bisa dicapai lagi. Inilah keunggulan linked list dibanding array: sisipan di posisi yang sudah ditemukan tidak menggeser elemen lain. Namun mencari node 20 tetap butuh penelusuran dari head.',
        'Prediction answer: only two arrows change, and 25.next = 20.next must happen before 20.next = 25. With the order reversed, 25 would point to itself and 30 would become unreachable. This is the strength of a linked list compared with an array: inserting at a position you have already found shifts no other element. Finding node 20 still takes a walk from head, though.',
      ),
    },
    {
      id: 'a04-ch-single-delete',
      kind: 'application',
      difficulty: 'beginner',
      presetId: 'single-node',
      title: t('Kosongkan list dengan benar', 'Empty the list correctly'),
      scenario: t(
        'Antrean cetak di laboratorium hanya berisi satu dokumen (nilai 7). Setelah dokumen itu dicetak, antrean harus benar-benar kosong supaya dokumen berikutnya menjadi head dan tail yang baru.',
        'The lab print queue holds only one document (value 7). After it prints, the queue must be truly empty so the next document becomes the new head and tail.',
      ),
      mission: t(
        'Hapus satu-satunya node sehingga list kosong, dengan head dan tail sama-sama null.',
        'Delete the only node so the list is empty, with head and tail both null.',
      ),
      hints: [
        t(
          'Pada list satu node, head dan tail menunjuk node yang sama.',
          'In a one-node list, head and tail point to the same node.',
        ),
        t(
          'Hapus head, hapus tail, atau hapus nilai 7: ketiganya menghapus node yang sama.',
          'Delete head, delete tail or delete value 7: all three remove the same node.',
        ),
        t(
          'Setelah menghapus, periksa ringkasan: ukuran 0, head null, tail null. Coba hapus sekali lagi dan lihat bahwa permintaan itu ditolak.',
          'After deleting, check the summary: size 0, head null, tail null. Try deleting once more and see that the request is refused.',
        ),
      ],
      acceptance: t(
        'List tidak berisi node, head = null, dan tail = null.',
        'The list holds no nodes, head = null and tail = null.',
      ),
      discussion: t(
        'Bug yang dicegah di sini sangat umum: kode menghapus head dengan head = head.next tetapi lupa bahwa tail menunjuk node yang sama. Simulator memperbarui keduanya. Dalam kode Anda sendiri, tuliskan pemeriksaan eksplisit: "bila head menjadi null, set tail = null". Permintaan hapus pada list kosong harus ditolak tanpa mengubah apa pun, bukan menyebabkan error null pointer.',
        'The bug prevented here is very common: code deletes the head with head = head.next but forgets that tail points to the same node. The simulator updates both. In your own code, write an explicit check: "if head became null, set tail = null". A delete on an empty list must be refused without changing anything, not cause a null pointer error.',
      ),
    },
  ],
  quiz: [
    {
      id: 'a04-q1-rewire-order',
      prompt: t(
        'Untuk menyisipkan node N setelah node T pada singly linked list, urutan penugasan mana yang aman?',
        'To insert node N after node T in a singly linked list, which order of assignments is safe?',
      ),
      options: [
        {
          id: 'a',
          text: t('T.next = N, lalu N.next = T.next.', 'T.next = N, then N.next = T.next.'),
          feedback: t(
            'Setelah T.next = N, ekspresi T.next sudah bernilai N, sehingga N menunjuk dirinya sendiri dan sisa list hilang.',
            'After T.next = N, the expression T.next is already N, so N points to itself and the rest of the list is lost.',
          ),
        },
        {
          id: 'b',
          text: t('N.next = T.next, lalu T.next = N.', 'N.next = T.next, then T.next = N.'),
          feedback: t(
            'Benar. Sambungan ke sisa list disimpan dulu di N, baru T diarahkan ke N.',
            'Correct. The link to the rest of the list is saved in N first, then T is pointed at N.',
          ),
        },
        {
          id: 'c',
          text: t('head = N, lalu N.next = T.', 'head = N, then N.next = T.'),
          feedback: t(
            'Itu memindahkan N ke depan list, bukan ke posisi setelah T.',
            'That moves N to the front of the list, not to the position after T.',
          ),
        },
        {
          id: 'd',
          text: t('Urutan tidak penting karena keduanya hanya penugasan.', 'The order does not matter since both are just assignments.'),
          feedback: t(
            'Urutan penting karena kedua penugasan membaca dan menulis T.next yang sama.',
            'The order matters because both assignments read and write the same T.next.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'T.next adalah satu-satunya jalan ke node sesudah T. N.next = T.next menyalin jalan itu ke N, lalu T.next = N menyambungkan T ke N. Hasil: T → N → (node lama sesudah T). Dengan urutan terbalik, jalan ke sisa list tertimpa sebelum sempat disalin.',
        'T.next is the only route to the node after T. N.next = T.next copies that route into N, then T.next = N links T to N. Result: T → N → (the old node after T). With the order reversed, the route to the rest of the list is overwritten before it is copied.',
      ),
    },
    {
      id: 'a04-q2-last-node',
      prompt: t(
        'List hanya berisi node 7. Setelah node 7 dihapus, apa nilai head dan tail yang benar?',
        'A list holds only node 7. After node 7 is deleted, what are the correct values of head and tail?',
      ),
      options: [
        {
          id: 'a',
          text: t('head = null, tail tetap menunjuk 7.', 'head = null, tail still points to 7.'),
          feedback: t(
            'Ini bug "tail basi". Node 7 sudah keluar dari list, jadi tail tidak boleh menunjuknya.',
            'This is the "stale tail" bug. Node 7 has left the list, so tail must not point to it.',
          ),
        },
        {
          id: 'b',
          text: t('head = null dan tail = null.', 'head = null and tail = null.'),
          feedback: t(
            'Benar. List kosong tidak punya node pertama maupun terakhir.',
            'Correct. An empty list has neither a first nor a last node.',
          ),
        },
        {
          id: 'c',
          text: t('head dan tail sama-sama menunjuk node bernilai 0.', 'head and tail both point to a node holding 0.'),
          feedback: t(
            'List kosong tidak berisi node apa pun, termasuk node bernilai 0.',
            'An empty list contains no node at all, including one holding 0.',
          ),
        },
        {
          id: 'd',
          text: t('Penghapusan ditolak karena list harus punya minimal satu node.', 'The delete is refused because a list must keep at least one node.'),
          feedback: t(
            'Menghapus node terakhir boleh. Yang ditolak adalah menghapus dari list yang sudah kosong.',
            'Deleting the last node is allowed. What is refused is deleting from a list that is already empty.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Saat list satu node dihapus, head dan tail harus sama-sama menjadi null. Invarian yang bisa dicek: head = null jika dan hanya jika tail = null jika dan hanya jika ukuran = 0. Menghapus lagi dari list kosong ditolak dan list tetap kosong.',
        'When a one-node list is emptied, head and tail must both become null. An invariant you can check: head = null if and only if tail = null if and only if size = 0. Deleting again from the empty list is refused and the list stays empty.',
      ),
    },
    {
      id: 'a04-q3-delete-tail-cost',
      prompt: t(
        'Singly linked list punya penunjuk head dan tail. Mengapa menghapus tail tetap butuh waktu O(n)?',
        'A singly linked list has head and tail pointers. Why does deleting the tail still take O(n) time?',
      ),
      options: [
        {
          id: 'a',
          text: t('Karena semua node harus digeser satu posisi.', 'Because every node must shift by one position.'),
          feedback: t(
            'Linked list tidak menggeser node. Pergeseran adalah biaya pada array.',
            'Linked lists do not shift nodes. Shifting is a cost of arrays.',
          ),
        },
        {
          id: 'b',
          text: t('Karena node sebelum tail harus ditemukan dengan menelusuri dari head.', 'Because the node before the tail must be found by walking from head.'),
          feedback: t(
            'Tepat. Node itu harus diubah agar next-nya null, dan tidak ada panah mundur untuk mencapainya.',
            'Exactly. That node must be changed so its next is null, and there is no backward arrow to reach it.',
          ),
        },
        {
          id: 'c',
          text: t('Karena tail selalu menunjuk node yang salah.', 'Because tail always points to the wrong node.'),
          feedback: t(
            'tail menunjuk node yang benar. Masalahnya, node yang perlu diubah adalah node sebelumnya.',
            'tail points to the right node. The problem is that the node to change is the one before it.',
          ),
        },
        {
          id: 'd',
          text: t('Karena memori node yang dihapus harus dibersihkan satu per satu.', 'Because the deleted node’s memory must be cleaned up piece by piece.'),
          feedback: t(
            'Pembersihan memori tidak bergantung pada panjang list. Yang mahal adalah mencari node sebelum tail.',
            'Memory cleanup does not depend on list length. The expensive part is finding the node before the tail.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Untuk menghapus tail, node sebelum tail harus diubah: next-nya menjadi null dan ia menjadi tail baru. Singly linked list hanya punya panah maju, jadi node itu hanya bisa ditemukan dengan berjalan dari head, sekitar n langkah. Doubly linked list menyimpan tail.prev sehingga penghapusan tail menjadi O(1).',
        'To delete the tail, the node before it must change: its next becomes null and it becomes the new tail. A singly linked list only has forward arrows, so that node can only be found by walking from head, about n steps. A doubly linked list stores tail.prev, so deleting the tail becomes O(1).',
      ),
    },
    {
      id: 'a04-q4-index-access',
      prompt: t(
        'Anda perlu membaca elemen ke-500 dari 1.000 elemen. Bagaimana perbandingan array dan linked list?',
        'You need to read element 500 out of 1,000. How do an array and a linked list compare?',
      ),
      options: [
        {
          id: 'a',
          text: t('Keduanya langsung, karena keduanya menyimpan urutan.', 'Both are direct, because both keep an order.'),
          feedback: t(
            'Linked list memang terurut, tetapi tidak menyimpan posisi setiap node secara langsung.',
            'A linked list is ordered, but it does not store each node’s position directly.',
          ),
        },
        {
          id: 'b',
          text: t('Linked list lebih cepat karena tidak perlu menggeser elemen.', 'The linked list is faster because nothing needs shifting.'),
          feedback: t(
            'Membaca tidak menggeser apa pun di kedua struktur. Pergeseran hanya terjadi saat menyisipkan atau menghapus di array.',
            'Reading shifts nothing in either structure. Shifting only happens when inserting or deleting in an array.',
          ),
        },
        {
          id: 'c',
          text: t('Array langsung ke posisinya, linked list harus mengikuti next sekitar 500 kali dari head.', 'The array goes straight to the position, the linked list must follow next about 500 times from head.'),
          feedback: t(
            'Benar. Akses berdasarkan indeks adalah kelemahan utama linked list.',
            'Correct. Access by index is the main weakness of a linked list.',
          ),
        },
        {
          id: 'd',
          text: t('Linked list bisa langsung lompat dari tail ke tengah.', 'The linked list can jump straight from tail to the middle.'),
          feedback: t(
            'Dari tail tidak ada panah ke tengah. Pada singly linked list bahkan tidak ada panah mundur sama sekali.',
            'There is no arrow from tail to the middle. A singly linked list has no backward arrow at all.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Array menyimpan elemen bersebelahan sehingga alamat elemen ke-i bisa dihitung langsung, O(1). Linked list hanya tahu head, jadi untuk mencapai node ke-i ia harus mengikuti next i kali, O(n). Linked list unggul saat menyisipkan atau menghapus di posisi yang sudah ditemukan, bukan saat akses acak.',
        'An array stores elements next to each other, so the address of element i can be computed directly, O(1). A linked list only knows head, so to reach node i it must follow next i times, O(n). Linked lists shine when inserting or deleting at a position already found, not for random access.',
      ),
    },
  ],
  glossary: [
    {
      id: 'node',
      term: t('Node', 'Node'),
      definition: t(
        'Satu elemen linked list: berisi nilai dan pointer next (pada doubly linked list juga prev).',
        'One element of a linked list: it holds a value and a next pointer (and prev in a doubly linked list).',
      ),
    },
    {
      id: 'head-tail',
      term: t('head dan tail', 'head and tail'),
      definition: t(
        'Penunjuk ke node pertama dan node terakhir. Pada list kosong keduanya null.',
        'Pointers to the first and the last node. In an empty list both are null.',
      ),
    },
    {
      id: 'traversal',
      term: t('Penelusuran (traversal)', 'Traversal'),
      definition: t(
        'Mengunjungi node satu per satu mulai dari head dengan mengikuti next sampai bertemu null.',
        'Visiting nodes one by one starting from head by following next until reaching null.',
      ),
    },
    {
      id: 'doubly-linked-list',
      term: t('Doubly linked list', 'Doubly linked list'),
      definition: t(
        'Linked list yang setiap node-nya punya panah next dan prev, sehingga bisa ditelusuri ke dua arah.',
        'A linked list whose nodes each have next and prev arrows, so it can be traversed in both directions.',
      ),
    },
  ],
  sources: [
    {
      id: 'clrs4', title: 'Cormen, Leiserson, Rivest & Stein, Introduction to Algorithms (§10.2 Linked lists)',
      url: 'https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/', version: '4th edition, MIT Press 2022', accessedOn: ACCESSED_ON,
    },
    {
      id: 'algs4', title: 'Sedgewick & Wayne, Algorithms (§1.3 Bags, Queues, and Stacks: linked lists)',
      url: 'https://algs4.cs.princeton.edu/13stacks/', version: '4th edition', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'insertAfter(T, N): N.next <- T.next; T.next <- N; if T = tail: tail <- N',
    'insertHead(N): N.next <- head; head <- N; if tail = null: tail <- N',
    'deleteHead(): if head = null: error "empty"; head <- head.next; if head = null: tail <- null',
    'deleteTail() (singly): if head = tail: head <- null; tail <- null; return',
    '  walk from head to the node P with P.next = tail; P.next <- null; tail <- P',
    'traverse(): cur <- head; while cur != null: visit(cur); cur <- cur.next',
  ],
  messages,
};
