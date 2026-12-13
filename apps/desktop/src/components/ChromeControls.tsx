import { useEffect, useRef, useState } from 'react';
import { createSaveWord, SAVED_FADE_MS, type SaveWord } from '../store/saveWord';
import { subscribeSyncStatus, subscribeTooLarge, subscribeRejected, subscribePullDiagnostic, type SyncStatus, type TooLargeRecord, type RejectedRecord, type PullDiagnostic } from '../store/sync';
import { subscribeStorageFailed, subscribeStorageNearFull } from '../store/storageHealth';
import { subscribe as subscribePersistence, hasDirtyRecords } from '../store/persistence';
import { subscribeCurrentUser } from '../store/currentUser';
import { useDeskLexicon } from '../store/deskLexicon';
import { syncNoticeText } from '../store/syncNotice';

// CD2 S3 — SyncIndicator/FullscreenToggle, MOVED here verbatim from App.tsx
// (their original home) so BOTH App.tsx's own corner cluster AND the
// Cascade's Settings category panel (site-wide account/session settings,
// "what exists today — invent nothing") can mount the exact same two
// controls without a circular import: App.tsx renders JournalEntry/
// PageEditor/ScriptEditor, which mount components/Cascade.tsx, which needs
// these two components — importing them back FROM App.tsx would create
// App.tsx -> JournalEntry.tsx -> Cascade.tsx -> App.tsx. This shared,
// lower-level module breaks the cycle; behavior is byte-identical to the
// pre-CD2 versions, moved, not rewritten.

// AB1 S4 — "make 'saved' silent (only a save failure should speak)," the
// constitution's own words (the-desk-design.md Part 1: "Saving is assumed").
// 'synced' and 'pending' are the assumed-working states and now render
// nothing; only 'offline' (the closest this app has to a save failure —
// local data is fine, but the remote round-trip isn't happening) still
// speaks. Applied globally (not gated to DeskFrame) since it's a
// constitutional rule, not a frame-specific one, and only ever REMOVES a
// benign status string — no harness asserts its old always-on text.
export function SyncIndicator() {
  const [status, setStatus] = useState<SyncStatus>('pending');
  useEffect(() => subscribeSyncStatus(setStatus), []);
  // ITEM 203 - a record too large to sync speaks too: it is not "offline" (everything else DID sync), it is one named
  // page that cannot travel. Offline still wins while the network is down - it is the broader truth.
  const [tooLarge, setTooLarge] = useState<readonly TooLargeRecord[]>([]);
  useEffect(() => subscribeTooLarge(setTooLarge), []);
  // STORAGE-FULL STEP 1 - the closest thing this app has to an ACTIVE save failure: this device's own write, not the
  // network's. It outranks every other notice below (storageHealth.ts / syncNotice.ts carry the reasoning).
  const [storageFailed, setStorageFailed] = useState(false);
  useEffect(() => subscribeStorageFailed((names) => setStorageFailed(names.length > 0)), []);
  const [storageNearFull, setStorageNearFull] = useState(false);
  useEffect(() => subscribeStorageNearFull(setStorageNearFull), []);
  // which failed-storage state this is: records still unpushed (persistence's subscribe, which markClean fires too), and whether there is an account to reach [ChromeControls §1]
  const [dirty, setDirty] = useState(() => hasDirtyRecords());
  useEffect(() => subscribePersistence(() => setDirty(hasDirtyRecords())), []);
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => subscribeCurrentUser((user) => setSignedIn(user !== null)), []);
  // ITEM 224(a) — a record the server refused to store: the same 'network is fine, one named thing is stuck' register.
  const [rejected, setRejected] = useState<readonly RejectedRecord[]>([]);
  useEffect(() => subscribeRejected(setRejected), []);
  // B10.1 (SAFETY NET) - a pull that carried pages the cache never showed, after one retry. Counts only.
  const [pullDiagnostic, setPullDiagnostic] = useState<PullDiagnostic | null>(null);
  useEffect(() => subscribePullDiagnostic(setPullDiagnostic), []);
  // TRUST T1 (Fable, Dec 1, 3:40 pm, option B) - "Saving…" while a save is out, "Saved" for about 2 seconds after it lands, then it fades (store/saveWord.ts holds the rules). It speaks ONLY when there is no warning below to give:
  // the warnings above (offline, too large, rejected, storage full) are untouched and win. It lives here, in the corner cluster and Settings' row, and nowhere near a page.
  const [saveWord, setSaveWord] = useState<SaveWord>(null);
  const saveRef = useRef<ReturnType<typeof createSaveWord> | null>(null);
  useEffect(() => { const sw = createSaveWord(setSaveWord); saveRef.current = sw; return () => { sw.dispose(); saveRef.current = null; }; }, []);
  useEffect(() => { saveRef.current?.update({ signedIn, status, dirty }); }, [signedIn, status, dirty]);
  const { t } = useDeskLexicon();
  const style = { fontSize: '0.75rem', color: 'var(--color-text-muted)' } as const;
  const text = syncNoticeText(status, tooLarge, rejected, storageFailed, storageNearFull, dirty, signedIn, t, pullDiagnostic);
  if (text === null) {
    if (saveWord === null) return null;
    // with reduced motion asked for, the word goes without a fade
    const reduced = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    return (
      <span
        role="status"
        aria-live="polite"
        data-save-word={saveWord}
        style={{ ...style, opacity: saveWord === 'fading' ? 0 : 1, transition: reduced ? 'none' : `opacity ${SAVED_FADE_MS}ms ease` }}
      >{saveWord === 'saving' ? t('syncSaving') : t('syncSaved')}</span>
    );
  }
  return (
    <span
      style={style}
      data-sync-too-large={status === 'offline' || storageFailed ? undefined : tooLarge.length}
      data-storage-failed={storageFailed ? 'true' : undefined}
      data-sync-rejected={storageFailed || status === 'offline' ? undefined : rejected.length}
      data-storage-near-full={storageFailed ? undefined : storageNearFull ? 'true' : undefined}
    >{text}</span>
  );
}

