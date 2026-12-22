import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the F06 simulator may emit. The content test checks both locales for each. */
export const F06_MESSAGE_KEYS = [
  'f06.preset.conservation.title', 'f06.preset.conservation.desc',
  'f06.preset.weighted.title', 'f06.preset.weighted.desc',
  'f06.act.setStrategy', 'f06.act.toggleHealth', 'f06.act.tick', 'f06.act.send',
  'f06.exp.strategy', 'f06.exp.healthToggled', 'f06.exp.tick', 'f06.exp.sent',
  'f06.pred.conservation',
  'f06.err.invalidCount', 'f06.err.limitReason',
  'f06.grade.pass', 'f06.grade.fail',
] as const;

export type F06MessageKey = (typeof F06_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const F06_MESSAGE_PARAMS: Partial<Record<F06MessageKey, readonly string[]>> = {
  'f06.exp.strategy': ['strategy'],
  'f06.exp.healthToggled': ['server', 'healthy'],
  'f06.exp.tick': ['tick', 'completed', 'queued'],
  'f06.exp.sent': ['count', 'active', 'queued', 'failed'],
};

const messages: Record<F06MessageKey, LocalizedText> = {
  'f06.preset.conservation.title': t('Kapasitas dan konservasi request', 'Capacity and request conservation'),
  'f06.preset.conservation.desc': t(
    'Tiga server (S1, S2, S3), masing-masing mampu 2 request sekaligus, antrean maksimal 2, strategi round-robin. Kirim 10 request, lalu majukan waktu dua tick. Setiap request harus tercatat: selesai, aktif, antre, atau gagal.',
    'Three servers (S1, S2, S3), each able to handle 2 requests at once, a queue of at most 2, round-robin strategy. Send 10 requests, then advance time two ticks. Every request must be accounted for: completed, active, queued or failed.',
  ),
  'f06.preset.weighted.title': t('Server berbobot', 'Weighted servers'),
  'f06.preset.weighted.desc': t(
    'S1 berbobot 3 dan S2 berbobot 1, dengan smooth weighted round-robin seperti di NGINX. Kirim 8 request: urutannya S1, S1, S2, S1, S1, S1, S2, S1, dengan rasio 6:2.',
    'S1 has weight 3 and S2 weight 1, using smooth weighted round-robin as in NGINX. Send 8 requests: the order is S1, S1, S2, S1, S1, S1, S2, S1, a 6:2 ratio.',
  ),
  'f06.act.setStrategy': t('Ganti strategi', 'Change the strategy'),
  'f06.act.toggleHealth': t('Ubah status kesehatan server', 'Toggle a server’s health'),
  'f06.act.tick': t('Majukan satu tick', 'Advance one tick'),
  'f06.act.send': t('Kirim request', 'Send requests'),
  'f06.exp.strategy': t(
    'Strategi sekarang {strategy}. Request berikutnya akan dibagi dengan aturan ini; request yang sudah berjalan tidak dipindah.',
    'The strategy is now {strategy}. The next requests are spread by this rule; requests already running are not moved.',
  ),
  'f06.exp.healthToggled': t(
    'Server {server} sekarang {healthy}. Load balancer tidak mengirim request baru ke server yang unhealthy. Di simulator ini status diubah manual, bukan lewat health check otomatis.',
    'Server {server} is now {healthy}. The load balancer sends no new requests to an unhealthy server. In this simulator the status is changed by hand, not by an automatic health check.',
  ),
  'f06.exp.tick': t(
    'Tick {tick}: semua request aktif selesai, total selesai {completed}. Request di antrean langsung mengisi slot yang kosong; sisa antrean {queued}.',
    'Tick {tick}: every active request finished, {completed} completed in total. Queued requests immediately fill the freed slots; {queued} remain queued.',
  ),
  'f06.exp.sent': t(
    '{count} request dikirim. Sekarang {active} aktif di server, {queued} di antrean, dan total gagal {failed}. Request yang tidak dapat slot masuk antrean; bila antrean penuh, request gagal.',
    '{count} requests sent. Now {active} are active on servers, {queued} are queued, and {failed} have failed in total. A request with no free slot joins the queue; if the queue is full, it fails.',
  ),
  'f06.pred.conservation': t(
    'Sebelum mengirim: dengan 3 server berkapasitas 2 dan antrean maksimal 2, berapa dari 10 request yang aktif, antre, dan gagal? Berapa jumlah keempat kategori setelahnya?',
    'Before sending: with 3 servers of capacity 2 and a queue of at most 2, how many of 10 requests are active, queued and failed? What do the four categories add up to afterwards?',
  ),
  'f06.err.invalidCount': t(
    'Jumlah request harus bilangan bulat antara 1 dan 20.',
    'The request count must be a whole number between 1 and 20.',
  ),
  'f06.err.limitReason': t(
    'Simulator membatasi jumlah request dan langkah agar log routing tetap bisa dibaca satu per satu.',
    'The simulator limits the number of requests and steps so the routing log can still be read one entry at a time.',
  ),
  'f06.grade.pass': t(
    'Berhasil. Hitungan request seimbang dan keadaan server sesuai dengan yang diminta misi.',
    'Well done. The request counts balance and the server state matches what the mission asks for.',
  ),
  'f06.grade.fail': t(
    'Belum sesuai misi. Cek apakah masuk = selesai + antre + aktif + gagal, dan periksa status serta hitungan setiap server.',
    'Not what the mission asks yet. Check that incoming = completed + queued + active + failed, and look at each server’s status and counts.',
  ),
};

export const F06_CONTENT: ModuleContent = {
  moduleId: 'F06',
  contentVersion: 1,
  summary: t(
    'Load balancer membagi request ke beberapa server. Modul ini menunjukkan strategi round-robin, weighted round-robin, dan least connections, apa yang terjadi saat kapasitas penuh atau server tidak sehat, dan satu aturan yang selalu berlaku: setiap request yang masuk harus tercatat sebagai selesai, aktif, antre, atau gagal.',
    'A load balancer spreads requests across several servers. This module shows round-robin, weighted round-robin and least-connections strategies, what happens when capacity is full or a server is unhealthy, and one rule that always holds: every incoming request must be recorded as completed, active, queued or failed.',
  ),
  objectives: [
    t(
      'Menelusuri urutan pemilihan server untuk round-robin, smooth weighted round-robin, dan least connections.',
      'Trace the order servers are picked in for round-robin, smooth weighted round-robin and least connections.',
    ),
    t(
      'Memeriksa konservasi request: masuk = selesai + antre + aktif + gagal, termasuk saat kapasitas dan antrean penuh.',
      'Check request conservation: incoming = completed + queued + active + failed, including when capacity and queue are full.',
    ),
    t(
      'Menjelaskan mengapa server yang tidak sehat dilewati dan apa yang terjadi bila semua server tidak sehat.',
      'Explain why unhealthy servers are skipped and what happens when every server is unhealthy.',
    ),
  ],
  analogy: {
    text: t(
      'Load balancer seperti petugas yang mengatur antrean di loket pembayaran UKT. Ada tiga loket, dan setiap loket hanya bisa melayani dua orang sekaligus. Petugas mengarahkan orang bergiliran ke loket 1, 2, 3, lalu kembali ke 1. Bila semua loket penuh, orang menunggu di kursi antrean yang terbatas. Bila kursi juga penuh, orang berikutnya diminta datang lagi nanti. Bila satu loket tutup, petugas melewatinya.',
      'A load balancer is like the attendant directing the queue at the tuition payment counters. There are three counters, and each can serve only two people at once. The attendant sends people in turn to counter 1, 2, 3, then back to 1. If every counter is full, people wait on a limited set of queue chairs. If the chairs are full too, the next person is asked to come back later. If one counter closes, the attendant skips it.',
    ),
    limits: t(
      'Analogi ini tidak sempurna. Petugas manusia bisa melihat loket mana yang paling cepat dan menyesuaikan diri, sedangkan load balancer hanya mengikuti strateginya. Orang yang ditolak di analogi biasanya mencoba lagi, padahal simulator ini tidak memodelkan retry: request yang gagal tetap tercatat gagal. Di simulator, semua request selesai tepat dalam satu tick dan status kesehatan diubah manual, sedangkan di sistem nyata waktu layanan bervariasi dan health check berjalan otomatis.',
      'This analogy is not perfect. A human attendant can see which counter is fastest and adapt, while a load balancer only follows its strategy. People turned away in the analogy usually try again, but this simulator does not model retries: a failed request stays recorded as failed. In the simulator every request finishes in exactly one tick and health status is changed by hand, while in real systems service times vary and health checks run automatically.',
    ),
  },
  example: t(
    'Tiga server berkapasitas 2, antrean maksimal 2, 10 request tiba di t = 0. Pada t = 0: 6 aktif, 2 antre, 2 gagal (0 + 2 + 6 + 2 = 10). Pada t = 1: 6 selesai, 2 dari antrean menjadi aktif, 0 antre, 2 gagal (6 + 0 + 2 + 2 = 10). Pada t = 2: 8 selesai, 0 aktif, 2 gagal. Round-robin 6 request: S1, S2, S3, S1, S2, S3; bila S2 unhealthy: S1, S3, S1, S3, S1, S3. Bobot 3:1 dengan 8 request: smooth WRR memberi S1, S1, S2, S1, S1, S1, S2, S1, sedangkan versi blok memberi S1, S1, S1, S2, S1, S1, S1, S2; keduanya 6:2.',
    'Three servers of capacity 2, a queue of at most 2, 10 requests arriving at t = 0. At t = 0: 6 active, 2 queued, 2 failed (0 + 2 + 6 + 2 = 10). At t = 1: 6 completed, 2 from the queue become active, 0 queued, 2 failed (6 + 0 + 2 + 2 = 10). At t = 2: 8 completed, 0 active, 2 failed. Round-robin with 6 requests: S1, S2, S3, S1, S2, S3; if S2 is unhealthy: S1, S3, S1, S3, S1, S3. Weights 3:1 with 8 requests: smooth WRR gives S1, S1, S2, S1, S1, S1, S2, S1, while the block version gives S1, S1, S1, S2, S1, S1, S1, S2; both are 6:2.',
  ),
  modelLimits: [
    t(
      'Waktu berjalan dalam tick diskret dan setiap request selesai tepat dalam satu tick. Di dunia nyata durasi request bervariasi, sehingga least connections lebih berguna daripada yang terlihat di sini.',
      'Time moves in discrete ticks and every request finishes in exactly one tick. In the real world request durations vary, which makes least connections more useful than it looks here.',
    ),
    t(
      'Retry tidak dimodelkan. Request yang gagal karena antrean penuh atau semua server unhealthy tetap gagal; klien nyata mungkin mengirim ulang, yang tercatat sebagai request baru.',
      'Retries are not modelled. A request that fails because the queue is full or every server is unhealthy stays failed; a real client might resend it, which counts as a new request.',
    ),
    t(
      'Status sehat atau tidak sehat diubah manual. Load balancer nyata memakai health check aktif atau pasif, misalnya max_fails di NGINX, dan butuh waktu untuk mendeteksi server yang mati.',
      'Healthy or unhealthy status is toggled by hand. Real load balancers use active or passive health checks, for example max_fails in NGINX, and take time to detect a dead server.',
    ),
    t(
      'Weighted round-robin memakai varian smooth (NGINX). Varian blok menghasilkan urutan berbeda dengan rasio yang sama. Least connections memilih indeks terkecil bila ada seri.',
      'Weighted round-robin uses the smooth (NGINX) variant. The block variant produces a different order with the same ratio. Least connections picks the lowest index when there is a tie.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'capacity-conservation',
      title: t('Demo terpandu: 10 request, 2 tick', 'Guided demo: 10 requests, 2 ticks'),
      body: t(
        'Preset mengirim 10 request lalu memajukan waktu dua kali. Sebelum mengirim, tebak pembagiannya.\n\n1. Kirim 10. Tiga server × kapasitas 2 = 6 slot, jadi 6 aktif. Antrean menampung 2. Sisa 2 gagal karena tidak ada tempat. Cek: 0 selesai + 2 antre + 6 aktif + 2 gagal = 10.\n2. Tick 1. Enam request aktif selesai. Dua request di antrean langsung mengisi slot kosong. Cek: 6 + 0 + 2 + 2 = 10.\n3. Tick 2. Dua request terakhir selesai. Cek: 8 + 0 + 0 + 2 = 10.\n\nPersamaan masuk = selesai + antre + aktif + gagal selalu harus seimbang. Bila tidak, berarti ada request yang "hilang", dan itu bug di sistem pencatatan.',
        'The preset sends 10 requests, then advances time twice. Before sending, guess how they are split.\n\n1. Send 10. Three servers × capacity 2 = 6 slots, so 6 are active. The queue holds 2. The other 2 fail because there is no room. Check: 0 completed + 2 queued + 6 active + 2 failed = 10.\n2. Tick 1. The six active requests finish. The two queued requests immediately fill the free slots. Check: 6 + 0 + 2 + 2 = 10.\n3. Tick 2. The last two requests finish. Check: 8 + 0 + 0 + 2 = 10.\n\nThe equation incoming = completed + queued + active + failed must always balance. If it does not, some request has "vanished", and that is a bug in the bookkeeping.',
      ),
    },
    {
      id: 'round-robin-health',
      presetId: 'capacity-conservation',
      title: t('Round-robin dan server tidak sehat', 'Round-robin and unhealthy servers'),
      body: t(
        'Round-robin memilih server bergiliran: S1, S2, S3, S1, S2, S3. Sederhana dan adil bila semua server sama kuat.\n\nUbah S2 menjadi unhealthy, lalu kirim 6 request. Urutannya menjadi S1, S3, S1, S3, S1, S3. Load balancer melewati S2 dan tidak pernah mengirim request ke sana.\n\nBila semua server unhealthy, tidak ada tempat tujuan, dan setiap request gagal (seperti 503 di HTTP). Request tidak dikirim ke server yang sakit dengan harapan "mungkin berhasil".\n\nPerhatikan juga: mematikan satu server berarti kapasitas total turun dari 6 menjadi 4, sehingga lebih banyak request yang antre atau gagal saat beban tinggi.',
        'Round-robin picks servers in turn: S1, S2, S3, S1, S2, S3. It is simple and fair when all servers are equally strong.\n\nMark S2 unhealthy, then send 6 requests. The order becomes S1, S3, S1, S3, S1, S3. The load balancer skips S2 and never sends it a request.\n\nIf every server is unhealthy, there is nowhere to send requests, and each one fails (like a 503 in HTTP). Requests are not sent to a sick server in the hope that it "might work".\n\nNotice also: taking one server out drops total capacity from 6 to 4, so more requests queue or fail under heavy load.',
      ),
    },
    {
      id: 'weighted-smooth',
      presetId: 'weighted-servers',
      title: t('Weighted round-robin: blok atau smooth', 'Weighted round-robin: block or smooth'),
      body: t(
        'Bila S1 tiga kali lebih kuat dari S2, beri bobot 3:1 agar S1 menerima tiga kali lebih banyak request.\n\nAda dua cara membagi 8 request dengan rasio 6:2:\n- Blok: S1, S1, S1, S2, S1, S1, S1, S2. S1 menerima tiga request beruntun.\n- Smooth (dipakai NGINX): S1, S1, S2, S1, S1, S1, S2, S1. Request ke S2 disisipkan lebih merata.\n\nCara smooth: setiap kali memilih, tambahkan bobot ke nilai berjalan setiap server, pilih yang terbesar, lalu kurangi nilai server terpilih dengan total bobot. Hasilnya, server berbobot besar tidak menerima ledakan request beruntun.\n\nKeduanya benar secara rasio. Saat membaca dokumentasi, cek varian mana yang dipakai.',
        'If S1 is three times stronger than S2, give them weights 3:1 so S1 gets three times as many requests.\n\nThere are two ways to split 8 requests in a 6:2 ratio:\n- Block: S1, S1, S1, S2, S1, S1, S1, S2. S1 gets three requests in a row.\n- Smooth (used by NGINX): S1, S1, S2, S1, S1, S1, S2, S1. The requests to S2 are spread more evenly.\n\nHow smooth works: on each pick, add each server’s weight to its running value, pick the largest, then subtract the total weight from the chosen server. As a result, a heavy server does not get bursts of requests in a row.\n\nBoth are correct in ratio. When reading documentation, check which variant is used.',
      ),
    },
    {
      id: 'least-connections',
      presetId: 'capacity-conservation',
      title: t('Least connections', 'Least connections'),
      body: t(
        'Least connections memilih server dengan request aktif paling sedikit. Contoh: aktif S1 = 2, S2 = 0, S3 = 1 → pilih S2. Bila ada seri, simulator memilih indeks terkecil (S1 sebelum S2).\n\nStrategi ini berguna bila durasi request bervariasi: server yang sedang mengerjakan request lambat tidak ditumpuki request baru.\n\nDi simulator ini semua request selesai dalam satu tick, jadi least connections sering memberi hasil mirip round-robin. Ganti strategi ke least-connections, kirim beberapa request, lalu bandingkan log routing-nya dengan round-robin.',
        'Least connections picks the server with the fewest active requests. Example: active S1 = 2, S2 = 0, S3 = 1 → pick S2. On a tie, the simulator picks the lowest index (S1 before S2).\n\nThis strategy helps when request durations vary: a server busy with slow requests does not get piled on with new ones.\n\nIn this simulator every request finishes in one tick, so least connections often gives results similar to round-robin. Switch the strategy to least-connections, send a few requests, then compare its routing log with round-robin.',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'lost-requests',
      mistake: t(
        'Hanya menghitung request yang selesai dan melupakan yang antre atau gagal.',
        'Counting only completed requests and forgetting the queued or failed ones.',
      ),
      why: t(
        'Dasbor sering menonjolkan angka sukses.',
        'Dashboards often highlight the success figure.',
      ),
      fix: t(
        'Selalu cek masuk = selesai + antre + aktif + gagal. Selisih berarti ada request yang tidak tercatat.',
        'Always check incoming = completed + queued + active + failed. A gap means some request went unrecorded.',
      ),
    },
    {
      id: 'send-to-unhealthy',
      mistake: t(
        'Mengira round-robin tetap mengirim ke server yang mati agar giliran adil.',
        'Thinking round-robin still sends to a dead server to keep the turns fair.',
      ),
      why: t(
        'Kata "bergiliran" terdengar seperti setiap server pasti kebagian.',
        'The word "in turn" sounds like every server must get a share.',
      ),
      fix: t(
        'Load balancer hanya memilih di antara server sehat. Server tidak sehat dilewati sampai dinyatakan sehat lagi.',
        'A load balancer only picks among healthy servers. An unhealthy server is skipped until it is marked healthy again.',
      ),
    },
    {
      id: 'weights-mean-order',
      mistake: t(
        'Menganggap bobot 3:1 selalu berarti urutan S1, S1, S1, S2.',
        'Assuming weights 3:1 always mean the order S1, S1, S1, S2.',
      ),
      why: t(
        'Varian blok paling mudah dibayangkan.',
        'The block variant is the easiest to picture.',
      ),
      fix: t(
        'Bobot menentukan rasio, bukan urutan. Smooth WRR memberi S1, S1, S2, S1 dengan rasio yang sama.',
        'Weights set the ratio, not the order. Smooth WRR gives S1, S1, S2, S1 with the same ratio.',
      ),
    },
  ],
  challenges: [
    {
      id: 'f06-ch-conservation',
      kind: 'concept',
      difficulty: 'beginner',
      presetId: 'capacity-conservation',
      title: t('Setiap request tercatat', 'Every request accounted for'),
      scenario: t(
        'Saat pengumuman beasiswa, 10 mahasiswa membuka situs bersamaan. Tim ingin tahu berapa yang dilayani, menunggu, dan ditolak.',
        'When a scholarship is announced, 10 students open the site at once. The team wants to know how many are served, kept waiting and turned away.',
      ),
      prediction: t(
        'Dengan 3 server berkapasitas 2 dan antrean maksimal 2, berapa request yang gagal dari 10? Setelah semua selesai, berapa total yang selesai?',
        'With 3 servers of capacity 2 and a queue of at most 2, how many of the 10 requests fail? Once everything finishes, how many have completed in total?',
      ),
      mission: t(
        'Kirim minimal 10 request dan majukan waktu sampai minimal 8 selesai dengan tepat 2 gagal, sambil menjaga hitungannya seimbang.',
        'Send at least 10 requests and advance time until at least 8 have completed with exactly 2 failed, keeping the counts balanced.',
      ),
      hints: [
        t(
          'Hitung slot: 3 server × 2 = 6 aktif, ditambah 2 di antrean.',
          'Count the slots: 3 servers × 2 = 6 active, plus 2 in the queue.',
        ),
        t(
          'Request antre baru dilayani setelah tick berikutnya membebaskan slot.',
          'Queued requests are only served once the next tick frees up slots.',
        ),
        t(
          'Jalankan langkah terpandu: kirim 10 → tick → tick. Hasilnya 8 selesai dan 2 gagal.',
          'Run the guided steps: send 10 → tick → tick. The result is 8 completed and 2 failed.',
        ),
      ],
      acceptance: t(
        'Masuk ≥ 10, selesai ≥ 8, gagal tepat 2, dan masuk = selesai + antre + aktif + gagal.',
        'Incoming ≥ 10, completed ≥ 8, exactly 2 failed, and incoming = completed + queued + active + failed.',
      ),
      discussion: t(
        'Jawaban prediksi: 2 gagal dan 8 selesai. Kapasitas sesaat adalah 6 + 2 = 8, jadi request ke-9 dan ke-10 tidak punya tempat. Menambah antrean bisa mengurangi kegagalan, tetapi membuat orang menunggu lebih lama; menambah server menambah kapasitas, tetapi lebih mahal. Konservasi request adalah cara cepat memeriksa bahwa metrik sistem masuk akal.',
        'Prediction answer: 2 fail and 8 complete. The instant capacity is 6 + 2 = 8, so the 9th and 10th requests have no room. A longer queue can reduce failures but makes people wait longer; more servers add capacity but cost more. Request conservation is a quick way to check that a system’s metrics make sense.',
      ),
    },
    {
      id: 'f06-ch-unhealthy-skip',
      kind: 'application',
      difficulty: 'intermediate',
      presetId: 'capacity-conservation',
      title: t('Lewati server yang sakit', 'Skip the sick server'),
      scenario: t(
        'Server S2 mulai mengembalikan error setelah pembaruan yang gagal. Anda harus memastikan tidak ada pengguna yang diarahkan ke S2 sampai diperbaiki.',
        'Server S2 started returning errors after a failed update. You must make sure no user is routed to S2 until it is fixed.',
      ),
      mission: t(
        'Tandai S2 unhealthy sebelum mengirim request, lalu kirim minimal 4 request. S2 tidak boleh melayani satu pun, dan hitungannya harus seimbang.',
        'Mark S2 unhealthy before sending requests, then send at least 4 requests. S2 must serve none of them, and the counts must balance.',
      ),
      hints: [
        t(
          'Urutan aksi penting: ubah status S2 sebelum request pertama dikirim.',
          'The order of actions matters: change S2’s status before the first request is sent.',
        ),
        t(
          'Dengan round-robin, request akan bergiliran ke server yang tersisa.',
          'With round-robin, requests take turns among the remaining servers.',
        ),
        t(
          'Ubah S2 menjadi unhealthy, lalu kirim 4 request. Log routing: S1, S3, S1, S3.',
          'Mark S2 unhealthy, then send 4 requests. Routing log: S1, S3, S1, S3.',
        ),
      ],
      acceptance: t(
        'S2 unhealthy dengan 0 request dilayani, masuk ≥ 4, dan hitungannya seimbang.',
        'S2 is unhealthy with 0 requests served, incoming ≥ 4, and the counts balance.',
      ),
      discussion: t(
        'Dengan S2 keluar dari rotasi, kapasitas turun dari 6 menjadi 4 slot. Empat request masih muat, tetapi beban yang sama dengan 10 request akan menghasilkan lebih banyak kegagalan. Di sistem nyata, health check otomatis melakukan langkah yang Anda lakukan manual di sini, dan biasanya butuh beberapa kegagalan beruntun sebelum server dikeluarkan, sehingga beberapa pengguna sempat terkena error.',
        'With S2 out of rotation, capacity drops from 6 to 4 slots. Four requests still fit, but a load of 10 requests would produce more failures. In real systems, automatic health checks do what you did by hand here, and they usually need several failures in a row before a server is removed, so some users do hit errors first.',
      ),
    },
  ],
  quiz: [
    {
      id: 'f06-q1-conservation-t0',
      prompt: t(
        'Tiga server berkapasitas 2, antrean maksimal 2. Sepuluh request tiba bersamaan. Berapa yang langsung gagal?',
        'Three servers of capacity 2, a queue of at most 2. Ten requests arrive at once. How many fail immediately?',
      ),
      options: [
        {
          id: 'a',
          text: t('0', '0'),
          feedback: t(
            'Hanya ada 6 slot aktif dan 2 kursi antrean.',
            'There are only 6 active slots and 2 queue seats.',
          ),
        },
        {
          id: 'b',
          text: t('4', '4'),
          feedback: t(
            'Itu lupa menghitung antrean. Dua request masih bisa menunggu.',
            'That forgets the queue. Two requests can still wait.',
          ),
        },
        {
          id: 'c',
          text: t('2', '2'),
          feedback: t(
            'Benar. 10 − 6 aktif − 2 antre = 2 gagal.',
            'Correct. 10 − 6 active − 2 queued = 2 failed.',
          ),
        },
        {
          id: 'd',
          text: t('6', '6'),
          feedback: t(
            '6 adalah jumlah yang aktif, bukan yang gagal.',
            '6 is the number active, not the number failed.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Kapasitas sesaat = 3 × 2 = 6 aktif, ditambah 2 di antrean. Sisanya 10 − 8 = 2 gagal. Cek konservasi: 0 selesai + 2 antre + 6 aktif + 2 gagal = 10.',
        'Instant capacity = 3 × 2 = 6 active, plus 2 queued. The rest, 10 − 8 = 2, fail. Conservation check: 0 completed + 2 queued + 6 active + 2 failed = 10.',
      ),
    },
    {
      id: 'f06-q2-rr-unhealthy',
      prompt: t(
        'Round-robin dengan S1, S2, S3, tetapi S2 unhealthy. Ke mana 4 request pertama dikirim?',
        'Round-robin over S1, S2, S3, but S2 is unhealthy. Where do the first 4 requests go?',
      ),
      options: [
        {
          id: 'a',
          text: t('S1, S2, S3, S1', 'S1, S2, S3, S1'),
          feedback: t(
            'S2 tidak sehat, jadi tidak boleh dipilih.',
            'S2 is unhealthy, so it must not be picked.',
          ),
        },
        {
          id: 'b',
          text: t('S1, S3, S1, S3', 'S1, S3, S1, S3'),
          feedback: t(
            'Benar. S2 dilewati, giliran berlanjut di antara S1 dan S3.',
            'Correct. S2 is skipped, and the turns continue between S1 and S3.',
          ),
        },
        {
          id: 'c',
          text: t('S1, S1, S3, S3', 'S1, S1, S3, S3'),
          feedback: t(
            'Round-robin tetap bergiliran, tidak mengelompokkan.',
            'Round-robin still alternates; it does not group.',
          ),
        },
        {
          id: 'd',
          text: t('Semua gagal karena satu server mati', 'All fail because one server is down'),
          feedback: t(
            'Request hanya gagal semua bila semua server tidak sehat.',
            'Requests only all fail when every server is unhealthy.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Load balancer memilih di antara server yang sehat saja. Dengan S2 keluar dari rotasi, giliran menjadi S1, S3, S1, S3. Kapasitas totalnya turun menjadi 4 slot.',
        'The load balancer only picks among healthy servers. With S2 out of rotation, the turns become S1, S3, S1, S3. Total capacity drops to 4 slots.',
      ),
    },
    {
      id: 'f06-q3-smooth-wrr',
      prompt: t(
        'S1 berbobot 3 dan S2 berbobot 1 dengan smooth weighted round-robin. Apa urutan 4 request pertama?',
        'S1 has weight 3 and S2 weight 1 under smooth weighted round-robin. What is the order of the first 4 requests?',
      ),
      options: [
        {
          id: 'a',
          text: t('S1, S1, S1, S2', 'S1, S1, S1, S2'),
          feedback: t(
            'Itu varian blok. Smooth menyisipkan S2 lebih awal.',
            'That is the block variant. Smooth slots S2 in earlier.',
          ),
        },
        {
          id: 'b',
          text: t('S1, S2, S1, S2', 'S1, S2, S1, S2'),
          feedback: t(
            'Itu rasio 1:1, bukan 3:1.',
            'That is a 1:1 ratio, not 3:1.',
          ),
        },
        {
          id: 'c',
          text: t('S2, S1, S1, S1', 'S2, S1, S1, S1'),
          feedback: t(
            'Pada pilihan pertama S1 punya nilai berjalan tertinggi (3 > 1).',
            'On the first pick S1 has the highest running value (3 > 1).',
          ),
        },
        {
          id: 'd',
          text: t('S1, S1, S2, S1', 'S1, S1, S2, S1'),
          feedback: t(
            'Benar. Rasionya tetap 3:1 dengan sebaran lebih merata.',
            'Correct. The ratio is still 3:1 with a more even spread.',
          ),
        },
      ],
      correctOptionId: 'd',
      explanation: t(
        'Nilai berjalan (S1, S2): (3, 1) pilih S1 → (−1, 1); (2, 2) seri, pilih S1 → (−2, 2); (1, 3) pilih S2 → (1, −1); (4, 0) pilih S1. Hasilnya S1, S1, S2, S1.',
        'Running values (S1, S2): (3, 1) pick S1 → (−1, 1); (2, 2) tie, pick S1 → (−2, 2); (1, 3) pick S2 → (1, −1); (4, 0) pick S1. The result is S1, S1, S2, S1.',
      ),
    },
    {
      id: 'f06-q4-least-connections',
      prompt: t(
        'Dengan least connections, request aktif saat ini S1 = 2, S2 = 0, S3 = 1. Ke mana request berikutnya?',
        'Under least connections, the active requests are S1 = 2, S2 = 0, S3 = 1. Where does the next request go?',
      ),
      options: [
        {
          id: 'a',
          text: t('S1', 'S1'),
          feedback: t(
            'S1 justru paling sibuk.',
            'S1 is actually the busiest.',
          ),
        },
        {
          id: 'b',
          text: t('S3', 'S3'),
          feedback: t(
            'S3 punya 1 aktif, masih lebih banyak dari S2.',
            'S3 has 1 active, still more than S2.',
          ),
        },
        {
          id: 'c',
          text: t('S2', 'S2'),
          feedback: t(
            'Benar. S2 punya koneksi aktif paling sedikit.',
            'Correct. S2 has the fewest active connections.',
          ),
        },
        {
          id: 'd',
          text: t('Server berikutnya dalam giliran', 'The next server in turn'),
          feedback: t(
            'Itu round-robin. Least connections melihat beban saat ini.',
            'That is round-robin. Least connections looks at current load.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Least connections memilih server dengan request aktif paling sedikit, yaitu S2 dengan 0. Bila ada seri, simulator memilih indeks terkecil.',
        'Least connections picks the server with the fewest active requests, which is S2 with 0. On a tie, the simulator picks the lowest index.',
      ),
    },
  ],
  glossary: [
    {
      id: 'load-balancer',
      term: t('Load balancer', 'Load balancer'),
      definition: t(
        'Komponen yang membagi request masuk ke beberapa server di belakangnya.',
        'A component that spreads incoming requests across several servers behind it.',
      ),
    },
    {
      id: 'round-robin',
      term: t('Round-robin', 'Round-robin'),
      definition: t(
        'Strategi memilih server bergiliran secara berurutan.',
        'A strategy that picks servers in turn, in order.',
      ),
    },
    {
      id: 'weighted-round-robin',
      term: t('Weighted round-robin', 'Weighted round-robin'),
      definition: t(
        'Round-robin dengan bobot, sehingga server berbobot besar menerima bagian lebih banyak.',
        'Round-robin with weights, so heavier servers receive a larger share.',
      ),
    },
    {
      id: 'least-connections',
      term: t('Least connections', 'Least connections'),
      definition: t(
        'Strategi memilih server dengan request aktif paling sedikit.',
        'A strategy that picks the server with the fewest active requests.',
      ),
    },
    {
      id: 'health-check',
      term: t('Health check', 'Health check'),
      definition: t(
        'Pemeriksaan berkala apakah server sehat; server yang gagal dikeluarkan dari rotasi.',
        'A periodic check of whether a server is healthy; failing servers are taken out of rotation.',
      ),
    },
  ],
  sources: [
    {
      id: 'sre-lb-datacenter', title: 'Google SRE Book, Chapter 20: Load Balancing in the Datacenter',
      url: 'https://sre.google/sre-book/load-balancing-datacenter/', version: 'O’Reilly 2016, free online', accessedOn: ACCESSED_ON,
    },
    {
      id: 'nginx-upstream', title: 'NGINX ngx_http_upstream_module',
      url: 'https://nginx.org/en/docs/http/ngx_http_upstream_module.html', version: 'living document', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'candidates = servers where healthy and active < capacity',
    'round-robin: next candidate after cursor',
    'weighted-smooth: each c.current += c.weight; pick max current; picked.current -= totalWeight',
    'least-connections: min active (tie -> lowest index)',
    'send: no healthy server -> FAIL_503; candidate -> active; else queue if room; else FAIL_OVERLOAD',
    'tick: completed += active; active = 0; drain queue into free slots',
    'invariant: incoming == completed + queued + active + failed',
  ],
  messages,
};
