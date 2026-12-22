import { Fragment, useState, type ReactNode } from 'react';
import { ArrowRight, ArrowLeft, Play, StepForward, Check, BrickWall } from 'lucide-react';
import type { Locale, ModuleId, Step } from '@pahamin/contracts';
import type { SortAction, SortState } from '@pahamin/modules/a01';
import { coordKey, type PathAction, type PathState } from '@pahamin/modules/a02';
import type { StackQueueAction, StackQueueState } from '@pahamin/modules/a03';
import type { LinkedListAction, LinkedListState } from '@pahamin/modules/a04';
import type { TreeAction, TreeNode, TreeState } from '@pahamin/modules/a05';
import type { RecursionAction, RecursionState } from '@pahamin/modules/a06';
import type { BigOAction, BigOState, ComplexityOp } from '@pahamin/modules/a07';
import '../styles/renderers.css';

export type DomainRendererProps = {
  moduleId: ModuleId;
  state: unknown;
  step?: Step<unknown>;
  dispatch: (action: unknown) => void;
  locale: Locale;
};

// Keep the untyped session boundary at the module switch. Each view accepts only its engine actions.
export type View<S, A> = {
  s: S;
  send: (action: A) => void;
  t: (id: string, en: string) => string;
  step?: Step<unknown>;
};
export function bindings({ locale, dispatch, step }: DomainRendererProps) {
  return { send: dispatch, step, t: (id: string, en: string) => (locale === 'id' ? id : en) };
}
export function DomainARenderer(props: DomainRendererProps) {
  const p = bindings(props);
  const s = props.state;
  switch (props.moduleId) {
    case 'A01':
      return <Sorting {...p} s={s as SortState} />;
    case 'A02':
      return <Grid {...p} s={s as PathState} />;
    case 'A03':
      return <Buffers {...p} s={s as StackQueueState} />;
    case 'A04':
      return <Chain {...p} s={s as LinkedListState} />;
    case 'A05':
      return <Tree {...p} s={s as TreeState} />;
    case 'A06':
      return <Recursion {...p} s={s as RecursionState} />;
    case 'A07':
      return <Growth {...p} s={s as BigOState} />;
    default:
      return null;
  }
}
export default DomainARenderer;

// Shared lab furnishings for the three domains.
// Keep overflow diagrams and tables reachable for keyboard scrolling.
export const scrollFocus = { tabIndex: 0 };
export function Panel({
  children,
  tools,
  stats,
}: {
  children: ReactNode;
  tools: ReactNode;
  stats?: ReactNode;
}) {
  return (
    <section className="viz">
      <div className="viz-tools">{tools}</div>
      {children}
      {stats}
    </section>
  );
}
export function Stats({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="viz-stats" aria-live="polite">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value ?? '—'}</dd>
        </div>
      ))}
    </dl>
  );
}
export function Choice<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: Record<T, string>;
  onChange: (v: T) => void;
}) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value as T)}>
        {(Object.keys(options) as T[]).map((k) => (
          <option key={k} value={k}>
            {options[k]}
          </option>
        ))}
      </select>
    </label>
  );
}
export function Diagram({
  width = 640,
  height,
  label,
  children,
  minWidth = 450,
}: {
  width?: number;
  height: number;
  label: string;
  children: ReactNode;
  minWidth?: number;
}) {
  return (
    <div className="viz-board paper" {...scrollFocus}>
      <svg
        className="viz-chart"
        role="img"
        aria-label={label}
        viewBox={`0 0 ${width} ${height}`}
        style={{ minWidth: minWidth / 16 + 'rem', maxWidth: width / 13 + 'rem' }}
      >
        {children}
      </svg>
    </div>
  );
}
export function Playback({
  t,
  send,
  done,
}: {
  t: View<unknown, unknown>['t'];
  send: (a: { type: 'step' } | { type: 'run_all' }) => void;
  done: boolean;
}) {
  return (
    <>
      <button className="primary" disabled={done} onClick={() => send({ type: 'step' })}>
        <StepForward />
        {t('Langkah', 'Step')}
      </button>
      <button disabled={done} onClick={() => send({ type: 'run_all' })}>
        <Play />
        {t('Jalankan semua', 'Run all')}
      </button>
    </>
  );
}

