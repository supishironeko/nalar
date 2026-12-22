import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the F02 simulator may emit. The content test checks both locales for each. */
export const F02_MESSAGE_KEYS = [
  'f02.preset.crud.title', 'f02.preset.crud.desc',
  'f02.preset.errors.title', 'f02.preset.errors.desc',
  'f02.act.serviceMode', 'f02.act.request',
  'f02.exp.serviceMode', 'f02.exp.s5xx', 'f02.exp.s4xx', 'f02.exp.s2xx',
  'f02.pred.putVsPatch',
  'f02.err.limitReason',
  'f02.grade.pass', 'f02.grade.fail',
] as const;

export type F02MessageKey = (typeof F02_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const F02_MESSAGE_PARAMS: Partial<Record<F02MessageKey, readonly string[]>> = {
  'f02.exp.serviceMode': ['mode'],
  'f02.exp.s5xx': ['method', 'status'],
  'f02.exp.s4xx': ['method', 'status'],
  'f02.exp.s2xx': ['method', 'status'],
};

const messages: Record<F02MessageKey, LocalizedText> = {
  'f02.preset.crud.title': t('CRUD data mahasiswa', 'CRUD on student records'),
  'f02.preset.crud.desc': t(
    'API tiruan dengan satu data: GET /api/mahasiswa/1 → {"id":1,"nama":"Ani","prodi":"IF","angkatan":2024}. Coba GET, POST, PUT, PATCH, dan DELETE, lalu baca kode status dan body responsnya.',
    'A mock API with one record: GET /api/mahasiswa/1 → {"id":1,"nama":"Ani","prodi":"IF","angkatan":2024}. Try GET, POST, PUT, PATCH and DELETE, then read the status code and response body.',
  ),
  'f02.preset.errors.title': t('Error dari sisi server', 'Server-side errors'),
  'f02.preset.errors.desc': t(
    'Layanan dimulai dalam mode down_503: setiap request dijawab 503 Service Unavailable dengan header Retry-After: 30. Ganti ke bug_500 atau healthy untuk membandingkan.',
    'The service starts in down_503 mode: every request gets 503 Service Unavailable with a Retry-After: 30 header. Switch to bug_500 or healthy to compare.',
  ),
  'f02.act.serviceMode': t('Ganti mode layanan', 'Change the service mode'),
  'f02.act.request': t('Kirim request HTTP', 'Send an HTTP request'),
  'f02.exp.serviceMode': t(
    'Mode layanan sekarang {mode}. Ini kontrol simulator untuk meniru server sehat, server turun (503), atau server yang punya bug (500). Data mahasiswa tidak berubah.',
    'The service mode is now {mode}. This is a simulator control that mimics a healthy server, a server that is down (503), or a server with a bug (500). The student records do not change.',
  ),
  'f02.exp.s5xx': t(
    '{method} dijawab {status}. Kode 5xx berarti masalahnya di sisi server, bukan pada request Anda. 503 menandakan layanan sementara tidak tersedia (cek header Retry-After); 500 menandakan bug tak terduga di server.',
    '{method} was answered with {status}. A 5xx code means the problem is on the server side, not in your request. 503 means the service is temporarily unavailable (check the Retry-After header); 500 means an unexpected bug on the server.',
  ),
  'f02.exp.s4xx': t(
    '{method} dijawab {status}. Kode 4xx berarti server menolak request ini: misalnya 404 sumber daya tidak ada, 405 metode tidak diizinkan (lihat header Allow), 415 Content-Type tidak didukung, atau 422 isi body tidak lengkap. Data di server tidak berubah.',
    '{method} was answered with {status}. A 4xx code means the server refused this request: for example 404 the resource does not exist, 405 the method is not allowed (see the Allow header), 415 the Content-Type is not supported, or 422 the body is incomplete. The data on the server did not change.',
  ),
  'f02.exp.s2xx': t(
    '{method} berhasil dengan status {status}. 200 OK mengembalikan representasi, 201 Created menyertakan header Location untuk data baru, dan 204 No Content berhasil tanpa body.',
    '{method} succeeded with status {status}. 200 OK returns a representation, 201 Created includes a Location header for the new record, and 204 No Content succeeds without a body.',
  ),
  'f02.pred.putVsPatch': t(
    'Sebelum mengirim PUT: bila body hanya berisi {"nama": "Ani S"}, apakah server akan memperbarui nama saja seperti PATCH, atau menolak karena representasinya tidak lengkap?',
    'Before sending the PUT: if the body only holds {"nama": "Ani S"}, will the server update just the name as PATCH does, or refuse because the representation is incomplete?',
  ),
  'f02.err.limitReason': t(
    'Simulator menyimpan paling banyak 20 pertukaran request-respons terakhir dan membatasi panjang input agar riwayat tetap mudah dibaca.',
    'The simulator keeps at most the last 20 request-response exchanges and limits input length so the history stays easy to read.',
  ),
  'f02.grade.pass': t(
    'Berhasil. Riwayat request menunjukkan pasangan status yang diminta misi.',
    'Well done. The request history shows the pair of statuses the mission asks for.',
  ),
  'f02.grade.fail': t(
    'Belum sesuai misi. Periksa riwayat: metode dan kode status mana yang masih belum muncul?',
    'Not what the mission asks yet. Check the history: which method and status code are still missing?',
  ),
};

export const F02_CONTENT: ModuleContent = {
  moduleId: 'F02',
  contentVersion: 1,
  summary: t(
    'API HTTP berkomunikasi lewat metode (GET, POST, PUT, PATCH, DELETE) dan kode status (2xx, 4xx, 5xx). Modul ini memakai API tiruan data mahasiswa untuk menunjukkan arti setiap metode, perbedaan PUT dan PATCH, sifat safe dan idempoten, serta cara membaca error dari sisi klien dan sisi server.',
    'An HTTP API communicates through methods (GET, POST, PUT, PATCH, DELETE) and status codes (2xx, 4xx, 5xx). This module uses a mock student API to show what each method means, how PUT differs from PATCH, what safe and idempotent mean, and how to read client-side and server-side errors.',
  ),
  objectives: [
    t(
      'Memilih metode HTTP yang tepat untuk membaca, membuat, mengganti penuh, memperbarui sebagian, dan menghapus data.',
      'Pick the right HTTP method to read, create, fully replace, partly update and delete data.',
    ),
    t(
      'Membaca kode status: 200, 201, 204, 404, 405, 415, 422, 500, dan 503, termasuk header Location, Allow, dan Retry-After.',
      'Read status codes: 200, 201, 204, 404, 405, 415, 422, 500 and 503, including the Location, Allow and Retry-After headers.',
    ),
    t(
      'Menjelaskan sifat safe dan idempoten setiap metode, serta perbedaan 401 dan 403.',
      'Explain which methods are safe and idempotent, and how 401 differs from 403.',
    ),
  ],
  analogy: {
    text: t(
      'API seperti loket administrasi kampus. GET adalah meminta fotokopi data Anda. POST adalah mengisi formulir pendaftaran baru. PUT adalah menyerahkan formulir lengkap pengganti data lama. PATCH adalah formulir perubahan yang hanya berisi kolom yang diganti. DELETE adalah meminta data dihapus. Petugas selalu memberi jawaban berkode: "selesai", "berkas tidak ditemukan", atau "sistem sedang gangguan".',
      'An API is like a campus admin counter. GET is asking for a copy of your record. POST is filling in a new registration form. PUT is handing in a complete form that replaces the old record. PATCH is a change form that only lists the fields being changed. DELETE is asking for the record to be removed. The clerk always answers with a code: "done", "file not found", or "the system is down".',
    ),
    limits: t(
      'Analogi ini tidak sempurna. Petugas loket bisa menebak maksud Anda dan melengkapi formulir yang kurang, sedangkan server mengikuti kontrak secara ketat: PUT yang tidak lengkap ditolak 422, bukan dilengkapi. Loket juga tidak punya konsep "idempoten" yang dijamin: di HTTP, mengirim PUT atau DELETE yang sama dua kali harus berakhir pada keadaan server yang sama, walaupun respons kedua bisa berbeda (DELETE kedua menjawab 404).',
      'This analogy is not perfect. A clerk can guess what you mean and fill in a missing form, while a server follows its contract strictly: an incomplete PUT is refused with 422, not completed. A counter also has no guaranteed "idempotent" concept: in HTTP, sending the same PUT or DELETE twice must leave the server in the same state, even though the second response can differ (a second DELETE answers 404).',
    ),
  },
  example: t(
    'GET /api/mahasiswa/1 → 200 {"id":1,"nama":"Ani","prodi":"IF","angkatan":2024}. PATCH /api/mahasiswa/1 {"nama":"Ani S"} → 200, hanya nama berubah. PUT /api/mahasiswa/1 {"nama":"Ani S"} → 422, karena PUT harus berisi representasi lengkap (nama, prodi, angkatan). POST /api/mahasiswa {"nama":"Eka","prodi":"IF","angkatan":2025} → 201 dengan Location: /api/mahasiswa/2. DELETE /api/mahasiswa/1 → 204; DELETE yang sama lagi → 404. PUT /api/mahasiswa (koleksi) → 405 dengan Allow: GET, POST.',
    'GET /api/mahasiswa/1 → 200 {"id":1,"nama":"Ani","prodi":"IF","angkatan":2024}. PATCH /api/mahasiswa/1 {"nama":"Ani S"} → 200, only the name changes. PUT /api/mahasiswa/1 {"nama":"Ani S"} → 422, because PUT must carry a complete representation (nama, prodi, angkatan). POST /api/mahasiswa {"nama":"Eka","prodi":"IF","angkatan":2025} → 201 with Location: /api/mahasiswa/2. DELETE /api/mahasiswa/1 → 204; the same DELETE again → 404. PUT /api/mahasiswa (the collection) → 405 with Allow: GET, POST.',
  ),
  modelLimits: [
    t(
      'Ini kontrak contoh untuk belajar. API nyata bisa memilih 400 alih-alih 422 untuk body yang tidak valid; yang penting kontraknya konsisten dan terdokumentasi, misalnya di OpenAPI.',
      'This is an example contract for learning. Real APIs may choose 400 instead of 422 for an invalid body; what matters is that the contract is consistent and documented, for example in OpenAPI.',
    ),
    t(
      'Tidak ada autentikasi, sehingga 401 dan 403 tidak muncul di simulator. Ingat: 401 berarti belum terautentikasi, 403 berarti sudah dikenali tetapi tidak berwenang.',
      'There is no authentication, so 401 and 403 never appear in the simulator. Remember: 401 means not authenticated yet, 403 means recognised but not allowed.',
    ),
    t(
      'PATCH memakai aturan JSON Merge Patch (RFC 7396): nilai null menghapus field. Simulator menerima Content-Type apa pun yang mengandung "json"; server nyata sebaiknya meminta application/merge-patch+json secara eksplisit.',
      'PATCH follows JSON Merge Patch rules (RFC 7396): a null value deletes a field. The simulator accepts any Content-Type containing "json"; a real server should explicitly ask for application/merge-patch+json.',
    ),
    t(
      'Data hanya ada di memori simulator, tanpa database, cache, rate limit (429), atau jaringan nyata. Body error mengikuti bentuk Problem Details (RFC 9457) secara sederhana.',
      'Data only lives in the simulator’s memory, with no database, cache, rate limiting (429) or real network. Error bodies follow the Problem Details shape (RFC 9457) in a simplified way.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'crud-students',
      title: t('Demo terpandu: GET, PATCH, lalu PUT', 'Guided demo: GET, PATCH, then PUT'),
      body: t(
        'Preset menjalankan tiga request ke /api/mahasiswa/1.\n\n1. GET → 200. Body berisi data lengkap Ani.\n2. PATCH {"nama": "Ani S"} → 200. Hanya nama berubah; prodi dan angkatan tetap.\n3. Sebelum PUT dikirim, tebak hasilnya. PUT {"nama": "Ani S"} → 422 Unprocessable Content.\n\nMengapa PUT ditolak padahal PATCH dengan body yang sama berhasil? PUT berarti "ganti seluruh sumber daya dengan representasi ini". Body yang hanya berisi nama akan menghapus prodi dan angkatan, jadi kontrak API ini menolaknya. Untuk mengubah sebagian, pakai PATCH.',
        'The preset sends three requests to /api/mahasiswa/1.\n\n1. GET → 200. The body holds Ani’s full record.\n2. PATCH {"nama": "Ani S"} → 200. Only the name changes; prodi and angkatan stay.\n3. Before the PUT is sent, guess the result. PUT {"nama": "Ani S"} → 422 Unprocessable Content.\n\nWhy is the PUT refused when a PATCH with the same body succeeded? PUT means "replace the whole resource with this representation". A body holding only the name would wipe prodi and angkatan, so this API’s contract refuses it. To change part of a record, use PATCH.',
      ),
    },
    {
      id: 'methods-safe-idempotent',
      presetId: 'crud-students',
      title: t('Safe dan idempoten', 'Safe and idempotent'),
      body: t(
        'RFC 9110 membedakan dua sifat metode:\n\n- Safe: tidak dimaksudkan mengubah data. GET, HEAD, OPTIONS.\n- Idempoten: mengirim request yang sama berkali-kali memberi efek akhir yang sama dengan sekali. GET, HEAD, OPTIONS, PUT, DELETE.\n\nPOST tidak idempoten: dua POST yang sama membuat dua data baru (id 2 dan id 3). PATCH tidak dijamin idempoten, tergantung isinya.\n\nIdempoten berbicara tentang keadaan server, bukan respons. DELETE pertama menjawab 204, DELETE kedua menjawab 404, tetapi keadaan akhirnya sama: data itu tidak ada. Sifat ini penting saat jaringan putus dan klien harus memutuskan apakah aman mengulang request.',
        'RFC 9110 separates two method properties:\n\n- Safe: not meant to change data. GET, HEAD, OPTIONS.\n- Idempotent: sending the same request many times has the same final effect as sending it once. GET, HEAD, OPTIONS, PUT, DELETE.\n\nPOST is not idempotent: two identical POSTs create two new records (id 2 and id 3). PATCH is not guaranteed to be idempotent; it depends on its content.\n\nIdempotency is about server state, not the response. The first DELETE answers 204, the second answers 404, but the final state is the same: the record is gone. This matters when the network drops and the client must decide whether retrying is safe.',
      ),
    },
    {
      id: 'status-families',
      presetId: 'server-errors',
      title: t('Membaca keluarga kode status', 'Reading the status code families'),
      body: t(
        'Digit pertama kode status memberi tahu siapa yang perlu bertindak:\n\n- 2xx berhasil: 200 OK, 201 Created (dengan Location), 204 No Content.\n- 4xx kesalahan klien: perbaiki request. 404 Not Found, 405 Method Not Allowed (dengan Allow), 415 Unsupported Media Type, 422 Unprocessable Content. Juga 401 (belum login) dan 403 (login tetapi tidak berwenang).\n- 5xx kesalahan server: request Anda mungkin benar. 500 Internal Server Error berarti bug; 503 Service Unavailable berarti layanan sementara turun, sering dengan Retry-After.\n\nDi preset ini layanan dimulai dalam mode down_503. Kirim request apa pun dan perhatikan 503 serta header Retry-After: 30. Lalu ganti ke bug_500, dan terakhir ke healthy.',
        'The first digit of a status code tells you who needs to act:\n\n- 2xx success: 200 OK, 201 Created (with Location), 204 No Content.\n- 4xx client error: fix the request. 404 Not Found, 405 Method Not Allowed (with Allow), 415 Unsupported Media Type, 422 Unprocessable Content. Also 401 (not logged in) and 403 (logged in but not allowed).\n- 5xx server error: your request may be fine. 500 Internal Server Error means a bug; 503 Service Unavailable means the service is temporarily down, often with Retry-After.\n\nIn this preset the service starts in down_503 mode. Send any request and notice the 503 and the Retry-After: 30 header. Then switch to bug_500, and finally to healthy.',
      ),
    },
    {
      id: 'merge-patch-null',
      presetId: 'crud-students',
      title: t('JSON Merge Patch: null berarti hapus', 'JSON Merge Patch: null means delete'),
      body: t(
        'Pada JSON Merge Patch (RFC 7396), body PATCH dibaca sebagai daftar perubahan:\n\n- Field yang disebut dengan nilai baru diganti.\n- Field yang tidak disebut dibiarkan.\n- Field yang diberi nilai null dihapus.\n\nCoba PATCH /api/mahasiswa/1 dengan {"prodi": null}. Responsnya 200, dan field prodi hilang dari data. Ini sering mengejutkan: banyak orang mengira null berarti "kosongkan nilainya", padahal di Merge Patch artinya "hapus field-nya".\n\nAda format lain, JSON Patch (RFC 6902), yang memakai daftar operasi seperti add, remove, dan replace. Keduanya berbeda; Content-Type yang dipakai menunjukkan mana yang dimaksud.',
        'In JSON Merge Patch (RFC 7396), a PATCH body is read as a list of changes:\n\n- Fields named with a new value are replaced.\n- Fields not named are left alone.\n- Fields set to null are deleted.\n\nTry PATCH /api/mahasiswa/1 with {"prodi": null}. The response is 200, and the prodi field is gone from the record. This often surprises people: many think null means "empty the value", but in Merge Patch it means "delete the field".\n\nThere is another format, JSON Patch (RFC 6902), which uses a list of operations such as add, remove and replace. The two are different; the Content-Type in use says which one is meant.',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'put-as-partial',
      mistake: t(
        'Memakai PUT untuk mengubah satu field saja.',
        'Using PUT to change just one field.',
      ),
      why: t(
        'Dalam bahasa sehari-hari "put" terasa seperti "taruh nilai baru", dan sebagian framework longgar menerimanya.',
        'In everyday English "put" sounds like "place a new value", and some lenient frameworks accept it.',
      ),
      fix: t(
        'PUT mengganti seluruh representasi. Untuk perubahan sebagian, pakai PATCH; untuk PUT, kirim semua field.',
        'PUT replaces the whole representation. For a partial change use PATCH; for PUT, send every field.',
      ),
    },
    {
      id: 'blame-client-for-5xx',
      mistake: t(
        'Mengubah-ubah body request saat server menjawab 503 atau 500.',
        'Tweaking the request body when the server answers 503 or 500.',
      ),
      why: t(
        'Setiap error terasa seperti kesalahan kita sendiri.',
        'Every error feels like our own fault.',
      ),
      fix: t(
        '5xx berarti masalah di server. Untuk 503, tunggu sesuai Retry-After lalu coba lagi; untuk 500, laporkan bug ke pemilik API.',
        '5xx means the problem is on the server. For 503, wait as Retry-After says and try again; for 500, report the bug to the API owner.',
      ),
    },
    {
      id: '401-vs-403',
      mistake: t(
        'Menganggap 401 dan 403 sama-sama "tidak boleh masuk".',
        'Treating 401 and 403 as the same "not allowed in".',
      ),
      why: t(
        'Nama resmi 401 adalah "Unauthorized", yang terdengar seperti "tidak berwenang".',
        'The official name of 401 is "Unauthorized", which sounds like "not permitted".',
      ),
      fix: t(
        '401: server belum tahu siapa Anda, jadi login atau kirim token. 403: server tahu siapa Anda, tetapi Anda tidak punya izin; login ulang tidak membantu.',
        '401: the server does not know who you are yet, so log in or send a token. 403: the server knows who you are, but you lack permission; logging in again will not help.',
      ),
    },
  ],
  challenges: [
    {
      id: 'f02-ch-put-vs-patch',
      kind: 'concept',
      difficulty: 'beginner',
      presetId: 'crud-students',
      title: t('Bedakan PUT dan PATCH', 'Tell PUT and PATCH apart'),
      scenario: t(
        'Aplikasi profil mahasiswa ingin mengganti nama Ani menjadi "Ani S" tanpa menyentuh prodi dan angkatan. Developer frontend bingung memilih PUT atau PATCH.',
        'A student profile app wants to change Ani’s name to "Ani S" without touching prodi and angkatan. The frontend developer is unsure whether to use PUT or PATCH.',
      ),
      prediction: t(
        'Bila body-nya hanya {"nama": "Ani S"}, metode mana yang akan dijawab 200 dan mana yang akan dijawab 422?',
        'If the body is only {"nama": "Ani S"}, which method will be answered with 200 and which with 422?',
      ),
      mission: t(
        'Buat riwayat request yang berisi PUT dengan status 422 dan PATCH dengan status 200.',
        'Build a request history that contains a PUT with status 422 and a PATCH with status 200.',
      ),
      hints: [
        t(
          'Langkah terpandu preset ini sudah berisi PATCH dan PUT ke /api/mahasiswa/1.',
          'This preset’s guided steps already contain a PATCH and a PUT to /api/mahasiswa/1.',
        ),
        t(
          'PUT yang hanya berisi nama adalah representasi tidak lengkap menurut kontrak ini.',
          'A PUT holding only the name is an incomplete representation under this contract.',
        ),
        t(
          'Kirim PATCH /api/mahasiswa/1 {"nama": "Ani S"} (200), lalu PUT /api/mahasiswa/1 {"nama": "Ani S"} (422).',
          'Send PATCH /api/mahasiswa/1 {"nama": "Ani S"} (200), then PUT /api/mahasiswa/1 {"nama": "Ani S"} (422).',
        ),
      ],
      acceptance: t(
        'Riwayat berisi minimal satu PUT berstatus 422 dan satu PATCH berstatus 200.',
        'The history holds at least one PUT with status 422 and one PATCH with status 200.',
      ),
      discussion: t(
        'Jawaban prediksi: PATCH → 200 dan PUT → 422. PATCH menggabungkan perubahan ke data lama, sedangkan PUT menyatakan seluruh isi baru. Jadi untuk aplikasi profil itu, PATCH adalah pilihan yang tepat. Bila ingin memakai PUT, frontend harus mengirim nama, prodi, dan angkatan sekaligus. Kontrak lain bisa memakai 400 untuk kasus yang sama; yang penting kontraknya jelas.',
        'Prediction answer: PATCH → 200 and PUT → 422. PATCH merges the change into the existing record, while PUT states the whole new content. So for that profile app, PATCH is the right choice. To use PUT, the frontend must send nama, prodi and angkatan together. Another contract might use 400 for the same case; what matters is that the contract is clear.',
      ),
    },
    {
      id: 'f02-ch-create-delete',
      kind: 'application',
      difficulty: 'intermediate',
      presetId: 'crud-students',
      title: t('Buat lalu hapus data', 'Create, then delete a record'),
      scenario: t(
        'Anda menulis tes otomatis untuk API pendaftaran. Tes harus membuat mahasiswa baru, lalu menghapusnya agar database tes bersih kembali.',
        'You are writing an automated test for the registration API. The test must create a new student, then delete it so the test database is clean again.',
      ),
      mission: t(
        'Hasilkan riwayat yang berisi POST dengan status 201 dan DELETE dengan status 204.',
        'Produce a history containing a POST with status 201 and a DELETE with status 204.',
      ),
      hints: [
        t(
          'POST dikirim ke koleksi /api/mahasiswa, bukan ke /api/mahasiswa/1.',
          'POST goes to the collection /api/mahasiswa, not to /api/mahasiswa/1.',
        ),
        t(
          'Body POST wajib berisi nama. Tanpa nama, server menjawab 422.',
          'The POST body must include nama. Without it the server answers 422.',
        ),
        t(
          'Kirim POST /api/mahasiswa {"nama": "Eka", "prodi": "IF", "angkatan": 2025} → 201 dengan Location: /api/mahasiswa/2. Lalu DELETE /api/mahasiswa/2 → 204.',
          'Send POST /api/mahasiswa {"nama": "Eka", "prodi": "IF", "angkatan": 2025} → 201 with Location: /api/mahasiswa/2. Then DELETE /api/mahasiswa/2 → 204.',
        ),
      ],
      acceptance: t(
        'Riwayat berisi minimal satu POST berstatus 201 dan satu DELETE berstatus 204.',
        'The history holds at least one POST with status 201 and one DELETE with status 204.',
      ),
      discussion: t(
        'Header Location pada 201 memberi tahu alamat data baru, jadi tes tidak perlu menebak id. Bila DELETE yang sama dikirim lagi, jawabannya 404, tetapi keadaan server tetap sama: data itu tidak ada. Itulah arti idempoten. Sebaliknya, mengulang POST membuat data kedua, jadi tes yang mengulang POST tanpa hati-hati akan mengotori database.',
        'The Location header on a 201 tells you the new record’s address, so the test need not guess the id. If the same DELETE is sent again the answer is 404, but the server state is the same: the record does not exist. That is what idempotent means. By contrast, repeating a POST creates a second record, so a test that carelessly repeats POST will litter the database.',
      ),
    },
  ],
  quiz: [
    {
      id: 'f02-q1-partial-put',
      prompt: t(
        'Pada kontrak modul ini, PUT /api/mahasiswa/1 dengan body {"nama": "Ani S"} menghasilkan apa?',
        'Under this module’s contract, what does PUT /api/mahasiswa/1 with body {"nama": "Ani S"} return?',
      ),
      options: [
        {
          id: 'a',
          text: t('200, hanya nama yang berubah', '200, only the name changes'),
          feedback: t(
            'Itu perilaku PATCH. PUT tidak boleh dipakai sebagai update parsial.',
            'That is PATCH behaviour. PUT must not be used as a partial update.',
          ),
        },
        {
          id: 'b',
          text: t('422, karena representasinya tidak lengkap', '422, because the representation is incomplete'),
          feedback: t(
            'Benar. PUT harus membawa nama, prodi, dan angkatan.',
            'Correct. PUT must carry nama, prodi and angkatan.',
          ),
        },
        {
          id: 'c',
          text: t('200, dan prodi serta angkatan menjadi kosong', '200, and prodi and angkatan become empty'),
          feedback: t(
            'Sebagian server memang begitu, tetapi kontrak ini memilih menolak agar data tidak hilang diam-diam.',
            'Some servers do that, but this contract chooses to refuse so data is not silently lost.',
          ),
        },
        {
          id: 'd',
          text: t('405, karena PUT tidak diizinkan', '405, because PUT is not allowed'),
          feedback: t(
            'PUT diizinkan pada /api/mahasiswa/1. 405 hanya muncul untuk PUT ke koleksi.',
            'PUT is allowed on /api/mahasiswa/1. 405 only appears for a PUT to the collection.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'PUT berarti "ganti seluruh sumber daya dengan isi ini". Body yang tidak lengkap ditolak 422 di kontrak contoh ini. Untuk mengubah sebagian, PATCH {"nama": "Ani S"} menjawab 200 dan membiarkan field lain.',
        'PUT means "replace the whole resource with this content". An incomplete body is refused with 422 under this example contract. To change part of it, PATCH {"nama": "Ani S"} answers 200 and leaves the other fields alone.',
      ),
    },
    {
      id: 'f02-q2-idempotent-methods',
      prompt: t(
        'Metode mana yang tidak idempoten?',
        'Which method is not idempotent?',
      ),
      options: [
        {
          id: 'a',
          text: t('GET', 'GET'),
          feedback: t(
            'GET safe sekaligus idempoten: membaca berulang tidak mengubah data.',
            'GET is both safe and idempotent: reading repeatedly changes no data.',
          ),
        },
        {
          id: 'b',
          text: t('PUT', 'PUT'),
          feedback: t(
            'PUT idempoten: mengganti dengan isi yang sama dua kali memberi keadaan yang sama.',
            'PUT is idempotent: replacing with the same content twice gives the same state.',
          ),
        },
        {
          id: 'c',
          text: t('DELETE', 'DELETE'),
          feedback: t(
            'DELETE idempoten: setelah dihapus, data tetap tidak ada walau respons kedua 404.',
            'DELETE is idempotent: once removed the record stays gone, even if the second response is 404.',
          ),
        },
        {
          id: 'd',
          text: t('POST', 'POST'),
          feedback: t(
            'Benar. Dua POST yang sama membuat dua data baru.',
            'Correct. Two identical POSTs create two new records.',
          ),
        },
      ],
      correctOptionId: 'd',
      explanation: t(
        'Menurut RFC 9110, GET, HEAD, OPTIONS, PUT, dan DELETE idempoten; POST tidak, dan PATCH tidak dijamin. Itulah sebabnya mengulang POST setelah koneksi putus bisa membuat data ganda.',
        'Per RFC 9110, GET, HEAD, OPTIONS, PUT and DELETE are idempotent; POST is not, and PATCH is not guaranteed. That is why retrying a POST after a dropped connection can create duplicates.',
      ),
    },
    {
      id: 'f02-q3-503-meaning',
      prompt: t(
        'Server menjawab 503 dengan header Retry-After: 30. Apa tindakan klien yang paling tepat?',
        'The server answers 503 with a Retry-After: 30 header. What is the most sensible client action?',
      ),
      options: [
        {
          id: 'a',
          text: t('Perbaiki body request lalu kirim ulang segera', 'Fix the request body and resend immediately'),
          feedback: t(
            '503 bukan kesalahan body. Request yang sama bisa berhasil nanti.',
            '503 is not a body error. The same request may succeed later.',
          ),
        },
        {
          id: 'b',
          text: t('Tunggu sekitar 30 detik, lalu coba lagi', 'Wait about 30 seconds, then try again'),
          feedback: t(
            'Benar. Retry-After memberi tahu kapan layanan diperkirakan kembali.',
            'Correct. Retry-After says when the service is expected back.',
          ),
        },
        {
          id: 'c',
          text: t('Login ulang karena token kedaluwarsa', 'Log in again because the token expired'),
          feedback: t(
            'Masalah autentikasi dijawab 401, bukan 503.',
            'An authentication problem is answered with 401, not 503.',
          ),
        },
        {
          id: 'd',
          text: t('Anggap datanya sudah terhapus', 'Assume the record has been deleted'),
          feedback: t(
            '503 tidak berkata apa-apa tentang data; layanan saja yang sementara tidak tersedia.',
            '503 says nothing about the data; only the service is temporarily unavailable.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        '503 Service Unavailable adalah kesalahan sisi server yang bersifat sementara. Header Retry-After memberi jeda yang disarankan. Klien yang baik menunggu, tidak membanjiri server dengan pengulangan cepat.',
        '503 Service Unavailable is a temporary server-side error. The Retry-After header gives the suggested wait. A good client waits instead of flooding the server with rapid retries.',
      ),
    },
    {
      id: 'f02-q4-merge-patch-null',
      prompt: t(
        'Dengan JSON Merge Patch, apa efek PATCH /api/mahasiswa/1 {"prodi": null}?',
        'With JSON Merge Patch, what does PATCH /api/mahasiswa/1 {"prodi": null} do?',
      ),
      options: [
        {
          id: 'a',
          text: t('Field prodi dihapus dari data', 'The prodi field is removed from the record'),
          feedback: t(
            'Benar. Di RFC 7396, null berarti hapus field.',
            'Correct. In RFC 7396, null means delete the field.',
          ),
        },
        {
          id: 'b',
          text: t('prodi diisi teks "null"', 'prodi is set to the text "null"'),
          feedback: t(
            'null di JSON bukan string. Merge Patch memberinya arti khusus.',
            'null in JSON is not a string. Merge Patch gives it a special meaning.',
          ),
        },
        {
          id: 'c',
          text: t('Tidak ada yang berubah karena null diabaikan', 'Nothing changes because null is ignored'),
          feedback: t(
            'Field yang tidak disebut memang diabaikan, tetapi field bernilai null justru dihapus.',
            'Fields left out are ignored, but a field set to null is deleted.',
          ),
        },
        {
          id: 'd',
          text: t('Server menjawab 422 karena null tidak valid', 'The server answers 422 because null is invalid'),
          feedback: t(
            'null valid di Merge Patch. Server ini menjawab 200.',
            'null is valid in Merge Patch. This server answers 200.',
          ),
        },
      ],
      correctOptionId: 'a',
      explanation: t(
        'RFC 7396 mendefinisikan tiga aturan: field bernilai baru diganti, field yang tidak disebut dibiarkan, dan field bernilai null dihapus. Jadi respons 200 berisi data Ani tanpa prodi.',
        'RFC 7396 defines three rules: fields with a new value are replaced, fields not mentioned are left alone, and fields set to null are deleted. So the 200 response holds Ani’s record without prodi.',
      ),
    },
  ],
  glossary: [
    {
      id: 'http-method',
      term: t('Metode HTTP', 'HTTP method'),
      definition: t(
        'Kata kerja request yang menyatakan maksud, seperti GET, POST, PUT, PATCH, dan DELETE.',
        'The verb of a request that states its intent, such as GET, POST, PUT, PATCH and DELETE.',
      ),
    },
    {
      id: 'status-code',
      term: t('Kode status', 'Status code'),
      definition: t(
        'Angka tiga digit di respons; 2xx berhasil, 4xx kesalahan klien, 5xx kesalahan server.',
        'The three-digit number in a response; 2xx success, 4xx client error, 5xx server error.',
      ),
    },
    {
      id: 'idempotent',
      term: t('Idempoten', 'Idempotent'),
      definition: t(
        'Mengirim request yang sama berkali-kali menghasilkan keadaan server yang sama dengan sekali.',
        'Sending the same request many times leaves the server in the same state as sending it once.',
      ),
    },
    {
      id: 'safe-method',
      term: t('Metode safe', 'Safe method'),
      definition: t(
        'Metode yang tidak dimaksudkan mengubah data: GET, HEAD, OPTIONS.',
        'A method not meant to change data: GET, HEAD, OPTIONS.',
      ),
    },
    {
      id: 'problem-details',
      term: t('Problem Details', 'Problem Details'),
      definition: t(
        'Format JSON standar untuk body error HTTP (RFC 9457), dengan field seperti type, title, status, dan detail.',
        'A standard JSON format for HTTP error bodies (RFC 9457), with fields such as type, title, status and detail.',
      ),
    },
  ],
  sources: [
    {
      id: 'rfc9110', title: 'RFC 9110 HTTP Semantics',
      url: 'https://www.rfc-editor.org/rfc/rfc9110', version: 'June 2022', accessedOn: ACCESSED_ON,
    },
    {
      id: 'rfc7396', title: 'RFC 7396 JSON Merge Patch',
      url: 'https://www.rfc-editor.org/rfc/rfc7396', version: 'October 2014', accessedOn: ACCESSED_ON,
    },
    {
      id: 'rfc9457', title: 'RFC 9457 Problem Details for HTTP APIs',
      url: 'https://www.rfc-editor.org/rfc/rfc9457', version: 'July 2023 (obsoletes RFC 7807)', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'if mode == down_503: return 503 + Retry-After: 30',
    'if mode == bug_500:  return 500',
    'if method in (POST, PUT, PATCH) and content-type lacks "json": return 415',
    'POST /api/mahasiswa:   nama missing -> 422, else 201 + Location',
    'PUT  /api/mahasiswa/n: nama, prodi, angkatan all present -> 200, else 422',
    'PATCH /api/mahasiswa/n: merge fields, null deletes a field -> 200',
    'DELETE /api/mahasiswa/n: 204; missing record -> 404',
  ],
  messages,
};
