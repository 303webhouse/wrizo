// A BOARD PLAYS (PRESETS-B; Fable, Dec 24, 7:00 pm, animatic-brief-dec24.md): her Sheets in the order she laid them, how long each stands and what the camera does, all read from her own note under it, and
// what lies over a Sheet on the Board. Pure: nothing is drawn and nothing is saved here. The screen and the video are components/animatic.
import type { Box, SheetShape } from '../types';
import { bareWords } from './boardSheets';
import { shapeOf } from './ink';
import { readingOrder } from './inkFrame';
import { liveBoxes } from './boxTombstones';
import { sheetOf } from './inkSheet';
import { wordCount } from './wordCount';

export type Move = 'push' | 'pull' | 'left' | 'right' | 'up' | 'down' | 'hold';
export type Comes = 'dissolve' | 'fade';
export interface Read { /** her note without the time and the camera words */ note: string; /** the time she wrote, if she wrote one */ seconds: number | null; move: Move | null; comes: Comes | null }
export interface Frame { sheet: Box; shape: SheetShape; note: string; seconds: number; /** she wrote the time herself */ written: boolean; move: Move | null; comes: Comes | null; /** her pictures and text Cards that lie over it, lowest first */ over: Box[] }

// ---- the order: as she laid them ----
/** Row by row from the top, each row from the left (from the right for manga). Two Sheets are in one row when their tops differ by less than half the smaller one's height. */
export function orderOf(boxes: Box[], rightToLeft = false): Box[] {
  const down = liveBoxes(boxes).filter((b) => sheetOf(b)).sort((a, b) => a.y - b.y || a.x - b.x);
  const rows: Box[][] = [];
  let last: Box | null = null;
  for (const s of down) {
    if (last && s.y - last.y < 0.5 * Math.min(s.h, last.h)) rows[rows.length - 1]!.push(s);
    else rows.push([s]);
    last = s;
  }
  return rows.flatMap((r) => r.sort((a, b) => (rightToLeft ? b.x - a.x : a.x - b.x)));
}

