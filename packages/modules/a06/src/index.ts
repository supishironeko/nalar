import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';

export type RecursionFn = 'factorial' | 'fibonacci';

export type CallFrame = {
  id: number;
  label: string;
  arg: number;
  depth: number;
  returnValue: number | null;
  parentId: number | null;
};

export type RecursionEvent = {
  kind: 'call' | 'base' | 'return';
  frameId: number;
  arg: number;
  returnValue: number | null;
  activeStack: CallFrame[];
  allNodes: CallFrame[];
};

export type RecursionState = {
  presetId: string;
  fn: RecursionFn;
  n: number;
  events: RecursionEvent[];
  cursor: number;
  activeStack: CallFrame[];
  callTree: CallFrame[];
  totalCalls: number;
  maxDepth: number;
  finalResult: number | null;
  done: boolean;
};

export type RecursionAction =
  | { type: 'step' }
  | { type: 'run_all' }
  | { type: 'configure'; fn: RecursionFn; n: number };

const LIMITS: InputLimits = { maxItems: 10, maxSteps: 200, maxLength: 32, reasonKey: 'a06.err.limitReason' };

export function buildRecursionTrace(fn: RecursionFn, n: number): {
  events: RecursionEvent[];
  totalCalls: number;
  maxDepth: number;
  finalResult: number;
} {
  const events: RecursionEvent[] = [];
  const stack: CallFrame[] = [];
  const allNodes: CallFrame[] = [];
  let seq = 1;
  let maxDepth = 0;

  const snap = (kind: RecursionEvent['kind'], frame: CallFrame) => {
    events.push({
      kind,
      frameId: frame.id,
      arg: frame.arg,
      returnValue: frame.returnValue,
      activeStack: structuredClone(stack),
      allNodes: structuredClone(allNodes),
    });
  };

  const runFact = (k: number, parentId: number | null, depth: number): number => {
    const frame: CallFrame = { id: seq++, label: `fact(${k})`, arg: k, depth, returnValue: null, parentId };
    maxDepth = Math.max(maxDepth, depth);
    stack.push(frame);
    allNodes.push(frame);
    snap('call', frame);
    if (k === 0) {
      frame.returnValue = 1;
      snap('base', frame);
      stack.pop();
      snap('return', frame);
      return 1;
    }
    const sub = runFact(k - 1, frame.id, depth + 1);
    frame.returnValue = k * sub;
    stack.pop();
    snap('return', frame);
    return frame.returnValue;
  };

  const runFib = (k: number, parentId: number | null, depth: number): number => {
    const frame: CallFrame = { id: seq++, label: `fib(${k})`, arg: k, depth, returnValue: null, parentId };
    maxDepth = Math.max(maxDepth, depth);
    stack.push(frame);
    allNodes.push(frame);
    snap('call', frame);
    if (k <= 1) {
      frame.returnValue = k;
      snap('base', frame);
      stack.pop();
      snap('return', frame);
      return k;
    }
    const left = runFib(k - 1, frame.id, depth + 1);
    const right = runFib(k - 2, frame.id, depth + 1);
    frame.returnValue = left + right;
    stack.pop();
    snap('return', frame);
    return frame.returnValue;
  };

  const finalResult = fn === 'factorial' ? runFact(n, null, 1) : runFib(n, null, 1);
  return { events, totalCalls: allNodes.length, maxDepth, finalResult };
}

function buildState(presetId: string, fn: RecursionFn, n: number): RecursionState {
  const { events, totalCalls, maxDepth } = buildRecursionTrace(fn, n);
  return {
    presetId,
    fn,
    n,
    events,
    cursor: -1,
    activeStack: [],
    callTree: [],
    totalCalls,
    maxDepth,
    finalResult: null,
    done: false,
  };
}

