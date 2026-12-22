import { useState } from 'react';
import { Check, Lightbulb } from 'lucide-react';
import {
  DEMO_LESSON_ID,
  toQuizScore,
  type ModuleContent,
  type ChallengeDef,
  type GradeResult,
} from '@pahamin/contracts';
import { useApp } from '../context/AppContext';
import { meta, useLabels } from '../ui';

type ContentProps = { content: ModuleContent };
export function Lessons({ content: c, start }: ContentProps & { start: (preset: string) => void }) {
  const { locale: l, t, bundle, change } = useApp();
  const { levels } = useLabels();
  const m = meta(c.moduleId);
  const completed = bundle.modules[m.id]?.completedLessonIds ?? [];
  const [id, setId] = useState(c.lessons[0]!.id);
  const lesson = c.lessons.find((a) => a.id === id)!;
  return (
    <>
      <p>{c.summary[l]}</p>
      <small>
        {levels[m.difficulty]} · {t('Perkiraan', 'Estimate')} ~{m.estimatedMinutes} {t('menit', 'minutes')}
      </small>
      <p>
        {t('Prasyarat', 'Prerequisites')} ·{' '}
        {m.prerequisites.map((p) => meta(p).title[l]).join(', ') || t('Tidak ada', 'None')}
      </p>
      <details>
        <summary>{t('Tujuan, analogi & contoh', 'Objectives, analogy & example')}</summary>
        <ul>
          {c.objectives.map((o) => (
            <li key={o.id}>{o[l]}</li>
          ))}
        </ul>
        <p>{c.analogy.text[l]}</p>
        <strong>{t('Batas analogi', 'Analogy limits')}</strong>
        <p>{c.analogy.limits[l]}</p>
        <p>{c.example[l]}</p>
      </details>
      <label>
        {t('Pelajaran', 'Lesson')}
        <select value={id} onChange={(e) => setId(e.target.value)}>
          {c.lessons.map((a, i) => (
            <option key={a.id} value={a.id}>
              {i + 1}. {a.title[l]} {completed.includes(a.id) ? t('(selesai)', '(done)') : ''}
            </option>
          ))}
        </select>
      </label>
      <h3>{lesson.title[l]}</h3>
      <p>{lesson.body[l]}</p>
      <div className="row">
        {lesson.presetId && (
          <button onClick={() => start(lesson.presetId!)}>{t('Buka skenario', 'Open scenario')}</button>
        )}
        {completed.includes(id) ? (
          <span className="pass">
            <Check />
            {t('Selesai', 'Done')}
          </span>
        ) : id !== DEMO_LESSON_ID ? (
          <button
            onClick={() => change((db, ns) => db.recordLessonCompleted(ns, m.id, id, c.contentVersion, id))}
          >
            {t('Tandai selesai', 'Mark complete')}
          </button>
        ) : (
          <small>
            {t('Selesaikan demo untuk menandai pelajaran ini.', 'Finish the demo to complete this lesson.')}
          </small>
        )}
      </div>
      <details>
        <summary>{t('Kesalahan umum', 'Common mistakes')}</summary>
        {c.commonMistakes.map((a) => (
          <section key={a.id}>
            <h3>{a.mistake[l]}</h3>
            <p>{a.why[l]}</p>
            <p className="blue">{a.fix[l]}</p>
          </section>
        ))}
      </details>
      <details>
        <summary>{t('Batas model & sumber', 'Model limits & references')}</summary>
        <ul>
          {c.modelLimits.map((a) => (
            <li key={a.id}>{a[l]}</li>
          ))}
        </ul>
        {c.sources.map((a) => (
          <p key={a.id}>
            <a href={a.url} target="_blank" rel="noreferrer">
              {a.title}
            </a>{' '}
            · {a.accessedOn}
          </p>
        ))}
      </details>
    </>
  );
}
export function Exercises({
  content: c,
  current,
  choose,
  grade,
  reset,
  feedback,
  explain,
}: ContentProps & {
  current?: ChallengeDef;
  choose: (id: string) => void;
  grade: () => void;
  reset: () => void;
  feedback?: GradeResult;
  explain: (key: string) => string;
}) {
  const { t, locale: l, bundle } = useApp();
  const [count, setCount] = useState(0);
  const [show, setShow] = useState(false);
  const passed = bundle.modules[c.moduleId]?.passedChallengeIds ?? [];
  return (
    <>
      <div className="stack">
        {c.challenges.map((ch, i) => (
          <button
            key={ch.id}
            aria-pressed={current === ch}
            onClick={() => {
              if (current !== ch) choose(ch.id);
            }}
          >
            {i + 1}. {ch.title[l]} {passed.includes(ch.id) && <Check aria-label={t('Lulus', 'Passed')} />}
          </button>
        ))}
      </div>
      {current && (
        <>
          <p>{current.scenario[l]}</p>
          {current.prediction && <p>{current.prediction[l]}</p>}
          <strong>{current.mission[l]}</strong>
          <p>{current.acceptance[l]}</p>
          <ol>
            {current.hints.slice(0, count).map((h) => (
              <li key={h.id}>{h[l]}</li>
            ))}
          </ol>
          <div className="row">
            {count < current.hints.length && (
              <button onClick={() => setCount(count + 1)}>
                <Lightbulb />
                {t('Petunjuk', 'Hint')} {count + 1}
              </button>
            )}
            <button className="primary" onClick={grade}>
              {t('Periksa Jawaban', 'Check answer')}
            </button>
            <button
              onClick={() => {
                reset();
                setCount(0);
                setShow(false);
              }}
            >
              {t('Coba lagi', 'Try again')}
            </button>
          </div>
          {feedback && (
            <div aria-live="polite" className={feedback.passed ? 'pass' : 'error'}>
              <p>{explain(feedback.feedbackKey)}</p>
              {feedback.details?.map((key) => (
                <p key={key}>{explain(key)}</p>
              ))}
            </div>
          )}
          {show || feedback?.passed ? (
            <p>{current.discussion[l]}</p>
          ) : (
            <button onClick={() => setShow(true)}>{t('Lihat pembahasan', 'Show discussion')}</button>
          )}
        </>
      )}
    </>
  );
}
export function Quiz({ content: c }: ContentProps) {
  const { locale: l, t, change, bundle } = useApp();
  const [answers, answer] = useState<Record<string, string>>({});
  const [score, setScore] = useState<number>();
  const { status, statuses } = useLabels();
  function submit() {
    const result = toQuizScore(
      c.quiz.filter((q) => q.correctOptionId === answers[q.id]).length,
      c.quiz.length,
    );
    setScore(result);
    void change((db, ns) => db.recordQuizScore(ns, c.moduleId, result, c.contentVersion));
  }
  return (
    <>
      <p>
        {statuses[status(c.moduleId)]} · {t('Terbaik', 'Best')} {bundle.modules[c.moduleId]?.bestScore ?? 0}%
      </p>
      <small>
        {t(
          'Tuntas setelah demo, semua latihan dan kuis ≥ 67%.',
          'Complete the demo, all exercises and score ≥ 67% on the quiz.',
        )}
      </small>
      {c.quiz.map((q, i) => {
        const selected = q.options.find((o) => o.id === answers[q.id]);
        return (
          <fieldset key={q.id}>
            <legend>
              {i + 1}. {q.prompt[l]}
            </legend>
            {q.options.map((o) => (
              <label key={o.id} className="answer">
                <input
                  type="radio"
                  name={q.id}
                  value={o.id}
                  disabled={!!selected}
                  checked={selected === o}
                  onChange={() => answer({ ...answers, [q.id]: o.id })}
                />
                {o.text[l]}
              </label>
            ))}
            {selected && (
              <div aria-live="polite">
                <p className={selected.id === q.correctOptionId ? 'pass' : 'error'}>{selected.feedback[l]}</p>
                {q.explanation[l]}
              </div>
            )}
          </fieldset>
        );
      })}
      {score === undefined ? (
        <button className="primary" disabled={Object.keys(answers).length !== c.quiz.length} onClick={submit}>
          {t('Kirim kuis', 'Submit quiz')}
        </button>
      ) : (
        <div aria-live="polite">
          <h3>
            {t('Skor', 'Score')} · {score}%
          </h3>
          <button
            onClick={() => {
              answer({});
              setScore(undefined);
            }}
          >
            {t('Ulangi kuis', 'Retry quiz')}
          </button>
        </div>
      )}
    </>
  );
}
