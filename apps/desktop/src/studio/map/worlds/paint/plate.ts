// A STAR CHART AND A TOWN AS AN OLD ENGRAVED PLATE (MAPS; the eight frames of Dec 24): Arbor's, on its parchment, and the same plate in Ink and Wash's and Sea Chart's colours. Arbor's border, rose and title are
// its own (arbor/Frame.tsx), laid over by the Board, so none is drawn here. No type is set here.
import { ARBOR_2D } from '../../arbor/colours';
import { ARBOR_MARGIN } from '../../arbor/spots';
import { dustOf, type Grown } from '../grow';
import { centroid, dice, fbm, hash2, inside, between, type Pt } from '../geo';
import { coastAt, riftMid, sunR, sunReach, type Stars, type Sun, type Town } from '../scene';
import { beside, bridgeShape, coastLine, contour, cloudGrid, disc, dot, gateTowers, hatch, hull, laneEnds, line, moat, poly, riftShape, ring, seaShape, side, slopes, towers, wallRuns, wash, H, TURN, W, type Ctx } from './brush';
import type { How } from './survey';

export interface Plate {
  paper: string; ink: string; soft: string; warm: string; red: string; green: string; sea: string; ground: string; pale: string;
  /** the clouds' two washes */ mist: string; deep: string;
  /** the fields' tints, then wood and orchard */ tints: string[]; wood: string; orchard: string; roofs: string[]; wallStone: string; timber: string; lead: string[];
  /** whether the paper is old: stains, specks and folds */ worn: boolean;
}
export const ARBOR: Plate = {
  paper: ARBOR_2D.paper, ink: ARBOR_2D.ink, soft: '#5A4326', warm: '#C99A3B', red: ARBOR_2D.roseRed, green: ARBOR_2D.roseGreen, sea: ARBOR_2D.sea, ground: '#E7D7B0', pale: '#EFE4CB',
  mist: '#F3E9CC', deep: '#9FBBB4', tints: ['#D5D3A6', '#DFCB96', '#C9C58C', '#E3D3A4', '#CBB77F'], wood: '#C3BE85', orchard: '#D3D09C', roofs: ['#B9694B', '#AA5B42', '#C57D5A', '#A8684A', '#BC7452'], wallStone: '#CDBB8F', timber: '#B8935A', lead: ['#7E8A8C', '#6D797C'], worn: true,
};
export const INK: Plate = {
  paper: '#F5EFE1', ink: '#2B2320', soft: '#6E5F52', warm: '#E3C48C', red: '#8A5340', green: '#6D7C63', sea: '#B9CDCB', ground: '#F1E9D8', pale: '#F8F3E8',
  mist: '#E7E6DD', deep: '#B9C4C2', tints: ['#E4DFC4', '#E9DDBB', '#DAD9BC', '#EEE4C8', '#DDD0B0'], wood: '#C2C6A6', orchard: '#D8D6B8', roofs: ['#C9A98C', '#BC9A7E', '#D3B598', '#B8977C', '#CBAA8E'], wallStone: '#DCD3C0', timber: '#C4A67E', lead: ['#8D959E', '#7E8593'], worn: true,
};
export const CHART: Plate = {
  paper: '#F6F4EA', ink: '#1F2428', soft: '#66737A', warm: '#E9DAB2', red: '#A23468', green: '#5E7048', sea: '#BCDADF', ground: '#E9DAB2', pale: '#FBFAF4',
  mist: '#DDECEB', deep: '#BCDADF', tints: ['#E9DAB2', '#E9DAB2', '#E3D3A6', '#EDE1BF', '#E9DAB2'], wood: '#C9CFA4', orchard: '#D9DDB8', roofs: ['#C8B68C', '#C8B68C', '#BFAC80', '#D0BF97', '#C8B68C'], wallStone: '#D8D2BE', timber: '#C9B285', lead: ['#8C9497', '#7B8488'], worn: false,
};

