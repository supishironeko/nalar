import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';

export type ResourceDef = { id: string; instances: number };

export type DeadlockState = {
  presetId: string;
  processes: string[];
  resources: ResourceDef[];
  /** allocation[proc][res] = count held */
  allocation: Record<string, Record<string, number>>;
  /** request[proc][res] = count waiting for */
  request: Record<string, Record<string, number>>;
  hasCycle: boolean;
  isDeadlocked: boolean;
  deadlockedProcesses: string[];
  safeSequence: string[];
  hadDeadlock: boolean;
  releasedCount: number;
};

export type DeadlockAction =
  | { type: 'request'; processId: string; resourceId: string }
  | { type: 'release'; processId: string; resourceId: string };

const LIMITS: InputLimits = { maxItems: 10, maxSteps: 80, maxLength: 32, reasonKey: 'b03.err.limitReason' };

export function analyzeDeadlock(
  processes: readonly string[],
  resources: readonly ResourceDef[],
  allocation: Record<string, Record<string, number>>,
  request: Record<string, Record<string, number>>,
): { hasCycle: boolean; isDeadlocked: boolean; deadlockedProcesses: string[]; safeSequence: string[] } {
  // Available vector
  const work: Record<string, number> = {};
  for (const r of resources) {
    const held = processes.reduce((s, p) => s + (allocation[p]?.[r.id] ?? 0), 0);
    work[r.id] = Math.max(0, r.instances - held);
  }

  // Exact Banker / multi-instance deadlock detection algorithm
  const finished = new Set<string>();
  const safeSequence: string[] = [];
  let progressed = true;
  while (progressed) {
    progressed = false;
    for (const p of processes) {
      if (finished.has(p)) continue;
      const canFinish = resources.every((r) => (request[p]?.[r.id] ?? 0) <= (work[r.id] ?? 0));
      if (canFinish) {
        for (const r of resources) work[r.id] = (work[r.id] ?? 0) + (allocation[p]?.[r.id] ?? 0);
        finished.add(p);
        safeSequence.push(p);
        progressed = true;
      }
    }
  }
  const deadlockedProcesses = processes.filter((p) => !finished.has(p));

  // Detect directed cycle in RAG (P -> R for request, R -> P for allocation)
  const adj = new Map<string, string[]>();
  for (const p of processes) {
    for (const r of resources) {
      if ((request[p]?.[r.id] ?? 0) > 0) adj.set(`P:${p}`, [...(adj.get(`P:${p}`) ?? []), `R:${r.id}`]);
      if ((allocation[p]?.[r.id] ?? 0) > 0) adj.set(`R:${r.id}`, [...(adj.get(`R:${r.id}`) ?? []), `P:${p}`]);
    }
  }
  const color = new Map<string, number>();
  let hasCycle = false;
  const dfs = (u: string) => {
    color.set(u, 1);
    for (const v of adj.get(u) ?? []) {
      if (color.get(v) === 1) hasCycle = true;
      else if (!color.get(v)) dfs(v);
    }
    color.set(u, 2);
  };
  for (const node of adj.keys()) {
    if (!color.get(node)) dfs(node);
  }

  return {
    hasCycle,
    isDeadlocked: deadlockedProcesses.length > 0,
    deadlockedProcesses,
    safeSequence,
  };
}

function buildState(
  presetId: string,
  processes: string[],
  resources: ResourceDef[],
  allocation: Record<string, Record<string, number>>,
  request: Record<string, Record<string, number>>,
  hadDeadlock = false,
  releasedCount = 0,
): DeadlockState {
  const analysis = analyzeDeadlock(processes, resources, allocation, request);
  return {
    presetId,
    processes,
    resources,
    allocation,
    request,
    ...analysis,
    hadDeadlock: hadDeadlock || analysis.isDeadlocked,
    releasedCount,
  };
}

function initPreset(presetId: string): DeadlockState {
  if (presetId === 'multi-instance-cycle') {
    // Matches ORC-B03: R1 has 2 instances, R2 has 1; cycle P1->R2->P2->R1->P1 exists, NO deadlock because P3 can finish!
    return buildState(
      presetId,
      ['P1', 'P2', 'P3'],
      [
        { id: 'R1', instances: 2 },
        { id: 'R2', instances: 1 },
      ],
      { P1: { R1: 1, R2: 0 }, P2: { R1: 0, R2: 1 }, P3: { R1: 1, R2: 0 } },
      { P1: { R1: 0, R2: 1 }, P2: { R1: 1, R2: 0 }, P3: { R1: 0, R2: 0 } },
    );
  }
  // Default: single-instance two-process circular wait setup
  return buildState(
    'single-instance',
    ['P1', 'P2'],
    [
      { id: 'R1', instances: 1 },
      { id: 'R2', instances: 1 },
    ],
    { P1: { R1: 1, R2: 0 }, P2: { R1: 0, R2: 1 } },
    { P1: { R1: 0, R2: 1 }, P2: { R1: 0, R2: 0 } },
  );
}

