import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';

export type DiskAlgorithm = 'fcfs' | 'sstf' | 'scan' | 'c-scan';
export type DiskDirection = 'up' | 'down';

export type DiskResult = {
  sequence: number[];
  totalMovement: number;
  /** For C-SCAN, reports both movement without wrap jump and including wrap jump (199->0). */
  serviceMovementWithoutWrap: number;
  wrapJumpIncluded: boolean;
};

export type DiskState = {
  presetId: string;
  algorithm: DiskAlgorithm;
  direction: DiskDirection;
  headStart: number;
  maxCylinder: number;
  queue: number[];
  result: DiskResult | null;
};

export type DiskAction =
  | { type: 'run' }
  | { type: 'set_config'; algorithm: DiskAlgorithm; direction: DiskDirection; headStart?: number };

const LIMITS: InputLimits = { maxItems: 20, maxSteps: 60, maxLength: 64, reasonKey: 'b06.err.limitReason' };

export function computeDiskSchedule(
  queue: readonly number[],
  headStart: number,
  maxCylinder: number,
  algorithm: DiskAlgorithm,
  direction: DiskDirection,
): DiskResult {
  const sequence: number[] = [headStart];
  let serviceMovementWithoutWrap = 0;
  let totalMovement = 0;

  const move = (to: number, isWrapJump = false) => {
    const prev = sequence.at(-1)!;
    const dist = Math.abs(to - prev);
    totalMovement += dist;
    if (!isWrapJump) serviceMovementWithoutWrap += dist;
    sequence.push(to);
  };

  if (algorithm === 'fcfs') {
    for (const cyl of queue) move(cyl);
  } else if (algorithm === 'sstf') {
    const remaining = queue.slice();
    while (remaining.length > 0) {
      const cur = sequence.at(-1)!;
      let bestIdx = 0;
      let bestDist = Infinity;
      remaining.forEach((cyl, idx) => {
        const d = Math.abs(cyl - cur);
        if (d < bestDist || (d === bestDist && cyl < remaining[bestIdx]!)) {
          bestDist = d;
          bestIdx = idx;
        }
      });
      const [chosen] = remaining.splice(bestIdx, 1);
      move(chosen!);
    }
  } else if (algorithm === 'scan') {
    const left = queue.filter((c) => c < headStart).sort((a, b) => b - a);
    const right = queue.filter((c) => c >= headStart).sort((a, b) => a - b);
    if (direction === 'down') {
      for (const c of left) move(c);
      if (right.length > 0) {
        if (sequence.at(-1) !== 0) move(0);
        for (const c of right) move(c);
      }
    } else {
      for (const c of right) move(c);
      if (left.length > 0) {
        if (sequence.at(-1) !== maxCylinder) move(maxCylinder);
        for (const c of left) move(c);
      }
    }
  } else {
    // C-SCAN
    const left = queue.filter((c) => c < headStart).sort((a, b) => a - b);
    const right = queue.filter((c) => c >= headStart).sort((a, b) => a - b);
    if (direction === 'up') {
      for (const c of right) move(c);
      if (left.length > 0) {
        if (sequence.at(-1) !== maxCylinder) move(maxCylinder);
        move(0, true);
        for (const c of left) move(c);
      }
    } else {
      for (const c of left.slice().reverse()) move(c);
      if (right.length > 0) {
        if (sequence.at(-1) !== 0) move(0);
        move(maxCylinder, true);
        for (const c of right.slice().reverse()) move(c);
      }
    }
  }

  return {
    sequence,
    totalMovement,
    serviceMovementWithoutWrap,
    wrapJumpIncluded: algorithm === 'c-scan',
  };
}

const ORACLE_QUEUE = [98, 183, 37, 122, 14, 124, 65, 67];

