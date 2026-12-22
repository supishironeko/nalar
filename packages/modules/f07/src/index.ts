import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';

export type CacheEntry = {
  key: string;
  value: string;
  storedAt: number;
  lastUsedAt: number;
  ttl: number;
};

export type CacheState = {
  presetId: string;
  capacity: number;
  defaultTtl: number;
  nowSec: number;
  originStore: Record<string, string>;
  entries: CacheEntry[];
  hits: number;
  misses: number;
  evictions: number;
  lastOutcome: 'hit' | 'hit_stale' | 'miss' | 'invalidated' | 'origin_updated' | 'idle';
  lastValue: string | null;
  staleObserved: boolean;
  invalidatedAfterStale: boolean;
};

export type CacheAction =
  | { type: 'get'; key: string }
  | { type: 'update_origin'; key: string; value: string }
  | { type: 'invalidate'; key: string }
  | { type: 'advance_time'; seconds: number }
  | { type: 'configure'; capacity: number; defaultTtl: number };

const LIMITS: InputLimits = { maxItems: 10, maxSteps: 100, maxLength: 64, reasonKey: 'f07.err.limitReason' };

export function formatHitRatio(hits: number, misses: number): string {
  const total = hits + misses;
  if (total === 0) return '—'; // ORC-F07: never 0% or NaN when zero requests!
  return `${Math.round((hits / total) * 100)}%`;
}

function initPreset(presetId: string): CacheState {
  if (presetId === 'lru-eviction') {
    return {
      presetId,
      capacity: 2,
      defaultTtl: 300,
      nowSec: 0,
      originStore: { A: 'val-A', B: 'val-B', C: 'val-C' },
      entries: [],
      hits: 0,
      misses: 0,
      evictions: 0,
      lastOutcome: 'idle',
      lastValue: null,
      staleObserved: false,
      invalidatedAfterStale: false,
    };
  }
  return {
    presetId: 'stale-invalidation',
    capacity: 3,
    defaultTtl: 60,
    nowSec: 0,
    originStore: { harga: '100', stok: '25' },
    entries: [],
    hits: 0,
    misses: 0,
    evictions: 0,
    lastOutcome: 'idle',
    lastValue: null,
    staleObserved: false,
    invalidatedAfterStale: false,
  };
}

export const F07_PRESETS: PresetDef<CacheState, CacheAction>[] = [
  {
    id: 'stale-invalidation',
    titleKey: 'f07.preset.stale.title',
    descriptionKey: 'f07.preset.stale.desc',
    seed: 1,
    guidedSteps: [
      { type: 'get', key: 'harga' },
      { type: 'update_origin', key: 'harga', value: '120' },
      { type: 'get', key: 'harga' },
      { type: 'invalidate', key: 'harga' },
      { type: 'get', key: 'harga' },
    ],
  },
  { id: 'lru-eviction', titleKey: 'f07.preset.lru.title', descriptionKey: 'f07.preset.lru.desc', seed: 2 },
];

