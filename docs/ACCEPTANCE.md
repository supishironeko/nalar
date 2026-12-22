# Matriks penerimaan

Status yang dipakai: `TODO`, `ACTIVE`, `BLOCKED`, `REVIEW`, `PASS`. Tulis `N/A` hanya untuk gerbang yang memang tidak berlaku.

Aturan:

- Satu baris per ID. Varian bahasa, tema, atau algoritma tidak menambah baris.
- Status akhir `PASS` mensyaratkan semua gerbang `PASS` atau `N/A`, dan kolom Evidence berisi lokasi bukti.
- Setelah baris modul `PASS`, integrator mendaftarkan ID-nya ke `RELEASED_MODULE_IDS` (kini 41/41 modul `PASS` untuk kesiapan lokal/tamu).
- `npm run test:catalog` memeriksa bentuk tabel ini dan ketiga aturan di atas.

Cara membaca kolom:

- **Logic**: engine cocok dengan oracle (`ORC-...` di [CURRICULUM_ORACLE.md](CURRICULUM_ORACLE.md)).
- **UI**: renderer lolos smoke & interaksi E2E (Edge/Chromium; Firefox/WebKit belum terpasang).
- **Content**, **Challenges**, **Quiz**: lolos pemeriksaan otomatis (`validateModuleContent`, `full-catalog.test.ts`).
- **Tests**: tes unit, oracle, katalog, dan E2E Gelombang 6 (`63/63`).
- **Review**: `PASS` setelah hasil pemeriksaan & retest W6-fix tercatat di [REVIEW.md](REVIEW.md).
- `BLOCKED` dengan catatan `BLOCKED_EXTERNAL` berarti menunggu kredensial, proyek staging, atau izin dari pemilik.

Ringkasan 2026-12-22: **41 dari 41 modul `PASS`** (lokal/mode tamu `READY_GUEST`), 7 fitur lintas modul `PASS`, 3 fitur eksternal (`X-AUTH-API`, `X-SHEETS-SYNC`, `X-CI-PAGES`) berstatus `BLOCKED` (`BLOCKED_EXTERNAL`). Angka tes lengkap ada di [STATUS.md](STATUS.md) dan [REVIEW.md](REVIEW.md).

## Modul

