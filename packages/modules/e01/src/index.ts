import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';

export type SimplexTableau = {
  iteration: number;
  columns: string[];
  basis: string[];
  /** rows[i] = coefficients for each column + RHS as last entry; last row is objective z. */
  rows: number[][];
  enteringCol: number | null;
  leavingRow: number | null;
  ratios: (number | null)[];
  status: 'in_progress' | 'optimal' | 'unbounded' | 'needs_phase1';
  solution: Record<string, number>;
  zValue: number;
  degenerate: boolean;
};

export type SimplexState = {
  presetId: string;
  tableaux: SimplexTableau[];
  cursor: number;
  current: SimplexTableau;
};

export type SimplexAction =
  | { type: 'pivot_step' }
  | { type: 'solve_all' }
  | { type: 'load_problem'; c: number[]; a: number[][]; b: number[]; hasGeConstraint?: boolean };

const LIMITS: InputLimits = { maxItems: 6, maxSteps: 40, maxLength: 64, reasonKey: 'e01.err.limitReason' };
const EPS = 1e-9;

function r4(v: number): number {
  const rounded = Math.round(v * 10_000) / 10_000;
  return Object.is(rounded, -0) ? 0 : rounded;
}

function buildInitialTableau(c: number[], a: number[][], b: number[], hasGe = false): SimplexTableau {
  const n = c.length;
  const varNames = n === 2 ? ['x', 'y'] : c.map((_, i) => `x${i + 1}`);
  const slackNames = a.map((_, i) => `s${i + 1}`);
  const columns = [...varNames, ...slackNames, 'RHS'];

  if (hasGe || b.some((rhs) => rhs < 0)) {
    return {
      iteration: 0,
      columns,
      basis: slackNames,
      rows: [],
      enteringCol: null,
      leavingRow: null,
      ratios: [],
      status: 'needs_phase1',
      solution: {},
      zValue: 0,
      degenerate: false,
    };
  }

  const rows: number[][] = a.map((row, i) => [
    ...row,
    ...slackNames.map((_, j) => (i === j ? 1 : 0)),
    b[i]!,
  ]);
  rows.push([...c.map((v) => -v), ...slackNames.map(() => 0), 0]);

  return analyzeTableau(0, columns, slackNames, rows);
}

function analyzeTableau(
  iteration: number,
  columns: string[],
  basis: string[],
  rows: number[][],
): SimplexTableau {
  const m = rows.length - 1;
  const rhsIdx = columns.length - 1;
  const zRow = rows[m]!;

  // Dantzig's rule: most negative reduced cost (tie-break smallest column index)
  let enteringCol: number | null = null;
  let minCoeff = -EPS;
  for (let j = 0; j < rhsIdx; j += 1) {
    if (zRow[j]! < minCoeff) {
      minCoeff = zRow[j]!;
      enteringCol = j;
    }
  }

  const solution: Record<string, number> = {};
  for (let j = 0; j < rhsIdx; j += 1) solution[columns[j]!] = 0;
  let degenerate = false;
  for (let i = 0; i < m; i += 1) {
    const val = r4(rows[i]![rhsIdx]!);
    solution[basis[i]!] = val;
    if (Math.abs(val) < EPS) degenerate = true;
  }

  if (enteringCol === null) {
    return {
      iteration,
      columns,
      basis,
      rows: rows.map((r) => r.map(r4)),
      enteringCol: null,
      leavingRow: null,
      ratios: Array.from({ length: m }, () => null),
      status: 'optimal',
      solution,
      zValue: r4(zRow[rhsIdx]!),
      degenerate,
    };
  }

  // Minimum ratio test (tie-break smallest row index / Bland-style)
  const ratios: (number | null)[] = [];
  let leavingRow: number | null = null;
  let bestRatio = Infinity;
  let ratioTies = 0;
  for (let i = 0; i < m; i += 1) {
    const coeff = rows[i]![enteringCol]!;
    if (coeff > EPS) {
      const ratio = rows[i]![rhsIdx]! / coeff;
      ratios.push(r4(ratio));
      if (ratio < bestRatio - EPS) {
        bestRatio = ratio;
        leavingRow = i;
        ratioTies = 1;
      } else if (Math.abs(ratio - bestRatio) <= EPS) {
        ratioTies += 1;
      }
    } else {
      ratios.push(null);
    }
  }

  if (leavingRow === null) {
    return {
      iteration,
      columns,
      basis,
      rows: rows.map((r) => r.map(r4)),
      enteringCol,
      leavingRow: null,
      ratios,
      status: 'unbounded',
      solution,
      zValue: r4(zRow[rhsIdx]!),
      degenerate,
    };
  }

  return {
    iteration,
    columns,
    basis,
    rows: rows.map((r) => r.map(r4)),
    enteringCol,
    leavingRow,
    ratios,
    status: 'in_progress',
    solution,
    zValue: r4(zRow[rhsIdx]!),
    degenerate: degenerate || ratioTies > 1,
  };
}

export function performSimplexPivot(tab: SimplexTableau): SimplexTableau {
  if (tab.status !== 'in_progress' || tab.enteringCol === null || tab.leavingRow === null) return tab;
  const rows = tab.rows.map((r) => r.slice());
  const basis = tab.basis.slice();
  const pr = tab.leavingRow;
  const pc = tab.enteringCol;
  const pivot = rows[pr]![pc]!;

  for (let j = 0; j < rows[pr]!.length; j += 1) rows[pr]![j] = rows[pr]![j]! / pivot;
  for (let i = 0; i < rows.length; i += 1) {
    if (i === pr) continue;
    const factor = rows[i]![pc]!;
    if (Math.abs(factor) < EPS) continue;
    for (let j = 0; j < rows[i]!.length; j += 1) {
      rows[i]![j] = rows[i]![j]! - factor * rows[pr]![j]!;
    }
  }
  basis[pr] = tab.columns[pc]!;
  return analyzeTableau(tab.iteration + 1, tab.columns, basis, rows);
}

