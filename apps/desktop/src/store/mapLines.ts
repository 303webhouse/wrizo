// A LINE THAT IS A RIVER, A ROAD OR A BORDER (TUTOR-B; terrain-build-brief-dec23.md, part E: her pen's own stroke, marked as one of the three). How it is painted on the Board's ink sheet and in the brushes' own
// pictures. An older copy knows nothing of the mark and shows a plain pen line. Where a river ends and a road catches is worked out when she draws it (studio/land/cover.ts).
export type MapLine = 'river' | 'road' | 'border';
/** the same line of hers, whichever copy of it this is */
export const sameLine = (a: { line?: string; points: readonly { x: number; y: number }[] }, b: { line?: string; points: readonly { x: number; y: number }[] }): boolean =>
  a.line === b.line && a.points.length === b.points.length && a.points.every((p, i) => p.x === b.points[i].x && p.y === b.points[i].y);
export const MAP_LINES: readonly MapLine[] = ['river', 'road', 'border'];

// A LOOK LENDS ITS HAND (NOMAD; Fable, Dec 24, 1:26 am: "roads, rivers and borders in the sand"). How a look draws her lines on its own ground is the look's to say. The hand comes with the look's own part of the app, so
// a Page never loads one; until it is there, and for a look that lends none, the plain lines below stand. The Board says which look lies on it (LINE_LOOK), and whoever has painted is told when a hand arrives.
export type LineHand = (ctx: CanvasRenderingContext2D, line: MapLine, P: readonly { x: number; y: number }[], sheetW: number, night: boolean) => void;
const hands = new Map<string, LineHand>(), waiting = new Set<() => void>();
/** a map's drawing is painted again: a look's hand has come, or the face a name is set in (inkAlong.ts) */
export const paintAgain = (): void => { waiting.forEach((again) => again()); };
export const lendHand = (look: string, hand: LineHand): void => { hands.set(look, hand); paintAgain(); };
export const whenLent = (again: () => void): (() => void) => { waiting.add(again); return () => { waiting.delete(again); }; };
export const LINE_LOOK = 'data-line-look';
export const lineLookOn = (sheet: Element | null): string | undefined => sheet?.closest(`[${LINE_LOOK}]`)?.getAttribute(LINE_LOOK) ?? undefined;

export function paintMapLine(ctx: CanvasRenderingContext2D, line: MapLine, P: readonly { x: number; y: number }[], sheetW: number, ink: string, dark: boolean, look?: string): void {
  if (P.length < 2) return;
  const hand = look ? hands.get(look) : undefined;
  if (hand) { ctx.save(); hand(ctx, line, P, sheetW, dark); ctx.restore(); return; }
  const s = Math.max(0.75, sheetW / 1600);
  ctx.lineJoin = 'round';
  if (line === 'river') {
    // widening as it goes, in three reaches and the steps between them
    ctx.strokeStyle = dark ? '#5F8CAE' : '#5C86A4';
    ctx.lineCap = 'round';
    for (let i = 1; i < P.length; i += 1) {
      ctx.lineWidth = (1.3 + (2.6 * i) / (P.length - 1)) * s;
      ctx.beginPath(); ctx.moveTo(P[i - 1].x, P[i - 1].y); ctx.lineTo(P[i].x, P[i].y); ctx.stroke();
    }
    return;
  }
  ctx.strokeStyle = ink;
  ctx.lineCap = 'butt';
  ctx.lineWidth = (line === 'road' ? 2.6 : 1.7) * s;
  ctx.setLineDash(line === 'road' ? [10 * s, 7 * s] : [12 * s, 5 * s, 2 * s, 5 * s]);
  ctx.beginPath();
  P.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.stroke();
  ctx.setLineDash([]);
}
