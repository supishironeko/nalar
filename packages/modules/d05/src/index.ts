import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';

export type IsolationLevel = 'READ_UNCOMMITTED' | 'READ_COMMITTED' | 'REPEATABLE_READ';

export type TxSession = {
  id: 'S1' | 'S2';
  active: boolean;
  snapshot: { A: number; B: number } | null;
  uncommitted: { A: number; B: number } | null;
  lastReadA: number | null;
  readHistory: number[];
};

export type TxState = {
  presetId: string;
  isolation: IsolationLevel;
  committed: { A: number; B: number };
  s1: TxSession;
  s2: TxSession;
  rolledBackOnce: boolean;
  dirtyReadObserved: boolean;
};

export type TxAction =
  | { type: 'set_isolation'; isolation: IsolationLevel }
  | { type: 'begin'; session: 'S1' | 'S2' }
  | { type: 'transfer_30'; session: 'S1' | 'S2' }
  | { type: 'read_a'; session: 'S1' | 'S2' }
  | { type: 'commit'; session: 'S1' | 'S2' }
  | { type: 'rollback'; session: 'S1' | 'S2' };

const LIMITS: InputLimits = { maxItems: 10, maxSteps: 80, maxLength: 64, reasonKey: 'd05.err.limitReason' };

function emptySession(id: 'S1' | 'S2'): TxSession {
  return { id, active: false, snapshot: null, uncommitted: null, lastReadA: null, readHistory: [] };
}

function initPreset(presetId: string): TxState {
  return {
    presetId,
    isolation: presetId === 'dirty-read-demo' ? 'READ_UNCOMMITTED' : 'READ_COMMITTED',
    committed: { A: 100, B: 50 },
    s1: emptySession('S1'),
    s2: emptySession('S2'),
    rolledBackOnce: false,
    dirtyReadObserved: false,
  };
}

export const D05_PRESETS: PresetDef<TxState, TxAction>[] = [
  {
    id: 'rollback-and-isolation',
    titleKey: 'd05.preset.rollbackIso.title',
    descriptionKey: 'd05.preset.rollbackIso.desc',
    seed: 1,
    guidedSteps: [
      { type: 'begin', session: 'S1' },
      { type: 'transfer_30', session: 'S1' },
      { type: 'read_a', session: 'S2' },
      { type: 'rollback', session: 'S1' },
    ],
  },
  { id: 'dirty-read-demo', titleKey: 'd05.preset.dirtyRead.title', descriptionKey: 'd05.preset.dirtyRead.desc', seed: 2 },
];

