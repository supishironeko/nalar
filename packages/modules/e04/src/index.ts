import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';
import { createSeededRandom } from '@pahamin/engine';

export type Individual = {
  bits: string;
  fitness: number;
};

export type GaState = {
  presetId: string;
  seed: number;
  rngState: number;
  generation: number;
  genomeLength: number;
  populationSize: number;
  crossoverRate: number;
  mutationRate: number;
  elitism: boolean;
  population: Individual[];
  bestFitnessHistory: number[];
  mutationsAppliedLastGen: number;
};

export type GaAction =
  | { type: 'next_generation' }
  | { type: 'run_generations'; count: number }
  | { type: 'configure'; mutationRate?: number; crossoverRate?: number; elitism?: boolean };

const LIMITS: InputLimits = { maxItems: 20, maxSteps: 80, maxLength: 32, reasonKey: 'e04.err.limitReason' };

export function oneMaxFitness(bits: string): number {
  let score = 0;
  for (let i = 0; i < bits.length; i += 1) if (bits[i] === '1') score += 1;
  return score;
}

function initState(presetId: string, seed: number): GaState {
  const rng = createSeededRandom(seed);
  const genomeLength = 8;
  const populationSize = 6;
  const population: Individual[] = Array.from({ length: populationSize }, () => {
    let bits = '';
    for (let i = 0; i < genomeLength; i += 1) bits += rng.next() < 0.5 ? '0' : '1';
    return { bits, fitness: oneMaxFitness(bits) };
  });
  const best = Math.max(...population.map((p) => p.fitness));
  return {
    presetId,
    seed,
    rngState: rng.getState(),
    generation: 0,
    genomeLength,
    populationSize,
    crossoverRate: 0.8,
    mutationRate: presetId === 'zero-mutation' ? 0 : 0.1,
    elitism: true,
    population,
    bestFitnessHistory: [best],
    mutationsAppliedLastGen: 0,
  };
}

function stepGeneration(state: GaState): GaState {
  const rng = createSeededRandom(state.rngState);
  const sorted = state.population.slice().sort((a, b) => b.fitness - a.fitness);
  const nextPop: Individual[] = [];
  let mutations = 0;

  if (state.elitism && sorted[0]) {
    nextPop.push({ ...sorted[0] });
  }

  const pickParent = (): Individual => {
    const a = rng.pick(state.population);
    const b = rng.pick(state.population);
    return a.fitness >= b.fitness ? a : b;
  };

  while (nextPop.length < state.populationSize) {
    const p1 = pickParent();
    const p2 = pickParent();
    let childBits = p1.bits;
    if (state.crossoverRate > 0 && rng.next() < state.crossoverRate) {
      const cut = rng.int(1, state.genomeLength - 1);
      childBits = p1.bits.slice(0, cut) + p2.bits.slice(cut);
    }
    if (state.mutationRate > 0) {
      let mutated = '';
      for (let i = 0; i < childBits.length; i += 1) {
        if (rng.next() < state.mutationRate) {
          mutated += childBits[i] === '1' ? '0' : '1';
          mutations += 1;
        } else {
          mutated += childBits[i]!;
        }
      }
      childBits = mutated;
    }
    nextPop.push({ bits: childBits, fitness: oneMaxFitness(childBits) });
  }

  const best = Math.max(...nextPop.map((p) => p.fitness));
  return {
    ...state,
    rngState: rng.getState(),
    generation: state.generation + 1,
    population: nextPop,
    bestFitnessHistory: [...state.bestFitnessHistory, best],
    mutationsAppliedLastGen: mutations,
  };
}

export const E04_PRESETS: PresetDef<GaState, GaAction>[] = [
  {
    id: 'onemax-seeded',
    titleKey: 'e04.preset.onemax.title',
    descriptionKey: 'e04.preset.onemax.desc',
    seed: 42,
    guidedSteps: [{ type: 'next_generation' }, { type: 'run_generations', count: 5 }],
  },
  { id: 'zero-mutation', titleKey: 'e04.preset.zeroMut.title', descriptionKey: 'e04.preset.zeroMut.desc', seed: 42 },
];

export const e04Simulator: Simulator<GaState, GaAction> = {
  id: 'E04',
  version: 1,
  limits: LIMITS,
  presets: E04_PRESETS,
  init: (presetId, seed) => initState(presetId, seed),

  validate(_state, action): string[] {
    if (action.type === 'configure') {
      if (action.mutationRate !== undefined && (action.mutationRate < 0 || action.mutationRate > 1)) {
        return ['e04.err.invalidRate'];
      }
      if (action.crossoverRate !== undefined && (action.crossoverRate < 0 || action.crossoverRate > 1)) {
        return ['e04.err.invalidRate'];
      }
    }
    return [];
  },

  apply(state, action): Step<GaState> {
    if (action.type === 'configure') {
      const after: GaState = {
        ...state,
        mutationRate: action.mutationRate ?? state.mutationRate,
        crossoverRate: action.crossoverRate ?? state.crossoverRate,
        elitism: action.elitism ?? state.elitism,
      };
      return {
        id: '',
        index: 0,
        actionLabel: 'e04.act.configure',
        before: state,
        after,
        changed: ['mutationRate', 'crossoverRate'],
        unchanged: ['population'],
        explanationKey: 'e04.exp.configure',
        params: { mut: after.mutationRate, cross: after.crossoverRate },
        highlights: ['controls'],
        isSimulatorControl: true,
      };
    }

    const steps = action.type === 'run_generations' ? Math.max(1, Math.min(20, action.count)) : 1;
    let after = state;
    for (let i = 0; i < steps; i += 1) after = stepGeneration(after);
    const best = after.bestFitnessHistory.at(-1)!;
    return {
      id: '',
      index: 0,
      actionLabel: 'e04.act.evolve',
      before: state,
      after,
      changed: ['generation', 'population'],
      unchanged: ['seed'],
      explanationKey: 'e04.exp.evolve',
      params: { gen: after.generation, best, mutations: after.mutationsAppliedLastGen },
      highlights: ['population'],
      predictionPromptKey: state.generation === 0 ? 'e04.pred.noGlobalGuarantee' : undefined,
    };
  },

  grade(state, challengeId): GradeResult {
    if (challengeId === 'e04-ch-evolve') {
      const best = state.bestFitnessHistory.at(-1) ?? 0;
      return state.generation >= 3 && best >= state.bestFitnessHistory[0]!
        ? { passed: true, feedbackKey: 'e04.grade.pass' }
        : { passed: false, feedbackKey: 'e04.grade.fail' };
    }
    if (challengeId === 'e04-ch-zero-mutation') {
      return state.generation >= 1 && state.mutationRate === 0 && state.mutationsAppliedLastGen === 0
        ? { passed: true, feedbackKey: 'e04.grade.pass' }
        : { passed: false, feedbackKey: 'e04.grade.fail' };
    }
    return { passed: false, feedbackKey: 'e04.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    return {
      seed: state.seed,
      generation: state.generation,
      bestFitness: state.bestFitnessHistory.at(-1) ?? 0,
      mutationRate: state.mutationRate,
      mutationsLastGen: state.mutationsAppliedLastGen,
    };
  },
};
