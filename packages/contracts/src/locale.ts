export const LOCALES = ['id', 'en'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'id';

export type LocalizedText = { id: string; en: string };
export type LocalizedMessages = Record<string, LocalizedText>;
export type MessageParams = Record<string, string | number>;

export function isLocale(value: unknown): value is Locale {
  return value === 'id' || value === 'en';
}

/**
 * Fills `{name}` placeholders. An unknown placeholder stays visible, so a missing
 * parameter shows up in review instead of rendering as an empty gap.
 */
export function formatMessage(text: LocalizedText, locale: Locale, params: MessageParams = {}): string {
  return text[locale].replace(/\{([a-zA-Z][a-zA-Z0-9_]*)\}/g, (placeholder, name: string) =>
    Object.hasOwn(params, name) ? String(params[name]) : placeholder,
  );
}
