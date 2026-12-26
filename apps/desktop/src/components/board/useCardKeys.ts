import { useEffect, useRef, type Dispatch, type MutableRefObject, type SetStateAction } from 'react';
import type { Box } from '../../types';
import { stopWaiting } from '../../store/studioFind';
import { getStackView } from '../../flux3/stackView';
import { groupMembers, type LastAction } from './geometry';
import { LINKABLE, SMALL_STEP, STEP, cardThatWay, inReadingOrder, movedBy, wayOf } from './cardKeys';

/** The line's own hands (useBoardGestures.ts makes them): begin from a Card, look at another, join the one looked at. */
export interface LineHands { wait: boolean; from?: (id: string) => void; done?: () => void; aim?: (id: string) => void; aimed?: () => string | null; join?: () => void }

// a key that belongs to a field, a menu, a window or a list with keys of its own
const THEIRS = 'input, textarea, select, [contenteditable="true"], [contenteditable="plaintext-only"], [role="menu"], .wz-ctx, [role="dialog"], [role="tree"], [role="listbox"], .wz-cascade-panel, .wz-sliver-panel, .wz-tutor-panel';
// what the arrows alone already move along
const THEIR_ARROWS = '[role="toolbar"], [role="tablist"], [role="tab"], [role="radiogroup"], [role="radio"], [role="slider"], [role="separator"], video, audio';
const RUN_MS = 1500;

