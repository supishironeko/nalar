import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LOCALES, formatMessage, validateModuleContent } from '@pahamin/contracts';
import type { LocalizedText, ModuleContent, ModuleId, Simulator } from '@pahamin/contracts';
import { c01Simulator } from '@pahamin/modules/c01';
import { c02Simulator } from '@pahamin/modules/c02';
import { c04Simulator } from '@pahamin/modules/c04';
import { c05Simulator } from '@pahamin/modules/c05';
import { c06Simulator } from '@pahamin/modules/c06';
import { e01Simulator } from '@pahamin/modules/e01';
import { e03Simulator } from '@pahamin/modules/e03';
import { e04Simulator } from '@pahamin/modules/e04';
import { e05Simulator } from '@pahamin/modules/e05';
import { e06Simulator } from '@pahamin/modules/e06';
import { e07Simulator } from '@pahamin/modules/e07';
import { e08Simulator } from '@pahamin/modules/e08';
import { f02Simulator } from '@pahamin/modules/f02';
import { f03Simulator } from '@pahamin/modules/f03';
import { f04Simulator } from '@pahamin/modules/f04';
import { f05Simulator } from '@pahamin/modules/f05';
import { f06Simulator } from '@pahamin/modules/f06';
import { f07Simulator, formatHitRatio } from '@pahamin/modules/f07';
import { f08Simulator } from '@pahamin/modules/f08';
import { C01_CONTENT, C01_MESSAGE_KEYS, C01_MESSAGE_PARAMS } from '../src/c01.ts';
import { C02_CONTENT, C02_MESSAGE_KEYS, C02_MESSAGE_PARAMS } from '../src/c02.ts';
import { C04_CONTENT, C04_MESSAGE_KEYS, C04_MESSAGE_PARAMS } from '../src/c04.ts';
import { C05_CONTENT, C05_MESSAGE_KEYS, C05_MESSAGE_PARAMS } from '../src/c05.ts';
import { C06_CONTENT, C06_MESSAGE_KEYS, C06_MESSAGE_PARAMS } from '../src/c06.ts';
import { E01_CONTENT, E01_MESSAGE_KEYS, E01_MESSAGE_PARAMS } from '../src/e01.ts';
import { E03_CONTENT, E03_MESSAGE_KEYS, E03_MESSAGE_PARAMS } from '../src/e03.ts';
import { E04_CONTENT, E04_MESSAGE_KEYS, E04_MESSAGE_PARAMS } from '../src/e04.ts';
import { E05_CONTENT, E05_MESSAGE_KEYS, E05_MESSAGE_PARAMS } from '../src/e05.ts';
import { E06_CONTENT, E06_MESSAGE_KEYS, E06_MESSAGE_PARAMS } from '../src/e06.ts';
import { E07_CONTENT, E07_MESSAGE_KEYS, E07_MESSAGE_PARAMS } from '../src/e07.ts';
import { E08_CONTENT, E08_MESSAGE_KEYS, E08_MESSAGE_PARAMS } from '../src/e08.ts';
import { F02_CONTENT, F02_MESSAGE_KEYS, F02_MESSAGE_PARAMS } from '../src/f02.ts';
import { F03_CONTENT, F03_MESSAGE_KEYS, F03_MESSAGE_PARAMS } from '../src/f03.ts';
import { F04_CONTENT, F04_MESSAGE_KEYS, F04_MESSAGE_PARAMS } from '../src/f04.ts';
import { F05_CONTENT, F05_MESSAGE_KEYS, F05_MESSAGE_PARAMS } from '../src/f05.ts';
import { F06_CONTENT, F06_MESSAGE_KEYS, F06_MESSAGE_PARAMS } from '../src/f06.ts';
import { F07_CONTENT, F07_MESSAGE_KEYS, F07_MESSAGE_PARAMS } from '../src/f07.ts';
import { F08_CONTENT, F08_MESSAGE_KEYS, F08_MESSAGE_PARAMS } from '../src/f08.ts';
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

type WaveModule = {
  id: ModuleId;
  content: ModuleContent;
  keys: readonly string[];
  params: Partial<Record<string, readonly string[]>>;
  /** Literal message keys in the simulator source, found by scanning the file. */
  sourceKeys: string[];
  /** Challenge ids the simulator grades, found by scanning the file. */
  sourceChallenges: string[];
  presetIds: string[];
  presetKeys: string[];
  reasonKey: string;
  challenges: [string, 'concept' | 'application', string][];
  /** Runs every script and returns what was emitted plus each solved challenge's grade. */
  exercise: () => { emitted: Emission[]; solved: { challengeId: string; passed: boolean }[] };
};

