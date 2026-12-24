// THE SHAPES (INK, Dec 23; silhouettes brief, section 2): the 12 heads, 17 hair, 17 clothes and 12 builds of the Wrizors' people.json, as data, in their own chunk. Nothing here loads on a Page: it comes with the tray, on the press (throw.ts imports this; only the tray imports throw.ts, and by import()).
// A part's name, once shipped, never means another shape (the table in scripts/harness/silhouettes-dec23.mjs holds each one's mark and goes red if one changes).
import data from './people.json';
import type { ShapeSet } from './types';

export const SHAPES = data as unknown as ShapeSet;
