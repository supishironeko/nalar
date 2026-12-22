import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';

export type DnsCacheEntry = {
  domain: string;
  ip: string;
  cachedAt: number;
  ttl: number;
};

export type DnsQueryResult = {
  domain: string;
  atTime: number;
  outcome: 'CACHE_HIT' | 'RESOLVED' | 'NXDOMAIN' | 'TIMEOUT';
  ip: string | null;
  remainingTtl: number | null;
  hops: string[];
};

export type DnsState = {
  presetId: string;
  nowSec: number;
  cache: Record<string, DnsCacheEntry>;
  lastResult: DnsQueryResult | null;
  history: DnsQueryResult[];
};

export type DnsAction =
  | { type: 'query'; domain: string }
  | { type: 'advance_time'; seconds: number }
  | { type: 'clear_cache' };

const LIMITS: InputLimits = { maxItems: 20, maxSteps: 60, maxLength: 80, reasonKey: 'c04.err.limitReason' };

/** Fictional RFC 5737 / .test authoritative directory (no real network queries). */
const FICTIONAL_ZONES: Record<string, { status: 'OK'; ip: string; ttl: number } | { status: 'TIMEOUT' }> = {
  'www.kampus.test': { status: 'OK', ip: '192.0.2.10', ttl: 300 },
  'api.kampus.test': { status: 'OK', ip: '192.0.2.20', ttl: 120 },
  'www.mati.test': { status: 'TIMEOUT' },
};

function initState(presetId: string): DnsState {
  return { presetId, nowSec: 0, cache: {}, lastResult: null, history: [] };
}

export const C04_PRESETS: PresetDef<DnsState, DnsAction>[] = [
  {
    id: 'ttl-and-cache',
    titleKey: 'c04.preset.ttlCache.title',
    descriptionKey: 'c04.preset.ttlCache.desc',
    seed: 1,
    guidedSteps: [
      { type: 'query', domain: 'www.kampus.test' },
      { type: 'advance_time', seconds: 100 },
      { type: 'query', domain: 'www.kampus.test' },
      { type: 'advance_time', seconds: 200 },
      { type: 'query', domain: 'www.kampus.test' },
    ],
  },
  { id: 'nxdomain-vs-timeout', titleKey: 'c04.preset.errors.title', descriptionKey: 'c04.preset.errors.desc', seed: 2 },
];

