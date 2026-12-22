# SOURCES — Rujukan primer & batas penyederhanaan model

| Kolom | Nilai |
|---|---|
| Pemilik berkas | @Opus 5.5 (Kurikulum, Validator Akademik, QA, Security, Review) |
| Gelombang | 0 (baseline) |
| Tanggal akses / verifikasi | **2026-12-22** |
| Cakupan | 6 bidang (A–F), 41 ID (`A01`–`F08`), aksesibilitas, keamanan/autentikasi, platform (GitHub Pages, Cloudflare Workers/D1, Google) |
| Dokumen terkait | `docs/CURRICULUM_ORACLE.md` (oracle independen), `docs/REVIEW.md` (log temuan), `docs/ACCEPTANCE.md` (milik koordinator) |

## 0. Cara membaca dan aturan pemakaian

1. **Sumber primer lebih dulu.** Urutan prioritas: spesifikasi resmi (RFC, W3C, ISO/ITU, dokumentasi resmi produk), makalah asli, buku teks standar, baru kemudian materi kuliah terbuka. Blog atau video hanya boleh menjadi bacaan tambahan dan tidak dipakai sebagai kunci jawaban.
2. **Tulis dengan kata sendiri.** Materi Paham.in tidak boleh menyalin paragraf, gambar, soal latihan, atau tabel dari buku teks berhak cipta. Angka dalam contoh klasik (misalnya deret referensi halaman Silberschatz) adalah fakta hasil perhitungan dan boleh dihitung ulang. Narasi, soal, dan pembahasan tetap ditulis sendiri.
3. **Batas penyederhanaan wajib tampil di UI.** Setiap modul menampilkan teks "Batas model" (ID/EN) yang diturunkan dari kolom *Batas penyederhanaan* di bawah. Teks ini tidak boleh dihilangkan demi ruang layar. Di HP boleh dilipat.
4. **Konvensi wajib dinyatakan.** Jika hasil bergantung pada konvensi (tie-break, definisi biaya, cara menghitung lompatan disk), konvensi itu harus tertulis di `docs/CONTRACTS.md` dan di UI. Oracle di `CURRICULUM_ORACLE.md` mencantumkan konvensi yang dipakai. Jika kontrak memilih konvensi lain, reviewer menghitung ulang oracle secara independen. Keluaran mesin tidak boleh dipakai untuk menghitung ulang.
5. **Status verifikasi URL** (pemeriksaan otomatis `curl` pada 2026-12-22, hanya mengecek URL dapat dijangkau, tanpa mengirim data proyek):
   - `OK`: HTTP 200 setelah redirect.
   - `DOI`: doi.org merespons 302, artinya DOI terdaftar. Halaman penerbit sering memblokir pemeriksa otomatis (403), jadi metadata bibliografis berasal dari pengetahuan reviewer dan perlu dicocokkan manual sebelum dikutip di materi publik.
   - `BOT`: situs menolak pemeriksa otomatis (403). URL kanonik tetapi belum terverifikasi otomatis.
   - `TO`: timeout dua kali. Ganti dengan alternatif atau cek manual.
   - `BUKU`: buku cetak tanpa URL isi. Verifikasi lewat katalog penerbit atau perpustakaan.
   Fakta yang benar-benar dibaca dari halaman sumber pada 2026-12-22 diberi tanda **[dicek isi]**.
6. Rujukan yang menyebut kuota/harga (Pages, Workers, D1, Sheets) **tidak** boleh disalin angkanya ke dokumen rilis tanpa membuka ulang halaman pada hari rilis. Angka berubah tanpa pemberitahuan.

---

## 1. Rujukan lintas modul

### 1.1 Git (F01, juga demo beranda)

| Sumber | Versi / edisi | URL | Status |
|---|---|---|---|
| Git Reference Manual (man pages resmi) | Versi terbaru di git-scm.com; catat `git --version` jika dipakai untuk tes pembanding | https://git-scm.com/docs | OK |
| `git-merge`, `git-rebase`, `git-push`, `git-fetch`, `git-pull`, `git-restore`, `git-switch`, `git-diff`, `git-status` | idem | https://git-scm.com/docs/git-merge (ganti nama perintah) | OK (semua) |
| `gitglossary` (definisi HEAD, index, fast-forward, merge base) | idem | https://git-scm.com/docs/gitglossary | OK |
| Chacon & Straub, *Pro Git* | Edisi 2 (Apress 2014, versi daring diperbarui), CC BY-NC-SA 3.0 | https://git-scm.com/book/en/v2 | OK |
| *Pro Git* §10.2 Git Objects (blob/tree/commit, hash) | idem | https://git-scm.com/book/en/v2/Git-Internals-Git-Objects | OK |
| Transisi fungsi hash SHA-1 → SHA-256 | dokumen teknis Git | https://git-scm.com/docs/hash-function-transition | OK |

Lisensi *Pro Git* CC BY-NC-SA. Jangan menyalin teks atau diagramnya ke bundle. Cukup rujuk dan tulis ulang.

### 1.2 Aksesibilitas

| Sumber | Versi | URL | Status |
|---|---|---|---|
| W3C, *Web Content Accessibility Guidelines (WCAG) 2.2* | W3C Recommendation, versi 12 Desember 2024 **[dicek isi]** | https://www.w3.org/TR/WCAG22/ | OK |
| *Understanding WCAG 2.2* | idem | https://www.w3.org/WAI/WCAG22/Understanding/ | OK |
| WAI-ARIA 1.2 | W3C Recommendation | https://www.w3.org/TR/wai-aria-1.2/ | OK |
| ARIA Authoring Practices Guide (APG) | living | https://www.w3.org/WAI/ARIA/apg/ | OK |
| Media Queries Level 5 (`prefers-reduced-motion`, `prefers-color-scheme`) | W3C Working Draft | https://www.w3.org/TR/mediaqueries-5/ | OK |
| axe-core (Deque), aturan uji otomatis | pin versi di lockfile | https://github.com/dequelabs/axe-core | OK |

Batas: alat otomatis (axe) hanya menangkap sebagian kriteria WCAG. Status "WCAG 2.2 AA" **tidak boleh** diklaim sebagai sertifikasi. Klaim yang boleh: "menargetkan WCAG 2.2 AA; diuji otomatis + manual pada daftar periksa di REVIEW.md §4". Kriteria baru 2.2 yang relevan untuk simulator: 2.4.11 *Focus Not Obscured (Minimum)*, 2.5.7 *Dragging Movements* (wajib ada alternatif tanpa drag untuk C06, D06, F05, A02), 2.5.8 *Target Size (Minimum)* 24×24 CSS px, 3.2.6 *Consistent Help*, 3.3.7 *Redundant Entry*, 3.3.8 *Accessible Authentication (Minimum)*. Kriteria 4.1.1 *Parsing* dinyatakan usang di 2.2.

### 1.3 Keamanan, autentikasi, privasi

