import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';

export type VisitMode = 'first-tls13' | 'first-tls12' | 'cached-fresh' | 'cached-etag-304';

export type RequestStage = {
  id: 'dns' | 'tcp' | 'tls' | 'http' | 'render';
  protocolLabel: string;
  skipped: boolean;
  rttCost: number;
  status: 'pending' | 'active' | 'done' | 'skipped';
  note: string;
};

export type WebJourneyState = {
  presetId: string;
  mode: VisitMode;
  stages: RequestStage[];
  cursor: number;
  totalRttAfterDns: number;
  httpStatus: number | null;
  done: boolean;
};

export type WebJourneyAction =
  | { type: 'step' }
  | { type: 'run_all' }
  | { type: 'set_mode'; mode: VisitMode };

const LIMITS: InputLimits = { maxItems: 10, maxSteps: 40, maxLength: 64, reasonKey: 'c01.err.limitReason' };

function stagesForMode(mode: VisitMode): RequestStage[] {
  if (mode === 'cached-fresh') {
    return [
      { id: 'dns', protocolLabel: 'DNS (cache)', skipped: true, rttCost: 0, status: 'pending', note: 'IP already cached' },
      { id: 'tcp', protocolLabel: 'TCP', skipped: true, rttCost: 0, status: 'pending', note: 'Skipped: fresh cache hit' },
      { id: 'tls', protocolLabel: 'TLS 1.3', skipped: true, rttCost: 0, status: 'pending', note: 'Skipped: no network request' },
      { id: 'http', protocolLabel: 'HTTP Cache (200 disk/mem)', skipped: true, rttCost: 0, status: 'pending', note: 'Served directly from fresh cache' },
      { id: 'render', protocolLabel: 'Browser DOM/CSS', skipped: false, rttCost: 0, status: 'pending', note: 'Parse & paint local cached response' },
    ];
  }
  if (mode === 'cached-etag-304') {
    return [
      { id: 'dns', protocolLabel: 'DNS (cache)', skipped: true, rttCost: 0, status: 'pending', note: 'IP already cached' },
      { id: 'tcp', protocolLabel: 'TCP (keep-alive)', skipped: true, rttCost: 0, status: 'pending', note: 'Reusing existing connection' },
      { id: 'tls', protocolLabel: 'TLS 1.3 (resumed)', skipped: true, rttCost: 0, status: 'pending', note: 'Reusing secure session' },
      { id: 'http', protocolLabel: 'HTTP/2 If-None-Match -> 304', skipped: false, rttCost: 1, status: 'pending', note: '304 Not Modified without response body' },
      { id: 'render', protocolLabel: 'Browser DOM/CSS', skipped: false, rttCost: 0, status: 'pending', note: 'Render validated cached asset' },
    ];
  }
  const tlsRtt = mode === 'first-tls12' ? 2 : 1;
  const tlsLabel = mode === 'first-tls12' ? 'TLS 1.2 (2 RTT)' : 'TLS 1.3 (1 RTT)';
  return [
    { id: 'dns', protocolLabel: 'DNS (UDP/53)', skipped: false, rttCost: 0, status: 'pending', note: 'Resolve domain to IP (counted separately from post-DNS RTT)' },
    { id: 'tcp', protocolLabel: 'TCP 3-way handshake', skipped: false, rttCost: 1, status: 'pending', note: 'SYN -> SYN-ACK -> ACK (1 RTT)' },
    { id: 'tls', protocolLabel: tlsLabel, skipped: false, rttCost: tlsRtt, status: 'pending', note: 'Conceptual key exchange & certificate check' },
    { id: 'http', protocolLabel: 'HTTPS GET -> 200 OK', skipped: false, rttCost: 1, status: 'pending', note: 'Download HTML document (1 RTT)' },
    { id: 'render', protocolLabel: 'Browser Render', skipped: false, rttCost: 0, status: 'pending', note: 'Build DOM, CSSOM, layout & paint' },
  ];
}

