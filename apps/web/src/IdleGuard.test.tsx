import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { IDLE_LIMIT_MS, IdleGuard } from './IdleGuard';

const signOut = vi.hoisted(() => vi.fn<(message?: string) => void>());
const app = vi.hoisted(() => ({ session: {} as object | null, t: (id: string) => id }));
vi.mock('./auth', () => ({ useSignOut: () => signOut }));
vi.mock('./context/AppContext', () => ({ useApp: () => app }));

const MINUTE = 60_000;
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const warning = () => screen.queryByRole('alert');
let visibility: DocumentVisibilityState = 'visible';

beforeEach(() => {
  vi.useFakeTimers();
  app.session = {};
  visibility = 'visible';
  vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() => visibility);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  signOut.mockClear();
});

it('warns for the last minute and signs out exactly once after ten idle minutes', () => {
  render(<IdleGuard />);
  wait(9 * MINUTE - 1000);
  expect(warning()).toBeNull();
  wait(1000);
  expect(warning()).toBeVisible();
  wait(MINUTE - 1000);
  expect(signOut).not.toHaveBeenCalled();
  wait(1000);
  expect(signOut).toHaveBeenCalledOnce();
  expect(signOut).toHaveBeenCalledWith(expect.stringContaining('10 menit'));
  wait(30 * MINUTE);
  fireEvent.keyDown(window, { key: 'a' });
  expect(signOut).toHaveBeenCalledOnce();
});
it.each(['pointerDown', 'keyDown', 'wheel', 'touchMove', 'input'] as const)('stays signed in on %s', (event) => {
  render(<IdleGuard />);
  for (let i = 0; i < 12; i++) {
    wait(5 * MINUTE);
    fireEvent[event](document.body);
  }
  expect(signOut).not.toHaveBeenCalled();
});
it('counts real pointer movement but not repeated events at one spot', () => {
  render(<IdleGuard />);
  const move = (screenX: number) =>
    act(() => window.dispatchEvent(new MouseEvent('pointermove', { screenX, screenY: 5 })));
  for (let i = 0; i < 20; i++) {
    wait(MINUTE);
    move(i);
  }
  expect(signOut).not.toHaveBeenCalled();
  for (let i = 0; i < 10; i++) {
    wait(MINUTE);
    move(19);
  }
  expect(signOut).toHaveBeenCalledOnce();
});
it('counts the very first pointer movement after signing in', () => {
  render(<IdleGuard />);
  wait(6 * MINUTE);
  act(() => window.dispatchEvent(new MouseEvent('pointermove', { screenX: 1, screenY: 5 })));
  wait(6 * MINUTE);
  expect(signOut).not.toHaveBeenCalled();
});
it('drops the warning and restarts the full ten minutes after activity', () => {
  render(<IdleGuard />);
  wait(9.5 * MINUTE);
  fireEvent.pointerDown(screen.getByRole('button', { name: 'Saya masih di sini' }));
  expect(warning()).toBeNull();
  wait(IDLE_LIMIT_MS - 1000);
  expect(signOut).not.toHaveBeenCalled();
  wait(1000);
  expect(signOut).toHaveBeenCalledOnce();
});
it('signs out when a sleeping device wakes late, even if the first event is a key press', () => {
  render(<IdleGuard />);
  // Timers do not run while the device sleeps: only the clock moves.
  vi.setSystemTime(Date.now() + 3 * 60 * MINUTE);
  fireEvent.keyDown(window, { key: 'a' });
  expect(signOut).toHaveBeenCalledOnce();
});
it('treats coming back to the tab in time as activity, but not leaving it', () => {
  render(<IdleGuard />);
  wait(8 * MINUTE);
  visibility = 'hidden';
  fireEvent(document, new Event('visibilitychange'));
  wait(MINUTE);
  expect(warning()).toBeVisible();
  visibility = 'visible';
  fireEvent(document, new Event('visibilitychange'));
  wait(9 * MINUTE - 1000);
  expect(signOut).not.toHaveBeenCalled();
});
it('survives a device clock that moves backwards', () => {
  render(<IdleGuard />);
  vi.setSystemTime(Date.now() - 5 * 60 * MINUTE);
  wait(IDLE_LIMIT_MS - 1000);
  expect(signOut).not.toHaveBeenCalled();
  wait(2000);
  expect(signOut).toHaveBeenCalledOnce();
});
it('does nothing for guests and starts a fresh count at each sign-in', () => {
  app.session = null;
  const view = render(<IdleGuard />);
  wait(60 * MINUTE);
  expect(signOut).not.toHaveBeenCalled();
  app.session = {};
  view.rerender(<IdleGuard />);
  wait(IDLE_LIMIT_MS - 1000);
  expect(signOut).not.toHaveBeenCalled();
  wait(1000);
  expect(signOut).toHaveBeenCalledOnce();
});
