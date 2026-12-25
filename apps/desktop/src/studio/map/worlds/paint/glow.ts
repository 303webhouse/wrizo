// A STAR CHART AND A TOWN IN LINES OF LIGHT (MAPS; the eight frames of Dec 24): Flux. No type is set here.
import { dustOf, type Grown } from '../grow';
import { centroid, hash2, type Pt } from '../geo';
import { riftMid, sunR, sunReach, type Stars, type Town } from '../scene';
import { bridgeShape, coastLine, contour, cloudGrid, disc, dot, gateTowers, hatch, hull, laneEnds, line, moat, poly, riftShape, ring, seaShape, slopes, towers, wallRuns, wash, H, TURN, W, type Ctx } from './brush';
import type { How } from './survey';

/** a soft light round what is drawn next. A canvas's blur is in its own dots, so it is given the drawing's scale */
const glow = (ctx: Ctx, k: number, color: string, blur: number): void => { ctx.shadowColor = color; ctx.shadowBlur = blur * k; };
const dark = (ctx: Ctx): void => { ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; };

function sheet(ctx: Ctx): void {
  const g = ctx.createRadialGradient(W * 0.46, H * 0.5, 0, W * 0.46, H * 0.5, W * 0.72);
  g.addColorStop(0, '#0F2C40'); g.addColorStop(0.62, '#0B1B2A'); g.addColorStop(1, '#0A1420');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.strokeStyle = '#2AA7E0';
  for (const [step, width, a] of [[20, 0.6, 0.07], [100, 1.1, 0.16]]) {
    ctx.globalAlpha = a; ctx.lineWidth = width; ctx.beginPath();
    for (let x = step; x < W; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
    for (let y = step; y < H; y += step) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
    ctx.stroke();
  }
  ctx.restore();
}

export function starGlow(ctx: Ctx, s: Stars, k: number, { pen, fine }: How): void {
  sheet(ctx);
  const g = cloudGrid(s, 4);
  wash(ctx, g, 0.32, '#13506E', 0.3); wash(ctx, g, 0.6, '#1F7BA8', 0.28);
  ctx.save(); ctx.strokeStyle = '#2AA7E0';
  ctx.lineWidth = 0.8 * pen; ctx.globalAlpha = 0.28; contour(ctx, g, 0.14); ctx.globalAlpha = 0.46; contour(ctx, g, 0.3); ctx.globalAlpha = 0.6; contour(ctx, g, 0.46);
  glow(ctx, k, '#2AA7E0', 8); ctx.strokeStyle = '#8FE3FF'; ctx.globalAlpha = 0.8; ctx.lineWidth = 1.2 * pen; contour(ctx, g, 0.62);
  ctx.restore();
  if (fine) {
    ctx.save();
    for (const f of dustOf(s)) { ctx.globalAlpha = 0.2 + f.m * 0.7; ctx.fillStyle = f.a < 0.2 ? '#7FF0CB' : '#A9ECFF'; dot(ctx, f.x, f.y, 0.55 + f.m * 1.5); }
    ctx.restore();
  }
  if (s.rift) {
    ctx.save(); poly(ctx, riftShape(riftMid(s)));
    ctx.fillStyle = 'rgba(5,10,18,0.55)'; ctx.fill();
    ctx.strokeStyle = '#FF7FA8'; ctx.globalAlpha = 0.7; ctx.lineWidth = 1.2 * pen; ctx.setLineDash([10, 6, 2, 6]); glow(ctx, k, '#FF7FA8', 7); ctx.stroke(); ctx.restore();
  }
  if (s.hole) {
    const { x, y, r } = s.hole;
    ctx.save();
    const halo = ctx.createRadialGradient(x, y, r * 0.3, x, y, r * 2.6);
    halo.addColorStop(0, 'rgba(169,236,255,0.5)'); halo.addColorStop(0.25, 'rgba(42,167,224,0.22)'); halo.addColorStop(1, 'rgba(42,167,224,0)');
    ctx.fillStyle = halo; dot(ctx, x, y, r * 2.6);
    ctx.strokeStyle = '#A9ECFF'; glow(ctx, k, '#5FD4FF', 12);
    for (let i = 0; i < 6; i += 1) { ctx.lineWidth = (i === 0 ? 2.6 : 1) * pen; ctx.globalAlpha = 1 - i * 0.14; ctx.beginPath(); ctx.ellipse(x, y, r * (0.55 + i * 0.34), r * (0.55 + i * 0.34) * (i < 1 ? 1 : 0.55), -0.35, 0, TURN); ctx.stroke(); }
    ctx.globalAlpha = 1; ctx.fillStyle = '#04080F'; disc(ctx, x, y, r * 0.42); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  ctx.save(); ctx.lineCap = 'round';
  const reach = (i: number) => sunReach(s.suns[i]);
  for (const l of s.lanes) {
    const { from, to, ux, uy, len } = laneEnds(s, l.a, l.b, reach, 6);
    if (l.main) {
      ctx.strokeStyle = 'rgba(42,167,224,0.28)'; ctx.lineWidth = 8 * pen; ctx.setLineDash([]); line(ctx, [from, to]);
      glow(ctx, k, '#5FD4FF', 9); ctx.strokeStyle = '#A9ECFF'; ctx.lineWidth = 1.8 * pen; line(ctx, [from, to]); dark(ctx);
      ctx.fillStyle = '#A9ECFF'; for (let d = 46; d < len - 24; d += 46) dot(ctx, from[0] + ux * d, from[1] + uy * d, 2.1 * pen);
    } else { ctx.strokeStyle = 'rgba(95,212,255,0.62)'; ctx.lineWidth = 1.3 * pen; ctx.setLineDash([3, 8]); line(ctx, [from, to]); }
    if (l.gate) {
      ctx.save(); ctx.setLineDash([]); ctx.translate((from[0] + to[0]) / 2, (from[1] + to[1]) / 2); ctx.rotate(Math.PI / 4);
      glow(ctx, k, '#FF7FA8', 10); ctx.strokeStyle = '#FFC2D6'; ctx.fillStyle = '#0B1B2A'; ctx.lineWidth = 2 * pen; ctx.fillRect(-9, -9, 18, 18); ctx.strokeRect(-9, -9, 18, 18); ctx.restore();
    }
  }
  ctx.restore();
  for (const u of s.suns) {
    const R = sunR(u), far = sunReach(u);
    ctx.save(); ctx.translate(u.x, u.y);
    const [core, halo] = u.kind === 'giant' ? ['#FFE7B8', 'rgba(255,196,110,'] : u.kind === 'dwarf' ? ['#FFC6B0', 'rgba(255,140,110,'] : ['#E9FBFF', 'rgba(95,212,255,'];
    const light = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 3.6);
    light.addColorStop(0, `${halo}0.85)`); light.addColorStop(0.35, `${halo}0.28)`); light.addColorStop(1, `${halo}0)`);
    ctx.fillStyle = light; dot(ctx, 0, 0, R * 3.6);
    ctx.strokeStyle = 'rgba(95,212,255,0.55)'; ctx.lineWidth = 0.9 * pen;
    for (const w of u.planets) ring(ctx, 0, 0, w.orbit);
    if (u.belt) { ctx.fillStyle = '#7FD8F5'; for (let i = 0; i < 90; i += 1) { const a = i * 2.39996, rr = far - 8 + (hash2(s.seed, i, 3) - 0.5) * 7; dot(ctx, Math.cos(a) * rr, Math.sin(a) * rr, 0.9 * pen); } }
    glow(ctx, k, core, 14); ctx.fillStyle = core;
    if (u.kind === 'binary') { dot(ctx, -R * 0.65, 0, R * 0.68); dot(ctx, R * 0.9, 0, R * 0.48); }
    else dot(ctx, 0, 0, u.kind === 'dwarf' ? R * 0.75 : R * 0.9);
    if (u.kind === 'giant') { ctx.strokeStyle = core; ctx.lineWidth = 1 * pen; line(ctx, [[-R * 2.3, 0], [R * 2.3, 0]]); line(ctx, [[0, -R * 2.3], [0, R * 2.3]]); }
    for (const w of u.planets) {
      const a = (w.a * Math.PI) / 180, x = Math.cos(a) * w.orbit, y = Math.sin(a) * w.orbit;
      glow(ctx, k, '#7FF0CB', 9); ctx.fillStyle = '#7FF0CB'; dot(ctx, x, y, w.size * 0.95); dark(ctx);
      if (w.ringed) { ctx.strokeStyle = '#C9FFF0'; ctx.lineWidth = 0.9 * pen; ctx.beginPath(); ctx.ellipse(x, y, w.size * 2.1, w.size * 0.7, -0.45, 0, TURN); ctx.stroke(); }
      if (w.moon) { ctx.fillStyle = '#E9FBFF'; dot(ctx, x + w.size + 4, y - w.size - 1, 1.6); }
    }
    ctx.restore();
  }
}

export function townGlow(ctx: Ctx, t: Town, grown: Grown, k: number, { pen, fine }: How): void {
  sheet(ctx);
  ctx.save(); ctx.strokeStyle = '#2AA7E0';
  if (fine) for (const f of grown.fields) {
    ctx.lineWidth = 0.9 * pen; ctx.globalAlpha = 0.26; poly(ctx, f.poly); ctx.stroke();
    if (f.kind === 'plough') { ctx.globalAlpha = 0.13; ctx.lineWidth = 0.8; hatch(ctx, f.poly, f.angle, 8); }
  }
  ctx.restore();
  if (t.shape === 'hill') { ctx.save(); ctx.strokeStyle = '#2AA7E0'; ctx.globalAlpha = 0.45; ctx.lineWidth = 1 * pen; slopes(ctx, t); ctx.restore(); }
  ctx.save();
  for (const tr of grown.trees) { ctx.fillStyle = 'rgba(63,191,154,0.2)'; dot(ctx, tr.at[0], tr.at[1], tr.size); ctx.fillStyle = '#7FF0CB'; dot(ctx, tr.at[0], tr.at[1], tr.wood ? 2.4 : 1.9); }
  ctx.restore();
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const w of t.roads) { ctx.strokeStyle = 'rgba(95,212,255,0.5)'; ctx.lineWidth = w.width * pen; line(ctx, w.line); ctx.strokeStyle = '#0B1B2A'; ctx.lineWidth = Math.max(1, w.width - 3.4); ctx.stroke(); }
  ctx.restore();
  ctx.fillStyle = '#0C1F30'; poly(ctx, t.wall); ctx.fill();
  if (t.shape === 'hill') {
    ctx.save(); ctx.lineJoin = 'round'; ctx.strokeStyle = '#0C2233'; ctx.lineWidth = 30; poly(ctx, moat(t)); ctx.stroke();
    ctx.strokeStyle = '#5FD4FF'; ctx.lineWidth = 1.2 * pen; glow(ctx, k, '#5FD4FF', 8); for (const off of [-15, 15]) { poly(ctx, moat(t, off)); ctx.stroke(); }
    dark(ctx);
    const c = centroid(t.wall);
    for (const g of t.gates) {
      const d = Math.hypot(g.at[0] - c[0], g.at[1] - c[1]) || 1, out: Pt = [g.at[0] + ((g.at[0] - c[0]) / d) * 58, g.at[1] + ((g.at[1] - c[1]) / d) * 58];
      ctx.strokeStyle = '#8FE3FF'; ctx.lineWidth = 11; line(ctx, [g.at, out]); ctx.strokeStyle = '#0C1F30'; ctx.lineWidth = 8; ctx.stroke();
    }
    ctx.restore();
  }
  if (t.river) {
    ctx.save(); ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
    glow(ctx, k, '#5FD4FF', 10); ctx.strokeStyle = '#5FD4FF'; ctx.lineWidth = t.river.width + 3 * pen; line(ctx, t.river.line); dark(ctx);
    ctx.strokeStyle = '#0C2A40'; ctx.lineWidth = Math.max(1, t.river.width - 0.6); ctx.stroke();
    ctx.strokeStyle = 'rgba(127,216,245,0.45)'; ctx.lineWidth = 1 * pen; ctx.setLineDash([14, 22]); ctx.stroke(); ctx.restore();
  }
  if (t.coast) {
    ctx.fillStyle = '#0A2133'; poly(ctx, seaShape(t)); ctx.fill();
    ctx.save(); ctx.strokeStyle = '#2AA7E0'; for (const [off, a] of [[9, 0.55], [21, 0.32], [36, 0.18]]) { ctx.globalAlpha = a; ctx.lineWidth = 1 * pen; line(ctx, coastLine(t, off)); } ctx.restore();
    ctx.save(); glow(ctx, k, '#2AA7E0', 16); ctx.strokeStyle = '#8FE3FF'; ctx.lineWidth = 3 * pen; line(ctx, coastLine(t, 0)); ctx.restore();
  }
  // streets, market, houses
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(95,212,255,0.2)';
  for (const s of t.streets) { ctx.lineWidth = s.width * 0.55; line(ctx, s.line); }
  ctx.strokeStyle = 'rgba(169,236,255,0.75)'; ctx.lineWidth = 0.9 * pen; ctx.setLineDash([2, 7]);
  for (const s of t.streets) if (s.width > 12) line(ctx, s.line);
  ctx.restore();
  ctx.save(); poly(ctx, t.market); ctx.fillStyle = 'rgba(169,236,255,0.1)'; ctx.fill(); ctx.strokeStyle = 'rgba(169,236,255,0.6)'; ctx.lineWidth = 1 * pen; ctx.stroke(); ctx.restore();
  ctx.fillStyle = 'rgba(127,240,203,0.75)'; for (const s of t.stalls) { poly(ctx, s); ctx.fill(); }
  ctx.save(); glow(ctx, k, '#A9ECFF', 10); ctx.fillStyle = '#E9FBFF'; dot(ctx, t.well[0], t.well[1], 4.5); ctx.strokeStyle = '#A9ECFF'; ctx.lineWidth = 1 * pen; ring(ctx, t.well[0], t.well[1], 9); ctx.restore();
  ctx.fillStyle = 'rgba(63,191,154,0.14)'; for (const g of grown.gardens) { poly(ctx, g); ctx.fill(); }
  ctx.fillStyle = 'rgba(42,167,224,0.24)'; ctx.strokeStyle = 'rgba(143,227,255,0.82)'; ctx.lineWidth = 0.9 * pen;
  for (const h of grown.houses) { poly(ctx, h); ctx.fill(); ctx.stroke(); }
  ctx.save(); glow(ctx, k, '#A9ECFF', 10); ctx.fillStyle = '#A9ECFF';
  if (t.church) { poly(ctx, t.church); ctx.fill(); }
  if (t.tower) { poly(ctx, t.tower); ctx.fill(); }
  if (t.hall) { ctx.fillStyle = 'rgba(169,236,255,0.6)'; poly(ctx, t.hall); ctx.fill(); }
  if (t.ward && t.keep && t.range) {
    ctx.fillStyle = 'rgba(42,167,224,0.1)'; poly(ctx, t.ward); ctx.fill(); ctx.strokeStyle = '#8FE3FF'; ctx.lineWidth = 2.6 * pen; ctx.stroke();
    ctx.fillStyle = '#E9FBFF'; for (const p of t.ward) dot(ctx, p[0], p[1], 5);
    ctx.fillStyle = 'rgba(169,236,255,0.55)'; poly(ctx, t.range); ctx.fill();
    ctx.fillStyle = '#A9ECFF'; poly(ctx, t.keep); ctx.fill(); for (const p of t.keep) dot(ctx, p[0], p[1], 9);
  }
  ctx.restore();
  // the wall
  const runs = wallRuns(t);
  ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(42,167,224,0.35)'; ctx.lineWidth = 12 * pen; for (const run of runs) line(ctx, run);
  glow(ctx, k, '#5FD4FF', 14); ctx.strokeStyle = '#A9ECFF'; ctx.lineWidth = 3.4 * pen; for (const run of runs) line(ctx, run);
  ctx.fillStyle = '#0B1B2A'; ctx.lineWidth = 2.2 * pen;
  for (const p of towers(t, runs)) { disc(ctx, p[0], p[1], 8); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#E9FBFF'; for (const p of gateTowers(t)) dot(ctx, p[0], p[1], 7);
  ctx.restore();
  if (t.coast) {
    ctx.save(); ctx.lineCap = 'butt';
    for (const m of t.moles) { ctx.strokeStyle = '#8FE3FF'; ctx.lineWidth = m.width - 2; line(ctx, m.line); ctx.strokeStyle = '#0C2233'; ctx.lineWidth = Math.max(1, m.width - 5.6); ctx.stroke(); }
    const first = t.moles[0];
    if (first) {
      const end = first.line[first.line.length - 1], halo = ctx.createRadialGradient(end[0], end[1], 0, end[0], end[1], 70);
      halo.addColorStop(0, 'rgba(255,231,184,0.85)'); halo.addColorStop(1, 'rgba(255,231,184,0)');
      ctx.fillStyle = halo; dot(ctx, end[0], end[1], 70); ctx.fillStyle = '#FFE7B8'; dot(ctx, end[0], end[1], 6);
    }
    for (const p of t.piers) { ctx.strokeStyle = '#5FD4FF'; ctx.lineWidth = p.width; line(ctx, [p.a, p.b]); ctx.strokeStyle = '#0C2233'; ctx.lineWidth = Math.max(1, p.width - 2.6); ctx.stroke(); }
    ctx.restore();
    for (const b of t.boats) {
      ctx.save(); glow(ctx, k, '#7FF0CB', 8); ctx.fillStyle = 'rgba(127,240,203,0.25)'; ctx.strokeStyle = '#7FF0CB'; ctx.lineWidth = 1.3 * pen;
      const at = hull(ctx, b); ctx.fill(); ctx.stroke();
      if (b.sail) { ctx.strokeStyle = 'rgba(127,240,203,0.5)'; ctx.lineWidth = 1 * pen; line(ctx, [at(-b.len * 0.62, -4), at(-b.len * 1.6, -10)]); line(ctx, [at(-b.len * 0.62, 4), at(-b.len * 1.6, 10)]); }
      ctx.restore();
    }
  }
  for (const b of t.bridges) {
    const shape = bridgeShape(b);
    ctx.save(); ctx.fillStyle = '#0B1B2A'; poly(ctx, shape.deck); ctx.fill(); ctx.strokeStyle = '#A9ECFF'; ctx.lineWidth = 1.8 * pen; glow(ctx, k, '#5FD4FF', 8); for (const rail of shape.rails) line(ctx, rail); ctx.restore();
  }
}
