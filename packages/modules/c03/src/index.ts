import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';

export type TcpPartyState = 'CLOSED' | 'LISTEN' | 'SYN-SENT' | 'SYN-RECEIVED' | 'ESTABLISHED';

export type TcpPacket = {
  id: number;
  direction: 'C->S' | 'S->C';
  flags: ('SYN' | 'ACK')[];
  seq: number;
  ack: number | null;
  status: 'delivered' | 'dropped' | 'retransmitted';
  note: string;
};

export type TcpState = {
  presetId: string;
  clientState: TcpPartyState;
  serverState: TcpPartyState;
  clientIsn: number;
  serverIsn: number;
  clientNextSeq: number;
  clientAck: number | null;
  serverNextSeq: number;
  serverAck: number | null;
  packets: TcpPacket[];
  dropNextPacket: boolean;
  awaitingTimeout: 'SYN' | 'SYN-ACK' | null;
  lossOccurred: boolean;
  phase: 'idle' | 'syn_sent' | 'syn_ack_sent' | 'established';
};

export type TcpAction =
  | { type: 'step' }
  | { type: 'toggle_drop_next' }
  | { type: 'trigger_timeout' };

const LIMITS: InputLimits = {
  maxItems: 20,
  maxSteps: 40,
  maxLength: 64,
  reasonKey: 'c03.err.limitReason',
};

function initPreset(presetId: string): TcpState {
  return {
    presetId,
    clientState: 'CLOSED',
    serverState: 'LISTEN',
    clientIsn: 100,
    serverIsn: 300,
    clientNextSeq: 100,
    clientAck: null,
    serverNextSeq: 300,
    serverAck: null,
    packets: [],
    dropNextPacket: presetId === 'syn-loss',
    awaitingTimeout: null,
    lossOccurred: false,
    phase: 'idle',
  };
}

export const C03_PRESETS: PresetDef<TcpState, TcpAction>[] = [
  {
    id: 'normal-handshake',
    titleKey: 'c03.preset.normalHandshake.title',
    descriptionKey: 'c03.preset.normalHandshake.desc',
    seed: 1,
    guidedSteps: [{ type: 'step' }, { type: 'step' }, { type: 'step' }],
  },
  {
    id: 'syn-ack-loss',
    titleKey: 'c03.preset.synAckLoss.title',
    descriptionKey: 'c03.preset.synAckLoss.desc',
    seed: 2,
  },
  {
    id: 'syn-loss',
    titleKey: 'c03.preset.synLoss.title',
    descriptionKey: 'c03.preset.synLoss.desc',
    seed: 3,
  },
];

