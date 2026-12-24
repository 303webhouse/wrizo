// WHERE EACH DOT STANDS (VISUAL-B; the brief, A: "the drawing is worked out from the Cards, the same each time she opens it"). Pure and the same on every device: no clock, no chance. Cards that are tied draw
// together and all others push apart (Fruchterman and Reingold), then dots that still touch are parted and the whole is fitted to the sheet. Names are placed after, the most tied first, and a name lies on no dot
// and on no other name: where none of its four places is free it waits for the pointer.
export interface At { x: number; y: number }
export interface NameBox { l: number; t: number; r: number; b: number }
export interface NameAt { x: number; y: number; anchor: 'start' | 'middle' | 'end'; box: NameBox }
export interface LayoutCard { id: string; ties: number }

const GOLDEN = Math.PI * (3 - Math.sqrt(5));

export function webLayout(cards: readonly LayoutCard[], ties: readonly (readonly [string, string])[], reach: (id: string) => number, w: number, h: number): Map<string, At> {
  const order = [...cards].sort((a, b) => b.ties - a.ties || (a.id < b.id ? -1 : 1));
  const n = order.length, out = new Map<string, At>();
  if (!n) return out;
  const at = new Map(order.map((c, i) => [c.id, i]));
  const R = order.map((c) => reach(c.id));
  const wide = w / Math.max(1, h);   // the sheet's own shape: the drawing is made as broad as the sheet, not stretched to it after
  // (forces are worked out on a sheet squeezed to a square, x over the root of `wide` and y times it, then stretched back: every dot keeps the same room in both directions)
  const x = new Float64Array(n), y = new Float64Array(n), mx = new Float64Array(n), my = new Float64Array(n);
  const k = Math.sqrt((w * h) / n) * 0.62;
  for (let i = 0; i < n; i += 1) {
    const r = Math.sqrt((i + 0.5) / n) * Math.min(w, h) * 0.42, a = i * GOLDEN;
    x[i] = Math.cos(a) * r; y[i] = Math.sin(a) * r;
  }
  const edges = ties.map(([a, b]) => [at.get(a), at.get(b)] as const).filter((e): e is readonly [number, number] => e[0] !== undefined && e[1] !== undefined);
  const rounds = n <= 120 ? 320 : n <= 320 ? 140 : 70;
  let heat = Math.min(w, h) / 8;
  const cool = Math.pow(1.2 / heat, 1 / rounds);
  for (let round = 0; round < rounds; round += 1) {
    mx.fill(0); my.fill(0);
    for (let i = 0; i < n; i += 1) for (let j = i + 1; j < n; j += 1) {
      let dx = x[i] - x[j], dy = y[i] - y[j], d2 = dx * dx + dy * dy;
      if (d2 < 0.01) { dx = 0.1 * (i - j); dy = 0.1; d2 = dx * dx + dy * dy; }
      const push = (k * k) / d2;
      mx[i] += dx * push; my[i] += dy * push; mx[j] -= dx * push; my[j] -= dy * push;
    }
    for (const [i, j] of edges) {
      const dx = x[i] - x[j], dy = y[i] - y[j], pull = Math.sqrt(dx * dx + dy * dy) / k;
      mx[i] -= dx * pull; my[i] -= dy * pull; mx[j] += dx * pull; my[j] += dy * pull;
    }
    for (let i = 0; i < n; i += 1) {
      mx[i] -= x[i] * 1.8; my[i] -= y[i] * 1.8;   // a hold to the middle as strong as a crowd's push: a Card with no tie stays near, and the rest are not bunched when fitted
      const d = Math.sqrt(mx[i] * mx[i] + my[i] * my[i]);
      if (d > 0) { const step = Math.min(d, heat) / d; x[i] += mx[i] * step; y[i] += my[i] * step; }
    }
    heat *= cool;
  }
  // fitted to the sheet, then parted: room for a dot, its neighbour and a name between them
  for (let i = 0; i < n; i += 1) { x[i] *= Math.sqrt(wide); y[i] /= Math.sqrt(wide); }
  const M = 56;
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i < n; i += 1) { x0 = Math.min(x0, x[i]); x1 = Math.max(x1, x[i]); y0 = Math.min(y0, y[i]); y1 = Math.max(y1, y[i]); }
  const sx = x1 > x0 ? (w - 2 * M) / (x1 - x0) : 1, sy = y1 > y0 ? (h - 2 * M) / (y1 - y0) : 1, fit = Math.min(sx, sy);
  const kx = Math.min(sx, fit * 1.5, 2.8), ky = Math.min(sy, fit * 1.5, 2.8);
  for (let i = 0; i < n; i += 1) { x[i] = (x[i] - (x0 + x1) / 2) * kx + w / 2; y[i] = (y[i] - (y0 + y1) / 2) * ky + h / 2; }
  for (let pass = 0; pass < (n <= 320 ? 40 : 16); pass += 1) {
    let moved = false;
    for (let i = 0; i < n; i += 1) for (let j = i + 1; j < n; j += 1) {
      const min = R[i] + R[j] + 30, dx = x[j] - x[i], dy = (y[j] - y[i]) * 1.25, d2 = dx * dx + dy * dy;
      if (d2 >= min * min) continue;
      const d = Math.sqrt(d2) || 0.1, by = (min - d) / d / 2;
      x[i] -= dx * by; x[j] += dx * by; y[i] -= (dy * by) / 1.25; y[j] += (dy * by) / 1.25; moved = true;
    }
    for (let i = 0; i < n; i += 1) { x[i] = Math.min(w - R[i] - 4, Math.max(R[i] + 4, x[i])); y[i] = Math.min(h - R[i] - 30, Math.max(R[i] + 6, y[i])); }
    if (!moved) break;
  }
  for (let i = 0; i < n; i += 1) out.set(order[i].id, { x: Math.round(x[i] * 10) / 10, y: Math.round(y[i] * 10) / 10 });
  return out;
}