| Sumber | Versi | URL | Status |
|---|---|---|---|
| OWASP Application Security Verification Standard (ASVS) | **5.0.0** **[dicek isi]** | https://owasp.org/www-project-application-security-verification-standard/ | OK |
| OWASP Top 10 | **Top 10:2025** tercantum di halaman **[dicek isi]** | https://owasp.org/Top10/ | OK |
| OWASP API Security Top 10 | 2023 | https://owasp.org/API-Security/editions/2023/en/0x11-t10/ | OK |
| OWASP Cheat Sheet: Session Management | living | https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html | OK |
| OWASP Cheat Sheet: CSRF Prevention | living | https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html | OK |
| OWASP Cheat Sheet: Content Security Policy | living | https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html | OK |
| OWASP Cheat Sheet: HTML5 Security (Web Storage) | living | https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html | OK |
| OWASP Cheat Sheet: XSS Prevention | living | https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html | OK |
| OWASP Cheat Sheet: Input Validation | living | https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html | OK |
| OWASP Cheat Sheet: REST Security | living | https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html | OK |
| OWASP Cheat Sheet: Logging | living | https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html | OK |
| OWASP Cheat Sheet: Secrets Management | living | https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html | OK |
| OWASP Cheat Sheet: Software Supply Chain Security | living | https://cheatsheetseries.owasp.org/cheatsheets/Software_Supply_Chain_Security_Cheat_Sheet.html | OK |
| OWASP Cheat Sheet: JWT (konsep validasi klaim berlaku umum) | living | https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_for_Java_Cheat_Sheet.html | OK |
| RFC 6749 OAuth 2.0 Authorization Framework | Okt 2012 | https://www.rfc-editor.org/rfc/rfc6749 | OK |
| RFC 6750 Bearer Token Usage | Okt 2012 | https://www.rfc-editor.org/rfc/rfc6750 | OK |
| RFC 9700 *Best Current Practice for OAuth 2.0 Security* | Jan 2025 | https://www.rfc-editor.org/rfc/rfc9700 | OK |
| OpenID Connect Core 1.0 | incorporating errata set 2 **[dicek isi]** | https://openid.net/specs/openid-connect-core-1_0.html | OK |
| RFC 7519 JWT, RFC 7515 JWS, RFC 7517 JWK | Mei 2015 | https://www.rfc-editor.org/rfc/rfc7519 (dst.) | OK |
| RFC 8725 JWT Best Current Practices | Feb 2020 | https://www.rfc-editor.org/rfc/rfc8725 | OK |
| RFC 6265 HTTP State Management (cookie) | Apr 2011. Catatan: revisi 6265bis masih draft | https://www.rfc-editor.org/rfc/rfc6265 | OK |
| W3C Content Security Policy Level 3 | Working Draft | https://www.w3.org/TR/CSP3/ | OK |
| Google Identity Services: Overview | living | https://developers.google.com/identity/gsi/web/guides/overview | OK |
| GIS: Get Client ID (origin tanpa path) | living | https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid | OK |
| GIS: Verify the Google ID token on your server side | living | https://developers.google.com/identity/gsi/web/guides/verify-google-id-token | OK |
| GIS: JavaScript API reference (callback, `nonce`) | living | https://developers.google.com/identity/gsi/web/reference/js-reference | OK |
| GIS: HTML API reference (`data-login_uri`, POST redirect dengan `g_csrf_token`) **[dicek isi: `g_csrf_token` ada di halaman ini]** | living | https://developers.google.com/identity/gsi/web/reference/html-reference | OK |
| GIS: FedCM migration | living | https://developers.google.com/identity/gsi/web/guides/fedcm-migration | OK |
| Google Sign-In branding guidelines | living | https://developers.google.com/identity/branding-guidelines | OK |
| Google OAuth 2.0 for Service Accounts | living | https://developers.google.com/identity/protocols/oauth2/service-account | OK |
| Google Sheets API scopes | living | https://developers.google.com/workspace/sheets/api/scopes | OK |
| Google Sheets API usage limits | living (angka kuota: **cek ulang saat rilis**) | https://developers.google.com/workspace/sheets/api/limits | OK |
| Sheets API: read & write cell values (`valueInputOption=RAW`) | living | https://developers.google.com/workspace/sheets/api/guides/values | OK |
| openai/skills · `security-best-practices` (panduan tekstual) | audit & pin SHA dicatat di `docs/SKILLS.md` | https://github.com/openai/skills/tree/main/skills/.curated/security-best-practices | OK (URL), status audit: lihat SKILLS.md |
| Anthropic Agent Skills overview (keamanan skill) | living | https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview | OK |

Konsekuensi untuk Paham.in:
- **Identitas Google** memakai klaim `sub`, bukan `email` (OIDC Core §2, §5.7: `sub` adalah pengenal stabil, email bisa berubah). Verifikasi `iss` ∈ {`accounts.google.com`, `https://accounts.google.com`}, `aud` = client ID, `exp`, tanda tangan (JWK Google), dan `nonce` bila alur memakai nonce.
- **Dua alur GIS tidak boleh dicampur.** (a) Callback JS → `fetch` ke API dengan challenge/nonce sekali pakai. (b) Redirect POST `login_uri` → verifikasi cookie dan field `g_csrf_token` (double-submit). Pilih satu, dokumentasikan di CONTRACTS.md.
- **Token sesi** opaque di memori, dikirim lewat header `Authorization: Bearer`, tidak masuk localStorage/IndexedDB/URL (RFC 6750 §5.3, OWASP HTML5 Security). Konsekuensinya: reload = masuk ulang. Ini harus dijelaskan di UI.

### 1.4 Platform: GitHub Pages, Actions, Cloudflare, build

| Sumber | Versi | URL | Status |
|---|---|---|---|
| GitHub Pages: What is GitHub Pages | living | https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages | OK |
| GitHub Pages limits | living (angka: cek ulang saat rilis) | https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits | OK |
| GitHub: Setting your commit email address | living | https://docs.github.com/en/account-and-profile/how-tos/email-preferences/setting-your-commit-email-address | OK |
| GitHub Actions: Secure use reference | living | https://docs.github.com/en/actions/reference/security/secure-use | OK |
| GitHub Actions: Workflow syntax (`needs`, `if`, `permissions`, `concurrency`) | living | https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax | OK |
| Cloudflare Workers limits | living (cek ulang saat rilis) | https://developers.cloudflare.com/workers/platform/limits/ | OK |
| Cloudflare Workers secrets | living | https://developers.cloudflare.com/workers/configuration/secrets/ | OK |
| Cloudflare Workers Web Crypto | living | https://developers.cloudflare.com/workers/runtime-apis/web-crypto/ | OK |
| Cloudflare Workers Rate Limiting binding | living | https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/ | OK |
| Cloudflare D1 pricing | living (cek ulang saat rilis) | https://developers.cloudflare.com/d1/platform/pricing/ | OK |
| Cloudflare D1 limits | living | https://developers.cloudflare.com/d1/platform/limits/ | OK |
| Cloudflare D1 Worker API (`batch()` atomik, prepared statements) | living | https://developers.cloudflare.com/d1/worker-api/d1-database/ | OK |
| Vite: Deploying a static site (`base` untuk subpath Pages) | living | https://vite.dev/guide/static-deploy | OK |
| React Router (HashRouter) | pin versi di lockfile | https://reactrouter.com/ | OK |
| Playwright | pin versi | https://playwright.dev/docs/intro | OK |
| Vitest | pin versi | https://vitest.dev/ | OK |

Batas platform yang mempengaruhi keamanan:
- **GitHub Pages tidak mendukung header respons kustom.** CSP hanya bisa lewat `<meta http-equiv="Content-Security-Policy">`. Direktif `frame-ancestors`, `report-uri`, dan `sandbox` **tidak berlaku** dalam meta (CSP3 §3.3). Perlindungan clickjacking penuh tidak tersedia di Pages dan harus dicatat sebagai risiko yang diterima.
- **Origin bersama.** Semua proyek Pages di `<akun>.github.io` berbagi satu origin, termasuk IndexedDB/localStorage. Lihat temuan RV-W0-005 di REVIEW.md (dan RV-W0-006 untuk CSP meta).
- **D1**: `batch()` dieksekusi sebagai transaksi. Operasi kondisional atomik (misalnya `INSERT ... ON CONFLICT DO NOTHING`, `UPDATE ... WHERE revision = ?`) dipakai untuk reservasi revisi dan idempotensi. Jangan menganggap baca-lalu-tulis lintas permintaan sebagai atomik.

### 1.5 Determinisme & PRNG (E04, E05, E08, F06, F08)

| Sumber | URL | Status |
|---|---|---|
| Blackman & Vigna, xoshiro/xoroshiro generators | https://prng.di.unimi.it/ | OK |
| O'Neill, PCG family | https://www.pcg-random.org/ | OK |

Batas: PRNG simulasi **bukan** kriptografis. Dilarang dipakai untuk nonce, token, atau ID sesi (itu memakai `crypto.getRandomValues` / Web Crypto). Algoritma PRNG terpilih, cara seed, dan cara mengubah bilangan bulat menjadi float harus dicatat di CONTRACTS.md agar jejak dapat direproduksi.

