import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDeskLexicon } from '../../store/deskLexicon';
import { useTheme } from '../../store/theme';
import { flushNow, getJournalEntry, subscribe } from '../../store/persistence';
import { routeForEntry } from '../../store/routeForEntry';
import { walkPlaceOf } from '../docSettings';
import { ensureDoc } from '../parts';
import { docOfPage, partOfRow, toPartHref } from '../backMenu/planPart';
import { GuideWalk } from './GuideWalk';
import { forgetWalk, leaveWalk, openWalk, useWalkDoor } from './walkDoor';
import { placeIn } from './stepModel';
import { stepsOfPage } from './walkData';
import { walkPageRect } from './pageRect';
import { openInText } from '../pageStage';

// WHERE THE WALK STANDS (PRESETS-B, Nov 25): one host, inside the router, beside the routes (never around them: it can neither move nor unmount a page). It draws the walk over the page it belongs to, and, once she
// has left it, the chip above her page that brings her back in one tap ("The Guide · Midpoint · 5 of 9 ›"), on any page of that Doc.

const pageOfPath = (path: string): string | null => /^\/page\/(?!new$)([^/]+)$/.exec(path)?.[1] ?? null;
const sameDoc = (a: string, b: string): boolean => a === b || (!!docOfPage(a) && docOfPage(a) === docOfPage(b));

function WalkChip({ pageId, onOpen }: { pageId: string; onOpen: () => void }) {
  const { t } = useDeskLexicon();
  const flux = useTheme() === 'flux';
  const label = useSyncExternalStore(subscribe, () => {
    const steps = stepsOfPage(pageId);
    const id = placeIn(steps, walkPlaceOf(pageId));
    const step = steps.find((s) => s.id === id);
    return step ? `${step.number}\u0001${steps.length}\u0001${step.title}` : '';
  });
  const [at, setAt] = useState<{ left: number; top: number } | null>(null);
  const chipRef = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    const place = () => {
      const page = walkPageRect();
      let next: { left: number; top: number } | null = null;
      if (page) {
        const top = Math.round(Math.max(4, page.top - 34));
        let left = Math.round(page.left);
        // NEVER ON A CONTROL: Arbor's drawer wears folder tabs above it that reach over the page's margin, so the chip stands past any tab in its place (read left to right)
        const width = chipRef.current?.offsetWidth || 240, height = chipRef.current?.offsetHeight || 28;
        for (const tab of document.querySelectorAll('[id^="wz-sliver-tab-"]')) {
          const r = tab.getBoundingClientRect();
          if (r.width > 0 && r.top < top + height && r.bottom > top && r.left < left + width && r.right > left && getComputedStyle(tab).visibility !== 'hidden') left = Math.round(r.right) + 8;
        }
        // in Flux the top row's modes stand beside the crumb, over this place (Nick, Dec 2: A3): the chip steps past the row's controls too (left to right, as the page lists them); with no room left, under the row
        let under = top;
        for (const el of flux ? document.querySelectorAll('.reorg-top-names, .reorg-top .desk-mode-tab, .reorg-top .board-door, .reorg-top .page-plan-door:not([data-top-strut]), .reorg-top-search') : []) {
          const r = el.getBoundingClientRect();
          if (r.width > 0 && r.top < top + height && r.bottom > top && r.left < left + width && r.right > left) { left = Math.round(r.right) + 8; under = Math.max(under, Math.round(r.bottom) + 4); }
        }
        next = flux && left + width > window.innerWidth - 4 ? { left: Math.round(page.left), top: under } : { left, top };
      }
      setAt((was) => (JSON.stringify(was) === JSON.stringify(next) ? was : next));
    };
    place();
    const id = window.setInterval(place, 250);
    return () => window.clearInterval(id);
  }, [flux]);
  if (!label || !at) return null;
  const [n, total, title] = label.split('\u0001');
  const num = (v: string) => (flux ? v.padStart(2, '0') : v);
  return (
    <button type="button" ref={chipRef} className="wz-walk-chip" data-walk-chip="" style={at} onClick={onOpen}>
      {t('guideWalkChip').replace('{step}', title || t('reorgUntitled')).replace('{n}', num(n)).replace('{total}', num(total))} ›
    </button>
  );
}

export function WalkHost() {
  const { open, left } = useWalkDoor();
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const here = pageOfPath(pathname);
  // a Part still to be born ("Write this part"): its address names the Doc it will join, and the chip stands there too
  const newInDoc = pathname === '/page/new' ? new URLSearchParams(search).get('binder') : null;

  // the walk is drawn only over its own page: going elsewhere (Back, a link) leaves it, with the chip
  const [settled, setSettled] = useState<string | null>(null);
  useEffect(() => {
    if (!open) { setSettled(null); return; }
    if (here === open) { setSettled(open); return; }
    if (settled === open) leaveWalk();
    else { const e = getJournalEntry(open); if (e) navigate(routeForEntry(e)); else forgetWalk(); }
  }, [open, here]);

  const write = (step: { id: string; title: string }, boardId: string) => {
    if (!open) return;
    flushNow();
    let into = docOfPage(open);
    const have = partOfRow(boardId, step.id, into);
    leaveWalk();
    // #146: the Guide always sends her to Draft (Flux's Text), a Part she left in Free Write included
    if (have) { openInText(have.id); const e = getJournalEntry(have.id); if (e) navigate(routeForEntry(e)); return; }
    if (!into) {
      const made = ensureDoc(open);
      if (!made.ok) return;
      into = made.docId;
      flushNow();
    }
    navigate(toPartHref(into, boardId, step.id, step.title, getJournalEntry(open)?.pageType === 'script' ? 'screenplay' : null, true));
  };

  if (open && here === open) return <GuideWalk key={open} pageId={open} onLeave={leaveWalk} onDone={forgetWalk} onWrite={write} />;
  if (left && ((here && sameDoc(left, here)) || (newInDoc && newInDoc === docOfPage(left)))) return <WalkChip pageId={left} onOpen={() => openWalk(left)} />;
  return null;
}
