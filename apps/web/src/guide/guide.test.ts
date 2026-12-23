import { describe, expect, it } from 'vitest';
import { MODULE_CATALOG_META, type ModuleId } from '@pahamin/contracts';
import { SIMULATOR_LOADERS } from '@pahamin/modules';
import { LAB_GUIDES } from './labs';
import { PAGE_GUIDES } from './pages';

type Action = { type: string; [key: string]: unknown };
/** Plays the actions a guide recommends and returns the final state. */
async function play(id: ModuleId, actions: Action[], preset?: string) {
  const sim = await SIMULATOR_LOADERS[id]();
  let state = sim.init(preset ?? sim.presets[0]!.id, 1);
  for (const action of actions) {
    expect(sim.validate(state, action), `${id} rejects ${action.type}`).toEqual([]);
    state = sim.apply(state, action).after;
  }
  // oxlint-disable-next-line typescript/no-explicit-any -- every simulator has its own state shape
  return state as any;
}

it('has a complete guide in both languages for every lab and menu', () => {
  expect(Object.keys(LAB_GUIDES).sort()).toEqual(MODULE_CATALOG_META.map((m) => m.id).sort());
  const labs = Object.entries(LAB_GUIDES).map(([id, g]) => ({ id, texts: [g.first], fields: g.fields }));
  const pages = Object.entries(PAGE_GUIDES).map(([id, g]) => ({ id, texts: g.steps, fields: g.fields }));
  for (const { id, texts, fields } of [...labs, ...pages]) {
    expect(fields.length, id).toBeGreaterThan(id === 'about' ? -1 : 1);
    expect(new Set(fields.map((f) => f.name.en)).size, id).toBe(fields.length);
    for (const item of [...texts, ...fields.flatMap((f) => [f.name, f.fill, f.why])]) {
      expect(item.id.trim(), id).not.toBe('');
      expect(item.en.trim(), id).not.toBe('');
    }
  }
});

