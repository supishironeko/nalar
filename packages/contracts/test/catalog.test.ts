import { describe, expect, it } from 'vitest';
import {
  DOMAIN_IDS, findModuleBySlug, getModuleMeta, isModuleId, LEARNING_PATHS, MODULE_CATALOG_META, MODULE_IDS,
  PATH_MESSAGES, RELEASED_MODULE_IDS,
} from '../src/index.ts';

// Written out from the master prompt, not derived from the code under test.
const EXPECTED_COUNTS = { A: 7, B: 6, C: 6, D: 6, E: 8, F: 8 };

describe('module catalog', () => {
  it('has the 41 agreed module IDs, each exactly once', () => {
    const expected = Object.entries(EXPECTED_COUNTS).flatMap(([domain, count]) =>
      Array.from({ length: count }, (_, index) => `${domain}${String(index + 1).padStart(2, '0')}`),
    );
    expect(expected).toHaveLength(41);
    expect([...MODULE_IDS]).toEqual(expected);
    expect(MODULE_CATALOG_META.map((meta) => meta.id)).toEqual(expected);
  });

  it('gives each module a unique, URL-safe slug and the domain in its ID', () => {
    expect(new Set(MODULE_CATALOG_META.map((meta) => meta.slug)).size).toBe(41);
    for (const meta of MODULE_CATALOG_META) {
      expect(meta.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(meta.domain).toBe(meta.id[0]);
      expect(findModuleBySlug(meta.slug)).toBe(meta);
      expect(getModuleMeta(meta.id)).toBe(meta);
    }
    expect(findModuleBySlug('missing')).toBeUndefined();
  });

  it('fills in titles, variants and search tags in both languages', () => {
    for (const meta of MODULE_CATALOG_META) {
      expect(meta.title.id.trim() && meta.title.en.trim(), meta.id).toBeTruthy();
      expect(meta.estimatedMinutes, meta.id).toBeGreaterThan(0);
      for (const list of [meta.variants, meta.searchTags.id, meta.searchTags.en]) {
        expect(list.length, meta.id).toBeGreaterThan(0);
        expect(new Set(list).size, meta.id).toBe(list.length);
        expect(list.every((item) => item === item.trim().toLowerCase()), meta.id).toBe(true);
      }
    }
  });

  it('has no circular prerequisites', () => {
    const visit = (id: (typeof MODULE_IDS)[number], trail: string[]): void => {
      expect(trail, `cycle through ${id}`).not.toContain(id);
      for (const next of getModuleMeta(id).prerequisites) visit(next, [...trail, id]);
    };
    MODULE_IDS.forEach((id) => visit(id, []));
  });

  it('releases only known modules', () => {
    expect(RELEASED_MODULE_IDS.every(isModuleId)).toBe(true);
    expect(new Set(RELEASED_MODULE_IDS).size).toBe(RELEASED_MODULE_IDS.length);
  });

  it.each(['A08', 'a01', '', 'constructor', null, 1])('rejects %j as a module ID', (value) => {
    expect(isModuleId(value)).toBe(false);
  });
});

describe('learning paths', () => {
  it('has one path per domain, together covering all 41 modules once', () => {
    expect(LEARNING_PATHS.map((path) => path.id)).toEqual([...DOMAIN_IDS]);
    const ids = LEARNING_PATHS.flatMap((path) => path.moduleIds);
    expect(ids).toHaveLength(41);
    expect(new Set(ids)).toEqual(new Set(MODULE_IDS));
    for (const path of LEARNING_PATHS) {
      expect(path.moduleIds.every((id) => getModuleMeta(id).domain === path.id)).toBe(true);
    }
  });

  it('teaches every prerequisite earlier, in this path or one it depends on', () => {
    for (const path of LEARNING_PATHS) {
      path.moduleIds.forEach((id, position) => {
        for (const required of getModuleMeta(id).prerequisites) {
          const domain = getModuleMeta(required).domain;
          const taught =
            domain === path.id
              ? path.moduleIds.indexOf(required) < position
              : path.prerequisites.includes(domain);
          expect(taught, `${id} needs ${required}`).toBe(true);
        }
      });
    }
  });

  it('resolves every path key in both languages', () => {
    for (const path of LEARNING_PATHS) {
      for (const key of [path.titleKey, path.goalKey]) {
        expect(PATH_MESSAGES[key]?.id, key).toBeTruthy();
        expect(PATH_MESSAGES[key]?.en, key).toBeTruthy();
      }
    }
  });
});
