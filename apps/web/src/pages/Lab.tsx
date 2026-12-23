import { lazy, Suspense, useEffect, useEffectEvent, useRef, useState, type CSSProperties } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpenText,
  CircleHelp,
  PanelRight,
  Pause,
  Play,
  Presentation,
  Redo2,
  Repeat,
  RotateCcw,
  Share2,
  Undo2,
} from 'lucide-react';
import {
  formatMessage,
  isModuleId,
  DEMO_LESSON_ID,
  type GradeResult,
  type ModuleContent,
  type MessageParams,
  type Simulator,
} from '@pahamin/contracts';
import { CONTENT_LOADERS } from '@pahamin/content';
import { loadSimulator } from '@pahamin/modules';
import type { GitState, GitAction } from '@pahamin/modules/f01';
import { createSimulationSession, createPlaybackController } from '@pahamin/engine';
import { useApp } from '../context/AppContext';
import { available, Locked, meta, Modal, NotFound, StatusChip } from '../ui';
import { LabGuide } from '../guide/LabGuide';
import { Lessons, Exercises, Quiz } from './Learning';

const GitVisualizerRenderer = lazy(() => import('../renderers/GitVisualizerRenderer'));
const DomainRendererHost = lazy(() => import('../renderers/DomainRendererHost'));

