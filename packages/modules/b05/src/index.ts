import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';

export type ProcessStateName = 'New' | 'Ready' | 'Running' | 'Waiting' | 'Terminated';

export type ProcessEvent = 'admit' | 'dispatch' | 'interrupt' | 'io_wait' | 'io_complete' | 'exit';

export type LifecycleState = {
  presetId: string;
  currentState: ProcessStateName;
  history: Array<{ from: ProcessStateName; event: ProcessEvent; to: ProcessStateName }>;
  visitedStates: ProcessStateName[];
  illegalAttempts: number;
};

export type LifecycleAction = { type: 'trigger'; event: ProcessEvent };

const LIMITS: InputLimits = { maxItems: 10, maxSteps: 60, maxLength: 32, reasonKey: 'b05.err.limitReason' };

const TRANSITIONS: Record<ProcessStateName, Partial<Record<ProcessEvent, ProcessStateName>>> = {
  New: { admit: 'Ready' },
  Ready: { dispatch: 'Running' },
  Running: { interrupt: 'Ready', io_wait: 'Waiting', exit: 'Terminated' },
  Waiting: { io_complete: 'Ready' },
  Terminated: {},
};

function initPreset(presetId: string): LifecycleState {
  if (presetId === 'waiting-io') {
    return {
      presetId,
      currentState: 'Waiting',
      history: [
        { from: 'New', event: 'admit', to: 'Ready' },
        { from: 'Ready', event: 'dispatch', to: 'Running' },
        { from: 'Running', event: 'io_wait', to: 'Waiting' },
      ],
      visitedStates: ['New', 'Ready', 'Running', 'Waiting'],
      illegalAttempts: 0,
    };
  }
  return {
    presetId: 'new-process',
    currentState: 'New',
    history: [],
    visitedStates: ['New'],
    illegalAttempts: 0,
  };
}

export const B05_PRESETS: PresetDef<LifecycleState, LifecycleAction>[] = [
  {
    id: 'new-process',
    titleKey: 'b05.preset.newProcess.title',
    descriptionKey: 'b05.preset.newProcess.desc',
    seed: 1,
    guidedSteps: [
      { type: 'trigger', event: 'admit' },
      { type: 'trigger', event: 'dispatch' },
      { type: 'trigger', event: 'io_wait' },
      { type: 'trigger', event: 'io_complete' },
      { type: 'trigger', event: 'dispatch' },
      { type: 'trigger', event: 'exit' },
    ],
  },
  { id: 'waiting-io', titleKey: 'b05.preset.waitingIo.title', descriptionKey: 'b05.preset.waitingIo.desc', seed: 2 },
];

export const b05Simulator: Simulator<LifecycleState, LifecycleAction> = {
  id: 'B05',
  version: 1,
  limits: LIMITS,
  presets: B05_PRESETS,
  init: (presetId) => initPreset(presetId),

  validate(state, action): string[] {
    const next = TRANSITIONS[state.currentState][action.event];
    if (!next) return ['b05.err.illegalTransition'];
    return [];
  },

  apply(state, action): Step<LifecycleState> {
    const target = TRANSITIONS[state.currentState][action.event]!;
    const next: LifecycleState = {
      ...state,
      currentState: target,
      history: [...state.history, { from: state.currentState, event: action.event, to: target }],
      visitedStates: state.visitedStates.includes(target)
        ? state.visitedStates
        : [...state.visitedStates, target],
    };
    return {
      id: '',
      index: 0,
      actionLabel: `b05.act.${action.event}`,
      before: state,
      after: next,
      changed: ['currentState'],
      unchanged: [],
      explanationKey: `b05.exp.${action.event}`,
      params: { from: state.currentState, to: target },
      highlights: [`state-${target}`],
      predictionPromptKey: state.currentState === 'Waiting' ? 'b05.pred.afterIo' : undefined,
    };
  },

  grade(state, challengeId): GradeResult {
    if (challengeId === 'b05-ch-full-cycle') {
      const ok =
        state.currentState === 'Terminated' &&
        state.visitedStates.includes('Waiting') &&
        state.visitedStates.includes('Running');
      return ok ? { passed: true, feedbackKey: 'b05.grade.pass' } : { passed: false, feedbackKey: 'b05.grade.fail' };
    }
    if (challengeId === 'b05-ch-io-resume') {
      const ioThenDispatch = state.history.some(
        (h, i) => h.event === 'io_complete' && h.to === 'Ready' && state.history[i + 1]?.event === 'dispatch',
      );
      return ioThenDispatch && state.currentState === 'Running'
        ? { passed: true, feedbackKey: 'b05.grade.pass' }
        : { passed: false, feedbackKey: 'b05.grade.fail' };
    }
    return { passed: false, feedbackKey: 'b05.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    return {
      currentState: state.currentState,
      transitions: state.history.length,
      visited: state.visitedStates.join(' -> '),
    };
  },
};
