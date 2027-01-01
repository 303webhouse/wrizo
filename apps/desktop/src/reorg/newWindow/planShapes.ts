// A PLAN'S PICTURE (Nick, Dec 31): the shape of each Plan a Page can begin with, drawn as a Board's presets are (components/PresetPicture.tsx). Five of them are a Board's preset as well and wear its shape; the others have their own here, made for as many steps
// as the Plan has. Pure.
import { curve, type Ground, type Spot } from '../../decks/shapes';

const at = (x: number, y: number, w = 220, h = 112): Spot => ({ x, y, w, h });
const to = (...p: readonly (readonly [number, number])[]): string => p.map(([x, y], i) => `${i ? 'L' : 'M'}${Math.round(x)} ${Math.round(y)}`).join('');
const even = (n: number, l: number, r: number): number[] => Array.from({ length: n }, (_, i) => (n === 1 ? (l + r) / 2 : l + ((r - l) * i) / (n - 1)));
const way = (s: readonly Spot[]): Ground => ({ d: curve(s.map((x) => [x.x, x.y] as const)), k: 'way' });
export interface PlanShape { h: number; spots: Spot[]; lines: Ground[] }

/** the Board's preset that has the same shape */
export const PLAN_DECK: Readonly<Record<string, string>> = { hero: 'hero-journey', three: 'three-act', circle: 'story-circle', beats: 'feature-screenplay', scene: 'scene-sequel' };

/** bars one under another, as wide as `wide` says: a funnel, an hourglass, a pyramid on its head */
const stack = (wide: readonly number[]): PlanShape => { const h = 96, gap = 24, top = 60; return { h: top * 2 + wide.length * h + (wide.length - 1) * gap, spots: wide.map((w, i) => at(800, top + h / 2 + i * (h + gap), w, h)), lines: [] }; };
const narrowing = (n: number, from: number, last: number): number[] => even(n, from, last);

const SHAPES: Readonly<Record<string, (n: number) => PlanShape>> = {
  freytag: (n) => { const s = even(n, 190, 1410).map((x, i) => at(x, 640 - (1 - Math.abs((2 * i) / (n - 1) - 1)) * 470, 236, 116)); return { h: 760, spots: s, lines: [{ d: to(...s.map((x) => [x.x, x.y] as const)), k: 'way' }] }; },
  seven: (n) => { const y = [620, 400, 470, 250, 500, 240, 150], s = even(n, 160, 1440).map((x, i) => at(x, y[i % 7], 190, 110)); return { h: 760, spots: s, lines: [way(s)] }; },
  inverted: (n) => stack(narrowing(n, 1380, 340)), cars: (n) => stack(narrowing(n, 1340, 420)),
  imrad: (n) => stack(even(n, -1, 1).map((v) => 520 + Math.abs(v) * 800)),
  answer: (n) => { const s = [at(800, 150, 520, 150), ...even(n - 1, 220, 1380).map((x) => at(x, 540, Math.min(300, 1100 / Math.max(1, n - 1)), 130))]; return { h: 720, spots: s, lines: [...s.slice(1).map((x): Ground => ({ d: to([800, 225], [800, 350], [x.x, 350], [x.x, 475]), k: 'way' }))] }; },
  stasis: (n) => { const s = even(n, 180, 1420).map((x, i) => at(x, 640 - i * (500 / Math.max(1, n - 1)), Math.min(230, 1180 / n + 40), 104)); return { h: 780, spots: s, lines: s.slice(1).map((x, i): Ground => ({ d: to([s[i].x, s[i].y], [s[i].x, x.y], [x.x, x.y]), k: 'way' })) }; },
  rogerian: (n) => { const pairs = n - 1, s = Array.from({ length: pairs }, (_, i) => { const r = Math.floor(i / 2), left = i % 2 === 0; return at(left ? 260 + r * 150 : 1340 - r * 150, 140 + r * 170, 280, 116); }); s.push(at(800, 160 + Math.ceil(pairs / 2) * 170, 360, 130)); const e = s[s.length - 1]; return { h: e.y + 130, spots: s, lines: s.slice(0, -1).map((x): Ground => ({ d: to([x.x, x.y], [e.x, e.y]), k: 'way' })) }; },
  toulmin: (n) => { const p: Spot[] = [at(1290, 250, 330, 140), at(310, 250, 330, 140), at(800, 470, 330, 126), at(800, 660, 330, 126), at(1290, 60 + 40, 250, 104), at(1290, 470, 300, 118)], s = p.slice(0, n); return { h: 790, spots: s, lines: [{ d: to([310, 250], [1290, 250]), k: 'way' }, { d: to([800, 250], [800, 660]), k: 'way' }, { d: to([1290, 100], [1290, 470]), k: 'soft' }] }; },
  oration: (n) => { const s = even(n, 200, 1400).map((x, i) => { const a = (Math.PI * i) / (n - 1); return at(x, 560 - Math.sin(a) * 360, 230, 112); }); return { h: 720, spots: s, lines: [way(s)] }; },
};

/** the shape of a Plan of so many steps; one with none of its own stands in rows, read as a page is */
export function planShape(id: string, n: number): PlanShape {
  const own = SHAPES[id]; if (own && n > 2) return own(n);
  const row = Math.min(5, n), rows = Math.ceil(n / row), s = Array.from({ length: n }, (_, i) => at(200 + (i % row) * (1200 / Math.max(1, row - 1)), 130 + Math.floor(i / row) * 210, 230, 124));
  return { h: 130 * 2 + (rows - 1) * 210, spots: s, lines: Array.from({ length: rows }, (_, r): Ground => ({ d: to([s[r * row].x, s[r * row].y], [s[Math.min(n, (r + 1) * row) - 1].x, s[r * row].y]), k: 'way' })) };
}
