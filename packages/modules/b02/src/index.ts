import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';

export type AllocStrategy = 'first-fit' | 'best-fit' | 'worst-fit';

export type MemoryBlock = {
  id: string;
  start: number;
  size: number;
  processId: string | null;
};

export type MemoryState = {
  presetId: string;
  strategy: AllocStrategy;
  totalSize: number;
  blocks: MemoryBlock[];
  lastResult: 'allocated' | 'failed_fragmentation' | 'freed' | 'idle';
  lastRequestSize: number | null;
  failedDespiteFreeSpace: boolean;
  coalescedCount: number;
  nextBlockSeq: number;
};

export type MemoryAction =
  | { type: 'set_strategy'; strategy: AllocStrategy }
  | { type: 'allocate'; processId: string; size: number }
  | { type: 'free'; processId: string };

const LIMITS: InputLimits = { maxItems: 24, maxSteps: 100, maxLength: 32, reasonKey: 'b02.err.limitReason' };

function coalesce(blocks: MemoryBlock[]): { blocks: MemoryBlock[]; merged: number } {
  const out: MemoryBlock[] = [];
  let merged = 0;
  for (const b of blocks) {
    const prev = out.at(-1);
    if (prev && prev.processId === null && b.processId === null && prev.start + prev.size === b.start) {
      prev.size += b.size;
      merged += 1;
    } else {
      out.push({ ...b });
    }
  }
  return { blocks: out, merged };
}

function buildPreset(presetId: string): MemoryState {
  if (presetId === 'coalesce-demo') {
    return {
      presetId,
      strategy: 'first-fit',
      totalSize: 1000,
      blocks: [
        { id: 'b1', start: 0, size: 300, processId: 'A' },
        { id: 'b2', start: 300, size: 200, processId: 'B' },
        { id: 'b3', start: 500, size: 100, processId: 'C' },
        { id: 'b4', start: 600, size: 400, processId: null },
      ],
      lastResult: 'idle',
      lastRequestSize: null,
      failedDespiteFreeSpace: false,
      coalescedCount: 0,
      nextBlockSeq: 5,
    };
  }
  // Default: oracle-holes matching ORC-B02 [100, 500, 200, 300, 600] separated by fixed partitions
  const holeSizes = [100, 500, 200, 300, 600];
  const blocks: MemoryBlock[] = [];
  let offset = 0;
  holeSizes.forEach((sz, i) => {
    blocks.push({ id: `h${i + 1}`, start: offset, size: sz, processId: null });
    offset += sz;
    if (i < holeSizes.length - 1) {
      blocks.push({ id: `os${i + 1}`, start: offset, size: 0, processId: `BARRIER_${i + 1}` });
    }
  });
  return {
    presetId: 'oracle-holes',
    strategy: 'first-fit',
    totalSize: 1700,
    blocks,
    lastResult: 'idle',
    lastRequestSize: null,
    failedDespiteFreeSpace: false,
    coalescedCount: 0,
    nextBlockSeq: 10,
  };
}

export const B02_PRESETS: PresetDef<MemoryState, MemoryAction>[] = [
  {
    id: 'oracle-holes',
    titleKey: 'b02.preset.oracleHoles.title',
    descriptionKey: 'b02.preset.oracleHoles.desc',
    seed: 1,
    guidedSteps: [
      { type: 'allocate', processId: 'P1', size: 212 },
      { type: 'allocate', processId: 'P2', size: 417 },
      { type: 'allocate', processId: 'P3', size: 112 },
      { type: 'allocate', processId: 'P4', size: 426 },
    ],
  },
  { id: 'coalesce-demo', titleKey: 'b02.preset.coalesceDemo.title', descriptionKey: 'b02.preset.coalesceDemo.desc', seed: 2 },
];

export function memoryTotals(state: MemoryState): { free: number; used: number; largestHole: number } {
  let free = 0;
  let used = 0;
  let largestHole = 0;
  for (const b of state.blocks) {
    if (b.processId === null) {
      free += b.size;
      if (b.size > largestHole) largestHole = b.size;
    } else {
      used += b.size;
    }
  }
  return { free, used, largestHole };
}

