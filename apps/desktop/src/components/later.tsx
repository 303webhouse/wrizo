// PARTS OF THE APP THAT WAIT UNTIL THEY ARE OPENED (fable-orders/first-load-dec24.md, Dec 24). A newcomer's browser fetched every room before her first word; these come down on their own file instead.
// The rules, held here: (1) nothing changes on the screen: once a part is here it draws at once, as before; (2) the rest comes by itself, one after another, when the page is up and the app is quiet, so a
// press a moment later opens at once and a writer whose connection drops still has every room; (3) a press on a part that is not here yet waits quietly, and if it cannot come there is one plain line and the
// press can be made again, never a white screen; (4) a release that has moved on serves no old part: she is told the app was updated (the stale notice, which keeps her words). The Page she writes on never waits.

import { useEffect, useRef, useState, type ComponentType } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon } from '../store/deskLexicon';
import { buildIsStale, getClientBuild } from '../store/clientBuild';
import { markStaleClient } from '../store/staleClient';
import { flushAll } from '../store/flushRegistry';
import { flushForReload } from '../store/persistence';
import { missed, waiting } from '../store/laterCode';

/** The server's own front page, and the entry file it names now. null: it could not be read. */
async function served(): Promise<string | null> {
  try {
    const r = await fetch('./', { cache: 'no-store' });
    return r.ok ? /\/assets\/(index-[A-Za-z0-9_-]+)\.js/.exec(await r.text())?.[1] ?? '' : null;
  } catch { return null; }
}

// a part that could not come: is it that the release has moved on?
missed.tell = async () => { if (buildIsStale(getClientBuild(), await served())) markStaleClient(); };

/** A component in its own file, fetched when first asked for (or ahead of time, by comeByThemselves, lowest rank first). `shut`: the part is a window over her page, so where it could not come the plain line stands
 *  over the page too, and is put away as the window would be. */
export function later<P extends object>(rank: number, load: () => Promise<ComponentType<P>>, shut?: (props: P) => void): ComponentType<P> {
  let held: ComponentType<P> | null = null;
  let coming: Promise<void> | null = null;
  const come = (): Promise<void> => {
    if (held) return Promise.resolve();
    coming ??= load().then((part) => { held = part; }, async (e: unknown) => {
      coming = null;
      await missed.tell();
      throw e;
    });
    return coming;
  };
  waiting.push({ rank, come });
  return function Later(props: P) {
    const [, setHere] = useState(false);
    const [tries, setTries] = useState(0);
    const [missing, setMissing] = useState(false);
    useEffect(() => {
      if (held) return undefined;
      let live = true;
      setMissing(false);
      // A browser may hold on to a fetch that failed until the page is loaded afresh: a second press that fails, with the server answering, loads it afresh (her words saved first; the address is kept).
      come().then(() => { if (live) setHere(true); }, async () => {
        if (tries > 0 && (await served()) !== null) {
          try { flushAll(); flushForReload(); } catch { /* storage is best-effort here, as everywhere */ }
          window.location.reload();
          return;
        }
        if (live) setMissing(true);
      });
      return () => { live = false; };
    }, [tries]);
    if (held) { const Part = held; return <Part {...props} />; }
    if (!missing) return null;
    const again = () => setTries((n) => n + 1);
    return shut ? <MissingOver again={again} shut={() => shut(props)} /> : <Missing again={again} />;
  };
}

function Missing({ again }: { again: () => void }) {
  const { t } = useDeskLexicon();
  return (
    <div className="wz-later" role="alert" data-later-missing="">
      <span>{t('laterMissing')}</span>
      <button type="button" className="wz-btn wz-primary" data-later-again="" onClick={again}>{t('laterAgain')}</button>
    </div>
  );
}

function MissingOver({ again, shut }: { again: () => void; shut: () => void }) {
  const away = useRef(shut);
  away.current = shut;
  useEffect(() => {
    const was = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.querySelector<HTMLElement>('[data-later-again]')?.focus();
    const key = (e: KeyboardEvent) => { if (e.key !== 'Escape') return; e.preventDefault(); e.stopPropagation(); away.current(); };
    window.addEventListener('keydown', key, true);
    return () => { window.removeEventListener('keydown', key, true); if (was?.isConnected) was.focus({ preventScroll: true }); };
  }, []);
  return createPortal(<div className="wz-later-over" data-later-over="" onPointerDown={(e) => { if (e.target === e.currentTarget) shut(); }}><Missing again={again} /></div>, document.body);
}

let asked = false;
/** Once the page is up and quiet, the waiting parts come one after another. */
export function comeByThemselves(): void {
  if (asked) return;
  asked = true;
  const quiet = (then: () => void) => { if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(then, { timeout: 4000 }); else window.setTimeout(then, 800); };
  // the line is read each time, not once: a part that waits inside another part's file joins it only when that file has come (the preset window, inside the preset picker)
  const sent = new Set<(typeof waiting)[number]>();
  const next = (): void => { const part = [...waiting].filter((p) => !sent.has(p)).sort((a, b) => a.rank - b.rank)[0]; if (part) { sent.add(part); void part.come().catch(() => { /* asked for again at her press */ }).then(() => quiet(next)); } };
  window.setTimeout(() => quiet(next), 1200);
}
