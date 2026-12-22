import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';

export type OsiDirection = 'encapsulation' | 'decapsulation';

export type OsiLayer = {
  number: 7 | 6 | 5 | 4 | 3 | 2 | 1;
  name: string;
  pdu: 'Data' | 'Segment' | 'Packet' | 'Frame' | 'Bits';
  tcpIpApprox: 'Application (5-7)' | 'Transport (4)' | 'Internet (3)' | 'Link (1-2)';
  headerAdded: string;
  keyField: string;
};

export const OSI_LAYERS: readonly OsiLayer[] = [
  { number: 7, name: 'Application', pdu: 'Data', tcpIpApprox: 'Application (5-7)', headerAdded: 'HTTP Request', keyField: 'Host / Path' },
  { number: 6, name: 'Presentation', pdu: 'Data', tcpIpApprox: 'Application (5-7)', headerAdded: 'UTF-8 / TLS format', keyField: 'Encoding' },
  { number: 5, name: 'Session', pdu: 'Data', tcpIpApprox: 'Application (5-7)', headerAdded: 'Session dialog', keyField: 'Session state' },
  { number: 4, name: 'Transport', pdu: 'Segment', tcpIpApprox: 'Transport (4)', headerAdded: 'TCP Header', keyField: 'Src/Dst Port' },
  { number: 3, name: 'Network', pdu: 'Packet', tcpIpApprox: 'Internet (3)', headerAdded: 'IPv4 Header', keyField: 'Src/Dst IP' },
  { number: 2, name: 'Data Link', pdu: 'Frame', tcpIpApprox: 'Link (1-2)', headerAdded: 'Ethernet Header + FCS', keyField: 'Src/Dst MAC' },
  { number: 1, name: 'Physical', pdu: 'Bits', tcpIpApprox: 'Link (1-2)', headerAdded: 'Signal / Bits', keyField: 'Voltage / Light' },
];

export type OsiState = {
  presetId: string;
  direction: OsiDirection;
  activeLayer: number;
  attachedHeaders: string[];
  currentPdu: OsiLayer['pdu'];
  completedEncap: boolean;
  completedDecap: boolean;
};

export type OsiAction =
  | { type: 'step' }
  | { type: 'set_direction'; direction: OsiDirection };

const LIMITS: InputLimits = { maxItems: 7, maxSteps: 50, maxLength: 64, reasonKey: 'c02.err.limitReason' };

function initState(presetId: string, direction: OsiDirection): OsiState {
  if (direction === 'decapsulation') {
    return {
      presetId,
      direction,
      activeLayer: 1,
      attachedHeaders: OSI_LAYERS.map((l) => l.headerAdded),
      currentPdu: 'Bits',
      completedEncap: false,
      completedDecap: false,
    };
  }
  return {
    presetId,
    direction,
    activeLayer: 7,
    attachedHeaders: [OSI_LAYERS[0]!.headerAdded],
    currentPdu: 'Data',
    completedEncap: false,
    completedDecap: false,
  };
}

export const C02_PRESETS: PresetDef<OsiState, OsiAction>[] = [
  {
    id: 'encapsulate',
    titleKey: 'c02.preset.encap.title',
    descriptionKey: 'c02.preset.encap.desc',
    seed: 1,
    guidedSteps: [{ type: 'step' }, { type: 'step' }, { type: 'step' }, { type: 'step' }, { type: 'step' }, { type: 'step' }],
  },
  { id: 'decapsulate', titleKey: 'c02.preset.decap.title', descriptionKey: 'c02.preset.decap.desc', seed: 2 },
];

export const c02Simulator: Simulator<OsiState, OsiAction> = {
  id: 'C02',
  version: 1,
  limits: LIMITS,
  presets: C02_PRESETS,
  init: (presetId) => initState(presetId, presetId === 'decapsulate' ? 'decapsulation' : 'encapsulation'),

  validate(state, action): string[] {
    if (action.type === 'step') {
      if (state.direction === 'encapsulation' && state.activeLayer === 1) return ['c02.err.atBoundary'];
      if (state.direction === 'decapsulation' && state.activeLayer === 7) return ['c02.err.atBoundary'];
    }
    return [];
  },

  apply(state, action): Step<OsiState> {
    if (action.type === 'set_direction') {
      const after = initState(state.presetId, action.direction);
      return {
        id: '',
        index: 0,
        actionLabel: 'c02.act.setDirection',
        before: state,
        after,
        changed: ['direction', 'activeLayer'],
        unchanged: [],
        explanationKey: 'c02.exp.direction',
        params: { direction: action.direction },
        highlights: ['layer-stack'],
        isSimulatorControl: true,
      };
    }

    const next = structuredClone(state);
    if (next.direction === 'encapsulation') {
      next.activeLayer -= 1;
      const layer = OSI_LAYERS.find((l) => l.number === next.activeLayer)!;
      next.attachedHeaders = [...next.attachedHeaders, layer.headerAdded];
      next.currentPdu = layer.pdu;
      if (next.activeLayer === 1) next.completedEncap = true;
    } else {
      next.activeLayer += 1;
      const layer = OSI_LAYERS.find((l) => l.number === next.activeLayer)!;
      next.attachedHeaders = next.attachedHeaders.slice(0, -1);
      next.currentPdu = layer.pdu;
      if (next.activeLayer === 7) next.completedDecap = true;
    }

    return {
      id: '',
      index: 0,
      actionLabel: 'c02.act.step',
      before: state,
      after: next,
      changed: ['activeLayer', 'attachedHeaders', 'currentPdu'],
      unchanged: ['direction'],
      explanationKey: next.direction === 'encapsulation' ? 'c02.exp.encap' : 'c02.exp.decap',
      params: { layer: next.activeLayer, pdu: next.currentPdu },
      highlights: [`layer-${next.activeLayer}`],
      predictionPromptKey: next.activeLayer === 4 ? 'c02.pred.pduName' : undefined,
    };
  },

  grade(state, challengeId): GradeResult {
    if (challengeId === 'c02-ch-encap') {
      return state.completedEncap && state.currentPdu === 'Bits'
        ? { passed: true, feedbackKey: 'c02.grade.pass' }
        : { passed: false, feedbackKey: 'c02.grade.fail' };
    }
    if (challengeId === 'c02-ch-decap') {
      return state.completedDecap && state.currentPdu === 'Data'
        ? { passed: true, feedbackKey: 'c02.grade.pass' }
        : { passed: false, feedbackKey: 'c02.grade.fail' };
    }
    return { passed: false, feedbackKey: 'c02.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    return {
      direction: state.direction,
      activeLayer: state.activeLayer,
      pdu: state.currentPdu,
      headersCount: state.attachedHeaders.length,
    };
  },
};
