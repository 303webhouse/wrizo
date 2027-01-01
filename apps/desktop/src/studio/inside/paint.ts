// AN INSIDE, DRAWN (Fable, Dec 31, 2026): from above as a plan, and from a corner as a model with its near walls cut low so that she sees into every room. One set of shapes for both; a theme's own hand for each (looks.ts). Draws on any
// canvas it is given, so a small picture, her Board and a file are one drawing. The names are not drawn here: on her Board they are real words over it.
import { dice, hullOf, within, reachOf, seedOf, type Plan, type Pt, type Room } from './plan';
import { furnish, useOf, type Piece } from './furnish';
import type { Look } from './looks';

type C = CanvasRenderingContext2D;
export interface Sight { /** dots to a cell */ s: number; x: number; y: number }
type Floor = keyof Look['floor'];
const floorOf = (p: Plan, r: Room): Floor => { const u = useOf(r.name); return u === 'garden' ? 'grass' : p.of === 'ship' ? 'wood' : p.of === 'starship' ? 'metal' : p.of === 'cave' ? 'earth' : p.of === 'house' ? (u === 'kitchen' || u === 'water' ? 'stone' : 'wood') : u === 'bed' || u === 'study' || u === 'mess' ? 'wood' : 'stone'; };
export const wallOf = (p: Plan): number => (p.of === 'house' ? 0.42 : p.of === 'ship' ? 0.34 : p.of === 'starship' ? 0.46 : p.of === 'castle' ? 0.9 : p.of === 'cave' ? 0.55 : 0.6);
const HALL: Record<Plan['of'], number> = { dungeon: 1.9, castle: 1.9, house: 1.7, ship: 1.5, starship: 1.7, cave: 1.8 };
const SLACK = 48;
/** a round room's outline, and a cave's ragged one */
export function outline(p: Plan, r: Room, off = 0): Pt[] {
  const cx = r.x + r.w / 2, cy = r.y + r.h / 2, g = dice(r.seed), a = g() * 7, b = g() * 7, c = g() * 7, rough = p.of === 'cave' ? 1 : 0;
  return Array.from({ length: SLACK }, (_, i) => { const t = (i / SLACK) * Math.PI * 2, k = 1 - rough * (0.05 + 0.05 * Math.sin(t * 2 + a) + 0.045 * Math.sin(t * 3 + b) + 0.03 * Math.sin(t * 7 + c)); return [cx + Math.cos(t) * ((r.w / 2) * k + off), cy + Math.sin(t) * ((r.h / 2) * k + off)] as Pt; });
}
const corners = (r: Room, off = 0): Pt[] => [[r.x - off, r.y - off], [r.x + r.w + off, r.y - off], [r.x + r.w + off, r.y + r.h + off], [r.x - off, r.y + r.h + off]];
const shape = (p: Plan, r: Room, off = 0): Pt[] => (r.round ? outline(p, r, off) : corners(r, off));

/** the lines on a floor, in cells */
function marks(r: Room, f: Floor): [Pt, Pt][] {
  const g = dice(r.seed + 7), out: [Pt, Pt][] = [], x1 = r.x + r.w, y1 = r.y + r.h;
  if (f === 'wood') { for (let y = r.y + 0.6, n = 0; y < y1; y += 0.6, n += 1) { out.push([[r.x, y], [x1, y]]); for (let x = r.x + 1 + g() * 3.5; x < x1; x += 3 + g() * 3) out.push([[x, y - 0.6], [x, y]]); } }
  else if (f === 'stone') { for (let y = r.y; y < y1; y += 1.5) { if (y > r.y) out.push([[r.x, y], [x1, y]]); for (let x = r.x + 0.8 + g() * 1.4; x < x1; x += 1.3 + g() * 1.5) out.push([[x, y], [x, Math.min(y1, y + 1.5)]]); } }
  else if (f === 'metal') { for (let x = r.x + 2; x < x1 - 0.1; x += 2) out.push([[x, r.y], [x, y1]]); for (let y = r.y + 2; y < y1 - 0.1; y += 2) out.push([[r.x, y], [x1, y]]); }
  else { const n = Math.round(r.w * r.h * (f === 'grass' ? 0.9 : 0.5)); for (let i = 0; i < n; i += 1) { const x = r.x + g() * r.w, y = r.y + g() * r.h, l = f === 'grass' ? 0.16 : 0.12 + g() * 0.2, a = f === 'grass' ? -1.57 + (g() - 0.5) * 0.9 : g() * 3; out.push([[x, y], [x + Math.cos(a) * l, y + Math.sin(a) * l]]); } }
  return out;
}
const mix = (a: string, b: string, t: number): string => { const n = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16); return `#${[0, 1, 2].map((i) => Math.round(n(a, i) + (n(b, i) - n(a, i)) * t).toString(16).padStart(2, '0')).join('')}`; };
const path = (c: C, P: readonly Pt[], shutIt = true): void => { c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); if (shutIt) c.closePath(); };

