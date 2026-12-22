import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';

export type JoinType = 'inner' | 'left' | 'right' | 'full-outer';

export type JoinTableRow = {
  id: string;
  key: number | null;
  label: string;
};

export type JoinResultRow = {
  leftId: string | null;
  leftKey: number | null;
  leftLabel: string | null;
  rightId: string | null;
  rightKey: number | null;
  rightLabel: string | null;
  matched: boolean;
  leftIndex: number | null;
  rightIndex: number | null;
};

export type JoinState = {
  presetId: string;
  joinType: JoinType;
  leftTable: JoinTableRow[];
  rightTable: JoinTableRow[];
  resultRows: JoinResultRow[];
  nullComparisonsRejected: number;
  executed: boolean;
};

export type JoinAction =
  | { type: 'set_join_type'; joinType: JoinType }
  | { type: 'run' };

const LIMITS: InputLimits = {
  maxItems: 20,
  maxSteps: 60,
  maxLength: 64,
  reasonKey: 'd02.err.limitReason',
};

/**
 * Pure relational join matching SQL three-valued logic: NULL never equals NULL.
 */
export function executeJoin(
  left: readonly JoinTableRow[],
  right: readonly JoinTableRow[],
  joinType: JoinType,
): { rows: JoinResultRow[]; nullComparisonsRejected: number } {
  const rows: JoinResultRow[] = [];
  const rightMatched = new Set<number>();
  let nullComparisonsRejected = 0;

  left.forEach((l, li) => {
    let matchedAny = false;
    right.forEach((r, ri) => {
      if (l.key === null && r.key === null) {
        nullComparisonsRejected += 1;
        return;
      }
      if (l.key !== null && r.key !== null && l.key === r.key) {
        matchedAny = true;
        rightMatched.add(ri);
        rows.push({
          leftId: l.id,
          leftKey: l.key,
          leftLabel: l.label,
          rightId: r.id,
          rightKey: r.key,
          rightLabel: r.label,
          matched: true,
          leftIndex: li,
          rightIndex: ri,
        });
      }
    });

    if (!matchedAny && (joinType === 'left' || joinType === 'full-outer')) {
      rows.push({
        leftId: l.id,
        leftKey: l.key,
        leftLabel: l.label,
        rightId: null,
        rightKey: null,
        rightLabel: null,
        matched: false,
        leftIndex: li,
        rightIndex: null,
      });
    }
  });

  if (joinType === 'right' || joinType === 'full-outer') {
    right.forEach((r, ri) => {
      if (!rightMatched.has(ri)) {
        rows.push({
          leftId: null,
          leftKey: null,
          leftLabel: null,
          rightId: r.id,
          rightKey: r.key,
          rightLabel: r.label,
          matched: false,
          leftIndex: null,
          rightIndex: ri,
        });
      }
    });
  }

  return { rows, nullComparisonsRejected };
}

const ORACLE_LEFT: JoinTableRow[] = [
  { id: 'l1', key: 1, label: 'Ani' },
  { id: 'l2', key: 2, label: 'Budi' },
  { id: 'l3', key: 2, label: 'Citra' },
  { id: 'l4', key: 3, label: 'Dedi' },
  { id: 'l5', key: null, label: 'Eka (belum pilih)' },
];

const ORACLE_RIGHT: JoinTableRow[] = [
  { id: 'r1', key: 2, label: 'Basis Data A' },
  { id: 'r2', key: 2, label: 'Basis Data B' },
  { id: 'r3', key: 4, label: 'Jaringan' },
  { id: 'r4', key: null, label: 'Kelas tanpa kode' },
];

function buildPreset(presetId: string): JoinState {
  if (presetId === 'clean-one-to-many') {
    return {
      presetId,
      joinType: 'inner',
      leftTable: [
        { id: 'm1', key: 10, label: 'Ani' },
        { id: 'm2', key: 10, label: 'Budi' },
        { id: 'm3', key: 20, label: 'Citra' },
      ],
      rightTable: [
        { id: 'p1', key: 10, label: 'Informatika' },
        { id: 'p2', key: 20, label: 'Sistem Informasi' },
      ],
      resultRows: [],
      nullComparisonsRejected: 0,
      executed: false,
    };
  }
  if (presetId === 'all-unmatched') {
    return {
      presetId,
      joinType: 'inner',
      leftTable: [
        { id: 'l1', key: 1, label: 'Baris Kiri 1' },
        { id: 'l2', key: null, label: 'Baris Kiri NULL' },
      ],
      rightTable: [
        { id: 'r1', key: 9, label: 'Baris Kanan 9' },
        { id: 'r2', key: null, label: 'Baris Kanan NULL' },
      ],
      resultRows: [],
      nullComparisonsRejected: 0,
      executed: false,
    };
  }
  return {
    presetId: 'oracle-dups-null',
    joinType: 'inner',
    leftTable: structuredClone(ORACLE_LEFT),
    rightTable: structuredClone(ORACLE_RIGHT),
    resultRows: [],
    nullComparisonsRejected: 0,
    executed: false,
  };
}

