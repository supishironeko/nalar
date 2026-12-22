# CURRICULUM_ORACLE — Oracle uji independen

| Kolom | Nilai |
|---|---|
| Pemilik berkas | @Opus 5.5 (Validator Akademik / QA) |
| Gelombang | 0 (baseline), dipakai oleh Gelombang 1–6 |
| Tanggal | 2026-12-22 |
| Status | Proposal oracle. Konvensi menunggu konfirmasi di `docs/CONTRACTS.md` |

## 0. Aturan pemakaian oracle

1. **Oracle dihitung dari prinsip dasar, tidak dari kode mesin.** Semua angka di bawah dihitung manual oleh reviewer pada Gelombang 0, sebelum mesin simulasi ada. Lalu dicek silang dengan skrip sekali-pakai di direktori kerja reviewer (di luar repo, tidak mengimpor paket proyek). Skrip itu **bukan** implementasi acuan dan tidak boleh disalin ke `packages/`.
2. **Tes menyalin nilai literal**, bukan memanggil fungsi pembantu yang juga dipakai mesin. Contoh: `expect(result.avgWaiting).toBe(2.5)` dengan komentar `// ORC-B01-FCFS`.
3. **Konvensi ditulis per modul.** Jika CONTRACTS.md memilih konvensi lain, oracle **dihitung ulang oleh reviewer**, lalu nilai di sini diperbarui dan entri baru dicatat di `docs/REVIEW.md`. Mesin tidak boleh dipakai untuk "mengisi" nilai baru.
4. **ID oracle** `ORC-<ID>-<slug>` dirujuk dari tes (`describe('ORC-A05-LL')`) dan dari `docs/ACCEPTANCE.md`.
5. **Toleransi numerik:** nilai rasional ditulis sebagai pecahan/desimal tepat. Nilai irasional (jarak Euclidean) dibandingkan dengan toleransi absolut **1e-4** kecuali disebut lain.
6. Contoh nama orang dan data adalah **fiktif**. Alamat IP memakai blok dokumentasi RFC 5737. Nama domain memakai `.test`/`.example`.

---

## F01 · GitVisualizer (modul acuan)

Notasi: `HEAD`, `index`, `WT` (working tree) ditulis sebagai isi `index.html`. Commit diberi label `C0`, `C1`, …. Hash simulasi tidak dinilai sebagai string, hanya identitas/perbedaannya.

### ORC-F01-SNAPSHOT · Versi A/B/C (eksperimen utama)

Kondisi awal: `index.html` = **A**, sudah di-commit (`C1`). Cabang `main`.

| Langkah | Perintah | WT | index | HEAD (`C?`) | `git diff` (WT vs index) | `git diff --staged` (index vs HEAD) | `git status` |
|---|---|---|---|---|---|---|---|
| 0 | — | A | A | A (`C1`) | kosong | kosong | bersih |
| 1 | edit → B | **B** | A | A | A→B | kosong | modified, not staged |
| 2 | `git add index.html` | B | **B** | A | kosong | A→B | staged |
| 3 | edit → C | **C** | B | A | B→C | A→B | staged **dan** modified |
| 4 | `git commit -m "…"` | C | B | **B** (`C2`, parent `C1`) | B→C | kosong | modified, not staged |

Pernyataan yang diuji:
- Sebelum commit: **WT = C, index = B, HEAD = A**. Sesudah: **HEAD = B, index = B, WT = C**.
- `git add` **menyalin** snapshot ke index. File di WT **tetap ada** dan tidak berubah.
- Commit tanpa `-a` mengambil **isi index**, bukan WT.
- Jumlah commit naik tepat 1. `C2.parent = C1`.

### ORC-F01-CHALLENGE · Tantangan "Kenapa perbaikan terakhir belum masuk commit?"

Awal: `C1` berisi `index.html="Beranda"`, `draft.txt="d0"`. WT: `index.html="Beranda kelas A"`, `draft.txt="d1"` (keduanya **belum** di-stage di preset misi). Index = HEAD.

- Prediksi (varian cerita, sebelum misi): bila index berisi "Beranda kelas" dan WT "Beranda kelas A", commit merekam **"Beranda kelas"**.
- Kondisi lulus misi (dinilai dari state, bukan string perintah):
  1. Commit baru `Cn` dengan `Cn.parent = HEAD lama`.
  2. `Cn:index.html = "Beranda kelas A"`.
  3. `Cn:draft.txt = "d0"` (sama dengan commit sebelumnya).
  4. `WT:draft.txt = "d1"` masih ada.
- Strategi sah (semua harus lulus): `git add index.html` → `git commit -m …`; atau `git add .` → `git restore --staged draft.txt` → `git commit -m …`. Strategi gagal: `git add .` → `git commit` (Cn:draft.txt = "d1"). Simulator menjelaskan efeknya dan mengizinkan perbaikan (mis. commit baru yang mengembalikan draft, atau ulang dari preset).

### ORC-F01-BRANCH · `branch` vs `switch -c`

Awal: `main → C1`, `HEAD → main`.

| Perintah | Ref baru | HEAD | Jumlah commit | WT/index |
|---|---|---|---|---|
| `git branch fitur` | `fitur → C1` | **tetap `main`** | tetap | tetap |
| `git switch -c fitur-login` | `fitur-login → C1` | **`fitur-login`** | tetap (tidak ada commit baru) | tetap |
| `git switch -c fitur-login` (lagi) | error: cabang sudah ada | tetap | tetap | tetap |
| `git switch tidak-ada` | error | tetap | tetap | tetap |

### ORC-F01-FF · Fast-forward

`main → C1`; `fitur → C2` (`C2.parent = C1`); `HEAD → main`. `git merge fitur`:
- `main → C2`. **Tidak ada commit baru** (jumlah commit tetap 2). Pesan "Fast-forward".

### ORC-F01-3WAY · Merge commit dua parent

`C1` → `main: C3` (ubah `a.txt`), `fitur: C2` (ubah `b.txt`). `HEAD → main`. `git merge fitur`:
- Merge base = `C1`. Commit baru `M` dengan **parent[0] = C3, parent[1] = C2**. `main → M`. Jumlah commit +1.
- `M:a.txt = C3:a.txt`, `M:b.txt = C2:b.txt`.
- Varian baris berbeda dalam satu file: base `L1="x"\nL2="y"`, main ubah L1, fitur ubah L2 → merge bersih, hasil memuat kedua perubahan.

### ORC-F01-CONFLICT · Konflik baris yang sama

Base `index.html`: `Judul: Beranda`. `main`: `Judul: Beranda Utama`. `fitur`: `Judul: Halaman Awal`. Di `main`, `git merge fitur`:

```text
<<<<<<< HEAD
Judul: Beranda Utama
=======
Judul: Halaman Awal
>>>>>>> fitur
```

- Status: merge **berlangsung** (ada MERGE_HEAD), file `both modified`, `main` **belum** bergerak, belum ada commit baru.
- `git commit` sebelum resolusi → ditolak (masih ada konflik).
- Resolusi: edit file (marker hilang) → `git add index.html` → `git commit` → `M` dengan dua parent.
- `git merge --abort` → WT, index, dan HEAD kembali persis seperti sebelum merge.
- `git add` pada file yang masih memuat marker **diterima** (Git asli juga menerimanya). Simulator boleh memberi peringatan pedagogis, tetapi tidak boleh menolak seolah Git asli menolak.

### ORC-F01-REBASE · Identitas commit baru