// ---- her note ----
// a time she wrote: 4s, 4 sec, 4 seconds or 0:04 (never a clock time: "3:00 a.m.")
const TIME = String.raw`(?:(\d{1,3}(?:\.\d+)?)(\s?)(seconds?|secs?|s)(?![\p{L}\p{N}])|(\d):([0-5]\d)(?![\d:])(?!\s?[ap]\.?m(?!\p{L})))`;
const AT_START = new RegExp(String.raw`^(\s*)[(\[]?${TIME}[)\]]?(?=$|[\s.,:;!–—-])`, 'iu');
const AT_END = new RegExp(String.raw`(^|[\s(\[–—])${TIME}[)\]]?[.!]?\s*$`, 'iu');
const ALONE = new RegExp(String.raw`^\s*[(\[]?${TIME}[)\]]?\.?\s*$`, 'iu');
const EDGE_LEFT = /^[\s.,:;!–—-]+/u, EDGE_RIGHT = /[\s,:;(\[–—-]+$/u;

/** The seconds a match says, or null where it is a decade or an age ("the 80s", "in her 30s"), or nothing at all. `before` is the line up to the number. */
function secondsOf(m: RegExpMatchArray, from: number, before: string): number | null {
  const [num, gap, unit, min, sec] = [m[from], m[from + 1], m[from + 2], m[from + 3], m[from + 4]];
  if (min !== undefined) { const n = Number(min) * 60 + Number(sec); return n > 0 ? n : null; }
  const n = Number(num);
  if (!(n > 0)) return null;
  if (!gap && unit!.toLowerCase() === 's' && n % 10 === 0 && (n >= 60 || /(?:\b(?:the|her|his|their|its|my|your|our|mid|early|late)[\s-]*)$/iu.test(before))) return null;
  return n;
}

/** Her time taken out of her lines: at either end of the first, or a line of its own. */
function takeTime(lines: string[]): number | null {
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    const alone = ALONE.exec(line);
    if (alone) { const n = secondsOf(alone, 1, ''); if (n !== null) { lines.splice(i, 1); return n; } continue; }
    if (i > 0) continue;
    const head = AT_START.exec(line);
    if (head) { const n = secondsOf(head, 2, ''); if (n !== null) { lines[i] = line.slice(head[0].length).replace(EDGE_LEFT, ''); return n; } }
    const tail = AT_END.exec(line);
    if (tail) {
      const at = tail.index + tail[1]!.length, n = secondsOf(tail, 2, line.slice(0, at));
      if (n !== null) { lines[i] = line.slice(0, at).replace(EDGE_RIGHT, ''); return n; }
    }
  }
  return null;
}

// the camera words, at the start of a line. A single word (Hold, Dissolve, Fade) is one only where the line ends or a mark follows it: "Hold the door open" is her sentence
const ALONE_WORD = String.raw`(?=\s*(?:$|[.,:;!(–—-]))`, WHOLE = String.raw`(?![\p{L}\p{N}])`;
const word = (w: string, tail: string): RegExp => new RegExp(String.raw`^\s*(?:${w})${tail}`, 'iu');
const MOVES: ReadonlyArray<readonly [RegExp, Move]> = [
  [word('push\\s+in|zoom\\s+in', WHOLE), 'push'], [word('pull\\s+out|zoom\\s+out', WHOLE), 'pull'], [word('pan\\s+left', WHOLE), 'left'], [word('pan\\s+right', WHOLE), 'right'],
  [word('tilt\\s+up', WHOLE), 'up'], [word('tilt\\s+down', WHOLE), 'down'], [word('hold', ALONE_WORD), 'hold'],
];
const COMES: ReadonlyArray<readonly [RegExp, Comes]> = [[word('dissolve', ALONE_WORD), 'dissolve'], [word('fade\\s+in|fade', ALONE_WORD), 'fade']];

/** What her note says of time and camera, and the note without those words. Her marks (bold, italic) are read and never shown. */
export function readNote(words: string): Read {
  const lines = (bareWords([words])[0] ?? '').split('\n');
  const seconds = takeTime(lines);
  let move: Move | null = null, comes: Comes | null = null;
  const note: string[] = [];
  for (const line of lines) {
    let rest = line, took = false;
    for (;;) {
      const m = move ? undefined : MOVES.find(([r]) => r.test(rest));
      const c = m || comes ? undefined : COMES.find(([r]) => r.test(rest));
      const hit = m ?? c;
      if (!hit) break;
      if (m) move = m[1]; else comes = c![1];
      rest = rest.replace(hit[0], '').replace(EDGE_LEFT, '');
      took = true;
    }
    if (!(took && !rest.trim())) note.push(rest);
  }
  return { note: note.join('\n').trim(), seconds, move, comes };
}

/** Two seconds, and her words at three a second on top, never more than twelve; a time she wrote wins. */
export const secondsFor = (note: string, written: number | null): number => written ?? Math.min(12, 2 + wordCount(note) / 3);

// ---- what lies on a Sheet ----
const shared = (a: Box, b: Box): number => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
export const drawnOn = (s: Box): boolean => (s.strokes ?? []).some((k) => !k.eraser);

/** For these Sheets: the Cards that lie over each (most of the Card's area on it), lowest first, and the typed Cards that are its note. */
export function lyingOn(boxes: Box[], sheets: readonly Box[]): { over: Map<string, Box[]>; typed: Map<string, Box[]> } {
  const over = new Map<string, Box[]>(), typed = new Map<string, Box[]>();
  const put = (map: Map<string, Box[]>, id: string, b: Box) => { const had = map.get(id); if (had) had.push(b); else map.set(id, [b]); };
  for (const card of liveBoxes(boxes)) {
    if (card.kind !== 'text' || (!card.file && !card.text?.trim())) continue;
    // most of the Card's area is on one Sheet: it is drawn there, in its place
    let on: Box | null = null, most = 0.5 * card.w * card.h;
    for (const s of sheets) { const a = shared(card, s); if (a > most) { on = s; most = a; } }
    if (on) { put(over, on.id, card); continue; }
    // else a typed Card grouped with a Sheet is its note (a picture's caption never is); grouped with several, the nearest above it
    if (card.file || !card.groupId) continue;
    const mine = sheets.filter((s) => s.groupId === card.groupId);
    if (!mine.length) continue;
    const far = (s: Box): number => Math.hypot(s.x + s.w / 2 - (card.x + card.w / 2), s.y + s.h - card.y);
    put(typed, mine.reduce((a, b) => (far(b) < far(a) ? b : a)).id, card);
  }
  for (const list of over.values()) list.sort((a, b) => a.z - b.z);
  return { over, typed };
}

/** The frames she sees, in order. A Sheet with nothing drawn on it, nothing over it and an empty note is passed over. */
export function framesOf(boxes: Box[], rightToLeft = false): Frame[] {
  const sheets = orderOf(boxes, rightToLeft);
  const { over, typed } = lyingOn(boxes, sheets);
  const out: Frame[] = [];
  for (const sheet of sheets) {
    const words = (typed.get(sheet.id) ?? []).sort((a, b) => a.y - b.y || a.x - b.x).map((b) => b.text!.trim()).join('\n');
    const lying = over.get(sheet.id) ?? [];
    if (!words && !lying.length && !drawnOn(sheet)) continue;
    const read = readNote(words);
    out.push({ sheet, shape: sheetOf(sheet)!, note: read.note, seconds: secondsFor(read.note, read.seconds), written: read.seconds !== null, move: read.move, comes: read.comes, over: lying });
  }
  return out;
}

/** Where Play begins: at the selected Sheet (or the next one shown, where that one is passed over), else at the first. */
export function startAt(frames: readonly Frame[], boxes: Box[], selectedId: string | null, rightToLeft = false): number {
  const order = orderOf(boxes, rightToLeft).map((b) => b.id);
  const from = selectedId ? order.indexOf(selectedId) : -1;
  if (from < 0) return 0;
  const i = frames.findIndex((f) => order.indexOf(f.sheet.id) >= from);
  return i < 0 ? 0 : i;
}

// ---- panel by panel (Fable, Dec 24, 7:36 pm): on a comic page the camera goes from panel to panel ----
/** A stretch of a Sheet, in the Sheet's own widths. */
export interface Rect { x: number; y: number; w: number; h: number }
const SMALLEST = 0.12;   // a mark smaller than this, either way, is no panel
const inside = (a: Rect, b: Rect): number => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

/** Every frame or rectangle of hers that could be a panel: none too small, none inside another. */
export function panelRects(sheet: Box): Rect[] {
  const rects = (sheet.strokes ?? []).flatMap((k) => {
    const s = k.eraser ? null : shapeOf(k);
    return s && (s.kind === 'frame' || s.kind === 'box') ? [{ x: Math.min(s.a.x, s.b.x), y: Math.min(s.a.y, s.b.y), w: Math.abs(s.b.x - s.a.x), h: Math.abs(s.b.y - s.a.y) }] : [];
  }).filter((r) => r.w >= SMALLEST && r.h >= SMALLEST);
  const kept: Rect[] = [];
  for (const r of rects.sort((a, b) => b.w * b.h - a.w * a.h)) if (!kept.some((k) => inside(r, k) > 0.8 * r.w * r.h)) kept.push(r);
  return kept;
}

/** The panels she drew on a page or a spread Sheet, in the order they are read: her frames (drawn or cut) and rectangles. What stands inside one is part of its picture; fewer than two and the page stands whole. */
export function panelsOf(frame: Pick<Frame, 'sheet' | 'shape'>, rightToLeft = false): Rect[] {
  if (frame.shape === 'frame') return [];
  const kept = panelRects(frame.sheet);
  if (kept.length < 2) return [];
  // the order her frames are numbered in (store/inkFrame.ts): tiers from the top, within a tier from the left; for manga the page is read in a mirror
  const read = readingOrder(kept.map((r) => ({ points: [], shape: { kind: 'frame' as const, a: { x: rightToLeft ? 1 - r.x - r.w : r.x, y: r.y }, b: { x: rightToLeft ? 1 - r.x : r.x + r.w, y: r.y + r.h } } })));
  return read.map((i) => kept[i]!);
}

/** The words lettered inside this stretch of the page: her balloons and captions, and the Cards laid there. */
function letteredIn(frame: Frame, r: Rect): number {
  const holds = (x: number, y: number) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  const letters = (frame.sheet.strokes ?? []).flatMap((k) => (k.letter && !k.eraser && holds((k.letter.a.x + k.letter.b.x) / 2, (k.letter.a.y + k.letter.b.y) / 2) ? [k.letter.text] : []));
  const cards = frame.over.flatMap((b) => (b.text && holds((b.x + b.w / 2 - frame.sheet.x) / frame.sheet.w, (b.y + b.h / 2 - frame.sheet.y) / frame.sheet.w) ? [bareWords([b.text])[0] ?? ''] : []));
  return wordCount([...letters, ...cards].join('\n'));
}

/** One thing the camera holds on: a whole frame (`view` null), or one of its panels. */
export interface Shot { /** the frame it is of */ f: number; view: Rect | null; seconds: number; move: Move | null; comes: Comes | null }

/** What is shown, in order. A page with panels is seen whole for a second, then each panel fills the screen for as long as its lettering takes to read, two seconds at least and twelve at the most;
 *  a time she wrote on the page is the page's whole time, shared the same way. */
export function shotsOf(frames: readonly Frame[], opts: { panels: boolean; rightToLeft?: boolean }): Shot[] {
  return frames.flatMap((frame, f): Shot[] => {
    const panels = opts.panels ? panelsOf(frame, opts.rightToLeft) : [];
    const { move, comes } = frame;
    if (!panels.length) return [{ f, view: null, seconds: frame.seconds, move, comes }];
    let times = panels.map((r) => Math.min(12, Math.max(2, letteredIn(frame, r) / 3))), whole = 1;
    if (frame.written) {
      whole = Math.min(1, frame.seconds / (panels.length + 1));
      const sum = times.reduce((a, b) => a + b, 0);
      times = times.map((t) => (t / sum) * (frame.seconds - whole));
    }
    // the walk from panel to panel is the camera's move on such a page: her Push or Pan rests
    return [{ f, view: null, seconds: whole, move: null, comes }, ...panels.map((view, i) => ({ f, view, seconds: times[i]!, move: null, comes: null }))];
  });
}

// ---- the clock ----
export interface Plan { starts: number[]; total: number }
export function planOf(frames: readonly { seconds: number }[]): Plan {
  const starts: number[] = [];
  let total = 0;
  for (const f of frames) { starts.push(total); total += f.seconds; }
  return { starts, total };
}
/** The frame standing at `t` seconds, how long it has stood, and how far through its time (0 to 1). */
export function frameAt(plan: Plan, t: number): { i: number; into: number; p: number } {
  let i = 0;
  while (i + 1 < plan.starts.length && t >= plan.starts[i + 1]!) i++;
  const long = (plan.starts[i + 1] ?? plan.total) - (plan.starts[i] ?? 0);
  const into = Math.max(0, Math.min(long, t - (plan.starts[i] ?? 0)));
  return { i, into, p: long > 0 ? into / long : 1 };
}
export const clock = (seconds: number): string => { const s = Math.max(0, Math.floor(seconds)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

// ---- the camera ----
const eased = (p: number): number => { const q = Math.max(0, Math.min(1, p)); return q * q * (3 - 2 * q); };
/** The frame's size and drift at `p` of its time: a tenth over the whole, eased at both ends. `dx` and `dy` are shares of the frame's own width and height. */
export function motionAt(move: Move | null, p: number): { scale: number; dx: number; dy: number } {
  const e = eased(p), drift = 0.05 - 0.1 * e;   // from half a tenth on one side to half a tenth on the other
  return {
    scale: move === 'push' ? 1 + 0.1 * e : move === 'pull' ? 1 - 0.1 * e : 1,
    dx: move === 'left' ? drift : move === 'right' ? -drift : 0,
    dy: move === 'up' ? drift : move === 'down' ? -drift : 0,
  };
}
