import type { GradeResult, Simulator, Step } from '@pahamin/contracts';
import { createExecutionGuard } from './guard.ts';

export type DispatchResult<S> =
  | { ok: true; step: Step<S> }
  | { ok: false; errors: string[] };

export type TimelineSnapshot<S> = {
  presetId: string;
  seed: number;
  initialState: S;
  state: S;
  steps: readonly Step<S>[];
  /** -1 means positioned at initialState before any step; 0..steps.length-1 is the active step index. */
  cursor: number;
  canUndo: boolean;
  canRedo: boolean;
};

export type SimulationSession<S, A> = {
  getSnapshot(): TimelineSnapshot<S>;
  dispatch(action: A): DispatchResult<S>;
  stepBack(): boolean;
  stepForward(): boolean;
  jumpTo(cursor: number): boolean;
  reset(presetId?: string, seed?: number): TimelineSnapshot<S>;
  replayActions(actions: readonly A[], signal?: AbortSignal): DispatchResult<S>[];
  grade(challengeId: string): GradeResult;
  summarize(): Record<string, string | number>;
};

export function createSimulationSession<S, A>(
  simulator: Simulator<S, A>,
  initialPresetId?: string,
  initialSeed?: number,
): SimulationSession<S, A> {
  const defaultPreset = simulator.presets[0];
  if (!defaultPreset) {
    throw new Error(`Simulator ${simulator.id} must define at least one preset`);
  }

  let presetId = initialPresetId ?? defaultPreset.id;
  let seed = initialSeed ?? (simulator.presets.find((p) => p.id === presetId)?.seed ?? defaultPreset.seed);
  let initialState = simulator.init(presetId, seed);
  let steps: Step<S>[] = [];
  let cursor = -1;

  function currentState(): S {
    if (cursor < 0) return initialState;
    return steps[cursor]!.after;
  }

  function getSnapshot(): TimelineSnapshot<S> {
    return {
      presetId,
      seed,
      initialState,
      state: currentState(),
      steps: steps.slice(),
      cursor,
      canUndo: cursor >= 0,
      canRedo: cursor < steps.length - 1,
    };
  }

  function dispatch(action: A): DispatchResult<S> {
    const activeSteps = cursor < steps.length - 1 ? steps.slice(0, cursor + 1) : steps;
    if (activeSteps.length >= simulator.limits.maxSteps) {
      return { ok: false, errors: [simulator.limits.reasonKey] };
    }
    const state = currentState();
    const errors = simulator.validate(state, action);
    if (errors.length > 0) {
      return { ok: false, errors };
    }
    const rawStep = simulator.apply(state, action);
    const nextIndex = activeSteps.length;
    const step: Step<S> = {
      ...rawStep,
      index: nextIndex,
      id: rawStep.id || `${simulator.id}-step-${nextIndex}`,
    };
    steps = [...activeSteps, step];
    cursor = nextIndex;
    return { ok: true, step };
  }

  function stepBack(): boolean {
    if (cursor < 0) return false;
    cursor -= 1;
    return true;
  }

  function stepForward(): boolean {
    if (cursor >= steps.length - 1) return false;
    cursor += 1;
    return true;
  }

  function jumpTo(target: number): boolean {
    if (!Number.isInteger(target) || target < -1 || target >= steps.length) {
      return false;
    }
    cursor = target;
    return true;
  }

  function reset(nextPresetId?: string, nextSeed?: number): TimelineSnapshot<S> {
    if (nextPresetId !== undefined) presetId = nextPresetId;
    if (nextSeed !== undefined) {
      seed = nextSeed;
    } else if (nextPresetId !== undefined) {
      seed = simulator.presets.find((p) => p.id === presetId)?.seed ?? seed;
    }
    initialState = simulator.init(presetId, seed);
    steps = [];
    cursor = -1;
    return getSnapshot();
  }

  function replayActions(actions: readonly A[], signal?: AbortSignal): DispatchResult<S>[] {
    const guard = createExecutionGuard(simulator.limits.maxSteps + 1, signal);
    const results: DispatchResult<S>[] = [];
    for (const action of actions) {
      guard.tick();
      const res = dispatch(action);
      results.push(res);
      if (!res.ok) break;
    }
    return results;
  }

  return {
    getSnapshot,
    dispatch,
    stepBack,
    stepForward,
    jumpTo,
    reset,
    replayActions,
    grade: (challengeId: string) => simulator.grade(currentState(), challengeId),
    summarize: () => simulator.summarizeState(currentState()),
  };
}
