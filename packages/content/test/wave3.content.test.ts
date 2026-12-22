import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LOCALES, formatMessage, validateModuleContent } from '@pahamin/contracts';
import type { LocalizedText, ModuleContent, ModuleId, Simulator } from '@pahamin/contracts';
import { a02Simulator } from '@pahamin/modules/a02';
import { a04Simulator } from '@pahamin/modules/a04';
import { a05Simulator } from '@pahamin/modules/a05';
import { a06Simulator } from '@pahamin/modules/a06';
import { a07Simulator } from '@pahamin/modules/a07';
import { b02Simulator } from '@pahamin/modules/b02';
import { b03Simulator } from '@pahamin/modules/b03';
import { b04Simulator } from '@pahamin/modules/b04';
import { b05Simulator } from '@pahamin/modules/b05';
import { b06Simulator } from '@pahamin/modules/b06';
import { d01Simulator } from '@pahamin/modules/d01';
import { d03Simulator } from '@pahamin/modules/d03';
import { d04Simulator } from '@pahamin/modules/d04';
import { d05Simulator } from '@pahamin/modules/d05';
import { d06Simulator } from '@pahamin/modules/d06';
import { A02_CONTENT, A02_MESSAGE_KEYS, A02_MESSAGE_PARAMS } from '../src/a02.ts';
import { A04_CONTENT, A04_MESSAGE_KEYS, A04_MESSAGE_PARAMS } from '../src/a04.ts';
import { A05_CONTENT, A05_MESSAGE_KEYS, A05_MESSAGE_PARAMS } from '../src/a05.ts';
import { A06_CONTENT, A06_MESSAGE_KEYS, A06_MESSAGE_PARAMS } from '../src/a06.ts';
import { A07_CONTENT, A07_MESSAGE_KEYS, A07_MESSAGE_PARAMS } from '../src/a07.ts';
import { B02_CONTENT, B02_MESSAGE_KEYS, B02_MESSAGE_PARAMS } from '../src/b02.ts';
import { B03_CONTENT, B03_MESSAGE_KEYS, B03_MESSAGE_PARAMS } from '../src/b03.ts';
import { B04_CONTENT, B04_MESSAGE_KEYS, B04_MESSAGE_PARAMS } from '../src/b04.ts';
import { B05_CONTENT, B05_MESSAGE_KEYS, B05_MESSAGE_PARAMS } from '../src/b05.ts';
import { B06_CONTENT, B06_MESSAGE_KEYS, B06_MESSAGE_PARAMS } from '../src/b06.ts';
import { D01_CONTENT, D01_MESSAGE_KEYS, D01_MESSAGE_PARAMS } from '../src/d01.ts';
import { D03_CONTENT, D03_MESSAGE_KEYS, D03_MESSAGE_PARAMS } from '../src/d03.ts';
import { D04_CONTENT, D04_MESSAGE_KEYS, D04_MESSAGE_PARAMS } from '../src/d04.ts';
import { D05_CONTENT, D05_MESSAGE_KEYS, D05_MESSAGE_PARAMS } from '../src/d05.ts';
import { D06_CONTENT, D06_MESSAGE_KEYS, D06_MESSAGE_PARAMS } from '../src/d06.ts';
import { F01_CONTENT } from '../src/f01.ts';
import { A01_CONTENT } from '../src/a01.ts';
import { A03_CONTENT } from '../src/a03.ts';
import { B01_CONTENT } from '../src/b01.ts';
import { C03_CONTENT } from '../src/c03.ts';
import { D02_CONTENT } from '../src/d02.ts';
import { E02_CONTENT } from '../src/e02.ts';

const PLACEHOLDER = /\{([a-zA-Z][a-zA-Z0-9_]*)\}/g;
const placeholdersOf = (text: string) => [...new Set([...text.matchAll(PLACEHOLDER)].map((match) => match[1]))].sort();

/** Everything the simulator emitted while the scripts ran, with the params each step carried. */
type Emission = { key: string; params: string[]; where: string };

type Wave3Module = {
  id: ModuleId;
  content: ModuleContent;
  keys: readonly string[];
  params: Partial<Record<string, readonly string[]>>;
  /** Literal message keys in the simulator source, found by scanning the file. */
  sourceKeys: string[];
  presetIds: string[];
  presetKeys: string[];
  reasonKey: string;
  challenges: [string, 'concept' | 'application', string][];
  /** Runs every script and returns what was emitted plus each solved challenge's grade. */
  exercise: () => { emitted: Emission[]; solved: { challengeId: string; passed: boolean; feedbackKey: string }[] };
};

