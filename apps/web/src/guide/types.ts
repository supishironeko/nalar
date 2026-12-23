import type { LocalizedText } from '@pahamin/contracts';

/** One input or button: what to enter, and what it is for. Names match the labels on screen. */
export type GuideField = { name: LocalizedText; fill: LocalizedText; why: LocalizedText };

export const text = (id: string, en: string): LocalizedText => ({ id, en });
type Pair = readonly [id: string, en: string];
export const field = (name: Pair, fill: Pair, why: Pair): GuideField => ({
  name: text(...name),
  fill: text(...fill),
  why: text(...why),
});
