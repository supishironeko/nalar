import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';

export type Matrix2x2 = [[number, number], [number, number]];
export type Vec2 = [number, number];

export type MatrixState = {
  presetId: string;
  matrixA: Matrix2x2;
  matrixB: Matrix2x2;
  vectorP: Vec2;
  order: 'AB' | 'BA';
  composed: Matrix2x2;
  transformedP: Vec2;
  detComposed: number;
  dotProduct: number;
  lastError: string | null;
};

export type MatrixAction =
  | { type: 'set_matrix_a'; matrix: Matrix2x2 }
  | { type: 'set_order'; order: 'AB' | 'BA' }
  | { type: 'check_dim_multiply'; rowsA: number; colsA: number; rowsB: number; colsB: number };

const LIMITS: InputLimits = { maxItems: 16, maxSteps: 80, maxLength: 64, reasonKey: 'e07.err.limitReason' };

export function multiply2x2(a: Matrix2x2, b: Matrix2x2): Matrix2x2 {
  return [
    [a[0][0] * b[0][0] + a[0][1] * b[1][0], a[0][0] * b[0][1] + a[0][1] * b[1][1]],
    [a[1][0] * b[0][0] + a[1][1] * b[1][0], a[1][0] * b[0][1] + a[1][1] * b[1][1]],
  ];
}

export function apply2x2(m: Matrix2x2, v: Vec2): Vec2 {
  return [m[0][0] * v[0] + m[0][1] * v[1], m[1][0] * v[0] + m[1][1] * v[1]];
}

export function det2x2(m: Matrix2x2): number {
  return m[0][0] * m[1][1] - m[0][1] * m[1][0];
}

export function dot2(u: Vec2, v: Vec2): number {
  return u[0] * v[0] + u[1] * v[1];
}

function recompute(
  presetId: string,
  matrixA: Matrix2x2,
  matrixB: Matrix2x2,
  vectorP: Vec2,
  order: 'AB' | 'BA',
): MatrixState {
  const composed = order === 'AB' ? multiply2x2(matrixA, matrixB) : multiply2x2(matrixB, matrixA);
  return {
    presetId,
    matrixA,
    matrixB,
    vectorP,
    order,
    composed,
    transformedP: apply2x2(composed, vectorP),
    detComposed: det2x2(composed),
    dotProduct: dot2([1, 2], [3, 4]),
    lastError: null,
  };
}

function initPreset(presetId: string): MatrixState {
  if (presetId === 'singular-collapse') {
    return recompute(presetId, [[1, 2], [2, 4]], [[1, 0], [0, 1]], [1, 1], 'AB');
  }
  if (presetId === 'identity') {
    return recompute(presetId, [[1, 0], [0, 1]], [[1, 0], [0, 1]], [3, -2], 'AB');
  }
  // ORC-E07: R = 90deg CCW [[0,-1],[1,0]], S = scale x2 [[2,0],[0,1]], p = (1,0)
  return recompute('rotate-vs-scale', [[0, -1], [1, 0]], [[2, 0], [0, 1]], [1, 0], 'AB');
}

export const E07_PRESETS: PresetDef<MatrixState, MatrixAction>[] = [
  {
    id: 'rotate-vs-scale',
    titleKey: 'e07.preset.rotScale.title',
    descriptionKey: 'e07.preset.rotScale.desc',
    seed: 1,
    guidedSteps: [{ type: 'set_order', order: 'BA' }],
  },
  { id: 'identity', titleKey: 'e07.preset.identity.title', descriptionKey: 'e07.preset.identity.desc', seed: 2 },
  { id: 'singular-collapse', titleKey: 'e07.preset.singular.title', descriptionKey: 'e07.preset.singular.desc', seed: 3 },
];

export const e07Simulator: Simulator<MatrixState, MatrixAction> = {
  id: 'E07',
  version: 1,
  limits: LIMITS,
  presets: E07_PRESETS,
  init: (presetId) => initPreset(presetId),

  validate(_state, action): string[] {
    if (action.type === 'check_dim_multiply' && action.colsA !== action.rowsB) {
      return ['e07.err.dimensionMismatch'];
    }
    return [];
  },

  apply(state, action): Step<MatrixState> {
    if (action.type === 'set_order') {
      const after = recompute(state.presetId, state.matrixA, state.matrixB, state.vectorP, action.order);
      return {
        id: '',
        index: 0,
        actionLabel: 'e07.act.setOrder',
        before: state,
        after,
        changed: ['order', 'composed', 'transformedP'],
        unchanged: ['matrixA', 'matrixB'],
        explanationKey: 'e07.exp.order',
        params: { order: action.order, x: after.transformedP[0], y: after.transformedP[1] },
        highlights: ['matrix-plane'],
        predictionPromptKey: 'e07.pred.nonCommutative',
      };
    }

    if (action.type === 'set_matrix_a') {
      const after = recompute(state.presetId, action.matrix, state.matrixB, state.vectorP, state.order);
      return {
        id: '',
        index: 0,
        actionLabel: 'e07.act.setMatrix',
        before: state,
        after,
        changed: ['matrixA', 'composed', 'detComposed'],
        unchanged: ['matrixB'],
        explanationKey: after.detComposed === 0 ? 'e07.exp.singular' : 'e07.exp.transform',
        params: { det: after.detComposed, x: after.transformedP[0], y: after.transformedP[1] },
        highlights: ['matrix-plane'],
      };
    }

    return {
      id: '',
      index: 0,
      actionLabel: 'e07.act.checkDim',
      before: state,
      after: state,
      changed: [],
      unchanged: ['composed'],
      explanationKey: 'e07.exp.dimValid',
      params: {},
      highlights: ['matrix-plane'],
    };
  },

  grade(state, challengeId): GradeResult {
    if (challengeId === 'e07-ch-non-commutative') {
      const ok = state.order === 'BA' && state.transformedP[0] === 0 && state.transformedP[1] === 1;
      return ok ? { passed: true, feedbackKey: 'e07.grade.pass' } : { passed: false, feedbackKey: 'e07.grade.fail' };
    }
    if (challengeId === 'e07-ch-singular') {
      return state.detComposed === 0
        ? { passed: true, feedbackKey: 'e07.grade.pass' }
        : { passed: false, feedbackKey: 'e07.grade.fail' };
    }
    return { passed: false, feedbackKey: 'e07.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    return {
      order: state.order,
      transformed: `(${state.transformedP[0]}, ${state.transformedP[1]})`,
      determinant: state.detComposed,
      dotExample: state.dotProduct,
    };
  },
};
