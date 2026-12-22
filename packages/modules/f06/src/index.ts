import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';

export type LbStrategy = 'round-robin' | 'weighted-smooth' | 'least-connections';

export type BackendServer = {
  id: string;
  weight: number;
  capacity: number;
  active: number;
  healthy: boolean;
  served: number;
  currentWeight: number;
};

export type LbState = {
  presetId: string;
  strategy: LbStrategy;
  maxQueue: number;
  servers: BackendServer[];
  rrCursor: number;
  tick: number;
  incomingTotal: number;
  completedTotal: number;
  queuedCount: number;
  failedTotal: number;
  routingLog: string[];
};

export type LbAction =
  | { type: 'send_requests'; count: number }
  | { type: 'tick_complete' }
  | { type: 'set_strategy'; strategy: LbStrategy }
  | { type: 'toggle_health'; serverId: string };

const LIMITS: InputLimits = { maxItems: 50, maxSteps: 100, maxLength: 64, reasonKey: 'f06.err.limitReason' };

function initPreset(presetId: string): LbState {
  if (presetId === 'weighted-servers') {
    return {
      presetId,
      strategy: 'weighted-smooth',
      maxQueue: 4,
      servers: [
        { id: 'S1', weight: 3, capacity: 10, active: 0, healthy: true, served: 0, currentWeight: 0 },
        { id: 'S2', weight: 1, capacity: 10, active: 0, healthy: true, served: 0, currentWeight: 0 },
      ],
      rrCursor: 0,
      tick: 0,
      incomingTotal: 0,
      completedTotal: 0,
      queuedCount: 0,
      failedTotal: 0,
      routingLog: [],
    };
  }
  // Default: capacity-conservation (ORC-F06: 3 servers cap 2, maxQueue 2)
  return {
    presetId: 'capacity-conservation',
    strategy: 'round-robin',
    maxQueue: 2,
    servers: [
      { id: 'S1', weight: 1, capacity: 2, active: 0, healthy: true, served: 0, currentWeight: 0 },
      { id: 'S2', weight: 1, capacity: 2, active: 0, healthy: true, served: 0, currentWeight: 0 },
      { id: 'S3', weight: 1, capacity: 2, active: 0, healthy: true, served: 0, currentWeight: 0 },
    ],
    rrCursor: 0,
    tick: 0,
    incomingTotal: 0,
    completedTotal: 0,
    queuedCount: 0,
    failedTotal: 0,
    routingLog: [],
  };
}

function pickServer(state: LbState): BackendServer | null {
  const candidates = state.servers.filter((s) => s.healthy && s.active < s.capacity);
  if (candidates.length === 0) return null;

  if (state.strategy === 'least-connections') {
    let best = candidates[0]!;
    for (const s of candidates) {
      if (s.active < best.active) best = s;
    }
    return best;
  }

  if (state.strategy === 'weighted-smooth') {
    // Smooth WRR (NGINX): add weight to currentWeight, pick max, subtract total weight
    const totalW = candidates.reduce((sum, s) => sum + s.weight, 0);
    for (const s of candidates) s.currentWeight += s.weight;
    let best = candidates[0]!;
    for (const s of candidates) {
      if (s.currentWeight > best.currentWeight) best = s;
    }
    best.currentWeight -= totalW;
    return best;
  }

  // Round-robin skipping unhealthy / full servers
  const n = state.servers.length;
  for (let offset = 0; offset < n; offset += 1) {
    const idx = (state.rrCursor + offset) % n;
    const s = state.servers[idx]!;
    if (s.healthy && s.active < s.capacity) {
      state.rrCursor = (idx + 1) % n;
      return s;
    }
  }
  return null;
}

export const F06_PRESETS: PresetDef<LbState, LbAction>[] = [
  {
    id: 'capacity-conservation',
    titleKey: 'f06.preset.conservation.title',
    descriptionKey: 'f06.preset.conservation.desc',
    seed: 1,
    guidedSteps: [{ type: 'send_requests', count: 10 }, { type: 'tick_complete' }, { type: 'tick_complete' }],
  },
  { id: 'weighted-servers', titleKey: 'f06.preset.weighted.title', descriptionKey: 'f06.preset.weighted.desc', seed: 2 },
];