/** `guided` replays the preset's guided demo steps before `actions`. */
type Script<A> = { presetId: string; actions: A[]; solves?: string; guided?: boolean };

function defineModule<S, A>(spec: {
  id: ModuleId;
  dir: string;
  content: ModuleContent;
  keys: readonly string[];
  params: Partial<Record<string, readonly string[]>>;
  simulator: Simulator<S, A>;
  challenges: [string, 'concept' | 'application', string][];
  scripts: Script<NoInfer<A>>[];
}): Wave3Module {
  const prefix = spec.id.toLowerCase();
  const source = readFileSync(new URL(`../../modules/${spec.dir}/src/index.ts`, import.meta.url), 'utf8');
  const literal = new RegExp(`['"\`](${prefix}\\.[A-Za-z0-9_.]+)['"\`]`, 'g');
  const sourceKeys = [...new Set([...source.matchAll(literal)].map((match) => match[1] as string))].sort();
  const { simulator } = spec;
  return {
    id: spec.id,
    content: spec.content,
    keys: spec.keys,
    params: spec.params,
    sourceKeys,
    presetIds: simulator.presets.map((preset) => preset.id),
    presetKeys: simulator.presets.flatMap((preset) => [preset.titleKey, preset.descriptionKey]),
    reasonKey: simulator.limits.reasonKey,
    challenges: spec.challenges,
    exercise() {
      const emitted: Emission[] = [];
      const solved: { challengeId: string; passed: boolean; feedbackKey: string }[] = [];
      for (const script of spec.scripts) {
        const preset = simulator.presets.find((p) => p.id === script.presetId);
        let state = simulator.init(script.presetId, preset?.seed ?? 1);
        const actions = [...(script.guided === true ? (preset?.guidedSteps ?? []) : []), ...script.actions];
        actions.forEach((action, index) => {
          const where = `${script.presetId}#${index}`;
          const errors = simulator.validate(state, action);
          for (const key of errors) emitted.push({ key, params: [], where });
          if (errors.length > 0) return;
          const step = simulator.apply(state, action);
          const params = Object.keys(step.params);
          emitted.push({ key: step.actionLabel, params: [], where });
          emitted.push({ key: step.explanationKey, params, where });
          if (step.predictionPromptKey !== undefined) emitted.push({ key: step.predictionPromptKey, params: [], where });
          state = step.after;
        });
        for (const [challengeId] of spec.challenges) {
          const result = simulator.grade(state, challengeId);
          emitted.push({ key: result.feedbackKey, params: Object.keys(result.params ?? {}), where: `${script.presetId}:grade` });
          if (script.solves === challengeId) solved.push({ challengeId, passed: result.passed, feedbackKey: result.feedbackKey });
        }
      }
      return { emitted, solved };
    },
  };
}

