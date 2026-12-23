# NALAR

**Navigasi Algoritma, Logika, Arsitektur, dan Rekayasa** — Laboratorium virtual Informatika. Pengguna mengubah input, menjalankan simulasi langkah demi langkah, lalu melihat apa yang berubah dan alasannya.

🌐 **Web Live:** https://supishironeko.github.io/nalar/

- 41 simulator di 6 bidang
- Materi, tantangan, dan kuis dalam bahasa Indonesia dan Inggris
- Berjalan di browser, dan bisa dipakai tanpa akun
- Hasilnya deterministik: input dan seed yang sama selalu memberi langkah yang sama

> **In English:** NALAR (*Navigasi Algoritma, Logika, Arsitektur, dan Rekayasa*) is a virtual computer science lab with 41 deterministic, step-by-step simulators in Indonesian and English. It runs in the browser and works without an account. Quick start: Node 22.18 or newer, `npm ci --ignore-scripts`, then `npm run dev`. Command names and code are in English, and the rest of this guide is in Indonesian.

**Status:** situs publik dan API sudah aktif, 41/41 modul `PASS`. Login dengan akun Google nyata masih perlu diuji pemilik. Lihat [docs/STATUS.md](docs/STATUS.md).

| Bidang | Modul | Contoh |
|---|---|---|
| A. Algoritma dan struktur data | 7 | Sorting, pencarian jalur, AVL |
| B. Sistem operasi | 6 | Penjadwalan CPU, deadlock |
| C. Jaringan komputer | 6 | TCP handshake, DNS, subnetting |
| D. Basis data | 6 | SQL Lab, JOIN, normalisasi |
| E. Matematika dan pengoptimalan | 8 | Simpleks, gradient descent |
| F. Rekayasa perangkat lunak dan cloud | 8 | GitVisualizer, Docker, load balancer |

## Mulai

Syarat: Node.js `>=22.18` dan npm. Versi yang dipakai proyek adalah npm 10.9.3.

```sh
npm ci --ignore-scripts
npm run dev
```

Buka alamat yang ditampilkan Vite, biasanya `http://localhost:5173`. Mode tamu tidak butuh backend atau konfigurasi.

Di Windows PowerShell, pakai `npm.cmd` dan `npx.cmd`:

```powershell
npm.cmd ci --ignore-scripts
npm.cmd run dev
```

`--ignore-scripts` mencegah paket menjalankan skrip saat dipasang. `.npmrc` juga sudah mengaturnya.

### Pengaturan

Salin `.env.example` ke `.env.local` jika ingin mengubah nilai berikut.

| Variabel | Fungsi | Bawaan |
|---|---|---|
| `VITE_APP_NAME` | Nama produk di antarmuka dan judul tab | `NALAR` |
| `VITE_API_BASE_URL` | Alamat backend tanpa garis miring di akhir | kosong, hanya mode tamu |
| `VITE_GOOGLE_CLIENT_ID` | OAuth client ID publik | kosong, login disembunyikan |
| `VITE_BASE_PATH` | Path situs, diawali dan diakhiri `/` | `/` |

Semua nilai `VITE_*` bisa dibaca pengunjung. **Jangan pernah menaruh rahasia di sana.**

## Perintah

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Menjalankan web untuk pengembangan |
| `npm run dev:api` | Menjalankan API lokal di `http://127.0.0.1:8787` tanpa konfigurasi Google |
| `npm test` | Semua tes Vitest: unit, web, dan katalog |
| `npm run test:unit` | Tes unit dan komponen web |
| `npm run test:coverage` | Tes unit dan web dengan laporan cakupan. Batas cabang 85% untuk `contracts`, `engine`, dan `storage` |
| `npm run test:catalog` | Kelengkapan 41 modul, matriks penerimaan, dan dokumen kontrak |
| `npm run test:e2e` | Tes browser. Jalankan `build:pages` lebih dulu |
| `npm run lint` | Oxlint. Peringatan dianggap gagal |
| `npm run typecheck` | Pemeriksaan TypeScript di semua paket |
| `npm run build` | Typecheck, lalu build untuk path `/` |
| `npm run build:pages` | Typecheck, lalu build untuk path `/nalar/` |
| `npm run preview` | Melihat hasil `build` secara lokal |
| `npm run check:bundle` | Gagal jika JavaScript awal beranda lebih dari 250 KiB gzip |
| `npm run check:secrets` | Mencari rahasia dan alamat email di sumber dan hasil build |
| `npm run check:signatures` | Memeriksa tanda tangan registry npm. Butuh internet |

