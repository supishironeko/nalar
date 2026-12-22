import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';

export type GdFunctionId = 'quadratic' | 'quartic';

export type GdPoint = {
  step: number;
  x: number;
  fx: number;
  grad: number;
};

export type GdState = {
  presetId: string;
  fnId: GdFunctionId;
  x0: number;
  learningRate: number;
  stopGradThreshold: number;
  trajectory: GdPoint[];
  status: 'running' | 'converged' | 'diverged' | 'oscillating';
};

export type GdAction =
  | { type: 'step' }
  | { type: 'run_until_stop' }
  | { type: 'configure'; fnId?: GdFunctionId; x0?: number; learningRate?: number; stopGradThreshold?: number };

const LIMITS: InputLimits = { maxItems: 100, maxSteps: 100, maxLength: 64, reasonKey: 'e03.err.limitReason' };

function evalFn(fnId: GdFunctionId, x: number): { fx: number; grad: number } {
  if (fnId === 'quartic') {
    // f(x) = x^4 - 3x^2 + 2 -> f'(x) = 4x^3 - 6x (non-convex with 2 minima)
    return { fx: x ** 4 - 3 * x ** 2 + 2, grad: 4 * x ** 3 - 6 * x };
  }
  // f(x) = x^2 -> f'(x) = 2x (ORC-E03)
  return { fx: x * x, grad: 2 * x };
}

function buildState(
  presetId: string,
  fnId: GdFunctionId,
  x0: number,
  learningRate: number,
  stopGradThreshold: number,
): GdState {
  const { fx, grad } = evalFn(fnId, x0);
  return {
    presetId,
    fnId,
    x0,
    learningRate,
    stopGradThreshold,
    trajectory: [{ step: 0, x: x0, fx, grad }],
    status: Math.abs(grad) < stopGradThreshold ? 'converged' : 'running',
  };
}

function advanceOne(state: GdState): GdState {
  if (state.status !== 'running') return state;
  const next = structuredClone(state);
  const cur = next.trajectory.at(-1)!;
  const xNext = cur.x - next.learningRate * cur.grad;
  if (!Number.isFinite(xNext) || Math.abs(xNext) > 1e6) {
    next.status = 'diverged';
    return next;
  }
  const { fx, grad } = evalFn(next.fnId, xNext);
  const pt: GdPoint = { step: cur.step + 1, x: xNext, fx, grad };
  next.trajectory.push(pt);
  if (Math.abs(grad) < next.stopGradThreshold) {
    next.status = 'converged';
  } else if (Math.abs(xNext) > Math.abs(cur.x) * 1.1 && next.trajectory.length >= 4) {
    next.status = 'diverged';
  } else if (next.trajectory.length >= 4 && Math.abs(Math.abs(xNext) - Math.abs(cur.x)) < 1e-9) {
    next.status = 'oscillating';
  }
  return next;
}

export const E03_PRESETS: PresetDef<GdState, GdAction>[] = [
  {
    id: 'convex-converge',
    titleKey: 'e03.preset.convex.title',
    descriptionKey: 'e03.preset.convex.desc',
    seed: 1,
    guidedSteps: [{ type: 'step' }, { type: 'run_until_stop' }],
  },
  { id: 'diverge-lr', titleKey: 'e03.preset.diverge.title', descriptionKey: 'e03.preset.diverge.desc', seed: 2 },
  { id: 'overshoot-lr', titleKey: 'e03.preset.overshoot.title', descriptionKey: 'e03.preset.overshoot.desc', seed: 3 },
];

export const e03Simulator: Simulator<GdState, GdAction> = {
  id: 'E03',
  version: 1,
  limits: LIMITS,
  presets: E03_PRESETS,

  init(presetId): GdState {
    if (presetId === 'diverge-lr') return buildState(presetId, 'quadratic', 4, 1.25, 0.01);
    if (presetId === 'overshoot-lr') return buildState(presetId, 'quadratic', 4, 0.75, 0.01);
    return buildState('convex-converge', 'quadratic', 4, 0.25, 0.01);
  },

  validate(_state, action): string[] {
    if (action.type === 'configure') {
      if (action.learningRate !== undefined && (!Number.isFinite(action.learningRate) || action.learningRate <= 0 || action.learningRate > 5)) {
        return ['e03.err.invalidLr'];
      }
      if (action.x0 !== undefined && (!Number.isFinite(action.x0) || Math.abs(action.x0) > 100)) {
        return ['e03.err.invalidX0'];
      }
    }
    return [];
  },

  apply(state, action): Step<GdState> {
    if (action.type === 'configure') {
      const after = buildState(
        state.presetId,
        action.fnId ?? state.fnId,
        action.x0 ?? state.x0,
        action.learningRate ?? state.learningRate,
        action.stopGradThreshold ?? state.stopGradThreshold,
      );
      return {
        id: '',
        index: 0,
        actionLabel: 'e03.act.configure',
        before: state,
        after,
        changed: ['learningRate', 'x0'],
        unchanged: [],
        explanationKey: 'e03.exp.configure',
        params: { lr: after.learningRate, x0: after.x0 },
        highlights: ['controls'],
        isSimulatorControl: true,
      };
    }

    let after = state;
    if (action.type === 'run_until_stop') {
      let guard = 0;
      while (after.status === 'running' && guard < 50) {
        after = advanceOne(after);
        guard += 1;
      }
    } else {
      after = advanceOne(state);
    }

    const pt = after.trajectory.at(-1)!;
    return {
      id: '',
      index: 0,
      actionLabel: action.type === 'run_until_stop' ? 'e03.act.run' : 'e03.act.step',
      before: state,
      after,
      changed: ['trajectory', 'status'],
      unchanged: ['learningRate'],
      explanationKey:
        after.status === 'diverged'
          ? 'e03.exp.diverged'
          : after.status === 'converged'
            ? 'e03.exp.converged'
            : 'e03.exp.step',
      params: { step: pt.step, x: Math.round(pt.x * 10000) / 10000, grad: Math.round(pt.grad * 10000) / 10000 },
      highlights: ['function-curve'],
      predictionPromptKey: state.trajectory.length === 1 ? 'e03.pred.firstStep' : undefined,
    };
  },

  grade(state, challengeId): GradeResult {
    if (challengeId === 'e03-ch-converge') {
      const last = state.trajectory.at(-1)!;
      const ok = state.status === 'converged' && Math.abs(last.grad) < state.stopGradThreshold;
      return ok ? { passed: true, feedbackKey: 'e03.grade.pass' } : { passed: false, feedbackKey: 'e03.grade.fail' };
    }
    if (challengeId === 'e03-ch-fix-divergence') {
      const ok = state.status === 'converged' && state.learningRate < 1;
      return ok ? { passed: true, feedbackKey: 'e03.grade.pass' } : { passed: false, feedbackKey: 'e03.grade.fail' };
    }
    return { passed: false, feedbackKey: 'e03.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    const pt = state.trajectory.at(-1)!;
    return {
      step: pt.step,
      x: Math.round(pt.x * 100000) / 100000,
      grad: Math.round(pt.grad * 100000) / 100000,
      learningRate: state.learningRate,
      status: state.status,
    };
  },
};