function Sorting({ s, t, send }: View<SortState, SortAction>) {
  const max = Math.max(0, ...s.array),
    min = Math.min(0, ...s.array);
  const span = max - min || 1,
    zero = 32 + 166 * (max / span);
  const pitch = Math.max(
    54,
    ...s.array.map((v) => String(v).length * 9 + 14),
    600 / Math.max(1, s.array.length),
  );
  const width = pitch * s.array.length + 40;
  const active = t('Aktif', 'Active'),
    sorted = t('Terurut', 'Sorted');
  const kind = s.trace[s.traceCursor]?.kind;
  return (
    <Panel
      tools={
        <>
          <Choice
            label={t('Algoritma', 'Algorithm')}
            options={{
              bubble: 'Bubble',
              selection: 'Selection',
              insertion: 'Insertion',
              merge: 'Merge',
              quick: 'Quick',
            }}
            value={s.algorithm}
            onChange={(algorithm) => send({ type: 'set_algorithm', algorithm })}
          />
          <form
            className="viz-tools grow"
            onSubmit={(e) => {
              e.preventDefault();
              const input = String(new FormData(e.currentTarget).get('array')).trim();
              const values = input ? input.split(',').map((x) => (x.trim() ? Number(x) : NaN)) : [];
              send({ type: 'set_data', values });
            }}
          >
            <label className="grow">
              {t('Angka dipisahkan koma', 'Comma-separated numbers')}
              <input
                name="array"
                maxLength={200}
                key={s.initialArray.join()}
                defaultValue={s.initialArray.join(', ')}
                placeholder="5, -1, 3, 0"
              />
            </label>
            <button>{t('Terapkan', 'Apply')}</button>
          </form>
          <Playback {...{ t, send, done: s.done }} />
        </>
      }
      stats={
        <Stats
          items={[
            [t('Perbandingan', 'Comparisons'), s.comparisons],
            [t('Pertukaran', 'Swaps'), s.swaps],
            [t('Penulisan', 'Writes'), s.writes],
          ]}
        />
      }
    >
      {s.array.length ? (
        <Diagram
          width={width}
          height={272}
          minWidth={width * 0.78}
          label={s.array
            .map((v, i) =>
              [v, s.activeIndices.includes(i) ? active : '', s.sortedIndices.includes(i) ? sorted : ''].join(
                ' ',
              ),
            )
            .join(', ')}
        >
          <path d={'M20 ' + zero + ' H' + (width - 20)} stroke="var(--ink)" />
          <text x={10} y={zero + 5}>
            0
          </text>
          {s.array.map((v, i) => {
            const x = 20 + pitch * (i + 0.5),
              y = zero - 166 * (v / span),
              bw = Math.min(76, pitch * 0.72);
            const done = s.sortedIndices.includes(i),
              hot = s.activeIndices.includes(i);
            return (
              <g key={i} fill={hot ? 'var(--orange)' : done ? 'var(--green)' : 'var(--blue)'}>
                <rect
                  x={x - bw / 2}
                  y={Math.min(zero, y)}
                  width={bw}
                  height={Math.max(2, Math.abs(zero - y))}
                  rx={3}
                />
                <text
                  x={x}
                  y={y + (v < 0 ? 19 : -9)}
                  fill={hot ? 'var(--alert)' : 'var(--ink)'}
                  fontWeight="bold"
                >
                  {v}
                </text>
                <text x={x} y={258} fill="var(--muted)">
                  [{i}]
                </text>
                {done && (
                  <path d={`M${x - 7} 232 l5 5 9 -10`} fill="none" stroke="var(--green)" strokeWidth={3} />
                )}
                {hot && <path d={`M${x} 227 l7 9 h-14 Z`} />}
              </g>
            );
          })}
        </Diagram>
      ) : (
        <div className="viz-empty paper">{t('Larik kosong', 'Empty array')}</div>
      )}
      <div className="row spread">
        <span className="viz-tag hot">
          {kind
            ? {
                compare: t('Bandingkan', 'Compare'),
                swap: t('Tukar', 'Swap'),
                write: t('Tulis', 'Write'),
                done: t('Selesai', 'Done'),
              }[kind]
            : active}{' '}
          {s.activeIndices.map((i) => '[' + i + ']').join(' ')}
        </span>
        <span className="pass">
          <Check />
          {sorted} · {s.sortedIndices.length}/{s.array.length}
        </span>
      </div>
    </Panel>
  );
}

