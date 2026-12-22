import type { ModuleId, Simulator } from '@pahamin/contracts';

export type AnySimulator = Simulator<unknown, unknown>;
export type SimulatorLoader = () => Promise<AnySimulator>;

/**
 * Complete lazy loader registry for all 41 Paham.in simulators.
 * Every module is code-split into its own chunk so the home page bundle stays tiny.
 */
export const SIMULATOR_LOADERS: Record<ModuleId, SimulatorLoader> = {
  A01: async () => (await import('../a01/src/index.ts')).a01Simulator as unknown as AnySimulator,
  A02: async () => (await import('../a02/src/index.ts')).a02Simulator as unknown as AnySimulator,
  A03: async () => (await import('../a03/src/index.ts')).a03Simulator as unknown as AnySimulator,
  A04: async () => (await import('../a04/src/index.ts')).a04Simulator as unknown as AnySimulator,
  A05: async () => (await import('../a05/src/index.ts')).a05Simulator as unknown as AnySimulator,
  A06: async () => (await import('../a06/src/index.ts')).a06Simulator as unknown as AnySimulator,
  A07: async () => (await import('../a07/src/index.ts')).a07Simulator as unknown as AnySimulator,
  B01: async () => (await import('../b01/src/index.ts')).b01Simulator as unknown as AnySimulator,
  B02: async () => (await import('../b02/src/index.ts')).b02Simulator as unknown as AnySimulator,
  B03: async () => (await import('../b03/src/index.ts')).b03Simulator as unknown as AnySimulator,
  B04: async () => (await import('../b04/src/index.ts')).b04Simulator as unknown as AnySimulator,
  B05: async () => (await import('../b05/src/index.ts')).b05Simulator as unknown as AnySimulator,
  B06: async () => (await import('../b06/src/index.ts')).b06Simulator as unknown as AnySimulator,
  C01: async () => (await import('../c01/src/index.ts')).c01Simulator as unknown as AnySimulator,
  C02: async () => (await import('../c02/src/index.ts')).c02Simulator as unknown as AnySimulator,
  C03: async () => (await import('../c03/src/index.ts')).c03Simulator as unknown as AnySimulator,
  C04: async () => (await import('../c04/src/index.ts')).c04Simulator as unknown as AnySimulator,
  C05: async () => (await import('../c05/src/index.ts')).c05Simulator as unknown as AnySimulator,
  C06: async () => (await import('../c06/src/index.ts')).c06Simulator as unknown as AnySimulator,
  D01: async () => (await import('../d01/src/index.ts')).d01Simulator as unknown as AnySimulator,
  D02: async () => (await import('../d02/src/index.ts')).d02Simulator as unknown as AnySimulator,
  D03: async () => (await import('../d03/src/index.ts')).d03Simulator as unknown as AnySimulator,
  D04: async () => (await import('../d04/src/index.ts')).d04Simulator as unknown as AnySimulator,
  D05: async () => (await import('../d05/src/index.ts')).d05Simulator as unknown as AnySimulator,
  D06: async () => (await import('../d06/src/index.ts')).d06Simulator as unknown as AnySimulator,
  E01: async () => (await import('../e01/src/index.ts')).e01Simulator as unknown as AnySimulator,
  E02: async () => (await import('../e02/src/index.ts')).e02Simulator as unknown as AnySimulator,
  E03: async () => (await import('../e03/src/index.ts')).e03Simulator as unknown as AnySimulator,
  E04: async () => (await import('../e04/src/index.ts')).e04Simulator as unknown as AnySimulator,
  E05: async () => (await import('../e05/src/index.ts')).e05Simulator as unknown as AnySimulator,
  E06: async () => (await import('../e06/src/index.ts')).e06Simulator as unknown as AnySimulator,
  E07: async () => (await import('../e07/src/index.ts')).e07Simulator as unknown as AnySimulator,
  E08: async () => (await import('../e08/src/index.ts')).e08Simulator as unknown as AnySimulator,
  F01: async () => (await import('../f01/src/index.ts')).f01Simulator as unknown as AnySimulator,
  F02: async () => (await import('../f02/src/index.ts')).f02Simulator as unknown as AnySimulator,
  F03: async () => (await import('../f03/src/index.ts')).f03Simulator as unknown as AnySimulator,
  F04: async () => (await import('../f04/src/index.ts')).f04Simulator as unknown as AnySimulator,
  F05: async () => (await import('../f05/src/index.ts')).f05Simulator as unknown as AnySimulator,
  F06: async () => (await import('../f06/src/index.ts')).f06Simulator as unknown as AnySimulator,
  F07: async () => (await import('../f07/src/index.ts')).f07Simulator as unknown as AnySimulator,
  F08: async () => (await import('../f08/src/index.ts')).f08Simulator as unknown as AnySimulator,
};

export function hasSimulator(id: ModuleId): boolean {
  return Object.hasOwn(SIMULATOR_LOADERS, id);
}

export async function loadSimulator(id: ModuleId): Promise<AnySimulator | null> {
  const loader = SIMULATOR_LOADERS[id];
  if (!loader) return null;
  return loader();
}
