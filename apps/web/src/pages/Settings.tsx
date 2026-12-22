import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  API_ENDPOINTS,
  type AuthChallengeResponse,
  type GoogleAuthResponse,
  type DeleteAccountResponse,
  type LocalPreferences,
  type ModuleId,
} from '@pahamin/contracts';
import { computeMergePreview } from '@pahamin/storage';
import { useApp } from '../context/AppContext';
import { appConfig } from '../config';
import { Modal } from '../ui';
import { Reset } from './Progress';

const { apiBaseUrl, googleClientId } = appConfig;
const configured =
  !!googleClientId && /^(https:\/\/|http:\/\/(localhost|127\.0\.0\.1)(:|\/|$))/.test(apiBaseUrl);
async function request<T>(endpoint: keyof typeof API_ENDPOINTS, body?: object, token?: string): Promise<T> {
  const { method, path } = API_ENDPOINTS[endpoint];
  const res = await fetch(apiBaseUrl + path, {
    method,
    redirect: 'error',
    cache: 'no-store',
    signal: AbortSignal.timeout(12000),
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw Error();
  return res.json();
}
type Identity = {
  initialize: (options: {
    client_id: string;
    nonce: string;
    callback: (data: { credential: string }) => void;
  }) => void;
  renderButton: (node: HTMLElement, options: object) => void;
};
function identity() {
  return (window as Window & { google?: { accounts: { id: Identity } } }).google?.accounts.id;
}
let script: Promise<void> | undefined;
function loadIdentity() {
  if (identity()) return Promise.resolve();
  return (script ??= new Promise<void>((resolve, reject) => {
    const el = document.createElement('script');
    el.src = 'https://accounts.google.com/gsi/client';
    el.async = true;
    el.onload = () => resolve();
    el.onerror = () => {
      script = undefined;
      reject(Error());
    };
    document.head.append(el);
  }));
}
function GoogleButton({
  consent,
  includeGuest,
  remove = false,
  finished,
}: {
  consent: boolean;
  includeGuest: boolean;
  remove?: boolean;
  finished: (cleanup?: boolean) => void;
}) {
  const { t, session, connect, locale, change } = useApp();
  const ref = useRef<HTMLDivElement>(null);
  const [attempt, retry] = useState(0);
  const [failed, fail] = useState(false);
  const actions = useEffectEvent(() => ({ change, connect, finished }));
  useEffect(() => {
    const node = ref.current!;
    let active = true;

    async function prepare() {
      await loadIdentity();
      if (!active) return;
      const { challengeId, nonce } = await request<AuthChallengeResponse>('authChallenge', {
        purpose: remove ? 'delete_account' : 'login',
      });
      if (!active || !nonce) return;
      const api = identity()!;
      api.initialize({
        client_id: googleClientId,
        nonce,
        callback: async ({ credential }) => {
          if (!active) return;
          try {
            if (remove && session) {
              const result = await request<DeleteAccountResponse>(
                'deleteAccount',
                { credential, challengeId, confirm: 'DELETE' },
                session.sessionToken,
              );
              if (!result.deleted) throw Error();
              await actions().change((db, ns) => db.resetNamespace(ns), false);
              await actions().connect(null);
              actions().finished(result.spreadsheetCleanupPending);
            } else if (!remove) {
              const auth = await request<GoogleAuthResponse>('authGoogle', {
                credential,
                challengeId,
                locale,
                syncConsent: consent,
              });
              if (!active || !auth.sessionToken || !auth.user.userId) return;
              await actions().connect(
                { ...auth, user: { ...auth.user, syncConsentAt: consent ? auth.user.syncConsentAt : null } },
                false,
                includeGuest,
              );
              actions().finished();
            }
          } catch {
            if (active) fail(true);
          }
        },
      });
      api.renderButton(node, { theme: 'outline', size: 'large', locale });
    }
    void prepare().catch(() => {
      if (active) fail(true);
    });
    return () => {
      active = false;
      node.replaceChildren();
    };
  }, [attempt, consent, includeGuest, locale, remove, session]);
  return (
    <>
      <div ref={ref} className="scroll" />
      {failed && (
        <button
          onClick={() => {
            fail(false);
            retry(attempt + 1);
          }}
        >
          {t('Verifikasi gagal. Coba lagi', 'Verification failed. Retry')}
        </button>
      )}
    </>
  );
}
export default function Settings() {
  const { t, prefs, preferences, degraded, bundle, conflict, sync, synchronize, busy, connect, session } =
    useApp();
  const [consent, allow] = useState(false);
  const [includeGuest, include] = useState(false);
  const [removing, remove] = useState(false);
  const [confirmed, confirm] = useState(false);
  const [notice, notify] = useState('');
  const [choices, choose] = useState<Partial<Record<ModuleId, 'local' | 'cloud'>>>({});
  const labels = {
    local_only: t('Hanya lokal', 'Local only'),
    pending: t('Menunggu', 'Pending'),
    synced: t('Tersinkron', 'Synced'),
    failed: t('Gagal', 'Failed'),
    needs_login: t('Perlu masuk kembali', 'Sign in again'),
    conflict: t('Konflik', 'Conflict'),
  };
  async function signOut() {
    try {
      await request('logout', undefined, session?.sessionToken);
    } catch {
      notify(
        t('Keluar lokal. Pencabutan sesi server gagal.', 'Signed out locally. Server revocation failed.'),
      );
    }
    await connect(null);
  }
  return (
    <section className="reading">
      <h1>{t('Masuk & pengaturan', 'Sign in & settings')}</h1>
      <div className="ruled">
        <h2>{t('Penyimpanan', 'Storage')}</h2>
        <p>
          {degraded
            ? t('Hanya di memori tab ini', 'Tab memory only')
            : t('Tersimpan di perangkat ini', 'Saved on this device')}
        </p>
        <Reset />
      </div>
      <div className="ruled">
        <h2>Google</h2>
        <p aria-live="polite">
          {t('Sinkronisasi', 'Sync')} · {labels[sync]}
        </p>
        {notice && <p aria-live="polite">{notice}</p>}
        {!configured ? (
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
            <div className="row">
              {session.user.syncConsentAt && (
                <button disabled={busy} onClick={() => synchronize()}>
                  {t('Sinkronkan sekarang', 'Sync now')}
                </button>
              )}
              <button disabled={busy} onClick={signOut}>
                {t('Keluar', 'Sign out')}
              </button>
              <button className="error" disabled={busy} onClick={() => remove(true)}>
                {t('Hapus akun cloud', 'Delete cloud account')}
              </button>
            </div>
          </>
        ) : (
          <>
            <label>
              <input type="checkbox" checked={consent} onChange={(e) => allow(e.target.checked)} />
              {t(
                'Saya setuju menyinkronkan ID internal, bahasa, progres, skor, penanda dan waktu ke Google Sheets pengelola. Isi berkas dan perintah tetap lokal.',
                'I agree to sync my internal ID, language, progress, scores, bookmarks and timestamps to the operator’s Google Sheet. Files and commands stay local.',
              )}
            </label>
            <label>
              <input type="checkbox" checked={includeGuest} onChange={(e) => include(e.target.checked)} />
              {t('Salin progres tamu ke profil akun ini.', 'Copy guest progress into this account profile.')}
            </label>
            <GoogleButton consent={consent} includeGuest={includeGuest} finished={() => notify('')} />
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
      <div className="ruled">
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
