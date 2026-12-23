import { useEffect, useEffectEvent, useState } from 'react';
import { TimerReset } from 'lucide-react';
import { useSignOut } from './auth';
import { useApp } from './context/AppContext';

export const IDLE_LIMIT_MS = 10 * 60_000;
export const IDLE_WARNING_MS = 60_000;

/**
 * Signs the account out after ten minutes without input. Idle time is measured against the clock, not by
 * counting ticks, so a throttled background tab or a sleeping laptop still ends the session on time.
 */
export function IdleGuard() {
  const { t, session } = useApp();
  const signOut = useSignOut();
  const [left, setLeft] = useState<number | null>(null);
  const signedIn = !!session;
  const leave = useEffectEvent(() =>
    signOut(
      t(
        'Anda keluar otomatis setelah 10 menit tanpa aktivitas. Progres tetap tersimpan.',
        'You were signed out after 10 minutes without activity. Your progress is saved.',
      ),
    ),
  );
  useEffect(() => {
    if (!signedIn) return;
    let last = Date.now();
    let ended = false;
    let pointer = '';

    /** Returns false once the session is over. Runs before any activity counts, so waking up cannot revive it. */
    function check() {
      if (ended) return false;
      const idle = Date.now() - last;
      if (idle < 0) last = Date.now(); // The device clock was moved back.
      if (idle >= IDLE_LIMIT_MS) {
        ended = true;
        setLeft(null);
        void leave();
        return false;
      }
      const rest = IDLE_LIMIT_MS - idle;
      setLeft(rest <= IDLE_WARNING_MS ? Math.ceil(rest / 1000) : null);
      return true;
    }
    function active() {
      if (!check()) return;
      last = Date.now();
      setLeft(null);
    }
    // Browsers also fire this for a still pointer when the page moves under it. That is not activity.
    function moved(event: PointerEvent) {
      const at = event.screenX + ',' + event.screenY;
      if (at === pointer) return;
      pointer = at;
      active();
    }
    function visible() {
      if (document.visibilityState === 'visible') active();
    }
    const input = ['pointerdown', 'keydown', 'wheel', 'touchmove', 'input'] as const;
    const options = { capture: true, passive: true };
    for (const name of input) window.addEventListener(name, active, options);
    window.addEventListener('pointermove', moved, options);
    window.addEventListener('pageshow', check);
    document.addEventListener('visibilitychange', visible);
    const timer = setInterval(check, 1000);
    return () => {
      clearInterval(timer);
      for (const name of input) window.removeEventListener(name, active, options);
      window.removeEventListener('pointermove', moved, options);
      window.removeEventListener('pageshow', check);
      document.removeEventListener('visibilitychange', visible);
      setLeft(null);
    };
  }, [signedIn]);
  if (!signedIn || left === null) return null;
  return (
    <div className="idle row">
      <TimerReset />
      <div className="grow">
        <strong role="alert">{t('Masih di sini? Anda akan keluar otomatis.', 'Still here? You are about to be signed out.')}</strong>
        <small aria-hidden="true">
          {t('Gerakkan kursor atau tekan tombol', 'Move the pointer or press a key')} · {left}{' '}
          {t('dtk', 's')}
        </small>
      </div>
      {/* The press itself counts as activity, so it needs no handler of its own. */}
      <button className="primary">{t('Saya masih di sini', 'I am still here')}</button>
    </div>
  );
}
