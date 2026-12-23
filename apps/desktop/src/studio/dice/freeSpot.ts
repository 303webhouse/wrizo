// STUDIO'S DICE: WHERE A NAMED CARD GOES (TUTOR-B). The first place in what she can see where it covers none of her Cards. All in the Board's own units (fractions of its width). PURE: it imports nothing.

export interface Area { x: number; y: number; w: number; h: number }

const AIR = 0.01;   // the gap kept round a neighbour

/** Rows top to bottom, left to right, inside `view`; null when a `w` by `h` Card has no free place there. */
export function freeSpot(view: Area, taken: readonly Area[], w: number, h: number, step = 0.02): { x: number; y: number } | null {
  const over = (x: number, y: number): boolean => taken.some((t) => x < t.x + t.w + AIR && t.x < x + w + AIR && y < t.y + t.h + AIR && t.y < y + h + AIR);
  for (let y = view.y + AIR; y + h + AIR <= view.y + view.h; y += step) {
    for (let x = view.x + step; x + w + AIR <= view.x + view.w; x += step) {
      if (!over(x, y)) return { x, y };
    }
  }
  return null;
}