function paper(ctx: Ctx, P: Plate, seed: number, fine: boolean): void {
  ctx.fillStyle = P.paper; ctx.fillRect(0, 0, W, H);
  if (!P.worn) return;
  // cloudy stains, darker at the edges
  const small = side(400, 250), img = small.ctx.createImageData(400, 250);
  for (let y = 0; y < 250; y += 1) for (let x = 0; x < 400; x += 1) {
    const v = fbm(seed + 40, x / 46, y / 46), e = Math.max(Math.abs(x - 200) / 200, Math.abs(y - 125) / 125), a = Math.max(0, v - 0.52) * 0.55 + e * e * e * e * 0.42;
    const k = (y * 400 + x) * 4;
    img.data[k] = 167; img.data[k + 1] = 127; img.data[k + 2] = 69; img.data[k + 3] = Math.round(Math.min(1, a) * 255);
  }
  small.ctx.putImageData(img, 0, 0);
  ctx.save(); ctx.globalAlpha = P === ARBOR ? 1 : 0.45; ctx.drawImage(small.canvas, 0, 0, W, H); ctx.restore();
  if (!fine) return;
  const r = dice(seed + 77);
  ctx.save(); ctx.fillStyle = P.soft;
  for (let i = 0; i < 5200; i += 1) { ctx.globalAlpha = r() * 0.16; dot(ctx, r() * W, r() * H, r() * 1.2); }
  ctx.globalAlpha = 0.16; ctx.strokeStyle = '#6B4F2A'; ctx.lineWidth = 2.4; line(ctx, [[W / 2, 0], [W / 2 + 2, H]]); line(ctx, [[0, H / 2 + 4], [W, H / 2]]);
  ctx.strokeStyle = '#FFF6DF'; ctx.globalAlpha = 0.4; ctx.lineWidth = 1.4; line(ctx, [[W / 2 + 3, 0], [W / 2 + 5, H]]); line(ctx, [[0, H / 2 + 7], [W, H / 2 + 3]]);
  ctx.restore();
}
/** on Arbor's sheet the drawing stops at the frame's inner line, as a land's does: outside it is bare paper, for the Board's border to stand on (Fable, Dec 24, 3:40 pm) */
function within(ctx: Ctx, P: Plate, draw: () => void): void {
  if (P !== ARBOR) { draw(); return; }
  const m = ARBOR_MARGIN / 1.012;
  ctx.save(); ctx.beginPath(); ctx.rect(m, m, W - 2 * m, H - 2 * m); ctx.clip(); draw(); ctx.restore();
}
/** a sea chart's neatline and its bars */
export function neatline(ctx: Ctx, P: Plate): void {
  const o = 14, i = 30;
  ctx.save();
  ctx.fillStyle = P.paper; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.rect(i, i, W - 2 * i, H - 2 * i); ctx.fill('evenodd');
  ctx.strokeStyle = P.ink; ctx.lineWidth = 1; ctx.strokeRect(o, o, W - 2 * o, H - 2 * o); ctx.lineWidth = 2.2; ctx.strokeRect(i, i, W - 2 * i, H - 2 * i);
  ctx.fillStyle = P.ink;
  for (let x = i, n = 0; x < W - i; x += 40, n += 1) if (n % 2 === 0) { const w = Math.min(40, W - i - x); ctx.fillRect(x, o + 4, w, 8); ctx.fillRect(x, H - o - 12, w, 8); }
  for (let y = i, n = 0; y < H - i; y += 40, n += 1) if (n % 2 === 0) { const h = Math.min(40, H - i - y); ctx.fillRect(o + 4, y, 8, h); ctx.fillRect(W - o - 12, y, 8, h); }
  ctx.restore();
}
/** a sea chart's lines of bearing */
function rhumbs(ctx: Ctx, P: Plate, x: number, y: number): void {
  ctx.save(); ctx.strokeStyle = P.soft; ctx.globalAlpha = 0.22; ctx.lineWidth = 0.8;
  for (let i = 0; i < 32; i += 1) { const a = (i / 32) * TURN; line(ctx, [[x, y], [x + Math.cos(a) * 2200, y + Math.sin(a) * 2200]]); }
  ring(ctx, x, y, 210);
  ctx.restore();
}