function Grid({ s, t, send }: View<PathState, PathAction>) {
  const [weightMode, setMode] = useState(false);
  const result = s.result;
  const wall = t('Dinding', 'Wall'),
    weight = t('Bobot', 'Weight'),
    visited = t('Dikunjungi', 'Visited'),
    path = t('Jalur', 'Path');
  return (
    <Panel
      tools={
        <>
          <Choice
            label={t('Algoritma', 'Algorithm')}
            value={s.algorithm}
            options={{ bfs: 'BFS', dfs: 'DFS', dijkstra: 'Dijkstra', 'a-star': 'A*' }}
            onChange={(algorithm) => send({ type: 'set_algorithm', algorithm })}
          />
          {s.algorithm === 'a-star' && (
            <label>
              {t('Bobot heuristik', 'Heuristic weight')}
              <select
                value={s.heuristicWeight}
                onChange={(e) =>
                  send({ type: 'set_algorithm', algorithm: s.algorithm, heuristicWeight: +e.target.value })
                }
              >
                <option>1</option>
                <option>10</option>
              </select>
            </label>
          )}
          <button aria-pressed={!weightMode} onClick={() => setMode(false)}>
            <BrickWall />
            {wall}
          </button>
          <button aria-pressed={weightMode} onClick={() => setMode(true)}>
            {weight} · 1 / 5 / 10
          </button>
          <button className="primary" onClick={() => send({ type: 'run' })}>
            <Play />
            {t('Jalankan', 'Run')}
          </button>
        </>
      }
      stats={
        <Stats
          items={[
            [t('Langkah', 'Steps'), result?.found ? result.steps : null],
            [t('Biaya total', 'Total cost'), result?.found ? result.totalCost : null],
            [visited, result?.visited.length],
          ]}
        />
      }
    >
      <div className="viz-board paper">
        <div
          className="viz-grid"
          style={{ gridTemplateColumns: 'repeat(' + s.cols + ',minmax(2.7rem,5rem))' }}
        >
          {Array.from({ length: s.rows * s.cols }, (_, i) => {
            const r = Math.floor(i / s.cols),
              c = i % s.cols,
              k = coordKey(r, c);
            const at = (p: PathState['start']) => p.r === r && p.c === c;
            const marker = at(s.start) ? 'S' : at(s.goal) ? 'G' : '';
            const blocked = s.walls.includes(k),
              cost = s.weights[k] ?? 1;
            const order = result?.path.findIndex(at) ?? -1,
              seen = result?.visited.some(at);
            return (
              <button
                key={k}
                className={blocked ? 'wall' : order >= 0 ? 'route' : seen ? 'seen' : marker ? 'endpoint' : ''}
                disabled={!!marker || (weightMode && blocked)}
                aria-label={[
                  k,
                  marker,
                  blocked ? wall : weight + ' ' + cost,
                  order >= 0 ? path + ' ' + order : seen ? visited : '',
                ].join(' ')}
                onClick={() =>
                  send(
                    weightMode
                      ? { type: 'set_weight', r, c, weight: cost === 1 ? 5 : cost === 5 ? 10 : 1 }
                      : { type: 'toggle_wall', r, c },
                  )
                }
              >
                {blocked ? <BrickWall /> : marker || cost}
                {order >= 0 && <sup>{order}</sup>}
              </button>
            );
          })}
        </div>
      </div>
      <div className="row">
        <span className="viz-tag">S · {t('Mulai', 'Start')}</span>
        <span className="viz-tag">G · {t('Tujuan', 'Goal')}</span>
        <span className="viz-tag cool">{visited}</span>
        <span className="viz-tag hot">
          {path} {result?.path.map((p) => coordKey(p.r, p.c)).join(' → ')}
        </span>
      </div>
      {result && !result.found && (
        <div className="viz-note" aria-live="polite">
          {t('Tujuan tidak dapat dicapai. Coba buka dinding.', 'Goal unreachable. Try removing a wall.')}
        </div>
      )}
    </Panel>
  );
}

