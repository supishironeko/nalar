import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';

export type ErdColumn = {
  name: string;
  type: 'INTEGER' | 'VARCHAR';
  isPk?: boolean;
  fkTarget?: { entity: string; column: string };
};

export type ErdEntity = {
  name: string;
  columns: ErdColumn[];
};

export type ErdRelation = {
  id: string;
  from: string;
  to: string;
  cardinality: '1:1' | '1:N' | 'M:N';
};

export type ErdIssue = {
  code: 'missing_pk' | 'fk_type_mismatch' | 'fk_non_key' | 'unresolved_m_n';
  entity: string;
  detail: string;
};

export type ErdState = {
  presetId: string;
  entities: ErdEntity[];
  relations: ErdRelation[];
  issues: ErdIssue[];
};

export type ErdAction =
  | { type: 'resolve_many_to_many' }
  | { type: 'fix_fk_type'; entity: string; column: string; newType: 'INTEGER' | 'VARCHAR' }
  | { type: 'add_pk'; entity: string; column: string };

const LIMITS: InputLimits = { maxItems: 10, maxSteps: 50, maxLength: 64, reasonKey: 'd06.err.limitReason' };

export function validateErd(entities: readonly ErdEntity[], relations: readonly ErdRelation[]): ErdIssue[] {
  const issues: ErdIssue[] = [];
  const entityMap = new Map(entities.map((e) => [e.name, e]));

  for (const e of entities) {
    if (!e.columns.some((c) => c.isPk)) {
      issues.push({ code: 'missing_pk', entity: e.name, detail: `${e.name} has no Primary Key` });
    }
    for (const c of e.columns) {
      if (!c.fkTarget) continue;
      const targetEntity = entityMap.get(c.fkTarget.entity);
      const targetCol = targetEntity?.columns.find((tc) => tc.name === c.fkTarget!.column);
      if (!targetCol || !targetCol.isPk) {
        issues.push({ code: 'fk_non_key', entity: e.name, detail: `${c.name} references non-key column` });
      } else if (targetCol.type !== c.type) {
        issues.push({
          code: 'fk_type_mismatch',
          entity: e.name,
          detail: `${e.name}.${c.name} (${c.type}) != ${targetEntity!.name}.${targetCol.name} (${targetCol.type})`,
        });
      }
    }
  }

  for (const r of relations) {
    if (r.cardinality === 'M:N') {
      issues.push({ code: 'unresolved_m_n', entity: `${r.from}-${r.to}`, detail: 'M:N requires junction table' });
    }
  }
  return issues;
}

function buildState(presetId: string, entities: ErdEntity[], relations: ErdRelation[]): ErdState {
  return { presetId, entities, relations, issues: validateErd(entities, relations) };
}

function initPreset(presetId: string): ErdState {
  if (presetId === 'fk-mismatch') {
    return buildState(
      presetId,
      [
        {
          name: 'Mahasiswa',
          columns: [
            { name: 'nim', type: 'INTEGER', isPk: true },
            { name: 'nama', type: 'VARCHAR' },
          ],
        },
        {
          name: 'KRS',
          columns: [
            { name: 'nim', type: 'VARCHAR', isPk: true, fkTarget: { entity: 'Mahasiswa', column: 'nim' } },
            { name: 'kode_mk', type: 'VARCHAR', isPk: true },
          ],
        },
      ],
      [{ id: 'r1', from: 'Mahasiswa', to: 'KRS', cardinality: '1:N' }],
    );
  }
  // Default: campus-mn (Mahasiswa M:N MataKuliah)
  return buildState(
    'campus-mn',
    [
      {
        name: 'Mahasiswa',
        columns: [
          { name: 'nim', type: 'INTEGER', isPk: true },
          { name: 'nama', type: 'VARCHAR' },
        ],
      },
      {
        name: 'MataKuliah',
        columns: [
          { name: 'kode_mk', type: 'VARCHAR', isPk: true },
          { name: 'nama_mk', type: 'VARCHAR' },
        ],
      },
    ],
    [{ id: 'r1', from: 'Mahasiswa', to: 'MataKuliah', cardinality: 'M:N' }],
  );
}

