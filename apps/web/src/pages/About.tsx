import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { appConfig } from '../config';
import { PageGuide } from '../guide/Guide';
import { ACRONYM, FULL_NAME } from '../brand';

export default function About() {
  const { t } = useApp();
  return (
    <section className="reading">
      <h1>{t('Bantuan, privasi & tentang', 'Help, privacy & about')}</h1>
      <PageGuide page="about" />
      <div className="card">
        <h2>{appConfig.productName}</h2>
        <p lang="id">{FULL_NAME}</p>
        <ul className="acronym" lang="id" aria-hidden="true">
          {ACRONYM.map((word) => (
            <li key={word}>{word}</li>
          ))}
        </ul>
        <p>
          {t(
            'Laboratorium virtual Informatika untuk belajar mandiri. Hasil latihan bukan nilai resmi.',
            'A virtual computer science lab for self-study. Practice results are unofficial.',
          )}
        </p>
      </div>
      <div className="card">
        <h2>{t('Percobaan pertama', 'First experiment')}</h2>
        <ol>
          <li>
            <Link to="/lab/F01">{t('Buka GitVisualizer', 'Open GitVisualizer')}</Link>.{' '}
            {t('Pilih Maju untuk melihat perubahan satu per satu.', 'Choose Next to inspect each change.')}
          </li>
          <li>
            {t(
              'Tebak versi yang akan disimpan. Bandingkan staging dengan HEAD dan buka Kenapa?',
              'Predict the saved version. Compare staging to HEAD and open Why?',
            )}
          </li>
          <li>
            {t(
              'Uji perintah di terminal virtual. Gunakan Urungkan atau Reset untuk kembali. Buka Latihan lalu Kuis untuk menguji pemahaman.',
              'Try commands in the virtual terminal. Use Undo or Reset to go back. Try Exercises and Quiz to check your understanding.',
            )}
          </li>
        </ol>
      </div>
      <div className="card">
        <h2>{t('Batas model & rujukan', 'Model boundaries & references')}</h2>
        <p>
          {t(
            'Terminal menjalankan sebagian perintah Git pada berkas virtual. Ketik help untuk daftar perintah. Hash, jaringan dan konflik disederhanakan. Lihat Materi untuk batas dan sumber tiap model.',
            'The terminal simulates a subset of Git commands on virtual files. Type help for supported commands. Hashes, networking and conflicts are simplified. See Lessons for model limits and references.',
          )}
        </p>
        <p>
          <a href="https://git-scm.com/book/en/v2">Pro Git · Chacon & Straub</a> ·{' '}
          <a href="https://git-scm.com/docs">Git reference</a>
        </p>
      </div>
      <div className="card">
        <h2>{t('Data & privasi', 'Data & privacy')}</h2>
        <p>
          {t(
            'Tamu dapat membuka satu lab pemula per bidang. Lab lain, latihan dan kuis perlu akun Google. Sebagai tamu, preferensi, riwayat dan progres tersimpan di IndexedDB perangkat jika tersedia. Isi berkas dan terminal hanya ada di memori praktikum. Ekspor JSON untuk cadangan.',
            'Guests can open one beginner lab per domain. Other labs, exercises and quizzes need a Google account. Guest preferences, history and progress use device IndexedDB when available. File contents and commands stay in lab memory. Export JSON for a backup.',
          )}
        </p>
        <p>
          {t(
            'Jika tersedia, Google memverifikasi identitas saat masuk. Dengan persetujuan, layanan pengelola menyinkronkan ID internal, bahasa, versi modul, pelajaran, tantangan, skor terbaik, penanda, posisi dan waktu ke Google Sheets milik pengelola. Email, kata sandi dan kode Anda tidak masuk ke Sheet. Tidak perlu akses Drive pribadi. Akun keluar otomatis setelah 10 menit tanpa aktivitas.',
            'When available, Google verifies sign-in. With consent the operator syncs an internal ID, language, module versions, lessons, challenges, best scores, bookmarks, checkpoints and timestamps to the operator’s Google Sheet. No emails, passwords or code go to the sheet. Personal Drive access is unnecessary. Accounts sign out after 10 minutes without activity.',
          )}
        </p>
        <p>
          {t('Reset progres lokal pada profil aktif di', 'Reset local progress for the active profile in')}{' '}
          <Link to="/progress">{t('Progres', 'Progress')}</Link>.{' '}
          {t(
            'Untuk menghapus akun cloud, masuk kembali dan konfirmasi penghapusan di',
            'To delete a cloud account, sign in again and confirm deletion in',
          )}{' '}
          <Link to="/settings">{t('Pengaturan', 'Settings')}</Link>.
        </p>
      </div>
    </section>
  );
}
