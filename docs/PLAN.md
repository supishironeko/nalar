# Rencana dan keputusan

Acuan utama proyek adalah `PahamIn_Master_Prompt.md` dari pemilik. Status harian ada di [STATUS.md](STATUS.md), penerimaan di [ACCEPTANCE.md](ACCEPTANCE.md), dan bentuk data di [CONTRACTS.md](CONTRACTS.md).

## Keputusan arsitektur

| Keputusan | Alasan |
|---|---|
| npm workspaces, satu lockfile | Node 22 dan npm sudah tersedia. Tidak perlu alat tambahan. |
| React 19, Vite 8, HashRouter | Deep link dan reload tetap jalan di GitHub Pages tanpa pengaturan server. |
| Paket internal diekspor sebagai TypeScript | Tidak ada langkah build antarpaket. Node 22.18+ menjalankannya langsung. |
| CSS biasa dengan custom properties | Menjaga bundle kecil. Tema dan ukuran teks cukup diatur lewat variabel. |
| Engine murni tanpa DOM | Logika bisa diuji tanpa browser, dan komponen UI tidak menyalin algoritma. |
| Modul dan konten dimuat saat dibuka | Beranda tidak membawa editor, SQL, atau 41 simulator. |
| Validator tulis tangan | Browser dan Worker memakai aturan yang sama tanpa dependensi. |
| API sebagai fungsi Fetch murni | Bisa jalan di Cloudflare Workers dan di Node untuk pengembangan. |
| `RELEASED_MODULE_IDS` mencatat modul yang dirilis | Dijaga oleh `test:catalog`, yang wajib lulus sebelum deploy. Web belum membaca daftar ini. Lab dibuka jika simulator dan kontennya terdaftar. |

## Batas antarbagian

`contracts` tidak mengimpor paket lain. `engine`, `modules`, `content`, dan `storage` hanya mengimpor `contracts` (dan `modules` boleh memakai `engine`). `apps/web` memakai semuanya. `apps/api` hanya memakai `contracts`.

## Gelombang

| Gelombang | Isi | Syarat selesai | Status |
|---|---|---| --- |
| 0 | Kontrak, konfigurasi, audit, CI | 41 ID terdaftar, typecheck, tes, dan build berjalan | Kode selesai |
| 1 | Shell, beranda, katalog, progres lokal, F01, kontrak auth | Pengunjung baru bisa belajar sampai kuis, menyimpan, dan melanjutkan di layar HP | Kode selesai |
| 2 | A01, A03, D02, B01, E02, C03, login dan sinkronisasi dengan penyedia tes | Pola UI terbukti di enam bidang, akun terisolasi, migrasi tamu lolos | Kode selesai |
| 3 | A02, A04–A07, B02–B06, D01, D03–D06 | 15 modul dengan jejak, pembahasan, dan tes | Kode selesai |
| 4 | C01–C02, C04–C06, E01, E03–E08 | 12 modul, hitungan dicek dengan sumber independen | Kode selesai |
| 5 | F02–F08, jalur, filter, capaian, kelengkapan dua bahasa | 41 modul bisa dipakai | Kode selesai |
| 6 | Pengujian menyeluruh, perbaikan, review ulang, rilis | Build dari checkout bersih dan bukti rilis atau hambatan nyata | Selesai lokal (`READY_GUEST`); rilis publik `BLOCKED_EXTERNAL` |

"Kode selesai" berarti kode dan tes otomatisnya ada. Review Gelombang 1 sampai 5 tidak dicatat terpisah; verifikasi menyeluruh seluruh 41 modul dan perbaikan temuan tercatat pada Gelombang 6 di [REVIEW.md](REVIEW.md).

### Status akhir Gelombang 6

