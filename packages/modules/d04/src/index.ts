import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';

export type IndexQueryMode = 'equality-unique' | 'range-selectivity' | 'insert-write';

export type IndexMetrics = {
  tableScanPages: number;
  indexPages: number;
  fasterStrategy: 'index' | 'table-scan' | 'tie';
  matchedRows: number;
  /** Always explicitly labeled illustrative model (not actual DB query planner). */
  modelLabel: 'illustrative-page-model';
};

export type IndexState = {
  presetId: string;
  totalRows: number;
  rowsPerPage: number;
  fanout: number;
  mode: IndexQueryMode;
  selectivityPercent: number;
  indexCount: number;
  metrics: IndexMetrics;
};

export type IndexAction = {
  type: 'configure';
  mode: IndexQueryMode;
  selectivityPercent?: number;
  indexCount?: number;
};

const LIMITS: InputLimits = { maxItems: 100, maxSteps: 60, maxLength: 64, reasonKey: 'd04.err.limitReason' };

/**
 * Matches ORC-D04 exact illustrative page-access numbers:
 * 10,000 rows, 100 rows/page -> 100 data pages; B+tree height 2 (1 root + 100 leaves).
 * - Unique equality: Table scan = 100, Index = 1 root + 1 leaf + 1 data = 3.
 * - 30% non-clustered range (3,000 rows): Table scan = 100, Index = 1 + 30 leaves + 3,000 data = 3,031 -> scan cheaper!
 * - Insert: Table write = 1 page; with k indexes = 1 + k leaf updates.
 */
export function computeIndexCost(
  totalRows: number,
  rowsPerPage: number,
  mode: IndexQueryMode,
  selectivityPercent: number,
  indexCount: number,
): IndexMetrics {
  const dataPages = Math.ceil(totalRows / rowsPerPage);
  if (mode === 'equality-unique') {
    return {
      tableScanPages: dataPages,
      indexPages: 3,
      fasterStrategy: 3 < dataPages ? 'index' : 'table-scan',
      matchedRows: 1,
      modelLabel: 'illustrative-page-model',
    };
  }
  if (mode === 'insert-write') {
    const idxPages = 1 + indexCount;
    return {
      tableScanPages: 1,
      indexPages: idxPages,
      fasterStrategy: idxPages > 1 ? 'table-scan' : 'tie',
      matchedRows: 1,
      modelLabel: 'illustrative-page-model',
    };
  }
  const matchedRows = Math.round((totalRows * selectivityPercent) / 100);
  const leafPages = Math.max(1, Math.ceil(matchedRows / rowsPerPage));
  const indexPages = 1 + leafPages + matchedRows;
  return {
    tableScanPages: dataPages,
    indexPages,
    fasterStrategy: indexPages < dataPages ? 'index' : indexPages > dataPages ? 'table-scan' : 'tie',
    matchedRows,
    modelLabel: 'illustrative-page-model',
  };
}

function buildState(presetId: string, mode: IndexQueryMode, selectivityPercent: number, indexCount: number): IndexState {
  return {
    presetId,
    totalRows: 10_000,
    rowsPerPage: 100,
    fanout: 100,
    mode,
    selectivityPercent,
    indexCount,
    metrics: computeIndexCost(10_000, 100, mode, selectivityPercent, indexCount),
  };
}

export const D04_PRESETS: PresetDef<IndexState, IndexAction>[] = [
  {
    id: 'equality-vs-range',
    titleKey: 'd04.preset.equalityVsRange.title',
    descriptionKey: 'd04.preset.equalityVsRange.desc',
    seed: 1,
    guidedSteps: [
      { type: 'configure', mode: 'equality-unique' },
      { type: 'configure', mode: 'range-selectivity', selectivityPercent: 30 },
    ],
  },
  { id: 'insert-overhead', titleKey: 'd04.preset.insertOverhead.title', descriptionKey: 'd04.preset.insertOverhead.desc', seed: 2 },
];

export const d04Simulator: Simulator<IndexState, IndexAction> = {
  id: 'D04',
  version: 1,
  limits: LIMITS,
  presets: D04_PRESETS,
  init: (presetId) =>
    presetId === 'insert-overhead'
      ? buildState(presetId, 'insert-write', 1, 0)
      : buildState('equality-vs-range', 'equality-unique', 1, 1),

  validate(_state, action): string[] {
    if (action.selectivityPercent !== undefined && (action.selectivityPercent < 1 || action.selectivityPercent > 100)) {
      return ['d04.err.invalidSelectivity'];
    }
    if (action.indexCount !== undefined && (action.indexCount < 0 || action.indexCount > 10)) {
      return ['d04.err.invalidIndexCount'];
    }
    return [];
  },

  apply(state, action): Step<IndexState> {
    const after = buildState(
      state.presetId,
      action.mode,
      action.selectivityPercent ?? state.selectivityPercent,
      action.indexCount ?? state.indexCount,
    );
    return {
      id: '',
      index: 0,
      actionLabel: 'd04.act.configure',
      before: state,
      after,
      changed: ['mode', 'metrics'],
      unchanged: ['totalRows', 'rowsPerPage'],
      explanationKey:
        after.metrics.fasterStrategy === 'index' ? 'd04.exp.indexWins' : 'd04.exp.scanWins',
      params: {
        scanPages: after.metrics.tableScanPages,
        indexPages: after.metrics.indexPages,
      },
      highlights: ['index-pages'],
      predictionPromptKey: action.mode === 'range-selectivity' ? 'd04.pred.rangeCost' : undefined,
    };
  },

  grade(state, challengeId): GradeResult {
    if (challengeId === 'd04-ch-scan-beats-index') {
      const ok = state.mode === 'range-selectivity' && state.metrics.fasterStrategy === 'table-scan' && state.metrics.indexPages >= 3031;
      return ok ? { passed: true, feedbackKey: 'd04.grade.pass' } : { passed: false, feedbackKey: 'd04.grade.fail' };
    }
    if (challengeId === 'd04-ch-write-cost') {
      const ok = state.mode === 'insert-write' && state.metrics.indexPages > state.metrics.tableScanPages;
      return ok ? { passed: true, feedbackKey: 'd04.grade.pass' } : { passed: false, feedbackKey: 'd04.grade.fail' };
    }
    return { passed: false, feedbackKey: 'd04.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    return {
      mode: state.mode,
      tableScanPages: state.metrics.tableScanPages,
      indexPages: state.metrics.indexPages,
      faster: state.metrics.fasterStrategy,
    };
  },
};
