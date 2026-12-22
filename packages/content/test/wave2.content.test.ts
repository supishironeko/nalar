import { describe, expect, it } from 'vitest';
import { LOCALES, formatMessage, validateModuleContent } from '@pahamin/contracts';
import type { LocalizedText, ModuleContent, ModuleId } from '@pahamin/contracts';
import {
  A01_CONTENT, A01_MESSAGE_KEYS, A01_MESSAGE_PARAMS,
  A03_CONTENT, A03_MESSAGE_KEYS, A03_MESSAGE_PARAMS,
  B01_CONTENT, B01_MESSAGE_KEYS, B01_MESSAGE_PARAMS,
  C03_CONTENT, C03_MESSAGE_KEYS, C03_MESSAGE_PARAMS,
  CONTENT_LOADERS,
  D02_CONTENT, D02_MESSAGE_KEYS, D02_MESSAGE_PARAMS,
  E02_CONTENT, E02_MESSAGE_KEYS, E02_MESSAGE_PARAMS,
  F01_CONTENT,
} from '../src/index.ts';

const PLACEHOLDER = /\{([a-zA-Z][a-zA-Z0-9_]*)\}/g;
const placeholdersOf = (text: string) => [...new Set([...text.matchAll(PLACEHOLDER)].map((match) => match[1]))].sort();
const camel = (id: string) => id.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());

type Wave2Module = {
  id: ModuleId;
  content: ModuleContent;
  keys: readonly string[];
  params: Partial<Record<string, readonly string[]>>;
  presets: string[];
  challenges: [string, 'concept' | 'application', string][];
};

const WAVE2: Wave2Module[] = [
  {
    id: 'A01', content: A01_CONTENT, keys: A01_MESSAGE_KEYS, params: A01_MESSAGE_PARAMS,
    presets: ['basic-unsorted', 'duplicates-negatives', 'nearly-sorted', 'empty-single'],
    challenges: [['a01-ch-compare', 'concept', 'basic-unsorted'], ['a01-ch-edge', 'application', 'duplicates-negatives']],
  },
  {
    id: 'A03', content: A03_CONTENT, keys: A03_MESSAGE_KEYS, params: A03_MESSAGE_PARAMS,
    presets: ['lifo-vs-fifo', 'call-undo', 'print-queue'],
    challenges: [['a03-ch-order', 'concept', 'lifo-vs-fifo'], ['a03-ch-empty-safe', 'application', 'print-queue']],
  },
  {
    id: 'B01', content: B01_CONTENT, keys: B01_MESSAGE_KEYS, params: B01_MESSAGE_PARAMS,
    presets: ['idle-gap-oracle', 'convoy-effect', 'rr-quantum'],
    challenges: [['b01-ch-avg-wait', 'concept', 'idle-gap-oracle'], ['b01-ch-quantum', 'application', 'rr-quantum']],
  },
  {
    id: 'C03', content: C03_CONTENT, keys: C03_MESSAGE_KEYS, params: C03_MESSAGE_PARAMS,
    presets: ['normal-handshake', 'syn-ack-loss', 'syn-loss'],
    challenges: [['c03-ch-seq-ack', 'concept', 'normal-handshake'], ['c03-ch-recover-loss', 'application', 'syn-ack-loss']],
  },
  {
    id: 'D02', content: D02_CONTENT, keys: D02_MESSAGE_KEYS, params: D02_MESSAGE_PARAMS,
    presets: ['oracle-dups-null', 'clean-one-to-many', 'all-unmatched'],
    challenges: [['d02-ch-cardinality', 'concept', 'oracle-dups-null'], ['d02-ch-left-unmatched', 'application', 'oracle-dups-null']],
  },
  {
    id: 'E02', content: E02_CONTENT, keys: E02_MESSAGE_KEYS, params: E02_MESSAGE_PARAMS,
    presets: ['oracle-bounded', 'infeasible', 'unbounded-obj', 'multiple-optima', 'unbounded-bounded-opt'],
    challenges: [['e02-ch-optimum', 'concept', 'oracle-bounded'], ['e02-ch-classify', 'application', 'infeasible']],
  },
];