export const A06_PRESETS: PresetDef<RecursionState, RecursionAction>[] = [
  {
    id: 'factorial-4',
    titleKey: 'a06.preset.factorial4.title',
    descriptionKey: 'a06.preset.factorial4.desc',
    seed: 1,
    guidedSteps: [{ type: 'step' }, { type: 'step' }, { type: 'run_all' }],
  },
  { id: 'fibonacci-5', titleKey: 'a06.preset.fibonacci5.title', descriptionKey: 'a06.preset.fibonacci5.desc', seed: 2 },
  { id: 'factorial-0', titleKey: 'a06.preset.factorial0.title', descriptionKey: 'a06.preset.factorial0.desc', seed: 3 },
];

export const a06Simulator: Simulator<RecursionState, RecursionAction> = {
  id: 'A06',
  version: 1,
  limits: LIMITS,
  presets: A06_PRESETS,

  init(presetId): RecursionState {
    if (presetId === 'fibonacci-5') return buildState(presetId, 'fibonacci', 5);
    if (presetId === 'factorial-0') return buildState(presetId, 'factorial', 0);
    return buildState('factorial-4', 'factorial', 4);
  },

  validate(_state, action): string[] {
    if (action.type === 'configure') {
      if (!Number.isInteger(action.n) || action.n < 0) return ['a06.err.negativeInput'];
      const maxN = action.fn === 'factorial' ? 10 : 7;
      if (action.n > maxN) return ['a06.err.depthLimit'];
    }
    return [];
  },

  apply(state, action): Step<RecursionState> {
    if (action.type === 'configure') {
      const after = buildState(state.presetId, action.fn, action.n);
      return {
        id: '',
        index: 0,
        actionLabel: 'a06.act.configure',
        before: state,
        after,
        changed: ['fn', 'n'],
        unchanged: [],
        explanationKey: 'a06.exp.configure',
        params: { fn: action.fn, n: action.n },
        highlights: ['controls'],
        isSimulatorControl: true,
      };
    }

    const nextCursor =
      action.type === 'run_all'
        ? state.events.length - 1
        : Math.min(state.events.length - 1, state.cursor + 1);
    const ev = state.events[nextCursor]!;
    const done = nextCursor === state.events.length - 1;
    const after: RecursionState = {
      ...state,
      cursor: nextCursor,
      activeStack: ev.activeStack,
      callTree: ev.allNodes,
      finalResult: done ? ev.returnValue : state.finalResult,
      done,
    };

    return {
      id: '',
      index: 0,
      actionLabel: action.type === 'run_all' ? 'a06.act.runAll' : 'a06.act.step',
      before: state,
      after,
      changed: ['activeStack', 'callTree'],
      unchanged: ['fn', 'n'],
      explanationKey: ev.kind === 'call' ? 'a06.exp.call' : ev.kind === 'base' ? 'a06.exp.base' : 'a06.exp.return',
      params: { fn: state.fn, arg: ev.arg, value: ev.returnValue ?? 0 },
      highlights: [`frame-${ev.frameId}`],
      predictionPromptKey: ev.kind === 'base' ? 'a06.pred.baseCase' : undefined,
    };
  },

  grade(state, challengeId): GradeResult {
    if (challengeId === 'a06-ch-fact-zero') {
      const ok = state.done && state.fn === 'factorial' && state.n === 0 && state.finalResult === 1;
      return ok ? { passed: true, feedbackKey: 'a06.grade.pass' } : { passed: false, feedbackKey: 'a06.grade.fail' };
    }
    if (challengeId === 'a06-ch-fib-calls') {
      const ok = state.done && state.fn === 'fibonacci' && state.n === 5 && state.finalResult === 5 && state.totalCalls === 15;
      return ok ? { passed: true, feedbackKey: 'a06.grade.pass' } : { passed: false, feedbackKey: 'a06.grade.fail' };
    }
    return { passed: false, feedbackKey: 'a06.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    return {
      fn: state.fn,
      n: state.n,
      stackDepth: state.activeStack.length,
      totalCalls: state.totalCalls,
      result: state.finalResult ?? 'running',
    };
  },
};
