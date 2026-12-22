import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';

export type LpConstraint = {
  id: string;
  a: number;
  b: number;
  op: '<=' | '>=';
  rhs: number;
};

export type LpPoint = { x: number; y: number; z: number };

export type LpClassification =
  | 'bounded'
  | 'multiple_optima'
  | 'infeasible'
  | 'unbounded_objective'
  | 'unbounded_region_bounded_opt';

export type LpSolution = {
  classification: LpClassification;
  vertices: LpPoint[];
  optimalVertices: LpPoint[];
  optimumValue: number | null;
  regionUnbounded: boolean;
};

export type Lp2dState = {
  presetId: string;
  sense: 'max' | 'min';
  cx: number;
  cy: number;
  constraints: LpConstraint[];
  solution: LpSolution | null;
  selectedVertexIndex: number | null;
};

export type Lp2dAction =
  | { type: 'evaluate' }
  | { type: 'set_objective'; sense: 'max' | 'min'; cx: number; cy: number }
  | { type: 'update_constraint'; id: string; a: number; b: number; op: '<=' | '>='; rhs: number }
  | { type: 'select_vertex'; index: number };

const LIMITS: InputLimits = {
  maxItems: 8,
  maxSteps: 80,
  maxLength: 64,
  reasonKey: 'e02.err.limitReason',
};

const EPS = 1e-7;
const BOUND_BOX = 1e5;

function round4(n: number): number {
  return Math.round(n * 10_000) / 10_000;
}

function satisfiesAll(x: number, y: number, constraints: readonly LpConstraint[]): boolean {
  if (x < -EPS || y < -EPS) return false;
  for (const c of constraints) {
    const val = c.a * x + c.b * y;
    if (c.op === '<=' && val > c.rhs + EPS) return false;
    if (c.op === '>=' && val < c.rhs - EPS) return false;
  }
  return true;
}

function solveHalfPlanes(
  constraints: readonly LpConstraint[],
  sense: 'max' | 'min',
  cx: number,
  cy: number,
  boxLimit: number,
): LpPoint[] {
  const lines: Array<{ a: number; b: number; rhs: number }> = [
    { a: 1, b: 0, rhs: 0 }, // x = 0
    { a: 0, b: 1, rhs: 0 }, // y = 0
    { a: 1, b: 0, rhs: boxLimit },
    { a: 0, b: 1, rhs: boxLimit },
    ...constraints.map((c) => ({ a: c.a, b: c.b, rhs: c.rhs })),
  ];
  const fullConstraints: LpConstraint[] = [
    ...constraints,
    { id: '_bx', a: 1, b: 0, op: '<=', rhs: boxLimit },
    { id: '_by', a: 0, b: 1, op: '<=', rhs: boxLimit },
  ];

  const pts: LpPoint[] = [];
  for (let i = 0; i < lines.length; i += 1) {
    for (let j = i + 1; j < lines.length; j += 1) {
      const l1 = lines[i]!;
      const l2 = lines[j]!;
      const det = l1.a * l2.b - l2.a * l1.b;
      if (Math.abs(det) < EPS) continue;
      const x = (l1.rhs * l2.b - l2.rhs * l1.b) / det;
      const y = (l1.a * l2.rhs - l2.a * l1.rhs) / det;
      if (!satisfiesAll(x, y, fullConstraints)) continue;
      const rx = Math.abs(x) < EPS ? 0 : round4(x);
      const ry = Math.abs(y) < EPS ? 0 : round4(y);
      if (!pts.some((p) => Math.abs(p.x - rx) < 1e-4 && Math.abs(p.y - ry) < 1e-4)) {
        pts.push({ x: rx, y: ry, z: round4(cx * rx + cy * ry) });
      }
    }
  }

  // Order polygon counter-clockwise around centroid for clean SVG rendering
  if (pts.length > 2) {
    const mx = pts.reduce((s, p) => s + p.x, 0) / pts.length;
    const my = pts.reduce((s, p) => s + p.y, 0) / pts.length;
    pts.sort((p1, p2) => Math.atan2(p1.y - my, p1.x - mx) - Math.atan2(p2.y - my, p2.x - mx));
  }
  void sense;
  return pts;
}