describe.each(WAVE2)('$id content', ({ id, content, keys, params, presets, challenges }) => {
  it('passes the contract content gate with zero issues', () => {
    expect(validateModuleContent(content)).toEqual([]);
  });

  it('has the required shape: demo, challenges, quiz, limits, sources', () => {
    expect(content.moduleId).toBe(id);
    expect(content.contentVersion).toBe(1);
    expect(content.lessons[0]?.id).toBe('demo');
    expect(content.challenges.map((c) => [c.id, c.kind, c.presetId])).toEqual(challenges);
    for (const challenge of content.challenges) expect(challenge.hints.length).toBeGreaterThanOrEqual(3);
    expect(content.challenges.find((c) => c.kind === 'concept')?.prediction).toBeDefined();
    expect(content.quiz.length).toBeGreaterThanOrEqual(3);
    expect(content.modelLimits.length).toBeGreaterThanOrEqual(3);
    expect(content.commonMistakes.length).toBeGreaterThanOrEqual(3);
    expect(content.analogy.limits.id.length).toBeGreaterThan(80);
    for (const source of content.sources) expect(source.url).toMatch(/^https:\/\//);
  });

  it('points lessons and challenges only at presets the module defines', () => {
    const lessonPresets = content.lessons.flatMap((lesson) => (lesson.presetId === undefined ? [] : [lesson.presetId]));
    expect(lessonPresets.filter((preset) => !presets.includes(preset))).toEqual([]);
    for (const challenge of content.challenges) expect(presets).toContain(challenge.presetId);
  });

  it('has a title and description message for every preset', () => {
    const prefix = id.toLowerCase();
    for (const preset of presets) {
      expect(keys).toContain(`${prefix}.preset.${camel(preset)}.title`);
      expect(keys).toContain(`${prefix}.preset.${camel(preset)}.desc`);
    }
  });

  it('resolves every simulator message key in both locales and nothing extra', () => {
    const missing = keys.flatMap((key) =>
      LOCALES.filter((locale) => (content.messages[key]?.[locale] ?? '').trim() === '').map((l) => `${key}.${l}`),
    );
    expect(missing).toEqual([]);
    expect(Object.keys(content.messages).sort()).toEqual([...keys].sort());
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('uses the same documented placeholders in id and en', () => {
    for (const key of keys) {
      const text = content.messages[key] as LocalizedText;
      const expected = [...new Set(params[key] ?? [])].sort();
      expect(placeholdersOf(text.id), `${key}.id`).toEqual(expected);
      expect(placeholdersOf(text.en), `${key}.en`).toEqual(expected);
    }
  });

  it('formats every parameterised message without leaving placeholders', () => {
    for (const [key, names] of Object.entries(params)) {
      const values = Object.fromEntries((names ?? []).map((name) => [name, 7]));
      for (const locale of LOCALES) {
        expect(formatMessage(content.messages[key] as LocalizedText, locale, values), `${key}.${locale}`).not.toMatch(PLACEHOLDER);
      }
    }
  });

  it('keeps quiz options distinct within each question and the key on a real option', () => {
    for (const question of content.quiz) {
      for (const locale of LOCALES) {
        const texts = question.options.map((option) => option.text[locale]);
        expect(new Set(texts).size, `${question.id}.${locale}`).toBe(4);
      }
      expect(question.options.map((o) => o.id)).toContain(question.correctOptionId);
    }
  });

  it('loads lazily through CONTENT_LOADERS', async () => {
    await expect(CONTENT_LOADERS[id]?.()).resolves.toBe(content);
  });
});

describe('content across modules', () => {
  const all = [F01_CONTENT, ...WAVE2.map((module) => module.content)];

  const duplicatesOf = (pick: (content: ModuleContent) => string[]) => {
    const seen = new Map<string, string>();
    const duplicates: string[] = [];
    for (const content of all) {
      for (const text of pick(content)) {
        const owner = seen.get(text);
        if (owner !== undefined && owner !== content.moduleId) duplicates.push(`${owner}/${content.moduleId}: ${text}`);
        seen.set(text, content.moduleId);
      }
    }
    return duplicates;
  };

  it('never reuses a quiz prompt, in either locale', () => {
    for (const locale of LOCALES) {
      const prompts = all.flatMap((content) => content.quiz.map((q) => q.prompt[locale]));
      expect(new Set(prompts).size, locale).toBe(prompts.length);
    }
  });

  it('never reuses quiz option text or feedback between modules', () => {
    for (const locale of LOCALES) {
      expect(duplicatesOf((c) => c.quiz.flatMap((q) => q.options.map((o) => o.text[locale])))).toEqual([]);
      expect(duplicatesOf((c) => c.quiz.flatMap((q) => q.options.map((o) => o.feedback[locale])))).toEqual([]);
      expect(duplicatesOf((c) => c.quiz.map((q) => q.explanation[locale]))).toEqual([]);
    }
  });

  it('never reuses challenge ids or quiz ids between modules', () => {
    const challengeIds = all.flatMap((c) => c.challenges.map((ch) => ch.id));
    const quizIds = all.flatMap((c) => c.quiz.map((q) => q.id));
    expect(new Set(challengeIds).size).toBe(challengeIds.length);
    expect(new Set(quizIds).size).toBe(quizIds.length);
  });
});

/** Oracle spot checks: the literal values below come from docs/CURRICULUM_ORACLE.md, not from any engine. */
describe('oracle values quoted in the content', () => {
  const textOf = (content: ModuleContent) => JSON.stringify(content);

  it('A01 quotes ORC-A01 counts and the stability counterexample', () => {
    const text = textOf(A01_CONTENT);
    expect(text).toContain('[(1,x), (2,b), (2,a)]'); // ORC-A01 stability
    expect(text).toContain('[-1, -1, 0, 3, 5]'); // ORC-A01 duplicates & negatives
    expect(A01_CONTENT.quiz.find((q) => q.id === 'a01-q1-early-exit')?.correctOptionId).toBe('b'); // 3 comparisons, 0 swaps
  });

  it('B01 quotes ORC-B01 averages and the RR queue convention', () => {
    const text = textOf(B01_CONTENT);
    expect(text).toContain('[P2, P3, P1]'); // ORC-B01 RR q=2 queue at t=2
    expect(text).toContain('average 2.5'); // ORC-B01-FCFS
    expect(text).toContain('average 2.0'); // ORC-B01 SJF
    expect(text).toContain('1.25'); // ORC-B01 SRTF
    expect(text).toContain('2.25'); // ORC-B01 Priority preemptive
  });

  it('C03 quotes ORC-C03 seq/ack numbers', () => {
    const text = textOf(C03_CONTENT);
    expect(text).toContain('SYN-ACK seq = 300, ack = 101');
    expect(text).toContain('ACK seq = 101, ack = 301');
    expect(text).toContain('ack = 201');
  });

  it('D02 quotes ORC-D02 cardinalities', () => {
    const text = textOf(D02_CONTENT);
    expect(text).toContain('FULL OUTER = 4 + 3 + 2 = 9');
    expect(text).toContain('LEFT = 7, RIGHT = 6');
  });

  it('E02 quotes ORC-E02 for all five cases', () => {
    const text = textOf(E02_CONTENT);
    expect(text).toContain('(2,2) → 10'); // bounded unique
    expect(text).toContain('z = 8'); // multiple optima
    expect(text).toContain('x + y ≤ 1 and x + y ≥ 3'); // infeasible
    expect(text).toContain('x − y ≤ 1'); // unbounded objective
    expect(text).toContain('z = 4 at (0, 2)'); // unbounded region, finite optimum
  });
});
