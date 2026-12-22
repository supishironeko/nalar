import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the F08 simulator may emit. The content test checks both locales for each. */
export const F08_MESSAGE_KEYS = [
  'f08.preset.idempotent.title', 'f08.preset.idempotent.desc',
  'f08.preset.breaker.title', 'f08.preset.breaker.desc',
  'f08.preset.dupBug.title', 'f08.preset.dupBug.desc',
  'f08.act.setMode', 'f08.act.setIdempotency', 'f08.act.advanceTime', 'f08.act.callCatalog', 'f08.act.callPayment',
  'f08.exp.mode', 'f08.exp.idempotencySet', 'f08.exp.timeAdvanced', 'f08.exp.catalogIsolated',
  'f08.exp.breakerFastFail', 'f08.exp.breakerOpened', 'f08.exp.paymentFailed',
  'f08.exp.idempotentOk', 'f08.exp.duplicateCharge', 'f08.exp.healthyOk',
  'f08.pred.retryCharge',
  'f08.err.limitReason',
  'f08.grade.pass', 'f08.grade.fail',
] as const;

export type F08MessageKey = (typeof F08_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const F08_MESSAGE_PARAMS: Partial<Record<F08MessageKey, readonly string[]>> = {
  'f08.exp.mode': ['mode'],
  'f08.exp.idempotencySet': ['enabled'],
  'f08.exp.timeAdvanced': ['now', 'breaker'],
  'f08.exp.breakerFastFail': ['calls'],
  'f08.exp.breakerOpened': ['failures', 'threshold'],
  'f08.exp.paymentFailed': ['failures', 'threshold'],
  'f08.exp.idempotentOk': ['charges'],
  'f08.exp.duplicateCharge': ['charges'],
  'f08.exp.healthyOk': ['charges'],
};

const messages: Record<F08MessageKey, LocalizedText> = {
  'f08.preset.idempotent.title': t('Retry aman dengan Idempotency-Key', 'Safe retries with an Idempotency-Key'),
  'f08.preset.idempotent.desc': t(
    'Order memanggil Payment. Percobaan pertama sebenarnya berhasil menagih, tetapi responsnya hilang karena timeout, jadi Order mengulang dengan Idempotency-Key k1 yang sama. Berapa tagihan yang tercipta?',
    'Order calls Payment. The first attempt actually charges, but its response is lost to a timeout, so Order retries with the same Idempotency-Key k1. How many charges are created?',
  ),
  'f08.preset.breaker.title': t('Circuit breaker', 'Circuit breaker'),
  'f08.preset.breaker.desc': t(
    'Payment sedang turun dan menjawab 503. Ambang breaker 5 kegagalan beruntun, cool-down 30 detik. Panggil Payment berulang kali dan amati kapan breaker terbuka dan berhenti memanggil Payment.',
    'Payment is down and answers 503. The breaker threshold is 5 consecutive failures, with a 30-second cool-down. Call Payment repeatedly and watch when the breaker opens and stops calling Payment.',
  ),
  'f08.preset.dupBug.title': t('Bug tagihan ganda', 'The double-charge bug'),
  'f08.preset.dupBug.desc': t(
    'Skenario timeout yang sama, tetapi Idempotency-Key dimatikan. Setiap retry diperlakukan sebagai pembayaran baru. Lihat apa yang terjadi pada jumlah tagihan, lalu perbaiki.',
    'The same timeout scenario, but the Idempotency-Key is switched off. Every retry is treated as a new payment. See what happens to the number of charges, then fix it.',
  ),
  'f08.act.setMode': t('Ganti mode Payment', 'Change the Payment mode'),
  'f08.act.setIdempotency': t('Atur Idempotency-Key', 'Set the Idempotency-Key'),
  'f08.act.advanceTime': t('Majukan waktu', 'Advance time'),
  'f08.act.callCatalog': t('Panggil Catalog', 'Call Catalog'),
  'f08.act.callPayment': t('Panggil Order → Payment', 'Call Order → Payment'),
  'f08.exp.mode': t(
    'Mode Payment sekarang {mode}. Ini kontrol simulator: healthy menjawab normal, timeout_after_charge menagih tetapi responsnya hilang, dan down_503 menolak semua panggilan.',
    'Payment mode is now {mode}. This is a simulator control: healthy answers normally, timeout_after_charge charges but loses its response, and down_503 refuses every call.',
  ),
  'f08.exp.idempotencySet': t(
    'Idempotency-Key sekarang {enabled}. Dengan kunci, Payment mengenali retry atas permintaan yang sama dan mengembalikan hasil tersimpan alih-alih menagih lagi.',
    'Idempotency-Key is now {enabled}. With a key, Payment recognises a retry of the same request and returns the stored result instead of charging again.',
  ),
  'f08.exp.timeAdvanced': t(
    'Waktu sekarang t = {now} detik dan breaker {breaker}. Setelah cool-down 30 detik, breaker yang OPEN berpindah ke HALF_OPEN dan mengizinkan satu panggilan percobaan.',
    'The time is now t = {now} seconds and the breaker is {breaker}. After the 30-second cool-down, an OPEN breaker moves to HALF_OPEN and allows one trial call.',
  ),
  'f08.exp.catalogIsolated': t(
    'Catalog menjawab normal. Catalog tidak bergantung pada Payment, jadi gangguan Payment tidak menjatuhkannya. Inilah isolasi kegagalan antarlayanan.',
    'Catalog answered normally. Catalog does not depend on Payment, so Payment’s trouble does not bring it down. This is failure isolation between services.',
  ),
  'f08.exp.breakerFastFail': t(
    'Breaker OPEN: panggilan langsung gagal cepat dan fallback dipakai, tanpa menghubungi Payment. Jumlah panggilan yang sampai ke Payment tetap {calls}. Fallback ini berlabel degraded dan tidak dihitung sebagai sukses.',
    'Breaker OPEN: the call fails fast and a fallback is used, without contacting Payment. The number of calls that reached Payment stays {calls}. This fallback is labelled degraded and does not count as a success.',
  ),
  'f08.exp.breakerOpened': t(
    'Payment gagal lagi: {failures} kegagalan beruntun, ambang {threshold}. Breaker sekarang OPEN, sehingga panggilan berikutnya gagal cepat tanpa membebani Payment yang sedang bermasalah.',
    'Payment failed again: {failures} consecutive failures, threshold {threshold}. The breaker is now OPEN, so the next calls fail fast without loading the struggling Payment service.',
  ),
  'f08.exp.paymentFailed': t(
    'Payment menjawab 503: {failures} kegagalan beruntun dari ambang {threshold}. Order memakai fallback (degraded). Breaker masih CLOSED dan terus menghitung.',
    'Payment answered 503: {failures} consecutive failures out of a threshold of {threshold}. Order used a fallback (degraded). The breaker is still CLOSED and keeps counting.',
  ),
  'f08.exp.idempotentOk': t(
    'Percobaan pertama menagih tetapi responsnya hilang; retry membawa Idempotency-Key yang sama, jadi Payment mengembalikan hasil tersimpan. Total tagihan: {charges}.',
    'The first attempt charged but its response was lost; the retry carried the same Idempotency-Key, so Payment returned the stored result. Total charges: {charges}.',
  ),
  'f08.exp.duplicateCharge': t(
    'Bug: percobaan pertama menagih tetapi responsnya hilang, lalu retry tanpa Idempotency-Key diperlakukan sebagai pembayaran baru. Total tagihan: {charges}. Pengguna tertagih dua kali untuk satu pesanan.',
    'Bug: the first attempt charged but its response was lost, then the retry without an Idempotency-Key was treated as a new payment. Total charges: {charges}. The user was charged twice for one order.',
  ),
  'f08.exp.healthyOk': t(
    'Payment sehat dan menjawab pada percobaan pertama. Penghitung kegagalan direset dan breaker CLOSED. Total tagihan: {charges}.',
    'Payment is healthy and answered on the first attempt. The failure counter is reset and the breaker is CLOSED. Total charges: {charges}.',
  ),
  'f08.pred.retryCharge': t(
    'Sebelum melihat hasilnya: percobaan pertama sudah menagih, tetapi Order tidak menerima jawaban dan mengulang. Berapa total tagihan dengan Idempotency-Key, dan berapa tanpa kunci?',
    'Before looking at the result: the first attempt has already charged, but Order got no answer and retries. How many charges in total with an Idempotency-Key, and how many without one?',
  ),
  'f08.err.limitReason': t(
    'Simulator membatasi jumlah panggilan dan langkah agar jejak (trace) setiap panggilan tetap bisa dibaca satu per satu.',
    'The simulator limits the number of calls and steps so the trace of every call can still be read one at a time.',
  ),
  'f08.grade.pass': t(
    'Berhasil. Jumlah tagihan, status breaker, dan jejak panggilan sesuai dengan yang diminta misi.',
    'Well done. The number of charges, the breaker state and the call trace match what the mission asks for.',
  ),
  'f08.grade.fail': t(
    'Belum sesuai misi. Periksa pengaturan Idempotency-Key, status breaker, dan jejak panggilan.',
    'Not what the mission asks yet. Check the Idempotency-Key setting, the breaker state and the call trace.',
  ),
};

export const F08_CONTENT: ModuleContent = {
  moduleId: 'F08',
  contentVersion: 1,
  summary: t(
    'Dalam arsitektur microservices, layanan saling memanggil lewat jaringan yang bisa lambat atau gagal. Modul ini menunjukkan mengapa retry bisa menimbulkan tagihan ganda dan bagaimana Idempotency-Key mencegahnya, bagaimana circuit breaker berhenti memanggil layanan yang sedang sakit, mengapa fallback bukan sukses normal, dan bagaimana layanan yang tidak bergantung tetap berjalan.',
    'In a microservices architecture, services call each other over a network that can be slow or fail. This module shows why retries can cause double charges and how an Idempotency-Key prevents them, how a circuit breaker stops calling a sick service, why a fallback is not a normal success, and how independent services keep running.',
  ),
  objectives: [
    t(
      'Menjelaskan mengapa retry setelah timeout bisa menagih dua kali, dan bagaimana Idempotency-Key membuat retry aman.',
      'Explain why a retry after a timeout can charge twice, and how an Idempotency-Key makes the retry safe.',
    ),
    t(
      'Menelusuri status circuit breaker CLOSED → OPEN → HALF_OPEN → CLOSED atau OPEN, dengan ambang 5 kegagalan dan cool-down 30 detik.',
      'Trace the circuit breaker states CLOSED → OPEN → HALF_OPEN → CLOSED or OPEN, with a threshold of 5 failures and a 30-second cool-down.',
    ),
    t(
      'Membedakan fallback (degraded) dari sukses normal dan menjelaskan isolasi kegagalan antarlayanan.',
      'Tell a fallback (degraded) apart from a normal success and explain failure isolation between services.',
    ),
  ],
  analogy: {
    text: t(
      'Bayangkan membayar UKT lewat transfer bank, lalu aplikasinya macet sebelum menampilkan bukti. Anda tidak tahu apakah uangnya sudah terkirim. Bila Anda transfer lagi tanpa nomor referensi, uang bisa terpotong dua kali. Bila setiap transfer membawa nomor tagihan yang sama, bank bisa berkata "tagihan ini sudah dibayar" dan tidak memotong lagi. Itulah Idempotency-Key. Bila bank sedang gangguan, lebih baik berhenti mencoba sebentar daripada terus mengirim ulang: itulah circuit breaker.',
      'Picture paying tuition by bank transfer, and the app freezes before showing the receipt. You do not know whether the money went through. If you transfer again without a reference number, you may be charged twice. If every transfer carries the same bill number, the bank can say "this bill is already paid" and not charge again. That is an Idempotency-Key. If the bank is having an outage, it is better to stop trying for a while than to keep resending: that is a circuit breaker.',
    ),
    limits: t(
      'Analogi ini tidak sempurna. Manusia bisa menelepon bank untuk mengecek status, sedangkan layanan hanya tahu yang ada di respons dan jejaknya. Bank nyata juga punya proses pengembalian dana, sementara di simulator tagihan ganda tetap tercatat. Waktu di simulator hanya bergerak saat dimajukan, satu percobaan half-open langsung menentukan status, dan Idempotency-Key masih berupa draft IETF, bukan RFC; setiap penyedia pembayaran bisa menerapkannya sedikit berbeda.',
      'This analogy is not perfect. A person can phone the bank to check a status, while a service only knows what is in the response and its trace. Real banks also have refund processes, whereas in the simulator a double charge stays on record. Time in the simulator only moves when advanced, a single half-open trial decides the state immediately, and the Idempotency-Key is still an IETF draft, not an RFC; each payment provider may implement it slightly differently.',
    ),
  },
  example: t(
    'Order memanggil POST /payments dengan Idempotency-Key: k1. Percobaan 1 menagih tetapi responsnya hilang karena timeout. Retry dengan k1 yang sama mengembalikan hasil tersimpan: total tagihan 1. Tanpa kunci: total tagihan 2. Circuit breaker dengan ambang 5: kegagalan 503 ke-1 sampai ke-4 tetap CLOSED, kegagalan ke-5 membuat OPEN. Panggilan berikutnya gagal cepat tanpa menghubungi Payment dan memakai fallback berlabel degraded. Setelah 30 detik breaker menjadi HALF_OPEN; satu panggilan percobaan yang sukses menutupnya (CLOSED), yang gagal membukanya lagi (OPEN). Catalog tetap menjawab normal selama Payment turun.',
    'Order calls POST /payments with Idempotency-Key: k1. Attempt 1 charges but its response is lost to a timeout. A retry with the same k1 returns the stored result: 1 charge in total. Without a key: 2 charges in total. Circuit breaker with threshold 5: 503 failures 1 to 4 leave it CLOSED, the 5th failure makes it OPEN. The next calls fail fast without contacting Payment and use a fallback labelled degraded. After 30 seconds the breaker becomes HALF_OPEN; one successful trial call closes it (CLOSED), a failed one opens it again (OPEN). Catalog keeps answering normally while Payment is down.',
  ),
  modelLimits: [
    t(
      'Skenario timeout selalu sama: percobaan 1 menagih lalu timeout, dan retry pertama berhasil (2 percobaan, di bawah batas 3). Tidak ada backoff atau jitter yang dihitung, dan tidak ada jaringan sungguhan.',
      'The timeout scenario is always the same: attempt 1 charges then times out, and the first retry succeeds (2 attempts, under the limit of 3). No backoff or jitter is computed, and there is no real network.',
    ),
    t(
      'Retry hanya dimodelkan untuk timeout. Di sistem nyata, kesalahan klien seperti 400 atau 422 tidak boleh di-retry karena hasilnya akan sama; retry hanya untuk timeout, 503, atau 429 sesuai kebijakan.',
      'Retries are only modelled for timeouts. In real systems, client errors such as 400 or 422 must not be retried because the result would be the same; retries are only for timeouts, 503 or 429, according to policy.',
    ),
    t(
      'Idempotency-Key mengikuti draft IETF draft-ietf-httpapi-idempotency-key-header (versi -09), yang belum menjadi RFC. Penyimpanan kunci di simulator tidak pernah kedaluwarsa, sedangkan penyedia nyata menyimpannya untuk jangka waktu tertentu.',
      'The Idempotency-Key follows the IETF draft draft-ietf-httpapi-idempotency-key-header (version -09), which is not yet an RFC. Stored keys never expire in the simulator, while real providers keep them for a limited time.',
    ),
    t(
      'Breaker menghitung kegagalan beruntun saja, bukan persentase dalam jendela waktu, dan half-open mengizinkan tepat satu panggilan percobaan.',
      'The breaker only counts consecutive failures, not a percentage over a time window, and half-open allows exactly one trial call.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'idempotent-retry',
      title: t('Demo terpandu: satu pesanan, satu tagihan', 'Guided demo: one order, one charge'),
      body: t(
        'Preset melakukan satu panggilan Order → Payment dengan Idempotency-Key k1. Sebelum melihat hasilnya, tebak jumlah tagihannya.\n\nYang terjadi di jejak (trace):\n1. Percobaan 1: Payment menagih, tetapi respons tidak sampai ke Order karena timeout. Order tidak tahu tagihan sudah dibuat.\n2. Retry: Order mengirim ulang dengan k1 yang sama. Payment melihat k1 sudah diproses dan mengembalikan hasil tersimpan.\n\nTotal tagihan: 1. Span Payment menunjukkan 2 percobaan.\n\nKuncinya: kunci harus dibuat sekali per operasi bisnis (misalnya per pesanan) dan dipakai ulang pada setiap retry. Membuat kunci baru di setiap retry sama saja dengan tidak memakai kunci.',
        'The preset makes one Order → Payment call with Idempotency-Key k1. Before looking at the result, guess the number of charges.\n\nWhat happens in the trace:\n1. Attempt 1: Payment charges, but the response never reaches Order because of a timeout. Order does not know a charge was made.\n2. Retry: Order resends with the same k1. Payment sees k1 was already processed and returns the stored result.\n\nTotal charges: 1. The Payment span shows 2 attempts.\n\nThe key point: the key must be created once per business operation (for example per order) and reused on every retry. Creating a new key on each retry is the same as using no key.',
      ),
    },
    {
      id: 'duplicate-charge',
      presetId: 'duplicate-charge-bug',
      title: t('Tanpa kunci: tagihan ganda', 'Without a key: a double charge'),
      body: t(
        'Preset ini memakai skenario yang sama, tetapi Idempotency-Key dimatikan. Panggil Payment sekali.\n\nPercobaan 1 menagih lalu timeout. Retry tanpa kunci dianggap pembayaran baru, jadi Payment menagih lagi. Total tagihan: 2.\n\nMengapa tidak berhenti mengulang saja? Karena timeout tidak memberi tahu apakah permintaan gagal atau berhasil. Tanpa retry, pesanan yang sebenarnya gagal tidak akan pernah dibayar. Retry diperlukan, jadi retry harus dibuat aman.\n\nPOST tidak idempoten menurut RFC 9110. Idempotency-Key adalah cara menambahkan sifat idempoten pada operasi POST tertentu, seperti pembayaran.\n\nPerbaiki dengan menyalakan Idempotency-Key, lalu panggil lagi dan bandingkan jumlah tagihannya.',
        'This preset uses the same scenario, but the Idempotency-Key is switched off. Call Payment once.\n\nAttempt 1 charges, then times out. The retry without a key counts as a new payment, so Payment charges again. Total charges: 2.\n\nWhy not just stop retrying? Because a timeout does not say whether the request failed or succeeded. Without retries, an order that really failed would never get paid. Retries are needed, so retries must be made safe.\n\nPOST is not idempotent under RFC 9110. An Idempotency-Key is a way to add idempotency to specific POST operations, such as payments.\n\nFix it by switching the Idempotency-Key on, then call again and compare the number of charges.',
      ),
    },
    {
      id: 'circuit-breaker-states',
      presetId: 'circuit-breaker',
      title: t('Tiga status circuit breaker', 'The three circuit breaker states'),
      body: t(
        'Payment sedang menjawab 503. Panggil Payment berkali-kali:\n\n- CLOSED: panggilan diteruskan ke Payment. Setiap kegagalan menambah hitungan. Pada kegagalan ke-5 (ambang), breaker berpindah ke OPEN.\n- OPEN: panggilan langsung gagal cepat tanpa menghubungi Payment. Hitungan panggilan ke Payment tidak bertambah. Payment yang sedang sakit tidak dibebani lagi.\n- HALF_OPEN: setelah cool-down 30 detik (majukan waktu), satu panggilan percobaan diizinkan. Bila sukses, breaker CLOSED dan hitungan direset. Bila gagal, breaker kembali OPEN.\n\nCoba keduanya: majukan waktu 30 detik dan panggil sekali dalam mode down_503 (kembali OPEN), lalu majukan lagi 30 detik, ganti mode ke healthy, dan panggil (CLOSED).\n\nTanpa breaker, setiap pengguna menunggu timeout penuh, dan layanan yang hampir pulih terus dibanjiri permintaan.',
        'Payment is answering 503. Call Payment several times:\n\n- CLOSED: calls go through to Payment. Each failure adds to the count. On the 5th failure (the threshold), the breaker moves to OPEN.\n- OPEN: calls fail fast without contacting Payment. The count of calls reaching Payment stops growing. The sick Payment service is no longer loaded.\n- HALF_OPEN: after the 30-second cool-down (advance time), one trial call is allowed. If it succeeds, the breaker goes CLOSED and the count resets. If it fails, the breaker goes back to OPEN.\n\nTry both: advance time by 30 seconds and call once in down_503 mode (back to OPEN), then advance another 30 seconds, switch the mode to healthy, and call (CLOSED).\n\nWithout a breaker, every user waits for a full timeout, and a service that is nearly recovered keeps getting flooded with requests.',
      ),
    },
    {
      id: 'fallback-isolation',
      presetId: 'circuit-breaker',
      title: t('Fallback bukan sukses, dan isolasi layanan', 'A fallback is not a success, and service isolation'),
      body: t(
        'Saat Payment gagal atau breaker OPEN, Order memakai fallback, misalnya "pembayaran sedang diproses, cek lagi nanti". Fallback menjaga pengalaman pengguna, tetapi bukan pembayaran yang berhasil.\n\nDi simulator, fallback dihitung di fallbackCount dan span-nya berlabel fallback_degraded, sedangkan normalSuccessCount tidak bertambah. Bila fallback dihitung sebagai sukses, dasbor akan menunjukkan "100% sukses" padahal tidak ada satu pun pembayaran yang masuk.\n\nSekarang panggil Catalog. Catalog menjawab normal walau Payment turun, karena Catalog tidak bergantung pada Payment. Inilah salah satu manfaat memecah sistem menjadi layanan: kegagalan satu layanan tidak otomatis menjatuhkan semuanya, asalkan ketergantungannya dijaga.',
        'When Payment fails or the breaker is OPEN, Order uses a fallback, for example "payment is processing, check back later". A fallback protects the user experience, but it is not a successful payment.\n\nIn the simulator, fallbacks are counted in fallbackCount and their span is labelled fallback_degraded, while normalSuccessCount does not grow. If fallbacks were counted as successes, the dashboard would show "100% success" while not a single payment went through.\n\nNow call Catalog. Catalog answers normally even though Payment is down, because Catalog does not depend on Payment. This is one benefit of splitting a system into services: one service’s failure does not automatically bring everything down, as long as dependencies are kept in check.',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'new-key-per-retry',
      mistake: t(
        'Membuat Idempotency-Key baru di setiap percobaan ulang.',
        'Generating a new Idempotency-Key on every retry.',
      ),
      why: t(
        'Kunci terasa seperti ID unik untuk setiap request HTTP.',
        'The key feels like a unique ID for each HTTP request.',
      ),
      fix: t(
        'Buat kunci sekali per operasi bisnis (misalnya per pesanan), simpan, dan pakai ulang di semua retry operasi itu.',
        'Create the key once per business operation (for example per order), store it, and reuse it on every retry of that operation.',
      ),
    },
    {
      id: 'retry-client-errors',
      mistake: t(
        'Mengulang request yang dijawab 400 atau 422.',
        'Retrying a request that was answered with 400 or 422.',
      ),
      why: t(
        'Retry terasa sebagai obat untuk semua kegagalan.',
        'Retrying feels like a cure for every failure.',
      ),
      fix: t(
        'Kesalahan klien akan berulang dengan hasil sama. Retry hanya untuk timeout, 503, atau 429 sesuai kebijakan, dengan batas percobaan dan backoff.',
        'A client error will repeat with the same result. Retry only on timeouts, 503 or 429 according to policy, with an attempt limit and backoff.',
      ),
    },
    {
      id: 'fallback-as-success',
      mistake: t(
        'Menghitung respons fallback sebagai sukses di metrik.',
        'Counting fallback responses as successes in the metrics.',
      ),
      why: t(
        'Pengguna memang menerima jawaban, jadi terasa berhasil.',
        'The user did get an answer, so it feels like a success.',
      ),
      fix: t(
        'Catat fallback terpisah dengan label degraded. Sukses normal hanya bila layanan tujuan benar-benar memproses permintaan.',
        'Record fallbacks separately with a degraded label. A normal success only counts when the target service really processed the request.',
      ),
    },
  ],
  challenges: [
    {
      id: 'f08-ch-breaker-open',
      kind: 'concept',
      difficulty: 'beginner',
      presetId: 'circuit-breaker',
      title: t('Buka breaker dan gagal cepat', 'Open the breaker and fail fast'),
      scenario: t(
        'Layanan pembayaran kampus sedang turun saat ribuan mahasiswa membayar UKT. Setiap panggilan yang menunggu timeout membuat antrean makin panjang.',
        'The campus payment service is down while thousands of students pay tuition. Every call that waits for a timeout makes the queue longer.',
      ),
      prediction: t(
        'Dengan ambang 5, pada panggilan ke berapa breaker terbuka? Setelah terbuka, apakah panggilan berikutnya masih menambah hitungan panggilan ke Payment?',
        'With a threshold of 5, on which call does the breaker open? Once open, does the next call still add to the count of calls reaching Payment?',
      ),
      mission: t(
        'Buat breaker OPEN dan hasilkan minimal satu panggilan gagal cepat dengan fallback degraded, tanpa satu pun sukses normal.',
        'Get the breaker OPEN and produce at least one fast-failed call with a degraded fallback, with no normal success at all.',
      ),
      hints: [
        t(
          'Breaker hanya terbuka setelah kegagalan beruntun mencapai ambang.',
          'The breaker only opens once consecutive failures reach the threshold.',
        ),
        t(
          'Jangan ganti mode Payment ke healthy; satu sukses normal akan mereset hitungan dan menggagalkan misi.',
          'Do not switch Payment to healthy; one normal success resets the count and fails the mission.',
        ),
        t(
          'Panggil Payment 5 kali (breaker OPEN pada panggilan ke-5), lalu sekali lagi untuk melihat gagal cepat.',
          'Call Payment 5 times (the breaker opens on the 5th), then once more to see the fast fail.',
        ),
      ],
      acceptance: t(
        'Breaker OPEN, ada span fallback_degraded, dan jumlah sukses normal 0.',
        'The breaker is OPEN, there is a fallback_degraded span, and the normal success count is 0.',
      ),
      discussion: t(
        'Jawaban prediksi: breaker terbuka pada panggilan ke-5, dan panggilan ke-6 tidak menambah hitungan panggilan ke Payment. Gagal cepat memberi jawaban segera kepada pengguna dan memberi Payment waktu pulih. Fallback yang muncul berlabel degraded: pengguna diberi tahu pembayaran belum diproses, dan metrik tidak mencatatnya sebagai sukses. Setelah 30 detik, satu panggilan percobaan menentukan apakah breaker menutup atau terbuka lagi.',
        'Prediction answer: the breaker opens on the 5th call, and the 6th call does not add to the count of calls reaching Payment. Failing fast gives users an immediate answer and gives Payment time to recover. The fallback that appears is labelled degraded: users are told the payment has not been processed, and the metrics do not record it as a success. After 30 seconds, a single trial call decides whether the breaker closes or opens again.',
      ),
    },
    {
      id: 'f08-ch-idempotency',
      kind: 'application',
      difficulty: 'intermediate',
      presetId: 'duplicate-charge-bug',
      title: t('Perbaiki bug tagihan ganda', 'Fix the double-charge bug'),
      scenario: t(
        'Beberapa mahasiswa melapor tertagih dua kali setelah aplikasi sempat macet saat membayar. Log menunjukkan retry setelah timeout.',
        'Several students report being charged twice after the app froze while paying. The logs show retries after timeouts.',
      ),
      mission: t(
        'Pada preset bug ini, pastikan satu pembayaran yang mengalami timeout dan retry (2 percobaan) hanya menghasilkan tepat 1 tagihan.',
        'In this bug preset, make sure one payment that goes through a timeout and a retry (2 attempts) produces exactly 1 charge.',
      ),
      hints: [
        t(
          'Masalahnya bukan retry itu sendiri, melainkan Payment tidak bisa mengenali retry.',
          'The problem is not the retry itself, but that Payment cannot recognise a retry.',
        ),
        t(
          'Ubah pengaturan sebelum memanggil Payment; panggilan yang sudah menagih dua kali tidak bisa dibatalkan.',
          'Change the setting before calling Payment; a call that has already charged twice cannot be undone.',
        ),
        t(
          'Nyalakan Idempotency-Key, lalu panggil Payment sekali. Jejak menunjukkan 2 percobaan dan total tagihan 1.',
          'Switch the Idempotency-Key on, then call Payment once. The trace shows 2 attempts and 1 charge in total.',
        ),
      ],
      acceptance: t(
        'Idempotency-Key menyala, total tagihan tepat 1, dan ada span Payment dengan 2 percobaan.',
        'The Idempotency-Key is on, there is exactly 1 charge in total, and there is a Payment span with 2 attempts.',
      ),
      discussion: t(
        'Dengan kunci yang sama di setiap percobaan, Payment bisa berkata "permintaan ini sudah saya proses" dan mengembalikan hasil lama. Retry tetap boleh, dan memang perlu, karena timeout tidak menjelaskan apakah permintaan berhasil. Ingat bahwa header Idempotency-Key masih draft IETF; banyak penyedia pembayaran memakainya dengan aturan masing-masing, misalnya berapa lama kunci disimpan.',
        'With the same key on every attempt, Payment can say "I have already processed this request" and return the old result. Retrying is still allowed, and needed, because a timeout does not say whether the request succeeded. Remember that the Idempotency-Key header is still an IETF draft; many payment providers use it with their own rules, for example how long keys are kept.',
      ),
    },
  ],
  quiz: [
    {
      id: 'f08-q1-charges-with-key',
      prompt: t(
        'Percobaan pertama ke Payment berhasil menagih tetapi responsnya timeout. Order mengulang dengan Idempotency-Key yang sama. Berapa total tagihan?',
        'The first attempt to Payment charges successfully but its response times out. Order retries with the same Idempotency-Key. How many charges in total?',
      ),
      options: [
        {
          id: 'a',
          text: t('1', '1'),
          feedback: t(
            'Benar. Retry dengan kunci yang sama mengembalikan hasil tersimpan.',
            'Correct. A retry with the same key returns the stored result.',
          ),
        },
        {
          id: 'b',
          text: t('2', '2'),
          feedback: t(
            'Itu yang terjadi tanpa kunci, atau dengan kunci baru di setiap retry.',
            'That happens without a key, or with a new key on every retry.',
          ),
        },
        {
          id: 'c',
          text: t('0', '0'),
          feedback: t(
            'Percobaan pertama memang sudah menagih; hanya responsnya yang hilang.',
            'The first attempt really did charge; only its response was lost.',
          ),
        },
        {
          id: 'd',
          text: t('3', '3'),
          feedback: t(
            'Hanya ada 2 percobaan di skenario ini, dan kunci mencegah tagihan kedua.',
            'There are only 2 attempts in this scenario, and the key prevents a second charge.',
          ),
        },
      ],
      correctOptionId: 'a',
      explanation: t(
        'Payment mencatat kunci yang sudah diproses. Saat retry datang dengan kunci yang sama, Payment tidak menagih lagi dan mengembalikan hasil sebelumnya. Tanpa kunci, retry dianggap permintaan baru dan total tagihan menjadi 2.',
        'Payment records the keys it has processed. When a retry arrives with the same key, Payment does not charge again and returns the earlier result. Without a key, the retry counts as a new request and the total becomes 2.',
      ),
    },
    {
      id: 'f08-q2-breaker-open-calls',
      prompt: t(
        'Breaker sudah OPEN. Order memanggil Payment tiga kali lagi. Apa yang terjadi pada jumlah panggilan yang sampai ke Payment?',
        'The breaker is already OPEN. Order calls Payment three more times. What happens to the number of calls that reach Payment?',
      ),
      options: [
        {
          id: 'a',
          text: t('Bertambah 3', 'It grows by 3'),
          feedback: t(
            'Breaker yang OPEN justru mencegah panggilan sampai ke Payment.',
            'An OPEN breaker actually stops calls from reaching Payment.',
          ),
        },
        {
          id: 'b',
          text: t('Bertambah 1, untuk percobaan', 'It grows by 1, for a trial'),
          feedback: t(
            'Percobaan hanya diizinkan di HALF_OPEN, setelah cool-down.',
            'A trial is only allowed in HALF_OPEN, after the cool-down.',
          ),
        },
        {
          id: 'c',
          text: t('Tidak berubah; ketiganya gagal cepat dengan fallback', 'It stays the same; all three fail fast with a fallback'),
          feedback: t(
            'Benar. Payment tidak dihubungi sama sekali.',
            'Correct. Payment is not contacted at all.',
          ),
        },
        {
          id: 'd',
          text: t('Direset ke 0', 'It resets to 0'),
          feedback: t(
            'Hitungan panggilan tidak direset; ia hanya berhenti bertambah.',
            'The call count is not reset; it just stops growing.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Dalam status OPEN, breaker langsung gagal cepat dan memakai fallback berlabel degraded. Payment tidak dihubungi, jadi beban ke layanan yang sedang sakit berhenti. Setelah 30 detik breaker menjadi HALF_OPEN dan mengizinkan satu percobaan.',
        'In the OPEN state, the breaker fails fast and uses a fallback labelled degraded. Payment is not contacted, so the load on the sick service stops. After 30 seconds the breaker becomes HALF_OPEN and allows one trial.',
      ),
    },
    {
      id: 'f08-q3-fallback-metric',
      prompt: t(
        'Selama Payment turun, 100 pesanan dijawab dengan fallback "pembayaran sedang diproses". Bagaimana seharusnya ini tercatat di metrik?',
        'While Payment is down, 100 orders get the fallback "payment is processing". How should this be recorded in the metrics?',
      ),
      options: [
        {
          id: 'a',
          text: t('100 sukses, karena pengguna menerima jawaban', '100 successes, because users got an answer'),
          feedback: t(
            'Tidak ada pembayaran yang benar-benar diproses. Ini menyembunyikan gangguan.',
            'No payment was actually processed. This hides the outage.',
          ),
        },
        {
          id: 'b',
          text: t('100 fallback berlabel degraded, 0 sukses normal', '100 fallbacks labelled degraded, 0 normal successes'),
          feedback: t(
            'Benar. Fallback dicatat terpisah dari sukses.',
            'Correct. Fallbacks are recorded separately from successes.',
          ),
        },
        {
          id: 'c',
          text: t('Tidak perlu dicatat karena bukan error', 'Nothing needs recording because it is not an error'),
          feedback: t(
            'Fallback harus terlihat di metrik agar tim tahu ada layanan yang turun.',
            'Fallbacks must show in the metrics so the team knows a service is down.',
          ),
        },
        {
          id: 'd',
          text: t('50 sukses dan 50 gagal, dibagi rata', '50 successes and 50 failures, split evenly'),
          feedback: t(
            'Tidak ada dasar untuk membagi rata; semuanya fallback.',
            'There is no basis for an even split; every one is a fallback.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Fallback menjaga pengalaman pengguna, tetapi tidak berarti layanan tujuan berhasil. Mencatatnya sebagai degraded menjaga metrik tetap jujur dan memicu peringatan yang tepat.',
        'A fallback protects the user experience, but it does not mean the target service succeeded. Recording it as degraded keeps the metrics honest and triggers the right alerts.',
      ),
    },
    {
      id: 'f08-q4-idempotency-key-status',
      prompt: t(
        'Apa status header Idempotency-Key di IETF saat modul ini ditulis?',
        'What is the status of the Idempotency-Key header at the IETF as this module was written?',
      ),
      options: [
        {
          id: 'a',
          text: t('Standar resmi di RFC 9110', 'An official standard in RFC 9110'),
          feedback: t(
            'RFC 9110 mendefinisikan metode idempoten, tetapi tidak header ini.',
            'RFC 9110 defines idempotent methods, but not this header.',
          ),
        },
        {
          id: 'b',
          text: t('Fitur bawaan semua browser', 'A built-in feature of every browser'),
          feedback: t(
            'Header ini dipakai antarlayanan atau oleh klien API, bukan fitur bawaan browser.',
            'The header is used between services or by API clients; it is not a built-in browser feature.',
          ),
        },
        {
          id: 'c',
          text: t('Masih Internet-Draft, belum RFC', 'Still an Internet-Draft, not yet an RFC'),
          feedback: t(
            'Benar. Versinya -09 dan masih draft aktif.',
            'Correct. It is at version -09 and still an active draft.',
          ),
        },
        {
          id: 'd',
          text: t('Sudah dibatalkan dan dilarang dipakai', 'Withdrawn and forbidden to use'),
          feedback: t(
            'Draft ini aktif dan banyak dipakai dalam praktik.',
            'The draft is active and widely used in practice.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'draft-ietf-httpapi-idempotency-key-header masih Internet-Draft aktif (versi -09), jadi belum boleh disebut standar RFC. Banyak penyedia API memakai ide yang sama dengan aturan masing-masing.',
        'draft-ietf-httpapi-idempotency-key-header is still an active Internet-Draft (version -09), so it must not be called an RFC standard. Many API providers use the same idea with their own rules.',
      ),
    },
  ],
  glossary: [
    {
      id: 'idempotency-key',
      term: t('Idempotency-Key', 'Idempotency-Key'),
      definition: t(
        'Header berisi kunci unik per operasi agar server mengenali retry dan tidak memprosesnya dua kali (draft IETF).',
        'A header holding a unique key per operation so the server recognises retries and does not process them twice (IETF draft).',
      ),
    },
    {
      id: 'circuit-breaker',
      term: t('Circuit breaker', 'Circuit breaker'),
      definition: t(
        'Pola yang berhenti memanggil layanan setelah terlalu banyak kegagalan, lalu mencoba lagi setelah cool-down.',
        'A pattern that stops calling a service after too many failures, then tries again after a cool-down.',
      ),
    },
    {
      id: 'half-open',
      term: t('Half-open', 'Half-open'),
      definition: t(
        'Status breaker setelah cool-down yang mengizinkan satu panggilan percobaan untuk menentukan CLOSED atau OPEN.',
        'The breaker state after the cool-down that allows one trial call to decide between CLOSED and OPEN.',
      ),
    },
    {
      id: 'fallback',
      term: t('Fallback', 'Fallback'),
      definition: t(
        'Jawaban pengganti saat layanan tujuan gagal; dicatat sebagai degraded, bukan sukses.',
        'A substitute answer when the target service fails; recorded as degraded, not as a success.',
      ),
    },
    {
      id: 'trace-span',
      term: t('Span', 'Span'),
      definition: t(
        'Satu bagian dari jejak terdistribusi yang mencatat satu panggilan layanan beserta hasil dan jumlah percobaannya.',
        'One part of a distributed trace recording a single service call with its outcome and number of attempts.',
      ),
    },
  ],
  sources: [
    {
      id: 'fowler-circuit-breaker', title: 'Fowler, M. CircuitBreaker',
      url: 'https://martinfowler.com/bliki/CircuitBreaker.html', version: 'bliki article', accessedOn: ACCESSED_ON,
    },
    {
      id: 'ietf-idempotency-key', title: 'IETF draft-ietf-httpapi-idempotency-key-header (Internet-Draft, not an RFC)',
      url: 'https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/', version: 'draft -09', accessedOn: ACCESSED_ON,
    },
    {
      id: 'aws-retries-idempotent', title: 'AWS Builders’ Library: Making retries safe with idempotent APIs',
      url: 'https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/', version: 'living document', accessedOn: ACCESSED_ON,
    },
    {
      id: 'sre-cascading-failures', title: 'Google SRE Book, Chapter 22: Addressing Cascading Failures',
      url: 'https://sre.google/sre-book/addressing-cascading-failures/', version: 'O’Reilly 2016, free online', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'callPayment(key):',
    '  if breaker == OPEN: fallbackCount++; span fallback_degraded; return   // Payment not called',
    '  if mode == down_503: failures++; fallbackCount++',
    '    if breaker == HALF_OPEN or failures >= 5: breaker = OPEN; openedAt = now',
    '  if mode == timeout_after_charge: attempts = 2',
    '    charges += useKey ? (key seen ? 0 : 1) : 2',
    '  on success: normalSuccess++; failures = 0; breaker = CLOSED',
    'advanceTime: if breaker == OPEN and now - openedAt >= 30: breaker = HALF_OPEN',
  ],
  messages,
};