---

## 2. Bidang A · Algoritma dan struktur data

### Rujukan bidang

| Sumber | Edisi | URL | Status |
|---|---|---|---|
| Cormen, Leiserson, Rivest, Stein, *Introduction to Algorithms* (CLRS) | Edisi 4, MIT Press 2022 | https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/ | BOT |
| Sedgewick & Wayne, *Algorithms* | Edisi 4, Addison-Wesley 2011 (situs pendamping) | https://algs4.cs.princeton.edu/home/ | OK |
| Knuth, *The Art of Computer Programming* Vol. 3 *Sorting and Searching* | Edisi 2, 1998 | — | BUKU |

### A01 Sorting (Bubble, Selection, Insertion, Merge, Quick)
- **Primer:** CLRS ed. 4 Bab 2 (insertion, merge), Bab 7 (quicksort); Sedgewick & Wayne §2.1–2.3. Hoare, C. A. R. (1962) "Quicksort", *The Computer Journal* 5(1):10–16, https://doi.org/10.1093/comjnl/5.1.10 (DOI).
- **Batas penyederhanaan:** Hitungan perbandingan/tukar/tulis adalah **model operasi abstrak**, bukan waktu CPU. Pustaka nyata memakai algoritma hibrida (TimSort di Python/Java objek, introsort/pdqsort di C++/Rust, V8 memakai TimSort) dengan cache dan branch prediction. Varian Quick (pivot Lomuto vs Hoare, pemilihan pivot) dan Merge (top-down vs bottom-up, buffer bantu) mengubah hitungan. Varian yang dipakai harus dinyatakan. Stabilitas: Merge dan Insertion stabil, Selection dan Quick (Lomuto) tidak.
- **Konvensi wajib:** definisi "tukar" vs "tulis", apakah Bubble memakai *early exit* dan batas menyusut, pivot Quick.

### A02 Pathfinding (BFS, DFS, Dijkstra, A*)
- **Primer:** Dijkstra, E. W. (1959) "A note on two problems in connexion with graphs", *Numerische Mathematik* 1:269–271, https://doi.org/10.1007/BF01386390 (DOI). Hart, Nilsson, Raphael (1968) "A Formal Basis for the Heuristic Determination of Minimum Cost Paths", *IEEE Trans. SSC* 4(2):100–107, https://doi.org/10.1109/TSSC.1968.300136 (DOI). CLRS ed. 4 Bab 20 (BFS/DFS) & 22 (Dijkstra).
- **Batas penyederhanaan:** grid 4-tetangga, bobot nonnegatif per sel. Navigasi nyata memakai graf jalan, heuristik terlatih, bobot dinamis, *any-angle*, dan hierarki (contraction hierarchies). A* optimal **hanya** jika heuristik *admissible* (dan *consistent* untuk versi graph-search tanpa reopen). DFS tidak menjamin jalur terpendek. BFS meminimalkan **jumlah langkah**, bukan biaya.
- **Konvensi wajib:** biaya = bobot sel yang dimasuki (sel awal tidak dihitung), urutan tetangga (mis. atas, kanan, bawah, kiri), tie-break antrean prioritas.

### A03 Stack dan Queue
- **Primer:** CLRS ed. 4 §10.1; Sedgewick & Wayne §1.3.
- **Batas penyederhanaan:** kapasitas terbatas untuk visualisasi. Implementasi nyata (array dinamis, ring buffer, linked) memiliki amortisasi resize yang tidak divisualisasikan. Underflow di simulator = pesan error tanpa mengubah state. Di bahasa nyata bisa berupa exception atau nilai `undefined`.

### A04 Linked List
- **Primer:** CLRS ed. 4 §10.2; Sedgewick & Wayne §1.3.
- **Batas penyederhanaan:** pointer divisualisasikan sebagai panah ke node berlabel. Tidak ada alamat memori nyata, garbage collection, atau kebocoran memori. Varian (singly/doubly, sentinel/tidak, ada/tidak pointer `tail`) harus dinyatakan.

### A05 Binary Tree, BST, AVL
- **Primer:** Adelson-Velsky, G. M. & Landis, E. M. (1962) "An algorithm for the organization of information", *Soviet Mathematics Doklady* 3:1259–1263 (BUKU/arsip, tanpa URL terverifikasi). CLRS ed. 4 Bab 12 (BST) & Problem 13-3 (AVL). Sedgewick & Wayne §3.2.
- **Batas penyederhanaan:** kunci bilangan bulat, kebijakan duplikat tunggal (default **tolak**, dinyatakan di UI). Penghapusan dua anak memakai **successor in-order** (bisa juga predecessor, wajib dinyatakan). Pustaka nyata lebih sering memakai red-black tree atau B-tree. Definisi tinggi (daun = 1 atau 0) wajib dinyatakan karena mengubah angka balance yang ditampilkan, tetapi tidak mengubah keputusan rotasi.

### A06 Rekursi (faktorial, Fibonacci)
- **Primer:** CLRS ed. 4 §2.3 (rekursi/rekurens), Abelson & Sussman, *Structure and Interpretation of Computer Programs* ed. 2 (MIT Press 1996) §1.2 (BUKU).
- **Batas penyederhanaan:** frame divisualisasikan sebagai kotak berisi parameter dan nilai balik. Tidak ada alamat stack, register, atau tail-call optimization. Batas kedalaman simulator (mis. n ≤ 12 untuk Fibonacci naif) adalah **batas pengajaran**, bukan batas stack mesin nyata. Faktorial besar di JS kehilangan presisi di atas 2^53 (gunakan `BigInt` atau batasi n).

### A07 Big O
- **Primer:** CLRS ed. 4 Bab 3 (notasi asimtotik); Knuth (1976) "Big Omicron and Big Omega and Big Theta", *SIGACT News* 8(2):18–24 (BUKU/arsip).
- **Batas penyederhanaan:** kurva = fungsi matematis. Hitungan langkah = jumlah operasi dasar yang **didefinisikan** dalam pseudocode contoh. Waktu perangkat dipengaruhi cache, JIT, GC, dan beban sistem. Waktu tidak boleh dipakai sebagai "bukti" kompleksitas. O adalah batas atas, Θ batas ketat. Kalimat "O(n²) selalu lebih lambat dari O(n)" salah untuk n kecil.

---

## 3. Bidang B · Sistem operasi

### Rujukan bidang

| Sumber | Edisi | URL | Status |
|---|---|---|---|
| Silberschatz, Galvin, Gagne, *Operating System Concepts* | Edisi 10, Wiley 2018 | https://www.os-book.com/OS10/ | OK |
| Arpaci-Dusseau & Arpaci-Dusseau, *Operating Systems: Three Easy Pieces* (OSTEP) | **Version 1.10** **[dicek isi]**, bebas dibaca daring | https://pages.cs.wisc.edu/~remzi/OSTEP/ | OK |
| Tanenbaum & Bos, *Modern Operating Systems* | Edisi 5, Pearson 2023 | — | BUKU |

### B01 CPU Scheduling (FCFS, SJF, RR, Priority)
- **Primer:** Silberschatz ed. 10 Bab 5; OSTEP Bab 7 (Scheduling: Introduction) & 8 (MLFQ).
- **Batas penyederhanaan:** burst diketahui di muka (SJF/SRTF nyata harus *memperkirakan* burst, mis. rata-rata eksponensial). Context switch dianggap 0 kecuali diatur. Satu CPU. Tidak ada I/O burst kecuali modul menyatakan. Scheduler nyata (Linux EEVDF/CFS, Windows multilevel priority) memakai prioritas dinamis, multi-core, dan load balancing. Starvation pada Priority harus disebut, dan aging adalah solusi konseptual.
- **Konvensi wajib:** angka prioritas kecil = prioritas tinggi (atau sebaliknya, nyatakan); tie-break (arrival, lalu ID); RR: proses yang **baru tiba** pada saat kuantum habis masuk antrean **sebelum** proses yang di-preempt; SJF non-preemptive vs SRTF preemptive dipisah; quantum ≤ 0 ditolak.

