import { describe, expect, it } from 'vitest';
import { LOCALES, formatMessage, validateModuleContent } from '@pahamin/contracts';
import { CONTENT_LOADERS, F01_CONTENT, F01_MESSAGE_KEYS, F01_MESSAGE_PARAMS, GLOBAL_GLOSSARY } from '../src/index.ts';

const PLACEHOLDER = /\{([a-zA-Z][a-zA-Z0-9_]*)\}/g;
const placeholdersOf = (text: string) => [...text.matchAll(PLACEHOLDER)].map((match) => match[1]).sort();

describe('F01 content', () => {
  it('passes the contract content gate with zero issues', () => {
    expect(validateModuleContent(F01_CONTENT)).toEqual([]);
  });

  it('follows the reference-module shape', () => {
    expect(F01_CONTENT.moduleId).toBe('F01');
    expect(F01_CONTENT.contentVersion).toBe(1);
    expect(F01_CONTENT.objectives).toHaveLength(4);
    expect(F01_CONTENT.lessons.map((lesson) => lesson.id)).toEqual([
      'demo', 'version-control', 'init', 'staging', 'commit-diff', 'branching', 'merge', 'conflict', 'remote', 'rebase',
    ]);
    expect(F01_CONTENT.commonMistakes.length).toBeGreaterThanOrEqual(4);
    expect(F01_CONTENT.challenges.map((c) => [c.id, c.kind, c.presetId])).toEqual([
      ['f01-ch-staging', 'concept', 'challenge-selective-commit'],
      ['f01-ch-conflict', 'application', 'merge-conflict'],
      ['f01-ch-feature-integrate', 'application', 'challenge-feature-integrate'],
    ]);
    for (const challenge of F01_CONTENT.challenges) expect(challenge.hints).toHaveLength(3);
    expect(F01_CONTENT.challenges[0]?.prediction).toBeDefined();
    expect(F01_CONTENT.quiz).toHaveLength(5);
  });

  it('resolves every simulator message key in both locales', () => {
    const missing = F01_MESSAGE_KEYS.flatMap((key) =>
      LOCALES.filter((locale) => (F01_CONTENT.messages[key]?.[locale] ?? '').trim() === '').map((l) => `${key}.${l}`),
    );
    expect(missing).toEqual([]);
    expect(Object.keys(F01_CONTENT.messages).sort()).toEqual([...F01_MESSAGE_KEYS].sort());
  });

  it('uses the same documented placeholders in id and en', () => {
    for (const key of F01_MESSAGE_KEYS) {
      const text = F01_CONTENT.messages[key]!;
      const expected = [...new Set(F01_MESSAGE_PARAMS[key] ?? [])].sort();
      expect([...new Set(placeholdersOf(text.id))].sort(), `${key}.id`).toEqual(expected);
      expect([...new Set(placeholdersOf(text.en))].sort(), `${key}.en`).toEqual(expected);
    }
  });

  it('formats parameterised messages without leaving placeholders', () => {
    const text = F01_CONTENT.messages['f01.exp.commit']!;
    expect(formatMessage(text, 'id', { hash: 'a1b2c3d', message: 'Beranda kelas A' })).not.toMatch(PLACEHOLDER);
    expect(formatMessage(text, 'en', { hash: 'a1b2c3d', message: 'Beranda kelas A' })).toContain('a1b2c3d');
  });

  it('loads lazily through CONTENT_LOADERS', async () => {
    await expect(CONTENT_LOADERS.F01?.()).resolves.toBe(F01_CONTENT);
  });
});

describe('global glossary', () => {
  it('has unique ids and no empty strings in either locale', () => {
    const ids = GLOBAL_GLOSSARY.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const entry of GLOBAL_GLOSSARY) {
      for (const locale of LOCALES) {
        expect(entry.term[locale].trim(), `${entry.id}.term.${locale}`).not.toBe('');
        expect(entry.definition[locale].trim(), `${entry.id}.definition.${locale}`).not.toBe('');
      }
    }
  });

  it('covers all six domains with 35 to 45 terms', () => {
    expect(GLOBAL_GLOSSARY.length).toBeGreaterThanOrEqual(35);
    expect(GLOBAL_GLOSSARY.length).toBeLessThanOrEqual(45);
    expect(new Set(GLOBAL_GLOSSARY.map((entry) => entry.domain))).toEqual(new Set(['A', 'B', 'C', 'D', 'E', 'F']));
  });
});
