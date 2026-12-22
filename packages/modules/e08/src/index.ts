import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';
import { createSeededRandom } from '@pahamin/engine';

export type ProbExperiment = 'coin' | 'two-dice' | 'conditional-dice';

export type ProbState = {
  presetId: string;
  experiment: ProbExperiment;
  seed: number;
  rngState: number;
  trials: number;
  successes: number;
  /** Distinct theoretical probability (never confused with sample frequency). */
  theoreticalProbability: number;
  empiricalFrequency: number | null;
  histogram: Record<string, number>;
  frequencyHistory: number[];
};

export type ProbAction =
  | { type: 'sample'; count: number }
  | { type: 'set_experiment'; experiment: ProbExperiment };

const LIMITS: InputLimits = { maxItems: 500, maxSteps: 100, maxLength: 64, reasonKey: 'e08.err.limitReason' };

function theoreticalFor(exp: ProbExperiment): number {
  if (exp === 'coin') return 0.5;
  if (exp === 'two-dice') return 6 / 36; // P(sum = 7) = 1/6
  return 3 / 6; // P(die1 = 6 | sum >= 10) = 3/6 = 0.5 (ORC-E08)
}

function initState(presetId: string, experiment: ProbExperiment, seed: number): ProbState {
  const rng = createSeededRandom(seed);
  return {
    presetId,
    experiment,
    seed,
    rngState: rng.getState(),
    trials: 0,
    successes: 0,
    theoreticalProbability: theoreticalFor(experiment),
    empiricalFrequency: null,
    histogram: {},
    frequencyHistory: [],
  };
}

export const E08_PRESETS: PresetDef<ProbState, ProbAction>[] = [
  {
    id: 'fair-coin',
    titleKey: 'e08.preset.coin.title',
    descriptionKey: 'e08.preset.coin.desc',
    seed: 101,
    guidedSteps: [{ type: 'sample', count: 1 }, { type: 'sample', count: 50 }],
  },
  { id: 'two-dice-sum', titleKey: 'e08.preset.dice.title', descriptionKey: 'e08.preset.dice.desc', seed: 202 },
  { id: 'conditional-dice', titleKey: 'e08.preset.conditional.title', descriptionKey: 'e08.preset.conditional.desc', seed: 303 },
];

export const e08Simulator: Simulator<ProbState, ProbAction> = {
  id: 'E08',
  version: 1,
  limits: LIMITS,
  presets: E08_PRESETS,

  init(presetId, seed): ProbState {
    if (presetId === 'two-dice-sum') return initState(presetId, 'two-dice', seed);
    if (presetId === 'conditional-dice') return initState(presetId, 'conditional-dice', seed);
    return initState('fair-coin', 'coin', seed);
  },

  validate(state, action): string[] {
    if (action.type === 'sample') {
      if (!Number.isInteger(action.count) || action.count < 1 || state.trials + action.count > LIMITS.maxItems) {
        return ['e08.err.limitReason'];
      }
    }
    return [];
  },

  apply(state, action): Step<ProbState> {
    if (action.type === 'set_experiment') {
      const after = initState(state.presetId, action.experiment, state.seed);
      return {
        id: '',
        index: 0,
        actionLabel: 'e08.act.setExperiment',
        before: state,
        after,
        changed: ['experiment', 'theoreticalProbability'],
        unchanged: ['seed'],
        explanationKey: 'e08.exp.experiment',
        params: { experiment: action.experiment },
        highlights: ['histogram'],
        isSimulatorControl: true,
      };
    }

    const next = structuredClone(state);
    const rng = createSeededRandom(next.rngState);
    for (let i = 0; i < action.count; i += 1) {
      if (next.experiment === 'coin') {
        const heads = rng.int(0, 1) === 1;
        const key = heads ? 'H' : 'T';
        next.histogram[key] = (next.histogram[key] ?? 0) + 1;
        next.trials += 1;
        if (heads) next.successes += 1;
      } else if (next.experiment === 'two-dice') {
        const sum = rng.int(1, 6) + rng.int(1, 6);
        const key = String(sum);
        next.histogram[key] = (next.histogram[key] ?? 0) + 1;
        next.trials += 1;
        if (sum === 7) next.successes += 1;
      } else {
        // Sample conditioned on sum >= 10
        let d1 = rng.int(1, 6);
        let d2 = rng.int(1, 6);
        while (d1 + d2 < 10) {
          d1 = rng.int(1, 6);
          d2 = rng.int(1, 6);
        }
        const key = `d1=${d1},d2=${d2}`;
        next.histogram[key] = (next.histogram[key] ?? 0) + 1;
        next.trials += 1;
        if (d1 === 6) next.successes += 1;
      }
      next.empiricalFrequency = Math.round((next.successes / next.trials) * 10_000) / 10_000;
      next.frequencyHistory.push(next.empiricalFrequency);
    }
    next.rngState = rng.getState();

    return {
      id: '',
      index: 0,
      actionLabel: 'e08.act.sample',
      before: state,
      after: next,
      changed: ['trials', 'empiricalFrequency', 'histogram'],
      unchanged: ['theoreticalProbability'],
      explanationKey: 'e08.exp.sampled',
      params: {
        trials: next.trials,
        emp: next.empiricalFrequency ?? 0,
        theo: Math.round(next.theoreticalProbability * 10_000) / 10_000,
      },
      highlights: ['histogram'],
      predictionPromptKey: state.trials === 0 ? 'e08.pred.sampleVsTheory' : undefined,
    };
  },

  grade(state, challengeId): GradeResult {
    if (challengeId === 'e08-ch-sample-law') {
      return state.trials >= 50 && state.empiricalFrequency !== null
        ? { passed: true, feedbackKey: 'e08.grade.pass' }
        : { passed: false, feedbackKey: 'e08.grade.fail' };
    }
    if (challengeId === 'e08-ch-conditional') {
      return state.experiment === 'conditional-dice' && state.trials >= 20 && state.theoreticalProbability === 0.5
        ? { passed: true, feedbackKey: 'e08.grade.pass' }
        : { passed: false, feedbackKey: 'e08.grade.fail' };
    }
    return { passed: false, feedbackKey: 'e08.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    return {
      experiment: state.experiment,
      trials: state.trials,
      theoretical: Math.round(state.theoreticalProbability * 10_000) / 10_000,
      empirical: state.empiricalFrequency ?? 'none',
    };
  },
};
