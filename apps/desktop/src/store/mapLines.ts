// A LINE THAT IS A RIVER, A ROAD OR A BORDER (TUTOR-B; terrain-build-brief-dec23.md, part E: her pen's own stroke, marked as one of the three). How it is painted on the Board's ink sheet and in the brushes' own
// pictures. An older copy knows nothing of the mark and shows a plain pen line. Where a river ends and a road catches is worked out when she draws it (studio/land/cover.ts).
export type MapLine = 'river' | 'road' | 'border';
/** the same line of hers, whichever copy of it this is */
export const sameLine = (a: { line?: string; points: readonly { x: number; y: number }[] }, b: { line?: string; points: readonly { x: number; y: number }[] }): boolean =>
  a.line === b.line && a.points.length === b.points.length && a.points.every((p, i) => p.x === b.points[i].x && p.y === b.points[i].y);
export const MAP_LINES: readonly MapLine[] = ['river', 'road', 'border'];

export function paintMapLine(ctx: CanvasRenderingContext2D, line: MapLine, P: readonly { x: number; y: number }[], sheetW: number, ink: string, dark: boolean): void {
  if (P.length < 2) return;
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
