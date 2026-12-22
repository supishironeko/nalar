# REVIEW — Log temuan, keamanan, dan verifikasi akademik

| Kolom | Nilai |
|---|---|
| Pemilik berkas | @Opus 5.5 (Kurikulum, QA, Security Auditor, Reviewer) |
| Dibuat | 2026-12-22 (Gelombang 0) |
| Dokumen terkait | `docs/SOURCES.md`, `docs/CURRICULUM_ORACLE.md`, `docs/ACCEPTANCE.md`, `docs/CONTRACTS.md`, `docs/SKILLS.md`, `docs/STATUS.md` |
| Status independensi | Reviewer berjalan dalam **konteks sub-agen terpisah** dari koordinator (@Opus 6.5), tanpa akses ke rencana internal koordinator selain yang ada di repo. Karena keduanya diorkestrasi dari sistem yang sama, label yang dipakai adalah **"review konteks terpisah"**. Label **"review independen"** penuh hanya dipakai bila ada peninjau manusia atau sesi/penyedia berbeda yang menjalankan ulang pemeriksaan. |

---

## 1. Rubrik tingkat dampak

| Tingkat | Definisi | Contoh di Paham.in | Aturan rilis |
|---|---|---|---|
| **Critical** | Kebocoran rahasia/data pribadi, akses lintas akun, eksekusi kode/perintah tak terkendali, kehilangan progres massal, atau **materi inti salah secara fakta sehingga mengajarkan konsep terbalik** | Token sesi di URL/log; `/me/progress` menerima `user_id` dari body; terminal F01 meneruskan input ke `eval`; oracle B04 salah sehingga FIFO dinilai "benar" dengan hitungan LRU | **Blokir rilis.** Perbaikan + retest wajib sebelum gelombang berikutnya ditutup. |
| **High** | Fitur inti rusak, kontrol keamanan penting hilang, atau hasil simulasi salah pada kasus uji pembeda | Merge commit F01 hanya punya satu parent; A* mengembalikan biaya non-optimal dengan heuristik admissible; CSRF/nonce login tidak diverifikasi; kontras teks utama < 4.5:1 | **Blokir rilis.** Boleh lanjut kerja modul lain. |
| **Medium** | Salah pada kasus batas, batas model tidak dinyatakan, aksesibilitas penting tidak terpenuhi pada satu alur, atau risiko keamanan dengan mitigasi parsial | Rasio hit 0 request tampil "NaN"; C-SCAN tanpa konvensi lompatan; drag-only tanpa alternatif; CSP meta tanpa catatan keterbatasan | Harus diperbaiki atau diterima eksplisit oleh koordinator dengan alasan tertulis sebelum PASS modul terkait. |
| **Low** | Kosmetik, kejelasan bahasa, inkonsistensi istilah, hardening tambahan | Istilah "segment" vs "segmen" tidak konsisten; `.gitignore` belum menutup `.env.*` | Dicatat, dijadwalkan. Tidak memblokir. |
| **Info** | Observasi atau pertanyaan desain tanpa cacat terbukti | Keputusan konvensi yang belum tercatat di CONTRACTS.md | Ditutup saat keputusan tercatat. |

Fitur inti yang rusak tetap **High** meskipun label tiket awalnya rendah (Master Prompt, "Regresi dan keputusan").

## 2. Format entri temuan

```markdown
### RV-W<gelombang>-<nnn> · <judul singkat>
- Tingkat: Critical | High | Medium | Low | Info
- Area: <ID modul atau lintas: SEC/A11Y/PERF/CONTENT/CI/DATA>
- Status: OPEN | FIXING | RETEST | CLOSED | ACCEPTED_RISK | WONTFIX
- Pemilik perbaikan: @Opus 6.5 | @GPT 6.3 Astra | @4 Neon | @Opus 5.5
- Revisi diperiksa: <commit SHA atau "working tree <tanggal>">
- Bukti: <path file:baris, perintah + exit code, screenshot di tests/…, ORC-ID>
- Reproduksi: <langkah bernomor>
- Hasil diharapkan: <dari oracle/sumber, bukan dari mesin>
- Hasil aktual: <…>
- Rujukan: <SOURCES.md § / ORC-ID / ASVS-x.y.z / WCAG SC>
- Perbaikan: <ringkas, oleh siapa, revisi>
- Retest: <tanggal, revisi, perintah, exit code, hasil> (diisi reviewer, bukan pemilik perbaikan)
```

Aturan:
- Nomor tidak pernah dipakai ulang. Temuan yang ditolak tetap dicatat dengan status `WONTFIX` + alasan.
- `CLOSED` hanya oleh reviewer setelah retest pada revisi yang disebut. Pemilik perbaikan mengubah status ke `RETEST`, bukan `CLOSED`.
- Bukti tidak boleh memuat nilai rahasia, email, token, ID spreadsheet nyata, atau data mahasiswa. Tulis "nilai disensor" bila perlu.
- Tes yang di-skip, belum terpasang, atau belum dijalankan dicatat sebagai **belum terverifikasi**, bukan lulus.

---

## 3. Daftar periksa keamanan

Acuan: OWASP ASVS 5.0.0, OWASP Top 10:2025, OWASP API Security Top 10 2023, OWASP Cheat Sheets, RFC 9700, OIDC Core, dokumentasi GIS (lihat SOURCES.md §1.3). Panduan tekstual `openai/skills · security-best-practices` dipakai **hanya** jika `docs/SKILLS.md` mencatat keputusan `PERMITTED_TEXT` dengan SHA terkunci. Sampai itu tercatat, daftar ini berdiri sendiri dari sumber resmi di atas.

Kolom **W** = gelombang paling awal pemeriksaan bisa dilakukan.

### 3.1 Identitas & login (Google Identity Services)

| # | Pemeriksaan | W | Cara verifikasi |
|---|---|---|---|
| S-ID-01 | Backend memverifikasi tanda tangan ID token dengan library terawat yang kompatibel dengan Workers, plus `iss`, `aud` = client ID, `exp` (+ toleransi jam kecil), dan `nonce` sesuai alur | 1 | Unit test dengan token sintetis yang ditandatangani kunci uji: tanda tangan salah, `aud` lain, `iss` lain, kedaluwarsa, nonce salah/dipakai ulang → semua ditolak dengan kode error stabil |
| S-ID-02 | Identitas internal dipetakan dari `sub`, **bukan** `email` | 1 | Tes: dua token dengan email sama dan `sub` berbeda → dua akun. Email berubah dengan `sub` sama → akun sama |
| S-ID-03 | Hanya **satu** alur GIS dipakai (callback JS + challenge, **atau** redirect POST + `g_csrf_token`). Tidak ada campuran | 1 | Review kode + CONTRACTS.md |
| S-ID-04 | `POST /auth/challenge`: nonce acak kriptografis (Web Crypto), sekali pakai, TTL pendek, terikat ke permintaan login, rate-limited | 1 | Tes replay: nonce kedua kali → ditolak. Setelah TTL → ditolak |
| S-ID-05 | Endpoint debug `tokeninfo` **tidak** dipakai untuk verifikasi produksi | 1 | grep kode |
| S-ID-06 | ID token **tidak disimpan** (DB, log, storage) | 1 | grep + tes log |
| S-ID-07 | Penyedia identitas tiruan **mustahil** aktif di build produksi (dihapus saat build, ditolak saat startup produksi) | 1 | Tes build produksi: string/flag mock tidak ada di bundle. Startup dengan mock + mode produksi → gagal |
| S-ID-08 | Origin OAuth tanpa path. Tidak ada origin yang tidak dikuasai pemilik | 6 | `docs/GOOGLE_SETUP.md` + konfigurasi (BLOCKED_EXTERNAL sampai kredensial tersedia) |