Hasil build ada di `apps/web/dist`. Untuk melihat hasil `build:pages`:

```sh
npm run preview -- -- --mode pages
```

E2E memakai Chromium, Firefox, dan WebKit bawaan Playwright:

```sh
npm run build:pages
npx --no-install playwright install chromium firefox webkit
npm run test:e2e
```

Untuk memakai browser yang sudah terpasang, isi `PW_CHANNEL` dengan `msedge` atau `chrome`. Di PowerShell: `$env:PW_CHANNEL = 'msedge'; npm.cmd run test:e2e`.

## Struktur

```text
apps/web             Antarmuka React dan renderer simulator
apps/api             API untuk Cloudflare Workers, migrasi D1, adapter Sheets
packages/contracts   Tipe, katalog, dan validator bersama
packages/engine      Riwayat langkah, undo, replay, dan acak ber-seed
packages/modules     41 simulator, satu folder per ID
packages/content     Materi, tantangan, kuis, dan glosarium dua bahasa
packages/storage     Progres lokal, ekspor, impor, dan klien sinkronisasi
tests                Tes katalog dan E2E
docs                 Rencana, kontrak, sumber, review, dan status
```

`contracts` tidak mengimpor paket lain. Simulator tidak menyentuh DOM, jam, jaringan, atau `Math.random`. Aturan lengkapnya ada di [docs/CONTRACTS.md](docs/CONTRACTS.md).

## Menambah simulator

Jumlah modul dikunci di 41, jadi ID baru perlu disetujui dulu. Contoh di bawah memakai ID `A08`.

1. **Kontrak.** Tambahkan ID di `packages/contracts/src/modules.ts`, metadata di `catalog.ts`, dan urutannya di `paths.ts`. Sesuaikan tes yang mengharapkan 41 modul. Tambah `RendererType` baru hanya jika bentuk visualnya memang berbeda.
2. **Oracle.** Hitung hasil yang benar dari sumber luar sebelum melihat keluaran kode. Catat di `docs/CURRICULUM_ORACLE.md` dan sumbernya di `docs/SOURCES.md`.
3. **Engine.** Buat `packages/modules/a08/src/index.ts` dengan tipe `Simulator<State, Action>`. `apply` tidak boleh mengubah state masukan, dan `grade` menilai keadaan akhir.
4. **Tes.** Buat `packages/modules/a08/test/a08.test.ts` dengan angka dari oracle. Uji juga input kosong, input salah, batas, dan undo.
5. **Konten.** Buat `packages/content/src/a08.ts` dalam dua bahasa. Minimal ada demo, satu tantangan `concept`, satu tantangan `application`, dan 3 soal dengan 4 opsi. Tantangan `application` tidak boleh lulus sebelum pengguna melakukan aksi.
6. **Renderer.** Tambahkan tampilan ke file bidangnya di `apps/web/src/renderers`, misalnya `DomainARenderers.tsx`. Sediakan teks yang setara dan kontrol keyboard.
7. **Registri.** Daftarkan simulator di `packages/modules/src/registry.ts` dan konten di `CONTENT_LOADERS` pada `packages/content/src/index.ts`. Pakai `import()` supaya modul baru diunduh saat dibuka. Tambahkan juga `exports` di kedua `package.json`.
8. **Panduan.** Tambahkan isian lab dan satu percobaan pertama di `apps/web/src/guide/labs.ts`. Uji angkanya di `guide.test.ts`.
9. **Penerimaan.** Tambahkan baris di `docs/ACCEPTANCE.md`. Masukkan ID ke `RELEASED_MODULE_IDS` setelah barisnya `PASS`.

Terakhir, jalankan `npm test`, `npm run lint`, `npm run typecheck`, `npm run build:pages`, dan `npm run check:bundle`.

## Data dan privasi

### Mode tamu

