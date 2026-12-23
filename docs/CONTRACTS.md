# Kontrak bersama

Sumber kebenaran ada di `packages/contracts/src`. Dokumen ini menjelaskan aturan yang tidak terlihat dari tipe. Kode dan validator menang jika ada perbedaan.

Paket ini tidak punya dependensi runtime dan tidak perlu di-build. Vite, Vitest, dan Node membaca TypeScript-nya langsung, jadi impor relatif di dalam paket memakai akhiran `.ts`, dan sintaks yang perlu dikompilasi seperti `enum` tidak dipakai.

## Peta file

| File | Isi |
|---|---|
| `config.ts` | `APP_CONFIG`, `createAppConfig(env)` |
| `locale.ts` | `Locale`, `LocalizedText`, `formatMessage` |
| `modules.ts` | `DomainId`, `ModuleId`, `MODULE_IDS` |
| `catalog.ts` | `MODULE_CATALOG_META`, `RELEASED_MODULE_IDS`, `RendererType` |
| `paths.ts` | `LEARNING_PATHS`, `PATH_MESSAGES` |
| `simulation.ts` | `Step`, `Simulator`, `PresetDef`, `InputLimits`, `GradeResult`, `ModuleBundle` |
| `content.ts` | `ModuleContent` dan bagiannya, `validateModuleContent` |
| `progress.ts` | Progres, sinkronisasi, konflik, ekspor, `deriveModuleStatus` |
| `sheets.ts` | Kolom spreadsheet |
| `api.ts` | Endpoint, permintaan, jawaban, kode kesalahan |
| `validation.ts` | Alat validasi kecil yang dipakai bersama |

## Simulator

- `validate` dipanggil lebih dulu. `apply` hanya boleh dipanggil jika hasilnya array kosong.
- `apply` tidak mengubah state masukan. `before` dan `after` adalah snapshot terpisah.
- Input, preset, dan seed yang sama harus menghasilkan langkah yang sama. Engine tidak memakai `Math.random`, jam, DOM, atau jaringan.
- `grade` menilai keadaan akhir. Jangan mencocokkan urutan aksi atau teks perintah.
- Semua kunci pesan dari simulator (`explanationKey`, `feedbackKey`, `titleKey`, `reasonKey`, hasil `validate`) ada di `ModuleContent.messages` dalam dua bahasa. Parameternya ditulis `{nama}`.
- `summarizeState` memberi teks setara kanvas untuk tabel dan pembaca layar.
- `isSimulatorControl: true` menandai aksi yang tidak ada di sistem asli, misalnya undo.
- `deserializeParams` menerima data dari URL. Anggap tidak tepercaya dan kembalikan `null` jika tidak valid.
- Undo, redo, replay, dan batas langkah adalah tugas `packages/engine`, bukan tiap modul.

## Katalog dan rilis

`MODULE_CATALOG_META` selalu berisi 41 modul. `RELEASED_MODULE_IDS` menentukan modul yang boleh dibuka di produksi (setelah seluruh syarat di `docs/ACCEPTANCE.md` berstatus `PASS`, seluruh 41 ID didaftarkan). Prasyarat hanya saran urutan, bukan kunci.

## Konten

`validateModuleContent` menolak modul tanpa demo, dengan kurang dari 2 tantangan (harus ada `concept` dan `application`), kurang dari 3 soal, soal tanpa tepat 4 opsi, kunci jawaban yang tidak cocok, terjemahan kosong, atau teks placeholder. Kebenaran materi tetap harus ditinjau orang.

## Progres dan penyimpanan v1

- `ProgressRecord` adalah bagian yang boleh keluar dari perangkat. `ModuleProgress` menambah `openedAt` dan `bookmarkChangedAtRevision` yang hanya disimpan lokal.
- Demo yang selesai disimpan sebagai ID pelajaran `demo`, sehingga kolom Sheets tidak perlu ditambah.
- `bestScore` adalah persentase bulat. Dua dari tiga benar menjadi 67, yaitu batas lulus.
- Status tidak disimpan. `deriveModuleStatus` menghitungnya dari demo, semua tantangan wajib, dan skor.
- Namespace `guest` dan `user:<id internal>` tidak pernah dicampur otomatis.
- `SyncState`: `local_only`, `pending`, `synced`, `conflict`, `needs_login`, `failed`.

### Aturan gabung

| Data | Aturan |
|---|---|
| Pelajaran dan tantangan | Union jika `contentVersion` sama |
| Skor terbaik | Maksimum jika `contentVersion` sama |
| `contentVersion` berbeda | `ConflictItem` dengan `field: 'content_version'` |
| Bookmark, `bookmarkChangedAtRevision` bernilai `null` | Nilai cloud dipakai |
| Bookmark, sama dengan revisi cloud | Nilai lokal dipakai, termasuk pembatalan |
| Bookmark, lebih lama dari revisi cloud dan nilainya beda | `ConflictItem` dengan `field: 'bookmark'` |