/** THE CHOSEN CARD BY KEYS (components/board/cardKeys.ts says which and how far). A run of moves is one Undo. */
export function useCardKeys({ heldRef, inCardsRef, choose, allowedRef, popupBoxIdRef, selectedIdRef, threadArmedFromRef, boxesRef, setBoxes, lineRef, lastActionRef, setCanUndo, canvasRef, openRef }: {
  inCardsRef: MutableRefObject<boolean>;   // the Board stands as its Cards (no list view)
  heldRef: MutableRefObject<{ ids: () => string[] }>;   // several in her hand (useBoardHand.ts): these keys are theirs
  choose: (id: string) => void;
  openRef: MutableRefObject<(card: Box) => void>;
  allowedRef: MutableRefObject<boolean>; popupBoxIdRef: MutableRefObject<string>; selectedIdRef: MutableRefObject<string>; threadArmedFromRef: MutableRefObject<string>; boxesRef: MutableRefObject<Box[]>; setBoxes: Dispatch<SetStateAction<Box[]>>;
  lineRef: MutableRefObject<LineHands>; lastActionRef: MutableRefObject<LastAction>; setCanUndo: Dispatch<SetStateAction<boolean>>; canvasRef: MutableRefObject<HTMLDivElement | null>;
}): void {
  const run = useRef<{ id: string; start: Box[]; act: LastAction; at: number; placed: boolean } | null>(null);
  const gone = useRef<Box | null>(null);   // the Card she has just thrown away: the arrows go on from where it lay
  useEffect(() => {
    const cardEl = (id: string) => canvasRef.current?.querySelector<HTMLElement>(`.board-box[data-box-id="${CSS.escape(id)}"]`) ?? null;
    const reveal = (id: string) => cardEl(id)?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const onKey = (e: KeyboardEvent) => {
      if (getStackView().on && document.documentElement.getAttribute('data-theme') === 'flux') return;   // Flux's Stack turns its Cards by the same keys
      if (heldRef.current.ids().length) return;
      if (popupBoxIdRef.current || !inCardsRef.current || e.ctrlKey || e.metaKey || (e.target as Element | null)?.closest?.(THEIRS)) return;
      const src = threadArmedFromRef.current, way = wayOf(e.key), take = () => { e.preventDefault(); e.stopPropagation(); };
      if (src != null) {   // a line is out from a Card: Tab and the arrows look at another, Enter joins it (Escape is useBoardKeys' own)
        const line = lineRef.current, aimed = line.aimed?.() ?? null;
        if (e.altKey || !line.aim) return;
        if (e.key === 'Enter' && aimed) { take(); line.join?.(); return; }
        if (e.key !== 'Tab' && !way) return;
        take();
        const cards = boxesRef.current.filter((b) => LINKABLE.has(b.kind) && !!cardEl(b.id)), others = cards.filter((b) => b.id !== src), from = cards.find((b) => b.id === (aimed ?? src));
        const order = inReadingOrder(others), at = order.findIndex((b) => b.id === aimed), n = order.length;
        const next = way ? (from ? cardThatWay(others, from, way) : null) : n ? order[at < 0 ? (e.shiftKey ? n - 1 : 0) : (at + (e.shiftKey ? n - 1 : 1)) % n] : null;
        if (next) { reveal(next.id); line.aim(next.id); }
        return;
      }
      const id = selectedIdRef.current, box = id ? boxesRef.current.find((b) => b.id === id) : null;
      if (box && (e.key === 'Delete' || e.key === 'Backspace')) gone.current = box;
      // THE ARROWS CHOOSE (Fable, Dec 26, 1:05 am): from the chosen Card to the nearest one that way; with none chosen, the one at the top left. Nothing is moved, nothing written
      if (way && !e.altKey && !e.shiftKey) {
        // only where the keyboard is on the Board itself (a Card, its ground, what it stands in) or nowhere: a list hung from the body, More's or one still to come, moves by the same arrows, and they carried her off it to a Card (NOMAD, Dec 26)
        const on = e.target as Element | null, canvas = canvasRef.current;
        if (on?.closest?.(THEIR_ARROWS) || (on && canvas && on instanceof Node && !on.contains(canvas) && !canvas.contains(on))) return;
        const cards = boxesRef.current.filter((b) => b.kind !== 'connection' && b.kind !== 'board-meta' && ((el) => !!el && el.dataset.filteredOut !== 'true')(cardEl(b.id)));
        const left = gone.current && !cards.some((b) => b.id === gone.current!.id) ? gone.current : null, from = box ?? left;
        const next = (from ? cardThatWay(cards, from, way) : null) ?? (box ? null : inReadingOrder(cards)[0] ?? null);
        if (!next && !box) return;
        take();
        if (!next) return;
        gone.current = null;
        choose(next.id); reveal(next.id);
        const el = cardEl(next.id)!; if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
        el.focus({ preventScroll: true });
        return;
      }
      if (!box || !allowedRef.current) return;
      // Enter opens the chosen Card, as Settings' list of keys says (nothing answered it but a Card just born); on a button or a thing with a press of its own Enter is that one's
      if (e.key === 'Enter' && !e.altKey && !e.shiftKey && !e.repeat && [null, undefined, cardEl(id)].includes((e.target as Element | null)?.closest?.<HTMLElement>('button, a[href], [role="button"], [tabindex]'))) { take(); openRef.current(box); return; }
      if (!e.altKey || !way) return;
      take();   // (Alt and the left arrow is the browser's Back)
      const step = e.shiftKey ? SMALL_STEP : STEP, dx = way === 'left' ? -step : way === 'right' ? step : 0, dy = way === 'up' ? -step : way === 'down' ? step : 0;
      const ids = box.groupId ? groupMembers(boxesRef.current, box.groupId).map((b) => b.id) : [box.id], them = new Set(ids), before = boxesRef.current, moved = movedBy(before, them, dx, dy);
      if (moved === before) return;
      const now = performance.now(), r = run.current, going = !!r && r.id === id && r.act === lastActionRef.current && now - r.at < RUN_MS, start = going ? r!.start : before, when = new Date().toISOString();
      const placed = stopWaiting(moved, before, ids, when) !== moved || (going && r!.placed);   // a Card that waited in Not Placed Yet has its place now, as after a drag
      setBoxes((prev) => stopWaiting(movedBy(prev, them, dx, dy), prev, ids, when));
      lastActionRef.current = { before: start, ids, fields: placed ? ['x', 'y', 'fields'] : ['x', 'y'] };
      setCanUndo(true);
      run.current = { id, start, act: lastActionRef.current, at: now, placed };
      requestAnimationFrame(() => reveal(id));
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