- Jika login dikonfigurasi, layar masuk tampil lebih dulu. Tamu hanya bisa membuka 6 lab pemula beserta materinya (`GUEST_MODULES` di `apps/web/src/access.ts`). Tanpa konfigurasi login, semua lab terbuka.
- Pembatasan ini ada di sisi browser. Kode sumbernya publik, jadi jangan pakai untuk melindungi rahasia.
- Progres disimpan di IndexedDB pada perangkat, bukan di server.
- Jika IndexedDB tidak tersedia, aplikasi memakai memori dan menampilkan peringatan. Progres itu hilang saat tab ditutup.
- Ekspor dan impor JSON ada di halaman Progres. Batas impor 1 MiB, dan file yang rusak ditolak.
- Menghapus data situs di browser juga menghapus progres, jadi ekspor dulu jika perlu.

### Login Google dan sinkronisasi

Fitur ini opsional dan hanya muncul jika backend serta client ID sudah diatur. Panduannya ada di [docs/GOOGLE_SETUP.md](docs/GOOGLE_SETUP.md).

- Token sesi hanya ada di memori halaman, jadi pengguna masuk lagi setelah memuat ulang.
- Akun keluar otomatis setelah 10 menit tanpa aktivitas, dengan peringatan di menit terakhir (`apps/web/src/IdleGuard.tsx`).
- Token server berlaku 1 jam. Pengguna yang masih aktif tetap di dalam lab. Hanya sinkronisasi yang meminta masuk lagi.
- Progres tamu dan progres akun disimpan terpisah. Penggabungan selalu meminta pilihan pengguna.
- Progres dikirim ke Sheets hanya setelah pengguna setuju.

### Yang disimpan dan tidak disimpan

| Tempat | Isi |
|---|---|
| Perangkat | Preferensi, progres, dan riwayat aktivitas |
| D1 milik pengelola | ID acak, hash ID akun Google, hash token sesi, bahasa, waktu persetujuan, progres, dan data antrean |
| Spreadsheet privat milik pengelola | ID acak, bahasa, waktu, versi materi, pelajaran, tantangan, skor terbaik, penanda, dan posisi terakhir |

- NALAR tidak punya kata sandi sendiri dan tidak meminta akses Google Drive pengguna.
- ID token, nama, email, foto, dan kode pengguna tidak disimpan di Sheets maupun D1.
- Pengguna bisa mengekspor data dan menghapus akun dari halaman Pengaturan.

Semua situs di `<akun>.github.io` berbagi penyimpanan browser yang sama. Pakai domain khusus jika akun GitHub itu juga memuat proyek lain yang tidak dipercaya.

## Deploy ke GitHub Pages

Situs memakai hash routing, jadi tautan langsung seperti `/nalar/#/lab/F01` tetap bisa dimuat ulang.

1. Buat repo bernama `nalar`, lalu push cabang `main`.
2. Buka **Settings → Pages**, lalu pilih **GitHub Actions** sebagai sumber.
3. Buka **Settings → Secrets and variables → Actions → Variables**, lalu isi `PAGES_DEPLOY_ENABLED` dengan `true`.
4. Untuk login, isi juga variabel `VITE_API_BASE_URL` dan `VITE_GOOGLE_CLIENT_ID`. Kosongkan untuk mode tamu saja.
5. Jalankan workflow **Deploy Pages** dari tab Actions, atau push ke `main`.

Workflow menjalankan semua pemeriksaan CI lebih dulu. Jika satu saja gagal, situs tidak terbit. Yang diunggah hanya `apps/web/dist`.

Jika nama repo berbeda, ganti `/nalar/` di `.env.pages`, `.github/workflows/ci.yml`, `.github/workflows/deploy-pages.yml`, dan `playwright.config.ts`. Untuk mengganti nama produk di situs yang terbit, tambahkan `VITE_APP_NAME` ke `.env.pages`.

Backend dideploy terpisah. Langkahnya ada di [docs/GOOGLE_SETUP.md](docs/GOOGLE_SETUP.md).

## Rollback

**Situs.** Pilih salah satu:

- Buka run **Deploy Pages** terakhir yang baik, lalu pilih **Re-run all jobs**. GitHub membangun dan menerbitkan ulang commit yang sama. Run lama hanya bisa dijalankan ulang selama masih dalam batas waktu GitHub.
- Balikkan commit yang bermasalah dengan `git revert <sha>`, lalu push ke `main`. Jangan memakai force-push.

Mengosongkan `PAGES_DEPLOY_ENABLED` hanya menghentikan deploy berikutnya. Situs yang sudah terbit tetap tampil.

