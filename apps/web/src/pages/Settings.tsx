import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { LocalPreferences, ModuleId } from '@pahamin/contracts';
import { computeMergePreview } from '@pahamin/storage';
import { useApp } from '../context/AppContext';
import { loginEnabled } from '../access';
import { GoogleButton, useSignOut } from '../auth';
import { PageGuide } from '../guide/Guide';
import { Modal } from '../ui';
import { Reset } from './Progress';

export default function Settings() {
  const { t, prefs, preferences, degraded, bundle, conflict, sync, synchronize, busy, session, stale, notice, notify, requestLogin } =
    useApp();
  const signOut = useSignOut();
  const [removing, remove] = useState(false);
  const [confirmed, confirm] = useState(false);
  const [choices, choose] = useState<Partial<Record<ModuleId, 'local' | 'cloud'>>>({});
  const labels = {
    local_only: t('Hanya lokal', 'Local only'),
    pending: t('Menunggu', 'Pending'),
    synced: t('Tersinkron', 'Synced'),
    failed: t('Gagal', 'Failed'),
    needs_login: t('Perlu masuk kembali', 'Sign in again'),
    conflict: t('Konflik', 'Conflict'),
  };
  return (
    <section className="reading">
      <h1>{t('Masuk & pengaturan', 'Sign in & settings')}</h1>
      <PageGuide page="settings" />
      <div className="card">
        <h2>{t('Penyimpanan', 'Storage')}</h2>
        <p>
          {degraded
            ? t('Hanya di memori tab ini', 'Tab memory only')
            : t('Tersimpan di perangkat ini', 'Saved on this device')}
        </p>
        <Reset />
      </div>
      <div className="card">
        <h2>Google</h2>
        <p aria-live="polite">
          {t('Sinkronisasi', 'Sync')} · {labels[sync]}
        </p>
        {notice && <p aria-live="polite">{notice}</p>}
        {!loginEnabled ? (
          <>
            <p>{t('Layanan belum dikonfigurasi', 'Service not configured')}</p>
            <Link to="/">{t('Lanjutkan sebagai tamu', 'Continue as guest')}</Link>
          </>
        ) : session ? (
          <>
            <p>
              {t(
                'Masuk dengan Google. Sesi hanya aktif di tab ini.',
                'Signed in with Google. This session lasts only in this tab.',
              )}
            </p>
            {stale && !removing && (
              <>
                <p>
                  {t(
                    'Sesi server sudah berakhir. Lab tetap terbuka dan progres tersimpan di perangkat. Masuk lagi untuk menyinkronkan.',
                    'The server session has ended. Labs stay open and progress is saved on this device. Sign in again to sync.',
                  )}
                </p>
                <GoogleButton
                  consent={!!session.user.syncConsentAt}
                  includeGuest={false}
                  finished={() => notify('')}
                />
              </>
            )}
            <div className="row">
              {session.user.syncConsentAt && !stale && (
                <button disabled={busy} onClick={() => synchronize()}>
                  {t('Sinkronkan sekarang', 'Sync now')}
                </button>
              )}
              <button onClick={() => void signOut()}>
                {t('Keluar', 'Sign out')}
              </button>
              <button className="error" disabled={busy || stale} onClick={() => remove(true)}>
                {t('Hapus akun cloud', 'Delete cloud account')}
              </button>
            </div>
          </>
        ) : (
          <>
            <p>
              {t(
                'Anda memakai mode tamu. Masuk untuk membuka semua lab, latihan dan kuis.',
                'You are in guest mode. Sign in to unlock every lab, exercise and quiz.',
              )}
            </p>
            <button className="primary" onClick={requestLogin}>
              {t('Masuk', 'Sign in')}
            </button>
          </>
        )}
      </div>
      {session && removing && (
        <Modal
          title={t('Hapus akun cloud?', 'Delete cloud account?')}
          close={() => {
            remove(false);
            confirm(false);
          }}
        >
          <p>
            {t(
              'Penghapusan permanen juga membersihkan profil lokal akun ini. Konfirmasikan, lalu verifikasi ulang dengan Google.',
              'Permanent deletion also clears the local account profile. Confirm and verify again with Google.',
            )}
          </p>
          <button
            onClick={() => {
              remove(false);
              confirm(false);
            }}
          >
            {t('Batal', 'Cancel')}
          </button>
          {!confirmed ? (
            <button className="danger" onClick={() => confirm(true)}>
              {t('Ya, hapus akun', 'Yes, delete account')}
            </button>
          ) : (
            <GoogleButton
              consent={false}
              includeGuest={false}
              remove
              finished={(pending) => {
                remove(false);
                confirm(false);
                notify(
                  pending
                    ? t('Pembersihan Sheet masih berlangsung.', 'Sheet cleanup pending.')
                    : t('Akun dihapus.', 'Account deleted.'),
                );
              }}
            />
          )}
        </Modal>
      )}
      {conflict && (
        <Modal
          title={t('Pilih progres', 'Choose progress')}
          close={() => synchronize({ strategy: 'cancel' })}
        >
          <p>
            {t(
              'Gabungkan capaian atau ganti semua progres profil ini dengan salinan cloud.',
              'Merge achievements or replace all progress for this profile with the cloud copy.',
            )}
          </p>
          {computeMergePreview(bundle.modules, conflict.records).conflicts.map((item) => (
            <label key={item.moduleId}>
              {item.moduleId} ·{' '}
              {item.field === 'bookmark' ? t('Penanda', 'Bookmark') : t('Versi materi', 'Content version')}
              <select
                value={choices[item.moduleId] ?? ''}
                onChange={(e) => choose({ ...choices, [item.moduleId]: e.target.value as 'local' | 'cloud' })}
              >
                <option value="">{t('Terbaru', 'Newest')}</option>
                {(['local', 'cloud'] as const).map((side) => (
                  <option key={side} value={side}>
                    {side} ·{' '}
                    {item.field === 'bookmark'
                      ? item[side].bookmark
                        ? t('Ya', 'Yes')
                        : t('Tidak', 'No')
                      : item[side].contentVersion}
                  </option>
                ))}
              </select>
            </label>
          ))}
          <div className="row">
            <button onClick={() => synchronize({ strategy: 'merge', choices })}>
              {t('Gabungkan', 'Merge')}
            </button>
            <button onClick={() => synchronize({ strategy: 'keep_cloud' })}>
              {t('Gunakan cloud', 'Keep cloud')}
            </button>
            <button onClick={() => synchronize({ strategy: 'cancel' })}>{t('Batal', 'Cancel')}</button>
          </div>
        </Modal>
      )}
      <div className="card">
        <h2>{t('Tampilan', 'Appearance')}</h2>
        <label>
          {t('Bahasa', 'Language')}
          <select
            value={prefs.locale}
            onChange={(e) => preferences({ locale: e.target.value === 'id' ? 'id' : 'en' })}
          >
            <option value="id">Bahasa Indonesia</option>
            <option value="en">English</option>
          </select>
        </label>
        <label>
          {t('Tema', 'Theme')}
          <select
            value={prefs.theme}
            onChange={(e) => preferences({ theme: e.target.value as LocalPreferences['theme'] })}
          >
            <option value="system">{t('Sistem', 'System')}</option>
            <option value="light">{t('Terang', 'Light')}</option>
            <option value="dark">{t('Gelap', 'Dark')}</option>
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            checked={prefs.motion === 'reduced'}
            onChange={(e) => preferences({ motion: e.target.checked ? 'reduced' : 'system' })}
          />
          {t('Kurangi gerakan', 'Reduce motion')}
        </label>
        <label>
          <input
            type="checkbox"
            checked={prefs.textScale === 'large'}
            onChange={(e) => preferences({ textScale: e.target.checked ? 'large' : 'normal' })}
          />
          {t('Teks besar', 'Large text')}
        </label>
      </div>
    </section>
  );
}
