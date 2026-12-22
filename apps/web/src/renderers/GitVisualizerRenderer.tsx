import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  computeStatus,
  computeTreeDiff,
  getActiveBranchName,
  getHeadCommitId,
  getHeadFiles,
  f01Simulator,
  type GitState,
  type GitAction,
} from '@pahamin/modules/f01';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Equal,
  FilePlus2,
  GitBranch,
  Maximize,
  Minus,
  Plus,
  Terminal,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

// Keyboard users must be able to scroll long logs, graphs and narrow tables.
const scrollFocus = { tabIndex: 0 };
type Interactive = { state: GitState; dispatch: (action: GitAction) => boolean };
function Graph({ state }: { state: GitState }) {
  const { t } = useApp();
  const [expanded, expand] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [offset, pan] = useState({ x: 0, y: 0 });
  const start = useRef<{ x: number; y: number } | null>(null);
  const head = getHeadCommitId(state);
  const active = getActiveBranchName(state);
  // Keep merged feature commits off the first-parent lane.
  const reachable = new Set<string>();
  let id: string | undefined = head ?? undefined;
  while (id && !reachable.has(id)) {
    reachable.add(id);
    id = state.commits[id]?.parents[0];
  }
  const refs = Object.entries({ ...state.branches, ...state.remoteTracking });
  const commits = Object.values(state.commits).sort((a, b) => a.order - b.order);
  const nodesOnLine = commits.every((c, i) => !i || c.parents[0] === commits[i - 1]!.id);
  const nodes = commits.map((c, i) => {
    const labels = refs.filter(([, id]) => id === c.id).map(([name]) => name);
    if (c.id === head) labels.unshift('HEAD');
    const y = nodesOnLine ? 26 : reachable.has(c.id) ? 65 : 155;
    return { ...c, x: 92 + i * 186, y, labels };
  });
  const positions = new Map(nodes.map((n) => [n.id, n]));
  const width = Math.max(200, nodes.length * 186);
  const height = Math.max(110, ...nodes.map((n) => n.y + 54 + n.labels.length * 23));

  const move = (x: number, y: number) => pan((v) => ({ x: v.x + x, y: v.y + y }));
  const fit = () => {
    setZoom(Math.min(1, (document.getElementById('git-graph')?.clientWidth || width) / width, 250 / height));
    pan({ x: 0, y: 0 });
    document.getElementById('git-graph')?.scrollTo?.(0, 0);
  };
  const controls = [
    [Plus, t('Perbesar', 'Zoom in'), () => setZoom((z) => Math.min(3, z * 1.25))],
    [Minus, t('Perkecil', 'Zoom out'), () => setZoom((z) => Math.max(0.05, z / 1.25))],
    [Maximize, t('Paskan graf', 'Fit graph'), fit],
    [ArrowLeft, t('Geser kiri', 'Pan left'), () => move(-60, 0)],
    [ArrowRight, t('Geser kanan', 'Pan right'), () => move(60, 0)],
    [ArrowUp, t('Geser atas', 'Pan up'), () => move(0, -60)],
    [ArrowDown, t('Geser bawah', 'Pan down'), () => move(0, 60)],
  ] as const;
  return (
    <section className="graph">
      <div className="row spread">
        <strong className="row">
          <GitBranch />
          {state.initialized ? (active ?? 'HEAD') : t('Belum ada repositori', 'No repository')}
        </strong>
        <button className="graph-toggle" aria-expanded={expanded} onClick={() => expand(!expanded)}>
          {t('Atur graf', 'Graph controls')}
        </button>
        <div className={'row compact graph-actions ' + (expanded ? 'expanded' : '')}>
          {controls.map(([Icon, label, run]) => (
            <button key={label} aria-label={label} title={label} onClick={run}>
              <Icon />
            </button>
          ))}
        </div>
      </div>
      {nodes.length ? (
        <>
          <div className="graphscroll paper" id="git-graph" {...scrollFocus}>
            <svg
              role="img"
              aria-label={t(
                'Graf commit. Lihat tabel untuk rincian.',
                'Commit graph. See table for details.',
              )}
              width={width * zoom}
              height={height * zoom}
              viewBox={'0 0 ' + width + ' ' + height}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                start.current = { x: e.clientX - offset.x, y: e.clientY - offset.y };
              }}
              onPointerMove={(e) => {
                if (start.current) pan({ x: e.clientX - start.current.x, y: e.clientY - start.current.y });
              }}
              onLostPointerCapture={() => {
                start.current = null;
              }}
            >
              <defs>
                <marker id="tip" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto">
                  <path d="M0 0 L6 3 L0 6 Z" fill="var(--blue)" />
                </marker>
              </defs>
              <g transform={'translate(' + offset.x / zoom + ',' + offset.y / zoom + ')'}>
                {nodes.map((n) =>
                  n.parents.map((id, i) => {
                    const p = positions.get(id);
                    if (!p) return null;
                    const bend = n.x - p.x > 190 && n.y === p.y ? 10 : n.y;
                    return (
                      <path
                        key={n.id + id}
                        d={['M', n.x - 11, n.y, 'C', n.x - 80, bend, p.x + 80, bend, p.x + 14, p.y].join(' ')}
                        stroke="var(--blue)"
                        strokeDasharray={i ? '5 4' : undefined}
                        fill="none"
                        strokeWidth="2"
                        markerEnd="url(#tip)"
                      />
                    );
                  }),
                )}
                {nodes.map((n) => (
                  <g key={n.id} transform={'translate(' + n.x + ' ' + n.y + ')'}>
                    <title>{n.message}</title>
                    <circle
                      r={n.id === head ? 11 : 8}
                      fill={n.id === head ? 'var(--orange)' : 'var(--blue)'}
                      stroke="var(--canvas)"
                      strokeWidth={3}
                    />
                    <text y={30} textAnchor="middle">
                      {n.id}
                    </text>
                    {n.labels.map((name, i) => (
                      <g key={i} transform={'translate(0 ' + (40 + i * 23) + ')'}>
                        <rect
                          x="-86"
                          width="172"
                          height="21"
                          rx={8}
                          fill={name === 'HEAD' ? 'var(--blue)' : 'var(--panel)'}
                          stroke="var(--blue)"
                        />
                        <text
                          textAnchor="middle"
                          y="15"
                          className={name === 'HEAD' ? 'inverse' : ''}
                          textLength={name.length > 19 ? 158 : undefined}
                          lengthAdjust="spacingAndGlyphs"
                        >
                          {name}
                        </text>
                      </g>
                    ))}
                  </g>
                ))}
              </g>
            </svg>
          </div>
          <small>
            {t(
              'Panah ke induk · garis putus ke induk kedua · jingga menandai HEAD',
              'Arrows point to parents · dashed second parent · orange marks HEAD',
            )}
          </small>
          <details>
            <summary>
              {t('Tampilan tabel', 'Table view')} ({nodes.length})
            </summary>
            <div className="scroll" {...scrollFocus}>
              <table>
                <thead>
                  <tr>
                    <th>Commit</th>
                    <th>{t('Induk', 'Parents')}</th>
                    <th>Refs</th>
                    <th>{t('Pesan', 'Message')}</th>
                  </tr>
                </thead>
                <tbody>
                  {nodes.map((n) => (
                    <tr key={n.id}>
                      <td>{n.id}</td>
                      <td>{n.parents.join(', ') || '—'}</td>
                      <td>{n.labels.join(', ') || '—'}</td>
                      <td>{n.message}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </>
      ) : (
        <p>{t('Belum ada commit.', 'No commits yet.')}</p>
      )}
    </section>
  );
}
function Snapshots({ state, before }: { state: GitState; before: GitState }) {
  const { t } = useApp();
  const current = [state.workingTree, state.staging, getHeadFiles(state)];
  const previous = [before.workingTree, before.staging, getHeadFiles(before)];
  const versions = [
    f01Simulator.init('abc-staging', 1).workingTree['index.html'],
    ...f01Simulator.presets[0]!.guidedSteps!.flatMap((a) => (a.type === 'edit_file' ? [a.content] : [])),
  ];
  return (
    <div className="snapshots" {...scrollFocus}>
      {current.map((files, i) => {
        const old = previous[i]!;
        const paths = Array.from(new Set([...Object.keys(files), ...Object.keys(old)])).sort();
        return (
          <section key={i}>
            <h3>{['Working Tree', 'Staging Area (Index)', 'HEAD Commit'][i]}</h3>
            {!paths.length && <small>{t('Kosong', 'Empty')}</small>}
            {paths.map((path) => {
              const changed = old[path] !== files[path];
              const version =
                state.presetId === 'abc-staging' && path === 'index.html'
                  ? versions.indexOf(files[path])
                  : -1;
              return (
                <div key={path} className={'snapshot ' + (changed ? 'changed' : '')}>
                  <strong>{path}</strong> {version >= 0 && <b>{'ABC'[version]}</b>}
                  <small>
                    {changed ? (
                      <>
                        <Check />
                        {t('Berubah', 'Changed')}
                      </>
                    ) : (
                      <>
                        <Equal />
                        {t('Tetap', 'Unchanged')}
                      </>
                    )}
                  </small>
                  <code>{files[path] ?? t('Dihapus', 'Deleted')}</code>
                  {changed && (
                    <details>
                      <summary>{t('Sebelum', 'Before')}</summary>
                      <code>{old[path] ?? '—'}</code>
                    </details>
                  )}
                </div>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}
function Files({ state, dispatch }: Interactive) {
  const { t } = useApp();
  const [path, select] = useState(state.selectedFile ?? '');
  const [name, setName] = useState('');
  const [edit, setEdit] = useState<{ file?: string; base?: string; value: string }>();
  const file = Object.hasOwn(state.workingTree, path) ? path : Object.keys(state.workingTree)[0];
  const content = file ? state.workingTree[file] : '';
  const draft = edit && edit.file === file && edit.base === content ? edit.value : (content ?? '');
  const setDraft = (value: string) => setEdit({ file, base: content, value });
  const conflict = file ? (state.mergeState ?? state.rebaseState)?.conflicts[file] : null;
  return (
    <section className="box">
      <h3>{t('Berkas virtual', 'Virtual files')}</h3>
      <div className="row compact">
        {computeStatus(state)
          .filter((s) => Object.hasOwn(state.workingTree, s.path))
          .map((s) => (
            <button key={s.path} aria-pressed={file === s.path} onClick={() => select(s.path)}>
              {s.path} {s.conflicted ? '!' : s.unstaged !== 'unchanged' ? '*' : ''}
            </button>
          ))}
      </div>
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          if (
            name &&
            !Object.hasOwn(state.workingTree, name) &&
            dispatch({ type: 'create_file', path: name, content: '' })
          ) {
            select(name);
            setName('');
          }
        }}
      >
        <input
          className="grow"
          maxLength={61}
          aria-label={t('Nama berkas', 'File name')}
          placeholder="notes.txt"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button disabled={!name || Object.hasOwn(state.workingTree, name)}>
          <FilePlus2 />
          {t('Buat', 'Create')}
        </button>
      </form>
      {file && (
        <>
          <label>
            {t('Editor', 'Editor')} · {file}
            <textarea
              rows={5}
              maxLength={f01Simulator.limits.maxLength}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              spellCheck={false}
            />
          </label>
          {conflict && (
            <div className="row">
              {t('Pilih isi, simpan, lalu git add', 'Choose, save, then git add')}
              <button onClick={() => setDraft(conflict.ours)}>{conflict.oursLabel}</button>
              <button onClick={() => setDraft(conflict.theirs)}>{conflict.theirsLabel}</button>
            </div>
          )}
          <div className="row">
            <button
              className="primary"
              disabled={draft === content}
              onClick={() =>
                dispatch({ type: conflict ? 'resolve_conflict' : 'edit_file', path: file, content: draft })
              }
            >
              {conflict ? t('Simpan resolusi', 'Save resolution') : t('Simpan perubahan', 'Save changes')}
            </button>
            <button onClick={() => dispatch({ type: 'delete_file', path: file })}>
              <Trash2 />
              {t('Hapus', 'Delete')}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
function DiffViewer({ state }: { state: GitState }) {
  const { t } = useApp();
  const [staged, setStaged] = useState(false);
  const [split, setSplit] = useState(false);
  const diffs = staged
    ? computeTreeDiff(getHeadFiles(state), state.staging)
    : computeTreeDiff(state.staging, state.workingTree);
  return (
    <section className="box">
      <div className="row">
        <h3>Diff</h3>
        <select
          aria-label={t('Bandingkan', 'Compare')}
          value={Number(staged)}
          onChange={(e) => setStaged(e.target.value === '1')}
        >
          <option value="0">Working Tree vs Staging</option>
          <option value="1">Staging vs HEAD</option>
        </select>
        <label>
          <input type="checkbox" checked={split} onChange={(e) => setSplit(e.target.checked)} />
          {t('Berdampingan', 'Side by side')}
        </label>
      </div>
      {!diffs.length && <p>{t('Tidak ada perbedaan.', 'No differences.')}</p>}
      {diffs.map((d) => (
        <div key={d.path}>
          <strong>{d.path}</strong>
          <div className={split ? 'split' : ''}>
            {(split ? ['remove', 'add'] : ['all']).map((mode) => (
              <pre key={mode}>
                {d.lines.map((l, i) => (
                  <span key={i} className={l.kind}>
                    {mode === 'all' || l.kind === 'context' || mode === l.kind
                      ? (l.kind === 'add' ? '+' : l.kind === 'remove' ? '-' : ' ') + l.text
                      : ' '}
                    {'\n'}
                  </span>
                ))}
              </pre>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
function Console({ state, dispatch, explain }: Interactive & { explain: (key: string) => string }) {
  const { t } = useApp();
  const [raw, setRaw] = useState('');
  const [index, setIndex] = useState(0);
  const [cleared, clear] = useState<string[]>([]);
  const log = useRef<HTMLDivElement>(null);
  const history = state.terminalHistory;
  const branchAt = cleared.findIndex((cmd, i) => history[i]?.command !== cmd);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [history]);
  function run(command: string) {
    if (dispatch({ type: 'command', raw: command })) {
      setRaw('');
      setIndex(0);
    }
  }
  return (
    <section className="box console">
      <div className="row spread">
        <h3 className="row">
          <Terminal />
          Terminal
        </h3>
        <button onClick={() => clear(history.map((entry) => entry.command))}>
          {t('Bersihkan', 'Clear log')}
        </button>
      </div>
      <div className="row compact">
        {[
          'git status',
          'git add index.html',
          'git diff --staged',
          'git commit -m "Perbarui judul"',
          'help',
        ].map((cmd) => (
          <button key={cmd} onClick={() => run(cmd)}>
            {cmd}
          </button>
        ))}
      </div>
      <div
        className="log"
        role="log"
        {...scrollFocus}
        ref={log}
        aria-label={t('Riwayat terminal', 'Terminal log')}
      >
        {history.slice(branchAt < 0 ? cleared.length : branchAt).map((entry, i) => (
          <pre key={i} className={entry.isError ? 'error' : ''}>
            $ {entry.command}
            {'\n'}
            {entry.isError ? entry.output.replace(/f01\.err\.\w+/g, (key) => explain(key)) : entry.output}
          </pre>
        ))}
      </div>
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          run(raw);
        }}
      >
        ${' '}
        <input
          className="grow"
          aria-label={t('Perintah Git', 'Git command')}
          maxLength={240}
          autoComplete="off"
          spellCheck={false}
          value={raw}
          placeholder="git status"
          onChange={(e) => setRaw(e.target.value)}
          onKeyDown={(e) => {
            if (!['ArrowUp', 'ArrowDown'].includes(e.key)) return;
            e.preventDefault();
            const next = Math.max(0, Math.min(history.length, index + (e.key === 'ArrowUp' ? 1 : -1)));
            setIndex(next);
            setRaw(history[history.length - next]?.command ?? '');
          }}
        />
        <button aria-label={t('Jalankan', 'Run')}>
          <ArrowRight />
        </button>
      </form>
    </section>
  );
}
export default function GitVisualizerRenderer({
  state,
  before,
  dispatch,
  controls,
  notes,
  explain,
}: {
  explain: (key: string) => string;
  before: GitState;
  controls: ReactNode;
  notes: ReactNode;
} & Interactive) {
  const { t } = useApp();
  const [tool, setTool] = useState(0);
  return (
    <>
      <div className="canvas">
        <Snapshots state={state} before={before} />
        <Graph state={state} />
      </div>
      {controls}
      {notes}
      <div className="tools">
        <div className="row mobiletools">
          {['Terminal', t('Berkas', 'Files'), 'Diff'].map((s, i) => (
            <button key={s} aria-pressed={tool === i} onClick={() => setTool(i)}>
              {s}
            </button>
          ))}
        </div>
        <div className={'workbench tool' + tool}>
          <Console explain={explain} state={state} dispatch={dispatch} />
          <Files state={state} dispatch={dispatch} />
          <DiffViewer state={state} />
        </div>
      </div>
    </>
  );
}
