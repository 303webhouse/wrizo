// A STAR CHART AND A TOWN AS A SURVEY SHEET (MAPS; the eight frames of Dec 24): Machina's ink on white, by day and by night, and the same sheet in another look's colours. The sheet's own edge, grid and north are
// not drawn here: on the Board draw.ts lays them as it does for a land. No type is set here, so the worker draws the same as the page.
import { dustOf, growTown, type Grown } from '../grow';
import { onSheet } from './on';
import { hash2, inside, centroid, inset, type Pt } from '../geo';
import { riftMid, sunR, sunReach, type Scene, type Stars, type Town, type Way } from '../scene';
import { beside, bridgeShape, coastLine, contour, cloudGrid, disc, dot, gateTowers, hatch, hull, laneEnds, line, moat, poly, riftShape, ring, seaShape, slopes, towers, wallRuns, wash, H, TURN, W, type Ctx } from './brush';

export interface Survey { ink: string; thin: string; thick: string; blue: string; paper: string; water: string; deep: string; figures: string; tree: string; leaf: string; house: string; houseLine: string; yard: string }
export const BY_DAY: Survey = { ink: '#1B1E21', thin: '#B4BBC1', thick: '#8B959D', blue: '#5C86A4', paper: '#FBFBFA', water: '#EEF3F6', deep: '#DDE8EF', figures: '#6B757E', tree: '#758A70', leaf: '#EEF2EA', house: '#D9DEE2', houseLine: '#2E3338', yard: '#F1F3F5' };
export const BY_NIGHT: Survey = { ink: '#AEB8C0', thin: '#3A444D', thick: '#56626D', blue: '#5F8CAE', paper: '#20262C', water: '#19222A', deep: '#1C2833', figures: '#838E98', tree: '#64806A', leaf: '#232D28', house: '#343C44', houseLine: '#9AA5AE', yard: '#262D34' };
/** one colour and no ground of its own: the first lines under a picture that is still being drawn (Arbor's brown) */
export const inOneColour = (c: string): Survey => { const none = 'rgba(0,0,0,0)'; return { ink: c, thin: c, thick: c, blue: c, paper: none, water: none, deep: none, figures: c, tree: c, leaf: none, house: none, houseLine: c, yard: none }; };

/** `pen` thickens what must still be seen on a small picture; `fine` is whether there is room for the small things */
export interface How { pen: number; fine: boolean }

/** Machina's own lines for a scene, on the Board and in draw.ts: by day, by night, or all in one colour under a picture that is still being drawn */
export function surveyOn(ctx: Ctx, s: Scene, w: number, h: number, night: boolean, tint?: string): void {
  const P = tint ? inOneColour(tint) : night ? BY_NIGHT : BY_DAY;
  onSheet(ctx, w, h, (how) => { if (s.kind === 'stars') starSurvey(ctx, s, P, how); else townSurvey(ctx, s, growTown(s), P, how); });
}