/** a sun as an engraver's burst */
function burst(ctx: Ctx, P: Plate, kind: Sun['kind'], R0: number, pen: number): void {
  const R = R0 * 1.75;
  const ray = (a: number, len: number, half: number, light: string, shade: string) => {
    const tip: Pt = [Math.cos(a) * len, Math.sin(a) * len], l: Pt = [Math.cos(a - Math.PI / 2) * half, Math.sin(a - Math.PI / 2) * half];
    ctx.fillStyle = light; poly(ctx, [[0, 0], l, tip]); ctx.fill(); ctx.stroke();
    ctx.fillStyle = shade; poly(ctx, [[0, 0], [-l[0], -l[1]], tip]); ctx.fill(); ctx.stroke();
  };
  ctx.strokeStyle = P.ink; ctx.lineWidth = 0.7 * pen;
  const n = kind === 'dwarf' ? 6 : 8;
  if (kind !== 'dwarf') for (let i = 0; i < n; i += 1) ray(((i + 0.5) / n) * TURN - Math.PI / 2, R * 0.72, R * 0.14, P.pale, P.warm);
  for (let i = 0; i < n; i += 1) ray((i / n) * TURN - Math.PI / 2, R * (kind === 'giant' ? 1.25 : 1), R * 0.17, P.warm, kind === 'dwarf' ? P.red : P.soft);
  ctx.fillStyle = P.pale; disc(ctx, 0, 0, R0 * 0.62); ctx.fill(); ctx.stroke();
  ctx.fillStyle = P.ink; dot(ctx, 0, 0, 1.6 * pen);
}