export const c03Simulator: Simulator<TcpState, TcpAction> = {
  id: 'C03',
  version: 1,
  limits: LIMITS,
  presets: C03_PRESETS,

  init: (presetId) => initPreset(presetId),

  validate(state, action): string[] {
    if (action.type === 'step' && state.phase === 'established') {
      return ['c03.err.alreadyEstablished'];
    }
    return [];
  },

  apply(state, action): Step<TcpState> {
    const next = structuredClone(state);

    if (action.type === 'toggle_drop_next') {
      next.dropNextPacket = !next.dropNextPacket;
      return {
        id: '',
        index: 0,
        actionLabel: 'c03.act.dropNext',
        before: state,
        after: next,
        changed: ['dropNextPacket'],
        unchanged: ['clientState', 'serverState'],
        explanationKey: 'c03.exp.dropped',
        params: { packet: next.dropNextPacket ? 'ON' : 'OFF' },
        highlights: ['controls'],
        isSimulatorControl: true,
      };
    }

    if (action.type === 'trigger_timeout' || next.awaitingTimeout !== null) {
      const lostType = next.awaitingTimeout ?? 'SYN';
      const pktId = next.packets.length + 1;
      if (lostType === 'SYN') {
        next.packets.push({
          id: pktId,
          direction: 'C->S',
          flags: ['SYN'],
          seq: next.clientIsn,
          ack: null,
          status: 'retransmitted',
          note: 'Timeout retransmission of SYN with identical ISN',
        });
        next.serverState = 'SYN-RECEIVED';
        next.serverAck = next.clientIsn + 1;
        next.awaitingTimeout = null;
        next.phase = 'syn_sent';
      } else {
        next.packets.push({
          id: pktId,
          direction: 'S->C',
          flags: ['SYN', 'ACK'],
          seq: next.serverIsn,
          ack: next.clientIsn + 1,
          status: 'retransmitted',
          note: 'Timeout retransmission of SYN-ACK with identical seq/ack',
        });
        next.clientState = 'ESTABLISHED';
        next.clientNextSeq = next.clientIsn + 1;
        next.clientAck = next.serverIsn + 1;
        next.awaitingTimeout = null;
        next.phase = 'syn_ack_sent';
      }
      return {
        id: '',
        index: 0,
        actionLabel: 'c03.act.timeout',
        before: state,
        after: next,
        changed: ['packets', 'clientState', 'serverState'],
        unchanged: ['clientIsn', 'serverIsn'],
        explanationKey: 'c03.exp.timeout',
        params: { packet: lostType },
        highlights: ['sequence-diagram'],
        pseudocodeLine: 4,
      };
    }

    // Normal progression step
    const pktId = next.packets.length + 1;
    if (next.phase === 'idle') {
      const shouldDrop = next.dropNextPacket;
      next.dropNextPacket = false;
      next.clientState = 'SYN-SENT';
      if (shouldDrop) {
        next.lossOccurred = true;
        next.awaitingTimeout = 'SYN';
        next.packets.push({
          id: pktId,
          direction: 'C->S',
          flags: ['SYN'],
          seq: next.clientIsn,
          ack: null,
          status: 'dropped',
          note: 'SYN dropped in transit',
        });
        return {
          id: '',
          index: 0,
          actionLabel: 'c03.act.step',
          before: state,
          after: next,
          changed: ['clientState', 'packets'],
          unchanged: ['serverState'],
          explanationKey: 'c03.exp.dropped',
          params: { packet: 'SYN' },
          highlights: ['packet-dropped'],
          pseudocodeLine: 1,
        };
      }
      next.serverState = 'SYN-RECEIVED';
      next.serverAck = next.clientIsn + 1;
      next.phase = 'syn_sent';
      if (next.presetId === 'syn-ack-loss' && !next.lossOccurred) {
        next.dropNextPacket = true;
      }
      next.packets.push({
        id: pktId,
        direction: 'C->S',
        flags: ['SYN'],
        seq: next.clientIsn,
        ack: null,
        status: 'delivered',
        note: 'Client initiates handshake',
      });
      return {
        id: '',
        index: 0,
        actionLabel: 'c03.act.step',
        before: state,
        after: next,
        changed: ['clientState', 'serverState', 'serverAck'],
        unchanged: ['serverNextSeq'],
        explanationKey: 'c03.exp.syn',
        params: { seq: next.clientIsn },
        highlights: ['client-state', 'server-state'],
        pseudocodeLine: 1,
        predictionPromptKey: 'c03.pred.expectedAck',
      };
    }

    if (next.phase === 'syn_sent') {
      const shouldDrop = next.dropNextPacket;
      next.dropNextPacket = false;
      if (shouldDrop) {
        next.lossOccurred = true;
        next.awaitingTimeout = 'SYN-ACK';
        next.packets.push({
          id: pktId,
          direction: 'S->C',
          flags: ['SYN', 'ACK'],
          seq: next.serverIsn,
          ack: next.clientIsn + 1,
          status: 'dropped',
          note: 'SYN-ACK dropped in transit',
        });
        return {
          id: '',
          index: 0,
          actionLabel: 'c03.act.step',
          before: state,
          after: next,
          changed: ['packets'],
          unchanged: ['clientState', 'serverState'],
          explanationKey: 'c03.exp.dropped',
          params: { packet: 'SYN-ACK' },
          highlights: ['packet-dropped'],
          pseudocodeLine: 2,
        };
      }
      next.clientState = 'ESTABLISHED';
      next.clientNextSeq = next.clientIsn + 1;
      next.clientAck = next.serverIsn + 1;
      next.phase = 'syn_ack_sent';
      next.packets.push({
        id: pktId,
        direction: 'S->C',
        flags: ['SYN', 'ACK'],
        seq: next.serverIsn,
        ack: next.clientIsn + 1,
        status: 'delivered',
        note: 'Server acknowledges SYN and sends its own SYN',
      });
      return {
        id: '',
        index: 0,
        actionLabel: 'c03.act.step',
        before: state,
        after: next,
        changed: ['clientState', 'clientNextSeq', 'clientAck'],
        unchanged: ['serverState'],
        explanationKey: 'c03.exp.synAck',
        params: { seq: next.serverIsn, ack: next.clientIsn + 1 },
        highlights: ['client-state'],
        pseudocodeLine: 2,
      };
    }

    // Final ACK
    next.serverState = 'ESTABLISHED';
    next.serverNextSeq = next.serverIsn + 1;
    next.phase = 'established';
    next.packets.push({
      id: pktId,
      direction: 'C->S',
      flags: ['ACK'],
      seq: next.clientIsn + 1,
      ack: next.serverIsn + 1,
      status: 'delivered',
      note: 'Client acknowledges server SYN; connection established',
    });
    return {
      id: '',
      index: 0,
      actionLabel: 'c03.act.step',
      before: state,
      after: next,
      changed: ['serverState', 'serverNextSeq'],
      unchanged: ['clientState'],
      explanationKey: 'c03.exp.ack',
      params: { seq: next.clientIsn + 1, ack: next.serverIsn + 1 },
      highlights: ['server-state'],
      pseudocodeLine: 3,
    };
  },

  grade(state, challengeId): GradeResult {
    const established =
      state.clientState === 'ESTABLISHED' &&
      state.serverState === 'ESTABLISHED' &&
      state.clientNextSeq === 101 &&
      state.clientAck === 301 &&
      state.serverNextSeq === 301 &&
      state.serverAck === 101;
    if (challengeId === 'c03-ch-seq-ack') {
      return established
        ? { passed: true, feedbackKey: 'c03.grade.pass' }
        : { passed: false, feedbackKey: 'c03.grade.fail' };
    }
    if (challengeId === 'c03-ch-recover-loss') {
      return established && state.lossOccurred
        ? { passed: true, feedbackKey: 'c03.grade.pass' }
        : { passed: false, feedbackKey: 'c03.grade.fail' };
    }
    return { passed: false, feedbackKey: 'c03.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    return {
      clientState: state.clientState,
      serverState: state.serverState,
      clientSeq: state.clientNextSeq,
      clientAck: state.clientAck ?? 'none',
      serverSeq: state.serverNextSeq,
      serverAck: state.serverAck ?? 'none',
      packets: state.packets.length,
    };
  },
};