/** `guided` replays the preset's guided demo steps before `actions`. */
type Script<A> = { presetId: string; actions: A[]; solves?: string; guided?: boolean };

function defineModule<S, A>(spec: {
  id: ModuleId;
  content: ModuleContent;
  keys: readonly string[];
  params: Partial<Record<string, readonly string[]>>;
  simulator: Simulator<S, A>;
  challenges: [string, 'concept' | 'application', string][];
  scripts: Script<NoInfer<A>>[];
}): WaveModule {
  const prefix = spec.id.toLowerCase();
  const source = readFileSync(new URL(`../../modules/${prefix}/src/index.ts`, import.meta.url), 'utf8');
  const literal = new RegExp(`['"\`](${prefix}\\.[A-Za-z0-9_.]+)['"\`]`, 'g');
  const sourceKeys = [...new Set([...source.matchAll(literal)].map((match) => match[1] as string))].sort();
  const graded = /challengeId === '([a-z0-9-]+)'/g;
  const sourceChallenges = [...new Set([...source.matchAll(graded)].map((match) => match[1] as string))].sort();
  const { simulator } = spec;
  return {
    id: spec.id,
    content: spec.content,
    keys: spec.keys,
    params: spec.params,
    sourceKeys,
    sourceChallenges,
    presetIds: simulator.presets.map((preset) => preset.id),
    presetKeys: simulator.presets.flatMap((preset) => [preset.titleKey, preset.descriptionKey]),
    reasonKey: simulator.limits.reasonKey,
    challenges: spec.challenges,
    exercise() {
      const emitted: Emission[] = [];
      const solved: { challengeId: string; passed: boolean }[] = [];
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
          if (script.solves === challengeId) solved.push({ challengeId, passed: result.passed });
        }
      }
      return { emitted, solved };
    },
  };
}

