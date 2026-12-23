import { useEffect, useRef, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { X, ArrowUpRight, LockKeyhole, LogIn } from 'lucide-react';
import { MODULE_CATALOG_META, deriveModuleStatus, type ModuleId, type Difficulty } from '@pahamin/contracts';
import { hasContent } from '@pahamin/content';
import { SIMULATOR_LOADERS } from '@pahamin/modules';
import { useApp } from './context/AppContext';
import { GUEST_MODULES } from './access';

export const catalog = MODULE_CATALOG_META;
export const available = (id: ModuleId) => !!SIMULATOR_LOADERS[id] && hasContent(id);
export const meta = (id: ModuleId) => catalog.find((m) => m.id === id)!;
export function useLabels() {
  const { t, bundle, requirements } = useApp();
  const levels: Record<Difficulty, string> = {
    beginner: t('Pemula', 'Beginner'),
    intermediate: t('Menengah', 'Intermediate'),
    advanced: t('Lanjut', 'Advanced'),
  };
  const statuses = {
    not_started: t('Belum dimulai', 'Not started'),
    opened: t('Dibuka', 'Opened'),
    in_progress: t('Sedang dipelajari', 'In progress'),
    completed: t('Tuntas', 'Completed'),
  };
  function status(id: ModuleId) {
    return deriveModuleStatus(bundle.modules[id], { challengeIds: requirements[id] ?? [] });
  }
  return { levels, status, statuses };
}
export function StatusChip({ id }: { id: ModuleId }) {
  const { status, statuses } = useLabels();
  const value = status(id);
  return (
    <span className="chip" data-status={value}>
      {statuses[value]}
    </span>
  );
}
export function Continue() {
  const { bundle, t, locale, unlocked } = useApp();
  const recent = Object.values(bundle.modules)
    .filter((m) => available(m.moduleId) && unlocked(m.moduleId))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
  return recent ? (
    <Link className="continue row hoverable" to={'/lab/' + recent.moduleId}>
      {t('Lanjutkan belajar', 'Continue learning')} · {meta(recent.moduleId).title[locale]} <ArrowUpRight />
    </Link>
  ) : null;
}
export function LoginButton() {
  const { t, requestLogin } = useApp();
  return (
    <button className="primary" onClick={requestLogin}>
      <LogIn />
      {t('Masuk untuk membuka', 'Sign in to unlock')}
    </button>
  );
}
export function LockChip() {
  const { t } = useApp();
  return (
    <span className="chip">
      <LockKeyhole />
      {t('Perlu masuk', 'Sign-in required')}
    </span>
  );
}
/** Shown to guests on the pages that list labs. */
export function GuestBar() {
  const { t, limited } = useApp();
  if (!limited) return null;
  return (
    <div className="guestbar row">
      <LockKeyhole />
      <span className="grow">
        <strong>{t('Mode tamu', 'Guest mode')}</strong> ·{' '}
        {t(
          `${GUEST_MODULES.length} dari ${catalog.length} lab terbuka. Latihan dan kuis perlu akun.`,
          `${GUEST_MODULES.length} of ${catalog.length} labs are open. Exercises and quizzes need an account.`,
        )}
      </span>
      <LoginButton />
    </div>
  );
}
export function Locked({ title, level: Heading = 'h1' }: { title: string; level?: 'h1' | 'h2' }) {
  const { t } = useApp();
  return (
    <section className="locked">
      <span className="tile">
        <LockKeyhole />
      </span>
      <Heading>{title}</Heading>
      <p>
        {t(
          'Bagian ini belum terbuka untuk tamu. Masuk dengan akun Google, gratis, dan Anda langsung kembali ke sini.',
          'Guests cannot open this part. Sign in with Google, free of charge, and you come straight back here.',
        )}
      </p>
      <LoginButton />
      {Heading === 'h1' && <Link to="/explore">{t('Lihat lab untuk tamu', 'See the guest labs')}</Link>}
    </section>
  );
}
export function Modal({
  title,
  close,
  children,
  drawer = false,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
  drawer?: boolean;
}) {
  const { t } = useApp();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = ref.current!;
    if (node.showModal) node.showModal();
    else node.setAttribute('open', '');
    return () => node.close?.();
  }, []);
  return (
    <dialog className={drawer ? 'drawer' : ''} ref={ref} aria-label={title} onCancel={close}>
      <div className="row spread">
        <h2>{title}</h2>
        <button onClick={close} aria-label={t('Tutup', 'Close')}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function NotFound() {
  const { t } = useApp();
  return (
    <section>
      <h1>404 · {t('Halaman tidak ditemukan', 'Page not found')}</h1>
      <Link to="/">{t('Kembali ke beranda', 'Back home')}</Link>
    </section>
  );
}
