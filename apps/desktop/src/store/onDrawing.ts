// WHICH OF HER CARDS LIE ON A DRAWING (NOMAD; Fable, Dec 24, 8:06 pm: "words that stand on top of a drawing Card at night read poorly: the pale ink on cream... They take the day room's ink there"). In Nomad a Card has no
// paper of its own, so its words are read on whatever lies under them; a drawing keeps its cream by night. Pure: places in, ids out. Nothing is saved.
import type { Box } from '../types';
import { drawnShape } from './cardShape';

/** The ids of the Cards above a drawing whose words begin on it: the part her words fill first (the upper left; the whole of a shaped Card, whose words stand in its middle) lies on it by half or more. */
export function cardsOnDrawings(boxes: readonly Box[]): ReadonlySet<string> {
  const drawings = boxes.filter((b) => b.kind === 'ink'), on = new Set<string>();
  if (!drawings.length) return on;
  for (const b of boxes) {
    if (b.kind !== 'text' && b.kind !== 'page-pin') continue;
    const part = drawnShape(b) ? 1 : 0.6, w = b.w * part, h = b.h * part;
    const covered = (d: Box): number => Math.max(0, Math.min(b.x + w, d.x + d.w) - Math.max(b.x, d.x)) * Math.max(0, Math.min(b.y + h, d.y + d.h) - Math.max(b.y, d.y));
    if (drawings.some((d) => d.z <= b.z && covered(d) >= (w * h) / 2)) on.add(b.id);
  }
  return on;
}
