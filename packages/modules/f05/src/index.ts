import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';

export type CloudNodeId = 'cdn' | 'lb' | 'app' | 'cache' | 'db' | 'storage';

export type CloudEstimate = {
  incomingRps: number;
  originRps: number;
  dbRps: number;
  staticServing: 'ok' | 'degraded' | 'down';
  readServing: 'ok' | 'stale_cache_only' | 'down';
  writeServing: 'ok' | 'down';
  impactedNodes: CloudNodeId[];
  /** Explicit label distinguishing assumed estimation from live telemetry. */
  label: 'estimated_from_assumptions';
};

export type CloudState = {
  presetId: string;
  incomingRps: number;
  cdnHitRatio: number;
  appCacheHitRatio: number;
  nodeHealth: Record<CloudNodeId, boolean>;
  estimate: CloudEstimate;
};

export type CloudAction =
  | { type: 'toggle_node'; node: CloudNodeId }
  | { type: 'set_ratios'; cdnHitRatio: number; appCacheHitRatio: number };

const LIMITS: InputLimits = { maxItems: 6, maxSteps: 60, maxLength: 64, reasonKey: 'f05.err.limitReason' };

export function computeCloudEstimate(
  incomingRps: number,
  cdnHitRatio: number,
  appCacheHitRatio: number,
  health: Record<CloudNodeId, boolean>,
): CloudEstimate {
  const originRps = health.cdn ? Math.round(incomingRps * (1 - cdnHitRatio)) : incomingRps;
  const dbRps = health.cache ? Math.round(originRps * (1 - appCacheHitRatio)) : originRps;
  const impactedNodes: CloudNodeId[] = [];

  for (const n of ['cdn', 'lb', 'app', 'cache', 'db', 'storage'] as const) {
    if (!health[n]) impactedNodes.push(n);
  }
  if (!health.db && !impactedNodes.includes('app')) impactedNodes.push('app');
  if (!health.lb && !impactedNodes.includes('app')) impactedNodes.push('app');

  const staticServing: CloudEstimate['staticServing'] =
    health.cdn ? 'ok' : health.storage && health.lb ? 'degraded' : 'down';
  const writeServing: CloudEstimate['writeServing'] = health.lb && health.app && health.db ? 'ok' : 'down';
  const readServing: CloudEstimate['readServing'] =
    !health.lb || !health.app ? 'down' : health.db ? 'ok' : health.cache ? 'stale_cache_only' : 'down';

  return {
    incomingRps,
    originRps,
    dbRps,
    staticServing,
    readServing,
    writeServing,
    impactedNodes,
    label: 'estimated_from_assumptions',
  };
}

function buildState(
  presetId: string,
  cdnHitRatio: number,
  appCacheHitRatio: number,
  health: Record<CloudNodeId, boolean>,
): CloudState {
  return {
    presetId,
    incomingRps: 1000,
    cdnHitRatio,
    appCacheHitRatio,
    nodeHealth: health,
    estimate: computeCloudEstimate(1000, cdnHitRatio, appCacheHitRatio, health),
  };
}

export const F05_PRESETS: PresetDef<CloudState, CloudAction>[] = [
  {
    id: 'three-tier-cloud',
    titleKey: 'f05.preset.threeTier.title',
    descriptionKey: 'f05.preset.threeTier.desc',
    seed: 1,
    guidedSteps: [{ type: 'toggle_node', node: 'db' }],
  },
  { id: 'cdn-offload', titleKey: 'f05.preset.cdnOffload.title', descriptionKey: 'f05.preset.cdnOffload.desc', seed: 2 },
];

export const f05Simulator: Simulator<CloudState, CloudAction> = {
  id: 'F05',
  version: 1,
  limits: LIMITS,
  presets: F05_PRESETS,
  init: (presetId) =>
    buildState(presetId, 0.8, 0.5, { cdn: true, lb: true, app: true, cache: true, db: true, storage: true }),

  validate(_state, action): string[] {
    if (action.type === 'set_ratios') {
      if (action.cdnHitRatio < 0 || action.cdnHitRatio > 1 || action.appCacheHitRatio < 0 || action.appCacheHitRatio > 1) {
        return ['f05.err.invalidRatio'];
      }
    }
    return [];
  },

  apply(state, action): Step<CloudState> {
    if (action.type === 'set_ratios') {
      const after = buildState(state.presetId, action.cdnHitRatio, action.appCacheHitRatio, { ...state.nodeHealth });
      return {
        id: '',
        index: 0,
        actionLabel: 'f05.act.setRatios',
        before: state,
        after,
        changed: ['cdnHitRatio', 'appCacheHitRatio', 'estimate'],
        unchanged: ['nodeHealth'],
        explanationKey: 'f05.exp.ratios',
        params: { originRps: after.estimate.originRps, dbRps: after.estimate.dbRps },
        highlights: ['cloud-architecture'],
      };
    }

    const nextHealth = { ...state.nodeHealth, [action.node]: !state.nodeHealth[action.node] };
    const after = buildState(state.presetId, state.cdnHitRatio, state.appCacheHitRatio, nextHealth);
    return {
      id: '',
      index: 0,
      actionLabel: 'f05.act.toggleNode',
      before: state,
      after,
      changed: ['nodeHealth', 'estimate'],
      unchanged: ['incomingRps'],
      explanationKey: nextHealth[action.node] ? 'f05.exp.nodeRestored' : 'f05.exp.nodeFailed',
      params: { node: action.node, impacted: after.estimate.impactedNodes.join(', ') || 'none' },
      highlights: [action.node, ...after.estimate.impactedNodes],
      predictionPromptKey: action.node === 'db' && !nextHealth.db ? 'f05.pred.dbOutage' : undefined,
    };
  },

  grade(state, challengeId): GradeResult {
    if (challengeId === 'f05-ch-db-outage') {
      const ok = !state.nodeHealth.db && state.estimate.writeServing === 'down' && state.estimate.readServing === 'stale_cache_only' && state.estimate.staticServing === 'ok';
      return ok ? { passed: true, feedbackKey: 'f05.grade.pass' } : { passed: false, feedbackKey: 'f05.grade.fail' };
    }
    if (challengeId === 'f05-ch-reduce-db-load') {
      return state.estimate.dbRps <= 50 && state.nodeHealth.db
        ? { passed: true, feedbackKey: 'f05.grade.pass' }
        : { passed: false, feedbackKey: 'f05.grade.fail' };
    }
    return { passed: false, feedbackKey: 'f05.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    return {
      originRps: state.estimate.originRps,
      dbRps: state.estimate.dbRps,
      staticServing: state.estimate.staticServing,
      readServing: state.estimate.readServing,
      writeServing: state.estimate.writeServing,
    };
  },
};
