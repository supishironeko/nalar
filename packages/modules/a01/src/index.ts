import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';

export type SortAlgorithm = 'bubble' | 'selection' | 'insertion' | 'merge' | 'quick';

export type SortTraceOp = {
  kind: 'compare' | 'swap' | 'write' | 'done';
  array: number[];
  indices: number[];
  sortedIndices: number[];
  comparisons: number;
  swaps: number;
  writes: number;
  a?: number;
  b?: number;
  value?: number;
  pseudocodeLine: number;
};

export type SortState = {
  presetId: string;
  algorithm: SortAlgorithm;
  initialArray: number[];
  array: number[];
  activeIndices: number[];
  sortedIndices: number[];
  comparisons: number;
  swaps: number;
  writes: number;
  trace: SortTraceOp[];
  traceCursor: number;
  done: boolean;
};

export type SortAction =
  | { type: 'step' }
  | { type: 'run_all' }
  | { type: 'set_algorithm'; algorithm: SortAlgorithm }
  | { type: 'set_data'; values: number[] };

const LIMITS: InputLimits = {
  maxItems: 24,
  maxSteps: 600,
  maxLength: 200,
  reasonKey: 'a01.err.limitReason',
};

export function generateSortTrace(input: readonly number[], algorithm: SortAlgorithm): SortTraceOp[] {
  const arr = input.slice();
  const n = arr.length;
  const ops: SortTraceOp[] = [];
  let comparisons = 0;
  let swaps = 0;
  let writes = 0;

  if (n <= 1) {
    ops.push({
      kind: 'done',
      array: arr.slice(),
      indices: [],
      sortedIndices: n === 1 ? [0] : [],
      comparisons: 0,
      swaps: 0,
      writes: 0,
      pseudocodeLine: 6,
    });
    return ops;
  }

  const push = (
    kind: SortTraceOp['kind'],
    indices: number[],
    sortedIndices: number[],
    pseudocodeLine: number,
    extra: Partial<Pick<SortTraceOp, 'a' | 'b' | 'value'>> = {},
  ) => {
    ops.push({
      kind,
      array: arr.slice(),
      indices,
      sortedIndices,
      comparisons,
      swaps,
      writes,
      pseudocodeLine,
      ...extra,
    });
  };

  if (algorithm === 'bubble') {
    const sorted: number[] = [];
    for (let i = 0; i < n - 1; i += 1) {
      let swapped = false;
      for (let j = 0; j < n - 1 - i; j += 1) {
        comparisons += 1;
        const a = arr[j]!;
        const b = arr[j + 1]!;
        push('compare', [j, j + 1], sorted.slice(), 2, { a, b });
        if (a > b) {
          arr[j] = b;
          arr[j + 1] = a;
          swaps += 1;
          swapped = true;
          push('swap', [j, j + 1], sorted.slice(), 3, { a, b });
        }
      }
      sorted.push(n - 1 - i);
      if (!swapped) break;
    }
  } else if (algorithm === 'selection') {
    const sorted: number[] = [];
    for (let i = 0; i < n - 1; i += 1) {
      let minIdx = i;
      for (let j = i + 1; j < n; j += 1) {
        comparisons += 1;
        push('compare', [minIdx, j], sorted.slice(), 2, { a: arr[minIdx]!, b: arr[j]! });
        if (arr[j]! < arr[minIdx]!) minIdx = j;
      }
      if (minIdx !== i) {
        const a = arr[i]!;
        const b = arr[minIdx]!;
        arr[i] = b;
        arr[minIdx] = a;
        swaps += 1;
        push('swap', [i, minIdx], sorted.slice(), 3, { a, b });
      }
      sorted.push(i);
    }
  } else if (algorithm === 'insertion') {
    for (let i = 1; i < n; i += 1) {
      const key = arr[i]!;
      let j = i - 1;
      while (j >= 0) {
        comparisons += 1;
        push('compare', [j, j + 1], [], 2, { a: arr[j]!, b: key });
        if (arr[j]! > key) {
          arr[j + 1] = arr[j]!;
          writes += 1;
          push('write', [j + 1], [], 4, { value: arr[j]! });
          j -= 1;
        } else {
          break;
        }
      }
      if (j + 1 !== i) {
        arr[j + 1] = key;
        push('write', [j + 1], [], 5, { value: key });
      }
    }
  } else if (algorithm === 'merge') {
    const mergeSort = (lo: number, hi: number): void => {
      if (hi - lo <= 1) return;
      const mid = Math.floor((lo + hi) / 2);
      mergeSort(lo, mid);
      mergeSort(mid, hi);
      const left = arr.slice(lo, mid);
      const right = arr.slice(mid, hi);
      let i = 0;
      let j = 0;
      let k = lo;
      while (i < left.length && j < right.length) {
        comparisons += 1;
        push('compare', [lo + i, mid + j], [], 2, { a: left[i]!, b: right[j]! });
        if (left[i]! <= right[j]!) {
          arr[k] = left[i]!;
          i += 1;
        } else {
          arr[k] = right[j]!;
          j += 1;
        }
        writes += 1;
        push('write', [k], [], 4, { value: arr[k]! });
        k += 1;
      }
      while (i < left.length) {
        arr[k] = left[i]!;
        writes += 1;
        push('write', [k], [], 4, { value: arr[k]! });
        i += 1;
        k += 1;
      }
      while (j < right.length) {
        arr[k] = right[j]!;
        writes += 1;
        push('write', [k], [], 4, { value: arr[k]! });
        j += 1;
        k += 1;
      }
    };
    mergeSort(0, n);
  } else {
    // Quick sort (Lomuto partition, deterministic last-element pivot)
    const quickSort = (lo: number, hi: number): void => {
      if (lo >= hi) return;
      const pivot = arr[hi]!;
      let i = lo;
      for (let j = lo; j < hi; j += 1) {
        comparisons += 1;
        push('compare', [j, hi], [], 2, { a: arr[j]!, b: pivot });
        if (arr[j]! <= pivot) {
          if (i !== j) {
            const a = arr[i]!;
            const b = arr[j]!;
            arr[i] = b;
            arr[j] = a;
            swaps += 1;
            push('swap', [i, j], [], 3, { a, b });
          }
          i += 1;
        }
      }
      if (i !== hi) {
        const a = arr[i]!;
        const b = arr[hi]!;
        arr[i] = b;
        arr[hi] = a;
        swaps += 1;
        push('swap', [i, hi], [], 3, { a, b });
      }
      quickSort(lo, i - 1);
      quickSort(i + 1, hi);
    };
    quickSort(0, n - 1);
  }

  ops.push({
    kind: 'done',
    array: arr.slice(),
    indices: [],
    sortedIndices: arr.map((_, idx) => idx),
    comparisons,
    swaps,
    writes,
    pseudocodeLine: 6,
  });
  return ops;
}

