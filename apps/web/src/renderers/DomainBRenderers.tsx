import { useId, useState, type ReactNode } from 'react';
import { Play, Plus, Minus } from 'lucide-react';
import type { CpuAction, CpuState } from '@pahamin/modules/b01';
import { memoryTotals, type MemoryAction, type MemoryState } from '@pahamin/modules/b02';
import type { DeadlockAction, DeadlockState } from '@pahamin/modules/b03';
import type { PageAction, PageState } from '@pahamin/modules/b04';
import {
  b05Simulator,
  type LifecycleAction,
  type LifecycleState,
  type ProcessEvent,
  type ProcessStateName,
} from '@pahamin/modules/b05';
import type { DiskAction, DiskState } from '@pahamin/modules/b06';
import {
  NumberField,
  scrollFocus,
  bindings,
  Choice,
  Diagram,
  Panel,
  Stats,
  type DomainRendererProps,
  type View,
} from './DomainARenderers';
export type { DomainRendererProps };

export function DomainBRenderer(props: DomainRendererProps) {
  const p = bindings(props),
    s = props.state;
  switch (props.moduleId) {
    case 'B01':
      return <Cpu {...p} s={s as CpuState} />;
    case 'B02':
      return <Memory {...p} s={s as MemoryState} />;
    case 'B03':
      return <Resources {...p} s={s as DeadlockState} />;
    case 'B04':
      return <Pages {...p} s={s as PageState} />;
    case 'B05':
      return <Lifecycle {...p} s={s as LifecycleState} />;
    case 'B06':
      return <Disk {...p} s={s as DiskState} />;
    default:
      return null;
  }
}
export default DomainBRenderer;

