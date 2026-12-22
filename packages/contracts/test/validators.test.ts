import { describe, expect, it } from 'vitest';
import bundleFixture from '../fixtures/progress-bundle.json' with { type: 'json' };
import conflictFixture from '../fixtures/revision-conflict-response.json' with { type: 'json' };
import exportFixture from '../fixtures/export-envelope.json' with { type: 'json' };
import putFixture from '../fixtures/put-progress-request.json' with { type: 'json' };
import {
  API_ENDPOINTS, API_ERROR_META, APP_CONFIG, createAppConfig, deriveModuleStatus, formatMessage, isSeed,
  isUtcTimestamp, parseAuthChallengeRequest, parseDeleteAccountRequest, parseExportEnvelope, parseGoogleAuthRequest,
  parseProgressRecord, parseProgressRecords, parsePutProgressRequest, parseUserProgressBundle, QUIZ_PASS_SCORE,
  SHEETS_SCHEMA, toQuizScore,
} from '../src/index.ts';
import type { ModuleProgress, ValidationResult } from '../src/index.ts';

const record = putFixture.records[0]!;
const moduleProgress = bundleFixture.modules.A03 as ModuleProgress;
const challengeId = 'c'.repeat(32);
const credential = 'aaa.bbb.ccc';

const errorsOf = (result: ValidationResult<unknown>): string[] => (result.ok ? [] : result.errors);

describe('configuration and messages', () => {
  it('uses one configurable product name and normalizes the API address', () => {
    expect(APP_CONFIG.productName).toBe('Paham.in');
    expect(createAppConfig()).toEqual(APP_CONFIG);
    expect(createAppConfig({ VITE_APP_NAME: '  ' }).productName).toBe('Paham.in');
    expect(createAppConfig({ VITE_APP_NAME: 'Lab', VITE_API_BASE_URL: 'https://api.example.com//' })).toMatchObject({
      productName: 'Lab', apiBaseUrl: 'https://api.example.com',
    });
  });

  it('fills placeholders and leaves unknown ones visible', () => {
    const text = { id: 'Isi {file} jadi {version}', en: '{file} is {toString}' };
    expect(formatMessage(text, 'id', { file: 'index.html', version: 2 })).toBe('Isi index.html jadi 2');
    expect(formatMessage(text, 'en', { file: 'index.html' })).toBe('index.html is {toString}');
    expect(formatMessage(text, 'id')).toBe('Isi {file} jadi {version}');
  });

  it('accepts 32-bit unsigned seeds only', () => {
    expect([0, 1, 0xffffffff].every(isSeed)).toBe(true);
    expect([-1, 1.5, 0x100000000, Number.NaN, '1'].some(isSeed)).toBe(false);
  });

  it('refuses impossible or non-UTC timestamps', () => {
    expect(isUtcTimestamp('2026-01-15T08:30:00Z')).toBe(true);
    expect(isUtcTimestamp('2026-01-15T08:30:00.123Z')).toBe(true);
    for (const bad of ['2026-02-30T00:00:00Z', '2026-13-01T00:00:00Z', '2026-01-15T08:30:00+07:00', '2026-01-15', 0]) {
      expect(isUtcTimestamp(bad), String(bad)).toBe(false);
    }
  });
});

describe('completion rule', () => {
  const requirement = { challengeIds: ['predict-order', 'fix-empty-pop'] };
  const status = (change: Partial<ModuleProgress>) => deriveModuleStatus({ ...moduleProgress, ...change }, requirement);

  it('passes two of three correct answers and fails one', () => {
    expect(toQuizScore(2, 3)).toBe(QUIZ_PASS_SCORE);
    expect(toQuizScore(1, 3)).toBeLessThan(QUIZ_PASS_SCORE);
    expect(toQuizScore(3, 5)).toBeLessThan(QUIZ_PASS_SCORE);
    expect(() => toQuizScore(4, 3)).toThrow(RangeError);
    expect(() => toQuizScore(0, 0)).toThrow(RangeError);
  });

  it('needs the demo, every challenge and a passing quiz', () => {
    expect(deriveModuleStatus(undefined, requirement)).toBe('not_started');
    expect(status({ completedLessonIds: [], passedChallengeIds: [], bestScore: 0 })).toBe('opened');
    expect(status({})).toBe('completed');
    expect(status({ bestScore: 67 })).toBe('completed');
    expect(status({ bestScore: 66 })).toBe('in_progress');
    expect(status({ completedLessonIds: ['staging'] })).toBe('in_progress');
    expect(status({ passedChallengeIds: ['predict-order'] })).toBe('in_progress');
    expect(deriveModuleStatus(moduleProgress, { challengeIds: [] })).toBe('in_progress');
  });
});