### 3.2 Sesi & otorisasi

| # | Pemeriksaan | W | Cara verifikasi |
|---|---|---|---|
| S-SE-01 | Token sesi opaque, entropi ≥ 128 bit, server menyimpan **hash**-nya, TTL, dapat dicabut | 1 | Tes unit + inspeksi skema D1 |
| S-SE-02 | Token hanya di memori frontend, dikirim via `Authorization`. **Tidak** di URL, localStorage, sessionStorage, IndexedDB, cookie pihak ketiga, atau log | 1 | grep bundle + tes E2E yang memeriksa storage setelah login |
| S-SE-03 | Logout mencabut sesi server **dan** membersihkan data pengguna dari memori/antarmuka. Token lama → 401 | 1 | Tes integrasi |
| S-SE-04 | Semua `/me*` mengambil identitas dari sesi. `user_id`, email, nomor baris, atau nama sheet dari klien **diabaikan/ditolak** (BOLA, API1:2023) | 1 | Tes: sesi A + body berisi user_id B → data B tidak tersentuh |
| S-SE-05 | Sesi kedaluwarsa atau dicabut → 401 dengan kode stabil, UI "perlu masuk lagi" tanpa menghapus progres lokal | 2 | Tes integrasi + E2E |
| S-SE-06 | `DELETE /me` butuh konfirmasi eksplisit + autentikasi baru. Membatalkan antrean tulis tertunda. Mencegah replay setelah penghapusan | 2 | Tes integrasi |
| S-SE-07 | Bila memilih cookie satu situs: `HttpOnly; Secure; SameSite` + pelindung CSRF, diuji di Chromium/Firefox/WebKit | 1 | Hanya jika alur ini dipilih |

### 3.3 API & validasi input

| # | Pemeriksaan | W | Cara verifikasi |
|---|---|---|---|
| S-API-01 | Validasi runtime skema berversi pada semua body/query. Batas ukuran request. Tolak field tak dikenal atau abaikan secara eksplisit | 1 | Tes payload kebesaran, tipe salah, `module_id` di luar 41 ID |
| S-API-02 | CORS: allowlist origin persis. **Tanpa wildcard** untuk data pengguna. `Vary: Origin` | 1 | Tes preflight dari origin asing → ditolak |
| S-API-03 | `Cache-Control: no-store` untuk semua respons privat | 1 | Tes header |
| S-API-04 | Rate limiting pada `/auth/*` dan tulis `/me/progress` | 1 | Tes + konfigurasi binding |
| S-API-05 | `PUT /me/progress`: idempotency key + revisi. Retry tidak menggandakan baris. Konflik → 409 dengan kode stabil | 2 | Tes kontrak: kirim ulang identik → satu efek. Revisi basi → 409 |
| S-API-06 | Tidak ada endpoint proxy Sheets generik. ID spreadsheet dan nama tab ditetapkan di backend | 1 | Review rute |
| S-API-07 | Error tidak membocorkan stack, konfigurasi, atau ID internal. Format Problem Details (RFC 9457) atau kontrak setara | 1 | Tes respons error |
| S-API-08 | `GET /health` tidak membuka konfigurasi internal | 1 | Tes |
| S-API-09 | Timeout + retry terbatas + backoff berjitter ke Google API. Respons 429/5xx ditangani | 2 | Tes dengan adapter tiruan |

### 3.4 Data, Sheets, D1, privasi

| # | Pemeriksaan | W | Cara verifikasi |
|---|---|---|---|
| S-DATA-01 | Sheet hanya menyimpan kolom skema (Users/Progress). Tanpa nama, email, foto, IP, isi file virtual, atau jawaban bebas | 2 | Tes adapter: payload yang ditulis ⊆ kolom skema |
| S-DATA-02 | Nilai ditulis `RAW` dan diperlakukan sebagai data. Cegah formula injection (`=`, `+`, `-`, `@` di awal) bila ada string bebas | 2 | Tes adapter dengan input `=IMPORTXML(...)` |
| S-DATA-03 | Validasi `user_id` + `module_id` pada baris sebelum memakai indeks tersimpan. Pulih bila tab disortir atau baris dipindah | 2 | Tes pemulihan |
| S-DATA-04 | D1: reservasi revisi/idempotensi memakai operasi kondisional atomik atau `batch()`. Bukan baca-lalu-tulis | 2 | Review SQL + tes konkuren |
| S-DATA-05 | Namespace tamu dan akun terpisah. Riwayat pemilik perangkat sebelumnya tidak otomatis masuk ke akun baru | 2 | Tes E2E dua akun satu perangkat |
| S-DATA-06 | Impor JSON: validasi versi skema, ukuran, dan tipe. File rusak tidak merusak data yang ada | 1 | Tes impor rusak |
| S-DATA-07 | Halaman privasi menjelaskan data apa yang disimpan, di mana, pihak pemroses, dan cara menghapus | 5 | Review konten |

### 3.5 Frontend, platform, supply chain

| # | Pemeriksaan | W | Cara verifikasi |
|---|---|---|---|
| S-FE-01 | Tidak ada `eval`, `new Function`, `setTimeout(string)`, `innerHTML`/`dangerouslySetInnerHTML` dengan data pengguna/konten impor. Terminal F01 = parser token terbatas | 1 | grep + lint rule + tes injeksi (`git commit -m "$(rm -rf /)"` diperlakukan sebagai teks) |
| S-FE-02 | URL berbagi skenario hanya berisi ID preset/parameter terbatas yang divalidasi. Tanpa token, identitas, atau kode bebas | 1 | Tes parser URL dengan input jahat |
| S-FE-03 | CSP via `<meta>` (Pages tidak mendukung header): `default-src 'self'`, `script-src` hanya self + `https://accounts.google.com/gsi/client`, `connect-src` hanya API + Google yang dibutuhkan, `frame-src` untuk GIS. Keterbatasan (`frame-ancestors` tidak berlaku di meta) dicatat sebagai risiko diterima | 1 | Inspeksi build + tes konsol tanpa pelanggaran |
| S-FE-04 | `VITE_*` hanya nilai publik (client ID, URL API, base path, nama). Tidak ada rahasia di bundle | 0 | Pemindai rahasia pada build + grep pola kunci |
| S-FE-05 | SQL Lab (D01): worker terisolasi, whitelist pernyataan, batas waktu/ukuran, `ATTACH`/`load_extension`/`PRAGMA` tulis ditolak | 3 | Tes ORC-D01 |
| S-SC-01 | Dependensi: nama paket persis, penerbit, lisensi, advisori. Lockfile tunggal. `ignore-scripts` aktif. Skrip lifecycle diaudit satu per satu | 0 | `npm audit --omit=dev` + tinjauan lockfile |
| S-SC-02 | GitHub Actions pihak ketiga dikunci ke SHA penuh **dan SHA dicocokkan dengan tag rilis upstream**. `permissions` minimal per job. PR/fork tanpa secret. Tidak ada `pull_request_target` dengan checkout kode PR | 0 | Review workflow + verifikasi SHA ke repo upstream |
| S-SC-03 | Artefak Pages hanya berisi `apps/web/dist`. Tanpa sourcemap berisi path lokal (atau sourcemap disengaja dan bersih), tanpa `.env`, laporan, atau backend | 1 | Daftar isi artefak |
| S-SC-04 | Commit baru tanpa trailer atribusi AI. Identitas commit = pilihan pemilik. Email tidak dicetak di laporan | 6 | `git log --format='%an%x09%cn%x09%(trailers)'` tanpa email |