function Run({ send, t }: Pick<View<unknown, { type: 'run' }>, 'send' | 't'>) {
  return (
    <button className="primary" onClick={() => send({ type: 'run' })}>
      <Play />
      {t('Jalankan', 'Run')}
    </button>
  );
}
function Cpu({ s, send, t }: View<CpuState, CpuAction>) {
  const r = s.result,
    pattern = useId();
  const [focused, setFocused] = useState<string>();
  const total = r?.gantt.at(-1)?.end ?? 0;
  const width = Math.max(640, Math.min(4000, total * 46 + 40)),
    unit = (width - 40) / (total || 1);
  const colors = ['blue', 'green', 'alert', 'ink'];
  const fields = {
    arrival: t('Kedatangan', 'Arrival'),
    burst: 'Burst',
    priority: t('Prioritas', 'Priority'),
  };
  return (
    <Panel
      tools={
        <>
          <Choice
            label={t('Algoritma', 'Algorithm')}
            value={s.algorithm}
            options={{
              fcfs: 'FCFS',
              sjf: 'SJF',
              srtf: 'SRTF',
              priority: t('Prioritas', 'Priority'),
              'priority-preemptive': t('Prioritas preemptif', 'Preemptive priority'),
              'round-robin': 'Round Robin',
            }}
            onChange={(algorithm) => send({ type: 'set_algorithm', algorithm })}
          />
          <NumberField
            label={t('Kuantum', 'Quantum')}
            min={1}
            max={50}
            value={s.quantum}
            update={(quantum) => send({ type: 'set_quantum', quantum })}
          />
          <Run {...{ send, t }} />
        </>
      }
    >
      {r ? (
        <Diagram
          width={width}
          minWidth={width * 0.86}
          height={114}
          label={'Gantt · ' + r.gantt.map((b) => b.processId + ' ' + b.start + '–' + b.end).join(', ')}
        >
          <defs>
            <pattern id={pattern} width={8} height={8} patternUnits="userSpaceOnUse">
              <path d="M0 8L8 0" stroke="var(--edge)" />
            </pattern>
          </defs>
          {r.gantt.map((b) => {
            const x = 20 + b.start * unit,
              w = (b.end - b.start) * unit,
              idle = b.processId === 'IDLE';
            const fill = idle
              ? 'url(#' + pattern + ')'
              : 'var(--' + colors[s.processes.findIndex((p) => p.id === b.processId) % 4] + ')';
            return (
              <g key={b.start} opacity={focused && focused !== b.processId ? 0.35 : 1}>
                <title>{[b.processId, b.start + '\u2013' + b.end].join(' ')}</title>
                <rect x={x} y={14} width={w} height={57} fill={fill} stroke="var(--canvas)" />
                {w >= 29 && (
                  <text
                    x={x + w / 2}
                    y={48}
                    fill={idle ? 'var(--ink)' : 'var(--onblue)'}
                    fontWeight="bold"
                    className={idle ? 'viz-halo' : ''}
                  >
                    {b.processId}
                  </text>
                )}
                {w >= 25 && (
                  <text x={x} y={96}>
                    {b.start}
                  </text>
                )}
              </g>
            );
          })}
          <text x={width - 20} y={96}>
            {total}
          </text>
        </Diagram>
      ) : (
        <div className="viz-empty paper">
          {t(
            'Jalankan penjadwalan untuk melihat diagram Gantt.',
            'Run the schedule to plot the Gantt timeline.',
          )}
        </div>
      )}
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          send({
            type: 'set_processes',
            processes: s.processes.map(({ id }) => ({
              id,
              arrival: Number(data.get(id + 'arrival')),
              burst: Number(data.get(id + 'burst')),
              priority: Number(data.get(id + 'priority')),
            })),
          });
        }}
      >
        <div className="scroll" {...scrollFocus}>
          <table aria-label={t('Proses CPU', 'CPU processes')}>
            <thead>
              <tr>
                <th>PID</th>
                {Object.values(fields).map((f) => (
                  <th key={f}>{f}</th>
                ))}
                {['CT', 'TAT', 'WT', 'RT'].map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {s.processes.map((p, i) => {
                const m = r?.metrics.find((v) => v.id === p.id);
                return (
                  <tr key={p.id}>
                    <th scope="row" style={{ color: 'var(--' + colors[i % 4] + ')' }}>
                      <button
                        type="button"
                        aria-pressed={focused === p.id}
                        onClick={() => setFocused(focused === p.id ? undefined : p.id)}
                      >
                        {p.id}
                      </button>
                    </th>
                    {(Object.keys(fields) as (keyof typeof fields)[]).map((k) => (
                      <td key={k}>
                        <input
                          className="viz-number"
                          type="number"
                          name={p.id + k}
                          key={p[k]}
                          aria-label={p.id + ' ' + fields[k]}
                          required
                          min={k === 'burst' ? 1 : 0}
                          max={99}
                          defaultValue={p[k]}
                        />
                      </td>
                    ))}
                    {[m?.completion, m?.turnaround, m?.waiting, m?.response].map((v, j) => (
                      <td key={j}>{v ?? '—'}</td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
            {r && (
              <tfoot>
                <tr>
                  <th colSpan={5}>{t('Rata-rata', 'Average')}</th>
                  <td>{r.avgTurnaround}</td>
                  <td>{r.avgWaiting}</td>
                  <td>{r.avgResponse}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
        <div className="row">
          <button>{t('Terapkan proses', 'Apply processes')}</button>
          <small className="grow">
            {t(
              'CT selesai · TAT lama proses · WT tunggu · RT respons',
              'CT completion · TAT turnaround · WT waiting · RT response',
            )}
          </small>
        </div>
      </form>
    </Panel>
  );
}

function Memory({ s, send, t }: View<MemoryState, MemoryAction>) {
  const totals = memoryTotals(s),
    free = t('Bebas', 'Free');
  const blocks = s.blocks.filter((b) => b.size > 0);
  const [id, setId] = useState('P1');
  return (
    <Panel
      tools={
        <>
          <Choice
            label={t('Strategi (atur ulang)', 'Strategy (resets memory)')}
            value={s.strategy}
            options={{ 'first-fit': 'First fit', 'best-fit': 'Best fit', 'worst-fit': 'Worst fit' }}
            onChange={(strategy) => send({ type: 'set_strategy', strategy })}
          />
          <form
            className="viz-tools"
            onSubmit={(e) => {
              e.preventDefault();
              send({
                type: 'allocate',
                processId: id.trim(),
                size: Number(new FormData(e.currentTarget).get('size')),
              });
            }}
          >
            <label>
              {t('ID proses', 'Process ID')}
              <input size={8} maxLength={32} required value={id} onChange={(e) => setId(e.target.value)} />
            </label>
            <label>
              {t('Ukuran', 'Size')} (B)
              <input required type="number" min={1} defaultValue={212} name="size" />
            </label>
            <button disabled={!id.trim()} className="primary">
              <Plus />
              {t('Alokasikan', 'Allocate')}
            </button>
          </form>
        </>
      }
      stats={
        <Stats
          items={[
            [t('Terpakai', 'Used'), totals.used + ' B'],
            [free, totals.free + ' B'],
            [t('Lubang terbesar', 'Largest hole'), totals.largestHole + ' B'],
          ]}
        />
      }
    >
      <div className="viz-board paper">
        <div className="row spread mono">
          <small>0</small>
          <small>{s.totalSize} B</small>
        </div>
        <div className="viz-memory" aria-hidden="true">
          {blocks.map((b) => (
            <div
              key={b.id}
              title={(b.processId ?? free) + ' · ' + b.size + ' B'}
              className={b.processId ? 'occupied' : ''}
              style={{ width: (b.size / s.totalSize) * 100 + '%' }}
            >
              {b.size / s.totalSize > 0.065 && (b.processId ?? b.size)}
            </div>
          ))}
        </div>
      </div>
      {s.lastResult === 'failed_fragmentation' && (
        <div aria-live="polite" className="viz-note">
          {s.lastRequestSize} B ·{' '}
          {s.failedDespiteFreeSpace
            ? t(
                'Fragmentasi eksternal. Total memori bebas cukup, tetapi tidak ada satu lubang yang cukup besar.',
                'External fragmentation. Enough bytes are free, but no single hole is large enough.',
              )
            : t('Memori bebas tidak cukup.', 'Insufficient free memory.')}
        </div>
      )}
      <div className="scroll" {...scrollFocus}>
        <table>
          <thead>
            <tr>
              <th>{t('Rentang byte', 'Byte range')}</th>
              <th>{t('Ukuran', 'Size')}</th>
              <th>{t('Proses', 'Process')}</th>
              <th>{t('Aksi', 'Action')}</th>
            </tr>
          </thead>
          <tbody>
            {blocks.map(({ id, start, size, processId }) => (
              <tr key={id}>
                <th scope="row">
                  {start}–{start + size - 1}
                </th>
                <td>{size} B</td>
                <td>{processId ?? <span className="viz-tag ok">{free}</span>}</td>
                <td>
                  {processId ? (
                    <button onClick={() => send({ type: 'free', processId })}>
                      <Minus />
                      {t('Bebaskan', 'Free')} {processId}
                    </button>
                  ) : (
                    '—'
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

function Marker({ id, color }: { id: string; color: string }) {
  return (
    <marker id={id} markerWidth={8} markerHeight={8} refX={7} refY={4} orient="auto">
      <path d="M0 0L8 4L0 8Z" fill={color} />
    </marker>
  );
}
function Resources({ s, send, t }: View<DeadlockState, DeadlockAction>) {
  const id = useId(),
    height = s.processes.length * 104;
  const py = (i: number) => 52 + i * 104,
    ry = (i: number) => ((i + 0.5) * height) / s.resources.length;
  const held = t('Alokasi', 'Allocation'),
    wait = t('Permintaan', 'Request');
  const pairs = s.processes.flatMap((p, i) =>
    s.resources.map(({ id: r }, j) => ({
      p,
      r,
      i,
      j,
      a: s.allocation[p]?.[r] ?? 0,
      q: s.request[p]?.[r] ?? 0,
    })),
  );
  return (
    <Panel
      tools={
        <>
          <span className={'viz-tag ' + (s.hasCycle ? 'hot' : 'ok')}>
            {s.hasCycle ? t('Ada siklus', 'Cycle') : t('Tanpa siklus', 'No cycle')}
          </span>
          <span className={'viz-tag ' + (s.isDeadlocked ? 'hot' : 'ok')}>
            {s.isDeadlocked
              ? 'Deadlock · ' + s.deadlockedProcesses.join(', ')
              : t('Tanpa deadlock', 'No deadlock')}
          </span>
          <span>
            {t('Urutan aman', 'Safe sequence')} · <code>{s.safeSequence.join(' → ') || '—'}</code>
          </span>
        </>
      }
    >
      <Diagram
        height={height}
        width={480}
        minWidth={290}
        label={pairs
          .map(({ p, r, a, q }) => p + ' / ' + r + ' ' + held + ' ' + a + ' ' + wait + ' ' + q)
          .join(', ')}
      >
        <defs>
          <Marker id={id + 'a'} color="var(--blue)" />
          <Marker id={id + 'q'} color="var(--alert)" />
        </defs>
        {pairs.map(({ p, r, i, j, a, q }) => (
          <g key={p + r}>
            {!!a && (
              <path
                d={`M373 ${ry(j) - 7} L108 ${py(i) - 7}`}
                stroke="var(--blue)"
                strokeWidth={2.3}
                markerEnd={'url(#' + id + 'a)'}
              />
            )}
            {!!q && (
              <path
                d={`M108 ${py(i) + 7} L373 ${ry(j) + 7}`}
                stroke="var(--alert)"
                strokeDasharray="7 5"
                strokeWidth={2.3}
                markerEnd={'url(#' + id + 'q)'}
              />
            )}
          </g>
        ))}
        {s.processes.map((p, i) => (
          <g key={p}>
            <circle
              cx={76}
              cy={py(i)}
              r={30}
              fill="var(--canvas)"
              stroke={s.deadlockedProcesses.includes(p) ? 'var(--orange)' : 'var(--blue)'}
              strokeWidth={3}
            />
            <text x={76} y={py(i) + 5}>
              {p}
            </text>
          </g>
        ))}
        {s.resources.map(({ id: r, instances }, j) => (
          <g key={r}>
            <rect
              x={375}
              y={ry(j) - 30}
              width={60}
              height={60}
              fill="var(--canvas)"
              stroke="var(--ink)"
              strokeWidth={2}
            />
            <text x={405} y={ry(j) - 5}>
              {r}
            </text>
            {Array.from({ length: instances }, (_, k) => (
              <circle key={k} cx={405 + 14 * (k - (instances - 1) / 2)} cy={ry(j) + 13} r={4} />
            ))}
          </g>
        ))}
      </Diagram>
      <div className="row mono">
        <span className="blue">━━ {held} · R → P</span>
        <span className="error">┄┄ {wait} · P → R</span>
      </div>
      <div className="scroll" {...scrollFocus}>
        <table>
          <thead>
            <tr>
              <th>P / R</th>
              <th>{held}</th>
              <th>{wait}</th>
              <th>{t('Aksi', 'Actions')}</th>
            </tr>
          </thead>
          <tbody>
            {pairs.map(({ p, r, a, q }) => (
              <tr key={p + r}>
                <th scope="row">
                  {p} / {r}
                </th>
                <td>{a}</td>
                <td>{q}</td>
                <td>
                  <div className="row compact">
                    {(['request', 'release'] as const).map((type) => (
                      <button
                        key={type}
                        disabled={type === 'release' && !a}
                        onClick={() => send({ type, processId: p, resourceId: r })}
                      >
                        {type === 'request' ? t('Minta', 'Request') : t('Lepas', 'Release')}
                        <span className="sr">
                          {' '}
                          {p} {r}
                        </span>
                      </button>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

function Pages({ s, t, send }: View<PageState, PageAction>) {
  const row = (label: string, cell: (i: number) => ReactNode) => (
    <tr key={label}>
      <th scope="row">{label}</th>
      {s.references.map((_, i) => (
        <td key={i}>{cell(i) ?? '—'}</td>
      ))}
    </tr>
  );
  return (
    <Panel
      tools={
        <>
          <Choice
            label={t('Algoritma', 'Algorithm')}
            value={s.algorithm}
            options={{ fifo: 'FIFO', lru: 'LRU', optimal: 'Optimal' }}
            onChange={(algorithm) => send({ type: 'set_config', algorithm, frameCount: s.frameCount })}
          />
          <label>
            {t('Jumlah bingkai', 'Frames')}
            <select
              value={s.frameCount}
              onChange={(e) =>
                send({ type: 'set_config', algorithm: s.algorithm, frameCount: +e.target.value })
              }
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <Run {...{ send, t }} />
          {s.algorithm === 'optimal' && (
            <span className="viz-tag hot">
              {t('Optimal melihat referensi mendatang', 'Optimal peeks at future references')}
            </span>
          )}
        </>
      }
      stats={
        <Stats
          items={[
            ['Hit', s.hits],
            ['Fault', s.faults],
            [t('Referensi', 'References'), s.references.length],
          ]}
        />
      }
    >
      <div className="scroll" {...scrollFocus}>
        <table className="viz-matrix">
          <thead>
            <tr>
              <th>{t('Referensi', 'Reference')}</th>
              {s.references.map((p, i) => (
                <th scope="col" key={i}>
                  <small>#{i + 1}</small>
                  <br />
                  {p}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: s.frameCount }, (_, j) =>
              row('F' + (j + 1), (i) => {
                const r = s.rows[i],
                  page = r?.frames[j];
                return page === r?.page && r ? <b className="viz-tag cool">{page}</b> : page;
              }),
            )}
            {row('Status', (i) => {
              const status = s.rows[i]?.status;
              return (
                status && (
                  <span className={'viz-tag ' + (status === 'hit' ? 'ok' : 'hot')}>
                    {status.toUpperCase()}
                  </span>
                )
              );
            })}
            {row(t('Diganti', 'Evicted'), (i) => s.rows[i]?.evicted)}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

const states: [ProcessStateName, number, number][] = [
  ['New', 66, 91],
  ['Ready', 251, 91],
  ['Running', 471, 91],
  ['Waiting', 361, 241],
  ['Terminated', 670, 91],
];
const transitions: [ProcessEvent, string, number, number][] = [
  ['admit', 'M122 91H194', 157, 78],
  ['dispatch', 'M306 82Q361 -6 416 82', 361, 26],
  ['interrupt', 'M416 101Q361 179 306 101', 361, 158],
  ['io_wait', 'M471 114V203Q471 241 418 241', 515, 184],
  ['io_complete', 'M305 241Q251 241 251 203V114', 193, 184],
  ['exit', 'M527 91H613', 570, 78],
];
function Lifecycle({ s, send, t }: View<LifecycleState, LifecycleAction>) {
  const id = useId(),
    last = s.history.at(-1);
  const names: Record<ProcessEvent, string> = {
    admit: t('Terima', 'Admit'),
    dispatch: t('Jalankan', 'Dispatch'),
    interrupt: t('Interupsi', 'Interrupt'),
    io_wait: t('Tunggu I/O', 'I/O wait'),
    io_complete: t('I/O selesai', 'I/O complete'),
    exit: t('Keluar', 'Exit'),
  };
  return (
    <Panel
      tools={transitions.map(([event]) => {
        const action: LifecycleAction = { type: 'trigger', event };
        return (
          <button
            key={event}
            disabled={!!b05Simulator.validate(s, action).length}
            onClick={() => send(action)}
          >
            {names[event]}
          </button>
        );
      })}
    >
      <Diagram
        width={740}
        height={288}
        minWidth={555}
        label={t('Status aktif', 'Active state') + ' · ' + s.currentState}
      >
        <defs>
          <Marker id={id} color="var(--blue)" />
          <Marker id={id + 'last'} color="var(--orange)" />
        </defs>
        {transitions.map(([event, d, x, y]) => (
          <g key={event}>
            <path
              d={d}
              fill="none"
              stroke={event === last?.event ? 'var(--orange)' : 'var(--blue)'}
              strokeWidth={2}
              markerEnd={'url(#' + id + (event === last?.event ? 'last' : '') + ')'}
            />
            <text x={x} y={y} className="viz-halo">
              {event}
            </text>
          </g>
        ))}
        {states.map(([name, x, y]) => (
          <g key={name}>
            {s.currentState === name && (
              <rect
                x={x - 61}
                y={y - 28}
                width={122}
                height={56}
                rx={27}
                stroke="var(--orange)"
                strokeWidth={3}
                fill="none"
              />
            )}
            <rect
              x={x - 54}
              y={y - 21}
              width={108}
              height={42}
              rx={21}
              stroke="var(--blue)"
              fill={s.currentState === name ? 'var(--blue)' : 'var(--canvas)'}
            />
            <text x={x} y={y + 5} fill={s.currentState === name ? 'var(--onblue)' : 'var(--ink)'}>
              {name}
            </text>
          </g>
        ))}
      </Diagram>
      <div className="row spread">
        <strong>{t('Riwayat transisi', 'Transition history')}</strong>
        <span className="viz-tag hot" aria-live="polite">
          {s.currentState}
        </span>
      </div>
      <div className="viz-history" {...scrollFocus}>
        {s.history.length ? (
          <ol reversed>
            {s.history
              .slice()
              .reverse()
              .map((h, i) => (
                <li key={s.history.length - i}>
                  {h.from} → <code>{h.event}</code> → {h.to}
                </li>
              ))}
          </ol>
        ) : (
          <small>{t('Belum ada transisi', 'No transitions yet')}</small>
        )}
      </div>
    </Panel>
  );
}

function Disk({ s, send, t }: View<DiskState, DiskAction>) {
  const r = s.result,
    seq = r?.sequence ?? [s.headStart],
    y = (i: number) => 65 + 28 * i;
  const x = (c: number) => 52 + (535 * c) / s.maxCylinder;
  const wrap = r && r.totalMovement - r.serviceMovementWithoutWrap;
  return (
    <Panel
      tools={
        <>
          <Choice
            label={t('Algoritma', 'Algorithm')}
            value={s.algorithm}
            options={{ fcfs: 'FCFS', sstf: 'SSTF', scan: 'SCAN', 'c-scan': 'C-SCAN' }}
            onChange={(algorithm) => send({ type: 'set_config', algorithm, direction: s.direction })}
          />
          <Choice
            label={t('Arah', 'Direction')}
            value={s.direction}
            options={{ up: t('Naik', 'Up'), down: t('Turun', 'Down') }}
            onChange={(direction) => send({ type: 'set_config', algorithm: s.algorithm, direction })}
          />
          <NumberField
            label={t('Posisi awal', 'Head start')}
            max={s.maxCylinder}
            value={s.headStart}
            update={(headStart) =>
              send({ type: 'set_config', algorithm: s.algorithm, direction: s.direction, headStart })
            }
          />
          <Run {...{ t, send }} />
        </>
      }
      stats={
        <Stats
          items={[
            [t('Gerak layanan', 'Service movement'), r?.serviceMovementWithoutWrap],
            [t('Gerak total', 'Total movement'), r?.totalMovement],
          ]}
        />
      }
    >
      <div className="row">
        {t('Antrean', 'Queue')} <code>{s.queue.join(' · ')}</code>
      </div>
      <Diagram
        height={y(Math.max(3, seq.length))}
        label={t('Lintasan head', 'Head path') + ' · ' + seq.join(' → ')}
      >
        {[0, 25, 50, 75, 100, 125, 150, 175, s.maxCylinder].map((c) => (
          <g key={c}>
            <text x={x(c)} y={18}>
              {c}
            </text>
            <path d={`M${x(c)} 25V${y(Math.max(3, seq.length)) - 10}`} stroke="var(--line)" />
          </g>
        ))}
        <path d="M52 36H587" stroke="var(--edge)" />
        {s.queue.map((c, i) => (
          <circle key={i} cx={x(c)} cy={36} r={4} fill="var(--blue)" />
        ))}
        {seq.map((c, i) => {
          const prev = seq[i - 1],
            jump = !!wrap && prev !== undefined && Math.abs(c - prev) === s.maxCylinder;
          return (
            <g key={i}>
              {prev !== undefined && (
                <path
                  d={`M${x(prev)} ${y(i - 1)}L${x(c)} ${y(i)}`}
                  stroke={jump ? 'var(--orange)' : 'var(--blue)'}
                  strokeDasharray={jump ? '7 5' : undefined}
                  strokeWidth={2.5}
                />
              )}
              <text x={19} y={y(i) + 5} fill="var(--muted)">
                {i}
              </text>
              <circle cx={x(c)} cy={y(i)} r={5} fill={i ? 'var(--blue)' : 'var(--orange)'} />
              <text className="viz-halo" x={x(c) + 12} y={y(i) + 5} textAnchor="start">
                {c}
              </text>
            </g>
          );
        })}
      </Diagram>
      {r?.wrapJumpIncluded && (
        <div className="viz-note">
          C-SCAN ·{' '}
          {t(
            'Lompatan kembali hanya dihitung pada gerak total.',
            'The return jump counts only toward total movement.',
          )}{' '}
          +{wrap}
        </div>
      )}
    </Panel>
  );
}
