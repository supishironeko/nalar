import { useState, type CSSProperties } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  FileCode2,
  GitCommitHorizontal,
  Files,
  RotateCcw,
  Search,
  ArrowRightToLine,
  PenLine,
  Check,
  Diff,
  Equal,
  Network,
  Cpu,
  Database,
  ChartSpline,
  Workflow,
  Cloud,
} from 'lucide-react';
import { DOMAIN_NAMES, LEARNING_PATHS } from '@pahamin/contracts';
import { f01Simulator, getHeadFiles, type GitState } from '@pahamin/modules/f01';
import { useApp } from '../context/AppContext';
import { FullName } from '../brand';
import { PageGuide } from '../guide/Guide';
import { Continue, GuestBar, catalog, meta, useLabels } from '../ui';

const preset = f01Simulator.presets.find((item) => item.id === 'abc-staging')!;
const actions = preset.guidedSteps!;
const initial = () => f01Simulator.init(preset.id, preset.seed);
function areas(state: GitState) {
  return [state.workingTree, state.staging, getHeadFiles(state)].map((files) => files['index.html']!);
}
const icons = [Workflow, Cpu, Network, Database, ChartSpline, Cloud];
export default function Home() {
  const { t, locale, announce } = useApp();
  const [demo, setDemo] = useState(() => ({ state: initial(), previous: initial(), i: 0 }));
  const { status } = useLabels();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const { i, state, previous } = demo;
  const done = i === actions.length;
  const versions = [
    areas(initial())[0],
    ...actions.flatMap((action) => (action.type === 'edit_file' ? [action.content] : [])),
  ];
  const notes = [
    t(
      'Versi A sudah di-commit. Ubah judul di index.html dan ikuti salinannya.',
      'Version A is committed. Edit the title in index.html and follow its copies.',
    ),
    t(
      'Hanya berkas kerja yang berubah menjadi B. Siapkan versi ini dengan git add.',
      'Only the working file changed to B. Stage this version with git add.',
    ),
    t(
      'git add menyalin B ke staging. Berkas kerja tetap B dan HEAD masih A.',
      'git add copied B into staging. The working file stays B and HEAD stays A.',
    ),
    t(
      'Judul di berkas kerja kini C. Versi mana yang akan masuk ke commit?',
      'The working title is now C. Which version will be committed?',
    ),
    t(
      'Commit merekam B dari staging. Versi C tetap di berkas kerja untuk commit berikutnya.',
      'The commit captured B from staging. C remains in your working file for the next commit.',
    ),
  ];
  function advance() {
    const next = done ? 0 : i + 1;
    setDemo(
      done
        ? { state: initial(), previous: initial(), i: 0 }
        : { state: f01Simulator.apply(state, actions[i]!).after, previous: state, i: next },
    );
    announce(notes[next]!);
  }
  return (
    <>
      <div className="hero" data-spot>
        <div className="sky" aria-hidden="true">
          <div className="dial" style={{ '--turn': i } as CSSProperties} />
        </div>
        <section className="intro">
          <FullName />
          <h1>
            {t('Apa yang berubah setelah', 'What changes after')} <code>git add</code>?
          </h1>
          <p>
            {t(
              'Ikuti satu berkas dari edit pertama sampai commit. Coba langsung di sini, tanpa akun.',
              'Follow one file from the first edit to a commit. Try it here without an account.',
            )}
          </p>
          <div className="row">
            <button className="primary" onClick={advance}>
              {done ? <RotateCcw /> : <ArrowRightToLine />}
              {done ? t('Coba lagi', 'Try again') : t('Coba satu langkah', 'Try one step')}
            </button>
            <Link className="row" to="/lab/F01">
              {t('Buka lab', 'Open lab')} <ArrowUpRight />
            </Link>
          </div>
        </section>
        <section className="figure nocturne">
          <div className="row spread figurehead">
            <strong className="row">
              <FileCode2 />
              index.html
              <span className="chip code">F01</span>
            </strong>
            <span className="mono">
              {t('Langkah', 'Step')} {i} / 4
            </span>
          </div>
          <div className="paper">
            <div className="homeareas">
              {areas(state).map((file, index) => {
                const Icon = [PenLine, Files, GitCommitHorizontal][index]!;
                const changed = areas(previous)[index] !== file;
                return (
                  <div className={'sheet ' + (changed ? 'changed' : '')} key={index}>
                    <span className="row">
                      <Icon />
                      {['Working Tree', 'Staging', 'HEAD'][index]}
                    </span>
                    <b key={file}>{'ABC'[versions.indexOf(file)]}</b>
                    <small>
                      {changed ? (
                        <>
                          <Diff />
                          {t('Berubah', 'Changed')}
                        </>
                      ) : (
                        <>
                          <Equal />
                          {t('Tetap', 'Unchanged')}
                        </>
                      )}
                    </small>
                    {index < 2 && (
                      <svg
                        className={'connector ' + (i === 2 + index * 2 ? 'live' : '')}
                        viewBox="0 0 40 16"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                      >
                        <path className="wire" d="M1 8H36" />
                        <path d="M32 3L38 8L32 13" />
                      </svg>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="timeline" style={{ '--p': i / actions.length } as CSSProperties}>
              {[t('Edit B', 'Edit B'), 'git add', t('Edit C', 'Edit C'), 'git commit'].map((s, n) => (
                <span className={n < i ? 'checked' : ''} key={s}>
                  {n < i ? <Check /> : n + 1} {s}
                </span>
              ))}
            </div>
          </div>
          <div className="annotation">
            <strong className="mono">{state.workingTree['index.html']!.split('\n')[0]}</strong>
            <div>{notes[i]}</div>
          </div>
        </section>
      </div>
      <PageGuide page="home" />
      <GuestBar />
      <Continue />
      <dl className="stats">
        {(
          [
            [catalog.length, t('Modul interaktif', 'Interactive modules')],
            [LEARNING_PATHS.length, t('Bidang Informatika', 'Computing domains')],
            [
              Math.round(catalog.reduce((sum, m) => sum + m.estimatedMinutes, 0) / 60),
              t('Perkiraan jam belajar', 'Estimated study hours'),
            ],
            [catalog.filter((m) => status(m.id) === 'completed').length, t('Modul Anda tuntas', 'Modules you finished')],
          ] as const
        ).map(([value, label]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <section className="directory">
        <div className="row spread">
          <div>
            <h2>{t('Jelajahi bidang', 'Explore domains')}</h2>
          </div>
          <form
            className="search row"
            onSubmit={(e) => {
              e.preventDefault();
              navigate('/explore?q=' + encodeURIComponent(query.trim()));
            }}
          >
            <input
              type="search"
              maxLength={120}
              aria-label={t('Cari modul', 'Search modules')}
              placeholder={t('Cari Git, sorting, jaringan …', 'Find Git, sorting, networks …')}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button aria-label={t('Cari', 'Search')}>
              <Search />
            </button>
          </form>
        </div>
        <div className="domains enter">
          {LEARNING_PATHS.map(({ id, moduleIds }, n) => {
            const Icon = icons[n]!;
            const done = moduleIds.filter((m) => status(m) === 'completed').length;
            const large = id === 'A' || id === 'F';
            return (
              <Link
                key={id}
                to={'/explore?domain=' + id}
                className={'card hoverable ' + (large ? 'wide-card' : '')}
                data-domain={id}
                data-spot
              >
                <span className="row spread">
                  <span className="tile">
                    <Icon />
                  </span>
                  <ArrowUpRight />
                </span>
                <strong>{DOMAIN_NAMES[id][locale]}</strong>
                <span className="topics">
                  {moduleIds
                    .slice(0, large ? 5 : 3)
                    .map((m) => meta(m).title[locale])
                    .join(' · ')}
                </span>
                <span className="foot">
                  <span className="row spread">
                    <span className="chip code">
                      {id} · {moduleIds.length} {t('modul', 'modules')}
                    </span>
                    <small>
                      {done}/{moduleIds.length} {t('tuntas', 'completed')}
                    </small>
                  </span>
                  <span className="meter" aria-hidden="true">
                    <i style={{ '--p': done / moduleIds.length } as CSSProperties} />
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
        <div className="row spread">
          <Link to="/lab/F01">
            {t('Baru mulai? Coba GitVisualizer', 'New here? Start with GitVisualizer')}
          </Link>
          <Link className="row" to="/explore">
            {t('Semua modul', 'All modules')} <ArrowRight />
          </Link>
        </div>
      </section>
    </>
  );
}
