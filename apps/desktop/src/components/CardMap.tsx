import { cardMap, MAP_H, MAP_W, type CardMapShape } from '../decks/cardMap';
import { visualArrival, type VisualRow } from '../decks/visual';
import type { DeckDefinition } from '../decks/types';
import type { DeskTermId } from '../store/deskLexicon';

// The map on a Preset's card, drawn from the deal itself with its default answers (decks/cardMap.ts is the geometry). Decoration: the card's words say what it makes. Colour is the theme's (styles/38-board-presets.css).
// A deck that deals a Card for each page she picks has no default: six stand for hers.
const SIX = 'a,b,c,d,e,f';

export function deckMap(deck: DeckDefinition): CardMapShape {
  const pages = deck.questions.find((q) => q.kind === 'pages');
  return cardMap(deck.deal(pages ? { [pages.id]: SIX } : {}));
}

export function visualMap(row: VisualRow, say: (k: DeskTermId) => string): CardMapShape {
  const first = Object.fromEntries(row.questions.map((q) => [q.id, q.options[0]?.id ?? '']));
  let n = 0;
  const made = visualArrival(row, first, [], [], say, () => `map-${n += 1}`);
  const lines = made.strokes.map((s) => s.points);
  if (row.preset !== 'map') return cardMap(made.boxes, lines);
  // The Map is two small marks on an open Board, specks when drawn to scale (Fable, Dec 4, 7:01 pm). Each is fitted to its own part of the card's box instead: the compass top right, the scale bar bottom left, its Card beside the bar.
  const compass = cardMap([], lines.slice(0, -1), [44, 2, 18, 24]);
  const bar = cardMap([], lines.slice(-1), [2, 32, 24, 8]);
  const card = cardMap(made.boxes, [], [31, 32, 20, 8]);
  return { boxes: card.boxes, threads: [], lines: [...compass.lines, ...bar.lines] };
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
