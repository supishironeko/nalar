import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the A01 simulator may emit. The content test checks both locales for each. */
export const A01_MESSAGE_KEYS = [
  'a01.preset.basicUnsorted.title', 'a01.preset.basicUnsorted.desc',
  'a01.preset.duplicatesNegatives.title', 'a01.preset.duplicatesNegatives.desc',
  'a01.preset.nearlySorted.title', 'a01.preset.nearlySorted.desc',
  'a01.preset.emptySingle.title', 'a01.preset.emptySingle.desc',
  'a01.act.step', 'a01.act.runAll', 'a01.act.setAlgorithm', 'a01.act.setData',
  'a01.exp.compare', 'a01.exp.swap', 'a01.exp.write', 'a01.exp.done', 'a01.exp.setData', 'a01.exp.setAlgorithm',
  'a01.pred.nextSwap',
  'a01.err.invalidData', 'a01.err.limitReason',
  'a01.grade.pass', 'a01.grade.fail',
] as const;

export type A01MessageKey = (typeof A01_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const A01_MESSAGE_PARAMS: Partial<Record<A01MessageKey, readonly string[]>> = {
  'a01.exp.compare': ['a', 'b', 'i', 'j'],
  'a01.exp.swap': ['a', 'b', 'i', 'j'],
  'a01.exp.write': ['value', 'index'],
  'a01.exp.done': ['comparisons', 'swaps', 'writes'],
  'a01.exp.setData': ['count'],
  'a01.exp.setAlgorithm': ['algorithm'],
};

const messages: Record<A01MessageKey, LocalizedText> = {
  'a01.preset.basicUnsorted.title': t('Data acak sederhana', 'Simple unsorted data'),
  'a01.preset.basicUnsorted.desc': t(
    'Beberapa bilangan bulat berbeda dalam urutan acak. Jalankan kelima algoritma pada data yang sama dan bandingkan hitungan perbandingan, tukar, dan tulis.',
    'A few distinct integers in random order. Run all five algorithms on the same data and compare their comparison, swap and write counts.',
  ),
  'a01.preset.duplicatesNegatives.title': t('Duplikat dan bilangan negatif', 'Duplicates and negatives'),
  'a01.preset.duplicatesNegatives.desc': t(
    'Data [5, -1, 3, -1, 0] memuat nilai kembar dan negatif. Hasil yang benar untuk semua algoritma adalah [-1, -1, 0, 3, 5]. Lacak kedua -1 untuk melihat stabilitas.',
    'The data [5, -1, 3, -1, 0] has repeated and negative values. The correct result for every algorithm is [-1, -1, 0, 3, 5]. Track both -1 values to see stability.',
  ),
  'a01.preset.nearlySorted.title': t('Hampir terurut', 'Nearly sorted'),
  'a01.preset.nearlySorted.desc': t(
    'Data yang sudah hampir urut, hanya sedikit elemen yang salah tempat. Bandingkan Insertion dan Bubble (dengan early exit) dengan Selection yang tetap memindai semuanya.',
    'Data that is almost in order, with only a few elements out of place. Compare Insertion and Bubble (with early exit) against Selection, which still scans everything.',
  ),
  'a01.preset.emptySingle.title': t('Kosong dan satu elemen', 'Empty and single element'),
  'a01.preset.emptySingle.desc': t(
    'Kasus tepi: larik kosong [] dan larik berisi satu nilai [7]. Keduanya sudah terurut, jadi setiap algoritma selesai dengan 0 perbandingan.',
    'Edge cases: the empty array [] and the one-value array [7]. Both are already sorted, so every algorithm finishes with 0 comparisons.',
  ),
  'a01.act.step': t('Satu langkah', 'Step once'),
  'a01.act.runAll': t('Jalankan sampai selesai', 'Run to the end'),
  'a01.act.setAlgorithm': t('Pilih algoritma', 'Choose algorithm'),
  'a01.act.setData': t('Ganti data', 'Change data'),
  'a01.exp.compare': t(
    'Membandingkan {a} (indeks {i}) dengan {b} (indeks {j}). Satu perbandingan bertambah, larik belum berubah.',
    'Comparing {a} (index {i}) with {b} (index {j}). One comparison is added; the array has not changed yet.',
  ),
  'a01.exp.swap': t(
    'Menukar {a} (indeks {i}) dan {b} (indeks {j}) karena urutannya terbalik. Dua posisi berganti isi dalam satu operasi tukar.',
    'Swapping {a} (index {i}) and {b} (index {j}) because they are out of order. Two positions change in one swap operation.',
  ),
  'a01.exp.write': t(
    'Menulis {value} ke indeks {index}. Insertion menggeser nilai dan Merge menyalin dari larik bantu dengan cara ini, tanpa tukar.',
    'Writing {value} into index {index}. Insertion shifts values and Merge copies from its helper array this way, without swaps.',
  ),
  'a01.exp.done': t(
    'Selesai. Larik kini non-menurun. Total: {comparisons} perbandingan, {swaps} tukar, {writes} tulis.',
    'Done. The array is now non-decreasing. Totals: {comparisons} comparisons, {swaps} swaps, {writes} writes.',
  ),
  'a01.exp.setData': t(
    'Data baru dengan {count} elemen dimuat. Semua penghitung kembali ke 0.',
    'New data with {count} elements loaded. All counters are back to 0.',
  ),
  'a01.exp.setAlgorithm': t(
    'Algoritma diganti ke {algorithm}. Data awal dimuat ulang agar perbandingan antaralgoritma adil.',
    'Algorithm switched to {algorithm}. The starting data is reloaded so the comparison between algorithms stays fair.',
  ),
  'a01.pred.nextSwap': t(
    'Sebelum melangkah: apakah perbandingan berikutnya akan berujung pada tukar? Lihat dua nilai yang disorot dan tebak dulu.',
    'Before stepping: will the next comparison end in a swap? Look at the two highlighted values and guess first.',
  ),
  'a01.err.invalidData': t(
    'Data tidak valid. Masukkan bilangan bulat yang dipisahkan koma, dalam jumlah dan rentang yang tertulis di bawah kolom input. Data lama tidak diubah.',
    'Invalid data. Enter comma-separated integers, within the count and range shown under the input field. The previous data is unchanged.',
  ),
  'a01.err.limitReason': t(
    'Batas jumlah elemen menjaga setiap langkah tetap terlihat dan bisa diikuti. Pustaka sorting nyata menangani jutaan elemen.',
    'The element limit keeps every step visible and easy to follow. Real sorting libraries handle millions of elements.',
  ),
  'a01.grade.pass': t(
    'Berhasil. Hasil akhir non-menurun, isinya sama dengan data awal, dan syarat misi terpenuhi.',
    'Well done. The final result is non-decreasing, holds the same values as the input, and the mission conditions are met.',
  ),
  'a01.grade.fail': t(
    'Belum memenuhi syarat misi. Periksa algoritma yang dipilih dan apakah sorting sudah dijalankan sampai selesai, lalu coba lagi dari preset.',
    'The mission conditions are not met yet. Check which algorithm is selected and whether the sort ran to the end, then try again from the preset.',
  ),
};

export const A01_CONTENT: ModuleContent = {
  moduleId: 'A01',
  contentVersion: 1,
  summary: t(
    'Modul ini memperlihatkan lima cara mengurutkan larik: Bubble, Selection, Insertion, Merge, dan Quick. Anda melihat setiap perbandingan, tukar, dan tulis sebagai batang yang bergerak, lalu membandingkan hitungan operasi, stabilitas, serta kasus terbaik dan terburuk.',
    'This module shows five ways to sort an array: Bubble, Selection, Insertion, Merge and Quick. You watch every comparison, swap and write as moving bars, then compare operation counts, stability, and best and worst cases.',
  ),
  objectives: [
    t(
      'Menelusuri langkah Bubble, Selection, Insertion, Merge, dan Quick pada larik kecil dan memprediksi isi larik setelah setiap langkah.',
      'Trace Bubble, Selection, Insertion, Merge and Quick on a small array and predict the array contents after each step.',
    ),
    t(
      'Membedakan hitungan perbandingan, tukar, dan tulis, serta menjelaskan mengapa algoritma dengan tukar paling sedikit belum tentu paling sedikit perbandingannya.',
      'Tell comparison, swap and write counts apart, and explain why the algorithm with the fewest swaps does not always make the fewest comparisons.',
    ),
    t(
      'Menentukan apakah sebuah algoritma stabil dengan melacak nilai kembar, dan memilih algoritma stabil saat urutan asli data berkunci sama penting.',
      'Decide whether an algorithm is stable by tracking equal values, and choose a stable algorithm when the original order of equal keys matters.',
    ),
    t(
      'Membedakan kompleksitas kasus terbaik, rata-rata, dan terburuk, termasuk mengenali input yang membuat Quick sort jatuh ke Θ(n²).',
      'Distinguish best-, average- and worst-case complexity, including recognizing input that drives Quick sort down to Θ(n²).',
    ),
  ],
  analogy: {
    text: t(
      'Bayangkan merapikan tumpukan kartu ujian berdasarkan NIM. Bubble seperti menukar dua kartu bersebelahan berulang kali sampai NIM terbesar "menggelembung" ke ujung. Selection seperti mencari kartu dengan NIM terkecil di seluruh sisa tumpukan lalu menaruhnya di depan. Insertion seperti menyisipkan setiap kartu baru ke posisi yang tepat di tangan yang sudah rapi. Merge seperti membagi tumpukan ke beberapa asisten, lalu menggabungkan tumpukan kecil yang sudah rapi. Quick seperti memilih satu kartu patokan lalu memisahkan kartu menjadi "lebih kecil" dan "lebih besar".',
      'Picture tidying a pile of exam cards by student ID. Bubble is like swapping two neighbouring cards again and again until the largest ID "bubbles" to the end. Selection is like searching the whole remaining pile for the smallest ID and putting it in front. Insertion is like slotting each new card into the right place in a hand that is already in order. Merge is like splitting the pile among assistants and then merging the small sorted piles. Quick is like choosing one pivot card and separating the rest into "smaller" and "larger".',
    ),
    limits: t(
      'Analogi kartu berhenti berlaku di beberapa titik. Manusia bisa melihat seluruh tumpukan sekaligus, sedangkan algoritma hanya membandingkan dua nilai per langkah. Menyisipkan kartu di tangan terasa gratis, padahal di larik setiap pergeseran adalah operasi tulis tersendiri. Merge di komputer membutuhkan larik bantu sebesar data, bukan meja kosong tanpa biaya. Hitungan operasi juga bukan waktu nyata: cache dan prediksi cabang CPU membuat algoritma dengan hitungan sama bisa berbeda kecepatan.',
      'The card analogy breaks down in a few places. A person can see the whole pile at once, while an algorithm compares only two values per step. Slotting a card into your hand feels free, but in an array every shift is a separate write. Merge on a computer needs a helper array as large as the data, not a free empty table. Operation counts are also not real time: CPU caches and branch prediction can make algorithms with equal counts run at different speeds.',
    ),
  },
  example: t(
    'Bubble sort (dengan early exit) pada [3, 2, 1]: putaran 1 membandingkan 3 dan 2 lalu menukar menjadi [2, 3, 1], membandingkan 3 dan 1 lalu menukar menjadi [2, 1, 3]. Putaran 2 membandingkan 2 dan 1 lalu menukar menjadi [1, 2, 3]. Total 3 perbandingan dan 3 tukar. Pada [1, 2, 3, 4] yang sudah urut, putaran pertama melakukan 3 perbandingan tanpa tukar sehingga Bubble langsung berhenti: 3 perbandingan, 0 tukar.',
    'Bubble sort (with early exit) on [3, 2, 1]: pass 1 compares 3 and 2 and swaps to [2, 3, 1], then compares 3 and 1 and swaps to [2, 1, 3]. Pass 2 compares 2 and 1 and swaps to [1, 2, 3]. That is 3 comparisons and 3 swaps. On the already sorted [1, 2, 3, 4], the first pass makes 3 comparisons with no swap, so Bubble stops right away: 3 comparisons, 0 swaps.',
  ),
  modelLimits: [
    t(
      'Hitungan perbandingan, tukar, dan tulis adalah model operasi abstrak, bukan waktu CPU. Satu perbandingan = satu evaluasi a[i] > a[j] (atau <). Satu tukar = pertukaran isi dua posisi dan dihitung sebagai satu tukar, bukan dua tulis. Tulis = mengisi satu posisi larik tanpa tukar, seperti pergeseran Insertion atau penyalinan balik Merge.',
      'Comparison, swap and write counts are an abstract operation model, not CPU time. One comparison = one evaluation of a[i] > a[j] (or <). One swap = exchanging the contents of two positions and counts as one swap, not two writes. A write = filling one array position without a swap, such as an Insertion shift or a Merge copy-back.',
    ),
    t(
      'Varian yang dipakai: Bubble memakai batas yang menyusut dan early exit (berhenti bila satu putaran tanpa tukar). Merge memakai versi top-down yang membelah di tengah (kiri berisi ⌊n/2⌋ elemen) dengan larik bantu. Quick memakai partisi Lomuto dengan pivot elemen terakhir. Varian lain (pivot Hoare, pivot acak, Merge bottom-up) menghasilkan hitungan berbeda.',
      'Variants used: Bubble shrinks its bound and exits early (stops when a pass makes no swap). Merge is top-down, splitting in the middle (the left half has ⌊n/2⌋ elements) with a helper array. Quick uses Lomuto partitioning with the last element as pivot. Other variants (Hoare partition, random pivot, bottom-up Merge) give different counts.',
    ),
    t(
      'Pustaka nyata memakai algoritma hibrida: TimSort (Python, objek Java, Array.prototype.sort di V8) dan introsort atau pdqsort (C++, Rust). Algoritma itu menggabungkan beberapa ide di sini dan memanfaatkan cache serta data yang sudah sebagian urut.',
      'Real libraries use hybrid algorithms: TimSort (Python, Java objects, Array.prototype.sort in V8) and introsort or pdqsort (C++, Rust). They combine several ideas shown here and exploit caches and partly sorted data.',
    ),
    t(
      'Jumlah elemen dibatasi agar setiap langkah terlihat. Data hanya berupa bilangan bulat; mengurutkan teks, tanggal, atau objek dengan aturan pembanding khusus tidak disimulasikan.',
      'The number of elements is capped so every step stays visible. Data is integers only; sorting text, dates or objects with custom comparison rules is not simulated.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'basic-unsorted',
      title: t('Demo terpandu: satu langkah, satu perbandingan', 'Guided demo: one step, one comparison'),
      body: t(
        'Pilih Bubble lalu tekan "Satu langkah" beberapa kali. Perhatikan tiga penghitung: perbandingan, tukar, dan tulis.\n\n1. Setiap langkah menyorot dua batang dan menambah satu perbandingan.\n2. Bila nilai kiri lebih besar, kedua batang bertukar dan penghitung tukar naik satu.\n3. Di akhir putaran pertama, nilai terbesar sudah berada di ujung kanan dan tidak akan disentuh lagi.\n\nSebelum menekan langkah berikutnya, tebak apakah akan terjadi tukar. Lalu ganti ke Selection dengan data yang sama: jumlah perbandingannya berbeda, dan tukarnya biasanya jauh lebih sedikit. Itulah inti modul ini: algoritma berbeda membayar "biaya" di tempat berbeda.',
        'Choose Bubble and press "Step once" a few times. Watch the three counters: comparisons, swaps and writes.\n\n1. Each step highlights two bars and adds one comparison.\n2. When the left value is larger, the two bars swap and the swap counter goes up by one.\n3. By the end of the first pass, the largest value sits at the far right and will not be touched again.\n\nBefore pressing the next step, guess whether a swap will happen. Then switch to Selection with the same data: the comparison count differs, and it usually makes far fewer swaps. That is the core idea of this module: different algorithms pay their "cost" in different places.',
      ),
    },
    {
      id: 'operations',
      presetId: 'basic-unsorted',
      title: t('Perbandingan, tukar, dan tulis', 'Comparisons, swaps and writes'),
      body: t(
        'Ketiga penghitung mengukur hal berbeda.\n\n- Perbandingan: satu kali menguji apakah a[i] > a[j]. Semua algoritma di sini hanya belajar urutan lewat perbandingan.\n- Tukar: dua posisi bertukar isi. Bubble, Selection, dan Quick memindahkan data dengan tukar.\n- Tulis: satu posisi diisi nilai tanpa tukar. Insertion menggeser nilai satu per satu ke kanan, dan Merge menyalin nilai dari larik bantu kembali ke larik utama.\n\nPada [4, 3, 2, 1], Selection dan Insertion sama-sama melakukan 6 perbandingan. Namun Selection hanya butuh 2 tukar (ia menukar hanya bila indeks minimum berbeda dari posisi sekarang), sedangkan Insertion melakukan 6 pergeseran. Jika menulis ke memori mahal (misalnya memori flash), perbedaan ini penting walau jumlah perbandingannya sama.',
        'The three counters measure different things.\n\n- Comparison: one test of whether a[i] > a[j]. Every algorithm here learns the order only through comparisons.\n- Swap: two positions exchange contents. Bubble, Selection and Quick move data with swaps.\n- Write: one position is filled with a value without a swap. Insertion shifts values one by one to the right, and Merge copies values from its helper array back into the main array.\n\nOn [4, 3, 2, 1], Selection and Insertion both make 6 comparisons. But Selection needs only 2 swaps (it swaps only when the minimum index differs from the current position), while Insertion makes 6 shifts. When writing to memory is expensive (flash memory, for example), this difference matters even though the comparison counts are equal.',
      ),
    },
    {
      id: 'simple-sorts',
      presetId: 'nearly-sorted',
      title: t('Bubble, Selection, Insertion: tiga algoritma kuadratik', 'Bubble, Selection, Insertion: three quadratic sorts'),
      body: t(
        'Ketiganya Θ(n²) pada kasus terburuk, tetapi perilakunya berbeda.\n\n- Selection selalu melakukan n(n−1)/2 perbandingan, apa pun inputnya. Untuk n = 4 itu 6 perbandingan, bahkan bila data sudah urut. Tukarnya paling banyak n − 1.\n- Bubble dengan early exit berhenti setelah satu putaran tanpa tukar. Pada data yang sudah urut ia cukup n − 1 perbandingan, jadi kasus terbaiknya Θ(n).\n- Insertion pada [1, 2, 3, 4] hanya butuh 3 perbandingan dan 0 pergeseran. Pada data hampir urut ia sangat hemat, karena setiap elemen hanya bergeser sedikit.\n\nFakta menarik: jumlah tukar Bubble dan jumlah pergeseran Insertion sama-sama sama dengan jumlah inversi, yaitu banyaknya pasangan yang urutannya terbalik. Coba preset "Hampir terurut" dan bandingkan dengan Selection.',
        'All three are Θ(n²) in the worst case, but they behave differently.\n\n- Selection always makes n(n−1)/2 comparisons, whatever the input. For n = 4 that is 6 comparisons, even when the data is already sorted. It makes at most n − 1 swaps.\n- Bubble with early exit stops after a pass with no swap. On sorted data it needs only n − 1 comparisons, so its best case is Θ(n).\n- Insertion on [1, 2, 3, 4] needs only 3 comparisons and 0 shifts. On nearly sorted data it is very cheap, because each element moves only a little.\n\nA neat fact: Bubble’s swap count and Insertion’s shift count both equal the number of inversions, the pairs that are in the wrong order. Try the "Nearly sorted" preset and compare with Selection.',
      ),
    },
    {
      id: 'merge-sort',
      presetId: 'basic-unsorted',
      title: t('Merge sort: bagi, urutkan, gabungkan', 'Merge sort: divide, sort, merge'),
      body: t(
        'Merge sort membelah larik di tengah sampai setiap bagian berisi satu elemen, lalu menggabungkan pasangan bagian yang sudah urut. Saat menggabungkan, ia membandingkan elemen terdepan kedua bagian dan menulis yang lebih kecil. Bila nilainya sama, elemen dari bagian kiri diambil lebih dulu. Itulah yang membuat Merge stabil.\n\nJumlah perbandingannya bergantung pada data: [1, 3, 2, 4] butuh 5 perbandingan, sedangkan [4, 3, 2, 1] hanya 4, karena satu bagian habis lebih cepat sehingga sisanya disalin tanpa perbandingan. Waktunya Θ(n log n) pada kasus terbaik, rata-rata, dan terburuk. Harganya adalah larik bantu berukuran n. Perhatikan bahwa Merge tidak melakukan tukar sama sekali: semua perpindahannya adalah tulis.',
        'Merge sort splits the array in the middle until every part holds one element, then merges pairs of sorted parts. While merging it compares the front elements of both parts and writes the smaller one. When the values are equal, the element from the left part goes first. That is what makes Merge stable.\n\nIts comparison count depends on the data: [1, 3, 2, 4] needs 5 comparisons, while [4, 3, 2, 1] needs only 4, because one part runs out sooner and the rest is copied without comparing. Its time is Θ(n log n) in the best, average and worst case. The price is a helper array of size n. Notice that Merge makes no swaps at all: every move it makes is a write.',
      ),
    },
    {
      id: 'quick-sort',
      presetId: 'basic-unsorted',
      title: t('Quick sort: partisi dan pivot', 'Quick sort: partition and pivot'),
      body: t(
        'Quick sort di simulator memakai partisi Lomuto. Elemen terakhir menjadi pivot. Larik dipindai dari kiri, dan setiap nilai yang ≤ pivot ditukar ke daerah "kecil" di depan. Di akhir, pivot ditukar ke batas daerah itu sehingga ia sudah berada di posisi akhirnya. Lalu kedua sisi diurutkan dengan cara yang sama.\n\nRata-rata Quick sort Θ(n log n) dan sering sangat cepat dalam praktik. Namun bila pivot selalu nilai terkecil atau terbesar, setiap partisi hanya mengurangi satu elemen. Dengan pivot elemen terakhir, data yang sudah urut justru memicu kasus terburuk ini: n(n−1)/2 perbandingan, Θ(n²). Pustaka nyata menghindarinya dengan pivot acak, median-of-three, atau beralih ke heapsort (introsort). Quick versi Lomuto juga tidak stabil, karena tukar jarak jauh bisa melompati nilai kembar.',
        'Quick sort in the simulator uses Lomuto partitioning. The last element becomes the pivot. The array is scanned from the left, and every value ≤ the pivot is swapped into the "small" region at the front. At the end, the pivot is swapped to the edge of that region, so it already sits in its final position. Then both sides are sorted the same way.\n\nOn average Quick sort is Θ(n log n) and often very fast in practice. But when the pivot is always the smallest or largest value, each partition removes only one element. With the last element as pivot, already sorted data triggers exactly this worst case: n(n−1)/2 comparisons, Θ(n²). Real libraries avoid it with a random pivot, median-of-three, or a switch to heapsort (introsort). Lomuto Quick is also unstable, because long-distance swaps can jump over equal values.',
      ),
    },
    {
      id: 'stability',
      presetId: 'duplicates-negatives',
      title: t('Stabilitas: urutan nilai kembar', 'Stability: the order of equal values'),
      body: t(
        'Algoritma stabil menjaga urutan relatif elemen yang kuncinya sama. Ini penting saat data diurutkan bertahap, misalnya daftar mahasiswa yang sudah urut nama lalu diurutkan lagi berdasarkan nilai: dengan algoritma stabil, mahasiswa bernilai sama tetap urut nama.\n\n- Stabil: Bubble, Insertion, dan Merge (karena hanya memindahkan nilai yang benar-benar lebih besar, dan Merge mengambil dari kiri saat seri).\n- Tidak stabil secara umum: Selection dan Quick (Lomuto).\n\nContoh: Selection pada [(2,a), (2,b), (1,x)] menukar (1,x) dengan (2,a) sehingga hasilnya [(1,x), (2,b), (2,a)]. Urutan a dan b terbalik. Namun pada input lain, misalnya [(2,a), (1,x), (2,b)], Selection kebetulan menghasilkan [(1,x), (2,a), (2,b)]. "Tidak stabil" berarti tidak ada jaminan, bukan selalu mengacak. Satu contoh yang tampak rapi tidak membuktikan stabilitas.',
        'A stable algorithm keeps the relative order of elements with equal keys. This matters when data is sorted in stages, such as a student list already sorted by name that is then sorted by score: with a stable algorithm, students with the same score stay in name order.\n\n- Stable: Bubble, Insertion and Merge (they move only values that are strictly larger, and Merge takes from the left on ties).\n- Not stable in general: Selection and Quick (Lomuto).\n\nExample: Selection on [(2,a), (2,b), (1,x)] swaps (1,x) with (2,a), so the result is [(1,x), (2,b), (2,a)]. The order of a and b is reversed. But on another input, such as [(2,a), (1,x), (2,b)], Selection happens to produce [(1,x), (2,a), (2,b)]. "Unstable" means there is no guarantee, not that it always scrambles. One tidy-looking run does not prove stability.',
      ),
    },
    {
      id: 'edge-cases',
      presetId: 'empty-single',
      title: t('Kasus tepi dan cara memeriksa hasil', 'Edge cases and how to check the result'),
      body: t(
        'Larik kosong [] dan larik satu elemen [7] sudah terurut. Semua algoritma harus selesai dengan 0 perbandingan dan tanpa error. Data berisi duplikat dan bilangan negatif, seperti [5, -1, 3, -1, 0], harus menjadi [-1, -1, 0, 3, 5] di semua algoritma.\n\nDua syarat untuk memeriksa hasil sorting apa pun:\n\n1. Hasilnya non-menurun: setiap elemen ≤ elemen sesudahnya. Kata "non-menurun" dipakai, bukan "naik", karena nilai kembar boleh berdampingan.\n2. Isinya sama dengan input (multiset sama): tidak ada nilai yang hilang, bertambah, atau berubah.\n\nSyarat kedua sering terlupa. Fungsi yang selalu mengembalikan [] juga "non-menurun", tetapi jelas salah.',
        'The empty array [] and the one-element array [7] are already sorted. Every algorithm must finish with 0 comparisons and no error. Data with duplicates and negatives, such as [5, -1, 3, -1, 0], must become [-1, -1, 0, 3, 5] in every algorithm.\n\nTwo conditions check the result of any sort:\n\n1. The result is non-decreasing: each element is ≤ the next one. We say "non-decreasing", not "increasing", because equal values may sit side by side.\n2. It holds the same values as the input (the same multiset): nothing is lost, added or changed.\n\nThe second condition is often forgotten. A function that always returns [] is also "non-decreasing", but it is plainly wrong.',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'fewest-swaps-fastest',
      mistake: t(
        'Menganggap algoritma dengan tukar paling sedikit pasti paling cepat.',
        'Assuming the algorithm with the fewest swaps must be the fastest.',
      ),
      why: t(
        'Tukar hanya satu jenis biaya. Selection memakai paling banyak n − 1 tukar, tetapi selalu n(n−1)/2 perbandingan. Merge tidak memakai tukar sama sekali, tetapi menulis setiap elemen berulang kali dan butuh larik bantu.',
        'Swaps are only one kind of cost. Selection uses at most n − 1 swaps but always n(n−1)/2 comparisons. Merge makes no swaps at all, yet writes every element repeatedly and needs a helper array.',
      ),
      fix: t(
        'Bandingkan ketiga penghitung sekaligus dan ingat bahwa hitungan operasi pun bukan waktu nyata. Pilih metrik sesuai biaya yang paling mahal di kasus Anda.',
        'Compare all three counters together and remember that even operation counts are not real time. Pick the metric that matches the most expensive cost in your situation.',
      ),
    },
    {
      id: 'quick-always-nlogn',
      mistake: t(
        'Mengira Quick sort selalu O(n log n).',
        'Believing Quick sort is always O(n log n).',
      ),
      why: t(
        'O(n log n) adalah kasus rata-rata. Dengan pivot elemen terakhir, data yang sudah urut membuat setiap partisi tidak seimbang dan total perbandingannya n(n−1)/2.',
        'O(n log n) is the average case. With the last element as pivot, already sorted data makes every partition lopsided and the total comparisons reach n(n−1)/2.',
      ),
      fix: t(
        'Jalankan Quick pada data yang sudah urut dan lihat penghitung perbandingan. Sebutkan kasus mana yang dimaksud (terbaik, rata-rata, terburuk) setiap kali menyebut kompleksitas.',
        'Run Quick on already sorted data and watch the comparison counter. Always say which case you mean (best, average, worst) when stating a complexity.',
      ),
    },
    {
      id: 'one-run-proves-stable',
      mistake: t(
        'Menyimpulkan sebuah algoritma stabil karena satu percobaan menjaga urutan nilai kembar.',
        'Concluding that an algorithm is stable because one run kept equal values in order.',
      ),
      why: t(
        'Stabilitas adalah jaminan untuk semua input. Selection kebetulan menjaga urutan pada [(2,a), (1,x), (2,b)], tetapi membaliknya pada [(2,a), (2,b), (1,x)].',
        'Stability is a guarantee for every input. Selection happens to keep the order on [(2,a), (1,x), (2,b)] but reverses it on [(2,a), (2,b), (1,x)].',
      ),
      fix: t(
        'Cari satu contoh tandingan untuk membuktikan ketidakstabilan, dan pakai alasan dari cara kerja algoritma (bukan satu percobaan) untuk membuktikan stabilitas.',
        'Find one counterexample to show instability, and use reasoning about how the algorithm works (not a single run) to show stability.',
      ),
    },
    {
      id: 'only-check-order',
      mistake: t(
        'Memeriksa hasil sorting hanya dari urutannya.',
        'Checking a sort result only by its order.',
      ),
      why: t(
        'Hasil yang non-menurun tetapi kehilangan atau menggandakan nilai tetap salah. Bug pada pergeseran Insertion atau penyalinan Merge sering menimpa nilai.',
        'A result that is non-decreasing but has lost or duplicated values is still wrong. Bugs in Insertion shifts or Merge copies often overwrite values.',
      ),
      fix: t(
        'Periksa dua hal: hasil non-menurun dan multiset sama dengan input, termasuk jumlah setiap nilai kembar seperti dua buah -1.',
        'Check two things: the result is non-decreasing and has the same multiset as the input, including the count of each repeated value such as the two -1 values.',
      ),
    },
  ],
  challenges: [
    {
      id: 'a01-ch-compare',
      kind: 'concept',
      difficulty: 'beginner',
      presetId: 'basic-unsorted',
      title: t('Siapa yang paling hemat?', 'Which one is the cheapest?'),
      scenario: t(
        'Seorang teman berkata, "Selection pasti yang terbaik, karena tukarnya paling sedikit." Anda ingin menguji klaim itu dengan data yang sama untuk kelima algoritma.',
        'A friend says, "Selection must be the best, because it makes the fewest swaps." You want to test that claim with the same data for all five algorithms.',
      ),
      prediction: t(
        'Pada [4, 3, 2, 1], Selection dan Insertion sama-sama melakukan 6 perbandingan. Berapa tukar yang dilakukan Selection, dan berapa pergeseran yang dilakukan Insertion?',
        'On [4, 3, 2, 1], Selection and Insertion both make 6 comparisons. How many swaps does Selection make, and how many shifts does Insertion make?',
      ),
      mission: t(
        'Pada preset "Data acak sederhana", jalankan kelima algoritma sampai selesai. Catat perbandingan, tukar, dan tulis masing-masing, lalu tentukan algoritma dengan tukar paling sedikit dan algoritma dengan perbandingan paling sedikit.',
        'On the "Simple unsorted data" preset, run all five algorithms to the end. Record the comparisons, swaps and writes of each, then name the algorithm with the fewest swaps and the one with the fewest comparisons.',
      ),
      hints: [
        t(
          'Gunakan "Jalankan sampai selesai" untuk setiap algoritma. Mengganti algoritma memuat ulang data awal, jadi perbandingannya adil.',
          'Use "Run to the end" for each algorithm. Switching algorithms reloads the starting data, so the comparison stays fair.',
        ),
        t(
          'Selection selalu melakukan n(n−1)/2 perbandingan. Bandingkan angka itu dengan Insertion dan Merge.',
          'Selection always makes n(n−1)/2 comparisons. Compare that number with Insertion and Merge.',
        ),
        t(
          'Perhatikan bahwa Merge dan Insertion mencatat tulis, bukan tukar. "Tukar paling sedikit" tidak sama dengan "data paling sedikit dipindahkan" atau "perbandingan paling sedikit".',
          'Notice that Merge and Insertion record writes, not swaps. "Fewest swaps" is not the same as "least data moved" or "fewest comparisons".',
        ),
      ],
      acceptance: t(
        'Kelima algoritma sudah dijalankan sampai selesai pada preset ini, setiap hasil non-menurun dengan isi yang sama seperti input, dan Anda bisa menunjukkan bahwa algoritma dengan tukar paling sedikit belum tentu memiliki perbandingan paling sedikit.',
        'All five algorithms have run to the end on this preset, each result is non-decreasing with the same values as the input, and you can show that the algorithm with the fewest swaps does not necessarily have the fewest comparisons.',
      ),
      discussion: t(
        'Jawaban prediksi: Selection 2 tukar, Insertion 6 pergeseran. Klaim teman Anda hanya melihat satu penghitung. Selection memang hemat tukar (paling banyak n − 1), tetapi perbandingannya tidak pernah berkurang di bawah n(n−1)/2. Merge tidak menukar sama sekali, dan Insertion bisa sangat hemat perbandingan bila data hampir urut. "Terbaik" selalu bergantung pada biaya mana yang paling mahal dan pada bentuk data.',
        'Prediction answer: Selection makes 2 swaps, Insertion makes 6 shifts. Your friend’s claim looks at only one counter. Selection is indeed thrifty with swaps (at most n − 1), but its comparisons never drop below n(n−1)/2. Merge never swaps at all, and Insertion can be very cheap on comparisons when the data is nearly sorted. "Best" always depends on which cost is most expensive and on the shape of the data.',
      ),
    },
    {
      id: 'a01-ch-edge',
      kind: 'application',
      difficulty: 'intermediate',
      presetId: 'duplicates-negatives',
      title: t('Urutkan tanpa merusak urutan nilai kembar', 'Sort without breaking the order of equal values'),
      scenario: t(
        'Data [5, -1, 3, -1, 0] berasal dari dua sensor. -1 pertama (indeks 1) dicatat lebih dulu daripada -1 kedua (indeks 3), dan urutan catatan itu harus tetap terjaga setelah diurutkan.',
        'The data [5, -1, 3, -1, 0] comes from two sensors. The first -1 (index 1) was logged before the second -1 (index 3), and that logging order must survive the sort.',
      ),
      mission: t(
        'Pilih algoritma yang dijamin stabil, jalankan sampai selesai, dan pastikan hasilnya [-1, -1, 0, 3, 5] dengan -1 dari indeks 1 tetap berada di depan -1 dari indeks 3.',
        'Choose an algorithm that is guaranteed to be stable, run it to the end, and make sure the result is [-1, -1, 0, 3, 5] with the -1 from index 1 still ahead of the -1 from index 3.',
      ),
      hints: [
        t(
          'Algoritma mana yang hanya memindahkan nilai yang benar-benar lebih besar, sehingga nilai sama tidak pernah saling melompati?',
          'Which algorithms move only values that are strictly larger, so equal values never jump over each other?',
        ),
        t(
          'Bubble, Insertion, dan Merge stabil. Selection dan Quick tidak dijamin stabil, walau kadang hasilnya tampak rapi.',
          'Bubble, Insertion and Merge are stable. Selection and Quick are not guaranteed to be stable, even if the result sometimes looks tidy.',
        ),
        t(
          'Pilih Insertion atau Merge, tekan "Jalankan sampai selesai", lalu periksa dua hal: hasil non-menurun dan kedua -1 mempertahankan urutan awalnya.',
          'Choose Insertion or Merge, press "Run to the end", then check two things: the result is non-decreasing and both -1 values keep their original order.',
        ),
      ],
      acceptance: t(
        'Sorting selesai dengan algoritma stabil (Bubble, Insertion, atau Merge), hasilnya [-1, -1, 0, 3, 5], dan -1 yang semula di indeks 1 berada sebelum -1 yang semula di indeks 3.',
        'The sort finished with a stable algorithm (Bubble, Insertion or Merge), the result is [-1, -1, 0, 3, 5], and the -1 originally at index 1 comes before the -1 originally at index 3.',
      ),
      discussion: t(
        'Ketiga algoritma stabil memenuhi misi ini. Pada data ini, Selection dan Quick (Lomuto) kebetulan juga menjaga urutan kedua -1, tetapi itu keberuntungan data, bukan jaminan. Contoh [(2,a), (2,b), (1,x)] menunjukkan Selection bisa membalik nilai kembar. Saat urutan asli penting, pilih algoritma yang stabil karena cara kerjanya, bukan karena satu percobaan berhasil.',
        'All three stable algorithms satisfy this mission. On this data, Selection and Quick (Lomuto) happen to keep both -1 values in order too, but that is luck of the data, not a guarantee. The example [(2,a), (2,b), (1,x)] shows Selection can reverse equal values. When the original order matters, choose an algorithm that is stable by design, not because one run worked.',
      ),
    },
  ],
  quiz: [
    {
      id: 'a01-q1-early-exit',
      prompt: t(
        'Bubble sort dengan early exit dijalankan pada [1, 2, 3, 4] yang sudah urut. Berapa perbandingan dan tukar yang terjadi?',
        'Bubble sort with early exit runs on the already sorted [1, 2, 3, 4]. How many comparisons and swaps happen?',
      ),
      options: [
        {
          id: 'a',
          text: t('6 perbandingan, 0 tukar.', '6 comparisons, 0 swaps.'),
          feedback: t(
            '6 adalah n(n−1)/2, hitungan untuk semua putaran. Early exit menghentikan Bubble setelah putaran pertama karena tidak ada tukar.',
            '6 is n(n−1)/2, the count for all passes. Early exit stops Bubble after the first pass because no swap happened.',
          ),
        },
        {
          id: 'b',
          text: t('3 perbandingan, 0 tukar.', '3 comparisons, 0 swaps.'),
          feedback: t(
            'Benar. Putaran pertama membandingkan 3 pasangan bersebelahan, tidak ada yang terbalik, sehingga Bubble berhenti.',
            'Right. The first pass compares 3 neighbouring pairs, none is out of order, so Bubble stops.',
          ),
        },
        {
          id: 'c',
          text: t('0 perbandingan, 0 tukar.', '0 comparisons, 0 swaps.'),
          feedback: t(
            'Algoritma tidak tahu data sudah urut sebelum membandingkan. Ia harus memeriksa setiap pasangan bersebelahan minimal sekali.',
            'The algorithm cannot know the data is sorted before comparing. It must check every neighbouring pair at least once.',
          ),
        },
        {
          id: 'd',
          text: t('3 perbandingan, 3 tukar.', '3 comparisons, 3 swaps.'),
          feedback: t(
            'Tukar hanya terjadi bila nilai kiri lebih besar. Pada data yang sudah urut tidak ada pasangan seperti itu.',
            'A swap happens only when the left value is larger. Sorted data has no such pair.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Dengan early exit, kasus terbaik Bubble adalah n − 1 perbandingan, yaitu 3 untuk n = 4, tanpa tukar. Bandingkan dengan [3, 2, 1] yang butuh 3 perbandingan dan 3 tukar. Tanpa early exit, Bubble selalu melakukan n(n−1)/2 perbandingan.',
        'With early exit, Bubble’s best case is n − 1 comparisons, which is 3 for n = 4, with no swaps. Compare with [3, 2, 1], which needs 3 comparisons and 3 swaps. Without early exit, Bubble always makes n(n−1)/2 comparisons.',
      ),
    },
    {
      id: 'a01-q2-swaps-vs-shifts',
      prompt: t(
        'Pada [4, 3, 2, 1], pernyataan mana yang benar tentang Selection dan Insertion?',
        'On [4, 3, 2, 1], which statement about Selection and Insertion is true?',
      ),
      options: [
        {
          id: 'a',
          text: t(
            'Selection lebih sedikit perbandingannya karena hanya menukar 2 kali.',
            'Selection makes fewer comparisons because it swaps only twice.',
          ),
          feedback: t(
            'Jumlah tukar tidak mengurangi pemindaian. Selection tetap membandingkan setiap sisa elemen untuk mencari minimum.',
            'Fewer swaps do not shorten the scans. Selection still compares every remaining element to find the minimum.',
          ),
        },
        {
          id: 'b',
          text: t(
            'Keduanya 6 perbandingan; Selection 2 tukar, Insertion 6 pergeseran (tulis).',
            'Both make 6 comparisons; Selection makes 2 swaps, Insertion makes 6 shifts (writes).',
          ),
          feedback: t(
            'Tepat sekali. Perbandingannya sama, tetapi cara memindahkan data sangat berbeda.',
            'Exactly. The comparisons are equal, but the way data moves is very different.',
          ),
        },
        {
          id: 'c',
          text: t(
            'Keduanya 6 perbandingan dan 6 tukar.',
            'Both make 6 comparisons and 6 swaps.',
          ),
          feedback: t(
            'Selection menukar hanya bila minimum berada di posisi lain, paling banyak n − 1 kali. Di sini cukup 2 tukar.',
            'Selection swaps only when the minimum sits elsewhere, at most n − 1 times. Here 2 swaps are enough.',
          ),
        },
        {
          id: 'd',
          text: t(
            'Insertion tidak memindahkan data karena hanya menyisipkan.',
            'Insertion moves no data because it only inserts.',
          ),
          feedback: t(
            'Menyisipkan di larik berarti menggeser setiap nilai yang lebih besar satu posisi. Setiap geseran adalah tulis.',
            'Inserting into an array means shifting every larger value one position. Each shift is a write.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Selection n = 4 selalu 6 perbandingan (n(n−1)/2). Pada [4, 3, 2, 1] ia menukar 4↔1 lalu 3↔2, total 2 tukar, dan di posisi ketiga minimum sudah di tempatnya. Insertion juga 6 perbandingan dan 6 pergeseran, karena setiap elemen baru harus melewati semua elemen sebelumnya. Satu penghitung saja tidak cukup untuk menilai biaya.',
        'Selection with n = 4 always makes 6 comparisons (n(n−1)/2). On [4, 3, 2, 1] it swaps 4↔1 then 3↔2, 2 swaps in total, and at the third position the minimum is already in place. Insertion also makes 6 comparisons and 6 shifts, because every new element must pass all earlier ones. One counter alone cannot judge cost.',
      ),
    },
    {
      id: 'a01-q3-stability',
      prompt: t(
        'Selection sort mengurutkan [(2,a), (2,b), (1,x)] berdasarkan angka. Apa hasilnya dan apa artinya?',
        'Selection sort orders [(2,a), (2,b), (1,x)] by the number. What is the result and what does it mean?',
      ),
      options: [
        {
          id: 'a',
          text: t(
            '[(1,x), (2,a), (2,b)], jadi Selection stabil.',
            '[(1,x), (2,a), (2,b)], so Selection is stable.',
          ),
          feedback: t(
            'Langkah pertama menukar (1,x) dengan (2,a) yang ada di depan, sehingga (2,a) terlempar ke belakang (2,b).',
            'The first step swaps (1,x) with (2,a) at the front, which throws (2,a) behind (2,b).',
          ),
        },
        {
          id: 'b',
          text: t(
            '[(1,x), (2,b), (2,a)], jadi Selection tidak stabil.',
            '[(1,x), (2,b), (2,a)], so Selection is unstable.',
          ),
          feedback: t(
            'Betul. Tukar jarak jauh memindahkan (2,a) melewati (2,b). Satu contoh tandingan cukup untuk menunjukkan ketidakstabilan.',
            'Correct. The long-distance swap moves (2,a) past (2,b). One counterexample is enough to show instability.',
          ),
        },
        {
          id: 'c',
          text: t(
            '[(2,a), (2,b), (1,x)], karena Selection tidak mengubah nilai yang sama.',
            '[(2,a), (2,b), (1,x)], because Selection leaves equal values alone.',
          ),
          feedback: t(
            'Itu bahkan belum terurut. Hasil sorting apa pun harus non-menurun, jadi (1,x) harus di depan.',
            'That is not even sorted. Any sort result must be non-decreasing, so (1,x) must come first.',
          ),
        },
        {
          id: 'd',
          text: t(
            'Hasilnya acak setiap kali dijalankan.',
            'The result is random on every run.',
          ),
          feedback: t(
            'Selection deterministik: input yang sama selalu memberi hasil yang sama. "Tidak stabil" bukan berarti acak.',
            'Selection is deterministic: the same input always gives the same result. "Unstable" does not mean random.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Minimum (1,x) berada di indeks 2 dan ditukar dengan indeks 0, sehingga hasilnya [(1,x), (2,b), (2,a)]. Urutan a dan b terbalik, jadi Selection tidak stabil. Pada input [(2,a), (1,x), (2,b)] Selection kebetulan menjaga urutan, yang menunjukkan bahwa satu percobaan rapi tidak membuktikan stabilitas. Merge dan Insertion stabil untuk semua input.',
        'The minimum (1,x) sits at index 2 and is swapped with index 0, giving [(1,x), (2,b), (2,a)]. The order of a and b is reversed, so Selection is unstable. On the input [(2,a), (1,x), (2,b)] Selection happens to keep the order, which shows that one tidy run does not prove stability. Merge and Insertion are stable for every input.',
      ),
    },
    {
      id: 'a01-q4-quick-worst',
      prompt: t(
        'Quick sort (Lomuto, pivot elemen terakhir) menerima n data yang sudah terurut naik. Pernyataan mana yang benar?',
        'Quick sort (Lomuto, last element as pivot) receives n values already in ascending order. Which statement is true?',
      ),
      options: [
        {
          id: 'a',
          text: t(
            'Ini kasus terbaiknya, karena data sudah urut: sekitar n perbandingan.',
            'This is its best case because the data is already sorted: about n comparisons.',
          ),
          feedback: t(
            'Itu berlaku untuk Insertion atau Bubble dengan early exit. Quick tidak memeriksa apakah data sudah urut.',
            'That holds for Insertion or Bubble with early exit. Quick does not check whether the data is already sorted.',
          ),
        },
        {
          id: 'b',
          text: t(
            'Tetap Θ(n log n), karena Quick sort selalu Θ(n log n).',
            'Still Θ(n log n), because Quick sort is always Θ(n log n).',
          ),
          feedback: t(
            'Θ(n log n) adalah perilaku rata-rata. Kasus terburuk Quick berbeda dan bergantung pada pilihan pivot.',
            'Θ(n log n) is the average behaviour. Quick’s worst case is different and depends on the pivot choice.',
          ),
        },
        {
          id: 'c',
          text: t(
            'Pivot selalu nilai terbesar, jadi setiap partisi hanya mengurangi satu elemen: n(n−1)/2 perbandingan, Θ(n²).',
            'The pivot is always the largest value, so each partition removes only one element: n(n−1)/2 comparisons, Θ(n²).',
          ),
          feedback: t(
            'Tepat. Ini kasus terburuk Quick untuk pilihan pivot ini, walau rata-ratanya Θ(n log n).',
            'Right. This is Quick’s worst case for this pivot choice, even though its average is Θ(n log n).',
          ),
        },
        {
          id: 'd',
          text: t(
            'Quick langsung berhenti tanpa perbandingan karena tidak ada tukar.',
            'Quick stops immediately with no comparisons because there are no swaps.',
          ),
          feedback: t(
            'Partisi Lomuto tetap membandingkan setiap elemen dengan pivot. Ia tidak punya early exit.',
            'Lomuto partition still compares every element with the pivot. It has no early exit.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Partisi berukuran m membutuhkan m − 1 perbandingan. Bila pivot selalu maksimum, ukurannya turun satu per satu: (n−1) + (n−2) + … + 1 = n(n−1)/2, yaitu Θ(n²). Rata-rata atas urutan acak tetap Θ(n log n). Pivot acak atau median-of-three membuat kasus buruk ini jauh lebih jarang, dan introsort menjamin O(n log n).',
        'A partition of size m needs m − 1 comparisons. If the pivot is always the maximum, the size drops by one each time: (n−1) + (n−2) + … + 1 = n(n−1)/2, which is Θ(n²). The average over random orders is still Θ(n log n). A random pivot or median-of-three makes this bad case far rarer, and introsort guarantees O(n log n).',
      ),
    },
    {
      id: 'a01-q5-merge-counts',
      prompt: t(
        'Merge sort top-down mengurutkan [1, 3, 2, 4] dan [4, 3, 2, 1]. Mengapa jumlah perbandingannya bisa berbeda (5 dan 4)?',
        'Top-down Merge sort sorts [1, 3, 2, 4] and [4, 3, 2, 1]. Why can the comparison counts differ (5 and 4)?',
      ),
      options: [
        {
          id: 'a',
          text: t(
            'Saat satu bagian habis, sisa bagian lain disalin tanpa perbandingan.',
            'When one part runs out, the rest of the other part is copied without comparisons.',
          ),
          feedback: t(
            'Ya. Pada [3, 4] dan [1, 2], bagian kanan habis setelah 2 perbandingan, lalu 3 dan 4 langsung disalin.',
            'Yes. With [3, 4] and [1, 2], the right part runs out after 2 comparisons, then 3 and 4 are copied directly.',
          ),
        },
        {
          id: 'b',
          text: t(
            'Merge melewati larik yang sudah urut terbalik.',
            'Merge skips arrays that are in reverse order.',
          ),
          feedback: t(
            'Merge tidak memeriksa urutan larik secara khusus; ia tetap membelah dan menggabungkan semuanya.',
            'Merge does not check the array order in any special way; it still splits and merges everything.',
          ),
        },
        {
          id: 'c',
          text: t(
            'Data terbalik memicu kasus terburuk Merge yang Θ(n²).',
            'Reversed data triggers Merge’s Θ(n²) worst case.',
          ),
          feedback: t(
            'Merge sort Θ(n log n) di semua kasus. Data terbalik malah memberi lebih sedikit perbandingan di contoh ini.',
            'Merge sort is Θ(n log n) in every case. Reversed data even gives fewer comparisons in this example.',
          ),
        },
        {
          id: 'd',
          text: t(
            'Merge menukar elemen kembar sehingga sebagian perbandingan dilewati.',
            'Merge swaps equal elements, so some comparisons are skipped.',
          ),
          feedback: t(
            'Data ini tidak punya nilai kembar, dan Merge tidak memakai tukar sama sekali; semua perpindahannya adalah tulis.',
            'This data has no repeated values, and Merge uses no swaps at all; every move it makes is a write.',
          ),
        },
      ],
      correctOptionId: 'a',
      explanation: t(
        '[4, 3, 2, 1]: belah jadi [4, 3] dan [2, 1], masing-masing 1 perbandingan menjadi [3, 4] dan [1, 2]. Penggabungan: 3 vs 1, lalu 3 vs 2, dan bagian kanan habis. Total 4. Pada [1, 3, 2, 4], penggabungan akhir [1, 3] dan [2, 4] butuh 3 perbandingan, total 5. Kelas kompleksitasnya tetap Θ(n log n); hanya konstanta yang bergantung pada data.',
        '[4, 3, 2, 1]: split into [4, 3] and [2, 1], 1 comparison each to get [3, 4] and [1, 2]. Merging: 3 vs 1, then 3 vs 2, and the right part is empty. Total 4. On [1, 3, 2, 4], the final merge of [1, 3] and [2, 4] needs 3 comparisons, total 5. The complexity class stays Θ(n log n); only the constant depends on the data.',
      ),
    },
  ],
  glossary: [
    {
      id: 'comparison',
      term: t('Perbandingan', 'Comparison'),
      definition: t(
        'Satu evaluasi apakah a[i] > a[j] (atau <). Satu-satunya cara algoritma di modul ini mengetahui urutan.',
        'One evaluation of whether a[i] > a[j] (or <). The only way the algorithms in this module learn the order.',
      ),
    },
    {
      id: 'swap',
      term: t('Tukar (swap)', 'Swap'),
      definition: t(
        'Pertukaran isi dua posisi larik, dihitung sebagai satu operasi.',
        'Exchanging the contents of two array positions, counted as one operation.',
      ),
    },
    {
      id: 'write',
      term: t('Tulis (write)', 'Write'),
      definition: t(
        'Mengisi satu posisi larik dengan nilai tanpa tukar, seperti pergeseran Insertion atau penyalinan balik Merge.',
        'Filling one array position with a value without a swap, such as an Insertion shift or a Merge copy-back.',
      ),
    },
    {
      id: 'stable-sort',
      term: t('Sorting stabil', 'Stable sort'),
      definition: t(
        'Sorting yang menjaga urutan relatif elemen berkunci sama untuk semua input.',
        'A sort that keeps the relative order of equal-key elements for every input.',
      ),
    },
    {
      id: 'inversion',
      term: t('Inversi', 'Inversion'),
      definition: t(
        'Pasangan indeks i < j dengan a[i] > a[j]. Jumlah tukar Bubble dan pergeseran Insertion sama dengan jumlah inversi.',
        'A pair of indices i < j with a[i] > a[j]. Bubble’s swaps and Insertion’s shifts both equal the number of inversions.',
      ),
    },
    {
      id: 'pivot',
      term: t('Pivot', 'Pivot'),
      definition: t(
        'Nilai patokan dalam Quick sort. Partisi menaruh nilai ≤ pivot di kiri dan sisanya di kanan; di simulator pivot adalah elemen terakhir.',
        'The reference value in Quick sort. Partitioning puts values ≤ the pivot on the left and the rest on the right; in the simulator the pivot is the last element.',
      ),
    },
    {
      id: 'worst-average-case',
      term: t('Kasus terburuk vs rata-rata', 'Worst case vs average case'),
      definition: t(
        'Kasus terburuk adalah biaya maksimum untuk ukuran n; kasus rata-rata adalah biaya harapan atas sebaran input tertentu, biasanya urutan acak.',
        'The worst case is the maximum cost for size n; the average case is the expected cost over a given input distribution, usually random order.',
      ),
    },
  ],
  sources: [
    {
      id: 'clrs4', title: 'Cormen, Leiserson, Rivest & Stein, Introduction to Algorithms (ch. 2, 7)',
      url: 'https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/', version: '4th edition, MIT Press 2022', accessedOn: ACCESSED_ON,
    },
    {
      id: 'algs4', title: 'Sedgewick & Wayne, Algorithms (§2.1–2.3, booksite)',
      url: 'https://algs4.cs.princeton.edu/home/', version: '4th edition', accessedOn: ACCESSED_ON,
    },
    {
      id: 'hoare-1962', title: 'Hoare, C. A. R. (1962) Quicksort, The Computer Journal 5(1):10–16',
      url: 'https://doi.org/10.1093/comjnl/5.1.10', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'bubble(a): for end = n-1 down to 1: swapped = false',
    '  for j = 0 to end-1: if a[j] > a[j+1]: swap(a[j], a[j+1]); swapped = true',
    '  if not swapped: stop                      # early exit',
    'selection(a): for i = 0 to n-2: m = index of min in a[i..n-1]; if m != i: swap(a[i], a[m])',
    'insertion(a): for i = 1 to n-1: key = a[i]; j = i-1',
    '  while j >= 0 and a[j] > key: a[j+1] = a[j]; j = j-1   # shift = write',
    '  a[j+1] = key',
    'mergeSort(a): split at mid = floor(n/2); sort both halves; merge (take left on ties)',
    'quick(a, lo, hi): p = a[hi]; i = lo-1          # Lomuto, last element as pivot',
    '  for j = lo to hi-1: if a[j] <= p: i = i+1; swap(a[i], a[j])',
    '  swap(a[i+1], a[hi]); recurse on both sides of i+1',
  ],
  messages,
};
