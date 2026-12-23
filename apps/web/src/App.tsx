import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { HashRouter, Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { Menu, BookOpenText, LogIn, LogOut, Moon, Sun, WifiOff, Download, X } from 'lucide-react';
import { GLOBAL_GLOSSARY } from '@pahamin/content';
import { AppProvider, useApp } from './context/AppContext';
import { appConfig } from './config';
import { useSignOut } from './auth';
import Gate from './Gate';
import { IdleGuard } from './IdleGuard';
import { Emblem, FULL_NAME, useSpotlight } from './brand';
import { Modal, NotFound } from './ui';
import { loginEnabled } from './access';
import Home from './pages/Home';
import './styles/index.css';

const Explore = lazy(() => import('./pages/Catalog'));
const Paths = lazy(() => import('./pages/Catalog').then((m) => ({ default: m.Paths })));
const Challenges = lazy(() => import('./pages/Catalog').then((m) => ({ default: m.Challenges })));
const Lab = lazy(() => import('./pages/Lab'));
const Settings = lazy(() => import('./pages/Settings'));
const Progress = lazy(() => import('./pages/Progress'));
const About = lazy(() => import('./pages/About'));

class Recovery extends Component<{ children: ReactNode }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override render() {
    const en = document.documentElement.lang === 'en';
    return this.state.failed ? (
      <main>
        <h1>{en ? 'Could not load this page' : 'Halaman gagal dimuat'}</h1>
        <button onClick={() => location.reload()}>{en ? 'Reload' : 'Muat ulang'}</button>{' '}
        <a href="#/" onClick={() => this.setState({ failed: false })}>
          {en ? 'Home' : 'Beranda'}
        </a>
      </main>
    ) : (
      this.props.children
    );
  }
}
function Glossary() {
  const { t, setGlossary, locale } = useApp();
  const [q, setQ] = useState('');
  const terms = GLOBAL_GLOSSARY.filter((term) =>
    Object.values(term.term)
      .concat(Object.values(term.definition))
      .join(' ')
      .toLowerCase()
      .includes(q.trim().toLowerCase()),
  );
  return (
    <Modal drawer title={t('Glosarium', 'Glossary')} close={() => setGlossary(false)}>
      <input
        className="full"
        type="search"
        aria-label={t('Cari istilah', 'Find a term')}
        placeholder={t('Cari istilah …', 'Find a term …')}
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      <dl>
        {terms.map((item) => (
          <div className="ruled" key={item.id}>
            <dt>{item.term[locale]}</dt>
            <dd>{item.definition[locale]}</dd>
          </div>
        ))}
      </dl>
      {!terms.length && t('Istilah tidak ditemukan', 'No terms found')}
    </Modal>
  );
}
function Shell() {
  const { locale, t, preferences, glossary, setGlossary, dark, degraded, download, corrupt, sync } = useApp();
  const { gated, session, requestLogin } = useApp();
  const signOut = useSignOut();
  useSpotlight();
  const [open, setOpen] = useState(false);
  const [offline, setOffline] = useState(!navigator.onLine);
  const { pathname } = useLocation();
  useEffect(() => {
    const change = () => setOffline(!navigator.onLine);
    window.addEventListener('online', change);
    window.addEventListener('offline', change);
    return () => {
      window.removeEventListener('online', change);
      window.removeEventListener('offline', change);
    };
  }, []);
  useEffect(() => {
    document.documentElement.scrollTop = 0;
  }, [pathname, gated]);
  const links = [
    ['/', t('Beranda', 'Home')],
    ['/explore', t('Jelajahi', 'Explore')],
    ['/paths', t('Jalur', 'Paths')],
    ['/challenges', t('Tantangan', 'Challenges')],
    ['/progress', t('Progres', 'Progress')],
    ['/settings', t('Pengaturan', 'Settings')],
    ['/about', t('Tentang', 'About')],
  ] as const;
  // About holds the privacy notes, so it stays readable before signing in.
  if (gated && pathname !== '/about') return <Gate />;
  return (
    <>
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('main')?.focus();
        }}
      >
        {t('Lewati ke konten', 'Skip to content')}
      </a>
      <header>
        <div className="mast row">
          <Link to="/" onClick={() => setOpen(false)} className="brand">
            <Emblem />
            <span className="wordmark">{appConfig.productName}</span>
            <small lang="id">{FULL_NAME}</small>
          </Link>
          <nav id="nav" className={open ? 'open' : ''} aria-label={t('Utama', 'Main')}>
            {links.map(([path, title]) => (
              <NavLink key={path} to={path} onClick={() => setOpen(false)}>
                {title}
              </NavLink>
            ))}
          </nav>
          <div className="row utility">
            <button onClick={() => setGlossary(true)} aria-label={t('Glosarium', 'Glossary')}>
              <BookOpenText />
              <span className="wide">{t('Glosarium', 'Glossary')}</span>
            </button>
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
            {loginEnabled &&
              (session ? (
                <button onClick={() => void signOut()} aria-label={t('Keluar', 'Sign out')}>
                  <LogOut />
                  <span className="wide">{t('Keluar', 'Sign out')}</span>
                </button>
              ) : (
                <button className="signin" onClick={requestLogin} aria-label={t('Masuk', 'Sign in')}>
                  <LogIn />
                  <span className="wide">{t('Masuk', 'Sign in')}</span>
                </button>
              ))}
            <button
              className="menu"
              aria-expanded={open}
              aria-controls="nav"
              aria-label="Menu"
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      {offline && (
        <div className="notice row" aria-live="polite">
          <WifiOff />
          {t('Luring · Belajar lokal tetap tersedia', 'Offline · Local work is available')}
        </div>
      )}
      {corrupt && (
        <div className="notice" role="alert">
          {t(
            'Data lama tidak terbaca. Impor cadangan dari Progres.',
            'Could not read saved data. Import a backup in Progress.',
          )}
        </div>
      )}
      {degraded && (
        <div role="alert" className="notice row">
          {t(
            'Penyimpanan terbatas. Progres hanya tersedia selama tab ini terbuka.',
            'Storage unavailable. Progress lasts only while this tab is open.',
          )}
          <button onClick={download}>
            <Download />
            {t('Ekspor JSON', 'Export JSON')}
          </button>
        </div>
      )}
      {['needs_login', 'conflict', 'failed'].includes(sync) && pathname !== '/settings' && (
        <Link className="notice row" to="/settings">
          {t('Periksa sinkronisasi di Pengaturan', 'Review sync in Settings')}
        </Link>
      )}
      <main tabIndex={-1} id="main" className={pathname.startsWith('/lab/') ? 'lab' : ''}>
        <Suspense fallback={<p aria-live="polite">{t('Memuat …', 'Loading …')}</p>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/paths" element={<Paths />} />
            <Route path="/lab/:moduleId" element={<Lab />} />
            <Route path="/challenges" element={<Challenges />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/about" element={<About />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <footer className="colophon">
        <strong>{appConfig.productName}</strong>
        <span lang="id">{FULL_NAME}</span>
      </footer>
      {glossary && <Glossary />}
      <IdleGuard />
    </>
  );
}
export function App() {
  return (
    <Recovery>
      <HashRouter>
        <AppProvider>
          <Shell />
        </AppProvider>
      </HashRouter>
    </Recovery>
  );
}