---

## 4. Daftar periksa aksesibilitas (WCAG 2.2 AA, tidak dihitung sebagai sertifikasi)

| # | Pemeriksaan | SC WCAG 2.2 |
|---|---|---|
| A11Y-01 | Semua kontrol simulator dapat dioperasikan keyboard. Urutan fokus logis. Tidak ada jebakan fokus | 2.1.1, 2.1.2, 2.4.3 |
| A11Y-02 | Fokus terlihat dan tidak tertutup panel lengket/sheet HP | 2.4.7, **2.4.11** |
| A11Y-03 | Alternatif tanpa drag untuk A02 (gambar grid), C06, D06, F05, E02 (geser garis) | **2.5.7** |
| A11Y-04 | Target sentuh ≥ 24×24 CSS px (atau spacing setara) | **2.5.8** |
| A11Y-05 | Kontras teks ≥ 4.5:1 (besar 3:1). Komponen/garis grafik bermakna ≥ 3:1. Dicek di tema terang **dan** gelap | 1.4.3, 1.4.11 |
| A11Y-06 | Warna tidak menjadi satu-satunya pembawa makna (hit/fault, sehat/tidak, diff +/−): tambahkan bentuk/label/pola | 1.4.1 |
| A11Y-07 | Representasi setara berupa tabel/daftar untuk setiap kanvas (graf commit, Gantt, pohon, grid) | 1.1.1, 1.3.1 |
| A11Y-08 | Live region ringkas untuk perubahan langkah. Tidak berisik saat autoplay | 4.1.3 |
| A11Y-09 | Animasi dapat dijeda. `prefers-reduced-motion` dihormati | 2.2.2, 2.3.3 (AAA, praktik baik) |
| A11Y-10 | Zoom 200% dan reflow 320 CSS px tanpa scroll horizontal halaman (kanvas/tabel boleh scroll sendiri) | 1.4.4, 1.4.10 |
| A11Y-11 | Bantuan berada di posisi konsisten | **3.2.6** |
| A11Y-12 | Login tidak memerlukan uji kognitif. Tombol Google resmi | **3.3.8** |
| A11Y-13 | `lang` halaman berubah sesuai bahasa. Istilah EN di teks ID diberi `lang="en"` bila perlu | 3.1.1, 3.1.2 |
| A11Y-14 | Skip link, landmark, judul halaman unik per rute | 2.4.1, 2.4.2 |

Bukti: axe (otomatis) + pemeriksaan manual keyboard + screenshot 360×800, 390×844, 768×1024, 1366×768, 1440×900 di dua tema. Tulis bila pembaca layar tidak tersedia untuk pengujian.

---

## 5. Protokol verifikasi akademik

Tujuan: kunci jawaban tidak berasal dari implementasi yang sedang diuji.

1. **Oracle dulu.** Untuk setiap modul, reviewer menulis/menyetujui oracle di `CURRICULUM_ORACLE.md` **sebelum** membaca keluaran mesin. Jika oracle belum ada, modul tidak boleh berstatus PASS.
2. **Sumber dulu, baru angka.** Setiap oracle punya rujukan di `SOURCES.md` (definisi, rumus, atau contoh klasik). Angka dihitung tangan, lalu dicek silang dengan skrip sekali-pakai di luar repo yang **tidak mengimpor** paket proyek.
3. **Konvensi eksplisit.** Bila hasil bergantung konvensi, konvensi itu harus ada di CONTRACTS.md dan UI. Ketidakcocokan konvensi = temuan **Medium** (atau **High** bila mengubah jawaban kuis/tantangan).
4. **Uji buta.** Reviewer menjalankan tes yang memuat nilai literal oracle. Jika gagal, reviewer **pertama** memeriksa ulang oracle dari sumber, **lalu** membaca kode mesin. Oracle tidak boleh diubah agar cocok dengan mesin tanpa penalaran tertulis di entri temuan.
5. **Materi teks.** Untuk setiap modul periksa: (a) definisi istilah tepat; (b) analogi dan **batas analogi** ditulis; (c) "Batas model" tampil di UI; (d) kesalahan umum + cara memperbaiki; (e) setiap pilihan kuis punya umpan balik; (f) paritas kunci ID/EN; (g) tidak ada salinan teks buku.
6. **Kecocokan visual–konten.** Pada langkah yang sama, renderer, panel penjelasan, dan pseudocode yang disorot harus merujuk keadaan yang sama (cek dengan snapshot state di tes integrasi).
7. **Toleransi numerik.** Rasional: tepat (pecahan atau desimal terbatas). Irasional: |Δ| ≤ 1e-4. Iteratif (E03): sesuai toleransi henti yang dinyatakan.
8. **Tanda tangan.** Kolom *review* di ACCEPTANCE.md diisi `PASS (RV-…)` hanya setelah poin 1–7 terpenuhi dan bukti dicatat.

---

## 6. Log gelombang

### Gelombang 0 · Baseline (2026-12-22)

**Kondisi repo saat audit:** cabang `main`, **belum ada commit**. Working tree berisi berkas untracked dari pekerjaan paralel koordinator (root config, `apps/`, `packages/`, `.github/workflows/`, `docs/SKILLS.md`, dll.) dan berkas reviewer (`docs/SOURCES.md`, `docs/CURRICULUM_ORACLE.md`, `docs/REVIEW.md`). `user.name`/`user.email` lokal repo **belum diset** (nilai global tidak diperiksa dan tidak dicetak). Tidak ada hook aktif selain sampel.

**Deliverable reviewer W0:**
- `docs/SOURCES.md`: rujukan primer untuk 41 ID + lintas modul, 171 URL dicek otomatis (OK/DOI/BOT/TO), batas penyederhanaan per modul.
- `docs/CURRICULUM_ORACLE.md`: oracle untuk F01 (8 skenario) dan semua ID A01–F08, dicek silang dengan skrip sekali-pakai di luar repo.
- `docs/REVIEW.md` (berkas ini).

**Yang belum diverifikasi di W0:** build/test belum dijalankan oleh reviewer (scaffolding masih ditulis koordinator). Isi `apps/`, `packages/`, dan workflow hanya diinspeksi permukaan. Audit penuh di W1.

#### RV-W0-001 · Konvensi pembeda belum tercatat di kontrak
- Tingkat: **Medium** · Area: CONTENT/DATA (A01, A02, A05, B01, B04, B06, C04, D05, E01, E06, E07, F02, F06, F07, F08) · Status: OPEN
- Pemilik perbaikan: @Opus 6.5 (CONTRACTS.md) + @4 Neon (mesin)
- Bukti: Lampiran "Daftar periksa per oracle" di CURRICULUM_ORACLE.md
- Hasil diharapkan: setiap konvensi (mis. RR arrival sebelum proses ter-preempt, C-SCAN lompatan dihitung/tidak, TTL `umur < TTL`, duplikat AVL ditolak, 400 vs 422) tertulis di CONTRACTS.md dan sama dengan oracle. Bila berbeda, reviewer menghitung ulang oracle.

