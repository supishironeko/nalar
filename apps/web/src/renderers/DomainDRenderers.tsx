import { useRef, useState, type ReactNode } from 'react';
import { Database, KeyRound, Play, Table2 } from 'lucide-react';
import type { Locale, ModuleId, Step } from '@pahamin/contracts';
import type { SqlAction, SqlState, SqlRow } from '@pahamin/modules/d01';
import type { JoinAction, JoinState } from '@pahamin/modules/d02';
import type { NormAction, NormState } from '@pahamin/modules/d03';
import type { IndexAction, IndexState } from '@pahamin/modules/d04';
import type { TxAction, TxState } from '@pahamin/modules/d05';
import type { ErdAction, ErdState } from '@pahamin/modules/d06';

export type DomainRendererProps = {
  moduleId: ModuleId;
  state: unknown;
  step?: Step<unknown>;
  dispatch: (action: unknown) => void;
  locale: Locale;
};

// Shared presentation primitives for the database, math and systems labs.
export type ViewProps<S, A> = { s: S; send: (action: A) => void; t: (id: string, en: string) => string };
export const translate = (locale: Locale) => (id: string, en: string) => (locale === 'id' ? id : en);
export const accent = 'var(--accent, var(--blue))';
export const change = 'var(--change, var(--orange))';
export const ok = 'var(--ok, var(--green))';
export const danger = 'var(--danger, var(--alert))';
export const muted = 'var(--muted)';
export const paper = 'var(--paper, var(--canvas))';
export const surface = 'var(--surface, var(--panel))';
export const tint = (color: string) => 'color-mix(in srgb, ' + color + ' 10%, ' + paper + ')';
export const grid = (min: number) => ({
  display: 'grid',
  gap: '.7rem',
  gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%, ' + min + 'rem),1fr))',
  alignItems: 'start',
});
export const field = { margin: 0, flex: '1 1 8rem', fontSize: '.9rem' };
export function Panel({
  title,
  extra,
  children,
}: {
  title: ReactNode;
  extra?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="stack box" style={{ background: paper, gap: '.75rem' }}>
      <div className="row spread">
        <h3 className="row" style={{ margin: 0 }}>
          {title}
        </h3>
        {extra}
      </div>
      {children}
    </section>
  );
}
export function Badge({ children, color = accent }: { children: ReactNode; color?: string }) {
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '.13rem .52rem',
        font: '600 .8rem/1.5 var(--mono)',
        color,
        background: tint(color),
        borderRadius: '.35rem',
        border: '1px solid currentColor',
      }}
    >
      {children}
    </span>
  );
}
export function Stats({ items }: { items: [string, ReactNode, string?][] }) {
  return (
    <div
      aria-live="polite"
      style={{
        ...grid(8),
        gap: '1px',
        alignItems: 'stretch',
        background: 'var(--line)',
        border: '1px solid var(--line)',
        borderRadius: '.45rem',
        overflow: 'hidden',
      }}
    >
      {items.map(([name, value, color]) => (
        <div key={name} style={{ padding: '.6rem .8rem', background: surface }}>
          <small>{name}</small>
          <strong style={{ display: 'block', color: color ?? accent, font: 'bold 1.12rem/1.5 var(--mono)' }}>
            {value}
          </strong>
        </div>
      ))}
    </div>
  );
}
const scrollFocus = { tabIndex: 0 };
export function Table({ name, headers, rows }: { name: string; headers: ReactNode[]; rows: ReactNode[][] }) {
  return (
    <section className="scroll" aria-label={name} style={{ maxHeight: '22rem' }} {...scrollFocus}>
      <table aria-label={name} style={{ fontSize: '.89rem', overflowWrap: 'normal' }}>
        <thead style={{ background: surface }}>
          <tr>
            {headers.map((h, i) => (
              <th key={i} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((v, j) => (
                <td key={j}>{v ?? <i style={{ color: muted }}>NULL</i>}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
export function Pick<T extends string>({
  label,
  value,
  options,
  onPick,
  names,
}: {
  label: string;
  value: T;
  options: readonly T[];
  names?: Partial<Record<T, string>>;
  onPick: (v: T) => void;
}) {
  return (
    <label style={field}>
      {label}
      <select value={value} onChange={(e) => onPick(e.target.value as T)}>
        {options.map((o) => (
          <option key={o} value={o}>
            {names?.[o] ?? o}
          </option>
        ))}
      </select>
    </label>
  );
}
export function Percent({
  label,
  value,
  min = 0,
  update,
}: {
  label: string;
  value: number;
  min?: number;
  update: (value: number) => void;
}) {
  // Scrubbing a slider should add just one action to the undo history.
  const [draft, setDraft] = useState<number>();
  const dragging = useRef(false);
  return (
    <label style={field}>
      {label} <code>{draft ?? value}%</code>
      <input
        type="range"
        min={min}
        max={100}
        value={draft ?? value}
        style={{ accentColor: accent, padding: 0 }}
        onPointerDown={() => {
          dragging.current = true;
        }}
        onChange={(e) =>
          dragging.current ? setDraft(e.currentTarget.valueAsNumber) : update(e.currentTarget.valueAsNumber)
        }
        onPointerUp={(e) => {
          dragging.current = false;
          setDraft(undefined);
          if (e.currentTarget.valueAsNumber !== value) update(e.currentTarget.valueAsNumber);
        }}
        onPointerCancel={() => {
          dragging.current = false;
          setDraft(undefined);
        }}
      />
    </label>
  );
}
export function Meter({ value, max, color = accent }: { value: number; max: number; color?: string }) {
  return (
    <div
      aria-hidden="true"
      style={{ background: 'var(--line)', height: '.62rem', borderRadius: '.18rem', overflow: 'hidden' }}
    >
      <div
        style={{ height: '100%', width: Math.min(100, (100 * value) / (max || 1)) + '%', background: color }}
      />
    </div>
  );
}
function Relation({
  name,
  rows,
  columns,
  pk = [],
}: {
  name: string;
  rows: SqlRow[];
  columns: string[];
  pk?: string[];
}) {
  return (
    <Table
      name={name}
      headers={columns.map((c) =>
        pk.includes(c) ? (
          <span key={c} style={{ color: accent }}>
            <KeyRound /> PK {c}
          </span>
        ) : (
          c
        ),
      )}
      rows={rows.map((row) =>
        columns.map((c) =>
          pk.includes(c) ? (
            <b key={c} style={{ color: accent }}>
              {row[c]}
            </b>
          ) : (
            row[c]
          ),
        ),
      )}
    />
  );
}
function Sql({ s, send, t }: ViewProps<SqlState, SqlAction>) {
  const [sql, setSql] = useState(s.lastQuery);
  const samples = [
    ['GROUP BY', 'SELECT prodi, COUNT(*) FROM mahasiswa GROUP BY prodi ORDER BY prodi'],
    [t('AVG dengan NULL', 'AVG with NULL'), 'SELECT COUNT(*), COUNT(nilai), AVG(nilai) FROM krs'],
    ['UPDATE', "UPDATE mahasiswa SET prodi = 'SI' WHERE nim = 102"],
    ['DELETE', 'DELETE FROM mahasiswa WHERE nim = 105'],
  ] as const;
  const errors: Record<string, string> = {
    'd01.err.invalidQuery': t('Periksa sintaks kueri.', 'Check your SQL syntax.'),
    'd01.err.tableNotFound': t('Tabel tidak ditemukan.', 'Table not found.'),
    'd01.err.limitReason': t('Batas tabel atau kueri tercapai.', 'Table or query limit reached.'),
    'd01.err.forbiddenSql': t('Perintah ini tidak tersedia.', 'This statement is unavailable.'),
  };
  const r = s.lastResult;
  return (
    <>
      <Panel
        title={
          <>
            <Database />
            {t('Skema aktif', 'Live schema')}
          </>
        }
      >
        <div style={grid(18)}>
          {Object.values(s.tables).map((table) => (
            <details key={table.name} style={{ margin: 0 }}>
              <summary>
                <span className="mono">{table.name}</span> · {table.rows.length} {t('baris', 'rows')}
                <br />
                <small>{table.columns.join(' · ')}</small>
              </summary>
              <Relation {...table} />
            </details>
          ))}
        </div>
      </Panel>
      <Panel title={t('Editor SQL', 'SQL editor')} extra={<small>{sql.length} / 500</small>}>
        <div className="row compact">
          {samples.map(([label, q]) => (
            <button key={label} aria-pressed={sql === q} onClick={() => setSql(q)}>
              {label}
            </button>
          ))}
        </div>
        <textarea
          aria-label="SQL"
          rows={3}
          spellCheck={false}
          maxLength={500}
          value={sql}
          onChange={(e) => setSql(e.target.value)}
        />
        <div className="row">
          <button
            className="primary"
            disabled={!sql.trim()}
            onClick={() => send({ type: 'execute', sql: sql.trim().replace(/[\r\n]+/g, ' ') })}
          >
            <Play />
            {t('Eksekusi', 'Execute')}
          </button>
        </div>
        {s.lastError ? (
          <div role="alert" className="phase error">
            {errors[s.lastError] ?? s.lastError}
          </div>
        ) : (
          r && (
            <>
              <output className="row">
                <Table2 />
                {t('Hasil', 'Result')}{' '}
                <Badge>
                  {r.rows.length} {t('baris', 'rows')}
                </Badge>
                {!/^\s*select/i.test(s.lastQuery) && (
                  <Badge color={danger}>
                    {r.affectedRows} {t('terpengaruh', 'affected')}
                  </Badge>
                )}
              </output>
              <Relation name={t('Hasil kueri', 'Query result')} {...r} />
            </>
          )
        )}
      </Panel>
    </>
  );
}

function Join({ s, send, t }: ViewProps<JoinState, JoinAction>) {
  const left = t('Tabel kiri', 'Left table'),
    right = t('Tabel kanan', 'Right table');
  const n = Math.max(s.leftTable.length, s.rightTable.length);
  const pairs = s.leftTable.flatMap((l, i) =>
    s.rightTable.flatMap((r, j) => (l.key === r.key ? [{ i, j, rejected: l.key === null }] : [])),
  );
  const rejected = pairs.filter((p) => p.rejected);
  function side(rows: JoinState['leftTable'], reverse: boolean) {
    return (
      <div>
        {rows.map((row) => (
          <div
            key={row.id}
            className="row spread"
            style={{
              height: '3.3rem',
              flexDirection: reverse ? 'row-reverse' : 'row',
              borderBottom: '1px solid var(--line)',
              fontSize: '.86rem',
              paddingInline: '.45rem',
              background: surface,
            }}
          >
            <span>
              <small>{row.id}</small> {row.label}
            </span>
            <Badge color={row.key === null ? danger : accent}>{row.key ?? 'NULL'}</Badge>
          </div>
        ))}
      </div>
    );
  }
  return (
    <Panel
      title="JOIN"
      extra={
        <Badge>
          {s.executed ? s.resultRows.length : '—'} {t('baris', 'rows')}
        </Badge>
      }
    >
      <div className="row compact">
        {(['inner', 'left', 'right', 'full-outer'] as const).map((joinType) => (
          <button
            key={joinType}
            aria-pressed={joinType === s.joinType}
            onClick={() => send({ type: 'set_join_type', joinType })}
          >
            {joinType.replace('-', ' ').toUpperCase()}
          </button>
        ))}
        <button className="primary" onClick={() => send({ type: 'run' })}>
          <Play />
          {t('Jalankan', 'Run')}
        </button>
      </div>
      <div className="scroll" {...scrollFocus}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 2fr', minWidth: '38rem' }}>
          <b>{left}</b>
          <code style={{ textAlign: 'center' }}>L.key = R.key</code>
          <b>{right}</b>
          {side(s.leftTable, false)}
          <svg
            viewBox={'0 0 100 ' + n * 50}
            preserveAspectRatio="none"
            width="100%"
            height={n * 3.3 + 'rem'}
            role="img"
            aria-label={
              pairs
                .map(
                  ({ i, j, rejected }) =>
                    s.leftTable[i]!.id + (rejected ? ' × ' : ' ↔ ') + s.rightTable[j]!.id,
                )
                .join(', ') || t('Tanpa pasangan', 'No pairs')
            }
          >
            {pairs.map(({ i, j, rejected }) => {
              const a = i * 50 + 25,
                b = j * 50 + 25,
                m = (a + b) / 2;
              return (
                <g key={i + '-' + j} fill="none" stroke={rejected ? danger : accent} strokeWidth="2">
                  <path
                    d={`M0 ${a} C45 ${a} 55 ${b} 100 ${b}`}
                    strokeDasharray={rejected ? '4 4' : undefined}
                    vectorEffect="non-scaling-stroke"
                  />
                  {rejected && <path d={`M45 ${m - 6}l10 12m0 -12l-10 12`} strokeWidth="3" />}
                </g>
              );
            })}
          </svg>
          {side(s.rightTable, true)}
        </div>
      </div>
      {!!rejected.length && (
        <div className="phase">
          <b>NULL != NULL</b> ·{' '}
          {t('Perbandingan bernilai UNKNOWN. Pasangan ditolak', 'Comparison yields UNKNOWN. Pairs rejected')}{' '}
          ({s.executed ? s.nullComparisonsRejected : rejected.length})
        </div>
      )}
      {s.executed && (
        <Table
          name={t('Hasil JOIN', 'JOIN output')}
          headers={['L.id', 'L.key', left, 'R.id', 'R.key', right]}
          rows={s.resultRows.map((r) => [
            r.leftId,
            r.leftKey,
            r.leftLabel,
            r.rightId,
            r.rightKey,
            r.rightLabel,
          ])}
        />
      )}
    </Panel>
  );
}

function Norm({ s, send, t }: ViewProps<NormState, NormAction>) {
  const issues: Record<string, string> = {
    repeating_group: t('Grup berulang', 'Repeating group') + ' · MataKuliah_List',
    partial_fd_nim: t('Parsial', 'Partial') + ' · NIM → Nama, Prodi, Kaprodi',
    partial_fd_kodemk: t('Parsial', 'Partial') + ' · KodeMK → NamaMK, SKS',
    transitive_fd_kaprodi: t('Transitif', 'Transitive') + ' · NIM → Prodi → Kaprodi',
    lossy_spurious_tuples: t('JOIN menghasilkan baris semu.', 'JOIN introduces spurious rows.'),
  };
  return (
    <>
      <div className="row compact">
        {(['unnormalized', '1nf', '2nf', '3nf', 'spurious'] as const).map((stage) => (
          <button
            key={stage}
            aria-pressed={s.stage === stage}
            onClick={() => send({ type: 'set_stage', stage })}
          >
            {stage === 'unnormalized'
              ? t('Belum normal', 'Unnormalized')
              : stage === 'spurious'
                ? t('Baris semu', 'Spurious')
                : stage.toUpperCase()}
          </button>
        ))}
      </div>
      <Panel
        title={t('Rekonstruksi', 'Reconstruction')}
        extra={
          <Badge color={s.isLossless ? ok : danger}>
            {s.isLossless ? t('Tanpa kehilangan', 'Lossless') : t('Baris semu', 'Spurious')} ·{' '}
            {s.reconstructedRowCount} {t('baris', 'rows')}
          </Badge>
        }
      >
        <b>
          {t('Pelanggaran aktif', 'Active violations')} · {s.violations.length}
        </b>
        {s.violations.map((v) => (
          <div className="phase" key={v}>
            {issues[v] ?? v}
          </div>
        ))}
      </Panel>
      <div style={grid(s.tables.length === 1 ? 36 : 20)}>
        {s.tables.map((table) => (
          <Panel
            key={table.name}
            title={
              <>
                <Table2 />
                {table.name}
              </>
            }
          >
            <Relation {...table} pk={table.primaryKey} />
          </Panel>
        ))}
      </div>
    </>
  );
}
function IndexCost({ s, send, t }: ViewProps<IndexState, IndexAction>) {
  const { metrics: m, mode } = s;
  const write = mode === 'insert-write';
  const series = [
    [write ? t('Tanpa indeks', 'No index') : 'Table scan', m.tableScanPages, accent],
    [write ? t('Dengan indeks', 'With indexes') : 'B+Tree index', m.indexPages, change],
  ] as const;
  return (
    <Panel
      title={t('Akses halaman', 'Page accesses')}
      extra={<Badge>{t('Model ilustratif', 'Illustrative Model')}</Badge>}
    >
      <div className="row compact">
        {(['equality-unique', 'range-selectivity', 'insert-write'] as const).map((v, i) => (
          <button key={v} aria-pressed={mode === v} onClick={() => send({ type: 'configure', mode: v })}>
            {
              [
                t('Kunci unik', 'Unique equality'),
                t('Rentang', 'Range selectivity'),
                t('Sisipkan', 'Insert write'),
              ][i]
            }
          </button>
        ))}
      </div>
      <Stats
        items={[
          [t('Baris', 'Rows'), s.totalRows],
          [t('Baris / halaman', 'Rows / page'), s.rowsPerPage],
          ['Fanout', s.fanout],
          [t('Baris cocok', 'Matched rows'), m.matchedRows],
        ]}
      />
      <div style={grid(13)}>
        <Percent
          label={t('Selektivitas rentang', 'Range selectivity')}
          min={1}
          value={s.selectivityPercent}
          update={(selectivityPercent) =>
            send({ type: 'configure', mode: 'range-selectivity', selectivityPercent })
          }
        />
        <label style={field}>
          {t('Jumlah indeks saat insert', 'Index count on insert')}
          <select
            value={s.indexCount}
            onChange={(e) =>
              send({ type: 'configure', mode: 'insert-write', indexCount: Number(e.target.value) })
            }
          >
            {Array.from({ length: 11 }, (_, i) => (
              <option key={i}>{i}</option>
            ))}
          </select>
        </label>
      </div>
      <div style={grid(10)}>
        {series.map(([label, pages, color]) => (
          <div key={label} className="box stack">
            <b>{label}</b>
            <strong style={{ font: 'bold 1.8rem var(--mono)', color: color === change ? danger : accent }}>
              {pages}
            </strong>
            <Meter value={pages} max={Math.max(m.indexPages, m.tableScanPages)} color={color} />
            <small>
              {pages === Math.min(m.indexPages, m.tableScanPages)
                ? m.fasterStrategy === 'tie'
                  ? t('Setara', 'Tie')
                  : t('Akses terendah', 'Fewest accesses')
                : '+' + Math.abs(m.indexPages - m.tableScanPages)}
            </small>
          </div>
        ))}
      </div>
    </Panel>
  );
}
function Transactions({ s, send, t }: ViewProps<TxState, TxAction>) {
  const { A, B } = s.committed;
  return (
    <>
      <Panel
        title={
          <>
            <Database />
            {t('Basis data tersimpan', 'Committed database')}
          </>
        }
        extra={
          s.dirtyReadObserved && (
            <Badge color={danger}>{t('Dirty read terdeteksi', 'Dirty read observed')}</Badge>
          )
        }
      >
        <Stats
          items={[
            ['A', A],
            ['B', B],
            ['Total = A + B', A + B, ok],
          ]}
        />
        <Pick
          label={t('Tingkat isolasi', 'Isolation level')}
          value={s.isolation}
          options={['READ_UNCOMMITTED', 'READ_COMMITTED', 'REPEATABLE_READ'] as const}
          onPick={(isolation) => send({ type: 'set_isolation', isolation })}
        />
      </Panel>
      <div style={grid(17)}>
        {[s.s1, s.s2].map(({ id, active, uncommitted: u, snapshot, readHistory }) => (
          <Panel
            key={id}
            title={id}
            extra={
              <Badge color={active ? ok : muted}>{active ? t('Aktif', 'Active') : t('Siaga', 'Idle')}</Badge>
            }
          >
            <div className="phase">
              {t('Belum tersimpan', 'Uncommitted')}
              <br />
              <code>{u ? 'A = ' + u.A + ' · B = ' + u.B : '—'}</code>
            </div>
            {active && snapshot && (
              <small>
                Snapshot · A = {snapshot.A} · B = {snapshot.B}
              </small>
            )}
            <div>
              {t('Riwayat baca A', 'Read A history')} <code>{readHistory.join(' → ') || '—'}</code>
            </div>
            <fieldset className="row compact" aria-label={id} style={{ margin: 0, border: 0, padding: 0 }}>
              {(['begin', 'transfer_30', 'read_a', 'commit', 'rollback'] as const).map((type, i) => (
                <button
                  key={type}
                  className={type === 'begin' && !active ? 'primary' : undefined}
                  disabled={type === 'begin' ? active : type !== 'read_a' && !active}
                  onClick={() => send({ type, session: id })}
                >
                  {['BEGIN', 'Transfer 30', t('Baca A', 'Read A'), 'COMMIT', 'ROLLBACK'][i]}
                </button>
              ))}
            </fieldset>
          </Panel>
        ))}
      </div>
    </>
  );
}

function Erd({ s, send, t }: ViewProps<ErdState, ErdAction>) {
  const messages = {
    missing_pk: t('PK belum ada', 'Missing PK'),
    fk_type_mismatch: t('Tipe FK tidak cocok', 'FK type mismatch'),
    fk_non_key: t('FK mengacu ke kolom nonkunci', 'FK references a non-key column'),
    unresolved_m_n: t('Perlu tabel penghubung', 'Junction table required'),
  };
  return (
    <>
      <div className="row">
        {s.relations.map((r) => (
          <div className="row" key={r.id}>
            {r.from} <Badge color={r.cardinality === 'M:N' ? danger : accent}>{r.cardinality}</Badge> {r.to}
          </div>
        ))}
      </div>
      <div style={grid(14)}>
        {s.entities.map((e) => (
          <Panel
            key={e.name}
            title={
              <>
                <Table2 />
                {e.name}
              </>
            }
          >
            {e.columns.map((c) => (
              <div key={c.name} style={{ borderTop: '1px solid var(--line)', paddingTop: '.45rem' }}>
                <div className="row compact">
                  <b className="mono">{c.name}</b>
                  {c.isPk && <Badge>PK</Badge>}
                  {c.fkTarget && <Badge color={ok}>FK</Badge>}
                  <small>{c.type}</small>
                </div>
                {c.fkTarget && (
                  <small>
                    → {c.fkTarget.entity}.{c.fkTarget.column}
                  </small>
                )}
                {!c.isPk && (
                  <button onClick={() => send({ type: 'add_pk', entity: e.name, column: c.name })}>
                    {t('Tambah PK', 'Add PK')} · {e.name}.{c.name}
                  </button>
                )}
              </div>
            ))}
          </Panel>
        ))}
      </div>
      <Panel
        title={t('Diagnostik skema', 'Schema diagnostics')}
        extra={<Badge color={s.issues.length ? danger : ok}>{s.issues.length || t('Valid', 'Valid')}</Badge>}
      >
        {s.issues.map((issue, i) => {
          const entity = s.entities.find((e) => e.name === issue.entity);
          const fk = entity?.columns.find((c) => {
            const target = c.fkTarget;
            if (!target) return false;
            const referenced = s.entities
              .find((e) => e.name === target.entity)
              ?.columns.find((col) => col.name === target.column);
            return referenced?.isPk && referenced.type !== c.type;
          });
          return (
            <div className="phase" key={i}>
              <div className="row spread">
                <b>
                  {issue.entity} · {messages[issue.code]}
                </b>
                {issue.code === 'unresolved_m_n' && (
                  <button onClick={() => send({ type: 'resolve_many_to_many' })}>
                    {t('Urai M:N', 'Resolve M:N')} → KRS
                  </button>
                )}
                {issue.code === 'fk_type_mismatch' && fk && (
                  <button
                    onClick={() =>
                      send({ type: 'fix_fk_type', entity: issue.entity, column: fk.name, newType: 'INTEGER' })
                    }
                  >
                    {t('Perbaiki tipe FK', 'Fix FK type')} → INTEGER
                  </button>
                )}
              </div>
              {issue.code === 'fk_type_mismatch' && <code>{issue.detail}</code>}
            </div>
          );
        })}
        {!s.issues.length && (
          <div className="pass">{t('Semua pemeriksaan skema lulus.', 'All schema checks passed.')}</div>
        )}
      </Panel>
    </>
  );
}
export function DomainDRenderer({ moduleId, state, locale, dispatch }: DomainRendererProps) {
  const props = { send: dispatch, t: translate(locale) };
  const s = state as { presetId: string };
  return (
    <div className="stack" style={{ gap: '.8rem' }} key={s.presetId}>
      {moduleId === 'D01' && <Sql {...props} s={s as SqlState} key={(s as SqlState).lastQuery} />}
      {moduleId === 'D02' && <Join {...props} s={s as JoinState} />}
      {moduleId === 'D03' && <Norm {...props} s={s as NormState} />}
      {moduleId === 'D04' && <IndexCost {...props} s={s as IndexState} />}
      {moduleId === 'D05' && <Transactions {...props} s={s as TxState} />}
      {moduleId === 'D06' && <Erd {...props} s={s as ErdState} />}
    </div>
  );
}