export function solveLp2d(
  constraints: readonly LpConstraint[],
  sense: 'max' | 'min',
  cx: number,
  cy: number,
): LpSolution {
  const pts1 = solveHalfPlanes(constraints, sense, cx, cy, BOUND_BOX);
  if (pts1.length === 0) {
    return {
      classification: 'infeasible',
      vertices: [],
      optimalVertices: [],
      optimumValue: null,
      regionUnbounded: false,
    };
  }

  const touchesBox = (p: LpPoint) => p.x >= BOUND_BOX - 1 || p.y >= BOUND_BOX - 1;
  const regionUnbounded = pts1.some(touchesBox);

  const pickBest = (pts: LpPoint[]) =>
    sense === 'max' ? Math.max(...pts.map((p) => p.z)) : Math.min(...pts.map((p) => p.z));

  const best1 = pickBest(pts1);
  if (regionUnbounded) {
    const pts2 = solveHalfPlanes(constraints, sense, cx, cy, BOUND_BOX * 2);
    const best2 = pickBest(pts2);
    const improved = sense === 'max' ? best2 > best1 + 1e-3 : best2 < best1 - 1e-3;
    if (improved) {
      const visibleVerts = pts1.filter((p) => !touchesBox(p));
      return {
        classification: 'unbounded_objective',
        vertices: visibleVerts,
        optimalVertices: [],
        optimumValue: null,
        regionUnbounded: true,
      };
    }
    const finiteVerts = pts1.filter((p) => !touchesBox(p));
    const optVerts = finiteVerts.filter((p) => Math.abs(p.z - best1) < 1e-4);
    return {
      classification: optVerts.length > 1 ? 'multiple_optima' : 'unbounded_region_bounded_opt',
      vertices: finiteVerts,
      optimalVertices: optVerts,
      optimumValue: round4(best1),
      regionUnbounded: true,
    };
  }

  const optVerts = pts1.filter((p) => Math.abs(p.z - best1) < 1e-4);
  return {
    classification: optVerts.length > 1 ? 'multiple_optima' : 'bounded',
    vertices: pts1,
    optimalVertices: optVerts,
    optimumValue: round4(best1),
    regionUnbounded: false,
  };
}

function buildPreset(presetId: string): Lp2dState {
  if (presetId === 'infeasible') {
    return {
      presetId,
      sense: 'max',
      cx: 3,
      cy: 2,
      constraints: [
        { id: 'c1', a: 1, b: 1, op: '<=', rhs: 1 },
        { id: 'c2', a: 1, b: 1, op: '>=', rhs: 3 },
      ],
      solution: null,
      selectedVertexIndex: null,
    };
  }
  if (presetId === 'unbounded-obj') {
    return {
      presetId,
      sense: 'max',
      cx: 1,
      cy: 1,
      constraints: [{ id: 'c1', a: 1, b: -1, op: '<=', rhs: 1 }],
      solution: null,
      selectedVertexIndex: null,
    };
  }
  if (presetId === 'multiple-optima') {
    return {
      presetId,
      sense: 'max',
      cx: 2,
      cy: 2,
      constraints: [
        { id: 'c1', a: 1, b: 1, op: '<=', rhs: 4 },
        { id: 'c2', a: 1, b: 0, op: '<=', rhs: 2 },
        { id: 'c3', a: 0, b: 1, op: '<=', rhs: 3 },
      ],
      solution: null,
      selectedVertexIndex: null,
    };
  }
  if (presetId === 'unbounded-bounded-opt') {
    return {
      presetId,
      sense: 'min',
      cx: 3,
      cy: 2,
      constraints: [{ id: 'c1', a: 1, b: 1, op: '>=', rhs: 2 }],
      solution: null,
      selectedVertexIndex: null,
    };
  }
  // Default: oracle-bounded matching E01 & E02
  return {
    presetId: 'oracle-bounded',
    sense: 'max',
    cx: 3,
    cy: 2,
    constraints: [
      { id: 'c1', a: 1, b: 1, op: '<=', rhs: 4 },
      { id: 'c2', a: 1, b: 0, op: '<=', rhs: 2 },
      { id: 'c3', a: 0, b: 1, op: '<=', rhs: 3 },
    ],
    solution: null,
    selectedVertexIndex: null,
  };
}

export const E02_PRESETS: PresetDef<Lp2dState, Lp2dAction>[] = [
  {
    id: 'oracle-bounded',
    titleKey: 'e02.preset.oracleBounded.title',
    descriptionKey: 'e02.preset.oracleBounded.desc',
    seed: 1,
    guidedSteps: [{ type: 'evaluate' }],
  },
  {
    id: 'infeasible',
    titleKey: 'e02.preset.infeasible.title',
    descriptionKey: 'e02.preset.infeasible.desc',
    seed: 2,
  },
  {
    id: 'unbounded-obj',
    titleKey: 'e02.preset.unboundedObj.title',
    descriptionKey: 'e02.preset.unboundedObj.desc',
    seed: 3,
  },
  {
    id: 'multiple-optima',
    titleKey: 'e02.preset.multipleOptima.title',
    descriptionKey: 'e02.preset.multipleOptima.desc',
    seed: 4,
  },
  {
    id: 'unbounded-bounded-opt',
    titleKey: 'e02.preset.unboundedBoundedOpt.title',
    descriptionKey: 'e02.preset.unboundedBoundedOpt.desc',
    seed: 5,
  },
];

