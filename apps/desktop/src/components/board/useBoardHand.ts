// SEVERAL CARDS IN HER HAND (Fable, Dec 26: brief-several-cards). Shift and a press adds a Card or lets it go, a box drawn over the ground takes what it touches (useBoardGestures.ts), Ctrl + A takes all.
// Nothing is kept: which Cards are in her hand is forgotten when she lets go. One Card is the chosen one, as it ever was. From two up none is "the chosen one", so no corner, turn handle or ⋯
// stands on any, and each wears the ring. A group counts whole. A traced picture, a Card the filter has dimmed and a page that does not stand on the canvas are never taken.
import { useEffect, useRef, useState, type Dispatch, type MutableRefObject, type SetStateAction } from 'react';
import type { Box } from '../../types';
import { stopWaiting } from '../../store/studioFind';
import { getStackView } from '../../flux3/stackView';
import { groupMembers, type LastAction } from './geometry';
import { SMALL_STEP, STEP, cardThatWay, movedBy, wayOf } from './cardKeys';

export interface HandOps {
  ids: () => string[];                       // the Cards in her hand, two or more; else none
  take: (ids: readonly string[]) => void;    // these and no others: one of them alone becomes the chosen Card
  current: () => string[];                   // what she holds now, the chosen Card (with its group) counted
  toggle: (id: string) => void;              // Shift and a press
  clear: () => void;
}

// a key that belongs to a field, and one that belongs to a menu, a window or a list with keys of its own
const FIELD = 'input, textarea, select, [contenteditable="true"], [contenteditable="plaintext-only"]';
const THEIRS = '[role="menu"], .wz-ctx, [role="dialog"], [role="alertdialog"], [role="tree"], [role="listbox"], .wz-cascade-panel, .wz-sliver-panel, .wz-tutor-panel';
const THEIR_ARROWS = '[role="toolbar"], [role="tablist"], [role="tab"], [role="radiogroup"], [role="radio"], [role="slider"], [role="separator"], video, audio';

