// THE SHAPE UNDER A PRESET'S NOTES, ON HER BOARD (decks/shapes.ts; Nick, Dec 31). The lines run through the notes where they stand now: she moves one and the shape bends after it. Nothing is saved and nothing of it is pressed; a Board whose set is not whole (a step she
// has sent to the Trash) has no shape to draw, and its notes stand as they are.
import { memo, useMemo } from 'react';
import { useDeskLexicon } from '../../store/deskLexicon';
import { groundOf, type Ground, type GroundWord, type Spot } from '../../decks/shapes';
import type { Box } from '../../types';

interface Drawn { key: string; lines: Ground[]; words: GroundWord[] }
/** Each whole set of one preset on this Board, in the order it was dealt. */
function sets(boxes: readonly Box[]): { deck: string; notes: Box[] }[] {
  const by = new Map<string, Box[]>();
  for (const b of boxes) if (b.kind === 'text' && b.deckStep && !b.parentId && !b.deletedAt && !b.purgedAt) by.set(b.deckStep.deck, [...(by.get(b.deckStep.deck) ?? []), b]);
  return [...by].flatMap(([deck, notes]) => {
    const inOrder = [...notes].sort((a, b) => a.z - b.z), steps = new Set(inOrder.map((b) => b.deckStep!.step)), one = steps.size;
    // the same preset laid down twice is two shapes, where its steps are all different
    return inOrder.length > one && inOrder.length % one === 0 && one > 3 ? Array.from({ length: inOrder.length / one }, (_, i) => ({ deck, notes: inOrder.slice(i * one, (i + 1) * one) })) : [{ deck, notes: inOrder }];
  });
}
const spotOf = (b: Box): Spot => ({ x: (b.x + b.w / 2) * 1600, y: (b.y + b.h / 2) * 1600, w: b.w * 1600, h: b.h * 1600 });
/** The sets on this Board that stand in a shape: their notes say their name alone, and the guide asks the question. */
export const shapedSets = (boxes: readonly Box[]): Box[][] => sets(boxes).filter(({ deck, notes }) => !!groundOf(deck, notes.map(() => ({ x: 0, y: 0, w: 1, h: 1 })))).map((x) => x.notes);

/** the lines under every whole set of a Board, for its small picture (components/ProjectPieces.tsx) */
export const groundsOf = (boxes: readonly Box[]): Ground[] => sets(boxes).flatMap(({ deck, notes }) => groundOf(deck, notes.map(spotOf))?.lines ?? []);

export const PresetGround = memo(function PresetGround({ boxes, width, height }: { boxes: readonly Box[]; width: number; height: number }) {
  const { t } = useDeskLexicon();
  const drawn = useMemo<Drawn[]>(() => sets(boxes).flatMap(({ deck, notes }) => {
    const g = groundOf(deck, notes.map(spotOf));
    return g ? [{ key: `${deck}-${notes[0].id}`, lines: g.lines, words: g.words }] : [];
  }), [boxes]);
  if (!drawn.length || width <= 0) return null;
  return (
    <svg className="wz-shape wz-ground" viewBox={`0 0 1600 ${(height / width) * 1600}`} width={width} height={height} aria-hidden="true">
      {drawn.map((d) => <g key={d.key}>{d.lines.map((l, i) => <path key={i} d={l.d} data-k={l.k} />)}{d.words.map((w) => <text key={w.t} x={w.x} y={w.y}>{t(w.t)}</text>)}</g>)}
    </svg>
  );
});
