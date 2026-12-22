# Panduan Konfigurasi Google Sign-In, Cloudflare Worker, D1, dan Google Sheets

Dokumen ini memandu pemilik proyek untuk menghubungkan akun Google pribadi dan spreadsheet privat ke **Paham.in** setelah pengujian lokal lulus. **Jangan pernah menempelkan kunci privat, secret, atau ID spreadsheet produksi ke chat, commit Git, log CI, atau variabel `VITE_*`.**

---

## 1. Arsitektur dan Pemisahan Lingkungan

| Komponen | Staging (Uji) | Produksi |
|---|---|---|
| Frontend statis | Build lokal / preview origin terpisah | GitHub Pages (`https://<username>.github.io/<repo>/` atau custom domain) |
| Backend API | Worker terpisah (`pahamin-api-staging`) | Worker produksi (`pahamin-api`) |
| Database koordinasi | D1 staging (`pahamin-staging-db`) | D1 produksi (`pahamin-prod-db`) |
| Spreadsheet | Spreadsheet privat khusus staging | Spreadsheet privat terpisah untuk produksi |
| `ALLOW_TEST_AUTH` | Opsional `true` hanya di lokal/CI | **WAJIB `false` / tidak diset** (kode menolak keras jika `ENVIRONMENT=production` dan `ALLOW_TEST_AUTH=true`) |

> **Catatan Origin GitHub Pages**: Semua situs pada `https://<username>.github.io/*` berbagi satu *origin* browser (`localStorage` / `IndexedDB`). Jika akun GitHub memiliki proyek lain yang tidak dipercaya atau butuh isolasi akun lebih ketat, gunakan custom domain khusus untuk Paham.in.

---

## 2. Membuat OAuth Web Client (Google Identity Services)