| ID | Domain/Feature | Logic | UI | Content | Challenges | Quiz | Tests | Review | Evidence | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A01 | A · Sorting | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/a01/test/wave2.test.ts (ORC-A01); wave2.content.test.ts; DomainARenderers.tsx; full-catalog.test.ts; full-platform.spec.ts (journey + visual + axe); REVIEW.md (W6-fix) | PASS |
| A02 | A · Pencarian jalur | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/a02/test/wave3.test.ts (ORC-A02); wave3.content.test.ts; DomainARenderers.tsx; full-catalog.test.ts; full-platform.spec.ts (smoke); REVIEW.md (W6-fix) | PASS |
| A03 | A · Stack dan Queue | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/a01/test/wave2.test.ts (ORC-A03); wave2.content.test.ts; DomainARenderers.tsx; full-catalog.test.ts; full-platform.spec.ts (smoke); REVIEW.md (W6-fix) | PASS |
| A04 | A · Linked List | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/a02/test/wave3.test.ts (ORC-A04); wave3.content.test.ts; DomainARenderers.tsx; full-catalog.test.ts; full-platform.spec.ts (smoke); REVIEW.md (W6-fix) | PASS |
| A05 | A · Binary Tree, BST, dan AVL | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/a02/test/wave3.test.ts (ORC-A05); wave3.content.test.ts; DomainARenderers.tsx; full-catalog.test.ts; full-platform.spec.ts (smoke); REVIEW.md (W6-fix) | PASS |
| A06 | A · Rekursi | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/a02/test/wave3.test.ts (ORC-A06); wave3.content.test.ts; DomainARenderers.tsx; full-catalog.test.ts; full-platform.spec.ts (smoke); REVIEW.md (W6-fix) | PASS |
| A07 | A · Big O | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/a02/test/wave3.test.ts (ORC-A07); wave3.content.test.ts; DomainARenderers.tsx; full-catalog.test.ts; full-platform.spec.ts (smoke); REVIEW.md (W6-fix) | PASS |
| B01 | B · Penjadwalan CPU | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/a01/test/wave2.test.ts (ORC-B01); wave2.content.test.ts; DomainBRenderers.tsx; full-catalog.test.ts; full-platform.spec.ts (journey + visual + axe); REVIEW.md (W6-fix) | PASS |
| B02 | B · Alokasi memori | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/a02/test/wave3.test.ts (ORC-B02); wave3.content.test.ts; DomainBRenderers.tsx; full-catalog.test.ts; full-platform.spec.ts (smoke); REVIEW.md (W6-fix) | PASS |
| B03 | B · Deadlock | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/a02/test/wave3.test.ts (ORC-B03); wave3.content.test.ts; DomainBRenderers.tsx; RV-W6-001 fixed; full-catalog.test.ts; full-platform.spec.ts (smoke); REVIEW.md (W6-fix) | PASS |
| B04 | B · Penggantian halaman | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/a02/test/wave3.test.ts (ORC-B04); wave3.content.test.ts; DomainBRenderers.tsx; full-catalog.test.ts; full-platform.spec.ts (smoke); REVIEW.md (W6-fix) | PASS |
| B05 | B · Siklus proses | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/a02/test/wave3.test.ts (ORC-B05); wave3.content.test.ts; DomainBRenderers.tsx; full-catalog.test.ts; full-platform.spec.ts (smoke); REVIEW.md (W6-fix) | PASS |
| B06 | B · Penjadwalan disk | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/a02/test/wave3.test.ts (ORC-B06); wave3.content.test.ts; DomainBRenderers.tsx; full-catalog.test.ts; full-platform.spec.ts (smoke); REVIEW.md (W6-fix) | PASS |
| C01 | C · Perjalanan request web | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/c01/test/waves45.test.ts (ORC-C01); waves45.content.test.ts; DomainCRenderers.tsx; full-catalog.test.ts; full-platform.spec.ts (smoke); REVIEW.md (W6-fix) | PASS |
| C02 | C · Model OSI | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/c01/test/waves45.test.ts (ORC-C02); waves45.content.test.ts; DomainCRenderers.tsx; full-catalog.test.ts; full-platform.spec.ts (smoke); REVIEW.md (W6-fix) | PASS |
| C03 | C · TCP handshake | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/a01/test/wave2.test.ts (ORC-C03); wave2.content.test.ts; DomainCRenderers.tsx; full-catalog.test.ts; full-platform.spec.ts (journey + visual + axe); REVIEW.md (W6-fix) | PASS |
| C04 | C · Resolusi DNS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/c01/test/waves45.test.ts (ORC-C04); waves45.content.test.ts; DomainCRenderers.tsx; full-catalog.test.ts; full-platform.spec.ts (smoke); REVIEW.md (W6-fix) | PASS |
| C05 | C · Subnetting IPv4 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/c01/test/waves45.test.ts (ORC-C05); waves45.content.test.ts; DomainCRenderers.tsx; full-catalog.test.ts; full-platform.spec.ts (smoke); REVIEW.md (W6-fix) | PASS |
| C06 | C · Topologi jaringan | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/c01/test/waves45.test.ts (ORC-C06); waves45.content.test.ts; DomainCRenderers.tsx; full-catalog.test.ts; full-platform.spec.ts (smoke); REVIEW.md (W6-fix) | PASS |
| D01 | D · SQL Lab | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/a02/test/wave3.test.ts (ORC-D01); wave3.content.test.ts; DomainDRenderers.tsx; full-catalog.test.ts; full-platform.spec.ts (smoke); REVIEW.md (W6-fix) | PASS |
| D02 | D · JOIN | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/a01/test/wave2.test.ts (ORC-D02); wave2.content.test.ts; DomainDRenderers.tsx; RV-W6-004 fixed; full-catalog.test.ts; full-platform.spec.ts (journey + visual + axe); REVIEW.md (W6-fix) | PASS |
| D03 | D · Normalisasi | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/a02/test/wave3.test.ts (ORC-D03); wave3.content.test.ts; DomainDRenderers.tsx; full-catalog.test.ts; full-platform.spec.ts (smoke); REVIEW.md (W6-fix) | PASS |
| D04 | D · Index | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/a02/test/wave3.test.ts (ORC-D04); wave3.content.test.ts; DomainDRenderers.tsx; RV-W6-001 fixed; full-catalog.test.ts; full-platform.spec.ts (smoke); REVIEW.md (W6-fix) | PASS |
| D05 | D · Transaksi | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/a02/test/wave3.test.ts (ORC-D05); wave3.content.test.ts; DomainDRenderers.tsx; full-catalog.test.ts; full-platform.spec.ts (smoke); REVIEW.md (W6-fix) | PASS |
| D06 | D · ERD | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/a02/test/wave3.test.ts (ORC-D06); wave3.content.test.ts; DomainDRenderers.tsx; full-catalog.test.ts; full-platform.spec.ts (smoke); REVIEW.md (W6-fix) | PASS |
| E01 | E · Metode Simpleks | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/c01/test/waves45.test.ts (ORC-E01); waves45.content.test.ts; DomainERenderers.tsx; full-catalog.test.ts; full-platform.spec.ts (smoke); REVIEW.md (W6-fix) | PASS |
| E02 | E · Pemrograman linear dua variabel | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/a01/test/wave2.test.ts (ORC-E02); wave2.content.test.ts; DomainERenderers.tsx; RV-W6-003 fixed; full-catalog.test.ts; full-platform.spec.ts (journey + visual + axe); REVIEW.md (W6-fix) | PASS |
| E03 | E · Gradient descent | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/c01/test/waves45.test.ts (ORC-E03); waves45.content.test.ts; DomainERenderers.tsx; full-catalog.test.ts; full-platform.spec.ts (smoke); REVIEW.md (W6-fix) | PASS |
| E04 | E · Algoritma genetika | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/c01/test/waves45.test.ts (ORC-E04); waves45.content.test.ts; DomainERenderers.tsx; full-catalog.test.ts; full-platform.spec.ts (smoke); REVIEW.md (W6-fix) | PASS |
| E05 | E · Traveling Salesman | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/c01/test/waves45.test.ts (ORC-E05); waves45.content.test.ts; DomainERenderers.tsx; full-catalog.test.ts; full-platform.spec.ts (smoke); REVIEW.md (W6-fix) | PASS |
| E06 | E · Masalah transportasi | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/c01/test/waves45.test.ts (ORC-E06); waves45.content.test.ts; DomainERenderers.tsx; full-catalog.test.ts; full-platform.spec.ts (smoke); REVIEW.md (W6-fix) | PASS |
| E07 | E · Matriks | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/c01/test/waves45.test.ts (ORC-E07); waves45.content.test.ts; DomainERenderers.tsx; full-catalog.test.ts; full-platform.spec.ts (smoke); REVIEW.md (W6-fix) | PASS |
| E08 | E · Probabilitas | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/c01/test/waves45.test.ts (ORC-E08); waves45.content.test.ts; DomainERenderers.tsx; full-catalog.test.ts; full-platform.spec.ts (smoke); REVIEW.md (W6-fix) | PASS |
| F01 | F · GitVisualizer | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/f01/test/f01.test.ts (ORC-F01); f01.content.test.ts; GitVisualizerRenderer.tsx; App.test.tsx; full-catalog.test.ts; full-platform.spec.ts (deep flow + visual + axe); REVIEW.md (W6-fix) | PASS |
| F02 | F · API Playground | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/c01/test/waves45.test.ts (ORC-F02); waves45.content.test.ts; DomainFRenderers.tsx; full-catalog.test.ts; full-platform.spec.ts (smoke); REVIEW.md (W6-fix) | PASS |
| F03 | F · CI/CD | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/c01/test/waves45.test.ts (ORC-F03); waves45.content.test.ts; DomainFRenderers.tsx; full-catalog.test.ts; full-platform.spec.ts (smoke); REVIEW.md (W6-fix) | PASS |
| F04 | F · Docker | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/c01/test/waves45.test.ts (ORC-F04); waves45.content.test.ts; DomainFRenderers.tsx; full-catalog.test.ts; full-platform.spec.ts (smoke); REVIEW.md (W6-fix) | PASS |
| F05 | F · Arsitektur cloud | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/c01/test/waves45.test.ts (ORC-F05); waves45.content.test.ts; DomainFRenderers.tsx; full-catalog.test.ts; full-platform.spec.ts (smoke); REVIEW.md (W6-fix) | PASS |
| F06 | F · Load balancer | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/c01/test/waves45.test.ts (ORC-F06); waves45.content.test.ts; DomainFRenderers.tsx; full-catalog.test.ts; full-platform.spec.ts (smoke); REVIEW.md (W6-fix) | PASS |
| F07 | F · Cache | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/c01/test/waves45.test.ts (ORC-F07); waves45.content.test.ts; DomainFRenderers.tsx; full-catalog.test.ts; full-platform.spec.ts (smoke); REVIEW.md (W6-fix) | PASS |
| F08 | F · Microservices | PASS | PASS | PASS | PASS | PASS | PASS | PASS | packages/modules/c01/test/waves45.test.ts (ORC-F08); waves45.content.test.ts; DomainFRenderers.tsx; full-catalog.test.ts; full-platform.spec.ts (smoke); REVIEW.md (W6-fix) | PASS |

