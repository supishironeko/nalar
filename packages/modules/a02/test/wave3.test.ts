import { describe, expect, it } from 'vitest';
import { createSimulationSession } from '@pahamin/engine';
import { a02Simulator } from '../src/index.ts';
import { a04Simulator } from '../../a04/src/index.ts';
import { a05Simulator, traverseTree } from '../../a05/src/index.ts';
import { a06Simulator } from '../../a06/src/index.ts';
import { a07Simulator, countOperations } from '../../a07/src/index.ts';
import { b02Simulator, memoryTotals } from '../../b02/src/index.ts';
import { b03Simulator } from '../../b03/src/index.ts';
import { b04Simulator, simulatePageReplacement } from '../../b04/src/index.ts';
import { b05Simulator } from '../../b05/src/index.ts';
import { b06Simulator, computeDiskSchedule } from '../../b06/src/index.ts';
import { d01Simulator } from '../../d01/src/index.ts';
import { d03Simulator } from '../../d03/src/index.ts';
import { d04Simulator } from '../../d04/src/index.ts';
import { d05Simulator } from '../../d05/src/index.ts';
import { d06Simulator } from '../../d06/src/index.ts';

describe('Wave 3 Domain A oracles (A02, A04-A07)', () => {
  it('ORC-A02: separates steps vs cost, A* admissible == Dijkstra == 4, inadmissible == 11, dead-end', () => {
    const s = createSimulationSession(a02Simulator, 'weighted-oracle', 1);
    s.dispatch({ type: 'set_algorithm', algorithm: 'bfs' });
    s.dispatch({ type: 'run' });
    expect(s.getSnapshot().state.result?.steps).toBe(2);
    expect(s.getSnapshot().state.result?.totalCost).toBe(11);

    s.dispatch({ type: 'set_algorithm', algorithm: 'dijkstra' });
    s.dispatch({ type: 'run' });
    expect(s.getSnapshot().state.result?.totalCost).toBe(4);
    expect(s.grade('a02-ch-optimal-cost').passed).toBe(true);

    s.dispatch({ type: 'set_algorithm', algorithm: 'a-star', heuristicWeight: 1 });
    s.dispatch({ type: 'run' });
    expect(s.getSnapshot().state.result?.totalCost).toBe(4);

    s.dispatch({ type: 'set_algorithm', algorithm: 'a-star', heuristicWeight: 10 });
    s.dispatch({ type: 'run' });
    expect(s.getSnapshot().state.result?.totalCost).toBe(11);

    expect(s.dispatch({ type: 'set_weight', r: 0, c: 1, weight: -5 }).ok).toBe(false);

    const dead = createSimulationSession(a02Simulator, 'dead-end', 2);
    dead.dispatch({ type: 'run' });
    expect(dead.getSnapshot().state.result?.found).toBe(false);
    expect(dead.grade('a02-ch-dead-end').passed).toBe(true);
  });

  it('ORC-A04: linked list delete head/tail/single and insert after', () => {
    const s = createSimulationSession(a04Simulator, 'three-nodes', 1);
    s.dispatch({ type: 'insert_after', targetValue: 20, value: 25 });
    expect(s.grade('a04-ch-insert-middle').passed).toBe(true);
    s.dispatch({ type: 'delete_head' });
    s.dispatch({ type: 'delete_tail' });
    expect(s.getSnapshot().state.nodes.map((n) => n.value)).toEqual([20, 25]);

    const single = createSimulationSession(a04Simulator, 'single-node', 2);
    single.dispatch({ type: 'delete_head' });
    expect(single.grade('a04-ch-single-delete').passed).toBe(true);
    expect(single.dispatch({ type: 'delete_head' }).ok).toBe(false);
  });

  it('ORC-A05: AVL LL/RR/LR/RL rotations all produce root 20, 1..7 produces root 4, BST delete successor gives 60', () => {
    for (const seq of [
      [30, 20, 10],
      [10, 20, 30],
      [30, 10, 20],
      [10, 30, 20],
    ]) {
      const s = createSimulationSession(a05Simulator, 'avl-empty', 1);
      for (const v of seq) s.dispatch({ type: 'insert', value: v });
      expect(s.getSnapshot().state.root?.value).toBe(20);
      expect(traverseTree(s.getSnapshot().state.root, 'preorder')).toEqual([20, 10, 30]);
      // Duplicate rejected
      expect(s.dispatch({ type: 'insert', value: 20 }).ok).toBe(false);
    }

    const s7 = createSimulationSession(a05Simulator, 'avl-empty', 1);
    for (let i = 1; i <= 7; i += 1) s7.dispatch({ type: 'insert', value: i });
    expect(s7.getSnapshot().state.root?.value).toBe(4);
    expect(traverseTree(s7.getSnapshot().state.root, 'preorder')).toEqual([4, 2, 1, 3, 6, 5, 7]);

    const bst = createSimulationSession(a05Simulator, 'bst-balanced', 2);
    bst.dispatch({ type: 'delete', value: 50 });
    expect(bst.grade('a05-ch-delete-two-children').passed).toBe(true);
  });

  it('ORC-A06 & ORC-A07: factorial(0)=1, fib(5)=15 calls, depth guard, Big O exact counts', () => {
    const f0 = createSimulationSession(a06Simulator, 'factorial-0', 3);
    f0.dispatch({ type: 'run_all' });
    expect(f0.grade('a06-ch-fact-zero').passed).toBe(true);
    expect(f0.dispatch({ type: 'configure', fn: 'factorial', n: 50 }).ok).toBe(false);

    const fib = createSimulationSession(a06Simulator, 'fibonacci-5', 2);
    fib.dispatch({ type: 'run_all' });
    expect(fib.grade('a06-ch-fib-calls').passed).toBe(true);

    expect(countOperations('single-loop', 0)).toBe(0);
    expect(countOperations('nested-loop', 10)).toBe(100);
    expect(countOperations('triangle-loop', 10)).toBe(45);
    expect(countOperations('binary-search', 1000)).toBe(10);
    const bigO = createSimulationSession(a07Simulator, 'compare-growth', 1);
    bigO.dispatch({ type: 'set_n', n: 1000 });
    expect(bigO.grade('a07-ch-binary-1000').passed).toBe(true);
  });
});

