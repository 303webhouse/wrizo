// A BOARD PLAYS (PRESETS-B; Fable, Dec 24, 7:00 pm, animatic-brief-dec24.md): her Sheets in the order she laid them, how long each stands and what the camera does, all read from her own note under it, and
// what lies over a Sheet on the Board. Pure: nothing is drawn and nothing is saved here. The screen and the video are components/animatic.
import type { Box, SheetShape } from '../types';
import { bareWords } from './boardSheets';
import { liveBoxes } from './boxTombstones';
import { sheetOf } from './inkSheet';
import { wordCount } from './wordCount';

export type Move = 'push' | 'pull' | 'left' | 'right' | 'up' | 'down' | 'hold';
export type Comes = 'dissolve' | 'fade';
export interface Read { /** her note without the time and the camera words */ note: string; /** the time she wrote, if she wrote one */ seconds: number | null; move: Move | null; comes: Comes | null }
export interface Frame { sheet: Box; shape: SheetShape; note: string; seconds: number; move: Move | null; comes: Comes | null; /** her pictures and text Cards that lie over it, lowest first */ over: Box[] }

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
const drawn = (s: Box): boolean => (s.strokes ?? []).some((k) => !k.eraser);

/** The frames she sees, in order. A Sheet with nothing drawn on it, nothing over it and an empty note is passed over. */
export function framesOf(boxes: Box[], rightToLeft = false): Frame[] {
  const sheets = orderOf(boxes, rightToLeft);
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
  const out: Frame[] = [];
  for (const sheet of sheets) {
    const words = (typed.get(sheet.id) ?? []).sort((a, b) => a.y - b.y || a.x - b.x).map((b) => b.text!.trim()).join('\n');
    const lying = (over.get(sheet.id) ?? []).sort((a, b) => a.z - b.z);
    if (!words && !lying.length && !drawn(sheet)) continue;
    const read = readNote(words);
    out.push({ sheet, shape: sheetOf(sheet)!, note: read.note, seconds: secondsFor(read.note, read.seconds), move: read.move, comes: read.comes, over: lying });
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
