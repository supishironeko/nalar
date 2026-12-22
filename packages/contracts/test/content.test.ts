import { describe, expect, it } from 'vitest';
import { validateModuleContent } from '../src/index.ts';
import type { ChallengeDef, LocalizedText, ModuleContent, QuizQuestion } from '../src/index.ts';

const text = (value: string): LocalizedText => ({ id: `${value} (id)`, en: `${value} (en)` });

const challenge = (id: string, kind: ChallengeDef['kind']): ChallengeDef => ({
  id, kind, difficulty: 'beginner', presetId: 'basic',
  title: text('title'), scenario: text('scenario'), mission: text('mission'),
  hints: [text('hint 1'), text('hint 2')], acceptance: text('acceptance'), discussion: text('discussion'),
});
const option = (id: string) => ({ id, text: text(id), feedback: text(`feedback ${id}`) });
const question = (id: string): QuizQuestion => ({
  id, prompt: text(id), options: [option('a'), option('b'), option('c'), option('d')],
  correctOptionId: 'b', explanation: text('explanation'),
});

const makeContent = (): ModuleContent => ({
  moduleId: 'A03', contentVersion: 1, summary: text('summary'), objectives: [text('objective')],
  analogy: { text: text('analogy'), limits: text('limits') }, example: text('example'), modelLimits: [text('limit')],
  lessons: [{ id: 'demo', title: text('demo'), body: text('body') }],
  commonMistakes: [{ id: 'm1', mistake: text('mistake'), why: text('why'), fix: text('fix') }],
  challenges: [challenge('c1', 'concept'), challenge('c2', 'application')],
  quiz: [question('q1'), question('q2'), question('q3')],
  glossary: [{ id: 'stack', term: text('stack'), definition: text('definition') }],
  sources: [{ id: 's1', title: 'Synthetic source', url: 'https://example.com/', accessedOn: '2026-01-15' }],
  messages: { 'step.push': text('push {value}') },
});

const issuesAfter = (change: (content: ModuleContent) => void): string[] => {
  const content = makeContent();
  change(content);
  return validateModuleContent(content);
};

describe('module content gate', () => {
  it('accepts complete content', () => expect(validateModuleContent(makeContent())).toEqual([]));

  it('reports a missing challenge and the kind it would have covered', () => {
    expect(issuesAfter((c) => { c.challenges.pop(); })).toEqual([
      'A03.challenges: 1 of at least 2',
      'A03.challenges: no application challenge',
    ]);
  });

  it.each<[string, (content: ModuleContent) => void, string]>([
    ['an empty translation', (c) => { c.summary.en = ' '; }, 'A03.summary.en: empty'],
    ['a missing language', (c) => { c.messages.x = { id: 'ada' } as LocalizedText; }, 'A03.messages.x.en: empty'],
    ['placeholder text', (c) => { c.analogy.limits.id = 'TODO nanti'; }, 'A03.analogy.limits.id: placeholder text'],
    ['only one challenge kind', (c) => { c.challenges[1]!.kind = 'concept'; }, 'A03.challenges: no application challenge'],
    ['too few hints', (c) => { c.challenges[0]!.hints.pop(); }, 'A03.challenges.c1.hints: 1 of at least 2'],
    ['too few questions', (c) => { c.quiz.pop(); }, 'A03.quiz: 2 of at least 3'],
    ['a wrong answer key', (c) => { c.quiz[0]!.correctOptionId = 'z'; }, 'A03.quiz.q1: correctOptionId matches no option'],
    ['a missing option', (c) => { (c.quiz[0]!.options as unknown[]).pop(); }, 'A03.quiz.q1: needs exactly 4 options'],
    ['a duplicate ID', (c) => { c.quiz[1]!.id = 'q1'; }, 'A03.quiz.q1: duplicate id'],
    ['an unsafe ID', (c) => { c.glossary[0]!.id = '=1+1'; }, 'A03.glossary: unsafe id'],
    ['no guided demo', (c) => { c.lessons[0]!.id = 'intro'; }, 'A03.lessons: missing "demo"'],
    ['no sources', (c) => { c.sources = []; }, 'A03.sources: 0 of at least 1'],
  ])('reports %s', (_name, change, issue) => expect(issuesAfter(change)).toEqual([issue]));
});