const WAVE3: Wave3Module[] = [
  defineModule({
    id: 'A02', dir: 'a02', content: A02_CONTENT, keys: A02_MESSAGE_KEYS, params: A02_MESSAGE_PARAMS, simulator: a02Simulator,
    challenges: [['a02-ch-optimal-cost', 'concept', 'weighted-oracle'], ['a02-ch-dead-end', 'application', 'dead-end']],
    scripts: [
      {
        presetId: 'weighted-oracle', solves: 'a02-ch-optimal-cost',
        actions: [
          { type: 'set_weight', r: 0, c: 1, weight: -5 },
          { type: 'toggle_wall', r: 0, c: 0 },
          { type: 'toggle_wall', r: 2, c: 2 },
          { type: 'toggle_wall', r: 2, c: 2 },
          { type: 'set_weight', r: 2, c: 2, weight: 1 },
          { type: 'set_algorithm', algorithm: 'a-star', heuristicWeight: 1 },
          { type: 'run' },
        ],
      },
      { presetId: 'dead-end', solves: 'a02-ch-dead-end', actions: [{ type: 'set_algorithm', algorithm: 'dfs' }, { type: 'run' }] },
      { presetId: 'weighted-oracle', guided: true, actions: [{ type: 'set_algorithm', algorithm: 'a-star', heuristicWeight: 3 }, { type: 'run' }] },
    ],
  }),
  defineModule({
    id: 'A04', dir: 'a04', content: A04_CONTENT, keys: A04_MESSAGE_KEYS, params: A04_MESSAGE_PARAMS, simulator: a04Simulator,
    challenges: [['a04-ch-insert-middle', 'concept', 'three-nodes'], ['a04-ch-single-delete', 'application', 'single-node']],
    scripts: [
      { presetId: 'three-nodes', solves: 'a04-ch-insert-middle', actions: [{ type: 'insert_after', targetValue: 20, value: 25 }] },
      { presetId: 'single-node', solves: 'a04-ch-single-delete', actions: [{ type: 'delete_tail' }, { type: 'delete_head' }] },
      { presetId: 'three-nodes', guided: true, actions: [{ type: 'traverse' }] },
      {
        presetId: 'doubly-list',
        actions: [
          { type: 'insert_head', value: 1 },
          { type: 'insert_tail', value: 99 },
          { type: 'delete_value', value: 99 },
          { type: 'delete_value', value: 12345 },
          { type: 'insert_after', targetValue: 12345, value: 5 },
          ...Array.from({ length: 12 }, (_, i) => ({ type: 'insert_tail' as const, value: 200 + i })),
        ],
      },
    ],
  }),
  defineModule({
    id: 'A05', dir: 'a05', content: A05_CONTENT, keys: A05_MESSAGE_KEYS, params: A05_MESSAGE_PARAMS, simulator: a05Simulator,
    challenges: [['a05-ch-avl-ll', 'concept', 'avl-empty'], ['a05-ch-delete-two-children', 'application', 'bst-balanced']],
    scripts: [
      { presetId: 'avl-empty', solves: 'a05-ch-avl-ll', guided: true, actions: [{ type: 'traverse', kind: 'preorder' }] },
      { presetId: 'bst-balanced', solves: 'a05-ch-delete-two-children', actions: [{ type: 'delete', value: 50 }, { type: 'traverse', kind: 'inorder' }] },
      {
        presetId: 'avl-empty',
        actions: [
          { type: 'insert', value: 10 }, { type: 'insert', value: 20 }, { type: 'insert', value: 30 },
          { type: 'insert', value: 50 }, { type: 'insert', value: 40 },
          { type: 'insert', value: 5 }, { type: 'insert', value: 8 },
          { type: 'insert', value: 1.5 }, { type: 'insert', value: 10 }, { type: 'delete', value: 999 },
          { type: 'traverse', kind: 'postorder' }, { type: 'traverse', kind: 'levelorder' },
        ],
      },
      {
        presetId: 'bst-skewed',
        actions: [
          { type: 'set_mode', mode: 'binary-tree' }, { type: 'set_mode', mode: 'bst' },
          ...Array.from({ length: 32 }, (_, i) => ({ type: 'insert' as const, value: i + 100 })),
        ],
      },
    ],
  }),
  defineModule({
    id: 'A06', dir: 'a06', content: A06_CONTENT, keys: A06_MESSAGE_KEYS, params: A06_MESSAGE_PARAMS, simulator: a06Simulator,
    challenges: [['a06-ch-fib-calls', 'concept', 'fibonacci-5'], ['a06-ch-fact-zero', 'application', 'factorial-0']],
    scripts: [
      { presetId: 'fibonacci-5', solves: 'a06-ch-fib-calls', actions: [{ type: 'run_all' }] },
      { presetId: 'factorial-0', solves: 'a06-ch-fact-zero', actions: [{ type: 'step' }, { type: 'run_all' }] },
      {
        presetId: 'factorial-4', guided: true,
        actions: [
          { type: 'configure', fn: 'factorial', n: -1 },
          { type: 'configure', fn: 'factorial', n: 11 },
          { type: 'configure', fn: 'fibonacci', n: 8 },
          { type: 'configure', fn: 'fibonacci', n: 3 },
          { type: 'run_all' },
        ],
      },
    ],
  }),
  defineModule({
    id: 'A07', dir: 'a07', content: A07_CONTENT, keys: A07_MESSAGE_KEYS, params: A07_MESSAGE_PARAMS, simulator: a07Simulator,
    challenges: [['a07-ch-crossover', 'concept', 'crossover-100'], ['a07-ch-binary-1000', 'application', 'compare-growth']],
    scripts: [
      { presetId: 'crossover-100', solves: 'a07-ch-crossover', actions: [{ type: 'set_n', n: 100 }] },
      { presetId: 'compare-growth', solves: 'a07-ch-binary-1000', guided: true, actions: [] },
      {
        presetId: 'edge-zero',
        actions: [
          { type: 'set_n', n: -1 }, { type: 'set_n', n: 10_001 },
          { type: 'toggle_op', op: 'nested-loop' }, { type: 'toggle_op', op: 'binary-search' },
          { type: 'set_n', n: 5000 },
        ],
      },
    ],
  }),
  defineModule({
    id: 'B02', dir: 'b02', content: B02_CONTENT, keys: B02_MESSAGE_KEYS, params: B02_MESSAGE_PARAMS, simulator: b02Simulator,
    challenges: [['b02-ch-best-fit', 'concept', 'oracle-holes'], ['b02-ch-coalesce', 'application', 'coalesce-demo']],
    scripts: [
      {
        presetId: 'oracle-holes', solves: 'b02-ch-best-fit',
        actions: [
          { type: 'set_strategy', strategy: 'best-fit' },
          { type: 'allocate', processId: 'P1', size: 212 },
          { type: 'allocate', processId: 'P2', size: 417 },
          { type: 'allocate', processId: 'P3', size: 112 },
          { type: 'allocate', processId: 'P4', size: 426 },
        ],
      },
      {
        presetId: 'coalesce-demo', solves: 'b02-ch-coalesce',
        actions: [
          { type: 'free', processId: 'B' },
          { type: 'free', processId: 'C' },
          { type: 'allocate', processId: 'X', size: 500 },
        ],
      },
      {
        presetId: 'oracle-holes', guided: true,
        actions: [
          { type: 'allocate', processId: 'Q', size: 0 },
          { type: 'allocate', processId: ' ', size: 10 },
          { type: 'allocate', processId: 'P1', size: 10 },
          { type: 'free', processId: 'NOPE' },
          { type: 'set_strategy', strategy: 'worst-fit' },
          { type: 'allocate', processId: 'W', size: 50 },
          { type: 'free', processId: 'W' },
        ],
      },
    ],
  }),
  defineModule({
    id: 'B03', dir: 'b03', content: B03_CONTENT, keys: B03_MESSAGE_KEYS, params: B03_MESSAGE_PARAMS, simulator: b03Simulator,
    challenges: [['b03-ch-trigger-deadlock', 'concept', 'single-instance'], ['b03-ch-break-deadlock', 'application', 'single-instance']],
    scripts: [
      { presetId: 'single-instance', solves: 'b03-ch-trigger-deadlock', guided: true, actions: [] },
      {
        presetId: 'single-instance', solves: 'b03-ch-break-deadlock', guided: true,
        actions: [{ type: 'release', processId: 'P2', resourceId: 'R2' }],
      },
      {
        presetId: 'multi-instance-cycle',
        actions: [
          { type: 'request', processId: 'P9', resourceId: 'R1' },
          { type: 'release', processId: 'P1', resourceId: 'R2' },
          { type: 'release', processId: 'P3', resourceId: 'R1' },
          { type: 'request', processId: 'P3', resourceId: 'R1' },
        ],
      },
    ],
  }),
  defineModule({
    id: 'B04', dir: 'b04', content: B04_CONTENT, keys: B04_MESSAGE_KEYS, params: B04_MESSAGE_PARAMS, simulator: b04Simulator,
    challenges: [['b04-ch-belady', 'concept', 'belady-anomaly'], ['b04-ch-optimal', 'application', 'classic-20']],
    scripts: [
      {
        presetId: 'belady-anomaly', solves: 'b04-ch-belady',
        actions: [{ type: 'run' }, { type: 'set_config', algorithm: 'fifo', frameCount: 4 }, { type: 'run' }],
      },
      {
        presetId: 'classic-20', solves: 'b04-ch-optimal',
        actions: [{ type: 'set_config', algorithm: 'optimal', frameCount: 3 }, { type: 'run' }],
      },
      {
        presetId: 'classic-20', guided: true,
        actions: [
          { type: 'set_config', algorithm: 'fifo', frameCount: 0 },
          { type: 'set_config', algorithm: 'fifo', frameCount: 9 },
          { type: 'set_config', algorithm: 'fifo', frameCount: 3, references: [] },
        ],
      },
    ],
  }),
  defineModule({
    id: 'B05', dir: 'b05', content: B05_CONTENT, keys: B05_MESSAGE_KEYS, params: B05_MESSAGE_PARAMS, simulator: b05Simulator,
    challenges: [['b05-ch-io-resume', 'concept', 'waiting-io'], ['b05-ch-full-cycle', 'application', 'new-process']],
    scripts: [
      {
        presetId: 'waiting-io', solves: 'b05-ch-io-resume',
        actions: [{ type: 'trigger', event: 'dispatch' }, { type: 'trigger', event: 'io_complete' }, { type: 'trigger', event: 'dispatch' }],
      },
      { presetId: 'new-process', solves: 'b05-ch-full-cycle', guided: true, actions: [{ type: 'trigger', event: 'admit' }] },
      {
        presetId: 'new-process',
        actions: [
          { type: 'trigger', event: 'admit' }, { type: 'trigger', event: 'dispatch' },
          { type: 'trigger', event: 'interrupt' }, { type: 'trigger', event: 'dispatch' },
          { type: 'trigger', event: 'exit' },
        ],
      },
    ],
  }),
  defineModule({
    id: 'B06', dir: 'b06', content: B06_CONTENT, keys: B06_MESSAGE_KEYS, params: B06_MESSAGE_PARAMS, simulator: b06Simulator,
    challenges: [['b06-ch-cscan-jump', 'concept', 'cscan-up'], ['b06-ch-reduce-seek', 'application', 'oracle-hdd']],
    scripts: [
      { presetId: 'cscan-up', solves: 'b06-ch-cscan-jump', actions: [{ type: 'run' }] },
      { presetId: 'oracle-hdd', solves: 'b06-ch-reduce-seek', guided: true, actions: [] },
      {
        presetId: 'oracle-hdd',
        actions: [
          { type: 'set_config', algorithm: 'scan', direction: 'down', headStart: -1 },
          { type: 'set_config', algorithm: 'scan', direction: 'down', headStart: 53 },
          { type: 'run' },
          { type: 'set_config', algorithm: 'c-scan', direction: 'up' },
          { type: 'run' },
        ],
      },
    ],
  }),
  defineModule({
    id: 'D01', dir: 'd01', content: D01_CONTENT, keys: D01_MESSAGE_KEYS, params: D01_MESSAGE_PARAMS, simulator: d01Simulator,
    challenges: [['d01-ch-group-by', 'concept', 'campus-seed'], ['d01-ch-update-row', 'application', 'campus-seed']],
    scripts: [
      { presetId: 'campus-seed', solves: 'd01-ch-group-by', guided: true, actions: [] },
      {
        presetId: 'campus-seed', solves: 'd01-ch-update-row',
        actions: [{ type: 'execute', sql: "UPDATE mahasiswa SET prodi = 'TI' WHERE nim = 105" }],
      },
      {
        presetId: 'null-aggregate',
        actions: [
          { type: 'execute', sql: 'SELECT COUNT(*), COUNT(nilai), AVG(nilai) FROM krs' },
          { type: 'execute', sql: '   ' },
          { type: 'execute', sql: `SELECT * FROM krs WHERE ${'nilai = 1 AND '.repeat(40)}nilai = 1` },
          { type: 'execute', sql: 'PRAGMA table_info(krs)' },
          { type: 'execute', sql: 'SELECT * FROM dosen' },
          { type: 'execute', sql: 'SELEKT nama FROM mahasiswa' },
          { type: 'execute', sql: 'SELECT * FROM krs WHERE nilai IS NULL' },
          { type: 'execute', sql: "INSERT INTO mahasiswa (nim, nama, prodi, angkatan) VALUES (106, 'Fajar', 'SI', 2025)" },
          { type: 'execute', sql: 'DELETE FROM krs WHERE nilai IS NULL' },
          ...Array.from({ length: 46 }, (_, i) => ({ type: 'execute' as const, sql: `INSERT INTO krs (nim, kode_mk, nilai) VALUES (${200 + i}, 'IF101', 80)` })),
        ],
      },
    ],
  }),
  defineModule({
    id: 'D03', dir: 'd03', content: D03_CONTENT, keys: D03_MESSAGE_KEYS, params: D03_MESSAGE_PARAMS, simulator: d03Simulator,
    challenges: [['d03-ch-spot-spurious', 'concept', 'spurious-join'], ['d03-ch-reach-3nf', 'application', 'krs-normal-forms']],
    scripts: [
      { presetId: 'spurious-join', solves: 'd03-ch-spot-spurious', actions: [{ type: 'set_stage', stage: 'spurious' }] },
      { presetId: 'krs-normal-forms', solves: 'd03-ch-reach-3nf', guided: true, actions: [] },
      { presetId: 'krs-normal-forms', actions: [{ type: 'set_stage', stage: 'unnormalized' }] },
    ],
  }),
  defineModule({
    id: 'D04', dir: 'd04', content: D04_CONTENT, keys: D04_MESSAGE_KEYS, params: D04_MESSAGE_PARAMS, simulator: d04Simulator,
    challenges: [['d04-ch-scan-beats-index', 'concept', 'equality-vs-range'], ['d04-ch-write-cost', 'application', 'insert-overhead']],
    scripts: [
      { presetId: 'equality-vs-range', solves: 'd04-ch-scan-beats-index', guided: true, actions: [] },
      { presetId: 'insert-overhead', solves: 'd04-ch-write-cost', actions: [{ type: 'configure', mode: 'insert-write', indexCount: 3 }] },
      {
        presetId: 'insert-overhead',
        actions: [
          { type: 'configure', mode: 'range-selectivity', selectivityPercent: 0 },
          { type: 'configure', mode: 'insert-write', indexCount: 11 },
          { type: 'configure', mode: 'insert-write', indexCount: 0 },
          { type: 'configure', mode: 'equality-unique' },
        ],
      },
    ],
  }),
  defineModule({
    id: 'D05', dir: 'd05', content: D05_CONTENT, keys: D05_MESSAGE_KEYS, params: D05_MESSAGE_PARAMS, simulator: d05Simulator,
    challenges: [['d05-ch-rollback', 'concept', 'rollback-and-isolation'], ['d05-ch-commit-balance', 'application', 'rollback-and-isolation']],
    scripts: [
      { presetId: 'rollback-and-isolation', solves: 'd05-ch-rollback', guided: true, actions: [] },
      {
        presetId: 'rollback-and-isolation', solves: 'd05-ch-commit-balance',
        actions: [{ type: 'begin', session: 'S1' }, { type: 'transfer_30', session: 'S1' }, { type: 'commit', session: 'S1' }],
      },
      {
        presetId: 'dirty-read-demo',
        actions: [
          { type: 'transfer_30', session: 'S2' },
          { type: 'commit', session: 'S2' },
          { type: 'rollback', session: 'S2' },
          { type: 'begin', session: 'S1' },
          { type: 'transfer_30', session: 'S1' },
          { type: 'read_a', session: 'S2' },
          { type: 'set_isolation', isolation: 'REPEATABLE_READ' },
          { type: 'rollback', session: 'S1' },
        ],
      },
    ],
  }),
  defineModule({
    id: 'D06', dir: 'd06', content: D06_CONTENT, keys: D06_MESSAGE_KEYS, params: D06_MESSAGE_PARAMS, simulator: d06Simulator,
    challenges: [['d06-ch-junction', 'concept', 'campus-mn'], ['d06-ch-fix-fk', 'application', 'fk-mismatch']],
    scripts: [
      { presetId: 'campus-mn', solves: 'd06-ch-junction', guided: true, actions: [] },
      {
        presetId: 'fk-mismatch', solves: 'd06-ch-fix-fk',
        actions: [{ type: 'fix_fk_type', entity: 'KRS', column: 'nim', newType: 'INTEGER' }, { type: 'add_pk', entity: 'KRS', column: 'kode_mk' }],
      },
    ],
  }),
];