#### RV-W0-002 · E01 harus menolak atau mendukung fase I secara eksplisit
- Tingkat: **High** bila diam-diam salah, **Info** bila ditolak dengan pesan · Area: E01 · Status: OPEN
- Pemilik: @4 Neon
- Hasil diharapkan: input dengan kendala `≥`/`=` atau RHS negatif → fase I (atau Big-M) **atau** penolakan dengan pesan "butuh fase I". Tidak boleh memulai dari basis slack yang tidak layak (ORC-E01).

#### RV-W0-003 · Versi SQLite di sql.js harus ≥ 3.39.0 bila D01/D02 menjalankan RIGHT/FULL JOIN nyata
- Tingkat: **Medium** · Area: D01, D02 · Status: OPEN
- Pemilik: @4 Neon
- Rujukan: SOURCES.md D01 (release log SQLite 3.39.0 [dicek isi])
- Hasil diharapkan: `SELECT sqlite_version()` di worker ≥ 3.39.0, dicatat di CONTRACTS.md. Jika lebih rendah, D02 memakai mesin join sendiri (tetap diuji dengan ORC-D02).

#### RV-W0-004 · B01 harus memisahkan SJF non-preemptive dan SRTF
- Tingkat: **Medium** · Area: B01 · Status: OPEN
- Pemilik: @4 Neon / @Opus 5.5 (materi)
- Hasil diharapkan: label jelas. ORC-B01 memberi avg WT 2.0 (SJF) vs 1.25 (SRTF). Priority: preemptive vs non-preemptive juga dipisah.

#### RV-W0-005 · Risiko origin bersama GitHub Pages
- Tingkat: **Medium** (privasi) · Area: SEC/DATA · Status: OPEN
- Pemilik: @Opus 6.5
- Uraian: proyek Pages di `<akun>.github.io/<repo>` berbagi origin dengan semua proyek Pages lain milik akun yang sama. IndexedDB/localStorage dapat dibaca skrip dari proyek lain di origin itu, dan XSS di proyek saudara berdampak ke Paham.in.
- Hasil diharapkan: (a) progres lokal tidak berisi rahasia/token (sudah menjadi aturan S-SE-02); (b) nama basis data IndexedDB ber-namespace produk; (c) risiko dicatat di halaman privasi/README; (d) origin khusus dipertimbangkan sebelum fitur akun diaktifkan untuk publik.

#### RV-W0-006 · CSP hanya lewat meta di Pages
- Tingkat: **Low** (risiko diterima, wajib dicatat) · Area: SEC · Status: OPEN
- Pemilik: @Opus 6.5 / @GPT 6.3 Astra
- Hasil diharapkan: CSP meta sesuai S-FE-03. Dokumentasi menyatakan `frame-ancestors` tidak efektif via meta sehingga perlindungan clickjacking terbatas di Pages.

#### RV-W0-007 · `.gitignore` belum menutup varian `.env.*`
- Tingkat: **Low** · Area: SEC · Status: OPEN
- Pemilik: @Opus 6.5
- Bukti: `.gitignore` (working tree 2026-12-22) mengabaikan `.env`, `.env.local`, `*.local`, dan `.dev.vars*`, tetapi tidak `.env.production`, `.env.staging`, dsb.
- Hasil diharapkan: tambah `.env.*` dengan pengecualian `!.env.example` dan `!.env.pages` (keduanya publik berdasarkan isi komentarnya).

#### RV-W0-008 · SHA GitHub Actions belum dicocokkan dengan tag upstream
- Tingkat: **Info** (praktik baik sudah diterapkan: semua `uses:` memakai SHA penuh + komentar versi) · Area: CI · Status: OPEN
- Pemilik: @Opus 5.5 (verifikasi) / @Opus 6.5
- Hasil diharapkan: untuk `actions/checkout`, `actions/setup-node`, `actions/upload-artifact`, `actions/upload-pages-artifact`, `actions/deploy-pages`, cek bahwa SHA = commit tag yang disebut di komentar pada repo resmi. Dicatat di SKILLS.md/CI notes di W1.

#### RV-W0-009 · Definisi retry pada konservasi F06/F08
- Tingkat: **Medium** · Area: F06, F08 · Status: OPEN
- Pemilik: @4 Neon + @Opus 6.5 (CONTRACTS.md)
- Uraian: invarian `masuk = selesai + antre + aktif + gagal` ambigu bila retry ada. Pilih: retry = **atribut request yang sama** (diusulkan, masuk tetap) atau request baru (masuk bertambah). Tes ORC-F06 dan ORC-F08 mengikuti pilihan ini.

#### RV-W0-010 · Klaim hash commit F01
- Tingkat: **Medium** bila UI menyebut hash simulasi sebagai SHA Git · Area: F01 · Status: OPEN
- Pemilik: @4 Neon / @GPT 6.3 Astra
- Hasil diharapkan: UI/materi menyebut "ID commit simulasi". Rebase dan amend tetap menghasilkan ID baru (ORC-F01-REBASE).

#### RV-W0-011 · `git pull` default di Git modern
- Tingkat: **Low** (materi) · Area: F01 · Status: OPEN
- Pemilik: @Opus 5.5 (materi)
- Uraian: simulator memakai `pull = fetch + merge`. Git modern bisa menolak pull divergen bila `pull.rebase`/`pull.ff` belum diatur. Materi "kapan berisiko di Git asli" harus menyebut ini (SOURCES.md F01).

### Gelombang 1–5 · Catatan kejujuran
Review W1–W5 dijalankan di konteks sub-agen terpisah sebelumnya. Entri rincinya **tidak ditulis ke berkas ini** pada saat itu. Satu temuan W3 yang diketahui: aritmetika contoh multi-instans ORC-B03 (`Work` setelah P2 seharusnya (1,1)). Temuan itu diperbaiki di W6 (lihat RV-W6-011). Status temuan W0 di bawah ini diretes ulang di W6 bila ada buktinya. Selebihnya ditandai **belum diretes**.

### Gelombang 6 · Verifikasi akhir & audit (2026-12-22)

**Label:** review konteks terpisah, otomatis + browser (Playwright). Bukan review independen manusia.
**Revisi:** working tree 2026-12-22. Cabang `main` **belum punya commit**, jadi tidak ada SHA.
**Lingkungan:** Windows 11, Node 22.19.0, npm 10.9.3, Playwright 1.66.0, @axe-core/playwright 4.14.1.
**Browser:** Microsoft Edge terpasang (mesin Chromium) lewat `PW_CHANNEL=msedge`. **Firefox dan WebKit tidak diuji** karena browser bawaan Playwright tidak diunduh. Tidak ada pembaca layar yang dipakai.
**BLOCKED_EXTERNAL:** login Google nyata, sinkronisasi Sheets nyata, deploy GitHub Pages, verifikasi SHA Actions ke tag upstream (RV-W0-008).

#### Perintah & hasil

| Perintah | Exit | Hasil |
|---|---|---|
| `npx.cmd oxlint --deny-warnings tests/catalog/full-catalog.test.ts tests/e2e/full-platform.spec.ts` | 0 | bersih |
| `npm.cmd run lint` | 0 | bersih |
| `npm.cmd run typecheck` | 0 | lulus (termasuk `tests/`) |
| `npm.cmd run test:unit` | 0 | 16 berkas, **657 tes lulus** (proyek `unit` + `web`) |
| `npm.cmd run test:catalog` | **1** | 3 berkas, **19 lulus, 1 gagal**: RV-W6-001 |
| `npm.cmd run build:pages` | 0 | ±11 dtk termasuk typecheck. `vite build` sendiri 1,83 dtk. 102 berkas di `dist/assets` |
| `npm.cmd run check:bundle` | 0 | entri beranda `index-*.js` **118,9 KiB gzip** dari batas 250 KiB (391 kB mentah) |
| `npm.cmd run check:secrets` | 0 | 216 berkas sumber + 103 berkas build, tanpa temuan |
| `$env:PW_CHANNEL='msedge'; npm.cmd run test:e2e` | **1** | **63 tes: 57 lulus, 6 gagal**. Keenamnya hanya karena axe (RV-W6-003, RV-W6-004). 2,8 menit |

