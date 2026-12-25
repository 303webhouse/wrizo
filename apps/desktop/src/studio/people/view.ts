// SILHOUETTES: WHAT THE TRAY DRAWS, AS PURE FUNCTIONS (INK, Dec 23, 11:30 pm). The screen (PeopleTray.tsx) is only these and the reducer (tray.ts); the checks run them without a browser.
// One sheet of paper: each person on her own width, one gap, one ground line, one scale (setLine); the pointed and the pressed stand on a bar; a part's small picture is the same person cut to that part.
import { partSvg, roomBox, setLine, svg } from './draw';
import type { Open } from './tray';
import { blackOf } from './colours';
import type { Kind, Person } from './throw';
import type { Ink } from './types';
import type { DeskTermId } from '../../store/lexicon/terms';

export const GROUND = 690, HIGH = 720, EDGE = 4, GAP = 24, HEADPAD = 10;
const r1 = (n: number): number => Math.round(n * 10) / 10;
export const KIND_WORD: Record<Kind, DeskTermId> = { face: 'diceSilFace', hair: 'diceSilHair', beard: 'diceSilBeard', hat: 'diceSilHat', build: 'diceSilBuild', clothes: 'diceSilClothes', item: 'diceSilItem' };
/** the thirteen worlds, in the order of the letters, each with its word */
export const WORLD_WORD: Record<string, DeskTermId> = { f: 'diceWorldF', a: 'diceWorldA', m: 'diceWorldM', h: 'diceWorldH', w: 'diceWorldW', n: 'diceWorldN', g: 'diceWorldG', p: 'diceWorldP', c: 'diceWorldC', r: 'diceWorldR', k: 'diceWorldK', t: 'diceWorldT', s: 'diceWorldS' };

/** the seven small pictures of the person she has, far to near, so a person comes in once (the Wrizors; Fable, Dec 24): Body, Clothes, Face, Hair, Beard, Hat, In Hand (a part she does not have is an empty picture with a short dash, and can be locked empty) */
export const PARTS: ReadonlyArray<Kind> = ['build', 'clothes', 'face', 'hair', 'beard', 'hat', 'item'];

/** SHOW THE PART, NOT THE PERSON: the choices of these are cut as close as what changes; a build, clothes, their colors and what she holds stay whole */
export type Close = 'head' | 'neck' | 'shoulders';
export const CLOSE: Partial<Record<Open, Close>> = { face: 'head', beard: 'head', skin: 'head', hair: 'neck', tint: 'neck', hat: 'shoulders' };
/** what is measured for each cut, and how far under the chin it goes (in heights of the face) */
const CUT: Record<Close, { parts: ReadonlyArray<string>; under: number }> = { head: { parts: ['face', 'beard'], under: 0 }, neck: { parts: ['face', 'hair', 'beard'], under: .25 }, shoulders: { parts: ['face', 'hat'], under: .55 } };
/** one square for all the choices, so they stand at one scale and only the part differs */
export function closeBox(people: Person[], close: Close): string {
  const cut = CUT[close], f = [1e9, 1e9, -1e9, -1e9], o = [1e9, 1e9, -1e9, -1e9];
  const add = (to: number[], [l, t, r, b]: number[]) => { if (l > r) return; to[0] = Math.min(to[0], l); to[1] = Math.min(to[1], t); to[2] = Math.max(to[2], r); to[3] = Math.max(to[3], b); };
  for (const p of people) { add(f, roomBox(p, undefined, (i) => i.part === 'face')); add(o, roomBox(p, undefined, (i) => cut.parts.includes(i.part ?? ''))); }
  const bottom = cut.under ? f[3] + (f[3] - f[1]) * cut.under : o[3], side = Math.max(o[2] - o[0], bottom - o[1]) + 2 * HEADPAD;
  return `${r1((o[0] + o[2]) / 2 - side / 2)} ${r1(o[1] - HEADPAD)} ${r1(side)} ${r1(side)}`;
}
/** two rows of squares (one when there are few): never taller than the sheet, 104 at most, and narrower than 40 only to keep both rows in sight */
export interface Grid { cols: number; rows: number; cell: number; gap: number; width: number; height: number }
export function gridOf(n: number, w = 0, h = 0, gap = 8, most = 104, least = 40): Grid {
  const rows = n > 8 ? 2 : 1, cols = Math.max(1, Math.ceil(n / rows));
  const high = h ? Math.floor((h - (rows - 1) * gap) / rows) : most, wide = w ? Math.floor((w - (cols - 1) * gap) / cols) : most;
  const cell = Math.max(1, Math.min(most, high, Math.max(least, wide)));
  return { cols, rows, cell, gap, width: cols * cell + (cols - 1) * gap, height: rows * cell + (rows - 1) * gap };
}
export const cellAt = (g: Grid, i: number): [number, number] => [(i % g.cols) * (g.cell + g.gap), Math.floor(i / g.cols) * (g.cell + g.gap)];
/** the choices cut close: a square each, with the bar at its foot and a thin line at the left of the first of the rest. The clear square on top is what is pressed (and what a check finds) */
export function gridInner(people: Person[], box: string, g: Grid, chosen: number | null, pointed: number | null, split = -1): string {
  return people.map((p, i) => {
    const [x, y] = cellAt(g, i);
    const bar = (cls: string, h: number) => `<rect class="${cls}" x="${x}" y="${y + g.cell - h}" width="${g.cell}" height="${h}"/>`;
    return `<svg x="${x}" y="${y}" width="${g.cell}" height="${g.cell}" viewBox="${box}" overflow="hidden">${svg(p, `p${i}`)}</svg>`
      + (i === split && split > 0 ? `<line class="wz-ppl-split" x1="${x - g.gap / 2}" x2="${x - g.gap / 2}" y1="${y}" y2="${y + g.cell}"/>` : '')
      + (i === pointed && pointed !== chosen ? bar('wz-ppl-point', 3) : '') + (i === chosen ? bar('wz-ppl-bar', 5) : '')
      + `<rect data-person="${i}" x="${x}" y="${y}" width="${g.cell}" height="${g.cell}" fill="transparent"/>`;
  }).join('');
}
/** THE TWELVE USE THE STRIP: the gap that spreads the line across a sheet `w` by `h` (never closer than the line's own, never scattered) */
export function spreadGap(people: Person[], w = 0, h = 0): number {
  if (!w || !h || people.length < 2) return GAP;
  return Math.max(GAP, Math.min(260, (w * HIGH / h - 2 * EDGE - setLine(people, 0).width) / (people.length - 1)));
}

