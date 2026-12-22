import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the B05 simulator may emit. `b05.act.*` and `b05.exp.*` are built from the event name. */
export const B05_MESSAGE_KEYS = [
  'b05.preset.newProcess.title', 'b05.preset.newProcess.desc',
  'b05.preset.waitingIo.title', 'b05.preset.waitingIo.desc',
  'b05.act.admit', 'b05.act.dispatch', 'b05.act.interrupt', 'b05.act.io_wait', 'b05.act.io_complete', 'b05.act.exit',
  'b05.exp.admit', 'b05.exp.dispatch', 'b05.exp.interrupt', 'b05.exp.io_wait', 'b05.exp.io_complete', 'b05.exp.exit',
  'b05.pred.afterIo',
  'b05.err.limitReason', 'b05.err.illegalTransition',
  'b05.grade.pass', 'b05.grade.fail',
] as const;

export type B05MessageKey = (typeof B05_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const B05_MESSAGE_PARAMS: Partial<Record<B05MessageKey, readonly string[]>> = {
  'b05.exp.admit': ['from', 'to'],
  'b05.exp.dispatch': ['from', 'to'],
  'b05.exp.interrupt': ['from', 'to'],
  'b05.exp.io_wait': ['from', 'to'],
  'b05.exp.io_complete': ['from', 'to'],
  'b05.exp.exit': ['from', 'to'],
};

const messages: Record<B05MessageKey, LocalizedText> = {
  'b05.preset.newProcess.title': t('Proses baru', 'A new process'),
  'b05.preset.newProcess.desc': t(
    'Proses baru saja dibuat dan berada di state New. Ikuti seluruh siklusnya: diterima, dijalankan, menunggu I/O, kembali siap, dijalankan lagi, lalu selesai.',
    'A process has just been created and is in the New state. Follow its whole life: admitted, run, waiting for I/O, ready again, run again, then finished.',
  ),
  'b05.preset.waitingIo.title': t('Sedang menunggu I/O', 'Waiting for I/O'),
  'b05.preset.waitingIo.desc': t(
    'Proses sudah pernah berjalan, lalu meminta data dari disk dan sekarang berada di state Waiting. Apa yang terjadi saat data itu tiba?',
    'The process has already run, then asked for data from the disk and is now in the Waiting state. What happens when that data arrives?',
  ),
  'b05.act.admit': t('Terima (admit)', 'Admit'),
  'b05.act.dispatch': t('Jalankan di CPU (dispatch)', 'Dispatch to CPU'),
  'b05.act.interrupt': t('Interupsi timer', 'Timer interrupt'),
  'b05.act.io_wait': t('Minta I/O', 'Request I/O'),
  'b05.act.io_complete': t('I/O selesai', 'I/O completes'),
  'b05.act.exit': t('Selesai (exit)', 'Exit'),
  'b05.exp.admit': t(
    '{from} → {to}. Sistem operasi menerima proses dan memasukkannya ke antrean siap. Proses sudah punya semua yang dibutuhkan kecuali CPU.',
    '{from} → {to}. The operating system admits the process and puts it in the ready queue. It has everything it needs except the CPU.',
  ),
  'b05.exp.dispatch': t(
    '{from} → {to}. Penjadwal memilih proses ini dan dispatcher memberinya CPU. Pada satu inti CPU, hanya satu proses yang bisa Running pada satu waktu.',
    '{from} → {to}. The scheduler picks this process and the dispatcher gives it the CPU. On one CPU core, only one process can be Running at a time.',
  ),
  'b05.exp.interrupt': t(
    '{from} → {to}. Interupsi timer (misalnya kuantum waktu habis) mengambil CPU dari proses ini. Proses tidak menunggu apa pun, jadi ia kembali ke antrean siap, bukan ke Waiting.',
    '{from} → {to}. A timer interrupt (for example an expired time quantum) takes the CPU away. The process is not waiting for anything, so it goes back to the ready queue, not to Waiting.',
  ),
  'b05.exp.io_wait': t(
    '{from} → {to}. Proses meminta I/O atau menunggu suatu kejadian. Ia tidak bisa memakai CPU sampai I/O itu selesai, jadi ia melepas CPU untuk proses lain.',
    '{from} → {to}. The process asked for I/O or is waiting for an event. It cannot use the CPU until that I/O finishes, so it gives the CPU up for other processes.',
  ),
  'b05.exp.io_complete': t(
    '{from} → {to}. I/O selesai. Proses siap berjalan lagi, tetapi harus antre di antrean siap sampai penjadwal memilihnya. Ia tidak langsung kembali ke Running.',
    '{from} → {to}. The I/O has finished. The process is ready to run again, but must wait in the ready queue until the scheduler picks it. It does not go straight back to Running.',
  ),
  'b05.exp.exit': t(
    '{from} → {to}. Proses selesai. Sumber dayanya dilepas dan ia tidak bisa berpindah ke state lain lagi.',
    '{from} → {to}. The process has finished. Its resources are released and it can no longer move to any other state.',
  ),
  'b05.pred.afterIo': t(
    'Proses sedang di Waiting. Sebelum melihat hasil, tebak: ke state mana proses pindah setelah kejadian ini?',
    'The process is in Waiting. Before seeing the result, guess: which state does the process move to after this event?',
  ),
  'b05.err.limitReason': t(
    'Jumlah transisi dibatasi agar riwayat state tetap terbaca.',
    'The number of transitions is capped so the state history stays readable.',
  ),
  'b05.err.illegalTransition': t(
    'Transisi itu tidak diizinkan dari state sekarang, jadi state tidak berubah. Contoh: dari Waiting proses harus lewat Ready dulu sebelum Running, dan proses yang sudah Terminated tidak bisa berpindah lagi.',
    'That transition is not allowed from the current state, so the state does not change. For example, from Waiting a process must pass through Ready before Running, and a Terminated process cannot move again.',
  ),
  'b05.grade.pass': t(
    'Berhasil. Riwayat state proses sesuai dengan target tantangan.',
    'Well done. The process’s state history matches the challenge target.',
  ),
  'b05.grade.fail': t(
    'Belum sesuai. Periksa state sekarang dan urutan transisi di riwayat terhadap target.',
    'Not yet. Check the current state and the order of transitions in the history against the target.',
  ),
};

export const B05_CONTENT: ModuleContent = {
  moduleId: 'B05',
  contentVersion: 1,
  summary: t(
    'Setiap proses berpindah di antara lima state: New, Ready, Running, Waiting, dan Terminated. Modul ini memperlihatkan kejadian apa yang memicu setiap perpindahan, dan transisi mana yang ditolak, misalnya dari Waiting langsung ke Running.',
    'Every process moves between five states: New, Ready, Running, Waiting and Terminated. This module shows which event triggers each move, and which transitions are refused, such as going from Waiting straight to Running.',
  ),
  objectives: [
    t(
      'Menyebutkan lima state proses dan kejadian yang memicu setiap transisi yang sah.',
      'Name the five process states and the event that triggers each legal transition.',
    ),
    t(
      'Menjelaskan mengapa proses yang selesai menunggu I/O masuk ke Ready, bukan langsung ke Running.',
      'Explain why a process whose I/O finishes goes to Ready, not straight to Running.',
    ),
    t(
      'Membedakan Running → Ready (interupsi) dari Running → Waiting (menunggu I/O).',
      'Tell Running → Ready (interrupt) apart from Running → Waiting (waiting for I/O).',
    ),
  ],
  analogy: {
    text: t(
      'Bayangkan pasien di klinik kampus. Pasien yang baru mendaftar (New) masuk ke ruang tunggu (Ready). Saat namanya dipanggil, ia masuk ke ruang dokter (Running). Bila dokter meminta hasil laboratorium, pasien keluar dan menunggu hasilnya (Waiting). Saat hasil laboratorium keluar, pasien tidak langsung menerobos ke ruang dokter; ia kembali ke ruang tunggu sampai dipanggil lagi. Setelah selesai diperiksa, pasien pulang (Terminated).',
      'Picture a patient at the campus clinic. A newly registered patient (New) goes to the waiting room (Ready). When their name is called, they go into the doctor’s room (Running). If the doctor asks for lab results, the patient steps out and waits for them (Waiting). When the lab results arrive, the patient does not barge into the doctor’s room; they go back to the waiting room until called again. Once the check-up is done, the patient goes home (Terminated).',
    ),
    limits: t(
      'Analogi ini cocok untuk satu dokter (satu inti CPU). Komputer modern punya banyak inti sehingga beberapa proses bisa Running bersamaan. Klinik juga jarang "mengusir" pasien di tengah pemeriksaan, sedangkan interupsi timer memang sengaja mengambil CPU dari proses secara berkala. OS nyata punya state tambahan (misalnya suspended atau zombie di Linux) dan bisa menghentikan proses dari state mana pun, yang tidak dimodelkan di sini.',
      'The analogy fits one doctor (one CPU core). Modern computers have many cores, so several processes can be Running at once. A clinic also rarely "throws out" a patient mid-exam, while a timer interrupt deliberately takes the CPU from a process at regular intervals. Real operating systems have extra states (such as suspended, or zombie in Linux) and can terminate a process from any state, which is not modelled here.',
    ),
  },
  example: t(
    'Siklus lengkap: New → Ready (admit) → Running (dispatch) → Waiting (io_wait) → Ready (io_complete) → Running (dispatch) → Terminated (exit). Bila proses di Waiting lalu dicoba dispatch langsung, simulator menolak transisi itu dan state tetap Waiting. Setelah io_complete, proses ada di Ready, dan baru dispatch yang membawanya ke Running.',
    'A full life cycle: New → Ready (admit) → Running (dispatch) → Waiting (io_wait) → Ready (io_complete) → Running (dispatch) → Terminated (exit). If the process is in Waiting and you try to dispatch it directly, the simulator refuses that transition and the state stays Waiting. After io_complete, the process is in Ready, and only a dispatch takes it to Running.',
  ),
  modelLimits: [
    t(
      'Model lima state klasik untuk satu proses. State tambahan seperti suspended (model tujuh state) atau state Linux seperti D, T, dan Z tidak dimodelkan.',
      'The classic five-state model for a single process. Extra states such as suspended (the seven-state model) or Linux states such as D, T and Z are not modelled.',
    ),
    t(
      'Transisi Ready → Terminated dan Waiting → Terminated ditolak sebagai aturan model ini. OS nyata bisa menghentikan proses dari state mana pun, misalnya lewat sinyal kill.',
      'The transitions Ready → Terminated and Waiting → Terminated are refused as a rule of this model. A real OS can terminate a process from any state, for example with a kill signal.',
    ),
    t(
      'Hanya ada satu proses dan satu CPU, sehingga antrean siap, penjadwal, dan perebutan CPU tidak terlihat. Modul B01 membahas cara penjadwal memilih di antara banyak proses.',
      'There is one process and one CPU, so the ready queue, the scheduler and CPU contention are not visible. Module B01 covers how the scheduler chooses among many processes.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'new-process',
      title: t('Demo terpandu: satu siklus hidup lengkap', 'Guided demo: one complete life cycle'),
      body: t(
        'Ikuti enam kejadian berurutan:\n\n1. admit: New → Ready. Proses diterima dan masuk antrean siap.\n2. dispatch: Ready → Running. Proses mendapat CPU.\n3. io_wait: Running → Waiting. Proses meminta data dari disk dan melepas CPU.\n4. io_complete: Waiting → Ready. Data tiba. Sebelum melihat hasil, tebak state berikutnya. Proses tidak langsung Running, tetapi antre lagi.\n5. dispatch: Ready → Running. Penjadwal memilihnya lagi.\n6. exit: Running → Terminated. Proses selesai.\n\nPerhatikan bahwa Running hanya bisa dicapai dari Ready, dan hanya lewat dispatch. Penjadwal yang memutuskan kapan sebuah proses mendapat CPU, bukan proses itu sendiri.',
        'Follow six events in order:\n\n1. admit: New → Ready. The process is admitted and joins the ready queue.\n2. dispatch: Ready → Running. The process gets the CPU.\n3. io_wait: Running → Waiting. The process asks for data from the disk and gives up the CPU.\n4. io_complete: Waiting → Ready. The data arrives. Before seeing the result, guess the next state. The process does not go straight to Running; it queues again.\n5. dispatch: Ready → Running. The scheduler picks it again.\n6. exit: Running → Terminated. The process finishes.\n\nNotice that Running can only be reached from Ready, and only through dispatch. The scheduler decides when a process gets the CPU, not the process itself.',
      ),
    },
    {
      id: 'ready-vs-waiting',
      presetId: 'waiting-io',
      title: t('Ready dan Waiting itu berbeda', 'Ready and Waiting are different'),
      body: t(
        'Proses di Ready dan proses di Waiting sama-sama tidak sedang berjalan, tetapi alasannya berbeda:\n\n- Ready: proses bisa berjalan sekarang juga, hanya saja CPU sedang dipakai proses lain. Ia menunggu giliran.\n- Waiting: proses tidak bisa berjalan walau CPU kosong, karena ia menunggu sesuatu di luar CPU, seperti data dari disk, input keyboard, atau paket jaringan.\n\nKarena itu, saat I/O selesai, proses hanya pindah dari "tidak bisa berjalan" ke "bisa berjalan", yaitu Ready. Memberinya CPU tetap keputusan penjadwal. Pada preset ini, coba dispatch langsung dari Waiting: simulator menolaknya.',
        'A process in Ready and a process in Waiting are both not running, but for different reasons:\n\n- Ready: the process could run right now; the CPU is just busy with another process. It is waiting its turn.\n- Waiting: the process cannot run even if the CPU is free, because it is waiting for something outside the CPU, such as data from disk, keyboard input or a network packet.\n\nSo when I/O finishes, the process only moves from "cannot run" to "can run", that is Ready. Giving it the CPU is still the scheduler’s decision. On this preset, try dispatching directly from Waiting: the simulator refuses it.',
      ),
    },
    {
      id: 'interrupt-vs-io',
      presetId: 'new-process',
      title: t('Dua jalan keluar dari Running', 'Two ways out of Running'),
      body: t(
        'Proses yang sedang Running bisa kehilangan CPU dengan dua cara yang berbeda:\n\n- interrupt: Running → Ready. Timer berbunyi (misalnya kuantum round-robin habis) dan sistem operasi mengambil CPU. Proses masih bisa berjalan, jadi ia kembali ke antrean siap.\n- io_wait: Running → Waiting. Proses sendiri yang meminta I/O dan tidak bisa lanjut sebelum hasilnya datang.\n\nAda juga jalan ketiga, exit: Running → Terminated, saat proses selesai.\n\nPerbedaan interrupt dan io_wait penting untuk penjadwalan. Program yang banyak memakai CPU (CPU-bound) sering diinterupsi timer, sedangkan program yang banyak membaca file (I/O-bound) sering pindah ke Waiting sendiri.',
        'A Running process can lose the CPU in two different ways:\n\n- interrupt: Running → Ready. A timer fires (for example a round-robin quantum expires) and the operating system takes the CPU. The process could still run, so it goes back to the ready queue.\n- io_wait: Running → Waiting. The process itself asked for I/O and cannot continue until the result arrives.\n\nThere is a third way too, exit: Running → Terminated, when the process finishes.\n\nThe difference between interrupt and io_wait matters for scheduling. Programs that use the CPU heavily (CPU-bound) are often interrupted by the timer, while programs that read many files (I/O-bound) often move to Waiting on their own.',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'io-to-running',
      mistake: t(
        'Mengira proses langsung kembali ke Running setelah I/O selesai.',
        'Thinking a process goes straight back to Running once its I/O finishes.',
      ),
      why: t(
        'Dari sudut pandang program, eksekusi "langsung berlanjut" setelah baris baca file, sehingga waktu antre di Ready tidak terlihat.',
        'From the program’s point of view, execution "just continues" after the file-read line, so the time spent queuing in Ready is invisible.',
      ),
      fix: t(
        'Ingat urutannya: Waiting → Ready (io_complete), lalu Ready → Running (dispatch). Hanya penjadwal yang memberi CPU.',
        'Remember the order: Waiting → Ready (io_complete), then Ready → Running (dispatch). Only the scheduler hands out the CPU.',
      ),
    },
    {
      id: 'interrupt-to-waiting',
      mistake: t(
        'Memindahkan proses ke Waiting saat kuantum waktunya habis.',
        'Moving a process to Waiting when its time quantum expires.',
      ),
      why: t(
        'Proses itu memang "menunggu" giliran lagi, sehingga kata Waiting terasa cocok.',
        'The process is "waiting" for another turn, so the word Waiting feels right.',
      ),
      fix: t(
        'Waiting hanya untuk proses yang menunggu kejadian di luar CPU. Proses yang dipotong timer masih bisa berjalan, jadi ia ke Ready.',
        'Waiting is only for processes waiting on an event outside the CPU. A process cut off by the timer can still run, so it goes to Ready.',
      ),
    },
    {
      id: 'new-to-running',
      mistake: t(
        'Menjalankan proses baru langsung dari New ke Running.',
        'Running a new process straight from New to Running.',
      ),
      why: t(
        'Pada komputer yang sepi, program yang baru dibuka tampak langsung berjalan.',
        'On an idle computer, a freshly opened program seems to run immediately.',
      ),
      fix: t(
        'Proses baru harus diterima (admit) ke Ready dulu. Langkah ini bisa sangat cepat, tetapi tetap ada.',
        'A new process must be admitted to Ready first. That step can be very quick, but it is always there.',
      ),
    },
  ],
  challenges: [
    {
      id: 'b05-ch-io-resume',
      kind: 'concept',
      difficulty: 'beginner',
      presetId: 'waiting-io',
      title: t('Setelah data tiba', 'After the data arrives'),
      scenario: t(
        'Program pengolah nilai sedang menunggu file nilai dibaca dari disk. Seorang teman berkata, "Begitu file selesai dibaca, program pasti langsung jalan lagi di CPU."',
        'A grade-processing program is waiting for a grades file to be read from disk. A friend says, "As soon as the file is read, the program surely runs on the CPU again right away."',
      ),
      prediction: t(
        'Saat I/O selesai, ke state mana proses pindah, dan apa yang dibutuhkan agar ia Running lagi?',
        'When the I/O finishes, which state does the process move to, and what does it take for it to be Running again?',
      ),
      mission: t(
        'Bawa proses dari Waiting kembali ke Running dengan urutan transisi yang sah.',
        'Bring the process from Waiting back to Running using a legal sequence of transitions.',
      ),
      hints: [
        t(
          'Coba dispatch langsung dari Waiting. Apa yang terjadi?',
          'Try dispatching straight from Waiting. What happens?',
        ),
        t(
          'Proses harus "bisa berjalan" dulu sebelum penjadwal memberinya CPU.',
          'The process must first become "able to run" before the scheduler gives it the CPU.',
        ),
        t(
          'Pakai io_complete (Waiting → Ready), lalu dispatch (Ready → Running).',
          'Use io_complete (Waiting → Ready), then dispatch (Ready → Running).',
        ),
      ],
      acceptance: t(
        'Proses berada di Running, dan riwayatnya memuat io_complete ke Ready yang langsung diikuti dispatch.',
        'The process is Running, and its history contains io_complete into Ready immediately followed by dispatch.',
      ),
      discussion: t(
        'Jawaban prediksi: proses pindah ke Ready, dan baru Running setelah penjadwal melakukan dispatch. Teman Anda keliru karena dari dalam program jeda antre di Ready tidak terlihat. Pada komputer yang sibuk, proses bisa cukup lama di Ready sebelum mendapat CPU. Inilah sebabnya program I/O-bound tetap terasa lambat bila CPU sedang penuh, walau disknya cepat.',
        'Prediction answer: the process moves to Ready, and only becomes Running after the scheduler dispatches it. Your friend is wrong because the queuing delay in Ready is invisible from inside the program. On a busy computer, a process can sit in Ready for a while before getting the CPU. That is why I/O-bound programs still feel slow when the CPU is saturated, even with a fast disk.',
      ),
    },
    {
      id: 'b05-ch-full-cycle',
      kind: 'application',
      difficulty: 'beginner',
      presetId: 'new-process',
      title: t('Dari lahir sampai selesai', 'From birth to finish'),
      scenario: t(
        'Untuk laporan praktikum, Anda harus menunjukkan satu proses yang dibuat, berjalan, sempat menunggu I/O, lalu selesai dengan benar.',
        'For a lab report, you must show one process that is created, runs, waits for I/O at some point, and then finishes properly.',
      ),
      mission: t(
        'Bawa proses dari New sampai Terminated, dengan melewati Running dan Waiting di sepanjang jalan.',
        'Take the process from New to Terminated, passing through Running and Waiting along the way.',
      ),
      hints: [
        t(
          'Proses hanya bisa berakhir (exit) dari state Running.',
          'A process can only exit from the Running state.',
        ),
        t(
          'Waiting dicapai dengan io_wait dari Running, dan ditinggalkan dengan io_complete ke Ready.',
          'Waiting is reached with io_wait from Running, and left with io_complete into Ready.',
        ),
        t(
          'Urutan yang berhasil: admit, dispatch, io_wait, io_complete, dispatch, exit.',
          'A sequence that works: admit, dispatch, io_wait, io_complete, dispatch, exit.',
        ),
      ],
      acceptance: t(
        'Proses berada di Terminated dan riwayatnya pernah melewati Running dan Waiting.',
        'The process is Terminated and its history has passed through Running and Waiting.',
      ),
      discussion: t(
        'Dibutuhkan dua dispatch: satu sebelum I/O dan satu setelahnya, karena proses kembali ke Ready ketika I/O selesai. Bila Anda menambahkan interrupt di tengah, proses kembali ke Ready dan butuh dispatch lagi. Dalam model ini exit hanya sah dari Running, karena proses harus sedang berjalan untuk memanggil exit. OS nyata tetap bisa menghentikan proses dari luar (misalnya kill) walau proses sedang Ready atau Waiting.',
        'Two dispatches are needed: one before the I/O and one after, because the process returns to Ready when the I/O finishes. If you add an interrupt in the middle, the process goes back to Ready and needs another dispatch. In this model exit is only legal from Running, because a process must be running to call exit. A real OS can still terminate a process from outside (for example with kill) while it is Ready or Waiting.',
      ),
    },
  ],
  quiz: [
    {
      id: 'b05-q1-after-io',
      prompt: t(
        'Proses di state Waiting menerima kabar bahwa operasi disk yang ditunggunya selesai. State berikutnya adalah ...',
        'A process in the Waiting state is told that the disk operation it was waiting for has finished. Its next state is ...',
      ),
      options: [
        {
          id: 'a',
          text: t('Running, karena ia sudah punya datanya.', 'Running, because it now has its data.'),
          feedback: t(
            'Punya data berarti bisa berjalan, tetapi CPU tetap diberikan oleh penjadwal lewat dispatch.',
            'Having the data means it can run, but the CPU is still handed out by the scheduler through dispatch.',
          ),
        },
        {
          id: 'b',
          text: t('Ready.', 'Ready.'),
          feedback: t(
            'Benar. Proses masuk antrean siap dan menunggu dispatch.',
            'Correct. The process joins the ready queue and waits for dispatch.',
          ),
        },
        {
          id: 'c',
          text: t('New, karena proses harus diterima ulang.', 'New, because the process must be admitted again.'),
          feedback: t(
            'New hanya untuk proses yang baru dibuat. Proses ini sudah pernah diterima.',
            'New is only for freshly created processes. This one was admitted long ago.',
          ),
        },
        {
          id: 'd',
          text: t('Tetap Waiting sampai pengguna menekan tombol.', 'It stays Waiting until the user presses a key.'),
          feedback: t(
            'Kejadian yang ditunggu sudah terjadi, jadi tidak ada lagi alasan untuk Waiting.',
            'The event it was waiting for has happened, so there is no longer a reason to be Waiting.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'io_complete memindahkan proses dari Waiting ke Ready. Proses sekarang bisa berjalan, tetapi baru Running setelah penjadwal memilihnya (dispatch). Transisi langsung Waiting → Running tidak ada dalam model lima state.',
        'io_complete moves the process from Waiting to Ready. The process can now run, but is only Running after the scheduler picks it (dispatch). A direct Waiting → Running transition does not exist in the five-state model.',
      ),
    },
    {
      id: 'b05-q2-quantum-expired',
      prompt: t(
        'Proses yang sedang Running kehabisan kuantum waktu pada penjadwal round-robin. Ke mana ia pindah?',
        'A Running process uses up its time quantum under a round-robin scheduler. Where does it go?',
      ),
      options: [
        {
          id: 'a',
          text: t('Waiting, karena ia harus menunggu giliran berikutnya.', 'Waiting, because it must wait for its next turn.'),
          feedback: t(
            'Waiting untuk proses yang menunggu kejadian di luar CPU. Proses ini hanya menunggu CPU.',
            'Waiting is for processes waiting on an event outside the CPU. This one is only waiting for the CPU.',
          ),
        },
        {
          id: 'b',
          text: t('Terminated, karena waktunya sudah habis.', 'Terminated, because its time is up.'),
          feedback: t(
            'Kuantum habis tidak berarti pekerjaannya selesai. Proses akan berjalan lagi nanti.',
            'An expired quantum does not mean the work is done. The process will run again later.',
          ),
        },
        {
          id: 'c',
          text: t('Ready, lewat interupsi timer.', 'Ready, through a timer interrupt.'),
          feedback: t(
            'Benar. Proses kembali ke antrean siap.',
            'Correct. The process goes back to the ready queue.',
          ),
        },
        {
          id: 'd',
          text: t('Tetap Running sampai ia sendiri melepas CPU.', 'It stays Running until it gives up the CPU itself.'),
          feedback: t(
            'Itu perilaku penjadwal non-preemptive. Round-robin justru merebut CPU saat kuantum habis.',
            'That is non-preemptive behaviour. Round-robin takes the CPU away when the quantum expires.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Interupsi timer memindahkan proses dari Running ke Ready. Proses tidak menunggu apa pun selain CPU, jadi Ready adalah tempat yang benar. Perbedaan ini penting: Running → Waiting hanya terjadi bila proses sendiri meminta I/O atau menunggu suatu kejadian.',
        'A timer interrupt moves the process from Running to Ready. The process waits for nothing but the CPU, so Ready is the right place. The difference matters: Running → Waiting only happens when the process itself requests I/O or waits for an event.',
      ),
    },
    {
      id: 'b05-q3-illegal',
      prompt: t(
        'Dalam model lima state di modul ini, transisi mana yang DITOLAK?',
        'In this module’s five-state model, which transition is REFUSED?',
      ),
      options: [
        {
          id: 'a',
          text: t('Ready → Running.', 'Ready → Running.'),
          feedback: t(
            'Itu sah, lewat dispatch.',
            'That is legal, through dispatch.',
          ),
        },
        {
          id: 'b',
          text: t('Running → Waiting.', 'Running → Waiting.'),
          feedback: t(
            'Itu sah, lewat permintaan I/O.',
            'That is legal, through an I/O request.',
          ),
        },
        {
          id: 'c',
          text: t('Waiting → Running.', 'Waiting → Running.'),
          feedback: t(
            'Benar. Proses harus lewat Ready dulu.',
            'Correct. The process must pass through Ready first.',
          ),
        },
        {
          id: 'd',
          text: t('Running → Terminated.', 'Running → Terminated.'),
          feedback: t(
            'Itu sah, lewat exit.',
            'That is legal, through exit.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Transisi yang sah: New → Ready, Ready → Running, Running → Ready, Running → Waiting, Waiting → Ready, dan Running → Terminated. Waiting → Running ditolak karena hanya penjadwal yang memberi CPU, dan ia hanya memilih dari proses yang Ready. Simulator menolak transisi ilegal tanpa mengubah state.',
        'The legal transitions are: New → Ready, Ready → Running, Running → Ready, Running → Waiting, Waiting → Ready and Running → Terminated. Waiting → Running is refused because only the scheduler hands out the CPU, and it only picks from Ready processes. The simulator refuses illegal transitions without changing the state.',
      ),
    },
    {
      id: 'b05-q4-ready-meaning',
      prompt: t(
        'Apa perbedaan utama antara proses di Ready dan proses di Waiting?',
        'What is the main difference between a process in Ready and a process in Waiting?',
      ),
      options: [
        {
          id: 'a',
          text: t('Proses Ready bisa langsung berjalan bila diberi CPU; proses Waiting tidak bisa walau CPU kosong.', 'A Ready process could run at once if given the CPU; a Waiting process cannot even if the CPU is free.'),
          feedback: t(
            'Benar. Waiting menunggu kejadian di luar CPU.',
            'Correct. Waiting means waiting for an event outside the CPU.',
          ),
        },
        {
          id: 'b',
          text: t('Proses Ready sudah selesai, proses Waiting belum.', 'A Ready process has finished, a Waiting one has not.'),
          feedback: t(
            'Proses yang selesai ada di Terminated, bukan Ready.',
            'A finished process is in Terminated, not Ready.',
          ),
        },
        {
          id: 'c',
          text: t('Proses Waiting punya prioritas lebih tinggi daripada proses Ready.', 'A Waiting process has higher priority than a Ready process.'),
          feedback: t(
            'State tidak menentukan prioritas. Proses Waiting justru tidak bisa dipilih penjadwal sama sekali.',
            'State does not set priority. A Waiting process cannot be picked by the scheduler at all.',
          ),
        },
        {
          id: 'd',
          text: t('Tidak ada bedanya; keduanya istilah untuk proses yang tidak berjalan.', 'No difference; both are names for a process that is not running.'),
          feedback: t(
            'Keduanya memang tidak berjalan, tetapi alasannya berbeda, dan itu menentukan transisi berikutnya.',
            'Both are indeed not running, but for different reasons, and that decides their next transition.',
          ),
        },
      ],
      correctOptionId: 'a',
      explanation: t(
        'Proses Ready hanya kekurangan CPU dan ikut dalam pilihan penjadwal. Proses Waiting menunggu sesuatu di luar CPU, seperti disk atau jaringan, dan tidak akan dipilih penjadwal sampai kejadian itu selesai dan ia pindah ke Ready.',
        'A Ready process lacks only the CPU and is among the scheduler’s choices. A Waiting process is waiting for something outside the CPU, such as disk or network, and will not be picked by the scheduler until that event completes and it moves to Ready.',
      ),
    },
  ],
  glossary: [
    {
      id: 'process-state',
      term: t('State proses', 'Process state'),
      definition: t(
        'Kondisi proses saat ini dalam siklus hidupnya: New, Ready, Running, Waiting, atau Terminated.',
        'A process’s current condition in its life cycle: New, Ready, Running, Waiting or Terminated.',
      ),
    },
    {
      id: 'ready-queue',
      term: t('Antrean siap (ready queue)', 'Ready queue'),
      definition: t(
        'Kumpulan proses yang siap berjalan dan menunggu dipilih penjadwal untuk mendapat CPU.',
        'The set of processes that are ready to run and waiting for the scheduler to give them the CPU.',
      ),
    },
    {
      id: 'dispatch',
      term: t('Dispatch', 'Dispatch'),
      definition: t(
        'Langkah memberikan CPU kepada proses yang dipilih penjadwal, memindahkannya dari Ready ke Running.',
        'The step of giving the CPU to the process the scheduler picked, moving it from Ready to Running.',
      ),
    },
    {
      id: 'timer-interrupt',
      term: t('Interupsi timer', 'Timer interrupt'),
      definition: t(
        'Sinyal perangkat keras berkala yang memungkinkan OS mengambil CPU dari proses yang sedang berjalan.',
        'A periodic hardware signal that lets the OS take the CPU away from the running process.',
      ),
    },
  ],
  sources: [
    {
      id: 'os-concepts-10', title: 'Silberschatz, Galvin & Gagne, Operating System Concepts (§3.1.2 Process State)',
      url: 'https://www.os-book.com/OS10/', version: '10th edition, Wiley 2018', accessedOn: ACCESSED_ON,
    },
    {
      id: 'ostep-4', title: 'Arpaci-Dusseau & Arpaci-Dusseau, Operating Systems: Three Easy Pieces (Ch. 4 The Abstraction: The Process)',
      url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/', version: 'Version 1.10', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'New      --admit-->        Ready',
    'Ready    --dispatch-->     Running',
    'Running  --interrupt-->    Ready',
    'Running  --io_wait-->      Waiting',
    'Waiting  --io_complete-->  Ready',
    'Running  --exit-->         Terminated',
    'any other (state, event) pair: refused, state unchanged',
  ],
  messages,
};
