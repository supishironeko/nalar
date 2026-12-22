import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the C03 simulator may emit. The content test checks both locales for each. */
export const C03_MESSAGE_KEYS = [
  'c03.preset.normalHandshake.title', 'c03.preset.normalHandshake.desc',
  'c03.preset.synAckLoss.title', 'c03.preset.synAckLoss.desc',
  'c03.preset.synLoss.title', 'c03.preset.synLoss.desc',
  'c03.act.step', 'c03.act.dropNext', 'c03.act.timeout',
  'c03.exp.syn', 'c03.exp.synAck', 'c03.exp.ack', 'c03.exp.dropped', 'c03.exp.timeout',
  'c03.pred.expectedAck',
  'c03.err.alreadyEstablished', 'c03.err.limitReason',
  'c03.grade.pass', 'c03.grade.fail',
] as const;

export type C03MessageKey = (typeof C03_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const C03_MESSAGE_PARAMS: Partial<Record<C03MessageKey, readonly string[]>> = {
  'c03.exp.syn': ['seq'],
  'c03.exp.synAck': ['seq', 'ack'],
  'c03.exp.ack': ['seq', 'ack'],
  'c03.exp.dropped': ['packet'],
  'c03.exp.timeout': ['packet'],
};

const messages: Record<C03MessageKey, LocalizedText> = {
  'c03.preset.normalHandshake.title': t('Handshake normal', 'Normal handshake'),
  'c03.preset.normalHandshake.desc': t(
    'Klien (ISN 100) membuka koneksi ke server (ISN 300) yang sedang LISTEN. Tidak ada paket yang hilang. Ikuti SYN, SYN-ACK, dan ACK satu per satu beserta perubahan status kedua sisi.',
    'The client (ISN 100) opens a connection to a server (ISN 300) that is LISTENing. No packet is lost. Follow SYN, SYN-ACK and ACK one at a time, along with the state changes on both sides.',
  ),
  'c03.preset.synAckLoss.title': t('SYN-ACK hilang', 'SYN-ACK lost'),
  'c03.preset.synAckLoss.desc': t(
    'SYN sampai ke server, tetapi balasan SYN-ACK hilang di jaringan. Server berada di SYN-RECEIVED, klien masih SYN-SENT. Pulihkan koneksi lewat timeout dan retransmisi.',
    'The SYN reaches the server, but the SYN-ACK reply is lost in the network. The server is in SYN-RECEIVED, the client is still in SYN-SENT. Recover the connection through timeout and retransmission.',
  ),
  'c03.preset.synLoss.title': t('SYN hilang', 'SYN lost'),
  'c03.preset.synLoss.desc': t(
    'SYN pertama dari klien hilang sebelum sampai ke server. Server tidak tahu apa-apa dan tetap LISTEN. Hanya timer klien yang bisa memulihkan keadaan ini.',
    'The client’s first SYN is lost before reaching the server. The server knows nothing and stays in LISTEN. Only the client’s timer can recover from this.',
  ),
  'c03.act.step': t('Kirim langkah berikutnya', 'Send next step'),
  'c03.act.dropNext': t('Hilangkan paket berikutnya', 'Drop next packet'),
  'c03.act.timeout': t('Biarkan timer habis', 'Let the timer expire'),
  'c03.exp.syn': t(
    'Klien mengirim SYN dengan seq = {seq} dan masuk status SYN-SENT. SYN memakai satu nomor urut walau tidak membawa data.',
    'The client sends SYN with seq = {seq} and enters SYN-SENT. SYN consumes one sequence number even though it carries no data.',
  ),
  'c03.exp.synAck': t(
    'Server membalas SYN-ACK dengan seq = {seq} (ISN server) dan ack = {ack}, yaitu nomor urut berikutnya yang ia harapkan dari klien. Server berada di SYN-RECEIVED.',
    'The server replies with SYN-ACK, seq = {seq} (the server’s ISN) and ack = {ack}, the next sequence number it expects from the client. The server is in SYN-RECEIVED.',
  ),
  'c03.exp.ack': t(
    'Klien mengirim ACK dengan seq = {seq} dan ack = {ack}. Setelah ACK ini diterima, kedua sisi ESTABLISHED. ACK tanpa data tidak memakai nomor urut.',
    'The client sends ACK with seq = {seq} and ack = {ack}. Once this ACK arrives, both sides are ESTABLISHED. An ACK without data consumes no sequence number.',
  ),
  'c03.exp.dropped': t(
    'Paket {packet} hilang di jaringan. Penerima tidak tahu paket itu pernah dikirim, jadi statusnya tidak berubah. Pengirim baru menyadarinya saat timer habis.',
    'The {packet} packet is lost in the network. The receiver does not know it was ever sent, so its state does not change. The sender only notices when its timer expires.',
  ),
  'c03.exp.timeout': t(
    'Timer retransmisi habis. {packet} dikirim ulang dengan nomor urut dan ack yang sama seperti sebelumnya; tidak ada nomor baru yang dipakai.',
    'The retransmission timer expired. {packet} is sent again with the same sequence and acknowledgment numbers as before; no new number is used.',
  ),
  'c03.pred.expectedAck': t(
    'Sebelum melangkah: nilai ack berapa yang akan dibawa balasan berikutnya? Ingat bahwa ack berarti "nomor urut berikutnya yang saya harapkan".',
    'Before stepping: which ack value will the next reply carry? Remember that ack means "the next sequence number I expect".',
  ),
  'c03.err.alreadyEstablished': t(
    'Koneksi sudah ESTABLISHED di kedua sisi, jadi handshake tidak perlu dan tidak bisa diulang. Muat ulang preset untuk mencoba lagi.',
    'The connection is already ESTABLISHED on both sides, so the handshake is not needed and cannot be repeated. Reload the preset to try again.',
  ),
  'c03.err.limitReason': t(
    'Jumlah langkah dan retransmisi dibatasi agar diagram urutan tetap terbaca. TCP nyata mencoba ulang beberapa kali dengan jeda yang makin panjang sebelum menyerah.',
    'The number of steps and retransmissions is capped so the sequence diagram stays readable. Real TCP retries several times with growing delays before giving up.',
  ),
  'c03.grade.pass': t(
    'Berhasil. Kedua sisi ESTABLISHED dan setiap nomor seq dan ack sesuai aturan, termasuk pada paket yang dikirim ulang.',
    'Well done. Both sides are ESTABLISHED and every seq and ack number follows the rules, including on retransmitted packets.',
  ),
  'c03.grade.fail': t(
    'Koneksi belum terbentuk sesuai misi. Periksa status kedua sisi dan nomor seq/ack di setiap panah, lalu coba lagi dari preset.',
    'The connection is not set up as the mission requires. Check both sides’ states and the seq/ack numbers on every arrow, then try again from the preset.',
  ),
};

export const C03_CONTENT: ModuleContent = {
  moduleId: 'C03',
  contentVersion: 1,
  summary: t(
    'Sebelum mengirim data, TCP membuka koneksi lewat three-way handshake: SYN, SYN-ACK, ACK. Modul ini menampilkan diagram urutan antara klien dan server, nomor seq dan ack di setiap paket, status kedua sisi, serta apa yang terjadi saat paket hilang dan timer habis.',
    'Before sending data, TCP opens a connection with a three-way handshake: SYN, SYN-ACK, ACK. This module shows a sequence diagram between client and server, the seq and ack numbers on every packet, the state of both sides, and what happens when packets are lost and timers expire.',
  ),
  objectives: [
    t(
      'Menentukan nilai seq dan ack pada SYN, SYN-ACK, ACK, dan segmen data pertama, dengan memakai aturan bahwa SYN memakai satu nomor urut.',
      'Determine the seq and ack values on SYN, SYN-ACK, ACK and the first data segment, using the rule that SYN consumes one sequence number.',
    ),
    t(
      'Menelusuri perubahan status klien dan server (CLOSED, LISTEN, SYN-SENT, SYN-RECEIVED, ESTABLISHED) selama handshake.',
      'Trace the client and server states (CLOSED, LISTEN, SYN-SENT, SYN-RECEIVED, ESTABLISHED) through the handshake.',
    ),
    t(
      'Menjelaskan pemulihan saat SYN, SYN-ACK, atau ACK hilang lewat timeout dan retransmisi dengan nomor urut yang sama.',
      'Explain recovery when SYN, SYN-ACK or ACK is lost, through timeout and retransmission with the same sequence numbers.',
    ),
  ],
  analogy: {
    text: t(
      'Bayangkan menelepon teman dengan sambungan yang kurang jelas. Anda: "Halo, ini Ani, kamu dengar aku?" (SYN). Teman: "Ya, dengar. Ini Budi, kamu dengar aku juga?" (SYN-ACK). Anda: "Ya, dengar." (ACK). Setelah itu barulah obrolan dimulai. Bila tidak ada jawaban setelah beberapa detik, Anda mengulang kalimat yang sama.',
      'Picture calling a friend on a crackly line. You: "Hi, it’s Ani, can you hear me?" (SYN). Friend: "Yes, I hear you. It’s Budi, can you hear me too?" (SYN-ACK). You: "Yes, I hear you." (ACK). Only then does the conversation start. If there is no answer after a few seconds, you repeat the same sentence.',
    ),
    limits: t(
      'Analogi telepon berhenti berlaku di beberapa titik. Telepon adalah sirkuit yang terus tersambung, sedangkan TCP mengirim paket terpisah yang bisa hilang, tertunda, atau tiba tidak berurutan. Percakapan tidak memakai nomor, sedangkan TCP memberi setiap byte nomor urut dan ack selalu menyebut nomor berikutnya yang diharapkan. Mengulang kalimat terasa wajar, tetapi TCP harus mengulang dengan nomor yang persis sama agar penerima bisa mengenali duplikat.',
      'The phone analogy breaks down in a few places. A phone call is a continuously connected circuit, while TCP sends separate packets that can be lost, delayed or arrive out of order. A conversation has no numbers, while TCP numbers every byte and an ack always names the next number expected. Repeating a sentence feels natural, but TCP must repeat with exactly the same numbers so the receiver can recognize duplicates.',
    ),
  },
  example: t(
    'Klien memilih ISN 100, server memilih ISN 300. (1) Klien mengirim SYN seq = 100, lalu masuk SYN-SENT; server yang menerimanya masuk SYN-RECEIVED. (2) Server mengirim SYN-ACK seq = 300, ack = 101; klien yang menerimanya masuk ESTABLISHED. (3) Klien mengirim ACK seq = 101, ack = 301; server yang menerimanya masuk ESTABLISHED. Bila klien lalu mengirim 100 byte data dengan seq = 101, server membalas ack = 201.',
    'The client picks ISN 100, the server picks ISN 300. (1) The client sends SYN seq = 100 and enters SYN-SENT; the server, on receiving it, enters SYN-RECEIVED. (2) The server sends SYN-ACK seq = 300, ack = 101; the client, on receiving it, enters ESTABLISHED. (3) The client sends ACK seq = 101, ack = 301; the server, on receiving it, enters ESTABLISHED. If the client then sends 100 bytes of data with seq = 101, the server replies with ack = 201.',
  ),
  modelLimits: [
    t(
      'ISN tetap (klien 100, server 300) agar mudah dibaca. TCP nyata memilih ISN yang sulit ditebak (RFC 9293 §3.4.1) demi keamanan, misalnya agar penyerang tidak bisa menyisipkan segmen palsu ke koneksi orang lain.',
      'Fixed ISNs (client 100, server 300) keep things readable. Real TCP picks hard-to-guess ISNs (RFC 9293 §3.4.1) for security, for example so attackers cannot inject forged segments into someone else’s connection.',
    ),
    t(
      'Timeout di simulator dipicu secara manual dan tidak memakai estimator RTT. Menurut RFC 6298, RTO awal adalah 1 detik sebelum ada pengukuran RTT, dan setiap kali timer habis nilainya dilipatgandakan (exponential backoff).',
      'Timeouts in the simulator are triggered by hand and do not use an RTT estimator. Under RFC 6298 the initial RTO is 1 second before any RTT is measured, and it doubles every time the timer expires (exponential backoff).',
    ),
    t(
      'Tidak ada congestion window, flow control (window), SACK, window scaling, opsi TCP, simultaneous open, atau penutupan koneksi (FIN) kecuali disebut. Satu klien dan satu server saja.',
      'There is no congestion window, flow control (window), SACK, window scaling, TCP options, simultaneous open or connection teardown (FIN) unless stated. Just one client and one server.',
    ),
    t(
      'Status yang ditampilkan adalah subset diagram status RFC 9293 (CLOSED, LISTEN, SYN-SENT, SYN-RECEIVED, ESTABLISHED). Status penutupan seperti FIN-WAIT dan TIME-WAIT tidak disimulasikan.',
      'The states shown are a subset of the RFC 9293 state diagram (CLOSED, LISTEN, SYN-SENT, SYN-RECEIVED, ESTABLISHED). Closing states such as FIN-WAIT and TIME-WAIT are not simulated.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'normal-handshake',
      title: t('Demo terpandu: tiga paket, dua status ESTABLISHED', 'Guided demo: three packets, two ESTABLISHED states'),
      body: t(
        'Tekan "Kirim langkah berikutnya" tiga kali dan perhatikan nomor di setiap panah serta status di kedua sisi.\n\n1. SYN seq = 100. Klien: CLOSED → SYN-SENT. Server: LISTEN → SYN-RECEIVED.\n2. Sebelum langkah kedua, tebak nilai ack di SYN-ACK. Jawabannya 101, bukan 100: SYN memakai satu nomor urut, jadi byte berikutnya yang diharapkan dari klien bernomor 101. Server mengirim seq = 300 (ISN-nya sendiri), ack = 101. Klien kini ESTABLISHED, tetapi server masih SYN-RECEIVED.\n3. ACK seq = 101, ack = 301. Server kini ESTABLISHED juga.\n\nPerhatikan: klien sudah ESTABLISHED satu langkah lebih awal daripada server. Kedua sisi tidak berubah status pada saat yang sama.',
        'Press "Send next step" three times and watch the numbers on each arrow and the states on both sides.\n\n1. SYN seq = 100. Client: CLOSED → SYN-SENT. Server: LISTEN → SYN-RECEIVED.\n2. Before the second step, guess the ack value in the SYN-ACK. The answer is 101, not 100: SYN consumes one sequence number, so the next byte expected from the client is numbered 101. The server sends seq = 300 (its own ISN), ack = 101. The client is now ESTABLISHED, but the server is still SYN-RECEIVED.\n3. ACK seq = 101, ack = 301. Now the server is ESTABLISHED too.\n\nNotice: the client becomes ESTABLISHED one step earlier than the server. The two sides do not change state at the same moment.',
      ),
    },
    {
      id: 'seq-ack',
      presetId: 'normal-handshake',
      title: t('Nomor seq dan ack', 'Sequence and acknowledgment numbers'),
      body: t(
        'TCP memberi nomor pada setiap byte yang dikirim di satu arah. Kedua arah punya ruang nomor sendiri: klien mulai dari ISN-nya (100), server dari ISN-nya (300).\n\n- seq pada sebuah segmen = nomor byte pertama yang dibawanya (atau nomor yang dipakai SYN/FIN).\n- ack = nomor byte berikutnya yang diharapkan dari pihak lawan. Ack bersifat kumulatif: ack = 201 berarti "semua byte sampai 200 sudah saya terima".\n\nSYN dan FIN masing-masing memakai satu nomor urut walau tidak membawa data. Karena itu SYN seq = 100 dibalas ack = 101. ACK murni tanpa data tidak memakai nomor, jadi ACK ketiga (seq = 101) dan segmen data pertama klien sama-sama bernomor seq = 101. Bila segmen data itu membawa 100 byte (101 sampai 200), server membalas ack = 201.',
        'TCP numbers every byte sent in one direction. Each direction has its own number space: the client starts at its ISN (100), the server at its ISN (300).\n\n- seq on a segment = the number of the first byte it carries (or the number used by SYN/FIN).\n- ack = the number of the next byte expected from the other side. Acks are cumulative: ack = 201 means "I have received every byte up to 200".\n\nSYN and FIN each consume one sequence number even though they carry no data. That is why SYN seq = 100 is answered with ack = 101. A pure ACK without data consumes no number, so the third packet, the ACK (seq = 101), and the client’s first data segment both have seq = 101. If that data segment carries 100 bytes (101 to 200), the server replies with ack = 201.',
      ),
    },
    {
      id: 'states',
      presetId: 'normal-handshake',
      title: t('Status koneksi', 'Connection states'),
      body: t(
        'Setiap sisi TCP punya status yang berubah karena paket yang dikirim atau diterima.\n\n- CLOSED: belum ada koneksi. Klien mulai dari sini.\n- LISTEN: server menunggu permintaan koneksi (passive open).\n- SYN-SENT: klien sudah mengirim SYN dan menunggu SYN-ACK.\n- SYN-RECEIVED: server sudah menerima SYN, mengirim SYN-ACK, dan menunggu ACK.\n- ESTABLISHED: koneksi terbuka dan data boleh mengalir.\n\nKlien menjadi ESTABLISHED saat menerima SYN-ACK yang sah. Server menjadi ESTABLISHED saat menerima ACK yang mengakui SYN-nya (ack = 301). Bila ACK itu hilang, server tetap SYN-RECEIVED sementara klien sudah ESTABLISHED.',
        'Each TCP side has a state that changes as packets are sent or received.\n\n- CLOSED: no connection yet. The client starts here.\n- LISTEN: the server waits for connection requests (passive open).\n- SYN-SENT: the client has sent SYN and waits for SYN-ACK.\n- SYN-RECEIVED: the server has received SYN, sent SYN-ACK and waits for ACK.\n- ESTABLISHED: the connection is open and data may flow.\n\nThe client becomes ESTABLISHED when it receives a valid SYN-ACK. The server becomes ESTABLISHED when it receives the ACK that acknowledges its SYN (ack = 301). If that ACK is lost, the server stays in SYN-RECEIVED while the client is already ESTABLISHED.',
      ),
    },
    {
      id: 'syn-loss',
      presetId: 'syn-loss',
      title: t('Paket hilang dan timeout', 'Lost packets and timeouts'),
      body: t(
        'Jaringan tidak memberi tahu pengirim bahwa paketnya hilang. Pengirim hanya tahu bahwa balasan tidak datang sebelum timer retransmisi habis.\n\n- SYN hilang: server tidak pernah menerimanya dan tetap LISTEN. Klien tetap SYN-SENT. Saat timer klien habis, SYN dikirim ulang dengan seq = 100 yang sama, lalu handshake berjalan normal.\n- SYN-ACK hilang: server sudah SYN-RECEIVED, klien masih SYN-SENT. Timer siapa pun yang habis lebih dulu memicu pengiriman ulang: klien mengirim ulang SYN seq = 100, atau server mengirim ulang SYN-ACK seq = 300, ack = 101. Nomornya tetap sama.\n- ACK akhir hilang: klien ESTABLISHED, server SYN-RECEIVED. Server mengirim ulang SYN-ACK dan klien membalas ACK lagi (ack = 301). Segmen data pertama klien yang membawa ack = 301 juga bisa menyelesaikan handshake server.\n\nMengapa nomornya harus sama? Karena paket yang dikirim ulang mewakili hal yang sama. Bila salinan lama ternyata hanya tertunda dan tiba belakangan, penerima bisa mengenalinya sebagai duplikat.',
        'The network does not tell the sender that a packet was lost. The sender only knows that no reply arrived before its retransmission timer expired.\n\n- SYN lost: the server never gets it and stays in LISTEN. The client stays in SYN-SENT. When the client’s timer expires, the SYN is sent again with the same seq = 100, and the handshake then proceeds normally.\n- SYN-ACK lost: the server is already SYN-RECEIVED, the client is still SYN-SENT. Whichever timer expires first triggers a resend: the client resends SYN seq = 100, or the server resends SYN-ACK seq = 300, ack = 101. The numbers stay the same.\n- Final ACK lost: the client is ESTABLISHED, the server is SYN-RECEIVED. The server resends SYN-ACK and the client answers with ACK again (ack = 301). The client’s first data segment, which carries ack = 301, can also complete the server’s handshake.\n\nWhy must the numbers stay the same? Because the resent packet stands for the same thing. If the old copy was merely delayed and turns up later, the receiver can recognize it as a duplicate.',
      ),
    },
    {
      id: 'data-loss',
      presetId: 'normal-handshake',
      title: t('Setelah handshake: ACK kumulatif dan data hilang', 'After the handshake: cumulative ACKs and lost data'),
      body: t(
        'Setelah ESTABLISHED, klien mengirim segmen 1 (seq = 101, 100 byte) dan segmen 2 (seq = 201, 100 byte). Misalkan segmen 1 hilang dan segmen 2 sampai.\n\nServer tidak bisa membalas ack = 301, karena byte 101–200 belum ada. Ia membalas ack = 101 lagi (ACK duplikat) dan menyimpan segmen 2 sambil menunggu. Setelah timer klien habis, segmen 1 dikirim ulang dengan seq = 101. Kini server punya byte 101 sampai 300 secara lengkap dan membalas ack = 301 sekaligus.\n\nIni menunjukkan arti ack kumulatif: ack menyebut byte berikutnya yang dibutuhkan agar data tetap berurutan, bukan nomor segmen terakhir yang tiba.',
        'Once ESTABLISHED, the client sends segment 1 (seq = 101, 100 bytes) and segment 2 (seq = 201, 100 bytes). Suppose segment 1 is lost and segment 2 arrives.\n\nThe server cannot reply ack = 301, because bytes 101–200 are missing. It replies ack = 101 again (a duplicate ACK) and keeps segment 2 while it waits. When the client’s timer expires, segment 1 is resent with seq = 101. Now the server has bytes 101 to 300 in full and replies ack = 301 in one go.\n\nThis shows what a cumulative ack means: it names the next byte needed to keep the data in order, not the number of the last segment that arrived.',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'ack-equals-seq',
      mistake: t(
        'Mengira SYN-ACK membawa ack = 100, sama dengan seq SYN klien.',
        'Thinking the SYN-ACK carries ack = 100, the same as the client’s SYN seq.',
      ),
      why: t(
        'Ack terdengar seperti "saya menerima nomor 100". Padahal ack berarti nomor berikutnya yang diharapkan, dan SYN memakai satu nomor urut.',
        'Ack sounds like "I received number 100". In fact ack means the next number expected, and SYN consumes one sequence number.',
      ),
      fix: t(
        'Hitung ack = seq yang diterima + panjang data + 1 bila ada SYN atau FIN. Untuk SYN seq = 100 tanpa data: ack = 101.',
        'Compute ack = received seq + data length + 1 if SYN or FIN is set. For SYN seq = 100 with no data: ack = 101.',
      ),
    },
    {
      id: 'both-established-together',
      mistake: t(
        'Menganggap klien dan server menjadi ESTABLISHED pada saat yang sama.',
        'Assuming the client and server become ESTABLISHED at the same moment.',
      ),
      why: t(
        'Handshake sering digambar sebagai satu kesatuan. Padahal setiap sisi berubah status saat ia sendiri menerima paket tertentu.',
        'The handshake is often drawn as one unit. In fact each side changes state when it receives a particular packet itself.',
      ),
      fix: t(
        'Tulis status kedua sisi setelah setiap panah. Klien ESTABLISHED setelah menerima SYN-ACK; server baru ESTABLISHED setelah menerima ACK.',
        'Write both sides’ states after every arrow. The client is ESTABLISHED after receiving the SYN-ACK; the server only after receiving the ACK.',
      ),
    },
    {
      id: 'new-seq-on-retransmit',
      mistake: t(
        'Memberi nomor seq baru pada paket yang dikirim ulang.',
        'Giving a retransmitted packet a new seq number.',
      ),
      why: t(
        'Pengiriman ulang terasa seperti paket baru. Namun isinya sama, dan nomor baru akan membuat penerima mengira ada data atau koneksi lain.',
        'A resend feels like a new packet. But its content is the same, and a new number would make the receiver think there is different data or another connection.',
      ),
      fix: t(
        'Retransmisi menyalin nomor aslinya: SYN tetap seq = 100, SYN-ACK tetap seq = 300 dan ack = 101.',
        'A retransmission copies the original numbers: SYN stays seq = 100, SYN-ACK stays seq = 300 and ack = 101.',
      ),
    },
  ],
  challenges: [
    {
      id: 'c03-ch-seq-ack',
      kind: 'concept',
      difficulty: 'beginner',
      presetId: 'normal-handshake',
      title: t('Tebak nomor sebelum paket dikirim', 'Guess the numbers before each packet'),
      scenario: t(
        'Laptop mahasiswa (klien, ISN 100) membuka koneksi ke server e-learning kampus (ISN 300). Sebelum melihat diagram, Anda diminta menuliskan nomor seq dan ack yang benar untuk ketiga paket handshake.',
        'A student’s laptop (client, ISN 100) opens a connection to the campus e-learning server (ISN 300). Before looking at the diagram, you are asked to write the correct seq and ack numbers for all three handshake packets.',
      ),
      prediction: t(
        'Berapa nilai ack pada SYN-ACK dari server, dan berapa nilai ack pada ACK terakhir dari klien?',
        'What is the ack value on the server’s SYN-ACK, and what is the ack value on the client’s final ACK?',
      ),
      mission: t(
        'Jalankan handshake langkah demi langkah sampai kedua sisi ESTABLISHED. Sebelum setiap langkah, tuliskan tebakan seq dan ack Anda, lalu cocokkan dengan panah di diagram.',
        'Run the handshake step by step until both sides are ESTABLISHED. Before each step, write down your guess for seq and ack, then check it against the arrow in the diagram.',
      ),
      hints: [
        t(
          'Seq setiap sisi dimulai dari ISN-nya sendiri. Server tidak memakai nomor klien sebagai seq.',
          'Each side’s seq starts at its own ISN. The server does not use the client’s number as its seq.',
        ),
        t(
          'Ack = nomor berikutnya yang diharapkan. SYN memakai satu nomor urut, jadi setelah SYN seq = 100 yang diharapkan adalah 101.',
          'Ack = the next number expected. SYN consumes one sequence number, so after SYN seq = 100 the expected number is 101.',
        ),
        t(
          'SYN: seq 100. SYN-ACK: seq 300, ack 101. ACK: seq 101, ack 301.',
          'SYN: seq 100. SYN-ACK: seq 300, ack 101. ACK: seq 101, ack 301.',
        ),
      ],
      acceptance: t(
        'Handshake selesai tanpa paket hilang, kedua sisi ESTABLISHED, dan nomor yang terlihat adalah SYN seq 100; SYN-ACK seq 300, ack 101; ACK seq 101, ack 301.',
        'The handshake finished with no lost packet, both sides are ESTABLISHED, and the numbers shown are SYN seq 100; SYN-ACK seq 300, ack 101; ACK seq 101, ack 301.',
      ),
      discussion: t(
        'Jawaban prediksi: SYN-ACK membawa ack = 101 dan ACK akhir membawa ack = 301. Keduanya "ISN lawan + 1" karena SYN masing-masing sisi memakai satu nomor. Perhatikan juga bahwa ACK akhir memakai seq = 101 dan tidak menaikkan nomor, sehingga data pertama klien juga dimulai dari seq = 101.',
        'Prediction answer: the SYN-ACK carries ack = 101 and the final ACK carries ack = 301. Both are "the other side’s ISN + 1" because each side’s SYN consumes one number. Also notice that the final ACK uses seq = 101 and does not advance the number, so the client’s first data also starts at seq = 101.',
      ),
    },
    {
      id: 'c03-ch-recover-loss',
      kind: 'application',
      difficulty: 'intermediate',
      presetId: 'syn-ack-loss',
      title: t('Pulihkan handshake setelah SYN-ACK hilang', 'Recover the handshake after a lost SYN-ACK'),
      scenario: t(
        'Wi-Fi kampus sedang padat. SYN dari laptop sampai ke server, tetapi SYN-ACK dari server hilang di jalan. Server menunggu ACK di SYN-RECEIVED, sedangkan laptop masih menunggu balasan di SYN-SENT.',
        'The campus Wi-Fi is congested. The laptop’s SYN reaches the server, but the server’s SYN-ACK is lost on the way. The server waits for an ACK in SYN-RECEIVED, while the laptop still waits for a reply in SYN-SENT.',
      ),
      mission: t(
        'Pulihkan koneksi sampai kedua sisi ESTABLISHED. Pastikan setiap paket yang dikirim ulang memakai nomor yang sama dengan aslinya.',
        'Recover the connection until both sides are ESTABLISHED. Make sure every retransmitted packet uses the same numbers as the original.',
      ),
      hints: [
        t(
          'Tidak ada pihak yang diberi tahu bahwa SYN-ACK hilang. Apa yang membuat salah satu pihak bertindak lagi?',
          'Nobody is told that the SYN-ACK was lost. What makes one of the sides act again?',
        ),
        t(
          'Biarkan timer habis. Pengiriman ulang memakai nomor lama: SYN seq = 100 atau SYN-ACK seq = 300, ack = 101.',
          'Let the timer expire. The resend uses the old numbers: SYN seq = 100 or SYN-ACK seq = 300, ack = 101.',
        ),
        t(
          'Setelah SYN-ACK akhirnya sampai, klien menjadi ESTABLISHED dan mengirim ACK seq = 101, ack = 301. Jangan hilangkan paket lagi sampai server juga ESTABLISHED.',
          'Once the SYN-ACK finally arrives, the client becomes ESTABLISHED and sends ACK seq = 101, ack = 301. Do not drop another packet until the server is ESTABLISHED too.',
        ),
      ],
      acceptance: t(
        'Kedua sisi ESTABLISHED; ada setidaknya satu timeout dan retransmisi; SYN atau SYN-ACK yang dikirim ulang membawa nomor yang sama dengan aslinya (SYN seq 100, SYN-ACK seq 300 ack 101); dan ACK akhir adalah seq 101, ack 301.',
        'Both sides are ESTABLISHED; there was at least one timeout and retransmission; the resent SYN or SYN-ACK carried the same numbers as the original (SYN seq 100, SYN-ACK seq 300 ack 101); and the final ACK is seq 101, ack 301.',
      ),
      discussion: t(
        'Kehilangan paket hanya terlihat sebagai "balasan tidak datang", jadi pemulihannya selalu bergantung pada timer. Siapa pun yang timer-nya habis lebih dulu mengirim ulang, dan nomornya tidak berubah. Di TCP nyata, RTO awal 1 detik lalu berlipat dua setiap kali habis, sehingga koneksi di jaringan buruk terasa makin lambat sebelum akhirnya menyerah. Bila salinan SYN-ACK lama tiba belakangan, klien mengenalinya sebagai duplikat karena nomornya sama.',
        'Packet loss only shows up as "the reply never came", so recovery always depends on timers. Whoever’s timer expires first resends, and the numbers do not change. In real TCP the initial RTO is 1 second and doubles on each expiry, so a connection on a bad network feels slower and slower before it finally gives up. If an old SYN-ACK copy turns up late, the client recognizes it as a duplicate because the numbers are the same.',
      ),
    },
  ],
  quiz: [
    {
      id: 'c03-q1-synack-numbers',
      prompt: t(
        'ISN klien 100 dan ISN server 300. Nomor apa yang dibawa SYN-ACK dari server?',
        'The client’s ISN is 100 and the server’s ISN is 300. Which numbers does the server’s SYN-ACK carry?',
      ),
      options: [
        {
          id: 'a',
          text: t('seq = 101, ack = 300', 'seq = 101, ack = 300'),
          feedback: t(
            'Seq dan ack tertukar. Seq server dimulai dari ISN-nya sendiri; ack menyebut nomor yang ia harapkan dari klien.',
            'Seq and ack are swapped. The server’s seq starts at its own ISN; ack names the number it expects from the client.',
          ),
        },
        {
          id: 'b',
          text: t('seq = 300, ack = 100', 'seq = 300, ack = 100'),
          feedback: t(
            'Seq-nya benar, tetapi SYN klien sudah memakai nomor 100. Yang diharapkan berikutnya adalah 101.',
            'The seq is right, but the client’s SYN already used number 100. The next one expected is 101.',
          ),
        },
        {
          id: 'c',
          text: t('seq = 300, ack = 101', 'seq = 300, ack = 101'),
          feedback: t(
            'Tepat. Server memakai ISN-nya (300) dan mengakui SYN klien dengan ack = 100 + 1.',
            'Exactly. The server uses its ISN (300) and acknowledges the client’s SYN with ack = 100 + 1.',
          ),
        },
        {
          id: 'd',
          text: t('seq = 301, ack = 101', 'seq = 301, ack = 101'),
          feedback: t(
            'Nomor 300 belum dipakai sebelum SYN-ACK ini. SYN server sendiri yang memakai 300, sehingga seq-nya 300.',
            'Number 300 has not been used before this SYN-ACK. The server’s own SYN is what uses 300, so its seq is 300.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Setiap arah punya ruang nomor sendiri. Server memulai arahnya dengan SYN seq = 300. Ack = nomor berikutnya yang diharapkan dari klien: SYN klien memakai 100, jadi ack = 101. Klien kemudian membalas ACK seq = 101, ack = 301.',
        'Each direction has its own number space. The server starts its direction with SYN seq = 300. Ack = the next number expected from the client: the client’s SYN used 100, so ack = 101. The client then answers with ACK seq = 101, ack = 301.',
      ),
    },
    {
      id: 'c03-q2-states-after-synack',
      prompt: t(
        'Klien baru saja menerima SYN-ACK yang sah, tetapi ACK-nya belum sampai ke server. Apa status kedua sisi?',
        'The client has just received a valid SYN-ACK, but its ACK has not reached the server yet. What are the states of both sides?',
      ),
      options: [
        {
          id: 'a',
          text: t('Klien ESTABLISHED, server SYN-RECEIVED.', 'Client ESTABLISHED, server SYN-RECEIVED.'),
          feedback: t(
            'Benar. Server baru ESTABLISHED setelah menerima ACK yang mengakui SYN-nya.',
            'Correct. The server becomes ESTABLISHED only after receiving the ACK that acknowledges its SYN.',
          ),
        },
        {
          id: 'b',
          text: t('Keduanya ESTABLISHED.', 'Both ESTABLISHED.'),
          feedback: t(
            'Server belum menerima apa pun sejak mengirim SYN-ACK, jadi statusnya belum bisa berubah.',
            'The server has received nothing since sending its SYN-ACK, so its state cannot have changed.',
          ),
        },
        {
          id: 'c',
          text: t('Klien SYN-SENT, server LISTEN.', 'Client SYN-SENT, server LISTEN.'),
          feedback: t(
            'Itu keadaan bila SYN hilang. Di sini SYN sudah diterima dan SYN-ACK sudah sampai ke klien.',
            'That is the state when the SYN is lost. Here the SYN was received and the SYN-ACK reached the client.',
          ),
        },
        {
          id: 'd',
          text: t('Klien SYN-RECEIVED, server ESTABLISHED.', 'Client SYN-RECEIVED, server ESTABLISHED.'),
          feedback: t(
            'Peran tertukar. SYN-RECEIVED adalah status pihak yang menerima SYN pertama, yaitu server.',
            'The roles are swapped. SYN-RECEIVED is the state of the side that received the first SYN, which is the server.',
          ),
        },
      ],
      correctOptionId: 'a',
      explanation: t(
        'Klien menjadi ESTABLISHED begitu menerima SYN-ACK yang mengakui SYN-nya. Server tetap SYN-RECEIVED sampai ACK (seq 101, ack 301) tiba. Bila ACK itu hilang, server akan mengirim ulang SYN-ACK, atau menjadi ESTABLISHED saat segmen data pertama klien yang membawa ack = 301 tiba.',
        'The client becomes ESTABLISHED as soon as it receives a SYN-ACK acknowledging its SYN. The server stays in SYN-RECEIVED until the ACK (seq 101, ack 301) arrives. If that ACK is lost, the server resends its SYN-ACK, or becomes ESTABLISHED when the client’s first data segment carrying ack = 301 arrives.',
      ),
    },
    {
      id: 'c03-q3-syn-timeout',
      prompt: t(
        'SYN pertama klien (seq = 100) hilang. Apa yang terjadi setelah timer retransmisi klien habis?',
        'The client’s first SYN (seq = 100) is lost. What happens after the client’s retransmission timer expires?',
      ),
      options: [
        {
          id: 'a',
          text: t('Server mengirim SYN-ACK karena tahu SYN hilang.', 'The server sends a SYN-ACK because it knows the SYN was lost.'),
          feedback: t(
            'Server tidak pernah menerima SYN, jadi ia tidak tahu ada klien yang mencoba. Ia tetap LISTEN.',
            'The server never received the SYN, so it does not know anyone tried. It stays in LISTEN.',
          ),
        },
        {
          id: 'b',
          text: t('Klien mengirim ulang SYN dengan seq = 100 yang sama.', 'The client resends the SYN with the same seq = 100.'),
          feedback: t(
            'Tepat. Retransmisi mengulang paket yang sama dengan nomor yang sama.',
            'Right. A retransmission repeats the same packet with the same number.',
          ),
        },
        {
          id: 'c',
          text: t('Klien mengirim SYN baru dengan seq = 101.', 'The client sends a new SYN with seq = 101.'),
          feedback: t(
            'Nomor 100 belum diakui siapa pun, jadi tidak ada alasan menaikkannya. SYN yang dikirim ulang tetap seq = 100.',
            'Number 100 has not been acknowledged by anyone, so there is no reason to advance it. The resent SYN keeps seq = 100.',
          ),
        },
        {
          id: 'd',
          text: t('Klien langsung masuk ESTABLISHED dan mulai mengirim data.', 'The client goes straight to ESTABLISHED and starts sending data.'),
          feedback: t(
            'Tanpa SYN-ACK dari server, klien tidak punya bukti bahwa server ada. Ia tetap SYN-SENT.',
            'Without a SYN-ACK from the server, the client has no proof the server exists. It stays in SYN-SENT.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Saat SYN hilang, klien tetap SYN-SENT dan server tetap LISTEN. Hanya timer klien yang bisa memulihkannya: SYN dikirim ulang dengan seq = 100, lalu handshake berjalan normal (SYN-ACK seq 300 ack 101, ACK seq 101 ack 301). Di TCP nyata, RTO awal 1 detik dan berlipat dua setiap kali habis.',
        'When the SYN is lost, the client stays in SYN-SENT and the server stays in LISTEN. Only the client’s timer can recover: the SYN is resent with seq = 100, then the handshake proceeds normally (SYN-ACK seq 300 ack 101, ACK seq 101 ack 301). In real TCP the initial RTO is 1 second and doubles on each expiry.',
      ),
    },
    {
      id: 'c03-q4-first-data-ack',
      prompt: t(
        'Setelah handshake (ISN klien 100), klien mengirim 100 byte data dalam satu segmen. Berapa seq segmen itu dan ack yang dibalas server?',
        'After the handshake (client ISN 100), the client sends 100 bytes of data in one segment. What is that segment’s seq and the server’s reply ack?',
      ),
      options: [
        {
          id: 'a',
          text: t('seq = 102, ack = 202', 'seq = 102, ack = 202'),
          feedback: t(
            'ACK murni pada langkah ketiga tidak memakai nomor urut, jadi data tidak mulai dari 102.',
            'The pure ACK in step three consumes no sequence number, so the data does not start at 102.',
          ),
        },
        {
          id: 'b',
          text: t('seq = 101, ack = 200', 'seq = 101, ack = 200'),
          feedback: t(
            'Data menempati byte 101 sampai 200. Ack menyebut byte berikutnya yang diharapkan, yaitu 201.',
            'The data occupies bytes 101 to 200. Ack names the next byte expected, which is 201.',
          ),
        },
        {
          id: 'c',
          text: t('seq = 100, ack = 200', 'seq = 100, ack = 200'),
          feedback: t(
            'Nomor 100 sudah dipakai oleh SYN. Data pertama dimulai dari nomor berikutnya.',
            'Number 100 was already used by the SYN. The first data starts at the next number.',
          ),
        },
        {
          id: 'd',
          text: t('seq = 101, ack = 201', 'seq = 101, ack = 201'),
          feedback: t(
            'Benar. 100 byte dari 101 sampai 200, jadi server mengharapkan byte 201 berikutnya.',
            'Correct. 100 bytes from 101 to 200, so the server expects byte 201 next.',
          ),
        },
      ],
      correctOptionId: 'd',
      explanation: t(
        'SYN memakai nomor 100. ACK murni (seq = 101) tidak memakai nomor. Data pertama mulai dari seq = 101 dan mencakup 100 byte, yaitu 101–200. Ack kumulatif server = 201. Aturan umumnya: ack = seq + panjang data (+1 bila ada SYN atau FIN).',
        'SYN used number 100. The pure ACK (seq = 101) uses no number. The first data starts at seq = 101 and covers 100 bytes, 101–200. The server’s cumulative ack = 201. The general rule: ack = seq + data length (+1 if SYN or FIN is set).',
      ),
    },
    {
      id: 'c03-q5-random-isn',
      prompt: t(
        'Simulator memakai ISN tetap 100 dan 300. Mengapa TCP nyata tidak melakukannya?',
        'The simulator uses fixed ISNs of 100 and 300. Why does real TCP not do this?',
      ),
      options: [
        {
          id: 'a',
          text: t('Karena nomor kecil tidak muat di header TCP.', 'Because small numbers do not fit in the TCP header.'),
          feedback: t(
            'Field seq berukuran 32 bit, jadi 100 dan 300 jelas muat. Masalahnya bukan ukuran.',
            'The seq field is 32 bits, so 100 and 300 fit easily. Size is not the issue.',
          ),
        },
        {
          id: 'b',
          text: t('Karena ISN harus selalu genap.', 'Because ISNs must always be even.'),
          feedback: t(
            'Tidak ada aturan genap-ganjil untuk ISN. Yang penting adalah ISN sulit ditebak.',
            'There is no even-or-odd rule for ISNs. What matters is that they are hard to guess.',
          ),
        },
        {
          id: 'c',
          text: t('Agar ISN sulit ditebak, sehingga penyerang tidak mudah menyisipkan segmen palsu dan segmen lama tidak tertukar dengan koneksi baru.', 'So ISNs are hard to guess, making it hard for attackers to inject forged segments and keeping old segments from mixing with a new connection.'),
          feedback: t(
            'Tepat. RFC 9293 meminta ISN dipilih dengan cara yang tidak mudah diprediksi.',
            'Exactly. RFC 9293 requires ISNs to be chosen in a way that is not easy to predict.',
          ),
        },
        {
          id: 'd',
          text: t('Karena server selalu memakai ISN yang sama dengan klien.', 'Because the server always uses the same ISN as the client.'),
          feedback: t(
            'Setiap sisi memilih ISN-nya sendiri secara terpisah; keduanya tidak harus sama.',
            'Each side picks its own ISN independently; they do not have to match.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'ISN yang bisa ditebak membuka celah serangan: penyerang yang tahu nomor urut berikutnya bisa memalsukan segmen yang diterima sebagai sah. ISN yang berubah juga mengurangi risiko segmen tertunda dari koneksi lama diterima oleh koneksi baru dengan alamat dan port yang sama. Simulator memakai 100 dan 300 hanya agar mudah dibaca.',
        'Predictable ISNs open an attack: an attacker who knows the next sequence number can forge segments that are accepted as genuine. Changing ISNs also lowers the risk that delayed segments from an old connection are accepted by a new connection with the same addresses and ports. The simulator uses 100 and 300 only for readability.',
      ),
    },
  ],
  glossary: [
    {
      id: 'three-way-handshake',
      term: t('Three-way handshake', 'Three-way handshake'),
      definition: t(
        'Pertukaran SYN, SYN-ACK, ACK untuk membuka koneksi TCP dan menyepakati nomor urut awal kedua arah.',
        'The SYN, SYN-ACK, ACK exchange that opens a TCP connection and agrees on the initial sequence numbers in both directions.',
      ),
    },
    {
      id: 'isn',
      term: t('ISN (Initial Sequence Number)', 'ISN (Initial Sequence Number)'),
      definition: t(
        'Nomor urut awal yang dipilih setiap sisi. Simulator memakai 100 dan 300; TCP nyata memilih nilai yang sulit ditebak.',
        'The starting sequence number each side picks. The simulator uses 100 and 300; real TCP picks hard-to-guess values.',
      ),
    },
    {
      id: 'sequence-number',
      term: t('Nomor urut (seq)', 'Sequence number (seq)'),
      definition: t(
        'Nomor byte pertama dalam segmen. SYN dan FIN masing-masing memakai satu nomor.',
        'The number of the first byte in a segment. SYN and FIN each consume one number.',
      ),
    },
    {
      id: 'ack-number',
      term: t('Nomor ack', 'Acknowledgment number (ack)'),
      definition: t(
        'Nomor byte berikutnya yang diharapkan dari pihak lawan. Bersifat kumulatif.',
        'The number of the next byte expected from the other side. It is cumulative.',
      ),
    },
    {
      id: 'retransmission-timeout',
      term: t('Retransmission timeout (RTO)', 'Retransmission timeout (RTO)'),
      definition: t(
        'Lama menunggu balasan sebelum mengirim ulang. RFC 6298: awalnya 1 detik, berlipat dua setiap kali habis.',
        'How long to wait for a reply before resending. RFC 6298: 1 second initially, doubling on each expiry.',
      ),
    },
    {
      id: 'syn-received',
      term: t('SYN-RECEIVED', 'SYN-RECEIVED'),
      definition: t(
        'Status server setelah menerima SYN dan mengirim SYN-ACK, sambil menunggu ACK dari klien.',
        'The server’s state after receiving SYN and sending SYN-ACK, while it waits for the client’s ACK.',
      ),
    },
  ],
  sources: [
    {
      id: 'rfc9293', title: 'RFC 9293: Transmission Control Protocol (TCP)',
      url: 'https://www.rfc-editor.org/rfc/rfc9293', version: 'August 2022', accessedOn: ACCESSED_ON,
    },
    {
      id: 'rfc6298', title: 'RFC 6298: Computing TCP’s Retransmission Timer',
      url: 'https://www.rfc-editor.org/rfc/rfc6298', version: 'June 2011', accessedOn: ACCESSED_ON,
    },
    {
      id: 'rfc5681', title: 'RFC 5681: TCP Congestion Control (out of scope here, for further reading)',
      url: 'https://www.rfc-editor.org/rfc/rfc5681', version: 'September 2009', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'client: CLOSED  --send SYN(seq=ISN_c)-->                     SYN-SENT',
    'server: LISTEN  --recv SYN, send SYN-ACK(seq=ISN_s, ack=ISN_c+1)--> SYN-RECEIVED',
    'client: SYN-SENT --recv SYN-ACK, send ACK(seq=ISN_c+1, ack=ISN_s+1)--> ESTABLISHED',
    'server: SYN-RECEIVED --recv ACK(ack=ISN_s+1)-->              ESTABLISHED',
    'ack = received seq + data length (+1 if SYN or FIN)',
    'on timer expiry: resend the unacknowledged segment with the SAME seq/ack; RTO = 2 * RTO',
  ],
  messages,
};
