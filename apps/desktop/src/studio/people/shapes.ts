// THE SHAPES (INK, Dec 23; silhouettes brief, section 2 and the 9:05 pm box): the Wrizors' people.json (faces, hair, beards, hats, clothes, items, builds, and `no`, the pairs that never meet), as data, in its own chunk. Nothing here loads on a Page: it comes with the tray, on the press (draw.ts
// and throw.ts import this; only the tray imports them, and by import()). A part's name, once shipped, never means another shape (the table in scripts/harness/silhouettes-frozen-dec23.json holds each one's mark; silhouettes-dec23.mjs goes red if one changes).
import data from './people.json';
import type { ShapeSet } from './types';

export const SHAPES = data as unknown as ShapeSet;
