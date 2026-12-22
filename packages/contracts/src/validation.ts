/** Small hand-written validation kit, so the browser and the Worker share one zero-dependency path. */
export type ValidationResult<T> = { ok: true; value: T } | { ok: false; errors: string[] };

export type UnknownRecord = Record<string, unknown>;

/** Must start alphanumeric: an ID can therefore never be read as a spreadsheet formula. */
export const SAFE_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/;
export const CHECKPOINT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:/-]{0,127}$/;
const UTC_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/;

export function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isIntegerIn(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= min && value <= max;
}

/** Accepts only real UTC instants: `2026-02-30T00:00:00Z` is refused rather than rolled over. */
export function isUtcTimestamp(value: unknown): value is string {
  if (typeof value !== 'string' || !UTC_PATTERN.test(value)) return false;
  const time = Date.parse(value);
  return !Number.isNaN(time) && new Date(time).toISOString().slice(0, 19) === value.slice(0, 19);
}

export function isSafeId(value: unknown): value is string {
  return typeof value === 'string' && SAFE_ID_PATTERN.test(value);
}

export function isUniqueIdList(value: unknown, maxItems: number): value is string[] {
  return (
    Array.isArray(value) &&
    value.length <= maxItems &&
    value.every(isSafeId) &&
    new Set(value).size === value.length
  );
}

/** Reports missing and unexpected keys. Unknown keys are refused so they never reach storage. */
export function checkKeys(
  value: UnknownRecord,
  required: readonly string[],
  optional: readonly string[],
  path: string,
): string[] {
  const missing = required.filter((key) => !Object.hasOwn(value, key));
  const unexpected = Object.keys(value).filter((key) => !required.includes(key) && !optional.includes(key));
  return [
    ...missing.map((key) => `${path}.${key}: required`),
    ...(unexpected.length > 0 ? [`${path}: ${unexpected.length} unexpected key(s)`] : []),
  ];
}