function buildState(presetId: string, mode: VisitMode): WebJourneyState {
  return {
    presetId,
    mode,
    stages: stagesForMode(mode),
    cursor: -1,
    totalRttAfterDns: 0,
    httpStatus: null,
    done: false,
  };
}

export const C01_PRESETS: PresetDef<WebJourneyState, WebJourneyAction>[] = [
  {
    id: 'first-visit',
    titleKey: 'c01.preset.firstVisit.title',
    descriptionKey: 'c01.preset.firstVisit.desc',
    seed: 1,
    guidedSteps: [{ type: 'run_all' }, { type: 'set_mode', mode: 'cached-fresh' }, { type: 'run_all' }],
  },
  { id: 'cached-visit', titleKey: 'c01.preset.cachedVisit.title', descriptionKey: 'c01.preset.cachedVisit.desc', seed: 2 },
];

export const c01Simulator: Simulator<WebJourneyState, WebJourneyAction> = {
  id: 'C01',
  version: 1,
  limits: LIMITS,
  presets: C01_PRESETS,
  init: (presetId) => buildState(presetId, presetId === 'cached-visit' ? 'cached-fresh' : 'first-tls13'),
  validate: () => [],

  apply(state, action): Step<WebJourneyState> {
    if (action.type === 'set_mode') {
      const after = buildState(state.presetId, action.mode);
      return {
        id: '',
        index: 0,
        actionLabel: 'c01.act.setMode',
        before: state,
        after,
        changed: ['mode', 'stages'],
        unchanged: [],
        explanationKey: 'c01.exp.mode',
        params: { mode: action.mode },
        highlights: ['controls'],
        isSimulatorControl: true,
      };
    }

    const next = structuredClone(state);
    const targetCursor = action.type === 'run_all' ? next.stages.length - 1 : Math.min(next.stages.length - 1, next.cursor + 1);
    for (let i = next.cursor + 1; i <= targetCursor; i += 1) {
      const st = next.stages[i]!;
      st.status = st.skipped ? 'skipped' : 'done';
      if (st.id !== 'dns' && !st.skipped) next.totalRttAfterDns += st.rttCost;
      if (st.id === 'http') {
        next.httpStatus = next.mode === 'cached-etag-304' ? 304 : 200;
      }
    }
    next.cursor = targetCursor;
    next.done = targetCursor === next.stages.length - 1;
    const curStage = next.stages[targetCursor]!;

    return {
      id: '',
      index: 0,
      actionLabel: action.type === 'run_all' ? 'c01.act.runAll' : 'c01.act.step',
      before: state,
      after: next,
      changed: ['cursor', 'totalRttAfterDns'],
      unchanged: ['mode'],
      explanationKey: curStage.skipped ? 'c01.exp.skipped' : 'c01.exp.stage',
      params: { stage: curStage.id, rtt: next.totalRttAfterDns },
      highlights: [`stage-${curStage.id}`],
      predictionPromptKey: targetCursor === 0 ? 'c01.pred.cacheSkip' : undefined,
    };
  },

  grade(state, challengeId): GradeResult {
    if (!state.done) return { passed: false, feedbackKey: 'c01.grade.fail' };
    if (challengeId === 'c01-ch-first-visit') {
      return state.mode === 'first-tls13' && state.totalRttAfterDns === 3
        ? { passed: true, feedbackKey: 'c01.grade.pass' }
        : { passed: false, feedbackKey: 'c01.grade.fail' };
    }
    if (challengeId === 'c01-ch-cached-zero') {
      return (state.mode === 'cached-fresh' && state.totalRttAfterDns === 0) ||
        (state.mode === 'cached-etag-304' && state.totalRttAfterDns === 1 && state.httpStatus === 304)
        ? { passed: true, feedbackKey: 'c01.grade.pass' }
        : { passed: false, feedbackKey: 'c01.grade.fail' };
    }
    return { passed: false, feedbackKey: 'c01.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    return {
      mode: state.mode,
      rttAfterDns: state.totalRttAfterDns,
      httpStatus: state.httpStatus ?? 'pending',
      done: state.done ? 'yes' : 'no',
    };
  },
};