describe('progress records', () => {
  it('accepts the documented fixtures', () => {
    expect(errorsOf(parseProgressRecord(record))).toEqual([]);
    expect(errorsOf(parsePutProgressRequest(putFixture))).toEqual([]);
    expect(errorsOf(parseExportEnvelope(exportFixture))).toEqual([]);
    expect(errorsOf(parseUserProgressBundle(bundleFixture))).toEqual([]);
    expect(errorsOf(parseProgressRecords(conflictFixture.current.records))).toEqual([]);
    expect(conflictFixture.error.code in API_ERROR_META).toBe(true);
  });

  it.each([
    ['moduleId', 'Z99'],
    ['contentVersion', 0],
    ['completedLessonIds', ['demo', 'demo']],
    ['completedLessonIds', ['=IMPORTXML("x")']],
    ['completedLessonIds', Array.from({ length: 41 }, (_, index) => `lesson-${index}`)],
    ['bestScore', 101],
    ['bestScore', 66.7],
    ['passedChallengeIds', 'one'],
    ['bookmark', 'true'],
    ['lastCheckpoint', '+cmd'],
    ['lastCheckpoint', 'x'.repeat(129)],
    ['revision', -1],
    ['updatedAt', 'yesterday'],
  ])('rejects %s = %j', (key, value) => {
    const errors = errorsOf(parseProgressRecord({ ...record, [key]: value }));
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain(`record.${key}`);
  });

  it('rejects missing, unknown and duplicate data without echoing it', () => {
    const { bookmark: _bookmark, ...incomplete } = record;
    expect(errorsOf(parseProgressRecord(incomplete))).toEqual(['record.bookmark: required']);
    expect(errorsOf(parseProgressRecord({ ...record, privateNote: 'x' })).join()).not.toContain('privateNote');
    expect(errorsOf(parseProgressRecord({ ...record, privateNote: 'x' }))).toHaveLength(1);
    expect(errorsOf(parseProgressRecord(null))).toHaveLength(1);
    expect(errorsOf(parseProgressRecords([record, record]))).toHaveLength(1);
    expect(errorsOf(parseProgressRecords([record, null]))).toHaveLength(1);
    expect(errorsOf(parseProgressRecords({}))).toHaveLength(1);
    expect(errorsOf(parseProgressRecords(Array(42).fill(record)))).toHaveLength(1);
  });
});

describe('stored bundle', () => {
  const withBundle = (change: object) => errorsOf(parseUserProgressBundle({ ...bundleFixture, ...change }));
  const withModule = (change: object) => withBundle({ modules: { A03: { ...moduleProgress, ...change } } });

  it('accepts an account namespace made from an internal ID', () => {
    expect(withBundle({ namespace: 'user:u_01HEXAMPLE' })).toEqual([]);
    expect(withModule({ bookmarkChangedAtRevision: 3 })).toEqual([]);
  });

  it('refuses damaged or foreign data', () => {
    expect(errorsOf(parseUserProgressBundle('{}'))).toHaveLength(1);
    expect(withBundle({ schemaVersion: 2 })).toEqual(['bundle.schemaVersion: unsupported version']);
    expect(withBundle({ namespace: 'user:someone@example.com' })).toHaveLength(1);
    expect(withBundle({ namespace: 'other' })).toHaveLength(1);
    expect(withBundle({ revision: -1 })).toHaveLength(1);
    expect(withBundle({ updatedAt: '' })).toHaveLength(1);
    expect(withBundle({ modules: [] })).toHaveLength(1);
    expect(withBundle({ modules: { A03: null } })).toHaveLength(1);
    expect(withBundle({ modules: { A01: moduleProgress } })).toEqual(['bundle.modules.A01: key does not match moduleId']);
    expect(withBundle({ modules: { evil: moduleProgress } })).toHaveLength(1);
    expect(withModule({ openedAt: 'x' })).toHaveLength(1);
    expect(withModule({ bookmarkChangedAtRevision: -1 })).toHaveLength(1);
    expect(withModule({ bestScore: 200 })).toHaveLength(1);
    expect(withModule({ note: 1 })).not.toEqual([]);
  });

  it('checks activity entries and their limit', () => {
    const entry = bundleFixture.activity[0]!;
    expect(withBundle({ activity: 'none' })).toHaveLength(1);
    expect(withBundle({ activity: Array(201).fill(entry) })).toHaveLength(1);
    expect(withBundle({ activity: [null] })).toHaveLength(1);
    expect(withBundle({ activity: [{ ...entry, kind: 'hacked' }] })).toHaveLength(1);
    expect(withBundle({ activity: [{ ...entry, refId: '<b>' }] })).toHaveLength(1);
  });
});

