import {
  createContext,
  useContext,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  createMemoryBackend,
  createProgressStore,
  createStorageBackend,
  DEFAULT_PREFERENCES,
  createEmptyBundle,
  type ProgressStore,
  createSyncClient,
  computeMergePreview,
  applyConflictResolution,
} from '@pahamin/storage';
import {
  parseProgressRecords,
  type LocalPreferences,
  type UserProgressBundle,
  type StorageNamespace,
  type GoogleAuthResponse,
  type SyncState,
  type ConflictResolution,
  type ProgressRecord,
  type ModuleId,
} from '@pahamin/contracts';
import { appConfig } from '../config';
import { GUEST_MODULES, loginEnabled, readGuestChoice, saveGuestChoice } from '../access';
import { Emblem, FULL_NAME } from '../brand';
import { CONTENT_LOADERS } from '@pahamin/content';

type Mutation = (store: ProgressStore, ns: StorageNamespace) => Promise<UserProgressBundle>;
type Conflict = { records: ProgressRecord[]; revision: number };
function useModel() {
  const [prefs, setPrefs] = useState<LocalPreferences>(DEFAULT_PREFERENCES);
  const [bundle, setBundle] = useState(() => createEmptyBundle('guest', new Date().toISOString()));
  const [requirements, setRequirements] = useState<Partial<Record<ModuleId, string[]>>>({});
  useEffect(() => {
    let active = true;
    for (const module of Object.values(bundle.modules)) {
      const id = module.moduleId;
      const load = CONTENT_LOADERS[id];
      if (!load || requirements[id] || !module.passedChallengeIds.length) continue;
      void load()
        .then((content) => {
          if (active) setRequirements((old) => ({ ...old, [id]: content.challenges.map((ch) => ch.id) }));
        })
        .catch(() => {
          /* An unavailable lesson must never count as completed. */
        });
    }
    return () => {
      active = false;
    };
  }, [bundle.modules, requirements]);
  const [degraded, setDegraded] = useState(false);
  const [ready, setReady] = useState(false);
  const [corrupt, setCorrupt] = useState(false);
  const [presentation, setPresentation] = useState(false);
  const [glossary, setGlossary] = useState(false);
  const [announcement, announce] = useState('');
  const [session, setSession] = useState<GoogleAuthResponse | null>(null);
  const [guest, setGuest] = useState(readGuestChoice);
  const [notice, notify] = useState('');
  /** The server session ran out. The lab stays open and only sync waits for a new sign-in. */
  const [stale, setStale] = useState(false);
  const [sync, setSync] = useState<SyncState>('local_only');
  const [conflict, setConflict] = useState<Conflict | null>(null);
  const [generation, markDirty] = useState(0);
  const [busy, setBusy] = useState(false);
  const store = useRef<ProgressStore | null>(null);
  const pending = useRef(Promise.resolve());
  const account = useRef(session);
  const locale = prefs.locale;
  /** A visitor who has not signed in, on a build where signing in is possible. */
  const limited = loginEnabled && !session;
  const gated = limited && !guest;
  const unlocked = (id: ModuleId) => !limited || GUEST_MODULES.includes(id);
  function chooseGuest(next: boolean) {
    saveGuestChoice(next);
    setGuest(next);
    notify('');
  }
  const t = (id: string, en: string) => (locale === 'id' ? id : en);
  const [systemDark, setSystemDark] = useState(
    () => !!window.matchMedia?.('(prefers-color-scheme: dark)').matches,
  );
  const dark = prefs.theme === 'dark' || (prefs.theme === 'system' && systemDark);
  useEffect(() => {
    const media = window.matchMedia?.('(prefers-color-scheme: dark)');
    const update = () => setSystemDark(!!media?.matches);
    media?.addEventListener('change', update);
    return () => media?.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    const root = document.documentElement;
    root.lang = locale;
    Object.assign(root.dataset, {
      theme: dark ? 'dark' : 'light',
      motion: prefs.motion,
      scale: prefs.textScale,
      presentation: String(presentation),
    });
  }, [locale, dark, prefs, presentation]);
  useEffect(() => {
    let active = true;
    void (async () => {
      const db = createProgressStore(await createStorageBackend());
      const [saved, data] = await Promise.all([db.loadPreferences(), db.loadBundle('guest')]);
      if (active) {
        store.current = db;
        setDegraded(db.backend.degraded);
        setPrefs(saved);
        setBundle(data.bundle);
        setCorrupt(data.recoveredFromCorrupt);
        setReady(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);
  function enqueue(job: (db: ProgressStore) => Promise<void>) {
    pending.current = pending.current
      .then(() => job(store.current!))
      .catch(() => {
        setSync('failed');
        announce(t('Operasi gagal. Coba lagi.', 'Operation failed. Try again.'));
      })
      .finally(() => setDegraded(!!store.current?.backend.degraded));
    return pending.current;
  }
  function preferences(p: Partial<LocalPreferences>) {
    setPrefs((old) => ({ ...old, ...p }));
    void enqueue(async (db) => {
      await db.savePreferences(p);
    });
  }
  const ns = bundle.namespace;
  function change(job: Mutation, dirty = true) {
    return enqueue(async (db) => {
      if (account.current !== session) return;
      const next = await job(db, ns);
      if (account.current !== session) return;
      setBundle(next);
      if (dirty && session?.user.syncConsentAt) {
        setSync(stale ? 'needs_login' : 'pending');
        markDirty((n) => n + 1);
      }
      if (!dirty) setSync('local_only');
    });
  }
  function expireSession() {
    setStale(true);
    setConflict(null);
    if (session?.user.syncConsentAt) setSync('needs_login');
  }
  function connect(next: GoogleAuthResponse | null, includeGuest = false) {
    account.current = next;
    setConflict(null);
    setStale(false);
    if (!next) {
      // Leave at once. Queued work, such as a slow sync, must not keep the account on screen.
      setSession(null);
      setBundle(createEmptyBundle('guest', new Date().toISOString()));
      setSync('local_only');
      setPresentation(false);
      chooseGuest(false);
    }
    return enqueue(async (db) => {
      const namespace: StorageNamespace = next ? (('user:' + next.user.userId) as StorageNamespace) : 'guest';
      const loaded = await db.loadBundle(namespace);
      let data = loaded.bundle;
      if (next && includeGuest) {
        const imported = await db.importJson(
          namespace,
          JSON.stringify(await db.exportBundle('guest', locale)),
        );
        if (imported.ok) data = imported.bundle;
      }
      if (account.current !== next) return;
      setCorrupt(loaded.recoveredFromCorrupt);
      setBundle(data);
      if (next) {
        setSession(next);
        chooseGuest(false);
      }
      setSync(next?.user.syncConsentAt ? 'pending' : 'local_only');
    });
  }
  const expire = useEffectEvent(expireSession);
  useEffect(() => {
    if (!session) return;
    const timer = setTimeout(() => expire(), Math.max(0, Date.parse(session.expiresAt) - Date.now()));
    return () => clearTimeout(timer);
  }, [session]);
  function synchronize(resolution?: ConflictResolution) {
    if (!session?.user.syncConsentAt || busy || stale) return;
    if (resolution?.strategy === 'cancel') {
      setConflict(null);
      setSync('local_only');
      return;
    }
    setBusy(true);
    void enqueue(async (db) => {
      if (account.current !== session) return;
      // Prepare the merge in memory so a rejected write never erases a local edit.
      const staging = createProgressStore(createMemoryBackend());
      let awaitingSheet = false;
      const client = createSyncClient({
        apiBaseUrl: appConfig.apiBaseUrl,
        store: staging,
        fetchImpl: async (url, options) => {
          const res = await fetch(url, {
            ...options,
            cache: 'no-store',
            redirect: 'error',
            signal: AbortSignal.timeout(10000),
          });
          if (options?.method === 'PUT' && res.ok) {
            const result = await res.clone().json();
            if (!parseProgressRecords(result.records).ok || !Number.isSafeInteger(result.revision))
              throw Error();
            awaitingSheet = result.status === 'pending';
          }
          return res;
        },
      });
      const cloud = conflict ?? (await client.pull(ns, session.sessionToken));
      if (account.current !== session) return;
      if ('state' in cloud) {
        if (cloud.state === 'needs_login') expireSession();
        else setSync('failed');
        return;
      }
      if (!parseProgressRecords(cloud.records).ok || !Number.isSafeInteger(cloud.revision)) throw Error();
      const local = (await db.loadBundle(ns)).bundle;
      const preview = computeMergePreview(local.modules, cloud.records);
      if (preview.conflicts.length && !resolution) {
        setConflict(cloud);
        setSync('conflict');
        return;
      }
      const records = applyConflictResolution(
        local.modules,
        cloud.records,
        resolution ?? { strategy: 'merge', choices: {} },
      );
      if (!records) return;
      setConflict(null);
      if (
        resolution?.strategy === 'keep_cloud' ||
        JSON.stringify(records) === JSON.stringify(cloud.records)
      ) {
        setBundle(await db.applyCloudRecords(ns, cloud.revision, records));
        setSync('status' in cloud && cloud.status === 'pending' ? 'pending' : 'synced');
        return;
      }
      await staging.applyCloudRecords(ns, cloud.revision, records);
      const outcome = await client.push(ns, session.sessionToken);
      if (account.current !== session) return;
      if (outcome.state === 'needs_login') {
        expireSession();
        return;
      }
      if (outcome.state === 'conflict')
        setConflict({ revision: outcome.cloudRevision, records: outcome.cloudRecords });
      if (outcome.state === 'synced') {
        const result = await staging.exportBundle(ns, locale);
        setBundle(await db.applyCloudRecords(ns, outcome.revision, result.records));
      }
      setSync(awaitingSheet ? 'pending' : outcome.state);
    }).finally(() => setBusy(false));
  }
  const autoSync = useEffectEvent(() => {
    if (sync === 'pending' || sync === 'failed') synchronize();
  });
  useEffect(() => {
    const online = () => autoSync();
    window.addEventListener('online', online);
    return () => window.removeEventListener('online', online);
  }, []);
  useEffect(() => {
    if (sync !== 'pending' || !session || conflict) return;
    const timer = setTimeout(() => autoSync(), 1200);
    return () => clearTimeout(timer);
  }, [generation, session, sync, conflict]);
  function download() {
    void enqueue(async (db) => {
      const data = await db.exportBundle(ns, locale);
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
      a.download = 'pahamin-progress.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
  }
  return {
    requirements,
    prefs,
    locale,
    t,
    preferences,
    dark,
    bundle,
    ready,
    corrupt,
    degraded,
    change,
    download,
    presentation,
    setPresentation,
    glossary,
    setGlossary,
    announcement,
    announce,
    session,
    stale,
    limited,
    gated,
    unlocked,
    enterAsGuest: () => {
      notify('');
      chooseGuest(true);
    },
    requestLogin: () => chooseGuest(false),
    notice,
    notify,
    connect,
    sync,
    synchronize,
    busy,
    conflict,
  };
}
const Context = createContext<ReturnType<typeof useModel> | null>(null);
export function AppProvider({ children }: { children: ReactNode }) {
  const model = useModel();
  return (
    <Context.Provider value={model}>
      {model.ready ? children : (
        <div className="boot" aria-live="polite">
          <Emblem />
          <strong>{appConfig.productName}</strong>
          <span lang="id">{FULL_NAME}</span>
        </div>
      )}
      <div className="sr" aria-live="polite">
        {model.announcement}
      </div>
    </Context.Provider>
  );
}
export function useApp() {
  return useContext(Context)!;
}
