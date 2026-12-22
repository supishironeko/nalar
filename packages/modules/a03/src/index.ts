import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';

export type StackQueueState = {
  presetId: string;
  stack: string[];
  queue: string[];
  stackHistory: string[];
  queueHistory: string[];
  lastPopped: string | null;
  lastDequeued: string | null;
  lastPeeked: { target: 'stack' | 'queue'; value: string | null } | null;
  emptyOpTested: boolean;
};

export type StackQueueAction =
  | { type: 'push'; value: string }
  | { type: 'pop' }
  | { type: 'enqueue'; value: string }
  | { type: 'dequeue' }
  | { type: 'peek'; target: 'stack' | 'queue' };

const LIMITS: InputLimits = {
  maxItems: 12,
  maxSteps: 100,
  maxLength: 24,
  reasonKey: 'a03.err.limitReason',
};

function initPreset(presetId: string): StackQueueState {
  if (presetId === 'call-undo') {
    return {
      presetId,
      stack: ['Ketik judul', 'Tambah paragraf', 'Ubah warna'],
      queue: [],
      stackHistory: [],
      queueHistory: [],
      lastPopped: null,
      lastDequeued: null,
      lastPeeked: null,
      emptyOpTested: false,
    };
  }
  if (presetId === 'print-queue') {
    return {
      presetId,
      stack: [],
      queue: ['Tugas1.pdf', 'Laporan.pdf', 'Slide.pdf'],
      stackHistory: [],
      queueHistory: [],
      lastPopped: null,
      lastDequeued: null,
      lastPeeked: null,
      emptyOpTested: false,
    };
  }
  return {
    presetId: 'lifo-vs-fifo',
    stack: [],
    queue: [],
    stackHistory: [],
    queueHistory: [],
    lastPopped: null,
    lastDequeued: null,
    lastPeeked: null,
    emptyOpTested: false,
  };
}

export const A03_PRESETS: PresetDef<StackQueueState, StackQueueAction>[] = [
  {
    id: 'lifo-vs-fifo',
    titleKey: 'a03.preset.lifoVsFifo.title',
    descriptionKey: 'a03.preset.lifoVsFifo.desc',
    seed: 1,
    guidedSteps: [
      { type: 'push', value: 'A' },
      { type: 'enqueue', value: 'A' },
      { type: 'push', value: 'B' },
      { type: 'enqueue', value: 'B' },
      { type: 'pop' },
      { type: 'dequeue' },
    ],
  },
  {
    id: 'call-undo',
    titleKey: 'a03.preset.callUndo.title',
    descriptionKey: 'a03.preset.callUndo.desc',
    seed: 2,
  },
  {
    id: 'print-queue',
    titleKey: 'a03.preset.printQueue.title',
    descriptionKey: 'a03.preset.printQueue.desc',
    seed: 3,
  },
];