export const D02_PRESETS: PresetDef<JoinState, JoinAction>[] = [
  {
    id: 'oracle-dups-null',
    titleKey: 'd02.preset.oracleDupsNull.title',
    descriptionKey: 'd02.preset.oracleDupsNull.desc',
    seed: 1,
    guidedSteps: [
      { type: 'run' },
      { type: 'set_join_type', joinType: 'left' },
      { type: 'run' },
      { type: 'set_join_type', joinType: 'full-outer' },
      { type: 'run' },
    ],
  },
  {
    id: 'clean-one-to-many',
    titleKey: 'd02.preset.cleanOneToMany.title',
    descriptionKey: 'd02.preset.cleanOneToMany.desc',
    seed: 2,
  },
  {
    id: 'all-unmatched',
    titleKey: 'd02.preset.allUnmatched.title',
    descriptionKey: 'd02.preset.allUnmatched.desc',
    seed: 3,
  },
];

export const d02Simulator: Simulator<JoinState, JoinAction> = {
  id: 'D02',
  version: 1,
  limits: LIMITS,
  presets: D02_PRESETS,

  init: (presetId) => buildPreset(presetId),
  validate: () => [],

  apply(state, action): Step<JoinState> {
    if (action.type === 'set_join_type') {
      const { rows, nullComparisonsRejected } = executeJoin(state.leftTable, state.rightTable, action.joinType);
      const after: JoinState = {
        ...state,
        joinType: action.joinType,
        resultRows: rows,
        nullComparisonsRejected,
        executed: true,
      };
      const expMap: Record<JoinType, string> = {
        inner: 'd02.exp.inner',
        left: 'd02.exp.left',
        right: 'd02.exp.right',
        'full-outer': 'd02.exp.fullOuter',
      };
      return {
        id: '',
        index: 0,
        actionLabel: 'd02.act.setJoinType',
        before: state,
        after,
        changed: ['joinType', 'resultRows'],
        unchanged: ['leftTable', 'rightTable'],
        explanationKey: expMap[action.joinType],
        params: { count: rows.length },
        highlights: ['row-links', 'result-table'],
        pseudocodeLine: 2,
      };
    }

    const { rows, nullComparisonsRejected } = executeJoin(state.leftTable, state.rightTable, state.joinType);
    const after: JoinState = {
      ...state,
      resultRows: rows,
      nullComparisonsRejected,
      executed: true,
    };
    const expMap: Record<JoinType, string> = {
      inner: 'd02.exp.inner',
      left: 'd02.exp.left',
      right: 'd02.exp.right',
      'full-outer': 'd02.exp.fullOuter',
    };
    return {
      id: '',
      index: 0,
      actionLabel: 'd02.act.runAll',
      before: state,
      after,
      changed: ['resultRows'],
      unchanged: ['leftTable', 'rightTable'],
      explanationKey: expMap[state.joinType],
      params: { count: rows.length },
      highlights: ['row-links', 'result-table'],
      pseudocodeLine: 3,
      predictionPromptKey: !state.executed && nullComparisonsRejected > 0 ? 'd02.pred.nullMatch' : undefined,
    };
  },

  grade(state, challengeId): GradeResult {
    if (!state.executed) return { passed: false, feedbackKey: 'd02.grade.fail' };
    if (challengeId === 'd02-ch-cardinality') {
      const ok = state.joinType === 'full-outer' && state.resultRows.length === 9;
      return ok
        ? { passed: true, feedbackKey: 'd02.grade.pass' }
        : { passed: false, feedbackKey: 'd02.grade.fail' };
    }
    if (challengeId === 'd02-ch-left-unmatched') {
      const ok = state.joinType === 'left' && state.resultRows.length === 7;
      return ok
        ? { passed: true, feedbackKey: 'd02.grade.pass' }
        : { passed: false, feedbackKey: 'd02.grade.fail' };
    }
    return { passed: false, feedbackKey: 'd02.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    return {
      joinType: state.joinType,
      leftRows: state.leftTable.length,
      rightRows: state.rightTable.length,
      outputRows: state.resultRows.length,
      nullRejected: state.nullComparisonsRejected,
    };
  },
};
