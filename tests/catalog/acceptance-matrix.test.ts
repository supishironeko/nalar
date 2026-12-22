import { readFileSync } from 'node:fs';
import { MODULE_IDS, RELEASED_MODULE_IDS } from '@pahamin/contracts';
import { describe, expect, it } from 'vitest';

const markdown = readFileSync(new URL('../../docs/ACCEPTANCE.md', import.meta.url), 'utf8');
const rows = markdown
  .split('\n')
  .filter((line) => /^\| (?:[A-F]\d{2}|X-[A-Z0-9-]+) \|/.test(line))
  .map((line) => line.split('|').slice(1, -1).map((cell) => cell.trim()));
const moduleRows = rows.filter(([id]) => !id?.startsWith('X-'));

const STATUSES = ['TODO', 'ACTIVE', 'BLOCKED', 'REVIEW', 'PASS'];

describe('docs/ACCEPTANCE.md', () => {
  it('has one row per module ID, in order', () => {
    expect(moduleRows.map(([id]) => id)).toEqual([...MODULE_IDS]);
  });

  it('tracks the ten cross-cutting features once each', () => {
    expect(rows.filter(([id]) => id?.startsWith('X-')).map(([id]) => id)).toEqual([
      'X-SHELL', 'X-CATALOG', 'X-I18N', 'X-A11Y', 'X-STORAGE', 'X-AUTH-API', 'X-SHEETS-SYNC', 'X-CI-PAGES', 'X-PERF', 'X-SEC',
    ]);
  });

  it('uses the agreed statuses, and PASS only when every gate passed with evidence', () => {
    for (const row of rows) {
      expect(row, row[0]).toHaveLength(11);
      expect(STATUSES, row[0]).toContain(row[10]);
      for (const gate of row.slice(2, 9)) expect([...STATUSES, 'N/A'], row[0]).toContain(gate);
    }
    const unproven = rows
      .filter((row) => row[10] === 'PASS')
      .filter((row) => row[9] === '-' || !row.slice(2, 9).every((gate) => gate === 'PASS' || gate === 'N/A'));
    expect(unproven.map(([id]) => id)).toEqual([]);
  });

  it('releases a module only after its row is PASS', () => {
    const passed = moduleRows.filter((row) => row[10] === 'PASS').map(([id]) => id);
    for (const id of RELEASED_MODULE_IDS) expect(passed).toContain(id);
  });
});
