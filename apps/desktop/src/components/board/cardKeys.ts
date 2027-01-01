// A BOARD'S CARDS BY KEYS (NOMAD's walk with no mouse; Fable, Dec 25, 11:45 pm: "Alt and the arrows move the chosen Card (Shift for a small step), and "Connect to a Card" in a Card's menu: then Tab or the arrows choose the other Card, Enter joins
// them, Escape lets go"). Pure: the Cards as they lie, x, y, w and h all fractions of the Board's width.
import type { Box } from '../../types';
import { BOARD_BREATHING_ROOM, BOARD_MAX_Y } from './geometry';

export type Way = 'left' | 'right' | 'up' | 'down';
export const wayOf = (key: string): Way | null => (key === 'ArrowLeft' ? 'left' : key === 'ArrowRight' ? 'right' : key === 'ArrowUp' ? 'up' : key === 'ArrowDown' ? 'down' : null);
/** The kinds a line may join (the pointer's own: useBoardGestures.ts). */
export const LINKABLE: ReadonlySet<string> = new Set(['text', 'ink', 'page-pin']);
export const STEP = 0.02, SMALL_STEP = 0.004;

const mid = (b: Box): { x: number; y: number } => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });

/** The nearest Card that way from this one: what lies across the way counts double, so the Card beside her comes before one far off to a side. Null where there is none that way. */
export function cardThatWay(cards: readonly Box[], from: Box, way: Way): Box | null {
  const o = mid(from), sign = way === 'left' || way === 'up' ? -1 : 1, level = way === 'left' || way === 'right';
  let best: Box | null = null, far = Infinity;
  for (const b of cards) {
    if (b.id === from.id) continue;
    const m = mid(b), along = sign * (level ? m.x - o.x : m.y - o.y), across = Math.abs(level ? m.y - o.y : m.x - o.x);
    if (along <= 1e-6 || across > along * 3) continue;   // beside her, not that way
    const d = along + 2 * across;
    if (d < far) { far = d; best = b; }
  }
  return best;
}

/** The Cards as they are read: row by row from the top, each row from the left. Two stand in one row when the middle of one lies within the height of the other. */
export function inReadingOrder(cards: readonly Box[]): Box[] {
  const rows: Box[][] = [];
  for (const b of [...cards].sort((p, q) => mid(p).y - mid(q).y || p.x - q.x)) {
    const row = rows[rows.length - 1], head = row?.[0];
    if (head && mid(b).y <= head.y + head.h) row!.push(b); else rows.push([b]);
  }
  return rows.flatMap((row) => row.sort((p, q) => p.x - q.x));
}

/** These Cards moved together, held inside the Board: the first of them to meet an edge stops them all, as a drag does. The same list where nothing moves. */
export function movedBy(boxes: Box[], ids: ReadonlySet<string>, dx: number, dy: number): Box[] {
  const goes = (b: Box): boolean => ids.has(b.id) && !b.locked;   // a locked one stays where it is (store/noteLock.ts)
  const them = boxes.filter(goes);
  if (!them.length) return boxes;
  const room = (d: number, back: number, on: number): number => Math.min(Math.max(d, Math.min(back, 0)), Math.max(on, 0));
  const x = room(dx, Math.max(...them.map((b) => -b.x)), Math.min(...them.map((b) => 1 - b.w - b.x)));
  const y = room(dy, Math.max(...them.map((b) => -b.y)), Math.min(...them.map((b) => BOARD_MAX_Y - BOARD_BREATHING_ROOM - b.h - b.y)));
  return x || y ? boxes.map((b) => (goes(b) ? { ...b, x: b.x + x, y: b.y + y } : b)) : boxes;
}
