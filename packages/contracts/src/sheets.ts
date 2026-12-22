export const SHEETS_SCHEMA_VERSION = 1;

/** Exact header rows. The adapter refuses to write when a tab does not match. */
export const SHEETS_SCHEMA = {
  Users: ['user_id', 'created_at', 'updated_at', 'locale', 'sync_consent_at', 'schema_version'],
  Progress: [
    'user_id',
    'module_id',
    'content_version',
    'completed_lesson_ids',
    'best_score',
    'passed_challenge_ids',
    'bookmark',
    'last_checkpoint',
    'revision',
    'updated_at',
  ],
} as const;

export type SheetTab = keyof typeof SHEETS_SCHEMA;
export type SheetRow<T extends SheetTab> = Record<(typeof SHEETS_SCHEMA)[T][number], string | number | boolean>;

export const SHEETS_VALUE_INPUT_OPTION = 'RAW';
export const SHEETS_LIST_SEPARATOR = ',';