describe('export and API requests', () => {
  it('refuses exports that are foreign, newer or damaged', () => {
    const change = (patch: object) => errorsOf(parseExportEnvelope({ ...exportFixture, ...patch }));
    expect(errorsOf(parseExportEnvelope([]))).toHaveLength(1);
    expect(change({ format: 'other' })).toEqual(['export.format: not a progress export']);
    expect(change({ schemaVersion: 99 })).toEqual(['export.schemaVersion: unsupported version']);
    expect(change({ exportedAt: 1, source: 'x', locale: 'fr', records: null })).toHaveLength(4);
  });

  it('validates PUT /me/progress and takes no identity from the body', () => {
    const change = (patch: object) => errorsOf(parsePutProgressRequest({ ...putFixture, ...patch }));
    expect(errorsOf(parsePutProgressRequest(null))).toHaveLength(1);
    expect(change({ apiVersion: 2 })).toEqual(['body.apiVersion: unsupported version']);
    expect(change({ baseRevision: 1.5, idempotencyKey: 'again' })).toHaveLength(2);
    expect(change({ records: [] })).toHaveLength(1);
    expect(change({ records: 'x' })).toHaveLength(1);
    expect(change({ userId: 'u_other' })).toHaveLength(1);
  });

  it('validates the sign-in and deletion requests', () => {
    const login = { challengeId, credential, locale: 'id', syncConsent: false };
    expect(errorsOf(parseGoogleAuthRequest(login))).toEqual([]);
    expect(errorsOf(parseGoogleAuthRequest(undefined))).toHaveLength(1);
    expect(
      errorsOf(parseGoogleAuthRequest({ challengeId: 'short', credential: 'a.b', locale: 'x', syncConsent: 1 })),
    ).toHaveLength(4);
    expect(errorsOf(parseGoogleAuthRequest({ ...login, credential: `a.b.${'c'.repeat(9000)}` }))).toHaveLength(1);

    expect(errorsOf(parseAuthChallengeRequest({ purpose: 'login' }))).toEqual([]);
    expect(errorsOf(parseAuthChallengeRequest({ purpose: 'delete_account' }))).toEqual([]);
    expect(errorsOf(parseAuthChallengeRequest({ purpose: 'admin' }))).toHaveLength(1);
    expect(errorsOf(parseAuthChallengeRequest(null))).toHaveLength(1);

    expect(errorsOf(parseDeleteAccountRequest({ confirm: 'DELETE', challengeId, credential }))).toEqual([]);
    expect(errorsOf(parseDeleteAccountRequest({ confirm: 'yes', challengeId: '', credential: 1 }))).toHaveLength(3);
    expect(errorsOf(parseDeleteAccountRequest(null))).toHaveLength(1);
  });

  it('matches the endpoints and sheet columns in the master prompt', () => {
    expect(Object.values(API_ENDPOINTS).map(({ method, path }) => `${method} ${path}`)).toEqual([
      'GET /health', 'POST /auth/challenge', 'POST /auth/google', 'GET /me', 'POST /auth/logout',
      'GET /me/progress', 'PUT /me/progress', 'GET /me/export', 'DELETE /me',
    ]);
    expect(SHEETS_SCHEMA.Users.join()).toBe('user_id,created_at,updated_at,locale,sync_consent_at,schema_version');
    expect(SHEETS_SCHEMA.Progress.join()).toBe(
      'user_id,module_id,content_version,completed_lesson_ids,best_score,passed_challenge_ids,bookmark,last_checkpoint,revision,updated_at',
    );
  });
});