export const D06_PRESETS: PresetDef<ErdState, ErdAction>[] = [
  {
    id: 'campus-mn',
    titleKey: 'd06.preset.campusMn.title',
    descriptionKey: 'd06.preset.campusMn.desc',
    seed: 1,
    guidedSteps: [{ type: 'resolve_many_to_many' }],
  },
  { id: 'fk-mismatch', titleKey: 'd06.preset.fkMismatch.title', descriptionKey: 'd06.preset.fkMismatch.desc', seed: 2 },
];

export const d06Simulator: Simulator<ErdState, ErdAction> = {
  id: 'D06',
  version: 1,
  limits: LIMITS,
  presets: D06_PRESETS,
  init: (presetId) => initPreset(presetId),
  validate: () => [],

  apply(state, action): Step<ErdState> {
    const entities = structuredClone(state.entities);
    let relations = structuredClone(state.relations);

    if (action.type === 'resolve_many_to_many') {
      if (!entities.some((e) => e.name === 'KRS')) {
        entities.push({
          name: 'KRS',
          columns: [
            { name: 'nim', type: 'INTEGER', isPk: true, fkTarget: { entity: 'Mahasiswa', column: 'nim' } },
            { name: 'kode_mk', type: 'VARCHAR', isPk: true, fkTarget: { entity: 'MataKuliah', column: 'kode_mk' } },
            { name: 'nilai', type: 'VARCHAR' },
          ],
        });
      }
      relations = [
        { id: 'r1', from: 'Mahasiswa', to: 'KRS', cardinality: '1:N' },
        { id: 'r2', from: 'MataKuliah', to: 'KRS', cardinality: '1:N' },
      ];
      const after = buildState(state.presetId, entities, relations);
      return {
        id: '',
        index: 0,
        actionLabel: 'd06.act.resolveMn',
        before: state,
        after,
        changed: ['entities', 'relations', 'issues'],
        unchanged: [],
        explanationKey: 'd06.exp.resolveMn',
        params: { junction: 'KRS' },
        highlights: ['erd-canvas'],
        predictionPromptKey: 'd06.pred.junctionPk',
      };
    }

    if (action.type === 'fix_fk_type') {
      const ent = entities.find((e) => e.name === action.entity);
      const col = ent?.columns.find((c) => c.name === action.column);
      if (col) col.type = action.newType;
      const after = buildState(state.presetId, entities, relations);
      return {
        id: '',
        index: 0,
        actionLabel: 'd06.act.fixFk',
        before: state,
        after,
        changed: ['entities', 'issues'],
        unchanged: ['relations'],
        explanationKey: 'd06.exp.fixFk',
        params: { entity: action.entity, column: action.column, type: action.newType },
        highlights: ['erd-canvas'],
      };
    }

    // add_pk
    const ent = entities.find((e) => e.name === action.entity);
    const col = ent?.columns.find((c) => c.name === action.column);
    if (col) col.isPk = true;
    const after = buildState(state.presetId, entities, relations);
    return {
      id: '',
      index: 0,
      actionLabel: 'd06.act.addPk',
      before: state,
      after,
      changed: ['entities', 'issues'],
      unchanged: ['relations'],
      explanationKey: 'd06.exp.addPk',
      params: { entity: action.entity, column: action.column },
      highlights: ['erd-canvas'],
    };
  },

  grade(state, challengeId): GradeResult {
    if (challengeId === 'd06-ch-junction') {
      const hasKrs = state.entities.some((e) => e.name === 'KRS');
      return hasKrs && state.issues.length === 0
        ? { passed: true, feedbackKey: 'd06.grade.pass' }
        : { passed: false, feedbackKey: 'd06.grade.fail' };
    }
    if (challengeId === 'd06-ch-fix-fk') {
      return state.issues.length === 0
        ? { passed: true, feedbackKey: 'd06.grade.pass' }
        : { passed: false, feedbackKey: 'd06.grade.fail' };
    }
    return { passed: false, feedbackKey: 'd06.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    return {
      entities: state.entities.length,
      relations: state.relations.length,
      issues: state.issues.length,
    };
  },
};