1. Buka [Google Cloud Console](https://console.cloud.google.com/) dan buat atau pilih proyek khusus untuk Paham.in.
2. Buka **Google Auth Platform → Branding / OAuth consent screen**:
   - Pilih tipe **External** (atau **Internal** jika khusus Google Workspace).
   - Isi nama aplikasi (`Paham.in`), email dukungan, dan tautan halaman privasi aplikasi.
   - **Scope**: cukup default OpenID (`openid`); **jangan** meminta scope Google Drive atau Sheets dari pengguna mahasiswa!
   - Pada tahap **Testing**, tambahkan maksimal 2 akun uji di daftar **Test users** sebelum publikasi.
3. Buka **Clients → Create Client → Web application**:
   - **Authorized JavaScript origins**: masukkan *origin saja* **tanpa path repo**:
     - Lokal: `http://localhost:5173`
     - Produksi: `https://<username>.github.io` (atau `https://<custom-domain>`)
   - **Authorized redirect URIs**: tidak diperlukan jika memakai callback JavaScript GIS.
4. Salin **Client ID** (nilai publik):
   - Set ke `VITE_GOOGLE_CLIENT_ID` di konfigurasi build frontend.
   - Set ke secret/var `GOOGLE_CLIENT_ID` di backend API.

---

## 3. Mengaktifkan Google Sheets API & Service Account

1. Di Google Cloud Console, aktifkan **Google Sheets API** (**APIs & Services → Library → Google Sheets API → Enable**).
2. Buka **IAM & Admin → Service Accounts → Create Service Account**:
   - Beri nama deskriptif (mis. `pahamin-sheets-writer`).
   - **Jangan** berikan role IAM proyek luas, **jangan** aktifkan *Domain-Wide Delegation*.
3. Buat kunci JSON untuk service account, simpan sementara di mesin lokal yang aman, lalu ekstrak hanya dua nilai berikut:
   - `client_email` → `GOOGLE_SERVICE_ACCOUNT_EMAIL`
   - `private_key` → `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY`
4. **Hapus file JSON mentah** setelah kedua nilai dimasukkan ke Cloudflare Worker Secrets. Jangan pernah memasukkannya ke repositori.

---

## 4. Menyiapkan Spreadsheet Privat & Skema

1. Buat **Google Spreadsheet baru** di Google Drive milik pemilik (satu untuk staging, satu untuk produksi). Biarkan akses tetap **Restricted (Privat)** — **jangan** dibagikan ke publik atau mahasiswa.
2. Bagikan spreadsheet tersebut sebagai **Editor** **hanya** ke alamat `GOOGLE_SERVICE_ACCOUNT_EMAIL`.
3. Buat tepat dua tab dengan nama dan baris header baris ke-1 berikut (juga tersedia di [apps/api/templates/sheets-template.json](../apps/api/templates/sheets-template.json)):
   - Tab **`Users`**:
     ```text
     user_id | created_at | updated_at | locale | sync_consent_at | schema_version
     ```
   - Tab **`Progress`**:
     ```text
     user_id | module_id | content_version | completed_lesson_ids | best_score | passed_challenge_ids | bookmark | last_checkpoint | revision | updated_at
     ```
4. Catat ID spreadsheet dari URL (`https://docs.google.com/spreadsheets/d/<SPREADSHEET_ID>/edit`).
5. Jalankan skrip validasi header **read-only** sebelum menulis data apa pun:
   ```powershell
   # Set env lokal di sesi shell sementara (jangan commit)
   node apps/api/scripts/validate-sheets.ts
   ```
   Adapter API menolak seluruh penulisan jika header tab tidak cocok persis dengan skema, dan selalu menulis dengan `valueInputOption=RAW` sehingga input tidak pernah dieksekusi sebagai rumus spreadsheet.

---

## 5. Deploy Backend Cloudflare Workers & D1 (Paket Gratis)

1. Salin `apps/api/wrangler.toml.example` menjadi `apps/api/wrangler.toml` (tidak di-commit jika berisi ID produksi) dan buat database D1:
   ```powershell
   npx.cmd wrangler d1 create pahamin-prod-db
   npx.cmd wrangler d1 migrations apply pahamin-prod-db --remote
   ```
   Migrasi tersedia di [apps/api/migrations/0001_init.sql](../apps/api/migrations/0001_init.sql).
2. Simpan rahasia menggunakan Wrangler Secrets (bukan di `wrangler.toml`):
   ```powershell
   npx.cmd wrangler secret put GOOGLE_CLIENT_ID
   npx.cmd wrangler secret put GOOGLE_SERVICE_ACCOUNT_EMAIL
   npx.cmd wrangler secret put GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY
   npx.cmd wrangler secret put GOOGLE_SHEETS_SPREADSHEET_ID
   ```
3. Set variabel non-rahasia di environment Worker:
   - `ENVIRONMENT = "production"`
   - `ALLOWED_ORIGINS = "https://<username>.github.io"` (daftar origin persis, tanpa `*`)
   - `ALLOW_TEST_AUTH = "false"`
4. Deploy Worker (`npx.cmd wrangler deploy`) dan verifikasi:
   ```powershell
   curl https://<worker-url>/health
   ```
   Pastikan respons mengembalikan `"googleSignIn": true, "sheetsSync": true` tanpa membocorkan nama spreadsheet, email, atau kunci.

---

## 6. Validasi Staging Sebelum Rilis Produksi

Uji pada lingkungan staging dengan dua akun uji terotorisasi:
1. Login Akun A → verifikasi sesi opaque aktif di memori, `GET /me` mengembalikan `userId` acak (bukan `sub` / email).
2. Selesaikan demo/kuis di mode tamu lalu login → verifikasi dialog pratinjau konflik/gabung (`merge` / `keep_cloud` / `cancel`).
3. Simpan progres dari Perangkat 1 & Perangkat 2 → uji deteksi konflik `409 REVISION_CONFLICT` dan idempotensi retry.
4. Login Akun B → pastikan `GET /me/progress` dan `GET /me/export` **hanya** mengembalikan data Akun B (isolasi ketat).
5. Sortir baris tab `Progress` secara manual di Google Sheets, lalu simpan ulang → pastikan tidak ada baris duplikat.
6. Logout → pastikan token lama ditolak `401`.
7. Hapus akun (`DELETE /me` dengan re-autentikasi) → pastikan baris dibersihkan dan sesi dicabut.

---

## 7. Kuota Layanan Gratis & Batas Skalabilitas

| Layanan | Batas Paket Gratis (acuan resmi, verifikasi sebelum rilis) | Skenario Paham.in & Titik Migrasi |
|---|---|---|
| GitHub Pages | 100 GB bandwidth/bulan, ukuran situs ≤ 1 GB | Aman untuk puluhan ribu kunjungan/bulan karena bundle awal < 250 KiB gzip. |
| Cloudflare Workers | 100.000 request/hari | Sinkronisasi per checkpoint/selesai latihan (~5–10 request/sesi) menampung ~10.000 sesi aktif/hari. |
| Cloudflare D1 | 5 juta row reads/hari, 100.000 row writes/hari, 5 GB storage | Menjadi batas awal jika > ~15.000 penulisan batch/hari. |
| Google Sheets API | 300 read/min & 60–300 write/min per proyek; batas sel 10 juta sel/spreadsheet | **Titik migrasi**: saat pengguna aktif sinkronisasi melebihi ~1.000–2.000 akun aktif atau antrean outbox sering terkena `429`, pindahkan penyimpanan progres utama langsung ke D1/Postgres terkelola dan jadikan Sheets sekadar ekspor berkala. |

---

## 8. Pencabutan Akses & Rotasi Kunci

- **Rotasi kunci service account**: buat kunci baru di Google Cloud Console → jalankan `wrangler secret put GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` → hapus kunci lama di Google Cloud Console.
- **Cabut akses spreadsheet**: hapus `GOOGLE_SERVICE_ACCOUNT_EMAIL` dari daftar Share spreadsheet.
- **Matikan login Google sementara**: kosongkan `VITE_GOOGLE_CLIENT_ID` atau `GOOGLE_CLIENT_ID`; aplikasi otomatis kembali ke mode tamu tanpa menghilangkan progres lokal pengguna.