export function starSurvey(ctx: Ctx, s: Stars, P: Survey, { pen, fine }: How): void {
  ctx.fillStyle = P.paper; ctx.fillRect(0, 0, W, H);
  const g = cloudGrid(s, 4);
  wash(ctx, g, 0.3, P.water, P.paper === 'rgba(0,0,0,0)' ? 0 : 1); wash(ctx, g, 0.62, P.deep, P.paper === 'rgba(0,0,0,0)' ? 0 : 0.8);
  ctx.save(); ctx.strokeStyle = P.blue;
  ctx.lineWidth = 0.8 * pen; ctx.globalAlpha = 0.34; contour(ctx, g, 0.14);
  ctx.globalAlpha = 0.55; contour(ctx, g, 0.3); contour(ctx, g, 0.46);
  ctx.globalAlpha = 0.85; ctx.lineWidth = 1.2 * pen; contour(ctx, g, 0.62);
  ctx.restore();
  // the field of small catalogued stars
  ctx.fillStyle = P.thick;
  if (fine) for (const f of dustOf(s)) if (f.a < 0.75) dot(ctx, f.x, f.y, 0.6 + f.m * 1.7);
  if (s.rift) {
    ctx.save(); poly(ctx, riftShape(riftMid(s)));
    ctx.strokeStyle = P.ink; ctx.lineWidth = 1.1 * pen; ctx.setLineDash([9, 5, 2, 5]); ctx.stroke(); ctx.setLineDash([]);
    ctx.clip(); ctx.globalAlpha = 0.28; ctx.lineWidth = 0.9 * pen; ctx.beginPath();
    for (let x = -H; x < W + H; x += 13) { ctx.moveTo(x, 0); ctx.lineTo(x + H * 0.6, H); }
    ctx.stroke(); ctx.restore();
  }
  if (s.hole) {
    const { x, y, r } = s.hole;
    ctx.save(); ctx.strokeStyle = P.ink;
    for (let i = 0; i < 7; i += 1) { ctx.lineWidth = (i === 0 ? 2.4 : 0.9) * pen; ctx.globalAlpha = 1 - i * 0.12; ctx.setLineDash(i > 2 ? [3 + i, 5 + i] : []); ring(ctx, x, y, r * (0.5 + i * 0.27)); }
    ctx.setLineDash([]); ctx.globalAlpha = 1; ctx.fillStyle = P.ink; dot(ctx, x, y, r * 0.34); ctx.restore();
  }
  // lanes
  ctx.save(); ctx.lineCap = 'round';
  const reach = (i: number) => sunReach(s.suns[i]);
  for (const l of s.lanes) {
    const { from, to, ux, uy, len } = laneEnds(s, l.a, l.b, reach, 5);
    ctx.strokeStyle = l.main ? P.ink : P.thick; ctx.lineWidth = (l.main ? 2.1 : 1.3) * pen; ctx.setLineDash(l.main ? [] : [7, 7]);
    line(ctx, [from, to]);
    if (l.main) {
      ctx.setLineDash([]); ctx.lineWidth = 1.1 * pen; ctx.beginPath();
      for (let d = 40; d < len - 20; d += 40) { const x = from[0] + ux * d, y = from[1] + uy * d; ctx.moveTo(x - uy * 4.5, y + ux * 4.5); ctx.lineTo(x + uy * 4.5, y - ux * 4.5); }
      ctx.stroke();
    }
    if (l.gate) {
      ctx.save(); ctx.setLineDash([]); ctx.translate((from[0] + to[0]) / 2, (from[1] + to[1]) / 2); ctx.rotate(Math.atan2(uy, ux));
      ctx.fillStyle = P.paper; ctx.strokeStyle = P.ink; ctx.lineWidth = 1.8 * pen; ctx.fillRect(-9, -9, 18, 18); ctx.strokeRect(-9, -9, 18, 18); line(ctx, [[0, -9], [0, 9]]); ctx.restore();
    }
  }
  ctx.restore();
  // suns and their worlds
  for (const u of s.suns) {
    const R = sunR(u), far = sunReach(u);
    ctx.save(); ctx.translate(u.x, u.y);
    ctx.fillStyle = P.paper; ctx.globalAlpha = 0.82; dot(ctx, 0, 0, far); ctx.globalAlpha = 1;
    ctx.strokeStyle = P.thick; ctx.lineWidth = 0.9 * pen;
    for (const w of u.planets) ring(ctx, 0, 0, w.orbit);
    if (u.belt) { ctx.fillStyle = P.figures; for (let i = 0; i < 90; i += 1) { const a = i * 2.39996, rr = far - 8 + (hash2(s.seed, i, 3) - 0.5) * 7; dot(ctx, Math.cos(a) * rr, Math.sin(a) * rr, 0.9 * pen); } }
    ctx.fillStyle = P.ink; ctx.strokeStyle = P.ink;
    if (u.kind === 'binary') { dot(ctx, -R * 0.65, 0, R * 0.72); dot(ctx, R * 0.9, 0, R * 0.52); }
    else if (u.kind === 'dwarf') { ctx.lineWidth = 2 * pen; ring(ctx, 0, 0, R); dot(ctx, 0, 0, 2.2); }
    else {
      dot(ctx, 0, 0, R);
      ctx.lineWidth = 1.2 * pen; ring(ctx, 0, 0, R + 3.6);
      if (u.kind === 'giant') { ctx.beginPath(); for (let i = 0; i < 4; i += 1) { const a = (i * Math.PI) / 2; ctx.moveTo(Math.cos(a) * (R + 4), Math.sin(a) * (R + 4)); ctx.lineTo(Math.cos(a) * (R + 10), Math.sin(a) * (R + 10)); } ctx.stroke(); }
    }
    for (const w of u.planets) {
      const a = (w.a * Math.PI) / 180, x = Math.cos(a) * w.orbit, y = Math.sin(a) * w.orbit;
      ctx.fillStyle = P.paper; ctx.strokeStyle = P.ink; ctx.lineWidth = 1.3 * pen; disc(ctx, x, y, w.size); ctx.fill(); ctx.stroke();
      ctx.fillStyle = P.blue; ctx.beginPath(); ctx.arc(x, y, Math.max(0.6, w.size - 0.9), a - Math.PI / 2, a + Math.PI / 2); ctx.fill();
      if (w.ringed) { ctx.strokeStyle = P.ink; ctx.lineWidth = 0.9 * pen; ctx.beginPath(); ctx.ellipse(x, y, w.size * 2.1, w.size * 0.7, -0.45, 0, TURN); ctx.stroke(); }
      if (w.moon) { ctx.fillStyle = P.ink; dot(ctx, x + w.size + 4, y - w.size - 1, 1.7); }
    }
    ctx.restore();
  }
}

