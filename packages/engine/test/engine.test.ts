import { describe, expect, it, vi } from 'vitest';
import type { Simulator } from '@pahamin/contracts';
import {
  createExecutionGuard,
  createPlaybackController,
  createSeededRandom,
  createSimulationSession,
  OperationLimitError,
  SimulationCancelledError,
} from '../src/index.ts';

type CounterState = { count: number; log: number[] };
type CounterAction = { type: 'add'; amount: number } | { type: 'fail' };

const counterSimulator: Simulator<CounterState, CounterAction> = {
  id: 'A01',
  version: 1,
  limits: { maxItems: 10, maxSteps: 5, maxLength: 64, reasonKey: 'limit.reached' },
  presets: [
    { id: 'zero', titleKey: 'p.zero', descriptionKey: 'p.zero.d', seed: 42 },
    { id: 'ten', titleKey: 'p.ten', descriptionKey: 'p.ten.d', seed: 99 },
  ],
  init(presetId, seed) {
    return { count: presetId === 'ten' ? 10 : 0, log: [seed] };
  },
  validate(_state, action) {
    if (action.type === 'fail') return ['err.invalid'];
    return [];
  },
  apply(state, action) {
    const amount = action.type === 'add' ? action.amount : 0;
    const after: CounterState = { count: state.count + amount, log: [...state.log, amount] };
    return {
      id: '',
      index: 0,
      actionLabel: 'act.add',
      before: state,
      after,
      changed: ['count'],
      unchanged: [],
      explanationKey: 'exp.add',
      params: { amount },
      highlights: ['counter'],
    };
  },
  grade(state, challengeId) {
    if (challengeId === 'reach-5' && state.count >= 5) {
      return { passed: true, feedbackKey: 'grade.ok' };
    }
    return { passed: false, feedbackKey: 'grade.no' };
  },
  summarizeState(state) {
    return { count: state.count, steps: state.log.length - 1 };
  },
};

describe('createSeededRandom', () => {
  it('produces identical sequences for the same seed and diverges for different seeds', () => {
    const a = createSeededRandom(12345);
    const b = createSeededRandom(12345);
    const c = createSeededRandom(99999);
    const seqA = Array.from({ length: 8 }, () => a.next());
    const seqB = Array.from({ length: 8 }, () => b.next());
    const seqC = Array.from({ length: 8 }, () => c.next());
    expect(seqA).toEqual(seqB);
    expect(seqA).not.toEqual(seqC);
    expect(a.getState()).toBe(b.getState());
  });

  it('handles seed 0, int bounds, pick and shuffle deterministically', () => {
    const rng = createSeededRandom(0);
    for (let i = 0; i < 20; i += 1) {
      const v = rng.int(3, 7);
      expect(v).toBeGreaterThanOrEqual(3);
      expect(v).toBeLessThanOrEqual(7);
    }
    expect(rng.pick(['x', 'y', 'z'])).toMatch(/^[xyz]$/);
    const base = [1, 2, 3, 4, 5];
    const shuffled = rng.shuffle(base);
    expect(base).toEqual([1, 2, 3, 4, 5]);
    expect(shuffled.slice().sort((x, y) => x - y)).toEqual(base);
    expect(() => rng.int(5, 2)).toThrow(RangeError);
    expect(() => rng.pick([])).toThrow(RangeError);
  });
});

describe('createExecutionGuard', () => {
  it('enforces operation limit and cancellation', () => {
    expect(() => createExecutionGuard(0)).toThrow(RangeError);
    const guard = createExecutionGuard(3);
    guard.tick();
    guard.tick(2);
    expect(guard.count).toBe(3);
    expect(guard.limit).toBe(3);
    expect(guard.cancelled).toBe(false);
    expect(() => guard.tick()).toThrow(OperationLimitError);

    const ac = new AbortController();
    const cancelGuard = createExecutionGuard(10, ac.signal);
    ac.abort();
    expect(cancelGuard.cancelled).toBe(true);
    expect(() => cancelGuard.tick()).toThrow(SimulationCancelledError);
  });
});

