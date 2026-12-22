import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import * as storage from '@pahamin/storage';
import { App } from './App';

vi.mock('./config', () => ({
  appConfig: {
    productName: 'Paham.in',
    apiBaseUrl: 'https://api.example.test',
    googleClientId: 'test-client',
  },
}));
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  history.replaceState({}, '', '/');
});
it('uses a one-time challenge, isolates account data, resolves a cloud conflict and signs out', async () => {
  const backend = storage.createMemoryBackend();
  const store = storage.createProgressStore(backend);
  vi.spyOn(storage, 'createStorageBackend').mockResolvedValue(backend);
  const ns = 'user:demo';
  await store.setBookmark(ns, 'F01', true, 1);
  const data = await store.exportBundle(ns, 'id');
  const cloud = { ...data.records[0]!, bookmark: false, revision: 1 };
  const token = 'memory-only-test-session';
  const headers: string[] = [];
  const api = vi.fn<(url: string, opts: RequestInit) => Promise<Response>>(
    async (url: string, opts: RequestInit) => {
      const path = new URL(url).pathname;
      const json = JSON.parse(String(opts.body ?? '{}'));
      if (path === '/auth/challenge') return Response.json({ challengeId: 'one', nonce: 'nonce-one' });
      if (path === '/auth/google') {
        if (!json.syncConsent || json.challengeId !== 'one' || json.credential !== 'test-id') throw Error();
        return Response.json({
          user: { userId: 'demo', syncConsentAt: new Date().toISOString() },
          sessionToken: token,
          expiresAt: new Date(Date.now() + 60000).toISOString(),
        });
      }
      headers.push(new Headers(opts.headers).get('Authorization') ?? '');
      if (path === '/me/progress')
        return Response.json({ revision: 1, records: [cloud], status: 'committed' });
      return Response.json({ revoked: true });
    },
  );
  vi.stubGlobal('fetch', api);
  const initialize = vi.fn<(nonce: string) => void>();
  let callback: (data: { credential: string }) => void;
  vi.stubGlobal('google', {
    accounts: {
      id: {
        initialize: (opts: { callback: typeof callback; nonce: string }) => {
          callback = opts.callback;
          initialize(opts.nonce);
        },
        renderButton: (node: HTMLElement) => {
          const button = document.createElement('button');
          button.textContent = 'Google test';
          button.onclick = () => callback({ credential: 'test-id' });
          node.append(button);
        },
      },
    },
  });
  history.replaceState({}, '', '/#/settings');
  render(<App />);
  fireEvent.click(await screen.findByLabelText(/Saya setuju/));
  fireEvent.click(await screen.findByRole('button', { name: 'Google test' }));
  await screen.findByText(/Masuk dengan Google/);
  expect(initialize).toHaveBeenCalledWith('nonce-one');
  fireEvent.click(screen.getByRole('button', { name: 'Sinkronkan sekarang' }));
  fireEvent.click(await screen.findByRole('button', { name: 'Gunakan cloud' }));
  await screen.findByText(/Tersinkron/);
  expect((await store.loadBundle(ns)).bundle.modules.F01?.bookmark).toBe(false);
  expect(JSON.stringify(await store.loadBundle(ns))).not.toContain(token);
  expect(localStorage.length).toBe(0);
  expect(location.href).not.toContain(token);
  fireEvent.click(screen.getByRole('button', { name: 'Keluar' }));
  await waitFor(() => expect(screen.queryByText(/Masuk dengan Google/)).toBeNull());
  expect(headers).toEqual(['Bearer ' + token, 'Bearer ' + token]);
  expect((await store.loadBundle('guest')).bundle.modules).toEqual({});
});