export const c04Simulator: Simulator<DnsState, DnsAction> = {
  id: 'C04',
  version: 1,
  limits: LIMITS,
  presets: C04_PRESETS,
  init: (presetId) => initState(presetId),

  validate(_state, action): string[] {
    if (action.type === 'query' && action.domain.trim().length === 0) return ['c04.err.emptyDomain'];
    if (action.type === 'advance_time' && (!Number.isFinite(action.seconds) || action.seconds <= 0)) {
      return ['c04.err.invalidTime'];
    }
    return [];
  },

  apply(state, action): Step<DnsState> {
    const next = structuredClone(state);
    if (action.type === 'clear_cache') {
      next.cache = {};
      return {
        id: '',
        index: 0,
        actionLabel: 'c04.act.clearCache',
        before: state,
        after: next,
        changed: ['cache'],
        unchanged: ['nowSec'],
        explanationKey: 'c04.exp.clearCache',
        params: {},
        highlights: ['resolver-cache'],
        isSimulatorControl: true,
      };
    }

    if (action.type === 'advance_time') {
      next.nowSec += Math.round(action.seconds);
      return {
        id: '',
        index: 0,
        actionLabel: 'c04.act.advanceTime',
        before: state,
        after: next,
        changed: ['nowSec'],
        unchanged: ['cache'],
        explanationKey: 'c04.exp.advanceTime',
        params: { now: next.nowSec },
        highlights: ['clock'],
        isSimulatorControl: true,
      };
    }

    const domain = action.domain.trim().toLowerCase();
    const cached = next.cache[domain];
    // Convention ORC-C04: valid strictly while age < TTL (at age === TTL, expired -> miss!)
    if (cached && next.nowSec - cached.cachedAt < cached.ttl) {
      const remainingTtl = cached.ttl - (next.nowSec - cached.cachedAt);
      const res: DnsQueryResult = {
        domain,
        atTime: next.nowSec,
        outcome: 'CACHE_HIT',
        ip: cached.ip,
        remainingTtl,
        hops: ['Local Resolver (Cache Hit)'],
      };
      next.lastResult = res;
      next.history = [...next.history, res];
      return {
        id: '',
        index: 0,
        actionLabel: 'c04.act.query',
        before: state,
        after: next,
        changed: ['lastResult'],
        unchanged: ['cache'],
        explanationKey: 'c04.exp.cacheHit',
        params: { domain, ip: cached.ip, ttl: remainingTtl },
        highlights: ['resolver-cache'],
      };
    }

    // Expired or uncached -> iterative lookup Root -> TLD -> Authoritative
    if (cached) delete next.cache[domain];
    const zone = FICTIONAL_ZONES[domain];
    if (!zone) {
      const res: DnsQueryResult = {
        domain,
        atTime: next.nowSec,
        outcome: 'NXDOMAIN',
        ip: null,
        remainingTtl: null,
        hops: ['Resolver', 'Root (.)', 'TLD (.test)', 'Authoritative -> NXDOMAIN (RCODE 3)'],
      };
      next.lastResult = res;
      next.history = [...next.history, res];
      return {
        id: '',
        index: 0,
        actionLabel: 'c04.act.query',
        before: state,
        after: next,
        changed: ['lastResult'],
        unchanged: ['cache'],
        explanationKey: 'c04.exp.nxdomain',
        params: { domain },
        highlights: ['resolver-chain'],
      };
    }

    if (zone.status === 'TIMEOUT') {
      const res: DnsQueryResult = {
        domain,
        atTime: next.nowSec,
        outcome: 'TIMEOUT',
        ip: null,
        remainingTtl: null,
        hops: ['Resolver', 'Root (.)', 'TLD (.test)', 'Authoritative -> TIMEOUT (SERVFAIL, not cached)'],
      };
      next.lastResult = res;
      next.history = [...next.history, res];
      return {
        id: '',
        index: 0,
        actionLabel: 'c04.act.query',
        before: state,
        after: next,
        changed: ['lastResult'],
        unchanged: ['cache'],
        explanationKey: 'c04.exp.timeout',
        params: { domain },
        highlights: ['resolver-chain'],
      };
    }

    next.cache[domain] = { domain, ip: zone.ip, cachedAt: next.nowSec, ttl: zone.ttl };
    const res: DnsQueryResult = {
      domain,
      atTime: next.nowSec,
      outcome: 'RESOLVED',
      ip: zone.ip,
      remainingTtl: zone.ttl,
      hops: ['Resolver', 'Root (.)', 'TLD (.test)', `Authoritative -> ${zone.ip} (TTL ${zone.ttl}s)`],
    };
    next.lastResult = res;
    next.history = [...next.history, res];
    return {
      id: '',
      index: 0,
      actionLabel: 'c04.act.query',
      before: state,
      after: next,
      changed: ['cache', 'lastResult'],
      unchanged: [],
      explanationKey: 'c04.exp.resolved',
      params: { domain, ip: zone.ip, ttl: zone.ttl },
      highlights: ['resolver-chain', 'resolver-cache'],
      predictionPromptKey: next.history.length === 1 ? 'c04.pred.ttlExpiry' : undefined,
    };
  },

  grade(state, challengeId): GradeResult {
    if (challengeId === 'c04-ch-cache-ttl') {
      const hadHit = state.history.some((h) => h.outcome === 'CACHE_HIT');
      const hadExpiryMiss = state.history.filter((h) => h.outcome === 'RESOLVED' && h.domain === 'www.kampus.test').length >= 2;
      return hadHit && hadExpiryMiss
        ? { passed: true, feedbackKey: 'c04.grade.pass' }
        : { passed: false, feedbackKey: 'c04.grade.fail' };
    }
    if (challengeId === 'c04-ch-nxdomain-timeout') {
      const hadNx = state.history.some((h) => h.outcome === 'NXDOMAIN');
      const hadTo = state.history.some((h) => h.outcome === 'TIMEOUT');
      return hadNx && hadTo
        ? { passed: true, feedbackKey: 'c04.grade.pass' }
        : { passed: false, feedbackKey: 'c04.grade.fail' };
    }
    return { passed: false, feedbackKey: 'c04.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    return {
      nowSec: state.nowSec,
      cachedDomains: Object.keys(state.cache).length,
      lastOutcome: state.lastResult?.outcome ?? 'none',
      lastIp: state.lastResult?.ip ?? 'none',
    };
  },
};
