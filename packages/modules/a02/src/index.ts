import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';

export type PathAlgorithm = 'bfs' | 'dfs' | 'dijkstra' | 'a-star';

export type GridCoord = { r: number; c: number };

export type PathResult = {
  found: boolean;
  path: GridCoord[];
  visited: GridCoord[];
  steps: number;
  totalCost: number;
};

export type PathState = {
  presetId: string;
  rows: number;
  cols: number;
  start: GridCoord;
  goal: GridCoord;
  walls: string[];
  weights: Record<string, number>;
  algorithm: PathAlgorithm;
  heuristicWeight: number;
  result: PathResult | null;
};

export type PathAction =
  | { type: 'run' }
  | { type: 'set_algorithm'; algorithm: PathAlgorithm; heuristicWeight?: number }
  | { type: 'toggle_wall'; r: number; c: number }
  | { type: 'set_weight'; r: number; c: number; weight: number };

const LIMITS: InputLimits = { maxItems: 100, maxSteps: 80, maxLength: 64, reasonKey: 'a02.err.limitReason' };

export const coordKey = (r: number, c: number) => `${r},${c}`;

export function runPathfinding(state: PathState): PathResult {
  const wallSet = new Set(state.walls);
  const dirs: ReadonlyArray<[number, number]> = [
    [-1, 0],
    [0, 1],
    [1, 0],
    [0, -1],
  ];
  const inBounds = (r: number, c: number) => r >= 0 && r < state.rows && c >= 0 && c < state.cols;
  const cellWeight = (r: number, c: number) => state.weights[coordKey(r, c)] ?? 1;
  const manhattan = (r: number, c: number) =>
    (Math.abs(r - state.goal.r) + Math.abs(c - state.goal.c)) * state.heuristicWeight;

  const startK = coordKey(state.start.r, state.start.c);
  const goalK = coordKey(state.goal.r, state.goal.c);
  const parent = new Map<string, string | null>([[startK, null]]);
  const visited: GridCoord[] = [];
  const visitedSet = new Set<string>();

  const reconstruct = (found: boolean): PathResult => {
    if (!found) return { found: false, path: [], visited, steps: 0, totalCost: 0 };
    const path: GridCoord[] = [];
    let cur: string | null = goalK;
    while (cur !== null) {
      const [rs, cs] = cur.split(',');
      path.unshift({ r: Number(rs), c: Number(cs) });
      cur = parent.get(cur) ?? null;
    }
    let totalCost = 0;
    for (let i = 1; i < path.length; i += 1) {
      totalCost += cellWeight(path[i]!.r, path[i]!.c);
    }
    return { found: true, path, visited, steps: Math.max(0, path.length - 1), totalCost };
  };

  if (state.algorithm === 'bfs' || state.algorithm === 'dfs') {
    const frontier: GridCoord[] = [state.start];
    visitedSet.add(startK);
    while (frontier.length > 0) {
      const cur = state.algorithm === 'bfs' ? frontier.shift()! : frontier.pop()!;
      const k = coordKey(cur.r, cur.c);
      visited.push(cur);
      if (k === goalK) return reconstruct(true);
      for (const [dr, dc] of dirs) {
        const nr = cur.r + dr;
        const nc = cur.c + dc;
        const nk = coordKey(nr, nc);
        if (!inBounds(nr, nc) || wallSet.has(nk) || visitedSet.has(nk)) continue;
        visitedSet.add(nk);
        parent.set(nk, k);
        frontier.push({ r: nr, c: nc });
      }
    }
    return reconstruct(false);
  }

  // Dijkstra & A*
  const gScore = new Map<string, number>([[startK, 0]]);
  const open: Array<{ coord: GridCoord; f: number; g: number }> = [
    {
      coord: state.start,
      g: 0,
      f: state.algorithm === 'a-star' ? manhattan(state.start.r, state.start.c) : 0,
    },
  ];

  while (open.length > 0) {
    open.sort((a, b) => (a.f !== b.f ? a.f - b.f : a.g - b.g));
    const cur = open.shift()!;
    const k = coordKey(cur.coord.r, cur.coord.c);
    if (visitedSet.has(k)) continue;
    visitedSet.add(k);
    visited.push(cur.coord);
    if (k === goalK) return reconstruct(true);

    for (const [dr, dc] of dirs) {
      const nr = cur.coord.r + dr;
      const nc = cur.coord.c + dc;
      const nk = coordKey(nr, nc);
      if (!inBounds(nr, nc) || wallSet.has(nk)) continue;
      const tentativeG = cur.g + cellWeight(nr, nc);
      if (tentativeG < (gScore.get(nk) ?? Infinity)) {
        gScore.set(nk, tentativeG);
        parent.set(nk, k);
        const h = state.algorithm === 'a-star' ? manhattan(nr, nc) : 0;
        open.push({ coord: { r: nr, c: nc }, g: tentativeG, f: tentativeG + h });
      }
    }
  }
  return reconstruct(false);
}

