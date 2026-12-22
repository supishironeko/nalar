import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the B06 simulator may emit. The content test checks both locales for each. */
export const B06_MESSAGE_KEYS = [
  'b06.preset.oracleHdd.title', 'b06.preset.oracleHdd.desc',
  'b06.preset.cscanUp.title', 'b06.preset.cscanUp.desc',
  'b06.act.config', 'b06.act.run',
  'b06.exp.config', 'b06.exp.run', 'b06.exp.cscan',
  'b06.pred.direction',
  'b06.err.limitReason', 'b06.err.invalidHead',
  'b06.grade.pass', 'b06.grade.fail',
] as const;

export type B06MessageKey = (typeof B06_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const B06_MESSAGE_PARAMS: Partial<Record<B06MessageKey, readonly string[]>> = {
  'b06.exp.config': ['algorithm', 'direction'],
  'b06.exp.run': ['algorithm', 'total'],
  'b06.exp.cscan': ['total', 'service'],
};

const messages: Record<B06MessageKey, LocalizedText> = {
  'b06.preset.oracleHdd.title': t('Antrean klasik, head di 53', 'Classic queue, head at 53'),
  'b06.preset.oracleHdd.desc': t(
    'Permintaan silinder 98, 183, 37, 122, 14, 124, 65, 67. Head mulai di silinder 53, dan disk punya silinder 0 sampai 199. Biaya = jumlah jarak silinder yang ditempuh head.',
    'Cylinder requests 98, 183, 37, 122, 14, 124, 65, 67. The head starts at cylinder 53, and the disk has cylinders 0 to 199. Cost = total cylinder distance the head travels.',
  ),
  'b06.preset.cscanUp.title': t('C-SCAN ke arah naik', 'C-SCAN moving up'),
  'b06.preset.cscanUp.desc': t(
    'Antrean yang sama dengan C-SCAN arah naik. Head melayani sampai ujung atas (199), melompat kembali ke silinder 0, lalu melayani sisanya. Lompatan balik itu dihitung atau tidak?',
    'The same queue with C-SCAN moving up. The head serves up to the top end (199), jumps back to cylinder 0, then serves the rest. Does that return jump count or not?',
  ),
  'b06.act.config': t('Atur algoritma dan arah', 'Set algorithm and direction'),
  'b06.act.run': t('Jalankan', 'Run'),
  'b06.exp.config': t(
    'Algoritma {algorithm} dengan arah awal {direction}. Arah hanya berpengaruh untuk SCAN dan C-SCAN. Jalankan untuk melihat urutan layanan.',
    'Algorithm {algorithm} with starting direction {direction}. Direction only matters for SCAN and C-SCAN. Run it to see the service order.',
  ),
  'b06.exp.run': t(
    '{algorithm} selesai. Total gerakan head: {total} silinder. Bandingkan urutan layanan di jalur disk dengan algoritma lain.',
    '{algorithm} finished. Total head movement: {total} cylinders. Compare the service order on the disk track with other algorithms.',
  ),
  'b06.exp.cscan': t(
    'C-SCAN selesai. Gerakan saat melayani permintaan: {service} silinder. Termasuk lompatan balik dari ujung ke ujung: {total} silinder. Selalu sebutkan angka mana yang Anda pakai.',
    'C-SCAN finished. Movement while serving requests: {service} cylinders. Including the end-to-end return jump: {total} cylinders. Always say which number you are using.',
  ),
  'b06.pred.direction': t(
    'Sebelum menjalankan, tebak urutan silinder yang dilayani dan perkirakan total gerakan head.',
    'Before running, guess the order in which cylinders are served and estimate the total head movement.',
  ),
  'b06.err.limitReason': t(
    'Antrean dibatasi agar setiap gerakan head tetap terlihat di jalur disk.',
    'The queue is capped so every head movement stays visible on the disk track.',
  ),
  'b06.err.invalidHead': t(
    'Posisi head harus bilangan bulat antara 0 dan silinder terakhir (199).',
    'The head position must be a whole number between 0 and the last cylinder (199).',
  ),
  'b06.grade.pass': t(
    'Berhasil. Algoritma dan total gerakan head sesuai dengan target tantangan.',
    'Well done. The algorithm and total head movement match the challenge target.',
  ),
  'b06.grade.fail': t(
    'Belum sesuai. Periksa algoritma dan arahnya, jalankan, lalu bandingkan total gerakan dengan target.',
    'Not yet. Check the algorithm and direction, run it, then compare the total movement with the target.',
  ),
};

export const B06_CONTENT: ModuleContent = {
  moduleId: 'B06',
  contentVersion: 1,
  summary: t(
    'Pada hard disk, head harus bergerak ke silinder yang diminta sebelum data bisa dibaca. Modul ini membandingkan FCFS, SSTF, SCAN, dan C-SCAN pada antrean yang sama, dan menunjukkan mengapa urutan layanan serta cara menghitung lompatan balik C-SCAN mengubah total gerakan head.',
    'On a hard disk, the head must move to the requested cylinder before data can be read. This module compares FCFS, SSTF, SCAN and C-SCAN on the same queue, and shows why the service order and the way C-SCAN’s return jump is counted change the total head movement.',
  ),
  objectives: [
    t(
      'Menghitung total gerakan head untuk FCFS, SSTF, SCAN, dan C-SCAN pada antrean permintaan.',
      'Compute the total head movement for FCFS, SSTF, SCAN and C-SCAN on a request queue.',
    ),
    t(
      'Menjelaskan pengaruh arah awal pada SCAN dan risiko starvation pada SSTF.',
      'Explain how the starting direction affects SCAN and the starvation risk of SSTF.',
    ),
    t(
      'Membedakan gerakan saat melayani dan gerakan termasuk lompatan balik pada C-SCAN, serta menyatakan konvensi yang dipakai.',
      'Tell apart C-SCAN’s serving movement from its movement including the return jump, and state the convention used.',
    ),
  ],
  analogy: {
    text: t(
      'Bayangkan lift di gedung kuliah 200 lantai yang harus menjemput orang di beberapa lantai. FCFS melayani sesuai urutan tombol ditekan, sehingga lift naik-turun bolak-balik. SSTF selalu ke lantai terdekat berikutnya. SCAN bergerak seperti lift sungguhan: terus ke satu arah sampai ujung, lalu berbalik. C-SCAN hanya melayani saat naik; setelah sampai di atas, lift turun cepat ke lantai dasar tanpa berhenti, lalu naik lagi.',
      'Picture a lift in a 200-floor lecture building that must pick people up on several floors. FCFS serves in the order the buttons were pressed, so the lift zigzags up and down. SSTF always goes to the nearest next floor. SCAN moves like a real lift: it keeps going one way to the end, then turns around. C-SCAN only serves on the way up; once at the top, the lift drops quickly to the ground floor without stopping, then goes up again.',
    ),
    limits: t(
      'Analogi ini menyederhanakan banyak hal. Lift berhenti dan mempercepat secara bertahap, sedangkan model ini hanya menghitung jarak silinder tanpa percepatan atau waktu putar piringan. Penumpang lift datang terus-menerus, sedangkan antrean di simulator tetap. Dan disk SSD sama sekali tidak punya head yang bergerak, sehingga algoritma ini tidak relevan untuk SSD.',
      'The analogy simplifies a lot. A lift stops and accelerates gradually, while this model only counts cylinder distance, with no acceleration or platter rotation time. Lift passengers keep arriving, while the simulator’s queue is fixed. And an SSD has no moving head at all, so these algorithms do not apply to SSDs.',
    ),
  },
  example: t(
    'Antrean 98, 183, 37, 122, 14, 124, 65, 67 dengan head di 53 dan silinder 0–199. FCFS: 640 silinder. SSTF (65, 67, 37, 14, 98, 122, 124, 183): 236. SCAN arah turun (37, 14, ke 0, lalu 65 … 183): 236. SCAN arah naik (65 … 183, ke 199, lalu 37, 14): 331. C-SCAN arah naik: 183 silinder saat melayani, atau 382 bila lompatan 199 → 0 ikut dihitung.',
    'Queue 98, 183, 37, 122, 14, 124, 65, 67 with the head at 53 and cylinders 0–199. FCFS: 640 cylinders. SSTF (65, 67, 37, 14, 98, 122, 124, 183): 236. SCAN moving down (37, 14, to 0, then 65 … 183): 236. SCAN moving up (65 … 183, to 199, then 37, 14): 331. C-SCAN moving up: 183 cylinders while serving, or 382 when the 199 → 0 jump is counted.',
  ),
  modelLimits: [
    t(
      'Biaya hanya jarak silinder. Rotational latency, percepatan head, dan waktu transfer tidak dimodelkan. Antrean tetap; permintaan baru tidak datang selama simulasi.',
      'Cost is cylinder distance only. Rotational latency, head acceleration and transfer time are not modelled. The queue is fixed; no new requests arrive during the simulation.',
    ),
    t(
      'Konvensi: SCAN dan C-SCAN pergi sampai ujung silinder (0 atau 199) walau tidak ada permintaan di sana; varian LOOK dan C-LOOK yang berbalik di permintaan terakhir tidak disimulasikan. C-SCAN menampilkan dua angka: gerakan saat melayani dan total termasuk lompatan balik.',
      'Conventions: SCAN and C-SCAN travel to the end cylinder (0 or 199) even with no request there; the LOOK and C-LOOK variants that turn at the last request are not simulated. C-SCAN shows two numbers: serving movement and the total including the return jump.',
    ),
    t(
      'Bila SSTF menemui dua permintaan berjarak sama, ia memilih silinder yang lebih kecil. Hal ini tidak terjadi pada antrean contoh.',
      'When SSTF meets two requests at the same distance, it picks the smaller cylinder. This does not happen on the sample queue.',
    ),
    t(
      'Kontroler disk modern mengatur ulang antrean sendiri (NCQ), dan SSD tidak punya head, sehingga Linux biasanya memakai penjadwal none, mq-deadline, atau bfq. Algoritma di sini adalah dasar konsepnya.',
      'Modern disk controllers reorder their own queue (NCQ), and SSDs have no head, so Linux usually uses the none, mq-deadline or bfq schedulers. The algorithms here are the underlying concepts.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'oracle-hdd',
      title: t('Demo terpandu: FCFS lalu SSTF', 'Guided demo: FCFS, then SSTF'),
      body: t(
        'Head mulai di 53.\n\n1. Jalankan FCFS. Head melayani persis sesuai antrean: 53 → 98 → 183 → 37 → 122 → 14 → 124 → 65 → 67. Lihat jalurnya di disk: head menyeberang dari 183 ke 37, lalu ke 122, lalu ke 14. Totalnya 45 + 85 + 146 + 85 + 108 + 110 + 59 + 2 = 640 silinder.\n2. Ganti ke SSTF lalu jalankan. Dari 53, silinder terdekat adalah 65 (jarak 12, lebih dekat dari 37 yang berjarak 16). Lalu 67, lalu 37, 14, dan baru naik ke 98, 122, 124, 183. Totalnya 236 silinder, kurang dari dua perlima FCFS.\n\nUrutan layanan saja sudah memangkas gerakan head secara besar-besaran, tanpa mengubah permintaan apa pun.',
        'The head starts at 53.\n\n1. Run FCFS. The head serves exactly in queue order: 53 → 98 → 183 → 37 → 122 → 14 → 124 → 65 → 67. Look at the path on the disk: the head crosses from 183 to 37, then to 122, then to 14. The total is 45 + 85 + 146 + 85 + 108 + 110 + 59 + 2 = 640 cylinders.\n2. Switch to SSTF and run. From 53 the nearest cylinder is 65 (distance 12, closer than 37 at distance 16). Then 67, then 37, 14, and only then up to 98, 122, 124, 183. The total is 236 cylinders, less than two fifths of FCFS.\n\nThe service order alone cuts head movement dramatically, without changing any request.',
      ),
    },
    {
      id: 'scan-direction',
      presetId: 'oracle-hdd',
      title: t('SCAN: arah awal itu penting', 'SCAN: the starting direction matters'),
      body: t(
        'SCAN (algoritma lift) bergerak ke satu arah, melayani setiap permintaan yang dilewati, terus sampai ujung disk, lalu berbalik.\n\n- Arah turun dari 53: 37, 14, terus ke 0, lalu berbalik ke 65, 67, 98, 122, 124, 183. Total 53 + 183 = 236.\n- Arah naik dari 53: 65, 67, 98, 122, 124, 183, terus ke 199, lalu berbalik ke 37, 14. Total 146 + 185 = 331.\n\nAntrean sama, algoritma sama, tetapi selisihnya 95 silinder hanya karena arah awal. Arah turun lebih murah di sini karena sedikit permintaan di bawah 53 dan jaraknya ke ujung bawah pendek.\n\nKeunggulan SCAN dibanding SSTF: setiap permintaan pasti dilayani paling lambat dalam dua sapuan. SSTF bisa terus melayani permintaan di sekitar head dan membiarkan permintaan jauh menunggu selamanya (starvation).',
        'SCAN (the elevator algorithm) moves in one direction, serving every request it passes, all the way to the end of the disk, then turns around.\n\n- Moving down from 53: 37, 14, on to 0, then back up to 65, 67, 98, 122, 124, 183. Total 53 + 183 = 236.\n- Moving up from 53: 65, 67, 98, 122, 124, 183, on to 199, then back down to 37, 14. Total 146 + 185 = 331.\n\nSame queue, same algorithm, but a 95-cylinder difference just from the starting direction. Moving down is cheaper here because there are few requests below 53 and the lower end is close.\n\nSCAN’s advantage over SSTF: every request is guaranteed service within at most two sweeps. SSTF can keep serving requests near the head and leave far requests waiting forever (starvation).',
      ),
    },
    {
      id: 'cscan-jump',
      presetId: 'cscan-up',
      title: t('C-SCAN dan lompatan balik', 'C-SCAN and the return jump'),
      body: t(
        'C-SCAN hanya melayani ke satu arah. Arah naik dari 53: 65, 67, 98, 122, 124, 183, terus ke 199, lalu melompat kembali ke 0 tanpa melayani apa pun, dan melayani 14, 37.\n\nGerakan saat melayani: (199 − 53) + 14 + 23 = 146 + 37 = 183 silinder. Lompatan 199 → 0 menambah 199 silinder, sehingga total termasuk lompatan menjadi 382.\n\nBuku dan soal ujian berbeda-beda dalam memperlakukan lompatan ini. Karena itu simulator menampilkan kedua angka. Saat menjawab soal, selalu tulis konvensi yang Anda pakai.\n\nMengapa repot dengan C-SCAN? Waktu tunggunya lebih merata. Pada SCAN, permintaan di dekat ujung yang baru saja dilewati harus menunggu head bolak-balik sampai dua kali panjang disk, sedangkan C-SCAN memperlakukan disk seperti lingkaran.',
        'C-SCAN only serves in one direction. Moving up from 53: 65, 67, 98, 122, 124, 183, on to 199, then it jumps back to 0 without serving anything, and serves 14, 37.\n\nServing movement: (199 − 53) + 14 + 23 = 146 + 37 = 183 cylinders. The 199 → 0 jump adds 199 cylinders, so the total including the jump is 382.\n\nTextbooks and exam questions differ in how they treat this jump. That is why the simulator shows both numbers. When answering a question, always write down the convention you use.\n\nWhy bother with C-SCAN? Its waiting times are more even. With SCAN, a request near the end that was just passed may wait for the head to travel up to twice the disk length, while C-SCAN treats the disk like a circle.',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'sstf-is-optimal',
      mistake: t(
        'Menganggap SSTF selalu memberi total gerakan paling kecil.',
        'Assuming SSTF always gives the smallest total movement.',
      ),
      why: t(
        'Memilih yang terdekat di setiap langkah terasa pasti menghasilkan yang terbaik secara keseluruhan.',
        'Picking the nearest one at every step feels like it must give the best result overall.',
      ),
      fix: t(
        'SSTF adalah strategi serakah (greedy) dan tidak dijamin optimal. Ia juga bisa membuat permintaan jauh kelaparan. Bandingkan dengan SCAN pada data yang sama.',
        'SSTF is a greedy strategy and is not guaranteed optimal. It can also starve far-away requests. Compare it with SCAN on the same data.',
      ),
    },
    {
      id: 'scan-ignores-end',
      mistake: t(
        'Berbalik di permintaan terakhir saat menghitung SCAN.',
        'Turning around at the last request when computing SCAN.',
      ),
      why: t(
        'Pergi sampai ujung tanpa permintaan terasa sia-sia, sehingga orang tanpa sadar menghitung LOOK.',
        'Travelling to the end with no request there feels wasteful, so people unknowingly compute LOOK.',
      ),
      fix: t(
        'SCAN pergi sampai silinder 0 atau 199. Berbalik di permintaan terakhir adalah varian LOOK. Periksa definisi yang dipakai soal.',
        'SCAN goes all the way to cylinder 0 or 199. Turning at the last request is the LOOK variant. Check which definition the question uses.',
      ),
    },
    {
      id: 'cscan-one-number',
      mistake: t(
        'Menuliskan satu angka total C-SCAN tanpa menyebut apakah lompatan balik dihitung.',
        'Giving a single C-SCAN total without saying whether the return jump is counted.',
      ),
      why: t(
        'Algoritma lain hanya punya satu total, sehingga C-SCAN diperlakukan sama.',
        'Other algorithms have a single total, so C-SCAN is treated the same way.',
      ),
      fix: t(
        'Tulis keduanya atau nyatakan konvensinya. Untuk antrean contoh: 183 tanpa lompatan, 382 dengan lompatan.',
        'Write both or state the convention. For the sample queue: 183 without the jump, 382 with it.',
      ),
    },
  ],
  challenges: [
    {
      id: 'b06-ch-cscan-jump',
      kind: 'concept',
      difficulty: 'intermediate',
      presetId: 'cscan-up',
      title: t('Dua jawaban untuk satu soal', 'Two answers to one question'),
      scenario: t(
        'Dua mahasiswa mengerjakan soal C-SCAN yang sama dan mendapat jawaban berbeda: satu menulis 183, yang lain 382. Keduanya yakin benar.',
        'Two students solve the same C-SCAN question and get different answers: one writes 183, the other 382. Both are sure they are right.',
      ),
      prediction: t(
        'Untuk C-SCAN arah naik dari 53, berapa gerakan head saat melayani, dan berapa bila lompatan 199 → 0 ikut dihitung?',
        'For C-SCAN moving up from 53, what is the head movement while serving, and what is it if the 199 → 0 jump is counted?',
      ),
      mission: t(
        'Jalankan C-SCAN pada preset ini dan tunjukkan kedua angka: gerakan saat melayani dan total termasuk lompatan.',
        'Run C-SCAN on this preset and show both numbers: the serving movement and the total including the jump.',
      ),
      hints: [
        t(
          'Hitung dulu gerakan dari 53 naik sampai ujung 199.',
          'First compute the movement from 53 up to the end at 199.',
        ),
        t(
          'Setelah lompatan ke 0, head melayani 14 lalu 37. Berapa jaraknya?',
          'After the jump to 0, the head serves 14 then 37. How far is that?',
        ),
        t(
          '146 + 14 + 23 = 183 saat melayani. Tambah lompatan 199: 382. Tekan "Jalankan" untuk memastikan.',
          '146 + 14 + 23 = 183 while serving. Add the 199 jump: 382. Press "Run" to confirm.',
        ),
      ],
      acceptance: t(
        'C-SCAN sudah dijalankan dengan gerakan saat melayani 183 silinder dan total termasuk lompatan 382 silinder.',
        'C-SCAN has been run with a serving movement of 183 cylinders and a total including the jump of 382 cylinders.',
      ),
      discussion: t(
        'Jawaban prediksi: 183 saat melayani dan 382 termasuk lompatan. Kedua mahasiswa benar, tetapi masing-masing memakai konvensi berbeda tanpa menyebutkannya. Lompatan balik memang memindahkan head secara fisik, jadi bila yang ditanya "total gerakan head", 382 lebih jujur. Bila yang ditanya "gerakan untuk melayani permintaan", 183 masuk akal. Pelajarannya berlaku luas: angka tanpa definisi bisa sama-sama "benar" dan tetap menyesatkan.',
        'Prediction answer: 183 while serving and 382 including the jump. Both students are right, but each used a different convention without saying so. The return jump does physically move the head, so if the question asks for "total head movement", 382 is the more honest answer. If it asks for "movement spent serving requests", 183 makes sense. The lesson applies widely: a number without a definition can be "right" and still mislead.',
      ),
    },
    {
      id: 'b06-ch-reduce-seek',
      kind: 'application',
      difficulty: 'beginner',
      presetId: 'oracle-hdd',
      title: t('Pangkas gerakan head', 'Cut the head movement'),
      scenario: t(
        'Server arsip tugas di kampus masih memakai hard disk dan melayani permintaan secara FCFS. Total gerakan head untuk antrean ini 640 silinder, dan admin ingin angka itu turun drastis.',
        'The campus assignment archive server still uses a hard disk and serves requests FCFS. Total head movement for this queue is 640 cylinders, and the admin wants that number cut drastically.',
      ),
      mission: t(
        'Pilih algoritma (dan arah, bila perlu) sehingga total gerakan head untuk antrean ini paling banyak 236 silinder.',
        'Choose an algorithm (and direction, if needed) so the total head movement for this queue is at most 236 cylinders.',
      ),
      hints: [
        t(
          'FCFS menyeberangi disk berkali-kali. Algoritma mana yang mengurangi penyeberangan itu?',
          'FCFS crosses the disk many times. Which algorithm reduces those crossings?',
        ),
        t(
          'Coba SSTF, atau SCAN dengan kedua arah, lalu bandingkan totalnya.',
          'Try SSTF, or SCAN in both directions, then compare the totals.',
        ),
        t(
          'SSTF memberi 236. SCAN arah turun juga 236, sedangkan SCAN arah naik 331.',
          'SSTF gives 236. SCAN moving down also gives 236, while SCAN moving up gives 331.',
        ),
      ],
      acceptance: t(
        'Algoritma terakhir yang dijalankan menghasilkan total gerakan head 236 silinder atau kurang.',
        'The last algorithm run gives a total head movement of 236 cylinders or less.',
      ),
      discussion: t(
        'SSTF dan SCAN arah turun sama-sama mencapai 236, dari 640 pada FCFS. Untuk server sungguhan, SCAN biasanya lebih disukai karena tidak membuat permintaan jauh kelaparan seperti SSTF. Perhatikan juga bahwa SCAN arah naik (331) jauh lebih buruk: arah awal harus dipilih dengan melihat posisi permintaan. Bila server diganti SSD, semua angka ini tidak lagi berarti, karena SSD tidak punya head yang bergerak.',
        'SSTF and SCAN moving down both reach 236, down from 640 under FCFS. For a real server, SCAN is usually preferred because it does not starve far requests the way SSTF can. Notice too that SCAN moving up (331) is much worse: the starting direction should be chosen by looking at where the requests are. If the server switched to an SSD, none of these numbers would matter, since an SSD has no moving head.',
      ),
    },
  ],
  quiz: [
    {
      id: 'b06-q1-fcfs-total',
      prompt: t(
        'Head di 53, antrean 98, 183, 37, 122, 14, 124, 65, 67. Berapa total gerakan head dengan FCFS?',
        'Head at 53, queue 98, 183, 37, 122, 14, 124, 65, 67. What is the total head movement under FCFS?',
      ),
      options: [
        {
          id: 'a',
          text: t('236 silinder.', '236 cylinders.'),
          feedback: t(
            '236 adalah hasil SSTF atau SCAN arah turun.',
            '236 is the result for SSTF or SCAN moving down.',
          ),
        },
        {
          id: 'b',
          text: t('640 silinder.', '640 cylinders.'),
          feedback: t(
            'Benar. 45 + 85 + 146 + 85 + 108 + 110 + 59 + 2 = 640.',
            'Correct. 45 + 85 + 146 + 85 + 108 + 110 + 59 + 2 = 640.',
          ),
        },
        {
          id: 'c',
          text: t('169 silinder, selisih silinder terbesar dan terkecil.', '169 cylinders, the gap between the largest and smallest cylinder.'),
          feedback: t(
            'Itu jarak minimum bila disk disapu sekali. FCFS menyeberang bolak-balik berkali-kali.',
            'That is the minimum for a single sweep. FCFS crosses back and forth many times.',
          ),
        },
        {
          id: 'd',
          text: t('710 silinder, jumlah semua nomor silinder dalam antrean.', '710 cylinders, the sum of every cylinder number in the queue.'),
          feedback: t(
            'Biaya adalah jarak antarposisi berturut-turut, bukan jumlah nomor silinder.',
            'Cost is the distance between successive positions, not the sum of cylinder numbers.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'FCFS melayani sesuai urutan antrean: |98 − 53| + |183 − 98| + |37 − 183| + |122 − 37| + |14 − 122| + |124 − 14| + |65 − 124| + |67 − 65| = 45 + 85 + 146 + 85 + 108 + 110 + 59 + 2 = 640. Penyeberangan panjang seperti 183 → 37 yang membuatnya mahal.',
        'FCFS serves in queue order: |98 − 53| + |183 − 98| + |37 − 183| + |122 − 37| + |14 − 122| + |124 − 14| + |65 − 124| + |67 − 65| = 45 + 85 + 146 + 85 + 108 + 110 + 59 + 2 = 640. Long crossings such as 183 → 37 are what make it expensive.',
      ),
    },
    {
      id: 'b06-q2-sstf-first',
      prompt: t(
        'Dengan SSTF dari head 53, silinder mana yang dilayani pertama kali, dan apa risiko utama SSTF?',
        'With SSTF from head 53, which cylinder is served first, and what is SSTF’s main risk?',
      ),
      options: [
        {
          id: 'a',
          text: t('37; risikonya gerakan total selalu lebih besar dari FCFS.', '37; its risk is that total movement is always larger than FCFS.'),
          feedback: t(
            '37 berjarak 16, sedangkan 65 berjarak 12. Lagi pula SSTF biasanya jauh lebih hemat dari FCFS.',
            '37 is 16 away, while 65 is 12 away. Besides, SSTF is usually far cheaper than FCFS.',
          ),
        },
        {
          id: 'b',
          text: t('98; risikonya permintaan pertama selalu dilayani terakhir.', '98; its risk is that the first request is always served last.'),
          feedback: t(
            'SSTF tidak melihat urutan antrean, hanya jarak. 98 tidak terdekat dari 53.',
            'SSTF ignores queue order and looks only at distance. 98 is not nearest to 53.',
          ),
        },
        {
          id: 'c',
          text: t('65; risikonya permintaan yang jauh bisa kelaparan (starvation).', '65; its risk is that far requests can starve.'),
          feedback: t(
            'Benar. Selama ada permintaan baru di dekat head, permintaan jauh bisa terus tertunda.',
            'Correct. As long as new requests keep appearing near the head, far requests can be postponed indefinitely.',
          ),
        },
        {
          id: 'd',
          text: t('14; risikonya head harus selalu ke ujung disk.', '14; its risk is that the head must always reach the disk’s end.'),
          feedback: t(
            '14 adalah yang terjauh di bawah. Pergi ke ujung disk adalah ciri SCAN, bukan SSTF.',
            '14 is the furthest below. Going to the disk’s end is a SCAN trait, not SSTF.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Dari 53, jarak ke 65 adalah 12 dan ke 37 adalah 16, jadi SSTF memilih 65. Urutan lengkapnya 65, 67, 37, 14, 98, 122, 124, 183 dengan total 236. SSTF serakah: ia hemat untuk antrean tetap, tetapi pada sistem dengan permintaan yang terus datang, permintaan jauh bisa tidak pernah dilayani.',
        'From 53, the distance to 65 is 12 and to 37 is 16, so SSTF picks 65. The full order is 65, 67, 37, 14, 98, 122, 124, 183 with a total of 236. SSTF is greedy: it is efficient on a fixed queue, but in a system where requests keep arriving, far requests may never be served.',
      ),
    },
    {
      id: 'b06-q3-scan-direction',
      prompt: t(
        'Untuk antrean yang sama dengan head di 53, berapa total gerakan SCAN arah naik (ke 199) dibandingkan arah turun (ke 0)?',
        'For the same queue with the head at 53, what is SCAN’s total movement moving up (to 199) compared with moving down (to 0)?',
      ),
      options: [
        {
          id: 'a',
          text: t('Naik 331, turun 236.', 'Up 331, down 236.'),
          feedback: t(
            'Benar. Arah awal mengubah total sebesar 95 silinder.',
            'Correct. The starting direction changes the total by 95 cylinders.',
          ),
        },
        {
          id: 'b',
          text: t('Keduanya 236, karena arah tidak berpengaruh.', 'Both 236, because direction has no effect.'),
          feedback: t(
            'Arah berpengaruh besar pada SCAN karena head harus sampai ke ujung sebelum berbalik.',
            'Direction matters a lot in SCAN because the head must reach the end before turning.',
          ),
        },
        {
          id: 'c',
          text: t('Naik 299, turun 236.', 'Up 299, down 236.'),
          feedback: t(
            '299 adalah LOOK arah naik, yang berbalik di 183 dan tidak pergi ke 199.',
            '299 is LOOK moving up, which turns at 183 instead of going to 199.',
          ),
        },
        {
          id: 'd',
          text: t('Naik 236, turun 331.', 'Up 236, down 331.'),
          feedback: t(
            'Angkanya tertukar. Arah turun lebih murah karena ujung bawah dekat dan hanya ada dua permintaan di bawah 53.',
            'The numbers are swapped. Moving down is cheaper because the lower end is close and only two requests lie below 53.',
          ),
        },
      ],
      correctOptionId: 'a',
      explanation: t(
        'Arah turun: 53 → 37 → 14 → 0 (53 silinder), lalu 0 → 183 (183 silinder), total 236. Arah naik: 53 → 199 (146), lalu 199 → 14 (185), total 331. Karena SCAN selalu pergi sampai ujung, arah awal yang buruk memaksa head menempuh hampir seluruh disk dua kali.',
        'Moving down: 53 → 37 → 14 → 0 (53 cylinders), then 0 → 183 (183 cylinders), total 236. Moving up: 53 → 199 (146), then 199 → 14 (185), total 331. Since SCAN always travels to the end, a poor starting direction forces the head across almost the whole disk twice.',
      ),
    },
    {
      id: 'b06-q4-cscan-numbers',
      prompt: t(
        'C-SCAN arah naik dari 53 pada silinder 0–199. Pernyataan mana yang paling tepat?',
        'C-SCAN moving up from 53 on cylinders 0–199. Which statement is most accurate?',
      ),
      options: [
        {
          id: 'a',
          text: t('Totalnya 183, dan lompatan balik tidak pernah dihitung.', 'The total is 183, and the return jump is never counted.'),
          feedback: t(
            'Sebagian buku memang tidak menghitungnya, tetapi head tetap bergerak secara fisik. "Tidak pernah" terlalu kuat.',
            'Some textbooks do leave it out, but the head still physically moves. "Never" is too strong.',
          ),
        },
        {
          id: 'b',
          text: t('Totalnya 382, dan 183 adalah salah hitung.', 'The total is 382, and 183 is a miscalculation.'),
          feedback: t(
            '183 bukan salah hitung; itu gerakan saat melayani, dengan konvensi berbeda.',
            '183 is not a miscalculation; it is the serving movement, under a different convention.',
          ),
        },
        {
          id: 'c',
          text: t('Gerakan saat melayani 183; termasuk lompatan 199 → 0 menjadi 382. Konvensinya harus dinyatakan.', 'Serving movement is 183; including the 199 → 0 jump it is 382. The convention must be stated.'),
          feedback: t(
            'Benar. Itulah sebabnya simulator menampilkan kedua angka.',
            'Correct. That is why the simulator shows both numbers.',
          ),
        },
        {
          id: 'd',
          text: t('Totalnya 331, sama dengan SCAN arah naik.', 'The total is 331, the same as SCAN moving up.'),
          feedback: t(
            'SCAN berbalik dan melayani 37 lalu 14 saat turun. C-SCAN melompat ke 0 dan melayani 14 lalu 37 saat naik lagi.',
            'SCAN turns and serves 37 then 14 on the way down. C-SCAN jumps to 0 and serves 14 then 37 going up again.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'C-SCAN naik: 53 → 199 (146), lompat 199 → 0 (199), lalu 0 → 14 → 37 (37). Tanpa lompatan: 146 + 37 = 183. Dengan lompatan: 183 + 199 = 382. Kedua angka sah, asalkan konvensinya disebutkan.',
        'C-SCAN up: 53 → 199 (146), jump 199 → 0 (199), then 0 → 14 → 37 (37). Without the jump: 146 + 37 = 183. With the jump: 183 + 199 = 382. Both numbers are valid, provided the convention is stated.',
      ),
    },
  ],
  glossary: [
    {
      id: 'seek',
      term: t('Seek (gerakan head)', 'Seek (head movement)'),
      definition: t(
        'Perpindahan head disk dari satu silinder ke silinder lain. Di modul ini biayanya adalah selisih nomor silinder.',
        'Moving the disk head from one cylinder to another. In this module its cost is the difference in cylinder numbers.',
      ),
    },
    {
      id: 'sstf',
      term: t('SSTF (shortest seek time first)', 'SSTF (shortest seek time first)'),
      definition: t(
        'Algoritma yang selalu melayani permintaan terdekat dari posisi head sekarang. Hemat tetapi bisa membuat permintaan jauh kelaparan.',
        'An algorithm that always serves the request nearest the current head position. Efficient, but can starve far requests.',
      ),
    },
    {
      id: 'scan',
      term: t('SCAN (algoritma lift)', 'SCAN (elevator algorithm)'),
      definition: t(
        'Head bergerak ke satu arah sampai ujung disk sambil melayani permintaan, lalu berbalik.',
        'The head moves one way to the end of the disk serving requests, then turns around.',
      ),
    },
    {
      id: 'c-scan',
      term: t('C-SCAN', 'C-SCAN'),
      definition: t(
        'Seperti SCAN, tetapi hanya melayani ke satu arah. Setelah sampai di ujung, head melompat kembali ke ujung lain tanpa melayani.',
        'Like SCAN, but serves in one direction only. After reaching the end, the head jumps back to the other end without serving.',
      ),
    },
  ],
  sources: [
    {
      id: 'os-concepts-10', title: 'Silberschatz, Galvin & Gagne, Operating System Concepts (§11.2 HDD Scheduling)',
      url: 'https://www.os-book.com/OS10/', version: '10th edition, Wiley 2018', accessedOn: ACCESSED_ON,
    },
    {
      id: 'ostep-37', title: 'Arpaci-Dusseau & Arpaci-Dusseau, Operating Systems: Three Easy Pieces (Ch. 37 Hard Disk Drives)',
      url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/', version: 'Version 1.10', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'cost = sum of |next - current| over the service order',
    'FCFS:   serve in queue order',
    'SSTF:   repeat: serve the nearest remaining request (tie: smaller cylinder)',
    'SCAN:   serve requests in direction, go to the end (0 or max), reverse, serve the rest',
    'C-SCAN: serve requests upward, go to max, jump to 0 (counted only in total), serve the rest upward',
  ],
  messages,
};