export const d05Simulator: Simulator<TxState, TxAction> = {
  id: 'D05',
  version: 1,
  limits: LIMITS,
  presets: D05_PRESETS,
  init: (presetId) => initPreset(presetId),

  validate(state, action): string[] {
    if (action.type === 'set_isolation') return [];
    const sess = action.session === 'S1' ? state.s1 : state.s2;
    if ((action.type === 'transfer_30' || action.type === 'commit' || action.type === 'rollback') && !sess.active) {
      return ['d05.err.noActiveTx'];
    }
    return [];
  },

  apply(state, action): Step<TxState> {
    const next = structuredClone(state);
    if (action.type === 'set_isolation') {
      next.isolation = action.isolation;
      return {
        id: '',
        index: 0,
        actionLabel: 'd05.act.setIsolation',
        before: state,
        after: next,
        changed: ['isolation'],
        unchanged: ['committed'],
        explanationKey: 'd05.exp.isolation',
        params: { level: action.isolation },
        highlights: ['controls'],
        isSimulatorControl: true,
      };
    }

    const sess = action.session === 'S1' ? next.s1 : next.s2;
    const other = action.session === 'S1' ? next.s2 : next.s1;

    if (action.type === 'begin') {
      sess.active = true;
      sess.snapshot = { ...next.committed };
      sess.uncommitted = null;
      return {
        id: '',
        index: 0,
        actionLabel: 'd05.act.begin',
        before: state,
        after: next,
        changed: [`${action.session}.active`],
        unchanged: ['committed'],
        explanationKey: 'd05.exp.begin',
        params: { session: action.session },
        highlights: [action.session],
      };
    }

    if (action.type === 'transfer_30') {
      const base = sess.uncommitted ?? next.committed;
      sess.uncommitted = { A: base.A - 30, B: base.B + 30 };
      return {
        id: '',
        index: 0,
        actionLabel: 'd05.act.update',
        before: state,
        after: next,
        changed: [`${action.session}.uncommitted`],
        unchanged: ['committed'],
        explanationKey: 'd05.exp.update',
        params: { session: action.session, a: sess.uncommitted.A, b: sess.uncommitted.B },
        highlights: [action.session],
        predictionPromptKey: 'd05.pred.visibility',
      };
    }

    if (action.type === 'read_a') {
      let seen = next.committed.A;
      let isDirtyThisRead = false;
      if (sess.uncommitted) {
        seen = sess.uncommitted.A;
      } else if (next.isolation === 'READ_UNCOMMITTED' && other.uncommitted) {
        seen = other.uncommitted.A;
        next.dirtyReadObserved = true;
        isDirtyThisRead = true;
      } else if (next.isolation === 'REPEATABLE_READ' && sess.active && sess.snapshot) {
        seen = sess.snapshot.A;
      }
      sess.lastReadA = seen;
      sess.readHistory.push(seen);
      return {
        id: '',
        index: 0,
        actionLabel: 'd05.act.read',
        before: state,
        after: next,
        changed: [`${action.session}.lastReadA`],
        unchanged: ['committed'],
        explanationKey: isDirtyThisRead ? 'd05.exp.dirtyRead' : 'd05.exp.read',
        params: { session: action.session, value: seen, level: next.isolation },
        highlights: [action.session],
      };
    }

    if (action.type === 'commit') {
      if (sess.uncommitted) next.committed = { ...sess.uncommitted };
      sess.active = false;
      sess.uncommitted = null;
      sess.snapshot = null;
      return {
        id: '',
        index: 0,
        actionLabel: 'd05.act.commit',
        before: state,
        after: next,
        changed: ['committed'],
        unchanged: [],
        explanationKey: 'd05.exp.commit',
        params: { session: action.session, a: next.committed.A, b: next.committed.B },
        highlights: ['committed'],
      };
    }

    // rollback
    sess.active = false;
    sess.uncommitted = null;
    sess.snapshot = null;
    next.rolledBackOnce = true;
    return {
      id: '',
      index: 0,
      actionLabel: 'd05.act.rollback',
      before: state,
      after: next,
      changed: [`${action.session}.active`],
      unchanged: ['committed'],
      explanationKey: 'd05.exp.rollback',
      params: { session: action.session, a: next.committed.A, b: next.committed.B },
      highlights: ['committed'],
    };
  },

  grade(state, challengeId): GradeResult {
    if (challengeId === 'd05-ch-rollback') {
      const ok = state.rolledBackOnce && state.committed.A === 100 && state.committed.B === 50 && state.s2.lastReadA === 100;
      return ok ? { passed: true, feedbackKey: 'd05.grade.pass' } : { passed: false, feedbackKey: 'd05.grade.fail' };
    }
    if (challengeId === 'd05-ch-commit-balance') {
      const ok = state.committed.A === 70 && state.committed.B === 80 && state.committed.A + state.committed.B === 150;
      return ok ? { passed: true, feedbackKey: 'd05.grade.pass' } : { passed: false, feedbackKey: 'd05.grade.fail' };
    }
    return { passed: false, feedbackKey: 'd05.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    return {
      isolation: state.isolation,
      committedA: state.committed.A,
      committedB: state.committed.B,
      s1Active: state.s1.active ? 'yes' : 'no',
      s2LastReadA: state.s2.lastReadA ?? 'none',
    };
  },
};