export const b02Simulator: Simulator<MemoryState, MemoryAction> = {
  id: 'B02',
  version: 1,
  limits: LIMITS,
  presets: B02_PRESETS,
  init: (presetId) => buildPreset(presetId),

  validate(state, action): string[] {
    if (action.type === 'allocate') {
      if (!Number.isInteger(action.size) || action.size <= 0) return ['b02.err.invalidSize'];
      if (action.processId.trim().length === 0) return ['b02.err.invalidProcess'];
      if (state.blocks.some((b) => b.processId === action.processId)) return ['b02.err.duplicateProcess'];
    }
    if (action.type === 'free') {
      if (!state.blocks.some((b) => b.processId === action.processId && b.size > 0)) return ['b02.err.notFound'];
    }
    return [];
  },

  apply(state, action): Step<MemoryState> {
    const next = structuredClone(state);
    if (action.type === 'set_strategy') {
      const fresh = buildPreset(state.presetId);
      fresh.strategy = action.strategy;
      return {
        id: '',
        index: 0,
        actionLabel: 'b02.act.setStrategy',
        before: state,
        after: fresh,
        changed: ['strategy'],
        unchanged: ['totalSize'],
        explanationKey: 'b02.exp.strategy',
        params: { strategy: action.strategy },
        highlights: ['controls'],
        isSimulatorControl: true,
      };
    }

    if (action.type === 'free') {
      for (const b of next.blocks) {
        if (b.processId === action.processId) b.processId = null;
      }
      const { blocks, merged } = coalesce(next.blocks);
      next.blocks = blocks;
      next.lastResult = 'freed';
      next.coalescedCount += merged;
      return {
        id: '',
        index: 0,
        actionLabel: 'b02.act.free',
        before: state,
        after: next,
        changed: ['blocks'],
        unchanged: ['totalSize'],
        explanationKey: merged > 0 ? 'b02.exp.coalesce' : 'b02.exp.free',
        params: { processId: action.processId, merged },
        highlights: ['memory-map'],
      };
    }

    // allocate
    const candidates = next.blocks
      .map((b, index) => ({ b, index }))
      .filter(({ b }) => b.processId === null && b.size >= action.size);
    next.lastRequestSize = action.size;

    if (candidates.length === 0) {
      const totals = memoryTotals(next);
      next.lastResult = 'failed_fragmentation';
      next.failedDespiteFreeSpace = totals.free >= action.size;
      return {
        id: '',
        index: 0,
        actionLabel: 'b02.act.allocate',
        before: state,
        after: next,
        changed: ['lastResult'],
        unchanged: ['blocks'],
        explanationKey: 'b02.exp.fragmentationFail',
        params: { size: action.size, free: totals.free, largest: totals.largestHole },
        highlights: ['memory-map'],
        predictionPromptKey: 'b02.pred.fragmentation',
      };
    }

    let chosen = candidates[0]!;
    if (next.strategy === 'best-fit') {
      chosen = candidates.reduce((best, cur) => (cur.b.size < best.b.size ? cur : best));
    } else if (next.strategy === 'worst-fit') {
      chosen = candidates.reduce((best, cur) => (cur.b.size > best.b.size ? cur : best));
    }

    const hole = chosen.b;
    const allocated: MemoryBlock = {
      id: `m${next.nextBlockSeq++}`,
      start: hole.start,
      size: action.size,
      processId: action.processId,
    };
    const remainder = hole.size - action.size;
    const replacement: MemoryBlock[] = remainder > 0
      ? [allocated, { id: hole.id, start: hole.start + action.size, size: remainder, processId: null }]
      : [allocated];
    next.blocks.splice(chosen.index, 1, ...replacement);
    next.lastResult = 'allocated';

    return {
      id: '',
      index: 0,
      actionLabel: 'b02.act.allocate',
      before: state,
      after: next,
      changed: ['blocks'],
      unchanged: ['totalSize'],
      explanationKey: 'b02.exp.allocated',
      params: { processId: action.processId, size: action.size, start: allocated.start },
      highlights: [allocated.id],
    };
  },

  grade(state, challengeId): GradeResult {
    if (challengeId === 'b02-ch-best-fit') {
      const allFour = ['P1', 'P2', 'P3', 'P4'].every((p) => state.blocks.some((b) => b.processId === p));
      return allFour && state.strategy === 'best-fit'
        ? { passed: true, feedbackKey: 'b02.grade.pass' }
        : { passed: false, feedbackKey: 'b02.grade.fail' };
    }
    if (challengeId === 'b02-ch-coalesce') {
      const hasBig = state.blocks.some((b) => b.processId !== null && b.size >= 500);
      return hasBig && state.coalescedCount > 0
        ? { passed: true, feedbackKey: 'b02.grade.pass' }
        : { passed: false, feedbackKey: 'b02.grade.fail' };
    }
    return { passed: false, feedbackKey: 'b02.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    const t = memoryTotals(state);
    return {
      strategy: state.strategy,
      total: state.totalSize,
      used: t.used,
      free: t.free,
      largestHole: t.largestHole,
      lastResult: state.lastResult,
    };
  },
};
