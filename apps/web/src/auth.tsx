import { useEffect, useEffectEvent, useRef, useState } from 'react';
import {
  API_ENDPOINTS,
  type AuthChallengeResponse,
  type GoogleAuthResponse,
  type DeleteAccountResponse,
} from '@pahamin/contracts';
import { useApp } from './context/AppContext';
import { appConfig } from './config';

async function request<T>(endpoint: keyof typeof API_ENDPOINTS, body?: object, token?: string): Promise<T> {
  const { method, path } = API_ENDPOINTS[endpoint];
  const res = await fetch(appConfig.apiBaseUrl + path, {
    method,
    redirect: 'error',
    cache: 'no-store',
    signal: AbortSignal.timeout(12000),
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw Error();
  return res.json();
}
type Identity = {
  initialize: (options: {
    client_id: string;
    nonce: string;
    callback: (data: { credential: string }) => void;
  }) => void;
  renderButton: (node: HTMLElement, options: object) => void;
};
function identity() {
  return (window as Window & { google?: { accounts: { id: Identity } } }).google?.accounts.id;
}
let script: Promise<void> | undefined;
function loadIdentity() {
  if (identity()) return Promise.resolve();
  return (script ??= new Promise<void>((resolve, reject) => {
    const el = document.createElement('script');
    el.src = 'https://accounts.google.com/gsi/client';
    el.async = true;
    el.onload = () => resolve();
    el.onerror = () => {
      script = undefined;
      reject(Error());
    };
    document.head.append(el);
  }));
}
export function GoogleButton({
  consent,
  includeGuest,
  remove = false,
  finished,
}: {
  consent: boolean;
  includeGuest: boolean;
  remove?: boolean;
  finished: (cleanup?: boolean) => void;
}) {
  const { t, session, connect, locale, change } = useApp();
  const ref = useRef<HTMLDivElement>(null);
  const [attempt, retry] = useState(0);
  const [failed, fail] = useState(false);
  const actions = useEffectEvent(() => ({ change, connect, finished }));
  useEffect(() => {
    const node = ref.current!;
    let active = true;
    let renew: ReturnType<typeof setTimeout> | undefined;

    async function prepare() {
      await loadIdentity();
      if (!active) return;
      const { challengeId, nonce, expiresAt } = await request<AuthChallengeResponse>('authChallenge', {
        purpose: remove ? 'delete_account' : 'login',
      });
      if (!active || !nonce) return;
      // A challenge lives five minutes. Fetch a new one before it lapses so an idle gate still works.
      const life = Date.parse(expiresAt) - Date.now();
      renew = setTimeout(() => retry((n) => n + 1), Math.max(30_000, (life || 300_000) - 30_000));
      const api = identity()!;
      api.initialize({
        client_id: appConfig.googleClientId,
        nonce,
        callback: async ({ credential }) => {
          if (!active) return;
          try {
            if (remove && session) {
              const result = await request<DeleteAccountResponse>(
                'deleteAccount',
                { credential, challengeId, confirm: 'DELETE' },
                session.sessionToken,
              );
              if (!result.deleted) throw Error();
              await actions().change((db, ns) => db.resetNamespace(ns), false);
              await actions().connect(null);
              actions().finished(result.spreadsheetCleanupPending);
            } else if (!remove) {
              const auth = await request<GoogleAuthResponse>('authGoogle', {
                credential,
                challengeId,
                locale,
                syncConsent: consent,
              });
              if (!active || !auth.sessionToken || !auth.user.userId) return;
              await actions().connect(
                { ...auth, user: { ...auth.user, syncConsentAt: consent ? auth.user.syncConsentAt : null } },
                false,
                includeGuest,
              );
              actions().finished();
            }
          } catch {
            if (active) fail(true);
          }
        },
      });
      api.renderButton(node, {
        theme: 'outline',
        size: 'large',
        locale,
        width: Math.min(400, node.clientWidth || 280),
      });
    }
    void prepare().catch(() => {
      if (active) fail(true);
    });
    return () => {
      active = false;
      clearTimeout(renew);
      node.replaceChildren();
    };
  }, [attempt, consent, includeGuest, locale, remove, session]);
  return (
    <>
      <div ref={ref} className="scroll googlebutton" />
      {failed && (
        <button
          onClick={() => {
            fail(false);
            retry(attempt + 1);
          }}
        >
          {t('Verifikasi gagal. Coba lagi', 'Verification failed. Retry')}
        </button>
      )}
    </>
  );
}
export function useSignOut() {
  const { t, session, connect, notify } = useApp();
  return async () => {
    let revoked = true;
    try {
      await request('logout', undefined, session?.sessionToken);
    } catch {
      revoked = false;
    }
    await connect(null);
    notify(
      revoked
        ? t('Anda sudah keluar.', 'You are signed out.')
        : t('Keluar lokal. Pencabutan sesi server gagal.', 'Signed out locally. Server revocation failed.'),
    );
  };
}