// ---- what stands round the rooms ----
function surround(c: C, p: Plan, L: Look, at: (x: number, y: number, z?: number) => Pt, s: number, flat: boolean): void {
  const e = reachOf(p), g = dice(97), ring = (pad: number, round: number): Pt[] => { const P: Pt[] = [], x0 = e.x0 - pad, x1 = e.x1 + pad, y0 = e.y0 - pad, y1 = e.y1 + pad, k = Math.min(round, (x1 - x0) / 2, (y1 - y0) / 2); ([[x1 - k, y0 + k, -1.571], [x1 - k, y1 - k, 0], [x0 + k, y1 - k, 1.571], [x0 + k, y0 + k, 3.1416]] as const).forEach(([cx, cy, a]) => { for (let i = 0; i <= 8; i += 1) P.push([cx + Math.cos(a + (i / 8) * 1.571) * k, cy + Math.sin(a + (i / 8) * 1.571) * k]); }); return P; };
  const to = (P: readonly Pt[], z = 0): Pt[] => P.map(([x, y]) => at(x, y, z));
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  if (p.of === 'castle') { c.fillStyle = L.floor.water; path(c, to(ring(6.4, 6))); c.fill(); c.lineWidth = s * 0.07; c.strokeStyle = L.round; c.stroke(); c.fillStyle = mix(L.ground, L.floor.grass, 0.45); path(c, to(ring(3, 4))); c.fill(); c.stroke(); c.globalAlpha = 0.5; for (const q of [4, 5.2]) { path(c, to(ring(q, 5))); c.setLineDash([s * 1.6, s * 2.2]); c.stroke(); } c.setLineDash([]); }
  else if (p.of === 'house') { c.fillStyle = mix(L.ground, L.floor.grass, 0.62); path(c, to(ring(4, 2.5))); c.fill(); c.lineWidth = s * 0.06; c.strokeStyle = L.round; c.stroke(); const E = ring(2.9, 2); for (let i = 0; i < E.length; i += 2) { const [x, y] = E[i]; if (g() < 0.5) continue; const q = at(x, y), w = (0.6 + g() * 0.5) * s; c.fillStyle = L.stuff.green; c.globalAlpha = 0.85; c.beginPath(); c.ellipse(q[0], q[1] - (flat ? 0 : w * 0.5), w, flat ? w : w * 0.9, 0, 0, 7); c.fill(); c.stroke(); } }
  else if (p.of === 'ship' || p.of === 'starship') {
    const h = hullOf(p, p.of === 'ship' ? 1.7 : 1.9); if (!h) { c.restore(); return; }
    const edge = (off: number): Pt[] => [...h.line.map(([x, y]): Pt => [x, h.mid - y - off]), ...[...h.line].reverse().map(([x, y]): Pt => [x, h.mid + y + off])];
    if (p.of === 'ship') { c.strokeStyle = L.round; c.lineWidth = s * 0.07; for (const [off, a] of [[1, 0.8], [2.1, 0.55], [3.5, 0.35], [5.2, 0.2]] as const) { c.globalAlpha = a; path(c, to(edge(off))); c.stroke(); } c.globalAlpha = 1; }
    else for (let i = 0; i < 170; i += 1) { const q = at(-12 + g() * 104, -14 + g() * 78), r = s * (g() < 0.1 ? 0.11 : 0.05); c.globalAlpha = 0.25 + g() * 0.5; c.fillStyle = L.hand === 'line' || L.hand === 'ink' || L.hand === 'white' ? L.round : L.name; c.beginPath(); c.arc(q[0], q[1], r, 0, 7); c.fill(); }
    c.globalAlpha = 1;
    if (!flat) { const deep = p.of === 'ship' ? 2.6 : 1.5, E = edge(0), T = to(E, 0), B = to(E, -deep); for (let i = 0; i < E.length; i += 1) { const j = (i + 1) % E.length; if (B[j][0] <= B[i][0]) { c.fillStyle = mix(L.dim, L.lit, 0.25 + 0.5 * Math.abs(i / E.length - 0.75)); path(c, [T[i], T[j], B[j], B[i]]); c.fill(); c.strokeStyle = c.fillStyle; c.lineWidth = 1; c.stroke(); } } c.strokeStyle = L.edge; c.lineWidth = s * 0.06; path(c, B.filter((_, i) => i >= h.line.length - 1), false); c.stroke(); }
    c.fillStyle = p.of === 'ship' ? mix(L.floor.wood, L.wall, 0.16) : mix(L.floor.metal, L.wall, L.hand === 'line' ? 0.06 : 0.2); path(c, to(edge(0))); c.fill(); c.save(); c.clip(); c.strokeStyle = L.mark; c.lineWidth = s * 0.045;
    if (p.of === 'ship') for (let y = h.mid - 14; y < h.mid + 14; y += 0.62) { path(c, to([[e.x0 - 10, y], [e.x1 + 14, y]]), false); c.stroke(); } else for (let x = e.x0 - 8; x < e.x1 + 12; x += 2.4) { path(c, to([[x, h.mid - 16], [x, h.mid + 16]]), false); c.stroke(); }
    c.restore(); c.strokeStyle = L.edge; c.lineWidth = s * (L.hand === 'holo' ? 0.1 : 0.16); if (L.hand === 'holo') { c.shadowColor = L.edge; c.shadowBlur = s * 0.6; } path(c, to(edge(0))); c.stroke(); c.shadowBlur = 0;
  } else if (L.hand === 'ink' || L.hand === 'line') {
    // the rock the rooms are cut from: short strokes, three by three, thickest at the walls
    c.strokeStyle = L.round; c.lineWidth = s * 0.055; const inside = (x: number, y: number): boolean => p.rooms.some((r) => x > r.x - 0.2 && x < r.x + r.w + 0.2 && y > r.y - 0.2 && y < r.y + r.h + 0.2);
    const along = (P: readonly Pt[], open = false): void => { for (let i = 0; i < P.length - (open ? 1 : 0); i += 1) { const a = P[i], b = P[(i + 1) % P.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(d / 0.82)); for (let k = 0; k < n; k += 1) for (const side of [0.75, 1.55]) { if (side > 1 && g() < 0.42) continue; const t = (k + g()) / n, x = a[0] + (b[0] - a[0]) * t + (g() - 0.5) * 0.4, y = a[1] + (b[1] - a[1]) * t, nx = -(b[1] - a[1]) / (d || 1), ny = (b[0] - a[0]) / (d || 1); for (const w of open ? [1, -1] : [-1]) { const px = x + nx * side * w, py = y + ny * side * w + (g() - 0.5) * 0.3, ang = g() * 3.14, l = 0.34 + g() * 0.24; if (inside(px, py)) continue; for (let q = -1; q <= 1; q += 1) { const ux = Math.cos(ang) * l, uy = Math.sin(ang) * l, ox = -Math.sin(ang) * q * 0.2, oy = Math.cos(ang) * q * 0.2; path(c, to([[px - ux + ox, py - uy + oy], [px + ux + ox, py + uy + oy]]), false); c.stroke(); } } } } };
    for (const r of p.rooms) along(shape(p, r, 0.2)); for (const w of p.ways) if (w.hall) along(w.hall, true);
  } else if (L.hand === 'holo') { c.strokeStyle = L.round; c.globalAlpha = 0.5; c.lineWidth = 1; for (let x = -20; x <= 100; x += 2.5) { path(c, to([[x, -20], [x, 70]]), false); c.stroke(); } for (let y = -20; y <= 70; y += 2.5) { path(c, to([[-20, y], [100, y]]), false); c.stroke(); } }
  c.restore();
}
/** one strip of a hall: a rectangle */
const strips = (w: readonly Pt[], wide: number): Room[] => w.slice(1).map((q, i) => { const p = w[i], x0 = Math.min(p[0], q[0]), x1 = Math.max(p[0], q[0]), y0 = Math.min(p[1], q[1]), y1 = Math.max(p[1], q[1]), up = x1 - x0 < 0.01, k = wide / 2, a = i > 0 ? k : 0, b = i < w.length - 2 ? k : 0, fwd = up ? q[1] > p[1] : q[0] > p[0], lo = fwd ? a : b, hi = fwd ? b : a; return { id: '', name: '', round: false, seed: seedOf(`${x0} ${y0}`), x: up ? x0 - k : x0 - lo, y: up ? y0 - lo : y0 - k, w: up ? wide : x1 - x0 + lo + hi, h: up ? y1 - y0 + lo + hi : wide }; });
/** a hall with its ends carried a little further where it meets a round room */
const reaching = (p: Plan, w: Plan['ways'][number]): Pt[] => { const H = w.hall!, n = H.length - 1, on = (id: string, q: Pt, o: Pt): Pt => { const r = p.rooms.find((m) => m.id === id); if (!r?.round) return q; const d = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1; return [q[0] + ((q[0] - o[0]) / d) * 1.3, q[1] + ((q[1] - o[1]) / d) * 1.3]; }; return [on(w.a, H[0], H[1]), ...H.slice(1, n), on(w.b, H[n], H[n - 1])]; };
interface Gap { x: number; y: number; upright: boolean; turn?: number; word: string; room: string[] }
/** every opening: where a way goes through a wall */
function gaps(p: Plan): Gap[] { return p.ways.flatMap((w): Gap[] => { if (w.door) return [{ ...w.door, word: w.word, room: [w.a, w.b] }]; const H = w.hall; if (!H) return []; const n = H.length - 1; return [{ x: H[0][0], y: H[0][1], upright: H[0][1] === H[1][1], word: w.word, room: [w.a] }, { x: H[n][0], y: H[n][1], upright: H[n][1] === H[n - 1][1], word: '', room: [w.b] }]; }); }