export const f07Simulator: Simulator<CacheState, CacheAction> = {
  id: 'F07',
  version: 1,
  limits: LIMITS,
  presets: F07_PRESETS,
  init: (presetId) => initPreset(presetId),

  validate(_state, action): string[] {
    if (action.type === 'configure') {
      if (!Number.isInteger(action.capacity) || action.capacity <= 0 || action.capacity > LIMITS.maxItems) {
        return ['f07.err.invalidCapacity'];
      }
      if (!Number.isFinite(action.defaultTtl) || action.defaultTtl < 0) return ['f07.err.invalidTtl'];
    }
    if (action.type === 'advance_time' && action.seconds <= 0) return ['f07.err.invalidTtl'];
    return [];
  },

  apply(state, action): Step<CacheState> {
    const next = structuredClone(state);
    if (action.type === 'configure') {
      next.capacity = action.capacity;
      next.defaultTtl = action.defaultTtl;
      next.entries = next.entries.slice(-action.capacity);
      return {
        id: '',
        index: 0,
        actionLabel: 'f07.act.configure',
        before: state,
        after: next,
        changed: ['capacity', 'defaultTtl'],
        unchanged: ['originStore'],
        explanationKey: 'f07.exp.configured',
        params: { capacity: action.capacity, ttl: action.defaultTtl },
        highlights: ['controls'],
        isSimulatorControl: true,
      };
    }

    if (action.type === 'advance_time') {
      next.nowSec += action.seconds;
      return {
        id: '',
        index: 0,
        actionLabel: 'f07.act.advanceTime',
        before: state,
        after: next,
        changed: ['nowSec'],
        unchanged: ['originStore'],
        explanationKey: 'f07.exp.timeAdvanced',
        params: { now: next.nowSec },
        highlights: ['cache-table'],
        isSimulatorControl: true,
      };
    }

    if (action.type === 'update_origin') {
      next.originStore[action.key] = action.value;
      next.lastOutcome = 'origin_updated';
      return {
        id: '',
        index: 0,
        actionLabel: 'f07.act.updateOrigin',
        before: state,
        after: next,
        changed: ['originStore'],
        unchanged: ['entries'],
        explanationKey: 'f07.exp.originUpdated',
        params: { key: action.key, value: action.value },
        highlights: ['origin-store'],
        predictionPromptKey: 'f07.pred.staleRead',
      };
    }

    if (action.type === 'invalidate') {
      next.entries = next.entries.filter((e) => e.key !== action.key);
      next.lastOutcome = 'invalidated';
      if (next.staleObserved) next.invalidatedAfterStale = true;
      return {
        id: '',
        index: 0,
        actionLabel: 'f07.act.invalidate',
        before: state,
        after: next,
        changed: ['entries'],
        unchanged: ['originStore'],
        explanationKey: 'f07.exp.invalidated',
        params: { key: action.key },
        highlights: ['cache-table'],
      };
    }

    // get(key) — valid strictly while age < ttl (ORC-F07)
    const idx = next.entries.findIndex((e) => e.key === action.key);
    const existing = idx >= 0 ? next.entries[idx]! : null;
    if (existing && next.nowSec - existing.storedAt < existing.ttl) {
      next.hits += 1;
      existing.lastUsedAt = next.nowSec;
      // Move to MRU end
      next.entries.splice(idx, 1);
      next.entries.push(existing);
      const isStale = next.originStore[action.key] !== existing.value;
      if (isStale) next.staleObserved = true;
      next.lastOutcome = isStale ? 'hit_stale' : 'hit';
      next.lastValue = existing.value;
      return {
        id: '',
        index: 0,
        actionLabel: 'f07.act.get',
        before: state,
        after: next,
        changed: ['hits', 'lastOutcome'],
        unchanged: ['originStore'],
        explanationKey: isStale ? 'f07.exp.hitStale' : 'f07.exp.hit',
        params: { key: action.key, value: existing.value, origin: next.originStore[action.key] ?? '' },
        highlights: ['cache-table'],
      };
    }

    // Expired or missing -> miss, fetch from origin
    if (idx >= 0) next.entries.splice(idx, 1);
    next.misses += 1;
    const originVal = next.originStore[action.key] ?? `val-${action.key}`;
    if (next.entries.length >= next.capacity) {
      next.entries.shift(); // Evict LRU (index 0)
      next.evictions += 1;
    }
    next.entries.push({
      key: action.key,
      value: originVal,
      storedAt: next.nowSec,
      lastUsedAt: next.nowSec,
      ttl: next.defaultTtl,
    });
    next.lastOutcome = 'miss';
    next.lastValue = originVal;
    return {
      id: '',
      index: 0,
      actionLabel: 'f07.act.get',
      before: state,
      after: next,
      changed: ['entries', 'misses'],
      unchanged: ['originStore'],
      explanationKey: 'f07.exp.miss',
      params: { key: action.key, value: originVal },
      highlights: ['cache-table'],
    };
  },

  grade(state, challengeId): GradeResult {
    if (challengeId === 'f07-ch-stale-invalidate') {
      const freshInCache = state.entries.some((e) => e.key === 'harga' && e.value === state.originStore.harga && e.value !== '100');
      return state.staleObserved && state.invalidatedAfterStale && freshInCache
        ? { passed: true, feedbackKey: 'f07.grade.pass' }
        : { passed: false, feedbackKey: 'f07.grade.fail' };
    }
    if (challengeId === 'f07-ch-lru-ratio') {
      return state.capacity === 2 && state.hits === 1 && state.misses === 4 && state.entries.map((e) => e.key).join(',') === 'C,B'
        ? { passed: true, feedbackKey: 'f07.grade.pass' }
        : { passed: false, feedbackKey: 'f07.grade.fail' };
    }
    return { passed: false, feedbackKey: 'f07.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    return {
      hits: state.hits,
      misses: state.misses,
      hitRatio: formatHitRatio(state.hits, state.misses),
      keys: state.entries.map((e) => e.key).join(', ') || 'empty',
      lastOutcome: state.lastOutcome,
    };
  },
};