/** the box of the sheet and each person's place in it (canvas units): the svg is `width` wide and HIGH high, EDGE of ink to spare at each side */
export function sheetOf(people: Person[], gap = GAP): { x: number[]; from: number[]; to: number[]; width: number; box: string } {
  const L = setLine(people, gap);
  return { ...L, box: `${-EDGE} 0 ${L.width + 2 * EDGE} ${HIGH}` };
}
/** who is under a point (canvas x): the nearest, with no dead ground between two people (the gap goes half to each) */
export function hit(from: number[], to: number[], x: number): number | null {
  if (!from.length) return null;
  for (let i = 0; i < from.length - 1; i++) if (x < (to[i] + from[i + 1]) / 2) return i;
  return from.length - 1;
}
/** the sheet's own svg content: the people, the ground line, the bar under the pressed one and a quiet one under the pointed */
export function sheetInner(people: Person[], at: ReturnType<typeof sheetOf>, chosen: number | null, pointed: number | null, split = -1): string {
  const bar = (i: number | null, cls: string, h: number) => (i === null || i >= people.length ? '' : `<rect class="${cls}" x="${at.from[i]}" y="${GROUND + 8}" width="${Math.max(0, at.to[i] - at.from[i])}" height="${h}"/>`);
  const cut = split > 0 && split < people.length ? `<line class="wz-ppl-split" x1="${r1((at.to[split - 1] + at.from[split]) / 2)}" x2="${r1((at.to[split - 1] + at.from[split]) / 2)}" y1="40" y2="${GROUND}"/>` : '';      // where the worlds she pressed end and the rest begin
  return `<line class="wz-ppl-ground" x1="${-EDGE}" x2="${at.width + EDGE}" y1="${GROUND}" y2="${GROUND}"/>${cut}`
    + people.map((p, i) => `<g data-person="${i}" transform="translate(${at.x[i]} 0)">${svg(p, `p${i}`)}</g>`).join('')
    + (pointed !== chosen ? bar(pointed, 'wz-ppl-point', 4) : '') + bar(chosen, 'wz-ppl-bar', 8);
}

/** a part's small picture: the person cut to that part. A head, hair, beard or hat: the head and shoulders. A build, clothes or item: the whole person */
export function cropOf(p: Person, kind: Kind): string {
  if (kind === 'build' || kind === 'clothes' || kind === 'item') { const [l, top, r, bottom] = roomBox(p); return `${l - EDGE} ${top - EDGE} ${r - l + 2 * EDGE} ${bottom - top + 2 * EDGE}`; }
  // the four of the head: a square round the head's own place (her face, hair, beard and hat), not the top of her body
  const head = (i: Ink) => i.part === 'face' || i.part === 'hair' || i.part === 'beard' || i.part === 'hat';
  const [l, top, r, bottom] = roomBox(p, undefined, head), side = Math.max(r - l, bottom - top) + 2 * HEADPAD, cx = (l + r) / 2, cy = (top + bottom) / 2;
  return `${r1(cx - side / 2)} ${r1(cy - side / 2)} ${r1(side)} ${r1(side)}`;
}
/** one small picture of a part: her whole in one flat pale grey and that part alone in its own colour (black while she is in black; her build is always black) */
export function thumbSvg(p: Person, kind: Kind, idBase: string): string {
  if (kind === 'build') p = blackOf(p);   // her build is a plain dark shape, in colour too: never a bare figure in the colour of skin, and some builds are children (Fable, Dec 24)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${cropOf(p, kind)}" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">${partSvg(p, kind, idBase)}</svg>`;
}
