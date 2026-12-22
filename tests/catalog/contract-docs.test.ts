import { readFileSync } from 'node:fs';
import { API_ENDPOINTS, API_ERROR_META, SHEETS_SCHEMA } from '@pahamin/contracts';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const docs = read('docs/CONTRACTS.md');
const examples = [...docs.matchAll(/<!-- fixture: ([a-z-]+\.json) -->\n```json\n([\s\S]*?)\n```/g)];

describe('docs/CONTRACTS.md', () => {
  it('shows four examples', () => expect(examples).toHaveLength(4));

  it.each(examples.map(([, file, json]) => [file, json] as const))('keeps %s identical to its fixture', (file, json) => {
    expect(JSON.parse(json ?? '')).toEqual(JSON.parse(read(`packages/contracts/fixtures/${file}`)));
  });

  it('lists every endpoint, error code and sheet column', () => {
    const names = [
      ...Object.values(API_ENDPOINTS).map(({ method, path }) => `${method} ${path}`),
      ...Object.keys(API_ERROR_META),
      ...SHEETS_SCHEMA.Users,
      ...SHEETS_SCHEMA.Progress,
    ];
    expect(names.filter((name) => !docs.includes(`\`${name}\``))).toEqual([]);
  });
});
