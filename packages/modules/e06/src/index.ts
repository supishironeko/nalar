import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';

export type TransportMethod = 'northwest-corner' | 'least-cost' | 'vogel';

export type TransportSolution = {
  method: TransportMethod;
  supply: number[];
  demand: number[];
  costs: number[][];
  allocations: number[][];
  totalCost: number;
  dummyAdded: 'none' | 'dummy_demand' | 'dummy_supply';
  /** Always marks heuristic initial solution vs proven optimum (743 for oracle dataset). */
  isProvenOptimum: boolean;
};

export type TransportState = {
  presetId: string;
  method: TransportMethod;
  supply: number[];
  demand: number[];
  costs: number[][];
  solution: TransportSolution | null;
};

export type TransportAction =
  | { type: 'solve'; method?: TransportMethod }
  | { type: 'set_supply'; index: number; value: number };

const LIMITS: InputLimits = { maxItems: 6, maxSteps: 60, maxLength: 64, reasonKey: 'e06.err.limitReason' };

export function solveTransportation(
  rawSupply: readonly number[],
  rawDemand: readonly number[],
  rawCosts: readonly (readonly number[])[],
  method: TransportMethod,
): TransportSolution {
  const supply = rawSupply.slice();
  const demand = rawDemand.slice();
  const costs = rawCosts.map((r) => r.slice());
  const sumS = supply.reduce((a, b) => a + b, 0);
  const sumD = demand.reduce((a, b) => a + b, 0);
  let dummyAdded: TransportSolution['dummyAdded'] = 'none';

  if (sumS > sumD) {
    demand.push(sumS - sumD);
    for (const row of costs) row.push(0);
    dummyAdded = 'dummy_demand';
  } else if (sumD > sumS) {
    supply.push(sumD - sumS);
    costs.push(demand.map(() => 0));
    dummyAdded = 'dummy_supply';
  }

  const m = supply.length;
  const n = demand.length;
  const remS = supply.slice();
  const remD = demand.slice();
  const alloc = Array.from({ length: m }, () => Array.from({ length: n }, () => 0));

  if (method === 'northwest-corner') {
    let i = 0;
    let j = 0;
    while (i < m && j < n) {
      const qty = Math.min(remS[i]!, remD[j]!);
      alloc[i]![j] = qty;
      remS[i]! -= qty;
      remD[j]! -= qty;
      if (remS[i] === 0 && i < m - 1) i += 1;
      else if (remD[j] === 0 && j < n - 1) j += 1;
      else {
        i += 1;
        j += 1;
      }
    }
  } else if (method === 'least-cost') {
    const activeR = new Set(Array.from({ length: m }, (_, i) => i));
    const activeC = new Set(Array.from({ length: n }, (_, j) => j));
    while (activeR.size > 0 && activeC.size > 0) {
      let bestI = -1;
      let bestJ = -1;
      let bestCost = Infinity;
      for (const i of activeR) {
        for (const j of activeC) {
          if (costs[i]![j]! < bestCost) {
            bestCost = costs[i]![j]!;
            bestI = i;
            bestJ = j;
          }
        }
      }
      const qty = Math.min(remS[bestI]!, remD[bestJ]!);
      alloc[bestI]![bestJ] = qty;
      remS[bestI]! -= qty;
      remD[bestJ]! -= qty;
      if (remS[bestI] === 0) activeR.delete(bestI);
      if (remD[bestJ] === 0) activeC.delete(bestJ);
    }
  } else {
    // Vogel's Approximation Method (ORC-E06: penalty = diff of 2 smallest; if 1 cell left, penalty = its cost)
    const activeR = new Set(Array.from({ length: m }, (_, i) => i));
    const activeC = new Set(Array.from({ length: n }, (_, j) => j));
    const penalty = (vals: number[]): number => {
      if (vals.length === 0) return -1;
      if (vals.length === 1) return vals[0]!;
      const s = vals.slice().sort((a, b) => a - b);
      return s[1]! - s[0]!;
    };

    while (activeR.size > 0 && activeC.size > 0) {
      let bestType: 'row' | 'col' = 'row';
      let bestIdx = -1;
      let bestPen = -1;

      for (const i of activeR) {
        const p = penalty([...activeC].map((j) => costs[i]![j]!));
        if (p > bestPen) {
          bestPen = p;
          bestType = 'row';
          bestIdx = i;
        }
      }
      for (const j of activeC) {
        const p = penalty([...activeR].map((i) => costs[i]![j]!));
        if (p > bestPen) {
          bestPen = p;
          bestType = 'col';
          bestIdx = j;
        }
      }

      let pickI = -1;
      let pickJ = -1;
      let minC = Infinity;
      if (bestType === 'row') {
        pickI = bestIdx;
        for (const j of activeC) {
          if (costs[pickI]![j]! < minC) {
            minC = costs[pickI]![j]!;
            pickJ = j;
          }
        }
      } else {
        pickJ = bestIdx;
        for (const i of activeR) {
          if (costs[i]![pickJ]! < minC) {
            minC = costs[i]![pickJ]!;
            pickI = i;
          }
        }
      }

      const qty = Math.min(remS[pickI]!, remD[pickJ]!);
      alloc[pickI]![pickJ] = qty;
      remS[pickI]! -= qty;
      remD[pickJ]! -= qty;
      if (remS[pickI] === 0) activeR.delete(pickI);
      if (remD[pickJ] === 0) activeC.delete(pickJ);
    }
  }

  let totalCost = 0;
  for (let i = 0; i < m; i += 1) {
    for (let j = 0; j < n; j += 1) totalCost += alloc[i]![j]! * costs[i]![j]!;
  }

  return {
    method,
    supply,
    demand,
    costs,
    allocations: alloc,
    totalCost,
    dummyAdded,
    isProvenOptimum: false,
  };
}