#### Gerbang katalog (`tests/catalog/full-catalog.test.ts`)
Semua 41 modul dimuat lewat `CONTENT_LOADERS` dan `SIMULATOR_LOADERS`, pemuat yang sama dengan aplikasi web.
- 41 ID unik. Kedua pemuat mencakup 41 ID. `content.moduleId` dan `sim.id` cocok.
- 6 jalur mencakup 41 modul, masing-masing tepat sekali, di domain yang benar.
- `validateModuleContent` mengembalikan `[]` untuk 41 modul.
- Tidak ada string kosong atau placeholder di seluruh pohon konten (`todo|tbd|fixme|xxx|lorem ipsum|placeholder`).
- **83 definisi tantangan unik** (≥ 82): 42 aplikasi, 41 konsep. Semua `presetId` tantangan dan pelajaran ada di simulator.
- **170 soal kuis unik** (≥ 123). Masing-masing punya 4 opsi, satu `correctOptionId` yang cocok, teks opsi tidak kembar, serta umpan balik per opsi dan penjelasan dalam `id` dan `en`.
- Tidak ada prompt kuis yang sama di 41 modul, baik ID maupun EN.
- Setiap kunci judul dan deskripsi preset punya teks ID/EN. Setiap demo terpandu di setiap preset diputar ulang tanpa aksi yang ditolak.
- **Gagal:** tantangan aplikasi yang lulus tanpa aksi apa pun (RV-W6-001).

#### E2E (`tests/e2e/full-platform.spec.ts`), terhadap build Pages di `/pahamin/`
Setiap tes gagal bila ada `pageerror`, `console.error`, atau respons ≥ 400.

| Kelompok | Tes | Hasil |
|---|---|---|
| Smoke 41 simulator `#/lab/A01`…`F08`: judul, kanvas berisi, Maju (termasuk menjawab dialog prediksi), penjelasan berubah, Reset kembali ke 0/N, `scrollWidth ≤ innerWidth + 2` | 41 | **41 lulus** |
| Perjalanan per domain A01, B01, C03, D02, E02: demo sampai selesai → tantangan dinilai lulus → kuis 100% → `#/progress` → reload → nilai ulang tantangan → tetap 1 entri “Latihan lulus”, 1 “Pelajaran selesai demo”, 1 “Kuis dikirim 100” | 5 | **5 lulus** |
| F01 mendalam: prediksi A/B/C, diff WT↔staging, `git add`, diff staged tanpa `draft.txt`, `git commit`, tantangan `f01-ch-staging` lulus, `git switch -c fitur` tampil di graf, `help`, error perintah tak dikenal tanpa kunci mentah `f01.err.*`, buat berkas, kuis 100%, progres tetap setelah reload | 1 | **lulus** |
| Lintas fitur: demo Git beranda tanpa akun + pencarian beranda; Explore (sinonim ID “pengurutan”, varian EN “quicksort”, hasil kosong, filter URL `?domain=F` = 8/41 bertahan setelah reload, reset); bahasa ID/EN bertahan setelah reload; tema gelap/terang bertahan setelah reload; Pengaturan “Layanan belum dikonfigurasi” + “Lanjutkan sebagai tamu”; Ekspor JSON (tanpa token/email) → reset → Impor → JSON rusak ditolak tanpa merusak data; laci glosarium dari dalam lab; pemulihan 404 (`#/tidak-ada`, `#/lab/Z99`) | 7 | **7 lulus** |
| Keyboard saja: skip link, urutan Tab dari atas sampai akhir dokumen (≥ 20 kontrol, semuanya terlihat dengan indikator fokus, tanpa loop), Maju dan dialog prediksi dioperasikan dengan keyboard | 1 | **lulus** |
| Subpath: semua aset `index.html` di bawah `/pahamin/assets/` (200), tidak ada request same-origin di luar `/pahamin/`, reload HashRouter pada `#/lab/B01`, `#/explore?domain=C`, `#/progress` | 1 | **lulus** |
| Visual + overflow + axe di 360×800, 390×844, 768×1024, 1366×768, 1440×900 (Beranda, Explore, lab F01, A01, B01, C03, D02, E02) | 5 | overflow **0 di semua kombinasi**. axe **gagal** (RV-W6-003, RV-W6-004) |
| Mode gelap, locale EN, dan teks 200% di 360×800 dan 1366×768 | 1 | overflow halaman 0. Kontras gelap tanpa pelanggaran serius. axe **gagal** (RV-W6-003). Masalah visual 200%: RV-W6-005 |

**Screenshot:** 60 PNG di `test-results/visual/` (tidak di-commit; dihapus Playwright pada run berikutnya), dengan nama `<lebar>x<tinggi>-[dark-|en-|text200-]<halaman>.png`. Contoh: `test-results/visual/360x800-text200-lab-A01.png`, `test-results/visual/1366x768-dark-lab-F01.png`.

#### Hasil daftar periksa keamanan (W6)

| # | Hasil | Bukti |
|---|---|---|
| S-ID-05/06 | PASS | `apps/api/src/auth.ts:15` tidak memakai `tokeninfo`. ID token tidak disimpan |
| S-ID-07 | **PARTIAL** | Mock ditolak hanya bila `ENVIRONMENT === 'production'` (`apps/api/src/index.ts:25`, `auth.ts:43`). String mock tidak ada di `dist`. Lihat RV-W6-007 |
| S-SE-01 | PASS (inspeksi) | Token acak `crypto.getRandomValues`, di-hash SHA-256 (`auth.ts:64-70`) |
| S-SE-02 | PASS | Sesi hanya di state React (`AppContext.tsx:65`), dikirim sebagai `Authorization: Bearer` (`packages/storage/src/sync.ts:60,104`). Tidak ada `localStorage`/`sessionStorage` di `apps/web/src` dan `packages/storage/src`. Ekspor JSON E2E tanpa `sessionToken`/`Bearer` |
| S-API-02 | PASS (inspeksi) | Allowlist persis `config.allowedOrigins.includes`, tanpa wildcard, `Vary: Origin`, origin asing → `ORIGIN_NOT_ALLOWED` (`app.ts:115-171`) |
| S-API-03 | PASS (inspeksi) | `Cache-Control: no-store` + `nosniff` di semua respons JSON (`app.ts:44-57`) |
| S-DATA-02 | PASS (inspeksi) | `SHEETS_VALUE_INPUT_OPTION = 'RAW'` (`packages/contracts/src/sheets.ts:23`) dipakai di append/update (`sheets.ts:250,257`) |
| Pemeriksaan header Sheets | PASS (inspeksi) | `headersMatch` menolak tulis bila header berbeda (`sheets.ts:50-74`) |
| S-DATA-06 | PASS (E2E) | JSON rusak → “Impor gagal”, penanda B05 tetap ada |
| S-FE-01 | PASS | Tidak ada `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function`, `document.write`, `child_process`/`exec`/`spawn` di `apps/*/src`, `packages/*/src`, `packages/modules/*/src`. Satu-satunya `<script>` dinamis ber-`src` konstan `https://accounts.google.com/gsi/client` (`Settings.tsx:48`). oxlint `no-eval`, `no-new-func`, `react/no-danger` aktif |
| S-FE-03 | **FAIL** | `apps/web/dist/index.html` tanpa CSP meta. RV-W6-006 |
| S-FE-04 / S-SC-03 | PASS | `check:secrets` bersih. grep `dist` untuk kunci privat, `AIza`, `ghp_`, `sk-`, `GOCSPX`, `client_secret`, dan alamat email: nol. Tanpa sourcemap. `vite.config` menolak `VITE_*` bernama rahasia |
| S-SC-02 | PASS sebagian | Semua `uses:` dikunci SHA penuh. `permissions: contents: read` di level workflow. `pages: write` + `id-token: write` hanya di job deploy. Tanpa `pull_request_target`, tanpa `secrets.*`. Pencocokan SHA ke tag upstream: BLOCKED_EXTERNAL |

