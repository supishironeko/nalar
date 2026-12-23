import { useState } from 'react';
import { Link } from 'react-router-dom';
import { STORAGE_LIMITS } from '@pahamin/contracts';
import { useApp } from '../context/AppContext';
import { PageGuide } from '../guide/Guide';
import { available, Continue, meta, Modal, StatusChip, useLabels } from '../ui';

export function Reset() {
  const { t, change, busy } = useApp();
  const [confirm, setConfirm] = useState(false);
  return (
    <>
      <button disabled={busy} className="error" onClick={() => setConfirm(true)}>
        {t('Reset progres lokal', 'Reset local progress')}
      </button>
      {confirm && (
        <Modal title={t('Hapus progres lokal?', 'Delete local progress?')} close={() => setConfirm(false)}>
          <p>
            {t(
              'Riwayat, skor dan penanda profil ini akan dihapus dari perangkat. Salinan cloud tetap ada.',
              'This removes history, scores and bookmarks for this profile from this device. Cloud copies remain.',
            )}
          </p>
          <div className="row">
            <button onClick={() => setConfirm(false)}>{t('Batal', 'Cancel')}</button>
            <button
              className="danger"
              onClick={() => {
                void change((db, ns) => db.resetNamespace(ns), false);
                setConfirm(false);
              }}
            >
              {t('Ya, hapus', 'Yes, delete')}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
export default function Progress() {
  const { t, locale: l, bundle, download, change } = useApp();
  const { status } = useLabels();
  const records = Object.values(bundle.modules);
  const completed = records.filter((m) => status(m.moduleId) === 'completed').length;
  const passed = records.reduce((sum, m) => sum + m.passedChallengeIds.length, 0);
  const marks = records.filter((m) => m.bookmark);
  const activity = {
    opened: t('Dibuka', 'Opened'),
    lesson_completed: t('Pelajaran selesai', 'Lesson completed'),
    challenge_passed: t('Latihan lulus', 'Exercise passed'),
    quiz_submitted: t('Kuis dikirim', 'Quiz submitted'),
  };
  const [raw, setRaw] = useState('');
  const [result, setResult] = useState('');
  const invalid = t(
    'Impor gagal. Periksa format, versi dan ukuran JSON (maks. 1 MiB).',
    'Import failed. Check JSON format, version and size (max 1 MiB).',
  );
  function importProgress() {
    void change(async (db, ns) => {
      const response = await db.importJson(ns, raw);
      if (!response.ok) {
        setResult(invalid);
        return (await db.loadBundle(ns)).bundle;
      }
      setResult(t('Modul diimpor', 'Imported modules') + ' · ' + response.importedCount);
      setRaw('');
      return response.bundle;
    });
  }
  return (
    <>
      <h1>{t('Progres saya', 'My progress')}</h1>
      <PageGuide page="progress" />
      <Continue />
      <div className="sections enter">
        <section className="card">
          <h2>{t('Ringkasan', 'Summary')}</h2>
          <div className="stats" aria-hidden="true">
            {(
              [
                [records.length, t('Dibuka', 'Opened')],
                [completed, t('Tuntas', 'Completed')],
                [passed, t('Latihan', 'Exercises')],
                [records.reduce((sum, m) => sum + m.completedLessonIds.length, 0), t('Pelajaran', 'Lessons')],
              ] as const
            ).map(([value, label]) => (
              <div key={label}>
                <b>{value}</b>
                <span>{label}</span>
              </div>
            ))}
          </div>
          <p className="sr">
            {records.length} {t('modul dibuka', 'modules opened')} ·{' '}
            {completed} {t('tuntas', 'completed')} ·{' '}
            {passed}{' '}
            {t('latihan lulus', 'exercises passed')}
          </p>
          {records.map((m) => (
            <div key={m.moduleId} className="row spread ruled">
              <strong>{meta(m.moduleId).title[l]}</strong>
              <StatusChip id={m.moduleId} />
              <span>
                {t('Kuis terbaik', 'Best quiz')} {m.bestScore}% · {m.completedLessonIds.length}{' '}
                {t('pelajaran', 'lessons')}
              </span>
            </div>
          ))}
        </section>
        <section className="card">
          <h2>{t('Penanda', 'Bookmarks')}</h2>
          {marks.length
            ? marks.map((m) => (
                <p key={m.moduleId}>
                  <Link to={available(m.moduleId) ? '/lab/' + m.moduleId : '/explore?q=' + m.moduleId}>
                    {meta(m.moduleId).title[l]}
                  </Link>
                </p>
              ))
            : t('Belum ada penanda.', 'No bookmarks yet.')}
        </section>
        <section className="card">
          <h2>{t('Riwayat aktivitas', 'Activity history')}</h2>
          {bundle.activity.length ? (
            <ol>
              {bundle.activity.map((a, i) => (
                <li key={i}>
                  <time dateTime={a.at}>{new Date(a.at).toLocaleString(l)}</time> · {a.moduleId} ·{' '}
                  {activity[a.kind]} {a.refId}
                </li>
              ))}
            </ol>
          ) : (
            t('Belum ada aktivitas.', 'No activity yet.')
          )}
        </section>
        <section className="card">
          <h2>{t('Cadangan lokal', 'Local backup')}</h2>
          <button onClick={download}>{t('Ekspor JSON', 'Export JSON')}</button>
          <label>
            {t('Pilih berkas JSON', 'Choose JSON file')}
            <input
              type="file"
              accept=".json,application/json"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setRaw('');
                setResult('');
                if (file.size > STORAGE_LIMITS.importBytes) {
                  setResult(invalid);
                  return;
                }
                try {
                  setRaw(await file.text());
                } catch {
                  setResult(invalid);
                }
              }}
            />
          </label>
          <label>
            {t('Atau tempel JSON', 'Or paste JSON')}
            <textarea
              maxLength={STORAGE_LIMITS.importBytes}
              rows={4}
              value={raw}
              onChange={(e) => setRaw(e.target.value)}
            />
          </label>
          <div className="row">
            <button disabled={!raw.trim()} onClick={importProgress}>
              {t('Impor JSON', 'Import JSON')}
            </button>
            <Reset />
          </div>
          <p aria-live="polite">{result}</p>
        </section>
      </div>
    </>
  );
}