/** a town. `grown` is what was worked out from it (grow.ts) */
export function townSurvey(ctx: Ctx, t: Town, grown: Grown, P: Survey, { pen, fine }: How): void {
  ctx.fillStyle = P.paper; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.strokeStyle = P.thin;
  if (fine) for (const f of grown.fields) {
    ctx.lineWidth = 0.9 * pen; ctx.globalAlpha = 0.9; poly(ctx, f.poly); ctx.stroke();
    if (f.kind === 'plough') { ctx.globalAlpha = 0.5; ctx.lineWidth = 0.7; hatch(ctx, f.poly, f.angle, 7.5); }
    if (f.kind === 'pasture') { ctx.globalAlpha = 0.6; ctx.fillStyle = P.thick; const c = centroid(f.poly); for (let i = 0; i < 40; i += 1) { const p: Pt = [c[0] + (hash2(i, Math.round(f.tone * 1e6), 1) - 0.5) * 110, c[1] + (hash2(i, Math.round(f.tone * 1e6), 2) - 0.5) * 110]; if (inside(p, f.poly)) dot(ctx, p[0], p[1], 0.9); } }
  }
  ctx.restore();
  if (t.shape === 'hill') { ctx.save(); ctx.strokeStyle = P.thick; ctx.globalAlpha = 0.75; ctx.lineWidth = 0.9 * pen; slopes(ctx, t); ctx.restore(); }
  ctx.save(); ctx.fillStyle = P.leaf; ctx.strokeStyle = P.tree; ctx.lineWidth = 1 * pen;
  for (const tr of grown.trees) { disc(ctx, tr.at[0], tr.at[1], tr.size); ctx.fill(); ctx.stroke(); }
  ctx.restore();
  const cased = (w: Way) => { ctx.strokeStyle = P.thick; ctx.lineWidth = w.width * pen; line(ctx, w.line); ctx.strokeStyle = P.paper; ctx.lineWidth = Math.max(1, w.width - 3); ctx.stroke(); };
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const w of t.roads) cased(w);
  ctx.restore();
  // the town's own ground
  ctx.fillStyle = P.paper; poly(ctx, t.wall); ctx.fill();
  if (t.shape === 'hill') {
    ctx.save(); ctx.lineJoin = 'round'; ctx.strokeStyle = P.water; ctx.lineWidth = 30; poly(ctx, moat(t)); ctx.stroke();
    ctx.strokeStyle = P.blue; ctx.lineWidth = 1.1 * pen; for (const off of [-15, 15]) { poly(ctx, moat(t, off)); ctx.stroke(); }
    const c = centroid(t.wall);
    for (const g of t.gates) {
      const d = Math.hypot(g.at[0] - c[0], g.at[1] - c[1]) || 1, out: Pt = [g.at[0] + ((g.at[0] - c[0]) / d) * 58, g.at[1] + ((g.at[1] - c[1]) / d) * 58];
      ctx.strokeStyle = P.ink; ctx.lineWidth = 12; line(ctx, [g.at, out]); ctx.strokeStyle = P.paper; ctx.lineWidth = 9; ctx.stroke();
    }
    ctx.restore();
  }
  if (t.river) {
    ctx.save(); ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
    ctx.strokeStyle = P.ink; ctx.lineWidth = t.river.width + 3.6 * pen; line(ctx, t.river.line);
    ctx.strokeStyle = P.water; ctx.lineWidth = t.river.width; ctx.stroke();
    if (!t.river.stream) { ctx.strokeStyle = P.blue; ctx.globalAlpha = 0.6; ctx.lineWidth = 0.9 * pen; for (const off of [-0.28, 0.28]) line(ctx, beside(t.river, off)); }
    ctx.restore();
  }
  if (t.coast) {
    ctx.fillStyle = P.water; poly(ctx, seaShape(t)); ctx.fill();
    ctx.save(); ctx.strokeStyle = P.blue; for (const [off, a] of [[8, 0.8], [18, 0.5], [31, 0.3]]) { ctx.globalAlpha = a; ctx.lineWidth = 0.9 * pen; line(ctx, coastLine(t, off)); } ctx.restore();
    ctx.strokeStyle = P.ink; ctx.lineWidth = 2.6 * pen; line(ctx, coastLine(t, 0));
  }
  // streets, market, houses
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = P.thin; ctx.lineWidth = 0.8 * pen; ctx.setLineDash([2, 6]);
  for (const s of t.streets) if (s.width > 12) line(ctx, s.line);
  ctx.restore();
  if (fine) {
    ctx.save(); ctx.fillStyle = P.thick; poly(ctx, t.market); ctx.clip();
    for (let x = t.mid[0] - 130; x < t.mid[0] + 130; x += 7) for (let y = t.mid[1] - 110; y < t.mid[1] + 110; y += 7) dot(ctx, x, y, 0.65);
    ctx.restore();
  }
  ctx.strokeStyle = P.ink; ctx.lineWidth = 0.9 * pen; ctx.fillStyle = P.paper;
  for (const s of t.stalls) { poly(ctx, s); ctx.fill(); ctx.stroke(); line(ctx, [s[0], s[2]]); }
  disc(ctx, t.well[0], t.well[1], 6.5); ctx.fill(); ctx.lineWidth = 1.4 * pen; ctx.stroke(); ctx.fillStyle = P.blue; dot(ctx, t.well[0], t.well[1], 2.4);
  ctx.save(); ctx.strokeStyle = P.tree; ctx.fillStyle = P.leaf; ctx.lineWidth = 0.8 * pen;
  for (const g of grown.gardens) { poly(ctx, g); ctx.fill(); ctx.globalAlpha = 0.55; if (fine) hatch(ctx, g, 0.8, 5); ctx.globalAlpha = 1; }
  ctx.restore();
  ctx.fillStyle = P.house; ctx.strokeStyle = P.houseLine; ctx.lineWidth = 0.9 * pen; ctx.lineJoin = 'miter';
  for (const h of grown.houses) { poly(ctx, h); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = P.ink;
  if (t.church) { poly(ctx, t.church); ctx.fill(); }
  if (t.tower) { poly(ctx, t.tower); ctx.fill(); }
  if (t.hall) { ctx.fillStyle = P.thick; ctx.strokeStyle = P.ink; ctx.lineWidth = 1.4 * pen; poly(ctx, t.hall); ctx.fill(); ctx.stroke(); poly(ctx, inset(t.hall, 7)); ctx.fillStyle = P.paper; ctx.fill(); ctx.stroke(); }
  if (t.ward && t.keep && t.range) {
    ctx.fillStyle = P.yard; poly(ctx, t.ward); ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 4 * pen; ctx.stroke();
    ctx.fillStyle = P.ink; for (const p of t.ward) ctx.fillRect(p[0] - 5, p[1] - 5, 10, 10);
    ctx.fillStyle = P.thick; ctx.lineWidth = 1.6 * pen; poly(ctx, t.range); ctx.fill(); ctx.stroke();
    ctx.fillStyle = P.ink; poly(ctx, t.keep); ctx.fill(); for (const p of t.keep) dot(ctx, p[0], p[1], 9);
    ctx.strokeStyle = P.paper; ctx.lineWidth = 1.2; poly(ctx, inset(t.keep, 9)); ctx.stroke();
  }
  // the wall
  const runs = wallRuns(t);
  ctx.save(); ctx.strokeStyle = P.ink; ctx.lineWidth = 6.5 * pen; ctx.lineCap = 'butt';
  for (const run of runs) line(ctx, run);
  for (const p of towers(t, runs)) { ctx.fillStyle = P.ink; ctx.fillRect(p[0] - 8, p[1] - 8, 16, 16); ctx.fillStyle = P.paper; ctx.fillRect(p[0] - 2.2, p[1] - 2.2, 4.4, 4.4); }
  ctx.fillStyle = P.ink;
  for (const p of gateTowers(t)) dot(ctx, p[0], p[1], 8.5);
  ctx.restore();
  // the quay, piers, moles, boats
  if (t.coast) {
    ctx.save(); ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
    for (const m of t.moles) { ctx.strokeStyle = P.ink; ctx.lineWidth = m.width * pen; line(ctx, m.line); ctx.strokeStyle = P.paper; ctx.lineWidth = Math.max(1, m.width - 4.4); ctx.stroke(); }
    const first = t.moles[0];
    if (first) {
      const end = first.line[first.line.length - 1];
      ctx.fillStyle = P.paper; ctx.strokeStyle = P.ink; ctx.lineWidth = 2 * pen; disc(ctx, end[0], end[1], 12); ctx.fill(); ctx.stroke(); ctx.fillStyle = P.ink; dot(ctx, end[0], end[1], 4);
      ctx.lineWidth = 1.2 * pen; for (let i = 0; i < 8; i += 1) { const a = (i * Math.PI) / 4; line(ctx, [[end[0] + Math.cos(a) * 16, end[1] + Math.sin(a) * 16], [end[0] + Math.cos(a) * 24, end[1] + Math.sin(a) * 24]]); }
    }
    for (const p of t.piers) {
      ctx.strokeStyle = P.ink; ctx.lineWidth = p.width + 2 * pen; line(ctx, [p.a, p.b]); ctx.strokeStyle = P.paper; ctx.lineWidth = p.width - 1; ctx.stroke();
      ctx.strokeStyle = P.thick; ctx.lineWidth = 0.8;
      const d = Math.hypot(p.b[0] - p.a[0], p.b[1] - p.a[1]);
      for (let x = 7; x < d; x += 7) { const q: Pt = [p.a[0] + ((p.b[0] - p.a[0]) * x) / d, p.a[1] + ((p.b[1] - p.a[1]) * x) / d]; line(ctx, [[q[0], q[1] - p.width / 2 + 1], [q[0], q[1] + p.width / 2 - 1]]); }
    }
    ctx.restore();
    for (const b of t.boats) {
      ctx.fillStyle = P.paper; ctx.strokeStyle = P.ink; ctx.lineWidth = 1.2 * pen;
      const at = hull(ctx, b); ctx.fill(); ctx.stroke();
      if (b.sail) {
        ctx.lineWidth = 1 * pen; line(ctx, [at(-b.len * 0.34, 0), at(b.len * 0.3, 0)]); ctx.fillStyle = P.ink; const [mx, my] = at(0, 0); dot(ctx, mx, my, 2);
        ctx.save(); ctx.strokeStyle = P.blue; ctx.globalAlpha = 0.6; line(ctx, [at(-b.len * 0.62, -4), at(-b.len * 1.5, -9)]); line(ctx, [at(-b.len * 0.62, 4), at(-b.len * 1.5, 9)]); ctx.restore();
      }
    }
  }
  for (const b of t.bridges) {
    const shape = bridgeShape(b);
    ctx.fillStyle = P.paper; poly(ctx, shape.deck); ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 2 * pen; for (const rail of shape.rails) line(ctx, rail);
    ctx.fillStyle = P.ink; for (const p of shape.piers) ctx.fillRect(p[0] - 2.5, p[1] - 2.5, 5, 5);
  }
}