export function starPlate(ctx: Ctx, s: Stars, P: Plate, how: How): void {
  paper(ctx, P, s.seed, how.fine);
  within(ctx, P, () => sky(ctx, s, P, how));
}
function sky(ctx: Ctx, s: Stars, P: Plate, { pen, fine }: How): void {
  if (P === CHART) rhumbs(ctx, P, s.hole?.x ?? 800, s.hole?.y ?? 500);
  else {
    // the grid of the heavens: a pole far above the plate
    const px = W / 2, py = -1150;
    ctx.save(); ctx.strokeStyle = P.soft; ctx.globalAlpha = 0.3; ctx.lineWidth = 0.8 * pen;
    for (let rad = 1250; rad < 2400; rad += 165) ring(ctx, px, py, rad);
    for (let i = -11; i <= 11; i += 1) { const a = Math.PI / 2 + i * 0.062; line(ctx, [[px + Math.cos(a) * 1150, py + Math.sin(a) * 1150], [px + Math.cos(a) * 2500, py + Math.sin(a) * 2500]]); }
    ctx.restore();
    // the ecliptic: a ruled band across the plate
    const eq = (x: number, off: number): number => 500 + Math.sin(x / 390 + (s.seed % 7)) * 215 + off;
    ctx.save(); ctx.strokeStyle = P.red; ctx.globalAlpha = 0.45; ctx.lineWidth = 1 * pen;
    for (const off of [-9, 9]) { ctx.beginPath(); for (let x = 36; x <= W - 36; x += 12) ctx.lineTo(x, eq(x, off)); ctx.stroke(); }
    ctx.fillStyle = P.red; ctx.globalAlpha = 0.18;
    for (let x = 58; x < W - 40; x += 36) { poly(ctx, [[x, eq(x, -9)], [x + 18, eq(x + 18, -9)], [x + 18, eq(x + 18, 9)], [x, eq(x, 9)]]); ctx.fill(); }
    ctx.restore();
  }
  // the clouds, stippled
  const g = cloudGrid(s, 4), r = dice(s.seed + 5);
  wash(ctx, g, 0.3, P.mist, 0.6); wash(ctx, g, 0.58, P.deep, 0.34);
  ctx.save(); ctx.fillStyle = P.soft;
  if (fine) for (let i = 0; i < 26000; i += 1) { const x = r() * W, y = r() * H, v = g.at(x, y); if (v > 0.14 && r() < (v - 0.1) * 0.95) { ctx.globalAlpha = 0.22 + r() * 0.4; dot(ctx, x, y, 0.55 + r() * 0.75); } }
  ctx.strokeStyle = P.soft; ctx.lineWidth = 0.7 * pen; ctx.globalAlpha = 0.42; contour(ctx, g, 0.3);
  ctx.restore();
  // the lesser stars
  if (fine) {
    ctx.save(); ctx.fillStyle = P.ink;
    dustOf(s).forEach((f, i) => {
      if (i % 2) return;
      ctx.globalAlpha = 0.45 + f.m * 0.5;
      if (f.m > 0.45) { const R = 3 + f.m * 4.5, q = R * 0.24; poly(ctx, [[f.x, f.y - R], [f.x + q, f.y - q], [f.x + R, f.y], [f.x + q, f.y + q], [f.x, f.y + R], [f.x - q, f.y + q], [f.x - R, f.y], [f.x - q, f.y - q]]); ctx.fill(); }
      else dot(ctx, f.x, f.y, 0.8 + f.m * 1.8);
    });
    ctx.restore();
  }
  if (s.rift) {
    const mid = riftMid(s);
    ctx.save(); poly(ctx, riftShape(mid)); ctx.fillStyle = P.soft; ctx.globalAlpha = 0.12; ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = P.ink; ctx.lineWidth = 1.1 * pen; ctx.stroke();
    ctx.clip(); ctx.globalAlpha = 0.5; ctx.lineWidth = 0.7 * pen; ctx.strokeStyle = P.soft;
    for (let y = 14; y < H; y += 11) { ctx.beginPath(); for (let x = mid(y) - 95; x <= mid(y) + 95; x += 8) ctx.lineTo(x, y + Math.sin(x / 9 + y) * 2.2); ctx.stroke(); }
    ctx.restore();
  }
  if (s.hole) {
    const { x, y, r: rad } = s.hole;
    ctx.save(); ctx.translate(x, y); ctx.strokeStyle = P.ink;
    for (let arm = 0; arm < 4; arm += 1) for (let j = -3; j <= 3; j += 1) {
      ctx.beginPath(); ctx.lineWidth = (j === 0 ? 1.4 : 0.6) * pen;
      for (let t = 0.12; t <= 1; t += 0.03) { const a = arm * (Math.PI / 2) + t * 4.1 + j * 0.055, rr = rad * 0.3 + t * rad * 1.5 + j * 2.2; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.78); }
      ctx.stroke();
    }
    ctx.fillStyle = P.ink; dot(ctx, 0, 0, rad * 0.26); ctx.strokeStyle = P.paper; ctx.lineWidth = 1.4 * pen; ring(ctx, 0, 0, rad * 0.18);
    ctx.restore();
  }
  // the courses between
  ctx.save(); ctx.lineCap = 'round';
  const reach = (i: number) => sunReach(s.suns[i]);
  for (const l of s.lanes) {
    const { from, to, ux, uy, len } = laneEnds(s, l.a, l.b, reach, 9), mx = (from[0] + to[0]) / 2, my = (from[1] + to[1]) / 2;
    ctx.strokeStyle = l.main ? P.red : P.ink; ctx.lineWidth = (l.main ? 2.3 : 1.4) * pen; ctx.setLineDash(l.main ? [13, 7] : [1.5, 7]);
    line(ctx, [from, to]);
    ctx.setLineDash([]);
    if (l.main && len > 90) { ctx.lineWidth = 1.6 * pen; line(ctx, [[mx - ux * 7 - uy * 5, my - uy * 7 + ux * 5], [mx + ux * 3, my + uy * 3], [mx - ux * 7 + uy * 5, my - uy * 7 - ux * 5]]); }
    if (l.gate) {
      ctx.fillStyle = P.paper; ctx.strokeStyle = P.ink; ctx.lineWidth = 1.4 * pen; disc(ctx, mx, my, 12); ctx.fill(); ctx.stroke(); ring(ctx, mx, my, 8);
      line(ctx, [[mx - 6, my + 5], [mx - 6, my - 3], [mx, my - 8], [mx + 6, my - 3], [mx + 6, my + 5]]);
    }
  }
  ctx.restore();
  // suns and their worlds
  for (const u of s.suns) {
    const R = sunR(u), far = sunReach(u);
    ctx.save(); ctx.translate(u.x, u.y);
    const glowing = ctx.createRadialGradient(0, 0, 0, 0, 0, far + 6);
    glowing.addColorStop(0, `${P.pale}F2`); glowing.addColorStop(0.75, `${P.pale}B8`); glowing.addColorStop(1, `${P.pale}00`);
    ctx.fillStyle = glowing; dot(ctx, 0, 0, far + 6);
    ctx.strokeStyle = P.soft; ctx.lineWidth = 0.9 * pen; ctx.setLineDash([1.4, 3.2]);
    for (const w of u.planets) ring(ctx, 0, 0, w.orbit);
    ctx.setLineDash([]);
    if (u.belt) { ctx.fillStyle = P.ink; for (let i = 0; i < 90; i += 1) { const a = i * 2.39996, rr = far - 8 + (hash2(s.seed, i, 3) - 0.5) * 7; dot(ctx, Math.cos(a) * rr, Math.sin(a) * rr, 0.9 * pen); } }
    if (u.kind === 'binary') { ctx.save(); ctx.translate(-R, 0); burst(ctx, P, 'sun', R * 0.85, pen); ctx.restore(); ctx.save(); ctx.translate(R * 1.25, 0); burst(ctx, P, 'dwarf', R * 0.6, pen); ctx.restore(); }
    else burst(ctx, P, u.kind, R, pen);
    for (const w of u.planets) {
      const a = (w.a * Math.PI) / 180, x = Math.cos(a) * w.orbit, y = Math.sin(a) * w.orbit;
      ctx.fillStyle = P.pale; ctx.strokeStyle = P.ink; ctx.lineWidth = 1.1 * pen; disc(ctx, x, y, w.size + 0.3); ctx.fill(); ctx.stroke();
      ctx.save(); disc(ctx, x, y, w.size); ctx.clip(); ctx.fillStyle = P.sea; ctx.fillRect(x - w.size, y - w.size, w.size * 2, w.size * 2);
      ctx.strokeStyle = P.ink; ctx.lineWidth = 0.7 * pen; ctx.beginPath();
      for (let d = 0; d < w.size * 2; d += 1.6) { ctx.moveTo(x + Math.cos(a) * d * 0.5 - w.size, y - w.size + d * 2); ctx.lineTo(x + w.size, y - w.size * 2 + d * 2); }
      ctx.globalAlpha = 0.5; ctx.stroke(); ctx.restore();
      if (w.ringed) { ctx.strokeStyle = P.ink; ctx.lineWidth = 0.9 * pen; ctx.beginPath(); ctx.ellipse(x, y, w.size * 2.1, w.size * 0.7, -0.45, 0, TURN); ctx.stroke(); }
      if (w.moon) { ctx.fillStyle = P.ink; dot(ctx, x + w.size + 4, y - w.size - 1, 1.7); }
    }
    ctx.restore();
  }
  if (P === CHART) neatline(ctx, P);
}

