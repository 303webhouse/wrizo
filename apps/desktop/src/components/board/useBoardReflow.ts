import { useState, useEffect, useLayoutEffect, useRef, type MutableRefObject, type Dispatch, type SetStateAction } from 'react';
import { type Box } from '../../types';
import { noteLeast, naturalPx, MEASURE_TOLERANCE_PX, BOARD_MAX_Y } from './geometry';
import { drawnShape, keptOnBoard, SHAPE_ASPECT } from '../../store/cardShape';
import { shapeWidthPx, shapeLeastPx } from './shapeFit';
import { CARD_H } from '../../decks/layout';
import { fitDealtRows } from '../../decks/rowFit';

/** dealt in rows, as every preset was until Dec 31; one that stands in a shape (decks/shapes.ts) has no rows to keep level */
const inRows = (b: Box): boolean => !!b.deckStep && !b.shaped;

export function useBoardReflow({ pageWidthPx, theme, widthMeasured, touchedRef, boxes, activeResizeIdRef, measureEls, lastSavedRef, setBoxes, popupBoxId }: {
  pageWidthPx: number;
  theme: string;   // each theme has its own size of words on a Card (store/boardCardSize.ts), so another theme is another measure
  widthMeasured: boolean;
  touchedRef: MutableRefObject<Set<string>>;
  boxes: Box[];
  activeResizeIdRef: MutableRefObject<string | null>;
  measureEls: MutableRefObject<Map<string, HTMLDivElement>>;
  lastSavedRef: MutableRefObject<Box[]>;
  setBoxes: Dispatch<SetStateAction<Box[]>>;
  popupBoxId: string | null;
}) {
  // Text reflow — measure each text box's actual rendered height and grow
  // `h` when content needs MORE room than currently allotted (the port-time
  // estimate, a width resize shrinking the wrap and forcing more wraps, or
  // a live edit adding text). page-pin/connection/board-meta boxes are
  // never measured here (kind !== 'text' short-circuits, same as ink
  // always has).
  //
  // FX4 S4 — reflow is now a MINIMUM floor, not a two-way dictate: `.board-
  // text` already carries `overflow:auto` (index.css, pre-existing), so for
  // a box the writer has deliberately made TALLER than its content needs,
  // `el.scrollHeight` reports the BOX's own (taller) rendered height back —
  // content that fits without scrolling never makes scrollHeight exceed
  // clientHeight — so this only ever fires (and only ever GROWS `h`) when
  // content genuinely overflows what's currently allotted; a manually
  // enlarged card's own extra whitespace is never clawed back.
  // BUG 32b - a card is measured once the page's FONTS are in, never on the fallback face a lazy font leaves while it loads: the reflow below re-runs on `loadingdone` (and once `fonts.ready` settles),
  // so a card's height does not depend on load timing. (fontTick only re-triggers the effect.)
  const [fontTick, setFontTick] = useState(0);
  useEffect(() => {
    const f = typeof document !== 'undefined' ? document.fonts : undefined;
    if (!f) return;
    let live = true;
    const bump = () => { if (live) setFontTick(t => t + 1); };
    f.addEventListener('loadingdone', bump);
    f.ready.then(bump).catch(() => {});
    // NOMAD'S SHEETS COME AFTER THE APP (main.tsx brings nomad/mount.tsx by itself): a Board measured before them stood at the other themes' height, a line short of its words, and no font was left to load and say so
    document.addEventListener('wz-nomad-dressed', bump);
    return () => { live = false; f.removeEventListener('loadingdone', bump); document.removeEventListener('wz-nomad-dressed', bump); };
  }, []);

  // A CARD'S PHOTO arrives after the card is drawn, and its height is not known before then: each load measures again (a load does not bubble, so it is caught on the way down)
  const [photoTick, setPhotoTick] = useState(0);
  useEffect(() => {
    const loaded = (e: Event) => { if ((e.target as Element | null)?.classList?.contains('board-photo')) setPhotoTick(t => t + 1); };
    document.addEventListener('load', loaded, true);
    return () => document.removeEventListener('load', loaded, true);
  }, []);

  // A HEIGHT GROWN FOR A NARROWER BOARD IS NOT HERS (VISUAL-B, Dec 26; a Card stood 260 px where it had stood 104, over the Card below, after the window was narrow and wide again). A Card grows to hold its
  // words, and that growth is the screen's: when the Board is wide again it comes back. For each Card this pass grew, what it stood at before (`was`) and what the pass made it (`made`); a height anyone
  // else has changed since (she, a fit, another device) is theirs, and both are forgotten.
  const grown = useRef(new Map<string, { was: number; made: number }>());
  const shapeSigs = useRef(new Map<string, string>());   // what a shaped Card was last fitted to: it is fitted again only when its words, its face or the Board's width change
  useLayoutEffect(() => {
    if (pageWidthPx <= 0 || !widthMeasured) return;
    // BUG 32c - sizedByHand: which cards are fitted to their content (grown AND shrunk) in this pass. A card is, when it is AUTO (no `sizedByHand`), not a ported notecard, and the writer has acted on it in this
    // visit (touchedRef) - or it is a dealt card in a row with such a card, so the row stays one band. Every other card keeps the floor-only rule below: it grows to fit its words and is never shrunk, and a plain open
    // (nothing touched yet) shrinks nothing. A card the writer sized by hand keeps its size whatever its words do (it still grows when its words would be clipped).
    const touched = touchedRef.current;
    const rowOf = (b: Box) => Math.round(b.y * 1e4);
    const touchedRows = new Set(boxes.filter(b => inRows(b) && touched.has(b.id)).map(rowOf));
    const noted = new Map<string, number | null>();   // what each Card stood at before, written only if this pass is shown
    const next = boxes.map(b => {
      if (b.kind !== 'text') return b;
      // FX7 S7 - skip whichever box is ACTIVELY being resized right now (activeResizeIdRef, above): a diagonal drag narrows width while shrinking height, which can force an extra text-wrap line that this effect
      // would measure and grow `h` back from, mid-drag, fighting the writer's own pointer. This box gets ONE final reconciliation pass the instant `activeResizeIdRef` clears (finish(), below).
      if (b.id === activeResizeIdRef.current) return b;
      const el = measureEls.current.get(b.id);
      if (!el) return b;
      const storedPx = b.h * pageWidthPx;
      // NOMAD N3: a circle, a triangle and a hexagon keep their proportions, so they grow both ways, until every word lies inside the outline; one she has written in, and never sized, also draws in again
      const shape = drawnShape(b), aspect = shape && SHAPE_ASPECT[shape];
      if (shape && aspect) {
        const sig = [shape, b.text, b.fontFace?.name, b.fontSize, pageWidthPx, fontTick].join('\u0000');
        const draws = !b.sizedByHand && touched.has(b.id) && shapeSigs.current.get(b.id) !== sig;
        shapeSigs.current.set(b.id, sig);
        const wPx = shapeWidthPx(el, shape, draws ? shapeLeastPx(shape) : b.w * pageWidthPx, pageWidthPx);
        if (Math.abs(wPx - b.w * pageWidthPx) <= MEASURE_TOLERANCE_PX && Math.abs(wPx * aspect - storedPx) <= MEASURE_TOLERANCE_PX) return b;
        return keptOnBoard({ ...b, w: wPx / pageWidthPx, h: (wPx * aspect) / pageWidthPx }, BOARD_MAX_Y);
      }
      // (a note that stands in its preset's shape keeps the height it was given there, grows when its words need more and comes back: `grown`, below. Held to a card's height its neighbors would lie on it: FIX, Jan 1, the ledger of seven)
      if (!b.sizedByHand && !b.sourceEntryId && !b.shaped && (touched.has(b.id) || (inRows(b) && touchedRows.has(rowOf(b))))) {
        noted.set(b.id, null);
        const targetPx = Math.max(naturalPx(el), (inRows(b) ? CARD_H : noteLeast(b.w)) * pageWidthPx);   // content height, never below the deal's own card height (a dealt card) or the least a text card can be
        if (Math.abs(targetPx - storedPx) <= MEASURE_TOLERANCE_PX) return b;
        return { ...b, h: targetPx / pageWidthPx };
      }
      const g = grown.current.get(b.id), own = g && Math.abs(g.made - b.h) < 1e-9 ? g : undefined;   // still the height a pass gave it
      if (g && !own) noted.set(b.id, null);
      if (own) {
        // measured as the floor below measures (the words' own height, without the Card's border), so a grown Card stands at its words' height and not a border over it
        const needPx = Math.max(naturalPx(el) - (el.offsetHeight - el.clientHeight), own.was * pageWidthPx);
        if (Math.abs(needPx - storedPx) < 1) return b;
        const back = needPx - own.was * pageWidthPx <= MEASURE_TOLERANCE_PX;
        noted.set(b.id, back ? null : own.was);
        return { ...b, h: back ? own.was : needPx / pageWidthPx };
      }
      const measuredPx = el.scrollHeight;
      if (measuredPx - storedPx <= MEASURE_TOLERANCE_PX) return b;
      noted.set(b.id, b.h);
      return { ...b, h: measuredPx / pageWidthPx };
    });
    // BUG 32 - a dealt deck's rows FIT their cards (decks/rowFit.ts: dealt cards only, on a pass where a dealt card's height changed). It applies on a plain open too, so an old board does not sit overlapping.
    const fitted = fitDealtRows(boxes, next);
    if (!fitted.some((b, i) => b.h !== boxes[i].h || b.y !== boxes[i].y)) return;   // nothing to correct (also what ends the pass: the fitted layout is its own fixed point)
    // BUG 32b - reading the heights above forced layout, which is what STARTS a lazy font's load: if any font is still loading this pass measured the fallback face, so it is discarded (loadingdone re-runs it)
    if (typeof document !== 'undefined' && document.fonts && document.fonts.status === 'loading') return;
    // BUG 32b - OPENING A BOARD SAVES NOTHING: `boxes === lastSavedRef.current` means no writer's change is waiting, so this pass is a correction of the saved layout and is shown on SCREEN only (the saved
    // mark moves with it, so the autosave and the hide/logout flushes see nothing to write); the next writer act - an edit, a move, a deal - saves the board as it then is.
    if (boxes === lastSavedRef.current) lastSavedRef.current = fitted;
    setBoxes(fitted);
    for (const [id, was] of noted) { const now = was === null ? undefined : fitted.find(b => b.id === id); if (now) grown.current.set(id, { was: was as number, made: now.h }); else grown.current.delete(id); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boxes, pageWidthPx, theme, popupBoxId, fontTick, photoTick, widthMeasured]);
}
