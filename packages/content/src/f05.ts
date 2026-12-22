import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the F05 simulator may emit. The content test checks both locales for each. */
export const F05_MESSAGE_KEYS = [
  'f05.preset.threeTier.title', 'f05.preset.threeTier.desc',
  'f05.preset.cdnOffload.title', 'f05.preset.cdnOffload.desc',
  'f05.act.setRatios', 'f05.act.toggleNode',
  'f05.exp.ratios', 'f05.exp.nodeRestored', 'f05.exp.nodeFailed',
  'f05.pred.dbOutage',
  'f05.err.invalidRatio', 'f05.err.limitReason',
  'f05.grade.pass', 'f05.grade.fail',
] as const;

export type F05MessageKey = (typeof F05_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const F05_MESSAGE_PARAMS: Partial<Record<F05MessageKey, readonly string[]>> = {
  'f05.exp.ratios': ['originRps', 'dbRps'],
  'f05.exp.nodeRestored': ['node', 'impacted'],
  'f05.exp.nodeFailed': ['node', 'impacted'],
};

const messages: Record<F05MessageKey, LocalizedText> = {
  'f05.preset.threeTier.title': t('Arsitektur tiga lapis', 'A three-tier architecture'),
  'f05.preset.threeTier.desc': t(
    'Pengguna → CDN → load balancer → aplikasi → cache → database, dengan object storage untuk aset statis. Asumsi: 1000 req/s, hit CDN 80%, hit cache aplikasi 50%. Matikan database dan lihat bagian mana yang terdampak.',
    'Users → CDN → load balancer → app → cache → database, with object storage for static assets. Assumptions: 1000 req/s, 80% CDN hits, 50% app-cache hits. Turn off the database and see which parts are affected.',
  ),
  'f05.preset.cdnOffload.title': t('Mengurangi beban dengan cache', 'Offloading with caches'),
  'f05.preset.cdnOffload.desc': t(
    'Arsitektur dan asumsi yang sama: 1000 req/s, origin menerima 200 req/s, database 100 req/s. Ubah rasio hit CDN dan cache aplikasi untuk melihat bagaimana beban di belakangnya berubah.',
    'The same architecture and assumptions: 1000 req/s, the origin gets 200 req/s, the database 100 req/s. Change the CDN and app-cache hit ratios to see how the load behind them changes.',
  ),
  'f05.act.setRatios': t('Atur rasio hit cache', 'Set the cache hit ratios'),
  'f05.act.toggleNode': t('Matikan atau nyalakan komponen', 'Turn a component off or on'),
  'f05.exp.ratios': t(
    'Estimasi dari asumsi: origin menerima {originRps} req/s dan database {dbRps} req/s. Setiap hit di CDN atau cache adalah request yang tidak perlu diteruskan ke lapisan di belakangnya. Ini hitungan, bukan pengukuran.',
    'Estimate from assumptions: the origin receives {originRps} req/s and the database {dbRps} req/s. Every hit at the CDN or cache is a request that need not be passed to the layer behind it. This is a calculation, not a measurement.',
  ),
  'f05.exp.nodeRestored': t(
    'Komponen {node} kembali sehat. Komponen yang masih terdampak: {impacted}.',
    'Component {node} is healthy again. Components still affected: {impacted}.',
  ),
  'f05.exp.nodeFailed': t(
    'Komponen {node} mati. Komponen terdampak: {impacted}. Perhatikan layanan mana yang turun sepenuhnya, mana yang hanya menurun, dan mana yang tetap berjalan.',
    'Component {node} is down. Affected components: {impacted}. Notice which services go fully down, which only degrade, and which keep running.',
  ),
  'f05.pred.dbOutage': t(
    'Sebelum melihat hasilnya: bila database mati, apa yang terjadi pada penulisan data, pembacaan data, dan aset statis seperti gambar dan CSS?',
    'Before looking at the result: if the database goes down, what happens to data writes, data reads, and static assets such as images and CSS?',
  ),
  'f05.err.invalidRatio': t(
    'Rasio hit harus di antara 0 dan 1, misalnya 0.8 untuk 80%.',
    'A hit ratio must be between 0 and 1, for example 0.8 for 80%.',
  ),
  'f05.err.limitReason': t(
    'Diagram dibatasi enam komponen agar setiap jalur request dan dampak kegagalannya tetap terlihat jelas.',
    'The diagram is limited to six components so every request path and the impact of each failure stay clearly visible.',
  ),
  'f05.grade.pass': t(
    'Berhasil. Estimasi dan status layanan sesuai dengan yang diminta misi.',
    'Well done. The estimate and service status match what the mission asks for.',
  ),
  'f05.grade.fail': t(
    'Belum sesuai misi. Periksa komponen yang mati, rasio hit, dan status baca, tulis, serta statis.',
    'Not what the mission asks yet. Check which components are down, the hit ratios, and the read, write and static status.',
  ),
};

export const F05_CONTENT: ModuleContent = {
  moduleId: 'F05',
  contentVersion: 1,
  summary: t(
    'Aplikasi web di cloud biasanya tersusun dari CDN, load balancer, server aplikasi, cache, database, dan object storage. Modul ini memperkirakan beban di setiap lapisan dari asumsi tertulis dan menunjukkan dampak bila satu komponen mati. Semua angka adalah estimasi dari asumsi, bukan telemetri dari sistem nyata.',
    'A web app in the cloud is usually made of a CDN, a load balancer, app servers, a cache, a database and object storage. This module estimates the load at each layer from written assumptions and shows the impact when one component fails. Every number is an estimate from assumptions, not telemetry from a real system.',
  ),
  objectives: [
    t(
      'Menyebut peran CDN, load balancer, server aplikasi, cache, database, dan object storage dalam arsitektur tiga lapis.',
      'Name the role of the CDN, load balancer, app servers, cache, database and object storage in a three-tier architecture.',
    ),
    t(
      'Menghitung beban di origin dan database dari rasio hit, misalnya 1000 × (1 − 0.8) = 200 req/s.',
      'Compute the load at the origin and the database from hit ratios, for example 1000 × (1 − 0.8) = 200 req/s.',
    ),
    t(
      'Menelusuri dampak kegagalan satu komponen pada penulisan, pembacaan, dan aset statis, dan membedakan estimasi dari telemetri.',
      'Trace how one component’s failure affects writes, reads and static assets, and tell an estimate apart from telemetry.',
    ),
  ],
  analogy: {
    text: t(
      'Bayangkan kantin kampus saat jam makan siang. Etalase depan (CDN) sudah berisi makanan siap ambil, jadi kebanyakan orang tidak perlu ke dapur. Petugas antrean (load balancer) membagi sisa pembeli ke beberapa kasir (server aplikasi). Kasir punya daftar menu yang sering ditanya di mejanya (cache), dan hanya bertanya ke gudang (database) bila tidak ada. Bila gudang tutup, etalase tetap bisa melayani dan kasir masih bisa menjawab dari catatannya, tetapi pesanan baru tidak bisa dicatat.',
      'Picture the campus canteen at lunchtime. The front display (CDN) already holds grab-and-go food, so most people never need the kitchen. The queue attendant (load balancer) spreads the remaining customers across several cashiers (app servers). Each cashier keeps notes on frequently asked items at their desk (cache), and only asks the storeroom (database) when the note is missing. If the storeroom closes, the display still serves and cashiers can still answer from their notes, but new orders cannot be recorded.',
    ),
    limits: t(
      'Analogi ini tidak sempurna. Makanan di etalase habis secara fisik, sedangkan CDN bisa menyalin aset tanpa batas sampai kedaluwarsa. Catatan kasir di analogi tidak pernah salah, padahal data di cache bisa usang dan harus diberi label "mungkin usang" saat database mati. Kantin juga tidak menggambarkan replikasi: di cloud nyata database sering punya replika dan failover otomatis, sehingga satu kegagalan tidak selalu mematikan penulisan. Angka di simulator adalah estimasi dari asumsi, bukan hasil pengukuran.',
      'This analogy is not perfect. Food on a display physically runs out, while a CDN can copy assets without limit until they expire. The cashier’s notes in the analogy are never wrong, whereas cached data can be stale and must be labelled "possibly stale" when the database is down. The canteen also does not show replication: in a real cloud the database often has replicas and automatic failover, so one failure does not always stop writes. The simulator’s numbers are estimates from assumptions, not measurements.',
    ),
  },
  example: t(
    'Asumsi: 1000 req/s masuk, hit CDN 80%, hit cache aplikasi 50%. Origin menerima 1000 × (1 − 0.8) = 200 req/s, database menerima 200 × (1 − 0.5) = 100 req/s. Bila database mati: penulisan gagal, pembacaan hanya dari cache (berlabel mungkin usang), dan aset statis lewat CDN tetap normal. Komponen terdampak: db dan app. Untuk menurunkan beban database ke 50 req/s, naikkan hit CDN ke 0.9 (origin 100, database 50) atau hit cache ke 0.75 (origin 200, database 50).',
    'Assumptions: 1000 req/s incoming, 80% CDN hits, 50% app-cache hits. The origin receives 1000 × (1 − 0.8) = 200 req/s, the database receives 200 × (1 − 0.5) = 100 req/s. If the database goes down: writes fail, reads only come from the cache (labelled possibly stale), and static assets through the CDN stay normal. Affected components: db and app. To bring database load down to 50 req/s, raise the CDN hit ratio to 0.9 (origin 100, database 50) or the cache hit ratio to 0.75 (origin 200, database 50).',
  ),
  modelLimits: [
    t(
      'Semua angka diberi label estimated_from_assumptions: dihitung dari asumsi rasio hit yang tetap, bukan diukur. Sistem nyata perlu telemetri (metrik, log, tracing) karena rasio hit berubah sepanjang hari.',
      'Every number is labelled estimated_from_assumptions: it is calculated from fixed hit-ratio assumptions, not measured. Real systems need telemetry (metrics, logs, tracing) because hit ratios change throughout the day.',
    ),
    t(
      'Setiap komponen hanya sehat atau mati. Kegagalan nyata sering parsial: lambat, sebagian error, atau hanya di satu zona.',
      'Each component is either healthy or down. Real failures are often partial: slow, partly erroring, or limited to one zone.',
    ),
    t(
      'Tidak ada replika database, failover, autoscaling, atau antrean pesan. Diagramnya juga generik, tanpa nama layanan dari penyedia cloud tertentu.',
      'There are no database replicas, failover, autoscaling or message queues. The diagram is also generic, with no service names from any particular cloud provider.',
    ),
    t(
      'Semua request diperlakukan sama. Kenyataannya request baca dan tulis, ukuran respons, dan biaya tiap lapisan sangat berbeda.',
      'All requests are treated alike. In reality read and write requests, response sizes and the cost at each layer differ a lot.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'three-tier-cloud',
      title: t('Demo terpandu: database mati', 'Guided demo: the database goes down'),
      body: t(
        'Preset ini mematikan database dalam satu langkah. Sebelum menjalankannya, tebak dampaknya pada tiga hal: penulisan, pembacaan, dan aset statis.\n\nHasilnya:\n- Penulisan: down. Data baru harus disimpan di database, dan database tidak ada.\n- Pembacaan: stale_cache_only. Data yang kebetulan ada di cache masih bisa dibaca, tetapi bisa usang, jadi harus diberi label.\n- Aset statis: ok. Gambar, CSS, dan JavaScript dilayani CDN dan object storage, tidak lewat database.\n\nKomponen terdampak yang disorot adalah db dan app. Server aplikasi sendiri masih hidup, tetapi fitur yang butuh database tidak berfungsi. Inilah degradasi bertahap: sebagian layanan turun, sebagian lain tetap berjalan.',
        'This preset turns the database off in one step. Before running it, guess the impact on three things: writes, reads and static assets.\n\nThe result:\n- Writes: down. New data must be stored in the database, and the database is gone.\n- Reads: stale_cache_only. Data that happens to be in the cache can still be read, but it may be stale, so it must be labelled.\n- Static assets: ok. Images, CSS and JavaScript are served by the CDN and object storage, not through the database.\n\nThe highlighted affected components are db and app. The app servers themselves are still alive, but features that need the database do not work. This is graceful degradation: part of the service goes down while the rest keeps running.',
      ),
    },
    {
      id: 'layers-and-roles',
      presetId: 'three-tier-cloud',
      title: t('Peran tiap lapisan', 'What each layer does'),
      body: t(
        '- CDN: menyimpan salinan konten di lokasi dekat pengguna, terutama aset statis.\n- Load balancer: membagi request ke beberapa server aplikasi dan berhenti mengirim ke server yang tidak sehat.\n- Server aplikasi: menjalankan logika bisnis, misalnya memproses login atau KRS.\n- Cache: menyimpan hasil yang sering diminta di memori agar database tidak ditanya berulang kali.\n- Database: sumber kebenaran untuk data, tempat penulisan disimpan.\n- Object storage: menyimpan file seperti gambar dan dokumen.\n\nCoba matikan setiap komponen satu per satu. Matikan load balancer: baca dan tulis down, tetapi aset statis tetap ok selama CDN hidup. Matikan CDN: aset statis menjadi degraded karena harus diambil langsung dari storage.',
        '- CDN: keeps copies of content near users, mainly static assets.\n- Load balancer: spreads requests across several app servers and stops sending to unhealthy ones.\n- App servers: run the business logic, for example handling logins or course registration.\n- Cache: keeps frequently requested results in memory so the database is not asked again and again.\n- Database: the source of truth for data, where writes are stored.\n- Object storage: stores files such as images and documents.\n\nTry turning each component off one at a time. Turn off the load balancer: reads and writes are down, but static assets stay ok while the CDN is alive. Turn off the CDN: static assets become degraded because they must be fetched straight from storage.',
      ),
    },
    {
      id: 'hit-ratio-math',
      presetId: 'cdn-offload',
      title: t('Menghitung beban dari rasio hit', 'Computing load from hit ratios'),
      body: t(
        'Rasio hit adalah bagian request yang bisa dijawab langsung tanpa diteruskan. Beban yang lolos ke lapisan berikutnya adalah sisanya:\n\norigin = masuk × (1 − hit CDN)\ndatabase = origin × (1 − hit cache)\n\nDengan 1000 req/s, hit CDN 0.8, dan hit cache 0.5: origin 200, database 100.\n\nPerhatikan efek berlipatnya. Menaikkan hit CDN dari 0.8 ke 0.9 terdengar kecil, tetapi origin turun dari 200 ke 100, dan database ikut turun dari 100 ke 50. Itulah sebabnya cache yang baik sering lebih murah daripada membeli database yang lebih besar.\n\nRasio di sini hanya asumsi. Di sistem nyata, rasio hit harus diukur dan bisa turun drastis, misalnya setelah cache dikosongkan.',
        'A hit ratio is the share of requests that can be answered directly without being passed on. The load that gets through to the next layer is the remainder:\n\norigin = incoming × (1 − CDN hit)\ndatabase = origin × (1 − cache hit)\n\nWith 1000 req/s, a CDN hit of 0.8 and a cache hit of 0.5: origin 200, database 100.\n\nNotice the multiplying effect. Raising the CDN hit from 0.8 to 0.9 sounds small, but the origin drops from 200 to 100, and the database drops with it from 100 to 50. That is why a good cache is often cheaper than buying a bigger database.\n\nThe ratios here are only assumptions. In a real system hit ratios must be measured, and they can fall sharply, for example right after a cache is emptied.',
      ),
    },
    {
      id: 'estimate-vs-telemetry',
      presetId: 'cdn-offload',
      title: t('Estimasi bukan telemetri', 'An estimate is not telemetry'),
      body: t(
        'Setiap angka di panel diberi label estimated_from_assumptions. Label itu penting.\n\nEstimasi menjawab "bila asumsinya benar, berapa bebannya?". Berguna untuk merencanakan kapasitas sebelum sistem dibangun.\n\nTelemetri menjawab "berapa beban yang benar-benar terjadi?". Ia berasal dari metrik, log, dan tracing sistem yang sedang berjalan.\n\nKeduanya sering berbeda. Asumsi 80% hit CDN bisa meleset bila banyak konten bersifat personal, dan asumsi 1000 req/s bisa melonjak saat pengumuman nilai. Kebiasaan yang baik: tulis asumsi secara eksplisit, lalu bandingkan dengan telemetri setelah sistem berjalan dan perbarui estimasinya.',
        'Every number on the panel is labelled estimated_from_assumptions. That label matters.\n\nAn estimate answers "if the assumptions hold, what is the load?". It is useful for planning capacity before a system is built.\n\nTelemetry answers "what load actually happened?". It comes from the metrics, logs and traces of a running system.\n\nThe two often differ. An 80% CDN hit assumption can miss if much of the content is personalised, and a 1000 req/s assumption can spike when grades are announced. A good habit: write the assumptions down explicitly, then compare them with telemetry once the system is running and update the estimate.',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'estimate-as-measurement',
      mistake: t(
        'Menyajikan angka estimasi di laporan seolah-olah hasil pengukuran.',
        'Presenting estimated numbers in a report as if they were measured.',
      ),
      why: t(
        'Angka yang tampil di dasbor terasa seperti data nyata.',
        'A number on a dashboard feels like real data.',
      ),
      fix: t(
        'Beri label "estimasi dari asumsi", tulis asumsinya, dan bandingkan dengan telemetri setelah sistem berjalan.',
        'Label it "estimate from assumptions", write down the assumptions, and compare with telemetry once the system runs.',
      ),
    },
    {
      id: 'db-down-means-all-down',
      mistake: t(
        'Mengira bila database mati, seluruh situs pasti mati.',
        'Thinking that if the database is down, the whole site must be down.',
      ),
      why: t(
        'Database terasa sebagai pusat segalanya.',
        'The database feels like the centre of everything.',
      ),
      fix: t(
        'Telusuri per jenis request. Aset statis lewat CDN tetap jalan, pembacaan bisa dari cache dengan label usang; hanya penulisan yang pasti gagal.',
        'Trace each kind of request. Static assets through the CDN keep working, reads can come from the cache with a stale label; only writes certainly fail.',
      ),
    },
    {
      id: 'scale-db-first',
      mistake: t(
        'Langsung memperbesar database saat bebannya tinggi.',
        'Immediately upgrading the database when its load is high.',
      ),
      why: t(
        'Komponen yang kelebihan beban terasa sebagai satu-satunya yang perlu diubah.',
        'The overloaded component feels like the only one that needs changing.',
      ),
      fix: t(
        'Periksa dulu rasio hit CDN dan cache. Kenaikan kecil di depan bisa memotong beban database setengahnya.',
        'Check the CDN and cache hit ratios first. A small gain up front can cut database load in half.',
      ),
    },
  ],
  challenges: [
    {
      id: 'f05-ch-db-outage',
      kind: 'concept',
      difficulty: 'beginner',
      presetId: 'three-tier-cloud',
      title: t('Petakan dampak database mati', 'Map the impact of a database outage'),
      scenario: t(
        'Saat masa KRS, database portal akademik mati. Rektorat bertanya apakah seluruh portal tidak bisa diakses.',
        'During course registration week the academic portal’s database goes down. The rector’s office asks whether the whole portal is unreachable.',
      ),
      prediction: t(
        'Bila hanya database yang mati, bagaimana status penulisan, pembacaan, dan aset statis?',
        'If only the database is down, what is the status of writes, reads and static assets?',
      ),
      mission: t(
        'Buat keadaan dengan database mati, penulisan down, pembacaan hanya dari cache, dan aset statis tetap ok.',
        'Reach a state where the database is down, writes are down, reads come only from the cache, and static assets stay ok.',
      ),
      hints: [
        t(
          'Hanya satu komponen yang perlu dimatikan.',
          'Only one component needs to be turned off.',
        ),
        t(
          'Agar pembacaan bisa dari cache, cache dan CDN harus tetap hidup.',
          'For reads to come from the cache, the cache and the CDN must stay alive.',
        ),
        t(
          'Matikan db saja (langkah terpandu). Bila Anda sempat mematikan komponen lain, nyalakan lagi.',
          'Turn off db only (the guided step). If you turned off any other component, turn it back on.',
        ),
      ],
      acceptance: t(
        'Database mati, penulisan down, pembacaan stale_cache_only, dan aset statis ok.',
        'The database is down, writes are down, reads are stale_cache_only, and static assets are ok.',
      ),
      discussion: t(
        'Jawaban prediksi: penulisan down, pembacaan hanya dari cache (mungkin usang), aset statis ok. Jadi portal tidak mati total: mahasiswa masih bisa membuka halaman dan melihat data yang ada di cache, tetapi tidak bisa menyimpan KRS. Antarmuka yang baik memberi tahu hal ini secara jujur, misalnya "data mungkin belum terbaru, penyimpanan sementara tidak tersedia", daripada menampilkan error umum.',
        'Prediction answer: writes down, reads only from the cache (possibly stale), static assets ok. So the portal is not totally down: students can still open pages and see cached data, but they cannot save their registration. A good interface says so honestly, for example "data may be out of date, saving is temporarily unavailable", instead of showing a generic error.',
      ),
    },
    {
      id: 'f05-ch-reduce-db-load',
      kind: 'application',
      difficulty: 'intermediate',
      presetId: 'cdn-offload',
      title: t('Turunkan beban database', 'Lower the database load'),
      scenario: t(
        'Database hanya sanggup sekitar 50 req/s dengan aman, tetapi estimasi saat ini 100 req/s. Anggaran tidak cukup untuk memperbesar database.',
        'The database can only safely handle about 50 req/s, but the current estimate is 100 req/s. The budget does not allow a bigger database.',
      ),
      mission: t(
        'Atur rasio hit CDN dan cache aplikasi sehingga estimasi beban database paling banyak 50 req/s, dengan database tetap hidup.',
        'Set the CDN and app-cache hit ratios so the estimated database load is at most 50 req/s, with the database still running.',
      ),
      hints: [
        t(
          'database = 1000 × (1 − hit CDN) × (1 − hit cache).',
          'database = 1000 × (1 − CDN hit) × (1 − cache hit).',
        ),
        t(
          'Anda perlu mengalikan sisa beban dengan 0.5 lagi. Cukup mengubah salah satu rasio.',
          'You need to multiply the remaining load by another 0.5. Changing one ratio is enough.',
        ),
        t(
          'Contoh: hit CDN 0.9 dan hit cache 0.5 (origin 100, database 50), atau hit CDN 0.8 dan hit cache 0.75 (origin 200, database 50).',
          'Example: CDN hit 0.9 and cache hit 0.5 (origin 100, database 50), or CDN hit 0.8 and cache hit 0.75 (origin 200, database 50).',
        ),
      ],
      acceptance: t(
        'Estimasi beban database ≤ 50 req/s dan database dalam keadaan hidup.',
        'The estimated database load is ≤ 50 req/s and the database is running.',
      ),
      discussion: t(
        'Kedua jalur sama-sama memberi 50 req/s, tetapi dampaknya berbeda. Menaikkan hit CDN juga mengurangi beban server aplikasi (origin 100), sedangkan menaikkan hit cache hanya melindungi database. Di dunia nyata, rasio hit tidak bisa diatur dengan satu tombol: ia bergantung pada pola akses, TTL, dan seberapa banyak konten yang personal. Jadi setelah perubahan, ukur hasilnya dengan telemetri.',
        'Both paths give 50 req/s, but their effects differ. Raising the CDN hit also lowers the app servers’ load (origin 100), while raising the cache hit only protects the database. In the real world you cannot set a hit ratio with a dial: it depends on access patterns, TTLs and how much content is personalised. So after a change, measure the result with telemetry.',
      ),
    },
  ],
  quiz: [
    {
      id: 'f05-q1-origin-load',
      prompt: t(
        'Masuk 1000 req/s dan hit CDN 80%. Berapa estimasi request yang sampai ke origin?',
        'There are 1000 req/s incoming and an 80% CDN hit ratio. How many requests are estimated to reach the origin?',
      ),
      options: [
        {
          id: 'a',
          text: t('800 req/s', '800 req/s'),
          feedback: t(
            '800 adalah yang dijawab CDN. Yang lolos adalah sisanya.',
            '800 is what the CDN answers. What gets through is the remainder.',
          ),
        },
        {
          id: 'b',
          text: t('200 req/s', '200 req/s'),
          feedback: t(
            'Benar. 1000 × (1 − 0.8) = 200.',
            'Correct. 1000 × (1 − 0.8) = 200.',
          ),
        },
        {
          id: 'c',
          text: t('100 req/s', '100 req/s'),
          feedback: t(
            '100 adalah beban database setelah cache aplikasi 50%, bukan beban origin.',
            '100 is the database load after a 50% app cache, not the origin load.',
          ),
        },
        {
          id: 'd',
          text: t('1000 req/s', '1000 req/s'),
          feedback: t(
            'Itu hanya terjadi bila CDN mati atau rasio hitnya 0.',
            'That only happens if the CDN is down or its hit ratio is 0.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Origin menerima request yang tidak dijawab CDN: masuk × (1 − hit) = 1000 × 0.2 = 200 req/s. Ini estimasi dari asumsi rasio hit, bukan angka terukur.',
        'The origin receives the requests the CDN does not answer: incoming × (1 − hit) = 1000 × 0.2 = 200 req/s. This is an estimate from an assumed hit ratio, not a measured figure.',
      ),
    },
    {
      id: 'f05-q2-db-outage-static',
      prompt: t(
        'Database mati, tetapi CDN, load balancer, aplikasi, cache, dan storage sehat. Bagaimana nasib aset statis seperti logo dan CSS?',
        'The database is down, but the CDN, load balancer, app, cache and storage are healthy. What happens to static assets such as the logo and CSS?',
      ),
      options: [
        {
          id: 'a',
          text: t('Ikut mati karena seluruh situs bergantung pada database', 'They go down too because the whole site depends on the database'),
          feedback: t(
            'Aset statis tidak lewat database sama sekali.',
            'Static assets never go through the database.',
          ),
        },
        {
          id: 'b',
          text: t('Tetap dilayani normal lewat CDN', 'They are still served normally through the CDN'),
          feedback: t(
            'Benar. Statis tetap ok.',
            'Correct. Static stays ok.',
          ),
        },
        {
          id: 'c',
          text: t('Dilayani tetapi berlabel mungkin usang', 'They are served but labelled possibly stale'),
          feedback: t(
            'Label usang berlaku untuk data baca dari cache aplikasi, bukan aset statis.',
            'The stale label applies to data reads from the app cache, not static assets.',
          ),
        },
        {
          id: 'd',
          text: t('Menjadi lambat karena load balancer kelebihan beban', 'They become slow because the load balancer is overloaded'),
          feedback: t(
            'Simulator tidak memodelkan lonjakan ini, dan aset statis dilayani CDN sebelum load balancer.',
            'The simulator does not model such a surge, and static assets are served by the CDN before the load balancer.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Aset statis disimpan di object storage dan disalin ke CDN, jadi jalurnya tidak menyentuh database. Saat database mati, statis tetap ok, pembacaan hanya dari cache (mungkin usang), dan penulisan down.',
        'Static assets are kept in object storage and copied to the CDN, so their path never touches the database. When the database is down, static stays ok, reads come only from the cache (possibly stale), and writes are down.',
      ),
    },
    {
      id: 'f05-q3-estimate-label',
      prompt: t(
        'Mengapa setiap angka di simulator diberi label estimated_from_assumptions?',
        'Why is every number in the simulator labelled estimated_from_assumptions?',
      ),
      options: [
        {
          id: 'a',
          text: t('Karena angkanya dibulatkan', 'Because the numbers are rounded'),
          feedback: t(
            'Pembulatan bukan alasannya. Angka ini tidak pernah diukur sama sekali.',
            'Rounding is not the reason. These numbers were never measured at all.',
          ),
        },
        {
          id: 'b',
          text: t('Karena datanya diambil dari penyedia cloud', 'Because the data comes from a cloud provider'),
          feedback: t(
            'Tidak ada data yang diambil dari sistem nyata mana pun.',
            'No data is taken from any real system.',
          ),
        },
        {
          id: 'c',
          text: t('Karena dihitung dari asumsi tertulis, bukan diukur dari sistem yang berjalan', 'Because they are calculated from written assumptions, not measured from a running system'),
          feedback: t(
            'Benar. Telemetri nyata bisa sangat berbeda.',
            'Correct. Real telemetry can differ a lot.',
          ),
        },
        {
          id: 'd',
          text: t('Karena simulator tidak bisa menghitung pecahan', 'Because the simulator cannot compute fractions'),
          feedback: t(
            'Simulator menghitung pecahan dengan baik; labelnya soal asal-usul angka.',
            'The simulator handles fractions fine; the label is about where the numbers come from.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Estimasi berguna untuk perencanaan, tetapi bergantung pada asumsi seperti rasio hit tetap. Telemetri mengukur apa yang benar-benar terjadi. Memberi label mencegah orang salah mengira hitungan sebagai pengukuran.',
        'Estimates are useful for planning, but they depend on assumptions such as a fixed hit ratio. Telemetry measures what actually happens. Labelling prevents people from mistaking a calculation for a measurement.',
      ),
    },
    {
      id: 'f05-q4-cache-down-load',
      prompt: t(
        'Dengan 1000 req/s dan hit CDN 0.8, cache aplikasi tiba-tiba mati. Berapa estimasi beban database?',
        'With 1000 req/s and a CDN hit of 0.8, the app cache suddenly goes down. What is the estimated database load?',
      ),
      options: [
        {
          id: 'a',
          text: t('100 req/s, tidak berubah', '100 req/s, unchanged'),
          feedback: t(
            'Angka 100 bergantung pada cache yang menjawab separuh request.',
            'The figure 100 depends on the cache answering half the requests.',
          ),
        },
        {
          id: 'b',
          text: t('0 req/s, karena database ikut berhenti', '0 req/s, because the database stops too'),
          feedback: t(
            'Database masih sehat; ia justru menerima lebih banyak request.',
            'The database is still healthy; it actually receives more requests.',
          ),
        },
        {
          id: 'c',
          text: t('1000 req/s', '1000 req/s'),
          feedback: t(
            'CDN masih menjawab 80%, jadi hanya 200 yang sampai ke origin.',
            'The CDN still answers 80%, so only 200 reach the origin.',
          ),
        },
        {
          id: 'd',
          text: t('200 req/s, dua kali lipat', '200 req/s, twice as much'),
          feedback: t(
            'Benar. Semua request origin kini diteruskan ke database.',
            'Correct. Every origin request now goes to the database.',
          ),
        },
      ],
      correctOptionId: 'd',
      explanation: t(
        'Tanpa cache, database menerima seluruh beban origin: 1000 × (1 − 0.8) = 200 req/s, dua kali lipat dari 100. Inilah mengapa kegagalan cache bisa memicu kegagalan database berikutnya bila kapasitasnya pas-pasan.',
        'Without the cache, the database receives the whole origin load: 1000 × (1 − 0.8) = 200 req/s, double the 100. That is why a cache failure can trigger a follow-on database failure when capacity is tight.',
      ),
    },
  ],
  glossary: [
    {
      id: 'cdn',
      term: t('CDN', 'CDN'),
      definition: t(
        'Content Delivery Network: jaringan server yang menyimpan salinan konten dekat pengguna.',
        'Content Delivery Network: a network of servers keeping copies of content close to users.',
      ),
    },
    {
      id: 'origin',
      term: t('Origin', 'Origin'),
      definition: t(
        'Server asli di belakang CDN yang menjawab request yang tidak ada di cache CDN.',
        'The original servers behind the CDN that answer requests the CDN cache cannot.',
      ),
    },
    {
      id: 'hit-ratio',
      term: t('Rasio hit', 'Hit ratio'),
      definition: t(
        'Bagian request yang dijawab langsung dari cache, antara 0 dan 1.',
        'The share of requests answered straight from a cache, between 0 and 1.',
      ),
    },
    {
      id: 'graceful-degradation',
      term: t('Degradasi bertahap', 'Graceful degradation'),
      definition: t(
        'Saat satu komponen gagal, sebagian layanan tetap berjalan dengan kemampuan terbatas, bukan mati total.',
        'When one component fails, part of the service keeps running with reduced ability instead of going fully down.',
      ),
    },
    {
      id: 'telemetry',
      term: t('Telemetri', 'Telemetry'),
      definition: t(
        'Data terukur dari sistem yang berjalan, seperti metrik, log, dan tracing.',
        'Measured data from a running system, such as metrics, logs and traces.',
      ),
    },
  ],
  sources: [
    {
      id: 'nist-sp-800-145', title: 'NIST SP 800-145 The NIST Definition of Cloud Computing',
      url: 'https://csrc.nist.gov/pubs/sp/800/145/final', version: 'September 2011', accessedOn: ACCESSED_ON,
    },
    {
      id: 'aws-well-architected', title: 'AWS Well-Architected Framework',
      url: 'https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html', version: 'living document', accessedOn: ACCESSED_ON,
    },
    {
      id: 'gcp-architecture-framework', title: 'Google Cloud Architecture Framework',
      url: 'https://cloud.google.com/architecture/framework', version: 'living document', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'originRps = cdn healthy ? round(incoming * (1 - cdnHit)) : incoming',
    'dbRps     = cache healthy ? round(originRps * (1 - cacheHit)) : originRps',
    'static = cdn ? ok : (storage and lb ? degraded : down)',
    'write  = lb and app and db ? ok : down',
    'read   = !(lb and app) ? down : db ? ok : cache ? stale_cache_only : down',
    'label every number "estimated_from_assumptions"',
  ],
  messages,
};
