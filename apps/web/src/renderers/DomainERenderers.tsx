import { useState } from 'react';
import { Play, StepForward } from 'lucide-react';
import type { SimplexState, SimplexAction } from '@pahamin/modules/e01';
import type { Lp2dState, Lp2dAction, LpConstraint } from '@pahamin/modules/e02';
import type { GdState, GdAction } from '@pahamin/modules/e03';
import type { GaState, GaAction } from '@pahamin/modules/e04';
import type { TspState, TspAction } from '@pahamin/modules/e05';
import type { TransportState, TransportAction } from '@pahamin/modules/e06';
import type { MatrixState, MatrixAction, Vec2 } from '@pahamin/modules/e07';
import type { ProbState, ProbAction } from '@pahamin/modules/e08';
import {
  type DomainRendererProps,
  type ViewProps,
  translate,
  Panel,
  Stats,
  Badge,
  Table,
  Pick,
  Percent,
  Meter,
  grid,
  accent,
  change,
  ok,
  danger,
  muted,
  paper,
  surface,
  tint,
} from './DomainDRenderers';
const scrollFocus = { tabIndex: 0 };
export type { DomainRendererProps };

const fmt = (n: number) => Number(n.toPrecision(5)).toString();
const pct = (n: number) => Number((n * 100).toFixed(2)) + '%';
function Num({
  label,
  value,
  set,
  min,
  max,
  step = 'any',
}: {
  label: string;
  value: number;
  set: (v: number) => void;
  min?: number;
  max?: number;
  step?: number | 'any';
}) {
  const [draft, edit] = useState<string>();
  return (
    <input
      type="number"
      style={{ width: '5.1rem', fontFamily: 'var(--mono)', padding: '.35rem' }}
      aria-label={label}
      min={min}
      max={max}
      step={step}
      value={draft ?? value}
      onChange={(e) => {
        const input = e.currentTarget;
        edit(input.value);
        if (input.validity.valid && Number.isFinite(input.valueAsNumber)) set(input.valueAsNumber);
      }}
      onBlur={() => edit(undefined)}
    />
  );
}
type XY = { x: number; y: number };
const points = (pts: XY[], x: (v: number) => number, y: (v: number) => number) =>
  pts.map((p) => x(p.x) + ',' + y(p.y)).join(' ');
