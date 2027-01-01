import { cutAtWord, headLines } from '../../store/entryText';
import { sentencesOf } from '../../store/sentences';
import type { Box } from '../../types';
import { drawnShape, holdCorner, inOwnAxes, lowestEdge, outerBox, shapeSizedBy } from '../../store/cardShape';

export const AUTOSAVE_MS = 2000;
export const LONG_PRESS_MS = 350;         // mirrors the S25-verified Spread gesture
export const MOUSE_DRAG_THRESHOLD = 6;
export const TOUCH_CANCEL_THRESHOLD = 12;
export const MIN_TEXT_W = 0.15;
export const MIN_INK_W = 0.08;
// MIN_TEXT_H is about one line, persistence.ts's BOARD_LINE_H floor; a page-pin takes an aspect lock on RESIZE only, keyed to its pinned entry's kind (pinAspectFor) [BoardEditor §1]
export const MIN_TEXT_H = 0.045;
export const MIN_PIN_W = 0.15;
export const MIN_PIN_H = 0.06;
export const MEASURE_TOLERANCE_PX = 2;
// BUG 32c - a card's CONTENT height: the card with its height let go to auto (box-sizing is border-box, so this is the text + padding + border), read back and put back in the same synchronous pass - nothing paints between.
export function naturalPx(el: HTMLElement): number { const keep = el.style.height; el.style.height = 'auto'; const px = el.offsetHeight; el.style.height = keep; return px; }
export const VIEWPORT_MIN_PX = 560;
// FX4 S4 — the board canvas's own both-axis resize floors: "minimums =
// content extents" (the brief's own words) — the canvas can never be
// dragged smaller than what's needed to actually contain the current
// layout. Width reuses VIEWPORT_MIN_PX (the same floor the canvas's own
// auto-fit height already respects); height is computed live from
// maxBottom(boxes), same formula the existing auto-height already uses.
export const CANVAS_MIN_W = VIEWPORT_MIN_PX;
// the canvas stops at three page-widths tall, in the board's own units so a window resize never moves the floor; the shared 0.08 margin makes the canvas stop on the frame the card stops [BoardEditor §2]
export const BOARD_MAX_Y = 3;
export const BOARD_BREATHING_ROOM = 0.08;
// AB4 S2/S5 — matches persistence.ts's own BOARD_STACK_GAP (not exported;
// this file has never imported the port's internal layout constants, so a
// local mirror is the established shape here, same as pageWidthPx's own
// normalized-coordinate convention throughout this file).
export const ADD_CARD_GAP = 0.08;
export const NEW_CARD_W = 0.4;
export const NEW_CARD_H = 0.08;
// A NEW CARD IS AS WIDE AS THE LAST ONE MADE ON THAT BOARD (Fable, Dec 26, 3:11): a fifth of the Board where there is none, and never under 240 px. A picture's Card and a saved talk's are not
// asked: their width is the picture's or the talk's. store's generateId() begins with the time (base 36), so the greatest is the last made; an id of another make counts as older, the last listed winning.
// A NOTE'S THREE SIZES ON A BOARD, in pixels at 100% (Nick, Dec 31: "sizing, too, should be easily editable"): a slip, a notecard, a sheet. Fit follows the words, as a new one always has.
export const NOTE_SIZES: Readonly<Record<'s' | 'm' | 'l', readonly [number, number]>> = { s: [210, 126], m: [300, 190], l: [440, 290] };
/** her drawing under a note's words keeps its own units, so it is one drawing in the window, on the Board's face and on every screen */
export const NOTE_DRAW = { w: 1000, h: 380 };
export const NEW_CARD_SHARE = 0.16;   // a notecard: 300 wide on a full window (Dec 31; a fifth until then)
/** the least height of a note that follows its words, by its own width: a card, not a strip. One wider than a sheet is held no taller than a sheet is */
export const noteLeast = (w: number): number => Math.max(MIN_TEXT_H, Math.min(w, 0.275) * 0.42);
export const NEW_CARD_MIN_PX = 240;
const madeAt = (id: string): number => (/^[0-9a-z]{16,}$/.test(id) ? parseInt(id.slice(0, 8), 36) : 0);
export function newCardW(boxes: Box[], pageWidthPx: number): number {
  let w = NEW_CARD_SHARE, at = -1;
  for (const b of boxes) if (b.kind === 'text' && !b.file && !b.talk && !b.deletedAt && !b.purgedAt && madeAt(b.id) >= at) { w = b.w; at = madeAt(b.id); }
  return Math.min(1, Math.max(w, NEW_CARD_MIN_PX / Math.max(pageWidthPx, 1)));
}

export function groupMembers(boxes: Box[], groupId: string | undefined): Box[] {
  if (!groupId) return [];
  return boxes.filter(b => b.groupId === groupId);
}

