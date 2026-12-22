import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';

export type CpuAlgorithm =
  | 'fcfs'
  | 'sjf'
  | 'srtf'
  | 'priority'
  | 'priority-preemptive'
  | 'round-robin';

export type CpuProcess = {
  id: string;
  arrival: number;
  burst: number;
  /** Lower number = higher priority (matching CURRICULUM_ORACLE ORC-B01). */
  priority: number;
};

export type GanttBlock = {
  processId: string | 'IDLE';
  start: number;
  end: number;
};

export type ProcessMetrics = {
  id: string;
  arrival: number;
  burst: number;
  completion: number;
  turnaround: number;
  waiting: number;
  response: number;
};

export type CpuScheduleResult = {
  gantt: GanttBlock[];
  metrics: ProcessMetrics[];
  avgWaiting: number;
  avgTurnaround: number;
  avgResponse: number;
  hasIdleTime: boolean;
};

export type CpuState = {
  presetId: string;
  algorithm: CpuAlgorithm;
  quantum: number;
  processes: CpuProcess[];
  result: CpuScheduleResult | null;
};

export type CpuAction =
  | { type: 'run' }
  | { type: 'set_algorithm'; algorithm: CpuAlgorithm }
  | { type: 'set_quantum'; quantum: number }
  | { type: 'set_processes'; processes: CpuProcess[] };

const LIMITS: InputLimits = {
  maxItems: 10,
  maxSteps: 80,
  maxLength: 64,
  reasonKey: 'b01.err.limitReason',
};

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function pushBlock(gantt: GanttBlock[], processId: string | 'IDLE', start: number, end: number): void {
  if (end <= start) return;
  const last = gantt.at(-1);
  if (last && last.processId === processId && last.end === start) {
    last.end = end;
  } else {
    gantt.push({ processId, start, end });
  }
}

export function computeCpuSchedule(
  processes: readonly CpuProcess[],
  algorithm: CpuAlgorithm,
  quantum: number,
): CpuScheduleResult {
  const procs = processes.map((p) => ({ ...p }));
  const n = procs.length;
  const gantt: GanttBlock[] = [];
  const firstStart = new Map<string, number>();
  const completion = new Map<string, number>();
  const remaining = new Map<string, number>(procs.map((p) => [p.id, p.burst]));

  const byArrivalThenId = (a: CpuProcess, b: CpuProcess) =>
    a.arrival !== b.arrival ? a.arrival - b.arrival : a.id.localeCompare(b.id);

  if (algorithm === 'fcfs' || algorithm === 'sjf' || algorithm === 'priority') {
    let time = 0;
    const done = new Set<string>();
    while (done.size < n) {
      const ready = procs.filter((p) => !done.has(p.id) && p.arrival <= time);
      if (ready.length === 0) {
        const nextArrival = Math.min(...procs.filter((p) => !done.has(p.id)).map((p) => p.arrival));
        pushBlock(gantt, 'IDLE', time, nextArrival);
        time = nextArrival;
        continue;
      }
      ready.sort((a, b) => {
        if (algorithm === 'sjf' && a.burst !== b.burst) return a.burst - b.burst;
        if (algorithm === 'priority' && a.priority !== b.priority) return a.priority - b.priority;
        return byArrivalThenId(a, b);
      });
      const chosen = ready[0]!;
      firstStart.set(chosen.id, time);
      pushBlock(gantt, chosen.id, time, time + chosen.burst);
      time += chosen.burst;
      completion.set(chosen.id, time);
      done.add(chosen.id);
    }
  } else if (algorithm === 'srtf' || algorithm === 'priority-preemptive') {
    let time = 0;
    const done = new Set<string>();
    while (done.size < n) {
      const ready = procs.filter((p) => !done.has(p.id) && p.arrival <= time);
      if (ready.length === 0) {
        const nextArrival = Math.min(...procs.filter((p) => !done.has(p.id)).map((p) => p.arrival));
        pushBlock(gantt, 'IDLE', time, nextArrival);
        time = nextArrival;
        continue;
      }
      ready.sort((a, b) => {
        if (algorithm === 'srtf') {
          const ra = remaining.get(a.id)!;
          const rb = remaining.get(b.id)!;
          if (ra !== rb) return ra - rb;
        } else if (a.priority !== b.priority) {
          return a.priority - b.priority;
        }
        return byArrivalThenId(a, b);
      });
      const chosen = ready[0]!;
      if (!firstStart.has(chosen.id)) firstStart.set(chosen.id, time);
      pushBlock(gantt, chosen.id, time, time + 1);
      const rem = remaining.get(chosen.id)! - 1;
      remaining.set(chosen.id, rem);
      time += 1;
      if (rem === 0) {
        completion.set(chosen.id, time);
        done.add(chosen.id);
      }
    }
  } else {
    // Round Robin: newly arrived processes at `t <= endTime` enqueue BEFORE preempted running process!
    const sorted = procs.slice().sort(byArrivalThenId);
    const queue: CpuProcess[] = [];
    const enqueued = new Set<string>();
    let time = 0;
    let finished = 0;

    const enqueueUpTo = (t: number) => {
      for (const p of sorted) {
        if (!enqueued.has(p.id) && p.arrival <= t) {
          queue.push(p);
          enqueued.add(p.id);
        }
      }
    };

    enqueueUpTo(0);
    while (finished < n) {
      if (queue.length === 0) {
        const nextProc = sorted.find((p) => !enqueued.has(p.id))!;
        pushBlock(gantt, 'IDLE', time, nextProc.arrival);
        time = nextProc.arrival;
        enqueueUpTo(time);
        continue;
      }
      const chosen = queue.shift()!;
      if (!firstStart.has(chosen.id)) firstStart.set(chosen.id, time);
      const rem = remaining.get(chosen.id)!;
      const slice = Math.min(quantum, rem);
      pushBlock(gantt, chosen.id, time, time + slice);
      time += slice;
      remaining.set(chosen.id, rem - slice);
      // Enqueue arrivals up to current time BEFORE re-enqueuing preempted chosen process
      enqueueUpTo(time);
      if (rem - slice > 0) {
        queue.push(chosen);
      } else {
        completion.set(chosen.id, time);
        finished += 1;
      }
    }
  }

  const metrics: ProcessMetrics[] = procs.map((p) => {
    const ct = completion.get(p.id) ?? 0;
    const tat = ct - p.arrival;
    const wt = tat - p.burst;
    const rt = (firstStart.get(p.id) ?? p.arrival) - p.arrival;
    return {
      id: p.id,
      arrival: p.arrival,
      burst: p.burst,
      completion: ct,
      turnaround: tat,
      waiting: wt,
      response: rt,
    };
  });

  const avgWaiting = n ? round2(metrics.reduce((s, m) => s + m.waiting, 0) / n) : 0;
  const avgTurnaround = n ? round2(metrics.reduce((s, m) => s + m.turnaround, 0) / n) : 0;
  const avgResponse = n ? round2(metrics.reduce((s, m) => s + m.response, 0) / n) : 0;

  return {
    gantt,
    metrics,
    avgWaiting,
    avgTurnaround,
    avgResponse,
    hasIdleTime: gantt.some((b) => b.processId === 'IDLE'),
  };
}