const PRESET_DATA: Record<string, { values: number[]; algorithm: SortAlgorithm }> = {
  'basic-unsorted': { values: [5, 2, 4, 1, 3], algorithm: 'bubble' },
  'duplicates-negatives': { values: [5, -1, 3, -1, 0], algorithm: 'insertion' },
  'nearly-sorted': { values: [1, 2, 3, 5, 4, 6], algorithm: 'bubble' },
  'empty-single': { values: [], algorithm: 'merge' },
};

function buildState(presetId: string, values: number[], algorithm: SortAlgorithm): SortState {
  const trace = generateSortTrace(values, algorithm);
  return {
    presetId,
    algorithm,
    initialArray: values.slice(),
    array: values.slice(),
    activeIndices: [],
    sortedIndices: values.length <= 1 ? values.map((_, i) => i) : [],
    comparisons: 0,
    swaps: 0,
    writes: 0,
    trace,
    traceCursor: -1,
    done: values.length <= 1,
  };
}

export const A01_PRESETS: PresetDef<SortState, SortAction>[] = [
  {
    id: 'basic-unsorted',
    titleKey: 'a01.preset.basicUnsorted.title',
    descriptionKey: 'a01.preset.basicUnsorted.desc',
    seed: 1,
    guidedSteps: [{ type: 'step' }, { type: 'step' }, { type: 'run_all' }],
  },
  {
    id: 'duplicates-negatives',
    titleKey: 'a01.preset.duplicatesNegatives.title',
    descriptionKey: 'a01.preset.duplicatesNegatives.desc',
    seed: 2,
  },
  {
    id: 'nearly-sorted',
    titleKey: 'a01.preset.nearlySorted.title',
    descriptionKey: 'a01.preset.nearlySorted.desc',
    seed: 3,
  },
  {
    id: 'empty-single',
    titleKey: 'a01.preset.emptySingle.title',
    descriptionKey: 'a01.preset.emptySingle.desc',
    seed: 4,
  },
];

function isNonDecreasing(arr: readonly number[]): boolean {
  for (let i = 1; i < arr.length; i += 1) {
    if (arr[i]! < arr[i - 1]!) return false;
  }
  return true;
}

