// PARTS OF THE APP THAT WAIT UNTIL THEY ARE OPENED (fable-orders/first-load-dec24.md, Dec 24). A newcomer's browser fetched every room before her first word; these come down on their own file instead.
// The rules, held here: (1) nothing changes on the screen: once a part is here it draws at once, as before; (2) the rest comes by itself, one after another, when the page is up and the app is quiet, so a
// press a moment later opens at once and a writer whose connection drops still has every room; (3) a press on a part that is not here yet waits quietly, and if it cannot come there is one plain line and the
// press can be made again, never a white screen; (4) a release that has moved on serves no old part: she is told the app was updated (the stale notice, which keeps her words). The Page she writes on never waits.

import { useEffect, useState, type ComponentType } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { buildIsStale, getClientBuild } from '../store/clientBuild';
import { markStaleClient } from '../store/staleClient';
import { flushAll } from '../store/flushRegistry';
import { flushForReload } from '../store/persistence';

/** Every part that waits, with its place in the line: the most used is fetched first. */
const waiting: { rank: number; come: () => Promise<void> }[] = [];

/** The server's own front page, and the entry file it names now. null: it could not be read. */
async function served(): Promise<string | null> {
  try {
    const r = await fetch('./', { cache: 'no-store' });
    return r.ok ? /\/assets\/(index-[A-Za-z0-9_-]+)\.js/.exec(await r.text())?.[1] ?? '' : null;
  } catch { return null; }
}

/** A component in its own file, fetched when first asked for (or ahead of time, by comeByThemselves, lowest rank first). */
export function later<P extends object>(rank: number, load: () => Promise<ComponentType<P>>): ComponentType<P> {
  let held: ComponentType<P> | null = null;
  let coming: Promise<void> | null = null;
  const come = (): Promise<void> => {
    if (held) return Promise.resolve();
    coming ??= load().then((part) => { held = part; }, async (e: unknown) => {
      coming = null;
      if (buildIsStale(getClientBuild(), await served())) markStaleClient();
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
    return missing ? <Missing again={() => setTries((n) => n + 1)} /> : null;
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

let asked = false;
/** Once the page is up and quiet, the waiting parts come one after another. */
export function comeByThemselves(): void {
  if (asked) return;
  asked = true;
  const quiet = (then: () => void) => { if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(then, { timeout: 4000 }); else window.setTimeout(then, 800); };
  let line: typeof waiting | null = null, at = 0;
  const next = (): void => { line ??= [...waiting].sort((a, b) => a.rank - b.rank); const part = line[at++]; if (part) void part.come().catch(() => { /* asked for again at her press */ }).then(() => quiet(next)); };
  window.setTimeout(() => quiet(next), 1200);
}