export const B03_PRESETS: PresetDef<DeadlockState, DeadlockAction>[] = [
  {
    id: 'single-instance',
    titleKey: 'b03.preset.singleInstance.title',
    descriptionKey: 'b03.preset.singleInstance.desc',
    seed: 1,
    guidedSteps: [{ type: 'request', processId: 'P2', resourceId: 'R1' }],
  },
  {
    id: 'multi-instance-cycle',
    titleKey: 'b03.preset.multiInstance.title',
    descriptionKey: 'b03.preset.multiInstance.desc',
    seed: 2,
  },
];

export const b03Simulator: Simulator<DeadlockState, DeadlockAction> = {
  id: 'B03',
  version: 1,
  limits: LIMITS,
  presets: B03_PRESETS,
  init: (presetId) => initPreset(presetId),

  validate(state, action): string[] {
    if (!state.processes.includes(action.processId) || !state.resources.some((r) => r.id === action.resourceId)) {
      return ['b03.err.invalidTarget'];
    }
    if (action.type === 'release' && (state.allocation[action.processId]?.[action.resourceId] ?? 0) <= 0) {
      return ['b03.err.notHeld'];
    }
    return [];
  },

  apply(state, action): Step<DeadlockState> {
    const alloc = structuredClone(state.allocation);
    const req = structuredClone(state.request);
    const resDef = state.resources.find((r) => r.id === action.resourceId)!;

    if (action.type === 'request') {
      const held = state.processes.reduce((s, p) => s + (alloc[p]?.[action.resourceId] ?? 0), 0);
      if (held < resDef.instances) {
        alloc[action.processId]![action.resourceId] = (alloc[action.processId]![action.resourceId] ?? 0) + 1;
      } else {
        req[action.processId]![action.resourceId] = (req[action.processId]![action.resourceId] ?? 0) + 1;
      }
    } else {
      alloc[action.processId]![action.resourceId] = Math.max(0, (alloc[action.processId]![action.resourceId] ?? 0) - 1);
      // Grant to first waiting process if any
      const waiter = state.processes.find((p) => (req[p]?.[action.resourceId] ?? 0) > 0);
      if (waiter) {
        req[waiter]![action.resourceId] = req[waiter]![action.resourceId]! - 1;
        alloc[waiter]![action.resourceId] = (alloc[waiter]![action.resourceId] ?? 0) + 1;
      }
    }

    const after = buildState(
      state.presetId,
      state.processes,
      state.resources,
      alloc,
      req,
      state.hadDeadlock,
      state.releasedCount + (action.type === 'release' ? 1 : 0),
    );
    return {
      id: '',
      index: 0,
      actionLabel: action.type === 'request' ? 'b03.act.request' : 'b03.act.release',
      before: state,
      after,
      changed: ['allocation', 'request', 'isDeadlocked'],
      unchanged: ['resources'],
      explanationKey: after.isDeadlocked
        ? 'b03.exp.deadlockDetected'
        : after.hasCycle
          ? 'b03.exp.cycleNoDeadlock'
          : 'b03.exp.safe',
      params: { processId: action.processId, resourceId: action.resourceId },
      highlights: ['resource-graph'],
      predictionPromptKey: action.type === 'request' ? 'b03.pred.cycleDeadlock' : undefined,
    };
  },

  grade(state, challengeId): GradeResult {
    if (challengeId === 'b03-ch-trigger-deadlock') {
      return state.isDeadlocked && state.deadlockedProcesses.length >= 2
        ? { passed: true, feedbackKey: 'b03.grade.pass' }
        : { passed: false, feedbackKey: 'b03.grade.fail' };
    }
    if (challengeId === 'b03-ch-break-deadlock') {
      return state.hadDeadlock && state.releasedCount > 0 && !state.isDeadlocked && state.safeSequence.length === state.processes.length
        ? { passed: true, feedbackKey: 'b03.grade.pass' }
        : { passed: false, feedbackKey: 'b03.grade.fail' };
    }
    return { passed: false, feedbackKey: 'b03.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    return {
      hasCycle: state.hasCycle ? 'yes' : 'no',
      isDeadlocked: state.isDeadlocked ? 'yes' : 'no',
      deadlocked: state.deadlockedProcesses.join(', ') || 'none',
      safeSequence: state.safeSequence.join(' -> ') || 'none',
    };
  },
};