export function useBoardHand({ boxesRef, setBoxes, selectedId, selectedIdRef, setSelectedId, canvasRef, tracedRef, popupBoxIdRef, removeRef, lastActionRef, setCanUndo }: {
  boxesRef: MutableRefObject<Box[]>; setBoxes: Dispatch<SetStateAction<Box[]>>;
  selectedId: string | null; selectedIdRef: MutableRefObject<string>; setSelectedId: Dispatch<SetStateAction<string | null>>;
  canvasRef: MutableRefObject<HTMLDivElement | null>;
  tracedRef: MutableRefObject<readonly string[]>;
  popupBoxIdRef: MutableRefObject<string>;
  removeRef: MutableRefObject<() => void>;   // the Board's own Delete: it asks, it keeps what goes, one Undo
  lastActionRef: MutableRefObject<LastAction>; setCanUndo: Dispatch<SetStateAction<boolean>>;
}): { hand: string[]; ops: MutableRefObject<HandOps>; around: (allowed: boolean, dimmed: Set<string> | null) => void } {
  const [hand, setHand] = useState<string[]>([]);
  const held = useRef<string[]>(hand);
  const last = useRef<string | null>(null);        // the one taken last: Shift and the arrows go on from it
  const allowed = useRef(true), dim = useRef<Set<string> | null>(null);
  const run = useRef<{ start: Box[]; act: LastAction; at: number } | null>(null);

  const byId = (id: string) => boxesRef.current.find((b) => b.id === id);
  const holdable = (b: Box | undefined): b is Box => !!b && b.kind !== 'connection' && b.kind !== 'board-meta' && !(b.kind === 'page-pin' && b.onCanvas === false) && !tracedRef.current.includes(b.id) && !dim.current?.has(b.id);
  const whole = (id: string): string[] => { const b = byId(id); return b?.groupId ? groupMembers(boxesRef.current, b.groupId).map((m) => m.id) : [id]; };
  const put = (list: string[]) => { held.current = list; setHand(list); };
  const clear = () => { if (held.current.length) put([]); };
  const take = (ids: readonly string[]) => {
    const list = [...new Set(ids.flatMap(whole))].filter((id) => holdable(byId(id)));
    // one Card, or one group and nothing else, is "the chosen Card" exactly as it is without any of this
    if (list.length < 2 || (!!byId(list[0])?.groupId && whole(list[0]).length === list.length && list.every((id) => whole(list[0]).includes(id)))) { put([]); setSelectedId(list[0] ?? null); return; }
    put(list); setSelectedId(null);
  };
  const current = (): string[] => (held.current.length ? held.current : selectedIdRef.current ? whole(selectedIdRef.current) : []);
  const toggle = (id: string) => {
    const now = current(), them = whole(id), has = them.some((i) => now.includes(i));
    last.current = has ? null : id;
    take(has ? now.filter((i) => !them.includes(i)) : [...now, ...them]);
  };
  const ops = useRef<HandOps>(null as unknown as HandOps);
  ops.current = { ids: () => held.current, take, current, toggle, clear };

  // what has gone from the Board, or may no longer be held, leaves her hand; a Card chosen by any other road lets the hand go
  useEffect(() => {
    if (!held.current.length) return;
    if (!allowed.current || selectedId) { put([]); return; }
    const still = held.current.filter((id) => holdable(byId(id)));
    if (still.length !== held.current.length) take(still);
  });

  useEffect(() => {
    const el = (id: string) => canvasRef.current?.querySelector<HTMLElement>(`.board-box[data-box-id="${CSS.escape(id)}"]`) ?? null;
    const onKey = (e: KeyboardEvent) => {
      if (getStackView().on && document.documentElement.getAttribute('data-theme') === 'flux') return;   // Flux's Stack turns its Cards by these keys
      const on = e.target as Element | null, canvas = canvasRef.current;
      const field = !!on?.closest?.(FIELD);
      const here = !!canvas && (!on || !(on instanceof Node) || on.contains(canvas) || canvas.contains(on));   // the keyboard is on the Board itself, or nowhere
      const ctrl = e.ctrlKey || e.metaKey;
      if (ctrl && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'a') {
        if (field) return;
        e.preventDefault();   // on a Board it never paints every word of the app, in whatever view it is shown
        if (popupBoxIdRef.current || !allowed.current || !here || on?.closest?.(THEIRS)) return;
        e.stopImmediatePropagation();
        last.current = null;
        take(boxesRef.current.filter(holdable).filter((b) => !!el(b.id)).map((b) => b.id));
        return;
      }
      if (popupBoxIdRef.current || !allowed.current || field || ctrl || on?.closest?.(THEIRS)) return;
      const way = wayOf(e.key), used = () => { e.preventDefault(); e.stopImmediatePropagation(); };
      if (way && e.shiftKey && !e.altKey) {   // the nearest Card that way joins
        const now = current();
        if (!now.length || !here || on?.closest?.(THEIR_ARROWS)) return;
        used();
        const from = byId(last.current && now.includes(last.current) ? last.current : now[now.length - 1]);
        const next = from ? cardThatWay(boxesRef.current.filter((b) => holdable(b) && !now.includes(b.id) && !!el(b.id)), from, way) : null;
        if (!next) return;
        last.current = next.id;
        take([...now, next.id]);
        el(next.id)?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        return;
      }
      if (held.current.length < 2) return;
      if (e.key === 'Escape') { if (e.defaultPrevented) return; used(); clear(); return; }
      if ((e.key === 'Delete' || e.key === 'Backspace') && !e.altKey) { used(); removeRef.current(); return; }
      if (way && e.altKey) {   // Alt and the arrows move them all, as they move one; a run of moves is one Undo
        used();
        const step = e.shiftKey ? SMALL_STEP : STEP, dx = way === 'left' ? -step : way === 'right' ? step : 0, dy = way === 'up' ? -step : way === 'down' ? step : 0;
        const before = boxesRef.current, after = movedBy(before, new Set(held.current), dx, dy);
        if (after === before) return;
        const now = performance.now(), r = run.current, going = !!r && r.act === lastActionRef.current && now - r.at < 1500, start = going ? r!.start : before;
        const when = new Date().toISOString(), them = new Set(held.current), ids = [...them];
        const next = stopWaiting(after, before, ids, when).map((b) => (them.has(b.id) ? { ...b, updatedAt: when } : b));
        boxesRef.current = next;
        setBoxes(next);
        lastActionRef.current = { before: start, ids, fields: ['x', 'y', 'fields'], stamp: true };
        setCanUndo(true);
        run.current = { start, act: lastActionRef.current, at: now };
        return;
      }
      if (way && !e.shiftKey && here && !on?.closest?.(THEIR_ARROWS)) {   // a plain arrow gathers back to one Card, the one taken last; the next press goes on from it
        used();
        const one = last.current && held.current.includes(last.current) ? last.current : held.current[held.current.length - 1];
        put([]); setSelectedId(one);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // told on every render: may she hold several here (the Cards view, the pen down), and which Cards the filter has dimmed
  const around = (may: boolean, dimmed: Set<string> | null) => { allowed.current = may; dim.current = dimmed; };
  return { hand, ops, around };
}
