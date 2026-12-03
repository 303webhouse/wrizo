// FLUX'S PAGE FOOT (Nick, Dec 2: wrizors-dec2/notes-dec2-flux-and-bugs.md A5-A7): one line under the page, "265 WORDS · 1 CONNECTION · PG 1/4", and one "+"
// right after the page number. The page's own top line and the row of squares under it are gone; the "+" opens the box beside the page that lists the
// connections (flux3/FluxDoc.tsx draws it). Distraction Free and the plain tracker keep their ruled lines and take the "+" alone. The words are the
// app's one count (store/wordCount.ts), handed in by the lane that draws them.
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { graftsOf, type GraftRow } from '../store/grafts';
import { subscribe } from '../store/persistence';
import { setFootBox, useFootBox } from './footBox';

/** The page's connections (the same list the Grafts pane shows), read again only when something stored changes: never per key. */
export function useConnections(entryId: string): GraftRow[] {
  const [tick, setTick] = useState(0);
  useEffect(() => subscribe(() => setTick((n) => n + 1)), []);
  return useMemo(() => {
    const g = graftsOf({ entryId });
    return [...g.Cards, ...g.Boards, ...g.Pages, ...g.Sources];
  }, [entryId, tick]);   // eslint-disable-line react-hooks/exhaustive-deps
}

export function FluxFootPlus({ entryId }: { entryId: string }) {
  const { t } = useDeskLexicon();
  const open = useFootBox() === entryId;
  return (
    <button type="button" className="flux3-plus chrome-fade" data-flux3-plus="" aria-expanded={open} aria-label={t('flux3PortConnectAnother')} title={t('flux3PortConnectAnother')}
      onClick={() => setFootBox(open ? null : entryId)} />
  );
}

export function FluxFoot({ entryId, words, page }: { entryId: string; words: ReactNode; page: ReactNode }) {
  const { t } = useDeskLexicon();
  const n = useConnections(entryId).length;
  return (
    <span className="flux3-foot" data-flux3-foot="">
      {words}
      <span className="flux3-foot-sep" aria-hidden="true"> · </span>
      <span className="flux3-foot-links">{n} {n === 1 ? t('flux3LinkOne') : t('flux3LinkMany')}</span>
      <span className="flux3-foot-sep" aria-hidden="true"> · </span>
      {page}
      <FluxFootPlus entryId={entryId} />
    </span>
  );
}
