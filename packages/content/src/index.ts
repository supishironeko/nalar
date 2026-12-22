import type { ModuleContent, ModuleId } from '@pahamin/contracts';

export { GLOBAL_GLOSSARY } from './glossary.ts';
export type { GlobalGlossaryTerm } from './glossary.ts';
export { A01_CONTENT, A01_MESSAGE_KEYS, A01_MESSAGE_PARAMS } from './a01.ts';
export type { A01MessageKey } from './a01.ts';
export { A02_CONTENT } from './a02.ts';
export { A03_CONTENT, A03_MESSAGE_KEYS, A03_MESSAGE_PARAMS } from './a03.ts';
export type { A03MessageKey } from './a03.ts';
export { A04_CONTENT } from './a04.ts';
export { A05_CONTENT } from './a05.ts';
export { A06_CONTENT } from './a06.ts';
export { A07_CONTENT } from './a07.ts';
export { B01_CONTENT, B01_MESSAGE_KEYS, B01_MESSAGE_PARAMS } from './b01.ts';
export type { B01MessageKey } from './b01.ts';
export { B02_CONTENT } from './b02.ts';
export { B03_CONTENT } from './b03.ts';
export { B04_CONTENT } from './b04.ts';
export { B05_CONTENT } from './b05.ts';
export { B06_CONTENT } from './b06.ts';
export { C01_CONTENT } from './c01.ts';
export { C02_CONTENT } from './c02.ts';
export { C03_CONTENT, C03_MESSAGE_KEYS, C03_MESSAGE_PARAMS } from './c03.ts';
export type { C03MessageKey } from './c03.ts';
export { C04_CONTENT } from './c04.ts';
export { C05_CONTENT } from './c05.ts';
export { C06_CONTENT } from './c06.ts';
export { D01_CONTENT } from './d01.ts';
export { D02_CONTENT, D02_MESSAGE_KEYS, D02_MESSAGE_PARAMS } from './d02.ts';
export type { D02MessageKey } from './d02.ts';
export { D03_CONTENT } from './d03.ts';
export { D04_CONTENT } from './d04.ts';
export { D05_CONTENT } from './d05.ts';
export { D06_CONTENT } from './d06.ts';
export { E01_CONTENT } from './e01.ts';
export { E02_CONTENT, E02_MESSAGE_KEYS, E02_MESSAGE_PARAMS } from './e02.ts';
export type { E02MessageKey } from './e02.ts';
export { E03_CONTENT } from './e03.ts';
export { E04_CONTENT } from './e04.ts';
export { E05_CONTENT } from './e05.ts';
export { E06_CONTENT } from './e06.ts';
export { E07_CONTENT } from './e07.ts';
export { E08_CONTENT } from './e08.ts';
export { F01_CONTENT, F01_MESSAGE_KEYS, F01_MESSAGE_PARAMS } from './f01.ts';
export type { F01MessageKey } from './f01.ts';
export { F02_CONTENT } from './f02.ts';
export { F03_CONTENT } from './f03.ts';
export { F04_CONTENT } from './f04.ts';
export { F05_CONTENT } from './f05.ts';
export { F06_CONTENT } from './f06.ts';
export { F07_CONTENT } from './f07.ts';
export { F08_CONTENT } from './f08.ts';

/**
 * Complete lazy loader registry for all 41 bilingual Paham.in modules.
 * Every module's content splits into its own on-demand chunk.
 */
export const CONTENT_LOADERS: Record<ModuleId, () => Promise<ModuleContent>> = {
  A01: () => import('./a01.ts').then((m) => m.A01_CONTENT),
  A02: () => import('./a02.ts').then((m) => m.A02_CONTENT),
  A03: () => import('./a03.ts').then((m) => m.A03_CONTENT),
  A04: () => import('./a04.ts').then((m) => m.A04_CONTENT),
  A05: () => import('./a05.ts').then((m) => m.A05_CONTENT),
  A06: () => import('./a06.ts').then((m) => m.A06_CONTENT),
  A07: () => import('./a07.ts').then((m) => m.A07_CONTENT),
  B01: () => import('./b01.ts').then((m) => m.B01_CONTENT),
  B02: () => import('./b02.ts').then((m) => m.B02_CONTENT),
  B03: () => import('./b03.ts').then((m) => m.B03_CONTENT),
  B04: () => import('./b04.ts').then((m) => m.B04_CONTENT),
  B05: () => import('./b05.ts').then((m) => m.B05_CONTENT),
  B06: () => import('./b06.ts').then((m) => m.B06_CONTENT),
  C01: () => import('./c01.ts').then((m) => m.C01_CONTENT),
  C02: () => import('./c02.ts').then((m) => m.C02_CONTENT),
  C03: () => import('./c03.ts').then((m) => m.C03_CONTENT),
  C04: () => import('./c04.ts').then((m) => m.C04_CONTENT),
  C05: () => import('./c05.ts').then((m) => m.C05_CONTENT),
  C06: () => import('./c06.ts').then((m) => m.C06_CONTENT),
  D01: () => import('./d01.ts').then((m) => m.D01_CONTENT),
  D02: () => import('./d02.ts').then((m) => m.D02_CONTENT),
  D03: () => import('./d03.ts').then((m) => m.D03_CONTENT),
  D04: () => import('./d04.ts').then((m) => m.D04_CONTENT),
  D05: () => import('./d05.ts').then((m) => m.D05_CONTENT),
  D06: () => import('./d06.ts').then((m) => m.D06_CONTENT),
  E01: () => import('./e01.ts').then((m) => m.E01_CONTENT),
  E02: () => import('./e02.ts').then((m) => m.E02_CONTENT),
  E03: () => import('./e03.ts').then((m) => m.E03_CONTENT),
  E04: () => import('./e04.ts').then((m) => m.E04_CONTENT),
  E05: () => import('./e05.ts').then((m) => m.E05_CONTENT),
  E06: () => import('./e06.ts').then((m) => m.E06_CONTENT),
  E07: () => import('./e07.ts').then((m) => m.E07_CONTENT),
  E08: () => import('./e08.ts').then((m) => m.E08_CONTENT),
  F01: () => import('./f01.ts').then((m) => m.F01_CONTENT),
  F02: () => import('./f02.ts').then((m) => m.F02_CONTENT),
  F03: () => import('./f03.ts').then((m) => m.F03_CONTENT),
  F04: () => import('./f04.ts').then((m) => m.F04_CONTENT),
  F05: () => import('./f05.ts').then((m) => m.F05_CONTENT),
  F06: () => import('./f06.ts').then((m) => m.F06_CONTENT),
  F07: () => import('./f07.ts').then((m) => m.F07_CONTENT),
  F08: () => import('./f08.ts').then((m) => m.F08_CONTENT),
};

export function hasContent(moduleId: ModuleId): boolean {
  return Object.hasOwn(CONTENT_LOADERS, moduleId);
}
