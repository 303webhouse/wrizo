// THE MAP'S RULER, ITS ARITHMETIC (TUTOR-B; the World room's brief, tip 4: "2.7 × one day's ride"). The scale is hers and is only ever hers: an ordinary line in her ink, and an ordinary Card beside it that says what the
// line stands for and carries #scale. Nothing new is kept, she may draw and write both herself, and the app never invents a unit. Places are in the Board's own measure: across and down, both a share of its width.
import type { Box, Stroke } from '../../types';
import { liveBoxes } from '../../store/boxTombstones';

export interface Scale { unit: string; length: number; cardId: string }
type Pt = { x: number; y: number };

const TAG = /(^|[\s([{"'“‘«])#scale(?![\p{L}\p{M}\p{N}_/-])/iu;
/** how far a label may stand from its line */
const REACH = 0.12;
const long = (dx: number, dy: number): number => Math.sqrt(dx * dx + dy * dy);

/** what the label says the line stands for: its first words, without the tag; '' when it says nothing */
const unitOf = (text: string): string => text.split('\n').map((l) => l.replace(new RegExp(TAG.source, 'giu'), '$1').replace(/\s+/g, ' ').trim()).find((l) => l) ?? '';

const fromLine = (p: Pt, stroke: Stroke): number => {
  let best = Infinity;
  for (let i = 0; i + 1 < stroke.points.length; i += 1) {
    const a = stroke.points[i], b = stroke.points[i + 1], dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, long(p.x - a.x - t * dx, p.y - a.y - t * dy));
  }
  return best;
};

/** the Board's scale, or null: the newest #scale Card that says a unit and has a line by it; the line nearest it, measured from end to end */
export function scaleOf(boxes: readonly Box[], strokes: readonly Stroke[]): Scale | null {
  const labels = liveBoxes(boxes).filter((b) => b.kind === 'text' && TAG.test(b.text ?? '')).sort((a, b) => (b.updatedAt ?? '').localeCompare(a.updatedAt ?? ''));
  for (const card of labels) {
    const unit = unitOf(card.text ?? ''), centre = { x: card.x + card.w / 2, y: card.y + card.h / 2 };
    if (!unit) continue;
    let best: Stroke | null = null, near = REACH + card.h;
    for (const stroke of strokes) {
      if (stroke.eraser || stroke.points.length < 2) continue;
      const d = fromLine(centre, stroke);
      if (d < near) { near = d; best = stroke; }
    }
    if (!best) continue;
    const a = best.points[0], b = best.points[best.points.length - 1], length = long(b.x - a.x, b.y - a.y);
    if (length > 0.004) return { unit, length, cardId: card.id };
  }
  return null;
}

/** "2.7 × one day's ride": one place under ten, whole from ten */
export function reading(dist: number, scale: Scale): string {
  const n = dist / scale.length;
  return `${n < 9.95 ? Number(n.toFixed(1)) : Math.round(n)} × ${scale.unit}`;
}

/** her first measure, once she has said what it stands for: a straight stroke, and a Card under it */
export function makeScale(a: Pt, b: Pt, unit: string, now: string, newId: () => string): { stroke: Stroke; card: Box } | null {
  const words = unit.replace(/\s+/g, ' ').trim();
  if (!words || long(b.x - a.x, b.y - a.y) <= 0.004) return null;
  const stroke: Stroke = { points: Array.from({ length: 9 }, (_, i) => ({ x: a.x + ((b.x - a.x) * i) / 8, y: a.y + ((b.y - a.y) * i) / 8 })) };
  const w = 0.16, h = 0.04;
  const card: Box = { id: newId(), kind: 'text', text: `${words} #scale`, x: Math.max(0, Math.min(1 - w, (a.x + b.x) / 2 - w / 2)), y: Math.max(a.y, b.y) + 0.012, w, h, z: 1, updatedAt: now };
  return { stroke, card };
}