describe('Wave 3 Domain B oracles (B02-B06)', () => {
  it('ORC-B02: First Fit fails 426 with 959 free, Best Fit succeeds all 4, coalescing merges blocks', () => {
    const ff = createSimulationSession(b02Simulator, 'oracle-holes', 1);
    ff.dispatch({ type: 'allocate', processId: 'P1', size: 212 });
    ff.dispatch({ type: 'allocate', processId: 'P2', size: 417 });
    ff.dispatch({ type: 'allocate', processId: 'P3', size: 112 });
    ff.dispatch({ type: 'allocate', processId: 'P4', size: 426 });
    expect(ff.getSnapshot().state.lastResult).toBe('failed_fragmentation');
    expect(ff.getSnapshot().state.failedDespiteFreeSpace).toBe(true);
    expect(memoryTotals(ff.getSnapshot().state).free).toBe(959);
    expect(memoryTotals(ff.getSnapshot().state).used + memoryTotals(ff.getSnapshot().state).free).toBe(1700);

    const bf = createSimulationSession(b02Simulator, 'oracle-holes', 1);
    bf.dispatch({ type: 'set_strategy', strategy: 'best-fit' });
    bf.dispatch({ type: 'allocate', processId: 'P1', size: 212 });
    bf.dispatch({ type: 'allocate', processId: 'P2', size: 417 });
    bf.dispatch({ type: 'allocate', processId: 'P3', size: 112 });
    bf.dispatch({ type: 'allocate', processId: 'P4', size: 426 });
    expect(bf.grade('b02-ch-best-fit').passed).toBe(true);

    const coal = createSimulationSession(b02Simulator, 'coalesce-demo', 2);
    coal.dispatch({ type: 'free', processId: 'B' });
    coal.dispatch({ type: 'free', processId: 'C' });
    coal.dispatch({ type: 'allocate', processId: 'D', size: 500 });
    expect(coal.grade('b02-ch-coalesce').passed).toBe(true);
  });

  it('ORC-B03, B04, B05, B06: deadlock multi-instance cycle != deadlock, Belady 9->10, FSM illegal reject, Disk 640/236/183/382', () => {
    const dl1 = createSimulationSession(b03Simulator, 'single-instance', 1);
    dl1.dispatch({ type: 'request', processId: 'P2', resourceId: 'R1' });
    expect(dl1.grade('b03-ch-trigger-deadlock').passed).toBe(true);

    const dlMulti = createSimulationSession(b03Simulator, 'multi-instance-cycle', 2);
    expect(dlMulti.getSnapshot().state.hasCycle).toBe(true);
    expect(dlMulti.getSnapshot().state.isDeadlocked).toBe(false);

    const s1 = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1];
    expect(simulatePageReplacement(s1, 3, 'fifo').faults).toBe(15);
    expect(simulatePageReplacement(s1, 3, 'lru').faults).toBe(12);
    expect(simulatePageReplacement(s1, 3, 'optimal').faults).toBe(9);
    const s2 = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];
    expect(simulatePageReplacement(s2, 3, 'fifo').faults).toBe(9);
    expect(simulatePageReplacement(s2, 4, 'fifo').faults).toBe(10);
    const pr = createSimulationSession(b04Simulator, 'belady-anomaly', 2);
    pr.dispatch({ type: 'set_config', algorithm: 'fifo', frameCount: 4 });
    pr.dispatch({ type: 'run' });
    expect(pr.grade('b04-ch-belady').passed).toBe(true);

    const fsm = createSimulationSession(b05Simulator, 'waiting-io', 2);
    expect(fsm.dispatch({ type: 'trigger', event: 'dispatch' }).ok).toBe(false);
    fsm.dispatch({ type: 'trigger', event: 'io_complete' });
    expect(fsm.getSnapshot().state.currentState).toBe('Ready');
    fsm.dispatch({ type: 'trigger', event: 'dispatch' });
    expect(fsm.grade('b05-ch-io-resume').passed).toBe(true);

    const q = [98, 183, 37, 122, 14, 124, 65, 67];
    expect(computeDiskSchedule(q, 53, 199, 'fcfs', 'down').totalMovement).toBe(640);
    expect(computeDiskSchedule(q, 53, 199, 'sstf', 'down').totalMovement).toBe(236);
    expect(computeDiskSchedule(q, 53, 199, 'scan', 'down').totalMovement).toBe(236);
    expect(computeDiskSchedule(q, 53, 199, 'scan', 'up').totalMovement).toBe(331);
    const cscan = computeDiskSchedule(q, 53, 199, 'c-scan', 'up');
    expect(cscan.serviceMovementWithoutWrap).toBe(183);
    expect(cscan.totalMovement).toBe(382);
    const dsk = createSimulationSession(b06Simulator, 'cscan-up', 2);
    dsk.dispatch({ type: 'run' });
    expect(dsk.grade('b06-ch-cscan-jump').passed).toBe(true);
  });
});

