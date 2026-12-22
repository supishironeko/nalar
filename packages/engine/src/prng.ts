/**
 * Deterministic 32-bit PRNG (Mulberry32). No `Math.random()` anywhere in simulation engines.
 */
export type SeededRandom = {
  /** Uniform float in [0, 1). */
  next(): number;
  /** Integer in [min, max] inclusive. */
  int(min: number, max: number): number;
  /** Picks one element from a non-empty readonly array. */
  pick<T>(items: readonly T[]): T;
  /** Returns a new shuffled copy using Fisher-Yates. */
  shuffle<T>(items: readonly T[]): T[];
  /** Current internal uint32 state for reproducible snapshots. */
  getState(): number;
};

export function createSeededRandom(seed: number): SeededRandom {
  let state = (seed >>> 0) || 1;

  function next(): number {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  function int(min: number, max: number): number {
    if (!Number.isInteger(min) || !Number.isInteger(max) || min > max) {
      throw new RangeError(`Invalid integer range [${min}, ${max}]`);
    }
    return min + Math.floor(next() * (max - min + 1));
  }

  function pick<T>(items: readonly T[]): T {
    if (items.length === 0) throw new RangeError('Cannot pick from an empty array');
    return items[int(0, items.length - 1)]!;
  }

  function shuffle<T>(items: readonly T[]): T[] {
    const out = items.slice();
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = int(0, i);
      const tmp = out[i]!;
      out[i] = out[j]!;
      out[j] = tmp;
    }
    return out;
  }

  return {
    next,
    int,
    pick,
    shuffle,
    getState: () => state,
  };
}