export function townPlate(ctx: Ctx, t: Town, grown: Grown, P: Plate, how: How): void {
  paper(ctx, P, t.seed, how.fine);
  within(ctx, P, () => streets(ctx, t, grown, P, how));
}
function streets(ctx: Ctx, t: Town, grown: Grown, P: Plate, { pen, fine }: How): void {
  if (P === CHART) rhumbs(ctx, P, t.mid[0], t.mid[1]);
  ctx.save();
  if (fine) for (const f of grown.fields) {
    ctx.fillStyle = f.kind === 'wood' ? P.wood : f.kind === 'orchard' ? P.orchard : P.tints[Math.floor(f.tone * P.tints.length)];
    ctx.globalAlpha = P === CHART ? 0.4 : 0.66; poly(ctx, f.poly); ctx.fill();
    ctx.strokeStyle = P.soft; ctx.globalAlpha = 0.6; ctx.lineWidth = 0.9 * pen; ctx.stroke();
    if (f.kind === 'plough' && P !== CHART) { ctx.globalAlpha = 0.34; ctx.lineWidth = 0.8; hatch(ctx, f.poly, f.angle, 6.2); }
    if (f.kind === 'pasture') { const c = centroid(f.poly); ctx.globalAlpha = 0.5; ctx.lineWidth = 0.8; for (let i = 0; i < 30; i += 1) { const p: Pt = [c[0] + (hash2(i, Math.round(f.tone * 1e6), 1) - 0.5) * 110, c[1] + (hash2(i, Math.round(f.tone * 1e6), 2) - 0.5) * 110]; if (inside(p, f.poly)) line(ctx, [[p[0] - 3, p[1] - 2.6], p, [p[0] + 3, p[1] - 2.6]]); } }
  }
  ctx.restore();
  if (t.shape === 'hill') { ctx.save(); ctx.strokeStyle = P.ink; ctx.globalAlpha = 0.7; ctx.lineWidth = 0.9 * pen; slopes(ctx, t); ctx.restore(); }
  // trees, drawn as an engraver does: a shadow, a crown
  ctx.save();
  for (const tr of [...grown.trees].sort((a, b) => a.at[1] - b.at[1])) {
    const [x, y] = tr.at, s = tr.size;
    ctx.fillStyle = 'rgba(58,44,22,0.3)'; ctx.beginPath(); ctx.ellipse(x + s * 0.7, y + s * 0.55, s * 0.95, s * 0.6, 0, 0, TURN); ctx.fill();
    ctx.fillStyle = tr.wood ? P.wood : P.orchard; disc(ctx, x, y - 1, s); ctx.fill(); ctx.strokeStyle = P.green; ctx.lineWidth = 0.8 * pen; ctx.stroke();
    if (fine) { ctx.lineWidth = 0.7; ctx.beginPath(); ctx.arc(x, y - 1, s * 0.66, 0.1, 1.9); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y - 1, s * 0.36, 0.3, 1.8); ctx.stroke(); }
  }
  ctx.restore();
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const w of t.roads) { ctx.strokeStyle = P.soft; ctx.lineWidth = w.width + 0.6 * pen; line(ctx, w.line); ctx.strokeStyle = P.pale; ctx.lineWidth = Math.max(1, w.width - 2); ctx.stroke(); }
  ctx.restore();
  ctx.fillStyle = P.ground; poly(ctx, t.wall); ctx.fill();
  if (t.shape === 'hill') {
    ctx.save(); ctx.lineJoin = 'round'; ctx.strokeStyle = P.sea; ctx.lineWidth = 30; poly(ctx, moat(t)); ctx.stroke();
    ctx.strokeStyle = P.ink; ctx.lineWidth = 1 * pen; for (const [off, a] of [[-15, 1], [15, 1], [-10, 0.45], [10, 0.45]]) { ctx.globalAlpha = a; poly(ctx, moat(t, off)); ctx.stroke(); }
    ctx.globalAlpha = 1;
    const c = centroid(t.wall);
    for (const g of t.gates) {
      const d = Math.hypot(g.at[0] - c[0], g.at[1] - c[1]) || 1, out: Pt = [g.at[0] + ((g.at[0] - c[0]) / d) * 58, g.at[1] + ((g.at[1] - c[1]) / d) * 58];
      ctx.strokeStyle = P.ink; ctx.lineWidth = 13; line(ctx, [g.at, out]); ctx.strokeStyle = P.ground; ctx.lineWidth = 10.4; ctx.stroke();
    }
    ctx.restore();
  }
  const shore = (pts: Pt[]) => { for (const [off, a] of [[6, 0.7], [12, 0.45], [20, 0.26]]) { ctx.globalAlpha = a; line(ctx, pts.map(([x, y], i): Pt => [x + off + Math.sin(i / 2.2) * 0.8, y])); } ctx.globalAlpha = 1; };
  if (t.river) {
    ctx.save(); ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
    ctx.strokeStyle = P.ink; ctx.lineWidth = t.river.width + 3 * pen; line(ctx, t.river.line);
    ctx.strokeStyle = P.sea; ctx.lineWidth = t.river.width; ctx.stroke();
    ctx.strokeStyle = P.ink; ctx.lineWidth = 0.8 * pen; for (const [off, a] of [[-0.34, 0.5], [0.34, 0.5], [-0.2, 0.25], [0.2, 0.25]]) { ctx.globalAlpha = a; line(ctx, beside(t.river, off)); }
    ctx.restore();
  }
  if (t.coast) {
    // the sea is solid: its own paper goes under it, so no field's hedge shows through the water (Fable, Dec 24, 3:40 pm)
    ctx.save(); ctx.fillStyle = P.paper; poly(ctx, seaShape(t)); ctx.fill(); ctx.fillStyle = P.sea; ctx.globalAlpha = 0.86; ctx.fill();
    ctx.globalAlpha = 1; ctx.strokeStyle = P.ink; ctx.lineWidth = 0.9 * pen; shore(coastLine(t, 0));
    ctx.lineWidth = 2.4 * pen; line(ctx, coastLine(t, 0));
    if (fine) {
      const r = dice(t.seed + 13); ctx.lineWidth = 0.9; ctx.globalAlpha = 0.45;
      for (let i = 0; i < 150; i += 1) { const x = between(r, 1080, W - 50), y = between(r, 60, H - 60); if (x > coastAt(t.coast, y) + 36) { ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.quadraticCurveTo(x - 4, y - 4, x, y); ctx.quadraticCurveTo(x + 4, y - 4, x + 8, y); ctx.stroke(); } }
    }
    ctx.restore();
  }
  // market, gardens, houses
  ctx.fillStyle = P.pale; poly(ctx, t.market); ctx.fill(); ctx.strokeStyle = P.soft; ctx.lineWidth = 0.8 * pen; ctx.stroke();
  ctx.save(); ctx.strokeStyle = P.green; ctx.fillStyle = P.orchard; ctx.lineWidth = 0.7 * pen;
  for (const g of grown.gardens) {
    poly(ctx, g); ctx.fill(); ctx.stroke();
    if (!fine) continue;
    const c = centroid(g); ctx.globalAlpha = 0.7; hatch(ctx, g, 0.3, 4.4); ctx.globalAlpha = 1; ctx.save(); ctx.fillStyle = P.wood; disc(ctx, c[0], c[1], 3.4); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  ctx.restore();
  const house = (h: readonly Pt[], fill: string) => {
    ctx.fillStyle = 'rgba(48,30,14,0.34)'; poly(ctx, h.map(([x, y]): Pt => [x + 2.6, y + 2.8])); ctx.fill();
    ctx.fillStyle = fill; poly(ctx, h); ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 0.8 * pen; ctx.stroke();
    if (!fine) return;
    // the roof's ridge along the house, its shaded slope darkened
    let best = 0, ux = 1, uy = 0;
    for (let i = 0; i < h.length; i += 1) { const a = h[i], b = h[(i + 1) % h.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > best) { best = l; ux = (b[0] - a[0]) / l; uy = (b[1] - a[1]) / l; } }
    const c = centroid(h as Pt[]);
    let vx = -uy, vy = ux;
    if (vx + vy <= 0) { vx = -vx; vy = -vy; }
    ctx.save(); poly(ctx, h); ctx.clip();
    ctx.fillStyle = 'rgba(60,26,12,0.24)'; poly(ctx, [[c[0] - ux * 60, c[1] - uy * 60], [c[0] + ux * 60, c[1] + uy * 60], [c[0] + ux * 60 + vx * 60, c[1] + uy * 60 + vy * 60], [c[0] - ux * 60 + vx * 60, c[1] - uy * 60 + vy * 60]]); ctx.fill();
    ctx.lineWidth = 0.7; line(ctx, [[c[0] - ux * 60, c[1] - uy * 60], [c[0] + ux * 60, c[1] + uy * 60]]);
    ctx.restore();
  };
  [...grown.houses].sort((a, b) => centroid(a)[1] - centroid(b)[1]).forEach((h) => { const c = centroid(h); house(h, P.roofs[Math.floor(hash2(t.seed, Math.round(c[0]), Math.round(c[1])) * P.roofs.length)]); });
  for (const s of t.stalls) house(s, P.warm);
  ctx.fillStyle = P.pale; ctx.strokeStyle = P.ink; ctx.lineWidth = 1.2 * pen; disc(ctx, t.well[0], t.well[1], 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = P.sea; disc(ctx, t.well[0], t.well[1], 3.4); ctx.fill(); ctx.stroke();
  if (t.church) house(t.church, P.lead[0]);
  if (t.tower) {
    house(t.tower, P.lead[1]);
    // the spire, seen from above: its four ridges meet at the point. No cross: it is her world (Fable, Dec 24, 1:59 pm)
    const c = centroid(t.tower); ctx.strokeStyle = P.ink; ctx.lineWidth = 1 * pen; for (const q of t.tower) line(ctx, [c, q]);
  }
  if (t.hall) house(t.hall, P.roofs[1]);
  if (t.ward && t.keep && t.range) {
    ctx.fillStyle = P.tints[1]; poly(ctx, t.ward); ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 6 * pen; ctx.stroke(); ctx.strokeStyle = P.wallStone; ctx.lineWidth = 3 * pen; ctx.stroke();
    ctx.strokeStyle = P.ink; ctx.lineWidth = 1.2 * pen; for (const p of t.ward) { ctx.fillStyle = P.wallStone; disc(ctx, p[0], p[1], 7.5); ctx.fill(); ctx.stroke(); }
    house(t.range, P.roofs[1]); house(t.keep, P.wallStone);
    for (const p of t.keep) { ctx.fillStyle = P.roofs[0]; disc(ctx, p[0], p[1], 10); ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 1 * pen; ctx.stroke(); line(ctx, [[p[0] - 7, p[1] - 7], [p[0] + 7, p[1] + 7]]); line(ctx, [[p[0] + 7, p[1] - 7], [p[0] - 7, p[1] + 7]]); }
  }
  // the wall, with its towers
  const runs = wallRuns(t);
  ctx.save(); ctx.lineCap = 'butt';
  for (const [a, b] of runs) { ctx.strokeStyle = 'rgba(48,30,14,0.32)'; ctx.lineWidth = 10; line(ctx, [[a[0] + 4, a[1] + 5], [b[0] + 4, b[1] + 5]]); }
  for (const run of runs) { ctx.strokeStyle = P.ink; ctx.lineWidth = 10 * Math.max(1, pen * 0.8); line(ctx, run); ctx.strokeStyle = P.wallStone; ctx.lineWidth = 6.4; ctx.stroke(); ctx.strokeStyle = P.ink; ctx.setLineDash([2, 6]); ctx.stroke(); ctx.setLineDash([]); }
  for (const p of [...towers(t, runs), ...gateTowers(t)]) { ctx.fillStyle = P.wallStone; ctx.strokeStyle = P.ink; ctx.lineWidth = 1.6 * pen; disc(ctx, p[0], p[1], 10.5); ctx.fill(); ctx.stroke(); ctx.fillStyle = P.roofs[1]; disc(ctx, p[0], p[1], 6.5); ctx.fill(); ctx.stroke(); }
  ctx.restore();
  if (t.coast) {
    ctx.save(); ctx.lineCap = 'butt';
    for (const m of t.moles) { ctx.strokeStyle = P.ink; ctx.lineWidth = m.width + pen; line(ctx, m.line); ctx.strokeStyle = P.wallStone; ctx.lineWidth = m.width - 3; ctx.stroke(); ctx.strokeStyle = P.ink; ctx.setLineDash([1, 9]); ctx.stroke(); ctx.setLineDash([]); }
    const first = t.moles[0];
    if (first) {
      const end = first.line[first.line.length - 1];
      ctx.strokeStyle = P.ink; ctx.lineWidth = 1 * pen; for (let i = 0; i < 14; i += 1) { const a = (i / 14) * TURN; line(ctx, [[end[0] + Math.cos(a) * 16, end[1] + Math.sin(a) * 16], [end[0] + Math.cos(a) * 30, end[1] + Math.sin(a) * 30]]); }
      ctx.fillStyle = P.pale; disc(ctx, end[0], end[1], 13); ctx.fill(); ctx.lineWidth = 1.6 * pen; ctx.stroke(); ctx.fillStyle = P.red; disc(ctx, end[0], end[1], 7); ctx.fill(); ctx.stroke();
    }
    for (const p of t.piers) { ctx.strokeStyle = P.ink; ctx.lineWidth = p.width + 2; line(ctx, [p.a, p.b]); ctx.strokeStyle = P.timber; ctx.lineWidth = p.width - 0.6; ctx.stroke(); ctx.strokeStyle = P.ink; ctx.setLineDash([0.9, 6]); ctx.stroke(); ctx.setLineDash([]); }
    ctx.restore();
    for (const b of t.boats) {
      ctx.fillStyle = P.timber; ctx.strokeStyle = P.ink; ctx.lineWidth = 1 * pen;
      const at = hull(ctx, b); ctx.fill(); ctx.stroke();
      if (!b.sail) continue;
      const [x, y] = at(0, 0); ctx.fillStyle = P.pale; ctx.lineWidth = 0.9 * pen;
      ctx.beginPath(); ctx.moveTo(x, y - b.len * 0.9); ctx.quadraticCurveTo(x + b.len * 0.46, y - b.len * 0.62, x + b.len * 0.34, y - b.len * 0.18); ctx.lineTo(x, y - b.len * 0.18); ctx.closePath(); ctx.fill(); ctx.stroke();
      line(ctx, [[x, y], [x, y - b.len * 0.95]]); ctx.fillStyle = P.red; poly(ctx, [[x, y - b.len * 0.95], [x - 9, y - b.len * 0.89], [x, y - b.len * 0.83]]); ctx.fill();
    }
  }
  for (const b of t.bridges) {
    const shape = bridgeShape(b);
    ctx.fillStyle = P.wallStone; poly(ctx, shape.deck); ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 2.6 * pen; for (const rail of shape.rails) line(ctx, rail);
    ctx.fillStyle = P.lead[0]; ctx.lineWidth = 1 * pen; for (const p of shape.piers) { disc(ctx, p[0], p[1], 4); ctx.fill(); ctx.stroke(); }
  }
  if (P === CHART) neatline(ctx, P);
}