/** the rooms as they are laid down: one that stands in another comes after it */
const inward = (p: Plan): Room[] => [...p.rooms].sort((a, b) => p.rooms.filter((q) => within(a, q)).length - p.rooms.filter((q) => within(b, q)).length);
/** what stands in a room, but not where another room stands in it */
const stuffOf = (p: Plan, r: Room): Piece[] => { const inn = p.rooms.filter((q) => within(q, r)); return inn.length ? furnish(r).filter((q) => !inn.some((i) => q.x + q.w / 2 > i.x - 1 && q.x - q.w / 2 < i.x + i.w + 1 && q.y + q.d / 2 > i.y - 1 && q.y - q.d / 2 < i.y + i.h + 1)) : furnish(r); };
/** a passage beneath the rooms: a broken line, and a few steps down at each end */
function beneath(c: C, w: Plan['ways'][number], L: Look, at: (x: number, y: number) => Pt, s: number): void {
  const U = w.under; if (!U) return; const P = U.map((q) => at(...q)), n = U.length - 1; c.save(); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = L.hand === 'holo' ? L.edge : L.name; c.lineWidth = Math.max(1.4, s * 0.16); c.setLineDash([s * 0.55, s * 0.5]); path(c, P, false); c.stroke(); c.setLineDash([]);
  for (const [e, f] of [[0, 1], [n, n - 1]]) { const d = Math.hypot(U[f][0] - U[e][0], U[f][1] - U[e][1]) || 1, ux = (U[f][0] - U[e][0]) / d, uy = (U[f][1] - U[e][1]) / d, q = (a: number, b: number): Pt => at(U[e][0] + ux * a - uy * b, U[e][1] + uy * a + ux * b); path(c, [q(-0.75, -0.7), q(0.75, -0.7), q(0.75, 0.7), q(-0.75, 0.7)]); c.fillStyle = L.ground; c.fill(); c.lineWidth = Math.max(0.9, s * 0.08); c.stroke(); for (const k of [-0.38, 0, 0.38]) { path(c, [q(k, -0.7), q(k, 0.7)], false); c.stroke(); } }
  c.restore();
}

