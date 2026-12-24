// A TIE'S PATHS, FOR ANY HAND (VISUAL-B, on NOMAD's free stretches, free.ts): a straight run is cut where a dot or a name lies on it ("a line may not cross a name"), and a bent one is cut piece by piece along itself.
import { freeStretches, type NameBox, type Round } from './free';
import type { At } from './layout';

export const f = (v: number): number => Math.round(v * 10) / 10;
/** the free parts of one straight run, as path data */
export function run(a: At, b: At, rounds: readonly Round[], names: readonly NameBox[]): string {
  const dx = b.x - a.x, dy = b.y - a.y, len = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / len, uy = dy / len;
  return freeStretches(a, b, rounds, names).map(([s, e]) => `M${f(a.x + ux * s)} ${f(a.y + uy * s)}L${f(a.x + ux * e)} ${f(a.y + uy * e)}`).join('');
}
const hidden = (p: At, rounds: readonly Round[], names: readonly NameBox[]): boolean => rounds.some((d) => (p.x - d.x) ** 2 + (p.y - d.y) ** 2 < (d.R + 4) ** 2) || names.some((n) => p.x > n.l - 4 && p.x < n.r + 4 && p.y > n.t - 2 && p.y < n.b + 2);
/** a curve through `c` from `a` to `b`, walked in small steps and drawn only where nothing lies on it */
export function curve(a: At, c: At, b: At, rounds: readonly Round[], names: readonly NameBox[]): string {
  const len = Math.hypot(c.x - a.x, c.y - a.y) + Math.hypot(b.x - c.x, b.y - c.y), steps = Math.max(8, Math.round(len / 7));
  let d = '', down = false;
  for (let i = 0; i <= steps; i += 1) {
    const s = i / steps, q = 1 - s, p = { x: q * q * a.x + 2 * q * s * c.x + s * s * b.x, y: q * q * a.y + 2 * q * s * c.y + s * s * b.y };
    if (hidden(p, rounds, names)) { down = false; continue; }
    d += `${down ? 'L' : 'M'}${f(p.x)} ${f(p.y)}`;
    down = true;
  }
  return d;
}
/** the same small number for the same word, on every device */
export function chance(word: string): number {
  let h = 2166136261;
  for (let i = 0; i < word.length; i += 1) h = Math.imul(h ^ word.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  return ((h ^ (h >>> 12)) >>> 0) / 4294967296;
}
