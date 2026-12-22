import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';

export type NormalFormStage = 'unnormalized' | '1nf' | '2nf' | '3nf' | 'spurious';

export type NormTableView = {
  name: string;
  primaryKey: string[];
  columns: string[];
  rows: Record<string, string | number>[];
};

export type NormState = {
  presetId: string;
  stage: NormalFormStage;
  tables: NormTableView[];
  violations: string[];
  reconstructedRowCount: number;
  isLossless: boolean;
};

export type NormAction = { type: 'set_stage'; stage: NormalFormStage };

const LIMITS: InputLimits = { maxItems: 10, maxSteps: 40, maxLength: 64, reasonKey: 'd03.err.limitReason' };

function tablesForStage(stage: NormalFormStage): Omit<NormState, 'presetId'> {
  if (stage === 'unnormalized') {
    return {
      stage,
      tables: [
        {
          name: 'KRS_Raw',
          primaryKey: ['NIM'],
          columns: ['NIM', 'Nama', 'Prodi', 'Kaprodi', 'MataKuliah_List'],
          rows: [
            { NIM: 101, Nama: 'Ani', Prodi: 'IF', Kaprodi: 'Dr. Rina', MataKuliah_List: 'IF101(A), IF102(B)' },
            { NIM: 102, Nama: 'Budi', Prodi: 'IF', Kaprodi: 'Dr. Rina', MataKuliah_List: 'IF101(B)' },
            { NIM: 103, Nama: 'Citra', Prodi: 'SI', Kaprodi: 'Dr. Sari', MataKuliah_List: 'IF102(A)' },
          ],
        },
      ],
      violations: ['repeating_group'],
      reconstructedRowCount: 4,
      isLossless: true,
    };
  }
  if (stage === '1nf') {
    return {
      stage,
      tables: [
        {
          name: 'KRS_Flat',
          primaryKey: ['NIM', 'KodeMK'],
          columns: ['NIM', 'Nama', 'Prodi', 'Kaprodi', 'KodeMK', 'NamaMK', 'SKS', 'Nilai'],
          rows: [
            { NIM: 101, Nama: 'Ani', Prodi: 'IF', Kaprodi: 'Dr. Rina', KodeMK: 'IF101', NamaMK: 'Algoritma', SKS: 3, Nilai: 'A' },
            { NIM: 101, Nama: 'Ani', Prodi: 'IF', Kaprodi: 'Dr. Rina', KodeMK: 'IF102', NamaMK: 'Basis Data', SKS: 3, Nilai: 'B' },
            { NIM: 102, Nama: 'Budi', Prodi: 'IF', Kaprodi: 'Dr. Rina', KodeMK: 'IF101', NamaMK: 'Algoritma', SKS: 3, Nilai: 'B' },
            { NIM: 103, Nama: 'Citra', Prodi: 'SI', Kaprodi: 'Dr. Sari', KodeMK: 'IF102', NamaMK: 'Basis Data', SKS: 3, Nilai: 'A' },
          ],
        },
      ],
      violations: ['partial_fd_nim', 'partial_fd_kodemk', 'transitive_fd_kaprodi'],
      reconstructedRowCount: 4,
      isLossless: true,
    };
  }
  if (stage === '2nf') {
    return {
      stage,
      tables: [
        {
          name: 'Mahasiswa',
          primaryKey: ['NIM'],
          columns: ['NIM', 'Nama', 'Prodi', 'Kaprodi'],
          rows: [
            { NIM: 101, Nama: 'Ani', Prodi: 'IF', Kaprodi: 'Dr. Rina' },
            { NIM: 102, Nama: 'Budi', Prodi: 'IF', Kaprodi: 'Dr. Rina' },
            { NIM: 103, Nama: 'Citra', Prodi: 'SI', Kaprodi: 'Dr. Sari' },
          ],
        },
        {
          name: 'MataKuliah',
          primaryKey: ['KodeMK'],
          columns: ['KodeMK', 'NamaMK', 'SKS'],
          rows: [
            { KodeMK: 'IF101', NamaMK: 'Algoritma', SKS: 3 },
            { KodeMK: 'IF102', NamaMK: 'Basis Data', SKS: 3 },
          ],
        },
        {
          name: 'KRS',
          primaryKey: ['NIM', 'KodeMK'],
          columns: ['NIM', 'KodeMK', 'Nilai'],
          rows: [
            { NIM: 101, KodeMK: 'IF101', Nilai: 'A' },
            { NIM: 101, KodeMK: 'IF102', Nilai: 'B' },
            { NIM: 102, KodeMK: 'IF101', Nilai: 'B' },
            { NIM: 103, KodeMK: 'IF102', Nilai: 'A' },
          ],
        },
      ],
      violations: ['transitive_fd_kaprodi'],
      reconstructedRowCount: 4,
      isLossless: true,
    };
  }
  if (stage === 'spurious') {
    return {
      stage,
      tables: [
        {
          name: 'KRS_Bad1',
          primaryKey: ['NIM', 'Nilai'],
          columns: ['NIM', 'Nilai'],
          rows: [
            { NIM: 101, Nilai: 'A' },
            { NIM: 102, Nilai: 'A' },
          ],
        },
        {
          name: 'KRS_Bad2',
          primaryKey: ['KodeMK', 'Nilai'],
          columns: ['KodeMK', 'Nilai'],
          rows: [
            { KodeMK: 'IF101', Nilai: 'A' },
            { KodeMK: 'IF102', Nilai: 'A' },
          ],
        },
      ],
      violations: ['lossy_spurious_tuples'],
      reconstructedRowCount: 4,
      isLossless: false,
    };
  }
  // 3nf
  return {
    stage: '3nf',
    tables: [
      {
        name: 'Mahasiswa',
        primaryKey: ['NIM'],
        columns: ['NIM', 'Nama', 'Prodi'],
        rows: [
          { NIM: 101, Nama: 'Ani', Prodi: 'IF' },
          { NIM: 102, Nama: 'Budi', Prodi: 'IF' },
          { NIM: 103, Nama: 'Citra', Prodi: 'SI' },
        ],
      },
      {
        name: 'Prodi',
        primaryKey: ['Prodi'],
        columns: ['Prodi', 'Kaprodi'],
        rows: [
          { Prodi: 'IF', Kaprodi: 'Dr. Rina' },
          { Prodi: 'SI', Kaprodi: 'Dr. Sari' },
        ],
      },
      {
        name: 'MataKuliah',
        primaryKey: ['KodeMK'],
        columns: ['KodeMK', 'NamaMK', 'SKS'],
        rows: [
          { KodeMK: 'IF101', NamaMK: 'Algoritma', SKS: 3 },
          { KodeMK: 'IF102', NamaMK: 'Basis Data', SKS: 3 },
        ],
      },
      {
        name: 'KRS',
        primaryKey: ['NIM', 'KodeMK'],
        columns: ['NIM', 'KodeMK', 'Nilai'],
        rows: [
          { NIM: 101, KodeMK: 'IF101', Nilai: 'A' },
          { NIM: 101, KodeMK: 'IF102', Nilai: 'B' },
          { NIM: 102, KodeMK: 'IF101', Nilai: 'B' },
          { NIM: 103, KodeMK: 'IF102', Nilai: 'A' },
        ],
      },
    ],
    violations: [],
    reconstructedRowCount: 4,
    isLossless: true,
  };
}