function Buffers({ s, t, send }: View<StackQueueState, StackQueueAction>) {
  const [value, set] = useState('A');
  const empty = t('Kosong', 'Empty');
  return (
    <Panel
      tools={
        <>
          <label>
            {t('Nilai', 'Value')}
            <input value={value} maxLength={24} onChange={(e) => set(e.target.value)} />
          </label>
          {s.lastPeeked && (
            <span className="viz-tag hot" aria-live="polite">
              {s.lastPeeked.target} · {s.lastPeeked.value ?? empty}
            </span>
          )}
        </>
      }
    >
      <div className="viz-pair">
        {(['stack', 'queue'] as const).map((target) => {
          const stack = target === 'stack',
            items = stack ? s.stack.slice().reverse() : s.queue;
          return (
            <section key={target} className="viz-box">
              <h3>{stack ? t('Tumpukan', 'Stack') + ' · LIFO' : t('Antrean', 'Queue') + ' · FIFO'}</h3>
              <div className="viz-board paper" {...scrollFocus}>
                <div className={stack ? 'viz-tower' : 'viz-track'}>
                  {!items.length && <small>{empty}</small>}
                  {items.map((v, i) => (
                    <div key={i} className={'viz-tile ' + (i === 0 ? 'current' : '')}>
                      {!i && <small>{stack ? 'TOP' : 'FRONT'}</small>}
                      {v}
                      {!stack && i === items.length - 1 && <small>REAR</small>}
                    </div>
                  ))}
                </div>
              </div>
              <div className="row compact">
                <button
                  className="primary"
                  disabled={!value.trim()}
                  onClick={() => send({ type: stack ? 'push' : 'enqueue', value })}
                >
                  {stack ? 'Push' : 'Enqueue'}
                </button>
                <button onClick={() => send({ type: stack ? 'pop' : 'dequeue' })}>
                  {stack ? 'Pop' : 'Dequeue'}
                </button>
                <button onClick={() => send({ type: 'peek', target })}>
                  {stack ? t('Intip tumpukan', 'Peek stack') : t('Intip antrean', 'Peek queue')}
                </button>
              </div>
              <div aria-live="polite">
                <span className="viz-tag">
                  {stack ? t('Pop terakhir', 'Last popped') : t('Dequeue terakhir', 'Last dequeued')} ·{' '}
                  {(stack ? s.lastPopped : s.lastDequeued) ?? '—'}
                </span>
              </div>
            </section>
          );
        })}
      </div>
    </Panel>
  );
}

