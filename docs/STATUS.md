# Status

Diperbarui: 2026-12-22. Gelombang aktif: 6 selesai untuk lingkup lokal & mode tamu; bagian eksternal menunggu kredensial pemilik (`BLOCKED_EXTERNAL`).

## Pembaruan 2026-12-23

- Situs publik aktif di https://supishironeko.github.io/nalar/ dan API menjawab `/health`. Baris `BLOCKED_EXTERNAL` di bawah adalah catatan 2026-12-22.
- Ditambahkan: layar masuk, akses tamu terbatas (6 lab), keluar otomatis setelah 10 menit diam, dan panduan di 7 menu serta 41 lab.
- Belum diuji: login dengan akun Google nyata dari ujung ke ujung. Tes memakai Google dan API tiruan.

## Keputusan per bagian

| Bagian | Status | Alasan |
|---|---|---|
| Mode tamu & 41 modul lokal | `READY_LOCAL` / `READY_GUEST` | Seluruh 41 modul `PASS`, `test:catalog` 20/20, unit 657/657, E2E Edge/Chromium 63/63 (0 axe serious/critical, 5 viewport, gelap/terang, ID/EN, teks 200%, `/pahamin/`). Keterbatasan jujur: Firefox, WebKit, dan pembaca layar belum diuji. |
| Login Google (staging/produksi) | `BLOCKED_EXTERNAL` | Kontrak API, fail-closed `ALLOW_TEST_AUTH`, sesi hash, rate-limit isolate, dan jalur D1 telah diuji lokal dengan mock; OAuth nyata menunggu konfigurasi pemilik. |
| Sinkronisasi Sheets (staging/produksi) | `BLOCKED_EXTERNAL` | Adapter `RAW`, pemeriksaan header, outbox retry (`flushPendingOutbox` + `scheduled()`), dan `validate-sheets.ts` lulus lokal; spreadsheet & service account nyata menunggu pemilik. |
| GitHub Pages & CI publik | `BLOCKED_EXTERNAL` | `build:pages` (118,9/250 KiB gzip) dan uji subpath `/pahamin/` lulus lokal; workflow GitHub Actions dan publikasi Pages menunggu repo & variabel `PAGES_DEPLOY_ENABLED=true`. |

## Yang sudah ada

- 41 simulator deterministik murni (`A01`–`F08`), 41 paket konten dua bahasa (ID/EN), 44 istilah glosarium global, dan renderer interaktif untuk seluruh 41 ID.
- 83 tantangan unik (41 konsep, 42 aplikasi), 170 soal kuis unik dengan umpan balik tiap opsi & pembahasan ID/EN, 172 pelajaran, dan 108 preset.
- Beranda (dengan demo Git langsung di layar pertama tanpa login), Explore (pencarian sinonim ID/EN & filter URL), Jalur Belajar, Lab, Tantangan, Progres, Pengaturan, Privasi/Tentang, Glosarium, dan pemulihan 404.
- Progres lokal dengan IndexedDB (`pahamin-db`), cadangan memori otomatis saat storage diblokir, isolasi namespace `guest` vs `user:<id>`, serta ekspor/impor JSON tervalidasi.
- Backend API Cloudflare Workers + D1 (`apps/api`), adapter Google Sheets (`RAW`), antrean `sync_outbox` dengan cron `scheduled()`, skrip `validate-sheets.ts`, dan panduan `docs/GOOGLE_SETUP.md`.

## Bukti lokal (putaran akhir W6-fix)

Windows 11, Node 22.19.0, npm 10.9.3, Playwright 1.66.0 (`PW_CHANNEL=msedge`), 2026-12-22.

| Perintah | Hasil |
|---|---|
| `npm.cmd run lint` | lulus (0 warning, 0 error, 168 berkas) |
| `npm.cmd run typecheck` | lulus (seluruh workspace + `tests/`) |
| `npm.cmd run test:coverage` | lulus — 16 berkas, **657/657 tes** (cabang: `contracts` 99,56%, `engine` 93,67%, `storage` 86,11%) |
| `npm.cmd run test:catalog` | lulus — 3 berkas, **20/20 tes** (`catalog`, `full-catalog` 10/10, `acceptance-matrix`) |
| `npm.cmd run build:pages` | lulus (~1 dtk Vite build) |
| `npm.cmd run check:bundle` | lulus — **118,9 dari 250 KiB gzip** |
| `npm.cmd run check:secrets` | lulus — 218 sumber + 103 build, 0 temuan |
| `npm.cmd run check:signatures` | lulus — 197/197 paket valid |
| `$env:PW_CHANNEL='msedge'; npm.cmd run test:e2e` | lulus — **63/63 tes** (41 smoke lab, 6 perjalanan domain, 7 lintas fitur, keyboard-only, subpath `/pahamin/`, 5 viewport + gelap + EN + teks 200% dengan 0 axe serious/critical; 60 PNG di `test-results/visual/`) |

## Temuan terbuka & keterbatasan jujur

Seluruh 6 temuan Medium W6 (`RV-W6-001`, `-003`, `-004`, `-005`, `-006`, `-007`) serta 4 perbaikan backend telah ditutup dan diretes (lihat [REVIEW.md](REVIEW.md)). Sisa item non-blokir:

- **Low (3 item di REVIEW.md):** `RV-W6-002` (tantangan konsep C05/D03 lulus di preset awal), `RV-W6-008` (dialog prediksi non-Git), `RV-W6-009` (label path internal pada daftar “Yang berubah”).
- **Browser & AT belum teruji:** Firefox, WebKit bawaan Playwright (tidak terpasang), dan pembaca layar (NVDA/VoiceOver).
- **Eksternal (`BLOCKED_EXTERNAL`):** OAuth Google nyata, Worker/D1 & Sheets staging, deploy GitHub Pages, serta verifikasi SHA GitHub Actions ke tag upstream (`RV-W0-008`).

## Langkah pemilik

| Hal | Status | Yang dibutuhkan |
|---|---|---|
| Login Google nyata | `BLOCKED_EXTERNAL` | OAuth Web Client dan daftar origin |
| Backend nyata | `BLOCKED_EXTERNAL` | Akun Cloudflare, Worker, dan D1 staging |
| Sinkronisasi Sheets nyata | `BLOCKED_EXTERNAL` | Service account dan spreadsheet staging |
| Publikasi GitHub Pages | `BLOCKED_EXTERNAL` | Repo tujuan, sumber Pages "GitHub Actions", dan variabel `PAGES_DEPLOY_ENABLED=true` |
| Lisensi distribusi | menunggu pemilik | Sampai diputuskan, `package.json` tetap `UNLICENSED` |

Langkah rinci ada di [GOOGLE_SETUP.md](GOOGLE_SETUP.md) dan [README](../README.md). Jangan kirim rahasia lewat chat.

## Verifikasi ulang cepat

Di PowerShell, pakai `npm.cmd` dan `npx.cmd` karena `npm.ps1` diblokir ExecutionPolicy.

```powershell
# Jalankan dari direktori root proyek
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run test:coverage
npm.cmd run test:catalog
npm.cmd run build:pages
npm.cmd run check:bundle
npm.cmd run check:secrets
npm.cmd run check:signatures
$env:PW_CHANNEL = 'msedge'; npm.cmd run test:e2e
```
