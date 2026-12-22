import { describe, expect, it } from 'vitest';
import { createSimulationSession } from '@pahamin/engine';
import { a01Simulator, generateSortTrace } from '../src/index.ts';
import { a03Simulator } from '../../a03/src/index.ts';
import { b01Simulator, computeCpuSchedule } from '../../b01/src/index.ts';
import { c03Simulator } from '../../c03/src/index.ts';
import { d02Simulator, executeJoin } from '../../d02/src/index.ts';
import { e02Simulator, solveLp2d } from '../../e02/src/index.ts';

describe('ORC-A01 Sorting', () => {
  it('matches exact comparison/swap/shift counts and handles empty, single, duplicates & negatives', () => {
    for (const alg of ['bubble', 'selection', 'insertion', 'merge', 'quick'] as const) {
      expect(generateSortTrace([], alg).at(-1)?.array).toEqual([]);
      expect(generateSortTrace([7], alg).at(-1)?.array).toEqual([7]);
      expect(generateSortTrace([5, -1, 3, -1, 0], alg).at(-1)?.array).toEqual([-1, -1, 0, 3, 5]);
    }
    // Bubble [3,2,1]: 3 comparisons, 3 swaps; [1,2,3,4] early exit: 3 comparisons, 0 swaps
    const bRev = generateSortTrace([3, 2, 1], 'bubble').at(-1)!;
    expect(bRev.comparisons).toBe(3);
    expect(bRev.swaps).toBe(3);
    const bSorted = generateSortTrace([1, 2, 3, 4], 'bubble').at(-1)!;
    expect(bSorted.comparisons).toBe(3);
    expect(bSorted.swaps).toBe(0);

    // Selection [4,3,2,1]: 6 comparisons, 2 swaps
    const sel = generateSortTrace([4, 3, 2, 1], 'selection').at(-1)!;
    expect(sel.comparisons).toBe(6);
    expect(sel.swaps).toBe(2);

    // Insertion [4,3,2,1]: 6 comparisons, 6 shifts; [1,2,3,4]: 3 comparisons, 0 shifts
    const insRev = generateSortTrace([4, 3, 2, 1], 'insertion').at(-1)!;
    expect(insRev.comparisons).toBe(6);
    expect(insRev.writes).toBe(6);
    const insSorted = generateSortTrace([1, 2, 3, 4], 'insertion').at(-1)!;
    expect(insSorted.comparisons).toBe(3);
    expect(insSorted.writes).toBe(0);

    // Merge [1,3,2,4]: 5 comparisons; [4,3,2,1]: 4 comparisons
    expect(generateSortTrace([1, 3, 2, 4], 'merge').at(-1)?.comparisons).toBe(5);
    expect(generateSortTrace([4, 3, 2, 1], 'merge').at(-1)?.comparisons).toBe(4);

    // Challenge grading
    const s = createSimulationSession(a01Simulator, 'duplicates-negatives', 2);
    s.dispatch({ type: 'run_all' });
    expect(s.grade('a01-ch-edge').passed).toBe(true);
  });
});

describe('ORC-A03 Stack & Queue', () => {
  it('enforces LIFO vs FIFO and empty-structure safety', () => {
    const s = createSimulationSession(a03Simulator, 'lifo-vs-fifo', 1);
    s.dispatch({ type: 'push', value: 'A' });
    s.dispatch({ type: 'push', value: 'B' });
    s.dispatch({ type: 'pop' });
    s.dispatch({ type: 'enqueue', value: 'A' });
    s.dispatch({ type: 'enqueue', value: 'B' });
    s.dispatch({ type: 'dequeue' });
    expect(s.getSnapshot().state.lastPopped).toBe('B');
    expect(s.getSnapshot().state.lastDequeued).toBe('A');
    expect(s.grade('a03-ch-order').passed).toBe(true);

    // Empty operations do not corrupt size
    s.dispatch({ type: 'pop' });
    s.dispatch({ type: 'pop' });
    expect(s.getSnapshot().state.stack).toEqual([]);
    s.dispatch({ type: 'dequeue' });
    s.dispatch({ type: 'dequeue' });
    expect(s.getSnapshot().state.queue).toEqual([]);
    expect(s.grade('a03-ch-empty-safe').passed).toBe(true);
  });
});

describe('ORC-B01 CPU Scheduling', () => {
  it('matches exact oracle WT/TAT/RT and idle gap 9-12 across all policies and rejects zero quantum', () => {
    const procs = [
      { id: 'P1', arrival: 0, burst: 5, priority: 2 },
      { id: 'P2', arrival: 1, burst: 3, priority: 1 },
      { id: 'P3', arrival: 2, burst: 1, priority: 3 },
      { id: 'P4', arrival: 12, burst: 2, priority: 1 },
    ];
    const fcfs = computeCpuSchedule(procs, 'fcfs', 2);
    expect(fcfs.avgWaiting).toBe(2.5);
    expect(fcfs.avgTurnaround).toBe(5.25);
    expect(fcfs.avgResponse).toBe(2.5);
    expect(fcfs.gantt.some((b) => b.processId === 'IDLE' && b.start === 9 && b.end === 12)).toBe(true);

    const sjf = computeCpuSchedule(procs, 'sjf', 2);
    expect(sjf.avgWaiting).toBe(2.0);
    expect(sjf.avgTurnaround).toBe(4.75);

    const srtf = computeCpuSchedule(procs, 'srtf', 2);
    expect(srtf.avgWaiting).toBe(1.25);
    expect(srtf.avgTurnaround).toBe(4.0);
    expect(srtf.avgResponse).toBe(0);

    const prioPre = computeCpuSchedule(procs, 'priority-preemptive', 2);
    expect(prioPre.avgWaiting).toBe(2.25);
    expect(prioPre.avgTurnaround).toBe(5.0);
    expect(prioPre.avgResponse).toBe(1.5);

    const rr = computeCpuSchedule(procs, 'round-robin', 2);
    expect(rr.avgWaiting).toBe(2.5);
    expect(rr.avgTurnaround).toBe(5.25);
    expect(rr.avgResponse).toBe(0.75);

    // Reject zero quantum
    const s = createSimulationSession(b01Simulator, 'idle-gap-oracle', 1);
    expect(s.dispatch({ type: 'set_quantum', quantum: 0 }).ok).toBe(false);
    s.dispatch({ type: 'set_algorithm', algorithm: 'sjf' });
    s.dispatch({ type: 'run' });
    expect(s.grade('b01-ch-avg-wait').passed).toBe(true);
  });
});