// Matches ORC-E06 exact matrix: NWC=1015, LCM=814, VAM=779 (proven opt=743)
const ORACLE_COSTS = [
  [19, 30, 50, 10],
  [70, 30, 40, 60],
  [40, 8, 70, 20],
];

function initPreset(presetId: string): TransportState {
  if (presetId === 'unbalanced-dummy') {
    return {
      presetId,
      method: 'northwest-corner',
      supply: [7, 9, 24],
      demand: [5, 8, 7, 14],
      costs: structuredClone(ORACLE_COSTS),
      solution: null,
    };
  }
  return {
    presetId: 'balanced-oracle',
    method: 'northwest-corner',
    supply: [7, 9, 18],
    demand: [5, 8, 7, 14],
    costs: structuredClone(ORACLE_COSTS),
    solution: null,
  };
}

export const E06_PRESETS: PresetDef<TransportState, TransportAction>[] = [
  {
    id: 'balanced-oracle',
    titleKey: 'e06.preset.balanced.title',
    descriptionKey: 'e06.preset.balanced.desc',
    seed: 1,
    guidedSteps: [{ type: 'solve', method: 'northwest-corner' }, { type: 'solve', method: 'vogel' }],
  },
  { id: 'unbalanced-dummy', titleKey: 'e06.preset.unbalanced.title', descriptionKey: 'e06.preset.unbalanced.desc', seed: 2 },
];

export const e06Simulator: Simulator<TransportState, TransportAction> = {
  id: 'E06',
  version: 1,
  limits: LIMITS,
  presets: E06_PRESETS,
  init: (presetId) => initPreset(presetId),

  validate(state, action): string[] {
    if (action.type === 'set_supply') {
      if (action.index < 0 || action.index >= state.supply.length || !Number.isInteger(action.value) || action.value <= 0) {
        return ['e06.err.invalidSupply'];
      }
    }
    return [];
  },

  apply(state, action): Step<TransportState> {
    const next = structuredClone(state);
    if (action.type === 'set_supply') {
      next.supply[action.index] = action.value;
      next.solution = null;
      return {
        id: '',
        index: 0,
        actionLabel: 'e06.act.setSupply',
        before: state,
        after: next,
        changed: ['supply'],
        unchanged: ['costs'],
        explanationKey: 'e06.exp.supplyUpdated',
        params: { index: action.index + 1, value: action.value },
        highlights: ['transport-table'],
        isSimulatorControl: true,
      };
    }

    const method = action.method ?? next.method;
    next.method = method;
    next.solution = solveTransportation(next.supply, next.demand, next.costs, method);
    return {
      id: '',
      index: 0,
      actionLabel: 'e06.act.solve',
      before: state,
      after: next,
      changed: ['solution', 'method'],
      unchanged: ['costs'],
      explanationKey: next.solution.dummyAdded !== 'none' ? 'e06.exp.solvedDummy' : 'e06.exp.solved',
      params: { method, cost: next.solution.totalCost },
      highlights: ['transport-table'],
      predictionPromptKey: !state.solution ? 'e06.pred.initialVsOpt' : undefined,
    };
  },

  grade(state, challengeId): GradeResult {
    if (!state.solution) return { passed: false, feedbackKey: 'e06.grade.fail' };
    if (challengeId === 'e06-ch-vam') {
      return state.method === 'vogel' && state.solution.totalCost === 779
        ? { passed: true, feedbackKey: 'e06.grade.pass' }
        : { passed: false, feedbackKey: 'e06.grade.fail' };
    }
    if (challengeId === 'e06-ch-dummy') {
      return state.solution.dummyAdded === 'dummy_demand' && state.solution.totalCost === 1015
        ? { passed: true, feedbackKey: 'e06.grade.pass' }
        : { passed: false, feedbackKey: 'e06.grade.fail' };
    }
    return { passed: false, feedbackKey: 'e06.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    return {
      method: state.method,
      totalCost: state.solution?.totalCost ?? 'not_run',
      dummy: state.solution?.dummyAdded ?? 'none',
    };
  },
};
