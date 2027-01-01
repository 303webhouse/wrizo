import { cardMap, MAP_H, MAP_W, type CardMapShape } from '../decks/cardMap';
import { visualArrival, type VisualRow } from '../decks/visual';
import { isGrid } from '../store/visualPresets';
import type { DeckDefinition } from '../decks/types';
import type { DeskTermId } from '../store/deskLexicon';

// The map on a Preset's card, drawn from the deal itself with its default answers (decks/cardMap.ts is the geometry). Decoration: the card's words say what it makes. Colour is the theme's (styles/38-board-presets.css).
// A deck that deals a Card for each page she picks has no default: six stand for hers.
const SIX = 'a,b,c,d,e,f';

export function deckMap(deck: DeckDefinition): CardMapShape {
  const pages = deck.questions.find((q) => q.kind === 'pages');
  return cardMap(deck.deal(pages ? { [pages.id]: SIX } : {}));
}

/** The Map's card picture: a coast and two places (Fable, Dec 24: "a coast on its small picture"). */
export const COAST: CardMapShape = {
  boxes: [[14, 12, 3, 3], [44, 28, 3, 3]], threads: [],
  lines: [[[4, 30], [10, 24], [12, 17], [19, 9], [27, 12], [31, 7], [40, 8], [43, 15], [52, 17], [60, 13]], [[60, 13], [57, 24], [61, 31], [54, 39], [41, 36], [33, 41], [21, 37], [12, 40], [4, 30]]],
};

/** An Inside's: five rooms and their doors. */
export const ROOMS: CardMapShape = {
  boxes: [[6, 6, 18, 14], [24, 6, 24, 14], [6, 20, 30, 8], [36, 20, 12, 18], [6, 28, 30, 10]], threads: [], lines: [[[14, 20], [18, 20]], [[28, 20], [32, 20]], [[24, 11], [24, 14]], [[36, 23], [36, 26]], [[18, 28], [22, 28]]],
};

export function visualMap(row: VisualRow, say: (k: DeskTermId) => string): CardMapShape {
  if (row.preset === 'inside') return ROOMS;
  const first = Object.fromEntries(row.questions.map((q) => [q.id, q.options[0]?.id ?? '']));
  let n = 0;
  const made = visualArrival(row, first, [], [], say, () => `map-${n += 1}`);
  const deal = made.boxes;   // the deal in memory, read once; no stored Board is read here
  const lines = made.strokes.map((s) => s.points);
  // a page grid is pictured by its first Sheet and its panels, or the four would all look like Comic Pages
  const sheet = isGrid(row.preset) ? deal.find((b) => b.sheet) : undefined;
  if (sheet) return cardMap([sheet], (sheet.strokes ?? []).map((s) => s.points.map((p) => ({ x: sheet.x + p.x * sheet.w, y: sheet.y + p.y * sheet.w }))));
  return row.preset === 'map' ? COAST : cardMap(deal, lines);
}

export function CardMap({ shape }: { shape: CardMapShape }) {
  return (
    <svg className="wz-bp-map" width={MAP_W} height={MAP_H} viewBox={`0 0 ${MAP_W} ${MAP_H}`} aria-hidden="true" focusable="false">
      {shape.threads.map(([x1, y1, x2, y2], i) => <line key={`t${i}`} className="wz-bp-map-thread" x1={x1} y1={y1} x2={x2} y2={y2} />)}
      {shape.boxes.map(([x, y, w, h], i) => <rect key={`b${i}`} x={x} y={y} width={w} height={h} />)}
      {shape.lines.map((points, i) => <polyline key={`l${i}`} points={points.map((p) => p.join(',')).join(' ')} />)}
    </svg>
  );
}
