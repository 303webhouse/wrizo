// A PRESET HAS A SHAPE (Nick, Dec 31, 5:41 pm: "We need organized, visual, engaging hand-holding through what should feel like tools that guide you ... These templates/presets are there to remove creativity blocks from writers who get overwhelmed with knowing how to
// start, how to organize, where to go next, or what's missing"). Until today every preset laid its Cards in the same rows, so a circle, a climb and a funnel all looked like a table. Here each has the shape it is about: the Story Circle is a circle, three acts are a
// climb with two turns, a question narrows down a funnel, an argument stands on its evidence. One file draws it three times: small in the gallery, large beside it, and on her Board, where the lines run through the notes WHERE SHE HAS PUT THEM (groundOf reads the notes'
// own places), so moving one bends the shape and never breaks it. Pure; nothing is saved: the Board knows a preset by what its notes already carry (`deckStep`).
import type { DeskTermId } from '../store/lexicon/terms';

/** a note's place: its middle and its size, in a room 1600 wide */
export interface Spot { x: number; y: number; w: number; h: number }
/** a line of the ground. 'way' is the line she follows; 'dash' divides; 'soft' is the drawing round it; 'fill' a pale field */
export interface Ground { d: string; k: 'way' | 'dash' | 'soft' | 'fill' | 'arrow' }
export interface GroundWord { t: DeskTermId; x: number; y: number }
export interface Shape { h: number; spots: Spot[] }
export const SHAPE_W = 1600;

