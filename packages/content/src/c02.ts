import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the C02 simulator may emit. The content test checks both locales for each. */
export const C02_MESSAGE_KEYS = [
  'c02.preset.encap.title', 'c02.preset.encap.desc',
  'c02.preset.decap.title', 'c02.preset.decap.desc',
  'c02.act.setDirection', 'c02.act.step',
  'c02.exp.direction', 'c02.exp.encap', 'c02.exp.decap',
  'c02.pred.pduName',
  'c02.err.atBoundary', 'c02.err.limitReason',
  'c02.grade.pass', 'c02.grade.fail',
] as const;

export type C02MessageKey = (typeof C02_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const C02_MESSAGE_PARAMS: Partial<Record<C02MessageKey, readonly string[]>> = {
  'c02.exp.direction': ['direction'],
  'c02.exp.encap': ['layer', 'pdu'],
  'c02.exp.decap': ['layer', 'pdu'],
};

const messages: Record<C02MessageKey, LocalizedText> = {
  'c02.preset.encap.title': t('Enkapsulasi: dari data ke bit', 'Encapsulation: from data to bits'),
  'c02.preset.encap.desc': t(
    'Browser di laptop mengirim permintaan HTTP ke server kampus. Turuni lapisan 7 sampai 1 dan lihat header apa yang ditambahkan di tiap lapisan serta bagaimana nama PDU berubah.',
    'A browser on a laptop sends an HTTP request to the campus server. Go down layers 7 to 1 and see which header is added at each layer and how the PDU name changes.',
  ),
  'c02.preset.decap.title': t('Dekapsulasi: dari bit ke data', 'Decapsulation: from bits to data'),
  'c02.preset.decap.desc': t(
    'Server menerima sinyal di kabel. Naiki lapisan 1 sampai 7 dan lihat header mana yang dibaca lalu dilepas di tiap lapisan sampai tersisa permintaan HTTP.',
    'The server receives a signal on the wire. Go up layers 1 to 7 and see which header is read and removed at each layer until only the HTTP request remains.',
  ),
  'c02.act.setDirection': t('Ganti arah (kirim/terima)', 'Switch direction (send/receive)'),
  'c02.act.step': t('Pindah ke lapisan berikutnya', 'Move to the next layer'),
  'c02.exp.direction': t(
    'Arah diganti menjadi {direction}. Tumpukan lapisan diatur ulang ke titik awal arah itu.',
    'The direction is now {direction}. The layer stack is reset to the starting point of that direction.',
  ),
  'c02.exp.encap': t(
    'Data turun ke lapisan {layer}. Lapisan ini menambahkan header-nya sendiri di depan isi dari lapisan atas, dan PDU-nya kini disebut {pdu}.',
    'The data moves down to layer {layer}. This layer adds its own header in front of the content from the layer above, and the PDU is now called {pdu}.',
  ),
  'c02.exp.decap': t(
    'Data naik ke lapisan {layer}. Header lapisan di bawahnya sudah dibaca dan dilepas, dan yang diserahkan ke atas kini berbentuk {pdu}.',
    'The data moves up to layer {layer}. The header of the layer below has been read and removed, and what is handed upward is now a {pdu}.',
  ),
  'c02.pred.pduName': t(
    'Sebelum melangkah: di lapisan 4 (Transport) dengan TCP, apa nama PDU-nya, dan informasi apa yang dibawa header-nya?',
    'Before stepping: at layer 4 (Transport) with TCP, what is the PDU called, and what information does its header carry?',
  ),
  'c02.err.atBoundary': t(
    'Sudah sampai ujung tumpukan untuk arah ini. Enkapsulasi berhenti di lapisan 1, dekapsulasi berhenti di lapisan 7. Ganti arah atau muat ulang preset.',
    'You have reached the end of the stack for this direction. Encapsulation stops at layer 1, decapsulation stops at layer 7. Switch direction or reload the preset.',
  ),
  'c02.err.limitReason': t(
    'Model ini hanya punya 7 lapisan dan satu PDU yang bergerak, agar setiap header bisa dilihat satu per satu. Jaringan nyata memproses jutaan PDU sekaligus.',
    'This model has only 7 layers and one PDU in motion, so every header can be seen one at a time. Real networks process millions of PDUs at once.',
  ),
  'c02.grade.pass': t(
    'Berhasil. PDU sudah melewati seluruh tumpukan ke arah yang diminta dan bentuk akhirnya benar.',
    'Well done. The PDU has crossed the whole stack in the required direction and its final form is correct.',
  ),
  'c02.grade.fail': t(
    'Belum selesai. Pastikan arah sudah benar lalu langkahi lapisan sampai ujung tumpukan: lapisan 1 untuk mengirim, lapisan 7 untuk menerima.',
    'Not finished yet. Make sure the direction is right, then step through the layers to the end of the stack: layer 1 for sending, layer 7 for receiving.',
  ),
};

export const C02_CONTENT: ModuleContent = {
  moduleId: 'C02',
  contentVersion: 1,
  summary: t(
    'Model OSI membagi komunikasi jaringan menjadi 7 lapisan. Saat mengirim, setiap lapisan membungkus data dari lapisan atas dengan header-nya sendiri (enkapsulasi). Saat menerima, setiap lapisan membaca dan melepas header-nya (dekapsulasi). Modul ini menunjukkan nama PDU di tiap lapisan dan pemetaan kira-kira ke model TCP/IP.',
    'The OSI model splits network communication into 7 layers. When sending, each layer wraps the data from the layer above in its own header (encapsulation). When receiving, each layer reads and removes its header (decapsulation). This module shows the PDU name at each layer and the approximate mapping to the TCP/IP model.',
  ),
  objectives: [
    t(
      'Mengurutkan 7 lapisan OSI dan menyebut nama PDU di lapisan 4, 3, 2, dan 1 (segmen, paket, frame, bit).',
      'Put the 7 OSI layers in order and name the PDU at layers 4, 3, 2 and 1 (segment, packet, frame, bits).',
    ),
    t(
      'Menentukan di lapisan mana port, alamat IP, dan alamat MAC dibaca.',
      'Determine at which layer ports, IP addresses and MAC addresses are read.',
    ),
    t(
      'Memetakan lapisan OSI ke empat lapisan TCP/IP (RFC 1122) dan menjelaskan mengapa pemetaan itu hanya perkiraan.',
      'Map the OSI layers to the four TCP/IP layers (RFC 1122) and explain why that mapping is only approximate.',
    ),
  ],
  analogy: {
    text: t(
      'Bayangkan mengirim surat lewat beberapa amplop bertumpuk. Anda menulis surat (data), memasukkannya ke amplop bertuliskan nomor ruangan penerima (port), lalu ke amplop berisi alamat gedung (IP), lalu ke kantong kurir lokal yang ditempeli label rute antar-pos (MAC). Penerima membuka amplop dari luar ke dalam sampai tinggal suratnya.',
      'Imagine sending a letter inside several nested envelopes. You write the letter (data), put it in an envelope marked with the recipient’s room number (port), then in an envelope with the building’s address (IP), then in a local courier bag labelled with the route between post offices (MAC). The recipient opens the envelopes from the outside in until only the letter is left.',
    ),
    limits: t(
      'Analogi amplop berhenti berlaku di beberapa titik. Kantong kurir (frame) diganti di setiap router: alamat MAC hanya berlaku dalam satu jaringan lokal, sedangkan alamat IP tetap sampai tujuan. Lapisan 5 dan 6 jarang punya "amplop" sendiri di Internet; fungsinya biasanya dilebur ke aplikasi atau TLS. Frame juga punya bagian di belakang (FCS untuk cek kesalahan), tidak hanya di depan.',
      'The envelope analogy breaks down in a few places. The courier bag (frame) is replaced at every router: MAC addresses only hold within one local network, while the IP address stays the same to the destination. Layers 5 and 6 rarely have their own "envelope" on the Internet; their jobs are usually folded into the application or TLS. A frame also has a trailer at the back (the FCS for error checking), not just a header at the front.',
    ),
  },
  example: t(
    'Laptop mengirim GET /jadwal ke 192.0.2.10. Lapisan 7 membuat permintaan HTTP (data). Lapisan 4 menambahkan header TCP berisi port sumber 51000 dan port tujuan 443 → segmen. Lapisan 3 menambahkan header IPv4 berisi IP sumber dan 192.0.2.10 → paket. Lapisan 2 menambahkan header Ethernet berisi MAC sumber dan MAC router, plus trailer FCS → frame. Lapisan 1 mengirimnya sebagai bit (sinyal listrik, cahaya, atau radio). Server melakukan urutan kebalikannya.',
    'A laptop sends GET /jadwal to 192.0.2.10. Layer 7 builds the HTTP request (data). Layer 4 adds a TCP header with source port 51000 and destination port 443 → segment. Layer 3 adds an IPv4 header with the source IP and 192.0.2.10 → packet. Layer 2 adds an Ethernet header with the source MAC and the router’s MAC, plus an FCS trailer → frame. Layer 1 sends it as bits (electrical, light or radio signal). The server does the reverse.',
  ),
  modelLimits: [
    t(
      'OSI adalah model referensi konseptual (ITU-T X.200), bukan implementasi. Protokol Internet dirancang mengikuti model TCP/IP empat lapisan, jadi tidak semua protokol pas di satu lapisan OSI.',
      'OSI is a conceptual reference model (ITU-T X.200), not an implementation. Internet protocols were designed around the four-layer TCP/IP model, so not every protocol fits neatly into one OSI layer.',
    ),
    t(
      'Lapisan 5 (Session) dan 6 (Presentation) ditampilkan dengan "header" sendiri agar urutannya terlihat. Di praktik, fungsinya biasanya dikerjakan aplikasi atau TLS, dan TLS sendiri tidak terpetakan rapi ke satu lapisan.',
      'Layers 5 (Session) and 6 (Presentation) are shown with their own "header" so the order is visible. In practice their jobs are usually done by the application or by TLS, and TLS itself does not map neatly to one layer.',
    ),
    t(
      'Pemetaan ke TCP/IP (Application ≈ OSI 5–7, Transport = 4, Internet = 3, Link ≈ 1–2) adalah perkiraan. Simulator juga memakai TCP saja; dengan UDP, PDU lapisan 4 disebut datagram.',
      'The mapping to TCP/IP (Application ≈ OSI 5–7, Transport = 4, Internet = 3, Link ≈ 1–2) is approximate. The simulator also uses TCP only; with UDP, the layer-4 PDU is called a datagram.',
    ),
    t(
      'Hanya satu PDU dan satu hop yang ditampilkan. Router di tengah jalan sebenarnya membuka frame sampai lapisan 3, memilih rute, lalu membungkusnya lagi dengan frame baru.',
      'Only one PDU and one hop are shown. A router along the way actually unwraps the frame up to layer 3, picks a route and wraps it again in a new frame.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'encapsulate',
      title: t('Demo terpandu: enam langkah turun', 'Guided demo: six steps down'),
      body: t(
        'Mulai dari lapisan 7 dengan permintaan HTTP. Tekan "Pindah ke lapisan berikutnya" enam kali.\n\n1. L6 Presentation: format teks dan enkripsi (konsep). PDU masih "data".\n2. L5 Session: dialog sesi. PDU masih "data".\n3. L4 Transport: sebelum langkah ini, tebak nama PDU-nya. Header TCP berisi port sumber dan tujuan ditambahkan → segmen.\n4. L3 Network: header IPv4 berisi IP sumber dan tujuan → paket.\n5. L2 Data Link: header Ethernet berisi MAC plus trailer FCS → frame.\n6. L1 Physical: semuanya dikirim sebagai bit.\n\nPerhatikan jumlah header yang terus bertambah: setiap lapisan membungkus semua yang diterimanya dari atas tanpa membuka isinya.',
        'Start at layer 7 with an HTTP request. Press "Move to the next layer" six times.\n\n1. L6 Presentation: text format and encryption (conceptual). The PDU is still "data".\n2. L5 Session: session dialogue. The PDU is still "data".\n3. L4 Transport: before this step, guess the PDU name. A TCP header with source and destination ports is added → segment.\n4. L3 Network: an IPv4 header with source and destination IPs → packet.\n5. L2 Data Link: an Ethernet header with MACs plus an FCS trailer → frame.\n6. L1 Physical: everything is sent as bits.\n\nWatch the header count keep growing: each layer wraps everything it gets from above without opening it.',
      ),
    },
    {
      id: 'pdu-names',
      presetId: 'encapsulate',
      title: t('Nama PDU dan isi header', 'PDU names and header contents'),
      body: t(
        'PDU (protocol data unit) adalah nama potongan data di satu lapisan. Nama yang tepat membantu saat membaca dokumentasi dan alat seperti Wireshark.\n\n- L7–L5: data (pesan aplikasi).\n- L4: segmen (TCP) atau datagram (UDP). Field penting: port sumber dan tujuan.\n- L3: paket. Field penting: alamat IP sumber dan tujuan, TTL.\n- L2: frame. Field penting: alamat MAC sumber dan tujuan, plus FCS di belakang.\n- L1: bit, yaitu sinyal fisik.\n\nCara cepat mengingat: port menentukan aplikasi mana, IP menentukan komputer mana di seluruh Internet, MAC menentukan kartu jaringan mana di jaringan lokal.',
        'A PDU (protocol data unit) is the name of the piece of data at one layer. Using the right name helps when reading documentation and tools such as Wireshark.\n\n- L7–L5: data (the application message).\n- L4: segment (TCP) or datagram (UDP). Key fields: source and destination ports.\n- L3: packet. Key fields: source and destination IP addresses, TTL.\n- L2: frame. Key fields: source and destination MAC addresses, plus the FCS at the back.\n- L1: bits, that is, the physical signal.\n\nA quick way to remember: the port picks which application, the IP picks which computer across the whole Internet, the MAC picks which network card on the local network.',
      ),
    },
    {
      id: 'decapsulation',
      presetId: 'decapsulate',
      title: t('Dekapsulasi di sisi penerima', 'Decapsulation on the receiving side'),
      body: t(
        'Penerima bekerja dari bawah ke atas. Setiap lapisan membaca header miliknya, memeriksa apakah PDU itu memang untuknya, lalu melepas header dan menyerahkan sisanya ke atas.\n\n- L2 memeriksa MAC tujuan dan FCS. Frame rusak dibuang di sini.\n- L3 memeriksa IP tujuan. Bila bukan miliknya, host biasa membuang paket (router meneruskannya).\n- L4 membaca port tujuan untuk memilih aplikasi: port 443 untuk server HTTPS.\n- L7 akhirnya menerima permintaan HTTP yang utuh.\n\nSetiap lapisan hanya "berbicara" dengan lapisan yang sama di sisi lawan. Header TCP ditulis oleh TCP pengirim dan dibaca oleh TCP penerima; lapisan lain memperlakukannya sebagai isi biasa.',
        'The receiver works from the bottom up. Each layer reads its own header, checks whether the PDU is really for it, then strips the header and hands the rest upward.\n\n- L2 checks the destination MAC and the FCS. Damaged frames are dropped here.\n- L3 checks the destination IP. If it is not its own, an ordinary host drops the packet (a router forwards it).\n- L4 reads the destination port to pick the application: port 443 for an HTTPS server.\n- L7 finally receives the complete HTTP request.\n\nEach layer only "talks" to the same layer on the other side. The TCP header is written by the sender’s TCP and read by the receiver’s TCP; the other layers treat it as ordinary content.',
      ),
    },
    {
      id: 'tcpip-mapping',
      presetId: 'encapsulate',
      title: t('OSI dan TCP/IP', 'OSI and TCP/IP'),
      body: t(
        'RFC 1122 memakai empat lapisan: Application, Transport, Internet, dan Link. Pemetaan kira-kiranya:\n\n- Application ≈ OSI 5, 6, 7 (HTTP, DNS, dan juga TLS dalam praktik).\n- Transport = OSI 4 (TCP, UDP).\n- Internet = OSI 3 (IP).\n- Link ≈ OSI 1 dan 2 (Ethernet, Wi-Fi).\n\nKata "kira-kira" penting. OSI dirancang sebagai acuan, sedangkan TCP/IP tumbuh dari protokol yang benar-benar dipakai. Karena itu OSI berguna untuk berbicara tentang masalah ("ini masalah lapisan 2"), sedangkan TCP/IP lebih dekat dengan cara perangkat lunak ditulis.',
        'RFC 1122 uses four layers: Application, Transport, Internet and Link. The approximate mapping is:\n\n- Application ≈ OSI 5, 6, 7 (HTTP, DNS and, in practice, TLS too).\n- Transport = OSI 4 (TCP, UDP).\n- Internet = OSI 3 (IP).\n- Link ≈ OSI 1 and 2 (Ethernet, Wi-Fi).\n\nThe word "approximate" matters. OSI was designed as a reference, while TCP/IP grew out of protocols that were actually in use. That is why OSI is handy for talking about problems ("this is a layer-2 issue"), while TCP/IP is closer to how the software is written.',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'packet-everywhere',
      mistake: t(
        'Menyebut semua PDU "paket", termasuk di lapisan 2 dan 4.',
        'Calling every PDU a "packet", including at layers 2 and 4.',
      ),
      why: t(
        'Dalam percakapan sehari-hari "paket" dipakai untuk apa saja yang lewat jaringan, sehingga perbedaannya terasa tidak penting.',
        'In everyday speech "packet" is used for anything crossing the network, so the difference feels unimportant.',
      ),
      fix: t(
        'Pakai nama per lapisan: segmen di L4, paket di L3, frame di L2, bit di L1. Nama yang tepat langsung memberi tahu header mana yang sedang dibahas.',
        'Use the per-layer name: segment at L4, packet at L3, frame at L2, bits at L1. The right name tells you at once which header is being discussed.',
      ),
    },
    {
      id: 'mac-end-to-end',
      mistake: t(
        'Mengira alamat MAC tujuan adalah MAC server di ujung lain Internet.',
        'Thinking the destination MAC is the MAC of the server at the other end of the Internet.',
      ),
      why: t(
        'Alamat IP memang menunjuk ke server tujuan, jadi wajar menduga MAC juga begitu.',
        'The IP address does point to the destination server, so it seems natural that the MAC would too.',
      ),
      fix: t(
        'MAC hanya berlaku dalam satu jaringan lokal. Untuk tujuan di luar jaringan, MAC tujuan adalah MAC gateway (router), dan frame diganti di setiap router.',
        'A MAC only holds within one local network. For a destination outside the network, the destination MAC is the gateway’s (router’s) MAC, and the frame is replaced at every router.',
      ),
    },
    {
      id: 'decap-top-down',
      mistake: t(
        'Membayangkan penerima memproses dari lapisan 7 ke bawah.',
        'Picturing the receiver processing from layer 7 downward.',
      ),
      why: t(
        'Daftar lapisan biasanya ditulis dari 7 di atas, jadi membaca dari atas terasa alami.',
        'Layer lists are usually written with 7 at the top, so reading from the top feels natural.',
      ),
      fix: t(
        'Penerima menerima sinyal lebih dulu. Urutannya L1 → L2 → L3 → L4 → … → L7, kebalikan dari pengirim.',
        'The receiver gets the signal first. The order is L1 → L2 → L3 → L4 → … → L7, the reverse of the sender.',
      ),
    },
  ],
  challenges: [
    {
      id: 'c02-ch-encap',
      kind: 'concept',
      difficulty: 'beginner',
      presetId: 'encapsulate',
      title: t('Bungkus permintaan HTTP sampai menjadi bit', 'Wrap an HTTP request all the way to bits'),
      scenario: t(
        'Anda sedang praktikum jaringan dan menangkap lalu lintas dengan Wireshark. Asisten meminta Anda menjelaskan bagaimana satu permintaan GET berubah bentuk sebelum keluar dari kartu jaringan.',
        'You are in a networking lab capturing traffic with Wireshark. The assistant asks you to explain how one GET request changes shape before it leaves the network card.',
      ),
      prediction: t(
        'Di lapisan mana PDU pertama kali disebut segmen, dan di lapisan mana alamat MAC ditambahkan?',
        'At which layer is the PDU first called a segment, and at which layer are MAC addresses added?',
      ),
      mission: t(
        'Langkahi enkapsulasi dari lapisan 7 sampai lapisan 1. Di setiap langkah, sebutkan header yang ditambahkan sebelum melihatnya di layar.',
        'Step through encapsulation from layer 7 to layer 1. At each step, name the header being added before you see it on screen.',
      ),
      hints: [
        t(
          'Lapisan 7, 6, dan 5 masih menyebut PDU-nya "data". Perubahan nama dimulai di lapisan Transport.',
          'Layers 7, 6 and 5 still call the PDU "data". The name starts changing at the Transport layer.',
        ),
        t(
          'Ingat urutannya: port (L4), IP (L3), MAC (L2). Makin ke bawah, alamatnya makin lokal.',
          'Remember the order: port (L4), IP (L3), MAC (L2). The further down, the more local the address.',
        ),
        t(
          'L4 TCP → segmen, L3 IPv4 → paket, L2 Ethernet + FCS → frame, L1 → bit. Enam langkah dari L7.',
          'L4 TCP → segment, L3 IPv4 → packet, L2 Ethernet + FCS → frame, L1 → bits. Six steps from L7.',
        ),
      ],
      acceptance: t(
        'Arah enkapsulasi sudah dijalankan sampai lapisan 1 dan PDU terakhir berbentuk bit.',
        'Encapsulation has run all the way to layer 1 and the final PDU is bits.',
      ),
      discussion: t(
        'Jawaban prediksi: PDU menjadi segmen di lapisan 4, dan MAC ditambahkan di lapisan 2 sebagai bagian dari frame. Saat membuka tangkapan Wireshark, Anda melihat tumpukan yang sama dalam urutan terbalik: Ethernet II paling luar, lalu Internet Protocol, lalu TCP, lalu HTTP atau TLS. Setiap baris itu adalah satu header yang Anda tambahkan dalam misi ini.',
        'Prediction answer: the PDU becomes a segment at layer 4, and the MAC is added at layer 2 as part of the frame. When you open a Wireshark capture, you see the same stack listed outermost first: Ethernet II, then Internet Protocol, then TCP, then HTTP or TLS. Each of those lines is one header you added in this mission.',
      ),
    },
    {
      id: 'c02-ch-decap',
      kind: 'application',
      difficulty: 'beginner',
      presetId: 'decapsulate',
      title: t('Buka bungkusan di server', 'Unwrap it at the server'),
      scenario: t(
        'Server e-learning kampus baru saja menerima sinyal di kartu jaringannya. Tim operasional ingin memastikan Anda tahu di lapisan mana sebuah frame rusak atau port yang salah akan terdeteksi.',
        'The campus e-learning server has just received a signal on its network card. The operations team wants to be sure you know at which layer a damaged frame or a wrong port would be detected.',
      ),
      mission: t(
        'Langkahi dekapsulasi dari lapisan 1 sampai lapisan 7 sampai tersisa data aplikasi. Di setiap langkah, sebutkan pemeriksaan apa yang dilakukan lapisan itu.',
        'Step through decapsulation from layer 1 to layer 7 until only application data remains. At each step, name the check that layer performs.',
      ),
      hints: [
        t(
          'Penerima mulai dari bawah. Lapisan pertama yang membaca alamat adalah lapisan 2.',
          'The receiver starts at the bottom. The first layer to read an address is layer 2.',
        ),
        t(
          'FCS diperiksa di lapisan 2, IP tujuan di lapisan 3, port tujuan di lapisan 4.',
          'The FCS is checked at layer 2, the destination IP at layer 3, the destination port at layer 4.',
        ),
        t(
          'Tekan langkah enam kali: bit → frame → paket → segmen → data (L5, L6, L7).',
          'Step six times: bits → frame → packet → segment → data (L5, L6, L7).',
        ),
      ],
      acceptance: t(
        'Arah dekapsulasi sudah dijalankan sampai lapisan 7 dan PDU terakhir berbentuk data.',
        'Decapsulation has run all the way to layer 7 and the final PDU is data.',
      ),
      discussion: t(
        'Setiap lapisan adalah satu titik pemeriksaan. Frame dengan FCS salah dibuang di lapisan 2 tanpa pernah dilihat aplikasi. Paket untuk IP lain dibuang di lapisan 3. Segmen untuk port yang tidak dibuka biasanya dijawab RST oleh TCP. Saat men-debug, mengetahui lapisan mana yang membuang data mempersempit pencarian dengan cepat.',
        'Each layer is a checkpoint. A frame with a wrong FCS is dropped at layer 2 without the application ever seeing it. A packet for another IP is dropped at layer 3. A segment for a port that is not open is usually answered with RST by TCP. When debugging, knowing which layer dropped the data narrows the search quickly.',
      ),
    },
  ],
  quiz: [
    {
      id: 'c02-q1-mac-layer',
      prompt: t(
        'Di lapisan OSI mana alamat MAC dibaca, dan apa nama PDU di lapisan itu?',
        'At which OSI layer are MAC addresses read, and what is the PDU called at that layer?',
      ),
      options: [
        {
          id: 'a',
          text: t('Lapisan 3, paket', 'Layer 3, packet'),
          feedback: t(
            'Lapisan 3 membaca alamat IP, bukan MAC.',
            'Layer 3 reads IP addresses, not MACs.',
          ),
        },
        {
          id: 'b',
          text: t('Lapisan 2, frame', 'Layer 2, frame'),
          feedback: t(
            'Benar. Header Ethernet di lapisan 2 membawa MAC sumber dan tujuan.',
            'Correct. The Ethernet header at layer 2 carries the source and destination MACs.',
          ),
        },
        {
          id: 'c',
          text: t('Lapisan 4, segmen', 'Layer 4, segment'),
          feedback: t(
            'Lapisan 4 membaca nomor port untuk memilih aplikasi.',
            'Layer 4 reads port numbers to pick the application.',
          ),
        },
        {
          id: 'd',
          text: t('Lapisan 1, bit', 'Layer 1, bits'),
          feedback: t(
            'Lapisan 1 hanya mengirim sinyal; ia tidak memahami alamat apa pun.',
            'Layer 1 only sends signals; it does not understand any address.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Lapisan Data Link (L2) membungkus paket menjadi frame dengan header berisi MAC sumber dan tujuan serta trailer FCS. MAC hanya berlaku dalam satu jaringan lokal, sehingga frame diganti di setiap router.',
        'The Data Link layer (L2) wraps the packet into a frame with a header holding the source and destination MACs plus an FCS trailer. A MAC only holds within one local network, so the frame is replaced at every router.',
      ),
    },
    {
      id: 'c02-q2-port-layer',
      prompt: t(
        'Server menerima segmen dengan port tujuan 443. Lapisan mana yang memakai angka 443 untuk memilih aplikasi penerima?',
        'A server receives a segment with destination port 443. Which layer uses the number 443 to pick the receiving application?',
      ),
      options: [
        {
          id: 'a',
          text: t('Lapisan 7 Application', 'Layer 7 Application'),
          feedback: t(
            'Aplikasi baru menerima data setelah port dipakai untuk memilihnya; port dibaca di bawahnya.',
            'The application only receives data after the port has been used to pick it; the port is read below it.',
          ),
        },
        {
          id: 'b',
          text: t('Lapisan 3 Network', 'Layer 3 Network'),
          feedback: t(
            'Lapisan 3 berhenti pada alamat IP. Header IP tidak memuat nomor port.',
            'Layer 3 stops at the IP address. The IP header holds no port number.',
          ),
        },
        {
          id: 'c',
          text: t('Lapisan 4 Transport', 'Layer 4 Transport'),
          feedback: t(
            'Tepat. Header TCP atau UDP membawa port sumber dan tujuan.',
            'Exactly. The TCP or UDP header carries the source and destination ports.',
          ),
        },
        {
          id: 'd',
          text: t('Lapisan 2 Data Link', 'Layer 2 Data Link'),
          feedback: t(
            'Lapisan 2 hanya tahu kartu jaringan mana, bukan program mana.',
            'Layer 2 only knows which network card, not which program.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Alamat IP membawa paket ke komputer yang benar, lalu port di header TCP/UDP (lapisan 4) memilih proses di komputer itu. Port 443 biasanya dipakai server HTTPS.',
        'The IP address brings the packet to the right computer, then the port in the TCP/UDP header (layer 4) picks the process on that computer. Port 443 is usually used by HTTPS servers.',
      ),
    },
    {
      id: 'c02-q3-encap-order',
      prompt: t(
        'Urutan nama PDU yang benar saat sebuah pesan HTTP dikirim lewat TCP adalah…',
        'The correct order of PDU names as an HTTP message is sent over TCP is…',
      ),
      options: [
        {
          id: 'a',
          text: t('data → paket → segmen → frame → bit', 'data → packet → segment → frame → bits'),
          feedback: t(
            'Paket dan segmen tertukar. Transport (segmen) berada di atas Network (paket).',
            'Packet and segment are swapped. Transport (segment) sits above Network (packet).',
          ),
        },
        {
          id: 'b',
          text: t('bit → frame → paket → segmen → data', 'bits → frame → packet → segment → data'),
          feedback: t(
            'Itu urutan dekapsulasi di penerima, bukan pengiriman.',
            'That is the decapsulation order at the receiver, not the sending order.',
          ),
        },
        {
          id: 'c',
          text: t('data → frame → segmen → paket → bit', 'data → frame → segment → packet → bits'),
          feedback: t(
            'Frame adalah bungkus terluar sebelum bit, jadi ia muncul paling akhir sebelum lapisan fisik.',
            'The frame is the outermost wrapper before bits, so it appears last before the physical layer.',
          ),
        },
        {
          id: 'd',
          text: t('data → segmen → paket → frame → bit', 'data → segment → packet → frame → bits'),
          feedback: t(
            'Benar. Setiap lapisan membungkus PDU dari lapisan di atasnya.',
            'Correct. Each layer wraps the PDU from the layer above it.',
          ),
        },
      ],
      correctOptionId: 'd',
      explanation: t(
        'Enkapsulasi berjalan dari L7 ke L1: data aplikasi diberi header TCP (segmen), lalu header IP (paket), lalu header dan trailer Ethernet (frame), lalu dikirim sebagai bit. Penerima melakukan urutan sebaliknya.',
        'Encapsulation runs from L7 to L1: application data gets a TCP header (segment), then an IP header (packet), then an Ethernet header and trailer (frame), then is sent as bits. The receiver does the reverse.',
      ),
    },
    {
      id: 'c02-q4-tcpip-mapping',
      prompt: t(
        'Dalam model TCP/IP (RFC 1122), lapisan OSI mana yang kira-kira tercakup oleh lapisan Application?',
        'In the TCP/IP model (RFC 1122), which OSI layers are roughly covered by the Application layer?',
      ),
      options: [
        {
          id: 'a',
          text: t('Hanya OSI 7', 'Only OSI 7'),
          feedback: t(
            'Fungsi sesi dan presentasi juga dikerjakan di sini, jadi cakupannya lebih luas.',
            'Session and presentation duties are also handled here, so the coverage is wider.',
          ),
        },
        {
          id: 'b',
          text: t('OSI 5, 6, dan 7', 'OSI 5, 6 and 7'),
          feedback: t(
            'Tepat. TCP/IP tidak memisahkan Session dan Presentation menjadi lapisan sendiri.',
            'Exactly. TCP/IP does not split Session and Presentation into layers of their own.',
          ),
        },
        {
          id: 'c',
          text: t('OSI 4 sampai 7', 'OSI 4 through 7'),
          feedback: t(
            'OSI 4 punya padanan sendiri di TCP/IP, yaitu lapisan Transport.',
            'OSI 4 has its own counterpart in TCP/IP: the Transport layer.',
          ),
        },
        {
          id: 'd',
          text: t('OSI 1 dan 2', 'OSI 1 and 2'),
          feedback: t(
            'Itu kira-kira lapisan Link di TCP/IP, bagian paling bawah.',
            'That is roughly TCP/IP’s Link layer, at the very bottom.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Pemetaan kira-kiranya: Application ≈ OSI 5–7, Transport = 4, Internet = 3, Link ≈ 1–2. Pemetaan ini perkiraan karena kedua model dirancang secara terpisah.',
        'The rough mapping: Application ≈ OSI 5–7, Transport = 4, Internet = 3, Link ≈ 1–2. It is approximate because the two models were designed separately.',
      ),
    },
  ],
  glossary: [
    {
      id: 'pdu',
      term: t('PDU (protocol data unit)', 'PDU (protocol data unit)'),
      definition: t(
        'Nama potongan data di satu lapisan: data, segmen, paket, frame, atau bit.',
        'The name of a piece of data at one layer: data, segment, packet, frame or bits.',
      ),
    },
    {
      id: 'encapsulation',
      term: t('Enkapsulasi', 'Encapsulation'),
      definition: t(
        'Membungkus PDU dari lapisan atas dengan header (dan kadang trailer) lapisan saat ini.',
        'Wrapping the PDU from the layer above with the current layer’s header (and sometimes a trailer).',
      ),
    },
    {
      id: 'decapsulation',
      term: t('Dekapsulasi', 'Decapsulation'),
      definition: t(
        'Membaca dan melepas header di sisi penerima, dari lapisan 1 ke atas.',
        'Reading and removing headers on the receiving side, from layer 1 upward.',
      ),
    },
    {
      id: 'fcs',
      term: t('FCS (frame check sequence)', 'FCS (frame check sequence)'),
      definition: t(
        'Nilai pemeriksa kesalahan di ujung frame. Frame dengan FCS yang tidak cocok dibuang.',
        'An error-checking value at the end of a frame. Frames whose FCS does not match are dropped.',
      ),
    },
    {
      id: 'osi-model',
      term: t('Model OSI', 'OSI model'),
      definition: t(
        'Model referensi 7 lapisan (ITU-T X.200 / ISO/IEC 7498-1) untuk membicarakan fungsi jaringan.',
        'A 7-layer reference model (ITU-T X.200 / ISO/IEC 7498-1) for talking about network functions.',
      ),
    },
  ],
  sources: [
    {
      id: 'itu-x200', title: 'ITU-T X.200: Open Systems Interconnection, Basic Reference Model (ISO/IEC 7498-1)',
      url: 'https://www.itu.int/rec/T-REC-X.200-199407-I/en', version: '07/1994', accessedOn: ACCESSED_ON,
    },
    {
      id: 'rfc1122', title: 'RFC 1122: Requirements for Internet Hosts, Communication Layers',
      url: 'https://www.rfc-editor.org/rfc/rfc1122', version: 'October 1989', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'send(data): for layer in [L7 .. L1]: pdu = layer.header + pdu (+ trailer at L2)',
    'L4: segment = TCP(src_port, dst_port) + data',
    'L3: packet = IP(src_ip, dst_ip) + segment',
    'L2: frame = Ethernet(src_mac, dst_mac) + packet + FCS',
    'receive(bits): for layer in [L1 .. L7]: check header; strip it; pass the rest up',
  ],
  messages,
};