function Chain({ s, t, send, step }: View<LinkedListState, LinkedListAction>) {
  const [entry, setEntry] = useState('4'),
    [target, setTarget] = useState<number>();
  const value = Number(entry),
    targetValue = s.nodes.find((n) => n.value === target)?.value ?? s.nodes[0]?.value;
  const invalid = !entry || !Number.isFinite(value);
  return (
    <Panel
      tools={
        <>
          <label>
            {t('Nilai', 'Value')}
            <input type="number" value={entry} onChange={(e) => setEntry(e.target.value)} />
          </label>
          <button disabled={invalid} onClick={() => send({ type: 'insert_head', value })}>
            {t('Sisip di awal', 'Insert head')}
          </button>
          <button disabled={invalid} onClick={() => send({ type: 'insert_tail', value })}>
            {t('Sisip di akhir', 'Insert tail')}
          </button>
          <label>
            {t('Target', 'Target')}
            <select
              disabled={!s.nodes.length}
              value={targetValue ?? ''}
              onChange={(e) => setTarget(+e.target.value)}
            >
              {[...new Set(s.nodes.map((n) => n.value))].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <button
            className="primary"
            disabled={invalid || targetValue === undefined}
            onClick={() => targetValue !== undefined && send({ type: 'insert_after', targetValue, value })}
          >
            {t('Sisip setelah', 'Insert after')}
          </button>
        </>
      }
    >
      <div className="viz-board paper" {...scrollFocus}>
        <div className="viz-track">
          {s.nodes.map((n) => (
            <Fragment key={n.id}>
              <button
                className={'viz-tile ' + (step?.highlights.includes(n.id) ? 'current' : '')}
                aria-pressed={n.value === targetValue}
                onClick={() => setTarget(n.value)}
              >
                <small>{[s.headId === n.id ? 'HEAD' : '', s.tailId === n.id ? 'TAIL' : ''].join(' ')}</small>
                {n.value}
                <small>{n.id}</small>
              </button>
              <div className="viz-links">
                <span>
                  next <ArrowRight />
                </span>
                {s.variant === 'doubly' && n.nextId && (
                  <span>
                    <ArrowLeft /> prev
                  </span>
                )}
              </div>
            </Fragment>
          ))}
          <code>null</code>
        </div>
      </div>
      <div className="row">
        <button disabled={!s.nodes.length} onClick={() => send({ type: 'delete_head' })}>
          {t('Hapus awal', 'Delete head')}
        </button>
        <button disabled={!s.nodes.length} onClick={() => send({ type: 'delete_tail' })}>
          {t('Hapus akhir', 'Delete tail')}
        </button>
        <button disabled={invalid || !s.nodes.length} onClick={() => send({ type: 'delete_value', value })}>
          {t('Hapus nilai', 'Delete value')}
        </button>
        <button onClick={() => send({ type: 'traverse' })}>{t('Telusuri', 'Traverse')}</button>
      </div>
      <Stats
        items={[
          [t('Jenis', 'Variant'), s.variant],
          [t('Penelusuran terakhir', 'Last traversal'), s.lastTraversed.join(' → ') || '—'],
        ]}
      />
    </Panel>
  );
}

function Tree({ s, t, send }: View<TreeState, TreeAction>) {
  const [entry, set] = useState('30');
  const value = Number(entry);
  const nodes: { node: TreeNode; x: number; y: number }[] = [];
  const edges: ReactNode[] = [];
  // Give every node a column between its two subtrees, even in a skewed tree.
  function place(node: TreeNode, depth: number) {
    const left = node.left && place(node.left, depth + 1);
    const x = 42 + nodes.length * 72,
      y = 35 + depth * 92;
    nodes.push({ node, x, y });
    const right = node.right && place(node.right, depth + 1);
    for (const child of [left, right])
      if (child)
        edges.push(
          <path key={child.x} d={`M${x} ${y} L${child.x} ${child.y}`} stroke="var(--edge)" strokeWidth={2} />,
        );
    return { x, y };
  }
  if (s.root) place(s.root, 0);
  const width = Math.max(360, nodes.length * 72 + 12);
  const summary = nodes
    .map(({ node: n }) =>
      [
        n.value,
        'h=' + n.height,
        t('kiri', 'left'),
        n.left?.value ?? '∅',
        t('kanan', 'right'),
        n.right?.value ?? '∅',
      ].join(' '),
    )
    .join('. ');
  return (
    <Panel
      tools={
        <>
          <Choice
            label={t('Mode (atur ulang)', 'Mode (resets tree)')}
            value={s.mode}
            options={{ 'binary-tree': t('Pohon biner', 'Binary tree'), bst: 'BST', avl: 'AVL' }}
            onChange={(mode) => send({ type: 'set_mode', mode })}
          />
          <label>
            {t('Nilai', 'Value')}
            <input type="number" value={entry} onChange={(e) => set(e.target.value)} />
          </label>
          <button className="primary" disabled={!entry} onClick={() => send({ type: 'insert', value })}>
            {t('Sisipkan', 'Insert')}
          </button>
          <button disabled={!entry || !s.root} onClick={() => send({ type: 'delete', value })}>
            {t('Hapus', 'Delete')}
          </button>
          <span className="viz-tag hot">
            {t('Rotasi terakhir', 'Last rotation')} · {s.lastRotation === 'none' ? '—' : s.lastRotation}
          </span>
        </>
      }
    >
      {s.root ? (
        <Diagram
          width={width}
          minWidth={width * 0.86}
          height={Math.max(...nodes.map((n) => n.y)) + 55}
          label={summary}
        >
          <g transform={'translate(' + (width - 72 * nodes.length - 12) / 2 + ' 0)'}>
            {edges}
            {nodes.map(({ node: n, x, y }) => (
              <g key={x} transform={`translate(${x} ${y})`}>
                <circle
                  r={25}
                  fill={n === s.root ? 'var(--blue)' : 'var(--canvas)'}
                  stroke="var(--blue)"
                  strokeWidth={2}
                />
                <text
                  y={5}
                  fill={n === s.root ? 'var(--onblue)' : 'var(--ink)'}
                  textLength={String(n.value).length > 4 ? 41 : undefined}
                  lengthAdjust="spacingAndGlyphs"
                >
                  {n.value}
                </text>
                <text y={42} fill="var(--muted)">
                  h={n.height}
                </text>
              </g>
            ))}
          </g>
        </Diagram>
      ) : (
        <div className="viz-empty paper">
          {t('Sisipkan nilai pertama untuk membuat akar.', 'Insert a value to create the root.')}
        </div>
      )}
      <div className="row">
        {(['inorder', 'preorder', 'postorder', 'levelorder'] as const).map((kind) => (
          <button
            key={kind}
            disabled={!s.root}
            aria-pressed={s.lastTraversal?.kind === kind}
            onClick={() => send({ type: 'traverse', kind })}
          >
            {kind}
          </button>
        ))}
      </div>
      <Stats
        items={[
          [t('Simpul', 'Nodes'), s.nodeCount],
          [t('Tinggi', 'Height'), s.root?.height ?? 0],
          [s.lastTraversal?.kind ?? t('Penelusuran', 'Traversal'), s.lastTraversal?.values.join(' → ')],
        ]}
      />
    </Panel>
  );
}

function Recursion({ s, t, send }: View<RecursionState, RecursionAction>) {
  const event = s.events[s.cursor];
  return (
    <Panel
      tools={
        <>
          <Choice
            label={t('Fungsi', 'Function')}
            value={s.fn}
            options={{ factorial: t('Faktorial', 'Factorial'), fibonacci: 'Fibonacci' }}
            onChange={(fn) => send({ type: 'configure', fn, n: Math.min(s.n, fn === 'factorial' ? 10 : 7) })}
          />
          <label>
            n
            <select value={s.n} onChange={(e) => send({ type: 'configure', fn: s.fn, n: +e.target.value })}>
              {Array.from({ length: s.fn === 'factorial' ? 11 : 8 }, (_, i) => (
                <option key={i}>{i}</option>
              ))}
            </select>
          </label>
          <Playback {...{ t, send, done: s.done }} />
          {event && (
            <span className="viz-tag hot">
              {event.kind} · n={event.arg} {event.returnValue !== null ? '→ ' + event.returnValue : ''}
            </span>
          )}
        </>
      }
      stats={
        <Stats
          items={[
            [t('Total panggilan', 'Total calls'), s.totalCalls],
            [t('Kedalaman maksimum', 'Max depth'), s.maxDepth],
            [t('Hasil', 'Result'), s.finalResult],
          ]}
        />
      }
    >
      <div className="viz-pair">
        <div className="viz-box">
          <h3>
            {t('Tumpukan panggilan', 'Call stack')} · {s.activeStack.length}
          </h3>
          <div className="viz-board paper" {...scrollFocus}>
            <div className="viz-tower">
              {!s.activeStack.length && <small>{t('Tumpukan kosong', 'Empty stack')}</small>}
              {s.activeStack
                .slice()
                .reverse()
                .map((f, i) => (
                  <div className={'viz-frame ' + (!i ? 'current' : '')} key={f.id}>
                    <b>
                      #{f.id} · n={f.arg}
                    </b>
                    <span>return {f.returnValue ?? '…'}</span>
                  </div>
                ))}
            </div>
          </div>
        </div>
        <div className="viz-box">
          <h3>{t('Pohon panggilan', 'Call tree')}</h3>
          <div className="viz-board" {...scrollFocus}>
            {!s.callTree.length && <small>{t('Mulai dengan satu langkah.', 'Take the first step.')}</small>}
            {s.callTree.map((f) => (
              <div
                className={'viz-call ' + (event?.frameId === f.id ? 'current' : '')}
                key={f.id}
                style={{ marginInlineStart: (f.depth - 1) * 1.1 + 'rem' }}
              >
                <span className="sr">
                  {t('Kedalaman', 'Depth')} {f.depth}
                </span>
                {f.parentId && '↳ '}#{f.id} {f.label} → {f.returnValue ?? '…'}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Panel>
  );
}

const lines: Record<ComplexityOp, [string, string, string]> = {
  constant: ['1', 'blue', '2 4'],
  'binary-search': ['log₂ n', 'green', '6 3'],
  'single-loop': ['n', 'blue', 'none'],
  linearithmic: ['n log₂ n', 'ink', '9 3 2 3'],
  'triangle-loop': ['n(n−1)/2', 'green', '12 4'],
  'nested-loop': ['n²', 'orange', 'none'],
  exponential: ['2ⁿ', 'alert', '4 4'],
};
// Permit an empty draft while editing a controlled number. The committed value stays in the engine.
export function NumberField({
  label,
  min = 0,
  max,
  value,
  update,
}: {
  label: string;
  min?: number;
  max: number;
  value: number;
  update: (value: number) => void;
}) {
  const [empty, setEmpty] = useState(false);
  return (
    <label>
      {label}
      <input
        type="number"
        min={min}
        max={max}
        value={empty ? '' : value}
        onBlur={() => setEmpty(false)}
        onChange={(e) => {
          setEmpty(!e.target.value);
          if (e.target.value && e.target.validity.valid) update(+e.target.value);
        }}
      />
    </label>
  );
}
export function Slider({
  label,
  value,
  max,
  update,
}: {
  label: string;
  value: number;
  max: number;
  update: (n: number) => void;
}) {
  const [draft, setDraft] = useState<number>();
  return (
    <label className="grow">
      {label} · {draft ?? value}
      <input
        type="range"
        min={0}
        max={max}
        value={draft ?? value}
        onPointerDown={() => setDraft(value)}
        onPointerCancel={() => setDraft(undefined)}
        onPointerUp={(e) => {
          setDraft(undefined);
          if (+e.currentTarget.value !== value) update(+e.currentTarget.value);
        }}
        onChange={(e) => (draft === undefined ? update(+e.target.value) : setDraft(+e.target.value))}
      />
    </label>
  );
}
function Growth({ s, t, send }: View<BigOState, BigOAction>) {
  const points = s.selectedOps.flatMap((op) => s.curves[op]);
  const xmax = Math.max(...points.map((p) => p.n)),
    ymax = Math.max(1, ...points.map((p) => p.ops));
  const x = (n: number) => 73 + (540 * n) / xmax,
    y = (ops: number) => 225 - (195 * Math.log1p(ops)) / Math.log1p(ymax);
  const update = (n: number) => send({ type: 'set_n', n });
  const operations = t('Operasi', 'Operations');
  return (
    <Panel
      tools={
        <>
          <Slider label={t('Ukuran masukan', 'Input size')} value={s.n} max={1000} update={update} />
          <NumberField label="n" max={1000} value={s.n} update={update} />
        </>
      }
    >
      <div className="row compact">
        {(Object.keys(lines) as ComplexityOp[]).map((op) => {
          const [name, color, dash] = lines[op];
          return (
            <button
              key={op}
              className="mono"
              aria-pressed={s.selectedOps.includes(op)}
              onClick={() => send({ type: 'toggle_op', op })}
            >
              <svg width={29} height={12} aria-hidden="true">
                <path d="M0 6H29" strokeWidth={3} stroke={'var(--' + color + ')'} strokeDasharray={dash} />
              </svg>
              {name}
            </button>
          );
        })}
      </div>
      <Diagram
        height={263}
        label={
          operations +
          ' · ' +
          s.selectedOps.map((op) => lines[op][0] + ' = ' + s.operationCounts[op]).join(', ')
        }
      >
        {[0, 1, 10, 100, 1000, 10000, 100000, 1000000]
          .filter((v) => v <= ymax)
          .map((v) => (
            <g key={v}>
              <path d={'M73 ' + y(v) + 'H613'} stroke="var(--line)" />
              <text x={63} y={y(v) + 4} textAnchor="end">
                {v}
              </text>
            </g>
          ))}
        {[0, 0.25, 0.5, 0.75, 1].map((f) => (
          <text key={f} x={x(xmax * f)} y={248}>
            {Math.round(xmax * f)}
          </text>
        ))}
        <path d={'M' + x(s.n) + ' 23V225'} stroke="var(--edge)" strokeDasharray="4 3" />
        <text x={Math.min(590, x(s.n))} y={16}>
          n={s.n}
        </text>
        {s.selectedOps.map((op) => (
          <g key={op} stroke={'var(--' + lines[op][1] + ')'}>
            <polyline
              fill="none"
              strokeWidth={2.5}
              strokeDasharray={lines[op][2]}
              points={s.curves[op].map((p) => x(p.n) + ',' + y(p.ops)).join(' ')}
            />
            <circle cx={x(s.n)} cy={y(s.operationCounts[op])} r={4} fill="var(--canvas)" strokeWidth={2} />
          </g>
        ))}
      </Diagram>
      <small>
        {operations} · log(1 + y){' '}
        {s.selectedOps.includes('exponential') && t(' · 2ⁿ dibatasi pada n = 20', ' · 2ⁿ capped at n = 20')}
      </small>
      <table>
        <thead>
          <tr>
            <th>{t('Pertumbuhan', 'Growth')}</th>
            <th>
              {operations} · n = {s.n}
            </th>
          </tr>
        </thead>
        <tbody>
          {s.selectedOps.map((op) => (
            <tr key={op}>
              <th scope="row">{lines[op][0]}</th>
              <td>{s.operationCounts[op]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="viz-note">
        {t('Titik potong', 'Crossover')} · 100n = n² {t('saat', 'at')} n = {s.crossoverN}.{' '}
        {t('Di atas titik ini, n² lebih besar.', 'Above this point, n² is larger.')}
      </div>
    </Panel>
  );
}