`C1` → `main: C3`, `fitur: C2` (C2 mengubah `b.txt`). `git switch fitur`, `git rebase main`:
- Hasil: `C2'` dengan **parent = C3**, `id(C2') ≠ id(C2)`, `fitur → C2'`.
- `C2':b.txt = C2:b.txt` dan `C2':a.txt = C3:a.txt` (isi tepat).
- `main` tetap `C3`. `C2` lama tidak lagi dapat dicapai dari cabang mana pun (di Git asli masih ada di reflog).
- Jumlah commit yang **dapat dicapai** dari `fitur`: 3 (`C1, C3, C2'`).

### ORC-F01-REMOTE · fetch, pull, push ditolak

Awal: `origin/main = main = C1` (lokal dan remote sinkron). Lalu remote mendapat `R1` (parent `C1`).

| Langkah | Lokal `main` | `origin/main` (remote-tracking) | WT | Remote `main` |
|---|---|---|---|---|
| `git fetch` | **C1 (tetap)** | **R1** | tetap | R1 |
| `git pull` (= fetch + merge, FF) | **R1** | R1 | berisi R1 | R1 |

Push ditolak: lokal membuat `L1` (parent `C1`) **dan** remote sudah `R1`:
- `git push` → **ditolak (non-fast-forward)**. Remote tetap `R1`. Tidak ada objek remote yang berubah.
- Pemulihan: `git fetch` + `git merge origin/main` → `M(L1, R1)` → `git push` sukses, remote `main → M`. Atau `git pull --rebase` (jika didukung) → `L1'` parent `R1` → push sukses.

### ORC-F01-EDGE · Keadaan tanpa commit & error

- Repo baru `git init`: `git status` menyatakan belum ada commit. `git log` → error "belum ada commit" tanpa mengubah state.
- `git commit -m "x"` dengan index sama dengan HEAD → "nothing to commit". State tetap.
- `git commit` tanpa `-m` → simulator menolak dengan saran (tidak ada editor), state tetap.
- Opsi tak didukung (mis. `git commit --amend`, `git reset --hard`) → pesan saran. **State tetap** (bandingkan deep-equal sebelum/sesudah).
- `git restore --staged f` → `index:f = HEAD:f`, WT tetap. `git restore f` → `WT:f = index:f`. Beri label **destruktif di Git asli** (perubahan WT hilang).

---

## A · Algoritma dan struktur data

### ORC-A01 · Sorting
Konvensi: perbandingan = satu evaluasi `a[i] > a[j]` (atau `<`). Tukar = pertukaran dua posisi. Bubble memakai batas menyusut + early exit. Insertion menghitung *shift*.

| Kasus | Input | Output (semua algoritma) |
|---|---|---|
| kosong | `[]` | `[]` (0 perbandingan) |
| tunggal | `[7]` | `[7]` (0 perbandingan) |
| duplikat & negatif | `[5, -1, 3, -1, 0]` | `[-1, -1, 0, 3, 5]` |

Hitungan pembeda:
- Bubble `[3,2,1]`: **3 perbandingan, 3 tukar**. Bubble `[1,2,3,4]` (early exit): **3 perbandingan, 0 tukar**.
- Selection `n=4` (input apa pun): **6 perbandingan** (= n(n−1)/2). `[4,3,2,1]`: **2 tukar** (tukar hanya bila indeks minimum ≠ i).
- Insertion `[4,3,2,1]`: **6 perbandingan, 6 shift**. Insertion `[1,2,3,4]`: **3 perbandingan, 0 shift**.
- Merge (top-down, belah tengah kiri ⌊n/2⌋) `[1,3,2,4]`: **5 perbandingan**. `[4,3,2,1]`: **4 perbandingan**.
- Stabilitas: input `[(2,a),(1,x),(2,b)]` diurut berdasarkan kunci → Merge/Insertion: `[(1,x),(2,a),(2,b)]`. Selection pada input ini menghasilkan `[(1,x),(2,a),(2,b)]` juga, sehingga contoh ketidakstabilan Selection: `[(2,a),(2,b),(1,x)]` → `[(1,x),(2,b),(2,a)]`.
- Invarian semua algoritma: output **non-menurun** dan **multiset sama** dengan input.

### ORC-A02 · Pathfinding
Grid 3×3, koordinat `(baris, kolom)`. S = (0,0), G = (0,2). Bobot sel (0,1) = **10**, sel lain = 1. Biaya = jumlah bobot sel yang **dimasuki**. Gerak 4 arah.

| Algoritma | Jalur | Langkah | Biaya |
|---|---|---|---|
| BFS | S→(0,1)→G | **2** | 11 |
| Dijkstra | S→(1,0)→(1,1)→(1,2)→G | 4 | **4** |
| A* (h = Manhattan × bobot minimum 1, admissible) | sama dengan Dijkstra | 4 | **4** |
| A* (h = 10 × Manhattan, **tidak admissible**) | S→(0,1)→G | 2 | **11 (tidak optimal)** |
| DFS | bergantung urutan tetangga | — | tidak dijamin optimal |

- Jalur buntu: tembok `{(0,1), (1,2)}` dengan G di (0,2). Tetangga G hanya (0,1) dan (1,2), keduanya tembok, sehingga **tidak ada jalur**. Semua algoritma melaporkan "tidak terjangkau" dan menampilkan sel yang sudah dijelajahi.
- Bobot negatif → **ditolak** oleh validasi.

### ORC-A03 · Stack & Queue
- Stack: push A, push B, pop → **B**. Queue: enqueue A, enqueue B, dequeue → **A**.
- `pop`/`dequeue`/`peek` pada struktur kosong → error, **ukuran tetap 0**, state deep-equal sebelum/sesudah.
- `peek` tidak mengubah ukuran.

### ORC-A04 · Linked list (singly, dengan `head` dan `tail`)
| Awal | Operasi | Hasil | head | tail | size |
|---|---|---|---|---|---|
| 10→20→30 | hapus head | 20→30 | 20 | 30 | 2 |
| 10→20→30 | hapus tail | 10→20 | 10 | 20 (`20.next = null`) | 2 |
| 7 | hapus 7 | kosong | null | **null** | 0 |
| kosong | hapus | error, state tetap | null | null | 0 |
| 10→20→30 | sisip 25 setelah 20 | 10→20→25→30 | 10 | 30 | 4 |

Invarian: jumlah node yang dijelajahi dari head = `size`. `tail.next = null`.

### ORC-A05 · BST & AVL
Konvensi: duplikat **ditolak** (state tetap). Delete dua anak memakai **successor in-order**.

AVL, empat pola rotasi (akar akhir selalu 20, preorder `[20, 10, 30]`):

| Urutan insert | Kasus | Rotasi |
|---|---|---|
| 30, 20, 10 | **LL** | rotasi kanan di 30 |
| 10, 20, 30 | **RR** | rotasi kiri di 10 |
| 30, 10, 20 | **LR** | kiri di 10, lalu kanan di 30 |
| 10, 30, 20 | **RL** | kanan di 30, lalu kiri di 10 |

- AVL insert 1..7 berurutan → pohon sempurna, akar **4**, preorder `[4, 2, 1, 3, 6, 5, 7]`. Rotasi RR di 1, 3, 2, 5 (4 rotasi tunggal).
- AVL 30, 20, 10, lalu 20 lagi → duplikat ditolak, pohon tetap.
- **BST** (tanpa penyeimbangan) 30, 20, 10 → rantai kiri, tinggi 3 (daun = 1), akar **30**. Ini pembeda BST vs AVL.
- BST dari 50, 30, 70, 20, 40, 60, 80:
  - inorder `20 30 40 50 60 70 80`; preorder `50 30 20 40 70 60 80`; postorder `20 40 30 60 80 70 50`; level-order `50 30 70 20 40 60 80`.
  - delete 50 (dua anak, successor) → akar **60**, inorder `20 30 40 60 70 80`.