const WAVES45: WaveModule[] = [
  defineModule({
    id: 'C01', content: C01_CONTENT, keys: C01_MESSAGE_KEYS, params: C01_MESSAGE_PARAMS, simulator: c01Simulator,
    challenges: [['c01-ch-first-visit', 'concept', 'first-visit'], ['c01-ch-cached-zero', 'application', 'cached-visit']],
    scripts: [
      { presetId: 'first-visit', solves: 'c01-ch-first-visit', actions: [{ type: 'run_all' }] },
      { presetId: 'cached-visit', solves: 'c01-ch-cached-zero', actions: [{ type: 'run_all' }] },
      { presetId: 'first-visit', guided: true, actions: [] },
      {
        presetId: 'first-visit',
        actions: [
          { type: 'set_mode', mode: 'first-tls12' }, { type: 'step' }, { type: 'step' }, { type: 'run_all' },
          { type: 'set_mode', mode: 'cached-etag-304' }, { type: 'step' }, { type: 'run_all' },
        ],
      },
    ],
  }),
  defineModule({
    id: 'C02', content: C02_CONTENT, keys: C02_MESSAGE_KEYS, params: C02_MESSAGE_PARAMS, simulator: c02Simulator,
    challenges: [['c02-ch-encap', 'concept', 'encapsulate'], ['c02-ch-decap', 'application', 'decapsulate']],
    scripts: [
      { presetId: 'encapsulate', solves: 'c02-ch-encap', guided: true, actions: [{ type: 'step' }] },
      { presetId: 'decapsulate', solves: 'c02-ch-decap', actions: Array.from({ length: 7 }, () => ({ type: 'step' as const })) },
      {
        presetId: 'encapsulate',
        actions: [{ type: 'step' }, { type: 'set_direction', direction: 'decapsulation' }, { type: 'step' }],
      },
    ],
  }),
  defineModule({
    id: 'C04', content: C04_CONTENT, keys: C04_MESSAGE_KEYS, params: C04_MESSAGE_PARAMS, simulator: c04Simulator,
    challenges: [['c04-ch-cache-ttl', 'concept', 'ttl-and-cache'], ['c04-ch-nxdomain-timeout', 'application', 'nxdomain-vs-timeout']],
    scripts: [
      { presetId: 'ttl-and-cache', solves: 'c04-ch-cache-ttl', guided: true, actions: [] },
      {
        presetId: 'nxdomain-vs-timeout', solves: 'c04-ch-nxdomain-timeout',
        actions: [{ type: 'query', domain: 'tidakada.kampus.test' }, { type: 'query', domain: 'www.mati.test' }],
      },
      {
        presetId: 'ttl-and-cache',
        actions: [
          { type: 'query', domain: '   ' },
          { type: 'advance_time', seconds: 0 },
          { type: 'advance_time', seconds: -5 },
          { type: 'query', domain: 'api.kampus.test' },
          { type: 'query', domain: 'api.kampus.test' },
          { type: 'clear_cache' },
          { type: 'query', domain: 'api.kampus.test' },
        ],
      },
    ],
  }),
  defineModule({
    id: 'C05', content: C05_CONTENT, keys: C05_MESSAGE_KEYS, params: C05_MESSAGE_PARAMS, simulator: c05Simulator,
    challenges: [['c05-ch-special-31', 'concept', 'rfc3021-31'], ['c05-ch-subnet-26', 'application', 'class-c-24']],
    scripts: [
      { presetId: 'rfc3021-31', solves: 'c05-ch-special-31', actions: [{ type: 'set_cidr', ip: '192.0.2.14', prefix: 31 }] },
      { presetId: 'class-c-24', solves: 'c05-ch-subnet-26', actions: [{ type: 'set_cidr', ip: '192.0.2.130', prefix: 26 }] },
      { presetId: 'class-c-24', guided: true, actions: [] },
      {
        presetId: 'host-32',
        actions: [
          { type: 'set_cidr', ip: '999.1.1.1', prefix: 24 },
          { type: 'set_cidr', ip: '192.0.2.1', prefix: 33 },
          { type: 'set_cidr', ip: '192.0.2.1', prefix: 32 },
          { type: 'set_cidr', ip: '0.0.0.0', prefix: 0 },
        ],
      },
    ],
  }),
  defineModule({
    id: 'C06', content: C06_CONTENT, keys: C06_MESSAGE_KEYS, params: C06_MESSAGE_PARAMS, simulator: c06Simulator,
    challenges: [['c06-ch-asymmetric-reply', 'concept', 'one-way-route'], ['c06-ch-fix-routing', 'application', 'missing-routes']],
    scripts: [
      {
        presetId: 'one-way-route', solves: 'c06-ch-asymmetric-reply',
        actions: [
          { type: 'ping_a_to_b' },
          { type: 'add_route', router: 'R2', destination: '198.51.100.0', prefix: 24, nextHop: '192.0.2.1' },
          { type: 'ping_a_to_b' },
        ],
      },
      { presetId: 'missing-routes', solves: 'c06-ch-fix-routing', guided: true, actions: [] },
      {
        presetId: 'missing-routes',
        actions: [
          { type: 'add_route', router: 'R1', destination: 'bukan-ip', prefix: 24, nextHop: '192.0.2.2' },
          { type: 'add_route', router: 'R1', destination: '203.0.113.0', prefix: 40, nextHop: '192.0.2.2' },
          { type: 'add_route', router: 'R1', destination: '203.0.113.0', prefix: 24, nextHop: 'salah' },
          { type: 'add_route', router: 'R1', destination: '203.0.113.0', prefix: 24, nextHop: '192.0.2.2' },
          { type: 'remove_route', router: 'R1', destination: '203.0.113.0', prefix: 24 },
          { type: 'ping_a_to_b' },
        ],
      },
    ],
  }),
  defineModule({
    id: 'E01', content: E01_CONTENT, keys: E01_MESSAGE_KEYS, params: E01_MESSAGE_PARAMS, simulator: e01Simulator,
    challenges: [['e01-ch-optimum', 'concept', 'oracle-standard'], ['e01-ch-degenerate', 'application', 'degenerate']],
    scripts: [
      { presetId: 'oracle-standard', solves: 'e01-ch-optimum', guided: true, actions: [] },
      { presetId: 'degenerate', solves: 'e01-ch-degenerate', actions: [{ type: 'solve_all' }] },
      { presetId: 'unbounded', actions: [{ type: 'pivot_step' }, { type: 'solve_all' }] },
      {
        presetId: 'needs-phase1',
        actions: [
          { type: 'pivot_step' },
          { type: 'solve_all' },
          { type: 'load_problem', c: [3, 2], a: [[1, 1]], b: [2], hasGeConstraint: true },
          { type: 'load_problem', c: [3, 2], a: [[1, 1]], b: [-2] },
          { type: 'load_problem', c: [3, 2], a: [[1, 0], [0, 1]], b: [4, 3] },
          { type: 'solve_all' },
        ],
      },
    ],
  }),
  defineModule({
    id: 'E03', content: E03_CONTENT, keys: E03_MESSAGE_KEYS, params: E03_MESSAGE_PARAMS, simulator: e03Simulator,
    challenges: [['e03-ch-converge', 'concept', 'convex-converge'], ['e03-ch-fix-divergence', 'application', 'diverge-lr']],
    scripts: [
      { presetId: 'convex-converge', solves: 'e03-ch-converge', guided: true, actions: [] },
      {
        presetId: 'diverge-lr', solves: 'e03-ch-fix-divergence',
        actions: [{ type: 'run_until_stop' }, { type: 'configure', learningRate: 0.25 }, { type: 'run_until_stop' }],
      },
      {
        presetId: 'overshoot-lr',
        actions: [
          { type: 'configure', learningRate: 0 },
          { type: 'configure', learningRate: 6 },
          { type: 'configure', x0: 1000 },
          { type: 'step' }, { type: 'step' }, { type: 'run_until_stop' },
          { type: 'configure', fnId: 'quartic', x0: 2, learningRate: 0.01 },
          { type: 'step' },
        ],
      },
    ],
  }),
  defineModule({
    id: 'E04', content: E04_CONTENT, keys: E04_MESSAGE_KEYS, params: E04_MESSAGE_PARAMS, simulator: e04Simulator,
    challenges: [['e04-ch-zero-mutation', 'concept', 'zero-mutation'], ['e04-ch-evolve', 'application', 'onemax-seeded']],
    scripts: [
      { presetId: 'zero-mutation', solves: 'e04-ch-zero-mutation', actions: [{ type: 'next_generation' }] },
      { presetId: 'onemax-seeded', solves: 'e04-ch-evolve', guided: true, actions: [] },
      {
        presetId: 'onemax-seeded',
        actions: [
          { type: 'configure', mutationRate: 2 },
          { type: 'configure', crossoverRate: -1 },
          { type: 'configure', mutationRate: 0.05, crossoverRate: 0.6, elitism: false },
          { type: 'run_generations', count: 3 },
        ],
      },
    ],
  }),
  defineModule({
    id: 'E05', content: E05_CONTENT, keys: E05_MESSAGE_KEYS, params: E05_MESSAGE_PARAMS, simulator: e05Simulator,
    challenges: [['e05-ch-compare-gap', 'concept', 'five-cities-oracle'], ['e05-ch-improve-2opt', 'application', 'five-cities-oracle']],
    scripts: [
      { presetId: 'five-cities-oracle', solves: 'e05-ch-compare-gap', actions: [{ type: 'solve', method: 'nearest-neighbor' }] },
      { presetId: 'five-cities-oracle', solves: 'e05-ch-improve-2opt', guided: true, actions: [] },
      {
        presetId: 'square-four',
        actions: [
          { type: 'solve', method: 'nearest-neighbor' },
          { type: 'add_city', x: Number.NaN, y: 1 },
          ...Array.from({ length: 5 }, (_, i) => ({ type: 'add_city' as const, x: i + 10, y: 2 * i })),
          { type: 'add_city', x: 50, y: 50 },
          { type: 'solve', method: 'exact' },
          { type: 'solve', method: 'two-opt' },
          { type: 'solve' },
        ],
      },
    ],
  }),
  defineModule({
    id: 'E06', content: E06_CONTENT, keys: E06_MESSAGE_KEYS, params: E06_MESSAGE_PARAMS, simulator: e06Simulator,
    challenges: [['e06-ch-vam', 'concept', 'balanced-oracle'], ['e06-ch-dummy', 'application', 'unbalanced-dummy']],
    scripts: [
      { presetId: 'balanced-oracle', solves: 'e06-ch-vam', guided: true, actions: [] },
      { presetId: 'unbalanced-dummy', solves: 'e06-ch-dummy', actions: [{ type: 'solve', method: 'northwest-corner' }] },
      {
        presetId: 'balanced-oracle',
        actions: [
          { type: 'set_supply', index: 9, value: 10 },
          { type: 'set_supply', index: 0, value: 0 },
          { type: 'set_supply', index: 0, value: 2.5 },
          { type: 'set_supply', index: 0, value: 30 },
          { type: 'solve', method: 'least-cost' },
          { type: 'solve' },
        ],
      },
    ],
  }),
  defineModule({
    id: 'E07', content: E07_CONTENT, keys: E07_MESSAGE_KEYS, params: E07_MESSAGE_PARAMS, simulator: e07Simulator,
    challenges: [['e07-ch-non-commutative', 'concept', 'rotate-vs-scale'], ['e07-ch-singular', 'application', 'identity']],
    scripts: [
      { presetId: 'rotate-vs-scale', solves: 'e07-ch-non-commutative', guided: true, actions: [] },
      { presetId: 'identity', solves: 'e07-ch-singular', actions: [{ type: 'set_matrix_a', matrix: [[1, 2], [2, 4]] }] },
      {
        presetId: 'singular-collapse',
        actions: [
          { type: 'check_dim_multiply', rowsA: 2, colsA: 3, rowsB: 2, colsB: 2 },
          { type: 'check_dim_multiply', rowsA: 2, colsA: 2, rowsB: 2, colsB: 3 },
          { type: 'set_matrix_a', matrix: [[0, -1], [1, 0]] },
          { type: 'set_matrix_a', matrix: [[-1, 0], [0, 1]] },
          { type: 'set_order', order: 'AB' },
          { type: 'set_order', order: 'BA' },
        ],
      },
    ],
  }),
  defineModule({
    id: 'E08', content: E08_CONTENT, keys: E08_MESSAGE_KEYS, params: E08_MESSAGE_PARAMS, simulator: e08Simulator,
    challenges: [['e08-ch-sample-law', 'concept', 'fair-coin'], ['e08-ch-conditional', 'application', 'conditional-dice']],
    scripts: [
      { presetId: 'fair-coin', solves: 'e08-ch-sample-law', guided: true, actions: [] },
      { presetId: 'conditional-dice', solves: 'e08-ch-conditional', actions: [{ type: 'sample', count: 20 }] },
      {
        presetId: 'two-dice-sum',
        actions: [
          { type: 'sample', count: 0 },
          { type: 'sample', count: 2.5 },
          { type: 'sample', count: 300 },
          { type: 'sample', count: 201 },
          { type: 'set_experiment', experiment: 'coin' },
          { type: 'set_experiment', experiment: 'conditional-dice' },
          { type: 'sample', count: 5 },
        ],
      },
    ],
  }),
  defineModule({
    id: 'F02', content: F02_CONTENT, keys: F02_MESSAGE_KEYS, params: F02_MESSAGE_PARAMS, simulator: f02Simulator,
    challenges: [['f02-ch-put-vs-patch', 'concept', 'crud-students'], ['f02-ch-create-delete', 'application', 'crud-students']],
    scripts: [
      { presetId: 'crud-students', solves: 'f02-ch-put-vs-patch', guided: true, actions: [] },
      {
        presetId: 'crud-students', solves: 'f02-ch-create-delete',
        actions: [
          { type: 'request', method: 'POST', path: '/api/mahasiswa', body: { nama: 'Eka', prodi: 'IF', angkatan: 2025 } },
          { type: 'request', method: 'DELETE', path: '/api/mahasiswa/2' },
        ],
      },
      { presetId: 'server-errors', actions: [{ type: 'request', method: 'GET', path: '/api/mahasiswa/1' }] },
      {
        presetId: 'crud-students',
        actions: [
          { type: 'set_service_mode', mode: 'bug_500' },
          { type: 'request', method: 'GET', path: '/api/mahasiswa/1' },
          { type: 'set_service_mode', mode: 'healthy' },
          { type: 'request', method: 'GET', path: '/api/mahasiswa/99' },
          { type: 'request', method: 'POST', path: '/api/mahasiswa', body: { nama: 'Eka' }, contentType: 'text/plain' },
          { type: 'request', method: 'PUT', path: '/api/mahasiswa', body: { nama: 'Eka' } },
          { type: 'request', method: 'POST', path: '/api/mahasiswa', body: { prodi: 'IF' } },
          { type: 'request', method: 'PUT', path: '/api/mahasiswa/1', body: { nama: 'Ani S', prodi: 'IF', angkatan: 2024 } },
          { type: 'request', method: 'PATCH', path: '/api/mahasiswa/1', body: { prodi: null }, contentType: 'application/merge-patch+json' },
          { type: 'request', method: 'GET', path: '/api/mahasiswa' },
          { type: 'request', method: 'DELETE', path: '/api/mahasiswa/1' },
          { type: 'request', method: 'DELETE', path: '/api/mahasiswa/1' },
          { type: 'request', method: 'GET', path: '/api/dosen' },
        ],
      },
    ],
  }),
  defineModule({
    id: 'F03', content: F03_CONTENT, keys: F03_MESSAGE_KEYS, params: F03_MESSAGE_PARAMS, simulator: f03Simulator,
    challenges: [['f03-ch-gate-and-fix', 'concept', 'failing-test'], ['f03-ch-rollback', 'application', 'rollback-ready']],
    scripts: [
      { presetId: 'failing-test', solves: 'f03-ch-gate-and-fix', guided: true, actions: [] },
      {
        presetId: 'rollback-ready', solves: 'f03-ch-rollback',
        actions: [{ type: 'run_pipeline', commitLabel: 'feat: tombol simpan' }, { type: 'rollback', targetVersion: 'v1' }],
      },
      {
        presetId: 'rollback-ready',
        actions: [
          { type: 'rollback', targetVersion: 'v7' },
          { type: 'set_approval', granted: false },
          { type: 'run_pipeline' },
          { type: 'set_approval', granted: true },
          { type: 'run_pipeline' },
          { type: 'rollback', targetVersion: 'v2' },
        ],
      },
    ],
  }),
  defineModule({
    id: 'F04', content: F04_CONTENT, keys: F04_MESSAGE_KEYS, params: F04_MESSAGE_PARAMS, simulator: f04Simulator,
    challenges: [['f04-ch-volume-survives', 'concept', 'volume-persistence'], ['f04-ch-layer-cache', 'application', 'layer-cache']],
    scripts: [
      { presetId: 'volume-persistence', solves: 'f04-ch-volume-survives', guided: true, actions: [] },
      { presetId: 'layer-cache', solves: 'f04-ch-layer-cache', actions: [{ type: 'rebuild_image', changedFile: 'server.js' }] },
      {
        presetId: 'layer-cache',
        actions: [
          { type: 'rebuild_image', changedFile: 'package.json' },
          { type: 'run_container', id: 'c1', withVolume: false },
          { type: 'write_files', containerId: 'c1' },
          { type: 'stop_container', id: 'c1' },
          { type: 'start_container', id: 'c1' },
          { type: 'remove_container', id: 'c1' },
          { type: 'stop_container', id: 'c1' },
          { type: 'start_container', id: 'c9' },
          { type: 'write_files', containerId: 'c9' },
          { type: 'remove_container', id: 'c9' },
        ],
      },
    ],
  }),
  defineModule({
    id: 'F05', content: F05_CONTENT, keys: F05_MESSAGE_KEYS, params: F05_MESSAGE_PARAMS, simulator: f05Simulator,
    challenges: [['f05-ch-db-outage', 'concept', 'three-tier-cloud'], ['f05-ch-reduce-db-load', 'application', 'cdn-offload']],
    scripts: [
      { presetId: 'three-tier-cloud', solves: 'f05-ch-db-outage', guided: true, actions: [] },
      { presetId: 'cdn-offload', solves: 'f05-ch-reduce-db-load', actions: [{ type: 'set_ratios', cdnHitRatio: 0.9, appCacheHitRatio: 0.5 }] },
      {
        presetId: 'cdn-offload',
        actions: [
          { type: 'set_ratios', cdnHitRatio: 1.5, appCacheHitRatio: 0.5 },
          { type: 'set_ratios', cdnHitRatio: 0.8, appCacheHitRatio: -0.1 },
          { type: 'toggle_node', node: 'cdn' },
          { type: 'toggle_node', node: 'cdn' },
          { type: 'toggle_node', node: 'lb' },
          { type: 'toggle_node', node: 'cache' },
          { type: 'toggle_node', node: 'db' },
        ],
      },
    ],
  }),
  defineModule({
    id: 'F06', content: F06_CONTENT, keys: F06_MESSAGE_KEYS, params: F06_MESSAGE_PARAMS, simulator: f06Simulator,
    challenges: [['f06-ch-conservation', 'concept', 'capacity-conservation'], ['f06-ch-unhealthy-skip', 'application', 'capacity-conservation']],
    scripts: [
      { presetId: 'capacity-conservation', solves: 'f06-ch-conservation', guided: true, actions: [] },
      {
        presetId: 'capacity-conservation', solves: 'f06-ch-unhealthy-skip',
        actions: [{ type: 'toggle_health', serverId: 'S2' }, { type: 'send_requests', count: 4 }],
      },
      { presetId: 'weighted-servers', actions: [{ type: 'send_requests', count: 8 }, { type: 'tick_complete' }] },
      {
        presetId: 'capacity-conservation',
        actions: [
          { type: 'send_requests', count: 0 },
          { type: 'send_requests', count: 21 },
          { type: 'set_strategy', strategy: 'least-connections' },
          { type: 'send_requests', count: 3 },
          { type: 'set_strategy', strategy: 'weighted-smooth' },
          { type: 'toggle_health', serverId: 'S1' },
          { type: 'toggle_health', serverId: 'S2' },
          { type: 'toggle_health', serverId: 'S3' },
          { type: 'send_requests', count: 2 },
          { type: 'toggle_health', serverId: 'S1' },
          { type: 'tick_complete' },
        ],
      },
    ],
  }),
  defineModule({
    id: 'F07', content: F07_CONTENT, keys: F07_MESSAGE_KEYS, params: F07_MESSAGE_PARAMS, simulator: f07Simulator,
    challenges: [['f07-ch-stale-invalidate', 'concept', 'stale-invalidation'], ['f07-ch-lru-ratio', 'application', 'lru-eviction']],
    scripts: [
      { presetId: 'stale-invalidation', solves: 'f07-ch-stale-invalidate', guided: true, actions: [] },
      {
        presetId: 'lru-eviction', solves: 'f07-ch-lru-ratio',
        actions: ['A', 'B', 'A', 'C', 'B'].map((key) => ({ type: 'get' as const, key })),
      },
      {
        presetId: 'stale-invalidation',
        actions: [
          { type: 'configure', capacity: 0, defaultTtl: 60 },
          { type: 'configure', capacity: 11, defaultTtl: 60 },
          { type: 'configure', capacity: 3, defaultTtl: -1 },
          { type: 'advance_time', seconds: 0 },
          { type: 'configure', capacity: 2, defaultTtl: 60 },
          { type: 'get', key: 'harga' },
          { type: 'advance_time', seconds: 59 },
          { type: 'get', key: 'harga' },
          { type: 'advance_time', seconds: 1 },
          { type: 'get', key: 'harga' },
        ],
      },
    ],
  }),
  defineModule({
    id: 'F08', content: F08_CONTENT, keys: F08_MESSAGE_KEYS, params: F08_MESSAGE_PARAMS, simulator: f08Simulator,
    challenges: [['f08-ch-breaker-open', 'concept', 'circuit-breaker'], ['f08-ch-idempotency', 'application', 'duplicate-charge-bug']],
    scripts: [
      {
        presetId: 'circuit-breaker', solves: 'f08-ch-breaker-open',
        actions: Array.from({ length: 6 }, () => ({ type: 'call_order_payment' as const })),
      },
      {
        presetId: 'duplicate-charge-bug', solves: 'f08-ch-idempotency',
        actions: [{ type: 'set_idempotency', enabled: true }, { type: 'call_order_payment', idempotencyKey: 'k1' }],
      },
      { presetId: 'idempotent-retry', guided: true, actions: [{ type: 'call_order_payment', idempotencyKey: 'k1' }] },
      { presetId: 'duplicate-charge-bug', actions: [{ type: 'call_order_payment' }, { type: 'set_idempotency', enabled: false }] },
      {
        presetId: 'circuit-breaker',
        actions: [
          { type: 'call_catalog' },
          ...Array.from({ length: 5 }, () => ({ type: 'call_order_payment' as const })),
          { type: 'call_order_payment' },
          { type: 'advance_time', seconds: 10 },
          { type: 'advance_time', seconds: 20 },
          { type: 'call_order_payment' },
          { type: 'advance_time', seconds: 30 },
          { type: 'set_payment_mode', mode: 'healthy' },
          { type: 'call_order_payment', idempotencyKey: 'k9' },
          { type: 'call_order_payment', idempotencyKey: 'k9' },
          { type: 'set_payment_mode', mode: 'timeout_after_charge' },
        ],
      },
    ],
  }),
];