export const a03Simulator: Simulator<StackQueueState, StackQueueAction> = {
  id: 'A03',
  version: 1,
  limits: LIMITS,
  presets: A03_PRESETS,

  init: (presetId) => initPreset(presetId),

  validate(state, action): string[] {
    if (action.type === 'push') {
      if (action.value.trim().length === 0) return ['a03.err.emptyValue'];
      if (state.stack.length >= LIMITS.maxItems) return ['a03.err.full'];
    }
    if (action.type === 'enqueue') {
      if (action.value.trim().length === 0) return ['a03.err.emptyValue'];
      if (state.queue.length >= LIMITS.maxItems) return ['a03.err.full'];
    }
    return [];
  },

  apply(state, action): Step<StackQueueState> {
    const next = structuredClone(state);
    if (action.type === 'push') {
      const val = action.value.trim().slice(0, LIMITS.maxLength);
      next.stack.push(val);
      next.stackHistory.push(`push:${val}`);
      return {
        id: '',
        index: 0,
        actionLabel: 'a03.act.push',
        before: state,
        after: next,
        changed: ['stack.top'],
        unchanged: ['queue'],
        explanationKey: 'a03.exp.push',
        params: { value: val },
        highlights: ['stack-top'],
        pseudocodeLine: 1,
      };
    }

    if (action.type === 'pop') {
      if (next.stack.length === 0) {
        next.emptyOpTested = true;
        return {
          id: '',
          index: 0,
          actionLabel: 'a03.act.pop',
          before: state,
          after: next,
          changed: [],
          unchanged: ['stack', 'queue'],
          explanationKey: 'a03.exp.popEmpty',
          params: {},
          highlights: ['stack'],
        };
      }
      const popped = next.stack.pop()!;
      next.lastPopped = popped;
      next.stackHistory.push(`pop:${popped}`);
      return {
        id: '',
        index: 0,
        actionLabel: 'a03.act.pop',
        before: state,
        after: next,
        changed: ['stack.top', 'lastPopped'],
        unchanged: ['queue'],
        explanationKey: 'a03.exp.pop',
        params: { value: popped },
        highlights: ['stack-top'],
        pseudocodeLine: 2,
        predictionPromptKey: state.stack.length === 2 ? 'a03.pred.firstOut' : undefined,
      };
    }

    if (action.type === 'enqueue') {
      const val = action.value.trim().slice(0, LIMITS.maxLength);
      next.queue.push(val);
      next.queueHistory.push(`enqueue:${val}`);
      return {
        id: '',
        index: 0,
        actionLabel: 'a03.act.enqueue',
        before: state,
        after: next,
        changed: ['queue.rear'],
        unchanged: ['stack'],
        explanationKey: 'a03.exp.enqueue',
        params: { value: val },
        highlights: ['queue-rear'],
        pseudocodeLine: 3,
      };
    }

    if (action.type === 'dequeue') {
      if (next.queue.length === 0) {
        next.emptyOpTested = true;
        return {
          id: '',
          index: 0,
          actionLabel: 'a03.act.dequeue',
          before: state,
          after: next,
          changed: [],
          unchanged: ['stack', 'queue'],
          explanationKey: 'a03.exp.dequeueEmpty',
          params: {},
          highlights: ['queue'],
        };
      }
      const deq = next.queue.shift()!;
      next.lastDequeued = deq;
      next.queueHistory.push(`dequeue:${deq}`);
      return {
        id: '',
        index: 0,
        actionLabel: 'a03.act.dequeue',
        before: state,
        after: next,
        changed: ['queue.front', 'lastDequeued'],
        unchanged: ['stack'],
        explanationKey: 'a03.exp.dequeue',
        params: { value: deq },
        highlights: ['queue-front'],
        pseudocodeLine: 4,
      };
    }

    // peek
    const val = action.target === 'stack' ? (next.stack.at(-1) ?? null) : (next.queue[0] ?? null);
    next.lastPeeked = { target: action.target, value: val };
    return {
      id: '',
      index: 0,
      actionLabel: 'a03.act.peek',
      before: state,
      after: next,
      changed: [],
      unchanged: ['stack', 'queue'],
      explanationKey: 'a03.exp.peek',
      params: { value: val ?? 'empty' },
      highlights: [action.target === 'stack' ? 'stack-top' : 'queue-front'],
    };
  },

  grade(state, challengeId): GradeResult {
    if (challengeId === 'a03-ch-order') {
      const ok =
        state.stackHistory.includes('push:A') &&
        state.stackHistory.includes('push:B') &&
        state.lastPopped === 'B' &&
        state.queueHistory.includes('enqueue:A') &&
        state.queueHistory.includes('enqueue:B') &&
        state.lastDequeued === 'A';
      return ok
        ? { passed: true, feedbackKey: 'a03.grade.pass' }
        : { passed: false, feedbackKey: 'a03.grade.fail' };
    }
    if (challengeId === 'a03-ch-empty-safe') {
      const ok = state.queue.length === 0 && state.emptyOpTested;
      return ok
        ? { passed: true, feedbackKey: 'a03.grade.pass' }
        : { passed: false, feedbackKey: 'a03.grade.fail' };
    }
    return { passed: false, feedbackKey: 'a03.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    return {
      stackSize: state.stack.length,
      stackTop: state.stack.at(-1) ?? 'empty',
      queueSize: state.queue.length,
      queueFront: state.queue[0] ?? 'empty',
      lastPopped: state.lastPopped ?? 'none',
      lastDequeued: state.lastDequeued ?? 'none',
    };
  },
};