const chartStyle = { display: 'block', width: '100%', font: '12px var(--mono)', fill: 'var(--ink)' };
function Arrow({ from: [x, y], to: [u, v], color }: { from: Vec2; to: Vec2; color: string }) {
  const d = Math.hypot(u - x, v - y);
  if (d < 1) return null;
  return (
    <g transform={`translate(${x} ${y}) rotate(${(Math.atan2(v - y, u - x) * 180) / Math.PI})`}>
      <path d={'M0 0H' + d} stroke={color} strokeWidth="2.4" />
      <path d="M0 0L-9 -4V4Z" fill={color} transform={`translate(${d} 0) scale(${Math.min(1, d / 15)})`} />
    </g>
  );
}
function Simplex({ s: { current: c }, send, t }: ViewProps<SimplexState, SimplexAction>) {
  const { enteringCol: col, leavingRow: row } = c;
  const status = {
    in_progress: t('Berjalan', 'In progress'),
    optimal: 'Optimal',
    unbounded: t('Tak terbatas', 'Unbounded'),
    needs_phase1: t('Perlu Fase I', 'Needs Phase I'),
  };
  return (
    <Panel
      title={'Simplex · ' + t('Iterasi', 'Iteration') + ' ' + c.iteration}
      extra={
        <Badge color={c.status === 'optimal' ? ok : c.status === 'in_progress' ? accent : danger}>
          {status[c.status]}
        </Badge>
      }
    >
      {c.status === 'needs_phase1' ? (
        <div className="phase error" role="alert">
          {t(
            'Kendala ≥ atau RHS negatif memerlukan Fase I untuk mencari basis layak. Pivot dinonaktifkan karena lab ini hanya mendukung Fase II.',
            'A ≥ constraint or negative RHS requires Phase I to find a feasible basis. Pivoting is disabled because this lab only supports Phase II.',
          )}
        </div>
      ) : (
        <>
          <Stats
            items={[
              [
                t('Solusi basis', 'Basic solution'),
                Object.entries(c.solution)
                  .map(([k, v]) => k + ' = ' + v)
                  .join(' · '),
              ],
              ['Z', c.zValue, ok],
            ]}
          />
          <div className="row">
            {col !== null && (
              <Badge>
                {t('Masuk', 'Entering')} ↓ {c.columns[col]}
              </Badge>
            )}
            {row !== null && (
              <Badge color={danger}>
                {t('Keluar', 'Leaving')} → {c.basis[row]}
              </Badge>
            )}
            {row !== null && col !== null && <b>Pivot = {c.rows[row]![col]}</b>}
            {c.degenerate && <Badge color={danger}>{t('Degenerat', 'Degenerate')}</Badge>}
          </div>
          <section className="scroll" aria-label={t('Tabel simpleks', 'Simplex tableau')} {...scrollFocus}>
            <table
              aria-label={t('Tabel simpleks', 'Simplex tableau')}
              style={{ fontFamily: 'var(--mono)', overflowWrap: 'normal' }}
            >
              <thead style={{ background: surface }}>
                <tr>
                  <th scope="col">Basis</th>
                  {c.columns.map((name, j) => (
                    <th scope="col" key={name} style={{ color: col === j ? accent : undefined }}>
                      {col === j ? '↓ ' : ''}
                      {name}
                    </th>
                  ))}
                  <th scope="col">{t('Uji rasio', 'Ratio test')}</th>
                </tr>
              </thead>
              <tbody>
                {c.rows.map((r, i) => (
                  <tr
                    key={i}
                    style={{
                      background: row === i ? tint(change) : i === c.rows.length - 1 ? surface : undefined,
                    }}
                  >
                    <th scope="row">
                      {row === i ? '→ ' : ''}
                      {c.basis[i] ?? 'Z'}
                    </th>
                    {r.map((v, j) => (
                      <td
                        key={j}
                        style={{
                          background: col === j ? (row === i ? accent : tint(accent)) : undefined,
                          color: col === j && row === i ? 'var(--onblue)' : undefined,
                          fontWeight: col === j || row === i ? 700 : 400,
                        }}
                      >
                        {v}
                      </td>
                    ))}
                    <td style={{ color: row === i ? danger : muted }}>{c.ratios[i] ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      )}
      <div className="row">
        <button
          className="primary"
          disabled={c.status !== 'in_progress'}
          onClick={() => send({ type: 'pivot_step' })}
        >
          <StepForward />
          {t('Langkah pivot', 'Pivot step')}
        </button>
        <button disabled={c.status !== 'in_progress'} onClick={() => send({ type: 'solve_all' })}>
          <Play />
          {t('Selesaikan semua', 'Solve all')}
        </button>
      </div>
    </Panel>
  );
}

// Intersect each half-plane with the viewport, including regions that extend past it.
function clip(poly: XY[], c: LpConstraint) {
  const distance = (p: XY) => (c.op === '<=' ? 1 : -1) * (c.a * p.x + c.b * p.y - c.rhs);
  const output: XY[] = [];
  poly.forEach((end, i) => {
    const start = poly[(i + poly.length - 1) % poly.length]!;
    const a = distance(start),
      b = distance(end);
    if (a <= 0 !== b <= 0) {
      const f = a / (a - b);
      output.push({ x: start.x + (end.x - start.x) * f, y: start.y + (end.y - start.y) * f });
    }
    if (b <= 0) output.push(end);
  });
  return output;
}
function Lp({ s, send, t }: ViewProps<Lp2dState, Lp2dAction>) {
  const sol = s.solution;
  const classes = {
    bounded: t('Optimum terbatas', 'Bounded'),
    multiple_optima: t('Banyak optimum', 'Multiple optima'),
    infeasible: t('Tidak layak', 'Infeasible'),
    unbounded_objective: t('Fungsi tujuan tak terbatas', 'Unbounded objective'),
    unbounded_region_bounded_opt: t(
      'Daerah tak terbatas, optimum terbatas',
      'Unbounded region, bounded optimum',
    ),
  };
  const vertices = sol?.vertices ?? [];
  const max = Math.ceil(
    1.15 *
      Math.max(
        3,
        ...vertices.flatMap((p) => [p.x, p.y]),
        ...s.constraints.map((c) => Math.abs(c.rhs) / Math.max(Math.abs(c.a), Math.abs(c.b))),
      ),
  );
  const x = (v: number) => 42 + (v / max) * 310,
    y = (v: number) => 334 - (v / max) * 310;
  const box = [
    { x: 0, y: 0 },
    { x: max, y: 0 },
    { x: max, y: max },
    { x: 0, y: max },
  ];
  const region = s.constraints.reduce(clip, box);
  const colors = [accent, danger, ok, muted];
  const optimal = (p: XY) => sol?.optimalVertices.some((v) => v.x === p.x && v.y === p.y);
  const objective = { type: 'set_objective', cx: s.cx, cy: s.cy, sense: s.sense } as const;
  const pointLabel = (i: number) => {
    const p = vertices[i]!;
    return '(' + p.x + ', ' + p.y + ') → Z = ' + p.z;
  };
  return (
    <Panel
      title="x, y ≥ 0"
      extra={
        <Badge
          color={
            sol?.classification === 'infeasible' || sol?.classification === 'unbounded_objective'
              ? danger
              : accent
          }
        >
          {sol ? classes[sol.classification] : t('Belum dievaluasi', 'Awaiting evaluation')}
        </Badge>
      }
    >
      <div style={grid(19)}>
        <div style={{ position: 'relative', maxWidth: '30rem', width: '100%', margin: 'auto' }}>
          <svg
            viewBox="0 0 390 380"
            role="img"
            aria-label={t('Daerah layak berwarna hijau', 'Feasible region shaded green')}
            style={chartStyle}
          >
            {Array.from({ length: 6 }, (_, i) => (i * max) / 5).map((v) => (
              <g key={v} fill={muted}>
                <path d={`M42 ${y(v)}H352 M${x(v)} 24V334`} stroke={v === 0 ? muted : 'var(--line)'} />
                <text x={x(v)} y={353} textAnchor="middle">
                  {fmt(v)}
                </text>
                <text x={35} y={y(v) + 4} textAnchor="end">
                  {fmt(v)}
                </text>
              </g>
            ))}
            <text x="365" y="334">
              x
            </text>
            <text x="39" y="15">
              y
            </text>
            {s.constraints.map((c, i) => {
              const plane = clip(box, c);
              const ends = plane.filter((p) => Math.abs(c.a * p.x + c.b * p.y - c.rhs) < 1e-7);
              const color = colors[i % 4];
              return (
                <g key={c.id}>
                  <polygon points={points(plane, x, y)} fill={color} fillOpacity=".055" />
                  <polyline
                    points={points(ends, x, y)}
                    stroke={color}
                    strokeWidth="2.5"
                    strokeDasharray={i % 2 ? '6 3' : undefined}
                    fill="none"
                  />
                </g>
              );
            })}
            <polygon
              points={points(region, x, y)}
              fill={ok}
              fillOpacity=".21"
              stroke={ok}
              strokeWidth="1.4"
              strokeDasharray={sol?.regionUnbounded ? '4 3' : undefined}
            />
          </svg>
          {vertices.map((p, i) => (
            <button
              key={i}
              aria-label={`${i + 1} · ${pointLabel(i)}`}
              title={pointLabel(i)}
              aria-pressed={i === s.selectedVertexIndex}
              onClick={() => send({ type: 'select_vertex', index: i })}
              style={{
                position: 'absolute',
                top: y(p.y) / 3.8 + '%',
                left: x(p.x) / 3.9 + '%',
                transform: 'translate(-50%,-50%)',
                minHeight: 0,
                width: '1.55rem',
                height: '1.55rem',
                padding: 0,
                borderRadius: '50%',
                font: 'bold .75rem var(--mono)',
                background: optimal(p) ? ok : accent,
                color: paper,
                border: '2px solid ' + paper,
                boxShadow: i === s.selectedVertexIndex ? '0 0 0 3px ' + change : undefined,
              }}
            >
              {i + 1}
            </button>
          ))}
        </div>
        <div className="stack">
          <div className="row compact">
            <Pick
              label={t('Tujuan', 'Sense')}
              value={s.sense}
              options={['max', 'min'] as const}
              onPick={(sense) => send({ ...objective, sense })}
            />
            <div className="stack">
              cx
              <Num value={s.cx} label="cx" set={(cx) => send({ ...objective, cx })} />
            </div>
            <div className="stack">
              cy
              <Num value={s.cy} label="cy" set={(cy) => send({ ...objective, cy })} />
            </div>
          </div>
          <b>{t('Kendala', 'Constraints')} · ax + by</b>
          {s.constraints.map((c, i) => (
            <div
              key={c.id}
              className="row compact"
              style={{ borderLeft: '4px solid ' + colors[i % 4], paddingLeft: '.4rem' }}
            >
              <small>{c.id}</small>
              {(['a', 'b'] as const).map((k) => (
                <Num
                  key={k}
                  label={c.id + ' ' + k}
                  value={c[k]}
                  set={(v) => send({ type: 'update_constraint', ...c, [k]: v })}
                />
              ))}
              <select
                aria-label={c.id + ' ' + t('relasi', 'relation')}
                value={c.op}
                onChange={(e) =>
                  send({ type: 'update_constraint', ...c, op: e.target.value as LpConstraint['op'] })
                }
              >
                <option value="<=">≤</option>
                <option value=">=">≥</option>
              </select>
              <Num
                label={c.id + ' RHS'}
                value={c.rhs}
                set={(rhs) => send({ type: 'update_constraint', ...c, rhs })}
              />
            </div>
          ))}
          <button className="primary" onClick={() => send({ type: 'evaluate' })}>
            {t('Evaluasi', 'Evaluate')} · {s.sense} Z = {s.cx}x + {s.cy}y
          </button>
          {sol?.regionUnbounded && (
            <small>
              {t('Daerah layak melewati batas grafik.', 'The feasible region extends beyond the plot.')}
            </small>
          )}
        </div>
      </div>
      <div className="row compact">
        {vertices.map((p, i) => (
          <button
            key={i}
            aria-pressed={s.selectedVertexIndex === i}
            onClick={() => send({ type: 'select_vertex', index: i })}
          >
            {i + 1} · {pointLabel(i)} {optimal(p) && <Badge color={ok}>Optimal</Badge>}
          </button>
        ))}
      </div>
    </Panel>
  );
}

function Gradient({ s, send, t }: ViewProps<GdState, GdAction>) {
  const path = s.trajectory,
    cur = path.at(-1)!;
  const bound = Math.max(1.8, ...path.map((p) => Math.abs(p.x))) * 1.08;
  const curve = Array.from({ length: 181 }, (_, i) => {
    const x = bound * (i / 90 - 1);
    return { x, y: s.fnId === 'quartic' ? x ** 4 - 3 * x * x + 2 : x * x };
  });
  const top = Math.max(...curve.map((p) => p.y));
  const bottom = Math.min(...curve.map((p) => p.y), 0);
  const x = (v: number) => 286 + (v / bound) * 232,
    y = (v: number) => 232 - ((v - bottom) / (top - bottom)) * 212;
  const status = {
    running: t('Berjalan', 'Running'),
    converged: t('Konvergen', 'Converged'),
    diverged: t('Divergen', 'Diverged'),
    oscillating: t('Berosilasi', 'Oscillating'),
  };
  const fn = s.fnId === 'quartic' ? 'x⁴ − 3x² + 2' : 'x²';
  return (
    <Panel
      title={'f(x) = ' + fn}
      extra={
        <Badge color={s.status === 'converged' ? ok : s.status === 'running' ? accent : danger}>
          {status[s.status]}
        </Badge>
      }
    >
      <div className="row">
        <Pick
          label={t('Fungsi', 'Function')}
          value={s.fnId}
          options={['quadratic', 'quartic'] as const}
          names={{ quadratic: t('Kuadrat', 'Quadratic'), quartic: t('Kuartik', 'Quartic') }}
          onPick={(fnId) => send({ type: 'configure', fnId })}
        />
        <div className="stack">
          x₀
          <Num label="x0" min={-100} max={100} value={s.x0} set={(x0) => send({ type: 'configure', x0 })} />
        </div>
        <div className="stack">
          η · {t('Laju belajar', 'Learning rate')}
          <Num
            label="η"
            value={s.learningRate}
            min={0.000001}
            max={5}
            set={(learningRate) => send({ type: 'configure', learningRate })}
          />
        </div>
      </div>
      <svg
        viewBox="0 0 554 262"
        style={chartStyle}
        role="img"
        aria-label={'f(x) = ' + fn + ' · x₀ = ' + s.x0 + ' → x = ' + fmt(cur.x)}
      >
        {[0, 0.25, 0.5, 0.75, 1].map((k) => {
          const v = bottom + (top - bottom) * k,
            u = (2 * k - 1) * bound;
          return (
            <g key={k} fill={muted}>
              <path stroke="var(--line)" d={`M54 ${y(v)}H518 M${x(u)} 20V232`} />
              <text x={49} y={y(v) + 4} textAnchor="end">
                {Number(v.toPrecision(3))}
              </text>
              <text x={x(u)} y="251" textAnchor="middle">
                {Number(u.toPrecision(3))}
              </text>
            </g>
          );
        })}
        <path stroke={muted} d={`M54 ${y(0)}H518 M286 20V232`} />
        <polyline points={points(curve, x, y)} fill="none" stroke={accent} strokeWidth="2.8" />
        {path.map((p, i) => {
          const prev = path[i - 1];
          return (
            <g key={p.step}>
              {prev && <Arrow from={[x(prev.x), y(prev.fx)]} to={[x(p.x), y(p.fx)]} color={change} />}
              <circle
                cx={x(p.x)}
                cy={y(p.fx)}
                r={p === cur ? 6 : 3.5}
                fill={p === cur ? ok : change}
                stroke={paper}
              >
                <title>{p.step + ' · ' + fmt(p.x) + ', ' + fmt(p.fx)}</title>
              </circle>
            </g>
          );
        })}
      </svg>
      <Stats
        items={[
          [t('Langkah', 'Step'), cur.step],
          ['x', fmt(cur.x)],
          ['f(x)', fmt(cur.fx)],
          ['f′(x)', fmt(cur.grad)],
        ]}
      />
      <div className="row">
        <button disabled={s.status !== 'running'} className="primary" onClick={() => send({ type: 'step' })}>
          <StepForward />
          {t('Langkah', 'Step')}
        </button>
        <button disabled={s.status !== 'running'} onClick={() => send({ type: 'run_until_stop' })}>
          <Play />
          {t('Jalankan hingga berhenti', 'Run until stop')}
        </button>
      </div>
      <details>
        <summary>{t('Lintasan', 'Trajectory')}</summary>
        <Table
          name={fn}
          headers={['#', 'x', 'f(x)', 'f′(x)']}
          rows={path.map((p) => [p.step, fmt(p.x), fmt(p.fx), fmt(p.grad)])}
        />
      </details>
    </Panel>
  );
}

function Trend({
  values,
  label,
  max = 1,
  reference,
}: {
  values: number[];
  label: string;
  max?: number;
  reference?: number;
}) {
  const x = (i: number) => 42 + (i / Math.max(1, values.length - 1)) * 432,
    y = (v: number) => 125 - (v / max) * 104;
  const last = values.at(-1);
  return (
    <svg viewBox="0 0 496 152" role="img" aria-label={label} style={chartStyle}>
      {[0, max / 2, max].map((v) => (
        <g key={v}>
          <text x="35" textAnchor="end" y={y(v) + 4}>
            {v}
          </text>
          <path d={'M42 ' + y(v) + 'H474'} stroke="var(--line)" />
        </g>
      ))}
      {reference !== undefined && (
        <path d={'M42 ' + y(reference) + 'H474'} stroke={danger} strokeWidth="2" strokeDasharray="6 4" />
      )}
      <polyline
        points={values.map((v, i) => x(i) + ',' + y(v)).join(' ')}
        stroke={accent}
        strokeWidth="2.2"
        fill="none"
      />
      {last !== undefined && <circle cx={x(values.length - 1)} cy={y(last)} r="4.5" fill={accent} />}
      <text x="42" y="146">
        {reference === undefined ? 0 : 1}
      </text>
      {values.length > 1 && (
        <text x="474" textAnchor="end" y="146">
          {values.length - (reference === undefined ? 1 : 0)}
        </text>
      )}
    </svg>
  );
}
function Genetic({ s, send, t }: ViewProps<GaState, GaAction>) {
  const best = s.bestFitnessHistory.at(-1)!;
  const label = t('Fitness terbaik tiap generasi', 'Best fitness per generation');
  return (
    <>
      <Panel
        title={t('Generasi', 'Generation') + ' ' + s.generation}
        extra={
          <Badge>
            OneMax · {best}/{s.genomeLength}
          </Badge>
        }
      >
        <div style={grid(19)}>
          <Table
            name={t('Populasi', 'Population')}
            headers={['#', t('Kromosom', 'Chromosome'), 'Fitness']}
            rows={s.population.map((p, i) => [
              i + 1,
              <div key="bits" style={{ display: 'flex', gap: 2 }}>
                {[...p.bits].map((bit, j) => (
                  <span
                    key={j}
                    className="mono"
                    style={{
                      textAlign: 'center',
                      width: '1.45rem',
                      borderRadius: '.2rem',
                      background: bit === '1' ? accent : surface,
                      color: bit === '1' ? paper : muted,
                    }}
                  >
                    {bit}
                  </span>
                ))}
              </div>,
              <div key="fit" style={{ minWidth: '3.5rem' }}>
                {p.fitness}
                <Meter value={p.fitness} max={s.genomeLength} color={p.fitness === best ? ok : accent} />
              </div>,
            ])}
          />
          <div className="stack">
            <b>{label}</b>
            <Trend label={label} values={s.bestFitnessHistory} max={s.genomeLength} />
            <small>
              {t('Mutasi terakhir', 'Last mutations')} · {s.mutationsAppliedLastGen}
            </small>
            <details>
              <summary>{t('Riwayat', 'History')}</summary>
              <code>{s.bestFitnessHistory.join(' → ')}</code>
            </details>
          </div>
        </div>
        <div className="row">
          <Percent
            label={t('Mutasi', 'Mutation')}
            value={Math.round(s.mutationRate * 100)}
            update={(v) => send({ type: 'configure', mutationRate: v / 100 })}
          />
          <Percent
            label={t('Pindah silang', 'Crossover')}
            value={Math.round(s.crossoverRate * 100)}
            update={(v) => send({ type: 'configure', crossoverRate: v / 100 })}
          />
          <label>
            <input
              type="checkbox"
              checked={s.elitism}
              onChange={(e) => send({ type: 'configure', elitism: e.target.checked })}
            />
            {t('Elitisme', 'Elitism')}
          </label>
        </div>
        <div className="row">
          <button className="primary" onClick={() => send({ type: 'next_generation' })}>
            {t('Generasi berikutnya', 'Next generation')}
          </button>
          <button onClick={() => send({ type: 'run_generations', count: 5 })}>
            {t('Jalankan 5 generasi', 'Run 5 generations')}
          </button>
        </div>
        <div className="phase">{t('Tidak ada jaminan optimum global.', 'No global optimum guarantee.')}</div>
      </Panel>
    </>
  );
}

function Tsp({ s, send, t }: ViewProps<TspState, TspAction>) {
  const [u, setU] = useState(2),
    [v, setV] = useState(2);
  const [selected, selectCity] = useState('A');
  const cities = s.cities,
    r = s.result;
  const xs = cities.map((c) => c.x),
    ys = cities.map((c) => c.y);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2,
    cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const scale = Math.min(
    420 / (Math.max(...xs) - Math.min(...xs) || 1),
    230 / (Math.max(...ys) - Math.min(...ys) || 1),
  );
  const x = (n: number) => 250 + (n - cx) * scale,
    y = (n: number) => 140 - (n - cy) * scale;
  const exact = cities.length <= 8;
  return (
    <Panel
      title={t('Rute tertutup', 'Closed tour')}
      extra={
        <Badge>
          {cities.length} / 9 {t('kota', 'cities')}
        </Badge>
      }
    >
      <div className="row compact">
        {(['nearest-neighbor', 'two-opt', 'exact'] as const).map((method, i) => (
          <button
            key={method}
            disabled={!exact && method === 'exact'}
            aria-pressed={r?.method === method}
            onClick={() => send({ type: 'solve', method })}
          >
            <Play />
            {[t('Tetangga terdekat', 'Nearest neighbor'), '2-opt', t('Eksak', 'Exact')][i]}
          </button>
        ))}
      </div>
      {!exact && (
        <small>
          {t('Metode eksak hanya tersedia hingga 8 kota.', 'Exact solving is limited to eight cities.')}
        </small>
      )}
      <div style={grid(18)}>
        <svg
          className="paper"
          viewBox="0 0 500 280"
          style={chartStyle}
          role="img"
          aria-label={r?.tour.join(' → ') ?? t('Peta kota', 'City map')}
        >
          {r && (
            <polyline
              points={points(
                r.tour.map((id) => cities.find((c) => c.id === id)!),
                x,
                y,
              )}
              stroke={accent}
              strokeWidth="3"
              fill="none"
            />
          )}
          {cities.map((c) => (
            <g key={c.id} transform={`translate(${x(c.x)} ${y(c.y)})`}>
              <circle r="15" fill={c.id === selected ? ok : accent} stroke={paper} strokeWidth="2" />
              <text y="5" fill={paper} textAnchor="middle" fontSize="15" fontWeight="bold">
                {c.id}
              </text>
              <title>{c.id + ' (' + c.x + ', ' + c.y + ')'}</title>
            </g>
          ))}
        </svg>
        <div className="stack">
          <code>
            {r?.tour.join(' → ') ??
              t('Pilih metode untuk menghitung rute.', 'Choose a method to compute a tour.')}
          </code>
          <div className="row compact">
            {cities.map((c) => (
              <button key={c.id} aria-pressed={selected === c.id} onClick={() => selectCity(c.id)}>
                {c.id} ({c.x}, {c.y})
              </button>
            ))}
          </div>
          <div className="row">
            <div className="stack">
              x<Num label="x" value={u} set={setU} />
            </div>
            <div className="stack">
              y<Num label="y" value={v} set={setV} />
            </div>
            <button
              disabled={cities.length >= 9 || cities.some((c) => c.x === u && c.y === v)}
              onClick={() => send({ type: 'add_city', x: u, y: v })}
            >
              {t('Tambah kota', 'Add city')}
            </button>
          </div>
        </div>
      </div>
      <Stats
        items={[
          [t('Panjang rute', 'Tour length'), r?.length ?? '—'],
          [t('Optimum eksak', 'Exact optimum'), r?.exactOptimumLength ?? '—', ok],
          [t('Selisih', 'Gap'), r?.gapPercent == null ? '—' : r.gapPercent + '%'],
        ]}
      />
    </Panel>
  );
}

function Transport({ s, send, t }: ViewProps<TransportState, TransportAction>) {
  const r = s.solution;
  const { supply, demand, costs } = r ?? s;
  const sum = (arr: number[]) => arr.reduce((a, b) => a + b, 0);
  const label = t('Solusi awal (belum terbukti optimal)', 'Initial solution (not proven optimum)');
  return (
    <Panel
      title={t('Alokasi transportasi', 'Transport allocation')}
      extra={
        <Badge>
          {t('Biaya total', 'Total cost')} · {r?.totalCost ?? '—'}
        </Badge>
      }
    >
      <div className="row compact">
        {(['northwest-corner', 'least-cost', 'vogel'] as const).map((method, i) => (
          <button
            key={method}
            aria-pressed={r?.method === method}
            onClick={() => send({ type: 'solve', method })}
          >
            <Play />
            {[t('Sudut barat laut', 'Northwest corner'), t('Biaya terendah', 'Least cost'), 'Vogel'][i]}
          </button>
        ))}
      </div>
      <small>
        {t(
          'Biaya per unit di kanan atas. Angka besar menunjukkan alokasi.',
          'Unit costs appear at top right. Large numbers show allocated units.',
        )}
      </small>
      <section className="scroll" aria-label={label} {...scrollFocus}>
        <table aria-label={label} style={{ overflowWrap: 'normal' }}>
          <thead style={{ background: surface }}>
            <tr>
              <th scope="col">S → D</th>
              {demand.map((_, j) => (
                <th scope="col" key={j}>
                  {j === s.demand.length ? <Badge color={danger}>Dummy</Badge> : 'D' + (j + 1)}
                </th>
              ))}
              <th scope="col">{t('Pasokan', 'Supply')}</th>
            </tr>
          </thead>
          <tbody>
            {supply.map((q, i) => (
              <tr key={i}>
                <th scope="row">
                  {i === s.supply.length ? <Badge color={danger}>Dummy</Badge> : 'S' + (i + 1)}
                </th>
                {costs[i]!.map((cost, j) => {
                  const qty = r?.allocations[i]?.[j];
                  const dummy = i === s.supply.length || j === s.demand.length;
                  return (
                    <td
                      key={j}
                      style={{
                        minWidth: '4rem',
                        background: dummy ? tint(change) : qty ? tint(accent) : undefined,
                      }}
                    >
                      <small style={{ display: 'block', textAlign: 'right' }}>
                        <span className="sr">{t('Biaya', 'Cost')} </span>
                        {cost}
                      </small>
                      <b
                        style={{
                          font: 'bold 1.35rem var(--mono)',
                          color: dummy ? danger : qty ? accent : muted,
                        }}
                      >
                        <span className="sr">{t('Alokasi', 'Allocation')} </span>
                        {qty ?? '—'}
                      </b>
                    </td>
                  );
                })}
                <td>
                  {i === s.supply.length ? (
                    q
                  ) : (
                    <Num
                      label={t('Pasokan', 'Supply') + ' S' + (i + 1)}
                      value={q}
                      min={1}
                      step={1}
                      set={(value) => send({ type: 'set_supply', index: i, value })}
                    />
                  )}
                </td>
              </tr>
            ))}
            <tr style={{ background: surface }}>
              <th scope="row">{t('Permintaan', 'Demand')}</th>
              {demand.map((q, i) => (
                <td key={i}>{q}</td>
              ))}
              <td>
                {sum(supply)} / {sum(demand)}
              </td>
            </tr>
          </tbody>
        </table>
      </section>
      <div className="phase">{label}</div>
    </Panel>
  );
}

function Matrix({ s, send, t }: ViewProps<MatrixState, MatrixAction>) {
  const [tested, test] = useState(false);
  const [[a, b], [c, d]] = s.composed;
  const unit: Vec2[] = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ];
  const transformed: Vec2[] = [
    [0, 0],
    [a, c],
    [a + b, c + d],
    [b, d],
  ];
  const bound = Math.max(
    2,
    Math.ceil(Math.max(...[...transformed.flat(), ...s.transformedP, ...s.vectorP].map(Math.abs))),
  );
  const tick = Math.ceil(bound / 6),
    count = Math.ceil(bound / tick),
    scale = 150 / (count * tick);
  const xy = ([x, y]: Vec2): Vec2 => [180 + x * scale, 180 - y * scale];
  const poly = (corners: Vec2[]) => corners.map((p) => xy(p).join(',')).join(' ');
  const original = t('Persegi satuan', 'Unit square'),
    image = t('Hasil transformasi', 'Transformed shape');
  return (
    <Panel
      title={t('Transformasi linear', 'Linear transformation')}
      extra={<Badge color={s.detComposed === 0 ? danger : ok}>det M = {s.detComposed}</Badge>}
    >
      <div style={grid(17)}>
        <div>
          <svg
            viewBox="0 0 360 360"
            style={chartStyle}
            role="img"
            aria-label={original + ' → ' + image + ' · ' + transformed.map((p) => '(' + p + ')').join(', ')}
          >
            {Array.from({ length: count * 2 + 1 }, (_, i) => (i - count) * tick).map((v) => {
              const [x, y] = xy([v, v]);
              return (
                <g key={v} fill={muted}>
                  <path d={`M30 ${y}H330 M${x} 30V330`} stroke={v ? 'var(--line)' : muted} />
                  <text x={x} y="346" textAnchor="middle">
                    {v}
                  </text>
                  <text x="24" y={y + 4} textAnchor="end">
                    {v}
                  </text>
                </g>
              );
            })}
            <polygon
              points={poly(transformed)}
              fill={accent}
              fillOpacity=".19"
              stroke={accent}
              strokeWidth="2"
            />
            <polygon
              points={poly(unit)}
              fill={change}
              fillOpacity=".13"
              stroke={change}
              strokeDasharray="5 3"
              strokeWidth="2"
            />
            <Arrow from={[180, 180]} to={xy(s.vectorP)} color={change} />
            <Arrow from={[180, 180]} to={xy(s.transformedP)} color={accent} />
          </svg>
          <div className="row">
            <Badge color={danger}>
              {original} · p = ({s.vectorP.join(', ')})
            </Badge>
            <Badge>
              {image} · M·p = ({s.transformedP.join(', ')})
            </Badge>
          </div>
        </div>
        <div className="stack">
          <b>{t('Matriks', 'Matrix')} A</b>
          {s.matrixA.map((r, i) => (
            <div className="row" key={i}>
              {r.map((v, j) => (
                <Num
                  key={j}
                  label={'A' + (i + 1) + (j + 1)}
                  value={v}
                  set={(value) => {
                    const matrix = structuredClone(s.matrixA);
                    matrix[i]![j] = value;
                    send({ type: 'set_matrix_a', matrix });
                  }}
                />
              ))}
            </div>
          ))}
          <code>B = {JSON.stringify(s.matrixB)}</code>
          <div className="row">
            {(['AB', 'BA'] as const).map((order) => (
              <button
                key={order}
                aria-pressed={s.order === order}
                onClick={() => send({ type: 'set_order', order })}
              >
                M = {order.split('').join('·')}
              </button>
            ))}
          </div>
          <code>M = {JSON.stringify(s.composed)}</code>
          {s.detComposed === 0 && (
            <div className="phase error">
              {t('det = 0. Luas menyusut menjadi nol.', 'det = 0. The square collapses to a line or point.')}
            </div>
          )}
          <b>{t('Hasil kali titik', 'Dot product')}</b>
          <code>(1, 2) · (3, 4) = {s.dotProduct}</code>
          <button
            onClick={() => {
              test(true);
              send({ type: 'check_dim_multiply', rowsA: 2, colsA: 3, rowsB: 2, colsB: 2 });
            }}
          >
            {t('Cek dimensi', 'Dimension check')} · 2×3 × 2×2
          </button>
          {(tested || s.lastError) && (
            <output className="phase error">
              {t('Tidak dapat dikalikan. Dimensi dalam berbeda', 'Cannot multiply. Inner dimensions differ')}{' '}
              (3 ≠ 2).
            </output>
          )}
        </div>
      </div>
    </Panel>
  );
}

function Probability({ s, send, t }: ViewProps<ProbState, ProbAction>) {
  const coin = s.experiment === 'coin',
    dice = s.experiment === 'two-dice';
  const keys = coin
    ? ['H', 'T']
    : dice
      ? Array.from({ length: 11 }, (_, i) => String(i + 2))
      : ['4,6', '5,5', '5,6', '6,4', '6,5', '6,6'];
  const bins = keys.map((k) => ({
    label: k,
    count: s.histogram[coin || dice ? k : 'd1=' + k.replace(',', ',d2=')] ?? 0,
    success: coin ? k === 'H' : dice ? k === '7' : k.startsWith('6,'),
  }));
  const max = Math.max(1, ...bins.map((b) => b.count));
  const label = coin
    ? t('Kepala (H)', 'Heads (H)')
    : dice
      ? t('Jumlah = 7', 'Sum = 7')
      : t('Dadu pertama = 6 | jumlah ≥ 10', 'Die 1 = 6 | sum ≥ 10');
  const hist = t('Frekuensi hasil', 'Outcome frequencies'),
    trend = t('Konvergensi empiris', 'Empirical convergence');
  return (
    <Panel title={'P(' + label + ')'} extra={<Badge>{s.trials} / 500</Badge>}>
      <div className="row">
        <Pick
          label={t('Eksperimen', 'Experiment')}
          value={s.experiment}
          options={['coin', 'two-dice', 'conditional-dice'] as const}
          names={{
            coin: t('Koin', 'Coin'),
            'two-dice': t('Dua dadu', 'Two dice'),
            'conditional-dice': t('Dadu bersyarat', 'Conditional dice'),
          }}
          onPick={(experiment) => send({ type: 'set_experiment', experiment })}
        />
        {[1, 10, 50].map((count) => (
          <button
            key={count}
            className={count === 1 ? 'primary' : undefined}
            disabled={count + s.trials > 500}
            onClick={() => send({ type: 'sample', count })}
          >
            {t('Sampel', 'Sample')} +{count}
          </button>
        ))}
      </div>
      <Stats
        items={[
          [t('Teoretis', 'Theoretical'), pct(s.theoreticalProbability), danger],
          [t('Empiris', 'Empirical'), s.empiricalFrequency === null ? '—' : pct(s.empiricalFrequency)],
          [t('Sukses', 'Successes'), s.successes + ' / ' + s.trials, ok],
        ]}
      />
      <div className="stack">
        <b>{hist}</b>
        <svg
          style={chartStyle}
          viewBox="0 0 496 147"
          role="img"
          aria-label={bins.map((b) => b.label + ' = ' + b.count).join(' · ')}
        >
          <path d="M20 120H476" stroke={muted} />
          {bins.map((b, i) => {
            const step = 456 / bins.length,
              h = (92 * b.count) / max,
              w = Math.min(92, step * 0.73);
            return (
              <g
                key={b.label}
                transform={'translate(' + (20 + step * (i + 0.5)) + ' 120)'}
                textAnchor="middle"
              >
                <rect x={-w / 2} y={-h} width={w} height={h} rx="2" fill={b.success ? ok : accent} />
                <text y={-h - 6}>{b.count}</text>
                <text y="18" fill={b.success ? ok : muted}>
                  {b.label}
                </text>
              </g>
            );
          })}
        </svg>
        <div className="row spread">
          <b>{trend}</b>
          <small style={{ color: danger }}>
            ┄ {t('Teoretis', 'Theoretical')} {pct(s.theoreticalProbability)}
          </small>
        </div>
        <Trend values={s.frequencyHistory} reference={s.theoreticalProbability} label={trend} />
        <details>
          <summary>{t('Riwayat sampel', 'Sample history')}</summary>
          <Table name={trend} headers={['n', 'P']} rows={s.frequencyHistory.map((v, i) => [i + 1, pct(v)])} />
        </details>
      </div>
    </Panel>
  );
}
export function DomainERenderer({ state, moduleId, locale, dispatch }: DomainRendererProps) {
  const props = { send: dispatch, t: translate(locale) };
  return (
    <div className="stack" key={(state as { presetId: string }).presetId}>
      {moduleId === 'E01' && <Simplex {...props} s={state as SimplexState} />}
      {moduleId === 'E02' && <Lp {...props} s={state as Lp2dState} />}
      {moduleId === 'E03' && <Gradient {...props} s={state as GdState} />}
      {moduleId === 'E04' && <Genetic {...props} s={state as GaState} />}
      {moduleId === 'E05' && <Tsp {...props} s={state as TspState} />}
      {moduleId === 'E06' && <Transport {...props} s={state as TransportState} />}
      {moduleId === 'E07' && <Matrix {...props} s={state as MatrixState} />}
      {moduleId === 'E08' && <Probability {...props} s={state as ProbState} />}
    </div>
  );
}
