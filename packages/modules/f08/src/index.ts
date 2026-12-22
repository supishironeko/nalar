import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';

export type BreakerState = 'CLOSED' | 'OPEN' | 'HALF_OPEN';

export type TraceSpan = {
  id: number;
  service: 'Order' | 'Payment' | 'Catalog';
  outcome: 'ok' | 'timeout' | 'error_503' | 'fast_fail_open' | 'fallback_degraded';
  attempts: number;
  usedIdempotencyKey: boolean;
};

export type MicroState = {
  presetId: string;
  paymentMode: 'healthy' | 'timeout_after_charge' | 'down_503';
  useIdempotencyKey: boolean;
  maxRetries: number;
  breakerThreshold: number;
  breakerCooldownSec: number;
  breakerState: BreakerState;
  consecutiveFailures: number;
  breakerOpenedAtSec: number | null;
  nowSec: number;
  paymentCallsReached: number;
  chargesCreated: number;
  normalSuccessCount: number;
  fallbackCount: number;
  processedKeys: string[];
  spans: TraceSpan[];
};

export type MicroAction =
  | { type: 'call_order_payment'; idempotencyKey?: string }
  | { type: 'call_catalog' }
  | { type: 'set_payment_mode'; mode: MicroState['paymentMode'] }
  | { type: 'set_idempotency'; enabled: boolean }
  | { type: 'advance_time'; seconds: number };

const LIMITS: InputLimits = { maxItems: 30, maxSteps: 100, maxLength: 64, reasonKey: 'f08.err.limitReason' };

function initPreset(presetId: string): MicroState {
  return {
    presetId,
    paymentMode: presetId === 'circuit-breaker' ? 'down_503' : 'timeout_after_charge',
    useIdempotencyKey: presetId !== 'duplicate-charge-bug',
    maxRetries: 2,
    breakerThreshold: 5,
    breakerCooldownSec: 30,
    breakerState: 'CLOSED',
    consecutiveFailures: 0,
    breakerOpenedAtSec: null,
    nowSec: 0,
    paymentCallsReached: 0,
    chargesCreated: 0,
    normalSuccessCount: 0,
    fallbackCount: 0,
    processedKeys: [],
    spans: [],
  };
}

export const F08_PRESETS: PresetDef<MicroState, MicroAction>[] = [
  {
    id: 'idempotent-retry',
    titleKey: 'f08.preset.idempotent.title',
    descriptionKey: 'f08.preset.idempotent.desc',
    seed: 1,
    guidedSteps: [{ type: 'call_order_payment', idempotencyKey: 'k1' }],
  },
  { id: 'circuit-breaker', titleKey: 'f08.preset.breaker.title', descriptionKey: 'f08.preset.breaker.desc', seed: 2 },
  { id: 'duplicate-charge-bug', titleKey: 'f08.preset.dupBug.title', descriptionKey: 'f08.preset.dupBug.desc', seed: 3 },
];

