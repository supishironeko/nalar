// Wave 6 full-catalog gate: loads every module through the same lazy loaders the web app uses
// and checks the content structure, bilingual text, uniqueness and challenge/preset wiring.
// It cannot judge whether the teaching is correct: CURRICULUM_ORACLE.md and REVIEW.md cover that.
import {
  LEARNING_PATHS,
  MODULE_IDS,
  validateModuleContent,
  type ModuleContent,
  type ModuleId,
} from '@pahamin/contracts';
import { CONTENT_LOADERS } from '@pahamin/content';
import { createSimulationSession } from '@pahamin/engine';
import { SIMULATOR_LOADERS, type AnySimulator } from '@pahamin/modules';
import { beforeAll, describe, expect, it } from 'vitest';

const PLACEHOLDER = /\b(?:todo|tbd|fixme|xxx|lorem ipsum|placeholder)\b/i;
const LOCALES = ['id', 'en'] as const;

type Loaded = { id: ModuleId; content: ModuleContent; sim: AnySimulator };
const modules: Loaded[] = [];

const normalize = (text: string) => text.toLowerCase().replace(/\s+/g, ' ').trim();

/** Every string anywhere in the content, with its path, so nothing escapes the empty/placeholder scan. */
function strings(value: unknown, path: string, out: [string, string][]): [string, string][] {
  if (typeof value === 'string') out.push([path, value]);
  else if (Array.isArray(value)) value.forEach((item, i) => strings(item, `${path}[${i}]`, out));
  else if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) strings(item, `${path}.${key}`, out);
  }
  return out;
}

beforeAll(async () => {
  for (const id of MODULE_IDS) {
    const [content, sim] = await Promise.all([CONTENT_LOADERS[id](), SIMULATOR_LOADERS[id]()]);
    modules.push({ id, content, sim });
  }
}, 60_000);