export function maxBottom(boxes: Box[]): number {
  return boxes.reduce((m, b) => Math.max(m, lowestEdge(b)), 0);   // a turned Card reaches lower than its box (Nomad N3); any other, its own foot
}

// FX5 S4 (b/c) — plain axis-aligned rectangle overlap, in the SAME
// normalized (page-width-fraction) coordinates every box's own x/y/w/h
// already use. "OVERLAP IS PERMITTED" (S4's own words) was already true of
// the move/drag logic itself (no collision-avoidance code exists anywhere
// in this file — confirmed by reading it, not assumed); this helper is new
// only for S4 (c)'s own layer-order icon, which needs to know WHEN two
// cards genuinely overlap to decide whether to appear at all.
export function boxesOverlap(p: Box, q: Box): boolean {
  const a = outerBox(p), b = outerBox(q);   // as drawn: a turned Card's upright box in Nomad, its own box everywhere else
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

// NOMAD N3: a turned or shaped Card, resized from its handle. The pointer's move is read in the Card's own axes, a circle, a triangle and a hexagon keep their proportions, a picture, a drawing and a placed
// Page keep theirs as before, and the corner across from the handle stays where it is. Only a Card drawn turned or shaped comes here; useBoardGestures' own branch sizes every other.
export function resizedAsDrawn(b: Box, dx: number, dy: number, pinAspect: number | null): Box {
  const d = inOwnAxes(b, dx, dy), shape = drawnShape(b);
  const minW = b.kind === 'text' ? MIN_TEXT_W : b.kind === 'ink' ? MIN_INK_W : MIN_PIN_W;
  let size = shape ? shapeSizedBy(b, shape, d, minW) : null;
  if (!size && b.kind === 'ink') { const w = Math.max(minW, b.w + d.x); size = { w, h: w * (b.h / b.w) }; }
  if (!size && b.kind === 'page-pin' && pinAspect != null) {
    const byY = d.y / pinAspect, w = Math.max(minW, MIN_PIN_H / pinAspect, b.w + (Math.abs(d.x) >= Math.abs(byY) ? d.x : byY));
    size = { w, h: Math.max(MIN_PIN_H, w * pinAspect) };
  }
  size ??= { w: Math.max(minW, b.w + d.x), h: Math.max(b.kind === 'text' ? MIN_TEXT_H : MIN_PIN_H, b.h + d.y) };
  return holdCorner(b, { ...b, ...size });   // its place and its size only: that she sized it by hand is the gesture's own to say
}

const TITLE_MOST = 100;
// a bounded notecard read (title + up to 3 lines, ~160 chars): it trims what the card's face shows, never what is stored [BoardEditor §3]. A pinned Page asks for more (`most`): its Card shows as many whole lines as it has room for, so one
// pulled larger, or seen on a large screen, shows more of the Page (60-board-cards.css)
export function notecardExcerpt(text: string, most = 160, /** the name she gave the Page: it heads the Card, and her words begin under it */ named = ''): { title: string; excerpt: string } {
  // a card's face is plain text - the same reader as every other derived title [BoardEditor §4]
  const lines = headLines(text, most > 160 ? 12 : 4), first = lines[0] ?? '';
  if (named) return { title: cutAtWord(named, TITLE_MOST), excerpt: cutAtWord((first.toLowerCase() === named.toLowerCase() ? lines.slice(1) : lines).join(' '), most) };
  // a line too long to head a Card (a journal's day is one paragraph): its first sentence heads it, or as many whole words as go, and the rest of it runs on below. It was cut in the middle of a word, and the rest was gone
  const whole = first.length <= TITLE_MOST, end = whole ? 0 : sentencesOf(first.slice(0, TITLE_MOST + 40)).map(([, to]) => to).find((to) => to >= 5 && to <= TITLE_MOST) ?? 0;   // ("No." heads nothing: it takes the next with it)
  const title = whole ? first : end ? first.slice(0, end) : cutAtWord(first, TITLE_MOST);
  const rest = whole ? '' : first.slice(title.replace(/\u2026$/, '').length).replace(/^[\s,;:.\u2013\u2014-]+/, '');
  return { title, excerpt: cutAtWord([rest, ...lines.slice(1)].filter(Boolean).join(' '), most) };
}

// Undo puts back only what the action changed: the boxes it acted on, and what it changed on them ('gone': it took them away). `before` is read for those alone.
export type LastAction = { before: Box[]; ids: readonly string[]; fields: readonly (keyof Box)[] | 'gone'; tick?: { line: number; left: string };
  stamp?: true; land?: (boxes: Box[], now: string) => Box[] } | null;   // `stamp`: what it puts back is stamped now, so it wins the sync as the act did (a turn, a shape); `land`: a land act undoes itself