### B02 Memory Allocation (First/Best/Worst Fit)
- **Primer:** Silberschatz ed. 10 §9.2 (contiguous allocation, fragmentation); OSTEP Bab 17 (Free-Space Management); Knuth TAOCP Vol. 1 §2.5 (BUKU).
- **Batas penyederhanaan:** satu ruang alamat kontigu, tanpa paging, tanpa header blok, tanpa alignment. Allocator nyata (glibc malloc, jemalloc, buddy/slab di kernel) memakai size class, bin, dan metadata. Fragmentasi internal tidak dimodelkan kecuali dinyatakan.
- **Invarian:** `bebas + terpakai = total` setiap langkah. Penggabungan (coalescing) hanya untuk blok bebas **bersebelahan**.

### B03 Deadlock (resource allocation graph)
- **Primer:** Coffman, Elphick, Shoshani (1971) "System Deadlocks", *ACM Computing Surveys* 3(2):67–78, https://doi.org/10.1145/356586.356588 (DOI). Silberschatz ed. 10 Bab 8; Holt (1972) "Some Deadlock Properties of Computer Systems", *ACM Computing Surveys* 4(3) (BUKU/arsip).
- **Batas penyederhanaan:** **Siklus pada graf = deadlock hanya jika setiap sumber daya memiliki satu instans.** Dengan banyak instans, siklus adalah syarat perlu, bukan cukup. Deteksi harus memakai algoritma ala Banker (matriks Available/Allocation/Request). OS nyata umumnya tidak mendeteksi deadlock aplikasi. Lock ordering, timeout, atau database deadlock detector bekerja di lapisan lain.

### B04 Page Replacement (FIFO, LRU, Optimal)
- **Primer:** Belady, L. A. (1966) "A study of replacement algorithms for a virtual-storage computer", *IBM Systems Journal* 5(2):78–101, https://doi.org/10.1147/sj.52.0078 (DOI). Silberschatz ed. 10 §10.4; OSTEP Bab 22.
- **Batas penyederhanaan:** satu proses, frame tetap, tidak ada dirty bit/write-back, TLB, atau prefetch. OS nyata memakai aproksimasi LRU (clock/second-chance, LRU 2-list di Linux). **Optimal (Belady MIN) tidak dapat diimplementasikan secara online** karena butuh referensi masa depan. Gunanya hanya sebagai batas bawah pembanding.
- **Invarian:** `hit + fault = panjang referensi`. Fault awal (frame kosong) dihitung sebagai fault.

### B05 Siklus proses (5 state)
- **Primer:** Silberschatz ed. 10 §3.1.2; OSTEP Bab 4.
- **Batas penyederhanaan:** model 5 state klasik. OS nyata punya state tambahan (Linux: `R`, `S`, `D`, `T`, `Z`; suspended/swapped di model 7 state) dan dapat membunuh proses dari state apa pun (sinyal). Dalam modul ini, transisi Ready→Terminated dan Waiting→Terminated ditolak **sebagai aturan model**. Batas ini wajib dijelaskan.

### B06 Disk Scheduling (FCFS, SSTF, SCAN, C-SCAN)
- **Primer:** Silberschatz ed. 10 §11.2; OSTEP Bab 37 (Hard Disk Drives).
- **Batas penyederhanaan:** biaya = jarak silinder saja (tanpa rotational latency, tanpa kurva akselerasi seek). Kontroler disk nyata memakai NCQ/TCQ yang mengatur ulang sendiri. **SSD tidak memiliki head**, jadi algoritma ini tidak relevan untuk SSD (Linux memakai `none`/`mq-deadline`/`bfq`).
- **Konvensi wajib:** arah awal; SCAN pergi sampai ujung silinder (0 atau max) walau tak ada permintaan (vs LOOK); C-SCAN: apakah lompatan balik (max→0) **dihitung** dalam total. Kedua angka harus ditampilkan atau konvensi dinyatakan; tie-break SSTF (jarak sama → silinder lebih kecil, nyatakan).

---

## 4. Bidang C · Jaringan komputer

### Rujukan bidang

| Sumber | Edisi | URL | Status |
|---|---|---|---|
| Kurose & Ross, *Computer Networking: A Top-Down Approach* | Edisi 8 (Pearson 2021) atau lebih baru | — | BUKU |
| ITU-T X.200 (07/94) = ISO/IEC 7498-1:1994, OSI Basic Reference Model | 1994 (gratis dari ITU) | https://www.itu.int/rec/T-REC-X.200-199407-I/en | OK |
| RFC 1122 Requirements for Internet Hosts — Communication Layers | Okt 1989 | https://www.rfc-editor.org/rfc/rfc1122 | OK |

Semua alamat contoh memakai blok dokumentasi **RFC 5737** (`192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`), dan nama memakai TLD cadangan **RFC 2606/6761** (`.test`, `.example`, `.invalid`). Tidak ada lalu lintas nyata. Lihat §1.

### C01 Perjalanan request web
- **Primer:** RFC 9110 HTTP Semantics (Jun 2022) https://www.rfc-editor.org/rfc/rfc9110 OK. RFC 9111 HTTP Caching https://www.rfc-editor.org/rfc/rfc9111 OK. RFC 9112 HTTP/1.1 https://www.rfc-editor.org/rfc/rfc9112 OK. RFC 8446 TLS 1.3 https://www.rfc-editor.org/rfc/rfc8446 OK. RFC 9114 HTTP/3 https://www.rfc-editor.org/rfc/rfc9114 OK. RFC 9000 QUIC https://www.rfc-editor.org/rfc/rfc9000 OK.
- **Batas penyederhanaan:** urutan linear DNS → TCP → TLS → HTTP → render. Browser nyata melakukan spekulasi (preconnect, DNS prefetch), memakai HTTP/2 multiplexing atau HTTP/3 (QUIC di atas UDP, handshake transport+TLS digabung), TLS 1.3 0-RTT, dan connection reuse. Render dimodelkan sebagai satu tahap (parse → layout → paint), bukan pipeline lengkap. TLS ditampilkan **konseptual**: tidak ada kriptografi, sertifikat, atau kunci nyata.

### C02 OSI (enkapsulasi 7 lapisan)
- **Primer:** ITU-T X.200 (ISO/IEC 7498-1). RFC 1122 §1.3 (model 4 lapisan TCP/IP).
- **Batas penyederhanaan:** OSI adalah **model referensi konseptual**. Protokol Internet tidak dirancang mengikuti 7 lapisan OSI. Lapisan 5–6 umumnya melebur ke aplikasi. TLS tidak terpetakan rapi ke satu lapisan. Nama PDU: segmen (TCP)/datagram (UDP) di L4, paket di L3, frame di L2, bit di L1. Pemetaan ke TCP/IP wajib ditampilkan sebagai perkiraan.

### C03 TCP handshake
- **Primer:** **RFC 9293** *Transmission Control Protocol* (Agu 2022, menggantikan RFC 793) https://www.rfc-editor.org/rfc/rfc9293 OK. **RFC 6298** Computing TCP's Retransmission Timer https://www.rfc-editor.org/rfc/rfc6298 OK. RFC 5681 TCP Congestion Control https://www.rfc-editor.org/rfc/rfc5681 OK.
- **Batas penyederhanaan:** ISN tetap (mis. 100 dan 300) agar mudah dibaca. **TCP nyata memakai ISN acak** (RFC 9293 §3.4.1) demi keamanan. Timeout simulasi tidak memakai estimator RTT. RFC 6298 menetapkan RTO awal 1 detik dan backoff eksponensial. Tidak ada congestion window, SACK, window scaling, atau simultaneous open kecuali dinyatakan. SYN dan FIN masing-masing **mengonsumsi satu nomor urut**.