export const f06Simulator: Simulator<LbState, LbAction> = {
  id: 'F06',
  version: 1,
  limits: LIMITS,
  presets: F06_PRESETS,
  init: (presetId) => initPreset(presetId),

  validate(_state, action): string[] {
    if (action.type === 'send_requests' && (!Number.isInteger(action.count) || action.count < 1 || action.count > 20)) {
      return ['f06.err.invalidCount'];
    }
    return [];
  },

  apply(state, action): Step<LbState> {
    const next = structuredClone(state);
    if (action.type === 'set_strategy') {
      next.strategy = action.strategy;
      return {
        id: '',
        index: 0,
        actionLabel: 'f06.act.setStrategy',
        before: state,
        after: next,
        changed: ['strategy'],
        unchanged: ['servers'],
        explanationKey: 'f06.exp.strategy',
        params: { strategy: action.strategy },
        highlights: ['controls'],
        isSimulatorControl: true,
      };
    }

    if (action.type === 'toggle_health') {
      const srv = next.servers.find((s) => s.id === action.serverId);
      if (srv) srv.healthy = !srv.healthy;
      return {
        id: '',
        index: 0,
        actionLabel: 'f06.act.toggleHealth',
        before: state,
        after: next,
        changed: ['servers'],
        unchanged: ['strategy'],
        explanationKey: 'f06.exp.healthToggled',
        params: { server: action.serverId, healthy: srv?.healthy ? 'healthy' : 'unhealthy' },
        highlights: [`server-${action.serverId}`],
      };
    }

    if (action.type === 'tick_complete') {
      next.tick += 1;
      for (const s of next.servers) {
        next.completedTotal += s.active;
        s.active = 0;
      }
      // Drain queue into newly freed healthy servers
      while (next.queuedCount > 0) {
        const srv = pickServer(next);
        if (!srv) break;
        srv.active += 1;
        srv.served += 1;
        next.queuedCount -= 1;
        next.routingLog.push(srv.id);
      }
      return {
        id: '',
        index: 0,
        actionLabel: 'f06.act.tick',
        before: state,
        after: next,
        changed: ['tick', 'completedTotal', 'queuedCount'],
        unchanged: ['incomingTotal'],
        explanationKey: 'f06.exp.tick',
        params: { tick: next.tick, completed: next.completedTotal, queued: next.queuedCount },
        highlights: ['load-balancer'],
      };
    }

    // send_requests: strict conservation incoming == completed + queued + active + failed
    const anyHealthy = next.servers.some((s) => s.healthy);
    for (let i = 0; i < action.count; i += 1) {
      next.incomingTotal += 1;
      if (!anyHealthy) {
        next.failedTotal += 1;
        next.routingLog.push('FAIL_503');
        continue;
      }
      const srv = pickServer(next);
      if (srv) {
        srv.active += 1;
        srv.served += 1;
        next.routingLog.push(srv.id);
      } else if (next.queuedCount < next.maxQueue) {
        next.queuedCount += 1;
        next.routingLog.push('QUEUED');
      } else {
        next.failedTotal += 1;
        next.routingLog.push('FAIL_OVERLOAD');
      }
    }

    const activeTotal = next.servers.reduce((s, srv) => s + srv.active, 0);
    return {
      id: '',
      index: 0,
      actionLabel: 'f06.act.send',
      before: state,
      after: next,
      changed: ['incomingTotal', 'servers', 'queuedCount', 'failedTotal'],
      unchanged: ['strategy'],
      explanationKey: 'f06.exp.sent',
      params: { count: action.count, active: activeTotal, queued: next.queuedCount, failed: next.failedTotal },
      highlights: ['load-balancer'],
      predictionPromptKey: state.incomingTotal === 0 ? 'f06.pred.conservation' : undefined,
    };
  },

  grade(state, challengeId): GradeResult {
    const activeTotal = state.servers.reduce((s, srv) => s + srv.active, 0);
    const conserved = state.incomingTotal === state.completedTotal + state.queuedCount + activeTotal + state.failedTotal;
    if (challengeId === 'f06-ch-conservation') {
      return conserved && state.incomingTotal >= 10 && state.completedTotal >= 8 && state.failedTotal === 2
        ? { passed: true, feedbackKey: 'f06.grade.pass' }
        : { passed: false, feedbackKey: 'f06.grade.fail' };
    }
    if (challengeId === 'f06-ch-unhealthy-skip') {
      const s2Down = state.servers.some((s) => s.id === 'S2' && !s.healthy && s.served === 0);
      return conserved && s2Down && state.incomingTotal >= 4
        ? { passed: true, feedbackKey: 'f06.grade.pass' }
        : { passed: false, feedbackKey: 'f06.grade.fail' };
    }
    return { passed: false, feedbackKey: 'f06.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    const active = state.servers.reduce((s, srv) => s + srv.active, 0);
    return {
      strategy: state.strategy,
      incoming: state.incomingTotal,
      completed: state.completedTotal,
      active,
      queued: state.queuedCount,
      failed: state.failedTotal,
    };
  },
};
