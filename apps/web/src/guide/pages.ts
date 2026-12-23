import type { LocalizedText } from '@pahamin/contracts';
import { field, text, type GuideField } from './types';

export type PageGuide = { steps: LocalizedText[]; fields: GuideField[] };
export type PageGuideId = 'home' | 'explore' | 'paths' | 'challenges' | 'progress' | 'settings' | 'about';

export const PAGE_GUIDES: Record<PageGuideId, PageGuide> = {
  home: {
    steps: [
      text('Klik Coba satu langkah. Lihat kotak mana yang hurufnya berubah.', 'Choose Try one step. Watch which box changes its letter.'),
      text('Baca kalimat di bawah gambar. Di situ dijelaskan kenapa kotak itu berubah.', 'Read the sentence under the figure. It explains why that box changed.'),
      text('Pilih salah satu kartu bidang, atau cari topik, untuk mulai belajar.', 'Pick a domain card, or search for a topic, to start learning.'),
    ],
    fields: [
      field(['Cari modul', 'Search modules'], ['Nama topik, misalnya git atau pengurutan. Tekan Enter.', 'A topic, such as git or sort. Press Enter.'], ['Langsung menuju lab yang cocok tanpa membuka satu per satu.', 'Takes you to matching labs without browsing them all.']),
      field(['Kartu bidang', 'Domain cards'], ['Klik satu kartu, misalnya Jaringan komputer.', 'Choose a card, such as Computer networks.'], ['Menampilkan hanya lab di bidang itu. Garis di bawahnya menunjukkan berapa yang tuntas.', 'Shows only that domain’s labs. The bar shows how many you finished.']),
    ],
  },
  explore: {
    steps: [
      text('Ketik topik di Cari modul, atau pilih bidangnya.', 'Type a topic in Search modules, or pick a domain.'),
      text('Baru mulai? Set Tingkat ke Pemula.', 'New here? Set Difficulty to Beginner.'),
      text('Klik kartu untuk membuka lab.', 'Choose a card to open its lab.'),
    ],
    fields: [
      field(['Cari modul', 'Search modules'], ['Kata kunci Indonesia atau Inggris, misalnya antrean atau queue.', 'A keyword in either language, such as queue or antrean.'], ['Mencari di judul, topik dan sinonim, jadi istilahnya tidak harus persis.', 'Searches titles, topics and synonyms, so you need not know the exact term.']),
      field(['Bidang', 'Domain'], ['Pilih satu dari enam bidang, atau Semua.', 'Pick one of six domains, or All.'], ['Menyempitkan daftar ke mata kuliah yang sedang Anda pelajari.', 'Narrows the list to the subject you are studying.']),
      field(['Tingkat', 'Difficulty'], ['Pemula, Menengah atau Lanjut.', 'Beginner, Intermediate or Advanced.'], ['Supaya Anda tidak mulai dari materi yang terlalu berat.', 'Keeps you from starting with something too hard.']),
      field(['Durasi (menit)', 'Duration (min)'], ['Pilih sesuai waktu luang Anda.', 'Match it to the time you have.'], ['Angkanya perkiraan. Anda boleh berhenti dan melanjutkan nanti.', 'It is an estimate. You can stop and continue later.']),
      field(['Status', 'Status'], ['Misalnya Sedang dipelajari.', 'For example, In progress.'], ['Menemukan lagi lab yang belum selesai.', 'Finds the labs you have not finished.']),
    ],
  },
  paths: {
    steps: [
      text('Pilih jalur yang sesuai tujuan Anda.', 'Pick the path that fits your goal.'),
      text('Klik Langkah berikutnya untuk membuka lab selanjutnya di jalur itu.', 'Choose Next step to open the next lab on that path.'),
      text('Nomor berubah hijau setelah sebuah lab tuntas.', 'A number turns green once its lab is completed.'),
    ],
    fields: [
      field(['Prasyarat', 'Prerequisites'], ['Tidak perlu diisi. Baca saja.', 'Nothing to enter. Just read it.'], ['Memberi tahu bidang yang sebaiknya dipahami dulu. Ini saran, bukan kunci.', 'Tells you which domain helps to know first. It is advice, not a lock.']),
      field(['Tuntas', 'Completed'], ['Selesaikan demo, semua latihan, dan kuis minimal 67%.', 'Finish the demo, every exercise, and score at least 67% on the quiz.'], ['Tiga syarat ini memastikan Anda paham, bukan hanya pernah membuka.', 'All three show that you understood it, not just opened it.']),
    ],
  },
  challenges: {
    steps: [
      text('Pilih bidang dan tingkat, lalu baca misi di kartunya.', 'Pick a domain and difficulty, then read the mission on a card.'),
      text('Klik Buka latihan. Kerjakan misinya langsung di simulator.', 'Choose Open exercise. Do the mission in the simulator.'),
      text('Klik Periksa Jawaban. Yang dinilai adalah keadaan simulator, jadi tidak ada jawaban yang diketik.', 'Choose Check answer. It grades the simulator’s state, so there is no answer to type.'),
      text('Macet? Buka Petunjuk satu per satu sebelum melihat pembahasan.', 'Stuck? Open the hints one at a time before the discussion.'),
    ],
    fields: [
      field(['Bidang', 'Domain'], ['Pilih bidang yang materinya sudah Anda baca.', 'Pick a domain whose lessons you have read.'], ['Latihan menguji materi di lab yang sama.', 'Exercises test the lessons of the same lab.']),
      field(['Tingkat', 'Difficulty'], ['Mulai dari Pemula.', 'Start with Beginner.'], ['Tingkat di sini milik latihannya, bisa berbeda dari tingkat labnya.', 'This is the exercise’s own level. It can differ from the lab’s.']),
    ],
  },
  progress: {
    steps: [
      text('Lihat Ringkasan untuk nilai kuis terbaik dan latihan yang lulus.', 'Check Summary for best quiz scores and passed exercises.'),
      text('Buka lagi lab yang Anda tandai lewat Penanda.', 'Reopen labs you marked under Bookmarks.'),
      text('Sesekali klik Ekspor JSON supaya punya cadangan.', 'Choose Export JSON now and then to keep a backup.'),
    ],
    fields: [
      field(['Ekspor JSON', 'Export JSON'], ['Klik saja. Sebuah berkas akan terunduh.', 'Just choose it. A file downloads.'], ['Cadangan jika data browser terhapus atau Anda pindah perangkat.', 'A backup in case browser data is cleared or you change devices.']),
      field(['Pilih berkas JSON', 'Choose JSON file'], ['Berkas hasil Ekspor JSON, maksimal 1 MiB. Lalu klik Impor JSON.', 'A file made by Export JSON, up to 1 MiB. Then choose Import JSON.'], ['Mengembalikan progres dari cadangan.', 'Restores progress from a backup.']),
      field(['Atau tempel JSON', 'Or paste JSON'], ['Isi berkas cadangan. Kosongkan jika sudah memilih berkas.', 'The contents of a backup. Leave it if you chose a file.'], ['Jalan lain jika perangkat Anda sulit memilih berkas.', 'Another way in when picking a file is awkward.']),
      field(['Reset progres lokal', 'Reset local progress'], ['Klik hanya jika ingin mulai dari nol. Ekspor dulu.', 'Use it only to start over. Export first.'], ['Menghapus riwayat, skor dan penanda di perangkat ini. Salinan cloud tidak ikut terhapus.', 'Deletes history, scores and bookmarks on this device. Cloud copies stay.']),
    ],
  },
  settings: {
    steps: [
      text('Atur bahasa, tema dan ukuran teks sampai nyaman dibaca.', 'Set the language, theme and text size until it reads comfortably.'),
      text('Masuk untuk membuka semua lab.', 'Sign in to unlock every lab.'),
      text('Klik Keluar jika memakai komputer bersama.', 'Choose Sign out on a shared computer.'),
    ],
    fields: [
      field(['Bahasa', 'Language'], ['Bahasa Indonesia atau English.', 'Bahasa Indonesia or English.'], ['Mengubah menu, materi, latihan dan kuis sekaligus.', 'Changes menus, lessons, exercises and quizzes together.']),
      field(['Tema', 'Theme'], ['Sistem, Terang atau Gelap.', 'System, Light or Dark.'], ['Sistem mengikuti pengaturan perangkat Anda.', 'System follows your device setting.']),
      field(['Kurangi gerakan', 'Reduce motion'], ['Centang jika animasi mengganggu.', 'Tick it if animation bothers you.'], ['Mematikan animasi. Fungsi simulator tetap sama.', 'Turns animation off. Simulators work the same.']),
      field(['Teks besar', 'Large text'], ['Centang jika tulisan terasa kecil.', 'Tick it if the text feels small.'], ['Memperbesar semua tulisan sekitar 25%.', 'Makes all text about 25% larger.']),
      field(['Sinkronkan sekarang', 'Sync now'], ['Muncul setelah masuk dan menyetujui sinkronisasi.', 'Appears once you sign in and agree to sync.'], ['Mengirim progres terbaru supaya bisa dilanjutkan di perangkat lain.', 'Sends your latest progress so you can continue elsewhere.']),
      field(['Keluar otomatis', 'Automatic sign-out'], ['Tidak perlu diatur. Setelah 9 menit diam muncul peringatan 1 menit.', 'Nothing to set. After 9 idle minutes you get a 1-minute warning.'], ['Melindungi akun Anda jika perangkat ditinggal. Menggerakkan kursor, mengetik atau menyentuh layar mengulang hitungan.', 'Protects your account if you walk away. Moving the pointer, typing or touching the screen restarts the count.']),
    ],
  },
  about: {
    steps: [
      text('Ikuti Percobaan pertama jika baru memakai web ini.', 'Follow First experiment if you are new here.'),
      text('Baca Data & privasi untuk tahu data apa yang disimpan dan di mana.', 'Read Data & privacy to see what is stored and where.'),
      text('Setiap menu punya panduan seperti ini. Di dalam lab, buka tab Panduan.', 'Every menu has a guide like this. Inside a lab, open the Guide tab.'),
    ],
    fields: [],
  },
};