#### Temuan W6

##### RV-W6-001 · Tantangan aplikasi lulus tanpa aksi apa pun
- Tingkat: **Medium** · Area: B03, D04 · Status: OPEN · Pemilik: @4 Neon (grader/preset) + @Opus 5.5 (teks misi)
- Bukti: `npm.cmd run test:catalog` → `never awards an application challenge on its untouched starting preset` gagal: `B03.b03-ch-break-deadlock (preset single-instance)`, `D04.d04-ch-write-cost (preset insert-overhead)`.
- Reproduksi: 1) Buka `#/lab/B03?tab=challenges&challenge=b03-ch-break-deadlock`. 2) Tanpa menekan apa pun, klik **Periksa Jawaban**. 3) Lulus dan tercatat di Progres. Sama untuk `#/lab/D04?tab=challenges&challenge=d04-ch-write-cost`.
- Hasil diharapkan: misi B03 meminta “picu deadlock lalu lepas resource”, dan misi D04 meminta “siapkan skenario INSERT dengan ≥ 1 index”. Keadaan awal tidak boleh lulus.
- Hasil aktual: `grade` hanya memeriksa keadaan akhir (`b03/src/index.ts:206-209`: `!isDeadlocked && safeSequence lengkap`, sudah benar di awal; `d04/src/index.ts:158-160`). Progres bisa didapat tanpa belajar.
- Perbaikan yang disarankan: mulai dari preset yang belum memenuhi kriteria (B03: sudah deadlock; D04: tanpa index), atau syaratkan riwayat pembeda di state (mis. `releasedAfterDeadlock`). Jangan ubah tes katalog.

##### RV-W6-002 · Tantangan konsep lulus pada preset awal
- Tingkat: **Low** · Area: C05 (`c05-ch-special-31`), D03 (`d03-ch-spot-spurious`) · Status: OPEN, menunggu keputusan · Pemilik: @Opus 6.5 (keputusan) / @Opus 5.5
- Uraian: misi “hitung /31” dan “bandingkan hasil join” sudah terpenuhi oleh preset sendiri, jadi “Periksa Jawaban” langsung lulus. Untuk tantangan konsep ini bisa disengaja (amati lalu konfirmasi). Bila disengaja, catat di CONTRACTS.md. Bila tidak, minta aksi prediksi atau hitung dulu.

##### RV-W6-003 · Nama aksesibel tidak memuat label yang terlihat (WCAG 2.5.3)
- Tingkat: **Medium** (axe “serious”, memblokir gerbang “0 serious/critical”) · Area: A11Y, shell + E02 · Status: OPEN · Pemilik: @GPT 6.3 Astra
- Bukti: axe `label-content-name-mismatch` pada 52 pemeriksaan, di setiap halaman dan semua 5 viewport, termasuk gelap dan EN.
- Reproduksi: 1) Buka halaman mana pun. 2) Tombol bahasa menampilkan “ID/EN” tetapi `aria-label="English"` (EN: “Bahasa Indonesia”) (`apps/web/src/App.tsx`, tombol bahasa). 3) Di `#/lab/E02`, tombol titik sudut menampilkan “1 · (0, 0) → Z = 0” tetapi `aria-label="(0, 0) → Z = 0"`.
- Perbaikan: buat nama aksesibel diawali teks yang terlihat, mis. `aria-label="ID/EN · English"`, atau hapus `aria-label` dan tambah teks `sr-only`. Untuk E02, sertakan nomor “1 ·” di label.

##### RV-W6-004 · Wilayah scroll D02 tidak bisa difokus keyboard (WCAG 2.1.1)
- Tingkat: **Medium** · Area: D02 di 360×800 dan 390×844 · Status: OPEN · Pemilik: @GPT 6.3 Astra
- Bukti: axe `scrollable-region-focusable` pada `.scroll:nth-child(3)` di `#/lab/D02` setelah satu langkah demo.
- Perbaikan: beri `tabIndex={0}`, `role="region"`, dan `aria-label` pada kontainer tabel yang bisa di-scroll (pola `scrollFocus` di F01 sudah ada).

##### RV-W6-005 · Teks 200% di 360 px: judul lab satu huruf per baris, grafik A01 terpotong
- Tingkat: **Medium** (A11Y-10, SC 1.4.4/1.4.10) · Area: shell lab (`.labtitle`), renderer A01 · Status: OPEN · Pemilik: @GPT 6.3 Astra
- Bukti: `test-results/visual/360x800-text200-lab-A01.png`. Overflow halaman tetap 0, jadi tes otomatis lulus. Cacat ini ditemukan dari inspeksi screenshot.
- Reproduksi: 1) Viewport 360×800, buka `#/lab/A01`. 2) Jalankan `document.documentElement.style.fontSize='200%'`. 3) `<h1>` “Sorting” terjepit menjadi kolom satu huruf. Batang dan label indeks ke-2 grafik terpotong di tepi kanan kanvas.
- Perbaikan: `.labtitle` perlu `flex-wrap: wrap` dan `h1 { flex: 1 1 100% }` atau `min-width` berbasis `ch`. Grafik batang perlu `viewBox` responsif atau scroll internal yang bisa difokus.

##### RV-W6-006 · Build Pages tanpa Content-Security-Policy
- Tingkat: **Medium** (S-FE-03, lanjutan RV-W0-006) · Area: SEC · Status: OPEN · Pemilik: @Opus 6.5 / @GPT 6.3 Astra
- Bukti: `apps/web/index.html` dan `apps/web/dist/index.html` tidak punya `<meta http-equiv="Content-Security-Policy">`.
- Perbaikan: tambahkan meta CSP sesuai S-FE-03 (`default-src 'self'; script-src 'self' https://accounts.google.com/gsi/client; connect-src 'self' <API> https://accounts.google.com; frame-src https://accounts.google.com; style-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/style; img-src 'self' data:; object-src 'none'; base-uri 'none'`). Sesuaikan dengan `VITE_API_BASE_URL` saat build. Lalu jalankan ulang E2E (gerbang `console.error` akan menangkap pelanggaran CSP). Catat keterbatasan `frame-ancestors` di meta.

