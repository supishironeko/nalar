import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';

export type ComplexityOp = 'constant' | 'binary-search' | 'single-loop' | 'linearithmic' | 'nested-loop' | 'triangle-loop' | 'exponential';

export type BigOPoint = { n: number; ops: number };

export type BigOState = {
  presetId: string;
  n: number;
  selectedOps: ComplexityOp[];
  operationCounts: Record<ComplexityOp, number>;
  crossoverN: number;
  curves: Record<ComplexityOp, BigOPoint[]>;
};

export type BigOAction =
  | { type: 'set_n'; n: number }
  | { type: 'toggle_op'; op: ComplexityOp };

const LIMITS: InputLimits = { maxItems: 7, maxSteps: 80, maxLength: 32, reasonKey: 'a07.err.limitReason' };

export function countOperations(op: ComplexityOp, n: number): number {
  if (n <= 0) return op === 'constant' ? 1 : 0;
  switch (op) {
    case 'constant':
      return 1;
    case 'binary-search':
      return Math.floor(Math.log2(n)) + 1;
    case 'single-loop':
      return n;
    case 'linearithmic':
      return Math.round(n * Math.log2(Math.max(1, n)));
    case 'triangle-loop':
      return (n * (n - 1)) / 2;
    case 'nested-loop':
      return n * n;
    case 'exponential':
      return n > 20 ? 1_048_576 : Math.pow(2, n);
  }
}

function buildState(presetId: string, n: number, selectedOps: ComplexityOp[]): BigOState {
  const allOps: ComplexityOp[] = [
    'constant',
    'binary-search',
    'single-loop',
    'linearithmic',
    'triangle-loop',
    'nested-loop',
    'exponential',
  ];
  const sampleNs = [0, 1, 2, 5, 10, 20, 50, 100, 200, 1000].filter((v) => v <= Math.max(100, n));
  if (!sampleNs.includes(n)) {
    sampleNs.push(n);
    sampleNs.sort((a, b) => a - b);
  }
  const operationCounts = {} as Record<ComplexityOp, number>;
  const curves = {} as Record<ComplexityOp, BigOPoint[]>;
  for (const op of allOps) {
    operationCounts[op] = countOperations(op, n);
    curves[op] = sampleNs
      .filter((v) => !(op === 'binary-search' && v === 0))
      .map((v) => ({ n: v, ops: countOperations(op, v) }));
  }
  return {
    presetId,
    n,
    selectedOps,
    operationCounts,
    crossoverN: 100, // 100n vs n^2 crossover
    curves,
  };
}

export const A07_PRESETS: PresetDef<BigOState, BigOAction>[] = [
  {
    id: 'compare-growth',
    titleKey: 'a07.preset.compareGrowth.title',
    descriptionKey: 'a07.preset.compareGrowth.desc',
    seed: 1,
    guidedSteps: [{ type: 'set_n', n: 10 }, { type: 'set_n', n: 100 }, { type: 'set_n', n: 1000 }],
  },
  { id: 'edge-zero', titleKey: 'a07.preset.edgeZero.title', descriptionKey: 'a07.preset.edgeZero.desc', seed: 2 },
  { id: 'crossover-100', titleKey: 'a07.preset.crossover100.title', descriptionKey: 'a07.preset.crossover100.desc', seed: 3 },
];

export const a07Simulator: Simulator<BigOState, BigOAction> = {
  id: 'A07',
  version: 1,
  limits: LIMITS,
  presets: A07_PRESETS,

  init(presetId): BigOState {
    if (presetId === 'edge-zero') return buildState(presetId, 0, ['single-loop', 'binary-search']);
    if (presetId === 'crossover-100') return buildState(presetId, 50, ['single-loop', 'nested-loop']);
    return buildState('compare-growth', 10, ['binary-search', 'single-loop', 'nested-loop']);
  },

  validate(_state, action): string[] {
    if (action.type === 'set_n') {
      if (!Number.isInteger(action.n) || action.n < 0 || action.n > 10_000) return ['a07.err.invalidN'];
    }
    return [];
  },

  apply(state, action): Step<BigOState> {
    if (action.type === 'set_n') {
      const after = buildState(state.presetId, action.n, state.selectedOps);
      return {
        id: '',
        index: 0,
        actionLabel: 'a07.act.setN',
        before: state,
        after,
        changed: ['n', 'operationCounts'],
        unchanged: ['selectedOps'],
        explanationKey: 'a07.exp.setN',
        params: {
          n: action.n,
          linear: after.operationCounts['single-loop'],
          quadratic: after.operationCounts['nested-loop'],
        },
        highlights: ['growth-chart'],
        predictionPromptKey: action.n === 100 ? 'a07.pred.crossover' : undefined,
      };
    }

    const nextOps = state.selectedOps.includes(action.op)
      ? state.selectedOps.filter((o) => o !== action.op)
      : [...state.selectedOps, action.op];
    const after = buildState(state.presetId, state.n, nextOps.length > 0 ? nextOps : [action.op]);
    return {
      id: '',
      index: 0,
      actionLabel: 'a07.act.toggleOp',
      before: state,
      after,
      changed: ['selectedOps'],
      unchanged: ['n'],
      explanationKey: 'a07.exp.toggleOp',
      params: { op: action.op },
      highlights: ['growth-chart'],
      isSimulatorControl: true,
    };
  },

  grade(state, challengeId): GradeResult {
    if (challengeId === 'a07-ch-binary-1000') {
      const ok = state.n === 1000 && state.operationCounts['binary-search'] === 10;
      return ok ? { passed: true, feedbackKey: 'a07.grade.pass' } : { passed: false, feedbackKey: 'a07.grade.fail' };
    }
    if (challengeId === 'a07-ch-crossover') {
      const ok = state.n >= 100 && state.selectedOps.includes('nested-loop') && state.selectedOps.includes('single-loop');
      return ok ? { passed: true, feedbackKey: 'a07.grade.pass' } : { passed: false, feedbackKey: 'a07.grade.fail' };
    }
    return { passed: false, feedbackKey: 'a07.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    return {
      n: state.n,
      binarySearchOps: state.operationCounts['binary-search'],
      linearOps: state.operationCounts['single-loop'],
      nestedOps: state.operationCounts['nested-loop'],
    };
  },
};