export const f08Simulator: Simulator<MicroState, MicroAction> = {
  id: 'F08',
  version: 1,
  limits: LIMITS,
  presets: F08_PRESETS,
  init: (presetId) => initPreset(presetId),
  validate: () => [],

  apply(state, action): Step<MicroState> {
    const next = structuredClone(state);
    if (action.type === 'set_payment_mode') {
      next.paymentMode = action.mode;
      return {
        id: '',
        index: 0,
        actionLabel: 'f08.act.setMode',
        before: state,
        after: next,
        changed: ['paymentMode'],
        unchanged: ['breakerState'],
        explanationKey: 'f08.exp.mode',
        params: { mode: action.mode },
        highlights: ['controls'],
        isSimulatorControl: true,
      };
    }

    if (action.type === 'set_idempotency') {
      next.useIdempotencyKey = action.enabled;
      return {
        id: '',
        index: 0,
        actionLabel: 'f08.act.setIdempotency',
        before: state,
        after: next,
        changed: ['useIdempotencyKey'],
        unchanged: ['chargesCreated'],
        explanationKey: 'f08.exp.idempotencySet',
        params: { enabled: action.enabled ? 'on' : 'off' },
        highlights: ['controls'],
        isSimulatorControl: true,
      };
    }

    if (action.type === 'advance_time') {
      next.nowSec += action.seconds;
      if (
        next.breakerState === 'OPEN' &&
        next.breakerOpenedAtSec !== null &&
        next.nowSec - next.breakerOpenedAtSec >= next.breakerCooldownSec
      ) {
        next.breakerState = 'HALF_OPEN';
      }
      return {
        id: '',
        index: 0,
        actionLabel: 'f08.act.advanceTime',
        before: state,
        after: next,
        changed: ['nowSec', 'breakerState'],
        unchanged: ['chargesCreated'],
        explanationKey: 'f08.exp.timeAdvanced',
        params: { now: next.nowSec, breaker: next.breakerState },
        highlights: ['breaker'],
        isSimulatorControl: true,
      };
    }

    if (action.type === 'call_catalog') {
      // Independent Catalog service stays 200 even when Payment is down (ORC-F08)
      next.spans.push({
        id: next.spans.length + 1,
        service: 'Catalog',
        outcome: 'ok',
        attempts: 1,
        usedIdempotencyKey: false,
      });
      return {
        id: '',
        index: 0,
        actionLabel: 'f08.act.callCatalog',
        before: state,
        after: next,
        changed: ['spans'],
        unchanged: ['breakerState', 'chargesCreated'],
        explanationKey: 'f08.exp.catalogIsolated',
        params: {},
        highlights: ['service-catalog'],
      };
    }

    // call_order_payment
    if (next.breakerState === 'OPEN') {
      // Fast-fail without calling Payment; fallback is explicitly degraded, NOT counted as normal success!
      next.fallbackCount += 1;
      next.spans.push({
        id: next.spans.length + 1,
        service: 'Payment',
        outcome: 'fallback_degraded',
        attempts: 0,
        usedIdempotencyKey: next.useIdempotencyKey,
      });
      return {
        id: '',
        index: 0,
        actionLabel: 'f08.act.callPayment',
        before: state,
        after: next,
        changed: ['fallbackCount', 'spans'],
        unchanged: ['paymentCallsReached', 'normalSuccessCount'],
        explanationKey: 'f08.exp.breakerFastFail',
        params: { calls: next.paymentCallsReached },
        highlights: ['breaker'],
      };
    }

    const key = action.idempotencyKey ?? `key-${next.spans.length + 1}`;

    if (next.paymentMode === 'down_503') {
      next.paymentCallsReached += 1;
      next.consecutiveFailures += 1;
      if (next.breakerState === 'HALF_OPEN' || next.consecutiveFailures >= next.breakerThreshold) {
        next.breakerState = 'OPEN';
        next.breakerOpenedAtSec = next.nowSec;
      }
      next.fallbackCount += 1;
      next.spans.push({
        id: next.spans.length + 1,
        service: 'Payment',
        outcome: 'error_503',
        attempts: 1,
        usedIdempotencyKey: next.useIdempotencyKey,
      });
      return {
        id: '',
        index: 0,
        actionLabel: 'f08.act.callPayment',
        before: state,
        after: next,
        changed: ['consecutiveFailures', 'breakerState', 'fallbackCount'],
        unchanged: ['normalSuccessCount'],
        explanationKey: next.breakerState === 'OPEN' ? 'f08.exp.breakerOpened' : 'f08.exp.paymentFailed',
        params: { failures: next.consecutiveFailures, threshold: next.breakerThreshold },
        highlights: ['breaker', 'service-trace'],
      };
    }

    if (next.paymentMode === 'timeout_after_charge') {
      // Attempt 1 charges payment but response times out; Retry 1 succeeds (total 2 attempts <= 3)
      next.paymentCallsReached += 2;
      if (next.useIdempotencyKey) {
        if (!next.processedKeys.includes(key)) {
          next.processedKeys.push(key);
          next.chargesCreated += 1;
        }
      } else {
        // Without idempotency key, retry creates a DUPLICATE charge!
        next.chargesCreated += 2;
      }
      next.normalSuccessCount += 1;
      next.consecutiveFailures = 0;
      next.breakerState = 'CLOSED';
      next.spans.push({
        id: next.spans.length + 1,
        service: 'Payment',
        outcome: 'ok',
        attempts: 2,
        usedIdempotencyKey: next.useIdempotencyKey,
      });
      return {
        id: '',
        index: 0,
        actionLabel: 'f08.act.callPayment',
        before: state,
        after: next,
        changed: ['chargesCreated', 'spans'],
        unchanged: ['breakerState'],
        explanationKey: next.useIdempotencyKey ? 'f08.exp.idempotentOk' : 'f08.exp.duplicateCharge',
        params: { charges: next.chargesCreated },
        highlights: ['service-trace'],
        predictionPromptKey: state.spans.length === 0 ? 'f08.pred.retryCharge' : undefined,
      };
    }

    // healthy
    next.paymentCallsReached += 1;
    if (!next.useIdempotencyKey || !next.processedKeys.includes(key)) {
      if (next.useIdempotencyKey) next.processedKeys.push(key);
      next.chargesCreated += 1;
    }
    next.normalSuccessCount += 1;
    next.consecutiveFailures = 0;
    next.breakerState = 'CLOSED';
    next.spans.push({
      id: next.spans.length + 1,
      service: 'Payment',
      outcome: 'ok',
      attempts: 1,
      usedIdempotencyKey: next.useIdempotencyKey,
    });
    return {
      id: '',
      index: 0,
      actionLabel: 'f08.act.callPayment',
      before: state,
      after: next,
      changed: ['normalSuccessCount', 'breakerState', 'chargesCreated'],
      unchanged: [],
      explanationKey: 'f08.exp.healthyOk',
      params: { charges: next.chargesCreated },
      highlights: ['service-trace'],
    };
  },

  grade(state, challengeId): GradeResult {
    if (challengeId === 'f08-ch-idempotency') {
      return state.useIdempotencyKey && state.chargesCreated === 1 && state.spans.some((s) => s.attempts === 2)
        ? { passed: true, feedbackKey: 'f08.grade.pass' }
        : { passed: false, feedbackKey: 'f08.grade.fail' };
    }
    if (challengeId === 'f08-ch-breaker-open') {
      const fastFailed = state.spans.some((s) => s.outcome === 'fallback_degraded');
      return state.breakerState === 'OPEN' && fastFailed && state.normalSuccessCount === 0
        ? { passed: true, feedbackKey: 'f08.grade.pass' }
        : { passed: false, feedbackKey: 'f08.grade.fail' };
    }
    return { passed: false, feedbackKey: 'f08.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    return {
      breakerState: state.breakerState,
      paymentCalls: state.paymentCallsReached,
      chargesCreated: state.chargesCreated,
      normalSuccesses: state.normalSuccessCount,
      fallbacks: state.fallbackCount,
    };
  },
};