// ---- FROM ABOVE ----
export function paintPlan(c: C, p: Plan, L: Look, { s, x: ox, y: oy }: Sight): void {
  const at = (x: number, y: number): Pt => [ox + x * s, oy + y * s], to = (P: readonly Pt[]): Pt[] => P.map(([x, y]) => at(x, y)), t = wallOf(p), hw = HALL[p.of], soft = L.hand === 'sand' || L.hand === 'white';
  c.save(); c.lineJoin = p.of === 'cave' ? 'round' : 'miter'; surround(c, p, L, at, s, true);
  const halls = p.ways.filter((w) => w.hall), line = (w: readonly Pt[], wide: number, paint: string) => { c.strokeStyle = paint; c.lineWidth = wide * s; c.lineCap = 'butt'; c.lineJoin = p.of === 'cave' ? 'round' : 'miter'; path(c, to(w), false); c.stroke(); };
  if (soft) { c.save(); c.shadowColor = L.shade; c.globalAlpha = 1; c.shadowBlur = s * 1.3; c.shadowOffsetX = s * 0.35; c.shadowOffsetY = s * 0.5; c.fillStyle = L.wall; for (const r of p.rooms) { path(c, to(shape(p, r, t / 2))); c.fill(); } c.restore(); }
  if (L.hand === 'holo') { c.shadowColor = L.edge; c.shadowBlur = s * 0.7; }
  const far = (w: Plan['ways'][number]): Pt[] => reaching(p, w);   // a hall goes on under a round room's wall, so that no corner of it stands off
  for (const w of halls) line(far(w), hw + t, L.hand === 'holo' ? L.edge : L.wall); for (const r of p.rooms) { c.fillStyle = L.hand === 'holo' ? L.edge : L.wall; path(c, to(shape(p, r, t / 2))); c.fill(); }
  c.shadowBlur = 0; const thin = L.hand === 'holo' ? 0.16 : 0;
  if (thin) { for (const w of halls) line(far(w), hw + t - thin, L.wall); for (const r of p.rooms) { c.fillStyle = L.wall; path(c, to(shape(p, r, t / 2 - thin / 2))); c.fill(); } for (const w of halls) line(w.hall!, hw + t - thin, L.wall); }
  for (const w of halls) line(far(w), hw - t * 0.5, L.floor[p.of === 'starship' ? 'metal' : p.of === 'cave' ? 'earth' : p.of === 'house' || p.of === 'ship' ? 'wood' : 'stone']);
  const led = new Set(halls.flatMap((w) => [w.a, w.b])); for (const r of p.rooms) if (r.round && led.has(r.id)) { path(c, to(shape(p, r))); c.lineWidth = (t - thin) * s; c.strokeStyle = L.wall; c.stroke(); }
  for (const r of inward(p)) {
    if (p.rooms.some((q) => within(r, q))) { c.fillStyle = L.hand === 'holo' ? L.edge : L.wall; path(c, to(shape(p, r, t / 2))); c.fill(); if (thin) { c.fillStyle = L.wall; path(c, to(shape(p, r, t / 2 - thin / 2))); c.fill(); } }
    const P = to(shape(p, r, -t / 2)), f = floorOf(p, r); c.save(); path(c, P); c.fillStyle = L.floor[f]; c.fill(); c.clip(); c.strokeStyle = L.mark; c.lineWidth = Math.max(0.7, s * 0.05); c.beginPath(); for (const [a, b] of marks(r, f)) { c.moveTo(...at(...a)); c.lineTo(...at(...b)); } c.stroke();
    // the walls' own shade, on the two sides away from the light
    if (L.hand !== 'line') { const d = s * (soft ? 1.5 : 0.9), [ax, ay] = at(r.x + t / 2, r.y + t / 2), a = soft ? '66' : L.hand === 'holo' ? '77' : '44'; for (const [gx, gy] of [[d, 0], [0, d]] as const) { const G = c.createLinearGradient(ax, ay, ax + gx, ay + gy); G.addColorStop(0, L.shade + a); G.addColorStop(1, `${L.shade}00`); c.fillStyle = G; if (r.round) { c.save(); c.strokeStyle = `${L.shade}2e`; c.lineWidth = d; c.translate(gx * 0.18, gy * 0.18); path(c, P); c.stroke(); c.restore(); } else c.fillRect(ax - 1, ay - 1, r.w * s, r.h * s); } }
    for (const q of stuffOf(p, r)) piece2(c, q, L, at, s); c.restore();
  }
  for (const w of p.ways) { beneath(c, w, L, at, s); if (w.under && w.word) { const [a, b] = w.under, g = { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, upright: a[1] === b[1], word: w.word, room: [] }; door2(c, g, { ...p, of: p.of === 'cave' ? 'dungeon' : p.of }, L, at, s, t); } }
  for (const g of gaps(p)) door2(c, g, p, L, at, s, t); c.restore();
}
function piece2(c: C, q: Piece, L: Look, at: (x: number, y: number) => Pt, s: number): void {
  const [x, y] = at(q.x, q.y), w = (q.w / 2) * s, d = (q.d / 2) * s, fill = L.stuff[q.of]; c.save(); const draw = (dx = 0, dy = 0) => { c.beginPath(); if (q.round) c.ellipse(x + dx, y + dy, w, d, 0, 0, 7); else c.rect(x - w + dx, y - d + dy, w * 2, d * 2); };
  if (q.z > 0.1 && L.hand !== 'line') { c.fillStyle = `${L.shade}${L.hand === 'holo' ? '55' : '33'}`; const o = s * 0.1 * (0.6 + Math.min(1.6, q.z)); draw(o, o); c.fill(); }
  if (q.of === 'fire' || q.of === 'glow') { const G = c.createRadialGradient(x, y, 0, x, y, s * 2.1); G.addColorStop(0, `${fill}66`); G.addColorStop(1, `${fill}00`); c.fillStyle = G; c.fillRect(x - s * 2.2, y - s * 2.2, s * 4.4, s * 4.4); }
  c.fillStyle = fill; draw(); c.fill(); c.strokeStyle = L.hand === 'white' || L.hand === 'sand' ? `${L.edge}aa` : L.edge; c.lineWidth = Math.max(0.6, s * (L.hand === 'ink' ? 0.06 : 0.05)); c.stroke();
  if (q.of === 'green' && L.hand !== 'line') { c.globalAlpha = 0.4; c.fillStyle = L.hand === 'holo' ? L.stuff.glow : '#ffffff'; c.beginPath(); c.arc(x - w * 0.25, y - d * 0.3, w * 0.4, 0, 7); c.globalAlpha = 0.14; c.fill(); } c.restore();
}
function door2(c: C, g: Gap, p: Plan, L: Look, at: (x: number, y: number) => Pt, s: number, t: number): void {
  const [x, y] = at(g.x, g.y), wide = (p.of === 'cave' ? 1.7 : 1.5) * s, deep = (t + 0.16) * s, secret = g.word === 'secret', locked = g.word === 'locked'; c.save(); c.translate(x, y); if (g.turn !== undefined) c.rotate(g.turn); else if (!g.upright) c.rotate(Math.PI / 2);
  if (!secret) { c.fillStyle = L.floor[p.of === 'starship' ? 'metal' : p.of === 'cave' ? 'earth' : p.of === 'house' || p.of === 'ship' ? 'wood' : 'stone']; c.fillRect(-deep / 2, -wide / 2, deep, wide); }
  c.strokeStyle = L.edge; c.lineWidth = Math.max(0.8, s * 0.07);
  if (secret) { c.fillStyle = L.ground; c.strokeStyle = L.brass; c.beginPath(); c.arc(0, 0, s * 0.56, 0, 7); c.fill(); c.stroke(); if (g.turn !== undefined) c.rotate(-g.turn); else if (!g.upright) c.rotate(-Math.PI / 2); c.fillStyle = L.brass; c.font = `600 ${s * 0.84}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('S', 0, s * 0.05); }
  else if (p.of === 'starship') { c.fillStyle = L.stuff.metal; for (const k of [-1, 1]) { c.beginPath(); c.rect(-s * 0.13, k < 0 ? -wide / 2 : wide * 0.1, s * 0.26, wide * 0.4); c.fill(); c.stroke(); } if (locked) { c.fillStyle = L.brass; c.beginPath(); c.arc(0, 0, s * 0.17, 0, 7); c.fill(); } }
  else if (p.of !== 'cave') { c.fillStyle = locked ? L.brass : L.stuff.wood; c.beginPath(); c.rect(-s * 0.16, -wide * 0.42, s * 0.32, wide * 0.84); c.fill(); c.stroke(); }
  c.restore();
}

// ---- FROM A CORNER ----
const HIGH = 1.75, LOW = 0.42, C30 = 0.866, S30 = 0.5, RISE = 0.92;
export const cornerSight = (x: number, y: number, z: number, v: Sight): Pt => [v.x + (x - y) * C30 * v.s, v.y + (x + y) * S30 * v.s - z * RISE * v.s];
export function paintModel(c: C, p: Plan, L: Look, v: Sight): void {
  const { s } = v, at = (x: number, y: number, z = 0): Pt => cornerSight(x, y, z, v), to = (P: readonly Pt[], z = 0): Pt[] => P.map(([x, y]) => at(x, y, z)), t = wallOf(p), hw = HALL[p.of], G = gaps(p);
  const face = (P: readonly Pt[], paint: string) => { path(c, P); c.fillStyle = paint; c.fill(); if (L.hand === 'ink' || L.hand === 'line') { c.strokeStyle = L.edge; c.lineWidth = Math.max(0.6, s * 0.045); c.stroke(); } else if (L.hand === 'holo') { c.strokeStyle = `${L.edge}cc`; c.lineWidth = Math.max(0.7, s * 0.05); c.stroke(); } else { c.strokeStyle = paint; c.lineWidth = 0.6; c.stroke(); } };
  const block = (x0: number, y0: number, x1: number, y1: number, z0: number, z1: number, top: string, south: string, east: string) => { face([at(x0, y1, z1), at(x1, y1, z1), at(x1, y1, z0), at(x0, y1, z0)], south); face([at(x1, y0, z1), at(x1, y1, z1), at(x1, y1, z0), at(x1, y0, z0)], east); face([at(x0, y0, z1), at(x1, y0, z1), at(x1, y1, z1), at(x0, y1, z1)], top); };
  c.save(); c.lineJoin = 'round'; surround(c, p, L, at, s, false);
  // everything lies on a ground: one soft shade under it all
  c.save(); c.shadowColor = L.shade; c.shadowBlur = s * 1.6; c.shadowOffsetX = s * 0.5; c.shadowOffsetY = s * 0.9; c.fillStyle = L.wall; for (const r of p.rooms) { path(c, to(shape(p, r, t / 2))); c.fill(); } c.restore();
  const wallRun = (a: number, b: number, cuts: number[], draw: (from: number, to: number) => void) => { let at0 = a; for (const q of [...cuts].sort((m, n) => m - n)) { if (q - 0.8 > at0) draw(at0, q - 0.8); at0 = Math.max(at0, q + 0.8); } if (b > at0) draw(at0, b); };
  const floor = (r: Room, f: Floor, P: readonly Pt[]) => { const Q = to(P); c.save(); path(c, Q); c.fillStyle = L.floor[f]; c.fill(); c.clip(); c.strokeStyle = L.mark; c.lineWidth = Math.max(0.6, s * 0.045); c.beginPath(); for (const [a, b] of marks(r, f)) { c.moveTo(...at(...a)); c.lineTo(...at(...b)); } c.stroke(); if (L.hand !== 'line') { const [x0, y0] = at(r.x, r.y), [x1, y1] = at(r.x + 1.7, r.y), [x2, y2] = at(r.x, r.y + 1.7); void x0; for (const [qx, qy, bx, by] of [[x2, y2, 1, 0], [x1, y1, 0, 1]] as const) { const nx = at(r.x + bx * 1.9, r.y + by * 1.9), m = [at(r.x, r.y)[0], y0]; void qx; void qy; const e = c.createLinearGradient(m[0], m[1], nx[0], nx[1]); e.addColorStop(0, `${L.shade}${L.hand === 'holo' ? '88' : '55'}`); e.addColorStop(1, `${L.shade}00`); c.fillStyle = e; c.save(); path(c, to(bx ? [[r.x, r.y], [r.x + 1.9, r.y], [r.x + 1.9, r.y + r.h], [r.x, r.y + r.h]] : [[r.x, r.y], [r.x + r.w, r.y], [r.x + r.w, r.y + 1.9], [r.x, r.y + 1.9]])); c.clip(); c.fill(); c.restore(); } } c.restore(); };
  type Item = { r: Room; hall?: boolean; way?: number };
  const items: Item[] = [...p.rooms.map((r) => ({ r })), ...p.ways.flatMap((w, k) => (w.hall ? strips(w.hall, hw).map((r) => ({ r, hall: true, way: k })) : []))];
  // what stands behind is drawn first
  const behind = (a: Room, b: Room): boolean => a.x + a.w <= b.x + 0.3 || a.y + a.h <= b.y + 0.3 || within(b, a), done = new Set<Item>(), order: Item[] = [];
  while (order.length < items.length) { const left = items.filter((i) => !done.has(i)), free = left.filter((i) => left.every((j) => j === i || !behind(j.r, i.r) || behind(i.r, j.r))), next = (free.length ? free : left).sort((a, b) => a.r.x + a.r.y - b.r.x - b.r.y)[0]; done.add(next); order.push(next); }
  for (const { r, hall } of order) {
    if (hall) { const f: Floor = p.of === 'starship' ? 'metal' : p.of === 'cave' ? 'earth' : p.of === 'house' || p.of === 'ship' ? 'wood' : 'stone', up = r.h > r.w; floor(r, f, corners(r)); if (up) { block(r.x - t / 2, r.y, r.x, r.y + r.h, 0, LOW, L.top, L.lit, L.dim); block(r.x + r.w, r.y, r.x + r.w + t / 2, r.y + r.h, 0, LOW, L.top, L.lit, L.dim); } else { block(r.x, r.y - t / 2, r.x + r.w, r.y, 0, LOW, L.top, L.lit, L.dim); block(r.x, r.y + r.h, r.x + r.w, r.y + r.h + t / 2, 0, LOW, L.top, L.lit, L.dim); } continue; }
    const mine = G.filter((g) => g.room.includes(r.id) && g.word !== 'secret'), h = t / 2, f = floorOf(p, r), yard = f === 'grass' && p.of === 'castle', high = yard ? 0.9 : HIGH;
    if (r.round) {
      const O = outline(p, r, h), I = outline(p, r, -h), n = O.length, tall = (i: number): number => { const a = (i / n) * Math.PI * 2, k = Math.max(0, Math.min(1, 0.5 - (Math.cos(a) + Math.sin(a)) * 0.9)); return LOW + (high - LOW) * k * k * (3 - 2 * k); }, shut = (i: number): boolean => !mine.some((g) => Math.hypot((O[i][0] + I[i][0]) / 2 - g.x, (O[i][1] + I[i][1]) / 2 - g.y) < 1.15);
      floor(r, f, I); const back = [], front = []; for (let i = 0; i < n; i += 1) { const a = ((i + 0.5) / n) * Math.PI * 2; (Math.cos(a) + Math.sin(a) < 0 ? back : front).push(i); }
      back.sort((a, b) => O[a][0] + O[a][1] - O[b][0] - O[b][1]); for (const i of back) { const j = (i + 1) % n; if (!shut(i) || !shut(j)) continue; const z = tall(i), w = tall(j), a = ((i + 0.5) / n) * Math.PI * 2; path(c, [at(...I[i], z), at(...I[j], w), at(...I[j], 0), at(...I[i], 0)]); c.fillStyle = c.strokeStyle = mix(L.dim, L.lit, 0.5 - 0.5 * Math.sin(a + 0.5)); c.lineWidth = 1; c.fill(); c.stroke(); path(c, [at(...O[i], z), at(...O[j], w), at(...I[j], w), at(...I[i], z)]); c.fillStyle = c.strokeStyle = L.top; c.fill(); c.stroke(); }
      for (const q of stuffOf(p, r).sort((a, b) => Math.round((a.x + a.y - b.x - b.y) * 50) || (a.up ?? 0) - (b.up ?? 0))) piece3(c, q, L, at, s, block, face);
      front.sort((a, b) => O[a][0] + O[a][1] - O[b][0] - O[b][1]); for (const i of front) { const j = (i + 1) % n; if (!shut(i) || !shut(j)) continue; const z = tall(i), w = tall(j), a = ((i + 0.5) / n) * Math.PI * 2; path(c, [at(...O[i], z), at(...O[j], w), at(...O[j], 0), at(...O[i], 0)]); c.fillStyle = c.strokeStyle = mix(L.dim, L.lit, 0.5 + 0.5 * Math.sin(a - 0.8)); c.lineWidth = 1; c.fill(); c.stroke(); path(c, [at(...O[i], z), at(...O[j], w), at(...I[j], w), at(...I[i], z)]); c.fillStyle = c.strokeStyle = L.top; c.fill(); c.stroke(); }
      if (L.hand !== 'sand' && L.hand !== 'white') { c.strokeStyle = L.edge; c.lineWidth = Math.max(0.7, s * 0.05); const ring = (P: Pt[], k: (i: number) => number) => { c.beginPath(); let pen = false; for (let i = 0; i <= n; i += 1) { const q = i % n; if (!shut(q)) { pen = false; continue; } const [a, b] = at(...P[q], k(q)); if (pen) c.lineTo(a, b); else c.moveTo(a, b); pen = true; } c.stroke(); }; ring(O, tall); ring(I, tall); }
      continue;
    }
    const x0 = r.x, y0 = r.y, x1 = r.x + r.w, y1 = r.y + r.h, cut = (upright: boolean, v0: number) => mine.filter((g) => g.turn === undefined && g.upright === upright && Math.abs((upright ? g.x : g.y) - v0) < 0.9).map((g) => (upright ? g.y : g.x));
    floor(r, f, corners(r, -h));
    wallRun(x0 - h, x1 + h, cut(false, y0), (a, b) => block(a, y0 - h, b, y0 + h, 0, high, L.top, L.lit, L.dim)); wallRun(y0 - h, y1 + h, cut(true, x0), (a, b) => block(x0 - h, a, x0 + h, b, 0, high, L.top, L.lit, L.dim));
    for (const q of stuffOf(p, r).sort((a, b) => Math.round((a.x + a.y - b.x - b.y) * 50) || (a.up ?? 0) - (b.up ?? 0))) piece3(c, q, L, at, s, block, face);
    wallRun(y0 - h, y1 + h, cut(true, x1), (a, b) => block(x1 - h, a, x1 + h, b, 0, LOW, L.top, L.lit, L.dim)); wallRun(x0 - h, x1 + h, cut(false, y1), (a, b) => block(a, y1 - h, b, y1 + h, 0, LOW, L.top, L.lit, L.dim));
  }
  for (const w of p.ways) beneath(c, w, L, (x, y) => at(x, y), s); c.restore();
}
function piece3(c: C, q: Piece, L: Look, at: (x: number, y: number, z?: number) => Pt, s: number, block: (x0: number, y0: number, x1: number, y1: number, z0: number, z1: number, t: string, so: string, e: string) => void, face: (P: readonly Pt[], paint: string) => void): void {
  const z0 = q.up ?? 0, z1 = z0 + q.z, k = L.stuff[q.of], dark = L.hand === 'line' ? L.dim : mix(k, L.shade, 0.3), side = L.hand === 'line' ? L.stuff[q.of] : mix(k, L.shade, 0.12), top = L.hand === 'line' ? L.stuff[q.of] : mix(k, '#ffffff', L.hand === 'holo' ? 0.06 : 0.14), fade = L.hand === 'holo' ? '77' : '3a';
  if (!q.up && q.z > 0.12 && L.hand !== 'line') { c.fillStyle = `${L.shade}${fade}`; const [x, y] = at(q.x + 0.18, q.y + 0.24); c.beginPath(); if (q.round) c.ellipse(x, y, q.w * 0.66 * s, q.w * 0.38 * s, 0, 0, 7); else { const k = 0.16 + Math.min(1.4, q.z) * 0.22, w = q.w / 2, d = q.d / 2; ([[-w, d], [w, d], [w, -d], [w + k, -d + k * 0.5], [w + k, d + k], [-w + k * 0.5, d + k]] as const).forEach(([a, b], i) => { const Q = at(q.x + a, q.y + b); if (i) c.lineTo(...Q); else c.moveTo(...Q); }); c.closePath(); } c.fill(); }
  if (q.of === 'fire' || q.of === 'glow') { const [x, y] = at(q.x, q.y, z1), G = c.createRadialGradient(x, y, 0, x, y, s * 2.6); G.addColorStop(0, `${k}88`); G.addColorStop(1, `${k}00`); c.fillStyle = G; c.fillRect(x - s * 2.7, y - s * 2.7, s * 5.4, s * 5.4); }
  if (!q.round) { block(q.x - q.w / 2, q.y - q.d / 2, q.x + q.w / 2, q.y + q.d / 2, z0, z1, top, side, dark); return; }
  const [x, y] = at(q.x, q.y, z0), [, w] = at(q.x, q.y, z1), rx = (q.w / 2) * 1.22 * s, ry = rx * 0.577; void face;
  if (q.of === 'green' && L.hand !== 'line') { for (const [f, g] of [[1, 0], [0.74, 0.34], [0.46, 0.66]] as const) { c.fillStyle = mix(k, f === 1 ? L.shade : '#ffffff', f === 1 ? 0.18 : 0.1 + g * 0.14); c.beginPath(); c.ellipse(x - rx * 0.1 * g, y + (w - y) * (0.35 + g * 0.6), rx * f, rx * f * 0.84, 0, 0, 7); c.fill(); } return; }
  c.beginPath(); c.moveTo(x - rx, w); c.lineTo(x - rx, y); c.ellipse(x, y, rx, ry, 0, Math.PI, 0, true); c.lineTo(x + rx, w); c.closePath(); const G = c.createLinearGradient(x - rx, 0, x + rx, 0); G.addColorStop(0, side); G.addColorStop(0.35, top); G.addColorStop(1, dark); c.fillStyle = L.hand === 'line' ? side : G; c.fill(); const pen = L.hand === 'ink' || L.hand === 'line' || L.hand === 'holo'; if (pen) { c.strokeStyle = L.edge; c.lineWidth = Math.max(0.6, s * 0.045); c.stroke(); }
  c.beginPath(); c.ellipse(x, w, rx, ry, 0, 0, 7); c.fillStyle = top; c.fill(); if (pen) c.stroke();
}
/** the sight that shows it whole in a box of so many dots */
export function wholeSight(p: Plan, w: number, h: number, model: boolean, pad = 4): Sight {
  const e = reachOf(p), side = p.of === 'ship' || p.of === 'starship' ? 9 : p.of === 'castle' ? 11 : p.of === 'house' ? 5 : 1.5, x0 = e.x0 - pad - side * (p.of === 'castle' ? 0.46 : 0.4), x1 = e.x1 + pad + side * (p.of === 'ship' || p.of === 'starship' ? 1 : 0.4), y0 = e.y0 - pad - side * (p.of === 'castle' ? 0.46 : 0.3), y1 = e.y1 + pad + side * (p.of === 'castle' ? 0.46 : 0.3);
  if (!model) { const s = Math.min(w / (x1 - x0), h / (y1 - y0)); return { s, x: w / 2 - ((x0 + x1) / 2) * s, y: h / 2 - ((y0 + y1) / 2) * s }; }
  const W = (x1 - x0 + y1 - y0) * C30, H = (x1 - x0 + y1 - y0) * S30 + HIGH, s = Math.min(w / W, h / H) * 1.06; return { s, x: w / 2 - ((x0 + x1) / 2 - (y0 + y1) / 2) * C30 * s, y: h / 2 - ((x0 + x1) / 2 + (y0 + y1) / 2) * S30 * s + HIGH * 0.3 * s };
}
