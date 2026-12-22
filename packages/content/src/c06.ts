import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the C06 simulator may emit. The content test checks both locales for each. */
export const C06_MESSAGE_KEYS = [
  'c06.preset.missingRoutes.title', 'c06.preset.missingRoutes.desc',
  'c06.preset.oneWay.title', 'c06.preset.oneWay.desc',
  'c06.act.addRoute', 'c06.act.removeRoute', 'c06.act.ping',
  'c06.exp.routeAdded', 'c06.exp.routeRemoved', 'c06.exp.dropR1', 'c06.exp.dropR2', 'c06.exp.success',
  'c06.pred.returnPath',
  'c06.err.invalidRoute', 'c06.err.limitReason',
  'c06.grade.pass', 'c06.grade.fail',
] as const;

export type C06MessageKey = (typeof C06_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const C06_MESSAGE_PARAMS: Partial<Record<C06MessageKey, readonly string[]>> = {
  'c06.exp.routeAdded': ['router', 'cidr', 'nextHop'],
  'c06.exp.routeRemoved': ['router'],
  'c06.exp.dropR1': ['dst'],
  'c06.exp.dropR2': ['dst'],
};

const messages: Record<C06MessageKey, LocalizedText> = {
  'c06.preset.missingRoutes.title': t('Dua router tanpa rute statis', 'Two routers without static routes'),
  'c06.preset.missingRoutes.desc': t(
    'Host A (198.51.100.10/24) di belakang R1, host B (203.0.113.20/24) di belakang R2. R1 dan R2 terhubung lewat 192.0.2.0/30. Setiap router hanya tahu jaringan yang terhubung langsung, jadi ping A → B belum bisa sampai.',
    'Host A (198.51.100.10/24) sits behind R1, host B (203.0.113.20/24) behind R2. R1 and R2 are joined by 192.0.2.0/30. Each router only knows its directly connected networks, so a ping from A to B cannot get through yet.',
  ),
  'c06.preset.oneWay.title': t('Rute hanya satu arah', 'A route in one direction only'),
  'c06.preset.oneWay.desc': t(
    'R1 sudah punya rute 203.0.113.0/24 via 192.0.2.2, jadi permintaan dari A sampai ke B. R2 belum tahu jalan pulang ke 198.51.100.0/24. Temukan di mana balasannya hilang.',
    'R1 already has the route 203.0.113.0/24 via 192.0.2.2, so the request from A reaches B. R2 does not yet know the way back to 198.51.100.0/24. Find where the reply gets lost.',
  ),
  'c06.act.addRoute': t('Tambah rute statis', 'Add a static route'),
  'c06.act.removeRoute': t('Hapus rute', 'Remove a route'),
  'c06.act.ping': t('Ping dari A ke B', 'Ping from A to B'),
  'c06.exp.routeAdded': t(
    'Rute ditambahkan di {router}: tujuan {cidr} lewat next hop {nextHop}. Bila sudah ada rute untuk tujuan dan prefix yang sama, rute lama diganti.',
    'Route added on {router}: destination {cidr} via next hop {nextHop}. If a route for the same destination and prefix already existed, the old one is replaced.',
  ),
  'c06.exp.routeRemoved': t(
    'Rute dihapus dari tabel {router}. Paket yang dulu memakai rute itu kini dicocokkan ke rute lain, atau dibuang bila tidak ada yang cocok.',
    'A route was removed from {router}’s table. Packets that used it are now matched to another route, or dropped if nothing matches.',
  ),
  'c06.exp.dropR1': t(
    'Permintaan dibuang di R1: tabel rutenya tidak punya entri yang cocok ke {dst} dengan next hop menuju R2. Router tidak menebak; tanpa rute, paket dibuang.',
    'The request is dropped at R1: its routing table has no entry matching {dst} with a next hop toward R2. A router does not guess; with no route, the packet is dropped.',
  ),
  'c06.exp.dropR2': t(
    'Permintaan sampai ke host B, tetapi balasannya dibuang di R2 karena R2 tidak punya rute ke {dst}. Komunikasi dua arah butuh rute pergi dan rute pulang.',
    'The request reached host B, but the reply was dropped at R2 because R2 has no route to {dst}. Two-way communication needs a route there and a route back.',
  ),
  'c06.exp.success': t(
    'Ping berhasil. Permintaan melewati A → R1 → R2 → B, dan balasannya kembali lewat B → R2 → R1 → A. Kedua router kini tahu jalan pergi dan jalan pulang.',
    'Ping succeeded. The request went A → R1 → R2 → B, and the reply came back B → R2 → R1 → A. Both routers now know the way there and the way back.',
  ),
  'c06.pred.returnPath': t(
    'Sebelum melangkah: bila rute hanya ditambahkan di R1, apakah ping berhasil? Di mana balasan dari B akan berhenti?',
    'Before stepping: if a route is added on R1 only, will the ping succeed? Where will B’s reply stop?',
  ),
  'c06.err.invalidRoute': t(
    'Rute tidak valid. Tujuan harus alamat IPv4 tanpa nol di depan, prefix 0–32, dan next hop berupa alamat IPv4 atau "direct".',
    'The route is invalid. The destination must be an IPv4 address with no leading zeros, the prefix 0–32, and the next hop an IPv4 address or "direct".',
  ),
  'c06.err.limitReason': t(
    'Topologi dibatasi pada dua host dan dua router agar setiap tabel rute muat di layar. Jaringan nyata memakai protokol routing dinamis untuk ribuan rute.',
    'The topology is limited to two hosts and two routers so every routing table fits on screen. Real networks use dynamic routing protocols for thousands of routes.',
  ),
  'c06.grade.pass': t(
    'Berhasil. Ping terakhir sampai ke B dan balasannya kembali ke A, dengan tabel rute yang memenuhi syarat misi.',
    'Well done. The last ping reached B and its reply came back to A, with routing tables that meet the mission’s conditions.',
  ),
  'c06.grade.fail': t(
    'Ping terakhir belum berhasil dua arah, atau tabel rute belum memenuhi syarat misi. Lihat di router mana paket dibuang, lalu tambahkan rute yang hilang dan ping lagi.',
    'The last ping did not succeed both ways, or the routing tables do not meet the mission’s conditions yet. See at which router the packet was dropped, add the missing route and ping again.',
  ),
};

export const C06_CONTENT: ModuleContent = {
  moduleId: 'C06',
  contentVersion: 1,
  summary: t(
    'Router meneruskan paket berdasarkan tabel rute dan memilih entri dengan prefix terpanjang yang cocok (longest-prefix match). Modul ini menunjukkan topologi dua jaringan yang dihubungkan dua router, mengapa paket dibuang bila rute tidak ada, dan mengapa komunikasi dua arah membutuhkan rute pergi sekaligus rute pulang.',
    'Routers forward packets using a routing table and pick the entry with the longest matching prefix (longest-prefix match). This module shows a topology of two networks joined by two routers, why packets are dropped when a route is missing, and why two-way communication needs both a route there and a route back.',
  ),
  objectives: [
    t(
      'Membedakan peran host, switch, dan router serta arti gateway default pada host.',
      'Tell the roles of host, switch and router apart, and what a host’s default gateway means.',
    ),
    t(
      'Membaca tabel rute dan memilih entri dengan longest-prefix match untuk sebuah alamat tujuan.',
      'Read a routing table and pick the entry by longest-prefix match for a destination address.',
    ),
    t(
      'Memperbaiki konektivitas dengan menambah rute statis di kedua arah dan menjelaskan mengapa rute satu arah tidak cukup.',
      'Fix connectivity by adding static routes in both directions, and explain why a one-way route is not enough.',
    ),
  ],
  analogy: {
    text: t(
      'Bayangkan surat antar-kampus. Satpam gedung (switch) hanya mengantar surat ke ruangan di gedung yang sama. Untuk kampus lain, surat diserahkan ke kantor pos kampus (router), yang punya papan petunjuk: "surat ke Kampus Timur, serahkan ke kurir jalur 2". Bila papan itu tidak punya petunjuk, surat dibuang. Balasan dari Kampus Timur butuh papan petunjuk sendiri di kantor pos sana.',
      'Picture inter-campus mail. The building guard (switch) only delivers letters to rooms in the same building. For another campus, the letter goes to the campus post office (router), which has a signboard: "mail for East Campus, hand to courier route 2". If the signboard has no such entry, the letter is thrown away. The reply from East Campus needs its own signboard entry at the post office over there.',
    ),
    limits: t(
      'Analogi ini tidak sempurna. Kantor pos nyata bisa menyimpan surat atau mengembalikannya, sedangkan router IP biasanya hanya membuang paket (dan kadang mengirim pesan ICMP "destination unreachable"). Router juga tidak membaca isi surat, hanya alamat IP tujuan. Di Internet, papan petunjuk diperbarui otomatis oleh protokol routing seperti OSPF dan BGP, bukan ditulis tangan seperti rute statis di simulator.',
      'This analogy is not perfect. A real post office can hold or return a letter, while an IP router usually just drops the packet (and sometimes sends an ICMP "destination unreachable" message). A router also does not read the letter, only the destination IP address. On the Internet, the signboards are updated automatically by routing protocols such as OSPF and BGP, not written by hand like the simulator’s static routes.',
    ),
  },
  example: t(
    'Host A 198.51.100.10/24 ingin ping host B 203.0.113.20/24. Karena B di jaringan lain, A mengirim paket ke gateway-nya, R1 (198.51.100.1). R1 hanya mengenal 198.51.100.0/24 dan 192.0.2.0/30, jadi paket dibuang. Setelah R1 diberi rute 203.0.113.0/24 via 192.0.2.2, paket sampai ke B, tetapi balasan B dibuang di R2. Setelah R2 diberi rute 198.51.100.0/24 via 192.0.2.1, ping berhasil dua arah.',
    'Host A 198.51.100.10/24 wants to ping host B 203.0.113.20/24. Because B is on another network, A sends the packet to its gateway, R1 (198.51.100.1). R1 only knows 198.51.100.0/24 and 192.0.2.0/30, so the packet is dropped. Once R1 gets the route 203.0.113.0/24 via 192.0.2.2, the packet reaches B, but B’s reply is dropped at R2. Once R2 gets the route 198.51.100.0/24 via 192.0.2.1, the ping succeeds both ways.',
  ),
  modelLimits: [
    t(
      'Hanya rute statis. Tidak ada OSPF, BGP, atau protokol routing dinamis lain yang menyebarkan rute secara otomatis.',
      'Static routes only. There is no OSPF, BGP or other dynamic routing protocol spreading routes automatically.',
    ),
    t(
      'Switch dianggap belajar alamat MAC dengan sempurna. Tidak ada STP, VLAN, atau loop di lapisan 2, dan ARP disembunyikan.',
      'Switches are assumed to learn MAC addresses perfectly. There is no STP, no VLANs, no layer-2 loops, and ARP is hidden.',
    ),
    t(
      'Ping hanya memeriksa ada atau tidaknya rute; TTL, ICMP "unreachable", firewall, dan NAT tidak dimodelkan. Paket yang tidak punya rute langsung dibuang tanpa pesan balik.',
      'The ping only checks whether routes exist; TTL, ICMP "unreachable", firewalls and NAT are not modelled. A packet with no route is dropped with no message back.',
    ),
    t(
      'Topologi tetap: dua host, dua router, satu tautan /30. Semua alamat berasal dari blok dokumentasi RFC 5737.',
      'The topology is fixed: two hosts, two routers, one /30 link. All addresses come from the RFC 5737 documentation blocks.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'missing-routes',
      title: t('Demo terpandu: tiga ping, dua rute', 'Guided demo: three pings, two routes'),
      body: t(
        'Demo ini mengikuti kegagalan dan perbaikan langkah demi langkah.\n\n1. Ping A → B. Paket dibuang di R1: R1 tidak tahu jalan ke 203.0.113.0/24.\n2. Tambah rute di R1: 203.0.113.0/24 via 192.0.2.2.\n3. Ping lagi. Sebelum melangkah, tebak hasilnya. Permintaan sampai ke B, tetapi balasannya dibuang di R2 karena R2 tidak tahu jalan ke 198.51.100.0/24.\n4. Tambah rute di R2: 198.51.100.0/24 via 192.0.2.1.\n5. Ping lagi. Berhasil dua arah.\n\nPelajaran utamanya: "permintaan sampai" belum berarti "komunikasi berhasil". Setiap arah dipilih secara terpisah oleh router di jalurnya.',
        'This demo follows a failure and its fix step by step.\n\n1. Ping A → B. The packet is dropped at R1: R1 does not know the way to 203.0.113.0/24.\n2. Add a route on R1: 203.0.113.0/24 via 192.0.2.2.\n3. Ping again. Before stepping, guess the result. The request reaches B, but the reply is dropped at R2 because R2 does not know the way to 198.51.100.0/24.\n4. Add a route on R2: 198.51.100.0/24 via 192.0.2.1.\n5. Ping again. It succeeds both ways.\n\nThe main lesson: "the request arrived" does not yet mean "communication works". Each direction is decided separately by the routers on its path.',
      ),
    },
    {
      id: 'hosts-switches-routers',
      presetId: 'missing-routes',
      title: t('Host, switch, router, dan gateway', 'Hosts, switches, routers and gateways'),
      body: t(
        '- Host adalah perangkat ujung (laptop, server). Ia tahu subnet-nya sendiri dan satu gateway default.\n- Switch meneruskan frame di dalam satu jaringan lokal berdasarkan alamat MAC. Switch tidak melihat alamat IP.\n- Router menghubungkan jaringan yang berbeda dan memilih arah berdasarkan alamat IP tujuan.\n\nSaat A mengirim ke B, A pertama-tama bertanya: "apakah B ada di subnet saya?" 203.0.113.20 tidak ada di 198.51.100.0/24, jadi A mengirim paket ke gateway-nya (198.51.100.1, yaitu R1). Sejak itu, keputusan ada di tangan router.',
        '- A host is an end device (laptop, server). It knows its own subnet and one default gateway.\n- A switch forwards frames within one local network by MAC address. A switch does not look at IP addresses.\n- A router joins different networks and picks a direction by destination IP address.\n\nWhen A sends to B, A first asks: "is B on my subnet?" 203.0.113.20 is not in 198.51.100.0/24, so A sends the packet to its gateway (198.51.100.1, which is R1). From then on, the routers decide.',
      ),
    },
    {
      id: 'longest-prefix-match',
      presetId: 'missing-routes',
      title: t('Longest-prefix match', 'Longest-prefix match'),
      body: t(
        'Sebuah alamat tujuan bisa cocok dengan beberapa entri sekaligus. Router memilih entri dengan prefix paling panjang, karena itu yang paling spesifik (RFC 4632 §5).\n\nContoh tabel: 0.0.0.0/0 → X, 203.0.113.0/24 → Y, 203.0.113.128/25 → Z.\n- 203.0.113.200 cocok dengan ketiganya; /25 paling panjang → Z.\n- 203.0.113.5 cocok dengan /0 dan /24 (bukan /25, karena 5 ada di separuh bawah) → Y.\n- 192.0.2.1 hanya cocok dengan /0 → X.\n\nRute 0.0.0.0/0 disebut rute default: dipakai bila tidak ada entri lain yang cocok. Di simulator, rute default di R1 yang mengarah ke 192.0.2.2 juga bisa membawa paket ke B.',
        'A destination address can match several entries at once. The router picks the entry with the longest prefix, because it is the most specific (RFC 4632 §5).\n\nExample table: 0.0.0.0/0 → X, 203.0.113.0/24 → Y, 203.0.113.128/25 → Z.\n- 203.0.113.200 matches all three; /25 is longest → Z.\n- 203.0.113.5 matches /0 and /24 (not /25, since 5 is in the lower half) → Y.\n- 192.0.2.1 only matches /0 → X.\n\nThe route 0.0.0.0/0 is called the default route: it is used when no other entry matches. In the simulator, a default route on R1 pointing to 192.0.2.2 can also carry packets to B.',
      ),
    },
    {
      id: 'two-way-routes',
      presetId: 'one-way-route',
      title: t('Rute pergi dan rute pulang', 'The route there and the route back'),
      body: t(
        'Setiap router hanya memutuskan langkah berikutnya untuk paket yang sedang ia pegang. R1 memutuskan arah paket dari A ke B; R2 memutuskan arah balasan dari B ke A. Kedua keputusan itu tidak saling tahu.\n\nPada preset "Rute hanya satu arah", R1 sudah punya rute ke 203.0.113.0/24. Permintaan sampai di B, dan B mengirim balasan ke 198.51.100.10 lewat gateway-nya (R2). R2 tidak punya entri yang cocok, jadi balasan dibuang. Dari sisi A, hasilnya sama dengan paket yang tidak pernah sampai: tidak ada balasan.\n\nInilah alasan teknisi jaringan selalu memeriksa kedua arah saat men-debug, misalnya dengan traceroute dari kedua ujung.',
        'Each router only decides the next step for the packet it is holding. R1 decides where packets from A to B go; R2 decides where replies from B to A go. The two decisions know nothing about each other.\n\nIn the "A route in one direction only" preset, R1 already has a route to 203.0.113.0/24. The request reaches B, and B sends its reply to 198.51.100.10 through its gateway (R2). R2 has no matching entry, so the reply is dropped. From A’s side, the result looks the same as a packet that never arrived: no reply.\n\nThat is why network engineers always check both directions when debugging, for example with traceroute from both ends.',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'one-direction-enough',
      mistake: t(
        'Mengira cukup menambah rute di R1 karena ping berasal dari A.',
        'Thinking a route on R1 is enough because the ping starts at A.',
      ),
      why: t(
        'Ping terasa seperti satu perjalanan, padahal terdiri dari permintaan dan balasan yang menempuh jalur masing-masing.',
        'A ping feels like one trip, but it is a request and a reply, each taking its own path.',
      ),
      fix: t(
        'Periksa jalur pulang secara terpisah. R2 butuh rute 198.51.100.0/24 via 192.0.2.1 agar balasan sampai ke A.',
        'Check the way back separately. R2 needs the route 198.51.100.0/24 via 192.0.2.1 so the reply reaches A.',
      ),
    },
    {
      id: 'first-match-wins',
      mistake: t(
        'Memilih entri rute pertama yang cocok di tabel, bukan yang prefix-nya paling panjang.',
        'Picking the first matching route in the table rather than the one with the longest prefix.',
      ),
      why: t(
        'Aturan "baca dari atas" berlaku di banyak daftar lain, misalnya aturan firewall sederhana.',
        'The "read from the top" rule holds for many other lists, such as simple firewall rules.',
      ),
      fix: t(
        'Kumpulkan semua entri yang cocok, lalu ambil prefix terpanjang. Urutan baris di tabel tidak menentukan pilihan.',
        'Collect every matching entry, then take the longest prefix. The order of rows in the table does not decide the choice.',
      ),
    },
    {
      id: 'wrong-next-hop',
      mistake: t(
        'Mengisi next hop dengan alamat host tujuan (203.0.113.20) atau alamat router sendiri.',
        'Filling the next hop with the destination host’s address (203.0.113.20) or the router’s own address.',
      ),
      why: t(
        'Next hop terdengar seperti "ke mana akhirnya", bukan "lompatan berikutnya".',
        'Next hop sounds like "where it finally goes" rather than "the next jump".',
      ),
      fix: t(
        'Next hop adalah alamat router tetangga yang terhubung langsung. Untuk R1 menuju B, next hop-nya 192.0.2.2 (antarmuka R2 di tautan /30).',
        'The next hop is the address of a directly connected neighbouring router. For R1 toward B, the next hop is 192.0.2.2 (R2’s interface on the /30 link).',
      ),
    },
  ],
  challenges: [
    {
      id: 'c06-ch-asymmetric-reply',
      kind: 'concept',
      difficulty: 'beginner',
      presetId: 'one-way-route',
      title: t('Temukan balasan yang hilang', 'Find the missing reply'),
      scenario: t(
        'Admin laboratorium melapor: "Paket dari A sampai ke server B, saya lihat di log server, tetapi A tidak pernah menerima balasan." R1 sudah dikonfigurasi, R2 belum disentuh.',
        'The lab admin reports: "Packets from A reach server B, I can see them in the server log, but A never gets a reply." R1 has been configured, R2 has not been touched.',
      ),
      prediction: t(
        'Bila Anda ping sekarang, di router mana balasan dari B akan dibuang, dan rute apa yang hilang?',
        'If you ping now, at which router will B’s reply be dropped, and which route is missing?',
      ),
      mission: t(
        'Buat ping A → B berhasil dua arah. Rute pulang ke 198.51.100.0 harus ada di tabel R2.',
        'Make the ping from A to B succeed both ways. A return route to 198.51.100.0 must be in R2’s table.',
      ),
      hints: [
        t(
          'Ping dulu dan lihat di mana jejaknya berhenti. Permintaan dan balasan punya jalur sendiri.',
          'Ping first and see where the trace stops. The request and the reply have paths of their own.',
        ),
        t(
          'Balasan B menuju 198.51.100.10. Router pertama yang memegangnya adalah R2.',
          'B’s reply goes to 198.51.100.10. The first router to hold it is R2.',
        ),
        t(
          'Tambah di R2: tujuan 198.51.100.0, prefix 24, next hop 192.0.2.1. Lalu ping lagi.',
          'Add on R2: destination 198.51.100.0, prefix 24, next hop 192.0.2.1. Then ping again.',
        ),
      ],
      acceptance: t(
        'Ping terakhir berhasil dua arah dan tabel R2 memuat rute ke 198.51.100.0.',
        'The last ping succeeded both ways and R2’s table holds a route to 198.51.100.0.',
      ),
      discussion: t(
        'Jawaban prediksi: balasan dibuang di R2 karena tidak ada rute ke 198.51.100.0/24. Log server B yang menunjukkan permintaan masuk membuktikan bahwa jalur pergi sudah benar, sehingga masalahnya pasti di jalur pulang. Pola "satu arah jalan, arah lain tidak" sangat umum di jaringan nyata, misalnya karena rute statis yang lupa dipasang di sisi lain atau firewall yang hanya mengizinkan satu arah.',
        'Prediction answer: the reply is dropped at R2 because there is no route to 198.51.100.0/24. Server B’s log showing the incoming request proves the outbound path is fine, so the problem must be on the way back. The "one direction works, the other does not" pattern is very common in real networks, for example a static route forgotten on the far side or a firewall allowing only one direction.',
      ),
    },
    {
      id: 'c06-ch-fix-routing',
      kind: 'application',
      difficulty: 'intermediate',
      presetId: 'missing-routes',
      title: t('Hubungkan dua jaringan dari nol', 'Connect two networks from scratch'),
      scenario: t(
        'Kampus membuka gedung baru dengan jaringan 203.0.113.0/24 di belakang R2. Jaringan lama 198.51.100.0/24 ada di belakang R1. Kedua router sudah tersambung lewat 192.0.2.0/30, tetapi belum ada rute statis sama sekali.',
        'The campus opens a new building with network 203.0.113.0/24 behind R2. The old network 198.51.100.0/24 is behind R1. The two routers are already linked by 192.0.2.0/30, but there are no static routes at all.',
      ),
      mission: t(
        'Tambahkan rute yang diperlukan agar ping dari host A ke host B berhasil dua arah. Strategi apa pun sah selama hasilnya benar.',
        'Add the routes needed so a ping from host A to host B succeeds both ways. Any strategy is valid as long as the result is right.',
      ),
      hints: [
        t(
          'Ping dulu untuk melihat router pertama yang membuang paket.',
          'Ping first to see the first router that drops the packet.',
        ),
        t(
          'Setiap router perlu tahu jaringan di sisi lain dan lewat mana mencapainya. Next hop selalu alamat router tetangga di tautan /30.',
          'Each router needs to know the network on the far side and how to reach it. The next hop is always the neighbouring router’s address on the /30 link.',
        ),
        t(
          'R1: 203.0.113.0/24 via 192.0.2.2. R2: 198.51.100.0/24 via 192.0.2.1. Rute default 0.0.0.0/0 ke router tetangga juga sah.',
          'R1: 203.0.113.0/24 via 192.0.2.2. R2: 198.51.100.0/24 via 192.0.2.1. A default route 0.0.0.0/0 to the neighbouring router is also valid.',
        ),
      ],
      acceptance: t(
        'Ping terakhir dari A ke B berhasil dua arah.',
        'The last ping from A to B succeeded both ways.',
      ),
      discussion: t(
        'Ada lebih dari satu solusi. Rute spesifik (/24) paling jelas maksudnya. Rute default (0.0.0.0/0) lebih ringkas dan cocok untuk router pinggir yang hanya punya satu jalan keluar, tetapi bisa menyembunyikan kesalahan karena semua tujuan yang tidak dikenal ikut dikirim ke sana. Di jaringan besar, menulis rute seperti ini dengan tangan cepat menjadi tidak praktis; itulah peran OSPF di dalam organisasi dan BGP antar-organisasi.',
        'There is more than one solution. Specific routes (/24) state their intent most clearly. A default route (0.0.0.0/0) is shorter and suits an edge router with only one way out, but it can hide mistakes because every unknown destination is sent there too. In large networks, writing routes like this by hand quickly becomes impractical; that is the job of OSPF inside an organisation and BGP between organisations.',
      ),
    },
  ],
  quiz: [
    {
      id: 'c06-q1-lpm',
      prompt: t(
        'Tabel rute: 0.0.0.0/0 → X, 203.0.113.0/24 → Y, 203.0.113.128/25 → Z. Ke mana paket untuk 203.0.113.200 diteruskan?',
        'Routing table: 0.0.0.0/0 → X, 203.0.113.0/24 → Y, 203.0.113.128/25 → Z. Where is a packet for 203.0.113.200 forwarded?',
      ),
      options: [
        {
          id: 'a',
          text: t('Ke X, karena rute default selalu dipakai lebih dulu', 'To X, because the default route is always used first'),
          feedback: t(
            'Rute default justru pilihan terakhir; ia hanya dipakai bila tidak ada yang lebih spesifik.',
            'The default route is the last resort; it is only used when nothing more specific matches.',
          ),
        },
        {
          id: 'b',
          text: t('Ke Y, karena /24 adalah jaringan tujuan', 'To Y, because /24 is the destination network'),
          feedback: t(
            '/24 memang cocok, tetapi ada entri /25 yang juga cocok dan lebih panjang.',
            '/24 does match, but a /25 entry also matches and is longer.',
          ),
        },
        {
          id: 'c',
          text: t('Ke Z, karena /25 adalah prefix terpanjang yang cocok', 'To Z, because /25 is the longest matching prefix'),
          feedback: t(
            'Tepat. 200 ada di separuh atas (128–255), jadi /25 cocok dan paling spesifik.',
            'Exactly. 200 is in the upper half (128–255), so the /25 matches and is the most specific.',
          ),
        },
        {
          id: 'd',
          text: t('Dibuang, karena ada lebih dari satu entri yang cocok', 'Dropped, because more than one entry matches'),
          feedback: t(
            'Kecocokan ganda itu normal; longest-prefix match memang dirancang untuk memilih di antaranya.',
            'Multiple matches are normal; longest-prefix match exists precisely to choose between them.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        '203.0.113.200 cocok dengan /0, /24, dan /25. Router memilih prefix terpanjang (/25) → Z. Sebaliknya 203.0.113.5 hanya cocok dengan /0 dan /24 → Y, dan 192.0.2.1 hanya cocok dengan /0 → X.',
        '203.0.113.200 matches /0, /24 and /25. The router picks the longest prefix (/25) → Z. By contrast 203.0.113.5 only matches /0 and /24 → Y, and 192.0.2.1 only matches /0 → X.',
      ),
    },
    {
      id: 'c06-q2-one-way',
      prompt: t(
        'R1 punya rute ke 203.0.113.0/24, tetapi R2 tidak punya rute ke 198.51.100.0/24. Apa hasil ping dari A (198.51.100.10) ke B (203.0.113.20)?',
        'R1 has a route to 203.0.113.0/24, but R2 has no route to 198.51.100.0/24. What happens when A (198.51.100.10) pings B (203.0.113.20)?',
      ),
      options: [
        {
          id: 'a',
          text: t('Gagal di R1; permintaan tidak pernah meninggalkan jaringan A', 'It fails at R1; the request never leaves A’s network'),
          feedback: t(
            'R1 sudah punya rute yang benar, jadi permintaan bisa lewat.',
            'R1 already has the right route, so the request gets through.',
          ),
        },
        {
          id: 'b',
          text: t('Berhasil, karena balasan memakai jalur yang sama dengan permintaan', 'It succeeds, because the reply uses the same path as the request'),
          feedback: t(
            'Balasan tidak "mengingat" jalur pergi; setiap router memilih ulang berdasarkan tabelnya sendiri.',
            'A reply does not "remember" the way it came; each router decides again from its own table.',
          ),
        },
        {
          id: 'c',
          text: t('Permintaan sampai ke B, tetapi balasannya dibuang di R2', 'The request reaches B, but the reply is dropped at R2'),
          feedback: t(
            'Benar. R2 tidak tahu jalan pulang ke 198.51.100.0/24.',
            'Correct. R2 does not know the way back to 198.51.100.0/24.',
          ),
        },
        {
          id: 'd',
          text: t('B membalas langsung ke A tanpa melewati router', 'B replies straight to A without passing any router'),
          feedback: t(
            'A dan B ada di subnet berbeda, jadi setiap paket di antara keduanya harus melewati router.',
            'A and B are on different subnets, so every packet between them must pass through routers.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Setiap arah diputuskan terpisah. Permintaan: A → R1 (punya rute) → R2 (terhubung langsung ke B) → B. Balasan: B → R2, dan R2 tidak punya entri untuk 198.51.100.0/24, jadi balasan dibuang. Menambah 198.51.100.0/24 via 192.0.2.1 di R2 memperbaikinya.',
        'Each direction is decided separately. Request: A → R1 (has a route) → R2 (directly connected to B) → B. Reply: B → R2, and R2 has no entry for 198.51.100.0/24, so the reply is dropped. Adding 198.51.100.0/24 via 192.0.2.1 on R2 fixes it.',
      ),
    },
    {
      id: 'c06-q3-switch-role',
      prompt: t(
        'Perangkat mana yang meneruskan data berdasarkan alamat MAC di dalam satu jaringan lokal, tanpa membaca alamat IP?',
        'Which device forwards data by MAC address within one local network, without reading IP addresses?',
      ),
      options: [
        {
          id: 'a',
          text: t('Switch', 'A switch'),
          feedback: t(
            'Benar. Switch bekerja di lapisan 2 dengan tabel alamat MAC.',
            'Correct. A switch works at layer 2 with a MAC address table.',
          ),
        },
        {
          id: 'b',
          text: t('Router', 'A router'),
          feedback: t(
            'Router justru memutuskan berdasarkan alamat IP tujuan dan menghubungkan jaringan yang berbeda.',
            'A router decides by destination IP address and joins different networks.',
          ),
        },
        {
          id: 'c',
          text: t('Server DNS', 'A DNS server'),
          feedback: t(
            'Server DNS menerjemahkan nama menjadi IP; ia tidak meneruskan lalu lintas orang lain.',
            'A DNS server turns names into IPs; it does not forward other people’s traffic.',
          ),
        },
        {
          id: 'd',
          text: t('Gateway default', 'The default gateway'),
          feedback: t(
            'Gateway default adalah peran router bagi sebuah host, jadi ia bekerja dengan IP.',
            'The default gateway is the router’s role from a host’s point of view, so it works with IP.',
          ),
        },
      ],
      correctOptionId: 'a',
      explanation: t(
        'Switch mempelajari MAC yang terlihat di setiap port dan meneruskan frame ke port yang tepat dalam satu jaringan lokal. Untuk menyeberang ke jaringan lain, host mengirim frame ke MAC router (gateway), dan router memutuskan berdasarkan IP.',
        'A switch learns the MACs seen on each port and forwards frames to the right port within one local network. To cross into another network, a host sends the frame to the router’s (gateway’s) MAC, and the router decides by IP.',
      ),
    },
    {
      id: 'c06-q4-next-hop',
      prompt: t(
        'R1 (192.0.2.1 di tautan /30) perlu rute ke 203.0.113.0/24 yang berada di belakang R2 (192.0.2.2). Apa next hop yang benar?',
        'R1 (192.0.2.1 on the /30 link) needs a route to 203.0.113.0/24, which sits behind R2 (192.0.2.2). What is the correct next hop?',
      ),
      options: [
        {
          id: 'a',
          text: t('203.0.113.20, alamat host B', '203.0.113.20, host B’s address'),
          feedback: t(
            'B tidak terhubung langsung ke R1, jadi R1 tidak bisa menyerahkan paket langsung kepadanya.',
            'B is not directly connected to R1, so R1 cannot hand the packet straight to it.',
          ),
        },
        {
          id: 'b',
          text: t('192.0.2.1, alamat R1 sendiri', '192.0.2.1, R1’s own address'),
          feedback: t(
            'Mengirim ke diri sendiri tidak memindahkan paket ke mana pun.',
            'Sending to itself does not move the packet anywhere.',
          ),
        },
        {
          id: 'c',
          text: t('203.0.113.1, gateway jaringan B', '203.0.113.1, network B’s gateway'),
          feedback: t(
            'Itu antarmuka R2 di sisi B; R1 tidak terhubung langsung ke alamat itu.',
            'That is R2’s interface on B’s side; R1 is not directly connected to that address.',
          ),
        },
        {
          id: 'd',
          text: t('192.0.2.2, antarmuka R2 di tautan bersama', '192.0.2.2, R2’s interface on the shared link'),
          feedback: t(
            'Tepat. Next hop harus tetangga yang bisa dijangkau langsung dari R1.',
            'Exactly. The next hop must be a neighbour R1 can reach directly.',
          ),
        },
      ],
      correctOptionId: 'd',
      explanation: t(
        'Next hop adalah lompatan berikutnya, bukan tujuan akhir, dan harus berada di jaringan yang terhubung langsung. R1 dan R2 berbagi 192.0.2.0/30, jadi R1 menyerahkan paket ke 192.0.2.2. R2 lalu mengantarnya ke 203.0.113.0/24 yang terhubung langsung kepadanya.',
        'The next hop is the next jump, not the final destination, and it must sit on a directly connected network. R1 and R2 share 192.0.2.0/30, so R1 hands the packet to 192.0.2.2. R2 then delivers it to 203.0.113.0/24, which is directly connected to it.',
      ),
    },
  ],
  glossary: [
    {
      id: 'routing-table',
      term: t('Tabel rute', 'Routing table'),
      definition: t(
        'Daftar tujuan (alamat + prefix) dan next hop yang dipakai router untuk memutuskan arah paket.',
        'A list of destinations (address + prefix) and next hops that a router uses to decide where packets go.',
      ),
    },
    {
      id: 'longest-prefix-match',
      term: t('Longest-prefix match', 'Longest-prefix match'),
      definition: t(
        'Aturan memilih entri rute dengan prefix terpanjang di antara semua entri yang cocok.',
        'The rule of choosing the route entry with the longest prefix among all matching entries.',
      ),
    },
    {
      id: 'next-hop',
      term: t('Next hop', 'Next hop'),
      definition: t(
        'Alamat router tetangga yang terhubung langsung, tempat paket diserahkan berikutnya.',
        'The address of a directly connected neighbouring router that the packet is handed to next.',
      ),
    },
    {
      id: 'default-gateway',
      term: t('Gateway default', 'Default gateway'),
      definition: t(
        'Router yang dipakai host untuk semua tujuan di luar subnet-nya sendiri.',
        'The router a host uses for every destination outside its own subnet.',
      ),
    },
    {
      id: 'static-route',
      term: t('Rute statis', 'Static route'),
      definition: t(
        'Entri rute yang ditulis manual oleh administrator, bukan dipelajari dari protokol routing.',
        'A route entry written by hand by an administrator, not learned from a routing protocol.',
      ),
    },
  ],
  sources: [
    {
      id: 'rfc1812', title: 'RFC 1812: Requirements for IP Version 4 Routers',
      url: 'https://www.rfc-editor.org/rfc/rfc1812', version: 'June 1995', accessedOn: ACCESSED_ON,
    },
    {
      id: 'rfc4632', title: 'RFC 4632: Classless Inter-domain Routing (CIDR), §5 longest-match forwarding',
      url: 'https://www.rfc-editor.org/rfc/rfc4632', version: 'August 2006', accessedOn: ACCESSED_ON,
    },
    {
      id: 'rfc5737', title: 'RFC 5737: IPv4 Address Blocks Reserved for Documentation',
      url: 'https://www.rfc-editor.org/rfc/rfc5737', version: 'January 2010', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'host: if dst in my_subnet: deliver via switch else: send to default_gateway',
    'router: matches = [r for r in table if (dst AND mask(r.prefix)) == r.destination]',
    'router: if matches is empty: drop packet',
    'router: best = match with the largest prefix   // longest-prefix match',
    'router: if best.nextHop == "direct": deliver on that network else: forward to best.nextHop',
    'ping succeeds only if the request path AND the reply path both find routes',
  ],
  messages,
};