## Fitur lintas modul

| ID | Domain/Feature | Logic | UI | Content | Challenges | Quiz | Tests | Review | Evidence | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| X-SHELL | Shell, rute, beranda, pengaturan | N/A | PASS | PASS | N/A | N/A | PASS | PASS | apps/web/src/App.test.tsx; full-platform.spec.ts (beranda, rute, subpath `/pahamin/`, 404, glosarium, gelap/terang); REVIEW.md (W6-fix) | PASS |
| X-CATALOG | Katalog, pencarian, jalur belajar | PASS | PASS | PASS | N/A | N/A | PASS | PASS | packages/contracts/test/catalog.test.ts; tests/catalog/full-catalog.test.ts (10/10); full-platform.spec.ts (Explore sinonim ID/EN, filter URL, reset); REVIEW.md (W6-fix) | PASS |
| X-I18N | Bahasa Indonesia dan Inggris | PASS | PASS | PASS | N/A | N/A | PASS | PASS | packages/content/test (paritas ID/EN 41 modul + 44 glosarium); full-catalog.test.ts; full-platform.spec.ts (persistensi ID/EN + visual EN); REVIEW.md (W6-fix) | PASS |
| X-A11Y | Aksesibilitas, target WCAG 2.2 AA | N/A | PASS | PASS | N/A | N/A | PASS | PASS | full-platform.spec.ts (63/63 Edge/Chromium: 0 serious/critical axe di 5 viewport 360–1440 px, gelap/terang, ID/EN, teks 200%, keyboard-only); RV-W6-003/-004/-005 fixed; catatan: Firefox, WebKit, pembaca layar belum diuji; REVIEW.md (W6-fix) | PASS |
| X-STORAGE | Progres lokal, ekspor, impor, migrasi | PASS | PASS | N/A | N/A | N/A | PASS | PASS | packages/storage/test/storage.test.ts (cabang 86,11%); App.test.tsx (impor rusak, fallback memori); full-platform.spec.ts (ekspor→reset→impor, persistensi reload); REVIEW.md (W6-fix) | PASS |
| X-AUTH-API | Login Google, sesi, API | PASS | PASS | PASS | N/A | N/A | PASS | BLOCKED | apps/api/test/app.test.ts (auth fail-closed, D1 store mock, rate-limit isolate); Account.test.tsx; BLOCKED_EXTERNAL: OAuth Google nyata & Worker staging menunggu kredensial pemilik | BLOCKED |
| X-SHEETS-SYNC | Sinkronisasi Google Sheets | PASS | PASS | PASS | N/A | N/A | PASS | BLOCKED | apps/api/test/app.test.ts (Sheets RAW mock, header check, outbox flush/scheduled); storage.test.ts; validate-sheets.ts; BLOCKED_EXTERNAL: spreadsheet & service account staging menunggu pemilik | BLOCKED |
| X-CI-PAGES | CI dan GitHub Pages | PASS | N/A | N/A | N/A | N/A | BLOCKED | BLOCKED | .github/workflows/ci.yml, deploy-pages.yml (SHA penuh, PAGES_DEPLOY_ENABLED gate); build:pages + subpath `/pahamin/` lulus lokal; BLOCKED_EXTERNAL: workflow GitHub, verifikasi SHA upstream, dan situs publik belum pernah jalan | BLOCKED |
| X-PERF | Performa dan ukuran bundle | PASS | PASS | N/A | N/A | N/A | PASS | PASS | scripts/check-bundle.mjs: 118,9 dari 250 KiB gzip; 40 modul lazy-loaded (≤ 15,7 kB gzip/chunk); catatan: LCP/INP lapangan belum diukur; REVIEW.md (RV-W6-010) | PASS |
| X-SEC | Keamanan dan privasi | PASS | PASS | PASS | N/A | N/A | PASS | PASS | check:secrets (0 temuan); check:signatures (197/197); .gitignore `.env.*`; meta CSP di index.html (RV-W6-006); ALLOW_TEST_AUTH fail-closed (RV-W6-007); sesi di memori saja; catatan keterbatasan `frame-ancestors` & origin bersama Pages terdokumentasi di REVIEW.md | PASS |