### ORC-A06 · Rekursi
- `fact(0) = 1`, `fact(1) = 1`, `fact(5) = 120`. Jumlah frame `fact(n)` = n + 1 (basis `n == 0`).
- Fibonacci naif, `fib(0)=0, fib(1)=1`: `fib(5) = 5`. Jumlah panggilan `C(n) = C(n−1) + C(n−2) + 1`, `C(0)=C(1)=1` → `C(5) = 15`. Kedalaman maksimum `fib(5)` = 5 frame.
- Input di atas batas kedalaman (mis. `fact(-1)` atau `n > batas`) → ditolak **sebelum** rekursi dimulai.
- Jejak dapat dibalik: langkah mundur dari "return fact(3)=6" kembali ke frame `fact(3)` dengan nilai lokal yang sama.

### ORC-A07 · Big O
- Loop tunggal `for i<n`: n langkah. n = 0 → **0 langkah** (tanpa error).
- Loop bersarang penuh n = 10 → **100**. Segitiga `for j<i` n = 10 → **45**.
- Binary search terburuk, n = 1000 → **10** perbandingan (⌊log₂1000⌋ + 1). n = 1 → 1. n = 0 → 0 (tidak ada elemen).
- `log₂(0)` tidak terdefinisi → kurva log dimulai dari n = 1.
- `100n` vs `n²`: sama di **n = 100**. Untuk n < 100, `n²` lebih kecil. Ini pembeda asimtotik vs nilai konkret.
- `2n² + 3n + 1` ∈ Θ(n²).

---

## B · Sistem operasi

### ORC-B01 · CPU scheduling
Data (prioritas: **angka kecil = tinggi**; tie-break: arrival, lalu ID):

| Proses | Arrival | Burst | Prioritas |
|---|---|---|---|
| P1 | 0 | 5 | 2 |
| P2 | 1 | 3 | 1 |
| P3 | 2 | 1 | 3 |
| P4 | 12 | 2 | 1 |

Rumus: `TAT = CT − AT`; `WT = TAT − BT`; `RT = start pertama − AT`.

| Algoritma | Gantt | CT (P1,P2,P3,P4) | WT | avg WT | avg TAT | avg RT |
|---|---|---|---|---|---|---|
| FCFS | P1 0–5, P2 5–8, P3 8–9, **idle 9–12**, P4 12–14 | 5, 8, 9, 14 | 0, 4, 6, 0 | **2.5** | 5.25 | 2.5 |
| SJF non-preemptive | P1 0–5, P3 5–6, P2 6–9, idle 9–12, P4 12–14 | 5, 9, 6, 14 | 0, 5, 3, 0 | **2.0** | 4.75 | 2.0 |
| SRTF (preemptive) | P1 0–1, P2 1–2, P3 2–3, P2 3–5, P1 5–9, idle 9–12, P4 12–14 | 9, 5, 3, 14 | 4, 1, 0, 0 | **1.25** | 4.0 | 0 |
| Priority non-preemptive | sama dengan FCFS pada data ini | 5, 8, 9, 14 | 0, 4, 6, 0 | 2.5 | 5.25 | 2.5 |
| Priority preemptive | P1 0–1, P2 1–4, P1 4–8, P3 8–9, idle 9–12, P4 12–14 | 8, 4, 9, 14 | 3, 0, 6, 0 | **2.25** | 5.0 | 1.5 |
| RR q = 2 | P1 0–2, P2 2–4, P3 4–5, P1 5–7, P2 7–8, P1 8–9, idle 9–12, P4 12–14 | 9, 8, 5, 14 | 4, 4, 2, 0 | **2.5** | 5.25 | 0.75 |

- RR: proses yang tiba pada saat kuantum habis (P2 tiba t=1, P3 tiba t=2) masuk antrean **sebelum** P1 yang di-preempt pada t=2. Antrean t=2: `[P2, P3, P1]`.
- Catatan pedagogis: Priority non-preemptive = FCFS pada data ini karena saat P1 selesai, P2 (prioritas tertinggi) juga yang paling awal tiba.
- **Waktu idle 9–12 wajib tampil** di Gantt semua algoritma.
- Quantum `0` atau negatif → **ditolak**. Burst ≤ 0 → ditolak.

### ORC-B02 · Memory allocation
Hole (urutan alamat): `[100, 500, 200, 300, 600]` (total 1700). Request: 212, 417, 112, 426.

| Strategi | 212 | 417 | 112 | 426 | Hole akhir | Total bebas |
|---|---|---|---|---|---|---|
| First Fit | hole#2 (500→288) | hole#5 (600→183) | hole#2 (288→176) | **GAGAL** | 100,176,200,300,183 | 959 |
| Best Fit | hole#4 (300→88) | hole#2 (500→83) | hole#3 (200→88) | hole#5 (600→174) | 100,83,88,88,174 | 533 |
| Worst Fit | hole#5 (600→388) | hole#2 (500→83) | hole#5 (388→276) | **GAGAL** | 100,83,200,300,276 | 959 |

- First Fit: 426 gagal **meski total bebas 959 ≥ 426**, karena hole terbesar 300. Ini **fragmentasi eksternal**.
- Invarian: `terpakai + bebas = 1700` setiap langkah (FF: 741 + 959).

Penggabungan (coalescing), memori 1000 kontigu, First Fit:
1. Alokasi A=300 @0, B=200 @300, C=100 @500. Hole: [600,1000) = 400.
2. Free B → hole [300,500)=200 dan [600,1000)=400. Request 500 → **gagal** (total bebas 600).
3. Free C → [300,500)+[500,600)+[600,1000) **bergabung** jadi [300,1000) = 700. Request 500 → **sukses @300**.

### ORC-B03 · Deadlock
- **Single-instance:** R1, R2 masing-masing 1 instans. P1 memegang R1 dan meminta R2. P2 memegang R2 dan meminta R1. Siklus P1→R2→P2→R1→P1 → **deadlock**.
- **Multi-instance (siklus tanpa deadlock):** R1 = 2 instans, R2 = 1. P1 memegang R1(1) dan meminta R2. P2 memegang R2 dan meminta R1. P3 memegang R1(1) tanpa meminta. Graf memiliki siklus P1→R2→P2→R1→P1, tetapi algoritma deteksi: Available = (R1:0, R2:0); P3 Request (0,0) ≤ Work → selesai, Work = (1,0); P2 Request R1=1 ≤ 1 → selesai dan melepas Allocation-nya (R1:0, R2:1), Work = (1,0) + (0,1) = (1,1); P1 Request R2=1 ≤ 1 → selesai dan melepas R1(1), Work = (2,1). Urutan selesai P3 → P2 → P1. **Tidak ada deadlock.** _(Koreksi W6: versi sebelumnya menulis Work = (2,1) setelah P2, padahal P2 hanya memegang R2. Kesimpulan tidak berubah. Ditemukan reviewer di W3.)_
- Release oleh pemilik membuka tepi request yang tertunda.

### ORC-B04 · Page replacement
Deret S1 = `7,0,1,2,0,3,0,4,2,3,0,3,2,1,2,0,1,7,0,1` (20 referensi), 3 frame:

| Algoritma | Fault | Hit | Jejak (F/H) |
|---|---|---|---|
| FIFO | **15** | 5 | `FFFFHFFFFFFHHFFHHFFF` |
| LRU | **12** | 8 | `FFFFHFHFFFFHHFHFHFHH` |
| OPT | **9** | 11 | `FFFFHFHFHHFHHFHHHFHH` |

Deret S2 = `1,2,3,4,1,2,5,1,2,3,4,5` (Belady's anomaly):

| Algoritma | 3 frame | 4 frame |
|---|---|---|
| FIFO | **9** | **10** (lebih banyak frame, lebih banyak fault) |
| LRU | 10 | 8 |
| OPT | 7 | 6 |

- Invarian: `hit + fault = panjang deret`.
- OPT tie-break: jika beberapa halaman tidak dipakai lagi, buang yang **paling awal dimuat** (nyatakan). Angka di atas tidak berubah oleh tie-break ini.
- OPT membutuhkan seluruh deret masa depan. UI menandai bahwa mesin "mengintip" referensi berikutnya.

### ORC-B05 · State proses
Legal: New→Ready (admit), Ready→Running (dispatch), Running→Ready (interrupt/timeout), Running→Waiting (I/O atau event), Waiting→Ready (I/O selesai), Running→Terminated (exit).
Ilegal (ditolak, state tetap): Waiting→Running, New→Running, Ready→Waiting, Ready→Terminated*, Waiting→Terminated*, Terminated→apa pun. (*aturan model 5 state, lihat SOURCES B05.)
Skenario: P di Waiting, I/O selesai → **Ready** (bukan Running). Baru dispatch yang membawanya ke Running.

### ORC-B06 · Disk scheduling
Antrean `98, 183, 37, 122, 14, 124, 65, 67`. Head **53**. Silinder **0–199**. Biaya = Σ |selisih silinder|.

| Algoritma | Urutan layanan | Total |
|---|---|---|
| FCFS | sesuai antrean | **640** |
| SSTF | 65, 67, 37, 14, 98, 122, 124, 183 | **236** |
| SCAN arah turun (ke 0) | 37, 14, **(0)**, 65, 67, 98, 122, 124, 183 | **236** |
| SCAN arah naik (ke 199) | 65, 67, 98, 122, 124, 183, **(199)**, 37, 14 | **331** |
| C-SCAN arah naik | 65…183, (199), lompat ke (0), 14, 37 | **183 tanpa lompatan**; **382 dengan lompatan 199** |
| LOOK naik (referensi, di luar cakupan wajib) | 65…183, 37, 14 | 299 |
| C-LOOK naik (referensi, tanpa lompatan) | 65…183, lalu 14, 37 | 153 |

- Konvensi C-SCAN wajib ditampilkan. Rekomendasi: tampilkan kedua angka ("gerak melayani" dan "termasuk kembali").
- SSTF tie (jarak sama) → silinder lebih kecil. Tidak terjadi pada data ini.

---

## C · Jaringan komputer

### ORC-C01 · Perjalanan request web (model RTT konseptual)
Asumsi tertulis: 1 RTT = 1 satuan. DNS terpisah dari hitungan.

| Kunjungan | DNS | TCP | TLS | HTTP | Total setelah DNS |
|---|---|---|---|---|---|
| Pertama, TLS 1.3 | miss (rekursif) | 1 RTT | 1 RTT | 1 RTT | **3 RTT** |
| Pertama, TLS 1.2 | miss | 1 | 2 | 1 | **4 RTT** |
| Ulang, koneksi masih terbuka, aset **fresh** di cache (`max-age` belum habis) | lewati (cache) | lewati | lewati | **lewati** (dari cache) | **0** |
| Ulang, aset **stale** dengan `ETag` | lewati | reuse | reuse | 1 RTT → **304 Not Modified** (tanpa body) | **1 RTT** |

Label: "HTTP/3/QUIC menggabungkan handshake transport dan TLS" disebut sebagai varian, tidak dihitung.

### ORC-C02 · OSI
- Enkapsulasi pengirim: data (L7) → **segmen** (+header TCP, L4) → **paket** (+header IP, L3) → **frame** (+header & trailer FCS, L2) → **bit** (L1). Dekapsulasi kebalikannya.
- Kuis: "Di lapisan mana alamat MAC dibaca?" → L2 (frame). "Port tujuan?" → L4 (segmen). "Alamat IP?" → L3 (paket).
- Pemetaan TCP/IP (RFC 1122): Application ≈ OSI 5–7, Transport = 4, Internet = 3, Link ≈ 1–2 (ditandai "perkiraan").

### ORC-C03 · TCP handshake & loss
ISN klien **100**, server **300** (tetap demi keterbacaan).

| # | Arah | Flag | seq | ack | Status klien setelah | Status server setelah |
|---|---|---|---|---|---|---|
| 0 | — | — | — | — | CLOSED | LISTEN |
| 1 | K→S | SYN | 100 | — | **SYN-SENT** | **SYN-RECEIVED** |
| 2 | S→K | SYN, ACK | 300 | **101** | **ESTABLISHED** | SYN-RECEIVED |
| 3 | K→S | ACK | 101 | **301** | ESTABLISHED | **ESTABLISHED** |
| 4 | K→S | data 100 B | 101 | 301 | | |
| 5 | S→K | ACK | 301 | **201** | | |

Kehilangan paket:
- **SYN hilang:** klien tetap SYN-SENT, server tetap LISTEN. Setelah timeout, SYN dikirim ulang dengan **seq 100 yang sama**.
- **SYN-ACK hilang:** server SYN-RECEIVED, klien SYN-SENT. Retransmisi (SYN dari klien dan/atau SYN-ACK dari server) memakai nomor yang **sama** (100 / 300, ack 101).
- **ACK akhir hilang:** klien ESTABLISHED, server masih SYN-RECEIVED. Server mengirim ulang SYN-ACK, klien membalas ACK lagi (ack 301). Alternatifnya, segmen data pertama klien yang membawa ACK=301 menyelesaikan handshake server.
- **Data hilang:** setelah handshake, klien kirim seg1 `seq=101 len=100` (hilang) dan seg2 `seq=201 len=100` (sampai). Server membalas **ACK 101** (duplikat, data di luar urutan disimpan). Setelah timeout, seg1 dikirim ulang dengan seq=101 → server **ACK 301** (kumulatif).
- Invarian: `ack` yang dikirim = byte berikutnya yang diharapkan. SYN/FIN masing-masing memakai 1 nomor urut.

### ORC-C04 · DNS (jaringan fiktif)
Nama `www.kampus.test` → A `192.0.2.10`, TTL 300 detik. Konvensi: entri valid selama `umur < TTL`.

| t (s) | Query | Hasil | Jalur |
|---|---|---|---|
| 0 | www.kampus.test | 192.0.2.10 | **miss** → root → TLD `.test` → authoritative `kampus.test` |
| 100 | www.kampus.test | 192.0.2.10 (sisa TTL 200) | **hit** (tanpa query ke luar) |
| 300 | www.kampus.test | 192.0.2.10 | **miss** (umur = TTL → kedaluwarsa) → query ulang |
| 10 | tidakada.kampus.test | **NXDOMAIN** (RCODE 3) | dijawab authoritative. Boleh di-cache negatif (TTL dari SOA skenario) |
| 20 | www.mati.test (server authoritative tidak menjawab) | **timeout** → resolver mengembalikan SERVFAIL / gagal | **bukan** NXDOMAIN. Tidak boleh di-cache sebagai "tidak ada" |

### ORC-C05 · Subnetting IPv4

| Input | Mask | Network | Broadcast | Host pertama–terakhir | Host usable |
|---|---|---|---|---|---|
| **192.0.2.15/24** | 255.255.255.0 | **192.0.2.0** | **192.0.2.255** | .1 – .254 | 254 |
| 192.0.2.15/26 | 255.255.255.192 | 192.0.2.0 | 192.0.2.63 | .1 – .62 | 62 |
| 192.0.2.130/26 | 255.255.255.192 | 192.0.2.128 | 192.0.2.191 | .129 – .190 | 62 |
| 192.0.2.200/27 | 255.255.255.224 | 192.0.2.192 | 192.0.2.223 | .193 – .222 | 30 |
| 192.0.2.13/30 | 255.255.255.252 | 192.0.2.12 | 192.0.2.15 | .13 – .14 | 2 |
| **192.0.2.14/31** | 255.255.255.254 | — (RFC 3021: tidak ada network/broadcast) | — | **.14 dan .15** (point-to-point) | **2** |
| **192.0.2.15/32** | 255.255.255.255 | 192.0.2.15 (host route) | — | 192.0.2.15 saja | **1** |
| 0.0.0.0/0 | 0.0.0.0 | 0.0.0.0 (default route) | — | — | (rute, bukan subnet host) |

- Biner 192.0.2.15 = `11000000.00000000.00000010.00001111`. Pada /24, 8 bit terakhir = host.
- Ditolak: `192.0.2.256`, prefix `33`, `-1`, `192.0.2` (kurang oktet), `192.0.2.015` (nol di depan).

### ORC-C06 · Topologi & routing
- Host A `198.51.100.10/24` (gw .1), Host B `203.0.113.20/24` (gw .1).
- Satu router dengan antarmuka `198.51.100.1/24` dan `203.0.113.1/24` → kedua jaringan **terhubung langsung** → A↔B sukses.
- Dua router: R1 (`198.51.100.1`, link `192.0.2.1/30`), R2 (`192.0.2.2/30`, `203.0.113.1`). Tanpa rute statis: paket A→B **dibuang di R1** ("tidak ada rute ke 203.0.113.0/24").
  - Tambah R1: `203.0.113.0/24 via 192.0.2.2` saja → permintaan **sampai** ke B, balasan **dibuang di R2** (tidak ada rute ke 198.51.100.0/24).
  - Tambah juga R2: `198.51.100.0/24 via 192.0.2.1` → komunikasi dua arah **sukses**.
- Longest-prefix match: tabel `0.0.0.0/0 → X`, `203.0.113.0/24 → Y`, `203.0.113.128/25 → Z`. Tujuan `203.0.113.200` → **Z**. `203.0.113.5` → **Y**. `192.0.2.1` → **X**.

---

## D · Basis data

### ORC-D01 · SQL Lab (seed fiktif)
`mahasiswa(nim, nama, prodi, angkatan)`: (101, Ani, IF, 2024), (102, Budi, IF, 2023), (103, Citra, SI, 2024), (104, Dedi, SI, 2024), (105, Eka, IF, 2025).
`krs(nim, kode_mk, nilai)`: (101, IF101, 85), (101, IF102, NULL), (102, IF101, 70), (103, IF102, 90).

| Query | Hasil |
|---|---|
| `SELECT prodi, COUNT(*) FROM mahasiswa GROUP BY prodi ORDER BY prodi` | (IF, 3), (SI, 2) |
| `SELECT COUNT(*) FROM mahasiswa WHERE angkatan = 2024` | 3 |
| `SELECT COUNT(*), COUNT(nilai), AVG(nilai) FROM krs` | 4, **3**, **81.666…** (= 245/3. NULL diabaikan) |
| `UPDATE mahasiswa SET prodi='TI' WHERE nim=105` | 1 baris berubah |
| Reset | kembali ke seed: nim 105 prodi IF, 5 baris |
| `DELETE FROM mahasiswa` | 5 baris terhapus (sandbox). Reset memulihkan 5 baris |
| `ATTACH DATABASE …`, `PRAGMA writable_schema=1`, `SELECT load_extension(…)` | **ditolak** sebelum dieksekusi |

### ORC-D02 · JOIN (duplikat & NULL)
`L(id, k)`: l1(1), l2(2), l3(2), l4(3), l5(NULL). `R(id, k)`: r1(2), r2(2), r3(4), r4(NULL). Kondisi `L.k = R.k`.

| JOIN | Baris | Isi |
|---|---|---|
| INNER | **4** | (l2,r1), (l2,r2), (l3,r1), (l3,r2) |
| LEFT | **7** | 4 + l1, l4, l5 dengan kolom R = NULL |
| RIGHT | **6** | 4 + r3, r4 dengan kolom L = NULL |
| FULL OUTER | **9** | 4 + 3 + 2 |
| CROSS (referensi) | 20 | 5 × 4 |

Invarian: `FULL = INNER + kiri-tak-berpasangan + kanan-tak-berpasangan`. **NULL tidak berpasangan dengan NULL.**

### ORC-D03 · Normalisasi
Bentuk awal (tidak 1NF): satu baris per mahasiswa dengan daftar mata kuliah berulang.
1NF (atomik), skema `KRS_flat(NIM, Nama, Prodi, Kaprodi, KodeMK, NamaMK, SKS, Nilai)`:

| NIM | Nama | Prodi | Kaprodi | KodeMK | NamaMK | SKS | Nilai |
|---|---|---|---|---|---|---|---|
| 101 | Ani | IF | Dr. Rina | IF101 | Algoritma | 3 | A |
| 101 | Ani | IF | Dr. Rina | IF102 | Basis Data | 3 | B |
| 102 | Budi | IF | Dr. Rina | IF101 | Algoritma | 3 | B |
| 103 | Citra | SI | Dr. Sari | IF102 | Basis Data | 3 | A |

FD skenario: `NIM → Nama, Prodi`; `Prodi → Kaprodi`; `KodeMK → NamaMK, SKS`; `{NIM, KodeMK} → Nilai`. Kunci: **{NIM, KodeMK}**.
- **Ketergantungan parsial (melanggar 2NF):** `NIM → Nama, Prodi, Kaprodi`; `KodeMK → NamaMK, SKS`.
- 2NF: `Mahasiswa(NIM, Nama, Prodi, Kaprodi)` [3 baris], `MataKuliah(KodeMK, NamaMK, SKS)` [2], `KRS(NIM, KodeMK, Nilai)` [4].
- **Ketergantungan transitif (melanggar 3NF):** `NIM → Prodi → Kaprodi` di `Mahasiswa`.
- 3NF: `Mahasiswa(NIM, Nama, Prodi)` [3], `Prodi(Prodi, Kaprodi)` [2], `MataKuliah` [2], `KRS` [4].
- Rekonstruksi: `KRS ⋈ Mahasiswa ⋈ Prodi ⋈ MataKuliah` = **tepat 4 baris** yang sama dengan `KRS_flat`. Lossless karena setiap atribut gabungan (NIM, Prodi, KodeMK) adalah kunci di salah satu sisi.
- Anomali di 1NF: ubah Kaprodi IF → 3 baris harus diubah (update). Tambah mata kuliah baru tanpa mahasiswa → tidak bisa (insert). Hapus KRS Citra → informasi Kaprodi SI hilang (delete).
- Dekomposisi **salah** (pembeda): `KRS(NIM, KodeMK, Nilai)` dipecah menjadi `(NIM, Nilai)` dan `(KodeMK, Nilai)` dengan data (101, IF101, A), (102, IF102, A) → join pada Nilai menghasilkan **4 baris (2 palsu/spurious)**.

### ORC-D04 · Index (model halaman ilustratif)
Asumsi: 10.000 baris, 100 baris/halaman → **100 halaman data**. B+tree fanout 100 → **100 halaman daun + 1 akar** (tinggi 2). Tanpa buffer pool. Setiap baris yang cocok via indeks non-clustered = 1 akses halaman data.

| Query | Table scan | Index |
|---|---|---|
| Kesetaraan, kunci unik | **100** halaman | 1 akar + 1 daun + 1 data = **3** |
| Rentang 30% baris (3.000 baris), non-clustered | **100** | 1 + 30 daun + 3.000 data = **3.031** → **scan lebih murah** |
| INSERT 1 baris | 1 halaman data ditulis | + 1 daun per indeks (+ split bila penuh: 2 daun + induk) |

Pernyataan yang diuji: UI tidak menyatakan "indeks selalu lebih cepat". Label "model ilustratif" berbeda dari "EXPLAIN QUERY PLAN SQLite".

### ORC-D05 · Transaksi (READ COMMITTED, diusulkan)
Awal A = 100, B = 50 (total 150).
- S1: `BEGIN; UPDATE A=A−30; UPDATE B=B+30; ROLLBACK` → A = **100**, B = **50**.
- S1: sama tetapi `COMMIT` → A = **70**, B = **80**. Total tetap **150**.
- Visibilitas: S1 sudah `UPDATE A=A−30` belum commit. S2 `SELECT A` → **100** (dirty read dicegah). Setelah S1 commit, S2 (transaksi baru atau statement baru di RC) → **70**.
- Non-repeatable read (RC): S2 `BEGIN; SELECT A` → 100. S1 commit −30. S2 `SELECT A` → **70** dalam transaksi yang sama. Di REPEATABLE READ/snapshot → tetap **100**.
- Bila simulator menawarkan READ UNCOMMITTED: S2 melihat **70** sebelum commit, dan setelah S1 rollback nilai itu "tidak pernah ada".

### ORC-D06 · ERD
- `Mahasiswa (M) — (N) MataKuliah` → tabel penghubung `KRS(nim FK→Mahasiswa.nim, kode_mk FK→MataKuliah.kode_mk, nilai)`, PK **(nim, kode_mk)** (atau `(nim, kode_mk, semester)` bila skenario mengizinkan mengulang).
- `Prodi (1) — (N) Mahasiswa` → FK `prodi_id` di **Mahasiswa** (sisi N).
- `Mahasiswa (1) — (1) KartuMahasiswa` → FK di salah satu sisi + **UNIQUE**.
- Deteksi error: FK `KRS.nim VARCHAR` → `Mahasiswa.nim INTEGER` (**tipe tidak cocok**). FK merujuk kolom non-kunci. Entitas tanpa PK.

---

## E · Matematika dan pengoptimalan

### ORC-E01 · Simpleks
Maks `z = 3x + 2y` dengan `x + y ≤ 4`, `x ≤ 2`, `y ≤ 3`, `x, y ≥ 0`. Slack s1, s2, s3. Aturan pivot: koefisien paling negatif (Dantzig), rasio minimum.

Iterasi 0 (basis s1, s2, s3):

| Basis | x | y | s1 | s2 | s3 | RHS | Rasio (x) |
|---|---|---|---|---|---|---|---|
| s1 | 1 | 1 | 1 | 0 | 0 | 4 | 4 |
| s2 | **1** | 0 | 0 | 1 | 0 | 2 | **2 ← keluar** |
| s3 | 0 | 1 | 0 | 0 | 1 | 3 | — |
| z | −3 | −2 | 0 | 0 | 0 | 0 | masuk: **x** |

Iterasi 1 (pivot x/s2):

| Basis | x | y | s1 | s2 | s3 | RHS | Rasio (y) |
|---|---|---|---|---|---|---|---|
| s1 | 0 | **1** | 1 | −1 | 0 | 2 | **2 ← keluar** |
| x | 1 | 0 | 0 | 1 | 0 | 2 | — |
| s3 | 0 | 1 | 0 | 0 | 1 | 3 | 3 |
| z | 0 | −2 | 0 | 3 | 0 | 6 | masuk: **y** |

Iterasi 2 (pivot y/s1), **optimal**:

| Basis | x | y | s1 | s2 | s3 | RHS |
|---|---|---|---|---|---|---|
| y | 0 | 1 | 1 | −1 | 0 | 2 |
| x | 1 | 0 | 0 | 1 | 0 | 2 |
| s3 | 0 | 0 | −1 | 1 | 1 | 1 |
| z | 0 | 0 | 2 | 1 | 0 | **10** |

- Optimum **z = 10 di (x, y) = (2, 2)**, s3 = 1 (kendala y ≤ 3 tidak aktif). Harga bayangan: s1 → 2, s2 → 1, s3 → 0. Cek dual: `4·2 + 2·1 + 3·0 = 10` ✓.
- Jalur titik sudut: (0,0) z=0 → (2,0) z=6 → (2,2) z=10.
- **Degenerasi:** maks `2x + y` dengan `x ≤ 2`, `x + y ≤ 2`, `y ≤ 3`. Uji rasio untuk x: 2/1 = 2 dan 2/1 = 2 (**seri**) → setelah pivot, satu variabel basis bernilai **0**. Tie-break dinyatakan (indeks baris terkecil / Bland).
- **Fase I diperlukan:** kendala `x + y ≥ 2` → basis slack tidak layak (s = −2). Jika fase I tidak diimplementasikan, modul **menolak** dengan pesan jelas.

### ORC-E02 · LP grafis
- Contoh E01: titik sudut (0,0)=0, (2,0)=6, **(2,2)=10**, (1,3)=9, (0,3)=6 → optimum (2,2), cocok dengan ORC-E01.
- **Banyak optimum:** maks `2x + 2y` pada daerah E01 → z = **8** di seluruh ruas (2,2)–(1,3).
- **Tidak feasible:** `x + y ≤ 1` dan `x + y ≥ 3`, x,y ≥ 0 → daerah kosong.
- **Objektif tak berbatas:** maks `x + y` dengan `x − y ≤ 1`, x,y ≥ 0 → z → ∞ (arah (1,1) tetap feasible).
- **Daerah tak berbatas, optimum terbatas:** min `3x + 2y` dengan `x + y ≥ 2`, x,y ≥ 0 → optimum **4 di (0, 2)**.

### ORC-E03 · Gradient descent pada f(x) = x²
`f'(x) = 2x`. `x_{k+1} = x_k − η·2x_k = x_k(1 − 2η)`. x₀ = 4.

| η | x₁ | x₂ | x₃ | Perilaku |
|---|---|---|---|---|
| **0.25** | **2** | 1 | 0.5 | konvergen monoton |
| 0.5 | 0 | 0 | 0 | tepat 1 langkah |
| 0.75 | −2 | 1 | −0.5 | **overshoot**, berosilasi tetapi konvergen |
| 1.0 | −4 | 4 | −4 | osilasi abadi |
| 1.25 | −6 | 9 | −13.5 | **divergen** |

- Syarat konvergen untuk x²: **0 < η < 1**.
- Henti `|f'(x)| < 0.01`, η = 0.25 → berhenti setelah **10 langkah**, x₁₀ = **0.00390625** (|f'| = 0.0078125). Di langkah 9: |f'| = 0.015625 ≥ 0.01.
- η ≤ 0 → ditolak.

### ORC-E04 · Algoritma genetika (invarian; jejak bergantung PRNG)
- **Seed sama → jejak identik** (populasi, fitness, pasangan, titik crossover, bit mutasi di setiap generasi).
- **p_mutasi = 0** → tidak ada bit yang berubah karena mutasi (setiap gen anak = gen salah satu induk pada posisi yang sama).
- p_crossover = 0 dan p_mutasi = 0 → anak = salinan induk terpilih.
- OneMax: `10110` → fitness 3. Crossover satu titik setelah gen ke-2: `11|000` × `00|111` → `11111` (5) dan `00000` (0).
- Dengan elitisme 1: fitness terbaik **tidak menurun** antar-generasi. Tanpa elitisme: boleh menurun (bukan bug).
- UI tidak boleh mengklaim optimum global.

### ORC-E05 · TSP
Kota: A(0,0), B(0,3), C(4,3), D(4,0), E(1,1). Jarak Euclidean. Mulai dari A.
- Jumlah tur berbeda (simetris) n = 5: (5−1)!/2 = **12**.
- **Optimum (brute force):** A→B→C→D→E→A = 3 + 4 + 3 + √10 + √2 = **14.5765** (±1e-4).
- **Nearest neighbor dari A:** A→E→B→C→D→A = √2 + √5 + 4 + 3 + 4 = **14.6503**. Selisih **0.0738 (≈0.51%)**.
- **2-opt** dari tur NN: satu perbaikan (balik segmen posisi 2..4) → A→E→D→C→B→A = **14.5765** = optimum (arah terbalik dari tur optimum).
- Invarian: tur kembali ke A dan mengunjungi tiap kota **tepat sekali**.

### ORC-E06 · Transportasi
Biaya per unit:

| | D1 | D2 | D3 | D4 | Supply |
|---|---|---|---|---|---|
| S1 | 19 | 30 | 50 | 10 | 7 |
| S2 | 70 | 30 | 40 | 60 | 9 |
| S3 | 40 | 8 | 70 | 20 | 18 |
| Demand | 5 | 8 | 7 | 14 | **34 = 34** (seimbang) |

| Metode | Alokasi (sel = unit) | Biaya | Sel terisi |
|---|---|---|---|
| Northwest Corner | S1D1=5, S1D2=2, S2D2=6, S2D3=3, S3D3=4, S3D4=14 | **1015** | 6 = m+n−1 |
| Least Cost | S1D4=7, S2D1=2, S2D3=7, S3D1=3, S3D2=8, S3D4=7 | **814** | 6 |
| VAM | S1D1=5, S1D4=2, S2D3=7, S2D4=2, S3D2=8, S3D4=10 | **779** | 6 |
| **Optimum** | S1D1=5, S1D4=2, S2D2=2, S2D3=7, S3D2=6, S3D4=12 | **743** | 6 |

- Langkah VAM (penalti = selisih dua biaya terkecil; satu sel tersisa → penalti = biayanya): (1) kolom D2 penalti **22** → S3D2 = 8; (2) D1 **21** → S1D1 = 5; (3) baris S3 **50** → S3D4 = 10; (4) D4 **50** → S1D4 = 2; (5) D4 **60** → S2D4 = 2; (6) sisa S2D3 = 7.
- Optimalitas 743 diverifikasi MODI: u = (0, 32, 10), v = (19, −2, 8, 10). Semua biaya tereduksi sel non-basis **positif** (S1D2 = 32, S1D3 = 42, S2D1 = 19, S2D4 = 18, S3D1 = 11, S3D3 = 52) → **optimum unik**. Dicek silang dengan enumerasi integer penuh.
- Least Cost tie (biaya 40 di S2D3 dan S3D1) tidak mengubah alokasi pada data ini.
- **Tidak seimbang:** ubah supply S3 menjadi 24 → total supply 40 > demand 34 → tambah **kolom dummy D5 = 6** biaya 0 (ditandai "tidak dikirim"). NWC → alokasi lama + S3D5 = 6, biaya **1015**.
- UI membedakan "solusi awal" (NWC/LCM/VAM) dari "optimum terbukti".

### ORC-E07 · Matriks 2D (vektor kolom, `p' = M·p`)
- `I·p = p` untuk p = (3, −2).
- R (rotasi 90° berlawanan jarum jam) = `[[0,−1],[1,0]]`, S (skala x2 pada sumbu x) = `[[2,0],[0,1]]`, p = (1, 0).
  - `R·S·p` (skala dulu, lalu rotasi) = R·(2,0) = **(0, 2)**.
  - `S·R·p` (rotasi dulu, lalu skala) = S·(0,1) = **(0, 1)**. Urutan mengubah hasil.
- det(S) = **2**, det(R) = **1**, det(shear `[[1,1],[0,1]]`) = **1**, det(`[[1,2],[2,4]]`) = **0** (singular, bidang runtuh ke garis).
- Dot product (1,2)·(3,4) = **11**.
- Perkalian 2×3 dengan 2×2 → **ditolak** (dimensi dalam 3 ≠ 2).

### ORC-E08 · Probabilitas (nilai teoritis)
- Koin fair: P(H) = 1/2.
- Dua dadu: P(jumlah = 7) = **6/36 = 1/6**. P(jumlah ≥ 10) = **6/36 = 1/6**. P(dadu1 = 6 | jumlah ≥ 10) = **3/6 = 1/2**. P(setidaknya satu 6) = **11/36**. P(jumlah = 7 | dadu1 = 3) = **1/6** (independen).
- Sampel: seed sama → urutan hasil identik. Frekuensi relatif setelah 1 lemparan koin ∈ {0, 1}. **Tidak** ada jaminan selisih |frekuensi − 0.5| menurun di setiap langkah.

---

## F02–F08 · Rekayasa perangkat lunak & cloud

### ORC-F02 · API Playground (kontrak contoh)
Sumber daya awal `GET /api/mahasiswa/1` → **200** `{"id":1,"nama":"Ani","prodi":"IF","angkatan":2024}`.

| Request | Status | State setelah |
|---|---|---|
| `GET /api/mahasiswa/99` | **404** | tetap |
| `POST /api/mahasiswa` body valid `{"nama":"Eka","prodi":"IF","angkatan":2025}` | **201** + header `Location: /api/mahasiswa/{id baru}` | bertambah 1 |
| `POST` body tanpa `nama` | **400** atau **422** (sesuai kontrak; satu dipilih) + Problem Details (RFC 9457) | tetap |
| `PUT /api/mahasiswa/1` `{"nama":"Ani S","prodi":"IF","angkatan":2024}` | **200** | diganti penuh |
| `PUT /api/mahasiswa/1` `{"nama":"Ani S"}` | kontrak contoh: **422** (representasi tidak lengkap). **Bukan** update parsial | tetap |
| `PATCH /api/mahasiswa/1` (`application/merge-patch+json`) `{"nama":"Ani S"}` | **200** | hanya `nama` berubah |
| `PATCH` `{"prodi":null}` | **200** | field `prodi` **dihapus** (RFC 7396) |
| `DELETE /api/mahasiswa/1` | **204** | terhapus |
| `DELETE /api/mahasiswa/1` (lagi) | **404** | tetap (efek idempoten, respons berbeda) |
| `PUT /api/mahasiswa` (koleksi) | **405** + header `Allow` | tetap |
| `POST` dengan `Content-Type: text/plain` | **415** | tetap |
| Layanan simulasi "turun" | **503** (+ `Retry-After` opsional) | tetap |
| Bug simulasi di server | **500** | tetap |

- Metode safe: GET, HEAD, OPTIONS. Idempoten: GET, HEAD, OPTIONS, PUT, DELETE. POST **tidak** idempoten. PATCH tidak dijamin idempoten.
- 401 (belum terautentikasi) ≠ 403 (terautentikasi, tidak berwenang).

### ORC-F03 · CI/CD
Pipeline: trigger → lint → test → build → artifact → approval → deploy. Produksi awal **v1**.
- Run #1: test **gagal** → build, artifact, approval, deploy = **skipped/blocked**. Produksi tetap **v1**.
- Perbaikan, run #2: ID run **berbeda** (#2), commit berbeda, test lulus → artifact v2 → approval → deploy → produksi **v2**. Jejak #1 tetap tersimpan, tidak ditimpa.
- Approval **ditolak** → deploy tidak jalan, produksi tetap.
- Rollback dari v2 → produksi **v1** dengan digest artefak **sama** dengan v1 sebelumnya (bukan build ulang).

### ORC-F04 · Docker
Dockerfile contoh: `FROM node:22-alpine` / `WORKDIR /app` / `COPY package.json .` / `RUN npm ci` / `COPY . .` / `CMD ["node","server.js"]`.
- Layer isi baru dari instruksi yang mengubah filesystem: `COPY package.json`, `RUN npm ci`, `COPY . .` (+ layer basis dari `FROM`). `CMD` = metadata.
- Ubah `server.js` saja → cache dipakai sampai `RUN npm ci`. Layer `COPY . .` dan setelahnya dibangun ulang. Ubah `package.json` → `RUN npm ci` ikut dibangun ulang.
- Container `c1` dengan volume `datavol` di `/data`: tulis `/data/db.txt` dan `/app/tmp/log.txt`.
  - `docker stop c1` lalu `docker start c1` → **keduanya masih ada**.
  - `docker rm c1` → `log.txt` (writable layer) **hilang**. `db.txt` **tetap** di `datavol`.
  - Container baru `c2` dengan `datavol` → melihat `db.txt`. Tanpa volume → tidak melihat.
- `-p 8080:3000` → host:8080 → container:3000. `EXPOSE 3000` saja **tidak** mempublikasikan.
- Image tidak berubah setelah container menulis file.

### ORC-F05 · Arsitektur cloud (estimasi berlabel)
Asumsi tertulis: 1.000 req/s, rasio hit CDN **80%** → origin menerima **200 req/s**. Rasio hit cache aplikasi 50% → DB menerima **100 req/s**.
- Matikan DB primer → tulis **gagal**, baca yang ada di cache tetap terlayani (berlabel "mungkin usang"), aset statis via CDN **tidak terdampak**. Komponen terdampak disorot: app (tulis), DB.
- Semua angka dilabeli "estimasi dari asumsi", bukan telemetri.

### ORC-F06 · Load balancer
Konservasi (diskret): 3 server kapasitas 2 konkuren, antrean maks 2, 10 request tiba di t=0, layanan 1 tick.

| t | masuk | selesai | antre | aktif | gagal | Cek |
|---|---|---|---|---|---|---|
| 0 | 10 | 0 | 2 | 6 | 2 | 0+2+6+2 = 10 ✓ |
| 1 | 10 | 6 | 0 | 2 | 2 | 10 ✓ |
| 2 | 10 | 8 | 0 | 0 | 2 | 10 ✓ |

- Round robin S1, S2, S3, 6 request → S1, S2, S3, S1, S2, S3. S2 **unhealthy** → S1, S3, S1, S3, S1, S3.
- Weighted 3:1 (S1:S2), 8 request: **blok** → S1,S1,S1,S2,S1,S1,S1,S2. **Smooth WRR** (NGINX) → S1,S1,S2,S1,S1,S1,S2,S1. Keduanya **6:2**. Varian wajib dinyatakan.
- Least connections: aktif S1=2, S2=0, S3=1 → **S2**. Seri → indeks terkecil.
- Semua server unhealthy → request **gagal** (mis. 503), tidak dikirim ke server unhealthy.

### ORC-F07 · Cache
- Belum ada request: hits = 0, misses = 0 → rasio hit **tidak terdefinisi**: tampil "—" / "belum ada data". **Bukan** 0%, NaN, atau 100%.
- LRU kapasitas 2, urutan `get A, B, A, C, B`: miss, miss, **hit**, miss (evict **B**), miss (evict **A**) → hits **1**, misses **4**, rasio **20%**. Isi akhir (LRU→MRU): `[C, B]`.
- Usang & invalidasi (cache-aside, TTL 60 s, valid selama `umur < TTL`):
  - t=0 `get harga` → miss, muat **100**. t=10 sumber diubah ke **120** tanpa invalidasi.
  - t=20 `get` → **hit, 100 (usang)**. UI menandai "usang".
  - t=25 `invalidate harga`. t=30 `get` → **miss**, muat **120**.
  - Varian tanpa invalidasi: t=60 → miss (kedaluwarsa), muat 120.
- Kapasitas 0 atau TTL negatif → ditolak.

### ORC-F08 · Microservices
Order → Payment. Timeout 1 s, retry maks 2 (≤ **3 percobaan** total), backoff dinyatakan.
- **Idempotensi:** `POST /payments` dengan `Idempotency-Key: k1`. Percobaan 1 diproses tetapi respons hilang (timeout). Retry dengan **k1 yang sama** → Payment mengembalikan hasil tersimpan. Jumlah tagihan = **1**.
- Tanpa kunci (demonstrasi bug): tagihan = **2**.
- Retry tidak dilakukan untuk 400/422 (kesalahan klien). Boleh untuk timeout/503/429 sesuai kebijakan.
- **Circuit breaker** (ambang 5 gagal beruntun, cool-down 30 s, 1 percobaan half-open):
  - Gagal ke-5 → **OPEN**. Panggilan berikutnya **gagal cepat tanpa memanggil Payment** (hitungan panggilan ke Payment tidak bertambah).
  - Setelah 30 s → **HALF-OPEN**, 1 percobaan. Sukses → **CLOSED** (penghitung reset). Gagal → **OPEN** lagi.
- **Fallback ≠ sukses normal:** respons fallback berlabel `degraded`/"fallback" dan tidak dihitung sebagai sukses Payment di metrik.
- Kegagalan satu layanan (Payment) tidak menjatuhkan layanan lain yang tidak bergantung padanya (mis. Catalog tetap 200).

---

## Lampiran · Daftar periksa per oracle

| Oracle | Konvensi yang harus cocok dengan CONTRACTS.md |
|---|---|
| ORC-A01 | definisi perbandingan/tukar/shift; Bubble early-exit; pivot Quick |
| ORC-A02 | biaya = sel yang dimasuki; urutan tetangga; heuristik |
| ORC-A05 | duplikat ditolak; successor; tinggi daun = 1 |
| ORC-B01 | prioritas kecil = tinggi; RR arrival-sebelum-preempted; tie arrival→ID |
| ORC-B04 | tie-break OPT |
| ORC-B06 | C-SCAN lompatan dihitung/tidak; SCAN sampai ujung |
| ORC-C04 | TTL valid selama umur < TTL |
| ORC-D05 | isolation level default |
| ORC-E01 | aturan pivot (Dantzig/Bland); tie rasio |
| ORC-E06 | tie-break LCM & VAM; penalti satu sel |
| ORC-E07 | vektor kolom |
| ORC-F02 | 400 vs 422; PUT parsial ditolak |
| ORC-F06 | varian WRR; retry = request baru? |
| ORC-F07 | TTL boundary; LRU |
| ORC-F08 | ambang breaker; maks retry |
