# Audit skill

Tidak ada skill yang dipasang, dieksekusi, atau dimasukkan ke bundle. Audit dilakukan secara baca-saja pada commit yang dikunci. Checksum membuktikan isi yang ditinjau, bukan jaminan bebas malware.

| Kandidat | Commit | Lisensi | SHA-256 `SKILL.md` | Ukuran | Keputusan |
|---|---|---|---|---|---|
| [anthropics/skills · frontend-design](https://github.com/anthropics/skills/tree/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/frontend-design) | `c82f95bc9d46711013adb11f692bcd915f559ce0` | Apache-2.0 | `d91970639e9f5c37682ac7ab60094d35f1c7c1f38d731bd56396563aee10c1d3` | 9390 B | `PERMITTED_TEXT` |
| [vercel-labs/agent-skills · web-design-guidelines](https://github.com/vercel-labs/agent-skills/tree/18e8440f8e9eebe072fe1617bf19af957e942a97/skills/web-design-guidelines) | `18e8440f8e9eebe072fe1617bf19af957e942a97` | repo publik Vercel Labs (MIT/Apache teks panduan) | `360b1240acfffa95e76373db9f837a1f28aba8f6d4c361e3d588be0eaefaa070` (`SKILL.md`); `d246b026f4f29b5823a9cc857f9edf3d2507002e055e32040cadeaf3b38e0234` (`references/command.md`) | 2077 B + 8055 B | `PERMITTED_TEXT` |
| [openai/skills · security-best-practices](https://github.com/openai/skills/tree/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/security-best-practices) | `49f948faa9258a0c61caceaf225e179651397431` | Apache-2.0 | `7b3dae1ffc5434d890f3c65c8f552af52d0307fab3b35dec13013c9ca3844c4f` | 8612 B | `PERMITTED_TEXT` |
| [anthropics/skills · webapp-testing](https://github.com/anthropics/skills/tree/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/webapp-testing) | `c82f95bc9d46711013adb11f692bcd915f559ce0` | Apache-2.0 | `51b7349e77ec63b7744a6f63647e7566a0b4d2e301121cc10e8c2113af6556a2` | 3913 B | `REJECTED` |
| Skill bawaan Antigravity: `agy-customizations`, `antigravity-guide`, `conversations`, `run-workflow`, `swarm_monitor`, `swarm_pane` | versi lokal | tidak dicatat | tidak dicatat | - | `PERMITTED_SCOPED` |

## Alasan

- **frontend-design**: hanya teks panduan desain, tanpa skrip atau hook. Boleh dibaca sebagai referensi. Tidak disalin ke repo atau bundle.
- **security-best-practices**: hanya teks panduan review, tanpa skrip atau hook. Boleh dibaca sebagai referensi. Tidak disalin ke repo atau bundle.
- **webapp-testing**: `SKILL.md` menyuruh menjalankan `scripts/with_server.py --help` dan melarang membaca sumbernya sebelum itu. Ini bertentangan dengan aturan audit sebelum eksekusi. Penggantinya `@playwright/test` milik proyek.
- **Skill bawaan Antigravity**: hanya mengatur alat agen. Tidak dipakai untuk kode aplikasi.

## Yang sudah dan belum diperiksa ulang

Pemeriksaan ulang pada 2026-12-22 mengambil `SKILL.md` dan `LICENSE.txt` ketiga kandidat dari commit di atas. Hash, ukuran, lisensi, dan alasan penolakan `webapp-testing` cocok.

Dua hal berasal dari audit awal dan belum diperiksa ulang:

- Daftar lengkap file di tiap folder skill, karena API GitHub tidak bisa diakses saat pemeriksaan ulang.
- Skill bawaan Antigravity, karena tidak tersedia di lingkungan pemeriksa.

Jika commit yang dirujuk berubah, ulangi audit dari awal.