export const D03_PRESETS: PresetDef<NormState, NormAction>[] = [
  {
    id: 'krs-normal-forms',
    titleKey: 'd03.preset.krsNormal.title',
    descriptionKey: 'd03.preset.krsNormal.desc',
    seed: 1,
    guidedSteps: [
      { type: 'set_stage', stage: '1nf' },
      { type: 'set_stage', stage: '2nf' },
      { type: 'set_stage', stage: '3nf' },
    ],
  },
  { id: 'spurious-join', titleKey: 'd03.preset.spurious.title', descriptionKey: 'd03.preset.spurious.desc', seed: 2 },
];

export const d03Simulator: Simulator<NormState, NormAction> = {
  id: 'D03',
  version: 1,
  limits: LIMITS,
  presets: D03_PRESETS,
  init: (presetId) => ({
    presetId,
    ...tablesForStage(presetId === 'spurious-join' ? 'spurious' : 'unnormalized'),
  }),
  validate: () => [],

  apply(state, action): Step<NormState> {
    const after: NormState = { presetId: state.presetId, ...tablesForStage(action.stage) };
    return {
      id: '',
      index: 0,
      actionLabel: 'd03.act.setStage',
      before: state,
      after,
      changed: ['stage', 'tables', 'violations'],
      unchanged: ['presetId'],
      explanationKey: `d03.exp.${action.stage}`,
      params: { tables: after.tables.length, rows: after.reconstructedRowCount },
      highlights: ['schema-tables'],
      predictionPromptKey: action.stage === '2nf' ? 'd03.pred.transitive' : undefined,
    };
  },

  grade(state, challengeId): GradeResult {
    if (challengeId === 'd03-ch-reach-3nf') {
      const ok = state.stage === '3nf' && state.violations.length === 0 && state.isLossless && state.reconstructedRowCount === 4;
      return ok ? { passed: true, feedbackKey: 'd03.grade.pass' } : { passed: false, feedbackKey: 'd03.grade.fail' };
    }
    if (challengeId === 'd03-ch-spot-spurious') {
      const ok = state.stage === 'spurious' && !state.isLossless;
      return ok ? { passed: true, feedbackKey: 'd03.grade.pass' } : { passed: false, feedbackKey: 'd03.grade.fail' };
    }
    return { passed: false, feedbackKey: 'd03.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    return {
      stage: state.stage,
      tableCount: state.tables.length,
      violations: state.violations.length,
      isLossless: state.isLossless ? 'yes' : 'no',
      reconstructedRows: state.reconstructedRowCount,
    };
  },
};