export const a01Simulator: Simulator<SortState, SortAction> = {
  id: 'A01',
  version: 1,
  limits: LIMITS,
  presets: A01_PRESETS,

  init(presetId: string): SortState {
    const cfg = PRESET_DATA[presetId] ?? PRESET_DATA['basic-unsorted']!;
    return buildState(presetId, cfg.values, cfg.algorithm);
  },

  validate(_state, action): string[] {
    if (action.type === 'set_data') {
      if (action.values.length > LIMITS.maxItems) return ['a01.err.limitReason'];
      if (action.values.some((v) => !Number.isFinite(v) || Math.abs(v) > 10_000)) {
        return ['a01.err.invalidData'];
      }
    }
    return [];
  },

  apply(state, action): Step<SortState> {
    if (action.type === 'set_algorithm') {
      const after = buildState(state.presetId, state.initialArray, action.algorithm);
      return {
        id: '',
        index: 0,
        actionLabel: 'a01.act.setAlgorithm',
        before: state,
        after,
        changed: ['algorithm'],
        unchanged: ['initialArray'],
        explanationKey: 'a01.exp.setAlgorithm',
        params: { algorithm: action.algorithm },
        highlights: ['controls'],
        isSimulatorControl: true,
      };
    }

    if (action.type === 'set_data') {
      const after = buildState(state.presetId, action.values, state.algorithm);
      return {
        id: '',
        index: 0,
        actionLabel: 'a01.act.setData',
        before: state,
        after,
        changed: ['array'],
        unchanged: ['algorithm'],
        explanationKey: 'a01.exp.setData',
        params: { count: action.values.length },
        highlights: ['bars'],
        isSimulatorControl: true,
      };
    }

    const nextCursor =
      action.type === 'run_all'
        ? state.trace.length - 1
        : Math.min(state.trace.length - 1, state.traceCursor + 1);
    const op = state.trace[nextCursor]!;
    const after: SortState = {
      ...state,
      array: op.array.slice(),
      activeIndices: op.indices.slice(),
      sortedIndices: op.sortedIndices.slice(),
      comparisons: op.comparisons,
      swaps: op.swaps,
      writes: op.writes,
      traceCursor: nextCursor,
      done: op.kind === 'done',
    };

    const explanationKey =
      op.kind === 'compare'
        ? 'a01.exp.compare'
        : op.kind === 'swap'
          ? 'a01.exp.swap'
          : op.kind === 'write'
            ? 'a01.exp.write'
            : 'a01.exp.done';
    const params: Record<string, string | number> =
      op.kind === 'done'
        ? { comparisons: op.comparisons, swaps: op.swaps, writes: op.writes }
        : op.kind === 'write'
          ? { value: op.value ?? 0, index: op.indices[0] ?? 0 }
          : { a: op.a ?? 0, b: op.b ?? 0, i: op.indices[0] ?? 0, j: op.indices[1] ?? 0 };

    return {
      id: '',
      index: 0,
      actionLabel: action.type === 'run_all' ? 'a01.act.runAll' : 'a01.act.step',
      before: state,
      after,
      changed: op.kind === 'compare' ? ['comparisons'] : ['array', op.kind],
      unchanged: op.kind === 'compare' ? ['array'] : ['algorithm'],
      explanationKey,
      params,
      highlights: op.indices.map((i) => `bar-${i}`),
      pseudocodeLine: op.pseudocodeLine,
      predictionPromptKey: nextCursor === 0 && op.kind === 'compare' ? 'a01.pred.nextSwap' : undefined,
    };
  },

  grade(state, challengeId): GradeResult {
    const sorted = state.done && isNonDecreasing(state.array);
    if (challengeId === 'a01-ch-compare') {
      return sorted && state.comparisons > 0
        ? { passed: true, feedbackKey: 'a01.grade.pass' }
        : { passed: false, feedbackKey: 'a01.grade.fail' };
    }
    if (challengeId === 'a01-ch-edge') {
      const hasNegAndDup = state.initialArray.some((v) => v < 0);
      return sorted && hasNegAndDup
        ? { passed: true, feedbackKey: 'a01.grade.pass' }
        : { passed: false, feedbackKey: 'a01.grade.fail' };
    }
    return { passed: false, feedbackKey: 'a01.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    return {
      algorithm: state.algorithm,
      array: state.array.join(', '),
      comparisons: state.comparisons,
      swaps: state.swaps,
      writes: state.writes,
      done: state.done ? 'yes' : 'no',
    };
  },

  serializeParams(state) {
    return { preset: state.presetId, alg: state.algorithm };
  },

  deserializeParams(params) {
    const alg = params.alg as SortAlgorithm | undefined;
    const validAlgs: SortAlgorithm[] = ['bubble', 'selection', 'insertion', 'merge', 'quick'];
    if (!params.preset || !PRESET_DATA[params.preset]) return null;
    const base = PRESET_DATA[params.preset]!;
    return buildState(params.preset, base.values, alg && validAlgs.includes(alg) ? alg : base.algorithm);
  },
};