// Full-screen toggle (Fullscreen API). Works on desktop + Android and goes
// truly immersive in the installed PWA. iOS Safari doesn't support element
// fullscreen, so the button hides itself there (the iOS path is Add to Home
// Screen → standalone display).
export function FullscreenToggle() {
  // Use the real Fullscreen API where available (desktop + Android Chrome). iOS
  // Safari doesn't support element fullscreen, so there it falls back to an in-app
  // immersive mode — hide the rail/header/watermark and fill the dynamic viewport
  // — so "full screen" still maximizes the page on mobile. (True OS fullscreen on
  // iOS Safari isn't possible from the web; Add-to-Home-Screen standalone is.)
  const [apiSupported] = useState(() => {
    if (typeof document === 'undefined') return false;
    const el = document.documentElement as any;
    return !!(el.requestFullscreen || el.webkitRequestFullscreen);
  });
  const [isFs, setIsFs] = useState(false);
  const [immersive, setImmersive] = useState(false);

  useEffect(() => {
    const onChange = () => {
      const doc = document as any;
      setIsFs(!!(document.fullscreenElement || doc.webkitFullscreenElement));
    };
    document.addEventListener('fullscreenchange', onChange);
    document.addEventListener('webkitfullscreenchange', onChange as EventListener);
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      document.removeEventListener('webkitfullscreenchange', onChange as EventListener);
    };
  }, []);

  const toggle = () => {
    if (apiSupported) {
      const doc = document as any;
      const el = document.documentElement as any;
      const current = document.fullscreenElement || doc.webkitFullscreenElement;
      try {
        if (current) {
          const exit = document.exitFullscreen || doc.webkitExitFullscreen;
          if (exit) exit.call(document);
        } else {
          const req = el.requestFullscreen || el.webkitRequestFullscreen;
          const p = req && req.call(el);
          if (p && typeof p.catch === 'function') p.catch(() => {});
        }
      } catch {
        // denied — never block the app
      }
    } else {
      // iOS / unsupported: in-app immersive maximize.
      setImmersive(v => {
        const next = !v;
        document.documentElement.classList.toggle('app-immersive', next);
        return next;
      });
    }
  };

  const active = apiSupported ? isFs : immersive;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={active ? 'Exit full screen' : 'Enter full screen'}
      style={{ fontFamily: 'var(--font-ui)', fontSize: '0.75rem', color: 'var(--color-text-muted)', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}
    >
      {active ? 'Exit full screen' : 'Full screen'}
    </button>
  );
}