**API.** Kembalikan Worker ke versi sebelumnya dengan `wrangler rollback`. Perintah ini tidak mengubah isi D1.

**Database D1.** Migrasi hanya maju, jadi buat aman sejak awal:

1. Cadangkan dengan `wrangler d1 export <nama-db> --remote --output backup.sql`. Simpan di luar repo.
2. Coba migrasi di staging.
3. Tambah kolom atau tabel baru dulu, dan biarkan yang lama. Kode versi sebelumnya harus tetap jalan.
4. Hapus kolom lama di rilis terpisah setelah versi baru stabil.
5. Jika ada masalah, buat migrasi perbaikan baru. Jangan mengubah file migrasi yang sudah dijalankan.

**Login saja.** Kosongkan `VITE_GOOGLE_CLIENT_ID`, lalu deploy ulang. Aplikasi kembali ke mode tamu dan progres di perangkat tetap ada.

## Jika ada masalah

| Gejala | Solusi |
|---|---|
| PowerShell menolak `npm.ps1` | Pakai `npm.cmd` dan `npx.cmd`. ExecutionPolicy tidak perlu diubah. |
| `EBADENGINE` saat instalasi | Pasang Node `>=22.18`, lalu ulangi `npm ci --ignore-scripts`. |
| `npm ci` gagal dengan `EPERM` di Windows | Hentikan server dev dan proses Node proyek ini, lalu coba lagi. |
| Halaman kosong atau aset 404 di Pages | Samakan `VITE_BASE_PATH` dengan nama repo, termasuk `/` di awal dan akhir. |
| `check:bundle` tidak menemukan JavaScript | Jalankan `npm run build:pages` lebih dulu. |
| Browser Playwright tidak ditemukan | Jalankan `npx --no-install playwright install`, atau isi `PW_CHANNEL`. |
| Port 4173 sudah dipakai saat E2E | Hentikan proses `preview` lama. |
| Workflow Deploy Pages dilewati | Pastikan `PAGES_DEPLOY_ENABLED` bernilai `true` dan cabangnya `main`. |
| Tombol Google tidak muncul | Isi `VITE_API_BASE_URL` dan `VITE_GOOGLE_CLIENT_ID`, lalu build ulang. Backend harus HTTPS, kecuali di localhost. |
| API menjawab `SERVICE_NOT_CONFIGURED` | Normal untuk `dev:api`, karena server ini tidak membaca `.dev.vars`. Login perlu diuji di Worker staging. |
| API menjawab `ORIGIN_NOT_ALLOWED` | Masukkan origin persis ke `ALLOWED_ORIGINS`, tanpa path. |
| Muncul peringatan penyimpanan terbatas | Browser memblokir IndexedDB. Ekspor JSON sebelum menutup tab. |

## Dokumen

- [Status](docs/STATUS.md) dan [matriks penerimaan](docs/ACCEPTANCE.md)
- [Rencana dan keputusan](docs/PLAN.md)
- [Kontrak data dan API](docs/CONTRACTS.md)
- [Panduan Google, Cloudflare, dan Sheets](docs/GOOGLE_SETUP.md)
- [Sumber materi](docs/SOURCES.md) dan [oracle hitungan](docs/CURRICULUM_ORACLE.md)
- [Review](docs/REVIEW.md) dan [audit skill](docs/SKILLS.md)

## Lisensi

Pemilik belum memilih lisensi distribusi untuk NALAR. `package.json` memakai `UNLICENSED`, jadi repo ini belum memberi izin memakai ulang atau menyebarkan karyanya.

Dependensi tetap mengikuti lisensinya masing-masing:

| Lisensi | Dipakai untuk |
|---|---|
| MIT | React, React Router, dan `jose`, serta Vite, Vitest, dan Oxlint |
| ISC | Ikon `lucide-react` dan beberapa alat pengembangan |
| Apache-2.0 | TypeScript dan Playwright, hanya untuk pengembangan |
| MPL-2.0 | `axe-core`, `@axe-core/playwright`, dan `lightningcss`, hanya untuk pengembangan |
| BSD, BlueOak-1.0.0, CC0-1.0, MIT-0 | Dependensi tidak langsung, hanya untuk pengembangan |

Daftar persisnya ada di `package-lock.json`. Pertahankan pemberitahuan hak cipta dependensi saat menyebarkan hasil build.