Saat tamu masuk, pilihannya `merge`, `keep_cloud`, atau `cancel` (`ConflictResolution`).

### Contoh bundle lokal

<!-- fixture: progress-bundle.json -->
```json
{
  "schemaVersion": 1,
  "namespace": "guest",
  "revision": 0,
  "updatedAt": "2026-01-15T08:45:00Z",
  "modules": {
    "A03": {
      "moduleId": "A03",
      "contentVersion": 1,
      "completedLessonIds": ["demo"],
      "bestScore": 100,
      "passedChallengeIds": ["predict-order", "fix-empty-pop"],
      "bookmark": false,
      "lastCheckpoint": null,
      "revision": 0,
      "updatedAt": "2026-01-15T08:45:00Z",
      "openedAt": "2026-01-15T08:20:00Z",
      "bookmarkChangedAtRevision": null
    }
  },
  "activity": [
    { "at": "2026-01-15T08:45:00Z", "moduleId": "A03", "kind": "quiz_submitted", "refId": null },
    { "at": "2026-01-15T08:20:00Z", "moduleId": "A03", "kind": "opened", "refId": null }
  ]
}
```

### Contoh ekspor

<!-- fixture: export-envelope.json -->
```json
{
  "format": "pahamin-progress",
  "schemaVersion": 1,
  "exportedAt": "2026-01-15T09:00:00Z",
  "source": "guest",
  "locale": "id",
  "records": [
    {
      "moduleId": "A03",
      "contentVersion": 1,
      "completedLessonIds": ["demo"],
      "bestScore": 100,
      "passedChallengeIds": ["predict-order", "fix-empty-pop"],
      "bookmark": false,
      "lastCheckpoint": null,
      "revision": 0,
      "updatedAt": "2026-01-15T08:45:00Z"
    }
  ]
}
```

## API v1

Semua jawaban berisi `apiVersion: 1` dan memakai `Cache-Control: no-store`. Identitas pada `/me` selalu berasal dari sesi. Field yang tidak dikenal ditolak, jadi `userId` di body membuat permintaan gagal.

| Operasi | Sesi | Permintaan | Jawaban |
|---|---|---|---|
| `GET /health` | tidak | - | `HealthResponse` |
| `POST /auth/challenge` | tidak | `AuthChallengeRequest` | `AuthChallengeResponse` |
| `POST /auth/google` | tidak | `GoogleAuthRequest` | `GoogleAuthResponse` |
| `GET /me` | ya | - | `MeResponse` |
| `POST /auth/logout` | ya | - | `LogoutResponse` |
| `GET /me/progress` | ya | - | `GetProgressResponse` |
| `PUT /me/progress` | ya | `PutProgressRequest` | `PutProgressResponse` atau `RevisionConflictBody` |
| `GET /me/export` | ya | - | `AccountExportResponse` |
| `DELETE /me` | ya | `DeleteAccountRequest` | `DeleteAccountResponse` |

Alur login:

1. Minta challenge dengan `purpose: 'login'`. Simpan `challengeId` di memori halaman.
2. Berikan `nonce` ke Google Identity Services.
3. Kirim `challengeId` dan `credential` ke `/auth/google`. Server memeriksa tanda tangan, issuer, audience, waktu kedaluwarsa, dan nonce, lalu menghanguskan challenge.
4. Simpan `sessionToken` hanya di memori dan kirim lewat header `Authorization: Bearer`. Setelah halaman dimuat ulang, pengguna masuk lagi.
5. Setelah 10 menit tanpa aktivitas, klien menutup akun lalu memanggil `/auth/logout`. Jika token habis saat pengguna masih aktif, status menjadi `needs_login` dan lab tetap terbuka.

Hapus akun memakai challenge baru dengan `purpose: 'delete_account'` dan login Google baru. `syncConsent: false` tetap membuat sesi, tetapi tidak membuat baris di spreadsheet.

Penyimpanan progres:

- `idempotencyKey` yang sama dengan isi yang sama mengembalikan hasil pertama. Isi berbeda ditolak.
- `pending` berarti data aman di antrean tetapi belum masuk spreadsheet. `committed` berarti sudah tertulis.
- Modul yang tidak dikirim tidak berubah.

### Contoh PUT /me/progress