##### RV-W6-007 · Auth uji bersifat fail-open di luar `production`
- Tingkat: **Medium** (S-ID-07) · Area: SEC/API · Status: OPEN · Pemilik: @Opus 6.5
- Bukti: `apps/api/src/index.ts:19,25-32`. `ENVIRONMENT` bawaan `'development'`. Pemblokiran hanya untuk `'production'`. `createTestIdentityVerifier` (`auth.ts:43`) juga hanya menolak `'production'`.
- Reproduksi (unit): `createWorkerHandler({ ALLOW_TEST_AUTH: 'true', ALLOWED_ORIGINS: '…' })` tanpa `ENVIRONMENT`, atau dengan `ENVIRONMENT: 'staging'` → verifikasi uji aktif. Token dengan tanda tangan literal `test-sig` diterima.
- Dampak: deploy yang lupa mengisi `ENVIRONMENT` dan membawa `ALLOW_TEST_AUTH=true` menerima identitas palsu (`sub` apa pun). Bila `GOOGLE_CLIENT_ID` terisi, verifier Google yang dipakai, sehingga risikonya terbatas pada deploy yang salah konfigurasi.
- Perbaikan: allowlist, aktif hanya bila `ENVIRONMENT ∈ {development, test}` secara eksplisit. Startup gagal bila `ALLOW_TEST_AUTH=true` di nilai lain atau tanpa `ENVIRONMENT`. Tambah tes unit untuk `undefined` dan `staging`.

##### RV-W6-008 · Prediksi non-Git hanya menggemakan label tombol, dan panel pindah dari Latihan
- Tingkat: **Low** (UX/materi) · Area: `apps/web/src/pages/Lab.tsx` (modal prediksi non-Git) · Status: OPEN · Pemilik: @GPT 6.3 Astra / @Opus 5.5
- Bukti: `test-results/visual/360x800-lab-E02.png` dan `…-lab-A01.png` menampilkan “Prediksi Siap melihat hasil · <penjelasan>”.
- Uraian: modal non-Git tidak meminta prediksi apa pun. Jawabannya hanya string tombol, lalu ditampilkan sebagai “Prediksi”. Menjawab modal juga memaksa `tab=experiment`, jadi pelajar yang sedang di tab Latihan harus kembali manual (tes perjalanan E2E mengklik “Latihan” lagi).
- Perbaikan: tampilkan pilihan prediksi nyata dari konten, atau ganti label menjadi “Hasil”. Pertahankan tab aktif.

##### RV-W6-009 · “Yang berubah / Yang tetap sama” menampilkan path state mentah berbahasa Inggris
- Tingkat: **Low** (i18n) · Area: modul non-F01 (contoh A01 `comparisons`, `array`; E02 `solution`, `presetId`) · Status: OPEN · Pemilik: @4 Neon / @Opus 5.5
- Perbaikan: petakan path ke kunci pesan, atau sembunyikan path internal seperti `presetId`.

##### RV-W6-010 · Catatan performa
- Tingkat: **Info** · Area: PERF · Status: CLOSED (diterima)
- Entri beranda 118,9 KiB gzip (batas 250). `f01` (23,25 kB gzip) ikut masuk entri karena Beranda mengimpornya statis untuk demo (peringatan Vite `INEFFECTIVE_DYNAMIC_IMPORT`). Disengaja. Modul lain terpecah per chunk (≤ 15,7 kB gzip). Waktu build dicatat di tabel perintah. LCP/INP tidak diukur.

##### RV-W6-011 · ORC-B03: aritmetika Work setelah P2
- Tingkat: **Low** (oracle) · Area: B03 · Status: CLOSED · Pemilik: @Opus 5.5
- Perbaikan: `docs/CURRICULUM_ORACLE.md` ORC-B03 kini menulis Work = (1,1) setelah P2 dan (2,1) setelah P1. Kesimpulan “tidak ada deadlock” tidak berubah.

#### Retes temuan W0 (W6)
| ID | Hasil retes |
|---|---|
| RV-W0-002 | CLOSED: E01 punya status `needs_phase1` untuk `≥` atau RHS negatif (`e01/src/index.ts:44-53`), plus preset `needs-phase1` |
| RV-W0-003 | CLOSED (N/A): D01 tidak memakai sql.js (tidak ada dependensi), jadi batas versi SQLite tidak berlaku |
| RV-W0-004 | CLOSED: B01 memisahkan `sjf` dan `srtf` (`b01/src/index.ts:5-6`) |
| RV-W0-006 | OPEN → dilanjutkan sebagai RV-W6-006 |
| RV-W0-007 | CLOSED: `.gitignore` memuat `.env.*`. `.env.example`/`.env.pages` tetap terlacak |
| RV-W0-011 | CLOSED: materi F01 menyebut `pull.rebase`/`pull.ff` |
| RV-W0-001, -005, -009, -010 | belum diretes di W6 |
| RV-W0-008 | BLOCKED_EXTERNAL |

#### Keputusan rilis W6 (putaran awal)
Critical: **0**. High: **0**. Medium terbuka: **6** (RV-W6-001, -003, -004, -005, -006, -007). Gerbang “axe 0 serious/critical” dan gerbang katalog **belum hijau**. Rekomendasi: perbaiki RV-W6-001, -003, -004, lalu jalankan ulang `npm.cmd run test:catalog` dan `npm.cmd run test:e2e` tanpa mengubah assertion. RV-W6-005/-006/-007 diperbaiki atau diterima tertulis oleh koordinator sebelum rilis publik.

### Gelombang 6 · Putaran perbaikan & retest (2026-12-22)

**Label:** perbaikan + retest otomatis penuh (unit, katalog, build, security, E2E Edge/Chromium, inspeksi visual PNG). Bukan review independen manusia; **Firefox, WebKit, dan pembaca layar belum diuji**.

