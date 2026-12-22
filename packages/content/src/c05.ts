import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the C05 simulator may emit. The content test checks both locales for each. */
export const C05_MESSAGE_KEYS = [
  'c05.preset.classC24.title', 'c05.preset.classC24.desc',
  'c05.preset.rfc3021.title', 'c05.preset.rfc3021.desc',
  'c05.preset.host32.title', 'c05.preset.host32.desc',
  'c05.act.setCidr',
  'c05.exp.standard', 'c05.exp.slash31', 'c05.exp.slash32',
  'c05.pred.slash31',
  'c05.err.invalidIp', 'c05.err.invalidPrefix', 'c05.err.limitReason',
  'c05.grade.pass', 'c05.grade.fail',
] as const;

export type C05MessageKey = (typeof C05_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const C05_MESSAGE_PARAMS: Partial<Record<C05MessageKey, readonly string[]>> = {
  'c05.exp.standard': ['ip', 'prefix', 'network', 'broadcast', 'hosts'],
  'c05.exp.slash31': ['ip', 'hosts'],
  'c05.exp.slash32': ['ip', 'network'],
};

const messages: Record<C05MessageKey, LocalizedText> = {
  'c05.preset.classC24.title': t('Subnet /24 dan pecahannya', 'A /24 subnet and its pieces'),
  'c05.preset.classC24.desc': t(
    'Mulai dari 192.0.2.15/24: mask 255.255.255.0, network 192.0.2.0, broadcast 192.0.2.255, 254 host. Ubah prefix dan alamat untuk melihat bit mana yang menjadi bagian network dan bagian host.',
    'Start from 192.0.2.15/24: mask 255.255.255.0, network 192.0.2.0, broadcast 192.0.2.255, 254 hosts. Change the prefix and address to see which bits belong to the network part and which to the host part.',
  ),
  'c05.preset.rfc3021.title': t('/31 untuk tautan point-to-point', '/31 for point-to-point links'),
  'c05.preset.rfc3021.desc': t(
    'Tautan antar-router 192.0.2.14/31 hanya punya dua alamat. RFC 3021 mengizinkan keduanya dipakai sebagai alamat host karena tidak ada network dan broadcast.',
    'The router-to-router link 192.0.2.14/31 has only two addresses. RFC 3021 lets both be used as host addresses because there is no network or broadcast address.',
  ),
  'c05.preset.host32.title': t('/32: satu alamat saja', '/32: just one address'),
  'c05.preset.host32.desc': t(
    '192.0.2.15/32 menunjuk tepat satu alamat. Bentuk ini dipakai untuk rute host atau alamat loopback, bukan untuk subnet berisi banyak host.',
    '192.0.2.15/32 points to exactly one address. It is used for host routes or loopback addresses, not for a subnet holding many hosts.',
  ),
  'c05.act.setCidr': t('Hitung CIDR', 'Calculate CIDR'),
  'c05.exp.standard': t(
    '{ip}/{prefix}: network {network}, broadcast {broadcast}, {hosts} host yang bisa dipakai. Host pertama dan terakhir berada tepat di antara network dan broadcast.',
    '{ip}/{prefix}: network {network}, broadcast {broadcast}, {hosts} usable hosts. The first and last hosts sit just inside the network and broadcast addresses.',
  ),
  'c05.exp.slash31': t(
    '{ip}/31 adalah tautan point-to-point (RFC 3021). Tidak ada alamat network maupun broadcast, jadi kedua alamat dipakai sebagai host: {hosts} host.',
    '{ip}/31 is a point-to-point link (RFC 3021). There is no network or broadcast address, so both addresses are used as hosts: {hosts} hosts.',
  ),
  'c05.exp.slash32': t(
    '{ip}/32 menunjuk satu alamat saja ({network}). Ini rute host atau loopback: tidak ada broadcast dan rumus 2^(32−p) − 2 tidak berlaku.',
    '{ip}/32 points to a single address ({network}). It is a host route or loopback: there is no broadcast and the 2^(32−p) − 2 formula does not apply.',
  ),
  'c05.pred.slash31': t(
    'Sebelum menghitung: rumus 2^(32−31) − 2 memberi 0 host. Berapa host yang sebenarnya bisa dipakai pada /31 menurut RFC 3021?',
    'Before calculating: the formula 2^(32−31) − 2 gives 0 hosts. How many hosts can really be used on a /31 under RFC 3021?',
  ),
  'c05.err.invalidIp': t(
    'Alamat IPv4 tidak valid. Gunakan empat angka 0–255 dipisah titik, tanpa nol di depan (192.0.2.15 diterima, 192.0.2.015 dan 192.0.2.256 ditolak).',
    'The IPv4 address is invalid. Use four numbers 0–255 separated by dots, with no leading zeros (192.0.2.15 is accepted, 192.0.2.015 and 192.0.2.256 are refused).',
  ),
  'c05.err.invalidPrefix': t(
    'Prefix harus bilangan bulat 0 sampai 32. Alamat IPv4 hanya punya 32 bit, jadi /33 atau /-1 tidak bermakna.',
    'The prefix must be a whole number from 0 to 32. An IPv4 address has only 32 bits, so /33 or /-1 has no meaning.',
  ),
  'c05.err.limitReason': t(
    'Jumlah perhitungan dibatasi agar riwayat tetap terbaca. Alamat contoh memakai blok dokumentasi RFC 5737 yang tidak dipakai di Internet.',
    'The number of calculations is capped so the history stays readable. Example addresses use the RFC 5737 documentation blocks, which are not used on the Internet.',
  ),
  'c05.grade.pass': t(
    'Berhasil. Perhitungan terakhir sesuai misi: prefix, network, broadcast, dan jumlah host semuanya benar.',
    'Well done. The last calculation matches the mission: prefix, network, broadcast and host count are all correct.',
  ),
  'c05.grade.fail': t(
    'Perhitungan terakhir belum sesuai misi. Periksa alamat dan prefix yang dimasukkan, lalu hitung lagi.',
    'The last calculation does not match the mission yet. Check the address and prefix you entered, then calculate again.',
  ),
};

export const C05_CONTENT: ModuleContent = {
  moduleId: 'C05',
  contentVersion: 1,
  summary: t(
    'Alamat IPv4 terdiri dari 32 bit. Prefix CIDR (misalnya /26) menyebut berapa bit pertama yang menjadi bagian network; sisanya bagian host. Modul ini menghitung mask, alamat network, broadcast, rentang host, dan jumlah host, termasuk dua kasus khusus: /31 (RFC 3021) dan /32.',
    'An IPv4 address has 32 bits. A CIDR prefix (for example /26) says how many leading bits form the network part; the rest is the host part. This module computes the mask, network address, broadcast, host range and host count, including two special cases: /31 (RFC 3021) and /32.',
  ),
  objectives: [
    t(
      'Mengubah prefix menjadi subnet mask dan membaca alamat dalam bentuk biner per oktet.',
      'Turn a prefix into a subnet mask and read an address in binary, octet by octet.',
    ),
    t(
      'Menghitung network, broadcast, host pertama dan terakhir, serta jumlah host 2^(32−p) − 2 untuk p ≤ 30.',
      'Compute the network, broadcast, first and last hosts, and the host count 2^(32−p) − 2 for p ≤ 30.',
    ),
    t(
      'Menjelaskan mengapa /31 punya 2 host yang bisa dipakai (RFC 3021) dan /32 hanya menunjuk satu alamat.',
      'Explain why a /31 has 2 usable hosts (RFC 3021) and a /32 points to just one address.',
    ),
  ],
  analogy: {
    text: t(
      'Bayangkan nomor kamar asrama 32 digit biner. Beberapa digit pertama menunjuk gedung (network), sisanya menunjuk kamar di gedung itu (host). Prefix /26 berarti 26 digit pertama adalah nama gedung, jadi tiap gedung punya 6 digit untuk kamar: 64 nomor. Nomor kamar pertama dipakai sebagai papan nama gedung (network) dan nomor terakhir sebagai pengeras suara untuk semua kamar (broadcast).',
      'Picture a 32-digit binary dorm room number. The first few digits name the building (network), the rest name a room in that building (host). A /26 prefix means the first 26 digits are the building name, so each building has 6 digits for rooms: 64 numbers. The first room number is used as the building’s nameplate (network) and the last as a loudspeaker to every room (broadcast).',
    ),
    limits: t(
      'Analogi ini berhenti berlaku di beberapa titik. Gedung sungguhan tidak bisa dipecah menjadi gedung lebih kecil hanya dengan menggeser batas digit, sedangkan subnet bisa dibagi atau digabung dengan mengubah prefix. Pada /31, tidak ada papan nama maupun pengeras suara: kedua nomor dipakai sebagai kamar. Pada /32 hanya ada satu nomor, yang menunjuk satu perangkat, bukan gedung. Dan tidak ada "kelas" gedung tetap; CIDR sudah lama menggantikan pembagian kelas A, B, C.',
      'The analogy breaks down in places. A real building cannot be split into smaller buildings just by moving a digit boundary, while a subnet can be split or merged by changing the prefix. On a /31 there is no nameplate or loudspeaker: both numbers are used as rooms. On a /32 there is only one number, pointing to one device, not a building. And there are no fixed building "classes"; CIDR replaced the class A, B, C scheme long ago.',
    ),
  },
  example: t(
    '192.0.2.130/26. Mask /26 = 255.255.255.192, jadi oktet terakhir punya 2 bit network dan 6 bit host. 130 dalam biner = 10000010. Bit network-nya "10" → 128. Network = 192.0.2.128. Broadcast = semua bit host bernilai 1 → 10111111 = 191 → 192.0.2.191. Host pertama 192.0.2.129, host terakhir 192.0.2.190. Jumlah host = 2^6 − 2 = 62.',
    '192.0.2.130/26. A /26 mask = 255.255.255.192, so the last octet has 2 network bits and 6 host bits. 130 in binary = 10000010. Its network bits "10" → 128. Network = 192.0.2.128. Broadcast = every host bit set to 1 → 10111111 = 191 → 192.0.2.191. First host 192.0.2.129, last host 192.0.2.190. Host count = 2^6 − 2 = 62.',
  ),
  modelLimits: [
    t(
      'Hanya IPv4 unicast. Tidak ada IPv6, NAT, multicast (kelas D), atau pembagian VLSM otomatis.',
      'IPv4 unicast only. There is no IPv6, NAT, multicast (class D) or automatic VLSM planning.',
    ),
    t(
      'Rumus 2^(32−p) − 2 hanya untuk p ≤ 30. /31 diperlakukan sebagai tautan point-to-point dengan 2 host (RFC 3021), /32 sebagai satu alamat (rute host atau loopback), dan /0 sebagai rute default, bukan subnet berisi host.',
      'The 2^(32−p) − 2 formula only applies for p ≤ 30. A /31 is treated as a point-to-point link with 2 hosts (RFC 3021), a /32 as one address (host route or loopback), and a /0 as the default route, not a subnet holding hosts.',
    ),
    t(
      'Penulisan alamat dengan nol di depan (192.0.2.015) ditolak, karena sebagian program membacanya sebagai bilangan oktal dan hasilnya berbeda antar-implementasi.',
      'Addresses written with leading zeros (192.0.2.015) are refused, because some programs read them as octal numbers and results differ between implementations.',
    ),
    t(
      'Simulator tidak tahu apakah alamat benar-benar dipakai di jaringan. Alamat contoh berasal dari blok dokumentasi RFC 5737 (192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24).',
      'The simulator does not know whether an address is actually in use on a network. Example addresses come from the RFC 5737 documentation blocks (192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24).',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'class-c-24',
      title: t('Demo terpandu: /24, /26, lalu /31', 'Guided demo: /24, /26, then /31'),
      body: t(
        'Preset dimulai di 192.0.2.15/24.\n\n1. Lihat kisi bit: 24 bit pertama network, 8 bit terakhir host. Network 192.0.2.0, broadcast 192.0.2.255, 254 host.\n2. Demo mengubah prefix menjadi /26 dengan alamat yang sama. Dua bit host berpindah menjadi bit network. 15 = 00001111, dua bit teratas oktet terakhir 00 → network 192.0.2.0, broadcast 192.0.2.63, 62 host.\n3. Demo menghitung 192.0.2.14/31. Sebelum melangkah, tebak jumlah hostnya. Rumus memberi 0, tetapi RFC 3021 mengizinkan 2: 192.0.2.14 dan 192.0.2.15.\n\nPerhatikan: setiap tambahan 1 pada prefix membagi dua jumlah alamat dalam subnet.',
        'The preset starts at 192.0.2.15/24.\n\n1. Look at the bit grid: the first 24 bits are network, the last 8 are host. Network 192.0.2.0, broadcast 192.0.2.255, 254 hosts.\n2. The demo changes the prefix to /26 with the same address. Two host bits become network bits. 15 = 00001111, the top two bits of the last octet are 00 → network 192.0.2.0, broadcast 192.0.2.63, 62 hosts.\n3. The demo calculates 192.0.2.14/31. Before stepping, guess its host count. The formula gives 0, but RFC 3021 allows 2: 192.0.2.14 and 192.0.2.15.\n\nNotice: each extra 1 on the prefix halves the number of addresses in the subnet.',
      ),
    },
    {
      id: 'mask-and-binary',
      presetId: 'class-c-24',
      title: t('Mask, biner, dan operasi AND', 'Masks, binary and the AND operation'),
      body: t(
        'Subnet mask adalah 32 bit berisi angka 1 sebanyak prefix, lalu 0 sisanya. /26 = 11111111.11111111.11111111.11000000 = 255.255.255.192.\n\n- Network = alamat AND mask: bit host dipaksa 0.\n- Broadcast = network dengan semua bit host dipaksa 1.\n\nNilai oktet mask yang mungkin hanya sedikit: 128, 192, 224, 240, 248, 252, 254, 255. Ukuran blok di oktet itu = 256 − nilai mask. Untuk /26 ukuran bloknya 256 − 192 = 64, jadi network-nya kelipatan 64: .0, .64, .128, .192. Alamat .130 jatuh di blok .128.',
        'A subnet mask is 32 bits with as many 1s as the prefix, then 0s. /26 = 11111111.11111111.11111111.11000000 = 255.255.255.192.\n\n- Network = address AND mask: the host bits are forced to 0.\n- Broadcast = the network with every host bit forced to 1.\n\nOnly a few mask octet values are possible: 128, 192, 224, 240, 248, 252, 254, 255. The block size in that octet = 256 − the mask value. For /26 the block size is 256 − 192 = 64, so networks fall on multiples of 64: .0, .64, .128, .192. Address .130 falls in the .128 block.',
      ),
    },
    {
      id: 'special-prefixes',
      presetId: 'rfc3021-31',
      title: t('Kasus khusus: /31, /32, dan /0', 'Special cases: /31, /32 and /0'),
      body: t(
        'Rumus 2^(32−p) − 2 mengurangi 2 karena alamat network dan broadcast tidak boleh dipakai host. Pada prefix yang sangat panjang, aturan ini berubah.\n\n- /30: 4 alamat, 2 host. Dulu dipakai untuk tautan antar-router, tetapi membuang separuh alamat.\n- /31: 2 alamat. RFC 3021 menyatakan tautan point-to-point tidak butuh network maupun broadcast, jadi kedua alamat dipakai. 192.0.2.14/31 → host .14 dan .15.\n- /32: 1 alamat. Dipakai untuk rute host atau loopback router.\n- /0: mencakup semua alamat IPv4. Dipakai sebagai rute default (0.0.0.0/0), bukan sebagai subnet berisi host.',
        'The 2^(32−p) − 2 formula subtracts 2 because the network and broadcast addresses cannot be used by hosts. For very long prefixes this rule changes.\n\n- /30: 4 addresses, 2 hosts. Once used for router links, but it wastes half the addresses.\n- /31: 2 addresses. RFC 3021 says a point-to-point link needs neither a network nor a broadcast address, so both are used. 192.0.2.14/31 → hosts .14 and .15.\n- /32: 1 address. Used for host routes or a router’s loopback.\n- /0: covers every IPv4 address. Used as the default route (0.0.0.0/0), not as a subnet of hosts.',
      ),
    },
    {
      id: 'strict-parsing',
      presetId: 'host-32',
      title: t('Mengapa 192.0.2.015 ditolak', 'Why 192.0.2.015 is refused'),
      body: t(
        'Beberapa fungsi lama (misalnya inet_aton di C) membaca angka berawalan 0 sebagai oktal. Dengan aturan itu, 015 berarti 13, bukan 15. Program lain membacanya sebagai desimal 15. Satu teks yang sama bisa menunjuk dua mesin berbeda, dan celah ini pernah dipakai untuk melewati daftar blokir.\n\nKarena itu simulator menolak oktet dengan nol di depan, oktet di atas 255, jumlah oktet selain empat, dan prefix di luar 0–32. Lebih aman menolak dengan pesan jelas daripada menebak maksud pengguna.',
        'Some old functions (for example inet_aton in C) read numbers starting with 0 as octal. By that rule 015 means 13, not 15. Other programs read it as decimal 15. The same text can point to two different machines, and this gap has been used to slip past blocklists.\n\nThat is why the simulator refuses octets with leading zeros, octets above 255, any count of octets other than four, and prefixes outside 0–32. Refusing with a clear message is safer than guessing what the user meant.',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'forget-minus-two',
      mistake: t(
        'Menghitung /26 punya 64 host.',
        'Counting 64 hosts on a /26.',
      ),
      why: t(
        '2^6 = 64 adalah jumlah alamat dalam blok, dan mudah lupa bahwa dua di antaranya punya peran khusus.',
        '2^6 = 64 is the number of addresses in the block, and it is easy to forget that two of them have special roles.',
      ),
      fix: t(
        'Kurangi alamat network dan broadcast: 64 − 2 = 62 host, kecuali pada /31 dan /32.',
        'Subtract the network and broadcast addresses: 64 − 2 = 62 hosts, except on /31 and /32.',
      ),
    },
    {
      id: 'network-from-wrong-octet',
      mistake: t(
        'Menganggap network 192.0.2.130/26 adalah 192.0.2.0 karena mask terlihat "seperti /24".',
        'Taking the network of 192.0.2.130/26 to be 192.0.2.0 because the mask "looks like /24".',
      ),
      why: t(
        'Kebiasaan bekerja dengan /24 membuat oktet terakhir selalu diisi 0 tanpa menghitung.',
        'A habit of working with /24 makes people set the last octet to 0 without calculating.',
      ),
      fix: t(
        'Hitung ukuran blok: 256 − 192 = 64. Cari kelipatan 64 terbesar yang ≤ 130, yaitu 128. Network = 192.0.2.128.',
        'Work out the block size: 256 − 192 = 64. Find the largest multiple of 64 that is ≤ 130, which is 128. Network = 192.0.2.128.',
      ),
    },
    {
      id: 'slash31-zero-hosts',
      mistake: t(
        'Menyimpulkan /31 tidak bisa dipakai karena rumus memberi 0 host.',
        'Concluding a /31 is unusable because the formula gives 0 hosts.',
      ),
      why: t(
        'Rumus 2^(32−p) − 2 sering dihafal sebagai aturan mutlak.',
        'The 2^(32−p) − 2 formula is often memorised as an absolute rule.',
      ),
      fix: t(
        'Ingat pengecualian RFC 3021: pada tautan point-to-point /31, kedua alamat dipakai sebagai host. Batas rumus: hanya p ≤ 30.',
        'Remember the RFC 3021 exception: on a /31 point-to-point link both addresses are used as hosts. The formula’s limit: p ≤ 30 only.',
      ),
    },
  ],
  challenges: [
    {
      id: 'c05-ch-special-31',
      kind: 'concept',
      difficulty: 'intermediate',
      presetId: 'rfc3021-31',
      title: t('Hemat alamat pada tautan antar-router', 'Save addresses on a router-to-router link'),
      scenario: t(
        'Dua router gedung A dan gedung B dihubungkan satu kabel. Tim jaringan ingin memakai blok sekecil mungkin untuk tautan itu agar alamat tidak terbuang.',
        'The routers of building A and building B are joined by one cable. The network team wants the smallest possible block for that link so no addresses are wasted.',
      ),
      prediction: t(
        'Rumus 2^(32−31) − 2 memberi 0. Berapa host yang bisa dipakai pada /31 menurut RFC 3021, dan alamat mana saja?',
        'The formula 2^(32−31) − 2 gives 0. How many hosts can be used on a /31 under RFC 3021, and which addresses are they?',
      ),
      mission: t(
        'Hitung sebuah alamat dengan prefix /31 dan pastikan hasilnya ditandai sebagai tautan point-to-point dengan 2 host yang bisa dipakai.',
        'Calculate an address with a /31 prefix and make sure the result is marked as a point-to-point link with 2 usable hosts.',
      ),
      hints: [
        t(
          '/31 hanya punya satu bit host, jadi bloknya berisi tepat dua alamat.',
          'A /31 has just one host bit, so its block holds exactly two addresses.',
        ),
        t(
          'Pada tautan antara dua router, tidak ada perangkat lain yang perlu dijangkau dengan broadcast.',
          'On a link between two routers, there is no other device to reach by broadcast.',
        ),
        t(
          'Masukkan 192.0.2.14 dengan prefix 31. Host: 192.0.2.14 dan 192.0.2.15, tanpa network dan broadcast.',
          'Enter 192.0.2.14 with prefix 31. Hosts: 192.0.2.14 and 192.0.2.15, with no network or broadcast.',
        ),
      ],
      acceptance: t(
        'Perhitungan terakhir memakai prefix /31, ditandai sebagai point-to-point, dan menunjukkan 2 host yang bisa dipakai.',
        'The last calculation uses a /31 prefix, is marked as point-to-point, and shows 2 usable hosts.',
      ),
      discussion: t(
        'Jawaban prediksi: 2 host, misalnya 192.0.2.14 dan 192.0.2.15. Dengan /30, tautan yang sama memakai 4 alamat tetapi hanya 2 yang dipakai, jadi separuhnya terbuang. Di jaringan besar dengan ratusan tautan antar-router, /31 menghemat banyak alamat IPv4 yang langka. Rumus −2 hanyalah konsekuensi dari aturan network dan broadcast, dan aturan itu tidak diperlukan di tautan point-to-point.',
        'Prediction answer: 2 hosts, for example 192.0.2.14 and 192.0.2.15. With a /30 the same link uses 4 addresses but only 2 are used, so half are wasted. In large networks with hundreds of router links, /31 saves many scarce IPv4 addresses. The −2 in the formula is only a consequence of the network and broadcast rules, and those rules are not needed on a point-to-point link.',
      ),
    },
    {
      id: 'c05-ch-subnet-26',
      kind: 'application',
      difficulty: 'intermediate',
      presetId: 'class-c-24',
      title: t('Temukan subnet laboratorium', 'Find the lab’s subnet'),
      scenario: t(
        'Sebuah PC di laboratorium memakai alamat 192.0.2.130 dengan mask 255.255.255.192. Teknisi ingin tahu batas subnet laboratorium itu agar tidak memberi alamat yang bentrok dengan subnet lain.',
        'A lab PC uses address 192.0.2.130 with mask 255.255.255.192. The technician wants to know the lab subnet’s boundaries so no address clashes with another subnet.',
      ),
      mission: t(
        'Ubah mask menjadi prefix, hitung subnet untuk 192.0.2.130, dan pastikan network dan broadcast yang ditampilkan sudah benar.',
        'Turn the mask into a prefix, calculate the subnet for 192.0.2.130, and make sure the network and broadcast shown are correct.',
      ),
      hints: [
        t(
          'Hitung jumlah bit 1 di mask. 255 punya 8, 192 = 11000000 punya 2.',
          'Count the 1 bits in the mask. 255 has 8, 192 = 11000000 has 2.',
        ),
        t(
          'Prefix-nya /26, ukuran blok 64. Cari blok yang memuat 130.',
          'The prefix is /26, block size 64. Find the block that contains 130.',
        ),
        t(
          'Masukkan 192.0.2.130/26. Network 192.0.2.128, broadcast 192.0.2.191, host .129 sampai .190.',
          'Enter 192.0.2.130/26. Network 192.0.2.128, broadcast 192.0.2.191, hosts .129 to .190.',
        ),
      ],
      acceptance: t(
        'Perhitungan terakhir adalah 192.0.2.130/26 dengan network 192.0.2.128 dan broadcast 192.0.2.191.',
        'The last calculation is 192.0.2.130/26 with network 192.0.2.128 and broadcast 192.0.2.191.',
      ),
      discussion: t(
        'Mask 255.255.255.192 adalah /26. Blok /26 di oktet terakhir dimulai di 0, 64, 128, dan 192. Alamat 130 jatuh di blok 128–191. Teknisi boleh memakai .129 sampai .190 untuk perangkat laboratorium, dan tidak boleh memakai .128 (network) atau .191 (broadcast). Alamat .200 milik blok berikutnya (192.0.2.192/26) dan tidak bisa dijangkau tanpa router.',
        'The mask 255.255.255.192 is a /26. /26 blocks in the last octet start at 0, 64, 128 and 192. Address 130 falls in the 128–191 block. The technician may use .129 to .190 for lab devices, and must not use .128 (network) or .191 (broadcast). Address .200 belongs to the next block (192.0.2.192/26) and cannot be reached without a router.',
      ),
    },
  ],
  quiz: [
    {
      id: 'c05-q1-network-26',
      prompt: t(
        'Berapa alamat network dan broadcast untuk 192.0.2.130/26?',
        'What are the network and broadcast addresses for 192.0.2.130/26?',
      ),
      options: [
        {
          id: 'a',
          text: t('Network 192.0.2.0, broadcast 192.0.2.255', 'Network 192.0.2.0, broadcast 192.0.2.255'),
          feedback: t(
            'Itu hasil untuk /24. Dengan /26, oktet terakhir masih punya 2 bit network.',
            'That is the /24 answer. With /26 the last octet still has 2 network bits.',
          ),
        },
        {
          id: 'b',
          text: t('Network 192.0.2.128, broadcast 192.0.2.191', 'Network 192.0.2.128, broadcast 192.0.2.191'),
          feedback: t(
            'Tepat. 130 berada di blok 64 alamat yang dimulai dari 128.',
            'Exactly. 130 lies in the 64-address block starting at 128.',
          ),
        },
        {
          id: 'c',
          text: t('Network 192.0.2.130, broadcast 192.0.2.193', 'Network 192.0.2.130, broadcast 192.0.2.193'),
          feedback: t(
            'Network selalu kelipatan ukuran blok (64), jadi tidak bisa 130.',
            'The network is always a multiple of the block size (64), so it cannot be 130.',
          ),
        },
        {
          id: 'd',
          text: t('Network 192.0.2.128, broadcast 192.0.2.255', 'Network 192.0.2.128, broadcast 192.0.2.255'),
          feedback: t(
            'Network-nya benar, tetapi broadcast adalah alamat terakhir blok 64, yaitu .191.',
            'The network is right, but the broadcast is the last address of the 64-block, which is .191.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        '/26 → mask 255.255.255.192, ukuran blok 256 − 192 = 64. Blok: .0, .64, .128, .192. Alamat .130 ada di blok .128, jadi network 192.0.2.128 dan broadcast 192.0.2.191. Host .129–.190, total 62.',
        '/26 → mask 255.255.255.192, block size 256 − 192 = 64. Blocks: .0, .64, .128, .192. Address .130 is in the .128 block, so the network is 192.0.2.128 and the broadcast 192.0.2.191. Hosts .129–.190, 62 in total.',
      ),
    },
    {
      id: 'c05-q2-hosts-27',
      prompt: t(
        'Berapa host yang bisa dipakai pada subnet /27?',
        'How many usable hosts does a /27 subnet have?',
      ),
      options: [
        {
          id: 'a',
          text: t('32 host', '32 hosts'),
          feedback: t(
            '32 adalah jumlah alamat di blok. Dua di antaranya untuk network dan broadcast.',
            '32 is the number of addresses in the block. Two of them are for network and broadcast.',
          ),
        },
        {
          id: 'b',
          text: t('27 host', '27 hosts'),
          feedback: t(
            'Angka prefix adalah jumlah bit network, bukan jumlah host.',
            'The prefix number is the count of network bits, not the host count.',
          ),
        },
        {
          id: 'c',
          text: t('30 host', '30 hosts'),
          feedback: t(
            'Benar. 2^(32−27) − 2 = 32 − 2 = 30.',
            'Correct. 2^(32−27) − 2 = 32 − 2 = 30.',
          ),
        },
        {
          id: 'd',
          text: t('62 host', '62 hosts'),
          feedback: t(
            '62 adalah jumlah host untuk /26. Satu bit network lebih banyak membagi dua ukuran blok.',
            '62 is the host count for /26. One more network bit halves the block size.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        '/27 menyisakan 32 − 27 = 5 bit host → 2^5 = 32 alamat. Dikurangi network dan broadcast, tersisa 30 host. Contoh: 192.0.2.200/27 → network .192, broadcast .223, host .193–.222.',
        'A /27 leaves 32 − 27 = 5 host bits → 2^5 = 32 addresses. Minus the network and broadcast, 30 hosts remain. Example: 192.0.2.200/27 → network .192, broadcast .223, hosts .193–.222.',
      ),
    },
    {
      id: 'c05-q3-slash31-rfc3021',
      prompt: t(
        'Menurut RFC 3021, berapa alamat yang bisa dipakai pada 192.0.2.14/31?',
        'Under RFC 3021, how many addresses can be used on 192.0.2.14/31?',
      ),
      options: [
        {
          id: 'a',
          text: t('Tidak ada; /31 tidak boleh dipakai', 'None; a /31 cannot be used'),
          feedback: t(
            'Itu kesimpulan dari rumus −2, yang tidak berlaku untuk /31 di tautan point-to-point.',
            'That conclusion comes from the −2 formula, which does not apply to a /31 on a point-to-point link.',
          ),
        },
        {
          id: 'b',
          text: t('Satu: 192.0.2.15 saja', 'One: just 192.0.2.15'),
          feedback: t(
            'Tidak ada alamat yang dicadangkan untuk network di /31, jadi .14 juga dipakai.',
            'No address is reserved for the network on a /31, so .14 is used too.',
          ),
        },
        {
          id: 'c',
          text: t('Empat: .12 sampai .15', 'Four: .12 to .15'),
          feedback: t(
            'Blok empat alamat itu adalah /30. /31 hanya mencakup dua alamat.',
            'That four-address block is a /30. A /31 covers only two addresses.',
          ),
        },
        {
          id: 'd',
          text: t('Dua: 192.0.2.14 dan 192.0.2.15', 'Two: 192.0.2.14 and 192.0.2.15'),
          feedback: t(
            'Tepat. Tanpa network dan broadcast, kedua alamat menjadi host.',
            'Exactly. With no network or broadcast, both addresses become hosts.',
          ),
        },
      ],
      correctOptionId: 'd',
      explanation: t(
        '/31 punya satu bit host, jadi dua alamat. RFC 3021 menetapkan bahwa pada tautan point-to-point, alamat network dan broadcast tidak dibutuhkan, sehingga kedua alamat dipakai oleh dua ujung tautan.',
        'A /31 has one host bit, so two addresses. RFC 3021 states that on a point-to-point link the network and broadcast addresses are not needed, so both addresses are used by the two ends of the link.',
      ),
    },
    {
      id: 'c05-q4-leading-zero',
      prompt: t(
        'Mengapa simulator menolak alamat 192.0.2.015?',
        'Why does the simulator refuse the address 192.0.2.015?',
      ),
      options: [
        {
          id: 'a',
          text: t('Karena 015 bisa dibaca sebagai oktal (13) oleh sebagian program dan desimal (15) oleh program lain', 'Because 015 can be read as octal (13) by some programs and as decimal (15) by others'),
          feedback: t(
            'Benar. Teks yang sama bisa menunjuk dua alamat berbeda, jadi lebih aman ditolak.',
            'Correct. The same text could point to two different addresses, so refusing it is safer.',
          ),
        },
        {
          id: 'b',
          text: t('Karena 15 lebih besar dari 255', 'Because 15 is greater than 255'),
          feedback: t(
            '15 jelas di bawah 255; masalahnya ada pada nol di depan.',
            '15 is clearly below 255; the problem is the leading zero.',
          ),
        },
        {
          id: 'c',
          text: t('Karena oktet terakhir tidak boleh ganjil', 'Because the last octet may not be odd'),
          feedback: t(
            'Tidak ada aturan ganjil-genap untuk oktet. 192.0.2.15 tanpa nol di depan diterima.',
            'There is no odd-or-even rule for octets. 192.0.2.15 without the leading zero is accepted.',
          ),
        },
        {
          id: 'd',
          text: t('Karena alamat dokumentasi tidak boleh diketik manual', 'Because documentation addresses may not be typed by hand'),
          feedback: t(
            'Alamat RFC 5737 justru disediakan untuk contoh dan latihan seperti ini.',
            'RFC 5737 addresses are provided precisely for examples and exercises like this.',
          ),
        },
      ],
      correctOptionId: 'a',
      explanation: t(
        'Fungsi lama seperti inet_aton menafsirkan angka berawalan 0 sebagai oktal, sementara parser lain memakai desimal. Ambiguitas ini pernah dipakai untuk melewati filter keamanan. Parser ketat menolak nol di depan, oktet di atas 255, dan jumlah oktet selain empat.',
        'Old functions such as inet_aton interpret numbers starting with 0 as octal, while other parsers use decimal. This ambiguity has been used to slip past security filters. A strict parser refuses leading zeros, octets above 255 and any number of octets other than four.',
      ),
    },
  ],
  glossary: [
    {
      id: 'cidr-prefix',
      term: t('Prefix CIDR', 'CIDR prefix'),
      definition: t(
        'Angka setelah garis miring (misalnya /26) yang menyebut berapa bit pertama alamat menjadi bagian network.',
        'The number after the slash (for example /26) giving how many leading bits of the address form the network part.',
      ),
    },
    {
      id: 'subnet-mask',
      term: t('Subnet mask', 'Subnet mask'),
      definition: t(
        '32 bit berisi 1 sebanyak prefix lalu 0. /26 = 255.255.255.192.',
        '32 bits with as many 1s as the prefix, then 0s. /26 = 255.255.255.192.',
      ),
    },
    {
      id: 'network-address',
      term: t('Alamat network', 'Network address'),
      definition: t(
        'Alamat dengan semua bit host bernilai 0; menamai subnet dan tidak dipakai host (kecuali /31 dan /32).',
        'The address with every host bit set to 0; it names the subnet and is not used by hosts (except on /31 and /32).',
      ),
    },
    {
      id: 'broadcast-address',
      term: t('Alamat broadcast', 'Broadcast address'),
      definition: t(
        'Alamat dengan semua bit host bernilai 1; paket ke alamat ini diterima semua host di subnet.',
        'The address with every host bit set to 1; packets sent to it reach every host in the subnet.',
      ),
    },
    {
      id: 'point-to-point-31',
      term: t('/31 point-to-point (RFC 3021)', '/31 point-to-point (RFC 3021)'),
      definition: t(
        'Subnet dua alamat untuk tautan antara dua perangkat; kedua alamat dipakai sebagai host.',
        'A two-address subnet for a link between two devices; both addresses are used as hosts.',
      ),
    },
  ],
  sources: [
    {
      id: 'rfc4632', title: 'RFC 4632: Classless Inter-domain Routing (CIDR)',
      url: 'https://www.rfc-editor.org/rfc/rfc4632', version: 'August 2006', accessedOn: ACCESSED_ON,
    },
    {
      id: 'rfc950', title: 'RFC 950: Internet Standard Subnetting Procedure',
      url: 'https://www.rfc-editor.org/rfc/rfc950', version: 'August 1985', accessedOn: ACCESSED_ON,
    },
    {
      id: 'rfc3021', title: 'RFC 3021: Using 31-Bit Prefixes on IPv4 Point-to-Point Links',
      url: 'https://www.rfc-editor.org/rfc/rfc3021', version: 'December 2000', accessedOn: ACCESSED_ON,
    },
    {
      id: 'rfc5737', title: 'RFC 5737: IPv4 Address Blocks Reserved for Documentation',
      url: 'https://www.rfc-editor.org/rfc/rfc5737', version: 'January 2010', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'mask = (0xFFFFFFFF << (32 - p)) & 0xFFFFFFFF      // p = 0 -> mask = 0',
    'network = ip AND mask',
    'broadcast = network OR (NOT mask)',
    'if p == 32: hosts = 1 (host route)',
    'else if p == 31: hosts = 2, no network/broadcast (RFC 3021)',
    'else: first = network + 1; last = broadcast - 1; hosts = 2^(32 - p) - 2',
  ],
  messages,
};
