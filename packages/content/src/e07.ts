import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the E07 simulator may emit. The content test checks both locales for each. */
export const E07_MESSAGE_KEYS = [
  'e07.preset.rotScale.title', 'e07.preset.rotScale.desc',
  'e07.preset.identity.title', 'e07.preset.identity.desc',
  'e07.preset.singular.title', 'e07.preset.singular.desc',
  'e07.act.setOrder', 'e07.act.setMatrix', 'e07.act.checkDim',
  'e07.exp.order', 'e07.exp.singular', 'e07.exp.transform', 'e07.exp.dimValid',
  'e07.pred.nonCommutative',
  'e07.err.dimensionMismatch', 'e07.err.limitReason',
  'e07.grade.pass', 'e07.grade.fail',
] as const;

export type E07MessageKey = (typeof E07_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const E07_MESSAGE_PARAMS: Partial<Record<E07MessageKey, readonly string[]>> = {
  'e07.exp.order': ['order', 'x', 'y'],
  'e07.exp.singular': ['det', 'x', 'y'],
  'e07.exp.transform': ['det', 'x', 'y'],
};

const messages: Record<E07MessageKey, LocalizedText> = {
  'e07.preset.rotScale.title': t('Rotasi dan skala: urutan penting', 'Rotation and scaling: order matters'),
  'e07.preset.rotScale.desc': t(
    'A = R (rotasi 90° berlawanan jarum jam) = [[0, −1], [1, 0]], B = S (skala ×2 pada sumbu x) = [[2, 0], [0, 1]], p = (1, 0). Bandingkan R·S·p dengan S·R·p.',
    'A = R (90° counter-clockwise rotation) = [[0, −1], [1, 0]], B = S (×2 scale on the x-axis) = [[2, 0], [0, 1]], p = (1, 0). Compare R·S·p with S·R·p.',
  ),
  'e07.preset.identity.title': t('Matriks identitas', 'The identity matrix'),
  'e07.preset.identity.desc': t(
    'A = B = I = [[1, 0], [0, 1]] dan p = (3, −2). Identitas tidak mengubah vektor apa pun: I·p = p. Ubah A untuk melihat transformasi lain.',
    'A = B = I = [[1, 0], [0, 1]] and p = (3, −2). The identity changes no vector: I·p = p. Change A to see other transformations.',
  ),
  'e07.preset.singular.title': t('Matriks singular: bidang runtuh', 'A singular matrix: the plane collapses'),
  'e07.preset.singular.desc': t(
    'A = [[1, 2], [2, 4]] punya determinan 0. Kolom keduanya dua kali kolom pertama, sehingga seluruh bidang dipetakan ke satu garis dan tidak bisa dibalik.',
    'A = [[1, 2], [2, 4]] has determinant 0. Its second column is twice the first, so the whole plane is mapped onto one line and cannot be undone.',
  ),
  'e07.act.setOrder': t('Ubah urutan perkalian', 'Change the multiplication order'),
  'e07.act.setMatrix': t('Ubah matriks A', 'Change matrix A'),
  'e07.act.checkDim': t('Cek dimensi perkalian', 'Check multiplication dimensions'),
  'e07.exp.order': t(
    'Urutan {order}: matriks gabungan adalah perkalian dua matriks dalam urutan itu, lalu diterapkan ke p. Hasilnya ({x}, {y}). Dengan vektor kolom, matriks paling kanan bekerja lebih dulu.',
    'Order {order}: the combined matrix is the product of the two matrices in that order, then applied to p. The result is ({x}, {y}). With column vectors, the rightmost matrix acts first.',
  ),
  'e07.exp.singular': t(
    'Determinan matriks gabungan = {det}, jadi matriks ini singular. Seluruh bidang runtuh ke sebuah garis (atau titik); p menjadi ({x}, {y}), dan transformasi ini tidak punya invers.',
    'The combined matrix’s determinant = {det}, so it is singular. The whole plane collapses onto a line (or a point); p becomes ({x}, {y}), and this transformation has no inverse.',
  ),
  'e07.exp.transform': t(
    'Matriks gabungan baru punya determinan {det}: luas setiap bentuk dikali |{det}|, dan tanda negatif berarti orientasinya dicerminkan. p menjadi ({x}, {y}).',
    'The new combined matrix has determinant {det}: every shape’s area is multiplied by |{det}|, and a negative sign means its orientation is mirrored. p becomes ({x}, {y}).',
  ),
  'e07.exp.dimValid': t(
    'Dimensi cocok: jumlah kolom matriks kiri sama dengan jumlah baris matriks kanan, jadi perkalian terdefinisi.',
    'The dimensions match: the left matrix’s column count equals the right matrix’s row count, so the product is defined.',
  ),
  'e07.pred.nonCommutative': t(
    'Sebelum melangkah: bila urutan perkalian dibalik, apakah titik p berakhir di tempat yang sama? Hitung kedua hasilnya.',
    'Before stepping: if the multiplication order is reversed, does the point p end up in the same place? Work out both results.',
  ),
  'e07.err.dimensionMismatch': t(
    'Perkalian tidak terdefinisi: jumlah kolom matriks kiri harus sama dengan jumlah baris matriks kanan. Misalnya 2×3 dikali 2×2 ditolak karena 3 ≠ 2.',
    'The product is undefined: the left matrix’s column count must equal the right matrix’s row count. For example 2×3 times 2×2 is refused because 3 ≠ 2.',
  ),
  'e07.err.limitReason': t(
    'Simulator hanya memakai matriks 2×2 dan vektor 2D agar setiap angka dan bentuk hasilnya bisa digambar di bidang.',
    'The simulator only uses 2×2 matrices and 2D vectors so every number and the resulting shape can be drawn on the plane.',
  ),
  'e07.grade.pass': t(
    'Berhasil. Matriks dan urutan yang dipakai menghasilkan keadaan yang diminta misi.',
    'Well done. The matrices and order used produce the state the mission asks for.',
  ),
  'e07.grade.fail': t(
    'Belum sesuai misi. Periksa urutan perkalian dan isi matriks A, lalu bandingkan hasil p dan determinannya dengan target.',
    'Not what the mission asks yet. Check the multiplication order and the entries of matrix A, then compare the resulting p and determinant with the target.',
  ),
};

export const E07_CONTENT: ModuleContent = {
  moduleId: 'E07',
  contentVersion: 1,
  summary: t(
    'Matriks 2×2 adalah cara ringkas menulis transformasi bidang: rotasi, skala, geser (shear), dan pencerminan. Modul ini memakai konvensi vektor kolom p′ = M·p, menunjukkan bahwa urutan perkalian matriks mengubah hasil, dan bahwa determinan menyatakan seberapa besar luas berubah, termasuk saat bidang runtuh menjadi garis.',
    'A 2×2 matrix is a compact way to write a transformation of the plane: rotation, scaling, shear and reflection. This module uses the column-vector convention p′ = M·p, shows that the order of matrix multiplication changes the result, and that the determinant says how much area changes, including when the plane collapses into a line.',
  ),
  objectives: [
    t(
      'Menerapkan matriks 2×2 ke vektor dengan konvensi kolom p′ = M·p dan mengalikan dua matriks 2×2.',
      'Apply a 2×2 matrix to a vector with the column convention p′ = M·p and multiply two 2×2 matrices.',
    ),
    t(
      'Menjelaskan mengapa "terapkan S lalu R" ditulis R·S, dan mengapa R·S·p ≠ S·R·p.',
      'Explain why "apply S, then R" is written R·S, and why R·S·p ≠ S·R·p.',
    ),
    t(
      'Menghitung determinan dan menafsirkannya sebagai faktor luas; mengenali matriks singular (det = 0) dan perkalian dengan dimensi yang tidak cocok.',
      'Compute a determinant and read it as an area factor; recognise singular matrices (det = 0) and products with mismatched dimensions.',
    ),
  ],
  analogy: {
    text: t(
      'Bayangkan mengedit foto di ponsel dengan dua tombol: "putar 90°" dan "lebarkan dua kali ke samping". Bila Anda melebarkan dulu lalu memutar, hasilnya foto yang memanjang ke atas. Bila Anda memutar dulu lalu melebarkan, hasilnya memanjang ke samping. Tombolnya sama, urutannya beda, hasilnya beda. Itulah perkalian matriks: urutannya penting.',
      'Picture editing a photo on your phone with two buttons: "rotate 90°" and "stretch twice as wide". If you stretch first and then rotate, the photo ends up tall. If you rotate first and then stretch, it ends up wide. Same buttons, different order, different result. That is matrix multiplication: order matters.',
    ),
    limits: t(
      'Analogi ini tidak sempurna. Aplikasi foto biasanya memutar di sekitar tengah gambar dan bisa memotong tepinya, sedangkan matriks 2×2 selalu memutar di sekitar titik asal (0, 0) dan tidak bisa menggeser (translasi) tanpa matriks 3×3 homogen. Layar ponsel juga memakai sumbu y yang mengarah ke bawah, kebalikan dari bidang matematika, sehingga "berlawanan jarum jam" bisa tampak searah jarum jam di layar. Dan tombol "singular" tidak ada di aplikasi foto: transformasi yang meruntuhkan gambar menjadi garis tidak bisa dibatalkan.',
      'This analogy is not perfect. A photo app usually rotates around the picture’s centre and may crop its edges, while a 2×2 matrix always rotates around the origin (0, 0) and cannot shift (translate) without a 3×3 homogeneous matrix. Phone screens also use a y-axis pointing down, the opposite of the maths plane, so "counter-clockwise" can look clockwise on screen. And there is no "singular" button in a photo app: a transformation that collapses the picture into a line cannot be undone.',
    ),
  },
  example: t(
    'R = [[0, −1], [1, 0]] (rotasi 90° berlawanan jarum jam), S = [[2, 0], [0, 1]] (skala ×2 pada x), p = (1, 0). Skala dulu lalu rotasi: R·S·p = R·(2, 0) = (0, 2). Rotasi dulu lalu skala: S·R·p = S·(0, 1) = (0, 1). Hasilnya berbeda, jadi R·S ≠ S·R. Determinan: det(S) = 2 (luas dua kali lipat), det(R) = 1 (luas tetap), det(shear [[1, 1], [0, 1]]) = 1, det([[1, 2], [2, 4]]) = 0 (bidang runtuh ke garis).',
    'R = [[0, −1], [1, 0]] (90° counter-clockwise rotation), S = [[2, 0], [0, 1]] (×2 scale on x), p = (1, 0). Scale first, then rotate: R·S·p = R·(2, 0) = (0, 2). Rotate first, then scale: S·R·p = S·(0, 1) = (0, 1). The results differ, so R·S ≠ S·R. Determinants: det(S) = 2 (area doubles), det(R) = 1 (area kept), det(shear [[1, 1], [0, 1]]) = 1, det([[1, 2], [2, 4]]) = 0 (the plane collapses to a line).',
  ),
  modelLimits: [
    t(
      'Hanya matriks 2×2 dan vektor 2D, sehingga translasi (geser posisi) tidak bisa dinyatakan. Grafika nyata memakai matriks 3×3 homogen untuk 2D dan 4×4 untuk 3D agar translasi bisa digabung dengan transformasi lain.',
      'Only 2×2 matrices and 2D vectors, so translation (shifting position) cannot be expressed. Real graphics uses 3×3 homogeneous matrices for 2D and 4×4 for 3D so translation can be combined with other transformations.',
    ),
    t(
      'Konvensi vektor kolom: p′ = M·p, dan "terapkan B lalu A" = A·B. Sebagian pustaka grafika memakai vektor baris (p′ = p·M), sehingga urutan perkaliannya terbalik. Selalu periksa konvensi pustaka yang dipakai.',
      'Column-vector convention: p′ = M·p, and "apply B, then A" = A·B. Some graphics libraries use row vectors (p′ = p·M), which reverses the multiplication order. Always check the convention of the library in use.',
    ),
    t(
      'Bidang digambar dengan sumbu y ke atas seperti di matematika. CSS, Canvas, dan banyak sistem layar memakai sumbu y ke bawah, sehingga arah rotasi tampak terbalik.',
      'The plane is drawn with the y-axis pointing up, as in mathematics. CSS, Canvas and many screen systems use a y-axis pointing down, so the direction of rotation looks reversed.',
    ),
    t(
      'Hanya matriks A yang bisa diubah; B tetap dari preset. Pemeriksaan dimensi hanya memeriksa syarat perkalian, tidak benar-benar mengalikan matriks berukuran lain.',
      'Only matrix A can be edited; B stays as the preset sets it. The dimension check only tests the multiplication condition; it does not actually multiply matrices of other sizes.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'rotate-vs-scale',
      title: t('Demo terpandu: (0, 2) atau (0, 1)?', 'Guided demo: (0, 2) or (0, 1)?'),
      body: t(
        'Preset dimulai dengan urutan AB = R·S. Titik p = (1, 0) mula-mula diskala menjadi (2, 0), lalu diputar 90° menjadi (0, 2).\n\n1. Sebelum mengganti urutan, tebak: bila urutannya BA = S·R, ke mana p berakhir?\n2. Ganti urutan ke BA. Kini p diputar dulu menjadi (0, 1), lalu diskala pada sumbu x. Karena komponen x-nya 0, skala tidak berpengaruh: hasilnya (0, 1).\n\nDua matriks yang sama, dua urutan, dua hasil berbeda. Perkalian matriks tidak komutatif. Perhatikan juga determinannya tetap 2 untuk kedua urutan, karena det(R·S) = det(R)·det(S) = 1·2.',
        'The preset starts with order AB = R·S. The point p = (1, 0) is first scaled to (2, 0), then rotated 90° to (0, 2).\n\n1. Before switching the order, guess: with order BA = S·R, where does p end up?\n2. Switch the order to BA. Now p is rotated first to (0, 1), then scaled on the x-axis. Because its x component is 0, the scaling has no effect: the result is (0, 1).\n\nThe same two matrices, two orders, two different results. Matrix multiplication is not commutative. Notice too that the determinant stays 2 for both orders, because det(R·S) = det(R)·det(S) = 1·2.',
      ),
    },
    {
      id: 'column-convention',
      presetId: 'identity',
      title: t('Vektor kolom dan cara membaca matriks', 'Column vectors and how to read a matrix'),
      body: t(
        'Dengan konvensi kolom, M·p dihitung baris demi baris: [[a, b], [c, d]]·(x, y) = (a·x + b·y, c·x + d·y).\n\nCara membaca yang berguna: kolom pertama matriks adalah ke mana vektor (1, 0) pergi, dan kolom kedua adalah ke mana (0, 1) pergi. Pada R = [[0, −1], [1, 0]], kolom pertama (0, 1) berarti sumbu x diputar menjadi sumbu y, dan kolom kedua (−1, 0) berarti sumbu y diputar ke arah x negatif.\n\nMatriks identitas I = [[1, 0], [0, 1]] membiarkan kedua sumbu di tempatnya, sehingga I·p = p untuk setiap p, misalnya I·(3, −2) = (3, −2).',
        'With the column convention, M·p is computed row by row: [[a, b], [c, d]]·(x, y) = (a·x + b·y, c·x + d·y).\n\nA useful way to read it: the matrix’s first column is where the vector (1, 0) goes, and its second column is where (0, 1) goes. In R = [[0, −1], [1, 0]], the first column (0, 1) means the x-axis is rotated onto the y-axis, and the second column (−1, 0) means the y-axis is rotated toward negative x.\n\nThe identity I = [[1, 0], [0, 1]] leaves both axes in place, so I·p = p for every p, for example I·(3, −2) = (3, −2).',
      ),
    },
    {
      id: 'composition-order',
      presetId: 'rotate-vs-scale',
      title: t('Komposisi: mengapa dibaca dari kanan', 'Composition: why it reads from the right'),
      body: t(
        'R·S·p berarti R·(S·p): S bekerja lebih dulu pada p, lalu R bekerja pada hasilnya. Jadi "terapkan S lalu R" ditulis R·S, dengan transformasi pertama di paling kanan, paling dekat dengan p.\n\nUrutan ini sering terasa terbalik karena kita membaca dari kiri. Cara aman: tuliskan dulu sebagai fungsi, R(S(p)), lalu hilangkan tanda kurungnya.\n\nMengapa hasilnya berbeda? Skala ×2 pada sumbu x hanya meregangkan arah x. Bila p masih di sumbu x saat diskala, ia meregang; bila p sudah diputar ke sumbu y, skala tidak menyentuhnya. Kedua matriks "melihat" bidang dalam keadaan berbeda tergantung siapa yang bekerja lebih dulu.',
        'R·S·p means R·(S·p): S acts on p first, then R acts on the result. So "apply S, then R" is written R·S, with the first transformation on the far right, closest to p.\n\nThis order often feels backward because we read from the left. A safe habit: first write it as functions, R(S(p)), then drop the brackets.\n\nWhy do the results differ? A ×2 scale on the x-axis only stretches the x direction. If p is still on the x-axis when it is scaled, it stretches; if p has already been rotated onto the y-axis, the scale does not touch it. The two matrices "see" the plane in different states depending on which acts first.',
      ),
    },
    {
      id: 'determinant',
      presetId: 'singular-collapse',
      title: t('Determinan sebagai faktor luas', 'The determinant as an area factor'),
      body: t(
        'Untuk M = [[a, b], [c, d]], det(M) = a·d − b·c. Artinya: persegi satuan diubah menjadi jajar genjang dengan luas |det|.\n\n- det(S) = 2·1 − 0·0 = 2: luas dua kali lipat.\n- det(R) = 0·0 − (−1)·1 = 1: rotasi tidak mengubah luas.\n- det(shear [[1, 1], [0, 1]]) = 1: bentuk miring, tetapi luasnya tetap.\n- det([[1, 2], [2, 4]]) = 1·4 − 2·2 = 0: luas menjadi nol.\n\nDeterminan nol berarti kedua kolom searah, sehingga seluruh bidang dipetakan ke satu garis. Informasi hilang: banyak titik berbeda mendarat di titik yang sama, jadi tidak ada matriks invers yang bisa mengembalikannya. Determinan negatif berarti bentuknya juga dicerminkan.',
        'For M = [[a, b], [c, d]], det(M) = a·d − b·c. Meaning: the unit square becomes a parallelogram with area |det|.\n\n- det(S) = 2·1 − 0·0 = 2: area doubles.\n- det(R) = 0·0 − (−1)·1 = 1: rotation keeps area.\n- det(shear [[1, 1], [0, 1]]) = 1: the shape leans, but its area stays.\n- det([[1, 2], [2, 4]]) = 1·4 − 2·2 = 0: the area becomes zero.\n\nA zero determinant means the two columns point the same way, so the whole plane is mapped onto one line. Information is lost: many different points land on the same point, so no inverse matrix can bring them back. A negative determinant means the shape is also mirrored.',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'order-reading',
      mistake: t(
        'Menulis "putar lalu skala" sebagai R·S.',
        'Writing "rotate, then scale" as R·S.',
      ),
      why: t(
        'Kita membaca dari kiri ke kanan, jadi matriks yang ditulis pertama terasa bekerja pertama.',
        'We read left to right, so the matrix written first feels like it acts first.',
      ),
      fix: t(
        'Dengan vektor kolom, matriks paling kanan bekerja lebih dulu. "Putar lalu skala" = S·R. Tulis dulu sebagai S(R(p)).',
        'With column vectors, the rightmost matrix acts first. "Rotate, then scale" = S·R. Write it first as S(R(p)).',
      ),
    },
    {
      id: 'assume-commutative',
      mistake: t(
        'Menganggap A·B = B·A seperti perkalian bilangan.',
        'Assuming A·B = B·A as with ordinary numbers.',
      ),
      why: t(
        'Sejak SD kita tahu 2·3 = 3·2, dan kebiasaan itu terbawa ke matriks.',
        'Since primary school we know 2·3 = 3·2, and the habit carries over to matrices.',
      ),
      fix: t(
        'Uji dengan contoh: R·S·(1, 0) = (0, 2), sedangkan S·R·(1, 0) = (0, 1). Satu contoh yang berbeda cukup membuktikan tidak komutatif.',
        'Test with an example: R·S·(1, 0) = (0, 2), while S·R·(1, 0) = (0, 1). One differing example is enough to show it is not commutative.',
      ),
    },
    {
      id: 'det-zero-means-zero-matrix',
      mistake: t(
        'Mengira determinan 0 hanya terjadi bila semua isi matriks nol.',
        'Thinking a determinant of 0 only happens when every entry is zero.',
      ),
      why: t(
        'Angka nol di hasil terasa harus berasal dari angka nol di input.',
        'A zero in the result feels like it must come from zeros in the input.',
      ),
      fix: t(
        'det = 0 kapan pun satu kolom adalah kelipatan kolom lain, misalnya [[1, 2], [2, 4]] yang isinya tidak ada yang nol.',
        'det = 0 whenever one column is a multiple of the other, for example [[1, 2], [2, 4]], which has no zero entry at all.',
      ),
    },
  ],
  challenges: [
    {
      id: 'e07-ch-non-commutative',
      kind: 'concept',
      difficulty: 'beginner',
      presetId: 'rotate-vs-scale',
      title: t('Tunjukkan bahwa urutan mengubah hasil', 'Show that order changes the result'),
      scenario: t(
        'Dalam tugas grafika komputer, sebuah ikon harus diputar 90° lalu dilebarkan dua kali ke samping. Teman Anda menulis R·S dan ikonnya justru memanjang ke atas.',
        'In a computer graphics assignment, an icon must be rotated 90° and then stretched twice as wide. Your friend wrote R·S and the icon came out tall instead.',
      ),
      prediction: t(
        'Untuk p = (1, 0), berapa hasil R·S·p dan berapa hasil S·R·p? Mana yang sesuai dengan "putar dulu, lalu lebarkan"?',
        'For p = (1, 0), what is R·S·p and what is S·R·p? Which one matches "rotate first, then stretch"?',
      ),
      mission: t(
        'Atur urutan perkalian sehingga p diputar lebih dulu lalu diskala, dan titik hasilnya berada di (0, 1).',
        'Set the multiplication order so p is rotated first and then scaled, and the resulting point is at (0, 1).',
      ),
      hints: [
        t(
          'Dengan vektor kolom, matriks paling kanan bekerja lebih dulu.',
          'With column vectors, the rightmost matrix acts first.',
        ),
        t(
          '"Putar dulu" berarti R harus paling kanan: S·R. Di preset ini A = R dan B = S, jadi S·R adalah urutan BA.',
          '"Rotate first" means R must be on the right: S·R. In this preset A = R and B = S, so S·R is the order BA.',
        ),
        t(
          'Ganti urutan ke BA. R memutar (1, 0) menjadi (0, 1); skala x tidak menyentuh komponen x = 0, jadi hasilnya (0, 1).',
          'Switch the order to BA. R turns (1, 0) into (0, 1); the x-scale does not touch an x component of 0, so the result is (0, 1).',
        ),
      ],
      acceptance: t(
        'Urutan yang aktif adalah BA dan titik hasilnya (0, 1).',
        'The active order is BA and the resulting point is (0, 1).',
      ),
      discussion: t(
        'Jawaban prediksi: R·S·p = (0, 2) dan S·R·p = (0, 1). "Putar dulu, lalu lebarkan" adalah S·R, yaitu (0, 1). Teman Anda menulis urutan dari kiri seperti kalimat, padahal dengan vektor kolom matriks paling kanan bekerja pertama. Di pustaka yang memakai vektor baris, aturannya terbalik, jadi selalu periksa konvensinya sebelum menulis kode.',
        'Prediction answer: R·S·p = (0, 2) and S·R·p = (0, 1). "Rotate first, then stretch" is S·R, which gives (0, 1). Your friend wrote the order left to right like a sentence, but with column vectors the rightmost matrix acts first. In libraries that use row vectors the rule is reversed, so always check the convention before writing code.',
      ),
    },
    {
      id: 'e07-ch-singular',
      kind: 'application',
      difficulty: 'intermediate',
      presetId: 'identity',
      title: t('Rancang matriks yang meruntuhkan bidang', 'Design a matrix that collapses the plane'),
      scenario: t(
        'Anda menguji fitur "batalkan transformasi" di aplikasi gambar. Fitur itu menghitung invers matriks. Anda perlu contoh matriks yang membuat fitur itu harus menolak, karena tidak ada inversnya.',
        'You are testing an "undo transformation" feature in a drawing app. The feature computes the matrix inverse. You need an example matrix that forces the feature to refuse, because no inverse exists.',
      ),
      mission: t(
        'Mulai dari identitas, ubah matriks A sehingga determinan matriks gabungan menjadi 0. Isi matriksnya tidak boleh semuanya nol.',
        'Starting from the identity, change matrix A so the combined matrix’s determinant becomes 0. Its entries must not all be zero.',
      ),
      hints: [
        t(
          'det([[a, b], [c, d]]) = a·d − b·c. Cari angka yang membuat kedua hasil kali sama.',
          'det([[a, b], [c, d]]) = a·d − b·c. Find numbers that make the two products equal.',
        ),
        t(
          'Determinan nol bila kolom kedua adalah kelipatan kolom pertama.',
          'The determinant is zero when the second column is a multiple of the first.',
        ),
        t(
          'Contoh: A = [[1, 2], [2, 4]] (kolom kedua = 2 × kolom pertama). Karena B = I, matriks gabungan = A dan det = 0.',
          'Example: A = [[1, 2], [2, 4]] (second column = 2 × first column). Since B = I, the combined matrix = A and det = 0.',
        ),
      ],
      acceptance: t(
        'Determinan matriks gabungan bernilai 0.',
        'The combined matrix’s determinant equals 0.',
      ),
      discussion: t(
        'Banyak jawaban sah: [[1, 2], [2, 4]], [[3, 6], [1, 2]], [[0, 1], [0, 2]], dan seterusnya. Semuanya memetakan bidang ke satu garis, sehingga dua titik berbeda bisa mendarat di titik yang sama dan transformasinya tidak bisa dibatalkan. Di aplikasi nyata, matriks yang hampir singular (determinan sangat kecil) juga berbahaya: inversnya ada, tetapi angka-angkanya sangat besar dan sensitif terhadap pembulatan.',
        'Many answers are valid: [[1, 2], [2, 4]], [[3, 6], [1, 2]], [[0, 1], [0, 2]], and so on. All of them map the plane onto one line, so two different points can land on the same point and the transformation cannot be undone. In real apps, nearly singular matrices (a very small determinant) are dangerous too: the inverse exists, but its numbers are huge and sensitive to rounding.',
      ),
    },
  ],
  quiz: [
    {
      id: 'e07-q1-rs-vs-sr',
      prompt: t(
        'R = [[0, −1], [1, 0]], S = [[2, 0], [0, 1]], p = (1, 0). Berapa R·S·p?',
        'R = [[0, −1], [1, 0]], S = [[2, 0], [0, 1]], p = (1, 0). What is R·S·p?',
      ),
      options: [
        {
          id: 'a',
          text: t('(0, 1)', '(0, 1)'),
          feedback: t(
            'Itu S·R·p: rotasi dulu lalu skala. R·S·p menskala dulu.',
            'That is S·R·p: rotate first, then scale. R·S·p scales first.',
          ),
        },
        {
          id: 'b',
          text: t('(2, 0)', '(2, 0)'),
          feedback: t(
            'Itu baru S·p. R masih harus memutarnya 90°.',
            'That is only S·p. R still has to rotate it by 90°.',
          ),
        },
        {
          id: 'c',
          text: t('(0, 2)', '(0, 2)'),
          feedback: t(
            'Tepat. S·p = (2, 0), lalu R memutarnya menjadi (0, 2).',
            'Exactly. S·p = (2, 0), then R rotates it to (0, 2).',
          ),
        },
        {
          id: 'd',
          text: t('(−2, 0)', '(−2, 0)'),
          feedback: t(
            'Rotasi 90° berlawanan jarum jam membawa sumbu x ke sumbu y, bukan ke x negatif.',
            'A 90° counter-clockwise rotation takes the x-axis to the y-axis, not to negative x.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'R·S·p = R·(S·p). S·(1, 0) = (2, 0). R·(2, 0) = (0·2 + (−1)·0, 1·2 + 0·0) = (0, 2). Sebaliknya S·R·p = S·(0, 1) = (0, 1). Urutan mengubah hasil.',
        'R·S·p = R·(S·p). S·(1, 0) = (2, 0). R·(2, 0) = (0·2 + (−1)·0, 1·2 + 0·0) = (0, 2). By contrast S·R·p = S·(0, 1) = (0, 1). The order changes the result.',
      ),
    },
    {
      id: 'e07-q2-determinant-values',
      prompt: t(
        'Matriks mana yang punya determinan 0?',
        'Which matrix has determinant 0?',
      ),
      options: [
        {
          id: 'a',
          text: t('[[2, 0], [0, 1]]', '[[2, 0], [0, 1]]'),
          feedback: t(
            'det = 2·1 − 0·0 = 2. Ini skala yang menggandakan luas.',
            'det = 2·1 − 0·0 = 2. This is a scale that doubles area.',
          ),
        },
        {
          id: 'b',
          text: t('[[1, 1], [0, 1]]', '[[1, 1], [0, 1]]'),
          feedback: t(
            'det = 1·1 − 1·0 = 1. Shear memiringkan bentuk tanpa mengubah luas.',
            'det = 1·1 − 1·0 = 1. A shear leans shapes without changing area.',
          ),
        },
        {
          id: 'c',
          text: t('[[0, −1], [1, 0]]', '[[0, −1], [1, 0]]'),
          feedback: t(
            'det = 0·0 − (−1)·1 = 1. Rotasi menjaga luas.',
            'det = 0·0 − (−1)·1 = 1. A rotation preserves area.',
          ),
        },
        {
          id: 'd',
          text: t('[[1, 2], [2, 4]]', '[[1, 2], [2, 4]]'),
          feedback: t(
            'Benar. 1·4 − 2·2 = 0; kolom kedua dua kali kolom pertama.',
            'Correct. 1·4 − 2·2 = 0; the second column is twice the first.',
          ),
        },
      ],
      correctOptionId: 'd',
      explanation: t(
        'det([[a, b], [c, d]]) = a·d − b·c. Hanya [[1, 2], [2, 4]] yang memberi 0, karena kolomnya searah. Matriks ini meruntuhkan bidang ke sebuah garis dan tidak punya invers.',
        'det([[a, b], [c, d]]) = a·d − b·c. Only [[1, 2], [2, 4]] gives 0, because its columns point the same way. It collapses the plane onto a line and has no inverse.',
      ),
    },
    {
      id: 'e07-q3-dimension-rule',
      prompt: t(
        'Bisakah matriks 2×3 dikalikan dengan matriks 2×2 (dalam urutan itu)?',
        'Can a 2×3 matrix be multiplied by a 2×2 matrix (in that order)?',
      ),
      options: [
        {
          id: 'a',
          text: t('Bisa, hasilnya 2×2', 'Yes, the result is 2×2'),
          feedback: t(
            'Ukuran luar memang 2 dan 2, tetapi syaratnya ada di ukuran dalam: 3 dan 2.',
            'The outer sizes are 2 and 2, but the condition is on the inner sizes: 3 and 2.',
          ),
        },
        {
          id: 'b',
          text: t('Tidak bisa, karena 3 kolom matriks kiri ≠ 2 baris matriks kanan', 'No, because the left matrix’s 3 columns ≠ the right matrix’s 2 rows'),
          feedback: t(
            'Tepat. Perkalian butuh kolom kiri = baris kanan.',
            'Exactly. The product needs left columns = right rows.',
          ),
        },
        {
          id: 'c',
          text: t('Bisa, hasilnya 3×3', 'Yes, the result is 3×3'),
          feedback: t(
            'Hasil perkalian berukuran (baris kiri) × (kolom kanan), dan perkaliannya sendiri tidak terdefinisi di sini.',
            'A product has size (left rows) × (right columns), and here the product is not defined at all.',
          ),
        },
        {
          id: 'd',
          text: t('Bisa, asalkan semua isinya bilangan bulat', 'Yes, as long as every entry is a whole number'),
          feedback: t(
            'Jenis bilangan tidak berpengaruh; yang menentukan hanya ukuran.',
            'The kind of number does not matter; only the sizes decide.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'A (m×n) · B (p×q) terdefinisi hanya bila n = p, dan hasilnya m×q. Untuk 2×3 · 2×2, n = 3 dan p = 2, jadi ditolak. Sebaliknya 2×2 · 2×3 terdefinisi dan menghasilkan 2×3.',
        'A (m×n) · B (p×q) is defined only when n = p, and the result is m×q. For 2×3 · 2×2, n = 3 and p = 2, so it is refused. The reverse, 2×2 · 2×3, is defined and gives a 2×3.',
      ),
    },
    {
      id: 'e07-q4-dot-product',
      prompt: t(
        'Berapa hasil kali titik (dot product) (1, 2)·(3, 4)?',
        'What is the dot product (1, 2)·(3, 4)?',
      ),
      options: [
        {
          id: 'a',
          text: t('(3, 8)', '(3, 8)'),
          feedback: t(
            'Itu perkalian per komponen. Dot product menjumlahkan hasil kali itu menjadi satu angka.',
            'That is a component-wise product. The dot product adds those products into one number.',
          ),
        },
        {
          id: 'b',
          text: t('10', '10'),
          feedback: t(
            '10 adalah 1 + 2 + 3 + 4. Komponen yang bersesuaian harus dikalikan dulu.',
            '10 is 1 + 2 + 3 + 4. Matching components must be multiplied first.',
          ),
        },
        {
          id: 'c',
          text: t('11', '11'),
          feedback: t(
            'Benar. 1·3 + 2·4 = 3 + 8 = 11.',
            'Correct. 1·3 + 2·4 = 3 + 8 = 11.',
          ),
        },
        {
          id: 'd',
          text: t('−2', '−2'),
          feedback: t(
            '−2 adalah 1·4 − 2·3, rumus determinan, bukan dot product.',
            '−2 is 1·4 − 2·3, the determinant formula, not the dot product.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Dot product u·v = u₁v₁ + u₂v₂ = 1·3 + 2·4 = 11. Setiap baris perkalian matriks-vektor sebenarnya adalah dot product antara baris matriks dan vektornya.',
        'The dot product u·v = u₁v₁ + u₂v₂ = 1·3 + 2·4 = 11. Each row of a matrix-vector product is really a dot product between a matrix row and the vector.',
      ),
    },
  ],
  glossary: [
    {
      id: 'linear-transformation',
      term: t('Transformasi linear', 'Linear transformation'),
      definition: t(
        'Pemetaan bidang yang menjaga titik asal dan garis lurus; di 2D dapat ditulis sebagai matriks 2×2.',
        'A mapping of the plane that keeps the origin and straight lines; in 2D it can be written as a 2×2 matrix.',
      ),
    },
    {
      id: 'column-vector-convention',
      term: t('Konvensi vektor kolom', 'Column-vector convention'),
      definition: t(
        'Menulis p′ = M·p; matriks paling kanan dalam perkalian bekerja lebih dulu.',
        'Writing p′ = M·p; the rightmost matrix in a product acts first.',
      ),
    },
    {
      id: 'determinant',
      term: t('Determinan', 'Determinant'),
      definition: t(
        'a·d − b·c untuk matriks 2×2; faktor perubahan luas, negatif bila orientasi dicerminkan.',
        'a·d − b·c for a 2×2 matrix; the area scale factor, negative when orientation is mirrored.',
      ),
    },
    {
      id: 'singular-matrix',
      term: t('Matriks singular', 'Singular matrix'),
      definition: t(
        'Matriks dengan determinan 0; meruntuhkan dimensi dan tidak punya invers.',
        'A matrix with determinant 0; it collapses a dimension and has no inverse.',
      ),
    },
    {
      id: 'identity-matrix',
      term: t('Matriks identitas', 'Identity matrix'),
      definition: t(
        'I = [[1, 0], [0, 1]]; tidak mengubah vektor apa pun, I·p = p.',
        'I = [[1, 0], [0, 1]]; it changes no vector, I·p = p.',
      ),
    },
  ],
  sources: [
    {
      id: 'mit-18-06', title: 'MIT OpenCourseWare 18.06 Linear Algebra (Gilbert Strang)',
      url: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/', version: 'Spring 2010', accessedOn: ACCESSED_ON,
    },
    {
      id: 'strang-ila', title: 'Strang, G. Introduction to Linear Algebra, 6th ed.',
      url: 'https://math.mit.edu/~gs/linearalgebra/', version: '6th edition, Wellesley-Cambridge 2023', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'apply(M, p) = (M[0][0]*p.x + M[0][1]*p.y, M[1][0]*p.x + M[1][1]*p.y)   // p\' = M·p',
    'multiply(A, B)[i][j] = sum over k of A[i][k] * B[k][j]',
    'order "AB": composed = A·B  -> B acts first, then A',
    'det(M) = M[0][0]*M[1][1] - M[0][1]*M[1][0]; det == 0 -> singular, no inverse',
    'product (m x n)·(p x q) is defined only when n == p',
  ],
  messages,
};