describe('ORC-C03 TCP Handshake', () => {
  it('traces exact seq/ack numbers and recovers from dropped SYN-ACK via timeout', () => {
    const normal = createSimulationSession(c03Simulator, 'normal-handshake', 1);
    normal.dispatch({ type: 'step' });
    expect(normal.getSnapshot().state.clientState).toBe('SYN-SENT');
    expect(normal.getSnapshot().state.serverState).toBe('SYN-RECEIVED');
    normal.dispatch({ type: 'step' });
    expect(normal.getSnapshot().state.clientState).toBe('ESTABLISHED');
    normal.dispatch({ type: 'step' });
    expect(normal.getSnapshot().state.serverState).toBe('ESTABLISHED');
    expect(normal.grade('c03-ch-seq-ack').passed).toBe(true);

    const loss = createSimulationSession(c03Simulator, 'syn-ack-loss', 2);
    loss.dispatch({ type: 'step' }); // SYN ok
    loss.dispatch({ type: 'step' }); // SYN-ACK dropped
    expect(loss.getSnapshot().state.awaitingTimeout).toBe('SYN-ACK');
    loss.dispatch({ type: 'trigger_timeout' }); // retransmit SYN-ACK
    loss.dispatch({ type: 'step' }); // ACK
    expect(loss.grade('c03-ch-recover-loss').passed).toBe(true);
  });
});

describe('ORC-D02 SQL JOIN', () => {
  it('produces exact 4/7/6/9 row cardinalities with duplicates and NULL != NULL', () => {
    const s = createSimulationSession(d02Simulator, 'oracle-dups-null', 1);
    const { leftTable, rightTable } = s.getSnapshot().state;
    expect(executeJoin(leftTable, rightTable, 'inner').rows).toHaveLength(4);
    expect(executeJoin(leftTable, rightTable, 'left').rows).toHaveLength(7);
    expect(executeJoin(leftTable, rightTable, 'right').rows).toHaveLength(6);
    expect(executeJoin(leftTable, rightTable, 'full-outer').rows).toHaveLength(9);

    s.dispatch({ type: 'set_join_type', joinType: 'full-outer' });
    expect(s.grade('d02-ch-cardinality').passed).toBe(true);
    s.dispatch({ type: 'set_join_type', joinType: 'left' });
    expect(s.grade('d02-ch-left-unmatched').passed).toBe(true);
  });
});

describe('ORC-E02 2D Linear Programming', () => {
  it('matches optimum 10 at (2,2) and classifies all 5 LP regimes accurately', () => {
    const bounded = createSimulationSession(e02Simulator, 'oracle-bounded', 1);
    bounded.dispatch({ type: 'evaluate' });
    expect(bounded.getSnapshot().state.solution?.optimumValue).toBe(10);
    expect(bounded.getSnapshot().state.solution?.optimalVertices).toEqual([{ x: 2, y: 2, z: 10 }]);
    expect(bounded.grade('e02-ch-optimum').passed).toBe(true);

    // Infeasible
    const inf = solveLp2d(
      [
        { id: 'c1', a: 1, b: 1, op: '<=', rhs: 1 },
        { id: 'c2', a: 1, b: 1, op: '>=', rhs: 3 },
      ],
      'max',
      3,
      2,
    );
    expect(inf.classification).toBe('infeasible');

    // Unbounded objective
    const unb = solveLp2d([{ id: 'c1', a: 1, b: -1, op: '<=', rhs: 1 }], 'max', 1, 1);
    expect(unb.classification).toBe('unbounded_objective');

    // Multiple optima (Z=8 along (2,2)-(1,3))
    const multi = solveLp2d(
      [
        { id: 'c1', a: 1, b: 1, op: '<=', rhs: 4 },
        { id: 'c2', a: 1, b: 0, op: '<=', rhs: 2 },
        { id: 'c3', a: 0, b: 1, op: '<=', rhs: 3 },
      ],
      'max',
      2,
      2,
    );
    expect(multi.classification).toBe('multiple_optima');
    expect(multi.optimumValue).toBe(8);
    expect(multi.optimalVertices.length).toBeGreaterThanOrEqual(2);

    // Unbounded region with bounded optimum (min 3x+2y s.t. x+y>=2 -> 4 at (0,2))
    const unbReg = solveLp2d([{ id: 'c1', a: 1, b: 1, op: '>=', rhs: 2 }], 'min', 3, 2);
    expect(unbReg.classification).toBe('unbounded_region_bounded_opt');
    expect(unbReg.optimumValue).toBe(4);
    expect(unbReg.optimalVertices).toEqual([{ x: 0, y: 2, z: 4 }]);
  });
});