const ORACLE_PROCESSES: CpuProcess[] = [
  { id: 'P1', arrival: 0, burst: 5, priority: 2 },
  { id: 'P2', arrival: 1, burst: 3, priority: 1 },
  { id: 'P3', arrival: 2, burst: 1, priority: 3 },
  { id: 'P4', arrival: 12, burst: 2, priority: 1 },
];

const CONVOY_PROCESSES: CpuProcess[] = [
  { id: 'P1', arrival: 0, burst: 10, priority: 2 },
  { id: 'P2', arrival: 1, burst: 1, priority: 1 },
  { id: 'P3', arrival: 2, burst: 2, priority: 1 },
];

function buildPreset(presetId: string): CpuState {
  if (presetId === 'convoy-effect') {
    return { presetId, algorithm: 'fcfs', quantum: 2, processes: structuredClone(CONVOY_PROCESSES), result: null };
  }
  if (presetId === 'rr-quantum') {
    return { presetId, algorithm: 'round-robin', quantum: 2, processes: structuredClone(ORACLE_PROCESSES), result: null };
  }
  return {
    presetId: 'idle-gap-oracle',
    algorithm: 'fcfs',
    quantum: 2,
    processes: structuredClone(ORACLE_PROCESSES),
    result: null,
  };
}

export const B01_PRESETS: PresetDef<CpuState, CpuAction>[] = [
  {
    id: 'idle-gap-oracle',
    titleKey: 'b01.preset.idleGapOracle.title',
    descriptionKey: 'b01.preset.idleGapOracle.desc',
    seed: 1,
    guidedSteps: [{ type: 'run' }, { type: 'set_algorithm', algorithm: 'sjf' }, { type: 'run' }],
  },
  {
    id: 'convoy-effect',
    titleKey: 'b01.preset.convoyEffect.title',
    descriptionKey: 'b01.preset.convoyEffect.desc',
    seed: 2,
  },
  {
    id: 'rr-quantum',
    titleKey: 'b01.preset.rrQuantum.title',
    descriptionKey: 'b01.preset.rrQuantum.desc',
    seed: 3,
  },
];

