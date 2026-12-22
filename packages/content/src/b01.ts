import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the B01 simulator may emit. The content test checks both locales for each. */
export const B01_MESSAGE_KEYS = [
  'b01.preset.idleGapOracle.title', 'b01.preset.idleGapOracle.desc',
  'b01.preset.convoyEffect.title', 'b01.preset.convoyEffect.desc',
  'b01.preset.rrQuantum.title', 'b01.preset.rrQuantum.desc',
  'b01.act.run', 'b01.act.setAlgorithm', 'b01.act.setQuantum', 'b01.act.editProcesses',
  'b01.exp.run', 'b01.exp.idle', 'b01.exp.config',
  'b01.pred.nextProcess',
  'b01.err.zeroQuantum', 'b01.err.invalidProcess', 'b01.err.limitReason',
  'b01.grade.pass', 'b01.grade.fail',
] as const;

export type B01MessageKey = (typeof B01_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const B01_MESSAGE_PARAMS: Partial<Record<B01MessageKey, readonly string[]>> = {
  'b01.exp.run': ['algorithm', 'avgWait', 'avgTurnaround'],
  'b01.exp.idle': ['from', 'to'],
  'b01.exp.config': ['algorithm'],
};

const messages: Record<B01MessageKey, LocalizedText> = {
  'b01.preset.idleGapOracle.title': t('Empat proses dengan jeda idle', 'Four processes with an idle gap'),
  'b01.preset.idleGapOracle.desc': t(
    'P1 (tiba 0, burst 5, prioritas 2), P2 (1, 3, 1), P3 (2, 1, 3), dan P4 (12, 2, 1). CPU menganggur dari t = 9 sampai t = 12 karena P4 belum tiba. Bandingkan semua algoritma pada data yang sama.',
    'P1 (arrives 0, burst 5, priority 2), P2 (1, 3, 1), P3 (2, 1, 3) and P4 (12, 2, 1). The CPU is idle from t = 9 to t = 12 because P4 has not arrived. Compare every algorithm on the same data.',
  ),
  'b01.preset.convoyEffect.title': t('Efek konvoi', 'Convoy effect'),
  'b01.preset.convoyEffect.desc': t(
    'Satu proses panjang tiba lebih dulu, disusul beberapa proses pendek. Dengan FCFS, proses pendek terjebak menunggu di belakang proses panjang. Bandingkan dengan SJF.',
    'One long process arrives first, followed by several short ones. Under FCFS the short processes get stuck waiting behind the long one. Compare with SJF.',
  ),
  'b01.preset.rrQuantum.title': t('Round Robin dan kuantum', 'Round Robin and the quantum'),
  'b01.preset.rrQuantum.desc': t(
    'Data P1–P4 yang sama dengan preset jeda idle, dijalankan dengan Round Robin kuantum 2. Ubah kuantum dan amati Gantt serta rata-rata waktu tunggu.',
    'The same P1–P4 data as the idle-gap preset, run with Round Robin at quantum 2. Change the quantum and watch the Gantt chart and the average waiting time.',
  ),
  'b01.act.run': t('Jalankan penjadwalan', 'Run the schedule'),
  'b01.act.setAlgorithm': t('Pilih algoritma', 'Choose algorithm'),
  'b01.act.setQuantum': t('Atur kuantum', 'Set quantum'),
  'b01.act.editProcesses': t('Ubah daftar proses', 'Edit processes'),
  'b01.exp.run': t(
    '{algorithm} selesai. Rata-rata waktu tunggu {avgWait}, rata-rata turnaround {avgTurnaround}. Ingat: TAT = selesai − tiba, WT = TAT − burst.',
    '{algorithm} finished. Average waiting time {avgWait}, average turnaround {avgTurnaround}. Remember: TAT = completion − arrival, WT = TAT − burst.',
  ),
  'b01.exp.idle': t(
    'CPU menganggur dari t = {from} sampai t = {to} karena tidak ada proses yang sudah tiba. Waktu idle tidak dihitung sebagai waktu tunggu proses mana pun.',
    'The CPU is idle from t = {from} to t = {to} because no process has arrived. Idle time does not count as waiting time for any process.',
  ),
  'b01.exp.config': t(
    'Algoritma diatur ke {algorithm}. Seri diputus berdasarkan waktu tiba, lalu ID proses. Angka prioritas kecil berarti prioritas tinggi.',
    'Algorithm set to {algorithm}. Ties are broken by arrival time, then by process ID. A smaller priority number means a higher priority.',
  ),
  'b01.pred.nextProcess': t(
    'CPU baru saja kosong. Proses mana yang akan dipilih berikutnya oleh algoritma ini? Tebak sebelum melanjutkan.',
    'The CPU has just become free. Which process will this algorithm pick next? Guess before continuing.',
  ),
  'b01.err.zeroQuantum': t(
    'Kuantum harus bilangan bulat positif. Kuantum 0 atau negatif membuat Round Robin tidak pernah menjalankan proses. Pengaturan lama tetap dipakai.',
    'The quantum must be a positive integer. A quantum of 0 or less would let Round Robin never run a process. The previous setting is kept.',
  ),
  'b01.err.invalidProcess': t(
    'Data proses tidak valid. Waktu tiba harus ≥ 0, burst harus > 0, prioritas harus bilangan bulat, dan setiap ID harus unik. Daftar proses tidak berubah.',
    'Invalid process data. Arrival must be ≥ 0, burst must be > 0, priority must be an integer, and every ID must be unique. The process list is unchanged.',
  ),
  'b01.err.limitReason': t(
    'Jumlah proses dan panjang waktu dibatasi agar diagram Gantt tetap terbaca. Penjadwal nyata mengelola ribuan thread.',
    'The number of processes and the time span are capped so the Gantt chart stays readable. Real schedulers manage thousands of threads.',
  ),
  'b01.grade.pass': t(
    'Berhasil. Jadwal dan angka rata-ratanya sesuai syarat misi.',
    'Well done. The schedule and its averages meet the mission conditions.',
  ),
  'b01.grade.fail': t(
    'Belum sesuai misi. Periksa algoritma, kuantum, dan data proses yang dipakai, lalu jalankan lagi.',
    'Not matching the mission yet. Check the algorithm, quantum and process data in use, then run it again.',
  ),
};

export const B01_CONTENT: ModuleContent = {
  moduleId: 'B01',
  contentVersion: 1,
  summary: t(
    'Penjadwal CPU memutuskan proses mana yang berjalan saat CPU kosong. Modul ini membandingkan FCFS, SJF (non-preemptive dan SRTF), Round Robin, dan Priority lewat diagram Gantt serta waktu tunggu, turnaround, dan respons, termasuk saat CPU menganggur.',
    'A CPU scheduler decides which process runs when the CPU is free. This module compares FCFS, SJF (non-preemptive and SRTF), Round Robin and Priority through Gantt charts and waiting, turnaround and response times, including when the CPU sits idle.',
  ),
  objectives: [
    t(
      'Menggambar diagram Gantt untuk FCFS, SJF, SRTF, Round Robin, dan Priority dari tabel waktu tiba, burst, dan prioritas, termasuk jeda idle.',
      'Draw the Gantt chart for FCFS, SJF, SRTF, Round Robin and Priority from a table of arrival, burst and priority, including idle gaps.',
    ),
    t(
      'Menghitung waktu tunggu, turnaround, dan respons per proses serta rata-ratanya dengan rumus TAT = CT − AT, WT = TAT − BT, dan RT = mulai pertama − AT.',
      'Compute per-process waiting, turnaround and response times and their averages with TAT = CT − AT, WT = TAT − BT and RT = first start − AT.',
    ),
    t(
      'Menerapkan konvensi tie-break dan preemption yang dinyatakan, termasuk aturan antrean Round Robin saat proses baru tiba bersamaan dengan habisnya kuantum.',
      'Apply the stated tie-break and preemption conventions, including the Round Robin queue rule when a process arrives exactly as a quantum expires.',
    ),
    t(
      'Menjelaskan kompromi antaralgoritma: efek konvoi pada FCFS, starvation pada Priority dan SJF, serta pengaruh besar kecilnya kuantum Round Robin.',
      'Explain the trade-offs between algorithms: the convoy effect in FCFS, starvation in Priority and SJF, and the effect of a large or small Round Robin quantum.',
    ),
  ],
  analogy: {
    text: t(
      'Bayangkan satu mesin fotokopi di perpustakaan kampus. FCFS melayani sesuai urutan datang. SJF mendahulukan yang halamannya paling sedikit. Round Robin memberi setiap orang jatah, misalnya 2 menit, lalu orang itu kembali ke belakang antrean bila belum selesai. Priority mendahulukan yang punya kartu prioritas, misalnya dosen yang akan mengajar.',
      'Picture a single photocopier in the campus library. FCFS serves people in order of arrival. SJF lets whoever has the fewest pages go first. Round Robin gives everyone a time slice, say 2 minutes, and anyone not finished goes back to the end of the line. Priority lets someone with a priority card, such as a lecturer about to teach, go first.',
    ),
    limits: t(
      'Analogi ini berhenti berlaku di beberapa titik. Di perpustakaan kita bisa bertanya berapa halaman yang dibawa seseorang, sedangkan sistem operasi tidak tahu lama burst CPU berikutnya dan harus memperkirakannya. Berganti orang di mesin fotokopi butuh waktu, sedangkan simulator menganggap context switch gratis. Komputer modern juga punya banyak inti CPU, bukan satu mesin.',
      'The analogy breaks down in a few places. In a library we can ask how many pages someone has, while an operating system does not know the length of the next CPU burst and must estimate it. Swapping people at the photocopier takes time, while the simulator treats a context switch as free. Modern computers also have many CPU cores, not a single machine.',
    ),
  },
  example: t(
    'Data: P1 (tiba 0, burst 5), P2 (1, 3), P3 (2, 1), P4 (12, 2). FCFS menjalankan P1 0–5, P2 5–8, P3 8–9, lalu CPU idle 9–12, lalu P4 12–14. Waktu tunggu: P1 0, P2 4, P3 6, P4 0, rata-rata 2,5. SJF non-preemptive memilih P3 sebelum P2 pada t = 5 karena burst-nya lebih pendek: P1 0–5, P3 5–6, P2 6–9, idle 9–12, P4 12–14. Waktu tunggu: 0, 5, 3, 0, rata-rata 2,0. P4 tidak menunggu sama sekali, karena CPU sudah kosong saat ia tiba.',
    'Data: P1 (arrives 0, burst 5), P2 (1, 3), P3 (2, 1), P4 (12, 2). FCFS runs P1 0–5, P2 5–8, P3 8–9, then the CPU is idle 9–12, then P4 12–14. Waiting times: P1 0, P2 4, P3 6, P4 0, average 2.5. Non-preemptive SJF picks P3 before P2 at t = 5 because its burst is shorter: P1 0–5, P3 5–6, P2 6–9, idle 9–12, P4 12–14. Waiting times: 0, 5, 3, 0, average 2.0. P4 does not wait at all, because the CPU is already free when it arrives.',
  ),
  modelLimits: [
    t(
      'Lama burst CPU diketahui di muka. Penjadwal nyata tidak tahu burst berikutnya, sehingga SJF dan SRTF nyata harus memperkirakannya, misalnya dengan rata-rata eksponensial dari burst sebelumnya.',
      'CPU burst lengths are known in advance. A real scheduler does not know the next burst, so real SJF and SRTF must estimate it, for example with an exponential average of past bursts.',
    ),
    t(
      'Satu CPU, context switch dianggap 0, dan tidak ada burst I/O. Penjadwal nyata (Linux EEVDF atau CFS, Windows dengan prioritas bertingkat) memakai banyak inti, prioritas dinamis, dan penyeimbangan beban.',
      'One CPU, context switches cost 0, and there are no I/O bursts. Real schedulers (Linux EEVDF or CFS, Windows multilevel priority) use many cores, dynamic priorities and load balancing.',
    ),
    t(
      'Konvensi simulator: angka prioritas kecil = prioritas tinggi. Seri (burst, sisa waktu, atau prioritas sama) diputus berdasarkan waktu tiba, lalu ID proses. Proses yang sedang berjalan hanya di-preempt oleh proses yang benar-benar lebih baik, bukan yang setara.',
      'Simulator conventions: a smaller priority number = higher priority. Ties (equal burst, remaining time or priority) are broken by arrival time, then process ID. A running process is preempted only by a strictly better process, not an equal one.',
    ),
    t(
      'Round Robin: proses yang tiba tepat saat kuantum habis masuk antrean siap sebelum proses yang baru di-preempt. Kuantum harus bilangan bulat positif; 0 atau negatif ditolak. Bila antrean kosong saat kuantum habis, proses yang sama langsung lanjut.',
      'Round Robin: a process arriving exactly when a quantum expires joins the ready queue before the process just preempted. The quantum must be a positive integer; 0 or negative is refused. If the queue is empty when the quantum expires, the same process simply continues.',
    ),
    t(
      'SJF non-preemptive dan SRTF (preemptive) adalah dua algoritma berbeda, begitu pula Priority non-preemptive dan Priority preemptive. Starvation pada Priority dan SJF disebut di materi; aging hanya dibahas secara konseptual dan tidak disimulasikan.',
      'Non-preemptive SJF and SRTF (preemptive) are two different algorithms, as are non-preemptive and preemptive Priority. Starvation in Priority and SJF is covered in the lessons; aging is discussed conceptually only and is not simulated.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'idle-gap-oracle',
      title: t('Demo terpandu: FCFS dan jeda idle', 'Guided demo: FCFS and the idle gap'),
      body: t(
        'Pilih FCFS lalu jalankan. Perhatikan diagram Gantt dari kiri ke kanan.\n\n1. P1 tiba pada t = 0 dan berjalan sampai t = 5. P2 dan P3 sudah tiba tetapi harus menunggu.\n2. P2 berjalan 5–8, lalu P3 berjalan 8–9.\n3. Pada t = 9 semua proses yang sudah tiba telah selesai, tetapi P4 baru tiba pada t = 12. CPU menganggur 9–12. Jeda ini harus terlihat di Gantt.\n4. P4 berjalan 12–14 tanpa menunggu.\n\nSebelum melihat tabel hasil, hitung waktu tunggu P3: ia tiba pada 2, selesai pada 9, burst-nya 1. TAT = 9 − 2 = 7, WT = 7 − 1 = 6. Rata-rata waktu tunggu keempat proses adalah (0 + 4 + 6 + 0) / 4 = 2,5.',
        'Choose FCFS and run it. Read the Gantt chart from left to right.\n\n1. P1 arrives at t = 0 and runs until t = 5. P2 and P3 have arrived but must wait.\n2. P2 runs 5–8, then P3 runs 8–9.\n3. At t = 9 every arrived process is done, but P4 only arrives at t = 12. The CPU is idle 9–12. This gap must show in the Gantt chart.\n4. P4 runs 12–14 without waiting.\n\nBefore looking at the results table, compute P3’s waiting time: it arrives at 2, completes at 9, and its burst is 1. TAT = 9 − 2 = 7, WT = 7 − 1 = 6. The average waiting time of the four processes is (0 + 4 + 6 + 0) / 4 = 2.5.',
      ),
    },
    {
      id: 'metrics',
      presetId: 'idle-gap-oracle',
      title: t('Tiga ukuran: turnaround, waktu tunggu, respons', 'Three measures: turnaround, waiting, response'),
      body: t(
        'Untuk setiap proses dengan waktu tiba AT, burst BT, dan waktu selesai CT:\n\n- Turnaround time: TAT = CT − AT, total waktu sejak tiba sampai selesai.\n- Waiting time: WT = TAT − BT, waktu di antrean siap tanpa memakai CPU.\n- Response time: RT = waktu mulai pertama − AT, seberapa cepat proses pertama kali mendapat CPU.\n\nUntuk FCFS dan SJF non-preemptive, RT = WT karena proses tidak pernah dihentikan di tengah. Untuk algoritma preemptive keduanya bisa berbeda: pada Round Robin kuantum 2, P1 mulai pada t = 0 (RT = 0) tetapi total menunggu 4 karena berkali-kali kembali ke antrean.\n\nJeda idle tidak menambah waktu tunggu siapa pun. P4 tiba pada t = 12 dan langsung berjalan, jadi WT-nya 0, bukan 3 dan bukan −3.',
        'For each process with arrival AT, burst BT and completion time CT:\n\n- Turnaround time: TAT = CT − AT, the total time from arrival to completion.\n- Waiting time: WT = TAT − BT, the time spent in the ready queue without the CPU.\n- Response time: RT = first start − AT, how quickly the process first gets the CPU.\n\nFor FCFS and non-preemptive SJF, RT = WT because a process is never stopped midway. For preemptive algorithms the two can differ: in Round Robin with quantum 2, P1 starts at t = 0 (RT = 0) but waits 4 in total because it keeps going back to the queue.\n\nIdle gaps add to nobody’s waiting time. P4 arrives at t = 12 and runs immediately, so its WT is 0, not 3 and not −3.',
      ),
    },
    {
      id: 'sjf-srtf',
      presetId: 'convoy-effect',
      title: t('SJF, SRTF, dan efek konvoi', 'SJF, SRTF and the convoy effect'),
      body: t(
        'Efek konvoi terjadi saat proses pendek terjebak di belakang proses panjang. Contoh: tiga proses tiba bersamaan pada t = 0 dengan burst 8, 1, dan 1. FCFS (urut ID) memberi waktu tunggu 0, 8, dan 9, rata-rata sekitar 5,67. SJF menjalankan kedua proses pendek dulu: waktu tunggu 2, 0, dan 1, rata-rata 1.\n\nSJF non-preemptive hanya memilih saat CPU kosong; proses yang berjalan tidak dihentikan. SRTF (Shortest Remaining Time First) adalah versi preemptive: setiap kali proses baru tiba, penjadwal membandingkan sisa waktunya dengan sisa waktu proses yang berjalan dan menukar bila yang baru benar-benar lebih pendek. Pada data P1–P4, SRTF menghasilkan rata-rata waktu tunggu 1,25, lebih rendah dari SJF (2,0).\n\nHarganya: proses panjang bisa terus tertunda bila proses pendek terus berdatangan (starvation). Selain itu, kedua algoritma butuh lama burst yang di dunia nyata hanya bisa diperkirakan.',
        'The convoy effect happens when short processes get stuck behind a long one. Example: three processes arrive together at t = 0 with bursts 8, 1 and 1. FCFS (in ID order) gives waiting times 0, 8 and 9, an average of about 5.67. SJF runs both short processes first: waiting times 2, 0 and 1, an average of 1.\n\nNon-preemptive SJF chooses only when the CPU is free; a running process is not stopped. SRTF (Shortest Remaining Time First) is the preemptive version: whenever a new process arrives, the scheduler compares its remaining time with that of the running process and switches if the newcomer is strictly shorter. On the P1–P4 data, SRTF gives an average waiting time of 1.25, lower than SJF (2.0).\n\nThe price: a long process can be postponed again and again if short ones keep arriving (starvation). Both algorithms also need burst lengths that in practice can only be estimated.',
      ),
    },
    {
      id: 'round-robin',
      presetId: 'rr-quantum',
      title: t('Round Robin: kuantum dan urutan antrean', 'Round Robin: the quantum and queue order'),
      body: t(
        'Round Robin memberi setiap proses jatah waktu sebesar kuantum q. Bila proses belum selesai saat jatahnya habis, ia di-preempt dan kembali ke belakang antrean siap.\n\nKonvensi penting: proses yang tiba tepat saat kuantum habis masuk antrean sebelum proses yang di-preempt. Pada data P1–P4 dengan q = 2, P1 berjalan 0–2. P2 tiba pada t = 1 dan P3 pada t = 2, jadi antrean pada t = 2 adalah [P2, P3, P1]. Gantt lengkapnya: P1 0–2, P2 2–4, P3 4–5, P1 5–7, P2 7–8, P1 8–9, idle 9–12, P4 12–14. Rata-rata waktu tunggu 2,5, tetapi rata-rata waktu respons hanya 0,75, jauh lebih baik dari FCFS (2,5).\n\nUkuran kuantum menentukan karakter RR. Bila q ≥ burst terpanjang, tidak ada proses yang di-preempt dan RR menjadi sama dengan FCFS. Bila q sangat kecil, respons cepat tetapi di sistem nyata biaya context switch membengkak. Rata-rata waktu tunggu tidak selalu turun saat q mengecil: pada data ini q = 1 memberi 2,0, q = 2 dan q = 3 memberi 2,5, sedangkan q = 4 malah 3,0.',
        'Round Robin gives every process a time slice of q, the quantum. If a process is not done when its slice runs out, it is preempted and goes to the back of the ready queue.\n\nAn important convention: a process arriving exactly when a quantum expires joins the queue before the preempted process. On the P1–P4 data with q = 2, P1 runs 0–2. P2 arrives at t = 1 and P3 at t = 2, so the queue at t = 2 is [P2, P3, P1]. The full Gantt chart: P1 0–2, P2 2–4, P3 4–5, P1 5–7, P2 7–8, P1 8–9, idle 9–12, P4 12–14. The average waiting time is 2.5, but the average response time is only 0.75, much better than FCFS (2.5).\n\nThe quantum size shapes RR. If q ≥ the longest burst, no process is ever preempted and RR becomes the same as FCFS. If q is very small, response is fast but in a real system the context-switch cost balloons. The average waiting time does not always fall as q shrinks: on this data q = 1 gives 2.0, q = 2 and q = 3 give 2.5, while q = 4 gives 3.0.',
      ),
    },
    {
      id: 'priority',
      presetId: 'idle-gap-oracle',
      title: t('Priority, starvation, dan aging', 'Priority, starvation and aging'),
      body: t(
        'Pada Priority scheduling, proses dengan prioritas tertinggi dijalankan lebih dulu. Di simulator, angka kecil berarti prioritas tinggi (sistem lain bisa memakai kebalikannya, jadi selalu periksa konvensinya).\n\nPada data P1–P4, Priority non-preemptive menghasilkan jadwal yang sama dengan FCFS. Alasannya: saat P1 selesai pada t = 5, proses dengan prioritas tertinggi (P2, prioritas 1) kebetulan juga yang paling awal tiba. Priority preemptive berbeda: P2 tiba pada t = 1 dengan prioritas lebih tinggi dari P1, jadi P1 dihentikan. Jadwalnya P1 0–1, P2 1–4, P1 4–8, P3 8–9, idle 9–12, P4 12–14, dengan rata-rata waktu tunggu 2,25.\n\nMasalah utama Priority adalah starvation: proses berprioritas rendah bisa menunggu tanpa batas bila proses berprioritas tinggi terus berdatangan. Solusi konseptualnya adalah aging, yaitu menaikkan prioritas proses secara bertahap selama ia menunggu. Aging tidak disimulasikan di modul ini.',
        'In Priority scheduling, the process with the highest priority runs first. In the simulator a small number means high priority (other systems may use the opposite, so always check the convention).\n\nOn the P1–P4 data, non-preemptive Priority gives the same schedule as FCFS. The reason: when P1 finishes at t = 5, the highest-priority process (P2, priority 1) also happens to be the earliest arrival. Preemptive Priority differs: P2 arrives at t = 1 with a higher priority than P1, so P1 is stopped. The schedule is P1 0–1, P2 1–4, P1 4–8, P3 8–9, idle 9–12, P4 12–14, with an average waiting time of 2.25.\n\nThe main problem with Priority is starvation: a low-priority process can wait forever if high-priority processes keep arriving. The conceptual fix is aging, which gradually raises a process’s priority while it waits. Aging is not simulated in this module.',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'idle-counted-as-wait',
      mistake: t(
        'Menghitung jeda idle sebagai waktu tunggu proses yang datang setelahnya.',
        'Counting an idle gap as waiting time for the process that arrives after it.',
      ),
      why: t(
        'Melihat P4 mulai pada t = 12 setelah P3 selesai pada t = 9 membuat jarak 3 satuan terasa seperti antrean. Padahal P4 belum ada di sistem sebelum t = 12.',
        'Seeing P4 start at t = 12 after P3 ends at t = 9 makes the 3-unit gap feel like queueing. But P4 is not in the system before t = 12.',
      ),
      fix: t(
        'Selalu hitung dari waktu tiba: WT = (CT − AT) − BT. Untuk P4: (14 − 12) − 2 = 0.',
        'Always count from the arrival time: WT = (CT − AT) − BT. For P4: (14 − 12) − 2 = 0.',
      ),
    },
    {
      id: 'rr-queue-order',
      mistake: t(
        'Menaruh proses yang di-preempt di depan proses yang tiba bersamaan pada Round Robin.',
        'Putting the preempted process ahead of a process that arrives at the same moment in Round Robin.',
      ),
      why: t(
        'Proses yang di-preempt terasa "lebih dulu ada", sehingga mudah ditaruh di depan. Konvensi simulator justru memasukkan pendatang baru lebih dulu.',
        'The preempted process feels like it "was there first", so it is easy to put it in front. The simulator’s convention adds the newcomer first.',
      ),
      fix: t(
        'Pada setiap akhir kuantum, masukkan dulu semua proses yang tiba pada saat itu, lalu proses yang di-preempt. Pada q = 2 dan t = 2, antreannya [P2, P3, P1].',
        'At every quantum boundary, first add every process arriving at that moment, then the preempted process. At q = 2 and t = 2 the queue is [P2, P3, P1].',
      ),
    },
    {
      id: 'sjf-is-srtf',
      mistake: t(
        'Menganggap SJF selalu menghentikan proses yang sedang berjalan bila ada proses lebih pendek.',
        'Assuming SJF always stops the running process when a shorter one shows up.',
      ),
      why: t(
        'Nama "SJF" sering dipakai longgar untuk dua algoritma. SJF non-preemptive hanya memilih saat CPU kosong; yang menghentikan proses adalah SRTF.',
        'The name "SJF" is often used loosely for two algorithms. Non-preemptive SJF chooses only when the CPU is free; the one that stops processes is SRTF.',
      ),
      fix: t(
        'Sebutkan jenisnya: SJF non-preemptive (rata-rata WT 2,0 pada data P1–P4) atau SRTF preemptive (1,25).',
        'Name the variant: non-preemptive SJF (average WT 2.0 on the P1–P4 data) or preemptive SRTF (1.25).',
      ),
    },
    {
      id: 'smaller-quantum-better',
      mistake: t(
        'Mengira kuantum yang lebih kecil selalu menurunkan rata-rata waktu tunggu.',
        'Thinking a smaller quantum always lowers the average waiting time.',
      ),
      why: t(
        'Kuantum kecil memang mempercepat respons, tetapi waktu tunggu bergantung pada kapan setiap proses selesai. Pada data P1–P4, q = 4 memberi 3,0, lebih buruk daripada q = 5 (sama dengan FCFS, 2,5).',
        'A small quantum does speed up response, but waiting time depends on when each process finishes. On the P1–P4 data, q = 4 gives 3.0, worse than q = 5 (same as FCFS, 2.5).',
      ),
      fix: t(
        'Bedakan waktu respons dari waktu tunggu, dan uji beberapa kuantum alih-alih mengandalkan intuisi. Ingat juga biaya context switch di sistem nyata.',
        'Separate response time from waiting time, and try several quanta instead of relying on intuition. Also remember the context-switch cost in real systems.',
      ),
    },
  ],
  challenges: [
    {
      id: 'b01-ch-avg-wait',
      kind: 'concept',
      difficulty: 'intermediate',
      presetId: 'idle-gap-oracle',
      title: t('Siapa yang paling sedikit menunggu?', 'Who waits the least?'),
      scenario: t(
        'Admin server lab ingin memilih antara FCFS dan SJF non-preemptive untuk empat pekerjaan P1–P4. Ia hanya peduli pada rata-rata waktu tunggu, dan ia ingin tahu apakah jeda kosong pada t = 9–12 merugikan P4.',
        'The lab server admin wants to choose between FCFS and non-preemptive SJF for four jobs P1–P4. They care only about the average waiting time, and they want to know whether the empty gap at t = 9–12 hurts P4.',
      ),
      prediction: t(
        'Algoritma mana yang memberi rata-rata waktu tunggu lebih kecil pada data ini, FCFS atau SJF non-preemptive? Dan berapa waktu tunggu P4?',
        'Which algorithm gives the lower average waiting time on this data, FCFS or non-preemptive SJF? And what is P4’s waiting time?',
      ),
      mission: t(
        'Jalankan FCFS dan SJF non-preemptive pada preset ini. Bandingkan Gantt dan rata-rata waktu tunggunya, lalu temukan satu algoritma lain di simulator yang memberi rata-rata waktu tunggu lebih kecil lagi.',
        'Run FCFS and non-preemptive SJF on this preset. Compare their Gantt charts and average waiting times, then find one more algorithm in the simulator that gives an even lower average waiting time.',
      ),
      hints: [
        t(
          'Lihat keputusan pada t = 5: P2 (burst 3) dan P3 (burst 1) sama-sama menunggu. Siapa yang dipilih tiap algoritma?',
          'Look at the decision at t = 5: P2 (burst 3) and P3 (burst 1) are both waiting. Whom does each algorithm pick?',
        ),
        t(
          'Hitung WT = (CT − AT) − BT untuk setiap proses. Jeda idle 9–12 tidak dihitung sebagai waktu tunggu siapa pun.',
          'Compute WT = (CT − AT) − BT for each process. The idle gap 9–12 counts as nobody’s waiting time.',
        ),
        t(
          'FCFS memberi 2,5 dan SJF memberi 2,0. Coba versi preemptive dari SJF (SRTF), yang boleh menghentikan P1 saat proses lebih pendek tiba.',
          'FCFS gives 2.5 and SJF gives 2.0. Try the preemptive version of SJF (SRTF), which may stop P1 when a shorter process arrives.',
        ),
      ],
      acceptance: t(
        'FCFS dan SJF non-preemptive sudah dijalankan pada preset ini, jeda idle 9–12 terlihat di kedua Gantt, dan Anda menemukan algoritma dengan rata-rata waktu tunggu di bawah 2,0 (SRTF memberi 1,25).',
        'FCFS and non-preemptive SJF have both been run on this preset, the idle gap 9–12 shows in both Gantt charts, and you found an algorithm with an average waiting time below 2.0 (SRTF gives 1.25).',
      ),
      discussion: t(
        'Jawaban prediksi: SJF non-preemptive lebih kecil (2,0 dibanding 2,5), dan waktu tunggu P4 adalah 0 pada kedua algoritma karena CPU sudah kosong saat ia tiba. SJF menang karena pada t = 5 ia menjalankan P3 yang pendek lebih dulu, sehingga P3 tidak perlu menunggu di belakang P2. SRTF lebih rendah lagi (1,25) karena ia bahkan menghentikan P1. Namun ingat: SJF dan SRTF membutuhkan lama burst yang di sistem nyata hanya bisa diperkirakan, dan keduanya bisa membuat proses panjang kelaparan.',
        'Prediction answer: non-preemptive SJF is lower (2.0 versus 2.5), and P4’s waiting time is 0 under both because the CPU is already free when it arrives. SJF wins because at t = 5 it runs the short P3 first, so P3 does not wait behind P2. SRTF is lower still (1.25) because it even stops P1. But remember: SJF and SRTF need burst lengths that real systems can only estimate, and both can starve long processes.',
      ),
    },
    {
      id: 'b01-ch-quantum',
      kind: 'application',
      difficulty: 'intermediate',
      presetId: 'rr-quantum',
      title: t('Mencari kuantum yang tepat', 'Finding the right quantum'),
      scenario: t(
        'Seorang rekan yakin bahwa "kuantum makin kecil, waktu tunggu makin kecil" dan bahwa Round Robin selalu berbeda dari FCFS. Anda ingin menguji kedua klaim itu dengan data P1–P4.',
        'A colleague is sure that "the smaller the quantum, the smaller the waiting time" and that Round Robin always differs from FCFS. You want to test both claims with the P1–P4 data.',
      ),
      mission: t(
        'Ubah kuantum Round Robin dan jalankan lagi beberapa kali. Temukan satu kuantum yang memberi rata-rata waktu tunggu lebih kecil daripada q = 2, satu kuantum yang memberi hasil lebih buruk daripada FCFS, dan kuantum terkecil yang membuat jadwal RR sama persis dengan FCFS.',
        'Change the Round Robin quantum and run it several times. Find one quantum that gives a lower average waiting time than q = 2, one quantum that does worse than FCFS, and the smallest quantum that makes the RR schedule exactly match FCFS.',
      ),
      hints: [
        t(
          'Mulai dari q = 1, lalu naikkan satu per satu sampai 5. Catat rata-rata waktu tunggu setiap kali.',
          'Start at q = 1, then raise it one step at a time up to 5. Record the average waiting time each time.',
        ),
        t(
          'Bila kuantum tidak lebih kecil dari burst terpanjang, tidak ada proses yang pernah di-preempt. Burst terpanjang di sini adalah 5.',
          'If the quantum is not smaller than the longest burst, no process is ever preempted. The longest burst here is 5.',
        ),
        t(
          'Hasil yang perlu Anda temukan: q = 1 memberi 2,0; q = 2 dan 3 memberi 2,5; q = 4 memberi 3,0; q = 5 sama dengan FCFS (2,5). Ingat bahwa kuantum 0 ditolak.',
          'The results to find: q = 1 gives 2.0; q = 2 and 3 give 2.5; q = 4 gives 3.0; q = 5 matches FCFS (2.5). Remember that a quantum of 0 is refused.',
        ),
      ],
      acceptance: t(
        'Round Robin sudah dijalankan dengan beberapa kuantum, termasuk satu kuantum dengan rata-rata waktu tunggu di bawah 2,5 (q = 1), satu dengan hasil di atas FCFS (q = 4), dan q = 5 yang Gantt-nya sama persis dengan FCFS.',
        'Round Robin has been run with several quanta, including one with an average waiting time below 2.5 (q = 1), one doing worse than FCFS (q = 4), and q = 5, whose Gantt chart exactly matches FCFS.',
      ),
      discussion: t(
        'Kedua klaim rekan Anda gugur. Rata-rata waktu tunggu tidak monoton terhadap kuantum: q = 4 (3,0) lebih buruk daripada q = 5 (2,5), karena dengan q = 4 P1 dihentikan pada t = 4 dengan sisa hanya 1 satuan, lalu harus menunggu di belakang P2 dan P3 sampai t = 8. Waktu tunggu P1 naik dari 0 menjadi 4, sedangkan P2 dan P3 masing-masing hanya hemat 1. Mulai q = 5, tidak ada proses yang di-preempt, jadi RR identik dengan FCFS. Di sistem nyata, kuantum yang sangat kecil juga mahal karena setiap context switch memakan waktu. Kuantum yang baik biasanya sedikit lebih besar dari kebanyakan burst interaktif.',
        'Both of your colleague’s claims fall. The average waiting time is not monotonic in the quantum: q = 4 (3.0) is worse than q = 5 (2.5), because with q = 4 P1 is stopped at t = 4 with only 1 unit left, then must wait behind P2 and P3 until t = 8. P1’s waiting time rises from 0 to 4, while P2 and P3 each save only 1. From q = 5 on, no process is preempted, so RR is identical to FCFS. In real systems a very small quantum is also expensive because every context switch takes time. A good quantum is usually a little longer than most interactive bursts.',
      ),
    },
  ],
  quiz: [
    {
      id: 'b01-q1-sjf-avg',
      prompt: t(
        'Data: P1 (tiba 0, burst 5), P2 (1, 3), P3 (2, 1), P4 (12, 2). Berapa rata-rata waktu tunggu SJF non-preemptive?',
        'Data: P1 (arrives 0, burst 5), P2 (1, 3), P3 (2, 1), P4 (12, 2). What is the average waiting time under non-preemptive SJF?',
      ),
      options: [
        {
          id: 'a',
          text: t('2,5', '2.5'),
          feedback: t(
            'Itu hasil FCFS. SJF memilih P3 sebelum P2 pada t = 5, sehingga total tunggu berkurang.',
            'That is the FCFS result. SJF picks P3 before P2 at t = 5, which lowers the total wait.',
          ),
        },
        {
          id: 'b',
          text: t('1,25', '1.25'),
          feedback: t(
            'Itu hasil SRTF, versi preemptive. SJF non-preemptive tidak menghentikan P1 yang sedang berjalan.',
            'That is the SRTF result, the preemptive version. Non-preemptive SJF does not stop the running P1.',
          ),
        },
        {
          id: 'c',
          text: t('2,0', '2.0'),
          feedback: t(
            'Benar. Waktu tunggu P1, P2, P3, P4 adalah 0, 5, 3, 0, jadi rata-ratanya 8 / 4 = 2,0.',
            'Right. The waiting times of P1, P2, P3, P4 are 0, 5, 3, 0, so the average is 8 / 4 = 2.0.',
          ),
        },
        {
          id: 'd',
          text: t('2,75', '2.75'),
          feedback: t(
            'Angka ini muncul bila jeda idle 9–12 dihitung sebagai waktu tunggu P4. P4 tiba pada t = 12 dan langsung berjalan.',
            'This number appears if the idle gap 9–12 is counted as P4’s waiting time. P4 arrives at t = 12 and runs immediately.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'SJF non-preemptive: hanya P1 yang ada pada t = 0, jadi P1 0–5. Pada t = 5, P3 (burst 1) lebih pendek dari P2 (burst 3): P3 5–6, P2 6–9. CPU idle 9–12, lalu P4 12–14. WT = (CT − AT) − BT: P1 0, P2 (9 − 1) − 3 = 5, P3 (6 − 2) − 1 = 3, P4 0. Rata-rata 2,0.',
        'Non-preemptive SJF: only P1 is present at t = 0, so P1 0–5. At t = 5, P3 (burst 1) is shorter than P2 (burst 3): P3 5–6, P2 6–9. CPU idle 9–12, then P4 12–14. WT = (CT − AT) − BT: P1 0, P2 (9 − 1) − 3 = 5, P3 (6 − 2) − 1 = 3, P4 0. Average 2.0.',
      ),
    },
    {
      id: 'b01-q2-rr-queue',
      prompt: t(
        'Round Robin q = 2 pada data yang sama. P1 berjalan 0–2, P2 tiba pada t = 1, P3 tiba pada t = 2. Bagaimana isi antrean siap pada t = 2 menurut konvensi simulator?',
        'Round Robin with q = 2 on the same data. P1 runs 0–2, P2 arrives at t = 1, P3 arrives at t = 2. What is the ready queue at t = 2 under the simulator’s convention?',
      ),
      options: [
        {
          id: 'a',
          text: t('[P1, P2, P3]', '[P1, P2, P3]'),
          feedback: t(
            'P1 baru saja memakai jatahnya. Proses yang di-preempt kembali ke belakang, bukan ke depan.',
            'P1 has just used its slice. A preempted process goes to the back, not the front.',
          ),
        },
        {
          id: 'b',
          text: t('[P2, P1, P3]', '[P2, P1, P3]'),
          feedback: t(
            'P3 tiba tepat pada t = 2, bersamaan dengan habisnya kuantum. Konvensinya, pendatang baru masuk sebelum proses yang di-preempt.',
            'P3 arrives exactly at t = 2, as the quantum expires. By convention, newcomers join before the preempted process.',
          ),
        },
        {
          id: 'c',
          text: t('[P3, P2, P1]', '[P3, P2, P1]'),
          feedback: t(
            'Round Robin tidak mengurutkan berdasarkan burst. P2 tiba lebih dulu daripada P3, jadi P2 di depan.',
            'Round Robin does not sort by burst. P2 arrived before P3, so P2 is in front.',
          ),
        },
        {
          id: 'd',
          text: t('[P2, P3, P1]', '[P2, P3, P1]'),
          feedback: t(
            'Tepat. P2 sudah menunggu sejak t = 1, P3 tiba pada t = 2 dan masuk sebelum P1 yang baru di-preempt.',
            'Exactly. P2 has waited since t = 1, P3 arrives at t = 2 and joins before the just-preempted P1.',
          ),
        },
      ],
      correctOptionId: 'd',
      explanation: t(
        'Antrean pada t = 2 adalah [P2, P3, P1], sehingga Gantt-nya P1 0–2, P2 2–4, P3 4–5, P1 5–7, P2 7–8, P1 8–9, idle 9–12, P4 12–14. Rata-rata waktu tunggu 2,5. Konvensi lain (proses yang di-preempt masuk lebih dulu) menghasilkan jadwal berbeda, karena itu konvensinya wajib dinyatakan.',
        'The queue at t = 2 is [P2, P3, P1], so the Gantt chart is P1 0–2, P2 2–4, P3 4–5, P1 5–7, P2 7–8, P1 8–9, idle 9–12, P4 12–14. The average waiting time is 2.5. Another convention (the preempted process first) gives a different schedule, which is why the convention must be stated.',
      ),
    },
    {
      id: 'b01-q3-starvation',
      prompt: t(
        'Pada Priority scheduling, proses berprioritas rendah tidak pernah berjalan karena proses berprioritas tinggi terus berdatangan. Apa nama masalah ini dan solusi konseptualnya?',
        'In Priority scheduling, a low-priority process never runs because high-priority processes keep arriving. What is this problem called and what is its conceptual fix?',
      ),
      options: [
        {
          id: 'a',
          text: t('Deadlock; solusinya memperbesar kuantum.', 'Deadlock; the fix is a larger quantum.'),
          feedback: t(
            'Deadlock adalah proses yang saling menunggu sumber daya. Di sini CPU tetap bekerja; hanya satu proses yang terus dilewati.',
            'Deadlock is processes waiting on each other for resources. Here the CPU keeps working; one process is simply skipped forever.',
          ),
        },
        {
          id: 'b',
          text: t('Starvation; solusinya aging, menaikkan prioritas selama menunggu.', 'Starvation; the fix is aging, raising priority while waiting.'),
          feedback: t(
            'Benar. Aging membuat proses yang menunggu lama akhirnya cukup tinggi prioritasnya untuk dijalankan.',
            'Correct. Aging makes a long-waiting process eventually rise high enough in priority to run.',
          ),
        },
        {
          id: 'c',
          text: t('Efek konvoi; solusinya FCFS.', 'The convoy effect; the fix is FCFS.'),
          feedback: t(
            'Efek konvoi justru masalah FCFS: proses pendek tertahan di belakang proses panjang.',
            'The convoy effect is actually an FCFS problem: short processes stuck behind a long one.',
          ),
        },
        {
          id: 'd',
          text: t('Thrashing; solusinya menambah memori.', 'Thrashing; the fix is more memory.'),
          feedback: t(
            'Thrashing berkaitan dengan paging memori yang berlebihan, bukan dengan urutan penjadwalan CPU.',
            'Thrashing is about excessive memory paging, not about CPU scheduling order.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Starvation (indefinite blocking) terjadi bila sebuah proses siap terus dilewati. Ini risiko Priority dan juga SJF/SRTF untuk proses panjang. Aging menaikkan prioritas proses secara bertahap seiring lamanya ia menunggu, sehingga pada akhirnya ia pasti dijalankan.',
        'Starvation (indefinite blocking) happens when a ready process is skipped over and over. It is a risk for Priority and also for SJF/SRTF with long processes. Aging raises a process’s priority gradually the longer it waits, so it is eventually guaranteed to run.',
      ),
    },
    {
      id: 'b01-q4-quantum-fcfs',
      prompt: t(
        'Pada data P1–P4 (burst terpanjang 5), apa yang terjadi bila kuantum Round Robin diatur ke 5 atau lebih?',
        'On the P1–P4 data (longest burst 5), what happens when the Round Robin quantum is set to 5 or more?',
      ),
      options: [
        {
          id: 'a',
          text: t('Tidak ada proses yang di-preempt, jadi jadwalnya sama persis dengan FCFS.', 'No process is ever preempted, so the schedule exactly matches FCFS.'),
          feedback: t(
            'Betul. Setiap proses selesai dalam satu jatah, sesuai urutan kedatangan.',
            'Right. Every process finishes within one slice, in arrival order.',
          ),
        },
        {
          id: 'b',
          text: t('Simulator menolak kuantum sebesar itu.', 'The simulator refuses such a large quantum.'),
          feedback: t(
            'Yang ditolak hanya kuantum 0 atau negatif. Kuantum besar sah.',
            'Only a quantum of 0 or less is refused. A large quantum is valid.',
          ),
        },
        {
          id: 'c',
          text: t('Jadwalnya menjadi sama dengan SJF.', 'The schedule becomes the same as SJF.'),
          feedback: t(
            'Round Robin tidak melihat panjang burst. Dengan kuantum besar ia melayani sesuai urutan kedatangan, bukan berdasarkan burst terpendek.',
            'Round Robin ignores burst length. With a large quantum it serves in arrival order, not shortest burst first.',
          ),
        },
        {
          id: 'd',
          text: t('Rata-rata waktu tunggu turun menjadi 0.', 'The average waiting time drops to 0.'),
          feedback: t(
            'P2 dan P3 tetap harus menunggu P1 yang tiba lebih dulu. Hasilnya 2,5, sama dengan FCFS.',
            'P2 and P3 still have to wait for P1, which arrived first. The result is 2.5, the same as FCFS.',
          ),
        },
      ],
      correctOptionId: 'a',
      explanation: t(
        'Bila q ≥ burst terpanjang, setiap proses selesai sebelum jatahnya habis, jadi tidak pernah ada preemption dan urutannya murni urutan kedatangan: itulah FCFS. Pada data ini rata-rata waktu tunggunya 2,5. Sebaliknya, q = 4 memberi 3,0, yang menunjukkan bahwa pengaruh kuantum tidak selalu searah.',
        'If q ≥ the longest burst, every process finishes before its slice runs out, so there is never a preemption and the order is purely arrival order: that is FCFS. On this data the average waiting time is 2.5. In contrast, q = 4 gives 3.0, which shows the effect of the quantum is not always one-directional.',
      ),
    },
    {
      id: 'b01-q5-response',
      prompt: t(
        'Mengapa Round Robin q = 2 pada data P1–P4 memiliki rata-rata waktu tunggu yang sama dengan FCFS (2,5), tetapi tetap disukai untuk sistem interaktif?',
        'Why is Round Robin with q = 2 on the P1–P4 data still preferred for interactive systems, even though its average waiting time equals FCFS (2.5)?',
      ),
      options: [
        {
          id: 'a',
          text: t('Karena RR selalu menyelesaikan semua proses lebih cepat.', 'Because RR always finishes every process sooner.'),
          feedback: t(
            'Tidak selalu. P1 selesai pada t = 9 dengan RR, lebih lambat daripada t = 5 dengan FCFS.',
            'Not always. P1 completes at t = 9 under RR, later than t = 5 under FCFS.',
          ),
        },
        {
          id: 'b',
          text: t('Karena RR tidak punya context switch.', 'Because RR has no context switches.'),
          feedback: t(
            'Justru RR paling sering berganti proses. Simulator hanya menganggap biayanya 0.',
            'RR actually switches processes the most. The simulator just treats the cost as 0.',
          ),
        },
        {
          id: 'c',
          text: t('Karena rata-rata waktu responsnya jauh lebih kecil: 0,75 dibanding 2,5.', 'Because its average response time is much lower: 0.75 versus 2.5.'),
          feedback: t(
            'Tepat. Setiap proses cepat mendapat giliran pertama, yang terasa penting bagi pengguna interaktif.',
            'Exactly. Every process gets its first turn quickly, which is what interactive users notice.',
          ),
        },
        {
          id: 'd',
          text: t('Karena RR menghilangkan jeda idle 9–12.', 'Because RR removes the idle gap 9–12.'),
          feedback: t(
            'Jeda itu muncul karena P4 belum tiba. Tidak ada algoritma yang bisa menjalankan proses yang belum ada.',
            'That gap exists because P4 has not arrived. No algorithm can run a process that is not there yet.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Response time = mulai pertama − tiba. RR q = 2: P1 0, P2 1 (mulai 2, tiba 1), P3 2 (mulai 4, tiba 2), P4 0, rata-rata 0,75. FCFS: 0, 4, 6, 0, rata-rata 2,5. Waktu tunggu total sama, tetapi RR membagi giliran sehingga tidak ada proses yang lama menunggu sentuhan pertamanya.',
        'Response time = first start − arrival. RR with q = 2: P1 0, P2 1 (starts 2, arrives 1), P3 2 (starts 4, arrives 2), P4 0, average 0.75. FCFS: 0, 4, 6, 0, average 2.5. Total waiting is the same, but RR spreads turns so no process waits long for its first slice.',
      ),
    },
  ],
  glossary: [
    {
      id: 'burst-time',
      term: t('Burst time', 'Burst time'),
      definition: t(
        'Lama waktu CPU yang dibutuhkan sebuah proses. Di simulator diketahui di muka; di sistem nyata harus diperkirakan.',
        'How much CPU time a process needs. Known in advance in the simulator; must be estimated in real systems.',
      ),
    },
    {
      id: 'turnaround-time',
      term: t('Turnaround time (TAT)', 'Turnaround time (TAT)'),
      definition: t('TAT = waktu selesai − waktu tiba.', 'TAT = completion time − arrival time.'),
    },
    {
      id: 'waiting-time',
      term: t('Waiting time (WT)', 'Waiting time (WT)'),
      definition: t(
        'WT = TAT − burst: total waktu di antrean siap tanpa memakai CPU. Jeda idle sebelum proses tiba tidak dihitung.',
        'WT = TAT − burst: total time in the ready queue without the CPU. Idle time before the process arrives does not count.',
      ),
    },
    {
      id: 'response-time',
      term: t('Response time (RT)', 'Response time (RT)'),
      definition: t('RT = waktu mulai pertama − waktu tiba.', 'RT = first start time − arrival time.'),
    },
    {
      id: 'preemption',
      term: t('Preemption', 'Preemption'),
      definition: t(
        'Menghentikan proses yang sedang berjalan sebelum selesai agar proses lain bisa memakai CPU, seperti pada SRTF, Priority preemptive, dan Round Robin.',
        'Stopping a running process before it finishes so another can use the CPU, as in SRTF, preemptive Priority and Round Robin.',
      ),
    },
    {
      id: 'time-quantum',
      term: t('Kuantum waktu', 'Time quantum'),
      definition: t(
        'Jatah waktu maksimum per giliran pada Round Robin. Harus bilangan bulat positif.',
        'The maximum time slice per turn in Round Robin. Must be a positive integer.',
      ),
    },
    {
      id: 'starvation-aging',
      term: t('Starvation dan aging', 'Starvation and aging'),
      definition: t(
        'Starvation: proses siap terus dilewati tanpa batas. Aging: menaikkan prioritas proses yang lama menunggu agar akhirnya dijalankan.',
        'Starvation: a ready process is skipped indefinitely. Aging: raising the priority of a long-waiting process so it eventually runs.',
      ),
    },
  ],
  sources: [
    {
      id: 'osc10', title: 'Silberschatz, Galvin & Gagne, Operating System Concepts (ch. 5 CPU Scheduling)',
      url: 'https://www.os-book.com/OS10/', version: '10th edition, Wiley 2018', accessedOn: ACCESSED_ON,
    },
    {
      id: 'ostep', title: 'Arpaci-Dusseau & Arpaci-Dusseau, Operating Systems: Three Easy Pieces (ch. 7–8)',
      url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/', version: 'Version 1.10', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'for each process p: TAT[p] = CT[p] - AT[p]; WT[p] = TAT[p] - BT[p]; RT[p] = firstStart[p] - AT[p]',
    'tieBreak(a, b): earlier arrival first, then smaller ID',
    'FCFS:     run ready processes in arrival order, each to completion',
    'SJF:      when CPU is free, run the ready process with the smallest burst (no preemption)',
    'SRTF:     on every arrival, switch if a ready process has strictly smaller remaining time',
    'Priority: smaller number = higher priority; preemptive variant switches on strictly higher priority',
    'RR(q):    run queue head for min(q, remaining)',
    '          enqueue processes that arrived up to now, THEN re-enqueue the preempted process',
    'if no process has arrived: CPU idle until the next arrival (shown in the Gantt chart)',
  ],
  messages,
};
