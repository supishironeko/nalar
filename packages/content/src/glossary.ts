import type { DomainId, GlossaryTerm } from '@pahamin/contracts';

/** A glossary entry shared across modules, tagged with the domain where it is taught first. */
export type GlobalGlossaryTerm = GlossaryTerm & { domain: DomainId };

/**
 * Core terms for first-semester students. Indonesian prose keeps the exact technical term;
 * command syntax and identifiers are never translated.
 */
export const GLOBAL_GLOSSARY: readonly GlobalGlossaryTerm[] = [
  // ── A · Algoritma dan struktur data ──────────────────────────────────────────
  {
    id: 'algorithm', domain: 'A',
    term: { id: 'Algoritma', en: 'Algorithm' },
    definition: {
      id: 'Urutan langkah yang jelas dan terbatas untuk menyelesaikan suatu masalah. Setiap langkah harus bisa dikerjakan, dan algoritma harus berhenti dengan hasil.',
      en: 'A clear, finite sequence of steps that solves a problem. Every step must be doable, and the algorithm must stop with a result.',
    },
  },
  {
    id: 'big-o', domain: 'A',
    term: { id: 'Notasi Big O', en: 'Big O notation' },
    definition: {
      id: 'Cara menyatakan seberapa cepat jumlah kerja (atau memori) tumbuh saat ukuran input n membesar, dengan mengabaikan konstanta. Contoh: O(n) tumbuh sebanding n, O(n²) tumbuh sebanding kuadrat n.',
      en: 'A way to state how fast work (or memory) grows as the input size n grows, ignoring constants. For example, O(n) grows in proportion to n and O(n²) grows with the square of n.',
    },
  },
  {
    id: 'stack', domain: 'A',
    term: { id: 'Stack (tumpukan)', en: 'Stack' },
    definition: {
      id: 'Struktur data LIFO (last in, first out): elemen terakhir yang di-push adalah elemen pertama yang di-pop, seperti tumpukan piring.',
      en: 'A LIFO (last in, first out) data structure: the last element pushed is the first one popped, like a stack of plates.',
    },
  },
  {
    id: 'queue', domain: 'A',
    term: { id: 'Queue (antrean)', en: 'Queue' },
    definition: {
      id: 'Struktur data FIFO (first in, first out): elemen yang lebih dulu di-enqueue akan lebih dulu di-dequeue, seperti antrean kasir.',
      en: 'A FIFO (first in, first out) data structure: the element enqueued first is dequeued first, like a checkout line.',
    },
  },
  {
    id: 'pointer', domain: 'A',
    term: { id: 'Pointer (penunjuk)', en: 'Pointer' },
    definition: {
      id: 'Nilai yang menyimpan alamat atau rujukan ke data lain, bukan datanya sendiri. Linked list memakai pointer next untuk menyambung node.',
      en: 'A value that stores the address of, or a reference to, other data rather than the data itself. A linked list uses a next pointer to chain its nodes.',
    },
  },
  {
    id: 'recursion', domain: 'A',
    term: { id: 'Rekursi', en: 'Recursion' },
    definition: {
      id: 'Teknik ketika fungsi memanggil dirinya sendiri untuk masalah yang lebih kecil. Wajib punya base case agar berhenti; tanpa itu call stack akan penuh (stack overflow).',
      en: 'A technique where a function calls itself on a smaller problem. It needs a base case to stop; without one the call stack fills up (stack overflow).',
    },
  },
  {
    id: 'graph', domain: 'A',
    term: { id: 'Graf', en: 'Graph' },
    definition: {
      id: 'Kumpulan simpul (node/vertex) yang dihubungkan oleh sisi (edge). Sisi bisa berarah atau tidak, dan bisa punya bobot. Riwayat commit Git juga berbentuk graf berarah.',
      en: 'A set of nodes (vertices) connected by edges. Edges can be directed or undirected and may carry weights. Git commit history is a directed graph too.',
    },
  },
  // ── B · Sistem operasi ───────────────────────────────────────────────────────
  {
    id: 'process', domain: 'B',
    term: { id: 'Proses', en: 'Process' },
    definition: {
      id: 'Program yang sedang berjalan, lengkap dengan memori, register, dan status miliknya sendiri. Satu program bisa dijalankan sebagai beberapa proses.',
      en: 'A running program together with its own memory, registers and state. One program can run as several processes.',
    },
  },
  {
    id: 'thread', domain: 'B',
    term: { id: 'Thread', en: 'Thread' },
    definition: {
      id: 'Jalur eksekusi di dalam proses. Thread dalam satu proses berbagi memori yang sama, sehingga cepat berkomunikasi tetapi rawan race condition.',
      en: 'A path of execution inside a process. Threads in one process share the same memory, so they communicate quickly but risk race conditions.',
    },
  },
  {
    id: 'deadlock', domain: 'B',
    term: { id: 'Deadlock (kebuntuan)', en: 'Deadlock' },
    definition: {
      id: 'Keadaan ketika sekelompok proses saling menunggu sumber daya yang dipegang proses lain sehingga tidak ada yang bisa lanjut. Empat syarat Coffman: mutual exclusion, hold and wait, no preemption, circular wait.',
      en: 'A state where a group of processes each wait for a resource held by another, so none can continue. The four Coffman conditions are mutual exclusion, hold and wait, no preemption and circular wait.',
    },
  },
  {
    id: 'page-fault', domain: 'B',
    term: { id: 'Page fault', en: 'Page fault' },
    definition: {
      id: 'Kejadian ketika proses mengakses halaman (page) memori virtual yang sedang tidak ada di RAM. Sistem operasi harus memuatnya, kadang dengan mengganti halaman lain.',
      en: 'An event where a process touches a virtual-memory page that is not currently in RAM. The operating system must load it, sometimes by evicting another page.',
    },
  },
  {
    id: 'virtual-memory', domain: 'B',
    term: { id: 'Memori virtual', en: 'Virtual memory' },
    definition: {
      id: 'Abstraksi yang memberi setiap proses ruang alamat sendiri. Alamat virtual dipetakan ke memori fisik lewat page table.',
      en: 'An abstraction that gives every process its own address space. Virtual addresses are mapped to physical memory through a page table.',
    },
  },
  {
    id: 'cpu-scheduling', domain: 'B',
    term: { id: 'Penjadwalan CPU', en: 'CPU scheduling' },
    definition: {
      id: 'Aturan sistem operasi untuk memilih proses mana yang mendapat CPU berikutnya, misalnya FCFS, SJF, atau Round Robin.',
      en: 'The operating-system policy that picks which process gets the CPU next, such as FCFS, SJF or Round Robin.',
    },
  },
  // ── C · Jaringan komputer ────────────────────────────────────────────────────
  {
    id: 'tcp', domain: 'C',
    term: { id: 'TCP', en: 'TCP' },
    definition: {
      id: 'Protokol transport yang andal dan berorientasi koneksi. Koneksi dibuka dengan three-way handshake (SYN, SYN-ACK, ACK), dan data dikirim berurutan dengan pengiriman ulang bila hilang.',
      en: 'A reliable, connection-oriented transport protocol. A connection opens with a three-way handshake (SYN, SYN-ACK, ACK), and data arrives in order with retransmission when lost.',
    },
  },
  {
    id: 'dns', domain: 'C',
    term: { id: 'DNS', en: 'DNS' },
    definition: {
      id: 'Sistem penamaan yang menerjemahkan nama domain (misalnya contoh.id) menjadi alamat IP. Resolver bertanya berjenjang: root, TLD, lalu name server otoritatif, dan hasilnya di-cache sesuai TTL.',
      en: 'The naming system that turns a domain name (such as example.com) into an IP address. A resolver asks step by step: root, TLD, then the authoritative name server, and caches the answer for its TTL.',
    },
  },
  {
    id: 'ip-address', domain: 'C',
    term: { id: 'Alamat IP', en: 'IP address' },
    definition: {
      id: 'Nomor unik perangkat di jaringan. IPv4 terdiri dari 32 bit yang ditulis sebagai empat angka 0–255, misalnya 192.168.1.10.',
      en: 'A unique number for a device on a network. IPv4 uses 32 bits written as four numbers from 0 to 255, such as 192.168.1.10.',
    },
  },
  {
    id: 'subnet', domain: 'C',
    term: { id: 'Subnet', en: 'Subnet' },
    definition: {
      id: 'Bagian dari jaringan IP yang ditentukan oleh prefix, misalnya /24. Prefix memisahkan bagian network dan bagian host; /24 menyisakan 8 bit host, yaitu 256 alamat (254 yang bisa dipakai host).',
      en: 'A slice of an IP network defined by a prefix such as /24. The prefix separates the network part from the host part; /24 leaves 8 host bits, which is 256 addresses (254 usable by hosts).',
    },
  },
  {
    id: 'http', domain: 'C',
    term: { id: 'HTTP', en: 'HTTP' },
    definition: {
      id: 'Protokol request-response untuk web. Klien mengirim method (GET, POST, PUT, PATCH, DELETE) ke URL, lalu server membalas dengan kode status dan body.',
      en: 'The request-response protocol of the web. A client sends a method (GET, POST, PUT, PATCH, DELETE) to a URL, and the server replies with a status code and a body.',
    },
  },
  // ── D · Basis data ───────────────────────────────────────────────────────────
  {
    id: 'sql', domain: 'D',
    term: { id: 'SQL', en: 'SQL' },
    definition: {
      id: 'Bahasa deklaratif untuk membuat, membaca, mengubah, dan menghapus data di basis data relasional. Kita menulis hasil yang diinginkan, bukan langkah mencarinya.',
      en: 'A declarative language for creating, reading, updating and deleting data in a relational database. You describe the result you want, not the steps to find it.',
    },
  },
  {
    id: 'primary-key', domain: 'D',
    term: { id: 'Primary key (kunci primer)', en: 'Primary key' },
    definition: {
      id: 'Kolom atau gabungan kolom yang nilainya unik dan tidak NULL untuk setiap baris, sehingga setiap baris bisa ditunjuk dengan tepat.',
      en: 'A column or set of columns whose value is unique and not NULL for every row, so each row can be identified exactly.',
    },
  },
  {
    id: 'join', domain: 'D',
    term: { id: 'JOIN', en: 'JOIN' },
    definition: {
      id: 'Operasi SQL yang menggabungkan baris dari dua tabel berdasarkan kondisi, biasanya kesamaan foreign key dan primary key. INNER JOIN hanya menyimpan pasangan yang cocok; LEFT JOIN menyimpan semua baris tabel kiri.',
      en: 'An SQL operation that combines rows from two tables on a condition, usually a foreign key matching a primary key. INNER JOIN keeps only matching pairs; LEFT JOIN keeps every row of the left table.',
    },
  },
  {
    id: 'normalization', domain: 'D',
    term: { id: 'Normalisasi', en: 'Normalization' },
    definition: {
      id: 'Proses menata tabel agar setiap fakta disimpan di satu tempat (1NF, 2NF, 3NF, BCNF). Tujuannya mengurangi redundansi dan anomali saat insert, update, atau delete.',
      en: 'Organizing tables so each fact is stored in one place (1NF, 2NF, 3NF, BCNF). It reduces redundancy and insert, update and delete anomalies.',
    },
  },
  {
    id: 'db-index', domain: 'D',
    term: { id: 'Index (basis data)', en: 'Index (database)' },
    definition: {
      id: 'Struktur tambahan, biasanya B-tree, yang mempercepat pencarian baris berdasarkan kolom tertentu. Bayarannya: ruang lebih besar dan penulisan sedikit lebih lambat. Berbeda dari index di Git.',
      en: 'An extra structure, usually a B-tree, that speeds up finding rows by certain columns. The cost is more space and slightly slower writes. Not the same as the Git index.',
    },
  },
  {
    id: 'transaction', domain: 'D',
    term: { id: 'Transaksi', en: 'Transaction' },
    definition: {
      id: 'Sekelompok operasi basis data yang diperlakukan sebagai satu kesatuan dengan sifat ACID: semua berhasil (COMMIT) atau semua dibatalkan (ROLLBACK).',
      en: 'A group of database operations treated as one unit with ACID properties: either all succeed (COMMIT) or all are undone (ROLLBACK).',
    },
  },
  // ── E · Matematika dan pengoptimalan ─────────────────────────────────────────
  {
    id: 'linear-programming', domain: 'E',
    term: { id: 'Pemrograman linear', en: 'Linear programming' },
    definition: {
      id: 'Masalah memaksimalkan atau meminimalkan fungsi tujuan linear dengan kendala berupa pertidaksamaan linear. Daerah layaknya berbentuk poligon (atau polihedron) cembung.',
      en: 'The problem of maximizing or minimizing a linear objective under linear inequality constraints. The feasible region is a convex polygon (or polyhedron).',
    },
  },
  {
    id: 'simplex', domain: 'E',
    term: { id: 'Metode Simpleks', en: 'Simplex method' },
    definition: {
      id: 'Algoritma untuk pemrograman linear yang berpindah dari satu titik sudut daerah layak ke titik sudut tetangga yang lebih baik, lewat operasi pivot pada tabel (tableau), sampai tidak ada perbaikan lagi.',
      en: 'A linear-programming algorithm that moves from one corner of the feasible region to a better neighboring corner, using pivot operations on a tableau, until no improvement is left.',
    },
  },
  {
    id: 'gradient-descent', domain: 'E',
    term: { id: 'Gradient descent', en: 'Gradient descent' },
    definition: {
      id: 'Metode optimasi yang berulang kali melangkah berlawanan arah gradien: x ← x − α·∇f(x). Learning rate α terlalu besar bisa membuat nilai melompat-lompat; terlalu kecil membuatnya lambat.',
      en: 'An optimization method that repeatedly steps against the gradient: x ← x − α·∇f(x). A learning rate α that is too large can overshoot; one that is too small is slow.',
    },
  },
  {
    id: 'matrix', domain: 'E',
    term: { id: 'Matriks', en: 'Matrix' },
    definition: {
      id: 'Susunan bilangan dalam baris dan kolom. Perkalian matriks A·B hanya terdefinisi bila jumlah kolom A sama dengan jumlah baris B.',
      en: 'A grid of numbers in rows and columns. The product A·B is defined only when the number of columns of A equals the number of rows of B.',
    },
  },
  {
    id: 'probability', domain: 'E',
    term: { id: 'Peluang', en: 'Probability' },
    definition: {
      id: 'Ukuran seberapa mungkin suatu kejadian terjadi, bernilai dari 0 (mustahil) sampai 1 (pasti). Peluang bersyarat P(A|B) adalah peluang A bila B sudah diketahui terjadi.',
      en: 'A measure of how likely an event is, from 0 (impossible) to 1 (certain). Conditional probability P(A|B) is the chance of A given that B happened.',
    },
  },
  // ── F · Rekayasa perangkat lunak dan cloud (Git lebih rinci) ─────────────────
  {
    id: 'version-control', domain: 'F',
    term: { id: 'Kontrol versi', en: 'Version control' },
    definition: {
      id: 'Sistem yang merekam riwayat perubahan berkas sehingga kita bisa melihat siapa mengubah apa, kembali ke versi lama, dan bekerja paralel. Git adalah sistem kontrol versi terdistribusi.',
      en: 'A system that records the history of file changes so you can see who changed what, return to older versions and work in parallel. Git is a distributed version control system.',
    },
  },
  {
    id: 'repository', domain: 'F',
    term: { id: 'Repository (repo)', en: 'Repository (repo)' },
    definition: {
      id: 'Proyek beserta seluruh riwayatnya. Di Git asli, riwayat disimpan di folder tersembunyi .git yang dibuat oleh git init.',
      en: 'A project together with its full history. In real Git, the history lives in the hidden .git folder created by git init.',
    },
  },
  {
    id: 'working-tree', domain: 'F',
    term: { id: 'Working tree', en: 'Working tree' },
    definition: {
      id: 'Berkas yang benar-benar Anda lihat dan edit di folder proyek. Perubahan di sini belum direkam Git sampai di-stage lalu di-commit.',
      en: 'The files you actually see and edit in the project folder. Changes here are not recorded by Git until they are staged and committed.',
    },
  },
  {
    id: 'staging-area', domain: 'F',
    term: { id: 'Staging area (index)', en: 'Staging area (index)' },
    definition: {
      id: 'Area persiapan yang berisi snapshot yang akan masuk ke commit berikutnya. git add menyalin isi berkas dari working tree ke sini; berkas di working tree tetap ada.',
      en: 'The preparation area holding the snapshot that the next commit will record. git add copies file contents from the working tree into it; the working-tree file stays where it is.',
    },
  },
  {
    id: 'commit', domain: 'F',
    term: { id: 'Commit', en: 'Commit' },
    definition: {
      id: 'Snapshot lengkap isi staging area pada satu waktu, dengan pesan, penulis, dan penunjuk ke commit induk (parent). Commit diidentifikasi oleh hash yang dihitung dari isinya.',
      en: 'A full snapshot of the staging area at one moment, with a message, an author and a link to its parent commit. A commit is identified by a hash computed from its contents.',
    },
  },
  {
    id: 'head', domain: 'F',
    term: { id: 'HEAD', en: 'HEAD' },
    definition: {
      id: 'Penanda posisi Anda saat ini. Biasanya HEAD menunjuk ke sebuah cabang (misalnya main), dan cabang itu menunjuk ke commit terakhirnya.',
      en: 'The marker for where you are now. HEAD usually points to a branch (such as main), and that branch points to its latest commit.',
    },
  },
  {
    id: 'branch', domain: 'F',
    term: { id: 'Branch (cabang)', en: 'Branch' },
    definition: {
      id: 'Nama yang menunjuk ke satu commit dan ikut maju saat Anda commit di cabang itu. Membuat cabang hanya membuat penunjuk baru, bukan menyalin berkas.',
      en: 'A name that points to one commit and moves forward when you commit on it. Creating a branch only adds a new pointer; it does not copy files.',
    },
  },
  {
    id: 'merge', domain: 'F',
    term: { id: 'Merge', en: 'Merge' },
    definition: {
      id: 'Menggabungkan riwayat cabang lain ke cabang aktif. Hasilnya bisa fast-forward (penunjuk cukup maju) atau merge commit dengan dua parent.',
      en: 'Combining another branch’s history into the current branch. The result is either a fast-forward (the pointer just moves ahead) or a merge commit with two parents.',
    },
  },
  {
    id: 'rebase', domain: 'F',
    term: { id: 'Rebase', en: 'Rebase' },
    definition: {
      id: 'Memutar ulang commit sebuah cabang di atas basis baru. Commit hasilnya adalah commit baru dengan hash baru, sehingga berbahaya untuk commit yang sudah dibagikan ke orang lain.',
      en: 'Replaying a branch’s commits on top of a new base. The results are new commits with new hashes, which makes it risky for commits already shared with others.',
    },
  },
  {
    id: 'remote', domain: 'F',
    term: { id: 'Remote', en: 'Remote' },
    definition: {
      id: 'Salinan repository di tempat lain, biasanya server, yang diberi nama seperti origin. git fetch mengambil darinya, git push mengirim ke sana.',
      en: 'A copy of the repository somewhere else, usually a server, with a name such as origin. git fetch downloads from it and git push uploads to it.',
    },
  },
  {
    id: 'container', domain: 'F',
    term: { id: 'Container', en: 'Container' },
    definition: {
      id: 'Proses terisolasi yang berjalan dari sebuah image berisi aplikasi dan dependensinya. Container berbagi kernel host, sehingga lebih ringan daripada mesin virtual.',
      en: 'An isolated process started from an image that bundles an app and its dependencies. Containers share the host kernel, so they are lighter than virtual machines.',
    },
  },
  {
    id: 'ci-cd', domain: 'F',
    term: { id: 'CI/CD', en: 'CI/CD' },
    definition: {
      id: 'Continuous integration: setiap perubahan otomatis di-build dan dites. Continuous delivery/deployment: perubahan yang lolos otomatis siap dirilis atau langsung dirilis.',
      en: 'Continuous integration: every change is built and tested automatically. Continuous delivery/deployment: changes that pass are automatically ready to release, or released.',
    },
  },
  {
    id: 'cache', domain: 'F',
    term: { id: 'Cache', en: 'Cache' },
    definition: {
      id: 'Penyimpanan cepat untuk salinan data yang sering dipakai agar tidak perlu diambil ulang dari sumber yang lambat. Tantangannya: kapan salinan dianggap usang (invalidation, TTL).',
      en: 'Fast storage for copies of frequently used data so they need not be fetched again from a slow source. The hard part is deciding when a copy is stale (invalidation, TTL).',
    },
  },
  {
    id: 'load-balancer', domain: 'F',
    term: { id: 'Load balancer', en: 'Load balancer' },
    definition: {
      id: 'Komponen yang membagi request ke beberapa server, misalnya secara round robin atau ke server dengan koneksi paling sedikit, dan menghindari server yang gagal health check.',
      en: 'A component that spreads requests across several servers, for example round robin or least connections, and skips servers that fail health checks.',
    },
  },
  {
    id: 'circuit-breaker', domain: 'F',
    term: { id: 'Circuit breaker', en: 'Circuit breaker' },
    definition: {
      id: 'Pola yang menghentikan sementara panggilan ke layanan yang sering gagal (status open), lalu mencoba lagi secara terbatas (half-open) sebelum kembali normal (closed). Tujuannya mencegah kegagalan merambat.',
      en: 'A pattern that temporarily stops calls to a failing service (open), then lets a few trial calls through (half-open) before returning to normal (closed). It stops failures from cascading.',
    },
  },
  {
    id: 'idempotency', domain: 'F',
    term: { id: 'Idempoten', en: 'Idempotency' },
    definition: {
      id: 'Sifat operasi yang memberi efek sama walau dijalankan sekali atau berkali-kali. Di HTTP, PUT dan DELETE idempoten, sedangkan POST umumnya tidak.',
      en: 'The property of an operation that has the same effect whether it runs once or many times. In HTTP, PUT and DELETE are idempotent while POST usually is not.',
    },
  },
];