function buildPreset(presetId: string): PathState {
  if (presetId === 'dead-end') {
    return {
      presetId,
      rows: 3,
      cols: 3,
      start: { r: 0, c: 0 },
      goal: { r: 0, c: 2 },
      walls: ['0,1', '1,2'],
      weights: {},
      algorithm: 'bfs',
      heuristicWeight: 1,
      result: null,
    };
  }
  // Default: weighted-oracle matching ORC-A02 (3x3, S=(0,0), G=(0,2), cell (0,1)=10)
  return {
    presetId: 'weighted-oracle',
    rows: 3,
    cols: 3,
    start: { r: 0, c: 0 },
    goal: { r: 0, c: 2 },
    walls: [],
    weights: { '0,1': 10 },
    algorithm: 'dijkstra',
    heuristicWeight: 1,
    result: null,
  };
}

export const A02_PRESETS: PresetDef<PathState, PathAction>[] = [
  {
    id: 'weighted-oracle',
    titleKey: 'a02.preset.weightedOracle.title',
    descriptionKey: 'a02.preset.weightedOracle.desc',
    seed: 1,
    guidedSteps: [{ type: 'set_algorithm', algorithm: 'bfs' }, { type: 'run' }, { type: 'set_algorithm', algorithm: 'dijkstra' }, { type: 'run' }],
  },
  {
    id: 'dead-end',
    titleKey: 'a02.preset.deadEnd.title',
    descriptionKey: 'a02.preset.deadEnd.desc',
    seed: 2,
  },
];

export const a02Simulator: Simulator<PathState, PathAction> = {
  id: 'A02',
  version: 1,
  limits: LIMITS,
  presets: A02_PRESETS,
  init: (presetId) => buildPreset(presetId),

  validate(state, action): string[] {
    if (action.type === 'set_weight') {
      if (!Number.isFinite(action.weight) || action.weight < 1 || action.weight > 100) {
        return ['a02.err.negativeWeight'];
      }
    }
    if (action.type === 'toggle_wall') {
      const k = coordKey(action.r, action.c);
      if (k === coordKey(state.start.r, state.start.c) || k === coordKey(state.goal.r, state.goal.c)) {
        return ['a02.err.cannotWallEndpoint'];
      }
    }
    return [];
  },

  apply(state, action): Step<PathState> {
    const next = structuredClone(state);
    if (action.type === 'set_algorithm') {
      next.algorithm = action.algorithm;
      if (action.heuristicWeight !== undefined) next.heuristicWeight = action.heuristicWeight;
      next.result = null;
      return {
        id: '',
        index: 0,
        actionLabel: 'a02.act.setAlgorithm',
        before: state,
        after: next,
        changed: ['algorithm'],
        unchanged: ['walls', 'weights'],
        explanationKey: 'a02.exp.config',
        params: { algorithm: action.algorithm },
        highlights: ['controls'],
        isSimulatorControl: true,
      };
    }
    if (action.type === 'toggle_wall') {
      const k = coordKey(action.r, action.c);
      next.walls = next.walls.includes(k) ? next.walls.filter((w) => w !== k) : [...next.walls, k];
      next.result = null;
      return {
        id: '',
        index: 0,
        actionLabel: 'a02.act.toggleWall',
        before: state,
        after: next,
        changed: ['walls'],
        unchanged: ['algorithm'],
        explanationKey: 'a02.exp.gridEdited',
        params: { cell: k },
        highlights: [`cell-${k}`],
        isSimulatorControl: true,
      };
    }
    if (action.type === 'set_weight') {
      const k = coordKey(action.r, action.c);
      next.weights[k] = action.weight;
      next.result = null;
      return {
        id: '',
        index: 0,
        actionLabel: 'a02.act.setWeight',
        before: state,
        after: next,
        changed: ['weights'],
        unchanged: ['algorithm'],
        explanationKey: 'a02.exp.gridEdited',
        params: { cell: k },
        highlights: [`cell-${k}`],
        isSimulatorControl: true,
      };
    }

    const res = runPathfinding(next);
    next.result = res;
    return {
      id: '',
      index: 0,
      actionLabel: 'a02.act.run',
      before: state,
      after: next,
      changed: ['result'],
      unchanged: ['walls', 'weights'],
      explanationKey: res.found ? 'a02.exp.found' : 'a02.exp.unreachable',
      params: { algorithm: next.algorithm, steps: res.steps, cost: res.totalCost },
      highlights: ['grid-path'],
      pseudocodeLine: 4,
      predictionPromptKey: state.result === null ? 'a02.pred.stepsVsCost' : undefined,
    };
  },

  grade(state, challengeId): GradeResult {
    if (!state.result) return { passed: false, feedbackKey: 'a02.grade.fail' };
    if (challengeId === 'a02-ch-optimal-cost') {
      const ok =
        state.result.found &&
        state.result.totalCost === 4 &&
        (state.algorithm === 'dijkstra' || (state.algorithm === 'a-star' && state.heuristicWeight === 1));
      return ok ? { passed: true, feedbackKey: 'a02.grade.pass' } : { passed: false, feedbackKey: 'a02.grade.fail' };
    }
    if (challengeId === 'a02-ch-dead-end') {
      const ok = !state.result.found && state.result.visited.length > 0;
      return ok ? { passed: true, feedbackKey: 'a02.grade.pass' } : { passed: false, feedbackKey: 'a02.grade.fail' };
    }
    return { passed: false, feedbackKey: 'a02.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    return {
      algorithm: state.algorithm,
      found: state.result ? (state.result.found ? 'yes' : 'no') : 'not_run',
      steps: state.result?.steps ?? 0,
      totalCost: state.result?.totalCost ?? 0,
      visited: state.result?.visited.length ?? 0,
    };
  },
};
