import { useEffect, useState, type CSSProperties } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, LockKeyhole, RotateCcw } from 'lucide-react';
import { DOMAIN_NAMES, LEARNING_PATHS, PATH_MESSAGES, type ModuleContent } from '@pahamin/contracts';
import { CONTENT_LOADERS } from '@pahamin/content';
import { available, catalog, GuestBar, LockChip, Locked, meta, StatusChip, useLabels } from '../ui';
import { useApp } from '../context/AppContext';
import { PageGuide } from '../guide/Guide';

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
  const { t, locale, unlocked } = useApp();
  const { levels, status } = useLabels();
  const [params] = useSearchParams();
  const matches = useMatches();
  const query = (params.get('q') ?? '').toLowerCase().trim().split(/\s+/);
  // Guests see the labs they can open first.
  const ordered = [...catalog].sort((a, b) => Number(unlocked(b.id)) - Number(unlocked(a.id)));
  const results = ordered.filter((m) => {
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
      <PageGuide page="explore" />
      <GuestBar />
      <Filters />
      <p aria-live="polite" className="count num">
        {results.length} / {catalog.length} {t('modul', 'modules')}
      </p>
      <div className="cards enter">
        {results.map((m) => (
          <article key={m.id} className="card hoverable" data-domain={m.domain} data-spot>
            <div className="row spread">
              <span className="chip code">{m.id}</span>
              {!unlocked(m.id) ? (
                <LockChip />
              ) : available(m.id) ? (
                <StatusChip id={m.id} />
              ) : (
                <span className="chip">{t('Segera hadir', 'Coming soon')}</span>
              )}
            </div>
            <h2>{m.title[locale]}</h2>
            <small>
              {DOMAIN_NAMES[m.domain][locale]}
              <br />
              {levels[m.difficulty]} · {t('Perkiraan', 'Estimate')} ~
              {m.estimatedMinutes} {t('menit', 'min')}
            </small>
            {available(m.id) && (
              <Link className="row stretch foot" to={'/lab/' + m.id}>
                {unlocked(m.id) ? t('Buka lab', 'Open lab') : t('Masuk untuk membuka', 'Sign in to unlock')}{' '}
                <span className="sr">{m.id}</span> <ArrowRight />
              </Link>
            )}
          </article>
        ))}
      </div>
    </>
  );
}
export function Paths() {
  const { t, locale, unlocked } = useApp();
  const { status } = useLabels();
  return (
    <>
      <div className="pagehead">
        <h1>{t('Jalur belajar', 'Learning paths')}</h1>
        <p>
          {t(
            'Prasyarat hanya saran. Mulai dari modul mana pun yang tersedia.',
            'Prerequisites are suggestions. Start with any live module.',
          )}
        </p>
      </div>
      <PageGuide page="paths" />
      <GuestBar />
      <div className="paths enter">
        {LEARNING_PATHS.map((p) => {
          const done = p.moduleIds.filter((id) => status(id) === 'completed').length;
          const next = p.moduleIds.find((id) => available(id) && unlocked(id) && status(id) !== 'completed');
          return (
            <section className="card path" data-domain={p.id} key={p.id}>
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
                <p className="num">
                  {done} / {p.moduleIds.length} {t('tuntas', 'completed')}
                  <span className="meter" aria-hidden="true">
                    <i style={{ '--p': done / p.moduleIds.length } as CSSProperties} />
                  </span>
                </p>
                {next ? (
                  <Link to={'/lab/' + next}>
                    {t('Langkah berikutnya', 'Next step')} · {meta(next).title[locale]}
                  </Link>
                ) : (
                  done < p.moduleIds.length && !p.moduleIds.some((id) => !unlocked(id)) && (
                    <small>{t('Modul berikutnya segera hadir', 'More modules coming soon')}</small>
                  )
                )}
              </div>
              <ol className="route">
                {p.moduleIds.map((id) => (
                  <li key={id} className={status(id) === 'completed' ? 'done' : ''}>
                    {available(id) ? (
                      <Link to={'/lab/' + id}>
                        {meta(id).title[locale]} · {id} {status(id) === 'completed' && <Check />}
                        {!unlocked(id) && <LockKeyhole aria-label={t('Perlu masuk', 'Sign-in required')} />}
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
      </div>
    </>
  );
}
export function Challenges() {
  const { t, locale, bundle, limited } = useApp();
  const { levels } = useLabels();
  const [contents, setContents] = useState<ModuleContent[]>();
  const [failed, setFailed] = useState(false);
  const matches = useMatches();
  useEffect(() => {
    if (limited) return;
    void Promise.all(catalog.filter((m) => available(m.id)).map((m) => CONTENT_LOADERS[m.id]!()))
      .then(setContents)
      .catch(() => setFailed(true));
  }, [limited]);
  if (limited)
    return (
      <>
        <Locked title={t('Tantangan', 'Challenges')} />
        <PageGuide page="challenges" />
      </>
    );
  const items = contents
    ?.flatMap((c) => c.challenges.map((ch) => ({ ch, id: c.moduleId })))
    .filter(({ id, ch }) => matches('domain', meta(id).domain) && matches('difficulty', ch.difficulty));
  return (
    <>
      <h1>{t('Tantangan', 'Challenges')}</h1>
      <PageGuide page="challenges" />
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
        <div className="cards enter">
          {items.map(({ ch, id }) => (
            <article className="card hoverable" data-domain={meta(id).domain} data-spot key={ch.id}>
              <div className="row spread">
                <span className="chip code">{id}</span>
                <span className="chip">{levels[ch.difficulty]}</span>
                {bundle.modules[id]?.passedChallengeIds.includes(ch.id) && (
                  <span className="pass">
                    <Check />
                    {t('Lulus', 'Passed')}
                  </span>
                )}
              </div>
              <h2>{ch.title[locale]}</h2>
              <p>{ch.mission[locale]}</p>
              <Link className="stretch foot" to={'/lab/' + id + '?tab=challenges&challenge=' + ch.id}>
                {t('Buka latihan', 'Open exercise')}
              </Link>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
