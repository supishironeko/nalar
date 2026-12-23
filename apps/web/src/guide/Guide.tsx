import { CircleHelp } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PAGE_GUIDES, type PageGuideId } from './pages';
import type { GuideField } from './types';

export function FieldHelp({ fields }: { fields: GuideField[] }) {
  const { t, locale } = useApp();
  return (
    <dl className="fieldhelp">
      {fields.map((item) => (
        <div key={item.name.en}>
          <dt>{item.name[locale]}</dt>
          <dd>
            <b>{t('Isi / lakukan', 'What to do')}</b> {item.fill[locale]}
          </dd>
          <dd>
            <b>{t('Fungsinya', 'What it is for')}</b> {item.why[locale]}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Closed by default so it never pushes the page down for people who already know it. */
export function PageGuide({ page }: { page: PageGuideId }) {
  const { t, locale } = useApp();
  const { steps, fields } = PAGE_GUIDES[page];
  return (
    <details className="guide">
      <summary>
        <CircleHelp />
        {t('Cara pakai halaman ini', 'How to use this page')}
      </summary>
      <div className="guidebody">
        <div>
          <h2>{t('Langkahnya', 'Steps')}</h2>
          <ol>
            {steps.map((item) => (
              <li key={item.en}>{item[locale]}</li>
            ))}
          </ol>
        </div>
        {fields.length > 0 && (
          <div>
            <h2>{t('Isian dan tombol', 'Inputs and buttons')}</h2>
            <FieldHelp fields={fields} />
          </div>
        )}
      </div>
    </details>
  );
}