describe('results promised under "Try this first"', () => {
  it('algorithms', async () => {
    const swaps = async (values: number[]) =>
      (await play('A01', [{ type: 'set_algorithm', algorithm: 'bubble' }, { type: 'set_data', values }, { type: 'run_all' }]))
        .swaps;
    expect([await swaps([1, 2, 3, 4, 5]), await swaps([5, 4, 3, 2, 1])]).toEqual([0, 10]);
    for (const [algorithm, steps, totalCost] of [
      ['bfs', 2, 11],
      ['dijkstra', 4, 4],
    ] as const)
      expect((await play('A02', [{ type: 'set_algorithm', algorithm }, { type: 'run' }])).result).toMatchObject({
        steps,
        totalCost,
      });
    for (const [mode, height] of [
      ['bst', 3],
      ['avl', 2],
    ] as const) {
      const inserts = [10, 20, 30].map((value) => ({ type: 'insert', value }));
      expect((await play('A05', [{ type: 'set_mode', mode }, ...inserts])).root.height).toBe(height);
    }
    expect((await play('A06', [{ type: 'configure', fn: 'fibonacci', n: 5 }])).totalCalls).toBe(15);
  });
  it('operating systems', async () => {
    const waiting = async (algorithm: string) =>
      (await play('B01', [{ type: 'set_algorithm', algorithm }, { type: 'run' }])).result.avgWaiting;
    expect([await waiting('fcfs'), await waiting('sjf')]).toEqual([2.5, 2]);
    for (const [strategy, start] of [
      ['best-fit', 800],
      ['worst-fit', 1100],
    ] as const) {
      const { blocks } = await play('B02', [
        { type: 'set_strategy', strategy },
        { type: 'allocate', processId: 'P1', size: 212 },
      ]);
      expect(blocks.find((b: { processId: string }) => b.processId === 'P1').start).toBe(start);
    }
    expect(await play('B03', [{ type: 'request', processId: 'P2', resourceId: 'R1' }])).toMatchObject({
      hasCycle: true,
      deadlockedProcesses: ['P1', 'P2'],
    });
    for (const [frameCount, faults] of [
      [3, 9],
      [4, 10],
    ] as const)
      expect(
        (await play('B04', [{ type: 'set_config', algorithm: 'fifo', frameCount }, { type: 'run' }], 'belady-anomaly'))
          .faults,
      ).toBe(faults);
    const moved = async (algorithm: string) =>
      (await play('B06', [{ type: 'set_config', algorithm, direction: 'up' }, { type: 'run' }])).result.totalMovement;
    expect([await moved('fcfs'), await moved('sstf')]).toEqual([640, 236]);
  });
  it('networks', async () => {
    const rtt = async (mode: string) =>
      (await play('C01', [{ type: 'set_mode', mode }, { type: 'run_all' }])).totalRttAfterDns;
    expect([await rtt('first-tls13'), await rtt('first-tls12')]).toEqual([3, 4]);
    const lost = await play('C03', [{ type: 'toggle_drop_next' }, { type: 'step' }, { type: 'trigger_timeout' }]);
    expect(lost.packets.map((p: { seq: number; status: string }) => [p.seq, p.status])).toEqual([
      [100, 'dropped'],
      [100, 'retransmitted'],
    ]);
    const hosts = async (prefix: number) =>
      (await play('C05', [{ type: 'set_cidr', ip: '192.168.10.77', prefix }])).calc.usableHosts;
    expect([await hosts(24), await hosts(26)]).toEqual([254, 62]);
    expect((await play('C06', [{ type: 'ping_a_to_b' }])).lastTrace.dropAt).toBe('R1');
  });
  it('databases', async () => {
    const sql = "SELECT nama FROM mahasiswa WHERE prodi = 'IF'";
    expect((await play('D01', [{ type: 'execute', sql }])).lastResult.rows).toHaveLength(3);
    for (const [joinType, rows] of [
      ['inner', 4],
      ['left', 7],
      ['full-outer', 9],
    ] as const)
      expect((await play('D02', [{ type: 'set_join_type', joinType }, { type: 'run' }])).resultRows).toHaveLength(rows);
    for (const [stage, violations, tables] of [
      ['1nf', 3, 1],
      ['2nf', 1, 3],
      ['3nf', 0, 4],
    ] as const) {
      const state = await play('D03', [{ type: 'set_stage', stage }]);
      expect([state.violations.length, state.tables.length]).toEqual([violations, tables]);
    }
    expect(
      (await play('D04', [{ type: 'configure', mode: 'range-selectivity', selectivityPercent: 5 }])).metrics,
    ).toMatchObject({ tableScanPages: 100, indexPages: 506 });
    const dirty = await play('D05', [
      { type: 'set_isolation', isolation: 'READ_UNCOMMITTED' },
      { type: 'begin', session: 'S1' },
      { type: 'transfer_30', session: 'S1' },
      { type: 'begin', session: 'S2' },
      { type: 'read_a', session: 'S2' },
    ]);
    expect(dirty.s2.lastReadA).toBe(70);
    const erd = await play('D06', [{ type: 'resolve_many_to_many' }]);
    expect([erd.issues.length, erd.entities.at(-1).name]).toEqual([0, 'KRS']);
  });
  it('mathematics', async () => {
    const pivot = (await play('E01', [{ type: 'pivot_step' }])).current;
    expect([pivot.basis, pivot.zValue]).toEqual([['s1', 'x', 's3'], 6]);
    expect((await play('E02', [{ type: 'evaluate' }])).solution.optimalVertices).toEqual([{ x: 2, y: 2, z: 10 }]);
    for (const [learningRate, status] of [
      [0.1, 'converged'],
      [1, 'oscillating'],
      [1.1, 'diverged'],
    ] as const)
      expect(
        (await play('E03', [{ type: 'configure', fnId: 'quadratic', x0: 5, learningRate }, { type: 'run_until_stop' }]))
          .status,
      ).toBe(status);
    const best: number[] = (
      await play('E04', [{ type: 'configure', elitism: true }, { type: 'run_generations', count: 5 }])
    ).bestFitnessHistory;
    expect(best).toEqual([...best].sort((a, b) => a - b));
    expect((await play('E05', [{ type: 'solve', method: 'nearest-neighbor' }])).result.gapPercent).toBe(0.51);
    const costs = ['northwest-corner', 'least-cost', 'vogel'].map(
      async (method) => (await play('E06', [{ type: 'solve', method }])).solution.totalCost,
    );
    expect(await Promise.all(costs)).toEqual([1015, 814, 779]);
    expect((await play('E07', [{ type: 'set_matrix_a', matrix: [[1, 2], [2, 4]] }])).detComposed).toBe(0);
  });
  it('software engineering', async () => {
    for (const [id, status] of [
      [1, 200],
      [999, 404],
    ] as const)
      expect(
        (await play('F02', [{ type: 'request', method: 'GET', path: '/api/mahasiswa/' + id }])).lastExchange.status,
      ).toBe(status);
    expect((await play('F03', [{ type: 'run_pipeline' }])).productionVersion).toBe('v1');
    expect(
      (await play('F03', [{ type: 'run_pipeline' }, { type: 'fix_tests' }, { type: 'run_pipeline' }])).productionVersion,
    ).toBe('v2');
    for (const [changedFile, rebuilt] of [
      ['server.js', 2],
      ['package.json', 4],
    ] as const) {
      const { layers } = await play('F04', [{ type: 'rebuild_image', changedFile }]);
      expect(layers.filter((l: { cached: boolean }) => !l.cached)).toHaveLength(rebuilt);
    }
    const start = await play('F05', []);
    const cold = await play('F05', [
      { type: 'set_ratios', cdnHitRatio: start.cdnHitRatio, appCacheHitRatio: 0 },
    ]);
    expect([start.estimate.dbRps, cold.estimate.dbRps]).toEqual([100, 200]);
    const load = await play('F06', [{ type: 'send_requests', count: 10 }]);
    const active = load.servers.reduce((sum: number, s: { active: number }) => sum + s.active, 0);
    expect([active, load.queuedCount, load.failedTotal]).toEqual([6, 2, 2]);
    expect(
      await play('F07', [
        { type: 'get', key: 'harga' },
        { type: 'update_origin', key: 'harga', value: '120' },
        { type: 'get', key: 'harga' },
      ]),
    ).toMatchObject({ lastOutcome: 'hit_stale', lastValue: '100' });
    for (const [enabled, charges] of [
      [false, 2],
      [true, 1],
    ] as const)
      expect(
        (
          await play('F08', [
            { type: 'set_payment_mode', mode: 'timeout_after_charge' },
            { type: 'set_idempotency', enabled },
            { type: 'call_order_payment' },
          ])
        ).chargesCreated,
      ).toBe(charges);
  });
});