1. ~~Perbaiki tantangan B03 dan D04 yang langsung lulus tanpa aksi.~~ Selesai (`RV-W6-001`, `test:catalog` 20/20).
2. ~~Jalankan E2E, cek tampilan dan aksesibilitas.~~ Selesai di Edge/Chromium (`63/63`, 0 axe serious/critical, 60 PNG); Firefox/WebKit belum terpasang.
3. ~~Isi review di `REVIEW.md` dan tutup temuan Medium.~~ Selesai (`RV-W6-001` s.d. `RV-W6-007` ditutup).
4. ~~Perbaiki temuan backend di [STATUS.md](STATUS.md) sebelum login dinyalakan.~~ Selesai (rate-limit isolate, outbox `scheduled()`, unit test D1, `validate-sheets.ts` Windows).
5. ~~Ubah baris modul menjadi `PASS`, lalu pastikan `test:catalog` hijau.~~ Selesai (41/41 `PASS`, `test:catalog` 20/20).
6. Pemilik menyelesaikan langkah `BLOCKED_EXTERNAL` (OAuth Google, Worker/D1, Sheets staging, GitHub Pages).

Dalam satu gelombang, urutannya: kontrak, engine dan tes, konten, renderer, integrasi, lalu review.

## Pemilik berkas

Satu berkas hanya punya satu penulis pada satu waktu. Perubahan di luar wilayah sendiri diajukan ke pemiliknya.

| Peran | Berkas |
|---|---|
| Opus 6.5: koordinator, integrator | Konfigurasi root, `package-lock.json`, `packages/contracts`, `.github`, `scripts`, registri modul, `docs` selain milik peran lain |
| Astra: frontend | `apps/web`, renderer, `packages/ui` jika dibutuhkan |
| Neon: logika dan backend | `packages/engine`, `packages/modules`, `packages/storage`, `apps/api`, beserta unit test-nya |
| Opus 5.5: kurikulum dan QA | `packages/content`, `tests`, `docs/SOURCES.md`, `docs/REVIEW.md`, `docs/CURRICULUM_ORACLE.md` |

`README.md` ditulis oleh koordinator.

## Anggaran bundle

JavaScript awal beranda maksimal 250 KiB gzip. `npm run check:bundle` menghitung entry dan semua chunk yang diimpornya langsung, lalu gagal jika lewat batas. Editor, engine SQL, dan pustaka graf harus dimuat saat dibutuhkan.

## Kebijakan dependensi

- Versi dipasang persis dan berumur minimal 7 hari saat dipilih: `npm install --ignore-scripts --before=<tanggal>`.
- `.npmrc` mematikan skrip instalasi. Saat ini tidak ada skrip yang perlu diizinkan. Satu-satunya paket yang memilikinya, `fsevents`, opsional dan khusus macOS.
- Lisensi yang diterima tanpa diskusi: MIT, ISC, BSD, Apache-2.0. MPL-2.0 hanya untuk alat pengembangan yang tidak masuk bundle: `axe-core`, `@axe-core/playwright`, `lightningcss`.
- `npm run check:signatures` mencocokkan tiap paket di lockfile dengan tanda tangan registry npm. `npm audit signatures` tidak dipakai karena npm 10.9.3 selalu berhenti di `@vitest/istanbul-lib-report`, padahal tanda tangan registry paket itu valid. Provenance belum diperiksa.
- `jsdom` ditahan di 29.1.1 karena versi 31 butuh Node 22.22.2 ke atas.
- `esbuild` tidak dipasang karena Vite 8 memakai Rolldown.
- `oxlint` ditambahkan untuk lint. `typescript-eslint` belum mendukung TypeScript 7.
- `wrangler` tidak masuk lockfile. Pemilik memasangnya saat menyiapkan backend, dan versinya perlu dikunci saat itu.
- Alat pengembangan juga memakai BlueOak-1.0.0, CC0-1.0, dan MIT-0. Semuanya longgar dan tidak masuk bundle.
- Lisensi distribusi proyek belum dipilih pemilik, jadi `package.json` memakai `UNLICENSED`.

## Commit dan rilis

- Commit memakai identitas Git pemilik, tanpa atribusi AI, `Co-authored-by`, atau trailer bot.
- Situs tidak terbit sebelum pemilik mengisi variabel repositori `PAGES_DEPLOY_ENABLED=true`.
- Perubahan action di workflow harus tetap dikunci ke SHA penuh.
