import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the F07 simulator may emit. The content test checks both locales for each. */
export const F07_MESSAGE_KEYS = [
  'f07.preset.stale.title', 'f07.preset.stale.desc',
  'f07.preset.lru.title', 'f07.preset.lru.desc',
  'f07.act.configure', 'f07.act.advanceTime', 'f07.act.updateOrigin', 'f07.act.invalidate', 'f07.act.get',
  'f07.exp.configured', 'f07.exp.timeAdvanced', 'f07.exp.originUpdated', 'f07.exp.invalidated',
  'f07.exp.hitStale', 'f07.exp.hit', 'f07.exp.miss',
  'f07.pred.staleRead',
  'f07.err.invalidCapacity', 'f07.err.invalidTtl', 'f07.err.limitReason',
  'f07.grade.pass', 'f07.grade.fail',
] as const;

export type F07MessageKey = (typeof F07_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const F07_MESSAGE_PARAMS: Partial<Record<F07MessageKey, readonly string[]>> = {
  'f07.exp.configured': ['capacity', 'ttl'],
  'f07.exp.timeAdvanced': ['now'],
  'f07.exp.originUpdated': ['key', 'value'],
  'f07.exp.invalidated': ['key'],
  'f07.exp.hitStale': ['key', 'value', 'origin'],
  'f07.exp.hit': ['key', 'value', 'origin'],
  'f07.exp.miss': ['key', 'value'],
};

const messages: Record<F07MessageKey, LocalizedText> = {
  'f07.preset.stale.title': t('Data usang dan invalidasi', 'Stale data and invalidation'),
  'f07.preset.stale.desc': t(
    'Cache-aside dengan TTL 60 detik dan kapasitas 3. Sumber data menyimpan harga = 100. Baca harga, ubah sumbernya ke 120, baca lagi, lalu invalidasi. Kapan cache mengembalikan nilai lama?',
    'Cache-aside with a 60-second TTL and capacity 3. The source holds harga = 100. Read harga, change the source to 120, read again, then invalidate. When does the cache return the old value?',
  ),
  'f07.preset.lru.title': t('Penggusuran LRU', 'LRU eviction'),
  'f07.preset.lru.desc': t(
    'Cache berkapasitas 2 dengan kebijakan LRU (least recently used). Sumber berisi A, B, dan C. Jalankan get A, B, A, C, B lalu hitung hit, miss, dan isi akhir cache.',
    'A cache of capacity 2 with an LRU (least recently used) policy. The source holds A, B and C. Run get A, B, A, C, B, then count hits, misses and the final cache contents.',
  ),
  'f07.act.configure': t('Atur kapasitas dan TTL', 'Set capacity and TTL'),
  'f07.act.advanceTime': t('Majukan waktu', 'Advance time'),
  'f07.act.updateOrigin': t('Ubah data di sumber', 'Change data at the source'),
  'f07.act.invalidate': t('Invalidasi kunci', 'Invalidate a key'),
  'f07.act.get': t('Baca kunci', 'Read a key'),
  'f07.exp.configured': t(
    'Kapasitas cache sekarang {capacity} entri dan TTL bawaan {ttl} detik. Bila kapasitas mengecil, entri yang paling lama tidak dipakai dibuang lebih dulu.',
    'The cache now holds {capacity} entries with a default TTL of {ttl} seconds. If capacity shrinks, the least recently used entries are dropped first.',
  ),
  'f07.exp.timeAdvanced': t(
    'Waktu sekarang t = {now} detik. Entri tetap valid selama umurnya < TTL; entri yang umurnya sudah mencapai TTL akan menjadi miss pada pembacaan berikutnya.',
    'The time is now t = {now} seconds. An entry stays valid while its age < TTL; an entry whose age has reached the TTL becomes a miss on the next read.',
  ),
  'f07.exp.originUpdated': t(
    'Sumber data untuk {key} diubah menjadi {value}. Cache tidak diberi tahu, jadi salinan lamanya masih ada sampai kedaluwarsa atau diinvalidasi.',
    'The source value for {key} changed to {value}. The cache was not told, so its old copy is still there until it expires or is invalidated.',
  ),
  'f07.exp.invalidated': t(
    'Entri {key} dihapus dari cache. Pembacaan berikutnya akan miss dan mengambil nilai terbaru dari sumber.',
    'The entry for {key} was removed from the cache. The next read will miss and fetch the latest value from the source.',
  ),
  'f07.exp.hitStale': t(
    'Hit, tetapi usang: cache mengembalikan {key} = {value}, padahal sumber sudah berisi {origin}. Entri belum kedaluwarsa, jadi cache tidak tahu nilainya sudah berubah.',
    'A hit, but stale: the cache returned {key} = {value}, while the source already holds {origin}. The entry has not expired, so the cache does not know the value changed.',
  ),
  'f07.exp.hit': t(
    'Hit: {key} = {value} diambil dari cache, sama dengan nilai di sumber ({origin}). Sumber tidak perlu ditanya, dan entri ini menjadi yang paling baru dipakai.',
    'A hit: {key} = {value} came from the cache, matching the source value ({origin}). The source did not need to be asked, and this entry becomes the most recently used.',
  ),
  'f07.exp.miss': t(
    'Miss: {key} tidak ada di cache atau sudah kedaluwarsa. Nilai {value} diambil dari sumber dan disimpan di cache. Bila cache penuh, entri yang paling lama tidak dipakai digusur.',
    'A miss: {key} was not in the cache or had expired. The value {value} was fetched from the source and stored in the cache. If the cache was full, the least recently used entry was evicted.',
  ),
  'f07.pred.staleRead': t(
    'Sebelum membaca lagi: sumber sudah berubah, tetapi entri di cache belum kedaluwarsa. Nilai mana yang akan dikembalikan oleh get berikutnya?',
    'Before reading again: the source has changed, but the cache entry has not expired. Which value will the next get return?',
  ),
  'f07.err.invalidCapacity': t(
    'Kapasitas harus bilangan bulat dari 1 sampai 10.',
    'Capacity must be a whole number from 1 to 10.',
  ),
  'f07.err.invalidTtl': t(
    'Nilai waktu tidak valid: TTL tidak boleh negatif, dan langkah waktu harus lebih dari 0 detik.',
    'Invalid time value: the TTL must not be negative, and a time step must be more than 0 seconds.',
  ),
  'f07.err.limitReason': t(
    'Simulator membatasi kapasitas cache sampai 10 entri agar tabel cache dan urutan LRU-nya tetap terbaca.',
    'The simulator caps the cache at 10 entries so the cache table and its LRU order stay readable.',
  ),
  'f07.grade.pass': t(
    'Berhasil. Isi cache dan hitungan hit serta miss sesuai dengan yang diminta misi.',
    'Well done. The cache contents and the hit and miss counts match what the mission asks for.',
  ),
  'f07.grade.fail': t(
    'Belum sesuai misi. Periksa isi cache, nilai di sumber, dan hitungan hit serta miss.',
    'Not what the mission asks yet. Check the cache contents, the source values, and the hit and miss counts.',
  ),
};

export const F07_CONTENT: ModuleContent = {
  moduleId: 'F07',
  contentVersion: 1,
  summary: t(
    'Cache menyimpan salinan data agar pembacaan berikutnya lebih cepat. Modul ini memakai pola cache-aside untuk menunjukkan hit dan miss, cara menghitung rasio hit, kapan data di cache menjadi usang, cara memperbaikinya dengan TTL atau invalidasi, dan bagaimana LRU memilih entri yang digusur saat cache penuh.',
    'A cache keeps a copy of data so later reads are faster. This module uses the cache-aside pattern to show hits and misses, how to compute the hit ratio, when cached data goes stale, how TTLs or invalidation fix that, and how LRU chooses which entry to evict when the cache is full.',
  ),
  objectives: [
    t(
      'Menelusuri hit dan miss pada pola cache-aside dan menghitung rasio hit, termasuk menampilkan "—" saat belum ada request.',
      'Trace hits and misses in the cache-aside pattern and compute the hit ratio, including showing "—" when there are no requests yet.',
    ),
    t(
      'Menjelaskan kapan cache mengembalikan data usang dan membandingkan TTL dengan invalidasi eksplisit sebagai solusinya.',
      'Explain when a cache returns stale data and compare TTLs with explicit invalidation as fixes.',
    ),
    t(
      'Memprediksi entri yang digusur oleh kebijakan LRU dan isi akhir cache setelah serangkaian pembacaan.',
      'Predict which entry LRU evicts and the cache’s final contents after a series of reads.',
    ),
  ],
  analogy: {
    text: t(
      'Cache seperti catatan kecil di meja Anda berisi jadwal kuliah yang sering Anda lihat. Membaca catatan jauh lebih cepat daripada membuka portal akademik. Tetapi bila jadwal di portal berubah dan Anda tidak memperbarui catatan, Anda akan datang ke ruang yang salah. Meja Anda juga sempit: bila catatan baru perlu tempat, Anda membuang catatan yang paling lama tidak Anda lihat.',
      'A cache is like a sticky note on your desk with the class schedule you check often. Reading the note is much faster than opening the academic portal. But if the schedule on the portal changes and you do not update the note, you will go to the wrong room. Your desk is also small: when a new note needs space, you throw away the note you have not looked at for the longest time.',
    ),
    limits: t(
      'Analogi ini tidak sempurna. Anda bisa curiga catatan Anda sudah lama dan mengecek ulang, sedangkan cache tidak punya rasa curiga: ia hanya mengikuti TTL dan perintah invalidasi. Catatan di meja juga tidak kedaluwarsa otomatis, padahal entri cache berhenti valid tepat saat umurnya mencapai TTL. Dan di sistem nyata ada banyak pembaca dan banyak salinan cache sekaligus, sehingga invalidasi harus menjangkau semuanya.',
      'This analogy is not perfect. You can suspect your note is old and double-check, while a cache has no suspicion: it only follows its TTL and invalidation commands. A desk note also does not expire on its own, whereas a cache entry stops being valid exactly when its age reaches the TTL. And real systems have many readers and many cache copies at once, so an invalidation has to reach all of them.',
    ),
  },
  example: t(
    'LRU dengan kapasitas 2, urutan get A, B, A, C, B: miss, miss, hit, miss (B digusur), miss (A digusur). Hit 1, miss 4, rasio hit 1/5 = 20%, isi akhir dari LRU ke MRU [C, B]. Sebelum ada request, rasio hit ditampilkan "—", bukan 0% atau NaN. Data usang dengan TTL 60 detik: t = 0 get harga → miss, simpan 100. t = 10 sumber diubah ke 120. t = 20 get → hit 100 (usang). t = 25 invalidasi harga. t = 30 get → miss, simpan 120. Tanpa invalidasi, pembacaan pada t = 60 sudah miss karena umur 60 tidak lagi < TTL 60.',
    'LRU with capacity 2, reading get A, B, A, C, B: miss, miss, hit, miss (B evicted), miss (A evicted). 1 hit, 4 misses, a hit ratio of 1/5 = 20%, final contents from LRU to MRU [C, B]. Before any request, the hit ratio shows "—", not 0% or NaN. Stale data with a 60-second TTL: t = 0 get harga → miss, store 100. t = 10 the source changes to 120. t = 20 get → hit 100 (stale). t = 25 invalidate harga. t = 30 get → miss, store 120. Without invalidation, a read at t = 60 is already a miss because an age of 60 is no longer < a TTL of 60.',
  ),
  modelLimits: [
    t(
      'Hanya ada satu cache dan satu sumber data. Sistem nyata sering punya banyak server dengan cache masing-masing, sehingga invalidasi harus disebarkan dan bisa terlambat sampai.',
      'There is only one cache and one data source. Real systems often have many servers each with their own cache, so invalidation must be broadcast and can arrive late.',
    ),
    t(
      'Waktu hanya bergerak saat Anda memajukannya. Entri valid tepat selama umur < TTL; tidak ada pembaruan latar belakang atau stale-while-revalidate seperti di HTTP caching (RFC 9111).',
      'Time only moves when you advance it. An entry is valid exactly while age < TTL; there is no background refresh or stale-while-revalidate as in HTTP caching (RFC 9111).',
    ),
    t(
      'Kebijakan penggusuran hanya LRU. Kebijakan lain seperti LFU atau FIFO, dan algoritme optimal Belady yang butuh pengetahuan masa depan, tidak dimodelkan.',
      'The only eviction policy is LRU. Other policies such as LFU or FIFO, and Belady’s optimal algorithm that needs knowledge of the future, are not modelled.',
    ),
    t(
      'Penulisan ke sumber dan invalidasi adalah dua langkah terpisah yang Anda jalankan sendiri. Di aplikasi nyata, celah waktu di antara keduanya bisa membuat pembaca lain melihat data usang.',
      'Writing to the source and invalidating are two separate steps you run yourself. In a real app, the gap between them can let other readers see stale data.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'stale-invalidation',
      title: t('Demo terpandu: harga 100 atau 120?', 'Guided demo: is harga 100 or 120?'),
      body: t(
        'Preset menjalankan lima langkah.\n\n1. get harga → miss. Nilai 100 diambil dari sumber dan disimpan di cache.\n2. Sumber diubah menjadi 120. Cache tidak diberi tahu. Sebelum lanjut, tebak: get berikutnya mengembalikan 100 atau 120?\n3. get harga → hit, tetapi nilainya 100. Ini data usang: cache masih menganggap salinannya valid karena belum mencapai TTL.\n4. Invalidasi harga. Entri dihapus dari cache.\n5. get harga → miss, nilai terbaru 120 diambil dan disimpan.\n\nPelajarannya: TTL membatasi berapa lama data usang bisa bertahan, tetapi tidak mencegahnya. Bila perubahan harus langsung terlihat, aplikasi perlu menginvalidasi cache setiap kali menulis ke sumber.',
        'The preset runs five steps.\n\n1. get harga → miss. The value 100 is fetched from the source and stored in the cache.\n2. The source changes to 120. The cache is not told. Before going on, guess: does the next get return 100 or 120?\n3. get harga → a hit, but the value is 100. This is stale data: the cache still considers its copy valid because it has not reached the TTL.\n4. Invalidate harga. The entry is removed from the cache.\n5. get harga → miss; the latest value 120 is fetched and stored.\n\nThe lesson: a TTL limits how long stale data can last, but does not prevent it. If changes must show up immediately, the app must invalidate the cache every time it writes to the source.',
      ),
    },
    {
      id: 'cache-aside-hit-ratio',
      presetId: 'lru-eviction',
      title: t('Cache-aside dan rasio hit', 'Cache-aside and the hit ratio'),
      body: t(
        'Pola cache-aside bekerja seperti ini:\n1. Aplikasi mencari kunci di cache.\n2. Bila ada dan masih valid → hit, pakai nilainya.\n3. Bila tidak ada atau kedaluwarsa → miss, ambil dari sumber, simpan di cache, lalu pakai.\n\nRasio hit = hit / (hit + miss). Contoh: 1 hit dan 4 miss memberi 1/5 = 20%.\n\nSebelum ada request sama sekali, hit + miss = 0, dan pembagian dengan nol tidak terdefinisi. Simulator menampilkan "—". Menampilkan 0% akan menyesatkan karena terdengar seperti "semua request gagal di cache", padahal belum ada request apa pun.',
        'The cache-aside pattern works like this:\n1. The app looks up the key in the cache.\n2. If it is there and still valid → hit, use the value.\n3. If it is missing or expired → miss, fetch from the source, store it in the cache, then use it.\n\nHit ratio = hits / (hits + misses). Example: 1 hit and 4 misses give 1/5 = 20%.\n\nBefore there are any requests, hits + misses = 0, and dividing by zero is undefined. The simulator shows "—". Showing 0% would mislead, because it sounds like "every request missed the cache" when there have been no requests at all.',
      ),
    },
    {
      id: 'lru-eviction',
      presetId: 'lru-eviction',
      title: t('LRU: gusur yang paling lama tidak dipakai', 'LRU: evict the least recently used'),
      body: t(
        'Cache berkapasitas 2. Jalankan get A, B, A, C, B dan perhatikan urutan dari LRU (kiri) ke MRU (kanan):\n\n- get A → miss. [A]\n- get B → miss. [A, B]\n- get A → hit. A dipindah ke ujung MRU: [B, A]\n- get C → miss. Cache penuh, B paling lama tidak dipakai, jadi B digusur: [A, C]\n- get B → miss. A sekarang paling lama tidak dipakai, digusur: [C, B]\n\nHasil: 1 hit, 4 miss, rasio 20%. Perhatikan bahwa B digusur tepat sebelum dibutuhkan lagi. LRU adalah tebakan yang baik untuk banyak pola akses, tetapi bukan yang terbaik untuk setiap urutan.',
        'The cache holds 2 entries. Run get A, B, A, C, B and watch the order from LRU (left) to MRU (right):\n\n- get A → miss. [A]\n- get B → miss. [A, B]\n- get A → hit. A moves to the MRU end: [B, A]\n- get C → miss. The cache is full and B is the least recently used, so B is evicted: [A, C]\n- get B → miss. A is now the least recently used and is evicted: [C, B]\n\nResult: 1 hit, 4 misses, a 20% ratio. Notice that B was evicted just before it was needed again. LRU is a good guess for many access patterns, but not the best for every sequence.',
      ),
    },
    {
      id: 'ttl-boundary',
      presetId: 'stale-invalidation',
      title: t('Batas TTL: umur < TTL', 'The TTL boundary: age < TTL'),
      body: t(
        'Entri disimpan pada waktu storedAt. Umurnya = sekarang − storedAt. Entri valid selama umur < TTL.\n\nDengan TTL 60 dan entri disimpan di t = 0:\n- t = 59: umur 59 < 60 → masih valid, hit.\n- t = 60: umur 60 tidak < 60 → kedaluwarsa, miss.\n\nCoba sendiri: reset preset, get harga, ubah sumber ke 120, majukan waktu 60 detik, lalu get harga lagi. Hasilnya miss dan nilai 120, tanpa invalidasi.\n\nTTL pendek mengurangi data usang tetapi menurunkan rasio hit. TTL panjang menaikkan rasio hit tetapi data usang bisa bertahan lebih lama. Pilihannya bergantung pada seberapa penting kesegaran data.',
        'An entry is stored at time storedAt. Its age = now − storedAt. The entry is valid while age < TTL.\n\nWith a TTL of 60 and an entry stored at t = 0:\n- t = 59: age 59 < 60 → still valid, hit.\n- t = 60: age 60 is not < 60 → expired, miss.\n\nTry it: reset the preset, get harga, change the source to 120, advance time by 60 seconds, then get harga again. The result is a miss and the value 120, with no invalidation.\n\nA short TTL reduces stale data but lowers the hit ratio. A long TTL raises the hit ratio, but stale data can last longer. The choice depends on how much freshness matters.',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'zero-percent-no-data',
      mistake: t(
        'Menampilkan rasio hit 0% atau NaN saat belum ada request.',
        'Showing a 0% or NaN hit ratio when there are no requests yet.',
      ),
      why: t(
        'Rumus hit / (hit + miss) langsung dipakai tanpa memeriksa pembaginya.',
        'The formula hits / (hits + misses) is used without checking the divisor.',
      ),
      fix: t(
        'Bila hit + miss = 0, tampilkan "—" atau "belum ada data".',
        'If hits + misses = 0, show "—" or "no data yet".',
      ),
    },
    {
      id: 'update-without-invalidate',
      mistake: t(
        'Memperbarui database tanpa menginvalidasi cache.',
        'Updating the database without invalidating the cache.',
      ),
      why: t(
        'Penulisan ke database terasa sudah cukup untuk "menyimpan perubahan".',
        'Writing to the database feels like enough to "save the change".',
      ),
      fix: t(
        'Setelah menulis ke sumber, hapus kunci yang terkait dari cache, atau terima bahwa data bisa usang paling lama selama TTL.',
        'After writing to the source, delete the related key from the cache, or accept that data can be stale for up to the TTL.',
      ),
    },
    {
      id: 'ttl-off-by-one',
      mistake: t(
        'Menganggap entri dengan TTL 60 masih valid tepat pada detik ke-60.',
        'Assuming an entry with a TTL of 60 is still valid at exactly second 60.',
      ),
      why: t(
        'Kata "selama 60 detik" terdengar inklusif.',
        'The phrase "for 60 seconds" sounds inclusive.',
      ),
      fix: t(
        'Aturan di sini: valid selama umur < TTL. Umur 60 dengan TTL 60 sudah kedaluwarsa.',
        'The rule here is: valid while age < TTL. An age of 60 with a TTL of 60 has already expired.',
      ),
    },
  ],
  challenges: [
    {
      id: 'f07-ch-stale-invalidate',
      kind: 'concept',
      difficulty: 'beginner',
      presetId: 'stale-invalidation',
      title: t('Tangkap data usang, lalu perbaiki', 'Catch stale data, then fix it'),
      scenario: t(
        'Toko koperasi kampus menaikkan harga dari 100 ke 120, tetapi aplikasi masih menampilkan 100 kepada mahasiswa.',
        'The campus co-op shop raised a price from 100 to 120, but the app still shows students 100.',
      ),
      prediction: t(
        'Setelah sumber diubah ke 120 dan sebelum TTL habis, get harga mengembalikan nilai berapa? Apa yang harus dilakukan agar get berikutnya mengembalikan 120?',
        'After the source changes to 120 and before the TTL runs out, what value does get harga return? What must happen so the next get returns 120?',
      ),
      mission: t(
        'Amati pembacaan usang, invalidasi kunci harga sesudahnya, lalu pastikan cache kini berisi harga terbaru dari sumber.',
        'Observe a stale read, invalidate the harga key afterwards, then make sure the cache now holds the latest price from the source.',
      ),
      hints: [
        t(
          'Data usang hanya terlihat bila cache sudah berisi nilai lama sebelum sumber diubah.',
          'Stale data only shows up if the cache already held the old value before the source changed.',
        ),
        t(
          'Invalidasi harus terjadi setelah pembacaan usang, dan harus diikuti satu get lagi agar cache terisi nilai baru.',
          'The invalidation must come after the stale read, and must be followed by one more get so the cache fills with the new value.',
        ),
        t(
          'Jalankan langkah terpandu: get → ubah sumber ke 120 → get (usang) → invalidasi → get (miss, 120).',
          'Run the guided steps: get → change the source to 120 → get (stale) → invalidate → get (miss, 120).',
        ),
      ],
      acceptance: t(
        'Pembacaan usang pernah terjadi, invalidasi dilakukan sesudahnya, dan cache berisi harga yang sama dengan sumber dan bukan 100.',
        'A stale read happened, an invalidation followed it, and the cache holds a price equal to the source and not 100.',
      ),
      discussion: t(
        'Jawaban prediksi: 100, karena entri belum kedaluwarsa dan cache tidak tahu sumber berubah. Agar get berikutnya mengembalikan 120, invalidasi kunci itu (atau tunggu sampai TTL habis). Untuk harga, menampilkan nilai lama bisa merugikan, jadi aplikasi sebaiknya menginvalidasi cache setiap kali harga diubah. Untuk data yang kurang kritis, seperti jumlah pengunjung, data usang beberapa detik biasanya bisa diterima.',
        'Prediction answer: 100, because the entry has not expired and the cache does not know the source changed. For the next get to return 120, invalidate that key (or wait for the TTL to run out). For prices, showing an old value can cost money, so the app should invalidate the cache whenever a price changes. For less critical data, such as a visitor count, a few seconds of staleness is usually acceptable.',
      ),
    },
    {
      id: 'f07-ch-lru-ratio',
      kind: 'application',
      difficulty: 'intermediate',
      presetId: 'lru-eviction',
      title: t('Hitung LRU dan rasio hit', 'Work out LRU and the hit ratio'),
      scenario: t(
        'Server katalog perpustakaan hanya punya memori untuk dua entri cache. Anda ingin tahu seberapa efektif cache untuk pola akses A, B, A, C, B.',
        'The library catalogue server only has memory for two cache entries. You want to know how effective the cache is for the access pattern A, B, A, C, B.',
      ),
      mission: t(
        'Dengan kapasitas 2, buat cache berakhir dengan tepat 1 hit, 4 miss, dan isi [C, B] dari LRU ke MRU.',
        'With capacity 2, make the cache end with exactly 1 hit, 4 misses, and contents [C, B] from LRU to MRU.',
      ),
      hints: [
        t(
          'Hit memindahkan entri ke ujung MRU. Miss pada cache penuh menggusur entri di ujung LRU.',
          'A hit moves an entry to the MRU end. A miss on a full cache evicts the entry at the LRU end.',
        ),
        t(
          'Tulis isi cache setelah setiap langkah sebelum menjalankannya di simulator.',
          'Write down the cache contents after every step before running it in the simulator.',
        ),
        t(
          'Jalankan get A, get B, get A, get C, get B dari keadaan awal. Hasilnya 1 hit, 4 miss, [C, B].',
          'Run get A, get B, get A, get C, get B from the starting state. The result is 1 hit, 4 misses, [C, B].',
        ),
      ],
      acceptance: t(
        'Kapasitas 2, tepat 1 hit dan 4 miss, dan isi cache dari LRU ke MRU adalah C, B.',
        'Capacity 2, exactly 1 hit and 4 misses, and the cache contents from LRU to MRU are C, B.',
      ),
      discussion: t(
        'Rasio hit 20% cukup rendah karena kapasitas 2 terlalu kecil untuk tiga kunci yang dipakai bergantian. B digusur tepat sebelum dibutuhkan lagi; algoritme optimal (Belady) akan menggusur A, yang dipakai lebih jauh di masa depan, tetapi itu butuh pengetahuan tentang masa depan. Dalam praktik, menambah kapasitas menjadi 3 akan membuat urutan ini mendapat 2 hit, karena hanya tiga miss pertama yang tak terhindarkan.',
        'A 20% hit ratio is low because a capacity of 2 is too small for three keys used in turn. B was evicted just before it was needed again; the optimal algorithm (Belady’s) would evict A, which is used further in the future, but that needs knowledge of the future. In practice, raising capacity to 3 would give this sequence 2 hits, because only the first three misses are unavoidable.',
      ),
    },
  ],
  quiz: [
    {
      id: 'f07-q1-lru-sequence',
      prompt: t(
        'Cache LRU berkapasitas 2 menerima get A, B, A, C, B. Berapa rasio hit-nya?',
        'An LRU cache of capacity 2 receives get A, B, A, C, B. What is its hit ratio?',
      ),
      options: [
        {
          id: 'a',
          text: t('40%', '40%'),
          feedback: t(
            'B digusur saat C masuk, jadi get B terakhir adalah miss.',
            'B is evicted when C comes in, so the final get B is a miss.',
          ),
        },
        {
          id: 'b',
          text: t('0%', '0%'),
          feedback: t(
            'get A yang kedua adalah hit karena A masih di cache.',
            'The second get A is a hit because A is still in the cache.',
          ),
        },
        {
          id: 'c',
          text: t('60%', '60%'),
          feedback: t(
            'Hanya satu dari lima pembacaan yang menemukan entri valid.',
            'Only one of the five reads finds a valid entry.',
          ),
        },
        {
          id: 'd',
          text: t('20%', '20%'),
          feedback: t(
            'Benar. 1 hit dari 5 request.',
            'Correct. 1 hit out of 5 requests.',
          ),
        },
      ],
      correctOptionId: 'd',
      explanation: t(
        'Urutannya: miss, miss, hit (A), miss (gusur B), miss (gusur A). Rasio hit = 1 / (1 + 4) = 20%, dan isi akhirnya [C, B].',
        'The sequence is: miss, miss, hit (A), miss (evict B), miss (evict A). Hit ratio = 1 / (1 + 4) = 20%, and the final contents are [C, B].',
      ),
    },
    {
      id: 'f07-q2-zero-requests',
      prompt: t(
        'Cache baru dinyalakan dan belum menerima request apa pun. Apa yang sebaiknya ditampilkan sebagai rasio hit?',
        'A cache has just started and has received no requests yet. What should be shown as its hit ratio?',
      ),
      options: [
        {
          id: 'a',
          text: t('0%', '0%'),
          feedback: t(
            '0% berarti semua request miss, padahal belum ada request.',
            '0% means every request missed, but there have been no requests.',
          ),
        },
        {
          id: 'b',
          text: t('100%', '100%'),
          feedback: t(
            'Tidak ada hit yang terjadi, jadi 100% juga menyesatkan.',
            'No hits have happened, so 100% is misleading too.',
          ),
        },
        {
          id: 'c',
          text: t('"—" atau "belum ada data"', '"—" or "no data yet"'),
          feedback: t(
            'Benar. 0 / 0 tidak terdefinisi.',
            'Correct. 0 / 0 is undefined.',
          ),
        },
        {
          id: 'd',
          text: t('NaN', 'NaN'),
          feedback: t(
            'NaN adalah hasil pembagian yang bocor ke tampilan, bukan informasi bagi pengguna.',
            'NaN is a division result leaking into the display, not information for the user.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Rasio hit = hit / (hit + miss). Saat keduanya 0, pembagiannya tidak terdefinisi. Menampilkan "—" jujur menyatakan bahwa belum ada data, tanpa menyiratkan cache buruk atau sempurna.',
        'Hit ratio = hits / (hits + misses). When both are 0, the division is undefined. Showing "—" honestly says there is no data yet, without implying the cache is bad or perfect.',
      ),
    },
    {
      id: 'f07-q3-stale-read',
      prompt: t(
        'TTL 60 detik. Pada t = 0 harga 100 disimpan di cache. Pada t = 10 sumber diubah ke 120 tanpa invalidasi. Apa hasil get harga pada t = 20?',
        'TTL is 60 seconds. At t = 0 the price 100 is stored in the cache. At t = 10 the source changes to 120 with no invalidation. What does get harga return at t = 20?',
      ),
      options: [
        {
          id: 'a',
          text: t('Hit dengan nilai 100 (usang)', 'A hit with the value 100 (stale)'),
          feedback: t(
            'Benar. Umur 20 < 60, jadi cache masih memakai salinannya.',
            'Correct. Age 20 < 60, so the cache still uses its copy.',
          ),
        },
        {
          id: 'b',
          text: t('Hit dengan nilai 120', 'A hit with the value 120'),
          feedback: t(
            'Cache tidak tahu sumber berubah; ia tidak menyalin otomatis.',
            'The cache does not know the source changed; it does not copy automatically.',
          ),
        },
        {
          id: 'c',
          text: t('Miss dengan nilai 120', 'A miss with the value 120'),
          feedback: t(
            'Miss hanya terjadi bila entri tidak ada atau sudah kedaluwarsa.',
            'A miss only happens if the entry is missing or expired.',
          ),
        },
        {
          id: 'd',
          text: t('Error karena data tidak konsisten', 'An error because the data is inconsistent'),
          feedback: t(
            'Cache tidak mendeteksi ketidakkonsistenan; itulah bahaya data usang.',
            'A cache does not detect inconsistency; that is the danger of stale data.',
          ),
        },
      ],
      correctOptionId: 'a',
      explanation: t(
        'Entri disimpan pada t = 0 dan umurnya 20 < TTL 60, jadi masih valid. Cache mengembalikan 100 walau sumber sudah 120. Invalidasi atau tunggu sampai t = 60 agar pembacaan berikutnya miss dan mengambil 120.',
        'The entry was stored at t = 0 and its age of 20 < TTL 60, so it is still valid. The cache returns 100 even though the source is now 120. Invalidate, or wait until t = 60, so the next read misses and fetches 120.',
      ),
    },
    {
      id: 'f07-q4-ttl-boundary',
      prompt: t(
        'Entri disimpan pada t = 0 dengan TTL 60. Pada detik berapa pembacaan pertama kali menjadi miss karena kedaluwarsa?',
        'An entry is stored at t = 0 with a TTL of 60. At which second does a read first become a miss due to expiry?',
      ),
      options: [
        {
          id: 'a',
          text: t('t = 59', 't = 59'),
          feedback: t(
            'Umur 59 < 60, jadi masih valid.',
            'Age 59 < 60, so it is still valid.',
          ),
        },
        {
          id: 'b',
          text: t('t = 60', 't = 60'),
          feedback: t(
            'Benar. Umur 60 tidak lagi < 60.',
            'Correct. Age 60 is no longer < 60.',
          ),
        },
        {
          id: 'c',
          text: t('t = 61', 't = 61'),
          feedback: t(
            'Itu terlambat satu detik. Batasnya tidak inklusif.',
            'That is one second late. The boundary is not inclusive.',
          ),
        },
        {
          id: 'd',
          text: t('t = 120', 't = 120'),
          feedback: t(
            'TTL dihitung dari waktu disimpan, bukan dua kali lipat.',
            'The TTL is counted from when it was stored, not doubled.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Aturannya valid selama umur < TTL. Pada t = 60, umur = 60 − 0 = 60, yang tidak lagi kurang dari 60. Pembacaan menjadi miss dan nilai terbaru diambil dari sumber.',
        'The rule is valid while age < TTL. At t = 60, age = 60 − 0 = 60, which is no longer less than 60. The read becomes a miss and the latest value is fetched from the source.',
      ),
    },
  ],
  glossary: [
    {
      id: 'cache-hit-miss',
      term: t('Hit dan miss', 'Hit and miss'),
      definition: t(
        'Hit: data ditemukan valid di cache. Miss: data tidak ada atau kedaluwarsa, sehingga diambil dari sumber.',
        'Hit: the data is found valid in the cache. Miss: the data is missing or expired, so it is fetched from the source.',
      ),
    },
    {
      id: 'ttl',
      term: t('TTL', 'TTL'),
      definition: t(
        'Time to live: lama entri dianggap valid; di sini valid selama umur < TTL.',
        'Time to live: how long an entry is considered valid; here it is valid while age < TTL.',
      ),
    },
    {
      id: 'cache-aside',
      term: t('Cache-aside', 'Cache-aside'),
      definition: t(
        'Pola di mana aplikasi mengecek cache dulu, dan bila miss, mengambil dari sumber lalu mengisi cache.',
        'A pattern where the app checks the cache first and, on a miss, fetches from the source and fills the cache.',
      ),
    },
    {
      id: 'invalidation',
      term: t('Invalidasi', 'Invalidation'),
      definition: t(
        'Menghapus entri dari cache secara sengaja agar pembacaan berikutnya mengambil data terbaru.',
        'Deliberately removing an entry from the cache so the next read fetches fresh data.',
      ),
    },
    {
      id: 'lru',
      term: t('LRU', 'LRU'),
      definition: t(
        'Least recently used: kebijakan yang menggusur entri yang paling lama tidak dipakai saat cache penuh.',
        'Least recently used: a policy that evicts the entry unused for the longest time when the cache is full.',
      ),
    },
  ],
  sources: [
    {
      id: 'rfc9111', title: 'RFC 9111 HTTP Caching',
      url: 'https://www.rfc-editor.org/rfc/rfc9111', version: 'June 2022', accessedOn: ACCESSED_ON,
    },
    {
      id: 'azure-cache-aside', title: 'Azure Architecture Center: Cache-Aside pattern',
      url: 'https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside', version: 'living document', accessedOn: ACCESSED_ON,
    },
    {
      id: 'belady-1966', title: 'Belady, L. A. (1966) A study of replacement algorithms for a virtual-storage computer',
      url: 'https://doi.org/10.1147/sj.52.0078', version: 'IBM Systems Journal 5(2):78–101', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'get(key):',
    '  e = cache[key]',
    '  if e and now - e.storedAt < e.ttl: hits++; move e to MRU; return e.value   // may be stale',
    '  misses++; value = origin[key]',
    '  if cache full: evict LRU entry',
    '  cache[key] = { value, storedAt: now }; return value',
    'invalidate(key): delete cache[key]',
    'hitRatio = hits + misses == 0 ? "—" : round(100 * hits / (hits + misses)) + "%"',
  ],
  messages,
};
