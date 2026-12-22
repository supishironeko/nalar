import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';
import { parseIpv4Strict } from '../../c05/src/index.ts';

export type RouteEntry = {
  destination: string;
  prefix: number;
  nextHop: string;
};

export type TopologyTrace = {
  delivered: boolean;
  forwardPath: string[];
  returnPath: string[];
  dropAt: string | null;
  reason: string;
};

export type TopologyState = {
  presetId: string;
  hostA: { ip: string; subnet: string; gateway: string };
  hostB: { ip: string; subnet: string; gateway: string };
  r1Routes: RouteEntry[];
  r2Routes: RouteEntry[];
  lastTrace: TopologyTrace | null;
};

export type TopologyAction =
  | { type: 'add_route'; router: 'R1' | 'R2'; destination: string; prefix: number; nextHop: string }
  | { type: 'remove_route'; router: 'R1' | 'R2'; destination: string; prefix: number }
  | { type: 'ping_a_to_b' };

const LIMITS: InputLimits = { maxItems: 16, maxSteps: 60, maxLength: 64, reasonKey: 'c06.err.limitReason' };

function ipToUint(ip: string): number {
  const o = parseIpv4Strict(ip)!;
  return (((o[0]! << 24) | (o[1]! << 16) | (o[2]! << 8) | o[3]!) >>> 0);
}

/** Longest-prefix-match routing lookup (ORC-C06). */
export function longestPrefixMatch(routes: readonly RouteEntry[], targetIp: string): RouteEntry | null {
  const ipInt = ipToUint(targetIp);
  let best: RouteEntry | null = null;
  for (const r of routes) {
    const netInt = ipToUint(r.destination);
    const mask = r.prefix === 0 ? 0 : (0xffff_ffff << (32 - r.prefix)) >>> 0;
    if (((ipInt & mask) >>> 0) === ((netInt & mask) >>> 0)) {
      if (!best || r.prefix > best.prefix) best = r;
    }
  }
  return best;
}

function initPreset(presetId: string): TopologyState {
  if (presetId === 'one-way-route') {
    return {
      presetId,
      hostA: { ip: '198.51.100.10', subnet: '198.51.100.0/24', gateway: '198.51.100.1' },
      hostB: { ip: '203.0.113.20', subnet: '203.0.113.0/24', gateway: '203.0.113.1' },
      r1Routes: [
        { destination: '198.51.100.0', prefix: 24, nextHop: 'direct' },
        { destination: '192.0.2.0', prefix: 30, nextHop: 'direct' },
        { destination: '203.0.113.0', prefix: 24, nextHop: '192.0.2.2' },
      ],
      r2Routes: [
        { destination: '203.0.113.0', prefix: 24, nextHop: 'direct' },
        { destination: '192.0.2.0', prefix: 30, nextHop: 'direct' },
      ],
      lastTrace: null,
    };
  }
  // Default: missing-routes (neither R1 nor R2 has static route to remote subnet)
  return {
    presetId: 'missing-routes',
    hostA: { ip: '198.51.100.10', subnet: '198.51.100.0/24', gateway: '198.51.100.1' },
    hostB: { ip: '203.0.113.20', subnet: '203.0.113.0/24', gateway: '203.0.113.1' },
    r1Routes: [
      { destination: '198.51.100.0', prefix: 24, nextHop: 'direct' },
      { destination: '192.0.2.0', prefix: 30, nextHop: 'direct' },
    ],
    r2Routes: [
      { destination: '203.0.113.0', prefix: 24, nextHop: 'direct' },
      { destination: '192.0.2.0', prefix: 30, nextHop: 'direct' },
    ],
    lastTrace: null,
  };
}

export const C06_PRESETS: PresetDef<TopologyState, TopologyAction>[] = [
  {
    id: 'missing-routes',
    titleKey: 'c06.preset.missingRoutes.title',
    descriptionKey: 'c06.preset.missingRoutes.desc',
    seed: 1,
    guidedSteps: [
      { type: 'ping_a_to_b' },
      { type: 'add_route', router: 'R1', destination: '203.0.113.0', prefix: 24, nextHop: '192.0.2.2' },
      { type: 'ping_a_to_b' },
      { type: 'add_route', router: 'R2', destination: '198.51.100.0', prefix: 24, nextHop: '192.0.2.1' },
      { type: 'ping_a_to_b' },
    ],
  },
  { id: 'one-way-route', titleKey: 'c06.preset.oneWay.title', descriptionKey: 'c06.preset.oneWay.desc', seed: 2 },
];

