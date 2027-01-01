// A PRESET'S PICTURE (Nick, Dec 31: "very sparse, text-heavy, uninspiring"): the shape its notes will stand in on her Board (decks/shapes.ts), small on a tile, large beside the gallery with every step's name on its note. The Visual presets and the kinds of Card keep the
// small drawing they already had, made from what they lay down (components/CardMap.tsx). Drawn, never a file: it wears her theme's own inks.
import { memo, useMemo } from 'react';
import { useDeskLexicon, type DeskTermId } from '../store/deskLexicon';
import { MAP_H, MAP_W, type CardMapShape } from '../decks/cardMap';
import { curve, groundOf, shapeOf, type Ground, type GroundWord, type Spot } from '../decks/shapes';
import type { DeckDefinition } from '../decks/types';

export interface Pictured { h: number; spots: Spot[]; lines: Ground[]; words: GroundWord[]; names: string[]; asks: string[] }

const sheets = (n: number, lift: number): Spot[] => Array.from({ length: n }, (_, i) => ({ x: 240 + (i * 1120) / (n - 1), y: i === lift ? 300 : 440, w: 176, h: 236 }));
/** What a deck lays down when its first answers are taken; her own Pages are not hers to show yet, so those two are drawn as Pages. */
export function pictured(deck: DeckDefinition): Pictured | null {
  if (deck.id === 'from-my-pages' || deck.id === 'collection-order') {
    const spots = sheets(6, deck.id === 'collection-order' ? 2 : -1), y = 590;
    return { h: 760, spots, lines: deck.id === 'collection-order' ? [{ d: curve([[688, 150], [900, 70], [1136, 250]]), k: 'way' }, { d: 'M1106 236L1136 250L1142 218', k: 'arrow' }] : [{ d: `M150 ${y + 20}L1450 ${y + 20}`, k: 'way' }, { d: `M1430 ${y + 8}L1450 ${y + 20}L1430 ${y + 32}`, k: 'arrow' }], words: [], names: [], asks: [] };
  }
  const answers: Record<string, string> = {};
  for (const q of deck.questions) if (q.options.length) answers[q.id] = q.options[Math.min(1, q.options.length - 1)].id;   // the middle answer: five events make a line, three barely do
  for (const pick of [answers, Object.fromEntries(Object.keys(answers).map((k) => [k, deck.questions.find((q) => q.id === k)!.options[0].id]))]) {
    const cards = deck.deal(pick), shape = shapeOf(deck.id, cards.length);
    if (!shape) continue;
    const g = groundOf(deck.id, shape.spots)!;
    return { h: shape.h, spots: shape.spots, lines: g.lines, words: g.words, names: cards.map((c) => c.title), asks: cards.map((c) => c.prompt ?? c.body) };
  }
  return null;
}

const PAD = 40;
/** `full`: each note says its step's name, and the shape its words. */
export const PresetPicture = memo(function PresetPicture({ of, full }: { of: Pictured; full?: boolean }) {
  const { t } = useDeskLexicon();
  return (
    <svg className="wz-shape" viewBox={`${-PAD} ${-PAD} ${1600 + PAD * 2} ${of.h + PAD * 2}`} data-full={full ? '' : undefined} aria-hidden="true">
      {of.lines.map((l, i) => <path key={i} d={l.d} data-k={l.k} />)}
      {of.spots.map((s, i) => (
        <g key={i} className="wz-shape-note">
          <rect x={s.x - s.w / 2} y={s.y - s.h / 2} width={s.w} height={s.h} />
          {full && of.names[i] ? <foreignObject x={s.x - s.w / 2} y={s.y - s.h / 2} width={s.w} height={s.h}><div>{of.names[i]}</div></foreignObject> : <path d={`M${s.x - s.w / 2 + 22} ${s.y - s.h / 2 + 30}h${Math.min(s.w - 44, 130)}`} />}
        </g>
      ))}
      {full && of.words.map((w) => <text key={w.t} x={w.x} y={w.y}>{t(w.t as DeskTermId)}</text>)}
    </svg>
  );
});

export const SmallMap = memo(function SmallMap({ of: { threads, boxes: blocks, lines } }: { of: CardMapShape }) {
  return (
    <svg className="wz-shape" viewBox={`-2 -2 ${MAP_W + 4} ${MAP_H + 4}`} data-small="" aria-hidden="true">
      {threads.map((l, i) => <path key={`t${i}`} d={`M${l[0]} ${l[1]}L${l[2]} ${l[3]}`} data-k="way" />)}
      {blocks.map((b, i) => <rect key={i} x={b[0]} y={b[1]} width={b[2]} height={b[3]} />)}
      {lines.map((l, i) => <path key={`l${i}`} d={l.map((p, j) => `${j ? 'L' : 'M'}${p[0]} ${p[1]}`).join('')} data-k="in" />)}
    </svg>
  );
});

/** A deck's picture is worked out once. */
export const usePictured = (decks: readonly DeckDefinition[]): ReadonlyMap<string, Pictured | null> => useMemo(() => new Map(decks.map((d) => [d.id, pictured(d)])), [decks]);
