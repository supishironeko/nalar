import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the D06 simulator may emit. */
export const D06_MESSAGE_KEYS = [
  'd06.preset.campusMn.title', 'd06.preset.campusMn.desc',
  'd06.preset.fkMismatch.title', 'd06.preset.fkMismatch.desc',
  'd06.act.resolveMn', 'd06.act.fixFk', 'd06.act.addPk',
  'd06.exp.resolveMn', 'd06.exp.fixFk', 'd06.exp.addPk',
  'd06.pred.junctionPk',
  'd06.err.limitReason',
  'd06.grade.pass', 'd06.grade.fail',
] as const;

export type D06MessageKey = (typeof D06_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const D06_MESSAGE_PARAMS: Partial<Record<D06MessageKey, readonly string[]>> = {
  'd06.exp.resolveMn': ['junction'],
  'd06.exp.fixFk': ['entity', 'column', 'type'],
  'd06.exp.addPk': ['entity', 'column'],
};

const messages: Record<D06MessageKey, LocalizedText> = {
  'd06.preset.campusMn.title': t('Mahasiswa dan mata kuliah (M:N)', 'Students and courses (M:N)'),
  'd06.preset.campusMn.desc': t(
    'Satu mahasiswa mengambil banyak mata kuliah, dan satu mata kuliah diambil banyak mahasiswa. Relasi M:N ini belum bisa langsung dibuat menjadi tabel. Pecah menjadi dua relasi 1:N melalui tabel penghubung.',
    'One student takes many courses, and one course is taken by many students. This M:N relationship cannot become tables directly. Split it into two 1:N relationships through a junction table.',
  ),
  'd06.preset.fkMismatch.title': t('Tipe kunci asing tidak cocok', 'Foreign key type mismatch'),
  'd06.preset.fkMismatch.desc': t(
    'KRS.nim bertipe VARCHAR dan merujuk ke Mahasiswa.nim yang bertipe INTEGER. Temukan masalahnya di daftar isu dan perbaiki tipe kolom yang salah.',
    'KRS.nim is a VARCHAR that references Mahasiswa.nim, an INTEGER. Find the problem in the issue list and fix the wrong column type.',
  ),
  'd06.act.resolveMn': t('Pecah relasi M:N', 'Resolve M:N relationship'),
  'd06.act.fixFk': t('Ubah tipe kolom kunci asing', 'Change foreign key column type'),
  'd06.act.addPk': t('Jadikan primary key', 'Make primary key'),
  'd06.exp.resolveMn': t(
    'Tabel penghubung {junction} dibuat. Isinya nim (FK ke Mahasiswa) dan kode_mk (FK ke MataKuliah), yang bersama-sama menjadi primary key, ditambah nilai. Relasi M:N kini menjadi dua relasi 1:N: Mahasiswa 1:N {junction} dan MataKuliah 1:N {junction}.',
    'Junction table {junction} is created. It holds nim (FK to Mahasiswa) and kode_mk (FK to MataKuliah), which together form the primary key, plus nilai. The M:N relationship is now two 1:N relationships: Mahasiswa 1:N {junction} and MataKuliah 1:N {junction}.',
  ),
  'd06.exp.fixFk': t(
    'Tipe kolom {entity}.{column} kini {type}. Daftar isu diperiksa ulang: kunci asing harus bertipe sama dengan primary key yang dirujuknya.',
    'Column {entity}.{column} is now {type}. The issue list is rechecked: a foreign key must have the same type as the primary key it references.',
  ),
  'd06.exp.addPk': t(
    'Kolom {entity}.{column} ditandai sebagai bagian dari primary key. Daftar isu diperiksa ulang: setiap entitas butuh primary key, dan kunci asing hanya boleh merujuk ke kolom kunci.',
    'Column {entity}.{column} is marked as part of the primary key. The issue list is rechecked: every entity needs a primary key, and a foreign key may only reference a key column.',
  ),
  'd06.pred.junctionPk': t(
    'Sebelum melihat hasilnya: kolom apa yang sebaiknya menjadi primary key tabel penghubung, supaya satu mahasiswa tidak tercatat dua kali di mata kuliah yang sama?',
    'Before seeing the result: which columns should form the junction table’s primary key, so one student cannot be recorded twice in the same course?',
  ),
  'd06.err.limitReason': t(
    'Diagram ini dibatasi paling banyak 10 entitas dan 50 langkah, supaya tetap terbaca di layar.',
    'This diagram is limited to at most 10 entities and 50 steps, so it stays readable on screen.',
  ),
  'd06.grade.pass': t(
    'Berhasil. Diagram tidak punya isu tersisa dan memenuhi target tantangan.',
    'Well done. The diagram has no remaining issues and meets the challenge target.',
  ),
  'd06.grade.fail': t(
    'Belum sesuai. Baca daftar isu yang tersisa: relasi M:N yang belum dipecah, primary key yang hilang, atau tipe kunci asing yang berbeda.',
    'Not yet. Read the remaining issues: an unresolved M:N relationship, a missing primary key, or a foreign key type that differs.',
  ),
};

export const D06_CONTENT: ModuleContent = {
  moduleId: 'D06',
  contentVersion: 1,
  summary: t(
    'Entity-Relationship Diagram (ERD) menggambarkan data sebagai entitas dan relasi sebelum menjadi tabel. Di lab ini Anda memecah relasi many-to-many dengan tabel penghubung KRS dan memperbaiki kunci asing yang tipenya tidak cocok, sambil memantau daftar isu yang diperiksa otomatis.',
    'An Entity-Relationship Diagram (ERD) describes data as entities and relationships before it becomes tables. In this lab you resolve a many-to-many relationship with a KRS junction table and fix a foreign key whose type does not match, while watching an automatically checked issue list.',
  ),
  objectives: [
    t(
      'Membaca kardinalitas 1:1, 1:N, dan M:N pada ERD dan menjelaskan artinya dengan contoh kampus.',
      'Read 1:1, 1:N and M:N cardinalities on an ERD and explain them with campus examples.',
    ),
    t(
      'Memecah relasi M:N menjadi tabel penghubung dengan primary key gabungan dari dua kunci asing.',
      'Resolve an M:N relationship into a junction table whose primary key combines two foreign keys.',
    ),
    t(
      'Memeriksa bahwa setiap kunci asing merujuk ke primary key dengan tipe data yang sama.',
      'Check that every foreign key references a primary key of the same data type.',
    ),
  ],
  analogy: {
    text: t(
      'ERD seperti denah rumah sebelum dibangun. Kotak entitas adalah ruangan, dan garis relasi adalah pintu yang menghubungkannya. Relasi M:N seperti dua ruangan yang ingin saling terhubung lewat banyak pintu; arsitek menyelesaikannya dengan lorong di tengah (tabel penghubung) yang punya satu pintu ke setiap ruangan. Kunci asing seperti nomor kamar yang ditulis di kartu akses: bila format nomornya berbeda dengan nomor di pintu, kartunya tidak pernah cocok.',
      'An ERD is like a floor plan before a house is built. Entity boxes are rooms, and relationship lines are the doors between them. An M:N relationship is like two rooms wanting many doors to each other; the architect solves it with a corridor in between (the junction table) that has one door to each room. A foreign key is like a room number written on an access card: if the number’s format differs from the number on the door, the card never matches.',
    ),
    limits: t(
      'Denah hanya menunjukkan bentuk, sedangkan ERD juga menyatakan aturan tentang data: berapa banyak baris yang boleh terhubung, kolom mana yang unik, dan nilai mana yang wajib ada. Tabel penghubung juga bisa menyimpan data sendiri, seperti nilai di KRS, sesuatu yang tidak dimiliki lorong. Analogi ini juga tidak menunjukkan bahwa basis data menolak data yang melanggar aturan kunci asing.',
      'A floor plan only shows shape, while an ERD also states rules about the data: how many rows may connect, which columns are unique, and which values are required. A junction table can also hold its own data, such as the grade in KRS, which a corridor does not have. The analogy also hides that a database rejects data that breaks a foreign key rule.',
    ),
  },
  example: t(
    'Mahasiswa(nim INTEGER PK, nama) dan MataKuliah(kode_mk VARCHAR PK, nama_mk) punya relasi M:N. Tabel penghubung KRS(nim INTEGER PK FK → Mahasiswa.nim, kode_mk VARCHAR PK FK → MataKuliah.kode_mk, nilai) memecahnya menjadi Mahasiswa 1:N KRS dan MataKuliah 1:N KRS. Primary key gabungan (nim, kode_mk) mencegah satu mahasiswa tercatat dua kali di mata kuliah yang sama. Bila KRS.nim dibuat VARCHAR sedangkan Mahasiswa.nim INTEGER, kunci asingnya tidak cocok dan harus diperbaiki menjadi INTEGER.',
    'Mahasiswa(nim INTEGER PK, nama) and MataKuliah(kode_mk VARCHAR PK, nama_mk) have an M:N relationship. The junction table KRS(nim INTEGER PK FK → Mahasiswa.nim, kode_mk VARCHAR PK FK → MataKuliah.kode_mk, nilai) splits it into Mahasiswa 1:N KRS and MataKuliah 1:N KRS. The composite primary key (nim, kode_mk) stops one student being recorded twice in the same course. If KRS.nim were VARCHAR while Mahasiswa.nim is INTEGER, the foreign key would not match and must be fixed to INTEGER.',
  ),
  modelLimits: [
    t(
      'Pemeriksa ERD di lab ini hanya mengenali empat isu: primary key hilang, tipe kunci asing tidak cocok, kunci asing yang merujuk kolom bukan kunci, dan relasi M:N yang belum dipecah.',
      'The ERD checker in this lab only recognises four issues: a missing primary key, a foreign key type mismatch, a foreign key that references a non-key column, and an unresolved M:N relationship.',
    ),
    t(
      'Tipe data disederhanakan menjadi INTEGER dan VARCHAR. Panjang VARCHAR, NULL/NOT NULL, dan aturan ON DELETE tidak dimodelkan.',
      'Data types are simplified to INTEGER and VARCHAR. VARCHAR length, NULL/NOT NULL and ON DELETE rules are not modelled.',
    ),
    t(
      'Tombol pecah M:N selalu membuat tabel penghubung bernama KRS untuk contoh kampus ini. Di proyek nyata, Anda memilih nama dan atribut tambahannya sendiri.',
      'The resolve-M:N button always creates a junction table named KRS for this campus example. In real projects, you choose its name and extra attributes yourself.',
    ),
    t(
      'Notasi ERD ada beberapa (Chen, crow’s foot, UML). Lab ini menulis kardinalitas sebagai teks 1:1, 1:N, dan M:N.',
      'There are several ERD notations (Chen, crow’s foot, UML). This lab writes cardinality as the text 1:1, 1:N and M:N.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'campus-mn',
      title: t('Demo terpandu: memecah M:N dengan KRS', 'Guided demo: resolving M:N with KRS'),
      body: t(
        'Awalnya diagram punya dua entitas, Mahasiswa dan MataKuliah, dengan satu relasi M:N. Daftar isu menunjukkan satu masalah: relasi M:N belum dipecah.\n\nDemo menjalankan satu langkah, pecah relasi M:N:\n1. Tabel KRS dibuat dengan kolom nim, kode_mk, dan nilai.\n2. nim menjadi kunci asing ke Mahasiswa.nim, dan kode_mk menjadi kunci asing ke MataKuliah.kode_mk.\n3. nim dan kode_mk bersama-sama menjadi primary key.\n4. Relasi M:N diganti dua relasi 1:N.\n\nDaftar isu menjadi kosong. Perhatikan bahwa nilai disimpan di KRS, karena nilai adalah fakta tentang pasangan mahasiswa dan mata kuliah, bukan tentang salah satunya.',
        'At first the diagram has two entities, Mahasiswa and MataKuliah, with one M:N relationship. The issue list shows one problem: the M:N relationship is unresolved.\n\nThe demo runs one step, resolve M:N:\n1. A KRS table is created with columns nim, kode_mk and nilai.\n2. nim becomes a foreign key to Mahasiswa.nim, and kode_mk a foreign key to MataKuliah.kode_mk.\n3. nim and kode_mk together become the primary key.\n4. The M:N relationship is replaced by two 1:N relationships.\n\nThe issue list becomes empty. Notice that nilai is stored in KRS, because a grade is a fact about a student–course pair, not about either one alone.',
      ),
    },
    {
      id: 'cardinality',
      presetId: 'campus-mn',
      title: t('Kardinalitas: 1:1, 1:N, M:N', 'Cardinality: 1:1, 1:N, M:N'),
      body: t(
        'Kardinalitas menyatakan berapa banyak baris di satu sisi yang boleh terhubung dengan satu baris di sisi lain.\n\n- 1:1: satu mahasiswa punya satu akun email kampus.\n- 1:N: satu prodi punya banyak mahasiswa, tetapi setiap mahasiswa hanya di satu prodi. Di tabel, kunci asing diletakkan di sisi N: Mahasiswa menyimpan kode prodi.\n- M:N: satu mahasiswa mengambil banyak mata kuliah, dan satu mata kuliah diambil banyak mahasiswa.\n\nRelasi M:N tidak bisa disimpan hanya dengan satu kunci asing. Bila Mahasiswa menyimpan kode_mk, ia hanya bisa mengambil satu mata kuliah. Bila MataKuliah menyimpan nim, setiap mata kuliah hanya punya satu mahasiswa. Solusinya tabel ketiga.',
        'Cardinality states how many rows on one side may connect to one row on the other side.\n\n- 1:1: one student has one campus email account.\n- 1:N: one program has many students, but each student is in only one program. In tables, the foreign key goes on the N side: Mahasiswa stores the program code.\n- M:N: one student takes many courses, and one course is taken by many students.\n\nAn M:N relationship cannot be stored with a single foreign key. If Mahasiswa stored kode_mk, a student could take only one course. If MataKuliah stored nim, each course could have only one student. The solution is a third table.',
      ),
    },
    {
      id: 'foreign-keys',
      presetId: 'fk-mismatch',
      title: t('Aturan kunci asing', 'Foreign key rules'),
      body: t(
        'Kunci asing (FK) adalah kolom yang nilainya harus ada sebagai primary key di tabel lain. Tiga aturan yang diperiksa lab ini:\n\n1. Setiap entitas butuh primary key, supaya setiap baris bisa dirujuk secara unik.\n2. FK harus merujuk ke kolom kunci, bukan kolom biasa seperti nama.\n3. Tipe FK harus sama dengan tipe kolom yang dirujuk.\n\nDi preset ini, KRS.nim bertipe VARCHAR, sedangkan Mahasiswa.nim INTEGER. Teks "101" dan angka 101 bukan nilai yang sama bagi basis data. Akibatnya bisa berupa JOIN yang lambat karena konversi tipe, atau data KRS yang tidak pernah cocok dengan mahasiswanya. Perbaikannya: ubah KRS.nim menjadi INTEGER.',
        'A foreign key (FK) is a column whose values must exist as a primary key in another table. Three rules this lab checks:\n\n1. Every entity needs a primary key, so every row can be referenced uniquely.\n2. An FK must reference a key column, not an ordinary column like a name.\n3. An FK’s type must match the type of the column it references.\n\nIn this preset, KRS.nim is VARCHAR while Mahasiswa.nim is INTEGER. The text "101" and the number 101 are not the same value to a database. The result can be slow JOINs because of type conversion, or KRS rows that never match their student. The fix: change KRS.nim to INTEGER.',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'mn-as-fk',
      mistake: t(
        'Menyimpan relasi M:N dengan menaruh kunci asing di salah satu tabel, atau menyimpan daftar kode mata kuliah dalam satu kolom.',
        'Storing an M:N relationship by putting a foreign key in one of the tables, or by keeping a list of course codes in one column.',
      ),
      why: t(
        'Cara itu benar untuk 1:N, dan daftar dalam satu kolom terasa praktis di awal.',
        'That works for 1:N, and a list in one column feels convenient at first.',
      ),
      fix: t(
        'Buat tabel penghubung dengan dua kunci asing. Setiap pasangan disimpan sebagai satu baris.',
        'Create a junction table with two foreign keys. Each pair is stored as one row.',
      ),
    },
    {
      id: 'junction-surrogate-only',
      mistake: t(
        'Memberi tabel penghubung kolom id auto-increment sebagai satu-satunya primary key, tanpa aturan unik pada (nim, kode_mk).',
        'Giving the junction table an auto-increment id as its only primary key, with no unique rule on (nim, kode_mk).',
      ),
      why: t(
        'Kolom id terasa seperti kebiasaan standar untuk setiap tabel.',
        'An id column feels like a standard habit for every table.',
      ),
      fix: t(
        'Jadikan (nim, kode_mk) primary key gabungan, atau setidaknya pasang constraint UNIQUE padanya, supaya satu mahasiswa tidak tercatat dua kali di mata kuliah yang sama.',
        'Make (nim, kode_mk) the composite primary key, or at least put a UNIQUE constraint on it, so one student cannot be recorded twice in the same course.',
      ),
    },
    {
      id: 'fk-type-drift',
      mistake: t(
        'Membuat kolom kunci asing dengan tipe yang berbeda dari primary key yang dirujuk, misalnya VARCHAR untuk NIM yang aslinya INTEGER.',
        'Creating a foreign key column with a different type from the primary key it references, such as VARCHAR for a NIM that is really INTEGER.',
      ),
      why: t(
        'NIM terlihat seperti teks karena dibaca dari formulir, dan tabel sering dibuat oleh orang yang berbeda.',
        'NIM looks like text because it comes from a form, and tables are often created by different people.',
      ),
      fix: t(
        'Salin tipe dari primary key yang dirujuk saat membuat kolom FK, lalu periksa ulang setiap FK sebelum membuat tabel.',
        'Copy the type from the referenced primary key when creating the FK column, then recheck every FK before creating the tables.',
      ),
    },
  ],
  challenges: [
    {
      id: 'd06-ch-junction',
      kind: 'concept',
      difficulty: 'beginner',
      presetId: 'campus-mn',
      title: t('Pecah relasi many-to-many', 'Resolve the many-to-many relationship'),
      scenario: t(
        'Desain awal sistem akademik hanya punya Mahasiswa dan MataKuliah dengan relasi M:N. Pengembang bingung di mana harus menyimpan "siapa mengambil apa" dan nilainya.',
        'The first design of the academic system has only Mahasiswa and MataKuliah with an M:N relationship. The developer is unsure where to store "who takes what" and the grade.',
      ),
      prediction: t(
        'Tabel penghubung akan berisi nim, kode_mk, dan nilai. Kolom mana yang menjadi primary key-nya, dan kolom mana yang menjadi kunci asing?',
        'The junction table will hold nim, kode_mk and nilai. Which columns form its primary key, and which are foreign keys?',
      ),
      mission: t(
        'Pecah relasi M:N sehingga diagram punya tabel penghubung KRS dan daftar isu menjadi kosong.',
        'Resolve the M:N relationship so the diagram has a KRS junction table and the issue list becomes empty.',
      ),
      hints: [
        t(
          'Relasi M:N tidak bisa disimpan dengan satu kunci asing di Mahasiswa atau di MataKuliah.',
          'An M:N relationship cannot be stored with one foreign key in Mahasiswa or in MataKuliah.',
        ),
        t(
          'Tabel ketiga menyimpan satu baris per pasangan mahasiswa dan mata kuliah.',
          'A third table stores one row per student–course pair.',
        ),
        t(
          'Gunakan aksi pecah relasi M:N. Hasilnya KRS(nim PK FK, kode_mk PK FK, nilai).',
          'Use the resolve-M:N action. The result is KRS(nim PK FK, kode_mk PK FK, nilai).',
        ),
      ],
      acceptance: t(
        'Entitas KRS ada di diagram dan tidak ada isu tersisa.',
        'A KRS entity exists in the diagram and no issues remain.',
      ),
      discussion: t(
        'Jawaban prediksi: nim dan kode_mk adalah kunci asing, dan bersama-sama menjadi primary key gabungan. nilai adalah atribut biasa. Primary key gabungan menjamin satu pasangan hanya punya satu baris, dan nilai disimpan di KRS karena menggambarkan pasangan itu. Relasi M:N kini menjadi dua relasi 1:N yang bisa langsung dibuat sebagai tabel.',
        'Prediction answer: nim and kode_mk are foreign keys, and together they form the composite primary key. nilai is an ordinary attribute. The composite key guarantees one row per pair, and nilai lives in KRS because it describes that pair. The M:N relationship is now two 1:N relationships that can be built directly as tables.',
      ),
    },
    {
      id: 'd06-ch-fix-fk',
      kind: 'application',
      difficulty: 'beginner',
      presetId: 'fk-mismatch',
      title: t('Perbaiki kunci asing', 'Fix the foreign key'),
      scenario: t(
        'Laporan KRS selalu kosong walaupun datanya ada. Setelah diperiksa, KRS.nim ternyata bertipe VARCHAR, sedangkan Mahasiswa.nim INTEGER.',
        'The KRS report is always empty even though the data exists. On inspection, KRS.nim turns out to be VARCHAR while Mahasiswa.nim is INTEGER.',
      ),
      mission: t(
        'Ubah tipe kolom yang salah sehingga daftar isu menjadi kosong.',
        'Change the wrong column type so the issue list becomes empty.',
      ),
      hints: [
        t(
          'Baca daftar isu: kolom mana yang tipenya tidak cocok, dan dengan kolom apa?',
          'Read the issue list: which column has a mismatched type, and with which column?',
        ),
        t(
          'Yang diubah adalah kunci asing, bukan primary key yang dirujuk, karena tabel lain mungkin juga merujuk ke Mahasiswa.nim.',
          'Change the foreign key, not the referenced primary key, because other tables may also reference Mahasiswa.nim.',
        ),
        t(
          'Ubah tipe KRS.nim menjadi INTEGER.',
          'Change the type of KRS.nim to INTEGER.',
        ),
      ],
      acceptance: t(
        'Tidak ada isu tersisa di diagram.',
        'No issues remain in the diagram.',
      ),
      discussion: t(
        'Primary key Mahasiswa.nim adalah sumber kebenaran, jadi kunci asing yang menyesuaikan diri. Bila sebaliknya Mahasiswa.nim diubah menjadi VARCHAR, setiap tabel lain yang sudah merujuknya ikut rusak. Banyak basis data bahkan menolak membuat constraint FOREIGN KEY bila tipenya tidak kompatibel, sehingga kesalahan ini sebaiknya ditangkap sejak tahap ERD.',
        'The primary key Mahasiswa.nim is the source of truth, so the foreign key adapts. If Mahasiswa.nim were changed to VARCHAR instead, every other table that already references it would break. Many databases even refuse to create a FOREIGN KEY constraint when the types are incompatible, so this mistake is best caught at the ERD stage.',
      ),
    },
  ],
  quiz: [
    {
      id: 'd06-q1-mn-resolution',
      prompt: t(
        'Bagaimana relasi M:N antara Mahasiswa dan MataKuliah disimpan dalam tabel relasional?',
        'How is an M:N relationship between Mahasiswa and MataKuliah stored in relational tables?',
      ),
      options: [
        {
          id: 'a',
          text: t('Kolom kode_mk di tabel Mahasiswa.', 'A kode_mk column in the Mahasiswa table.'),
          feedback: t('Dengan begitu setiap mahasiswa hanya bisa mengambil satu mata kuliah.', 'Then each student could take only one course.'),
        },
        {
          id: 'b',
          text: t('Tabel penghubung dengan kunci asing ke kedua tabel.', 'A junction table with foreign keys to both tables.'),
          feedback: t('Benar. Satu baris per pasangan mahasiswa dan mata kuliah.', 'Correct. One row per student–course pair.'),
        },
        {
          id: 'c',
          text: t('Kolom berisi daftar kode, misalnya "IF101,IF102".', 'A column holding a list of codes, such as "IF101,IF102".'),
          feedback: t('Itu melanggar 1NF dan membuat pencarian serta kunci asing mustahil.', 'That breaks 1NF and makes searching and foreign keys impossible.'),
        },
        {
          id: 'd',
          text: t('Menggabungkan keduanya menjadi satu tabel besar.', 'Merging both into one big table.'),
          feedback: t('Data mahasiswa dan mata kuliah akan berulang di banyak baris.', 'Student and course data would repeat across many rows.'),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Relasi M:N dipecah menjadi dua relasi 1:N melalui tabel penghubung, misalnya KRS(nim, kode_mk, nilai). Setiap baris KRS menyatakan satu pasangan, dan kedua kolom kunci merujuk ke tabel asalnya.',
        'An M:N relationship is split into two 1:N relationships through a junction table, such as KRS(nim, kode_mk, nilai). Each KRS row states one pair, and both key columns reference their source tables.',
      ),
    },
    {
      id: 'd06-q2-junction-pk',
      prompt: t(
        'Primary key mana yang paling tepat untuk KRS(nim, kode_mk, nilai) bila satu mahasiswa hanya boleh mengambil satu mata kuliah sekali?',
        'Which primary key fits KRS(nim, kode_mk, nilai) best if a student may take a course only once?',
      ),
      options: [
        {
          id: 'a',
          text: t('nim saja', 'nim alone'),
          feedback: t('Mahasiswa hanya bisa punya satu baris, jadi satu mata kuliah saja.', 'A student could then have only one row, so only one course.'),
        },
        {
          id: 'b',
          text: t('kode_mk saja', 'kode_mk alone'),
          feedback: t('Setiap mata kuliah hanya bisa punya satu mahasiswa.', 'Each course could then have only one student.'),
        },
        {
          id: 'c',
          text: t('(nim, kode_mk) bersama-sama', '(nim, kode_mk) together'),
          feedback: t('Benar. Pasangan itu unik, dan setiap kolomnya juga kunci asing.', 'Correct. The pair is unique, and each column is also a foreign key.'),
        },
        {
          id: 'd',
          text: t('(nim, nilai) bersama-sama', '(nim, nilai) together'),
          feedback: t('Dua mata kuliah dengan nilai sama untuk mahasiswa yang sama akan bentrok.', 'Two courses with the same grade for the same student would clash.'),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'Primary key harus unik untuk setiap baris. Satu mahasiswa punya banyak baris (banyak mata kuliah), dan satu mata kuliah punya banyak baris (banyak mahasiswa), tetapi pasangan (nim, kode_mk) hanya muncul sekali. Itulah primary key gabungan tabel penghubung.',
        'A primary key must be unique per row. One student has many rows (many courses), and one course has many rows (many students), but the pair (nim, kode_mk) appears only once. That is the junction table’s composite primary key.',
      ),
    },
    {
      id: 'd06-q3-fk-type',
      prompt: t(
        'Mahasiswa.nim bertipe INTEGER. KRS.nim adalah kunci asing ke kolom itu tetapi bertipe VARCHAR. Apa perbaikan yang tepat?',
        'Mahasiswa.nim is an INTEGER. KRS.nim is a foreign key to it but is a VARCHAR. What is the right fix?',
      ),
      options: [
        {
          id: 'a',
          text: t('Ubah KRS.nim menjadi INTEGER.', 'Change KRS.nim to INTEGER.'),
          feedback: t('Benar. Kunci asing mengikuti tipe primary key yang dirujuknya.', 'Correct. The foreign key follows the type of the primary key it references.'),
        },
        {
          id: 'b',
          text: t('Ubah Mahasiswa.nim menjadi VARCHAR.', 'Change Mahasiswa.nim to VARCHAR.'),
          feedback: t('Bisa merusak tabel lain yang sudah merujuk Mahasiswa.nim sebagai INTEGER.', 'That can break other tables that already reference Mahasiswa.nim as an INTEGER.'),
        },
        {
          id: 'c',
          text: t('Hapus kunci asingnya.', 'Drop the foreign key.'),
          feedback: t('Isu hilang, tetapi basis data tidak lagi menjaga bahwa setiap KRS punya mahasiswa.', 'The issue disappears, but the database no longer guarantees every KRS row has a student.'),
        },
        {
          id: 'd',
          text: t('Biarkan; basis data akan mengonversi otomatis.', 'Leave it; the database will convert automatically.'),
          feedback: t('Sebagian basis data menolak constraint-nya, dan yang menerima pun membayar biaya konversi di setiap JOIN.', 'Some databases refuse the constraint, and those that accept it pay a conversion cost on every JOIN.'),
        },
      ],
      correctOptionId: 'a',
      explanation: t(
        'Kunci asing harus bertipe sama dengan kolom yang dirujuk. Primary key adalah acuannya, karena tabel lain mungkin juga merujuk ke sana. Jadi yang diubah adalah KRS.nim, menjadi INTEGER.',
        'A foreign key must have the same type as the column it references. The primary key is the reference point, because other tables may also point to it. So the column to change is KRS.nim, to INTEGER.',
      ),
    },
    {
      id: 'd06-q4-fk-side',
      prompt: t(
        'Satu prodi punya banyak mahasiswa, dan setiap mahasiswa hanya di satu prodi (1:N). Di tabel mana kunci asingnya diletakkan?',
        'One program has many students, and each student is in only one program (1:N). Which table gets the foreign key?',
      ),
      options: [
        {
          id: 'a',
          text: t('Di Prodi, berisi daftar NIM.', 'In Prodi, holding a list of student IDs.'),
          feedback: t('Daftar dalam satu kolom melanggar 1NF.', 'A list in one column breaks 1NF.'),
        },
        {
          id: 'b',
          text: t('Di Mahasiswa, berisi kode prodi.', 'In Mahasiswa, holding the program code.'),
          feedback: t('Benar. Kunci asing diletakkan di sisi N.', 'Correct. The foreign key goes on the N side.'),
        },
        {
          id: 'c',
          text: t('Di tabel penghubung baru.', 'In a new junction table.'),
          feedback: t('Tabel penghubung dibutuhkan untuk M:N, bukan untuk 1:N.', 'A junction table is needed for M:N, not for 1:N.'),
        },
        {
          id: 'd',
          text: t('Di kedua tabel sekaligus.', 'In both tables at once.'),
          feedback: t('Menyimpan relasi dua kali membuat keduanya bisa saling bertentangan.', 'Storing the relationship twice lets the two copies contradict each other.'),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'Pada relasi 1:N, setiap baris di sisi N (Mahasiswa) hanya punya satu pasangan di sisi 1 (Prodi), jadi cukup satu kolom kunci asing di Mahasiswa. Tabel penghubung baru dibutuhkan bila kedua sisi bisa punya banyak pasangan (M:N).',
        'In a 1:N relationship, each row on the N side (Mahasiswa) has exactly one partner on the 1 side (Prodi), so one foreign key column in Mahasiswa is enough. A junction table is only needed when both sides can have many partners (M:N).',
      ),
    },
  ],
  glossary: [
    {
      id: 'cardinality',
      term: t('Kardinalitas', 'Cardinality'),
      definition: t(
        'Berapa banyak baris di satu entitas yang boleh terhubung dengan satu baris di entitas lain: 1:1, 1:N, atau M:N.',
        'How many rows in one entity may connect to one row in another: 1:1, 1:N or M:N.',
      ),
    },
    {
      id: 'junction-table',
      term: t('Tabel penghubung', 'Junction table'),
      definition: t(
        'Tabel yang memecah relasi M:N menjadi dua relasi 1:N, dengan satu baris per pasangan dan kunci asing ke kedua sisi.',
        'A table that splits an M:N relationship into two 1:N relationships, with one row per pair and foreign keys to both sides.',
      ),
    },
    {
      id: 'foreign-key',
      term: t('Kunci asing (foreign key)', 'Foreign key'),
      definition: t(
        'Kolom yang nilainya harus ada sebagai primary key di tabel lain, dengan tipe data yang sama.',
        'A column whose values must exist as a primary key in another table, with the same data type.',
      ),
    },
    {
      id: 'composite-key',
      term: t('Primary key gabungan', 'Composite primary key'),
      definition: t(
        'Primary key yang terdiri dari lebih dari satu kolom; kombinasinya unik walaupun setiap kolomnya tidak.',
        'A primary key made of more than one column; the combination is unique even though each column alone is not.',
      ),
    },
  ],
  sources: [
    {
      id: 'chen-1976', title: 'Chen, P. P. (1976). The Entity-Relationship Model: Toward a Unified View of Data. ACM TODS 1(1)',
      url: 'https://doi.org/10.1145/320434.320440', accessedOn: ACCESSED_ON,
    },
    {
      id: 'postgres-fk', title: 'PostgreSQL Documentation: 5.5 Constraints (Foreign Keys)',
      url: 'https://www.postgresql.org/docs/current/ddl-constraints.html', accessedOn: ACCESSED_ON,
    },
    {
      id: 'dsc7', title: 'Silberschatz, Korth & Sudarshan, Database System Concepts (Ch. 6 Database Design Using the E-R Model)',
      url: 'https://www.db-book.com/', version: '7th edition, McGraw-Hill 2019', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'CREATE TABLE Mahasiswa (nim INTEGER PRIMARY KEY, nama VARCHAR);',
    'CREATE TABLE MataKuliah (kode_mk VARCHAR PRIMARY KEY, nama_mk VARCHAR);',
    'CREATE TABLE KRS (',
    '  nim INTEGER REFERENCES Mahasiswa(nim),        -- same type as the PK it references',
    '  kode_mk VARCHAR REFERENCES MataKuliah(kode_mk),',
    '  nilai VARCHAR,',
    '  PRIMARY KEY (nim, kode_mk)                    -- one row per student-course pair',
    ');',
  ],
  messages,
};
