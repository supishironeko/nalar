import type { LocalizedText, ModuleId } from '@pahamin/contracts';
import { field as f, text, type GuideField } from './types';

/** `fields` lists the lab’s own inputs in screen order. `first` is one experiment with a visible result. */
export type LabGuide = { fields: GuideField[]; first: LocalizedText };

const step = f(['Langkah', 'Step'], ['Klik berulang kali.', 'Choose it repeatedly.'], ['Menjalankan satu langkah saja, supaya setiap perubahan sempat Anda amati.', 'Runs a single step, so you have time to see each change.']);
const runAll = f(['Jalankan semua', 'Run all'], ['Klik jika hanya ingin hasil akhirnya.', 'Choose it when you only want the result.'], ['Melompat langsung ke akhir.', 'Jumps straight to the end.']);
const run = (id: string, en: string) => f(['Jalankan', 'Run'], ['Klik setelah semua pilihan diatur.', 'Choose it once everything is set.'], [id, en]);

export const LAB_GUIDES: Record<ModuleId, LabGuide> = {
  A01: {
    fields: [
      f(['Algoritma', 'Algorithm'], ['Pilih satu, misalnya Bubble.', 'Pick one, such as Bubble.'], ['Menentukan cara memilih angka yang dibandingkan dan ditukar.', 'Decides which numbers are compared and swapped.']),
      f(['Angka dipisahkan koma', 'Comma-separated numbers'], ['Maksimal 24 angka dari -10000 sampai 10000, contoh 5, -1, 3, 0.', 'Up to 24 numbers from -10000 to 10000, such as 5, -1, 3, 0.'], ['Ini data yang akan diurutkan. Urutan awalnya memengaruhi jumlah kerja.', 'This is the data to sort. Its starting order affects the amount of work.']),
      f(['Terapkan', 'Apply'], ['Klik setelah mengganti angka.', 'Choose it after changing the numbers.'], ['Memasukkan angka baru ke simulator.', 'Loads the new numbers into the simulator.']),
      step, runAll,
    ],
    first: text('Pilih Bubble. Urutkan 1, 2, 3, 4, 5, lalu 5, 4, 3, 2, 1. Jumlah pertukarannya 0 melawan 10.', 'Pick Bubble. Sort 1, 2, 3, 4, 5, then 5, 4, 3, 2, 1. Swaps go from 0 to 10.'),
  },
  A02: {
    fields: [
      f(['Algoritma', 'Algorithm'], ['BFS, DFS, Dijkstra atau A*.', 'BFS, DFS, Dijkstra or A*.'], ['BFS mencari langkah tersedikit. Dijkstra mencari biaya termurah.', 'BFS finds the fewest steps. Dijkstra finds the lowest cost.']),
      f(['Dinding', 'Wall'], ['Aktifkan, lalu klik kotak di peta.', 'Turn it on, then choose cells on the map.'], ['Menutup atau membuka jalan, supaya Anda bisa membuat labirin sendiri.', 'Blocks or opens a cell, so you can build your own maze.']),
      f(['Bobot', 'Weight'], ['Aktifkan, lalu klik kotak untuk berganti 1, 5, 10.', 'Turn it on, then choose a cell to cycle 1, 5, 10.'], ['Bobot adalah biaya melewati kotak itu, seperti jalan macet.', 'Weight is the cost of crossing that cell, like a busy road.']),
      f(['Bobot heuristik', 'Heuristic weight'], ['Muncul di A*. Pakai 1 dulu, lalu coba 10.', 'Shown for A*. Use 1 first, then try 10.'], ['Makin besar, makin percaya pada tebakan jarak. Hasilnya bisa bukan yang termurah.', 'Higher trusts the distance guess more. The result may no longer be cheapest.']),
      run('Mencari jalur dari S ke G di peta sekarang.', 'Searches for a path from S to G on the current map.'),
    ],
    first: text('Di skenario pertama, jalankan BFS lalu Dijkstra. BFS memakai 2 langkah berbiaya 11. Dijkstra memakai 4 langkah berbiaya 4.', 'In the first scenario, run BFS then Dijkstra. BFS takes 2 steps at cost 11. Dijkstra takes 4 steps at cost 4.'),
  },
  A03: {
    fields: [
      f(['Nilai', 'Value'], ['Teks bebas sampai 24 karakter, contoh A. Tidak boleh kosong.', 'Any text up to 24 characters, such as A. It cannot be empty.'], ['Ini benda yang akan ditumpuk atau diantrekan.', 'This is the item to stack or queue.']),
      f(['Push / Enqueue', 'Push / Enqueue'], ['Klik untuk memasukkan nilai. Maksimal 12 isi.', 'Choose it to add the value. Up to 12 items.'], ['Push menaruh di atas tumpukan. Enqueue menaruh di belakang antrean.', 'Push puts it on top of the stack. Enqueue puts it at the back of the queue.']),
      f(['Pop / Dequeue', 'Pop / Dequeue'], ['Klik untuk mengambil satu nilai.', 'Choose it to remove one value.'], ['Pop mengambil yang terakhir masuk. Dequeue mengambil yang pertama masuk.', 'Pop takes the last one in. Dequeue takes the first one in.']),
      f(['Intip tumpukan / Intip antrean', 'Peek stack / Peek queue'], ['Klik kapan saja.', 'Choose it any time.'], ['Melihat nilai berikutnya tanpa mengeluarkannya.', 'Shows the next value without removing it.']),
    ],
    first: text('Masukkan A, B, C ke keduanya, lalu Pop dan Dequeue. Bandingkan nilai mana yang keluar.', 'Add A, B, C to both, then Pop and Dequeue. Compare which value comes out.'),
  },
  A04: {
    fields: [
      f(['Nilai', 'Value'], ['Sebuah angka, contoh 7.', 'A number, such as 7.'], ['Ini isi node baru, atau nilai yang ingin dihapus.', 'This is the new node’s content, or the value to delete.']),
      f(['Sisip di awal / Sisip di akhir', 'Insert head / Insert tail'], ['Klik setelah mengisi Nilai. Maksimal 12 node.', 'Choose it after entering a value. Up to 12 nodes.'], ['Memperlihatkan panah mana yang harus diubah saat node ditambah di ujung.', 'Shows which arrows change when a node joins at an end.']),
      f(['Target', 'Target'], ['Pilih angka yang sudah ada di list, atau klik node-nya.', 'Pick a number already in the list, or choose its node.'], ['Menentukan setelah node mana nilai baru disisipkan.', 'Decides which node the new value goes after.']),
      f(['Hapus awal / Hapus akhir / Hapus nilai', 'Delete head / Delete tail / Delete value'], ['Hapus nilai memakai angka di kolom Nilai.', 'Delete value uses the number in the Value box.'], ['Memperlihatkan bagaimana rantai disambung lagi.', 'Shows how the chain is joined again.']),
      f(['Telusuri', 'Traverse'], ['Klik kapan saja.', 'Choose it any time.'], ['Membaca node satu per satu dari HEAD, karena list tidak bisa melompat ke tengah.', 'Reads nodes one by one from HEAD, because a list cannot jump to the middle.']),
    ],
    first: text('Sisipkan 7 di awal, lalu di akhir. Perhatikan HEAD berpindah di percobaan pertama saja.', 'Insert 7 at the head, then at the tail. HEAD moves only the first time.'),
  },
  A05: {
    fields: [
      f(['Mode (atur ulang)', 'Mode (resets tree)'], ['Pilih BST atau AVL sebelum mengisi nilai.', 'Pick BST or AVL before adding values.'], ['AVL menyeimbangkan diri, BST tidak. Mengganti mode mengosongkan pohon.', 'AVL balances itself, a BST does not. Changing the mode clears the tree.']),
      f(['Nilai', 'Value'], ['Bilangan bulat yang belum ada di pohon, contoh 20. Maksimal 31 node.', 'A whole number not yet in the tree, such as 20. Up to 31 nodes.'], ['Nilai menentukan tempatnya: lebih kecil ke kiri, lebih besar ke kanan.', 'The value decides its place: smaller goes left, larger goes right.']),
      f(['Sisipkan / Hapus', 'Insert / Delete'], ['Hapus hanya bisa untuk nilai yang ada.', 'Delete only works for a value in the tree.'], ['Memperlihatkan perubahan bentuk dan tinggi pohon.', 'Shows how the tree’s shape and height change.']),
    ],
    first: text('Pilih BST, sisipkan 10, 20, 30. Tingginya 3. Ulangi di AVL: tingginya 2 karena pohon berotasi.', 'Pick BST and insert 10, 20, 30. The height is 3. Repeat with AVL: it is 2, because the tree rotates.'),
  },
  A06: {
    fields: [
      f(['Fungsi', 'Function'], ['Faktorial atau Fibonacci.', 'Factorial or Fibonacci.'], ['Faktorial memanggil dirinya sekali. Fibonacci dua kali, jadi bercabang.', 'Factorial calls itself once. Fibonacci calls twice, so it branches.']),
      f(['n', 'n'], ['0 sampai 10 untuk faktorial, 0 sampai 7 untuk Fibonacci. Mulai dari 4.', '0 to 10 for factorial, 0 to 7 for Fibonacci. Start with 4.'], ['Ini ukuran masalahnya. Dibatasi supaya pohon panggilan tetap terbaca.', 'This is the problem size. It is capped to keep the call tree readable.']),
      step, runAll,
    ],
    first: text('Pilih Fibonacci dengan n = 5, lalu Jalankan semua. Total panggilannya 15 untuk satu angka.', 'Pick Fibonacci with n = 5, then Run all. It makes 15 calls for one number.'),
  },
  A07: {
    fields: [
      f(['Ukuran masukan / n', 'Input size / n'], ['Geser atau ketik 0 sampai 1000.', 'Drag or type 0 to 1000.'], ['n adalah banyaknya data. Big O bercerita tentang yang terjadi saat n membesar.', 'n is the amount of data. Big O is about what happens as n grows.']),
      f(['Pertumbuhan', 'Growth'], ['Klik tombol kurva di atas grafik untuk menampilkan atau menyembunyikannya.', 'Choose the curve buttons above the chart to show or hide them.'], ['Membandingkan dua atau tiga kurva saja lebih mudah dibaca.', 'Two or three curves at a time are easier to compare.']),
    ],
    first: text('Geser n dari 10 ke 1000. Lihat kurva kuadrat meninggalkan kurva linear.', 'Drag n from 10 to 1000. Watch the quadratic curve leave the linear one behind.'),
  },
  B01: {
    fields: [
      f(['Algoritma', 'Algorithm'], ['Mulai dari FCFS, lalu bandingkan dengan yang lain.', 'Start with FCFS, then compare others.'], ['Aturan memilih proses mana yang memakai CPU berikutnya.', 'The rule for which process gets the CPU next.']),
      f(['Kuantum', 'Quantum'], ['Bilangan bulat 1 sampai 50, contoh 2.', 'A whole number from 1 to 50, such as 2.'], ['Jatah waktu sekali jalan. Hanya berpengaruh di Round Robin.', 'The time slice per turn. It only matters for Round Robin.']),
      f(['Kedatangan', 'Arrival'], ['0 atau lebih, dalam satuan waktu.', '0 or more, in time units.'], ['Kapan proses mulai mengantre.', 'When the process joins the queue.']),
      f(['Burst', 'Burst'], ['1 sampai 99.', '1 to 99.'], ['Lama proses memakai CPU sampai selesai.', 'How long the process needs the CPU.']),
      f(['Prioritas', 'Priority'], ['0 atau lebih. Angka lebih kecil lebih didahulukan.', '0 or more. A lower number goes first.'], ['Hanya dipakai oleh dua algoritma prioritas.', 'Used only by the two priority algorithms.']),
      f(['Terapkan proses', 'Apply processes'], ['Klik setelah mengubah tabel, sebelum Jalankan.', 'Choose it after editing the table, before Run.'], ['Tanpa ini simulator masih memakai angka lama.', 'Without it the simulator still uses the old numbers.']),
      run('Membuat diagram Gantt dan menghitung waktu tunggu.', 'Draws the Gantt chart and computes waiting times.'),
    ],
    first: text('Jalankan FCFS lalu SJF tanpa mengubah tabel. Rata-rata waktu tunggu (WT) turun dari 2,5 menjadi 2.', 'Run FCFS then SJF without editing the table. The average waiting time (WT) drops from 2.5 to 2.'),
  },
  B02: {
    fields: [
      f(['Strategi (atur ulang)', 'Strategy (resets memory)'], ['First, Best atau Worst fit.', 'First, Best or Worst fit.'], ['Aturan memilih lubang kosong. Menggantinya mengembalikan memori ke awal supaya adil.', 'The rule for choosing a hole. Changing it restores memory, to keep comparisons fair.']),
      f(['ID proses', 'Process ID'], ['Nama yang belum dipakai, contoh P1.', 'A name not in use, such as P1.'], ['Menandai blok ini milik siapa, supaya bisa dibebaskan nanti.', 'Marks who owns the block, so you can free it later.']),
      f(['Ukuran', 'Size'], ['Bilangan bulat mulai 1, contoh 212.', 'A whole number from 1, such as 212.'], ['Banyaknya byte yang diminta proses.', 'How many bytes the process asks for.']),
      f(['Alokasikan', 'Allocate'], ['Klik setelah ID dan ukuran terisi.', 'Choose it once ID and size are filled in.'], ['Menempatkan proses di lubang yang dipilih strategi.', 'Places the process in the hole the strategy picks.']),
      f(['Bebaskan', 'Free'], ['Tombolnya ada di tabel, di baris proses itu.', 'Its button is in the table, on that process’s row.'], ['Mengosongkan blok. Lubang yang bersebelahan bergabung.', 'Empties the block. Neighbouring holes merge.']),
    ],
    first: text('Minta 212 dengan Best fit, lalu dengan Worst fit. Best fit memakai lubang 300, Worst fit memakai lubang 600.', 'Ask for 212 with Best fit, then with Worst fit. Best fit uses the 300 hole, Worst fit the 600 hole.'),
  },
  B03: {
    fields: [
      f(['Minta', 'Request'], ['Klik di baris proses dan sumber daya yang diinginkan.', 'Choose it on the row for a process and resource.'], ['Jika sumber dayanya habis, proses akan menunggu.', 'If none is left, the process waits.']),
      f(['Lepas', 'Release'], ['Aktif hanya jika proses sedang memegang sumber daya itu.', 'Works only when the process holds that resource.'], ['Mengembalikan sumber daya supaya proses lain bisa lanjut.', 'Returns the resource so another process can continue.']),
      f(['Urutan aman', 'Safe sequence'], ['Tidak diisi. Baca hasilnya.', 'Nothing to enter. Read the result.'], ['Urutan penyelesaian semua proses. Jika tidak ada, mungkin terjadi deadlock.', 'An order in which all processes can finish. If there is none, look for a deadlock.']),
    ],
    first: text('Klik Minta untuk P2 pada R1. Muncul siklus, dan kedua proses terkena deadlock.', 'Choose Request for P2 on R1. A cycle appears, and both processes are deadlocked.'),
  },
  B04: {
    fields: [
      f(['Algoritma', 'Algorithm'], ['FIFO, LRU atau Optimal.', 'FIFO, LRU or Optimal.'], ['Aturan memilih halaman yang dibuang saat bingkai penuh.', 'The rule for which page to evict when frames are full.']),
      f(['Jumlah bingkai', 'Frames'], ['1 sampai 6. Mulai dari 3.', '1 to 6. Start with 3.'], ['Banyaknya halaman yang muat di memori sekaligus.', 'How many pages fit in memory at once.']),
      run('Memproses seluruh deret referensi dan menghitung page fault.', 'Processes the whole reference string and counts page faults.'),
    ],
    first: text('Buka skenario anomali Belady, pakai FIFO. 3 bingkai menghasilkan 9 fault, 4 bingkai malah 10.', 'Open the Belady scenario with FIFO. 3 frames give 9 faults, yet 4 frames give 10.'),
  },
  B05: {
    fields: [
      f(['Terima', 'Admit'], ['Klik pertama kali.', 'Choose it first.'], ['Memindahkan proses dari New ke Ready.', 'Moves the process from New to Ready.']),
      f(['Jalankan', 'Dispatch'], ['Klik saat status Ready.', 'Choose it in Ready.'], ['Penjadwal memberi CPU, status menjadi Running.', 'The scheduler gives it the CPU, so it becomes Running.']),
      f(['Interupsi', 'Interrupt'], ['Klik saat Running.', 'Choose it in Running.'], ['CPU diambil kembali. Proses kembali mengantre di Ready.', 'The CPU is taken back. The process returns to Ready.']),
      f(['Tunggu I/O / I/O selesai', 'I/O wait / I/O complete'], ['Klik berurutan.', 'Choose them in order.'], ['Setelah I/O selesai proses ke Ready, bukan langsung Running.', 'After I/O the process goes to Ready, not straight to Running.']),
      f(['Keluar', 'Exit'], ['Klik saat Running.', 'Choose it in Running.'], ['Mengakhiri proses. Tombol yang redup berarti perpindahan itu tidak sah.', 'Ends the process. A dimmed button means that move is not allowed.']),
    ],
    first: text('Klik Terima, Jalankan, Tunggu I/O, I/O selesai. Perhatikan prosesnya kembali ke Ready.', 'Choose Admit, Dispatch, I/O wait, I/O complete. The process ends up back in Ready.'),
  },
  B06: {
    fields: [
      f(['Algoritma', 'Algorithm'], ['FCFS, SSTF, SCAN atau C-SCAN.', 'FCFS, SSTF, SCAN or C-SCAN.'], ['Menentukan urutan silinder yang dilayani.', 'Decides the order cylinders are served in.']),
      f(['Arah', 'Direction'], ['Naik atau Turun.', 'Up or Down.'], ['Arah awal head. Berpengaruh di SCAN dan C-SCAN.', 'The head’s starting direction. It matters for SCAN and C-SCAN.']),
      f(['Posisi awal', 'Head start'], ['0 sampai 199, contoh 53.', '0 to 199, such as 53.'], ['Letak head sebelum mulai. Jarak dihitung dari sini.', 'Where the head begins. Distance is counted from here.']),
      run('Menggambar lintasan head dan menjumlahkan jaraknya.', 'Draws the head’s path and adds up the distance.'),
    ],
    first: text('Jalankan FCFS lalu SSTF dari posisi yang sama. Gerak total turun dari 640 menjadi 236 silinder.', 'Run FCFS then SSTF from the same position. Total movement drops from 640 to 236 cylinders.'),
  },
  C01: {
    fields: [
      f(['Mode kunjungan', 'Visit mode'], ['Mulai dari Pertama · TLS 1.3.', 'Start with First visit · TLS 1.3.'], ['Kunjungan pertama butuh semua tahap. Cache bisa melewati sebagian.', 'A first visit needs every stage. A cache can skip some.']),
      step, runAll,
    ],
    first: text('Jalankan semua dengan TLS 1.3, lalu TLS 1.2. RTT setelah DNS naik dari 3 menjadi 4.', 'Run all with TLS 1.3, then TLS 1.2. Post-DNS RTT rises from 3 to 4.'),
  },
  C02: {
    fields: [
      f(['Enkapsulasi / Dekapsulasi', 'Encapsulation / Decapsulation'], ['Pilih Enkapsulasi dulu.', 'Pick Encapsulation first.'], ['Enkapsulasi adalah sisi pengirim, dari lapisan 7 ke 1. Dekapsulasi sebaliknya.', 'Encapsulation is the sender, from layer 7 to 1. Decapsulation is the reverse.']),
      step,
    ],
    first: text('Klik Langkah dan baca nama PDU di sebelahnya. Namanya berganti saat turun lapisan.', 'Choose Step and read the PDU name beside it. It changes as you move down.'),
  },
  C03: {
    fields: [
      step,
      f(['Hilangkan paket berikutnya', 'Drop next packet'], ['Aktifkan sebelum klik Langkah.', 'Turn it on before choosing Step.'], ['Meniru jaringan yang buruk: paket dikirim tetapi tidak sampai.', 'Imitates a bad network: the packet is sent but never arrives.']),
      f(['Picu timeout', 'Trigger timeout'], ['Aktif setelah ada paket yang hilang.', 'Available after a packet is lost.'], ['Pengirim menyadari tidak ada balasan, lalu mengirim ulang.', 'The sender notices there is no reply and sends again.']),
    ],
    first: text('Aktifkan Hilangkan paket berikutnya, klik Langkah, lalu Picu timeout. Paket yang sama dikirim ulang.', 'Turn on Drop next packet, choose Step, then Trigger timeout. The same packet is sent again.'),
  },
  C04: {
    fields: [
      f(['Domain', 'Domain'], ['Pakai www.kampus.test, api.kampus.test atau www.mati.test. Nama lain dianggap tidak ada.', 'Use www.kampus.test, api.kampus.test or www.mati.test. Any other name counts as missing.'], ['Nama yang ingin diterjemahkan menjadi alamat IP. Datanya fiktif, bukan internet nyata.', 'The name to turn into an IP address. The data is fictional, not the real internet.']),
      f(['Kueri', 'Query'], ['Klik setelah mengisi domain.', 'Choose it after entering a domain.'], ['Resolver mencari jawaban di cache dulu, baru bertanya ke server.', 'The resolver checks its cache first, then asks the servers.']),
      f(['Waktu', 'Clock'], ['Klik +100s atau +200s.', 'Choose +100s or +200s.'], ['Memajukan jam supaya TTL habis tanpa menunggu sungguhan.', 'Moves the clock so a TTL can expire without waiting.']),
      f(['Bersihkan cache', 'Clear cache'], ['Klik untuk mengulang dari kosong.', 'Choose it to start from empty.'], ['Memaksa resolver bertanya ke semua server lagi.', 'Makes the resolver ask every server again.']),
    ],
    first: text('Kueri www.kampus.test dua kali. Yang kedua dijawab dari cache, jadi jalurnya lebih pendek.', 'Query www.kampus.test twice. The second answer comes from the cache, so the route is shorter.'),
  },
  C05: {
    fields: [
      f(['IPv4', 'IPv4'], ['Empat angka 0 sampai 255 dipisah titik, tanpa nol di depan. Contoh 192.168.10.77.', 'Four numbers from 0 to 255 with dots and no leading zeros, such as 192.168.10.77.'], ['Alamat yang ingin diketahui jaringannya.', 'The address whose network you want to find.']),
      f(['Panjang prefiks', 'Prefix length'], ['0 sampai 32. Yang umum 24.', '0 to 32. 24 is common.'], ['Banyaknya bit untuk jaringan. Makin besar, makin sedikit host.', 'How many bits belong to the network. More bits mean fewer hosts.']),
      f(['Terapkan', 'Apply'], ['Klik setelah mengganti alamat.', 'Choose it after changing the address.'], ['Menghitung ulang mask, network, broadcast dan rentang host.', 'Recomputes the mask, network, broadcast and host range.']),
    ],
    first: text('Geser prefiks dari 24 ke 26. Host tersedia turun dari 254 menjadi 62.', 'Move the prefix from 24 to 26. Usable hosts drop from 254 to 62.'),
  },
  C06: {
    fields: [
      f(['Ping', 'Ping'], ['Klik Ping A → B.', 'Choose Ping A → B.'], ['Menguji apakah paket sampai dan balasannya bisa kembali.', 'Tests whether a packet arrives and its reply gets back.']),
      f(['Rute statis', 'Static route'], ['Klik jika tidak ingin mengetik sendiri.', 'Choose it if you would rather not type.'], ['Menambahkan rute yang benar untuk router itu.', 'Adds the correct route for that router.']),
      f(['Tujuan', 'Destination'], ['Alamat jaringan tujuan dalam bentuk IPv4.', 'The destination network as an IPv4 address.'], ['Router mencocokkan alamat paket dengan tujuan ini.', 'The router matches a packet’s address against it.']),
      f(['Prefiks', 'Prefix'], ['0 sampai 32.', '0 to 32.'], ['Jika beberapa rute cocok, prefiks terpanjang yang dipakai.', 'If several routes match, the longest prefix wins.']),
      f(['Next hop', 'Next hop'], ['IP router berikutnya, atau direct jika jaringannya terhubung langsung.', 'The next router’s IP, or direct if the network is attached.'], ['Memberi tahu ke mana paket diserahkan.', 'Tells the router who to hand the packet to.']),
    ],
    first: text('Klik Ping. Jika tertulis DROP, tambahkan Rute statis di router itu, lalu ping lagi. Paket baru sampai setelah kedua router punya rute.', 'Choose Ping. If it says DROP, add the Static route on that router and ping again. It works only once both routers have a route.'),
  },
  D01: {
    fields: [
      f(['Editor SQL', 'SQL editor'], ["Satu perintah, maksimal 500 karakter. Contoh SELECT nama FROM mahasiswa WHERE prodi = 'IF'", "One statement, up to 500 characters. Try SELECT nama FROM mahasiswa WHERE prodi = 'IF'"], ['Pertanyaan Anda ke basis data. Tersedia SELECT, INSERT, UPDATE dan DELETE.', 'Your question to the database. SELECT, INSERT, UPDATE and DELETE are available.']),
      f(['Skema aktif', 'Live schema'], ['Tidak diisi. Lihat nama tabel dan kolomnya.', 'Nothing to enter. Look up table and column names.'], ['Nama di kueri harus sama dengan yang ada di sini: mahasiswa dan krs.', 'Names in your query must match the ones here: mahasiswa and krs.']),
      f(['Eksekusi', 'Execute'], ['Klik setelah menulis kueri.', 'Choose it after writing a query.'], ['Menjalankan kueri di data latihan. Aman, karena Reset mengembalikannya.', 'Runs the query on practice data. It is safe, because Reset restores it.']),
    ],
    first: text("Jalankan SELECT nama FROM mahasiswa WHERE prodi = 'IF'. Hasilnya 3 baris: Ani, Budi, Eka.", "Run SELECT nama FROM mahasiswa WHERE prodi = 'IF'. You get 3 rows: Ani, Budi, Eka."),
  },
  D02: {
    fields: [
      f(['JOIN', 'JOIN'], ['Klik INNER, LEFT, RIGHT atau FULL OUTER.', 'Choose INNER, LEFT, RIGHT or FULL OUTER.'], ['Menentukan nasib baris yang tidak punya pasangan: dibuang atau tetap ditampilkan.', 'Decides whether rows without a partner are dropped or kept.']),
      run('Memasangkan baris yang kuncinya sama dan menampilkan hasilnya.', 'Pairs rows with equal keys and shows the result.'),
    ],
    first: text('Di skenario pertama jalankan INNER, LEFT, lalu FULL OUTER. Hasilnya 4, 7, dan 9 baris.', 'In the first scenario run INNER, LEFT, then FULL OUTER. You get 4, 7 and 9 rows.'),
  },
  D03: {
    fields: [
      f(['Belum normal', 'Unnormalized'], ['Klik, lalu lanjut ke 1NF, 2NF, 3NF secara berurutan.', 'Choose it, then go on to 1NF, 2NF, 3NF in order.'], ['Setiap tahap menghapus satu jenis pengulangan data.', 'Each stage removes one kind of repeated data.']),
      f(['Baris semu', 'Spurious'], ['Klik terakhir.', 'Choose it last.'], ['Contoh pemecahan tabel yang salah: saat digabung lagi muncul baris palsu.', 'A bad split: joining the tables again creates fake rows.']),
      f(['Pelanggaran aktif', 'Active violations'], ['Tidak diisi. Baca di setiap tahap.', 'Nothing to enter. Read it at each stage.'], ['Alasan tabel belum memenuhi bentuk normal berikutnya.', 'The reasons a table does not yet meet the next normal form.']),
    ],
    first: text('Klik 1NF, 2NF, lalu 3NF. Pelanggaran aktif turun dari 3 ke 1 ke 0, sedangkan tabelnya bertambah dari 1 menjadi 4.', 'Choose 1NF, 2NF, then 3NF. Active violations fall from 3 to 1 to 0, while tables grow from 1 to 4.'),
  },
  D04: {
    fields: [
      f(['Kunci unik / Rentang / Sisipkan', 'Unique equality / Range selectivity / Insert write'], ['Pilih jenis pekerjaan.', 'Pick the kind of work.'], ['Indeks membantu mencari satu baris, tetapi menambah kerja saat menulis.', 'An index helps find one row, but adds work when writing.']),
      f(['Selektivitas rentang', 'Range selectivity'], ['1 sampai 100 persen.', '1 to 100 percent.'], ['Bagian tabel yang cocok dengan pencarian. Makin besar, makin tidak berguna indeksnya.', 'The share of rows that match. The larger it is, the less the index helps.']),
      f(['Jumlah indeks saat insert', 'Index count on insert'], ['0 sampai 10.', '0 to 10.'], ['Setiap indeks ikut ditulis ketika ada baris baru.', 'Every index must also be updated for a new row.']),
    ],
    first: text('Pilih Rentang dan geser ke 5%. Indeks membaca 506 halaman, scan tabel cukup 100.', 'Pick Range selectivity and move to 5%. The index reads 506 pages, a table scan only 100.'),
  },
  D05: {
    fields: [
      f(['Tingkat isolasi', 'Isolation level'], ['Mulai dari READ_UNCOMMITTED, lalu READ_COMMITTED.', 'Start with READ_UNCOMMITTED, then READ_COMMITTED.'], ['Menentukan apakah satu sesi boleh melihat perubahan sesi lain yang belum disimpan.', 'Decides whether one session sees another’s unsaved changes.']),
      f(['BEGIN', 'BEGIN'], ['Klik dulu di sesi yang akan dipakai.', 'Choose it first in the session you will use.'], ['Membuka transaksi. Tombol lain aktif setelah ini.', 'Opens a transaction. Other buttons work after this.']),
      f(['Transfer 30', 'Transfer 30'], ['Klik setelah BEGIN.', 'Choose it after BEGIN.'], ['Memindahkan 30 dari A ke B, tetapi belum disimpan.', 'Moves 30 from A to B, not saved yet.']),
      f(['Baca A', 'Read A'], ['Klik di sesi lainnya.', 'Choose it in the other session.'], ['Memeriksa apa yang terlihat oleh sesi itu.', 'Checks what that session can see.']),
      f(['COMMIT / ROLLBACK', 'COMMIT / ROLLBACK'], ['Pilih salah satu untuk mengakhiri.', 'Pick one to finish.'], ['COMMIT menyimpan semuanya. ROLLBACK membatalkan semuanya.', 'COMMIT saves everything. ROLLBACK cancels everything.']),
    ],
    first: text('Pakai READ_UNCOMMITTED. Di sesi pertama BEGIN lalu Transfer 30. Di sesi kedua BEGIN lalu Baca A: perubahan yang belum disimpan ikut terlihat.', 'Use READ_UNCOMMITTED. In the first session BEGIN, then Transfer 30. In the second BEGIN, then Read A: the unsaved change is visible.'),
  },
  D06: {
    fields: [
      f(['Diagnostik skema', 'Schema diagnostics'], ['Tidak diisi. Mulai baca dari sini.', 'Nothing to enter. Start reading here.'], ['Daftar masalah rancangan. Selesai jika semuanya hilang.', 'The list of design problems. You are done when it is empty.']),
      f(['Tambah PK', 'Add PK'], ['Muncul jika sebuah tabel belum punya PK. Pilih kolom yang nilainya unik.', 'Appears when a table has no PK. Pick a column with unique values.'], ['Primary key membuat setiap baris bisa dikenali.', 'A primary key makes each row identifiable.']),
      f(['Urai M:N', 'Resolve M:N'], ['Klik jika muncul di diagnostik.', 'Choose it when it appears in the diagnostics.'], ['Relasi banyak ke banyak perlu tabel penghubung, di sini KRS.', 'A many-to-many relationship needs a junction table, here KRS.']),
      f(['Perbaiki tipe FK', 'Fix FK type'], ['Klik jika muncul di diagnostik.', 'Choose it when it appears in the diagnostics.'], ['Tipe foreign key harus sama dengan kolom yang diacunya.', 'A foreign key must have the same type as the column it points to.']),
    ],
    first: text('Klik Urai M:N. Muncul tabel KRS dengan dua foreign key, dan daftar masalahnya kosong.', 'Choose Resolve M:N. A KRS table appears with two foreign keys, and the list of problems is empty.'),
  },
  E01: {
    fields: [
      f(['Langkah pivot', 'Pivot step'], ['Klik berulang kali.', 'Choose it repeatedly.'], ['Berpindah ke titik sudut tetangga yang nilainya lebih baik.', 'Moves to a neighbouring corner with a better value.']),
      f(['Masuk / Keluar', 'Entering / Leaving'], ['Tidak diisi. Baca sebelum pivot.', 'Nothing to enter. Read them before a pivot.'], ['Menunjukkan variabel yang akan masuk dan keluar dari basis.', 'Show which variables will enter and leave the basis.']),
      f(['Selesaikan semua', 'Solve all'], ['Klik jika hanya ingin hasil akhir.', 'Choose it when you only want the result.'], ['Mengulang pivot sampai tidak ada perbaikan lagi.', 'Repeats pivots until nothing improves.']),
    ],
    first: text('Di skenario pertama klik Langkah pivot sekali. x masuk menggantikan s2, dan Z naik dari 0 menjadi 6.', 'In the first scenario choose Pivot step once. x enters in place of s2, and Z rises from 0 to 6.'),
  },
  E02: {
    fields: [
      f(['Tujuan', 'Sense'], ['max untuk keuntungan, min untuk biaya.', 'max for profit, min for cost.'], ['Menentukan apakah Z dicari yang terbesar atau terkecil.', 'Decides whether to seek the largest or smallest Z.']),
      f(['cx / cy', 'cx / cy'], ['Angka bebas, contoh 3 dan 2.', 'Any numbers, such as 3 and 2.'], ['Nilai setiap satu x dan satu y, misalnya untung per barang.', 'What one x and one y are worth, such as profit per item.']),
      f(['Kendala', 'Constraints'], ['Isi a, b, tanda, lalu batasnya. a dan b tidak boleh sama-sama 0.', 'Enter a, b, the sign, then the limit. a and b cannot both be 0.'], ['Batas sumber daya. Contoh 1, 1, ≤, 4 berarti x + y ≤ 4.', 'Resource limits. For example 1, 1, ≤, 4 means x + y ≤ 4.']),
      f(['Evaluasi', 'Evaluate'], ['Klik setelah mengubah angka.', 'Choose it after changing numbers.'], ['Menghitung Z di setiap titik sudut dan memilih yang terbaik.', 'Computes Z at each corner and picks the best.']),
    ],
    first: text('Di skenario pertama langsung klik Evaluasi. Optimumnya Z = 10 di titik (2, 2).', 'In the first scenario, choose Evaluate. The optimum is Z = 10 at (2, 2).'),
  },
  E03: {
    fields: [
      f(['Fungsi', 'Function'], ['Kuadrat dulu, lalu Kuartik.', 'Quadratic first, then Quartic.'], ['Bentuk lembah yang ingin dicari dasarnya.', 'The shape of the valley whose bottom you want.']),
      f(['x₀', 'x₀'], ['-100 sampai 100, contoh 5.', '-100 to 100, such as 5.'], ['Titik awal sebelum mulai turun.', 'Where the descent begins.']),
      f(['Laju belajar', 'Learning rate'], ['Lebih dari 0 sampai 5. Mulai dari 0.1.', 'Above 0 and up to 5. Start with 0.1.'], ['Besar langkahnya. Terlalu besar membuat titik melompat menjauh.', 'The step size. Too large and the point jumps away.']),
      step,
      f(['Jalankan hingga berhenti', 'Run until stop'], ['Klik untuk melihat akhirnya.', 'Choose it to see how it ends.'], ['Mengulang langkah sampai konvergen, berosilasi atau divergen.', 'Repeats steps until it converges, oscillates or diverges.']),
    ],
    first: text('Fungsi Kuadrat, x₀ = 5. Coba laju 0.1 (konvergen), 1 (berosilasi), lalu 1.1 (divergen).', 'Quadratic, x₀ = 5. Try a rate of 0.1 (converges), 1 (oscillates), then 1.1 (diverges).'),
  },
  E04: {
    fields: [
      f(['Mutasi', 'Mutation'], ['0 sampai 100 persen. Pakai angka kecil dulu.', '0 to 100 percent. Start small.'], ['Peluang bit berubah acak. Menjaga variasi, tetapi terlalu besar merusak solusi bagus.', 'The chance a bit flips. It keeps variety, but too much ruins good solutions.']),
      f(['Pindah silang', 'Crossover'], ['0 sampai 100 persen.', '0 to 100 percent.'], ['Seberapa sering dua induk mencampur gen untuk membuat anak.', 'How often two parents mix genes to make a child.']),
      f(['Elitisme', 'Elitism'], ['Centang untuk mengaktifkan.', 'Tick it to turn it on.'], ['Individu terbaik selalu ikut ke generasi berikutnya.', 'The best individual always survives to the next generation.']),
      f(['Generasi berikutnya / Jalankan 5 generasi', 'Next generation / Run 5 generations'], ['Klik berulang kali.', 'Choose them repeatedly.'], ['Membentuk populasi baru dari induk terpilih.', 'Builds a new population from the chosen parents.']),
    ],
    first: text('Nyalakan Elitisme dan jalankan 5 generasi. Fitness terbaik tidak pernah turun.', 'Turn on Elitism and run 5 generations. The best fitness never drops.'),
  },
  E05: {
    fields: [
      f(['Tetangga terdekat / Eksak', 'Nearest neighbor / Exact'], ['Klik keduanya bergantian, juga 2-opt. Eksak hanya sampai 8 kota.', 'Try both in turn, and 2-opt too. Exact works up to 8 cities.'], ['Yang pertama cepat tetapi menebak. Eksak memeriksa semua kemungkinan.', 'The first is fast but guesses. Exact checks every possibility.']),
      f(['x / y', 'x / y'], ['Koordinat yang belum dipakai kota lain.', 'Coordinates no other city uses.'], ['Letak kota baru di peta.', 'Where the new city sits on the map.']),
      f(['Tambah kota', 'Add city'], ['Klik setelah mengisi x dan y. Maksimal 9 kota.', 'Choose it after entering x and y. Up to 9 cities.'], ['Setiap kota baru melipatgandakan jumlah rute yang mungkin.', 'Each new city multiplies the number of possible routes.']),
    ],
    first: text('Jalankan Tetangga terdekat lalu baca Selisih: 0,51% lebih panjang dari rute terbaik.', 'Run Nearest neighbor, then read Gap: 0.51% longer than the best tour.'),
  },
  E06: {
    fields: [
      f(['Pasokan', 'Supply'], ['Bilangan bulat mulai 1.', 'A whole number from 1.'], ['Banyaknya barang yang tersedia di setiap sumber.', 'How many goods each source has.']),
      f(['Permintaan', 'Demand'], ['Tidak bisa diubah.', 'It cannot be edited.'], ['Kebutuhan setiap tujuan. Jika totalnya tidak sama dengan pasokan, muncul baris atau kolom Dummy.', 'What each destination needs. If totals differ from supply, a Dummy row or column appears.']),
      f(['Sudut barat laut / Biaya terendah', 'Northwest corner / Least cost'], ['Klik satu per satu, juga Vogel.', 'Try them one by one, and Vogel too.'], ['Cara membuat rencana kirim pertama. Hasilnya belum tentu yang termurah.', 'Ways to build a first shipping plan. It is not proven cheapest.']),
    ],
    first: text('Klik ketiga metode bergantian. Biaya totalnya 1015, 814, lalu 779.', 'Try all three methods in turn. Total cost is 1015, 814, then 779.'),
  },
  E07: {
    fields: [
      f(['Matriks', 'Matrix'], ['Empat angka A11, A12, A21, A22. Desimal dan negatif boleh.', 'Four numbers A11, A12, A21, A22. Decimals and negatives are fine.'], ['Kolom pertama adalah tujuan titik (1, 0), kolom kedua tujuan titik (0, 1).', 'The first column is where (1, 0) goes, the second is where (0, 1) goes.']),
      f(['M =', 'M ='], ['Klik A·B lalu B·A.', 'Choose A·B, then B·A.'], ['Membuktikan bahwa urutan perkalian mengubah hasil.', 'Shows that the order of multiplication changes the result.']),
      f(['Cek dimensi', 'Dimension check'], ['Klik saja.', 'Just choose it.'], ['Contoh perkalian yang tidak sah: kolom kiri harus sama dengan baris kanan.', 'An invalid product: left columns must equal right rows.']),
    ],
    first: text('Isi A dengan 1, 2, 2, 4. Determinan gabungannya 0 dan persegi menyusut menjadi garis.', 'Set A to 1, 2, 2, 4. The combined determinant is 0 and the square collapses to a line.'),
  },
  E08: {
    fields: [
      f(['Eksperimen', 'Experiment'], ['Mulai dari Koin.', 'Start with Coin.'], ['Menentukan kejadian yang peluangnya diukur.', 'Decides which event is measured.']),
      f(['Sampel', 'Sample'], ['Klik +1, +10 atau +50. Totalnya sampai 500.', 'Choose +1, +10 or +50, up to 500 in total.'], ['Mengulang percobaan acak. Makin banyak, makin stabil hasilnya.', 'Repeats the random trial. More trials give steadier results.']),
      f(['Teoretis / Empiris', 'Theoretical / Empirical'], ['Tidak diisi. Bandingkan keduanya.', 'Nothing to enter. Compare the two.'], ['Teoretis dihitung dari model. Empiris berasal dari sampel Anda.', 'Theoretical comes from the model. Empirical comes from your samples.']),
    ],
    first: text('Pilih Koin, ambil 10 sampel, lalu tambah 50 beberapa kali. Empiris cenderung mendekati 50%.', 'Pick Coin, take 10 samples, then add 50 a few times. Empirical tends towards 50%.'),
  },
  F01: {
    fields: [
      f(['Perintah Git', 'Git command'], ['Contoh git status. Ketik help untuk daftarnya, atau klik tombol contoh.', 'Try git status. Type help for the list, or use the example buttons.'], ['Anda memerintah Git di sini. Berkasnya virtual, jadi komputer Anda aman.', 'This is where you command Git. The files are virtual, so your computer is safe.']),
      f(['Editor', 'Editor'], ['Ubah isi berkas, lalu klik Simpan perubahan.', 'Edit the file, then choose Save changes.'], ['Mengubah Working Tree saja. Git belum mencatat apa pun.', 'Changes only the working tree. Git has recorded nothing yet.']),
      f(['Nama berkas', 'File name'], ['Contoh notes.txt, lalu klik Buat.', 'Try notes.txt, then choose Create.'], ['Membuat berkas baru untuk mencoba git add.', 'Makes a new file to try git add on.']),
      f(['Bandingkan', 'Compare'], ['Pilih Working Tree vs Staging, atau Staging vs HEAD.', 'Pick Working Tree vs Staging, or Staging vs HEAD.'], ['Yang pertama belum di-add. Yang kedua akan masuk commit berikutnya.', 'The first is not added yet. The second goes into the next commit.']),
    ],
    first: text('Jalankan git status, git add index.html, lalu git commit -m "Perbarui judul". Amati tiga kotak salinan.', 'Run git status, git add index.html, then git commit -m "Perbarui judul". Watch the three copies.'),
  },
  F02: {
    fields: [
      f(['Metode', 'Method'], ['GET membaca, POST membuat, PUT mengganti, PATCH mengubah sebagian, DELETE menghapus.', 'GET reads, POST creates, PUT replaces, PATCH edits part, DELETE removes.'], ['Memberi tahu server tindakan yang Anda inginkan.', 'Tells the server what you want done.']),
      f(['Jalur', 'Path'], ['/api/mahasiswa untuk daftar, /api/mahasiswa/1 untuk satu data.', '/api/mahasiswa for the list, /api/mahasiswa/1 for one record.'], ['Alamat data yang dituju.', 'The address of the data.']),
      f(['Content-Type', 'Content-Type'], ['Biarkan application/json. Coba text/plain untuk melihat error 415.', 'Leave application/json. Try text/plain to see a 415 error.'], ['Memberi tahu server format isi yang dikirim.', 'Tells the server the format of the body.']),
      f(['Isi JSON', 'JSON body'], ['Objek JSON dengan nama, prodi dan angkatan. Tidak dipakai GET dan DELETE.', 'A JSON object with nama, prodi and angkatan. GET and DELETE ignore it.'], ['Data yang ingin disimpan. PUT butuh semua kolom, PATCH cukup yang berubah.', 'The data to save. PUT needs every field, PATCH only the changed ones.']),
      f(['Kondisi layanan', 'Service health'], ['Sehat, atau pilih 503 dan 500.', 'Healthy, or pick 503 and 500.'], ['Meniru server yang sedang bermasalah.', 'Imitates a server in trouble.']),
      f(['Kirim permintaan', 'Send request'], ['Klik setelah semuanya diisi.', 'Choose it when everything is filled in.'], ['Kode status di Respons memberi tahu hasilnya.', 'The status code in Response tells you the outcome.']),
    ],
    first: text('Kirim GET ke /api/mahasiswa/1 lalu ke /api/mahasiswa/999. Statusnya 200, lalu 404.', 'Send GET to /api/mahasiswa/1, then to /api/mahasiswa/999. You get 200, then 404.'),
  },
  F03: {
    fields: [
      f(['Jalankan pipeline', 'Run pipeline'], ['Klik setiap kali ada perubahan.', 'Choose it after each change.'], ['Menjalankan semua tahap berurutan. Satu yang gagal menahan sisanya.', 'Runs each stage in order. One failure holds back the rest.']),
      f(['Perbaiki tes', 'Fix tests'], ['Klik jika tahap tes gagal.', 'Choose it when the test stage fails.'], ['Meniru Anda memperbaiki kode sebelum mencoba lagi.', 'Imitates fixing your code before trying again.']),
      f(['Ubah persetujuan', 'Toggle approval'], ['Ya atau Tidak.', 'Yes or No.'], ['Gerbang manusia sebelum versi baru dirilis.', 'A human gate before a release.']),
      f(['Kembali ke v1', 'Rollback to v1'], ['Aktif setelah versi baru dirilis.', 'Available after a new version ships.'], ['Memasang lagi artefak lama yang sama persis, tanpa membangun ulang.', 'Redeploys the exact old artifact without rebuilding it.']),
    ],
    first: text('Jalankan pipeline di skenario pertama. Tes gagal dan produksi tetap v1. Klik Perbaiki tes, lalu jalankan lagi.', 'Run the pipeline in the first scenario. Tests fail and production stays on v1. Choose Fix tests, then run again.'),
  },
  F04: {
    fields: [
      f(['Bangun ulang', 'Rebuild'], ['Pilih server.js atau package.json.', 'Pick server.js or package.json.'], ['Memperlihatkan layer mana yang diambil dari cache dan mana yang dibuat lagi.', 'Shows which layers come from cache and which are built again.']),
      f(['Jalankan', 'Run'], ['Pilih dengan volume atau tanpa volume.', 'Pick with or without a volume.'], ['Volume menyimpan data di luar container.', 'A volume keeps data outside the container.']),
      f(['Tulis berkas', 'Write files'], ['Muncul setelah container dijalankan.', 'Appears once a container runs.'], ['Membuat data untuk diuji: hilang atau bertahan.', 'Creates data to test: does it vanish or survive?']),
      f(['Hentikan / Hapus', 'Stop / Remove'], ['Muncul setelah container dijalankan. Coba keduanya.', 'Appear once a container runs. Try both.'], ['Menghentikan tidak menghapus data. Menghapus container membuang lapisan tulisnya.', 'Stopping keeps data. Removing a container discards its writable layer.']),
    ],
    first: text('Bangun ulang dengan server.js, lalu dengan package.json. Baris yang dibangun ulang naik dari 2 menjadi 4.', 'Rebuild with server.js, then with package.json. Rebuilt lines go from 2 to 4.'),
  },
  F05: {
    fields: [
      f(['Topologi layanan', 'Service topology'], ['Klik satu komponen untuk mematikan atau menyalakannya.', 'Choose a component to turn it off or on.'], ['Memperlihatkan bagian lain yang ikut terdampak.', 'Shows which other parts are affected.']),
      f(['Rasio hit CDN', 'CDN hit ratio'], ['0 sampai 100 persen.', '0 to 100 percent.'], ['Bagian permintaan yang dijawab CDN sehingga tidak sampai ke server.', 'The share of requests the CDN answers before they reach your servers.']),
      f(['Rasio hit cache aplikasi', 'App cache hit ratio'], ['0 sampai 100 persen.', '0 to 100 percent.'], ['Bagian yang dijawab cache sehingga basis data lebih ringan.', 'The share the cache answers, which eases the database.']),
    ],
    first: text('Di skenario pertama turunkan Rasio hit cache aplikasi ke 0%. DB RPS naik dari 100 menjadi 200.', 'In the first scenario lower App cache hit ratio to 0%. DB RPS rises from 100 to 200.'),
  },
  F06: {
    fields: [
      f(['Strategi', 'Strategy'], ['Mulai dari round-robin.', 'Start with round-robin.'], ['Aturan memilih server untuk setiap permintaan.', 'The rule for choosing a server for each request.']),
      f(['Sehat', 'Healthy'], ['Klik di kartu server untuk membuatnya sakit.', 'Choose it on a server card to make it unhealthy.'], ['Load balancer berhenti mengirim ke server yang tidak sehat.', 'The load balancer stops sending to an unhealthy server.']),
      f(['Kirim', 'Send'], ['Pilih +1, +6 atau +10 permintaan.', 'Pick +1, +6 or +10 requests.'], ['Menguji apa yang terjadi saat beban melebihi kapasitas.', 'Tests what happens when load exceeds capacity.']),
      f(['Selesaikan tick', 'Tick complete'], ['Klik setelah mengirim.', 'Choose it after sending.'], ['Memajukan waktu, sehingga server selesai dan antrean dilayani.', 'Moves time on, so servers finish and the queue is served.']),
    ],
    first: text('Di skenario pertama kirim +10. Enam aktif, dua antre, dua gagal: kapasitasnya memang terbatas.', 'In the first scenario send +10. Six are active, two queue and two fail, because capacity is limited.'),
  },
  F07: {
    fields: [
      f(['Kunci aktif', 'Active key'], ['Pilih harga, stok, A, B atau C.', 'Pick harga, stok, A, B or C.'], ['Data mana yang akan dibaca atau dihapus dari cache.', 'Which data to read or remove from the cache.']),
      f(['GET', 'GET'], ['Klik dua kali.', 'Choose it twice.'], ['Yang pertama MISS karena cache kosong. Yang kedua HIT.', 'The first is a MISS because the cache is empty. The second is a HIT.']),
      f(['Nilai baru untuk', 'New value for'], ['Teks sampai 64 karakter, contoh 120. Lalu klik Perbarui asal.', 'Text up to 64 characters, such as 120. Then choose Update origin.'], ['Mengubah data asli. Cache tidak otomatis tahu.', 'Changes the original data. The cache does not know.']),
      f(['Invalidasi', 'Invalidate'], ['Klik setelah data asal berubah.', 'Choose it after the origin changes.'], ['Membuang salinan lama supaya GET berikutnya mengambil yang baru.', 'Drops the old copy so the next GET fetches the new one.']),
      f(['Kapasitas', 'Capacity'], ['1 sampai 10 entri.', '1 to 10 entries.'], ['Jika penuh, entri yang paling lama tidak dipakai digusur.', 'When full, the least recently used entry is evicted.']),
      f(['TTL (s)', 'TTL (s)'], ['Detik, 0 atau lebih. Tekan Enter.', 'Seconds, 0 or more. Press Enter.'], ['Umur salinan sebelum dianggap kedaluwarsa. Berlaku untuk entri baru.', 'How long a copy lives before it expires. It applies to new entries.']),
      f(['Majukan waktu', 'Advance time'], ['+10s atau +60s.', '+10s or +60s.'], ['Membuat TTL habis tanpa menunggu.', 'Lets a TTL expire without waiting.']),
    ],
    first: text('GET harga, ubah asalnya menjadi 120, lalu GET lagi. Hasilnya masih 100 dan ditandai STALE.', 'GET harga, change its origin to 120, then GET again. You still get 100, marked STALE.'),
  },
  F08: {
    fields: [
      f(['Panggil Payment', 'Call Payment'], ['Klik untuk mengirim satu pesanan.', 'Choose it to send one order.'], ['Menguji apa yang terjadi saat layanan pembayaran lambat atau mati.', 'Tests what happens when the payment service is slow or down.']),
      f(['Panggil Catalog', 'Call Catalog'], ['Klik saat Payment sedang mati.', 'Choose it while Payment is down.'], ['Membuktikan layanan lain tetap berjalan.', 'Shows that other services keep working.']),
      f(['Mode pembayaran', 'Payment mode'], ['Sehat, Timeout setelah penagihan, atau 503.', 'Healthy, Timeout after charge, or 503.'], ['Memilih jenis gangguan yang ingin ditiru.', 'Picks the kind of failure to imitate.']),
      f(['Kunci idempotensi', 'Idempotency key'], ['Centang untuk mengaktifkan.', 'Tick it to turn it on.'], ['Mencegah tagihan ganda ketika permintaan yang sama dikirim ulang.', 'Prevents a double charge when the same request is retried.']),
      f(['Majukan', 'Advance'], ['Klik +30s setelah circuit breaker terbuka.', 'Choose +30s after the circuit breaker opens.'], ['Memberi waktu pendinginan sebelum layanan dicoba lagi.', 'Lets the cooldown pass before the service is tried again.']),
    ],
    first: text('Pilih Timeout setelah penagihan, matikan Kunci idempotensi, lalu Panggil Payment. Ada 2 tagihan. Dengan kunci, hanya 1.', 'Pick Timeout after charge, turn Idempotency key off, then Call Payment. There are 2 charges. With the key there is 1.'),
  },
};
