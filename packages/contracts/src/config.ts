import { DEFAULT_LOCALE } from './locale.ts';
import type { Locale } from './locale.ts';

export type AppConfig = {
  productName: string;
  defaultLocale: Locale;
  /** Empty string means no backend is configured: the app runs in guest mode only. */
  apiBaseUrl: string;
  /** Public OAuth web client ID. Empty string hides Google sign-in. */
  googleClientId: string;
};

export const APP_CONFIG: Readonly<AppConfig> = Object.freeze({
  productName: 'Paham.in',
  defaultLocale: DEFAULT_LOCALE,
  apiBaseUrl: '',
  googleClientId: '',
});

/** Public build-time variables. Everything here ends up readable in the shipped bundle. */
export type PublicEnv = {
  VITE_APP_NAME?: string;
  VITE_API_BASE_URL?: string;
  VITE_GOOGLE_CLIENT_ID?: string;
};

export function createAppConfig(env: PublicEnv = {}): Readonly<AppConfig> {
  return Object.freeze({
    ...APP_CONFIG,
    productName: env.VITE_APP_NAME?.trim() || APP_CONFIG.productName,
    apiBaseUrl: (env.VITE_API_BASE_URL?.trim() ?? '').replace(/\/+$/, ''),
    googleClientId: env.VITE_GOOGLE_CLIENT_ID?.trim() ?? '',
  });
}