function initPreset(presetId: string): SimplexState {
  let initial: SimplexTableau;
  if (presetId === 'degenerate') {
    // ORC-E01 degeneracy: max 2x+y s.t. x<=2, x+y<=2, y<=3
    initial = buildInitialTableau([2, 1], [[1, 0], [1, 1], [0, 1]], [2, 2, 3]);
  } else if (presetId === 'unbounded') {
    initial = buildInitialTableau([1, 1], [[1, -1]], [1]);
  } else if (presetId === 'needs-phase1') {
    initial = buildInitialTableau([3, 2], [[1, 1]], [2], true);
  } else {
    // Default ORC-E01: max 3x+2y s.t. x+y<=4, x<=2, y<=3 -> opt 10 at (2,2)
    initial = buildInitialTableau([3, 2], [[1, 1], [1, 0], [0, 1]], [4, 2, 3]);
  }
  return { presetId, tableaux: [initial], cursor: 0, current: initial };
}

export const E01_PRESETS: PresetDef<SimplexState, SimplexAction>[] = [
  {
    id: 'oracle-standard',
    titleKey: 'e01.preset.standard.title',
    descriptionKey: 'e01.preset.standard.desc',
    seed: 1,
    guidedSteps: [{ type: 'pivot_step' }, { type: 'pivot_step' }],
  },
  { id: 'degenerate', titleKey: 'e01.preset.degenerate.title', descriptionKey: 'e01.preset.degenerate.desc', seed: 2 },
  { id: 'unbounded', titleKey: 'e01.preset.unbounded.title', descriptionKey: 'e01.preset.unbounded.desc', seed: 3 },
  { id: 'needs-phase1', titleKey: 'e01.preset.phase1.title', descriptionKey: 'e01.preset.phase1.desc', seed: 4 },
];

export const e01Simulator: Simulator<SimplexState, SimplexAction> = {
  id: 'E01',
  version: 1,
  limits: LIMITS,
  presets: E01_PRESETS,
  init: (presetId) => initPreset(presetId),

  validate(state, action): string[] {
    if (action.type === 'pivot_step' || action.type === 'solve_all') {
      if (state.current.status === 'needs_phase1') return ['e01.err.phase1Required'];
    }
    if (action.type === 'load_problem') {
      if (action.hasGeConstraint || action.b.some((v) => v < 0)) return ['e01.err.phase1Required'];
    }
    return [];
  },

  apply(state, action): Step<SimplexState> {
    if (action.type === 'load_problem') {
      const init = buildInitialTableau(action.c, action.a, action.b, action.hasGeConstraint);
      const after: SimplexState = { presetId: state.presetId, tableaux: [init], cursor: 0, current: init };
      return {
        id: '',
        index: 0,
        actionLabel: 'e01.act.load',
        before: state,
        after,
        changed: ['current'],
        unchanged: [],
        explanationKey: 'e01.exp.loaded',
        params: {},
        highlights: ['simplex-tableau'],
        isSimulatorControl: true,
      };
    }

    const next = structuredClone(state);
    if (action.type === 'solve_all') {
      let guard = 0;
      while (next.current.status === 'in_progress' && guard < 20) {
        const pivoted = performSimplexPivot(next.current);
        next.tableaux.push(pivoted);
        next.current = pivoted;
        next.cursor = next.tableaux.length - 1;
        guard += 1;
      }
    } else if (next.current.status === 'in_progress') {
      const pivoted = performSimplexPivot(next.current);
      next.tableaux.push(pivoted);
      next.current = pivoted;
      next.cursor = next.tableaux.length - 1;
    }

    return {
      id: '',
      index: 0,
      actionLabel: action.type === 'solve_all' ? 'e01.act.solveAll' : 'e01.act.pivot',
      before: state,
      after: next,
      changed: ['current', 'cursor'],
      unchanged: [],
      explanationKey:
        next.current.status === 'optimal'
          ? 'e01.exp.optimal'
          : next.current.status === 'unbounded'
            ? 'e01.exp.unbounded'
            : 'e01.exp.pivot',
      params: { iter: next.current.iteration, z: next.current.zValue },
      highlights: ['simplex-tableau'],
      predictionPromptKey: state.cursor === 0 ? 'e01.pred.leavingVar' : undefined,
    };
  },

  grade(state, challengeId): GradeResult {
    if (challengeId === 'e01-ch-optimum') {
      const ok =
        state.current.status === 'optimal' &&
        state.current.zValue === 10 &&
        state.current.solution.x === 2 &&
        state.current.solution.y === 2;
      return ok ? { passed: true, feedbackKey: 'e01.grade.pass' } : { passed: false, feedbackKey: 'e01.grade.fail' };
    }
    if (challengeId === 'e01-ch-degenerate') {
      const ok = state.current.status === 'optimal' && state.tableaux.some((t) => t.degenerate);
      return ok ? { passed: true, feedbackKey: 'e01.grade.pass' } : { passed: false, feedbackKey: 'e01.grade.fail' };
    }
    return { passed: false, feedbackKey: 'e01.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    return {
      iteration: state.current.iteration,
      status: state.current.status,
      z: state.current.zValue,
      x: state.current.solution.x ?? 0,
      y: state.current.solution.y ?? 0,
    };
  },
};
