import { useEffect } from 'react';

// Kept out of appConfig: Account.test.tsx mocks ./config with three fixed keys.
export const FULL_NAME = 'Navigasi Algoritma, Logika, Arsitektur, dan Rekayasa';
export const ACRONYM = ['Navigasi', 'Algoritma', 'Logika', 'Arsitektur', 'Rekayasa'] as const;

/** An N drawn as a four-node path inside an open compass ring. The brass node is the bearing. */
export function Emblem() {
  return (
    <svg className="emblem" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path
        d="M17.36 1.95A12.5 12.5 0 1 0 26.05 10.64"
        stroke="var(--border-strong)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path d="M14 1.5V4M14 24v2.5M1.5 14H4M24 14h2.5" stroke="var(--border-strong)" strokeWidth="1.5" />
      <g className="needle">
        <path
          d="M9 19.5V8.5L19 19.5V9.5L22.6 5.4"
          stroke="var(--accent)"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="9" cy="19.5" r="2.3" fill="var(--surface)" stroke="var(--accent)" strokeWidth="1.7" />
        <circle cx="22.6" cy="5.4" r="2.9" fill="var(--warm)" />
      </g>
    </svg>
  );
}

/** Each word is an inline-block, so ::first-letter can mark N A L A R without splitting the text. */
export function FullName() {
  return (
    <p className="fullname" lang="id">
      <span>Navigasi</span> <span>Algoritma,</span> <span>Logika,</span> <span>Arsitektur,</span> dan{' '}
      <span>Rekayasa</span>
    </p>
  );
}

/** One listener for the whole app. Writes --mx and --my on the hovered [data-spot] element. */
export function useSpotlight() {
  useEffect(() => {
    const pointer = window.matchMedia?.('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    if (!pointer) return;
    let frame = 0;
    const move = (event: PointerEvent) => {
      if (frame || !pointer.matches || event.pointerType === 'touch' || document.documentElement.dataset.motion === 'reduced') return;
      const spot = (event.target as Element | null)?.closest?.<HTMLElement>('[data-spot]');
      if (!spot) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        // The hero light is drawn on its full-bleed .sky, which has a different origin.
        const box = (spot.querySelector(':scope > .sky') ?? spot).getBoundingClientRect();
        spot.style.setProperty('--mx', event.clientX - box.left + 'px');
        spot.style.setProperty('--my', event.clientY - box.top + 'px');
      });
    };
    document.addEventListener('pointermove', move, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('pointermove', move);
    };
  }, []);
}