type AnyLab = { sim: Simulator<unknown, unknown>; content: ModuleContent };
export default function Lab() {
  const { moduleId } = useParams();
  const { t, change, bundle, locale, unlocked } = useApp();
  const [lab, setLab] = useState<AnyLab>();
  const [failed, setFailed] = useState(false);
  const [attempt, retry] = useState(0);
  const opened = useEffectEvent((content: ModuleContent) =>
    change((db, ns) => db.markModuleOpened(ns, content.moduleId, content.contentVersion)),
  );
  const [route] = useSearchParams();
  const valid = isModuleId(moduleId) && available(moduleId);
  const open = valid && unlocked(moduleId);
  useEffect(() => {
    if (!open) return;
    let alive = true;

    void Promise.all([loadSimulator(moduleId), CONTENT_LOADERS[moduleId]!()])
      .then(([sim, content]) => {
        if (!alive) return;
        if (!sim || content.moduleId !== sim.id) throw Error();
        setLab({ sim, content });
        void opened(content);
      })
      .catch(() => {
        if (alive) setFailed(true);
      });
    return () => {
      alive = false;
    };
  }, [moduleId, attempt, open, bundle.namespace]);
  if (!valid) return <NotFound />;
  if (!open) return <Locked title={meta(moduleId).title[locale]} />;
  if (failed)
    return (
      <button
        onClick={() => {
          setFailed(false);
          retry(attempt + 1);
        }}
      >
        {t('Gagal memuat lab. Coba lagi', 'Lab failed to load. Retry')}
      </button>
    );
  return lab?.content.moduleId === moduleId ? (
    <Workspace
      key={JSON.stringify([moduleId, bundle.namespace, route.get('preset'), route.get('challenge')])}
      {...lab}
    />
  ) : (
    <p aria-live="polite">{t('Memuat lab …', 'Loading lab …')}</p>
  );
}
function Workspace({ sim, content: c }: AnyLab) {
  const { t, locale: l, presentation, setPresentation, setGlossary, change, bundle, announce, limited } = useApp();
  const [query, setQuery] = useSearchParams();
  const tabs = {
    experiment: t('Eksperimen', 'Experiment'),
    guide: t('Panduan', 'Guide'),
    lessons: t('Materi', 'Lessons'),
    challenges: t('Latihan', 'Exercises'),
    quiz: t('Kuis', 'Quiz'),
  };
  const requested = query.get('tab') ?? '';
  const tab = Object.hasOwn(tabs, requested) ? requested : 'experiment';
  const challenge = c.challenges.find((ch) => ch.id === query.get('challenge'));
  const selected = challenge?.presetId ?? query.get('preset');
  const preset = sim.presets.find((p) => p.id === selected) ?? sim.presets[0]!;
  const [folded, fold] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [playing, play] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState<GradeResult>();
  const [prompt, ask] = useState('');
  const [prediction, predict] = useState('');
  const [share, setShare] = useState('');
  const [cycle, restart] = useState(0);
  const [manual, setManual] = useState(false);
  const [session] = useState(() => {
    const initial = createSimulationSession(sim, preset.id);
    initial.replayActions(preset.guidedSteps ?? []);
    initial.jumpTo(-1);
    return initial;
  });
  const [snap, setSnap] = useState(session.getSnapshot);
  const guided = preset.guidedSteps ?? [];
  const step = snap.steps[snap.cursor];
  const progress = bundle.modules[c.moduleId];
  const version = c.contentVersion;
  const bookmarked = !!progress?.bookmark;
  function message(key: string, params: MessageParams = {}) {
    const label = c.messages[key];
    if (!label) return key;
    const reason = typeof params.reason === 'string' ? c.messages[params.reason] : undefined;
    return formatMessage(label, l, reason ? { ...params, reason: formatMessage(reason, l, params) } : params);
  }
  function reset() {
    play(false);
    ask('');
    predict('');
    setManual(false);
    setFeedback(undefined);
    setError('');
    session.reset(preset.id);
    session.replayActions(guided);
    session.jumpTo(-1);
    setSnap(session.getSnapshot());
    restart((v) => v + 1);
  }

  function refresh() {
    const next = session.getSnapshot();
    setSnap(next);
    setFeedback(undefined);
    setError('');
    const active = next.steps[next.cursor];
    announce(active ? message(active.explanationKey, active.params) : message(preset.descriptionKey));
    return next;
  }
  function advance(answer?: string) {
    const current = session.getSnapshot();
    const next = current.steps[current.cursor + 1];
    if (!next) {
      play(false);
      return false;
    }
    if (!manual && next.predictionPromptKey && !answer) {
      ask(next.predictionPromptKey);
      play(false);
      return false;
    }
    if (answer) {
      predict(answer);
      ask('');
    }
    session.stepForward();
    const after = refresh();
    if (!after.canRedo) {
      play(false);
      if (
        !manual &&
        guided.length &&
        after.cursor === guided.length - 1 &&
        !progress?.completedLessonIds.includes(DEMO_LESSON_ID)
      ) {
        void change((db, ns) => db.recordLessonCompleted(ns, c.moduleId, DEMO_LESSON_ID, version, preset.id));
      }
    }
    return after.canRedo;
  }
  const tick = useRef(advance);
  useEffect(() => {
    tick.current = advance;
  });
  useEffect(() => {
    if (!playing) return;
    const controller = createPlaybackController(1800 / speed);
    controller.start(() => tick.current());
    return () => controller.dispose();
  }, [playing, speed]);
  function back() {
    play(false);
    predict('');
    session.stepBack();
    refresh();
  }
  function dispatch(action: unknown) {
    play(false);
    const result = session.dispatch(action);
    if (!result.ok) {
      setError(result.errors.map((k) => message(k)).join(' '));
      return false;
    }
    setManual(true);
    predict('');
    refresh();
    return true;
  }
  function grade() {
    if (!challenge) return;
    const result = session.grade(challenge.id);
    setFeedback(result);
    if (result.passed && !progress?.passedChallengeIds.includes(challenge.id))
      void change((db, ns) => db.recordChallengePassed(ns, c.moduleId, challenge.id, version));
  }
  function start(id: string) {
    if (id === preset.id && !challenge) reset();
    setQuery({ preset: id, tab: 'experiment' });
    fold(false);
  }
  function openTab(key: string) {
    const next = new URLSearchParams(query);
    next.set('tab', key);
    setQuery(next);
  }
  function sharePreset() {
    const params = sim.serializeParams?.(snap.initialState);
    const sharedPresetId =
      params?.preset && sim.deserializeParams?.({ preset: params.preset }) ? params.preset : preset.id;
    const url = new URL(location.href);
    url.search = '';
    url.hash = '/lab/' + sim.id + '?preset=' + encodeURIComponent(sharedPresetId);
    setShare(url.href);
  }
  const icon = (
    title: string,
    child: React.ReactNode,
    run: () => void,
    disabled = false,
    pressed?: boolean,
  ) => (
    <button aria-label={title} title={title} aria-pressed={pressed} onClick={run} disabled={disabled}>
      {child}
    </button>
  );
  const controls = (
    <div className="controls">
      <div className="row compact">
        <span className="mono">
          {snap.cursor + 1}/{snap.steps.length}
        </span>
        <button disabled={!snap.canUndo} onClick={back}>
          <ArrowLeft />
          {t('Kembali', 'Back')}
        </button>
        <button
          className="primary"
          disabled={!snap.canRedo}
          onClick={() => {
            play(false);
            advance();
          }}
        >
          {t('Maju', 'Next')}
          <ArrowRight />
        </button>
        {icon(t('Urungkan', 'Undo'), <Undo2 />, back, !snap.canUndo)}
        {icon(
          t('Ulangi tindakan', 'Redo'),
          <Redo2 />,
          () => {
            play(false);
            advance();
          },
          !snap.canRedo,
        )}
        {icon(
          t('Putar ulang', 'Replay'),
          <Repeat />,
          () => {
            session.jumpTo(-1);
            refresh();
            predict('');
            play(true);
          },
          !snap.steps.length,
        )}
        {icon('Reset', <RotateCcw />, reset)}
        {icon(
          playing ? t('Jeda', 'Pause') : t('Putar', 'Play'),
          playing ? <Pause /> : <Play />,
          () => play(!playing),
          !snap.canRedo,
        )}
        <select
          aria-label={t('Kecepatan', 'Speed')}
          value={speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
        >
          {[0.5, 1, 1.5, 2].map((s) => (
            <option value={s} key={s}>
              {s}×
            </option>
          ))}
        </select>
      </div>
      <span className="steptrack" aria-hidden="true">
        <i style={{ '--p': (snap.cursor + 1) / (snap.steps.length || 1) } as CSSProperties} />
      </span>
      {error && (
        <div role="alert" className="error">
          {error}
        </div>
      )}
      {manual && guided.length > 0 && (
        <small>
          {t(
            'Eksplorasi bebas. Reset untuk memulai demo terpandu.',
            'Free exploration. Reset to start the guided demo.',
          )}
        </small>
      )}
    </div>
  );
  const isGit = sim.id === 'F01';
  const command =
    isGit && step && !step.isSimulatorControl
      ? (step.after as GitState).terminalHistory.at(-1)?.command ?? ''
      : '';
  const codeLine =
    step?.pseudocodeLine !== undefined
      ? step.pseudocodeLine - 1
      : isGit
        ? c.pseudocode?.findIndex((line) => {
            const example = line.split('#')[0]!.trim();
            if (step?.isSimulatorControl) return step.actionLabel.endsWith('editFile') && example.startsWith('edit ');
            if (command?.startsWith('git diff')) return command.trim() === example;
            if (command?.startsWith('git switch'))
              return example.startsWith('git switch') && example.includes('-c') === command.includes('-c');
            return !!command && example.split(' ').slice(0, 2).join(' ') === command.split(' ').slice(0, 2).join(' ');
          })
        : -1;
  const notes = (
    <aside hidden={folded}>
      <div className="row tabs">
        {Object.entries(tabs).map(([key, title]) => (
          <button
            key={key}
            aria-pressed={key === tab}
            onClick={() => openTab(key)}
          >
            {title}
          </button>
        ))}
      </div>
      <div className="notes">
        <div hidden={tab !== 'experiment'}>
          <div className="eyebrow">
            {manual
              ? t('Eksplorasi bebas', 'Free exploration')
              : guided.length
                ? t('Demo terpandu', 'Guided demo')
                : t('Skenario', 'Scenario')}
          </div>
          <h2>{step ? message(step.actionLabel, step.params) : message(preset.titleKey)}</h2>
          {step?.isSimulatorControl && (
            <small>
              {isGit
                ? t('Kontrol simulator · bukan perintah Git', 'Simulator control · outside Git')
                : t('Kontrol simulator · bukan perintah sistem asli', 'Simulator control · not a real system command')}
            </small>
          )}
          {command && <code>$ {command}</code>}
          <p>{step ? message(step.explanationKey, step.params) : message(preset.descriptionKey)}</p>
          {!step && (
            <button onClick={() => openTab('guide')}>
              <CircleHelp />
              {t('Harus isi apa? Buka panduan', 'What do I enter? Open the guide')}
            </button>
          )}
          {codeLine !== undefined && codeLine >= 0 && (
            <code className="phase">{c.pseudocode?.[codeLine]?.split('#')[0]}</code>
          )}
          {step && (
            <>
              <dl>
                <dt className="error">{t('Yang berubah', 'What changed')}</dt>
                <dd>{step.changed.join(', ') || '—'}</dd>
                <dt>{t('Yang tetap sama', 'What stayed the same')}</dt>
                <dd>{step.unchanged.join(', ') || '—'}</dd>
              </dl>
              {prediction && step.predictionPromptKey && (
                <p className={isGit ? (prediction === 'B' ? 'pass' : 'error') : 'pass'}>
                  {t('Prediksi', 'Prediction')} {prediction} ·{' '}
                  {isGit
                    ? t(
                        'Commit menyimpan B. C tetap di Working Tree.',
                        'The commit saved B. C stayed in the working tree.',
                      )
                    : message(step.explanationKey, step.params)}
                </p>
              )}
              <details>
                <summary>{t('Kenapa?', 'Why?')}</summary>
                {!manual && step.predictionPromptKey && (
                  <p>
                    {t(
                      'git commit membaca salinan dari git add terakhir. Mengedit berkas setelah itu tidak memperbarui index.',
                      'git commit reads the copy from the last git add. Later edits do not update the index.',
                    )}
                  </p>
                )}
                <pre>
                  {c.pseudocode?.map((line, i) => (
                    <span className={codeLine === i ? 'highlight' : ''} key={line}>
                      {line}
                      {'\n'}
                    </span>
                  ))}
                </pre>
              </details>
              <button onClick={reset}>{t('Coba lagi', 'Try again')}</button>
            </>
          )}
        </div>
        {tab === 'guide' && <LabGuide content={c} />}
        <div hidden={tab !== 'lessons'}>
          <Lessons content={c} start={start} />
        </div>
        <div hidden={tab !== 'challenges'}>
          {limited ? <Locked level="h2" title={tabs.challenges} /> : <Exercises
            key={challenge?.id}
            content={c}
            current={challenge}
            choose={(id) => setQuery({ tab: 'challenges', challenge: id })}
            grade={grade}
            feedback={feedback}
            explain={message}
            reset={reset}
          />}
        </div>
        <div hidden={tab !== 'quiz'}>
          {limited ? <Locked level="h2" title={tabs.quiz} /> : <Quiz content={c} />}
        </div>
      </div>
    </aside>
  );
  return (
    <>
      <div className="row labtitle" data-domain={c.moduleId[0]}>
        <span className="chip code">{c.moduleId}</span>
        <h1>{meta(c.moduleId).title[l]}</h1>
        <StatusChip id={c.moduleId} />
        <select
          className="grow"
          aria-label={t('Skenario', 'Scenario')}
          value={preset.id}
          onChange={(e) => start(e.target.value)}
        >
          {sim.presets.map((p) => (
            <option key={p.id} value={p.id}>
              {message(p.titleKey)}
            </option>
          ))}
        </select>
        <div className="row compact labactions">
          {icon(t('Bagikan skenario', 'Share scenario'), <Share2 />, sharePreset)}
          {icon(
            t('Penanda', 'Bookmark'),
            <Bookmark />,
            () => void change((db, ns) => db.setBookmark(ns, c.moduleId, !bookmarked, version)),
            false,
            bookmarked,
          )}
          {icon(
            t('Mode presentasi', 'Presentation mode'),
            <Presentation />,
            () => setPresentation(!presentation),
            false,
            presentation,
          )}
          {icon(t('Buka glosarium', 'Open glossary'), <BookOpenText />, () => setGlossary(true))}
          {icon(t('Panel catatan', 'Notes panel'), <PanelRight />, () => fold(!folded), false, !folded)}
        </div>
      </div>
      <h2 className="sr">Simulator</h2>
      <div
        className={'workspace ' + (folded ? 'folded' : '')}
        data-pulse={snap.cursor < 0 ? undefined : snap.cursor % 2}
      >
        <Suspense fallback={<p aria-live="polite">{t('Memuat kanvas …', 'Loading canvas …')}</p>}>
          {isGit ? (
            <GitVisualizerRenderer
              explain={(key) => message(key, step?.params)}
              key={cycle}
              state={snap.state as GitState}
              before={(step?.before ?? snap.initialState) as GitState}
              dispatch={(a: GitAction) => dispatch(a)}
              controls={controls}
              notes={notes}
            />
          ) : (
            <DomainRendererHost
              key={cycle}
              moduleId={sim.id}
              state={snap.state}
              step={step}
              dispatch={dispatch}
              locale={l}
              controls={controls}
              notes={notes}
            />
          )}
        </Suspense>
      </div>
      {prompt && (
        <Modal
          title={isGit ? t('Prediksi sebelum commit', 'Predict before committing') : t('Prediksi sebelum langkah', 'Predict before this step')}
          close={() => ask('')}
        >
          <p>{message(prompt)}</p>
          {isGit ? (
            <div className="row">
              {['A', 'B', 'C'].map((a) => (
                <button
                  key={a}
                  onClick={() => {
                    fold(false);
                    advance(a);
                    setQuery((old) => {
                      old.set('tab', 'experiment');
                      return old;
                    });
                  }}
                >
                  {a}
                </button>
              ))}
            </div>
          ) : (
            <div className="row">
              <button
                className="primary"
                onClick={() => {
                  fold(false);
                  advance(t('Siap melihat hasil', 'Ready to see result'));
                  setQuery((old) => {
                    old.set('tab', 'experiment');
                    return old;
                  });
                }}
              >
                {t('Jalankan dan lihat hasil', 'Run and see result')}
              </button>
            </div>
          )}
        </Modal>
      )}
      {share && (
        <Modal title={t('Bagikan skenario', 'Share scenario')} close={() => setShare('')}>
          <p>{t('Hanya kondisi awal yang dibagikan.', 'Only the starting preset is shared.')}</p>
          <input
            className="full"
            aria-label="URL"
            readOnly
            value={share}
            onFocus={(e) => e.target.select()}
          />
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(share);
                setShare('');
                announce(t('Tersalin', 'Copied'));
              } catch {
                setError(t('Salin URL secara manual', 'Copy the URL manually'));
              }
            }}
          >
            {t('Salin tautan', 'Copy link')}
          </button>
        </Modal>
      )}
    </>
  );
}
