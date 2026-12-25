// PEOPLE IN 3D, WHAT GOES ON HER HEAD (INK, Dec 24; Fable's wardrobe-3d-brief-dec24.md, the Head row). PURE: no drawing.
// Every hat is a surface about her own skull, measured from her own head, so it fits any face. All of it is worked in the
// head's own frame: x to her left, y up, z forward, from a point inside the skull. A hat also says how far out hair may
// stand under it: the hair is cut at the hat's edge.

export type Vec = [number, number, number];
export type HatPiece = 'widehat' | 'cap' | 'hoodup' | 'helm' | 'crown' | 'headband';
export const HATS: readonly HatPiece[] = ['widehat', 'cap', 'hoodup', 'helm', 'crown', 'headband'];

const NT = 48, NP = 24, LOW = -1.25, HIGH = Math.PI / 2;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const ease = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

export const angles = (q: ArrayLike<number>) => { const r = Math.hypot(q[0], q[1], q[2]) || 1e-9; return { r, theta: Math.atan2(q[0], q[2]), phi: Math.asin(clamp(q[1] / r, -1, 1)) }; };
export const direction = (theta: number, phi: number): Vec => [Math.sin(theta) * Math.cos(phi), Math.sin(phi), Math.cos(theta) * Math.cos(phi)];

/** how far the head reaches in every direction from the point inside it: never less than the points given, and smooth */
export function skull(points: ArrayLike<number>[]): (theta: number, phi: number) => number {
  let g = new Float64Array(NT * NP);
  const col = (theta: number) => (((theta / (Math.PI * 2)) * NT) % NT + NT) % NT, row = (phi: number) => clamp(((phi - LOW) / (HIGH - LOW)) * (NP - 1), 0, NP - 1);
  for (const q of points) { const a = angles(q), c = Math.round(col(a.theta)) % NT, k = Math.round(row(a.phi)); g[k * NT + c] = Math.max(g[k * NT + c], a.r); }
  // the top of the head is one place, whichever way it is faced
  let top = 0; for (let c = 0; c < NT; c++) top = Math.max(top, g[(NP - 1) * NT + c], g[(NP - 2) * NT + c]); for (let c = 0; c < NT; c++) g[(NP - 1) * NT + c] = top;
  // fill what no point fell in, from what lies beside it
  for (let pass = 0; pass < NT && g.some((v) => !v); pass++) { const w = g.slice(); for (let k = 0; k < NP; k++) for (let c = 0; c < NT; c++) { if (w[k * NT + c]) continue; let s = 0, n = 0; for (const [dk, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const kk = k + dk; if (kk < 0 || kk >= NP) continue; const v = w[kk * NT + ((c + dc + NT) % NT)]; if (v) { s += v; n++; } } if (n) g[k * NT + c] = s / n; } }
  // widen by one, then smooth twice: what comes out still clears the points it was made from
  const around = (w: Float64Array, k: number, c: number, f: (v: number) => void) => { for (let dk = -1; dk <= 1; dk++) for (let dc = -1; dc <= 1; dc++) f(w[clamp(k + dk, 0, NP - 1) * NT + ((c + dc + NT) % NT)]); };
  { const w = g.slice(); for (let k = 0; k < NP; k++) for (let c = 0; c < NT; c++) { let m = 0; around(w, k, c, (v) => { m = Math.max(m, v); }); g[k * NT + c] = m; } }
  for (let pass = 0; pass < 2; pass++) { const w = g.slice(); for (let k = 0; k < NP; k++) for (let c = 0; c < NT; c++) { let s = 0; around(w, k, c, (v) => { s += v; }); g[k * NT + c] = s / 9; } }
  return (theta, phi) => { const x = col(theta), y = row(phi), c0 = Math.floor(x), k0 = Math.min(NP - 2, Math.floor(y)), fx = x - c0, fy = y - k0, at = (k: number, c: number) => g[k * NT + (c % NT)]; return (at(k0, c0) * (1 - fx) + at(k0, c0 + 1) * fx) * (1 - fy) + (at(k0 + 1, c0) * (1 - fx) + at(k0 + 1, c0 + 1) * fx) * fy; };
}

/** by the way she faces: front, side, back */
const round = (theta: number, front: number, side: number, back: number) => { const a = Math.abs(theta); return a <= Math.PI / 2 ? front + (side - front) * ease(0.35, 1.45, a) : side + (back - side) * ease(1.7, 2.6, a); };

export interface Hat {
  /** the height (in the body's own numbers) where it ends going down, by the way faced; and, for a band, where it ends going up */
  from(theta: number): number;
  to(theta: number): number;
  /** how far off the skull it lies, at a height */
  off(y: number): number;
}
export function hat(piece: HatPiece, thick = 0): Hat {
  const t = thick, ALL = 99;
  if (piece === 'cap') return { from: (a) => round(a, 7.86, 7.75, 7.35), to: () => ALL, off: () => 0.08 + t * 0.8 };
  if (piece === 'widehat') return { from: (a) => round(a, 7.95, 7.9, 7.68), to: () => ALL, off: () => 0.1 + t * 0.8 };
  // an arch over the face, down over the ears
  if (piece === 'helm') return { from: (a) => { const b = Math.abs(a); return b < 0.45 ? 7.82 : b < 1.35 ? 7.82 - (7.82 - 6.9) * ease(0.45, 1.35, b) : round(a, 6.9, 6.9, 6.75); }, to: () => ALL, off: () => 0.13 + t * 0.4 };
  // the hood frames her face and falls to where the neck meets the shoulders
  if (piece === 'hoodup') return { from: (a) => { const b = Math.abs(a); return b < 0.9 ? 8.16 - 0.55 * ease(0.15, 0.9, b) : 7.61 - (7.61 - 5.75) * ease(0.9, 1.5, b); }, to: () => ALL, off: (y) => 0.2 + t + 0.34 * ease(7.2, 5.9, y) };
  // a crown and a band sit close, a little lower behind than in front
  if (piece === 'crown') return { from: (a) => round(a, 7.94, 7.9, 7.72), to: (a) => round(a, 8.22, 8.18, 8.0), off: () => 0.045 + t * 0.45 };
  return { from: (a) => round(a, 7.86, 7.8, 7.62), to: (a) => round(a, 8.1, 8.04, 7.86), off: () => 0.035 + t * 0.45 };
}
