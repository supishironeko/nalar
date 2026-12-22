import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the A05 simulator may emit. The content test checks both locales for each. */
export const A05_MESSAGE_KEYS = [
  'a05.preset.avlEmpty.title', 'a05.preset.avlEmpty.desc',
  'a05.preset.bstBalanced.title', 'a05.preset.bstBalanced.desc',
  'a05.preset.bstSkewed.title', 'a05.preset.bstSkewed.desc',
  'a05.act.insert', 'a05.act.delete', 'a05.act.traverse', 'a05.act.setMode',
  'a05.exp.insert', 'a05.exp.rotate', 'a05.exp.delete', 'a05.exp.traverse', 'a05.exp.setMode',
  'a05.pred.avlRoot',
  'a05.err.limitReason', 'a05.err.invalidValue', 'a05.err.duplicate', 'a05.err.notFound',
  'a05.grade.pass', 'a05.grade.fail',
] as const;

export type A05MessageKey = (typeof A05_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const A05_MESSAGE_PARAMS: Partial<Record<A05MessageKey, readonly string[]>> = {
  'a05.exp.insert': ['value', 'root'],
  'a05.exp.rotate': ['value', 'rotation', 'root'],
  'a05.exp.delete': ['value'],
  'a05.exp.traverse': ['kind', 'order'],
  'a05.exp.setMode': ['mode'],
};

const messages: Record<A05MessageKey, LocalizedText> = {
  'a05.preset.avlEmpty.title': t('AVL kosong', 'Empty AVL tree'),
  'a05.preset.avlEmpty.desc': t(
    'Pohon AVL tanpa node. Sisipkan nilai satu per satu dan amati kapan pohon berotasi agar selisih tinggi kiri dan kanan setiap node tetap paling banyak 1.',
    'An AVL tree with no nodes. Insert values one at a time and watch when the tree rotates to keep the left and right heights of every node within 1 of each other.',
  ),
  'a05.preset.bstBalanced.title': t('BST seimbang 7 node', 'Balanced 7-node BST'),
  'a05.preset.bstBalanced.desc': t(
    'BST hasil menyisipkan 50, 30, 70, 20, 40, 60, 80. Akar 50, setiap node punya dua anak kecuali daun. Cocok untuk mencoba penelusuran dan penghapusan.',
    'A BST built by inserting 50, 30, 70, 20, 40, 60, 80. Root 50, every node has two children except the leaves. Good for trying traversals and deletions.',
  ),
  'a05.preset.bstSkewed.title': t('BST miring', 'Skewed BST'),
  'a05.preset.bstSkewed.desc': t(
    'BST hasil menyisipkan 30, 20, 10 tanpa penyeimbangan. Hasilnya rantai ke kiri setinggi 3, mirip linked list.',
    'A BST built by inserting 30, 20, 10 with no balancing. The result is a left chain of height 3, much like a linked list.',
  ),
  'a05.act.insert': t('Sisipkan nilai', 'Insert value'),
  'a05.act.delete': t('Hapus nilai', 'Delete value'),
  'a05.act.traverse': t('Telusuri pohon', 'Traverse tree'),
  'a05.act.setMode': t('Ganti jenis pohon', 'Change tree type'),
  'a05.exp.insert': t(
    '{value} disisipkan tanpa rotasi. Akar sekarang {root}. Pada BST dan AVL, nilai lebih kecil turun ke kiri dan nilai lebih besar turun ke kanan sampai menemukan tempat kosong.',
    '{value} was inserted with no rotation. The root is now {root}. In a BST or AVL tree, smaller values go left and larger values go right until an empty spot is found.',
  ),
  'a05.exp.rotate': t(
    'Menyisipkan {value} membuat sebuah node tidak seimbang (selisih tinggi lebih dari 1). AVL melakukan rotasi {rotation}. Akar sekarang {root}. Urutan inorder tidak berubah, jadi pohon tetap BST yang sah.',
    'Inserting {value} unbalanced a node (height difference above 1). AVL performed a {rotation} rotation. The root is now {root}. The inorder order did not change, so the tree is still a valid BST.',
  ),
  'a05.exp.delete': t(
    '{value} dihapus. Bila node itu punya dua anak, nilainya diganti dengan successor in-order (nilai terkecil di subpohon kanan), lalu successor itu yang dihapus dari tempat asalnya.',
    '{value} was deleted. If that node had two children, its value was replaced by its in-order successor (the smallest value in the right subtree), and the successor was then removed from its old spot.',
  ),
  'a05.exp.traverse': t(
    'Penelusuran {kind}: {order}.',
    '{kind} traversal: {order}.',
  ),
  'a05.exp.setMode': t(
    'Jenis pohon diganti menjadi {mode} dan pohon dikosongkan. Sisipkan nilai lagi untuk melihat aturan jenis ini.',
    'The tree type changed to {mode} and the tree was emptied. Insert values again to see this type’s rules.',
  ),
  'a05.pred.avlRoot': t(
    'Sisipan ini memicu rotasi. Sebelum melihat hasil, tebak node mana yang akan menjadi akar.',
    'This insertion triggers a rotation. Before seeing the result, guess which node will become the root.',
  ),
  'a05.err.limitReason': t(
    'Pohon dibatasi 31 node (pohon penuh setinggi 5) agar setiap node tetap terlihat.',
    'The tree is capped at 31 nodes (a full tree of height 5) so every node stays visible.',
  ),
  'a05.err.invalidValue': t(
    'Nilai harus bilangan bulat. Pecahan dan teks ditolak, dan pohon tidak berubah.',
    'The value must be a whole number. Fractions and text are rejected, and the tree is unchanged.',
  ),
  'a05.err.duplicate': t(
    'Nilai itu sudah ada di pohon. Modul ini menolak duplikat, sehingga pohon tidak berubah.',
    'That value is already in the tree. This module rejects duplicates, so the tree is unchanged.',
  ),
  'a05.err.notFound': t(
    'Nilai itu tidak ada di pohon, jadi tidak ada yang dihapus.',
    'That value is not in the tree, so nothing was deleted.',
  ),
  'a05.grade.pass': t(
    'Berhasil. Bentuk pohon sesuai dengan target tantangan.',
    'Well done. The tree’s shape matches the challenge target.',
  ),
  'a05.grade.fail': t(
    'Belum sesuai. Periksa jenis pohon, akar, dan hasil penelusuran terhadap target.',
    'Not yet. Check the tree type, the root and the traversal result against the target.',
  ),
};

export const A05_CONTENT: ModuleContent = {
  moduleId: 'A05',
  contentVersion: 1,
  summary: t(
    'Binary search tree (BST) menyimpan nilai sehingga yang lebih kecil selalu di kiri dan yang lebih besar di kanan. Modul ini memperlihatkan bagaimana urutan sisipan menentukan bentuk BST, bagaimana AVL berotasi agar pohon tetap pendek, dan bagaimana node dengan dua anak dihapus.',
    'A binary search tree (BST) stores values so that smaller ones are always to the left and larger ones to the right. This module shows how insertion order decides a BST’s shape, how an AVL tree rotates to stay short, and how a node with two children is deleted.',
  ),
  objectives: [
    t(
      'Menyisipkan dan mencari nilai pada BST serta menjelaskan mengapa penelusuran inorder menghasilkan urutan terurut.',
      'Insert and search values in a BST and explain why an inorder traversal produces sorted order.',
    ),
    t(
      'Mengenali empat kasus ketidakseimbangan AVL (LL, RR, LR, RL) dan rotasi yang memperbaikinya.',
      'Recognise the four AVL imbalance cases (LL, RR, LR, RL) and the rotations that fix them.',
    ),
    t(
      'Menghapus node dengan dua anak memakai successor in-order.',
      'Delete a node with two children using the in-order successor.',
    ),
  ],
  analogy: {
    text: t(
      'Bayangkan rak buku perpustakaan yang diatur dengan papan petunjuk bercabang. Di setiap papan Anda bertanya: kode buku yang dicari lebih kecil atau lebih besar? Lebih kecil belok kiri, lebih besar belok kanan. Bila cabangnya seimbang, Anda hanya melewati sedikit papan. Bila semua buku baru selalu ditaruh di cabang paling kiri, Anda harus melewati papan satu per satu seperti antrean panjang. AVL adalah pustakawan yang menata ulang papan setiap kali satu sisi terlalu dalam.',
      'Picture library shelves organised by branching signposts. At each sign you ask: is the book code I want smaller or larger? Smaller means turn left, larger means turn right. If the branches are balanced, you pass only a few signs. If every new book always goes on the far-left branch, you must pass the signs one by one like a long queue. AVL is the librarian who reorganises the signs whenever one side gets too deep.',
    ),
    limits: t(
      'Analogi ini berhenti berlaku di beberapa titik. Papan di perpustakaan bisa punya banyak cabang, sedangkan binary tree hanya punya dua anak per node. Pustakawan bisa menata ulang seluruh rak kapan saja, sedangkan AVL hanya melakukan rotasi lokal di sekitar node yang tidak seimbang. Rak nyata juga boleh menyimpan dua salinan buku yang sama, sedangkan modul ini menolak nilai duplikat.',
      'The analogy breaks down in places. Library signs can have many branches, while a binary tree has only two children per node. A librarian can reorganise a whole shelf at any time, while AVL only performs local rotations around the unbalanced node. Real shelves may also hold two copies of the same book, while this module rejects duplicate values.',
    ),
  },
  example: t(
    'Sisipkan 30, 20, 10 ke BST biasa: hasilnya rantai 30 → 20 → 10 setinggi 3 dengan akar 30. Sisipkan urutan yang sama ke AVL: setelah 10 masuk, node 30 punya tinggi kiri 2 dan kanan 0 (kasus LL), jadi AVL memutar ke kanan di 30. Akar menjadi 20, preorder [20, 10, 30], tinggi 2. Pada BST 50, 30, 70, 20, 40, 60, 80, menghapus 50 (dua anak) mengganti akar dengan successor 60, dan inorder menjadi 20 30 40 60 70 80.',
    'Insert 30, 20, 10 into a plain BST: the result is the chain 30 → 20 → 10 of height 3 with root 30. Insert the same order into an AVL tree: after 10 goes in, node 30 has left height 2 and right height 0 (the LL case), so AVL rotates right at 30. The root becomes 20, preorder [20, 10, 30], height 2. In the BST 50, 30, 70, 20, 40, 60, 80, deleting 50 (two children) replaces the root with its successor 60, and the inorder becomes 20 30 40 60 70 80.',
  ),
  modelLimits: [
    t(
      'Kunci berupa bilangan bulat. Duplikat ditolak (pohon tidak berubah). Pustaka nyata bisa mengizinkan duplikat dengan aturan tertentu atau menyimpan hitungan.',
      'Keys are whole numbers. Duplicates are rejected (the tree is unchanged). Real libraries may allow duplicates under some rule or store a count.',
    ),
    t(
      'Konvensi tinggi: daun bertinggi 1 dan pohon kosong bertinggi 0. Faktor keseimbangan = tinggi kiri − tinggi kanan. Konvensi lain (daun = 0) mengubah angka tinggi yang ditampilkan, tetapi tidak mengubah keputusan rotasi.',
      'Height convention: a leaf has height 1 and an empty tree has height 0. Balance factor = left height − right height. Another convention (leaf = 0) changes the height numbers shown, but not the rotation decisions.',
    ),
    t(
      'Penghapusan node dua anak memakai successor in-order. Memakai predecessor in-order juga benar, tetapi menghasilkan bentuk pohon yang berbeda.',
      'Deleting a two-child node uses the in-order successor. Using the in-order predecessor is also correct, but gives a different tree shape.',
    ),
    t(
      'Mode "binary tree" mengisi node per tingkat dari kiri ke kanan tanpa aturan urutan, hanya untuk latihan penelusuran. Mengganti mode mengosongkan pohon. Pustaka nyata lebih sering memakai red-black tree atau B-tree daripada AVL.',
      'The "binary tree" mode fills nodes level by level from left to right with no ordering rule, just for practising traversals. Changing mode empties the tree. Real libraries more often use red-black trees or B-trees than AVL.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'avl-empty',
      title: t('Demo terpandu: 30, 20, 10 di AVL', 'Guided demo: 30, 20, 10 in an AVL tree'),
      body: t(
        'Pohon AVL dimulai kosong.\n\n1. Sisipkan 30. Ia menjadi akar.\n2. Sisipkan 20. Karena 20 < 30, ia menjadi anak kiri 30. Tinggi kiri 30 sekarang 1, kanan 0: masih seimbang.\n3. Sisipkan 10. Karena 10 < 30 dan 10 < 20, ia menjadi anak kiri 20. Sekarang tinggi kiri 30 adalah 2 dan kanan 0. Selisihnya 2, melebihi batas AVL.\n\nSebelum melihat hasil, tebak akar barunya. AVL melakukan rotasi kanan di 30: 20 naik menjadi akar, 30 turun menjadi anak kanan 20, dan 10 tetap anak kiri. Preorder sekarang [20, 10, 30] dan tinggi pohon turun dari 3 menjadi 2.',
        'The AVL tree starts empty.\n\n1. Insert 30. It becomes the root.\n2. Insert 20. Since 20 < 30, it becomes 30’s left child. 30’s left height is now 1 and its right height 0: still balanced.\n3. Insert 10. Since 10 < 30 and 10 < 20, it becomes 20’s left child. Now 30’s left height is 2 and its right height 0. The difference is 2, beyond the AVL limit.\n\nBefore seeing the result, guess the new root. AVL performs a right rotation at 30: 20 moves up to be the root, 30 moves down to be 20’s right child, and 10 stays the left child. Preorder is now [20, 10, 30] and the tree height drops from 3 to 2.',
      ),
    },
    {
      id: 'bst-order',
      presetId: 'bst-balanced',
      title: t('Aturan BST dan empat penelusuran', 'The BST rule and four traversals'),
      body: t(
        'Aturan BST: untuk setiap node, semua nilai di subpohon kiri lebih kecil dan semua nilai di subpohon kanan lebih besar. Mencari nilai cukup mengikuti satu jalur dari akar, jadi biayanya sebanding dengan tinggi pohon.\n\nPada preset ini (50, 30, 70, 20, 40, 60, 80), coba keempat penelusuran:\n\n- Inorder (kiri, node, kanan): 20 30 40 50 60 70 80. Selalu terurut pada BST, karena aturan BST menjamin semua yang di kiri lebih kecil.\n- Preorder (node, kiri, kanan): 50 30 20 40 70 60 80. Berguna untuk menyalin bentuk pohon.\n- Postorder (kiri, kanan, node): 20 40 30 60 80 70 50. Berguna saat anak harus diproses sebelum induknya.\n- Level-order (per tingkat): 50 30 70 20 40 60 80.',
        'The BST rule: for every node, all values in the left subtree are smaller and all values in the right subtree are larger. Searching just follows one path from the root, so the cost grows with the tree’s height.\n\nOn this preset (50, 30, 70, 20, 40, 60, 80), try all four traversals:\n\n- Inorder (left, node, right): 20 30 40 50 60 70 80. Always sorted in a BST, because the BST rule guarantees everything to the left is smaller.\n- Preorder (node, left, right): 50 30 20 40 70 60 80. Useful for copying the tree’s shape.\n- Postorder (left, right, node): 20 40 30 60 80 70 50. Useful when children must be handled before their parent.\n- Level-order (level by level): 50 30 70 20 40 60 80.',
      ),
    },
    {
      id: 'skew-and-avl',
      presetId: 'bst-skewed',
      title: t('Mengapa BST bisa miring, dan empat rotasi AVL', 'Why a BST can skew, and the four AVL rotations'),
      body: t(
        'BST tidak menyeimbangkan diri. Bila nilai datang terurut (30, 20, 10 atau 1, 2, 3, ...), setiap nilai baru selalu menjadi anak di sisi yang sama. Pohon menjadi rantai setinggi n, dan pencarian sama lambatnya dengan linked list.\n\nAVL menjaga agar di setiap node selisih tinggi kiri dan kanan paling banyak 1. Bila sisipan melanggar aturan ini, AVL memilih satu dari empat kasus berdasarkan jalur dari node yang tidak seimbang ke nilai baru:\n\n- LL (kiri-kiri), contoh 30, 20, 10: rotasi kanan.\n- RR (kanan-kanan), contoh 10, 20, 30: rotasi kiri.\n- LR (kiri-kanan), contoh 30, 10, 20: rotasi kiri di anak, lalu rotasi kanan.\n- RL (kanan-kiri), contoh 10, 30, 20: rotasi kanan di anak, lalu rotasi kiri.\n\nKeempatnya berakhir dengan akar 20 dan preorder [20, 10, 30]. Rotasi tidak pernah mengubah urutan inorder.',
        'A BST does not balance itself. If values arrive in order (30, 20, 10 or 1, 2, 3, ...), every new value always becomes a child on the same side. The tree becomes a chain of height n, and searching is as slow as a linked list.\n\nAVL keeps the left and right heights of every node within 1 of each other. When an insertion breaks this rule, AVL picks one of four cases based on the path from the unbalanced node to the new value:\n\n- LL (left-left), e.g. 30, 20, 10: right rotation.\n- RR (right-right), e.g. 10, 20, 30: left rotation.\n- LR (left-right), e.g. 30, 10, 20: left rotation at the child, then right rotation.\n- RL (right-left), e.g. 10, 30, 20: right rotation at the child, then left rotation.\n\nAll four end with root 20 and preorder [20, 10, 30]. A rotation never changes the inorder order.',
      ),
    },
    {
      id: 'delete-two-children',
      presetId: 'bst-balanced',
      title: t('Menghapus node dengan dua anak', 'Deleting a node with two children'),
      body: t(
        'Ada tiga kasus penghapusan:\n\n1. Daun: lepaskan saja.\n2. Satu anak: anak itu naik menggantikan node yang dihapus.\n3. Dua anak: node tidak bisa dilepas begitu saja karena ia punya dua subpohon yang harus tetap tersambung.\n\nUntuk kasus 3, modul ini memakai successor in-order: nilai terkecil di subpohon kanan. Caranya, turun sekali ke kanan, lalu terus ke kiri sampai mentok. Nilai itu disalin ke node yang akan dihapus, lalu node successor dihapus dari tempat asalnya (successor paling banyak punya satu anak kanan, jadi ia jatuh ke kasus 1 atau 2).\n\nPada preset ini, menghapus 50 membuat 60 naik menjadi akar. Inorder tetap terurut: 20 30 40 60 70 80.',
        'There are three deletion cases:\n\n1. A leaf: just remove it.\n2. One child: that child moves up to replace the deleted node.\n3. Two children: the node cannot simply be removed, because both of its subtrees must stay attached.\n\nFor case 3, this module uses the in-order successor: the smallest value in the right subtree. Go right once, then keep going left until you cannot. That value is copied into the node being deleted, and then the successor node is removed from its old spot (a successor has at most one right child, so it falls into case 1 or 2).\n\nOn this preset, deleting 50 makes 60 move up to be the root. The inorder stays sorted: 20 30 40 60 70 80.',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'bst-always-balanced',
      mistake: t(
        'Menganggap pencarian di BST selalu O(log n).',
        'Assuming a BST search is always O(log n).',
      ),
      why: t(
        'Contoh di buku biasanya BST yang seimbang, sehingga tinggi log n terasa otomatis.',
        'Textbook examples are usually balanced BSTs, so a log n height feels automatic.',
      ),
      fix: t(
        'Tinggi BST bergantung pada urutan sisipan. Data terurut membuat rantai setinggi n. Pakai pohon yang menyeimbangkan diri (AVL, red-black) bila urutan data tidak bisa dikendalikan.',
        'A BST’s height depends on insertion order. Sorted data makes a chain of height n. Use a self-balancing tree (AVL, red-black) when you cannot control the data order.',
      ),
    },
    {
      id: 'wrong-rotation-case',
      mistake: t(
        'Melakukan satu rotasi saja untuk kasus LR atau RL.',
        'Doing a single rotation for the LR or RL case.',
      ),
      why: t(
        'Kasus LL dan LR sama-sama "berat ke kiri", sehingga rotasi kanan terasa cukup. Pada LR, rotasi kanan tunggal justru memindahkan ketidakseimbangan ke sisi lain.',
        'LL and LR are both "left-heavy", so a right rotation feels enough. In LR, a single right rotation just moves the imbalance to the other side.',
      ),
      fix: t(
        'Lihat arah dua langkah dari node yang tidak seimbang ke nilai baru. Bila arahnya berbelok (kiri lalu kanan, atau kanan lalu kiri), lakukan dua rotasi.',
        'Look at the direction of the two steps from the unbalanced node to the new value. If the path bends (left then right, or right then left), do two rotations.',
      ),
    },
    {
      id: 'delete-replace-with-child',
      mistake: t(
        'Menghapus node dua anak dengan menaikkan salah satu anaknya begitu saja.',
        'Deleting a two-child node by simply moving one of its children up.',
      ),
      why: t(
        'Cara ini benar untuk node satu anak, sehingga terasa bisa dipakai juga untuk dua anak.',
        'That works for a one-child node, so it feels usable for two children as well.',
      ),
      fix: t(
        'Untuk dua anak, ganti nilainya dengan successor in-order (atau predecessor, asalkan konsisten), lalu hapus successor dari tempat asalnya. Periksa bahwa inorder tetap terurut.',
        'For two children, replace the value with the in-order successor (or predecessor, as long as you are consistent), then delete the successor from its old spot. Check that the inorder stays sorted.',
      ),
    },
  ],
  challenges: [
    {
      id: 'a05-ch-avl-ll',
      kind: 'concept',
      difficulty: 'intermediate',
      presetId: 'avl-empty',
      title: t('Pohon yang memperbaiki diri', 'A tree that fixes itself'),
      scenario: t(
        'Sistem pendaftaran mata kuliah menyimpan kode kelas dalam pohon. Kelas didaftarkan dengan nomor menurun: 30, 20, 10. Tim ingin pencarian tetap cepat walau data masuk terurut.',
        'A course registration system stores class codes in a tree. Classes are registered with decreasing numbers: 30, 20, 10. The team wants searches to stay fast even when data arrives sorted.',
      ),
      prediction: t(
        'Setelah 30, 20, 10 disisipkan ke pohon AVL, nilai mana yang menjadi akar, dan berapa tinggi pohonnya?',
        'After 30, 20, 10 are inserted into an AVL tree, which value becomes the root, and how tall is the tree?',
      ),
      mission: t(
        'Pada pohon AVL, sisipkan tiga nilai sehingga akar akhirnya 20 dengan preorder 20, 10, 30.',
        'In the AVL tree, insert three values so the final root is 20 with preorder 20, 10, 30.',
      ),
      hints: [
        t(
          'Sisipkan 30, lalu 20, lalu 10. Perhatikan tinggi kiri dan kanan node 30 setelah setiap sisipan.',
          'Insert 30, then 20, then 10. Watch the left and right heights of node 30 after each insertion.',
        ),
        t(
          'Setelah 10 masuk, node 30 berat ke kiri dua tingkat, dan nilai baru juga berada di kiri anak kirinya. Itu kasus LL.',
          'After 10 goes in, node 30 is two levels left-heavy, and the new value is also left of its left child. That is the LL case.',
        ),
        t(
          'Kasus LL diperbaiki dengan satu rotasi kanan di 30. Urutan 10, 20, 30 (RR), 30, 10, 20 (LR), atau 10, 30, 20 (RL) juga menghasilkan bentuk yang sama.',
          'The LL case is fixed with one right rotation at 30. The orders 10, 20, 30 (RR), 30, 10, 20 (LR) or 10, 30, 20 (RL) also give the same shape.',
        ),
      ],
      acceptance: t(
        'Pohon dalam mode AVL dengan akar 20 dan preorder tepat 20, 10, 30.',
        'The tree is in AVL mode with root 20 and preorder exactly 20, 10, 30.',
      ),
      discussion: t(
        'Jawaban prediksi: akar 20, tinggi 2. Tanpa AVL, urutan yang sama menghasilkan rantai setinggi 3 dengan akar 30, seperti preset BST miring. Selisih ini tampak kecil untuk tiga node, tetapi untuk 1.000.000 nilai terurut, BST biasa setinggi 1.000.000 sedangkan AVL tetap sekitar 20 sampai 28 tingkat. Rotasi hanya mengubah beberapa pointer di sekitar node yang tidak seimbang dan tidak pernah mengubah urutan inorder.',
        'Prediction answer: root 20, height 2. Without AVL, the same order gives a chain of height 3 with root 30, like the skewed BST preset. The gap looks small for three nodes, but for 1,000,000 sorted values a plain BST is 1,000,000 levels tall while an AVL tree stays around 20 to 28 levels. A rotation changes only a few pointers around the unbalanced node and never changes the inorder order.',
      ),
    },
    {
      id: 'a05-ch-delete-two-children',
      kind: 'application',
      difficulty: 'intermediate',
      presetId: 'bst-balanced',
      title: t('Hapus akar yang punya dua anak', 'Delete a root with two children'),
      scenario: t(
        'Direktori dosen disimpan sebagai BST berdasarkan nomor ruang: 50, 30, 70, 20, 40, 60, 80. Ruang 50 ditutup permanen dan harus dihapus tanpa merusak urutan pencarian.',
        'A lecturer directory is stored as a BST by room number: 50, 30, 70, 20, 40, 60, 80. Room 50 is closed for good and must be removed without breaking the search order.',
      ),
      mission: t(
        'Hapus 50 dari BST. Akar baru harus 60 dan inorder harus 20, 30, 40, 60, 70, 80.',
        'Delete 50 from the BST. The new root must be 60 and the inorder must be 20, 30, 40, 60, 70, 80.',
      ),
      hints: [
        t(
          'Node 50 punya dua anak. Nilai apa yang bisa menggantikannya tanpa melanggar aturan BST?',
          'Node 50 has two children. Which value can replace it without breaking the BST rule?',
        ),
        t(
          'Successor in-order adalah nilai terkecil di subpohon kanan: turun ke kanan sekali, lalu ke kiri sampai mentok.',
          'The in-order successor is the smallest value in the right subtree: go right once, then left until you cannot.',
        ),
        t(
          'Dari 50, ke kanan ke 70, lalu ke kiri ke 60. Hapus 50 dan simulator akan menaikkan 60 ke akar.',
          'From 50, go right to 70, then left to 60. Delete 50 and the simulator will move 60 up to the root.',
        ),
      ],
      acceptance: t(
        'Akar pohon bernilai 60 dan penelusuran inorder menghasilkan tepat 20, 30, 40, 60, 70, 80.',
        'The tree’s root holds 60 and an inorder traversal gives exactly 20, 30, 40, 60, 70, 80.',
      ),
      discussion: t(
        '60 dipilih karena ia nilai terkecil yang masih lebih besar dari semua nilai di subpohon kiri (20, 30, 40) dan lebih kecil dari sisa subpohon kanan (70, 80). Itulah sebabnya aturan BST tetap terpenuhi. Predecessor in-order (40) juga sah dan akan memberi akar 40. Yang penting adalah konsisten dan memeriksa bahwa inorder tetap terurut setelah penghapusan.',
        '60 is chosen because it is the smallest value that is still larger than everything in the left subtree (20, 30, 40) and smaller than the rest of the right subtree (70, 80). That is why the BST rule still holds. The in-order predecessor (40) is also valid and would give root 40. What matters is being consistent and checking that the inorder stays sorted after the deletion.',
      ),
    },
  ],
  quiz: [
    {
      id: 'a05-q1-ll-rotation',
      prompt: t(
        'Nilai 30, 20, 10 disisipkan berurutan ke pohon AVL kosong. Apa yang terjadi?',
        'The values 30, 20, 10 are inserted in that order into an empty AVL tree. What happens?',
      ),
      options: [
        {
          id: 'a',
          text: t('Tidak ada rotasi; akar tetap 30.', 'No rotation; the root stays 30.'),
          feedback: t(
            'Itu perilaku BST biasa. Pada AVL, node 30 menjadi tidak seimbang dengan selisih tinggi 2.',
            'That is plain BST behaviour. In an AVL tree, node 30 becomes unbalanced with a height difference of 2.',
          ),
        },
        {
          id: 'b',
          text: t('Rotasi kanan di 30 (kasus LL); akar menjadi 20.', 'A right rotation at 30 (LL case); the root becomes 20.'),
          feedback: t(
            'Benar. Preorder akhirnya [20, 10, 30].',
            'Correct. The final preorder is [20, 10, 30].',
          ),
        },
        {
          id: 'c',
          text: t('Rotasi kiri di 30; akar menjadi 10.', 'A left rotation at 30; the root becomes 10.'),
          feedback: t(
            'Pohon berat ke kiri, jadi rotasinya ke kanan. Akar baru adalah nilai tengah, 20.',
            'The tree is left-heavy, so the rotation goes right. The new root is the middle value, 20.',
          ),
        },
        {
          id: 'd',
          text: t('Rotasi ganda kiri-kanan; akar menjadi 20.', 'A left-right double rotation; the root becomes 20.'),
          feedback: t(
            'Akarnya benar, tetapi rotasi ganda hanya untuk kasus LR, misalnya urutan 30, 10, 20.',
            'The root is right, but a double rotation is only for the LR case, such as the order 30, 10, 20.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Setelah 10 masuk, tinggi kiri 30 adalah 2 dan tinggi kanannya 0. Nilai baru ada di kiri dari anak kiri, jadi ini kasus LL. Satu rotasi kanan di 30 menaikkan 20 menjadi akar dengan 10 di kiri dan 30 di kanan. Tinggi turun dari 3 menjadi 2.',
        'After 10 goes in, 30’s left height is 2 and its right height 0. The new value is left of the left child, so this is the LL case. One right rotation at 30 lifts 20 to the root with 10 on the left and 30 on the right. Height drops from 3 to 2.',
      ),
    },
    {
      id: 'a05-q2-inorder',
      prompt: t(
        'BST dibangun dari 50, 30, 70, 20, 40, 60, 80. Penelusuran mana yang menghasilkan 20 30 40 50 60 70 80?',
        'A BST is built from 50, 30, 70, 20, 40, 60, 80. Which traversal gives 20 30 40 50 60 70 80?',
      ),
      options: [
        {
          id: 'a',
          text: t('Preorder.', 'Preorder.'),
          feedback: t(
            'Preorder mencetak node sebelum anak-anaknya: 50 30 20 40 70 60 80.',
            'Preorder prints a node before its children: 50 30 20 40 70 60 80.',
          ),
        },
        {
          id: 'b',
          text: t('Level-order.', 'Level-order.'),
          feedback: t(
            'Level-order mencetak per tingkat: 50 30 70 20 40 60 80.',
            'Level-order prints level by level: 50 30 70 20 40 60 80.',
          ),
        },
        {
          id: 'c',
          text: t('Inorder.', 'Inorder.'),
          feedback: t(
            'Benar. Inorder pada BST selalu menghasilkan urutan naik.',
            'Correct. Inorder on a BST always gives ascending order.',
          ),
        },
        {
          id: 'd',
          text: t('Postorder.', 'Postorder.'),
          feedback: t(
            'Postorder mencetak node setelah kedua anaknya: 20 40 30 60 80 70 50.',
            'Postorder prints a node after both its children: 20 40 30 60 80 70 50.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Inorder mengunjungi subpohon kiri, lalu node, lalu subpohon kanan. Karena semua nilai di kiri lebih kecil dan semua di kanan lebih besar, hasilnya selalu terurut naik. Ini juga cara cepat memeriksa apakah sebuah pohon masih BST yang sah.',
        'Inorder visits the left subtree, then the node, then the right subtree. Since everything on the left is smaller and everything on the right is larger, the result is always ascending. It is also a quick way to check whether a tree is still a valid BST.',
      ),
    },
    {
      id: 'a05-q3-successor',
      prompt: t(
        'Pada BST 50, 30, 70, 20, 40, 60, 80, node 50 dihapus memakai successor in-order. Nilai mana yang menjadi akar baru?',
        'In the BST 50, 30, 70, 20, 40, 60, 80, node 50 is deleted using the in-order successor. Which value becomes the new root?',
      ),
      options: [
        {
          id: 'a',
          text: t('70, anak kanan 50.', '70, the right child of 50.'),
          feedback: t(
            'Menaikkan 70 akan menempatkan 60 di kiri 70 sekaligus perlu menyambungkan subpohon 30. Successor adalah nilai terkecil di kanan, bukan anak kanan langsung.',
            'Lifting 70 would leave 60 to its left while the 30 subtree also needs a home. The successor is the smallest value on the right, not the right child itself.',
          ),
        },
        {
          id: 'b',
          text: t('40, nilai terbesar di subpohon kiri.', '40, the largest value in the left subtree.'),
          feedback: t(
            '40 adalah predecessor. Itu sah bila konvensinya predecessor, tetapi modul ini memakai successor.',
            '40 is the predecessor. It is valid under a predecessor convention, but this module uses the successor.',
          ),
        },
        {
          id: 'c',
          text: t('60, nilai terkecil di subpohon kanan.', '60, the smallest value in the right subtree.'),
          feedback: t(
            'Benar. Inorder setelah penghapusan: 20 30 40 60 70 80.',
            'Correct. The inorder after deletion: 20 30 40 60 70 80.',
          ),
        },
        {
          id: 'd',
          text: t('30, anak kiri 50.', '30, the left child of 50.'),
          feedback: t(
            'Menaikkan 30 membuat 40 harus pindah ke kanan 30 bersama 70 dan seterusnya. Itu bukan aturan successor.',
            'Lifting 30 would force 40 to share 30’s right side with 70 and beyond. That is not the successor rule.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Successor in-order dari 50 dicari dengan turun ke kanan ke 70, lalu ke kiri sejauh mungkin: 60. Nilai 60 disalin ke akar, lalu daun 60 yang lama dihapus. Semua nilai di kiri (20, 30, 40) masih lebih kecil dari 60 dan semua di kanan (70, 80) masih lebih besar.',
        'The in-order successor of 50 is found by going right to 70, then left as far as possible: 60. The value 60 is copied into the root, then the old leaf 60 is removed. Everything on the left (20, 30, 40) is still smaller than 60 and everything on the right (70, 80) is still larger.',
      ),
    },
    {
      id: 'a05-q4-skewed-height',
      prompt: t(
        'Nilai 1 sampai 7 disisipkan berurutan. Berapa tinggi BST biasa dan pohon AVL yang terbentuk (daun bertinggi 1)?',
        'The values 1 to 7 are inserted in order. What are the heights of the resulting plain BST and AVL tree (a leaf has height 1)?',
      ),
      options: [
        {
          id: 'a',
          text: t('BST 7, AVL 3 dengan akar 4.', 'BST 7, AVL 3 with root 4.'),
          feedback: t(
            'Benar. BST menjadi rantai ke kanan, sedangkan AVL menjadi pohon penuh dengan preorder [4, 2, 1, 3, 6, 5, 7].',
            'Correct. The BST becomes a chain to the right, while the AVL tree becomes a full tree with preorder [4, 2, 1, 3, 6, 5, 7].',
          ),
        },
        {
          id: 'b',
          text: t('Keduanya 3, karena 7 node selalu muat dalam 3 tingkat.', 'Both 3, because 7 nodes always fit in 3 levels.'),
          feedback: t(
            '7 node bisa muat dalam 3 tingkat, tetapi BST biasa tidak menata ulang diri sehingga menjadi rantai.',
            '7 nodes can fit in 3 levels, but a plain BST does not rearrange itself, so it becomes a chain.',
          ),
        },
        {
          id: 'c',
          text: t('BST 7, AVL 7.', 'BST 7, AVL 7.'),
          feedback: t(
            'AVL justru dibuat untuk mencegah rantai seperti ini dengan rotasi.',
            'AVL exists precisely to prevent chains like this by rotating.',
          ),
        },
        {
          id: 'd',
          text: t('BST 3, AVL 7.', 'BST 3, AVL 7.'),
          feedback: t(
            'Itu terbalik. Data terurut membuat BST biasa miring, bukan AVL.',
            'That is backwards. Sorted data skews the plain BST, not the AVL tree.',
          ),
        },
      ],
      correctOptionId: 'a',
      explanation: t(
        'Pada BST biasa, setiap nilai baru lebih besar dari semua sebelumnya, jadi selalu menjadi anak kanan node terakhir: tinggi 7. AVL melakukan rotasi RR saat menyisipkan 3, 5, 6, dan 7, sehingga hasilnya pohon penuh setinggi 3 dengan akar 4.',
        'In a plain BST, every new value is larger than all the earlier ones, so it always becomes the right child of the last node: height 7. AVL performs RR rotations when inserting 3, 5, 6 and 7, so the result is a full tree of height 3 with root 4.',
      ),
    },
  ],
  glossary: [
    {
      id: 'bst',
      term: t('Binary search tree (BST)', 'Binary search tree (BST)'),
      definition: t(
        'Pohon biner dengan aturan: semua nilai di subpohon kiri lebih kecil dan semua nilai di subpohon kanan lebih besar dari node.',
        'A binary tree with the rule: every value in the left subtree is smaller and every value in the right subtree is larger than the node.',
      ),
    },
    {
      id: 'balance-factor',
      term: t('Faktor keseimbangan', 'Balance factor'),
      definition: t(
        'Tinggi subpohon kiri dikurangi tinggi subpohon kanan. AVL menjaga nilainya −1, 0, atau 1 di setiap node.',
        'The height of the left subtree minus the height of the right subtree. AVL keeps it at −1, 0 or 1 at every node.',
      ),
    },
    {
      id: 'rotation',
      term: t('Rotasi', 'Rotation'),
      definition: t(
        'Perubahan lokal beberapa pointer yang menaikkan satu anak menjadi induk tanpa mengubah urutan inorder.',
        'A local change of a few pointers that lifts a child to become the parent without changing the inorder order.',
      ),
    },
    {
      id: 'inorder-successor',
      term: t('Successor in-order', 'In-order successor'),
      definition: t(
        'Nilai terkecil yang lebih besar dari sebuah node: nilai paling kiri di subpohon kanannya.',
        'The smallest value larger than a node: the leftmost value in its right subtree.',
      ),
    },
  ],
  sources: [
    {
      id: 'clrs4', title: 'Cormen, Leiserson, Rivest & Stein, Introduction to Algorithms (Ch. 12 Binary Search Trees, Problem 13-3 AVL trees)',
      url: 'https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/', version: '4th edition, MIT Press 2022', accessedOn: ACCESSED_ON,
    },
    {
      id: 'algs4-bst', title: 'Sedgewick & Wayne, Algorithms (§3.2 Binary Search Trees)',
      url: 'https://algs4.cs.princeton.edu/32bst/', version: '4th edition', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'insert(node, v): if node = null: return new(v)',
    '  if v < node.v: node.left <- insert(node.left, v) else: node.right <- insert(node.right, v)',
    '  update height(node); bf <- h(left) - h(right)',
    '  if bf > 1 and v < node.left.v: return rotateRight(node)          # LL',
    '  if bf > 1: node.left <- rotateLeft(node.left); return rotateRight(node)   # LR',
    '  if bf < -1 and v > node.right.v: return rotateLeft(node)         # RR',
    '  if bf < -1: node.right <- rotateRight(node.right); return rotateLeft(node) # RL',
    'delete two children: s <- min(node.right); node.v <- s.v; node.right <- delete(node.right, s.v)',
  ],
  messages,
};