### C04 DNS
- **Primer:** RFC 1034 & RFC 1035 (Nov 1987) https://www.rfc-editor.org/rfc/rfc1034, https://www.rfc-editor.org/rfc/rfc1035 OK. RFC 2308 Negative Caching https://www.rfc-editor.org/rfc/rfc2308 OK. **RFC 9499** DNS Terminology (Mar 2024, menggantikan RFC 8499) https://www.rfc-editor.org/rfc/rfc9499 OK. RFC 2606 & RFC 6761 nama cadangan.
- **Batas penyederhanaan:** satu resolver rekursif, satu server per tingkat, tanpa glue, DNSSEC, QNAME minimisation (RFC 9156), anycast, atau EDNS. **NXDOMAIN (RCODE 3) adalah jawaban otoritatif "nama tidak ada"** dan boleh di-cache negatif (RFC 2308, TTL dari SOA). **Timeout bukan jawaban**: resolver mencoba server lain atau mengembalikan SERVFAIL. Batas waktu TTL: entri valid selama `umur < TTL` (konvensi, nyatakan).

### C05 Subnetting IPv4
- **Primer:** RFC 791 IPv4 https://www.rfc-editor.org/rfc/rfc791 OK. RFC 950 Subnetting https://www.rfc-editor.org/rfc/rfc950 OK. **RFC 4632 CIDR** https://www.rfc-editor.org/rfc/rfc4632 OK. **RFC 3021** /31 untuk point-to-point https://www.rfc-editor.org/rfc/rfc3021 OK. RFC 5737 alamat dokumentasi https://www.rfc-editor.org/rfc/rfc5737 OK. RFC 1918 alamat privat https://www.rfc-editor.org/rfc/rfc1918 OK.
- **Batas penyederhanaan:** IPv4 unicast saja. Tidak ada IPv6, VLSM otomatis, NAT, atau multicast/kelas D. Rumus host `2^(32−p) − 2` hanya untuk p ≤ 30. **/31** = 2 alamat yang keduanya dapat dipakai pada tautan point-to-point (RFC 3021). **/32** = satu alamat (host route/loopback). Notasi oktal/berawalan nol (`192.0.2.015`) **ditolak** karena ambigu antar-implementasi.

### C06 Topologi (host, switch, router, rute)
- **Primer:** RFC 1812 *Requirements for IP Version 4 Routers* https://www.rfc-editor.org/rfc/rfc1812 OK; RFC 4632 §5 (longest-prefix match); Kurose & Ross Bab 4–6.
- **Batas penyederhanaan:** rute statis saja (tanpa OSPF/BGP), switch belajar MAC secara ideal (tanpa STP, VLAN), ARP disederhanakan atau disembunyikan, tanpa TTL loop kecuali dinyatakan. **Komunikasi dua arah butuh rute pergi dan pulang**: menambah rute satu arah saja membuat permintaan sampai tetapi balasan gagal.

---

## 5. Bidang D · Basis data

### Rujukan bidang

| Sumber | Edisi | URL | Status |
|---|---|---|---|
| Silberschatz, Korth, Sudarshan, *Database System Concepts* | Edisi 7, McGraw-Hill 2019 | https://www.db-book.com/ | OK |
| Elmasri & Navathe, *Fundamentals of Database Systems* | Edisi 7, Pearson 2016 | — | BUKU |
| Codd, E. F. (1970) "A Relational Model of Data for Large Shared Data Banks", *CACM* 13(6):377–387 | — | https://doi.org/10.1145/362384.362685 | DOI |
| ISO/IEC 9075 (SQL), edisi 2023 | berbayar; acuan operasional memakai dokumentasi SQLite/PostgreSQL | — | BUKU |
| SQLite documentation | versi yang dibundel di sql.js (pin di lockfile) | https://sqlite.org/lang_select.html | OK |
| sql.js (SQLite → WebAssembly) | pin versi | https://sql.js.org/ | OK |

