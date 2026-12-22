import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';

export type PageAlgorithm = 'fifo' | 'lru' | 'optimal';

export type PageStepRow = {
  step: number;
  page: number;
  frames: (number | null)[];
  status: 'hit' | 'fault';
  evicted: number | null;
  peeksFuture: boolean;
};

export type PageState = {
  presetId: string;
  algorithm: PageAlgorithm;
  frameCount: number;
  references: number[];
  rows: PageStepRow[];
  hits: number;
  faults: number;
  executed: boolean;
};

export type PageAction =
  | { type: 'run' }
  | { type: 'set_config'; algorithm: PageAlgorithm; frameCount: number; references?: number[] };

const LIMITS: InputLimits = { maxItems: 30, maxSteps: 80, maxLength: 100, reasonKey: 'b04.err.limitReason' };

export function simulatePageReplacement(
  references: readonly number[],
  frameCount: number,
  algorithm: PageAlgorithm,
): { rows: PageStepRow[]; hits: number; faults: number } {
  const frames: (number | null)[] = Array.from({ length: frameCount }, () => null);
  const loadedAt = new Map<number, number>();
  const lastUsedAt = new Map<number, number>();
  const rows: PageStepRow[] = [];
  let hits = 0;
  let faults = 0;

  references.forEach((page, step) => {
    const existingIdx = frames.indexOf(page);
    if (existingIdx >= 0) {
      hits += 1;
      lastUsedAt.set(page, step);
      rows.push({
        step,
        page,
        frames: frames.slice(),
        status: 'hit',
        evicted: null,
        peeksFuture: algorithm === 'optimal',
      });
      return;
    }

    faults += 1;
    const emptyIdx = frames.indexOf(null);
    let evicted: number | null = null;
    if (emptyIdx >= 0) {
      frames[emptyIdx] = page;
    } else {
      let victimIdx = 0;
      if (algorithm === 'fifo') {
        let oldest = Infinity;
        frames.forEach((p, idx) => {
          const t = loadedAt.get(p!) ?? 0;
          if (t < oldest) {
            oldest = t;
            victimIdx = idx;
          }
        });
      } else if (algorithm === 'lru') {
        let leastRecent = Infinity;
        frames.forEach((p, idx) => {
          const t = lastUsedAt.get(p!) ?? -1;
          if (t < leastRecent) {
            leastRecent = t;
            victimIdx = idx;
          }
        });
      } else {
        // Optimal: evict page used farthest in the future; tie-break earliest loaded
        let farthest = -1;
        let earliestLoaded = Infinity;
        frames.forEach((p, idx) => {
          let nextUse = Infinity;
          for (let k = step + 1; k < references.length; k += 1) {
            if (references[k] === p) {
              nextUse = k;
              break;
            }
          }
          const loadT = loadedAt.get(p!) ?? 0;
          if (nextUse > farthest || (nextUse === farthest && loadT < earliestLoaded)) {
            farthest = nextUse;
            earliestLoaded = loadT;
            victimIdx = idx;
          }
        });
      }
      evicted = frames[victimIdx]!;
      loadedAt.delete(evicted);
      lastUsedAt.delete(evicted);
      frames[victimIdx] = page;
    }

    loadedAt.set(page, step);
    lastUsedAt.set(page, step);
    rows.push({
      step,
      page,
      frames: frames.slice(),
      status: 'fault',
      evicted,
      peeksFuture: algorithm === 'optimal',
    });
  });

  return { rows, hits, faults };
}

const CLASSIC_S1 = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1];
const BELADY_S2 = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];

function initPreset(presetId: string): PageState {
  if (presetId === 'belady-anomaly') {
    return { presetId, algorithm: 'fifo', frameCount: 3, references: BELADY_S2.slice(), rows: [], hits: 0, faults: 0, executed: false };
  }
  return { presetId: 'classic-20', algorithm: 'fifo', frameCount: 3, references: CLASSIC_S1.slice(), rows: [], hits: 0, faults: 0, executed: false };
}

export const B04_PRESETS: PresetDef<PageState, PageAction>[] = [
  {
    id: 'classic-20',
    titleKey: 'b04.preset.classic20.title',
    descriptionKey: 'b04.preset.classic20.desc',
    seed: 1,
    guidedSteps: [{ type: 'run' }, { type: 'set_config', algorithm: 'lru', frameCount: 3 }, { type: 'run' }],
  },
  { id: 'belady-anomaly', titleKey: 'b04.preset.belady.title', descriptionKey: 'b04.preset.belady.desc', seed: 2 },
];

export const b04Simulator: Simulator<PageState, PageAction> = {
  id: 'B04',
  version: 1,
  limits: LIMITS,
  presets: B04_PRESETS,
  init: (presetId) => initPreset(presetId),

  validate(_state, action): string[] {
    if (action.type === 'set_config') {
      if (!Number.isInteger(action.frameCount) || action.frameCount < 1 || action.frameCount > 8) {
        return ['b04.err.invalidFrames'];
      }
      if (action.references && (action.references.length === 0 || action.references.length > LIMITS.maxItems)) {
        return ['b04.err.limitReason'];
      }
    }
    return [];
  },

  apply(state, action): Step<PageState> {
    if (action.type === 'set_config') {
      const after: PageState = {
        ...state,
        algorithm: action.algorithm,
        frameCount: action.frameCount,
        references: action.references ? action.references.slice() : state.references,
        rows: [],
        hits: 0,
        faults: 0,
        executed: false,
      };
      return {
        id: '',
        index: 0,
        actionLabel: 'b04.act.config',
        before: state,
        after,
        changed: ['algorithm', 'frameCount'],
        unchanged: [],
        explanationKey: 'b04.exp.config',
        params: { algorithm: action.algorithm, frames: action.frameCount },
        highlights: ['controls'],
        isSimulatorControl: true,
      };
    }

    const res = simulatePageReplacement(state.references, state.frameCount, state.algorithm);
    const after: PageState = { ...state, ...res, executed: true };
    return {
      id: '',
      index: 0,
      actionLabel: 'b04.act.run',
      before: state,
      after,
      changed: ['rows', 'hits', 'faults'],
      unchanged: ['references'],
      explanationKey: state.algorithm === 'optimal' ? 'b04.exp.optimal' : 'b04.exp.run',
      params: { algorithm: state.algorithm, faults: res.faults, hits: res.hits },
      highlights: ['frame-table'],
      predictionPromptKey: !state.executed ? 'b04.pred.faultCount' : undefined,
    };
  },

  grade(state, challengeId): GradeResult {
    if (!state.executed) return { passed: false, feedbackKey: 'b04.grade.fail' };
    if (challengeId === 'b04-ch-optimal') {
      const ok = state.algorithm === 'optimal' && state.frameCount === 3 && state.faults === 9;
      return ok ? { passed: true, feedbackKey: 'b04.grade.pass' } : { passed: false, feedbackKey: 'b04.grade.fail' };
    }
    if (challengeId === 'b04-ch-belady') {
      const ok = state.algorithm === 'fifo' && state.frameCount === 4 && state.faults === 10;
      return ok ? { passed: true, feedbackKey: 'b04.grade.pass' } : { passed: false, feedbackKey: 'b04.grade.fail' };
    }
    return { passed: false, feedbackKey: 'b04.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    return {
      algorithm: state.algorithm,
      frames: state.frameCount,
      references: state.references.length,
      hits: state.hits,
      faults: state.faults,
    };
  },
};