export const b01Simulator: Simulator<CpuState, CpuAction> = {
  id: 'B01',
  version: 1,
  limits: LIMITS,
  presets: B01_PRESETS,

  init: (presetId) => buildPreset(presetId),

  validate(state, action): string[] {
    if (action.type === 'set_quantum') {
      if (!Number.isInteger(action.quantum) || action.quantum <= 0 || action.quantum > 50) {
        return ['b01.err.zeroQuantum'];
      }
    }
    if (action.type === 'set_processes') {
      if (action.processes.length === 0 || action.processes.length > LIMITS.maxItems) {
        return ['b01.err.limitReason'];
      }
      if (
        action.processes.some(
          (p) => !Number.isInteger(p.arrival) || p.arrival < 0 || !Number.isInteger(p.burst) || p.burst <= 0,
        )
      ) {
        return ['b01.err.invalidProcess'];
      }
    }
    if (action.type === 'run' && state.algorithm === 'round-robin' && state.quantum <= 0) {
      return ['b01.err.zeroQuantum'];
    }
    return [];
  },

  apply(state, action): Step<CpuState> {
    if (action.type === 'set_algorithm') {
      const after: CpuState = { ...state, algorithm: action.algorithm, result: null };
      return {
        id: '',
        index: 0,
        actionLabel: 'b01.act.setAlgorithm',
        before: state,
        after,
        changed: ['algorithm'],
        unchanged: ['processes'],
        explanationKey: 'b01.exp.config',
        params: { algorithm: action.algorithm },
        highlights: ['controls'],
        isSimulatorControl: true,
      };
    }
    if (action.type === 'set_quantum') {
      const after: CpuState = { ...state, quantum: action.quantum, result: null };
      return {
        id: '',
        index: 0,
        actionLabel: 'b01.act.setQuantum',
        before: state,
        after,
        changed: ['quantum'],
        unchanged: ['processes'],
        explanationKey: 'b01.exp.config',
        params: { algorithm: state.algorithm },
        highlights: ['controls'],
        isSimulatorControl: true,
      };
    }
    if (action.type === 'set_processes') {
      const after: CpuState = { ...state, processes: structuredClone(action.processes), result: null };
      return {
        id: '',
        index: 0,
        actionLabel: 'b01.act.editProcesses',
        before: state,
        after,
        changed: ['processes'],
        unchanged: ['algorithm'],
        explanationKey: 'b01.exp.config',
        params: { algorithm: state.algorithm },
        highlights: ['process-table'],
        isSimulatorControl: true,
      };
    }

    const result = computeCpuSchedule(state.processes, state.algorithm, state.quantum);
    const after: CpuState = { ...state, result };
    return {
      id: '',
      index: 0,
      actionLabel: 'b01.act.run',
      before: state,
      after,
      changed: ['gantt', 'metrics'],
      unchanged: ['processes'],
      explanationKey: 'b01.exp.run',
      params: {
        algorithm: state.algorithm,
        avgWait: result.avgWaiting,
        avgTurnaround: result.avgTurnaround,
      },
      highlights: ['gantt', 'metrics'],
      pseudocodeLine: 3,
      predictionPromptKey: state.result === null ? 'b01.pred.nextProcess' : undefined,
    };
  },

  grade(state, challengeId): GradeResult {
    if (!state.result) return { passed: false, feedbackKey: 'b01.grade.fail' };
    if (challengeId === 'b01-ch-avg-wait') {
      const ok = state.result.hasIdleTime && state.result.avgWaiting <= 2.0;
      return ok
        ? { passed: true, feedbackKey: 'b01.grade.pass' }
        : { passed: false, feedbackKey: 'b01.grade.fail' };
    }
    if (challengeId === 'b01-ch-quantum') {
      const ok =
        state.algorithm === 'round-robin' &&
        state.quantum === 2 &&
        state.result.metrics.length === state.processes.length;
      return ok
        ? { passed: true, feedbackKey: 'b01.grade.pass' }
        : { passed: false, feedbackKey: 'b01.grade.fail' };
    }
    return { passed: false, feedbackKey: 'b01.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    return {
      algorithm: state.algorithm,
      quantum: state.quantum,
      processCount: state.processes.length,
      avgWaiting: state.result?.avgWaiting ?? 'not_run',
      avgTurnaround: state.result?.avgTurnaround ?? 'not_run',
      hasIdle: state.result?.hasIdleTime ? 'yes' : 'no',
    };
  },
};