describe('createSimulationSession', () => {
  it('supports dispatch, undo/redo, branching history, jumpTo, limits, replay, reset and grading', () => {
    expect(() =>
      createSimulationSession({ ...counterSimulator, presets: [] }),
    ).toThrow(/at least one preset/);

    const session = createSimulationSession(counterSimulator);
    expect(session.getSnapshot().state.count).toBe(0);
    expect(session.stepBack()).toBe(false);
    expect(session.stepForward()).toBe(false);

    const invalid = session.dispatch({ type: 'fail' });
    expect(invalid).toEqual({ ok: false, errors: ['err.invalid'] });

    const r1 = session.dispatch({ type: 'add', amount: 2 });
    const r2 = session.dispatch({ type: 'add', amount: 3 });
    expect(r1.ok && r2.ok).toBe(true);
    expect(session.getSnapshot().state.count).toBe(5);
    expect(session.grade('reach-5').passed).toBe(true);
    expect(session.summarize()).toEqual({ count: 5, steps: 2 });

    expect(session.stepBack()).toBe(true);
    expect(session.getSnapshot().state.count).toBe(2);
    expect(session.stepForward()).toBe(true);
    expect(session.getSnapshot().state.count).toBe(5);

    expect(session.jumpTo(-1)).toBe(true);
    expect(session.getSnapshot().state.count).toBe(0);
    expect(session.jumpTo(99)).toBe(false);

    // Branch history from cursor 0
    expect(session.jumpTo(0)).toBe(true);
    session.dispatch({ type: 'add', amount: 1 });
    expect(session.getSnapshot().steps).toHaveLength(2);
    expect(session.getSnapshot().state.count).toBe(3);

    // Hit step limit (maxSteps = 5)
    session.dispatch({ type: 'add', amount: 1 });
    session.dispatch({ type: 'add', amount: 1 });
    session.dispatch({ type: 'add', amount: 1 });
    const over = session.dispatch({ type: 'add', amount: 1 });
    expect(over).toEqual({ ok: false, errors: ['limit.reached'] });

    // Reset to second preset & custom seed
    const snapTen = session.reset('ten');
    expect(snapTen.state.count).toBe(10);
    expect(snapTen.seed).toBe(99);
    const snapCustom = session.reset('zero', 777);
    expect(snapCustom.seed).toBe(777);
    expect(session.reset().seed).toBe(777);

    // Replay with stop on invalid action and cancellation
    const replay = session.replayActions([
      { type: 'add', amount: 4 },
      { type: 'fail' },
      { type: 'add', amount: 1 },
    ]);
    expect(replay).toHaveLength(2);
    expect(replay[0]?.ok).toBe(true);
    expect(replay[1]?.ok).toBe(false);

    const ac = new AbortController();
    ac.abort();
    expect(() => session.replayActions([{ type: 'add', amount: 1 }], ac.signal)).toThrow(
      SimulationCancelledError,
    );
  });
});

describe('createPlaybackController', () => {
  it('ticks at interval, respects speed change, pause, auto-stop and dispose', () => {
    vi.useFakeTimers();
    const ctrl = createPlaybackController(200);
    expect(ctrl.intervalMs).toBe(200);
    expect(ctrl.isPlaying).toBe(false);

    let ticks = 0;
    ctrl.start(() => {
      ticks += 1;
      return ticks < 3;
    });
    expect(ctrl.isPlaying).toBe(true);
    vi.advanceTimersByTime(200);
    expect(ticks).toBe(1);

    ctrl.setIntervalMs(100);
    expect(ctrl.intervalMs).toBe(100);
    vi.advanceTimersByTime(100);
    expect(ticks).toBe(2);
    vi.advanceTimersByTime(100);
    expect(ticks).toBe(3);
    expect(ctrl.isPlaying).toBe(false);

    ctrl.start(() => {
      ticks += 1;
      return true;
    });
    ctrl.pause();
    vi.advanceTimersByTime(500);
    expect(ticks).toBe(3);

    ctrl.start(() => true);
    ctrl.dispose();
    ctrl.start(() => true);
    expect(ctrl.isPlaying).toBe(false);
    vi.useRealTimers();
  });
});