describe('full catalog: 41 modules through the lazy loaders', () => {
  it('has exactly 41 unique module IDs with a content and a simulator loader each', () => {
    expect(MODULE_IDS).toHaveLength(41);
    expect(new Set(MODULE_IDS).size).toBe(41);
    expect(Object.keys(CONTENT_LOADERS).sort()).toEqual([...MODULE_IDS].sort());
    expect(Object.keys(SIMULATOR_LOADERS).sort()).toEqual([...MODULE_IDS].sort());
    expect(modules).toHaveLength(41);
    for (const { id, content, sim } of modules) {
      expect(content.moduleId, id).toBe(id);
      expect(sim.id, id).toBe(id);
    }
  });

  it('has 6 learning paths that cover all 41 modules exactly once', () => {
    expect(LEARNING_PATHS).toHaveLength(6);
    const listed = LEARNING_PATHS.flatMap((path) => path.moduleIds);
    expect(listed).toHaveLength(41);
    expect(new Set(listed).size).toBe(41);
    expect([...listed].sort()).toEqual([...MODULE_IDS].sort());
    for (const path of LEARNING_PATHS) {
      for (const id of path.moduleIds) expect(id.startsWith(path.id), `${path.id} lists ${id}`).toBe(true);
    }
  });

  it('passes validateModuleContent with zero issues for all 41 modules', () => {
    const issues = Object.fromEntries(modules.map(({ id, content }) => [id, validateModuleContent(content)]));
    expect(Object.entries(issues).filter(([, list]) => list.length > 0)).toEqual([]);
  });

  it('has no empty or placeholder string anywhere in the content', () => {
    const bad: string[] = [];
    for (const { id, content } of modules) {
      for (const [path, text] of strings(content, id, [])) {
        if (text.trim() === '') bad.push(`${path}: empty`);
        else if (PLACEHOLDER.test(text) && !path.endsWith('.url')) bad.push(`${path}: ${text.slice(0, 60)}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('has at least 82 unique challenge definitions, all wired to a real preset', () => {
    const ids = modules.flatMap(({ content }) => content.challenges.map((challenge) => challenge.id));
    const unique = new Set(ids);
    console.warn(`[full-catalog] unique challenge definitions: ${unique.size}`);
    expect(unique.size).toBe(ids.length);
    expect(unique.size).toBeGreaterThanOrEqual(82);

    const unwired: string[] = [];
    for (const { id, content, sim } of modules) {
      const presets = new Set(sim.presets.map((preset) => preset.id));
      for (const challenge of content.challenges) {
        if (!presets.has(challenge.presetId)) unwired.push(`${id}.${challenge.id} -> ${challenge.presetId}`);
        for (const locale of LOCALES) {
          for (const field of ['title', 'scenario', 'mission', 'acceptance', 'discussion'] as const) {
            if (!challenge[field][locale].trim()) unwired.push(`${id}.${challenge.id}.${field}.${locale}`);
          }
        }
      }
      for (const lesson of content.lessons) {
        if (lesson.presetId && !presets.has(lesson.presetId)) unwired.push(`${id}.lesson.${lesson.id} -> ${lesson.presetId}`);
      }
    }
    expect(unwired).toEqual([]);
  });

  it('has at least 123 unique quiz questions, each with 4 options, per-option feedback and an explanation in id and en', () => {
    const questions = modules.flatMap(({ id, content }) => content.quiz.map((question) => ({ id, question })));
    const ids = questions.map(({ question }) => question.id);
    console.warn(`[full-catalog] unique quiz questions: ${new Set(ids).size}`);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBeGreaterThanOrEqual(123);

    const problems: string[] = [];
    for (const { id, question } of questions) {
      const where = `${id}.${question.id}`;
      if (question.options.length !== 4) problems.push(`${where}: ${question.options.length} options`);
      if (question.options.filter((option) => option.id === question.correctOptionId).length !== 1) {
        problems.push(`${where}: correctOptionId must match exactly one option`);
      }
      for (const locale of LOCALES) {
        if (!question.prompt[locale].trim()) problems.push(`${where}.prompt.${locale}`);
        if (!question.explanation[locale].trim()) problems.push(`${where}.explanation.${locale}`);
        const texts = question.options.map((option) => normalize(option.text[locale]));
        if (new Set(texts).size !== 4) problems.push(`${where}: duplicate option text (${locale})`);
        for (const option of question.options) {
          if (!option.text[locale].trim()) problems.push(`${where}.${option.id}.text.${locale}`);
          if (!option.feedback[locale].trim()) problems.push(`${where}.${option.id}.feedback.${locale}`);
        }
      }
    }
    expect(problems).toEqual([]);
  });

  it('has no duplicated quiz prompt across all 41 modules, in either language', () => {
    for (const locale of LOCALES) {
      const seen = new Map<string, string>();
      const duplicates: string[] = [];
      for (const { id, content } of modules) {
        for (const question of content.quiz) {
          const key = normalize(question.prompt[locale]);
          const first = seen.get(key);
          if (first) duplicates.push(`${locale}: ${first} = ${id}.${question.id}`);
          else seen.set(key, `${id}.${question.id}`);
        }
      }
      expect(duplicates).toEqual([]);
    }
  });

  it('resolves every preset title and description key in both languages', () => {
    const missing: string[] = [];
    for (const { id, content, sim } of modules) {
      for (const preset of sim.presets) {
        for (const key of [preset.titleKey, preset.descriptionKey]) {
          const message = content.messages[key];
          if (!message) missing.push(`${id}: ${key}`);
          else for (const locale of LOCALES) if (!message[locale]?.trim()) missing.push(`${id}: ${key}.${locale}`);
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it('replays every guided demo without a rejected action', () => {
    const failed: string[] = [];
    for (const { id, sim } of modules) {
      for (const preset of sim.presets) {
        const session = createSimulationSession(sim, preset.id);
        const results = session.replayActions(preset.guidedSteps ?? []);
        if (results.some((result) => !result.ok)) failed.push(`${id}.${preset.id}`);
      }
    }
    expect(failed).toEqual([]);
  });

  // An application challenge asks the learner to change the state. If its own preset already
  // passes before any action, "Check answer" awards the exercise for doing nothing.
  it('never awards an application challenge on its untouched starting preset', () => {
    const free: string[] = [];
    for (const { id, content, sim } of modules) {
      for (const challenge of content.challenges.filter((item) => item.kind === 'application')) {
        const session = createSimulationSession(sim, challenge.presetId);
        if (session.grade(challenge.id).passed) free.push(`${id}.${challenge.id} (preset ${challenge.presetId})`);
      }
    }
    expect(free).toEqual([]);
  });
});
