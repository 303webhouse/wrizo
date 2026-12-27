// THE CAST, TOGETHER (INK; Fable, Dec 27, 2:43 am): everybody kept on a Board, standing in one row on one floor, in that cast's look, each with their name under their feet; on paper or on clear ground.
// A picture she makes at her press and takes away: nothing is saved but the file she asks for. The row is the trial page's (cast\page: one scale for everybody, so a child is small; nobody's stance is kept,
// so they stand at ease). Asked for only when she picks its card (reorg/ExportBoard.tsx): the drawing is the kit's, and large.
import { INNER, type Hand, type Who } from '../../people/core';
import { drawFigure, figurePlaces } from '../../people/figure';
import { ensureFaceLoaded } from '../../store/fontRoster';
import { atEase } from './walk';
import { readyFor } from './kitPieces';
export { readyFor };

export interface Standing { who: Who; name: string }
export interface PictureAsk { hand: Hand; names: boolean; paper: boolean; /** the words' face */ font: string }

// in the kit's own units: a grown person of middle height is 700 tall
const GAP = 34, SIDE = 56, TOP = 44, UNDER = 30, SLOT_LEAST = 200, NAME = 34, LINE = 42;
const PAPER = '#f5f1e8', INK = '#26221d';
/** as large as it may be: a grown person about 1400 px, no side over 8000, and no more px than a browser will hold */
const MOST_K = 2, MOST_SIDE = 8000, MOST_AREA = 4e7;

/** a name on one line, or on two where it is wider than its place: split where the longer line is shortest */
export function linesOf(wideOf: (words: string) => number, name: string, room: number): string[] {
  let best = [name], long = wideOf(name);
  if (long <= room) return best;
  const words = name.split(/\s+/);
  for (let i = 1; i < words.length; i++) {
    const two = [words.slice(0, i).join(' '), words.slice(i).join(' ')], w = Math.max(...two.map(wideOf));
    if (w < long) { long = w; best = two; }
  }
  return best;
}

/** where everybody stands, in the kit's units: one row on one floor, each in a place as wide as their own drawing; `feet` = where each stands across it, `rooms` = how wide their name may be */
export function castLayout(people: readonly Standing[], hand: Hand, names: boolean) {
  const places = people.map((p) => figurePlaces(atEase(p.who), { x: 0, y: 0, k: 1, hand }).whole);   // [left, top, width, height] around their feet
  const slots = places.map((b) => Math.max(SLOT_LEAST, b[2]));
  const wide = SIDE * 2 + slots.reduce((a, s) => a + s, 0) + GAP * Math.max(0, people.length - 1);
  const floor = TOP + Math.max(...places.map((b) => -b[1]));
  const named = names && people.some((p) => p.name);
  const tall = floor + UNDER + (named ? LINE * 2 + 10 : 20);
  let left = SIDE;
  const feet: number[] = [], rooms: number[] = [];
  slots.forEach((slot, i) => {
    const b = places[i]!, at = left + slot / 2 - (b[0] + b[2] / 2);
    feet.push(at);
    rooms.push(2 * Math.max(60, Math.min(at - (left - GAP / 2), left + slot + GAP / 2 - at)));   // never into the next one's place
    left += slot + GAP;
  });
  return { wide, tall, floor, named, feet, rooms };
}
/** the picture's measures, for a drawing of the same row made another way */
export const ROW = { under: UNDER, name: NAME, line: LINE, paper: PAPER, ink: INK };

export function castPicture(people: readonly Standing[], ask: PictureAsk): HTMLCanvasElement {
  const { wide, tall, floor, named, feet, rooms } = castLayout(people, ask.hand, ask.names);
  const k = Math.min(MOST_K, MOST_SIDE / wide, MOST_SIDE / tall, Math.sqrt(MOST_AREA / (wide * tall)));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(wide * k);
  canvas.height = Math.round(tall * k);
  const c = canvas.getContext('2d')!;
  if (ask.paper) {
    // a linocut stands on a colored paper of its own, the names on a plain foot under it
    const its = ask.hand === 'novel' ? null : INNER.handOf(ask.hand), paper = its?.paper?.(people[0]!.who, { light: 'day', key: `row-${people.length}` });
    c.fillStyle = PAPER;
    c.fillRect(0, 0, canvas.width, canvas.height);
    if (paper) its!.paintGround?.(c, 0, 0, canvas.width, named ? Math.round((floor + UNDER - 8) * k) : canvas.height, paper);
  }
  people.forEach((p, i) => {
    const at = feet[i]!;
    drawFigure(c, atEase(p.who), { x: at * k, y: floor * k, k, light: 'day', hand: ask.hand });
    if (!named || !p.name) return;
    // under their feet
    const room = rooms[i]! * k, wideOf = (words: string) => c.measureText(words).width;
    let size = NAME * k;
    c.font = `600 ${size}px ${ask.font}`;
    const lines = linesOf(wideOf, p.name, room), longest = Math.max(...lines.map(wideOf));
    if (longest > room) { size *= room / longest; c.font = `600 ${size}px ${ask.font}`; }
    c.fillStyle = INK;
    c.textAlign = 'center';
    c.textBaseline = 'top';
    lines.forEach((l, n) => c.fillText(l, at * k, (floor + UNDER + n * LINE) * k));
  });
  return canvas;
}

/** the file's names are in one face the app carries (Fable, Dec 27, 3:02 am), so that the picture is the same on every computer; on screen they are in the look's own */
export const fileFace = async (): Promise<string> => {
  await ensureFaceLoaded('Source Sans 3');
  await document.fonts.load('600 34px "Source Sans 3 Variable"').catch(() => []);
  return '"Source Sans 3 Variable", "Source Sans 3", sans-serif';
};
/** the picture's file */
export const pngOf = (canvas: HTMLCanvasElement): Promise<Uint8Array<ArrayBuffer>> => new Promise((done, fail) => canvas.toBlob((b) => (b ? void b.arrayBuffer().then((a) => done(new Uint8Array(a)), fail) : fail(new Error('no picture'))), 'image/png'));
