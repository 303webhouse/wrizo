import type { Box } from '../types';

// A CARD'S SHAPE AND ITS TURN (Nomad N3; Nick, Dec 19, 12:54 pm: yes to saving both with the Card; Fable, Dec 20, 7:33 am and Dec 22, 12:05 pm). Two optional fields on the Card itself, inside the Board's
// `boxes` jsonb (zero schema: sync stores the blob whole, as `color` and `lit`). ABSENT = today's Card: no shape, not turned. "None" and a turn of 0 REMOVE the key. Each write stamps the Card's own `updatedAt`,
// so the newer choice wins a merge (store/boxTombstones.ts mergeBoxLists). A value this build does not know is KEPT and draws as an ordinary Card. Only Nomad draws them; every other theme keeps them.

export const CARD_SHAPES = ['square', 'circle', 'triangle', 'hexagon'] as const;
export type CardShape = (typeof CARD_SHAPES)[number];

/** The Card's shape, or null: none chosen, or one this build does not know. */
export const cardShapeOf = (b: Pick<Box, 'cardShape'>): CardShape | null => CARD_SHAPES.find((s) => s === b.cardShape) ?? null;

/** Any angle as whole degrees from -179 to 180; anything that is not a number is 0. */
export function asTurn(deg: unknown): number {
  if (typeof deg !== 'number' || !Number.isFinite(deg)) return 0;
  const d = ((Math.round(deg) % 360) + 360) % 360;
  return d > 180 ? d - 360 : d;
}
/** The Card's turn in whole degrees, clockwise; 0 when it was never turned. */
export const cardTurnOf = (b: Pick<Box, 'cardTurn'>): number => asTurn(b.cardTurn);

/** The Card in a new shape (null: None). The same list when nothing changes. */
export function withCardShape(boxes: Box[], id: string, shape: CardShape | null, now: string): Box[] {
  const at = boxes.find((b) => b.id === id);
  if (!at || (shape === null ? !('cardShape' in at) : at.cardShape === shape)) return boxes;
  return boxes.map((b) => {
    if (b.id !== id) return b;
    const { cardShape: _old, ...rest } = b;
    void _old;
    if (shape === null) return { ...rest, updatedAt: now };
    return { ...rest, updatedAt: now, cardShape: shape };
  });
}

/** The Card turned to `deg` (0, or once round: not turned). The same list when nothing changes. */
export function withCardTurn(boxes: Box[], id: string, deg: number, now: string): Box[] {
  const next = asTurn(deg);
  const at = boxes.find((b) => b.id === id);
  if (!at || (next === 0 ? !('cardTurn' in at) : at.cardTurn === next)) return boxes;
  return boxes.map((b) => {
    if (b.id !== id) return b;
    const { cardTurn: _old, ...rest } = b;
    void _old;
    if (next === 0) return { ...rest, updatedAt: now };
    return { ...rest, updatedAt: now, cardTurn: next };
  });
}

/** Both fields as they are stored, for a writer that copies a Card field by field (Copy To, a preset). */
export const keptShape = (b: Pick<Box, 'cardShape' | 'cardTurn'>): Pick<Box, 'cardShape' | 'cardTurn'> => ({
  ...(b.cardShape !== undefined ? { cardShape: b.cardShape } : {}), ...(b.cardTurn !== undefined ? { cardTurn: b.cardTurn } : {}),
});