type P = readonly [number, number];
const f = (n: number): string => String(Math.round(n * 10) / 10);
const at = (x: number, y: number, w = 220, h = 112): Spot => ({ x, y, w, h });
const ring = (n: number, cx: number, cy: number, rx: number, ry: number, from = -90, w?: number, h?: number): Spot[] => Array.from({ length: n }, (_, i) => { const a = ((from + (360 * i) / n) * Math.PI) / 180; return at(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, w, h); });
/** one smooth line through points */
export function curve(p: readonly P[], shut = false): string {
  if (p.length < 2) return '';
  const q = (i: number): P => (shut ? p[(i + p.length) % p.length] : p[Math.max(0, Math.min(p.length - 1, i))]);
  let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 0; i < (shut ? p.length : p.length - 1); i += 1) { const a = q(i - 1), b = q(i), c = q(i + 1), e = q(i + 2), k = 6; d += `C${f(b[0] + (c[0] - a[0]) / k)} ${f(b[1] + (c[1] - a[1]) / k)} ${f(c[0] - (e[0] - b[0]) / k)} ${f(c[1] - (e[1] - b[1]) / k)} ${f(c[0])} ${f(c[1])}`; }
  return d + (shut ? 'Z' : '');
}
const line = (...p: P[]): string => p.map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)} ${f(y)}`).join('');
const mid = (s: Spot): P => [s.x, s.y];
/** where a line from `a` to `b` leaves a's edge, with a little air */
const edge = (a: Spot, b: P, air = 8): P => { const dx = b[0] - a.x, dy = b[1] - a.y, k = Math.min((a.w / 2 + air) / Math.max(1e-6, Math.abs(dx)), (a.h / 2 + air) / Math.max(1e-6, Math.abs(dy)), 1); return [a.x + dx * k, a.y + dy * k]; };
const joined = (a: Spot, b: Spot): string => line(edge(a, mid(b)), edge(b, mid(a)));
/** an arrow from one note to the next: a line and its head */
function arrow(a: Spot, b: Spot): Ground[] {
  const p = edge(a, mid(b)), q = edge(b, mid(a), 12), t = Math.atan2(q[1] - p[1], q[0] - p[0]), w = 15;
  return [{ d: line(p, q), k: 'way' }, { d: line([q[0] - Math.cos(t - 0.5) * w, q[1] - Math.sin(t - 0.5) * w], q, [q[0] - Math.cos(t + 0.5) * w, q[1] - Math.sin(t + 0.5) * w]), k: 'arrow' }];
}
interface Box4 { l: number; t: number; r: number; b: number; cx: number; cy: number }
const round = (s: readonly Spot[]): Box4 => { const l = Math.min(...s.map((x) => x.x - x.w / 2)), r = Math.max(...s.map((x) => x.x + x.w / 2)), t = Math.min(...s.map((x) => x.y - x.h / 2)), b = Math.max(...s.map((x) => x.y + x.h / 2)); return { l, t, r, b, cx: (l + r) / 2, cy: (t + b) / 2 }; };
const between = (a: Spot, b: Spot): number => (a.x + b.x) / 2;
const oval = (cx: number, cy: number, rx: number, ry: number): string => `M${f(cx - rx)} ${f(cy)}A${f(rx)} ${f(ry)} 0 1 1 ${f(cx + rx)} ${f(cy)}A${f(rx)} ${f(ry)} 0 1 1 ${f(cx - rx)} ${f(cy)}Z`;
const spread = (n: number, l: number, r: number): number[] => Array.from({ length: n }, (_, i) => (n === 1 ? (l + r) / 2 : l + ((r - l) * i) / (n - 1)));

interface Recipe { h: number; spots: (n: number) => Spot[] | null; ground: (s: Spot[]) => Ground[]; words?: (s: Spot[]) => GroundWord[] }
const exactly = (n: number, list: Spot[]) => (m: number): Spot[] | null => (m === n ? list : null);
const halves = (s: Spot[]): Ground[] => { const b = round(s); return [{ d: curve(s.map(mid), true), k: 'way' }, { d: line([b.l + 20, b.cy], [b.r - 20, b.cy]), k: 'dash' }]; };
const halfWords = (s: Spot[]): GroundWord[] => { const b = round(s); return [{ t: 'shapeKnown', x: b.cx, y: b.cy - 26 }, { t: 'shapeUnknown', x: b.cx, y: b.cy + 40 }]; };
const PROFILE: readonly P[] = [[40, 250], [43, 205], [22, 160], [14, 110], [30, 62], [70, 28], [118, 24], [154, 46], [170, 84], [176, 106], [194, 134], [182, 146], [184, 160], [180, 176], [172, 198], [140, 206], [126, 218], [124, 250]];

const RECIPES: Readonly<Record<string, Recipe>> = {
  'three-act': {
    h: 900, spots: exactly(9, [at(150, 700), at(320, 560), at(510, 420), at(700, 560), at(880, 400), at(1060, 640), at(1235, 190), at(1410, 430), at(1470, 640)]),
    ground: (s) => { const b = round(s), x1 = between(s[2], s[3]) + 8, x2 = between(s[5], s[6]); return [{ d: curve(s.map(mid)), k: 'way' }, { d: line([x1, b.t - 20], [x1, b.b + 20]), k: 'dash' }, { d: line([x2, b.t - 20], [x2, b.b + 20]), k: 'dash' }]; },
    words: (s) => { const b = round(s), x1 = between(s[2], s[3]), x2 = between(s[5], s[6]), y = b.b + 54; return [{ t: 'shapeActOne', x: (b.l + x1) / 2, y }, { t: 'shapeActTwo', x: (x1 + x2) / 2, y }, { t: 'shapeActThree', x: (x2 + b.r) / 2, y }]; },
  },
  'feature-screenplay': {
    h: 900, spots: exactly(15, spread(15, 112, 1488).map((x, i) => at(x, (i % 2 ? 660 : 200) + [0, -20, 0, 10, 0, -40, 0, 20, -60, 30, 40, 60, 10, -60, 0][i] * 0.8, 182, 112))),
    ground: (s) => {
      const beat = [0, -6, 8, -42, 10, -64, -20, -70, -110, 20, 96, 120, 10, -130, -60], my = (Math.min(...s.map((x) => x.y)) + Math.max(...s.map((x) => x.y))) / 2, p = s.map((x, i): P => [x.x, my + beat[i] * 0.8]), b = round(s), cut = (i: number): string => line([between(s[i], s[i + 1]), b.t], [between(s[i], s[i + 1]), b.b]);
      return [{ d: curve(p), k: 'way' }, ...s.map((x, i): Ground => ({ d: line(edge(x, p[i]), p[i]), k: 'soft' })), { d: cut(5), k: 'dash' }, { d: cut(8), k: 'dash' }, { d: cut(11), k: 'dash' }];
    },
    words: (s) => { const b = round(s), y = b.b + 50; return [{ t: 'shapeActOne', x: (b.l + between(s[5], s[6])) / 2, y }, { t: 'shapeActTwo', x: between(s[8], s[9]), y }, { t: 'shapeActThree', x: (between(s[11], s[12]) + b.r) / 2, y }]; },
  },
  'hero-journey': { h: 960, spots: (n) => (n === 12 ? ring(12, 800, 480, 640, 380, -105, 214, 108) : null), ground: halves, words: halfWords },
  'story-circle': { h: 940, spots: (n) => (n === 8 ? ring(8, 800, 470, 560, 360, -90, 232, 118) : null), ground: (s) => { const b = round(s); return [...halves(s), { d: line([b.cx, b.t + 130], [b.cx, b.b - 130]), k: 'dash' }]; }, words: (s) => { const b = round(s); return [{ t: 'shapeKnown', x: b.cx - 190, y: b.cy - 26 }, { t: 'shapeUnknown', x: b.cx - 190, y: b.cy + 40 }]; } },
  'scene-sequel': {
    h: 760, spots: exactly(6, [at(300, 200, 260, 130), at(800, 200, 260, 130), at(1300, 200, 260, 130), at(1300, 540, 260, 130), at(800, 540, 260, 130), at(300, 540, 260, 130)]),
    ground: (s) => s.flatMap((x, i) => arrow(x, s[(i + 1) % s.length])), words: (s) => { const b = round(s); return [{ t: 'shapeScene', x: b.cx, y: s[1].y + 104 }, { t: 'shapeSequel', x: b.cx, y: s[4].y - 82 }]; },
  },
  'character-study': {
    h: 900, spots: exactly(9, [...[130, 300, 470, 640].map((y) => at(200, y, 270, 124)), ...[130, 300, 470, 640].map((y) => at(1400, y, 270, 124)), at(800, 800, 340, 120)]),
    ground: (s) => { const a = round(s.slice(0, 4)), b = round(s.slice(4, 8)), k = 1.75, y = a.cy - 130 * k, l = a.r + 70, r = b.l - 70; return [{ d: curve(PROFILE.map(([x, v]): P => [l + x * k, y + v * k])), k: 'way' }, { d: curve(PROFILE.map(([x, v]): P => [r - x * k, y + v * k])), k: 'way' }, { d: line([between(s[0], s[4]), y + 120 * k], edge(s[8], [between(s[0], s[4]), 0])), k: 'dash' }]; },
  },
  'relationship-map': {
    h: 860, spots: (n) => { const p = (n + 1) / 2; if (!Number.isInteger(p) || p < 3 || p > 6) return null; const who = ring(p, 800, 440, 560, 310, -90, 230, 120); return [...who, ...Array.from({ length: p - 1 }, (_, i) => at((who[i].x + who[i + 1].x) / 2, (who[i].y + who[i + 1].y) / 2, 176, 84))]; },
    ground: (s) => { const p = (s.length + 1) / 2, who = s.slice(0, p), ties = s.slice(p), out: Ground[] = []; for (let i = 0; i < p; i += 1) for (let j = i + 1; j < p; j += 1) { const t = j === i + 1 ? ties[i] : null; if (t) out.push({ d: joined(who[i], t), k: 'way' }, { d: joined(t, who[j]), k: 'way' }); else out.push({ d: joined(who[i], who[j]), k: 'dash' }); } return out; },
  },
  timeline: {
    h: 620, spots: (n) => (n >= 2 && n <= 9 ? spread(n, n > 5 ? 130 : 210, n > 5 ? 1470 : 1390).map((x, i) => at(x, i % 2 ? 470 : 150, n > 5 ? 210 : 260, 126)) : null),
    ground: (s) => { const b = round(s), y = (Math.min(...s.map((x) => x.y)) + Math.max(...s.map((x) => x.y))) / 2; return [{ d: line([b.l, y], [b.r, y]), k: 'way' }, { d: line([b.r - 15, y - 9], [b.r, y], [b.r - 15, y + 9]), k: 'arrow' }, ...s.flatMap((x): Ground[] => [{ d: line(edge(x, [x.x, y]), [x.x, y]), k: 'soft' }, { d: oval(x.x, y, 7, 7), k: 'fill' }])]; },
  },
  worldbuilding: {
    h: 940, spots: exactly(7, [at(800, 400, 260, 126), at(290, 250, 250), at(800, 110, 250), at(1310, 250, 250), at(1330, 590, 250), at(270, 590, 250), at(800, 810, 280, 124)]),
    ground: (s) => { const c = s[0], R = 232; return [{ d: oval(c.x, c.y, R * 1.16, R), k: 'soft' }, { d: oval(c.x, c.y, R * 0.52, R), k: 'soft' }, { d: curve([[c.x - R * 1.1, c.y - R * 0.34], [c.x, c.y - R * 0.5], [c.x + R * 1.1, c.y - R * 0.34]]), k: 'soft' }, { d: curve([[c.x - R * 1.1, c.y + R * 0.34], [c.x, c.y + R * 0.5], [c.x + R * 1.1, c.y + R * 0.34]]), k: 'soft' }, ...s.slice(1).map((x): Ground => ({ d: joined(c, x), k: 'way' })), { d: curve([[s[6].x - 420, s[6].y - 92], [s[6].x - 210, s[6].y - 80], [s[6].x, s[6].y - 92], [s[6].x + 210, s[6].y - 104], [s[6].x + 420, s[6].y - 92]]), k: 'dash' }]; },
  },
  'argument-essay': {
    h: 900, spots: (n) => (n >= 4 && n <= 8 ? [at(800, 230, 860, 118), ...spread(n - 2, 800 - 150 * (n - 3) - 20, 800 + 150 * (n - 3) + 20).map((x) => at(x, 480, Math.min(260, 860 / (n - 2) - 20), 250)), at(800, 720, 980, 110)] : null),
    ground: (s) => { const r = s[0], b = s[s.length - 1]; return [{ d: `${line([r.x - r.w / 2 - 40, r.y - r.h / 2 - 12], [r.x, r.y - r.h / 2 - 130], [r.x + r.w / 2 + 40, r.y - r.h / 2 - 12])}Z`, k: 'way' }, ...s.slice(1, -1).flatMap((p): Ground[] => [{ d: line([p.x - p.w / 2 + 12, r.y + r.h / 2], [p.x - p.w / 2 + 12, b.y - b.h / 2]), k: 'soft' }, { d: line([p.x + p.w / 2 - 12, r.y + r.h / 2], [p.x + p.w / 2 - 12, b.y - b.h / 2]), k: 'soft' }]), { d: line([b.x - b.w / 2 - 50, b.y + b.h / 2 + 16], [b.x + b.w / 2 + 50, b.y + b.h / 2 + 16]), k: 'way' }]; },
  },
  'research-paper': {
    h: 900, spots: exactly(5, [at(860, 130, 900, 124), at(860, 330, 480, 124), at(860, 530, 480, 124), at(860, 740, 900, 124), at(200, 130, 250, 124)]),
    ground: (s) => { const l = (x: Spot, k: number): P => [x.x - x.w / 2 - 34, x.y + k * x.h / 2], r = (x: Spot, k: number): P => [x.x + x.w / 2 + 34, x.y + k * x.h / 2]; return [{ d: curve([l(s[0], -1), l(s[1], 0), l(s[2], 0), l(s[3], 1)]), k: 'way' }, { d: curve([r(s[0], -1), r(s[1], 0), r(s[2], 0), r(s[3], 1)]), k: 'way' }, { d: joined(s[4], s[0]), k: 'dash' }]; },
  },
  thesis: {
    h: 940, spots: exactly(9, [at(330, 780, 300, 120), at(650, 780, 300, 120), at(970, 780, 300, 120), at(330, 540, 260, 200), at(650, 540, 260, 200), at(970, 540, 260, 200), at(650, 290, 620, 120), at(1390, 420, 260, 150), at(1390, 640, 260, 150)]),
    ground: (s) => { const b = round(s.slice(0, 7)), top = s[6]; return [{ d: line([b.l - 30, s[3].y - s[3].h / 2 - 24], [top.x, top.y - top.h / 2 - 150], [b.r + 30, s[3].y - s[3].h / 2 - 24]), k: 'way' }, { d: line([b.l - 50, b.b + 20], [b.r + 50, b.b + 20]), k: 'way' }, { d: line([b.l, s[0].y - s[0].h / 2 - 20], [b.r, s[0].y - s[0].h / 2 - 20]), k: 'dash' }]; },
  },
  'literature-map': {
    h: 860, spots: (n) => (n >= 3 && n <= 5 ? ring(n, 800, 440, n > 3 ? 400 : 330, 220, -90, 240, 120) : null),
    ground: (s) => { const c = round(s); return s.map((x): Ground => ({ d: oval(x.x + (c.cx - x.x) * 0.12, x.y + (c.cy - x.y) * 0.12, 268, 200), k: 'way' })); },
  },
  'narrow-my-question': {
    h: 900, spots: exactly(5, [at(800, 120, 1120, 112), at(800, 285, 880, 112), at(800, 450, 640, 112), at(800, 620, 420, 124), at(800, 800, 320, 112)]),
    ground: (s) => { const l = s.slice(0, 4).map((x): P => [x.x - x.w / 2 - 30, x.y - x.h / 2 - 6]), r = s.slice(0, 4).map((x): P => [x.x + x.w / 2 + 30, x.y - x.h / 2 - 6]), e = s[3], y = e.y + e.h / 2 + 8; return [{ d: curve([...l, [e.x - 60, y]]), k: 'way' }, { d: curve([...r, [e.x + 60, y]]), k: 'way' }, ...arrow(e, s[4])]; },
  },
  'business-proposal': {
    h: 860, spots: exactly(7, [at(200, 700), at(470, 540), at(290, 300), at(620, 170), at(930, 330), at(1120, 570), at(1400, 400)]),
    ground: (s) => { const p = s.map(mid), e = s[6]; return [{ d: curve(p), k: 'way' }, { d: line([e.x + 70, e.y - e.h / 2 - 6], [e.x + 70, e.y - e.h / 2 - 130], [e.x + 150, e.y - e.h / 2 - 102], [e.x + 70, e.y - e.h / 2 - 74]), k: 'arrow' }]; },
  },
  grant: {
    h: 900, spots: exactly(6, spread(6, 180, 1420).map((x, i) => at(x, 770 - i * 120, 232, 112))),
    ground: (s) => { const p: P[] = []; s.forEach((x) => { p.push([x.x - x.w / 2 - 6, x.y + x.h / 2 + 10], [x.x + x.w / 2 + 6, x.y + x.h / 2 + 10]); }); const e = s[s.length - 1]; return [{ d: line(...p), k: 'way' }, { d: line([e.x + 60, e.y - e.h / 2 - 6], [e.x + 60, e.y - e.h / 2 - 96], [e.x + 128, e.y - e.h / 2 - 72], [e.x + 60, e.y - e.h / 2 - 48]), k: 'arrow' }]; },
  },
  'pitch-story': { h: 840, spots: exactly(5, [at(190, 660, 240), at(480, 520, 240), at(790, 330, 240), at(1100, 460, 240), at(1400, 200, 240)]), ground: (s) => [{ d: curve(s.map(mid)), k: 'way' }, ...arrow(s[3], s[4]).slice(1)] },
  'logic-model': { h: 480, spots: exactly(5, spread(5, 170, 1430).map((x) => at(x, 240, 236, 170))), ground: (s) => s.slice(1).flatMap((x, i) => arrow(s[i], x)) },
  'interview-notes': {
    h: 780, spots: (n) => (n >= 1 && n <= 6 ? Array.from({ length: n }, (_, i) => at(i % 2 ? 1120 : 480, 190 + Math.floor(i / 2) * 250 + (i % 2) * 110, 480, 180)) : null),
    ground: (s) => s.map((x, i): Ground => { const k = i % 2 ? 1 : -1, y = x.y + x.h / 2; return { d: line([x.x + k * (x.w / 2 - 90), y + 6], [x.x + k * (x.w / 2 - 20), y + 52], [x.x + k * (x.w / 2 - 34), y + 6]), k: 'way' }; }),
  },
  'memory-map': { h: 820, spots: (n) => (n >= 3 && n <= 9 ? spread(n, 210, 1390).map((x, i) => at(x, [230, 560, 330, 640, 200, 520, 360, 620, 240][i], n > 5 ? 200 : 250, 124)) : null), ground: (s) => [{ d: curve(s.map(mid)), k: 'dash' }, ...s.map((x): Ground => ({ d: oval(x.x, x.y - x.h / 2 - 18, 6, 6), k: 'fill' }))] },
  'image-bank': { h: 760, spots: (n) => (n >= 3 && n <= 9 ? Array.from({ length: n }, (_, i) => at(250 + (i % 4) * 366, 210 + Math.floor(i / 4) * 330 + (i % 2) * 34, 280, 230)) : null), ground: (s) => s.map((x): Ground => ({ d: oval(x.x, x.y - x.h / 2 - 4, 9, 9), k: 'fill' })) },
  'source-map': { h: 820, spots: (n) => (n >= 3 && n <= 6 ? ring(n, 800, 420, 500, 290, -90, 240, 124) : null), ground: (s) => { const b = round(s), c = at(b.cx, b.cy, 120, 120); return [{ d: oval(b.cx, b.cy, 62, 62), k: 'way' }, ...s.map((x): Ground => ({ d: line(edge(x, [b.cx, b.cy]), edge({ ...c, w: 130, h: 130 }, mid(x), 2)), k: 'way' }))]; }, words: (s) => { const b = round(s); return [{ t: 'shapeStory', x: b.cx, y: b.cy + 8 }]; } },
  'fact-check-ledger': { h: 840, spots: (n) => (n >= 3 && n <= 8 ? Array.from({ length: n }, (_, i) => at(720, 120 + i * (n > 5 ? 100 : 150), 1040, n > 5 ? 84 : 118)) : null), ground: (s) => s.flatMap((x): Ground[] => { const l = x.x + x.w / 2 + 60; return [{ d: `${line([l, x.y - 24], [l + 48, x.y - 24], [l + 48, x.y + 24], [l, x.y + 24])}Z`, k: 'way' }, { d: line([x.x - x.w / 2, x.y + x.h / 2 + 12], [l + 48, x.y + x.h / 2 + 12]), k: 'dash' }]; }) },
  'feature-story': {
    h: 960, spots: exactly(10, [at(800, 310, 760, 112), at(330, 130, 420, 112), at(800, 130, 420, 112), at(1270, 130, 420, 112), at(500, 490, 280, 120), at(500, 640, 280, 120), at(1100, 490, 280, 120), at(1100, 640, 280, 120), at(620, 830, 320, 112), at(980, 830, 320, 112)]),
    ground: (s) => { const b = round(s); return [{ d: `${line([b.l - 30, b.t - 24], [b.r + 30, b.t - 24], [b.cx, b.b + 120])}Z`, k: 'soft' }, ...s.slice(1, 4).map((x): Ground => ({ d: joined(x, s[0]), k: 'way' })), { d: joined(s[0], s[4]), k: 'way' }, { d: joined(s[0], s[6]), k: 'way' }, { d: joined(s[5], s[8]), k: 'way' }, { d: joined(s[7], s[9]), k: 'way' }]; },
  },
  'comparable-books': { h: 700, spots: (n) => (n >= 3 && n <= 6 ? spread(n, 800 - 130 * (n - 1) - 40, 800 + 130 * (n - 1) + 40).map((x) => at(x, 300, 210, 340)) : null), ground: (s) => { const b = round(s); return [{ d: line([b.l - 120, b.b + 10], [b.r + 120, b.b + 10]), k: 'way' }, { d: line([b.l - 120, b.b + 34], [b.r + 120, b.b + 34]), k: 'way' }, { d: line([b.l - 20, b.b + 10], [b.l - 20, b.t + 20], [b.l - 60, b.t + 30], [b.l - 60, b.b + 10]), k: 'soft' }, { d: line([b.r + 20, b.b + 10], [b.r + 20, b.t + 50], [b.r + 64, b.t + 40], [b.r + 64, b.b + 10]), k: 'soft' }]; } },
  'stakeholder-map': { h: 860, spots: (n) => (n >= 3 && n <= 6 ? ring(n, 800, 430, 430, 250, -140, 230, 118) : null), ground: (s) => { const b = round(s); return [150, 300, 450].map((r): Ground => ({ d: oval(b.cx, b.cy, r * 1.35, r * 0.82), k: r === 450 ? 'way' : 'soft' })); }, words: (s) => { const b = round(s); return [{ t: 'shapeDecides', x: b.cx, y: b.cy + 8 }]; } },
};

/** Where a preset's notes stand, or null where it has no shape for that many (it is then dealt as it always was). */
export function shapeOf(id: string, n: number): Shape | null { const r = RECIPES[id], spots = r?.spots(n); return r && spots ? { h: r.h, spots } : null; }
/** What is drawn under them, from where they stand NOW. */
export function groundOf(id: string, spots: Spot[]): { lines: Ground[]; words: GroundWord[] } | null { const r = RECIPES[id]; return r && r.spots(spots.length) ? { lines: r.ground(spots), words: r.words?.(spots) ?? [] } : null; }
/** How many notes a preset's small picture shows where its first question decides the number. */
export const SHAPED: readonly string[] = Object.keys(RECIPES);