function initPreset(presetId: string): DiskState {
  if (presetId === 'cscan-up') {
    return { presetId, algorithm: 'c-scan', direction: 'up', headStart: 53, maxCylinder: 199, queue: ORACLE_QUEUE.slice(), result: null };
  }
  return { presetId: 'oracle-hdd', algorithm: 'fcfs', direction: 'down', headStart: 53, maxCylinder: 199, queue: ORACLE_QUEUE.slice(), result: null };
}

export const B06_PRESETS: PresetDef<DiskState, DiskAction>[] = [
  {
    id: 'oracle-hdd',
    titleKey: 'b06.preset.oracleHdd.title',
    descriptionKey: 'b06.preset.oracleHdd.desc',
    seed: 1,
    guidedSteps: [{ type: 'run' }, { type: 'set_config', algorithm: 'sstf', direction: 'down' }, { type: 'run' }],
  },
  { id: 'cscan-up', titleKey: 'b06.preset.cscanUp.title', descriptionKey: 'b06.preset.cscanUp.desc', seed: 2 },
];

export const b06Simulator: Simulator<DiskState, DiskAction> = {
  id: 'B06',
  version: 1,
  limits: LIMITS,
  presets: B06_PRESETS,
  init: (presetId) => initPreset(presetId),

  validate(state, action): string[] {
    if (action.type === 'set_config' && action.headStart !== undefined) {
      if (!Number.isInteger(action.headStart) || action.headStart < 0 || action.headStart > state.maxCylinder) {
        return ['b06.err.invalidHead'];
      }
    }
    return [];
  },

  apply(state, action): Step<DiskState> {
    if (action.type === 'set_config') {
      const after: DiskState = {
        ...state,
        algorithm: action.algorithm,
        direction: action.direction,
        headStart: action.headStart ?? state.headStart,
        result: null,
      };
      return {
        id: '',
        index: 0,
        actionLabel: 'b06.act.config',
        before: state,
        after,
        changed: ['algorithm', 'direction'],
        unchanged: ['queue'],
        explanationKey: 'b06.exp.config',
        params: { algorithm: action.algorithm, direction: action.direction },
        highlights: ['controls'],
        isSimulatorControl: true,
      };
    }

    const res = computeDiskSchedule(state.queue, state.headStart, state.maxCylinder, state.algorithm, state.direction);
    const after: DiskState = { ...state, result: res };
    return {
      id: '',
      index: 0,
      actionLabel: 'b06.act.run',
      before: state,
      after,
      changed: ['result'],
      unchanged: ['queue'],
      explanationKey: state.algorithm === 'c-scan' ? 'b06.exp.cscan' : 'b06.exp.run',
      params: {
        algorithm: state.algorithm,
        total: res.totalMovement,
        service: res.serviceMovementWithoutWrap,
      },
      highlights: ['disk-track'],
      predictionPromptKey: !state.result ? 'b06.pred.direction' : undefined,
    };
  },

  grade(state, challengeId): GradeResult {
    if (!state.result) return { passed: false, feedbackKey: 'b06.grade.fail' };
    if (challengeId === 'b06-ch-reduce-seek') {
      return state.result.totalMovement <= 236
        ? { passed: true, feedbackKey: 'b06.grade.pass' }
        : { passed: false, feedbackKey: 'b06.grade.fail' };
    }
    if (challengeId === 'b06-ch-cscan-jump') {
      return state.algorithm === 'c-scan' && state.result.serviceMovementWithoutWrap === 183 && state.result.totalMovement === 382
        ? { passed: true, feedbackKey: 'b06.grade.pass' }
        : { passed: false, feedbackKey: 'b06.grade.fail' };
    }
    return { passed: false, feedbackKey: 'b06.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    return {
      algorithm: state.algorithm,
      direction: state.direction,
      headStart: state.headStart,
      totalMovement: state.result?.totalMovement ?? 'not_run',
      serviceMovement: state.result?.serviceMovementWithoutWrap ?? 'not_run',
    };
  },
};
