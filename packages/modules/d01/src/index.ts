import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';

export type SqlValue = string | number | null;
export type SqlRow = Record<string, SqlValue>;
export type SqlTable = { name: string; columns: string[]; rows: SqlRow[] };

export type SqlResult = {
  columns: string[];
  rows: SqlRow[];
  affectedRows: number;
  message: string;
};

export type SqlState = {
  presetId: string;
  tables: Record<string, SqlTable>;
  lastQuery: string;
  lastResult: SqlResult | null;
  lastError: string | null;
  history: string[];
};

export type SqlAction = { type: 'execute'; sql: string };

const LIMITS: InputLimits = { maxItems: 50, maxSteps: 100, maxLength: 500, reasonKey: 'd01.err.limitReason' };
const FORBIDDEN_SQL = /\b(attach|detach|pragma|load_extension|drop\s+database|create\s+trigger|vacuum)\b/i;

function seedTables(): Record<string, SqlTable> {
  return {
    mahasiswa: {
      name: 'mahasiswa',
      columns: ['nim', 'nama', 'prodi', 'angkatan'],
      rows: [
        { nim: 101, nama: 'Ani', prodi: 'IF', angkatan: 2024 },
        { nim: 102, nama: 'Budi', prodi: 'IF', angkatan: 2023 },
        { nim: 103, nama: 'Citra', prodi: 'SI', angkatan: 2024 },
        { nim: 104, nama: 'Dedi', prodi: 'SI', angkatan: 2024 },
        { nim: 105, nama: 'Eka', prodi: 'IF', angkatan: 2025 },
      ],
    },
    krs: {
      name: 'krs',
      columns: ['nim', 'kode_mk', 'nilai'],
      rows: [
        { nim: 101, kode_mk: 'IF101', nilai: 85 },
        { nim: 101, kode_mk: 'IF102', nilai: null },
        { nim: 102, kode_mk: 'IF101', nilai: 70 },
        { nim: 103, kode_mk: 'IF102', nilai: 90 },
      ],
    },
  };
}

function parseLiteral(raw: string): SqlValue {
  const s = raw.trim();
  if (/^null$/i.test(s)) return null;
  if ((s.startsWith("'") && s.endsWith("'")) || (s.startsWith('"') && s.endsWith('"'))) {
    return s.slice(1, -1);
  }
  const num = Number(s);
  return Number.isNaN(num) ? s : num;
}

function evalWhere(row: SqlRow, whereClause: string | undefined): boolean {
  if (!whereClause || !whereClause.trim()) return true;
  const parts = whereClause.split(/\s+AND\s+/i);
  return parts.every((cond) => {
    const isNull = cond.match(/^(\w+)\s+IS\s+(NOT\s+)?NULL$/i);
    if (isNull) {
      const val = row[isNull[1]!.toLowerCase()];
      return isNull[2] ? val !== null : val === null;
    }
    const cmp = cond.match(/^(\w+)\s*(=|!=|<>|>=|<=|>|<)\s*(.+)$/);
    if (!cmp) return false;
    const colVal = row[cmp[1]!.toLowerCase()];
    const target = parseLiteral(cmp[3]!);
    if (colVal === null || target === null) return false;
    switch (cmp[2]) {
      case '=':
        return colVal === target;
      case '!=':
      case '<>':
        return colVal !== target;
      case '>':
        return Number(colVal) > Number(target);
      case '<':
        return Number(colVal) < Number(target);
      case '>=':
        return Number(colVal) >= Number(target);
      case '<=':
        return Number(colVal) <= Number(target);
      default:
        return false;
    }
  });
}

function computeAggregate(expr: string, rows: SqlRow[]): SqlValue {
  const m = expr.trim().match(/^(COUNT|SUM|AVG|MIN|MAX)\(\s*(\*|\w+)\s*\)$/i);
  if (!m) return null;
  const fn = m[1]!.toUpperCase();
  const col = m[2]!.toLowerCase();
  if (fn === 'COUNT') {
    return col === '*' ? rows.length : rows.filter((r) => r[col] !== null && r[col] !== undefined).length;
  }
  const nums = rows.map((r) => r[col]).filter((v): v is number => typeof v === 'number');
  if (nums.length === 0) return null;
  if (fn === 'SUM') return nums.reduce((a, b) => a + b, 0);
  if (fn === 'AVG') return Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 10000) / 10000;
  if (fn === 'MIN') return Math.min(...nums);
  return Math.max(...nums);
}