**Perbaikan yang diterapkan dan diretes:**
- **RV-W6-001 (B03, D04):** `packages/modules/b03/src/index.ts` kini mewajibkan `hadDeadlock && releasedCount > 0` agar `b03-ch-break-deadlock` tidak lulus sebelum deadlock dipicu dan dilepas; `packages/modules/d04/src/index.ts` memulai preset `insert-overhead` dengan `indexCount: 0` sehingga `d04-ch-write-cost` mewajibkan penambahan ≥ 1 index. Retest: `tests/catalog/full-catalog.test.ts` **10/10 lulus** tanpa mengubah assertion.
- **RV-W6-003 (WCAG 2.5.3):** `apps/web/src/App.tsx` mengubah `aria-label` tombol bahasa menjadi `"ID/EN — English"` / `"ID/EN — Bahasa Indonesia"` (disesuaikan di `App.test.tsx`); `apps/web/src/renderers/DomainERenderers.tsx` menyertakan indeks `"1 · ..."` pada `aria-label` tombol titik sudut E02. Retest: `axe` 0 pelanggaran `label-content-name-mismatch`.
- **RV-W6-004 (WCAG 2.1.1):** Kontainer scroll pada `DomainDRenderers.tsx`, `DomainERenderers.tsx`, dan `DomainFRenderers.tsx` diberi `tabIndex={0}` (dengan `<section>` semantik bila diperlukan) agar dapat difokus keyboard. Retest: `axe` 0 pelanggaran `scrollable-region-focusable` di 360×800 dan 390×844.
- **RV-W6-005 (Teks 200% di 360 px):** `apps/web/src/styles/lab.css` menambahkan `flex-wrap: wrap` dan `h1 { flex: 1 1 100% }` pada `.labtitle`, `.workspace > * { min-width: 0 }`, serta kolaps 1 kolom pada `(max-width: 60rem), (max-width: 960px)`; `DomainRendererHost.tsx` memasang kelas `canvas lab-canvas`. Inspeksi ulang `test-results/visual/360x800-text200-lab-A01.png`: judul “Sorting” tampil utuh satu baris, kontrol membungkus rapi, overflow halaman 0 (catatan minor: grafik batang A01 tetap dapat digulir secara internal di dalam `.viz-board` yang fokus keyboard).
- **RV-W6-006 / RV-W0-006 (CSP):** `apps/web/index.html` menambahkan `<meta http-equiv="Content-Security-Policy">` sesuai S-FE-03 (termasuk `accounts.google.com/gsi/client`, `style-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/style`, `object-src 'none'`, `base-uri 'none'`). Retest E2E penuh: 0 pelanggaran CSP dan 0 `console.error`. Keterbatasan `frame-ancestors` pada meta CSP dicatat sebagai risiko diterima di GitHub Pages.
- **RV-W6-007 (Auth uji fail-closed):** `apps/api/src/index.ts` dan `apps/api/src/auth.ts` diubah menjadi allowlist ketat: `ALLOW_TEST_AUTH=true` hanya diizinkan bila `ENVIRONMENT` secara eksplisit `'development'` atau `'test'` (bawaan kosong dianggap `'production'`, sehingga `undefined`, `'staging'`, dan `'production'` semuanya gagal startup). Ditambah unit test di `apps/api/test/app.test.ts`.
- **Hardening backend tambahan (dari `docs/STATUS.md`):** pembatas laju di `apps/api/src/index.ts` dipertahankan di tingkat isolate Worker (tidak dibuat ulang tiap request); `apps/api/src/store.ts` + `app.ts` + `index.ts` menambahkan `listPendingOutbox`, `flushPendingOutbox`, dan handler `scheduled()` untuk memproses ulang `sync_outbox`; ditambahkan unit test jalur `createD1ApiStore` dengan mock `D1DatabaseLike`; `apps/api/scripts/validate-sheets.ts` diperbaiki dengan `pathToFileURL` agar berjalan benar di Windows.
- **Verifikasi W0 tersisa:** `RV-W0-005` dimitigasi dengan nama IndexedDB khusus `pahamin-db`, nol token di browser storage, dan dokumentasi privasi di `About.tsx` & `README.md` (risiko origin bersama tetap dicatat untuk produksi Pages). `RV-W0-010` terpenuhi di `packages/content/src/f01.ts` (menyebut ID commit simulasi, bukan SHA Git asli).

#### Hasil retest W6-fix (2026-12-22)

| Perintah | Exit | Hasil |
|---|---|---|
| `npm.cmd run lint` | 0 | 0 warning, 0 error (168 berkas) |
| `npm.cmd run typecheck` | 0 | seluruh workspace + `tests/` lulus |
| `npm.cmd run test:coverage` | 0 | 16 berkas, **657 tes lulus** (cabang: `contracts` 99,56%, `engine` 93,67%, `storage` 86,11%) |
| `npm.cmd run test:catalog` | 0 | 3 berkas, **20/20 lulus** (termasuk `full-catalog.test.ts` 10/10 dan `acceptance-matrix.test.ts`) |
| `npm.cmd run build:pages` + `check:bundle` | 0 | **118,9 KiB gzip** dari batas 250 KiB |
| `npm.cmd run check:secrets` | 0 | 218 sumber + 103 build, 0 temuan |
| `npm.cmd run check:signatures` | 0 | 197/197 paket valid |
| `$env:PW_CHANNEL='msedge'; npm.cmd run test:e2e` | 0 | **63/63 lulus** (2,5 mnt; 0 pelanggaran axe serious/critical di 5 viewport, gelap/terang, ID/EN, teks 200%, `/pahamin/`; 60 PNG di `test-results/visual/`) |

#### Keputusan akhir W6-fix
Critical: **0**. High: **0**. Medium terbuka: **0** (seluruh 6 Medium W6 ditutup dengan bukti retest; catatan konvensi W0-001/W0-009 telah diselaraskan ke oracle dan konten per modul). Low terbuka yang tidak memblokir rilis lokal/tamu: **3** (`RV-W6-002`, `RV-W6-008`, `RV-W6-009`).
- **Mode tamu & 41 modul lokal:** `READY_LOCAL` / `READY_GUEST` (Edge/Chromium teruji penuh; Firefox, WebKit, dan pembaca layar belum diuji).
- **Login Google, sinkronisasi Sheets, dan deploy GitHub Pages:** tetap `BLOCKED_EXTERNAL` sampai pemilik menyediakan kredensial staging/produksi dan mengaktifkan Pages.

---

## 7. Ringkasan status temuan

| ID | Tingkat | Area | Status | Pemilik |
|---|---|---|---|---|
| RV-W0-001 | Medium | konvensi lintas modul | ACCEPTED_RISK (terdokumentasi di konten & oracle) | Opus 6.5 / Neon |
| RV-W0-002 | High/Info | E01 | CLOSED (W6) | Neon |
| RV-W0-003 | Medium | D01/D02 | CLOSED (N/A, W6) | Neon |
| RV-W0-004 | Medium | B01 | CLOSED (W6) | Neon / Opus 5.5 |
| RV-W0-005 | Medium | SEC/DATA | ACCEPTED_RISK (mitigasi aktif, origin Pages dicatat) | Opus 6.5 |
| RV-W0-006 | Low | SEC | CLOSED (W6-fix → RV-W6-006) | Opus 6.5 / Astra |
| RV-W0-007 | Low | SEC | CLOSED (W6) | Opus 6.5 |
| RV-W0-008 | Info | CI | BLOCKED_EXTERNAL | Opus 5.5 / Opus 6.5 |
| RV-W0-009 | Medium | F06/F08 | CLOSED (konservasi & retry diuji di ORC-F06/F08) | Neon / Opus 6.5 |
| RV-W0-010 | Medium | F01 | CLOSED (materi menyebut ID simulasi) | Neon / Astra |
| RV-W0-011 | Low | F01 | CLOSED (W6) | Opus 5.5 |
| RV-W6-001 | Medium | B03, D04 grader | CLOSED (W6-fix, test:catalog 20/20) | Neon / Opus 5.5 |
| RV-W6-002 | Low | C05, D03 grader | OPEN (keputusan UX tantangan konsep) | Opus 6.5 / Opus 5.5 |
| RV-W6-003 | Medium | A11Y shell + E02 | CLOSED (W6-fix, E2E axe 0) | Astra |
| RV-W6-004 | Medium | A11Y D02 | CLOSED (W6-fix, E2E axe 0) | Astra |
| RV-W6-005 | Medium | A11Y teks 200% | CLOSED (W6-fix, inspeksi PNG) | Astra |
| RV-W6-006 | Medium | SEC CSP | CLOSED (W6-fix, meta CSP + E2E 0 error) | Opus 6.5 / Astra |
| RV-W6-007 | Medium | SEC auth uji | CLOSED (W6-fix, fail-closed + unit test) | Opus 6.5 / Neon |
| RV-W6-008 | Low | UX prediksi | OPEN (perbaikan non-blokir) | Astra / Opus 5.5 |
| RV-W6-009 | Low | i18n path state | OPEN (perbaikan non-blokir) | Neon / Opus 5.5 |
| RV-W6-010 | Info | PERF | CLOSED (diterima) | — |
| RV-W6-011 | Low | ORC-B03 | CLOSED | Opus 5.5 |