const meet = (a: NameBox, b: NameBox): boolean => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
const onDot = (b: NameBox, p: At, r: number): boolean => { const dx = p.x - Math.max(b.l, Math.min(p.x, b.r)), dy = p.y - Math.max(b.t, Math.min(p.y, b.b)); return dx * dx + dy * dy < r * r; };

/** Where each name stands: under its dot, else to its right, its left, or over it; a name with no free place is left out (the pointer shows it). `width` is the name as drawn, `line` its line's height. */
export function placeNames(cards: readonly LayoutCard[], dots: ReadonlyMap<string, At>, reach: (id: string) => number, width: (id: string) => number, line: number, w: number, h: number): Map<string, NameAt> {
  const out = new Map<string, NameAt>(), taken: NameBox[] = [];
  const all = cards.map((c) => [c.id, dots.get(c.id)] as const).filter((d): d is readonly [string, At] => !!d[1]);
  for (const c of [...cards].sort((a, b) => b.ties - a.ties || (a.id < b.id ? -1 : 1))) {
    const p = dots.get(c.id), wide = width(c.id);
    if (!p || wide <= 0) continue;
    const R = reach(c.id), places: [number, number, NameAt['anchor'], number][] = [
      [p.x, p.y + R + line * 0.82, 'middle', p.x - wide / 2], [p.x + R + 5, p.y + line * 0.32, 'start', p.x + R + 5], [p.x - R - 5, p.y + line * 0.32, 'end', p.x - R - 5 - wide], [p.x, p.y - R - line * 0.34, 'middle', p.x - wide / 2],
    ];
    for (const [x, y, anchor, l] of places) {
      const box = { l, t: y - line * 0.78, r: l + wide, b: y + line * 0.22 };
      if (box.l < 2 || box.r > w - 2 || box.t < 2 || box.b > h - 2 || taken.some((q) => meet(box, q)) || all.some(([id, q]) => id !== c.id && onDot(box, q, reach(id)))) continue;
      out.set(c.id, { x, y, anchor, box });
      taken.push(box);
      break;
    }
  }
  return out;
}
