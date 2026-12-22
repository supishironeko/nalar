import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the C01 simulator may emit. The content test checks both locales for each. */
export const C01_MESSAGE_KEYS = [
  'c01.preset.firstVisit.title', 'c01.preset.firstVisit.desc',
  'c01.preset.cachedVisit.title', 'c01.preset.cachedVisit.desc',
  'c01.act.setMode', 'c01.act.runAll', 'c01.act.step',
  'c01.exp.mode', 'c01.exp.stage', 'c01.exp.skipped',
  'c01.pred.cacheSkip',
  'c01.err.limitReason',
  'c01.grade.pass', 'c01.grade.fail',
] as const;

export type C01MessageKey = (typeof C01_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const C01_MESSAGE_PARAMS: Partial<Record<C01MessageKey, readonly string[]>> = {
  'c01.exp.mode': ['mode'],
  'c01.exp.stage': ['stage', 'rtt'],
  'c01.exp.skipped': ['stage', 'rtt'],
};

const messages: Record<C01MessageKey, LocalizedText> = {
  'c01.preset.firstVisit.title': t('Kunjungan pertama ke situs kampus', 'First visit to the campus site'),
  'c01.preset.firstVisit.desc': t(
    'Browser belum pernah membuka https://www.kampus.test. Belum ada IP di cache, belum ada koneksi, belum ada salinan halaman. Ikuti DNS, TCP, TLS 1.3, HTTP, lalu render, dan hitung RTT setelah DNS.',
    'The browser has never opened https://www.kampus.test. There is no cached IP, no connection and no copy of the page. Follow DNS, TCP, TLS 1.3, HTTP and then render, and count the RTTs after DNS.',
  ),
  'c01.preset.cachedVisit.title': t('Kunjungan ulang dengan cache', 'Repeat visit with a cache'),
  'c01.preset.cachedVisit.desc': t(
    'Halaman yang sama dibuka lagi beberapa detik kemudian. Salinan di cache browser masih fresh (max-age belum habis). Lihat tahap mana yang benar-benar butuh jaringan.',
    'The same page is opened again a few seconds later. The copy in the browser cache is still fresh (max-age has not run out). See which stages actually need the network.',
  ),
  'c01.act.setMode': t('Ganti skenario kunjungan', 'Change the visit scenario'),
  'c01.act.runAll': t('Jalankan semua tahap', 'Run every stage'),
  'c01.act.step': t('Jalankan tahap berikutnya', 'Run the next stage'),
  'c01.exp.mode': t(
    'Skenario diganti menjadi {mode}. Semua tahap kembali ke awal agar hitungan RTT dimulai dari nol.',
    'The scenario is now {mode}. Every stage is reset so the RTT count starts from zero.',
  ),
  'c01.exp.stage': t(
    'Tahap {stage} selesai. Total RTT setelah DNS sejauh ini: {rtt}. DNS dihitung terpisah, jadi tahap dns tidak menambah angka ini.',
    'The {stage} stage is done. Total RTTs after DNS so far: {rtt}. DNS is counted separately, so the dns stage never adds to this number.',
  ),
  'c01.exp.skipped': t(
    'Tahap {stage} dilewati karena hasilnya sudah ada (cache atau koneksi yang dipakai ulang). Tidak ada perjalanan pulang-pergi baru; total RTT tetap {rtt}.',
    'The {stage} stage is skipped because its result already exists (a cache or a reused connection). No new round trip happens; the total stays at {rtt} RTT.',
  ),
  'c01.pred.cacheSkip': t(
    'Sebelum melangkah: tahap mana yang akan dilewati pada skenario ini, dan berapa total RTT setelah DNS ketika halaman selesai dirender?',
    'Before stepping: which stages will be skipped in this scenario, and how many RTTs after DNS will have passed when the page is rendered?',
  ),
  'c01.err.limitReason': t(
    'Jumlah tahap dan langkah dibatasi agar alurnya tetap terbaca di satu layar. Browser nyata menjalankan banyak request paralel untuk satu halaman.',
    'The number of stages and steps is capped so the flow fits on one screen. A real browser runs many parallel requests for a single page.',
  ),
  'c01.grade.pass': t(
    'Berhasil. Semua tahap sudah dijalankan dan total RTT setelah DNS sesuai dengan skenario yang diminta misi.',
    'Well done. Every stage has run and the total RTT after DNS matches the scenario the mission asked for.',
  ),
  'c01.grade.fail': t(
    'Belum sesuai misi. Periksa skenario yang aktif dan pastikan semua tahap sudah dijalankan sampai render, lalu bandingkan total RTT-nya.',
    'Not what the mission asks yet. Check the active scenario, make sure every stage has run through to render, then compare the RTT total.',
  ),
};

export const C01_CONTENT: ModuleContent = {
  moduleId: 'C01',
  contentVersion: 1,
  summary: t(
    'Saat Anda mengetik alamat situs dan menekan Enter, browser menjalankan beberapa tahap berurutan: DNS mencari IP, TCP membuka koneksi, TLS mengamankannya, HTTP mengambil halaman, lalu browser merender. Modul ini menghitung biaya tiap tahap dalam RTT (round-trip time) dan menunjukkan bagaimana cache bisa menghapus hampir semua biaya itu.',
    'When you type a site address and press Enter, the browser runs several stages in order: DNS finds the IP, TCP opens a connection, TLS secures it, HTTP fetches the page, and the browser renders it. This module counts the cost of each stage in RTTs (round-trip times) and shows how caching can remove almost all of that cost.',
  ),
  objectives: [
    t(
      'Menyebutkan urutan tahap request web (DNS, TCP, TLS, HTTP, render) dan tujuan masing-masing tahap.',
      'Name the stages of a web request in order (DNS, TCP, TLS, HTTP, render) and the purpose of each.',
    ),
    t(
      'Menghitung total RTT setelah DNS untuk kunjungan pertama dengan TLS 1.3 (3 RTT) dan TLS 1.2 (4 RTT).',
      'Count the total RTTs after DNS for a first visit with TLS 1.3 (3 RTT) and TLS 1.2 (4 RTT).',
    ),
    t(
      'Membedakan cache yang masih fresh (0 RTT, tanpa request) dari validasi ulang dengan ETag yang dijawab 304 Not Modified (1 RTT).',
      'Tell a fresh cache hit (0 RTT, no request) apart from revalidation with an ETag answered by 304 Not Modified (1 RTT).',
    ),
  ],
  analogy: {
    text: t(
      'Bayangkan memesan buku di perpustakaan kampus lain. Anda mencari alamat perpustakaannya dulu (DNS), menelepon untuk memastikan ada yang mengangkat (TCP), mencocokkan identitas dan menyepakati kode rahasia (TLS), meminta bukunya (HTTP), lalu membaca dan menata catatan (render). Bila salinan buku masih ada di meja Anda dan belum kedaluwarsa, Anda tidak perlu menelepon siapa pun.',
      'Imagine ordering a book from another campus library. You first look up the library’s address (DNS), call to make sure someone answers (TCP), check each other’s identity and agree on a secret code (TLS), ask for the book (HTTP), then read it and arrange your notes (render). If a copy is still on your desk and has not expired, you do not need to call anyone.',
    ),
    limits: t(
      'Analogi ini tidak sempurna. Telepon adalah satu sambungan yang terus terbuka, sedangkan internet mengirim paket terpisah yang bisa hilang atau tertunda. Di dunia nyata, beberapa tahap bisa digabung atau dipercepat: HTTP/3 di atas QUIC menggabungkan handshake transport dan TLS, browser bisa membuka koneksi lebih awal (preconnect), dan satu koneksi dipakai ulang untuk banyak request. Kode rahasia di analogi juga bukan kriptografi sungguhan.',
      'This analogy is not perfect. A phone call is one line that stays open, while the internet sends separate packets that can be lost or delayed. In the real world some stages can be merged or sped up: HTTP/3 over QUIC merges the transport and TLS handshakes, browsers can open connections early (preconnect), and one connection is reused for many requests. The secret code in the analogy is not real cryptography either.',
    ),
  },
  example: t(
    'Kunjungan pertama ke https://www.kampus.test dengan TLS 1.3: DNS menemukan 192.0.2.10 (dihitung terpisah). TCP butuh 1 RTT (SYN, SYN-ACK, ACK), TLS 1.3 butuh 1 RTT, dan HTTP GET yang dijawab 200 OK butuh 1 RTT. Total setelah DNS = 3 RTT. Bila RTT ke server 50 ms, itu sekitar 150 ms sebelum byte pertama HTML tiba. Dengan TLS 1.2 totalnya 4 RTT (sekitar 200 ms). Pada kunjungan ulang dengan cache yang masih fresh, totalnya 0 RTT.',
    'First visit to https://www.kampus.test with TLS 1.3: DNS finds 192.0.2.10 (counted separately). TCP takes 1 RTT (SYN, SYN-ACK, ACK), TLS 1.3 takes 1 RTT, and an HTTP GET answered with 200 OK takes 1 RTT. Total after DNS = 3 RTT. If the RTT to the server is 50 ms, that is about 150 ms before the first byte of HTML arrives. With TLS 1.2 the total is 4 RTT (about 200 ms). On a repeat visit with a still-fresh cache, the total is 0 RTT.',
  ),
  modelLimits: [
    t(
      'Urutannya linear: DNS → TCP → TLS → HTTP → render. Browser nyata melakukan spekulasi (DNS prefetch, preconnect), memakai HTTP/2 multiplexing, dan memakai ulang koneksi yang sudah terbuka.',
      'The order is linear: DNS → TCP → TLS → HTTP → render. Real browsers speculate (DNS prefetch, preconnect), use HTTP/2 multiplexing and reuse connections that are already open.',
    ),
    t(
      'TLS ditampilkan secara konseptual saja: tidak ada sertifikat, kunci, atau kriptografi nyata. TLS 1.3 0-RTT (early data) dan HTTP/3 di atas QUIC, yang menggabungkan handshake transport dan TLS, disebut sebagai varian tetapi tidak dihitung.',
      'TLS is shown conceptually only: there are no real certificates, keys or cryptography. TLS 1.3 0-RTT (early data) and HTTP/3 over QUIC, which merges the transport and TLS handshakes, are mentioned as variants but not counted.',
    ),
    t(
      'Satu RTT dianggap satu satuan biaya. Waktu proses server, ukuran berkas, bandwidth, dan kehilangan paket tidak dihitung. DNS dihitung terpisah karena lamanya sangat bergantung pada cache resolver.',
      'One RTT counts as one unit of cost. Server processing time, file size, bandwidth and packet loss are not counted. DNS is counted separately because its duration depends heavily on the resolver’s cache.',
    ),
    t(
      'Render dimodelkan sebagai satu tahap. Di browser nyata, render adalah pipeline (parse HTML, CSSOM, layout, paint) yang sering memicu request tambahan untuk CSS, JavaScript, dan gambar.',
      'Rendering is modelled as one stage. In a real browser, rendering is a pipeline (parse HTML, CSSOM, layout, paint) that often triggers extra requests for CSS, JavaScript and images.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'first-visit',
      title: t('Demo terpandu: dari 3 RTT menjadi 0 RTT', 'Guided demo: from 3 RTT down to 0 RTT'),
      body: t(
        'Demo ini menjalankan kunjungan pertama, lalu mengganti skenario ke cache yang masih fresh.\n\n1. Jalankan semua tahap. DNS selesai lebih dulu tetapi tidak dihitung. TCP menambah 1 RTT, TLS 1.3 menambah 1 RTT, HTTP menambah 1 RTT. Total: 3 RTT, status 200.\n2. Skenario diganti ke "cached-fresh". Semua tahap kembali ke awal.\n3. Jalankan lagi. DNS, TCP, TLS, dan bahkan HTTP dilewati karena salinan halaman masih fresh. Hanya render yang berjalan. Total: 0 RTT.\n\nPerhatikan: penghematan terbesar bukan dari koneksi yang lebih cepat, tetapi dari tidak perlu bertanya ke jaringan sama sekali.',
        'This demo runs a first visit, then switches the scenario to a still-fresh cache.\n\n1. Run every stage. DNS finishes first but is not counted. TCP adds 1 RTT, TLS 1.3 adds 1 RTT, HTTP adds 1 RTT. Total: 3 RTT, status 200.\n2. The scenario switches to "cached-fresh". Every stage resets.\n3. Run again. DNS, TCP, TLS and even HTTP are skipped because the copy of the page is still fresh. Only render runs. Total: 0 RTT.\n\nNotice: the biggest saving does not come from a faster connection, but from not having to ask the network at all.',
      ),
    },
    {
      id: 'rtt-budget',
      presetId: 'first-visit',
      title: t('Apa itu RTT dan mengapa dihitung per tahap', 'What an RTT is and why each stage is counted'),
      body: t(
        'RTT (round-trip time) adalah waktu yang dibutuhkan pesan untuk pergi ke server dan balasannya kembali. Banyak tahap tidak bisa lanjut sebelum balasan datang, jadi setiap "tanya-jawab" menambah satu RTT.\n\n- TCP: SYN pergi, SYN-ACK kembali = 1 RTT. ACK terakhir bisa berangkat bersama request berikutnya.\n- TLS 1.3: ClientHello pergi, ServerHello dan sertifikat kembali = 1 RTT.\n- HTTP: GET pergi, 200 OK kembali = 1 RTT.\n\nRTT ditentukan jarak dan jalur jaringan, bukan kecepatan paket data. Server di benua lain bisa punya RTT 200 ms walau bandwidth Anda besar. Karena itu mengurangi jumlah RTT sering lebih bermanfaat daripada menambah bandwidth.',
        'RTT (round-trip time) is the time it takes for a message to reach the server and for its reply to come back. Many stages cannot continue until a reply arrives, so each question-and-answer adds one RTT.\n\n- TCP: SYN out, SYN-ACK back = 1 RTT. The final ACK can travel together with the next request.\n- TLS 1.3: ClientHello out, ServerHello and certificate back = 1 RTT.\n- HTTP: GET out, 200 OK back = 1 RTT.\n\nRTT is set by distance and the network path, not by how fast data packets are. A server on another continent can have a 200 ms RTT even with plenty of bandwidth. That is why cutting the number of RTTs often helps more than adding bandwidth.',
      ),
    },
    {
      id: 'tls-versions',
      presetId: 'first-visit',
      title: t('TLS 1.2 dibanding TLS 1.3', 'TLS 1.2 compared with TLS 1.3'),
      body: t(
        'TLS membuat saluran terenkripsi dan membuktikan identitas server lewat sertifikat. Versi lama, TLS 1.2, butuh 2 RTT untuk handshake penuh. TLS 1.3 (RFC 8446) menyusun ulang pesannya sehingga klien sudah mengirim bahan kunci di pesan pertama, dan handshake penuh hanya butuh 1 RTT.\n\nHitungan kunjungan pertama:\n- TLS 1.3: TCP 1 + TLS 1 + HTTP 1 = 3 RTT.\n- TLS 1.2: TCP 1 + TLS 2 + HTTP 1 = 4 RTT.\n\nGanti skenario ke "first-tls12" di simulator untuk melihat bedanya. TLS 1.3 juga punya mode 0-RTT untuk koneksi yang dilanjutkan, tetapi mode itu punya risiko replay dan tidak dihitung di sini.',
        'TLS builds an encrypted channel and proves the server’s identity with a certificate. The older TLS 1.2 needs 2 RTTs for a full handshake. TLS 1.3 (RFC 8446) reorganises the messages so the client already sends key material in its first message, and a full handshake needs only 1 RTT.\n\nFirst-visit counts:\n- TLS 1.3: TCP 1 + TLS 1 + HTTP 1 = 3 RTT.\n- TLS 1.2: TCP 1 + TLS 2 + HTTP 1 = 4 RTT.\n\nSwitch the scenario to "first-tls12" in the simulator to see the difference. TLS 1.3 also has a 0-RTT mode for resumed connections, but it carries a replay risk and is not counted here.',
      ),
    },
    {
      id: 'http-cache',
      presetId: 'cached-visit',
      title: t('Cache HTTP: fresh, stale, dan 304', 'HTTP caching: fresh, stale and 304'),
      body: t(
        'RFC 9111 mengatur kapan browser boleh memakai salinan yang tersimpan.\n\n- Fresh: umur salinan masih di bawah max-age (misalnya Cache-Control: max-age=600). Browser langsung memakai salinan itu tanpa request. Biaya jaringan 0 RTT.\n- Stale: max-age sudah lewat. Browser bertanya ke server dengan If-None-Match berisi ETag salinannya. Bila isinya belum berubah, server menjawab 304 Not Modified tanpa body. Biayanya 1 RTT, tetapi tidak ada isi halaman yang dikirim ulang.\n- Berubah: server menjawab 200 OK dengan isi baru dan ETag baru.\n\nGanti skenario ke "cached-etag-304" untuk melihat 1 RTT dengan status 304. Koneksi TCP dan sesi TLS di skenario itu dipakai ulang, jadi tidak ada handshake baru.',
        'RFC 9111 decides when a browser may use a stored copy.\n\n- Fresh: the copy’s age is still below max-age (for example Cache-Control: max-age=600). The browser uses the copy directly with no request. Network cost: 0 RTT.\n- Stale: max-age has passed. The browser asks the server with If-None-Match carrying the copy’s ETag. If nothing changed, the server answers 304 Not Modified with no body. The cost is 1 RTT, but no page content is resent.\n- Changed: the server answers 200 OK with new content and a new ETag.\n\nSwitch the scenario to "cached-etag-304" to see 1 RTT with status 304. The TCP connection and TLS session are reused in that scenario, so there is no new handshake.',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'count-dns-as-rtt',
      mistake: t(
        'Menjumlahkan DNS ke dalam total RTT kunjungan pertama sehingga mendapat 4 untuk TLS 1.3.',
        'Adding DNS into the first-visit RTT total and getting 4 for TLS 1.3.',
      ),
      why: t(
        'DNS memang tahap pertama, jadi terasa wajar ikut dihitung. Padahal lamanya sangat bervariasi: bisa 0 bila resolver sudah menyimpan jawabannya, bisa beberapa RTT bila harus bertanya ke root dan TLD.',
        'DNS is the first stage, so counting it feels natural. But its duration varies widely: zero if the resolver already has the answer, several RTTs if it has to ask the root and TLD servers.',
      ),
      fix: t(
        'Pisahkan DNS dari hitungan. Untuk koneksi ke server web: TCP 1 + TLS 1.3 1 + HTTP 1 = 3 RTT.',
        'Keep DNS out of the count. For the connection to the web server: TCP 1 + TLS 1.3 1 + HTTP 1 = 3 RTT.',
      ),
    },
    {
      id: 'cache-always-asks',
      mistake: t(
        'Mengira browser selalu bertanya ke server walaupun halaman ada di cache.',
        'Thinking the browser always asks the server even when the page is cached.',
      ),
      why: t(
        'Kata "cache" sering diartikan "lebih cepat", bukan "tanpa request". Padahal salinan yang masih fresh dipakai tanpa satu paket pun ke server.',
        'People often read "cache" as "faster" rather than "no request". In fact a still-fresh copy is used without a single packet to the server.',
      ),
      fix: t(
        'Cek dulu umur salinan terhadap max-age. Masih fresh: 0 RTT, tanpa request. Sudah stale: validasi ulang dengan ETag, biasanya 1 RTT dan 304.',
        'First compare the copy’s age with max-age. Still fresh: 0 RTT, no request. Stale: revalidate with an ETag, usually 1 RTT and a 304.',
      ),
    },
    {
      id: '304-is-error',
      mistake: t(
        'Menganggap 304 Not Modified sebagai kesalahan karena angkanya bukan 200.',
        'Treating 304 Not Modified as an error because the number is not 200.',
      ),
      why: t(
        'Kode 3xx sering diasosiasikan dengan pengalihan atau masalah. Padahal 304 adalah jawaban sukses: "salinan Anda masih benar, pakai saja".',
        'People associate 3xx codes with redirects or trouble. In fact 304 is a success answer: "your copy is still correct, go ahead and use it".',
      ),
      fix: t(
        'Baca 304 sebagai "validasi berhasil, isi tidak dikirim ulang". Browser lalu merender salinan yang sudah ada.',
        'Read 304 as "validation succeeded, the content is not resent". The browser then renders the copy it already has.',
      ),
    },
  ],
  challenges: [
    {
      id: 'c01-ch-first-visit',
      kind: 'concept',
      difficulty: 'beginner',
      presetId: 'first-visit',
      title: t('Hitung RTT kunjungan pertama', 'Count the RTTs of a first visit'),
      scenario: t(
        'Seorang mahasiswa baru membuka portal akademik https://www.kampus.test untuk pertama kali dari laptopnya. Server memakai TLS 1.3. Dosen meminta Anda memperkirakan berapa RTT yang dibutuhkan setelah DNS sebelum HTML pertama tiba.',
        'A new student opens the academic portal https://www.kampus.test for the first time on their laptop. The server uses TLS 1.3. Your lecturer asks you to estimate how many RTTs are needed after DNS before the first HTML arrives.',
      ),
      prediction: t(
        'Berapa total RTT setelah DNS untuk kunjungan pertama dengan TLS 1.3, dan tahap mana saja yang menyumbangnya?',
        'What is the total RTT after DNS for a first visit with TLS 1.3, and which stages contribute to it?',
      ),
      mission: t(
        'Jalankan kunjungan pertama dengan TLS 1.3 sampai tahap render selesai. Sebelum setiap tahap, tebak berapa RTT yang akan ditambahkan.',
        'Run the first visit with TLS 1.3 until the render stage is done. Before each stage, guess how many RTTs it will add.',
      ),
      hints: [
        t(
          'DNS tidak masuk hitungan di modul ini. Mulailah menghitung dari TCP.',
          'DNS is not part of the count in this module. Start counting from TCP.',
        ),
        t(
          'Setiap tahap yang menunggu balasan server sebelum lanjut menambah satu tanya-jawab. TLS 1.3 hanya butuh satu tanya-jawab.',
          'Every stage that must wait for the server’s reply before continuing adds one question-and-answer. TLS 1.3 needs only one.',
        ),
        t(
          'TCP 1 + TLS 1.3 1 + HTTP 1 = 3 RTT. Render tidak menambah RTT karena berjalan di browser.',
          'TCP 1 + TLS 1.3 1 + HTTP 1 = 3 RTT. Render adds no RTT because it runs in the browser.',
        ),
      ],
      acceptance: t(
        'Skenario first-tls13 dijalankan sampai render selesai dan total RTT setelah DNS adalah 3.',
        'The first-tls13 scenario has run through render and the total RTT after DNS is 3.',
      ),
      discussion: t(
        'Jawaban prediksi: 3 RTT, dari TCP, TLS 1.3, dan HTTP masing-masing 1. Dengan RTT 50 ms, itu sekitar 150 ms hanya untuk menunggu jaringan, belum termasuk waktu server. Dengan TLS 1.2 angkanya 4 RTT. Itulah mengapa protokol modern berusaha memangkas tanya-jawab: TLS 1.3 menghemat 1 RTT, dan HTTP/3 di atas QUIC menggabungkan handshake transport dan TLS.',
        'Prediction answer: 3 RTT, from TCP, TLS 1.3 and HTTP at 1 each. With a 50 ms RTT, that is about 150 ms of waiting for the network alone, before any server time. With TLS 1.2 it would be 4 RTT. That is why modern protocols try to cut round trips: TLS 1.3 saves 1 RTT, and HTTP/3 over QUIC merges the transport and TLS handshakes.',
      ),
    },
    {
      id: 'c01-ch-cached-zero',
      kind: 'application',
      difficulty: 'intermediate',
      presetId: 'cached-visit',
      title: t('Buat kunjungan ulang semurah mungkin', 'Make a repeat visit as cheap as possible'),
      scenario: t(
        'Portal akademik dibuka ratusan kali sehari oleh mahasiswa yang sama. Tim TI ingin tahu berapa biaya jaringan kunjungan ulang bila header cache diatur dengan benar.',
        'The academic portal is opened hundreds of times a day by the same students. The IT team wants to know the network cost of a repeat visit when cache headers are set correctly.',
      ),
      mission: t(
        'Selesaikan sebuah kunjungan ulang yang memakai cache sampai render. Ada dua jawaban sah: salinan fresh dengan 0 RTT, atau validasi ETag yang dijawab 304 dengan 1 RTT.',
        'Complete a repeat visit that uses the cache through to render. There are two valid answers: a fresh copy with 0 RTT, or an ETag revalidation answered with 304 at 1 RTT.',
      ),
      hints: [
        t(
          'Lihat skenario yang aktif. Apakah salinannya masih fresh, atau harus divalidasi ulang?',
          'Look at the active scenario. Is the copy still fresh, or does it need revalidating?',
        ),
        t(
          'Pada salinan fresh, bahkan tahap HTTP dilewati. Pada validasi ETag, koneksi dipakai ulang sehingga TCP dan TLS dilewati.',
          'With a fresh copy, even the HTTP stage is skipped. With ETag revalidation the connection is reused, so TCP and TLS are skipped.',
        ),
        t(
          'Jalankan semua tahap pada "cached-fresh" (0 RTT), atau ganti ke "cached-etag-304" lalu jalankan semua tahap (1 RTT, status 304).',
          'Run every stage in "cached-fresh" (0 RTT), or switch to "cached-etag-304" and run every stage (1 RTT, status 304).',
        ),
      ],
      acceptance: t(
        'Semua tahap selesai dengan salah satu hasil: skenario cached-fresh dan 0 RTT, atau skenario cached-etag-304 dengan 1 RTT dan status 304.',
        'Every stage is done with one of these results: the cached-fresh scenario at 0 RTT, or the cached-etag-304 scenario at 1 RTT with status 304.',
      ),
      discussion: t(
        'Dua strategi sama-sama sah dan punya tukar-guling. max-age panjang memberi 0 RTT, tetapi pengguna bisa melihat versi lama sampai max-age habis. Validasi ETag selalu menunjukkan versi terbaru, tetapi membayar 1 RTT per kunjungan. Banyak situs memakai keduanya: aset dengan nama berversi (app.3f2a.js) diberi max-age panjang, sedangkan HTML divalidasi ulang.',
        'Both strategies are valid and come with a trade-off. A long max-age gives 0 RTT, but users can see an old version until max-age runs out. ETag revalidation always shows the latest version, but pays 1 RTT per visit. Many sites use both: versioned asset names (app.3f2a.js) get a long max-age, while the HTML is revalidated.',
      ),
    },
  ],
  quiz: [
    {
      id: 'c01-q1-first-visit-tls13',
      prompt: t(
        'Kunjungan pertama ke situs HTTPS dengan TLS 1.3. Berapa total RTT setelah DNS sampai respons HTML pertama tiba (model modul ini)?',
        'A first visit to an HTTPS site using TLS 1.3. How many RTTs after DNS until the first HTML response arrives (in this module’s model)?',
      ),
      options: [
        {
          id: 'a',
          text: t('1 RTT, karena hanya ada satu request GET', '1 RTT, because there is only one GET request'),
          feedback: t(
            'GET memang 1 RTT, tetapi sebelum itu koneksi TCP dan TLS harus dibuka lebih dulu.',
            'The GET is 1 RTT, but the TCP connection and TLS must be set up before it.',
          ),
        },
        {
          id: 'b',
          text: t('3 RTT: TCP, TLS 1.3, dan HTTP masing-masing satu', '3 RTT: one each for TCP, TLS 1.3 and HTTP'),
          feedback: t(
            'Tepat. Ketiga tahap itu masing-masing menunggu satu balasan server.',
            'Exactly. Each of those three stages waits for one reply from the server.',
          ),
        },
        {
          id: 'c',
          text: t('4 RTT: TCP 1, TLS 2, HTTP 1', '4 RTT: TCP 1, TLS 2, HTTP 1'),
          feedback: t(
            'Itu hitungan untuk TLS 1.2. TLS 1.3 menyelesaikan handshake penuh dalam 1 RTT.',
            'That is the count for TLS 1.2. TLS 1.3 completes a full handshake in 1 RTT.',
          ),
        },
        {
          id: 'd',
          text: t('5 RTT, karena DNS dan render juga dihitung', '5 RTT, because DNS and render are counted too'),
          feedback: t(
            'DNS dihitung terpisah di modul ini, dan render terjadi di browser tanpa perjalanan ke server.',
            'DNS is counted separately in this module, and rendering happens in the browser with no trip to the server.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Dengan asumsi 1 RTT = 1 satuan dan DNS dipisah: TCP (SYN/SYN-ACK) 1, TLS 1.3 1, HTTP GET/200 1. Total 3 RTT. TLS 1.2 menambah satu RTT lagi sehingga totalnya 4.',
        'Assuming 1 RTT = 1 unit and DNS kept apart: TCP (SYN/SYN-ACK) 1, TLS 1.3 1, HTTP GET/200 1. Total 3 RTT. TLS 1.2 adds one more RTT for a total of 4.',
      ),
    },
    {
      id: 'c01-q2-fresh-cache',
      prompt: t(
        'Halaman disimpan dengan Cache-Control: max-age=600 dan dibuka lagi 30 detik kemudian. Apa yang dilakukan browser?',
        'A page was stored with Cache-Control: max-age=600 and is opened again 30 seconds later. What does the browser do?',
      ),
      options: [
        {
          id: 'a',
          text: t('Mengirim GET biasa dan menunggu 200 OK', 'Sends a normal GET and waits for 200 OK'),
          feedback: t(
            'Itu yang terjadi tanpa cache. Di sini salinannya baru berumur 30 detik dari 600 yang diizinkan.',
            'That is what happens without a cache. Here the copy is only 30 seconds old out of the 600 allowed.',
          ),
        },
        {
          id: 'b',
          text: t('Mengirim If-None-Match dan menunggu 304', 'Sends If-None-Match and waits for a 304'),
          feedback: t(
            'Validasi ulang baru diperlukan setelah salinan stale. Selama masih fresh, tidak perlu bertanya.',
            'Revalidation is only needed once the copy is stale. While it is fresh, there is no need to ask.',
          ),
        },
        {
          id: 'c',
          text: t('Memakai salinan dari cache tanpa request jaringan (0 RTT)', 'Uses the cached copy with no network request (0 RTT)'),
          feedback: t(
            'Benar. Umur 30 detik masih di bawah max-age 600, jadi salinannya fresh.',
            'Correct. An age of 30 seconds is still below max-age 600, so the copy is fresh.',
          ),
        },
        {
          id: 'd',
          text: t('Membuka koneksi TCP baru tetapi melewati TLS', 'Opens a new TCP connection but skips TLS'),
          feedback: t(
            'Tidak ada alasan membuka koneksi bila tidak ada request yang perlu dikirim.',
            'There is no reason to open a connection when no request needs to be sent.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Menurut RFC 9111, respons yang masih fresh boleh dipakai langsung dari cache. Tidak ada DNS, TCP, TLS, maupun HTTP: hanya render. Biaya jaringan 0 RTT. Setelah 600 detik, salinan menjadi stale dan perlu divalidasi ulang.',
        'Under RFC 9111, a response that is still fresh may be used straight from the cache. No DNS, TCP, TLS or HTTP: only render. Network cost: 0 RTT. After 600 seconds the copy becomes stale and needs revalidating.',
      ),
    },
    {
      id: 'c01-q3-meaning-304',
      prompt: t(
        'Browser mengirim If-None-Match berisi ETag dan server menjawab 304 Not Modified. Apa artinya?',
        'The browser sends If-None-Match with an ETag and the server answers 304 Not Modified. What does that mean?',
      ),
      options: [
        {
          id: 'a',
          text: t('Halaman sudah dihapus dari server', 'The page has been deleted from the server'),
          feedback: t(
            'Halaman yang dihapus biasanya dijawab 404 atau 410, bukan 304.',
            'A deleted page is usually answered with 404 or 410, not 304.',
          ),
        },
        {
          id: 'b',
          text: t('Request ditolak karena header-nya salah', 'The request was refused because its header was wrong'),
          feedback: t(
            'Header yang salah biasanya dijawab 400. 304 adalah jawaban sukses.',
            'A malformed header is usually answered with 400. A 304 is a success answer.',
          ),
        },
        {
          id: 'c',
          text: t('Server mengirim ulang seluruh isi halaman yang sama', 'The server resends the whole unchanged page'),
          feedback: t(
            'Justru sebaliknya: 304 tidak membawa body sama sekali, itulah penghematannya.',
            'Quite the opposite: a 304 carries no body at all, which is where the saving comes from.',
          ),
        },
        {
          id: 'd',
          text: t('Salinan di browser masih sama dengan versi server, jadi boleh dipakai lagi tanpa mengunduh isinya', 'The browser’s copy still matches the server’s version, so it can be reused without downloading the content'),
          feedback: t(
            'Tepat. Biayanya 1 RTT untuk bertanya, tetapi tanpa unduhan isi.',
            'Exactly. It costs 1 RTT to ask, but no content download.',
          ),
        },
      ],
      correctOptionId: 'd',
      explanation: t(
        'ETag adalah penanda versi. Bila ETag yang dikirim browser masih cocok, server menjawab 304 tanpa body (RFC 9110 §15.4.5). Di skenario cached-etag-304, koneksi dipakai ulang sehingga biayanya hanya 1 RTT.',
        'An ETag is a version marker. If the ETag the browser sends still matches, the server answers 304 with no body (RFC 9110 §15.4.5). In the cached-etag-304 scenario the connection is reused, so the cost is just 1 RTT.',
      ),
    },
    {
      id: 'c01-q4-quic-variant',
      prompt: t(
        'Mengapa HTTP/3 di atas QUIC bisa memangkas RTT kunjungan pertama dibanding HTTP/1.1 di atas TCP + TLS 1.3?',
        'Why can HTTP/3 over QUIC cut first-visit RTTs compared with HTTP/1.1 over TCP + TLS 1.3?',
      ),
      options: [
        {
          id: 'a',
          text: t('QUIC menggabungkan handshake transport dan TLS dalam satu pertukaran', 'QUIC merges the transport and TLS handshakes into one exchange'),
          feedback: t(
            'Benar. Satu tanya-jawab menggantikan dua, sehingga satu RTT hilang.',
            'Correct. One question-and-answer replaces two, so one RTT disappears.',
          ),
        },
        {
          id: 'b',
          text: t('QUIC tidak memakai enkripsi sama sekali', 'QUIC uses no encryption at all'),
          feedback: t(
            'QUIC justru selalu terenkripsi dengan TLS 1.3 di dalamnya.',
            'QUIC is in fact always encrypted, with TLS 1.3 built in.',
          ),
        },
        {
          id: 'c',
          text: t('QUIC melewati DNS', 'QUIC skips DNS'),
          feedback: t(
            'Nama situs tetap harus diterjemahkan ke IP. QUIC tidak mengubah DNS.',
            'The site name still has to be turned into an IP. QUIC does not change DNS.',
          ),
        },
        {
          id: 'd',
          text: t('QUIC memperbesar bandwidth jaringan', 'QUIC increases network bandwidth'),
          feedback: t(
            'Protokol tidak menambah bandwidth. Yang dikurangi adalah jumlah tanya-jawab.',
            'A protocol does not add bandwidth. What it reduces is the number of round trips.',
          ),
        },
      ],
      correctOptionId: 'a',
      explanation: t(
        'Di atas TCP, browser harus menunggu SYN-ACK (1 RTT) sebelum memulai TLS (1 RTT lagi). QUIC (RFC 9000) berjalan di atas UDP dan membawa handshake TLS 1.3 di paket pertamanya, sehingga transport dan keamanan siap dalam 1 RTT. Simulator menyebut varian ini tetapi tidak menghitungnya.',
        'Over TCP, the browser must wait for the SYN-ACK (1 RTT) before starting TLS (another RTT). QUIC (RFC 9000) runs over UDP and carries the TLS 1.3 handshake in its first packets, so transport and security are ready in 1 RTT. The simulator mentions this variant but does not count it.',
      ),
    },
  ],
  glossary: [
    {
      id: 'rtt',
      term: t('RTT (round-trip time)', 'RTT (round-trip time)'),
      definition: t(
        'Waktu pesan pergi ke server ditambah waktu balasannya kembali. Dipakai sebagai satuan biaya tiap tahap.',
        'The time for a message to reach the server plus the time for its reply to come back. Used as the cost unit for each stage.',
      ),
    },
    {
      id: 'tls-handshake',
      term: t('Handshake TLS', 'TLS handshake'),
      definition: t(
        'Pertukaran awal untuk menyepakati kunci enkripsi dan memeriksa sertifikat server. TLS 1.3: 1 RTT, TLS 1.2: 2 RTT.',
        'The opening exchange that agrees on encryption keys and checks the server’s certificate. TLS 1.3: 1 RTT, TLS 1.2: 2 RTT.',
      ),
    },
    {
      id: 'max-age',
      term: t('max-age (freshness)', 'max-age (freshness)'),
      definition: t(
        'Arahan Cache-Control yang menyebut berapa detik salinan boleh dipakai tanpa bertanya ke server.',
        'A Cache-Control directive giving how many seconds a copy may be used without asking the server.',
      ),
    },
    {
      id: 'etag',
      term: t('ETag dan 304 Not Modified', 'ETag and 304 Not Modified'),
      definition: t(
        'ETag adalah penanda versi respons. Bila cocok saat divalidasi, server menjawab 304 tanpa body.',
        'An ETag is a version marker for a response. If it matches during revalidation, the server answers 304 with no body.',
      ),
    },
    {
      id: 'dns-resolution',
      term: t('Resolusi DNS', 'DNS resolution'),
      definition: t(
        'Proses menerjemahkan nama seperti www.kampus.test menjadi alamat IP. Dibahas rinci di modul C04.',
        'The process of turning a name such as www.kampus.test into an IP address. Covered in detail in module C04.',
      ),
    },
  ],
  sources: [
    {
      id: 'rfc9110', title: 'RFC 9110: HTTP Semantics',
      url: 'https://www.rfc-editor.org/rfc/rfc9110', version: 'June 2022', accessedOn: ACCESSED_ON,
    },
    {
      id: 'rfc9111', title: 'RFC 9111: HTTP Caching',
      url: 'https://www.rfc-editor.org/rfc/rfc9111', version: 'June 2022', accessedOn: ACCESSED_ON,
    },
    {
      id: 'rfc8446', title: 'RFC 8446: The Transport Layer Security (TLS) Protocol Version 1.3',
      url: 'https://www.rfc-editor.org/rfc/rfc8446', version: 'August 2018', accessedOn: ACCESSED_ON,
    },
    {
      id: 'rfc9000', title: 'RFC 9000: QUIC: A UDP-Based Multiplexed and Secure Transport',
      url: 'https://www.rfc-editor.org/rfc/rfc9000', version: 'May 2021', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'if cached copy exists and age < max-age: render(copy); rtt = 0; stop',
    'ip = dns_resolve(host)            // counted separately',
    'tcp_connect(ip)                   // rtt += 1 (SYN -> SYN-ACK)',
    'tls_handshake()                   // rtt += 1 (TLS 1.3) or 2 (TLS 1.2)',
    'response = http_get(path, If-None-Match: etag)   // rtt += 1',
    'if response.status == 304: render(copy) else render(response.body)',
  ],
  messages,
};
