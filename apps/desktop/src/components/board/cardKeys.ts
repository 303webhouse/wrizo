// THE BOARD WITHOUT A MOUSE, ITS GEOMETRY (TRUST; Fable, Dec 24, 8:35 pm): Tab stops once, on the Card she last chose or stood on, else the first in reading order; an arrow goes to the nearest Card that way;
// Alt with an arrow moves it a step, Alt and Shift sizes it. Pure: the Board's own Cards in page units, and the time handed in. The keys themselves are components/BoardEditor.tsx.
import type { Box } from '../../types';

export type Arrow = 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown';
export const isArrow = (key: string): key is Arrow => key === 'ArrowLeft' || key === 'ArrowRight' || key === 'ArrowUp' || key === 'ArrowDown';

/** Rows from the top, each from the left; two Cards almost level are one row. */
export const readingOrder = (list: readonly Box[]): Box[] => [...list].sort((a, b) => (Math.abs(a.y - b.y) < 0.02 ? a.x - b.x : a.y - b.y));

/** The one Card Tab stops on: where she last stood, else the one chosen, else the first in reading order. */
export function tabStop(list: readonly Box[], chosen: string | null, last: string | null): string | null {
  const there = (id: string | null) => !!id && list.some((b) => b.id === id);
  return there(last) ? last : there(chosen) ? chosen : readingOrder(list)[0]?.id ?? null;
}

/** The nearest Card that way: straight ahead counts for more than off to a side. Null: none that way. */
export function nearest(list: readonly Box[], from: Box, key: Arrow): Box | null {
  const middle = (b: Box): [number, number] => [b.x + b.w / 2, b.y + b.h / 2];
  const [x, y] = middle(from);
  let best: Box | null = null, score = Infinity;
  for (const b of list) {
    if (b.id === from.id) continue;
    const [bx, by] = middle(b);
    const along = key === 'ArrowRight' ? bx - x : key === 'ArrowLeft' ? x - bx : key === 'ArrowDown' ? by - y : y - by;
    const across = key === 'ArrowRight' || key === 'ArrowLeft' ? Math.abs(by - y) : Math.abs(bx - x);
    if (along <= 0.001) continue;
    if (along + 2 * across < score) { score = along + 2 * across; best = b; }
  }
  return best;
}

/** A step of moving: the named Cards, never past the Board's left, top or foot. */
export const moved = (boxes: readonly Box[], ids: ReadonlySet<string>, dx: number, dy: number, now: string, maxY: number): Box[] =>
  boxes.map((b) => (ids.has(b.id) ? { ...b, x: Math.max(0, b.x + dx), y: Math.max(0, Math.min(maxY, b.y + dy)), updatedAt: now } : b));

/** A step of sizing one Card: its new size is `shaped`'s answer. A text Card she sizes is hers to size from then on: the mark the drag leaves, and on text alone. */
export const sized = (boxes: readonly Box[], id: string, now: string, shaped: (b: Box) => Box): Box[] =>
  boxes.map((b) => (b.id === id ? { ...shaped(b), ...(b.kind === 'text' ? { sizedByHand: true as const } : {}), updatedAt: now } : b));
