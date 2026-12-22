import type { LocalizedMessages, LocalizedText } from './locale.ts';
import type { Difficulty } from './catalog.ts';
import type { ModuleId } from './modules.ts';
import { DEMO_LESSON_ID } from './progress.ts';
import { isSafeId } from './validation.ts';

export type AnalogyContent = {
  text: LocalizedText;
  /** Where the analogy stops being true. Never leave this out. */
  limits: LocalizedText;
};

export type CommonMistake = {
  id: string;
  mistake: LocalizedText;
  why: LocalizedText;
  fix: LocalizedText;
};

export type GlossaryTerm = {
  id: string;
  term: LocalizedText;
  definition: LocalizedText;
};

export type LessonDef = {
  /** `demo` is reserved for the guided demo. */
  id: string;
  title: LocalizedText;
  body: LocalizedText;
  presetId?: string;
};

export type ChallengeDef = {
  id: string;
  kind: 'concept' | 'application';
  difficulty: Difficulty;
  title: LocalizedText;
  scenario: LocalizedText;
  prediction?: LocalizedText;
  mission: LocalizedText;
  presetId: string;
  /** Ordered from a nudge to a near-solution. */
  hints: LocalizedText[];
  /** The end state that counts as solved, in words. Several strategies may reach it. */
  acceptance: LocalizedText;
  discussion: LocalizedText;
};

export type QuizOption = { id: string; text: LocalizedText; feedback: LocalizedText };

export type QuizQuestion = {
  id: string;
  prompt: LocalizedText;
  options: [QuizOption, QuizOption, QuizOption, QuizOption];
  correctOptionId: string;
  explanation: LocalizedText;
};

export type SourceRef = {
  id: string;
  title: string;
  url: string;
  version?: string;
  /** `YYYY-MM-DD` */
  accessedOn: string;
};

export type ModuleContent = {
  moduleId: ModuleId;
  /** Increase when questions or challenges change enough that old scores no longer compare. */
  contentVersion: number;
  summary: LocalizedText;
  objectives: LocalizedText[];
  analogy: AnalogyContent;
  example: LocalizedText;
  modelLimits: LocalizedText[];
  lessons: LessonDef[];
  commonMistakes: CommonMistake[];
  challenges: ChallengeDef[];
  quiz: QuizQuestion[];
  glossary: GlossaryTerm[];
  sources: SourceRef[];
  /** One entry per line. Syntax is not translated. */
  pseudocode?: string[];
  /** Resolves every key the simulator emits: explanations, feedback, presets, validation errors. */
  messages: LocalizedMessages;
};

export const CONTENT_MINIMUMS = {
  objectives: 1,
  challenges: 2,
  hintsPerChallenge: 2,
  quizQuestions: 3,
  quizOptions: 4,
  commonMistakes: 1,
  sources: 1,
} as const;

const PLACEHOLDER_TEXT = /\b(?:todo|tbd|fixme|lorem ipsum)\b/i;

/** Finds `{ id, en }` pairs anywhere in the content, including ones with a language missing. */
function collectTextIssues(value: unknown, path: string, issues: string[]): void {
  if (Array.isArray(value)) {
    value.forEach((item, index) => collectTextIssues(item, `${path}[${index}]`, issues));
    return;
  }
  if (typeof value !== 'object' || value === null) return;
  const record = value as Record<string, unknown>;
  const keys = Object.keys(record);
  const isText = keys.length > 0 && keys.every((key) => key === 'id' || key === 'en');
  if (!isText) {
    for (const key of keys) collectTextIssues(record[key], `${path}.${key}`, issues);
    return;
  }
  for (const locale of ['id', 'en'] as const) {
    const text = record[locale];
    if (typeof text !== 'string' || text.trim() === '') issues.push(`${path}.${locale}: empty`);
    else if (PLACEHOLDER_TEXT.test(text)) issues.push(`${path}.${locale}: placeholder text`);
  }
}

function checkIds(items: readonly { id: string }[], path: string, issues: string[]): void {
  const seen = new Set<string>();
  for (const { id } of items) {
    if (!isSafeId(id)) issues.push(`${path}: unsafe id`);
    if (seen.has(id)) issues.push(`${path}.${id}: duplicate id`);
    seen.add(id);
  }
}

/** Structural gate for one module. It cannot tell whether the teaching is correct: a person must. */
export function validateModuleContent(content: ModuleContent): string[] {
  const issues: string[] = [];
  collectTextIssues(content, content.moduleId, issues);

  const minimum = (name: string, actual: number, required: number) => {
    if (actual < required) issues.push(`${content.moduleId}.${name}: ${actual} of at least ${required}`);
  };
  minimum('objectives', content.objectives.length, CONTENT_MINIMUMS.objectives);
  minimum('challenges', content.challenges.length, CONTENT_MINIMUMS.challenges);
  minimum('quiz', content.quiz.length, CONTENT_MINIMUMS.quizQuestions);
  minimum('commonMistakes', content.commonMistakes.length, CONTENT_MINIMUMS.commonMistakes);
  minimum('sources', content.sources.length, CONTENT_MINIMUMS.sources);

  checkIds(content.lessons, `${content.moduleId}.lessons`, issues);
  checkIds(content.challenges, `${content.moduleId}.challenges`, issues);
  checkIds(content.quiz, `${content.moduleId}.quiz`, issues);
  checkIds(content.glossary, `${content.moduleId}.glossary`, issues);

  if (!content.lessons.some((lesson) => lesson.id === DEMO_LESSON_ID)) {
    issues.push(`${content.moduleId}.lessons: missing "${DEMO_LESSON_ID}"`);
  }
  for (const kind of ['concept', 'application'] as const) {
    if (!content.challenges.some((challenge) => challenge.kind === kind)) {
      issues.push(`${content.moduleId}.challenges: no ${kind} challenge`);
    }
  }
  for (const challenge of content.challenges) {
    minimum(`challenges.${challenge.id}.hints`, challenge.hints.length, CONTENT_MINIMUMS.hintsPerChallenge);
  }
  for (const question of content.quiz) {
    const path = `${content.moduleId}.quiz.${question.id}`;
    checkIds(question.options, path, issues);
    if (question.options.length !== CONTENT_MINIMUMS.quizOptions) issues.push(`${path}: needs exactly 4 options`);
    if (!question.options.some((option) => option.id === question.correctOptionId)) {
      issues.push(`${path}: correctOptionId matches no option`);
    }
  }
  return issues;
}