<!-- fixture: put-progress-request.json -->
```json
{
  "apiVersion": 1,
  "baseRevision": 4,
  "idempotencyKey": "3f0c9c1e-5d0b-4a57-9a55-0d6f0f2b7c11",
  "records": [
    {
      "moduleId": "F01",
      "contentVersion": 1,
      "completedLessonIds": ["demo", "staging"],
      "bestScore": 67,
      "passedChallengeIds": ["last-edit-missing"],
      "bookmark": true,
      "lastCheckpoint": "lesson:commit-diff/step:3",
      "revision": 4,
      "updatedAt": "2026-01-15T08:30:00Z"
    }
  ]
}
```

### Contoh jawaban 409

<!-- fixture: revision-conflict-response.json -->
```json
{
  "apiVersion": 1,
  "error": { "code": "REVISION_CONFLICT", "requestId": "req_example_0001" },
  "current": {
    "revision": 5,
    "records": [
      {
        "moduleId": "F01",
        "contentVersion": 1,
        "completedLessonIds": ["demo"],
        "bestScore": 33,
        "passedChallengeIds": [],
        "bookmark": false,
        "lastCheckpoint": "lesson:staging/step:1",
        "revision": 5,
        "updatedAt": "2026-01-15T08:20:00Z"
      }
    ]
  }
}
```

### Kode kesalahan

Klien menerjemahkan kode. Server tidak mengirim kalimat, nilai yang ditolak, atau detail internal.

| Kode | HTTP | Boleh dicoba lagi | Kapan |
|---|---|---|---|
| `BAD_REQUEST` | 400 | tidak | JSON rusak atau tipe konten salah |
| `VALIDATION_FAILED` | 422 | tidak | Bentuk data melanggar validator |
| `UNSUPPORTED_VERSION` | 400 | tidak | `apiVersion` tidak dikenal |
| `UNAUTHENTICATED` | 401 | tidak | Token tidak ada, salah, atau sudah dicabut |
| `SESSION_EXPIRED` | 401 | tidak | Sesi lewat batas waktu |
| `CHALLENGE_INVALID` | 401 | tidak | Challenge kedaluwarsa, sudah dipakai, atau salah tujuan |
| `GOOGLE_TOKEN_INVALID` | 401 | tidak | Verifikasi ID token gagal |
| `REAUTH_REQUIRED` | 403 | tidak | Hapus akun tanpa login baru |
| `CONSENT_REQUIRED` | 403 | tidak | Menulis progres tanpa persetujuan sinkronisasi |
| `ORIGIN_NOT_ALLOWED` | 403 | tidak | Origin tidak ada di `ALLOWED_ORIGINS` |
| `NOT_FOUND` | 404 | tidak | Path tidak ada |
| `METHOD_NOT_ALLOWED` | 405 | tidak | Metode salah untuk path itu |
| `REVISION_CONFLICT` | 409 | tidak | `baseRevision` tertinggal dari server |
| `IDEMPOTENCY_KEY_REUSED` | 409 | tidak | Kunci sama, isi berbeda |
| `PAYLOAD_TOO_LARGE` | 413 | tidak | Isi permintaan lebih dari 64 KiB |
| `RATE_LIMITED` | 429 | ya | Terlalu sering. Ikuti `retryAfterSeconds` |
| `INTERNAL_ERROR` | 500 | ya | Kesalahan server yang tidak terduga |
| `SERVICE_NOT_CONFIGURED` | 503 | tidak | Google atau Sheets belum dikonfigurasi |
| `UPSTREAM_UNAVAILABLE` | 503 | ya | Google sedang tidak bisa dihubungi |
| `UPSTREAM_TIMEOUT` | 504 | ya | Google terlalu lama menjawab |

## Google Sheets v1

Baris pertama harus persis sama dengan kolom berikut. Adapter menolak menulis jika berbeda. Nilai ditulis dengan mode `RAW`.

**Users**: `user_id`, `created_at`, `updated_at`, `locale`, `sync_consent_at`, `schema_version`

**Progress**: `user_id`, `module_id`, `content_version`, `completed_lesson_ids`, `best_score`, `passed_challenge_ids`, `bookmark`, `last_checkpoint`, `revision`, `updated_at`

- Daftar ID dipisah koma. ID dan checkpoint harus diawali huruf atau angka, sehingga tidak bisa terbaca sebagai rumus.
- `user_id` adalah ID acak internal. Pemetaan dari Google `sub` hanya ada di backend.
- Nama, email, foto, IP, kode, isi file virtual, dan jawaban bebas tidak disimpan.

## Mengubah kontrak

Ubah tipe, validator, fixture, tes, dan dokumen ini bersama-sama. Naikkan `STORAGE_SCHEMA_VERSION`, `API_VERSION`, atau `SHEETS_SCHEMA_VERSION` jika data lama tidak lagi lolos validasi, dan sertakan migrasinya.
