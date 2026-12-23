import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Moon, Sun } from 'lucide-react';
import { GUEST_MODULES } from './access';
import { GoogleButton } from './auth';
import { ACRONYM, Emblem, FULL_NAME } from './brand';
import { appConfig } from './config';
import { useApp } from './context/AppContext';
import { catalog } from './ui';

/** The first screen: sign in, or continue as a guest with a limited set of labs. */
export default function Gate() {
  const { t, locale, preferences, dark, bundle, enterAsGuest, notice, notify } = useApp();
  const [consent, allow] = useState(false);
  const [includeGuest, include] = useState(false);
  const hasGuestProgress = Object.keys(bundle.modules).length > 0;
  const account = [
    t(`Semua ${catalog.length} lab interaktif`, `All ${catalog.length} interactive labs`),
    t('Latihan, tantangan dan kuis', 'Exercises, challenges and quizzes'),
    t('Progres lintas perangkat, jika Anda setuju', 'Progress across devices, if you agree'),
  ];
  return (
    <main id="main" tabIndex={-1} className="gate">
      <div className="gatebrand nocturne">
        <div className="sky" aria-hidden="true">
          <div className="dial" />
        </div>
        <div className="row">
          <Emblem />
          <span className="wordmark">{appConfig.productName}</span>
        </div>
        <p className="sr" lang="id">
          {FULL_NAME}
        </p>
        <ul lang="id" aria-hidden="true">
          {ACRONYM.map((word) => (
            <li key={word}>{word}</li>
          ))}
        </ul>
        <p>
          {t(
            'Laboratorium virtual Informatika. Ubah satu hal, lihat akibatnya, pahami sebabnya.',
            'A virtual computing lab. Change one thing, see the effect, understand why.',
          )}
        </p>
      </div>
      <div className="gateform">
        <div className="row utility">
          <button
            onClick={() => preferences({ locale: locale === 'id' ? 'en' : 'id' })}
            aria-label={locale === 'id' ? 'ID/EN — English' : 'ID/EN — Bahasa Indonesia'}
          >
            <span className={locale === 'id' ? 'blue' : ''}>ID</span>/
            <span className={locale === 'en' ? 'blue' : ''}>EN</span>
          </button>
          <button
            aria-label={dark ? t('Tema terang', 'Light theme') : t('Tema gelap', 'Dark theme')}
            onClick={() => preferences({ theme: dark ? 'light' : 'dark' })}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
        </div>
        <section className="card">
          <h1>{t('Masuk ke lab', 'Enter the lab')}</h1>
          <output className="gatenotice">{notice}</output>
          <ul className="perks">
            {account.map((text) => (
              <li key={text}>
                <Check />
                {text}
              </li>
            ))}
          </ul>
          <label className="consent">
            <input type="checkbox" checked={consent} onChange={(e) => allow(e.target.checked)} />
            <span>
              {t(
                'Saya setuju menyinkronkan ID internal, bahasa, progres, skor, penanda dan waktu ke Google Sheets pengelola. Isi berkas dan perintah tetap lokal. (Opsional)',
                'I agree to sync my internal ID, language, progress, scores, bookmarks and timestamps to the operator’s Google Sheet. Files and commands stay local. (Optional)',
              )}
            </span>
          </label>
          {hasGuestProgress && (
            <label className="consent">
              <input type="checkbox" checked={includeGuest} onChange={(e) => include(e.target.checked)} />
              <span>
                {t('Salin progres tamu ke profil akun ini.', 'Copy guest progress into this account profile.')}
              </span>
            </label>
          )}
          <GoogleButton consent={consent} includeGuest={includeGuest} finished={() => notify('')} />
          <small>
            {t(
              'Sesi hanya aktif di tab ini. Setelah dimuat ulang atau 10 menit tanpa aktivitas, masuk lagi.',
              'The session lasts in this tab only. Sign in again after a reload or 10 idle minutes.',
            )}
          </small>
          <div className="or">{t('atau', 'or')}</div>
          <button className="full" onClick={enterAsGuest}>
            {t('Lanjutkan sebagai tamu', 'Continue as guest')}
            <ArrowRight />
          </button>
          <small>
            {t(
              `Tamu hanya bisa membuka ${GUEST_MODULES.length} lab pemula beserta materinya.`,
              `Guests can open only ${GUEST_MODULES.length} beginner labs and their lessons.`,
            )}
          </small>
        </section>
        <Link to="/about">{t('Data & privasi', 'Data & privacy')}</Link>
      </div>
    </main>
  );
}
