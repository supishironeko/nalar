import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the C04 simulator may emit. The content test checks both locales for each. */
export const C04_MESSAGE_KEYS = [
  'c04.preset.ttlCache.title', 'c04.preset.ttlCache.desc',
  'c04.preset.errors.title', 'c04.preset.errors.desc',
  'c04.act.clearCache', 'c04.act.advanceTime', 'c04.act.query',
  'c04.exp.clearCache', 'c04.exp.advanceTime', 'c04.exp.cacheHit', 'c04.exp.nxdomain', 'c04.exp.timeout', 'c04.exp.resolved',
  'c04.pred.ttlExpiry',
  'c04.err.emptyDomain', 'c04.err.invalidTime', 'c04.err.limitReason',
  'c04.grade.pass', 'c04.grade.fail',
] as const;

export type C04MessageKey = (typeof C04_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const C04_MESSAGE_PARAMS: Partial<Record<C04MessageKey, readonly string[]>> = {
  'c04.exp.advanceTime': ['now'],
  'c04.exp.cacheHit': ['domain', 'ip', 'ttl'],
  'c04.exp.nxdomain': ['domain'],
  'c04.exp.timeout': ['domain'],
  'c04.exp.resolved': ['domain', 'ip', 'ttl'],
};

const messages: Record<C04MessageKey, LocalizedText> = {
  'c04.preset.ttlCache.title': t('TTL dan cache resolver', 'TTL and the resolver cache'),
  'c04.preset.ttlCache.desc': t(
    'Nama www.kampus.test menunjuk ke 192.0.2.10 dengan TTL 300 detik. Tanyakan nama itu pada t = 0, t = 100, dan t = 300, lalu amati kapan resolver menjawab dari cache dan kapan harus bertanya lagi.',
    'The name www.kampus.test points to 192.0.2.10 with a TTL of 300 seconds. Query it at t = 0, t = 100 and t = 300, and watch when the resolver answers from its cache and when it has to ask again.',
  ),
  'c04.preset.errors.title': t('NXDOMAIN dibanding timeout', 'NXDOMAIN versus timeout'),
  'c04.preset.errors.desc': t(
    'Dua kegagalan yang tampak mirip di browser: nama yang memang tidak ada (tidakada.kampus.test) dan server authoritative yang tidak menjawab (www.mati.test). Bandingkan jalur dan arti keduanya.',
    'Two failures that look alike in a browser: a name that really does not exist (tidakada.kampus.test) and an authoritative server that does not answer (www.mati.test). Compare the path and the meaning of each.',
  ),
  'c04.act.clearCache': t('Kosongkan cache resolver', 'Clear the resolver cache'),
  'c04.act.advanceTime': t('Majukan jam', 'Advance the clock'),
  'c04.act.query': t('Tanyakan nama', 'Query a name'),
  'c04.exp.clearCache': t(
    'Cache resolver dikosongkan. Pertanyaan berikutnya untuk nama apa pun harus menempuh jalur lengkap lagi.',
    'The resolver cache is cleared. The next query for any name must take the full path again.',
  ),
  'c04.exp.advanceTime': t(
    'Jam simulasi kini t = {now} detik. Umur setiap entri cache bertambah; entri valid hanya selama umurnya < TTL.',
    'The simulated clock is now t = {now} seconds. Every cache entry gets older; an entry stays valid only while its age < TTL.',
  ),
  'c04.exp.cacheHit': t(
    'Cache hit: {domain} → {ip} langsung dari cache resolver tanpa bertanya ke luar. Sisa TTL {ttl} detik.',
    'Cache hit: {domain} → {ip} straight from the resolver cache with no outside query. {ttl} seconds of TTL left.',
  ),
  'c04.exp.nxdomain': t(
    'Server authoritative menjawab NXDOMAIN (RCODE 3) untuk {domain}: nama itu benar-benar tidak ada. Ini jawaban resmi, bukan kegagalan jaringan.',
    'The authoritative server answered NXDOMAIN (RCODE 3) for {domain}: the name really does not exist. This is an official answer, not a network failure.',
  ),
  'c04.exp.timeout': t(
    'Server authoritative untuk {domain} tidak menjawab sebelum batas waktu. Resolver mengembalikan SERVFAIL. Ini bukan NXDOMAIN, jadi tidak boleh disimpan sebagai "nama tidak ada".',
    'The authoritative server for {domain} did not answer before the deadline. The resolver returns SERVFAIL. This is not NXDOMAIN, so it must not be stored as "name does not exist".',
  ),
  'c04.exp.resolved': t(
    'Cache miss. Resolver bertanya ke root, lalu ke TLD .test, lalu ke server authoritative: {domain} → {ip}. Jawaban disimpan dengan TTL {ttl} detik.',
    'Cache miss. The resolver asks the root, then the .test TLD, then the authoritative server: {domain} → {ip}. The answer is stored with a TTL of {ttl} seconds.',
  ),
  'c04.pred.ttlExpiry': t(
    'Sebelum melangkah: entri ini disimpan pada t = 0 dengan TTL 300. Pada t = 300, apakah pertanyaan yang sama dijawab dari cache?',
    'Before stepping: this entry was stored at t = 0 with a TTL of 300. At t = 300, is the same query answered from the cache?',
  ),
  'c04.err.emptyDomain': t(
    'Nama domain kosong. Ketik nama seperti www.kampus.test sebelum bertanya.',
    'The domain name is empty. Type a name such as www.kampus.test before querying.',
  ),
  'c04.err.invalidTime': t(
    'Waktu harus maju dengan angka lebih dari 0 detik. Jam DNS tidak bisa mundur atau diam di tempat.',
    'Time must move forward by more than 0 seconds. The DNS clock cannot go backward or stand still.',
  ),
  'c04.err.limitReason': t(
    'Jumlah pertanyaan dan langkah dibatasi agar riwayat tetap terbaca. Semua nama bersifat fiktif (.test) dan tidak ada query DNS nyata yang dikirim.',
    'The number of queries and steps is capped so the history stays readable. All names are fictional (.test) and no real DNS query is sent.',
  ),
  'c04.grade.pass': t(
    'Berhasil. Riwayat pertanyaan menunjukkan perilaku yang diminta misi, dan setiap hasil sesuai aturan TTL serta arti kode jawaban DNS.',
    'Well done. The query history shows the behaviour the mission asked for, and every result follows the TTL rule and the meaning of DNS response codes.',
  ),
  'c04.grade.fail': t(
    'Riwayat belum lengkap. Baca ulang misi, lalu periksa apakah semua hasil yang diminta (hit, miss karena kedaluwarsa, NXDOMAIN, atau timeout) sudah muncul.',
    'The history is not complete yet. Reread the mission, then check whether every result it asks for (hit, miss due to expiry, NXDOMAIN or timeout) has appeared.',
  ),
};

export const C04_CONTENT: ModuleContent = {
  moduleId: 'C04',
  contentVersion: 1,
  summary: t(
    'DNS menerjemahkan nama seperti www.kampus.test menjadi alamat IP. Resolver rekursif bertanya ke root, TLD, lalu server authoritative, dan menyimpan jawabannya selama TTL. Modul ini menunjukkan cache hit, kedaluwarsa TTL, serta beda NXDOMAIN (nama tidak ada) dengan timeout (server tidak menjawab).',
    'DNS turns names such as www.kampus.test into IP addresses. A recursive resolver asks the root, the TLD and then the authoritative server, and keeps the answer for its TTL. This module shows cache hits, TTL expiry, and the difference between NXDOMAIN (the name does not exist) and a timeout (the server did not answer).',
  ),
  objectives: [
    t(
      'Menelusuri jalur resolusi rekursif: resolver → root → TLD → server authoritative.',
      'Trace the recursive resolution path: resolver → root → TLD → authoritative server.',
    ),
    t(
      'Menentukan apakah sebuah jawaban masih bisa diambil dari cache dengan aturan "valid selama umur < TTL".',
      'Decide whether an answer can still come from the cache using the rule "valid while age < TTL".',
    ),
    t(
      'Membedakan NXDOMAIN (jawaban otoritatif bahwa nama tidak ada) dari timeout/SERVFAIL (tidak ada jawaban), termasuk bagaimana keduanya di-cache.',
      'Tell NXDOMAIN (an authoritative answer that the name does not exist) apart from a timeout/SERVFAIL (no answer), including how each is cached.',
    ),
  ],
  analogy: {
    text: t(
      'Bayangkan mencari nomor telepon ruang dosen di universitas besar. Anda bertanya ke resepsionis (resolver). Bila ia belum tahu, ia bertanya ke kantor pusat (root), yang menunjuk ke bagian fakultas (TLD), yang akhirnya menunjuk ke sekretariat jurusan (authoritative) yang tahu nomornya. Resepsionis mencatat nomor itu di memo dengan tulisan "berlaku 5 menit" (TTL), jadi penanya berikutnya langsung dijawab dari memo.',
      'Imagine looking up a lecturer’s office phone number at a big university. You ask the receptionist (resolver). If they do not know, they ask the head office (root), which points to the faculty office (TLD), which finally points to the department secretariat (authoritative) that knows the number. The receptionist writes it on a memo marked "valid for 5 minutes" (TTL), so the next person asking gets an answer from the memo.',
    ),
    limits: t(
      'Analogi ini tidak sempurna. Resolver nyata tidak bertanya ke "kantor pusat" yang sama: ada 13 nama server root yang masing-masing dilayani banyak mesin lewat anycast. Memo resepsionis juga tidak bisa dipaksa diperbarui; pemilik nama harus menunggu TTL habis di semua resolver di dunia. Dan "sekretariat tutup" (timeout) berbeda dengan "nama itu tidak terdaftar" (NXDOMAIN), padahal di dunia nyata keduanya sering terasa sama bagi penanya.',
      'This analogy is not perfect. Real resolvers do not ask one single "head office": there are 13 root server names, each served by many machines through anycast. The receptionist’s memo also cannot be forced to update; a name’s owner has to wait for the TTL to run out at every resolver in the world. And "the secretariat is closed" (timeout) is different from "that name is not registered" (NXDOMAIN), even though in everyday life both feel the same to the person asking.',
    ),
  },
  example: t(
    'Pada t = 0, www.kampus.test belum ada di cache. Resolver bertanya ke root, TLD .test, lalu server authoritative kampus.test, dan mendapat A 192.0.2.10 dengan TTL 300. Pada t = 100 pertanyaan yang sama dijawab dari cache dengan sisa TTL 200, tanpa query ke luar. Pada t = 300 umur entri = 300 = TTL, sehingga entri sudah kedaluwarsa dan resolver bertanya lagi dari awal.',
    'At t = 0, www.kampus.test is not in the cache. The resolver asks the root, the .test TLD and then the kampus.test authoritative server, and gets A 192.0.2.10 with a TTL of 300. At t = 100 the same query is answered from the cache with 200 seconds of TTL left, with no outside query. At t = 300 the entry’s age = 300 = TTL, so it has expired and the resolver asks again from the start.',
  ),
  modelLimits: [
    t(
      'Hanya ada satu resolver rekursif dan satu server per tingkat. Tidak ada glue record, DNSSEC, QNAME minimisation (RFC 9156), EDNS, atau anycast.',
      'There is one recursive resolver and one server per level. There are no glue records, DNSSEC, QNAME minimisation (RFC 9156), EDNS or anycast.',
    ),
    t(
      'Batas TTL memakai konvensi "valid selama umur < TTL". Pada umur tepat sama dengan TTL, entri dianggap kedaluwarsa. Implementasi nyata bisa berbeda satu detik karena pembulatan.',
      'The TTL boundary uses the convention "valid while age < TTL". At an age exactly equal to the TTL, the entry counts as expired. Real implementations may differ by one second because of rounding.',
    ),
    t(
      'NXDOMAIN tidak disimpan di cache simulator. Resolver nyata boleh menyimpannya sebagai cache negatif selama TTL yang diambil dari record SOA zona (RFC 2308).',
      'NXDOMAIN is not stored in the simulator’s cache. Real resolvers may keep it as a negative cache entry for a TTL taken from the zone’s SOA record (RFC 2308).',
    ),
    t(
      'Timeout langsung menjadi SERVFAIL. Resolver nyata biasanya mencoba server authoritative lain dan mengulang beberapa kali sebelum menyerah. Semua nama dan IP fiktif (.test dan RFC 5737), tanpa lalu lintas nyata.',
      'A timeout turns straight into SERVFAIL. Real resolvers usually try other authoritative servers and retry a few times before giving up. All names and IPs are fictional (.test and RFC 5737), with no real traffic.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'ttl-and-cache',
      title: t('Demo terpandu: miss, hit, lalu miss lagi', 'Guided demo: miss, hit, then miss again'),
      body: t(
        'Demo ini menanyakan www.kampus.test tiga kali.\n\n1. t = 0: cache kosong. Resolver bertanya ke root → TLD .test → authoritative. Jawabannya 192.0.2.10, TTL 300, lalu disimpan.\n2. Jam maju 100 detik. t = 100: umur 100 < 300, jadi cache hit. Sisa TTL 200. Tidak ada paket keluar.\n3. Jam maju 200 detik lagi. t = 300: sebelum melangkah, tebak apakah ini hit atau miss. Umur 300 tidak lebih kecil dari 300, jadi entri sudah kedaluwarsa. Resolver menempuh jalur lengkap lagi.\n\nPola ini menjelaskan mengapa perubahan IP sebuah situs butuh waktu untuk "menyebar": setiap resolver memegang jawaban lama sampai TTL-nya habis.',
        'This demo queries www.kampus.test three times.\n\n1. t = 0: the cache is empty. The resolver asks the root → .test TLD → authoritative. The answer is 192.0.2.10, TTL 300, and it is stored.\n2. The clock moves 100 seconds. t = 100: age 100 < 300, so it is a cache hit. 200 seconds of TTL left. No packet goes out.\n3. The clock moves another 200 seconds. t = 300: before stepping, guess whether this is a hit or a miss. An age of 300 is not less than 300, so the entry has expired. The resolver takes the full path again.\n\nThis pattern explains why a site’s IP change takes time to "propagate": each resolver keeps the old answer until its TTL runs out.',
      ),
    },
    {
      id: 'resolution-path',
      presetId: 'ttl-and-cache',
      title: t('Jalur resolusi rekursif', 'The recursive resolution path'),
      body: t(
        'Laptop Anda hanya bertanya ke satu resolver rekursif (misalnya milik jaringan kampus). Resolver itulah yang bekerja keras:\n\n1. Bertanya ke server root: "siapa yang mengurus .test?" Root menjawab dengan rujukan ke server TLD .test.\n2. Bertanya ke server TLD: "siapa yang mengurus kampus.test?" TLD menjawab dengan rujukan ke server authoritative.\n3. Bertanya ke server authoritative kampus.test: "berapa IP www.kampus.test?" Server ini memegang zona dan memberi jawaban final beserta TTL.\n\nRoot dan TLD tidak tahu IP www.kampus.test; mereka hanya menunjuk ke arah yang benar. Hanya server authoritative yang boleh memberi jawaban resmi, termasuk jawaban "nama ini tidak ada".',
        'Your laptop only asks one recursive resolver (for example, the campus network’s). That resolver does the hard work:\n\n1. It asks a root server: "who handles .test?" The root answers with a referral to the .test TLD servers.\n2. It asks a TLD server: "who handles kampus.test?" The TLD answers with a referral to the authoritative server.\n3. It asks the kampus.test authoritative server: "what is the IP of www.kampus.test?" This server holds the zone and gives the final answer with a TTL.\n\nThe root and TLD do not know the IP of www.kampus.test; they only point in the right direction. Only the authoritative server may give an official answer, including the answer "this name does not exist".',
      ),
    },
    {
      id: 'ttl-rule',
      presetId: 'ttl-and-cache',
      title: t('Aturan TTL dan tukar-guling', 'The TTL rule and its trade-off'),
      body: t(
        'TTL (time to live) adalah berapa detik sebuah jawaban boleh disimpan. Simulator memakai aturan: entri valid selama umur < TTL.\n\n- Disimpan pada t = 0 dengan TTL 300: valid pada t = 0 sampai t = 299, kedaluwarsa pada t = 300.\n- Sisa TTL yang dilaporkan saat hit = TTL − umur.\n\nTTL panjang (misalnya 86400 detik = 1 hari) mengurangi beban server dan mempercepat jawaban, tetapi perubahan IP butuh waktu lama untuk terlihat. TTL pendek (misalnya 60 detik) membuat perubahan cepat terlihat, tetapi resolver lebih sering bertanya. Saat merencanakan pindah server, administrator sering menurunkan TTL beberapa hari sebelumnya.',
        'TTL (time to live) is how many seconds an answer may be kept. The simulator uses the rule: an entry is valid while age < TTL.\n\n- Stored at t = 0 with TTL 300: valid from t = 0 to t = 299, expired at t = 300.\n- The remaining TTL reported on a hit = TTL − age.\n\nA long TTL (for example 86400 seconds = 1 day) lowers server load and speeds up answers, but an IP change takes a long time to show. A short TTL (for example 60 seconds) makes changes show quickly, but resolvers ask more often. When planning a server move, administrators often lower the TTL a few days ahead.',
      ),
    },
    {
      id: 'nxdomain-vs-timeout',
      presetId: 'nxdomain-vs-timeout',
      title: t('NXDOMAIN bukan timeout', 'NXDOMAIN is not a timeout'),
      body: t(
        'Dua kegagalan ini sering tampil sama di browser ("situs tidak dapat dijangkau"), padahal artinya berbeda jauh.\n\n- NXDOMAIN (RCODE 3): server authoritative menjawab dengan tegas bahwa nama itu tidak ada. Ini informasi yang benar dan boleh di-cache negatif (RFC 2308) selama TTL dari record SOA.\n- Timeout: server authoritative tidak menjawab sama sekali, misalnya karena mati atau jaringannya putus. Resolver tidak tahu apakah nama itu ada. Ia mencoba server lain atau mengembalikan SERVFAIL. Hasil ini tidak boleh disimpan sebagai "nama tidak ada".\n\nCoba tanyakan tidakada.kampus.test lalu www.mati.test di simulator dan bandingkan jalur keduanya.',
        'These two failures often look the same in a browser ("site can’t be reached"), yet their meanings are far apart.\n\n- NXDOMAIN (RCODE 3): the authoritative server answers firmly that the name does not exist. This is correct information and may be negatively cached (RFC 2308) for the TTL from the SOA record.\n- Timeout: the authoritative server does not answer at all, for example because it is down or its network is cut. The resolver does not know whether the name exists. It tries another server or returns SERVFAIL. This result must not be stored as "name does not exist".\n\nTry querying tidakada.kampus.test and then www.mati.test in the simulator and compare their paths.',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'ttl-boundary-inclusive',
      mistake: t(
        'Menganggap entri dengan TTL 300 masih valid pada t = 300.',
        'Treating an entry with TTL 300 as still valid at t = 300.',
      ),
      why: t(
        '"Berlaku 300 detik" terdengar seperti "sampai detik ke-300 termasuk". Batasnya mudah tergelincir satu angka.',
        '"Valid for 300 seconds" sounds like "up to and including second 300". The boundary easily slips by one.',
      ),
      fix: t(
        'Pakai pertidaksamaan ketat: valid selama umur < TTL. Pada umur 300 dengan TTL 300, entri kedaluwarsa dan resolver bertanya lagi.',
        'Use a strict inequality: valid while age < TTL. At age 300 with TTL 300, the entry has expired and the resolver asks again.',
      ),
    },
    {
      id: 'timeout-means-nonexistent',
      mistake: t(
        'Menyimpulkan nama tidak ada karena DNS tidak menjawab.',
        'Concluding a name does not exist because DNS gave no answer.',
      ),
      why: t(
        'Dari sisi pengguna, keduanya sama-sama "tidak bisa dibuka", jadi sebabnya terasa sama.',
        'From the user’s side, both just mean "it won’t open", so the cause feels the same.',
      ),
      fix: t(
        'Bedakan kode jawabannya. NXDOMAIN adalah jawaban resmi; timeout/SERVFAIL berarti tidak ada jawaban, dan nama itu mungkin saja ada.',
        'Tell the response codes apart. NXDOMAIN is an official answer; a timeout/SERVFAIL means there was no answer, and the name may well exist.',
      ),
    },
    {
      id: 'root-knows-ip',
      mistake: t(
        'Mengira server root menyimpan IP semua situs di dunia.',
        'Thinking the root servers store the IP of every site in the world.',
      ),
      why: t(
        'Kata "root" terdengar seperti pusat yang tahu segalanya.',
        'The word "root" sounds like a centre that knows everything.',
      ),
      fix: t(
        'Root hanya memberi rujukan ke server TLD. Jawaban final selalu datang dari server authoritative untuk zona itu.',
        'The root only gives referrals to TLD servers. The final answer always comes from the authoritative server for that zone.',
      ),
    },
  ],
  challenges: [
    {
      id: 'c04-ch-cache-ttl',
      kind: 'concept',
      difficulty: 'beginner',
      presetId: 'ttl-and-cache',
      title: t('Buktikan kapan cache kedaluwarsa', 'Prove when the cache expires'),
      scenario: t(
        'Tim TI kampus baru saja memindahkan www.kampus.test ke server baru, tetapi sebagian mahasiswa masih diarahkan ke server lama. Anda diminta menjelaskan peran TTL 300 detik dengan percobaan di resolver.',
        'The campus IT team has just moved www.kampus.test to a new server, but some students are still sent to the old one. You are asked to explain the role of the 300-second TTL with an experiment on the resolver.',
      ),
      prediction: t(
        'Nama disimpan pada t = 0 dengan TTL 300. Apakah pertanyaan pada t = 100 dan t = 300 dijawab dari cache?',
        'The name is stored at t = 0 with TTL 300. Are the queries at t = 100 and t = 300 answered from the cache?',
      ),
      mission: t(
        'Hasilkan riwayat yang memuat setidaknya satu cache hit untuk www.kampus.test dan setidaknya dua resolusi lengkap untuk nama yang sama, yang kedua karena entri sudah kedaluwarsa.',
        'Produce a history that contains at least one cache hit for www.kampus.test and at least two full resolutions of the same name, the second because the entry had expired.',
      ),
      hints: [
        t(
          'Pertanyaan pertama selalu miss karena cache kosong. Setelah itu, majukan jam sebelum bertanya lagi.',
          'The first query is always a miss because the cache is empty. After that, advance the clock before asking again.',
        ),
        t(
          'Hit terjadi selama umur < 300. Miss karena kedaluwarsa terjadi saat umur ≥ 300.',
          'A hit happens while age < 300. A miss due to expiry happens once age ≥ 300.',
        ),
        t(
          'Tanya pada t = 0, majukan 100 detik dan tanya lagi (hit), majukan 200 detik lagi dan tanya pada t = 300 (miss).',
          'Query at t = 0, advance 100 seconds and query again (hit), advance another 200 seconds and query at t = 300 (miss).',
        ),
      ],
      acceptance: t(
        'Riwayat memuat minimal satu CACHE_HIT dan minimal dua hasil RESOLVED untuk www.kampus.test.',
        'The history holds at least one CACHE_HIT and at least two RESOLVED results for www.kampus.test.',
      ),
      discussion: t(
        'Jawaban prediksi: t = 100 adalah hit (sisa TTL 200), t = 300 adalah miss karena umur 300 tidak lebih kecil dari TTL 300. Inilah sebab mahasiswa yang resolvernya masih menyimpan jawaban lama tetap diarahkan ke server lama sampai TTL habis. Membersihkan cache di satu laptop tidak membersihkan cache resolver kampus atau resolver penyedia internet.',
        'Prediction answer: t = 100 is a hit (200 seconds of TTL left), t = 300 is a miss because an age of 300 is not less than a TTL of 300. That is why students whose resolver still holds the old answer keep going to the old server until the TTL runs out. Clearing the cache on one laptop does not clear the campus resolver’s cache or the internet provider’s resolver.',
      ),
    },
    {
      id: 'c04-ch-nxdomain-timeout',
      kind: 'application',
      difficulty: 'intermediate',
      presetId: 'nxdomain-vs-timeout',
      title: t('Diagnosis dua laporan "situs tidak bisa dibuka"', 'Diagnose two "site won’t open" reports'),
      scenario: t(
        'Meja bantuan menerima dua laporan. Mahasiswa A salah ketik dan membuka tidakada.kampus.test. Mahasiswa B membuka www.mati.test yang server DNS-nya sedang mati. Keduanya melapor "situs tidak bisa dibuka".',
        'The help desk gets two reports. Student A mistyped and opened tidakada.kampus.test. Student B opened www.mati.test, whose DNS server is down. Both report "the site won’t open".',
      ),
      mission: t(
        'Reproduksi kedua kasus di resolver sehingga riwayat memuat satu NXDOMAIN dan satu timeout. Lalu jelaskan perbedaan tindak lanjut untuk masing-masing mahasiswa.',
        'Reproduce both cases on the resolver so the history holds one NXDOMAIN and one timeout. Then explain how the follow-up differs for each student.',
      ),
      hints: [
        t(
          'Nama yang tidak terdaftar di zona dijawab berbeda dari nama yang zonanya tidak bisa dihubungi.',
          'A name that is not registered in a zone is answered differently from a name whose zone cannot be reached.',
        ),
        t(
          'Tanyakan tidakada.kampus.test untuk NXDOMAIN. Tanyakan www.mati.test untuk timeout.',
          'Query tidakada.kampus.test for NXDOMAIN. Query www.mati.test for a timeout.',
        ),
        t(
          'Setelah keduanya muncul, bandingkan hop terakhir: "NXDOMAIN (RCODE 3)" berasal dari server authoritative, sedangkan "TIMEOUT" berarti server itu tidak menjawab.',
          'Once both appear, compare the last hop: "NXDOMAIN (RCODE 3)" comes from the authoritative server, while "TIMEOUT" means that server never answered.',
        ),
      ],
      acceptance: t(
        'Riwayat memuat setidaknya satu hasil NXDOMAIN dan setidaknya satu hasil TIMEOUT, urutannya bebas.',
        'The history holds at least one NXDOMAIN result and at least one TIMEOUT result, in any order.',
      ),
      discussion: t(
        'Untuk mahasiswa A, solusinya memeriksa ejaan: server sudah menjawab bahwa nama itu tidak ada, dan resolver boleh menyimpan jawaban negatif itu. Untuk mahasiswa B, masalahnya di infrastruktur: nama itu mungkin ada, tetapi servernya tidak menjawab. Mencoba lagi nanti masuk akal, dan resolver tidak boleh menyimpan kegagalan ini sebagai "nama tidak ada". Laporan yang sama dari pengguna bisa berasal dari dua sebab yang sangat berbeda.',
        'For student A, the fix is to check the spelling: the server has answered that the name does not exist, and the resolver may keep that negative answer. For student B, the problem is in the infrastructure: the name may exist, but its server is not answering. Trying again later makes sense, and the resolver must not store this failure as "name does not exist". The same user report can come from two very different causes.',
      ),
    },
  ],
  quiz: [
    {
      id: 'c04-q1-ttl-boundary',
      prompt: t(
        'Resolver menyimpan jawaban pada t = 0 dengan TTL 300 dan memakai aturan "valid selama umur < TTL". Pada t = 300, apa yang terjadi saat nama yang sama ditanyakan?',
        'A resolver stores an answer at t = 0 with TTL 300 and uses the rule "valid while age < TTL". At t = 300, what happens when the same name is queried?',
      ),
      options: [
        {
          id: 'a',
          text: t('Cache hit dengan sisa TTL 0', 'A cache hit with 0 seconds of TTL left'),
          feedback: t(
            'Umur 300 tidak memenuhi 300 < 300, jadi entri tidak lagi valid.',
            'An age of 300 does not satisfy 300 < 300, so the entry is no longer valid.',
          ),
        },
        {
          id: 'b',
          text: t('Cache miss; resolver bertanya lagi dari root', 'A cache miss; the resolver asks again from the root'),
          feedback: t(
            'Benar. Entri sudah kedaluwarsa tepat pada umur = TTL.',
            'Correct. The entry expires exactly when age = TTL.',
          ),
        },
        {
          id: 'c',
          text: t('NXDOMAIN karena entrinya hilang', 'NXDOMAIN because the entry is gone'),
          feedback: t(
            'Entri yang kedaluwarsa tidak berarti namanya tidak ada; resolver cukup bertanya lagi.',
            'An expired entry does not mean the name is gone; the resolver simply asks again.',
          ),
        },
        {
          id: 'd',
          text: t('Cache hit dan TTL diperpanjang otomatis', 'A cache hit, and the TTL is extended automatically'),
          feedback: t(
            'Resolver tidak boleh memperpanjang TTL sendiri; hanya jawaban baru yang membawa TTL baru.',
            'A resolver may not extend a TTL on its own; only a fresh answer brings a fresh TTL.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Dengan konvensi umur < TTL, entri valid dari t = 0 sampai t = 299. Pada t = 300 entri kedaluwarsa, sehingga resolver menempuh root → TLD → authoritative lagi dan menyimpan jawaban baru dengan TTL baru.',
        'With the age < TTL convention, the entry is valid from t = 0 to t = 299. At t = 300 it expires, so the resolver goes root → TLD → authoritative again and stores the new answer with a fresh TTL.',
      ),
    },
    {
      id: 'c04-q2-nxdomain-meaning',
      prompt: t(
        'Resolver menerima RCODE 3 (NXDOMAIN) dari server authoritative. Pernyataan mana yang benar?',
        'A resolver receives RCODE 3 (NXDOMAIN) from the authoritative server. Which statement is true?',
      ),
      options: [
        {
          id: 'a',
          text: t('Server tidak bisa dihubungi, jadi resolver harus mencoba server lain', 'The server could not be reached, so the resolver must try another server'),
          feedback: t(
            'Itu gambaran timeout. NXDOMAIN justru berarti server menjawab.',
            'That describes a timeout. NXDOMAIN means the server did answer.',
          ),
        },
        {
          id: 'b',
          text: t('Nama itu ada tetapi tidak punya alamat IPv4', 'The name exists but has no IPv4 address'),
          feedback: t(
            'Nama yang ada tanpa record A dijawab NOERROR dengan jawaban kosong (NODATA), bukan NXDOMAIN.',
            'An existing name without an A record gets NOERROR with an empty answer (NODATA), not NXDOMAIN.',
          ),
        },
        {
          id: 'c',
          text: t('Nama itu tidak ada, dan jawaban ini boleh di-cache negatif selama TTL dari SOA', 'The name does not exist, and this answer may be negatively cached for the TTL from the SOA'),
          feedback: t(
            'Tepat. RFC 2308 mengatur cache negatif ini.',
            'Exactly. RFC 2308 defines this negative caching.',
          ),
        },
        {
          id: 'd',
          text: t('Resolver harus segera bertanya ulang tanpa menyimpan apa pun', 'The resolver must ask again right away and store nothing'),
          feedback: t(
            'Bertanya ulang segera hanya membebani server; jawabannya sudah resmi.',
            'Asking again at once only loads the server; the answer is already official.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'NXDOMAIN adalah jawaban otoritatif bahwa nama tidak ada. Resolver boleh menyimpannya sebagai cache negatif dengan TTL dari record SOA zona (RFC 2308), sehingga salah ketik yang sama tidak terus-menerus menghasilkan query ke luar. Simulator tidak menyimpan cache negatif ini, dan itu disebut di batas model.',
        'NXDOMAIN is an authoritative answer that the name does not exist. The resolver may keep it as a negative cache entry with the TTL from the zone’s SOA record (RFC 2308), so the same typo does not keep producing outside queries. The simulator does not store this negative cache, as stated in the model limits.',
      ),
    },
    {
      id: 'c04-q3-who-answers',
      prompt: t(
        'Dalam resolusi www.kampus.test dari cache kosong, server mana yang memberi alamat IP final?',
        'When resolving www.kampus.test from an empty cache, which server gives the final IP address?',
      ),
      options: [
        {
          id: 'a',
          text: t('Server root', 'The root server'),
          feedback: t(
            'Root hanya merujuk ke server TLD .test.',
            'The root only refers the resolver to the .test TLD servers.',
          ),
        },
        {
          id: 'b',
          text: t('Server TLD .test', 'The .test TLD server'),
          feedback: t(
            'TLD hanya tahu siapa yang mengurus kampus.test, bukan isi zonanya.',
            'The TLD only knows who handles kampus.test, not what is inside that zone.',
          ),
        },
        {
          id: 'c',
          text: t('Laptop pengguna', 'The user’s laptop'),
          feedback: t(
            'Laptop hanya bertanya ke resolver; ia tidak memegang zona apa pun.',
            'The laptop only asks the resolver; it holds no zone at all.',
          ),
        },
        {
          id: 'd',
          text: t('Server authoritative untuk kampus.test', 'The authoritative server for kampus.test'),
          feedback: t(
            'Benar. Server inilah yang memegang record A dan TTL-nya.',
            'Correct. This is the server that holds the A record and its TTL.',
          ),
        },
      ],
      correctOptionId: 'd',
      explanation: t(
        'Resolusi rekursif turun bertahap: root memberi rujukan ke TLD, TLD memberi rujukan ke authoritative, dan authoritative memberi jawaban final (A 192.0.2.10, TTL 300). Resolver lalu menyimpan jawaban itu agar pertanyaan berikutnya cepat.',
        'Recursive resolution steps down: the root refers to the TLD, the TLD refers to the authoritative server, and the authoritative server gives the final answer (A 192.0.2.10, TTL 300). The resolver then stores that answer so the next query is fast.',
      ),
    },
    {
      id: 'c04-q4-timeout-caching',
      prompt: t(
        'Server authoritative www.mati.test tidak menjawab dan resolver mengembalikan SERVFAIL. Bolehkah resolver menyimpan hasil ini sebagai "nama tidak ada"?',
        'The authoritative server for www.mati.test does not answer and the resolver returns SERVFAIL. May the resolver store this result as "name does not exist"?',
      ),
      options: [
        {
          id: 'a',
          text: t('Boleh, karena hasilnya sama-sama gagal', 'Yes, because the result is a failure either way'),
          feedback: t(
            'Hasilnya sama-sama gagal bagi pengguna, tetapi informasinya berbeda: tidak ada yang menyatakan nama itu tidak ada.',
            'Both fail for the user, but the information differs: nobody has said the name does not exist.',
          ),
        },
        {
          id: 'b',
          text: t('Tidak boleh, karena tidak ada jawaban otoritatif tentang keberadaan nama itu', 'No, because there is no authoritative answer about whether the name exists'),
          feedback: t(
            'Tepat. Timeout berarti "tidak tahu", bukan "tidak ada".',
            'Exactly. A timeout means "don’t know", not "doesn’t exist".',
          ),
        },
        {
          id: 'c',
          text: t('Boleh, dengan TTL 300 seperti jawaban normal', 'Yes, with a TTL of 300 like a normal answer'),
          feedback: t(
            'TTL 300 milik record A www.kampus.test. Tidak ada TTL dari server yang tidak menjawab.',
            'The 300 TTL belongs to the A record of www.kampus.test. A server that never answered provides no TTL.',
          ),
        },
        {
          id: 'd',
          text: t('Harus, agar server tidak dibanjiri pertanyaan', 'It must, so the server is not flooded with queries'),
          feedback: t(
            'Mengurangi beban memang penting, tetapi menyimpan informasi yang salah akan memblokir nama yang mungkin ada.',
            'Reducing load matters, but storing wrong information would block a name that may well exist.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Cache negatif (RFC 2308) hanya untuk jawaban otoritatif seperti NXDOMAIN. Timeout tidak membawa informasi tentang keberadaan nama, jadi resolver mencoba server lain atau mengembalikan SERVFAIL tanpa mencatat "nama tidak ada".',
        'Negative caching (RFC 2308) is only for authoritative answers such as NXDOMAIN. A timeout carries no information about whether the name exists, so the resolver tries another server or returns SERVFAIL without recording "name does not exist".',
      ),
    },
  ],
  glossary: [
    {
      id: 'recursive-resolver',
      term: t('Resolver rekursif', 'Recursive resolver'),
      definition: t(
        'Server yang menerima pertanyaan dari perangkat dan menelusuri root, TLD, serta authoritative atas namanya, lalu menyimpan hasilnya.',
        'A server that takes questions from devices, walks the root, TLD and authoritative servers on their behalf, and caches the result.',
      ),
    },
    {
      id: 'authoritative-server',
      term: t('Server authoritative', 'Authoritative server'),
      definition: t(
        'Server yang memegang data zona dan boleh memberi jawaban resmi untuk nama di zona itu.',
        'A server that holds a zone’s data and may give official answers for names in that zone.',
      ),
    },
    {
      id: 'ttl',
      term: t('TTL (time to live)', 'TTL (time to live)'),
      definition: t(
        'Berapa detik sebuah jawaban DNS boleh disimpan. Di modul ini: valid selama umur < TTL.',
        'How many seconds a DNS answer may be kept. In this module: valid while age < TTL.',
      ),
    },
    {
      id: 'nxdomain',
      term: t('NXDOMAIN (RCODE 3)', 'NXDOMAIN (RCODE 3)'),
      definition: t(
        'Jawaban otoritatif bahwa nama yang ditanyakan tidak ada. Boleh di-cache negatif.',
        'An authoritative answer that the queried name does not exist. May be negatively cached.',
      ),
    },
    {
      id: 'servfail',
      term: t('SERVFAIL', 'SERVFAIL'),
      definition: t(
        'Kode yang dikembalikan resolver bila ia tidak bisa mendapatkan jawaban, misalnya karena timeout.',
        'The code a resolver returns when it cannot get an answer, for example after a timeout.',
      ),
    },
  ],
  sources: [
    {
      id: 'rfc1034', title: 'RFC 1034: Domain Names, Concepts and Facilities',
      url: 'https://www.rfc-editor.org/rfc/rfc1034', version: 'November 1987', accessedOn: ACCESSED_ON,
    },
    {
      id: 'rfc1035', title: 'RFC 1035: Domain Names, Implementation and Specification',
      url: 'https://www.rfc-editor.org/rfc/rfc1035', version: 'November 1987', accessedOn: ACCESSED_ON,
    },
    {
      id: 'rfc2308', title: 'RFC 2308: Negative Caching of DNS Queries (DNS NCACHE)',
      url: 'https://www.rfc-editor.org/rfc/rfc2308', version: 'March 1998', accessedOn: ACCESSED_ON,
    },
    {
      id: 'rfc9499', title: 'RFC 9499: DNS Terminology',
      url: 'https://www.rfc-editor.org/rfc/rfc9499', version: 'March 2024', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'entry = cache[name]',
    'if entry and now - entry.storedAt < entry.ttl: return HIT(entry.ip, ttl - age)',
    'ns = ask(root, name)      // referral to the TLD',
    'ns = ask(ns, name)        // referral to the authoritative server',
    'answer = ask(ns, name)    // A record + TTL, or NXDOMAIN, or no reply',
    'if answer is A: cache[name] = (answer.ip, now, answer.ttl); return RESOLVED',
    'if answer is NXDOMAIN: return NXDOMAIN   // real resolvers may cache it negatively',
    'if no reply: return SERVFAIL             // never cache as "does not exist"',
  ],
  messages,
};