/** Pure, sandboxed local SQL evaluator (SELECT, WHERE, GROUP BY, ORDER BY, INSERT, UPDATE, DELETE). */
export function executeLocalSql(
  tables: Record<string, SqlTable>,
  rawSql: string,
): { ok: true; tables: Record<string, SqlTable>; result: SqlResult } | { ok: false; errorKey: string } {
  const sql = rawSql.trim().replace(/;+\s*$/, '');
  if (!sql || sql.length > LIMITS.maxLength) return { ok: false, errorKey: 'd01.err.invalidQuery' };
  if (FORBIDDEN_SQL.test(sql)) return { ok: false, errorKey: 'd01.err.forbiddenSql' };

  const nextTables = structuredClone(tables);

  // SELECT
  const sel = sql.match(
    /^SELECT\s+(.+?)\s+FROM\s+(\w+)(?:\s+WHERE\s+(.+?))?(?:\s+GROUP\s+BY\s+(\w+))?(?:\s+ORDER\s+BY\s+(\w+)(?:\s+(ASC|DESC))?)?$/i,
  );
  if (sel) {
    const [, projRaw, tableRaw, whereRaw, groupColRaw, orderColRaw, orderDirRaw] = sel;
    const table = nextTables[tableRaw!.toLowerCase()];
    if (!table) return { ok: false, errorKey: 'd01.err.tableNotFound' };

    const filtered = table.rows.filter((r) => evalWhere(r, whereRaw));
    const projs = projRaw!.split(',').map((s) => s.trim());
    const hasAgg = projs.some((p) => /^(COUNT|SUM|AVG|MIN|MAX)\(/i.test(p));

    let outRows: SqlRow[] = [];
    let outCols: string[] = [];

    if (groupColRaw) {
      const gCol = groupColRaw.toLowerCase();
      const groups = new Map<string, SqlRow[]>();
      for (const r of filtered) {
        const key = String(r[gCol] ?? 'NULL');
        groups.set(key, [...(groups.get(key) ?? []), r]);
      }
      outCols = projs;
      for (const grpRows of groups.values()) {
        const obj: SqlRow = {};
        for (const p of projs) {
          obj[p] = /^(COUNT|SUM|AVG|MIN|MAX)\(/i.test(p) ? computeAggregate(p, grpRows) : (grpRows[0]?.[p.toLowerCase()] ?? null);
        }
        outRows.push(obj);
      }
    } else if (hasAgg) {
      outCols = projs;
      const obj: SqlRow = {};
      for (const p of projs) {
        obj[p] = /^(COUNT|SUM|AVG|MIN|MAX)\(/i.test(p) ? computeAggregate(p, filtered) : (filtered[0]?.[p.toLowerCase()] ?? null);
      }
      outRows = [obj];
    } else if (projs.length === 1 && projs[0] === '*') {
      outCols = table.columns.slice();
      outRows = filtered.map((r) => ({ ...r }));
    } else {
      outCols = projs.map((p) => p.toLowerCase());
      outRows = filtered.map((r) => {
        const obj: SqlRow = {};
        for (const c of outCols) obj[c] = r[c] ?? null;
        return obj;
      });
    }

    if (orderColRaw) {
      const oCol = outCols.find((c) => c.toLowerCase() === orderColRaw.toLowerCase()) ?? orderColRaw.toLowerCase();
      const dir = orderDirRaw?.toUpperCase() === 'DESC' ? -1 : 1;
      outRows.sort((a, b) => {
        const va = a[oCol];
        const vb = b[oCol];
        if (va === vb) return 0;
        if (va === null || va === undefined) return 1;
        if (vb === null || vb === undefined) return -1;
        return String(va).localeCompare(String(vb), undefined, { numeric: true }) * dir;
      });
    }

    return {
      ok: true,
      tables: nextTables,
      result: { columns: outCols, rows: outRows, affectedRows: 0, message: `${outRows.length} row(s)` },
    };
  }

  // INSERT INTO table (cols) VALUES (vals)
  const ins = sql.match(/^INSERT\s+INTO\s+(\w+)\s*\(([^)]+)\)\s*VALUES\s*\(([^)]+)\)$/i);
  if (ins) {
    const table = nextTables[ins[1]!.toLowerCase()];
    if (!table) return { ok: false, errorKey: 'd01.err.tableNotFound' };
    if (table.rows.length >= LIMITS.maxItems) return { ok: false, errorKey: 'd01.err.limitReason' };
    const cols = ins[2]!.split(',').map((c) => c.trim().toLowerCase());
    const vals = ins[3]!.split(',').map(parseLiteral);
    if (cols.length !== vals.length) return { ok: false, errorKey: 'd01.err.invalidQuery' };
    const row: SqlRow = {};
    for (const c of table.columns) row[c] = null;
    cols.forEach((c, i) => {
      row[c] = vals[i] ?? null;
    });
    table.rows.push(row);
    return {
      ok: true,
      tables: nextTables,
      result: { columns: table.columns, rows: [row], affectedRows: 1, message: '1 row inserted' },
    };
  }

  // UPDATE table SET col=val WHERE ...
  const upd = sql.match(/^UPDATE\s+(\w+)\s+SET\s+(\w+)\s*=\s*(.+?)(?:\s+WHERE\s+(.+))?$/i);
  if (upd) {
    const table = nextTables[upd[1]!.toLowerCase()];
    if (!table) return { ok: false, errorKey: 'd01.err.tableNotFound' };
    const col = upd[2]!.toLowerCase();
    const val = parseLiteral(upd[3]!);
    let affected = 0;
    for (const r of table.rows) {
      if (evalWhere(r, upd[4])) {
        r[col] = val;
        affected += 1;
      }
    }
    return {
      ok: true,
      tables: nextTables,
      result: { columns: table.columns, rows: table.rows.slice(), affectedRows: affected, message: `${affected} row(s) updated` },
    };
  }

  // DELETE FROM table [WHERE ...]
  const del = sql.match(/^DELETE\s+FROM\s+(\w+)(?:\s+WHERE\s+(.+))?$/i);
  if (del) {
    const table = nextTables[del[1]!.toLowerCase()];
    if (!table) return { ok: false, errorKey: 'd01.err.tableNotFound' };
    const before = table.rows.length;
    table.rows = table.rows.filter((r) => !evalWhere(r, del[2]));
    const affected = before - table.rows.length;
    return {
      ok: true,
      tables: nextTables,
      result: { columns: table.columns, rows: table.rows.slice(), affectedRows: affected, message: `${affected} row(s) deleted` },
    };
  }

  return { ok: false, errorKey: 'd01.err.invalidQuery' };
}

function initPreset(presetId: string): SqlState {
  return {
    presetId,
    tables: seedTables(),
    lastQuery:
      presetId === 'null-aggregate'
        ? 'SELECT COUNT(*), COUNT(nilai), AVG(nilai) FROM krs'
        : 'SELECT prodi, COUNT(*) FROM mahasiswa GROUP BY prodi ORDER BY prodi',
    lastResult: null,
    lastError: null,
    history: [],
  };
}

export const D01_PRESETS: PresetDef<SqlState, SqlAction>[] = [
  {
    id: 'campus-seed',
    titleKey: 'd01.preset.campusSeed.title',
    descriptionKey: 'd01.preset.campusSeed.desc',
    seed: 1,
    guidedSteps: [{ type: 'execute', sql: 'SELECT prodi, COUNT(*) FROM mahasiswa GROUP BY prodi ORDER BY prodi' }],
  },
  { id: 'null-aggregate', titleKey: 'd01.preset.nullAggregate.title', descriptionKey: 'd01.preset.nullAggregate.desc', seed: 2 },
];

export const d01Simulator: Simulator<SqlState, SqlAction> = {
  id: 'D01',
  version: 1,
  limits: LIMITS,
  presets: D01_PRESETS,
  init: (presetId) => initPreset(presetId),

  validate(_state, action): string[] {
    if (action.sql.trim().length === 0) return ['d01.err.invalidQuery'];
    if (action.sql.length > LIMITS.maxLength) return ['d01.err.limitReason'];
    if (FORBIDDEN_SQL.test(action.sql)) return ['d01.err.forbiddenSql'];
    return [];
  },

  apply(state, action): Step<SqlState> {
    const exec = executeLocalSql(state.tables, action.sql);
    if (!exec.ok) {
      const after: SqlState = { ...state, lastQuery: action.sql, lastError: exec.errorKey };
      return {
        id: '',
        index: 0,
        actionLabel: 'd01.act.execute',
        before: state,
        after,
        changed: ['lastError'],
        unchanged: ['tables'],
        explanationKey: exec.errorKey,
        params: {},
        highlights: ['sql-editor'],
      };
    }
    const after: SqlState = {
      ...state,
      tables: exec.tables,
      lastQuery: action.sql,
      lastResult: exec.result,
      lastError: null,
      history: [...state.history.slice(-19), action.sql],
    };
    return {
      id: '',
      index: 0,
      actionLabel: 'd01.act.execute',
      before: state,
      after,
      changed: ['lastResult'],
      unchanged: [],
      explanationKey: 'd01.exp.executed',
      params: { rows: exec.result.rows.length, affected: exec.result.affectedRows },
      highlights: ['sql-result'],
      predictionPromptKey: state.history.length === 0 ? 'd01.pred.nullCount' : undefined,
    };
  },

  grade(state, challengeId): GradeResult {
    if (challengeId === 'd01-ch-group-by') {
      const rows = state.lastResult?.rows ?? [];
      const ok =
        rows.length === 2 &&
        rows.some((r) => Object.values(r).includes('IF') && Object.values(r).includes(3)) &&
        rows.some((r) => Object.values(r).includes('SI') && Object.values(r).includes(2));
      return ok ? { passed: true, feedbackKey: 'd01.grade.pass' } : { passed: false, feedbackKey: 'd01.grade.fail' };
    }
    if (challengeId === 'd01-ch-update-row') {
      const row105 = state.tables.mahasiswa?.rows.find((r) => r.nim === 105);
      return row105?.prodi === 'TI'
        ? { passed: true, feedbackKey: 'd01.grade.pass' }
        : { passed: false, feedbackKey: 'd01.grade.fail' };
    }
    return { passed: false, feedbackKey: 'd01.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    return {
      mahasiswaRows: state.tables.mahasiswa?.rows.length ?? 0,
      krsRows: state.tables.krs?.rows.length ?? 0,
      lastResultRows: state.lastResult?.rows.length ?? 0,
      queriesRun: state.history.length,
    };
  },
};