export const c06Simulator: Simulator<TopologyState, TopologyAction> = {
  id: 'C06',
  version: 1,
  limits: LIMITS,
  presets: C06_PRESETS,
  init: (presetId) => initPreset(presetId),

  validate(_state, action): string[] {
    if (action.type === 'add_route') {
      if (!parseIpv4Strict(action.destination) || !Number.isInteger(action.prefix) || action.prefix < 0 || action.prefix > 32) {
        return ['c06.err.invalidRoute'];
      }
      if (action.nextHop !== 'direct' && !parseIpv4Strict(action.nextHop)) return ['c06.err.invalidRoute'];
    }
    return [];
  },

  apply(state, action): Step<TopologyState> {
    const next = structuredClone(state);
    if (action.type === 'add_route') {
      const table = action.router === 'R1' ? next.r1Routes : next.r2Routes;
      const filtered = table.filter((r) => !(r.destination === action.destination && r.prefix === action.prefix));
      filtered.push({ destination: action.destination, prefix: action.prefix, nextHop: action.nextHop });
      if (action.router === 'R1') next.r1Routes = filtered;
      else next.r2Routes = filtered;
      return {
        id: '',
        index: 0,
        actionLabel: 'c06.act.addRoute',
        before: state,
        after: next,
        changed: [action.router === 'R1' ? 'r1Routes' : 'r2Routes'],
        unchanged: [],
        explanationKey: 'c06.exp.routeAdded',
        params: { router: action.router, cidr: `${action.destination}/${action.prefix}`, nextHop: action.nextHop },
        highlights: [action.router],
      };
    }

    if (action.type === 'remove_route') {
      if (action.router === 'R1') {
        next.r1Routes = next.r1Routes.filter((r) => !(r.destination === action.destination && r.prefix === action.prefix));
      } else {
        next.r2Routes = next.r2Routes.filter((r) => !(r.destination === action.destination && r.prefix === action.prefix));
      }
      return {
        id: '',
        index: 0,
        actionLabel: 'c06.act.removeRoute',
        before: state,
        after: next,
        changed: [action.router === 'R1' ? 'r1Routes' : 'r2Routes'],
        unchanged: [],
        explanationKey: 'c06.exp.routeRemoved',
        params: { router: action.router },
        highlights: [action.router],
      };
    }

    // ping_a_to_b
    const r1Match = longestPrefixMatch(next.r1Routes, next.hostB.ip);
    if (!r1Match || r1Match.nextHop !== '192.0.2.2') {
      next.lastTrace = {
        delivered: false,
        forwardPath: ['Host A', 'Switch A', 'R1 (DROP)'],
        returnPath: [],
        dropAt: 'R1',
        reason: 'no_route_to_b',
      };
      return {
        id: '',
        index: 0,
        actionLabel: 'c06.act.ping',
        before: state,
        after: next,
        changed: ['lastTrace'],
        unchanged: ['r1Routes', 'r2Routes'],
        explanationKey: 'c06.exp.dropR1',
        params: { dst: next.hostB.subnet },
        highlights: ['R1'],
        predictionPromptKey: 'c06.pred.returnPath',
      };
    }

    const r2Return = longestPrefixMatch(next.r2Routes, next.hostA.ip);
    if (!r2Return || r2Return.nextHop !== '192.0.2.1') {
      next.lastTrace = {
        delivered: false,
        forwardPath: ['Host A', 'Switch A', 'R1', 'R2', 'Switch B', 'Host B'],
        returnPath: ['Host B', 'Switch B', 'R2 (DROP)'],
        dropAt: 'R2',
        reason: 'no_return_route_to_a',
      };
      return {
        id: '',
        index: 0,
        actionLabel: 'c06.act.ping',
        before: state,
        after: next,
        changed: ['lastTrace'],
        unchanged: ['r1Routes', 'r2Routes'],
        explanationKey: 'c06.exp.dropR2',
        params: { dst: next.hostA.subnet },
        highlights: ['R2'],
      };
    }

    next.lastTrace = {
      delivered: true,
      forwardPath: ['Host A', 'Switch A', 'R1', 'R2', 'Switch B', 'Host B'],
      returnPath: ['Host B', 'Switch B', 'R2', 'R1', 'Switch A', 'Host A'],
      dropAt: null,
      reason: 'ok',
    };
    return {
      id: '',
      index: 0,
      actionLabel: 'c06.act.ping',
      before: state,
      after: next,
      changed: ['lastTrace'],
      unchanged: ['r1Routes', 'r2Routes'],
      explanationKey: 'c06.exp.success',
      params: {},
      highlights: ['network-topology'],
    };
  },

  grade(state, challengeId): GradeResult {
    if (challengeId === 'c06-ch-fix-routing') {
      return state.lastTrace?.delivered
        ? { passed: true, feedbackKey: 'c06.grade.pass' }
        : { passed: false, feedbackKey: 'c06.grade.fail' };
    }
    if (challengeId === 'c06-ch-asymmetric-reply') {
      return state.lastTrace?.delivered && state.r2Routes.some((r) => r.destination === '198.51.100.0')
        ? { passed: true, feedbackKey: 'c06.grade.pass' }
        : { passed: false, feedbackKey: 'c06.grade.fail' };
    }
    return { passed: false, feedbackKey: 'c06.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    return {
      r1Routes: state.r1Routes.length,
      r2Routes: state.r2Routes.length,
      delivered: state.lastTrace ? (state.lastTrace.delivered ? 'yes' : 'no') : 'not_tested',
      dropAt: state.lastTrace?.dropAt ?? 'none',
    };
  },
};