export const e02Simulator: Simulator<Lp2dState, Lp2dAction> = {
  id: 'E02',
  version: 1,
  limits: LIMITS,
  presets: E02_PRESETS,

  init: (presetId) => buildPreset(presetId),

  validate(_state, action): string[] {
    if (action.type === 'set_objective') {
      if (!Number.isFinite(action.cx) || !Number.isFinite(action.cy)) return ['e02.err.invalidCoeff'];
    }
    if (action.type === 'update_constraint') {
      if (!Number.isFinite(action.a) || !Number.isFinite(action.b) || !Number.isFinite(action.rhs)) {
        return ['e02.err.invalidCoeff'];
      }
      if (action.a === 0 && action.b === 0) return ['e02.err.invalidCoeff'];
    }
    return [];
  },

  apply(state, action): Step<Lp2dState> {
    const next = structuredClone(state);
    if (action.type === 'set_objective') {
      next.sense = action.sense;
      next.cx = action.cx;
      next.cy = action.cy;
    } else if (action.type === 'update_constraint') {
      const idx = next.constraints.findIndex((c) => c.id === action.id);
      if (idx >= 0) {
        next.constraints[idx] = { id: action.id, a: action.a, b: action.b, op: action.op, rhs: action.rhs };
      }
    } else if (action.type === 'select_vertex') {
      next.selectedVertexIndex = action.index;
    }

    const sol = solveLp2d(next.constraints, next.sense, next.cx, next.cy);
    next.solution = sol;
    const opt = sol.optimalVertices[0];

    const expByClass: Record<LpClassification, string> = {
      bounded: 'e02.exp.bounded',
      infeasible: 'e02.exp.infeasible',
      unbounded_objective: 'e02.exp.unbounded',
      multiple_optima: 'e02.exp.multipleOptima',
      unbounded_region_bounded_opt: 'e02.exp.unboundedRegionBoundedOpt',
    };

    return {
      id: '',
      index: 0,
      actionLabel:
        action.type === 'set_objective'
          ? 'e02.act.setObjective'
          : action.type === 'update_constraint'
            ? 'e02.act.updateConstraint'
            : action.type === 'select_vertex'
              ? 'e02.act.selectVertex'
              : 'e02.act.evaluate',
      before: state,
      after: next,
      changed: ['solution'],
      unchanged: ['presetId'],
      explanationKey: expByClass[sol.classification],
      params:
        sol.optimumValue !== null && opt
          ? { z: sol.optimumValue, x: opt.x, y: opt.y }
          : sol.optimumValue !== null
            ? { z: sol.optimumValue }
            : {},
      highlights: ['feasible-region', 'optimal-vertex'],
      pseudocodeLine: 3,
      predictionPromptKey: state.solution === null ? 'e02.pred.cornerOptimum' : undefined,
    };
  },

  grade(state, challengeId): GradeResult {
    if (!state.solution) return { passed: false, feedbackKey: 'e02.grade.fail' };
    if (challengeId === 'e02-ch-optimum') {
      const ok =
        state.solution.classification === 'bounded' &&
        state.solution.optimumValue === 10 &&
        state.solution.optimalVertices.some((v) => v.x === 2 && v.y === 2);
      return ok
        ? { passed: true, feedbackKey: 'e02.grade.pass' }
        : { passed: false, feedbackKey: 'e02.grade.fail' };
    }
    if (challengeId === 'e02-ch-classify') {
      const ok =
        state.solution.classification === 'bounded' ||
        state.solution.classification === 'multiple_optima' ||
        state.solution.classification === 'unbounded_region_bounded_opt';
      return ok && state.solution.optimumValue !== null
        ? { passed: true, feedbackKey: 'e02.grade.pass' }
        : { passed: false, feedbackKey: 'e02.grade.fail' };
    }
    return { passed: false, feedbackKey: 'e02.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    return {
      sense: state.sense,
      objective: `${state.cx}x + ${state.cy}y`,
      classification: state.solution?.classification ?? 'not_evaluated',
      optimum: state.solution?.optimumValue ?? 'none',
      vertexCount: state.solution?.vertices.length ?? 0,
    };
  },
};