### D01 SQL Lab
- **Primer:** SQLite SQL dialect (https://sqlite.org/lang_select.html), sql.js.
- **Batas penyederhanaan:** SQLite in-memory di Web Worker. Dialek SQLite berbeda dari PostgreSQL/MySQL (tipe dinamis/*type affinity*, `||` untuk konkatenasi, tidak ada `GRANT`). Batas waktu, ukuran hasil, dan whitelist pernyataan diterapkan aplikasi, **bukan** fitur SQLite. Wajib menolak/menetralkan `ATTACH`, `DETACH`, `PRAGMA` yang menulis, `load_extension`, `VACUUM INTO`. Reset = memuat ulang seed, bukan `ROLLBACK`.
- **Catatan versi:** SQLite mendukung `RIGHT JOIN` dan `FULL OUTER JOIN` **sejak 3.39.0** **[dicek isi: release log 3.39.0]** (https://sqlite.org/releaselog/3_39_0.html). Versi sql.js yang dipilih harus membundel SQLite ≥ 3.39.0 bila D01/D02 menjalankan JOIN tersebut secara nyata.

### D02 JOIN
- **Primer:** Silberschatz-Korth-Sudarshan ed. 7 §4.1 (join expressions, outer join); SQLite lang_select §join.
- **Batas penyederhanaan:** join kesetaraan pada satu kolom. `NULL = NULL` bernilai UNKNOWN sehingga **tidak** berpasangan (logika tiga nilai SQL). Diagram Venn **menyesatkan** untuk kardinalitas karena duplikat menghasilkan perkalian baris, jadi visual utama harus garis antar-baris. Urutan baris hasil tanpa `ORDER BY` tidak dijamin.

### D03 Normalisasi (1NF, 2NF, 3NF)
- **Primer:** Codd, E. F. (1972) "Further Normalization of the Data Base Relational Model", dalam Rustin (ed.) *Data Base Systems*, Prentice-Hall (BUKU). Silberschatz-Korth-Sudarshan ed. 7 Bab 7 (FD, closure, dekomposisi lossless, 3NF synthesis).
- **Batas penyederhanaan:** FD **dinyatakan oleh skenario**, bukan disimpulkan dari data contoh (data contoh hanya bisa *membantah* FD, tidak membuktikannya). BCNF, 4NF, 5NF di luar cakupan inti (boleh disebut). Cek lossless memakai aturan biner: atribut bersama adalah superkey salah satu sisi.

### D04 Index
- **Primer:** Bayer, R. & McCreight, E. (1972) "Organization and maintenance of large ordered indexes", *Acta Informatica* 1:173–189, https://doi.org/10.1007/BF00288683 (DOI). Comer, D. (1979) "The Ubiquitous B-Tree", *ACM Computing Surveys* 11(2):121–137, https://doi.org/10.1145/356770.356776 (DOI). SQLite Query Planner https://sqlite.org/queryplanner.html OK, `EXPLAIN QUERY PLAN` https://sqlite.org/eqp.html OK. PostgreSQL Using EXPLAIN https://www.postgresql.org/docs/current/using-explain.html OK.
- **Batas penyederhanaan:** **model ilustratif** = hitungan halaman yang disentuh dengan fanout tetap, tanpa buffer pool, prefetch, statistik, atau biaya CPU. Query planner nyata memilih berdasarkan statistik dan konstanta biaya (mis. PostgreSQL `random_page_cost` vs `seq_page_cost`), dan bisa memilih scan walau indeks ada. Bila D01 menampilkan `EXPLAIN QUERY PLAN` SQLite, label harus jelas "rencana nyata SQLite" vs "model halaman ilustratif". **Indeks tidak selalu lebih cepat**, dan setiap indeks menambah biaya INSERT/UPDATE/DELETE.

### D05 Transaksi
- **Primer:** Berenson, Bernstein, Gray, Melton, O'Neil, O'Neil (1995) "A Critique of ANSI SQL Isolation Levels", *SIGMOD '95*, https://doi.org/10.1145/223784.223785 (DOI). Gray & Reuter, *Transaction Processing: Concepts and Techniques* (Morgan Kaufmann 1992) (BUKU). PostgreSQL Transaction Isolation https://www.postgresql.org/docs/current/transaction-iso.html OK. SQLite Isolation https://sqlite.org/isolation.html OK, SQLite Transaction https://sqlite.org/lang_transaction.html OK.
- **Batas penyederhanaan:** dua sesi simulasi dalam satu proses. Isolasi dimodelkan eksplisit (default yang diusulkan: **READ COMMITTED** untuk visualisasi dirty-read dicegah dan non-repeatable read terjadi). Implementasi nyata berbeda: PostgreSQL memperlakukan READ UNCOMMITTED sebagai READ COMMITTED; SQLite praktis *serializable* dengan satu penulis. Tidak ada WAL, lock manager, atau crash recovery. "Durability" hanya dijelaskan, tidak disimulasikan.

### D06 ERD
- **Primer:** Chen, P. P. (1976) "The Entity-Relationship Model—Toward a Unified View of Data", *ACM TODS* 1(1):9–36, https://doi.org/10.1145/320434.320440 (DOI). Silberschatz-Korth-Sudarshan ed. 7 Bab 6.
- **Batas penyederhanaan:** notasi tunggal (pilih crow's foot **atau** Chen, nyatakan). Tanpa entitas lemah/spesialisasi kecuali dinyatakan. Pemeriksaan FK = kecocokan tipe & keberadaan kunci yang dirujuk, bukan validasi DDL penuh. Keputusan desain (mis. KRS boleh mengulang mata kuliah di semester berbeda → PK memuat semester) harus disebut sebagai bagian dari skenario.

---

## 6. Bidang E · Matematika dan pengoptimalan

### Rujukan bidang

| Sumber | Edisi | URL | Status |
|---|---|---|---|
| Hillier & Lieberman, *Introduction to Operations Research* | Edisi 11, McGraw-Hill 2021 | — | BUKU |
| Taha, *Operations Research: An Introduction* | Edisi 10, Pearson 2017 | — | BUKU |
| Vanderbei, *Linear Programming: Foundations and Extensions* | Edisi 5, Springer 2020 | https://doi.org/10.1007/978-3-030-39415-8 | DOI (OK) |
| Dantzig, *Linear Programming and Extensions* | Princeton UP 1963 | — | BUKU |

### E01 Simpleks
- **Primer:** Dantzig (1963). Bland, R. G. (1977) "New finite pivoting rules for the simplex method", *Mathematics of Operations Research* 2(2):103–107, https://doi.org/10.1287/moor.2.2.103 (DOI). Vanderbei ed. 5 Bab 2–3. Hillier & Lieberman ed. 11 Bab 4.
- **Batas penyederhanaan:**
  - **Cakupan inti:** maksimisasi, kendala `≤` dengan RHS ≥ 0 sehingga basis awal = variabel slack (tanpa fase I).
  - **Fase I / Big-M:** kendala `≥` atau `=` dan RHS negatif membutuhkan fase I (variabel artifisial) atau Big-M. Jika tidak diimplementasikan, modul **harus menolak** dengan pesan jelas, tidak boleh diam-diam salah.
  - **Degenerasi:** rasio seri pada uji rasio menghasilkan basis dengan nilai 0. Aturan Dantzig dapat berputar (cycling). Aturan Bland menjamin terminasi. Aturan pivot yang dipakai wajib dinyatakan.
  - **Numerik:** solver nyata (HiGHS, Gurobi) memakai revised simplex, LU, toleransi floating-point, presolve, dan metode interior-point. Simulator sebaiknya memakai **pecahan rasional** agar tableau tepat, atau toleransi yang dinyatakan.

### E02 Pemrograman linear dua variabel (grafis)
- **Primer:** Hillier & Lieberman ed. 11 Bab 3; Vanderbei ed. 5 Bab 1–2.
- **Batas penyederhanaan:** dua variabel saja. Kanvas dibatasi viewport, sehingga daerah tak berbatas digambar terpotong dengan penanda "berlanjut". Teorema titik ekstrem berlaku bila optimum ada. Kasus yang harus dibedakan: infeasible, unbounded objective, multiple optima, dan unbounded region dengan optimum terbatas.

### E03 Gradient descent
- **Primer:** Boyd & Vandenberghe, *Convex Optimization* (Cambridge UP 2004, gratis daring) §9.3, https://web.stanford.edu/~boyd/cvxbook/ OK. Goodfellow, Bengio, Courville, *Deep Learning* (MIT Press 2016) Bab 4.3, https://www.deeplearningbook.org/ OK. Nocedal & Wright, *Numerical Optimization* ed. 2 (Springer 2006) (BUKU).
- **Batas penyederhanaan:** gradien analitik untuk fungsi contoh 1D/2D, langkah tetap, tanpa momentum/Adam/line search kecuali dinyatakan. Konvergensi ke minimum global hanya dijamin untuk fungsi konveks dengan laju memadai. Pada fungsi non-konveks GD bisa terjebak di minimum lokal atau titik pelana. Floating-point: gunakan toleransi (mis. 1e-9) di pembanding.

### E04 Algoritma genetika
- **Primer:** Holland, *Adaptation in Natural and Artificial Systems* (U. Michigan Press 1975; MIT Press 1992) (BUKU). Goldberg, *Genetic Algorithms in Search, Optimization, and Machine Learning* (Addison-Wesley 1989) (BUKU). Mitchell, *An Introduction to Genetic Algorithms* (MIT Press 1996) (BUKU).
- **Batas penyederhanaan:** kromosom biner pendek, fitness sederhana (mis. OneMax atau fungsi 1D terkodekan). Hasil bergantung PRNG ber-seed. **GA adalah heuristik tanpa jaminan optimum global.** Tanpa elitisme, fitness terbaik dapat turun antar-generasi.

### E05 Traveling Salesman
- **Primer:** Applegate, Bixby, Chvátal, Cook, *The Traveling Salesman Problem: A Computational Study* (Princeton UP 2006) (BUKU). Croes, G. A. (1958) "A method for solving traveling-salesman problems", *Operations Research* 6(6):791–812, https://doi.org/10.1287/opre.6.6.791 (DOI) (2-opt). Held & Karp (1962) "A dynamic programming approach to sequencing problems", *J. SIAM* 10(1):196–210, https://doi.org/10.1137/0110015 (DOI).
- **Batas penyederhanaan:** jarak Euclidean simetris pada bidang. Solusi eksak (brute force atau Held-Karp) **hanya untuk n kecil** (diusulkan n ≤ 9 untuk brute force: 8!/2 = 20.160 tur; Held-Karp O(n²2ⁿ) hingga ~n=12). Solver nyata (Concorde, LKH) memakai branch-and-cut dan heuristik Lin-Kernighan. Selisih terhadap optimum hanya tampil bila acuan eksak tersedia.

### E06 Transportasi (NWC, Least Cost, VAM)
- **Primer:** Hitchcock, F. L. (1941) "The distribution of a product from several sources to numerous localities", *J. Math. Phys.* 20:224–230, https://doi.org/10.1002/sapm1941201224 (DOI). Reinfeld & Vogel, *Mathematical Programming* (Prentice-Hall 1958) (VAM) (BUKU). Taha ed. 10 Bab 5; Hillier & Lieberman ed. 11 Bab 9.
- **Batas penyederhanaan:** NWC, Least Cost, dan VAM menghasilkan **solusi awal layak**, bukan optimum terbukti. Optimalitas memerlukan uji MODI/stepping-stone (jika diimplementasikan) atau pembanding LP. Ketidakseimbangan diatasi dengan dummy berbiaya 0 (atau penalti jika skenario menyebut). Tie-break Least Cost dan VAM **mempengaruhi hasil** dan wajib dinyatakan. Degenerasi (sel terisi < m+n−1) harus ditandai.

### E07 Matriks & transformasi 2D
- **Primer:** Strang, *Introduction to Linear Algebra* ed. 6 (Wellesley-Cambridge 2023), https://math.mit.edu/~gs/linearalgebra/ (TO, cek manual). MIT OCW 18.06 Linear Algebra, https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/ OK.
- **Batas penyederhanaan:** matriks 2×2 (dan 3×3 homogen jika translasi didukung, nyatakan). Konvensi **vektor kolom**, `p' = M·p`. "Terapkan S lalu R" = `R·S`. Grafika nyata (CSS/Canvas/WebGL) memakai konvensi berbeda-beda (baris vs kolom, sumbu y ke bawah di layar). Sumbu y layar harus dijelaskan.

### E08 Probabilitas
- **Primer:** Grinstead & Snell, *Introduction to Probability* (AMS, GFDL), https://math.dartmouth.edu/~prob/prob/prob.pdf OK. Blitzstein & Hwang, *Introduction to Probability* ed. 2 (CRC 2019) (BUKU). OpenIntro Statistics ed. 4, https://www.openintro.org/book/os/ OK.
- **Batas penyederhanaan:** koin/dadu ideal (fair) dari PRNG ber-seed. **Hukum bilangan besar** menyatakan konvergensi dalam probabilitas/hampir pasti, **bukan** mendekat monoton di setiap langkah. Gambler's fallacy harus diluruskan. Histogram sampel dan nilai teoritis tampil terpisah.

---

## 7. Bidang F · Rekayasa perangkat lunak dan cloud

### Rujukan bidang

| Sumber | Edisi | URL | Status |
|---|---|---|---|
| Humble & Farley, *Continuous Delivery* | Addison-Wesley 2010 | — | BUKU |
| Beyer et al. (ed.), *Site Reliability Engineering* (Google) | O'Reilly 2016, gratis daring | https://sre.google/sre-book/load-balancing-frontend/ | OK |
| Newman, *Building Microservices* | Edisi 2, O'Reilly 2021 | — | BUKU |
| Nygard, *Release It!* | Edisi 2, Pragmatic 2018 | — | BUKU |
| NIST SP 800-145 *The NIST Definition of Cloud Computing* | Sep 2011 | https://csrc.nist.gov/pubs/sp/800/145/final | OK |

### F01 GitVisualizer
- **Primer:** §1.1 (dokumentasi Git, *Pro Git*).
- **Batas penyederhanaan:**
  - **Subset perintah terdokumentasi** (lihat Master Prompt "Modul acuan F01" butir 2). Opsi lain → pesan saran, **state tidak berubah**.
  - **Hash commit simulasi** = pengenal deterministik pendek, **bukan** SHA-1/SHA-256 Git asli. Tidak boleh diklaim sama dengan hash Git nyata. Konsep yang dipertahankan: isi + parent + metadata berbeda → hash berbeda (sehingga rebase menghasilkan hash baru).
  - Penyimpanan objek: snapshot per file (konseptual, sesuai *Pro Git* §1.3 "snapshots, not differences"). Tidak ada packfile, delta, atau `.git` nyata.
  - Merge 3-way berbasis baris sederhana. Git nyata memakai strategi `ort` dengan deteksi rename dan algoritma diff (Myers/histogram), sehingga batas hunk konflik bisa berbeda dari Git asli pada kasus rumit. Kasus rumit dibatasi secara transparan.
  - `pull` = `fetch` + `merge` (default simulator). Git nyata modern mewajibkan konfigurasi `pull.rebase`/`pull.ff` dan dapat menolak pull divergen tanpa konfigurasi. Perbedaan ini wajib disebut.
  - Tidak ada reflog UI, stash, tag, submodule, hooks, atau autentikasi remote kecuali dinyatakan. Remote = objek fiktif di memori.
  - **Keamanan:** tidak ada `eval`, shell, atau proses OS. Parser token terbatas.

### F02 API Playground
- **Primer:** RFC 9110 (§9.2 safe & idempotent methods, §9.3.4 PUT, §15 status codes) https://www.rfc-editor.org/rfc/rfc9110 OK. RFC 5789 PATCH https://www.rfc-editor.org/rfc/rfc5789 OK. **RFC 7396 JSON Merge Patch** https://www.rfc-editor.org/rfc/rfc7396 OK. RFC 6902 JSON Patch https://www.rfc-editor.org/rfc/rfc6902 OK. **RFC 9457 Problem Details** (menggantikan RFC 7807) https://www.rfc-editor.org/rfc/rfc9457 OK. RFC 6585 (429) https://www.rfc-editor.org/rfc/rfc6585 OK. Fielding (2000) disertasi REST https://ics.uci.edu/~fielding/pubs/dissertation/top.htm OK. OpenAPI Specification https://spec.openapis.org/oas/latest.html OK. MDN HTTP status reference https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status OK (sekunder).
- **Batas penyederhanaan:** layanan fiktif in-memory, **tidak ada request jaringan**. Semantik PUT (replace penuh) dan PATCH (merge patch) **ditentukan kontrak contoh**. API nyata sering tidak konsisten (PUT parsial, PATCH dengan JSON Patch). Status kode mengikuti RFC 9110, tetapi pilihan 400 vs 422 adalah keputusan kontrak.

### F03 CI/CD
- **Primer:** Humble & Farley (2010). Fowler, "Continuous Integration" (2024 rev.) https://martinfowler.com/articles/continuousIntegration.html OK. GitHub Actions workflow syntax (`needs`, `if: always()`) dan Secure use (§1.4).
- **Batas penyederhanaan:** pipeline linear dengan gate. Runner, cache, matrix, secret, dan artefak nyata tidak dijalankan. Durasi adalah angka simulasi. **Rollback = menunjuk kembali ke artefak lama yang sudah ada** (bukan build ulang). Pada platform nyata, rollback juga harus mempertimbangkan migrasi database yang tidak reversibel.

### F04 Docker
- **Primer:** Docker Docs: Understanding image layers https://docs.docker.com/get-started/docker-concepts/building-images/understanding-image-layers/ OK; Volumes https://docs.docker.com/engine/storage/volumes/ OK; Storage drivers (writable container layer) https://docs.docker.com/engine/storage/drivers/ OK; Dockerfile reference https://docs.docker.com/reference/dockerfile/ OK; Build cache https://docs.docker.com/build/cache/ OK; Networking (port publishing) https://docs.docker.com/engine/network/ OK. OCI Image Spec https://github.com/opencontainers/image-spec OK.
- **Batas penyederhanaan:** **tidak menjalankan Docker atau shell.** Layer divisualisasikan per instruksi yang mengubah filesystem (`RUN`, `COPY`, `ADD`). Instruksi metadata (`CMD`, `ENV`, `EXPOSE`, `WORKDIR`, dst.) dicatat sebagai konfigurasi, bukan layer isi (catatan: BuildKit dapat membuat layer kosong/metadata, sehingga representasinya disederhanakan). Union filesystem (overlay2) tidak dimodelkan rinci. `EXPOSE` **tidak** mempublikasikan port. Hanya `-p host:container` yang mempublikasikan.

### F05 Arsitektur cloud
- **Primer:** NIST SP 800-145. AWS Well-Architected Framework https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html OK. Google Cloud Architecture Framework https://cloud.google.com/architecture/framework OK. Azure Well-Architected https://learn.microsoft.com/en-us/azure/well-architected/ OK.
- **Batas penyederhanaan:** komponen generik **tanpa merek vendor** (CDN, LB, compute, cache, DB, object storage). Angka latensi/biaya = **estimasi berdasar asumsi yang ditampilkan**, bukan telemetri. Tidak ada pembuatan infrastruktur. Tidak ada harga nyata.

### F06 Load balancer
- **Primer:** Google SRE Book Bab 19 "Load Balancing at the Frontend" & Bab 20 "Load Balancing in the Datacenter" https://sre.google/sre-book/load-balancing-datacenter/ OK. NGINX upstream module (round robin berbobot, `least_conn`, `max_fails`) https://nginx.org/en/docs/http/ngx_http_upstream_module.html OK. Envoy load balancers https://www.envoyproxy.io/docs/envoy/latest/intro/arch_overview/upstream/load_balancing/load_balancers OK.
- **Batas penyederhanaan:** waktu diskret (tick), layanan deterministik, health check biner dengan ambang (mis. 3 gagal → unhealthy). LB nyata memakai health check aktif + pasif, slow start, outlier detection, koneksi persisten, dan distribusi lintas zona. Weighted RR punya banyak varian (blok vs **smooth WRR** ala NGINX). Varian wajib dinyatakan.
- **Invarian:** `masuk = selesai + antre + aktif + gagal`, keempatnya saling eksklusif. Retry dihitung sebagai **request baru** atau **atribut request yang sama**, pilih satu dan nyatakan (lihat RV-W0-009).

### F07 Cache
- **Primer:** RFC 9111 HTTP Caching (freshness, `max-age`, validasi). Microsoft Azure Architecture Center: Cache-Aside pattern https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside OK. Belady (1966) untuk MIN/LRU (lihat B04).
- **Batas penyederhanaan:** satu node cache, kebijakan eviction tunggal (LRU default), TTL berbasis jam simulasi, pola cache-aside. Cache terdistribusi nyata memiliki replikasi, konsistensi eventual, stampede/thundering herd, dan negative caching. **Rasio hit dengan 0 request tidak terdefinisi**: tampilkan "—"/"belum ada data", bukan 0% atau NaN.

### F08 Microservices
- **Primer:** Nygard *Release It!* ed. 2 (circuit breaker). Fowler, "CircuitBreaker" https://martinfowler.com/bliki/CircuitBreaker.html OK. Azure patterns: Circuit Breaker https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker OK, Retry https://learn.microsoft.com/en-us/azure/architecture/patterns/retry OK. AWS Builders' Library: "Timeouts, retries, and backoff with jitter" https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/ OK; "Making retries safe with idempotent APIs" https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/ OK. Google SRE Book Bab 22 "Addressing Cascading Failures" https://sre.google/sre-book/addressing-cascading-failures/ OK. IETF **draft** *The Idempotency-Key HTTP Header Field*, versi **-09**, status *Active Internet-Draft* **[dicek isi]** https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/ OK. Ini masih draft dan **bukan RFC**, jadi jangan disebut standar.
- **Batas penyederhanaan:** layanan fiktif, jaringan deterministik (latensi/gagal dari skenario ber-seed). Tidak ada service mesh, tracing nyata (OpenTelemetry hanya konsep), atau konsistensi terdistribusi (saga/outbox hanya disebut). Ambang circuit breaker (mis. 5 gagal beruntun, cool-down 30 detik simulasi, 1 percobaan half-open) adalah parameter pengajaran.

---

## 8. Matriks ringkas 41 ID

| ID | Sumber primer utama | Oracle | Batas inti (ringkas) |
|---|---|---|---|
| A01 | CLRS4 Bab 2, 7; Hoare 1962 | ORC-A01 | hitungan operasi ≠ waktu; varian dinyatakan |
| A02 | Dijkstra 1959; Hart-Nilsson-Raphael 1968 | ORC-A02 | A* optimal hanya dgn heuristik admissible |
| A03 | CLRS4 §10.1 | ORC-A03 | kapasitas visual; underflow tanpa ubah state |
| A04 | CLRS4 §10.2 | ORC-A04 | pointer konseptual, tanpa memori nyata |
| A05 | Adelson-Velsky & Landis 1962; CLRS4 Bab 12 | ORC-A05 | duplikat ditolak; successor untuk delete |
| A06 | CLRS4 §2.3; SICP §1.2 | ORC-A06 | batas kedalaman pengajaran |
| A07 | CLRS4 Bab 3; Knuth 1976 | ORC-A07 | asimtotik ≠ hitungan ≠ waktu perangkat |
| B01 | Silberschatz OSC10 Bab 5; OSTEP 7 | ORC-B01 | burst diketahui; 1 CPU; CS = 0 |
| B02 | OSC10 §9.2; OSTEP 17 | ORC-B02 | tanpa header/alignment/paging |
| B03 | Coffman et al. 1971; OSC10 Bab 8 | ORC-B03 | siklus ⇒ deadlock hanya single-instance |
| B04 | Belady 1966; OSC10 §10.4 | ORC-B04 | OPT tidak online; tanpa dirty bit |
| B05 | OSC10 §3.1; OSTEP 4 | ORC-B05 | model 5 state |
| B06 | OSC10 §11.2; OSTEP 37 | ORC-B06 | jarak silinder saja; tak relevan untuk SSD |
| C01 | RFC 9110/9111/8446/9000 | ORC-C01 | TLS konseptual; urutan linear |
| C02 | ITU-T X.200; RFC 1122 | ORC-C02 | OSI referensi, bukan implementasi |
| C03 | RFC 9293; RFC 6298 | ORC-C03 | ISN tetap (nyata: acak) |
| C04 | RFC 1034/1035/2308/9499 | ORC-C04 | 1 server/tingkat, tanpa DNSSEC |
| C05 | RFC 4632/950/3021/5737 | ORC-C05 | IPv4 saja; /31 & /32 khusus |
| C06 | RFC 1812; RFC 4632 | ORC-C06 | rute statis; tanpa STP/VLAN |
| D01 | SQLite docs; sql.js | ORC-D01 | dialek SQLite; whitelist aplikasi |
| D02 | Silberschatz DSC7 §4.1 | ORC-D02 | NULL tidak berpasangan |
| D03 | Codd 1970/1972; DSC7 Bab 7 | ORC-D03 | FD dari skenario, bukan data |
| D04 | Bayer-McCreight 1972; Comer 1979 | ORC-D04 | model halaman ≠ query plan |
| D05 | Berenson et al. 1995 | ORC-D05 | isolasi dimodelkan eksplisit |
| D06 | Chen 1976; DSC7 Bab 6 | ORC-D06 | satu notasi |
| E01 | Dantzig 1963; Bland 1977 | ORC-E01 | fase I/degenerasi dinyatakan |
| E02 | Hillier-Lieberman 11 Bab 3 | ORC-E02 | 2 variabel, kanvas terpotong |
| E03 | Boyd-Vandenberghe §9.3 | ORC-E03 | langkah tetap, toleransi numerik |
| E04 | Holland 1975; Goldberg 1989 | ORC-E04 | tanpa jaminan optimum global |
| E05 | Croes 1958; Held-Karp 1962 | ORC-E05 | eksak hanya n kecil |
| E06 | Hitchcock 1941; Taha 10 Bab 5 | ORC-E06 | solusi awal ≠ optimum |
| E07 | Strang ed. 6; MIT 18.06 | ORC-E07 | vektor kolom; y-layar |
| E08 | Grinstead-Snell; OpenIntro | ORC-E08 | LLN bukan monoton |
| F01 | git-scm docs; Pro Git 2 | ORC-F01 | subset; hash simulasi |
| F02 | RFC 9110/7396/9457 | ORC-F02 | layanan fiktif; kontrak contoh |
| F03 | Humble-Farley 2010; GH Actions | ORC-F03 | rollback = artefak lama |
| F04 | Docker Docs; OCI | ORC-F04 | tanpa eksekusi Docker |
| F05 | NIST 800-145; Well-Architected | ORC-F05 | estimasi ≠ telemetri |
| F06 | SRE Book 19–20; NGINX | ORC-F06 | tick diskret; varian WRR |
| F07 | RFC 9111; Cache-Aside | ORC-F07 | 1 node; hit ratio 0 req = n/a |
| F08 | Nygard; AWS Builders' Library; IETF draft | ORC-F08 | Idempotency-Key masih draft |

## 9. Catatan verifikasi & keterbatasan dokumen ini

- Pemeriksaan URL pada 2026-12-22: 171 URL dicek otomatis (166 daftar awal + RFC 5789, RFC 1812, RFC 9156, SQLite release log 3.39.0, GIS HTML reference). Semua yang ditandai OK merespons 200. Semua DOI terdaftar (302 dari doi.org). Halaman penerbit (MIT Press, ACM, IEEE, INFORMS, SIAM, Springer, Wiley, OUP, ISO) menolak pemeriksa otomatis (403). `math.mit.edu/~gs/linearalgebra/` timeout dua kali.
- Nomor bab/halaman buku teks ditulis dari pengetahuan reviewer dan **belum** dicocokkan dengan salinan fisik. Sebelum materi publik mengutip nomor bab, cocokkan dengan edisi yang tersedia. Jika berbeda, perbaiki di sini (satu sumber kebenaran).
- Dokumen ini tidak menetapkan lisensi atau mengizinkan penyalinan isi sumber mana pun.