describe('Wave 3 Domain D oracles (D01, D03-D06)', () => {
  it('ORC-D01, D03, D04, D05, D06: SQL Lab sandbox, 3NF lossless, index 3031 vs 100, rollback & isolation, ERD M:N', () => {
    const sql = createSimulationSession(d01Simulator, 'campus-seed', 1);
    expect(sql.dispatch({ type: 'execute', sql: 'ATTACH DATABASE x AS y' }).ok).toBe(false);
    sql.dispatch({ type: 'execute', sql: 'SELECT prodi, COUNT(*) FROM mahasiswa GROUP BY prodi ORDER BY prodi' });
    expect(sql.grade('d01-ch-group-by').passed).toBe(true);
    sql.dispatch({ type: 'execute', sql: 'SELECT COUNT(*), COUNT(nilai), AVG(nilai) FROM krs' });
    expect(sql.getSnapshot().state.lastResult?.rows[0]).toEqual({
      'COUNT(*)': 4,
      'COUNT(nilai)': 3,
      'AVG(nilai)': 81.6667,
    });
    sql.dispatch({ type: 'execute', sql: "UPDATE mahasiswa SET prodi='TI' WHERE nim=105" });
    expect(sql.grade('d01-ch-update-row').passed).toBe(true);

    const norm = createSimulationSession(d03Simulator, 'krs-normal-forms', 1);
    norm.dispatch({ type: 'set_stage', stage: '3nf' });
    expect(norm.grade('d03-ch-reach-3nf').passed).toBe(true);

    const idx = createSimulationSession(d04Simulator, 'equality-vs-range', 1);
    expect(idx.getSnapshot().state.metrics.indexPages).toBe(3);
    idx.dispatch({ type: 'configure', mode: 'range-selectivity', selectivityPercent: 30 });
    expect(idx.getSnapshot().state.metrics.indexPages).toBe(3031);
    expect(idx.getSnapshot().state.metrics.tableScanPages).toBe(100);
    expect(idx.grade('d04-ch-scan-beats-index').passed).toBe(true);

    const tx = createSimulationSession(d05Simulator, 'rollback-and-isolation', 1);
    tx.dispatch({ type: 'begin', session: 'S1' });
    tx.dispatch({ type: 'transfer_30', session: 'S1' });
    tx.dispatch({ type: 'read_a', session: 'S2' });
    expect(tx.getSnapshot().state.s2.lastReadA).toBe(100);
    tx.dispatch({ type: 'rollback', session: 'S1' });
    expect(tx.grade('d05-ch-rollback').passed).toBe(true);

    const erd = createSimulationSession(d06Simulator, 'campus-mn', 1);
    expect(erd.getSnapshot().state.issues.some((i) => i.code === 'unresolved_m_n')).toBe(true);
    erd.dispatch({ type: 'resolve_many_to_many' });
    expect(erd.grade('d06-ch-junction').passed).toBe(true);

    const erdFk = createSimulationSession(d06Simulator, 'fk-mismatch', 2);
    expect(erdFk.getSnapshot().state.issues.some((i) => i.code === 'fk_type_mismatch')).toBe(true);
    erdFk.dispatch({ type: 'fix_fk_type', entity: 'KRS', column: 'nim', newType: 'INTEGER' });
    expect(erdFk.grade('d06-ch-fix-fk').passed).toBe(true);
  });
});
