import type { ModuleId } from '@pahamin/contracts';
import { appConfig } from './config';

const { apiBaseUrl, googleClientId } = appConfig;
/** Without a working login nobody could unlock anything, so the gate and guest limits only apply when it is set up. */
export const loginEnabled =
  !!googleClientId && /^(https:\/\/|http:\/\/(localhost|127\.0\.0\.1)(:|\/|$))/.test(apiBaseUrl);

/** One beginner lab per domain. Everything else needs an account. */
export const GUEST_MODULES: readonly ModuleId[] = ['A01', 'B05', 'C02', 'D01', 'E07', 'F01'];

// Remembers only the "continue as guest" choice for this tab. The session token is never stored.
const KEY = 'nalar-guest';
export function readGuestChoice() {
  try {
    return sessionStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}
export function saveGuestChoice(guest: boolean) {
  try {
    if (guest) sessionStorage.setItem(KEY, '1');
    else sessionStorage.removeItem(KEY);
  } catch {
    /* Storage blocked: the gate simply shows again after a reload. */
  }
}