describe.each(WAVES45)('$id content', ({ id, content, keys, params, sourceKeys, sourceChallenges, presetIds, presetKeys, reasonKey, challenges, exercise }) => {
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
    expect(content.sources.length).toBeGreaterThanOrEqual(1);
    for (const source of content.sources) {
      expect(source.url).toMatch(/^https:\/\//);
      expect(source.accessedOn, source.id).toBe('2026-12-22');
    }
  });

  it('uses exactly the challenge ids the simulator grades', () => {
    expect(content.challenges.map((c) => c.id).sort()).toEqual(sourceChallenges);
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
      expect(question.options).toHaveLength(4);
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

describe('content across modules (Waves 4 and 5 against the earlier waves)', () => {
  const earlier = [F01_CONTENT, A01_CONTENT, A03_CONTENT, B01_CONTENT, C03_CONTENT, D02_CONTENT, E02_CONTENT];
  const all = [...earlier, ...WAVES45.map((module) => module.content)];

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

  it('never reuses quiz option feedback or explanations between modules', () => {
    for (const locale of LOCALES) {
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

  it('covers all nineteen Wave 4 and Wave 5 modules', () => {
    expect(WAVES45.map((module) => module.id)).toEqual([
      'C01', 'C02', 'C04', 'C05', 'C06', 'E01', 'E03', 'E04', 'E05', 'E06', 'E07', 'E08',
      'F02', 'F03', 'F04', 'F05', 'F06', 'F07', 'F08',
    ]);
  });
});

/** Oracle spot checks: the literal values below come from docs/CURRICULUM_ORACLE.md and the stated model limits. */
describe('oracle values and model limits quoted in the Wave 4 and Wave 5 content', () => {
  const textOf = (content: ModuleContent) => JSON.stringify(content);

  it('C05 states the /31 (RFC 3021) and /32 special cases', () => {
    const text = textOf(C05_CONTENT);
    expect(text).toContain('RFC 3021');
    expect(text).toContain('/32');
    expect(text).toContain('192.0.2.128');
    expect(text).toContain('192.0.2.191');
  });

  it('E01 refuses phase I problems and names degeneracy', () => {
    const text = textOf(E01_CONTENT).toLowerCase();
    expect(text).toContain('phase i');
    expect(text).toContain('degenera');
  });

  it('E05 and E06 quote the probed heuristic and optimum values', () => {
    expect(textOf(E05_CONTENT)).toContain('14.5765');
    const e06 = textOf(E06_CONTENT);
    for (const cost of ['1015', '779']) expect(e06).toContain(cost);
  });

  it('E07 and E08 quote ORC-E07 and ORC-E08', () => {
    const e07 = textOf(E07_CONTENT);
    expect(e07).toContain('(0, 2)');
    expect(e07).toContain('(0, 1)');
    const e08 = textOf(E08_CONTENT);
    for (const value of ['1/6', '11/36', '3/6']) expect(e08).toContain(value);
  });

  it('F05 labels every number as an estimate, not telemetry', () => {
    const text = textOf(F05_CONTENT);
    expect(text).toContain('estimated_from_assumptions');
    expect(text.toLowerCase()).toContain('telemetry');
  });

  it('F06 checks conservation with the ORC-F06 table', () => {
    expect(textOf(F06_CONTENT)).toContain('0 + 2 + 6 + 2 = 10');
  });

  it('F07 shows "—" for zero requests, and the simulator agrees', () => {
    expect(formatHitRatio(0, 0)).toBe('—');
    expect(formatHitRatio(1, 4)).toBe('20%');
    for (const locale of LOCALES) {
      expect(F07_CONTENT.example[locale], locale).toContain('"—"');
      expect(F07_CONTENT.example[locale], locale).toContain('20%');
    }
  });

  it('F08 keeps fallback apart from success and calls Idempotency-Key a draft', () => {
    const text = textOf(F08_CONTENT);
    expect(text).toContain('fallback_degraded');
    expect(text).toContain('not an RFC');
    expect(text).toContain('-09');
  });
});
