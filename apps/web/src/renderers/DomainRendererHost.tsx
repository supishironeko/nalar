import { lazy, Suspense, type ReactNode } from 'react';
import type { Locale, ModuleId, Step } from '@pahamin/contracts';
import '../styles/renderers.css';

const DomainARenderer = lazy(async () => ({
  default: (await import('./DomainARenderers')).DomainARenderer,
}));
const DomainBRenderer = lazy(async () => ({
  default: (await import('./DomainBRenderers')).DomainBRenderer,
}));
const DomainCRenderer = lazy(async () => ({
  default: (await import('./DomainCRenderers')).DomainCRenderer,
}));
const DomainDRenderer = lazy(async () => ({
  default: (await import('./DomainDRenderers')).DomainDRenderer,
}));
const DomainERenderer = lazy(async () => ({
  default: (await import('./DomainERenderers')).DomainERenderer,
}));
const DomainFRenderer = lazy(async () => ({
  default: (await import('./DomainFRenderers')).DomainFRenderer,
}));

export default function DomainRendererHost({
  moduleId,
  state,
  step,
  dispatch,
  locale,
  controls,
  notes,
}: {
  moduleId: ModuleId;
  state: unknown;
  step?: Step<unknown>;
  dispatch: (action: unknown) => void;
  locale: Locale;
  controls: ReactNode;
  notes: ReactNode;
}) {
  const domain = moduleId[0];
  const props = { moduleId, state, step, dispatch, locale };

  return (
    <>
      <div className="canvas lab-canvas" style={{ minWidth: 0 }}>
        <Suspense fallback={<p aria-live="polite">{locale === 'id' ? 'Memuat visualisasi …' : 'Loading visual …'}</p>}>
          {domain === 'A' && <DomainARenderer {...props} />}
          {domain === 'B' && <DomainBRenderer {...props} />}
          {domain === 'C' && <DomainCRenderer {...props} />}
          {domain === 'D' && <DomainDRenderer {...props} />}
          {domain === 'E' && <DomainERenderer {...props} />}
          {domain === 'F' && <DomainFRenderer {...props} />}
        </Suspense>
      </div>
      {controls}
      {notes}
    </>
  );
}
