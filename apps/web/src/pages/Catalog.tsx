import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, RotateCcw } from 'lucide-react';
import { DOMAIN_NAMES, LEARNING_PATHS, PATH_MESSAGES, type ModuleContent } from '@pahamin/contracts';
import { CONTENT_LOADERS } from '@pahamin/content';
import { available, catalog, meta, useLabels } from '../ui';
import { useApp } from '../context/AppContext';

function Filters({ short = false }: { short?: boolean }) {
  const { t, locale } = useApp();
  const { levels, statuses } = useLabels();
  const [params, setParams] = useSearchParams();
  function update(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: key === 'q' });
  }
  function filter(key: string, label: string, items: Record<string, string>) {
    return (
      <label>
        {label}
        <select value={params.get(key) ?? ''} onChange={(e) => update(key, e.target.value)}>
          <option value="">{t('Semua', 'All')}</option>
          {Object.entries(items).map(([v, title]) => (
            <option key={v} value={v}>
              {title}
            </option>
          ))}
        </select>
      </label>
    );
  }
  return (
    <div className="filters">
      {!short && (
        <label>
          {t('Cari modul', 'Search modules')}
          <input
            type="search"
            value={params.get('q') ?? ''}
            maxLength={120}
            onChange={(e) => update('q', e.target.value)}
          />
        </label>
      )}
      {filter(
        'domain',
        t('Bidang', 'Domain'),
        Object.fromEntries(LEARNING_PATHS.map(({ id }) => [id, id + ' · ' + DOMAIN_NAMES[id][locale]])),
      )}
      {filter('difficulty', t('Tingkat', 'Difficulty'), levels)}
      {!short && (
        <>
          {filter('duration', t('Durasi (menit)', 'Duration (min)'), {
            short: '≤ 20',
            medium: '21–30',
            long: '> 30',
          })}
          {filter('status', 'Status', statuses)}
        </>
      )}
      <button onClick={() => setParams({})}>
        <RotateCcw />
        {t('Reset filter', 'Reset filters')}
      </button>
    </div>
  );
}
function useMatches() {
  const [params] = useSearchParams();
  return (key: string, value: string) => !params.get(key) || params.get(key) === value;
}
export default function Explore() {
  const { t, locale } = useApp();
  const { levels, status, statuses } = useLabels();
  const [params] = useSearchParams();
  const matches = useMatches();
  const query = (params.get('q') ?? '').toLowerCase().trim().split(/\s+/);
  const results = catalog.filter((m) => {
    const haystack = [
      m.id,
      m.slug,
      ...Object.values(m.title),
      ...m.searchTags.id,
      ...m.searchTags.en,
      ...m.variants,
    ]
      .join(' ')
      .toLowerCase();
    return (
      query.every((word) => haystack.includes(word)) &&
      matches('domain', m.domain) &&
      matches('difficulty', m.difficulty) &&
      matches('status', status(m.id)) &&
      matches('duration', m.estimatedMinutes <= 20 ? 'short' : m.estimatedMinutes <= 30 ? 'medium' : 'long')
    );
  });
  return (
    <>
      <h1>{t('Jelajahi modul', 'Explore modules')}</h1>
      <Filters />
      <p aria-live="polite">
        {results.length} / {catalog.length} {t('modul', 'modules')}
      </p>
      {results.map((m) => (
        <article key={m.id} className="ruled row listing">
          <span className="eyebrow">{m.id}</span>
          <div className="grow">
            <h2>{m.title[locale]}</h2>
            <small>
              {DOMAIN_NAMES[m.domain][locale]} · {levels[m.difficulty]} · {t('Perkiraan', 'Estimate')} ~
              {m.estimatedMinutes} {t('menit', 'min')}
            </small>
          </div>
          {available(m.id) ? (
            <>
              <span>{statuses[status(m.id)]}</span>
              <Link className="row" to={'/lab/' + m.id}>
                {t('Buka lab', 'Open lab')} <ArrowRight />
              </Link>
            </>
          ) : (
            <small>{t('Segera hadir', 'Coming soon')}</small>
          )}
        </article>
      ))}
    </>
  );
}
export function Paths() {
  const { t, locale } = useApp();
  const { status } = useLabels();
  return (
    <>
      <h1>{t('Jalur belajar', 'Learning paths')}</h1>
      <p>
        {t(
          'Prasyarat hanya saran. Mulai dari modul mana pun yang tersedia.',
          'Prerequisites are suggestions. Start with any live module.',
        )}
      </p>
      {LEARNING_PATHS.map((p) => {
        const done = p.moduleIds.filter((id) => status(id) === 'completed').length;
        const next = p.moduleIds.find((id) => available(id) && status(id) !== 'completed');
        return (
          <section className="ruled path" key={p.id}>
            <div>
              <div className="eyebrow">
                {p.id} / {DOMAIN_NAMES[p.id][locale]}
              </div>
              <h2>{PATH_MESSAGES[p.titleKey]![locale]}</h2>
              <p>{PATH_MESSAGES[p.goalKey]![locale]}</p>
              <p>
                {t('Prasyarat', 'Prerequisites')} ·{' '}
                {p.prerequisites.map((id) => DOMAIN_NAMES[id][locale]).join(', ') || '—'}
              </p>
              <p>
                {done} / {p.moduleIds.length} {t('tuntas', 'completed')}
              </p>
              {next ? (
                <Link to={'/lab/' + next}>
                  {t('Langkah berikutnya', 'Next step')} · {meta(next).title[locale]}
                </Link>
              ) : (
                done < p.moduleIds.length && (
                  <small>{t('Modul berikutnya segera hadir', 'More modules coming soon')}</small>
                )
              )}
            </div>
            <ol>
              {p.moduleIds.map((id) => (
                <li key={id}>
                  {available(id) ? (
                    <Link to={'/lab/' + id}>
                      {meta(id).title[locale]} · {id} {status(id) === 'completed' && <Check />}
                    </Link>
                  ) : (
                    <>
                      {meta(id).title[locale]} <small>· {t('Segera hadir', 'Coming soon')}</small>
                    </>
                  )}
                </li>
              ))}
            </ol>
          </section>
        );
      })}
    </>
  );
}
export function Challenges() {
  const { t, locale, bundle } = useApp();
  const { levels } = useLabels();
  const [contents, setContents] = useState<ModuleContent[]>();
  const [failed, setFailed] = useState(false);
  const matches = useMatches();
  useEffect(() => {
    void Promise.all(catalog.filter((m) => available(m.id)).map((m) => CONTENT_LOADERS[m.id]!()))
      .then(setContents)
      .catch(() => setFailed(true));
  }, []);
  const items = contents
    ?.flatMap((c) => c.challenges.map((ch) => ({ ch, id: c.moduleId })))
    .filter(({ id, ch }) => matches('domain', meta(id).domain) && matches('difficulty', ch.difficulty));
  return (
    <>
      <h1>{t('Tantangan', 'Challenges')}</h1>
      <Filters short />
      {failed ? (
        <button onClick={() => location.reload()}>
          {t('Gagal memuat. Coba lagi', 'Load failed. Retry')}
        </button>
      ) : !items ? (
        '…'
      ) : !items.length ? (
        t('Tidak ada hasil', 'No results')
      ) : (
        items.map(({ ch, id }) => (
          <article className="ruled" key={ch.id}>
            <div className="eyebrow">
              {id} / {levels[ch.difficulty]}{' '}
              {bundle.modules[id]?.passedChallengeIds.includes(ch.id) && (
                <span className="pass">
                  <Check />
                  {t('Lulus', 'Passed')}
                </span>
              )}
            </div>
            <h2>{ch.title[locale]}</h2>
            <p>{ch.mission[locale]}</p>
            <Link to={'/lab/' + id + '?tab=challenges&challenge=' + ch.id}>
              {t('Buka latihan', 'Open exercise')}
            </Link>
          </article>
        ))
      )}
    </>
  );
}