describe.each(WAVE3)('$id content', ({ id, content, keys, params, sourceKeys, presetIds, presetKeys, reasonKey, challenges, exercise }) => {
  it('passes the contract content gate with zero issues', () => {
    expect(validateModuleContent(content)).toEqual([]);
  });

  it('has the required shape: demo first, challenges, quiz, limits, sources', () => {
    expect(content.moduleId).toBe(id);
    expect(content.contentVersion).toBe(1);
    expect(content.lessons[0]?.id).toBe('demo');
    expect(content.lessons.length).toBeGreaterThanOrEqual(3);
    expect(content.objectives.length).toBeGreaterThanOrEqual(2);
    expect(content.challenges.map((c) => [c.id, c.kind, c.presetId])).toEqual(challenges);
    for (const challenge of content.challenges) expect(challenge.hints.length, challenge.id).toBeGreaterThanOrEqual(3);
    expect(content.challenges.find((c) => c.kind === 'concept')?.prediction).toBeDefined();
    expect(content.quiz.length).toBeGreaterThanOrEqual(3);
    expect(content.modelLimits.length).toBeGreaterThanOrEqual(3);
    expect(content.commonMistakes.length).toBeGreaterThanOrEqual(3);
    expect(content.glossary.length).toBeGreaterThanOrEqual(3);
    expect(content.analogy.limits.id.length).toBeGreaterThan(80);
    expect(content.pseudocode?.length ?? 0).toBeGreaterThan(0);
    expect(content.sources.some((source) => source.accessedOn === '2026-12-22')).toBe(true);
    for (const source of content.sources) expect(source.url).toMatch(/^https:\/\//);
  });

  it('points lessons and challenges only at presets the simulator defines', () => {
    const lessonPresets = content.lessons.flatMap((lesson) => (lesson.presetId === undefined ? [] : [lesson.presetId]));
    expect(lessonPresets.filter((preset) => !presetIds.includes(preset))).toEqual([]);
    for (const challenge of content.challenges) expect(presetIds).toContain(challenge.presetId);
  });

  it('names every preset with the simulator’s own title and description keys', () => {
    const prefix = id.toLowerCase();
    for (const key of [...presetKeys, reasonKey]) expect(keys, key).toContain(key);
    for (const key of presetKeys) expect(key.startsWith(`${prefix}.preset.`), key).toBe(true);
  });

  it('declares every literal key found in the simulator source', () => {
    expect(sourceKeys.filter((key) => !keys.includes(key))).toEqual([]);
  });

  it('resolves every key the simulator emits while running, with the params it receives', () => {
    const { emitted } = exercise();
    const missing = emitted.filter(({ key }) => !keys.includes(key)).map(({ key, where }) => `${key} @ ${where}`);
    expect([...new Set(missing)]).toEqual([]);
    for (const { key, params: given, where } of emitted) {
      const text = content.messages[key] as LocalizedText;
      for (const locale of LOCALES) {
        const unknown = placeholdersOf(text[locale]).filter((name) => !given.includes(name as string));
        expect(unknown, `${key}.${locale} @ ${where}`).toEqual([]);
      }
    }
  });

  it('declares only keys that the simulator can actually emit', () => {
    const { emitted } = exercise();
    const reachable = new Set([...sourceKeys, ...emitted.map((e) => e.key), ...presetKeys, reasonKey]);
    expect(keys.filter((key) => !reachable.has(key))).toEqual([]);
  });

  it('pairs each challenge with a preset from which it can be solved', () => {
    const { solved } = exercise();
    expect(solved.map((s) => s.challengeId).sort()).toEqual(challenges.map(([challengeId]) => challengeId).sort());
    for (const result of solved) expect(result.passed, result.challengeId).toBe(true);
  });

  it('resolves every message in both locales and nothing extra', () => {
    const missing = keys.flatMap((key) =>
      LOCALES.filter((locale) => (content.messages[key]?.[locale] ?? '').trim() === '').map((l) => `${key}.${l}`),
    );
    expect(missing).toEqual([]);
    expect(Object.keys(content.messages).sort()).toEqual([...keys].sort());
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('uses the same documented placeholders in id and en', () => {
    for (const key of keys) {
      const text = content.messages[key] as LocalizedText;
      const expected = [...new Set(params[key] ?? [])].sort();
      expect(placeholdersOf(text.id), `${key}.id`).toEqual(expected);
      expect(placeholdersOf(text.en), `${key}.en`).toEqual(expected);
    }
  });

  it('formats every parameterised message without leaving placeholders', () => {
    for (const [key, names] of Object.entries(params)) {
      const values = Object.fromEntries((names ?? []).map((name) => [name, 7]));
      for (const locale of LOCALES) {
        expect(formatMessage(content.messages[key] as LocalizedText, locale, values), `${key}.${locale}`).not.toMatch(PLACEHOLDER);
      }
    }
  });

  it('keeps quiz prompts and options distinct and the key on a real option', () => {
    for (const locale of LOCALES) {
      const prompts = content.quiz.map((q) => q.prompt[locale]);
      expect(new Set(prompts).size, locale).toBe(prompts.length);
    }
    for (const question of content.quiz) {
      for (const locale of LOCALES) {
        const texts = question.options.map((option) => option.text[locale]);
        expect(new Set(texts).size, `${question.id}.${locale}`).toBe(4);
      }
      expect(question.options.map((o) => o.id)).toContain(question.correctOptionId);
    }
  });

  it('has no message key whose preset slug disagrees with the simulator', () => {
    const prefix = id.toLowerCase();
    const presetSlugs = new Set(presetKeys.map((key) => key.split('.')[2]));
    const declared = keys.filter((key) => key.startsWith(`${prefix}.preset.`)).map((key) => key.split('.')[2]);
    expect(declared.filter((slug) => !presetSlugs.has(slug))).toEqual([]);
  });
});

describe('content across modules (Wave 3 against everything already written)', () => {
  const earlier = [F01_CONTENT, A01_CONTENT, A03_CONTENT, B01_CONTENT, C03_CONTENT, D02_CONTENT, E02_CONTENT];
  const all = [...earlier, ...WAVE3.map((module) => module.content)];

  const duplicatesOf = (pick: (content: ModuleContent) => string[]) => {
    const seen = new Map<string, string>();
    const duplicates: string[] = [];
    for (const content of all) {
      for (const text of pick(content)) {
        const owner = seen.get(text);
        if (owner !== undefined && owner !== content.moduleId) duplicates.push(`${owner}/${content.moduleId}: ${text}`);
        seen.set(text, content.moduleId);
      }
    }
    return duplicates;
  };

  it('never reuses a quiz prompt, in either locale', () => {
    for (const locale of LOCALES) {
      const prompts = all.flatMap((content) => content.quiz.map((q) => q.prompt[locale]));
      expect(new Set(prompts).size, locale).toBe(prompts.length);
    }
  });

  it('never reuses quiz option text, feedback or explanations between modules', () => {
    for (const locale of LOCALES) {
      expect(duplicatesOf((c) => c.quiz.flatMap((q) => q.options.map((o) => o.text[locale])))).toEqual([]);
      expect(duplicatesOf((c) => c.quiz.flatMap((q) => q.options.map((o) => o.feedback[locale])))).toEqual([]);
      expect(duplicatesOf((c) => c.quiz.map((q) => q.explanation[locale]))).toEqual([]);
    }
  });

  it('never reuses challenge ids or quiz ids between modules', () => {
    const challengeIds = all.flatMap((c) => c.challenges.map((ch) => ch.id));
    const quizIds = all.flatMap((c) => c.quiz.map((q) => q.id));
    expect(new Set(challengeIds).size).toBe(challengeIds.length);
    expect(new Set(quizIds).size).toBe(quizIds.length);
  });

  it('covers all fifteen Wave 3 modules', () => {
    expect(WAVE3.map((module) => module.id)).toEqual([
      'A02', 'A04', 'A05', 'A06', 'A07', 'B02', 'B03', 'B04', 'B05', 'B06', 'D01', 'D03', 'D04', 'D05', 'D06',
    ]);
  });
});

/** Oracle spot checks: the literal values below come from docs/CURRICULUM_ORACLE.md, not from any engine. */
describe('oracle values quoted in the Wave 3 content', () => {
  const textOf = (content: ModuleContent) => JSON.stringify(content);

  it('A02 quotes ORC-A02 steps and costs', () => {
    const text = textOf(A02_CONTENT);
    expect(text).toContain('S→(1,0)→(1,1)→(1,2)→G'); // Dijkstra path
    expect(text).toContain('10 + 1 = 11'); // BFS cost
    expect(A02_CONTENT.quiz.find((q) => q.id === 'a02-q1-bfs-cost')?.correctOptionId).toBe('a'); // 2 steps, cost 11
  });

  it('A04-A07 quote the oracle lists, traversals, call counts and step counts', () => {
    expect(textOf(A04_CONTENT)).toContain('10 → 20 → 25 → 30');
    expect(textOf(A05_CONTENT)).toContain('preorder [20, 10, 30]');
    expect(textOf(A06_CONTENT)).toContain('15');
    expect(textOf(A07_CONTENT)).toContain('1000');
  });

  it('B02-B06 quote the oracle memory, deadlock, page-fault and seek numbers', () => {
    expect(textOf(B02_CONTENT)).toContain('959');
    expect(textOf(B03_CONTENT)).toContain('Work = (1, 1)'); // standard detection: P1 still holds one R1
    const b04 = textOf(B04_CONTENT);
    for (const faults of ['15', '12', '9 faults', '10 faults']) expect(b04).toContain(faults);
    const b06 = textOf(B06_CONTENT);
    for (const total of ['640', '236', '331', '183', '382']) expect(b06).toContain(total);
  });

  it('D01-D06 quote the oracle aggregates, page costs and balances', () => {
    expect(textOf(D01_CONTENT)).toContain('81.6667');
    expect(textOf(D01_CONTENT)).toContain('245 / 3');
    expect(textOf(D03_CONTENT)).toContain('Prodi(Prodi, Kaprodi)');
    expect(textOf(D04_CONTENT)).toContain('1 + 30 + 3,000 = 3,031');
    expect(textOf(D05_CONTENT)).toContain('A = 70, B = 80');
    expect(textOf(D06_CONTENT)).toContain('PRIMARY KEY (nim, kode_mk)');
  });

  it('the simulators reproduce the oracle values the content quotes', () => {
    const run = <S, A>(sim: Simulator<S, A>, presetId: string, actions: A[]) => {
      let state = sim.init(presetId, 1);
      for (const action of actions) state = sim.apply(state, action).after;
      return sim.summarizeState(state);
    };
    const d01 = d01Simulator.apply(d01Simulator.init('null-aggregate', 2), { type: 'execute', sql: 'SELECT COUNT(*), COUNT(nilai), AVG(nilai) FROM krs' }).after;
    expect(Object.values(d01.lastResult?.rows[0] ?? {})).toEqual([4, 3, 81.6667]);
    const d04 = d04Simulator.apply(d04Simulator.init('equality-vs-range', 1), { type: 'configure', mode: 'range-selectivity', selectivityPercent: 30 }).after;
    expect([d04.metrics.indexPages, d04.metrics.tableScanPages]).toEqual([3031, 100]);
    expect(run(d05Simulator, 'rollback-and-isolation', [
      { type: 'begin', session: 'S1' }, { type: 'transfer_30', session: 'S1' }, { type: 'commit', session: 'S1' },
    ])).toMatchObject({ committedA: 70, committedB: 80 });
  });
});
