import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';

export type TspMethod = 'nearest-neighbor' | 'two-opt' | 'exact';

export type City = { id: string; x: number; y: number };

export type TspResult = {
  method: TspMethod;
  tour: string[];
  length: number;
  exactOptimumLength: number | null;
  gapPercent: number | null;
};

export type TspState = {
  presetId: string;
  cities: City[];
  method: TspMethod;
  result: TspResult | null;
};

export type TspAction =
  | { type: 'solve'; method?: TspMethod }
  | { type: 'add_city'; x: number; y: number };

const LIMITS: InputLimits = { maxItems: 9, maxSteps: 60, maxLength: 64, reasonKey: 'e05.err.limitReason' };

const dist = (a: City, b: City) => Math.hypot(a.x - b.x, a.y - b.y);
const r4 = (v: number) => Math.round(v * 10_000) / 10_000;

export function tourLength(cities: readonly City[], order: readonly number[]): number {
  let sum = 0;
  for (let i = 0; i < order.length; i += 1) {
    const a = cities[order[i]!]!;
    const b = cities[order[(i + 1) % order.length]!]!;
    sum += dist(a, b);
  }
  return r4(sum);
}

function nearestNeighborOrder(cities: readonly City[]): number[] {
  const n = cities.length;
  const visited = new Set<number>([0]);
  const order = [0];
  while (order.length < n) {
    const cur = order.at(-1)!;
    let best = -1;
    let bestD = Infinity;
    for (let i = 0; i < n; i += 1) {
      if (visited.has(i)) continue;
      const d = dist(cities[cur]!, cities[i]!);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    visited.add(best);
    order.push(best);
  }
  return order;
}

function twoOptOrder(cities: readonly City[], initial: number[]): number[] {
  const route = initial.slice();
  const n = route.length;
  let improved = true;
  while (improved) {
    improved = false;
    for (let i = 1; i < n - 1; i += 1) {
      for (let k = i + 1; k < n; k += 1) {
        const candidate = [
          ...route.slice(0, i),
          ...route.slice(i, k + 1).reverse(),
          ...route.slice(k + 1),
        ];
        if (tourLength(cities, candidate) + 1e-6 < tourLength(cities, route)) {
          route.splice(0, n, ...candidate);
          improved = true;
        }
      }
    }
  }
  return route;
}

function exactOrder(cities: readonly City[]): { order: number[]; length: number } {
  const n = cities.length;
  const rest = Array.from({ length: n - 1 }, (_, i) => i + 1);
  let bestLen = Infinity;
  let bestOrd: number[] = [0, ...rest];

  const permute = (arr: number[], start: number) => {
    if (start === arr.length) {
      const ord = [0, ...arr];
      const len = tourLength(cities, ord);
      if (len < bestLen) {
        bestLen = len;
        bestOrd = ord;
      }
      return;
    }
    for (let i = start; i < arr.length; i += 1) {
      const tmp = arr[start]!;
      arr[start] = arr[i]!;
      arr[i] = tmp;
      permute(arr, start + 1);
      arr[i] = arr[start]!;
      arr[start] = tmp;
    }
  };
  permute(rest, 0);
  return { order: bestOrd, length: bestLen };
}

export function solveTsp(cities: readonly City[], method: TspMethod): TspResult {
  const nn = nearestNeighborOrder(cities);
  const exact = cities.length <= 8 ? exactOrder(cities) : null;
  let chosenOrder = nn;
  if (method === 'two-opt') chosenOrder = twoOptOrder(cities, nn);
  else if (method === 'exact' && exact) chosenOrder = exact.order;

  const length = tourLength(cities, chosenOrder);
  const tour = [...chosenOrder.map((i) => cities[i]!.id), cities[chosenOrder[0]!]!.id];
  const exactLen = exact ? exact.length : null;
  const gapPercent = exactLen !== null && exactLen > 0 ? Math.round(((length - exactLen) / exactLen) * 10_000) / 100 : null;
  return { method, tour, length, exactOptimumLength: exactLen, gapPercent };
}

// Matches ORC-E05: A(0,0), B(0,3), C(4,3), D(4,0), E(1,1) -> NN=14.6503, 2-opt/Exact=14.5765
const ORACLE_CITIES: City[] = [
  { id: 'A', x: 0, y: 0 },
  { id: 'B', x: 0, y: 3 },
  { id: 'C', x: 4, y: 3 },
  { id: 'D', x: 4, y: 0 },
  { id: 'E', x: 1, y: 1 },
];

export const E05_PRESETS: PresetDef<TspState, TspAction>[] = [
  {
    id: 'five-cities-oracle',
    titleKey: 'e05.preset.fiveCities.title',
    descriptionKey: 'e05.preset.fiveCities.desc',
    seed: 1,
    guidedSteps: [{ type: 'solve', method: 'nearest-neighbor' }, { type: 'solve', method: 'two-opt' }],
  },
  { id: 'square-four', titleKey: 'e05.preset.squareFour.title', descriptionKey: 'e05.preset.squareFour.desc', seed: 2 },
];

export const e05Simulator: Simulator<TspState, TspAction> = {
  id: 'E05',
  version: 1,
  limits: LIMITS,
  presets: E05_PRESETS,

  init(presetId): TspState {
    const cities = presetId === 'square-four' ? ORACLE_CITIES.slice(0, 4) : structuredClone(ORACLE_CITIES);
    return { presetId, cities, method: 'nearest-neighbor', result: null };
  },

  validate(state, action): string[] {
    if (action.type === 'add_city') {
      if (state.cities.length >= LIMITS.maxItems) return ['e05.err.limitReason'];
      if (!Number.isFinite(action.x) || !Number.isFinite(action.y)) return ['e05.err.invalidCoord'];
    }
    if (action.type === 'solve' && action.method === 'exact' && state.cities.length > 8) {
      return ['e05.err.exactTooLarge'];
    }
    return [];
  },

  apply(state, action): Step<TspState> {
    const next = structuredClone(state);
    if (action.type === 'add_city') {
      const id = String.fromCharCode(65 + next.cities.length);
      next.cities.push({ id, x: action.x, y: action.y });
      next.result = null;
      return {
        id: '',
        index: 0,
        actionLabel: 'e05.act.addCity',
        before: state,
        after: next,
        changed: ['cities'],
        unchanged: ['method'],
        explanationKey: 'e05.exp.addCity',
        params: { id },
        highlights: ['city-tour'],
        isSimulatorControl: true,
      };
    }

    const method = action.method ?? next.method;
    next.method = method;
    next.result = solveTsp(next.cities, method);
    return {
      id: '',
      index: 0,
      actionLabel: 'e05.act.solve',
      before: state,
      after: next,
      changed: ['result', 'method'],
      unchanged: ['cities'],
      explanationKey: 'e05.exp.solved',
      params: { method, length: next.result.length },
      highlights: ['city-tour'],
      predictionPromptKey: !state.result ? 'e05.pred.nnOptimal' : undefined,
    };
  },

  grade(state, challengeId): GradeResult {
    if (!state.result) return { passed: false, feedbackKey: 'e05.grade.fail' };
    if (challengeId === 'e05-ch-improve-2opt') {
      const ok = (state.method === 'two-opt' || state.method === 'exact') && Math.abs(state.result.length - 14.5765) < 1e-3;
      return ok ? { passed: true, feedbackKey: 'e05.grade.pass' } : { passed: false, feedbackKey: 'e05.grade.fail' };
    }
    if (challengeId === 'e05-ch-compare-gap') {
      return state.result.exactOptimumLength !== null && state.result.tour[0] === state.result.tour.at(-1)
        ? { passed: true, feedbackKey: 'e05.grade.pass' }
        : { passed: false, feedbackKey: 'e05.grade.fail' };
    }
    return { passed: false, feedbackKey: 'e05.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    return {
      cities: state.cities.length,
      method: state.method,
      tourLength: state.result?.length ?? 'not_run',
      exactOptimum: state.result?.exactOptimumLength ?? 'unavailable',
    };
  },
};
