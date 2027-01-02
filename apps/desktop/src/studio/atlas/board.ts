// A BOARD TO THE NEW MAP AND BACK (MAPS; Fable, Dec 30, 2026; map/README.md, part 1). Pure: her Board's boxes and strokes in; the land, the lines and the things the stage stands on it out; and each act of hers as
// boxes and strokes in, boxes and strokes out, with its own Undo. Nothing new is kept about her: a place is her Place Card and its sign is its Size line; a river, a road or a border is her pen's marked line; a name
// is a name along a line; her handwriting is her pen's stroke; a text box is a plain Card of hers, or a Card with her drawing in it. Only the land is kept finer (`fine`, beside `held`).
// The Board's places are shares of its FIRST PLOT's WIDTH from that plot's top left (land she adds to the west or the north lies under nought, to the east past one); the map's are studio/atlas/measure.ts's. What lies off the
// land (under the sheet's foot, or past a side) is not on the map and is not touched.
import type { Box, BoardLand, Stroke, StrokePoint } from '../../types';
import { liveBoxes } from '../../store/boxTombstones';
import { landRecord, landSum, fineLand } from '../../store/boardLand';
import { kindsOn, fieldsOfKind } from '../../store/cardKinds';
import { withPlaces } from '../../store/peopleKinds';
import { placeKindId, STUDIO_KIND_ID, CARD_W, cardHeight } from '../../store/studioFind';
import { firstPlainLine, plainLines } from '../../store/entryText';
import type { DeskTermId } from '../../store/lexicon/terms';
import { hold, read, type Land } from '../land/land';
import { grow, emptyCover, holdCover, readCover } from '../land/cover';
import { holdFine, readFine, fromHeld, toHeld, holdMore, joined, plotOf, sheetOfMore } from './held';
import { A, toAtlas, toBoard, placeAt, ONE, type Sheet } from './measure';
import { SITE, SITES } from './signs';
import { curve, type Act, type AtlasThing, type NewThing } from './stage';
import type { AtlasLine, Pt } from './roll';

export interface MapData { boxes: Box[]; strokes: Stroke[] }
export interface Ctx { now: string; newId: () => string; say: (key: DeskTermId) => string; /** how a map that had no land yet is being seen, kept with its first land */ view?: '3d' }
export interface ReadMap { /** null: no land yet */ land: Float32Array | null; /** how many plots it has, and where */ sheet: Sheet; lines: AtlasLine[]; things: AtlasThing[] }
export interface Edit { id: string; name?: string; text?: string; sign?: string; big?: number; built?: string; turn?: number; roll?: number }
export type BoardAct = Act & { edit?: Edit; /** what lies off the land is brought onto it, along its lower edge */ bring?: boolean };
/** `boxes`, `strokes`: the Board after the act. `undo`: the Board, as it is by then, with this act taken back and nothing else */
export interface Done extends MapData { undo: (later: MapData, now: string) => MapData }

/** the sheet's edges, in the Board's measure */
const edgesOf = (S: Sheet): { x0: number; x1: number; y0: number; y1: number } => ({ x0: S.x0 / A, x1: (S.x0 + S.w) / A, y0: (1 - S.y0 - S.h) / A, y1: (1 - S.y0) / A });
/** a name's letters as she draws them, and a text box's ordinary size */
const NAME_SIZE = 34 / 1600, CARD_PT = 11, PEN = 1.4, RUBBER = 22, SHEET_PX = 1600, BOX_PX = 1000;
const J = (v: unknown): string => JSON.stringify(v);
const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));
const round = (v: number): number => Math.round(v * 1000) / 1000;
const hash = (s: string): string => { let h = 2166136261; for (let i = 0; i < s.length; i += 1) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h.toString(36); };
const onLand = (S: Sheet, x: number, y: number): boolean => { const e = edgesOf(S); return x >= e.x0 && x <= e.x1 && y >= e.y0 && y <= e.y1; };
const at = (p: { x: number; y: number }): Pt => toAtlas(p.x, p.y);
const sheet = ([x, y]: Pt): StrokePoint => { const [a, b] = toBoard(x, y); return { x: a, y: b }; };

/** the sign's word on a Size line; a word that is no sign's name, or none, is a Village (Hamlet too, and the dice's own larger and smaller words) */
const BY_WORD = new Map<string, string>(SITES.flatMap(([, L]) => L.flatMap(([id, name]) => [[name.toLowerCase(), id], [id, id]] as [string, string][])).concat([['great city', 'city']]));
const signOf = (word: unknown): string => (typeof word === 'string' ? BY_WORD.get(word.replace(/\s+/g, ' ').trim().toLowerCase()) : undefined) ?? 'village';
/** every word the Size line may be offered: each sign's own name */
export const SIZE_WORDS: readonly string[] = SITES.flatMap(([, L]) => L.map(([, name]) => name));

const kindNamed = (boxes: readonly Box[], b: Box): string => kindsOn(boxes as Box[]).find((k) => k.id === b.cardKind)?.name ?? '';
const isPlace = (boxes: readonly Box[], b: Box): boolean => b.kind === 'text' && !b.sourceEntryId && (b.cardKind === STUDIO_KIND_ID || kindNamed(boxes, b).trim().toLowerCase() === 'place');
const isScale = (b: Box): boolean => b.kind === 'text' && /(^|\s)#scale(?![\w-])/i.test(b.text ?? '');
/** the Size line, found as store/placeSigns.ts finds it: by its own id first, then by its name */
const sizeField = (boxes: readonly Box[], kind: string) => { const L = fieldsOfKind(boxes as Box[], kind); return L.find((f) => f.id === 'size') ?? L.find((f) => f.name.trim().toLowerCase() === 'size'); };
const TAGS = /(\s*#[^\s#]+)+\s*$/;
const placeName = (text: string): string => (plainLines(text).find((l) => l.trim()) ?? '').replace(TAGS, '').trim();
/** her new name in the place of the old one: the rest of the Card's words, and the tags after the name, stay */
function renamed(text: string, name: string): string {
  const rows = text.split('\n'), i = rows.findIndex((r) => r.trim());
  if (i < 0) return name;
  rows[i] = name + (TAGS.exec(rows[i])?.[0] ?? '');
  return rows.join('\n');
}

// ---- her pen's strokes, as they look: what her eraser took away is not there ----
function near(path: readonly StrokePoint[], p: StrokePoint, r: number): boolean {
  if (path.length === 1) return Math.hypot(p.x - path[0].x, p.y - path[0].y) < r;
  for (let i = 1; i < path.length; i += 1) {
    const a = path[i - 1], b = path[i], dx = b.x - a.x, dy = b.y - a.y, t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    if (Math.hypot(p.x - a.x - dx * t, p.y - a.y - dy * t) < r) return true;
  }
  return false;
}
/** each stroke's points in the runs that are left after every later eraser stroke */
function shown(strokes: readonly Stroke[]): StrokePoint[][][] {
  return strokes.map((s, i) => {
    if (s.eraser) return [];
    let runs: StrokePoint[][] = [s.points];
    for (const e of strokes.slice(i + 1)) {
      if (!e.eraser || !e.points.length) continue;
      const r = (e.size ?? RUBBER) / 2 / SHEET_PX;
      runs = runs.flatMap((run) => {
        const out: StrokePoint[][] = [[]];
        for (const p of run) { if (near(e.points, p, r)) out.push([]); else out[out.length - 1].push(p); }
        return out.filter((q) => q.length);
      });
    }
    return runs;
  });
}

// ---- a name along a line ----
function nameAt(points: readonly StrokePoint[]): { x: number; y: number; turn: number; bend: number } {
  let P = points.map(at);
  if (P[P.length - 1][0] < P[0][0]) P = [...P].reverse();
  const [ax, ay] = P[0], [bx, by] = P[P.length - 1], dx = bx - ax, dy = by - ay, long = Math.hypot(dx, dy) || 1;
  const run = [0]; for (let i = 1; i < P.length; i += 1) run.push(run[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const half = run[run.length - 1] / 2; let i = 1; while (i < run.length - 1 && run[i] < half) i += 1;
  const t = (half - run[i - 1]) / (run[i] - run[i - 1] || 1), mx = P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t, my = P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t;
  const cx = (ax + bx) / 2, cy = (ay + by) / 2, rise = ((mx - cx) * -dy + (my - cy) * dx) / long;
  const bend = clamp((4 * rise) / long, -0.7, 0.7), turn = (-Math.atan2(dy, dx) * 180) / Math.PI;
  return { x: cx, y: cy, turn: Math.abs(turn) < 0.05 ? 0 : turn, bend: Math.abs(bend) < 0.01 ? 0 : bend };
}
/** the line a name typed on the new map stands along: as long as its words, bent and turned as she set it */
function nameStroke(t: Extract<NewThing, { is: 'name' }>): Stroke {
  const big = t.big ?? 1, w = (0.04 + t.text.length * 0.016) * big, a = (-(t.turn ?? 0) * Math.PI) / 180, c = Math.cos(a), n = Math.sin(a), bend = t.bend ?? 0;
  const points = Array.from({ length: 13 }, (_, i) => { const u = i / 12, x = (u - 0.5) * w, y = 2 * u * (1 - u) * bend * w * 0.5; return sheet([t.x + x * c - y * n, t.y + x * n + y * c]); });
  const xs = points.map((p) => p.x), ys = points.map((p) => p.y);
  return { points, along: 'look', letter: { kind: 'text', a: { x: Math.min(...xs), y: Math.min(...ys) }, b: { x: Math.max(...xs), y: Math.max(...ys) }, text: t.text, size: NAME_SIZE * big } };
}

// ---- a Card with her drawing in it: its strokes are shares of the Card's width; the map draws them as one path ----
const inkPath = (b: Box): string => (b.strokes ?? []).filter((s) => !s.eraser && s.points.length).map((s) => curve(s.points.map((p) => [p.x * b.w * BOX_PX, p.y * b.w * BOX_PX] as Pt))).join('');
/** the map's own path back to strokes: `curve` run the other way */
function inkStrokes(d: string, width: number): Stroke[] {
  const out: StrokePoint[][] = [];
  for (const [, cmd, rest] of d.matchAll(/([MQLl])([^MQLl]*)/g)) {
    const n = (rest.match(/-?\d*\.?\d+/g) ?? []).map(Number);
    if (cmd === 'M') out.push([{ x: n[0] / width, y: n[1] / width }]); else if (cmd !== 'l') out[out.length - 1]?.push({ x: n[0] / width, y: n[1] / width });
  }
  return out.map((points) => ({ points }));
}

// ---- reading ----
type Held = { thing: AtlasThing; box?: string; strokes?: number[] };
function readThings(data: MapData, pinName: (entryId: string) => string, sea: (x: number, y: number) => boolean, S: Sheet): { held: Held[]; lines: AtlasLine[]; lineOf: Map<string, number> } {
  const boxes = liveBoxes(data.boxes), out: Held[] = [];
  for (const b of boxes) {
    if (b.kind === 'board-meta' || b.kind === 'connection' || (b.kind === 'page-pin' && b.onCanvas === false)) continue;
    const place = isPlace(boxes, b), cx = place ? b.x : b.x + b.w / 2, cy = place ? b.y : b.y + b.h / 2;
    if (!onLand(S, cx, cy)) continue;
    const [x, y] = toAtlas(cx, cy), base = { id: b.id, x, y };
    if (place) {
      const field = sizeField(boxes, b.cardKind!), v = field ? b.fields?.[field.id] : undefined;
      out.push({ box: b.id, thing: { ...base, is: 'place', sign: signOf(v), name: placeName(b.text ?? ''), big: b.big ?? 1, ...(b.built ? { built: b.built } : {}), ...(b.turn !== undefined ? { turn: b.turn } : {}), ...(b.roll ? { roll: b.roll } : {}) } });
    } else if (isScale(b)) out.push({ box: b.id, thing: { ...base, is: 'name', text: plainLines(b.text ?? '').join(' ').replace(/#scale\b/i, '').replace(/\s+/g, ' ').trim(), sea: sea(x, y), big: (b.fontSize ?? CARD_PT) / CARD_PT } });
    else if (b.kind === 'text' && !b.cardKind && !b.file && !b.sourceEntryId) out.push({ box: b.id, thing: { ...base, is: 'box', text: b.text ?? '', big: (b.fontSize ?? CARD_PT) / CARD_PT } });
    else if (b.kind === 'ink' && !b.sheet) out.push({ box: b.id, thing: { ...base, is: 'box', ink: inkPath(b), w: b.w * BOX_PX, h: b.h * BOX_PX, big: 1 } });
    else out.push({ box: b.id, thing: { ...base, is: 'card', name: b.kind === 'page-pin' ? pinName(b.entryId ?? '') : firstPlainLine(b.text ?? ''), kind: kindNamed(boxes, b) || undefined, big: 1 } });
  }
  const lines: AtlasLine[] = [], lineOf = new Map<string, number>(), seen = new Map<string, number>(), groups = new Map<string, { runs: StrokePoint[][]; from: number[]; size?: number }>();
  const keyOf = (s: Stroke): string => { const h = hash(J(s)), n = seen.get(h) ?? 0; seen.set(h, n + 1); return `s:${h}${n ? `.${n}` : ''}`; };
  shown(data.strokes).forEach((runs, i) => {
    const s = data.strokes[i], key = keyOf(s);
    if (s.eraser || !s.points.some((p) => onLand(S, p.x, p.y))) return;
    if (s.letter) {
      const where = s.along ? nameAt(s.points) : { x: toAtlas((s.letter.a.x + s.letter.b.x) / 2, 0)[0], y: toAtlas(0, (s.letter.a.y + s.letter.b.y) / 2)[1], turn: 0, bend: 0 };
      out.push({ strokes: [i], thing: { id: key, is: 'name', text: s.letter.text, sea: sea(where.x, where.y), big: round(s.letter.size / NAME_SIZE), ...where } });
    } else if (s.line) {
      lineOf.set(key, i);
      const wide = s.line === 'river' && typeof s.size === 'number' ? clamp((s.size - 2) / 6, 0, 1) : 0.55;
      for (const run of runs) if (run.length > 1) lines.push({ kind: s.line, wide, pts: run.map(at), src: key });
    } else if (runs.length) {
      const id = s.group ? `g:${s.group}` : key, g = groups.get(id) ?? { runs: [], from: [], size: s.size };
      g.runs.push(...runs); g.from.push(i); groups.set(id, g);
    }
  });
  for (const [id, g] of groups) {
    const P = g.runs.map((run) => run.map(at)), all = P.flat(), xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
    out.push({ strokes: g.from, thing: { id, is: 'ink', strokes: P, zoom: round(2.6 / (g.size || PEN)), x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2, big: 1 } });
  }
  return { held: out, lines, lineOf };
}

/** the land a record stands for: the finer one while it fits, else drawn out from `held` as every older copy knows it */
function landOf(record: BoardLand | null): { d: Float32Array | null; old: Land | null; sheet: Sheet } | null {
  if (!record?.held) return { d: null, old: null, sheet: ONE };
  const old = read(record.held);
  if (!old || old.scene) return null;   // a star chart, a town, or a land of a later kind: today's way
  const fine = fineLand(record), d = fine ? readFine(fine) : null;
  return { ...joined(d ?? fromHeld(old, record.cover === undefined ? (old.shape === 'drawn' ? emptyCover() : grow(old)) : readCover(record.cover)), record.more), old };
}
const recordOn = (boxes: readonly Box[]): BoardLand | null => landRecord(liveBoxes(boxes).find((b) => b.kind === 'board-meta')?.land);
const seaOn = (d: Float32Array | null, S: Sheet) => (x: number, y: number): boolean => !d || d[placeAt(S, x, y) * 4] < 0;
/** how large the map on this Board is */
export const sheetOn = (boxes: readonly Box[]): Sheet => { const r = recordOn(boxes); return r?.held ? sheetOfMore(r.more) : ONE; };

/** where a box stands: a place by its foot, any other by its middle */
/** Her places, as the World's own list shows them (reorg/world/WorldRoom.tsx): each with the sign it wears on the map, by name. */
export function placesOn(all: readonly Box[]): { card: string; name: string; sign: string; words: string; text: string }[] {
  const boxes = liveBoxes(all);
  return boxes.filter((b) => isPlace(boxes, b)).map((b) => {
    const field = sizeField(boxes, b.cardKind!), lines = plainLines(b.text ?? ''), at = lines.findIndex((l) => l.trim());
    return { card: b.id, name: placeName(b.text ?? ''), sign: signOf(field ? b.fields?.[field.id] : undefined), words: lines.slice(at + 1).join(' ').replace(TAGS, '').replace(/\s+/g, ' ').trim(), text: b.text ?? '' };
  }).sort((a, b) => a.name.localeCompare(b.name));
}
const standsAt = (boxes: readonly Box[], b: Box): [number, number] => (isPlace(boxes, b) ? [b.x, b.y] : [b.x + b.w / 2, b.y + b.h / 2]);
/** HER CARDS THAT LIE OFF THE LAND: under the sheet's foot or past a side, where today's map had them in sight and this one draws nothing. The legend names them, and each opens from there (Fable, Dec 31) */
export function offLand(all: readonly Box[], pinName: (entryId: string) => string = () => ''): { id: string; name: string }[] {
  const boxes = liveBoxes(all), S = sheetOn(all);
  return boxes.filter((b) => b.kind !== 'board-meta' && b.kind !== 'connection' && !(b.kind === 'page-pin' && b.onCanvas === false) && !onLand(S, ...standsAt(boxes, b))).map((b) => ({ id: b.id, name: b.kind === 'page-pin' ? pinName(b.entryId ?? '') : isPlace(boxes, b) ? placeName(b.text ?? '') : firstPlainLine(b.text ?? '') }));
}

/** WHERE A NEW THING GOES (Fable, Dec 31): the free place on the land nearest to `near`, the middle of what she has in view, for a Card this wide and high. The Board's own way is a free place on today's canvas, out of sight
 *  under the map, and it could lie below the land's edge. Where nothing is free it is `near` itself, kept on the land. All in the Board's measure. */
export function freeOnLand(all: readonly Box[], w: number, h: number, near: { x: number; y: number }): { x: number; y: number } {
  const boxes = liveBoxes(all), e = edgesOf(sheetOn(all)), gap = 0.012;
  const taken = boxes.filter((b) => b.kind !== 'board-meta' && b.kind !== 'connection' && !(b.kind === 'page-pin' && b.onCanvas === false))
    .map((b) => (isPlace(boxes, b) ? { x0: b.x - 0.05, x1: b.x + 0.05, y0: b.y - 0.06, y1: b.y + 0.035 } : { x0: b.x, x1: b.x + b.w, y0: b.y, y1: b.y + b.h }));   // a place stands on its foot, with its name under it
  const at = (i: number, j: number) => ({ x: clamp(near.x - w / 2 + i * 0.03, e.x0 + gap, e.x1 - w - gap), y: clamp(near.y - h / 2 + j * 0.03, e.y0 + gap, e.y1 - h - gap) });
  for (let ring = 0; ring < 34; ring += 1) for (let j = -ring; j <= ring; j += 1) for (let i = -ring; i <= ring; i += Math.abs(j) === ring ? 1 : Math.max(1, 2 * ring)) {
    const p = at(i, j);
    if (!taken.some((b) => p.x < b.x1 + gap && p.x + w + gap > b.x0 && p.y < b.y1 + gap && p.y + h + gap > b.y0)) return p;
  }
  return at(0, 0);
}

/** what the new map shows of this Board; null when the Board keeps today's way (a star chart, a town) */
export function readAtlas(data: MapData, pinName: (entryId: string) => string = () => ''): ReadMap | null {
  const land = landOf(recordOn(data.boxes));
  if (!land) return null;
  const { held, lines } = readThings(data, pinName, seaOn(land.d, land.sheet), land.sheet);
  return { land: land.d, sheet: land.sheet, lines, things: held.map((h) => h.thing) };
}

// ---- acts ----
const after = (now: string, than?: string): string => (than && now <= than ? new Date(Date.parse(than) + 1).toISOString() : now);

/** her act on the Board; null when it changes nothing, or the Board keeps today's way */
export function actOn(data: MapData, act: BoardAct, ctx: Ctx): Done | null {
  const was = recordOn(data.boxes), land = landOf(was);
  if (!land) return null;
  const { held, lines, lineOf } = readThings(data, () => '', seaOn(land.d, land.sheet), land.sheet), S = act.sheet ?? land.sheet;
  let boxes = data.boxes.slice();
  const drop = new Set<number>(), add: Stroke[] = [], changed = new Map<string, Box>(), made = new Set<string>();
  const zTop = () => boxes.reduce((m, b) => Math.max(m, b.z), 0) + 1;
  const change = (id: string, patch: (b: Box) => Partial<Box>) => {
    boxes = boxes.map((b) => {
      if (b.id !== id) return b;
      const next: Box = { ...b, ...patch(b), updatedAt: ctx.now };
      if (!changed.has(id)) changed.set(id, b);
      return next;
    });
  };
  const push = (b: Box) => { boxes = [...boxes, b]; made.add(b.id); };

  if (act.land) {
    // (the older, coarser land is worked out from the finer one as it is kept, not as it was drawn: so the same land is always the same two texts, and an act that changes nothing there changes neither)
    const first = plotOf(act.land, S, 0, 0), d = holdFine(first), older = toHeld(readFine(d) ?? first, land.old ?? undefined), text = hold(older.land), cover = holdCover(older.cover), more = holdMore(act.land, S);
    if (!was || was.held !== text || was.cover !== cover || was.fine?.d !== d || J(was.more ?? []) !== J(more)) {
      const record: BoardLand = { held: text, ...(was?.look ? { look: was.look } : {}), ...(was?.view ? { view: was.view } : !was && ctx.view ? { view: ctx.view } : {}), cover, fine: { d, of: landSum(text, cover) }, ...(more.length ? { more } : {}), at: after(ctx.now, was?.at) };
      const meta = liveBoxes(boxes).find((b) => b.kind === 'board-meta');
      if (meta) change(meta.id, () => ({ land: record })); else push({ id: ctx.newId(), kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: ctx.now, land: record });
    }
  }

  if (act.lines) {
    const of = (L: readonly AtlasLine[], src: string) => J(L.filter((l) => l.src === src).map((l) => l.pts));
    const gone = new Set<string>();
    for (const [src, i] of lineOf) if (lines.some((l) => l.src === src) && of(act.lines, src) !== of(lines, src)) { gone.add(src); drop.add(i); }
    for (const l of act.lines) {
      if ((l.src && lineOf.has(l.src) && !gone.has(l.src)) || l.pts.length < 2) continue;
      const from = l.src ? data.strokes[lineOf.get(l.src) ?? -1] : undefined;
      add.push({ ...(from ?? {}), line: l.kind, points: l.pts.map(sheet), ...(l.kind === 'river' && l.wide !== undefined ? { size: round(2 + 6 * l.wide) } : {}) });
    }
  }

  for (const t of act.add ?? []) {
    const [x, y] = toBoard(clamp(t.x, S.x0, S.x0 + S.w), clamp(t.y, S.y0, S.y0 + S.h));
    if (t.is === 'place') {
      boxes = withPlaces(boxes, ctx.say, ctx.now);
      const kind = placeKindId(boxes), field = sizeField(boxes, kind);
      push({ id: ctx.newId(), kind: 'text', cardKind: kind, text: t.name, ...(field ? { fields: { [field.id]: (SITE[t.sign] ?? SITE.village).name } } : {}), ...(t.built && t.built !== 'medieval' ? { built: t.built } : {}), x, y, w: CARD_W, h: cardHeight(t.name), z: zTop(), updatedAt: ctx.now });
    } else if (t.is === 'name') add.push(nameStroke(t));
    else if (t.is === 'box' && t.ink) {
      const w = (t.w ?? 150) / BOX_PX, h = (t.h ?? 84) / BOX_PX;
      push({ id: ctx.newId(), kind: 'ink', strokes: inkStrokes(t.ink, w * BOX_PX), x: x - w / 2, y: y - h / 2, w, h, z: zTop(), updatedAt: ctx.now });
    } else if (t.is === 'box') {
      const text = t.text ?? '', h = cardHeight(text), big = t.big ?? 1;
      push({ id: ctx.newId(), kind: 'text', text, ...(big !== 1 ? { fontSize: round(CARD_PT * big) } : {}), x: x - CARD_W / 2, y: y - h / 2, w: CARD_W, h, z: zTop(), updatedAt: ctx.now });
    } else if (t.is === 'ink') {
      const group = ctx.newId(), size = clamp(round(2.6 / (t.zoom || 1)), 0.5, 64);
      for (const run of t.strokes) add.push({ points: run.map(sheet), group, size });
    }
  }

  if (act.move) {
    const h = held.find((q) => q.thing.id === act.move!.id), dx = h ? act.move.x - h.thing.x : 0, dy = h ? act.move.y - h.thing.y : 0;
    if (h && (Math.abs(dx) > 1e-9 || Math.abs(dy) > 1e-9)) {
      const by = <P extends { x: number; y: number }>(p: P): P => { const [a, b] = toAtlas(p.x, p.y), [x, y] = toBoard(a + dx, b + dy); return { ...p, x, y }; };
      if (h.box) change(h.box, (b) => by({ x: b.x, y: b.y }));
      else for (const i of h.strokes!) {
        const s = data.strokes[i]; drop.add(i);
        if (s.letter) add.push({ ...s, points: s.points.map(by), letter: { ...s.letter, a: by(s.letter.a), b: by(s.letter.b), ...(s.letter.tail ? { tail: by(s.letter.tail) } : {}) } });
        else for (const run of shown(data.strokes)[i]) add.push({ ...s, points: run.map(by) });
      }
    }
  }

  if (act.bring) offLand(boxes).forEach(({ id }, i) => {
    const e = edgesOf(S), x = e.x0 + 0.16 + (i % 4) * 0.226, y = e.y1 - 0.07 - (Math.floor(i / 4) % 5) * 0.1, live = liveBoxes(boxes);
    change(id, (b) => (isPlace(live, b) ? { x, y } : { x: x - b.w / 2, y: y - b.h / 2 }));
  });

  for (const id of act.remove ?? []) {
    const h = held.find((q) => q.thing.id === id);
    if (!h || h.thing.is === 'card') continue;
    if (h.box) change(h.box, () => ({ deletedAt: ctx.now })); else for (const i of h.strokes!) drop.add(i);
  }

  if (act.edit) {
    const e = act.edit, h = held.find((q) => q.thing.id === e.id), t = h?.thing;
    if (h && t && t.is === 'place') {
      if (e.sign !== undefined) boxes = withPlaces(boxes, ctx.say, ctx.now);
      change(h.box!, (b) => {
        const field = sizeField(boxes, b.cardKind!);
        return { ...(e.name !== undefined && e.name !== t.name ? { text: renamed(b.text ?? '', e.name) } : {}), ...(e.sign !== undefined && e.sign !== t.sign && field ? { fields: { ...b.fields, [field.id]: (SITE[e.sign] ?? SITE.village).name } } : {}), ...(e.built !== undefined && e.built !== (t.built ?? 'medieval') ? { built: e.built } : {}), ...(e.big !== undefined && e.big !== (t.big ?? 1) ? { big: round(e.big) } : {}), ...(e.turn !== undefined ? { turn: e.turn } : {}), ...(e.roll !== undefined ? { roll: e.roll } : {}) };
      });
    } else if (h && t && h.box) {
      change(h.box, (b) => {
        if (t.is === 'box' && t.ink) return e.big !== undefined ? { w: b.w * e.big, h: b.h * e.big } : {};
        if (t.is !== 'name' && t.is !== 'box') return {};
        return { ...(e.text !== undefined && e.text !== t.text ? { text: t.is === 'name' ? `${e.text} #scale` : e.text } : {}), ...(e.big !== undefined ? { fontSize: round(CARD_PT * e.big) } : {}) };
      });
    } else if (h && t && t.is === 'name') {
      const i = h.strokes![0], s = data.strokes[i], text = e.text ?? t.text, size = e.big !== undefined ? NAME_SIZE * e.big : s.letter!.size;
      if (text !== s.letter!.text || size !== s.letter!.size) { drop.add(i); if (text) add.push({ ...s, letter: { ...s.letter!, text, size } }); }
    }
  }

  // a Card a patch left as it was is as it was
  for (const [id, before] of changed) {
    const now = boxes.find((b) => b.id === id)!;
    if (J({ ...now, updatedAt: 0 }) === J({ ...before, updatedAt: 0 })) { boxes = boxes.map((b) => (b.id === id ? before : b)); changed.delete(id); }
  }
  if (!changed.size && !made.size && !drop.size && !add.length) return null;

  const strokes = data.strokes.filter((_, i) => !drop.has(i)).concat(add), removed = [...drop].sort((a, b) => a - b).map((i) => [i, data.strokes[i]] as const), added = add.map(J);
  const patches = [...changed].map(([id, before]) => ({ id, before, after: boxes.find((b) => b.id === id)! }));
  const undo = (later: MapData, now: string): MapData => {
    const back = later.boxes.map((b): Box => {
      if (made.has(b.id)) return b.kind === 'board-meta' ? { ...b, land: { held: '', at: after(now, b.land?.at) }, updatedAt: now } : { ...b, deletedAt: now, updatedAt: now };
      const p = patches.find((q) => q.id === b.id);
      if (!p) return b;
      // only what this act changed goes back: what she wrote on the Card since stays
      const next = { ...b } as unknown as Record<string, unknown>, was_ = p.before as unknown as Record<string, unknown>, then = p.after as unknown as Record<string, unknown>;
      for (const k of new Set([...Object.keys(was_), ...Object.keys(then)])) {
        if (k === 'updatedAt' || J(was_[k]) === J(then[k])) continue;
        if (k === 'land') next[k] = { ...(p.before.land ?? { held: '' }), at: after(now, b.land?.at) };
        else if (was_[k] === undefined) delete next[k]; else next[k] = was_[k];
      }
      next.updatedAt = now;
      return next as unknown as Box;
    });
    const left = later.strokes.slice();
    for (const text of added) { const i = left.findIndex((s) => J(s) === text); if (i >= 0) left.splice(i, 1); }
    for (const [i, s] of removed) left.splice(Math.min(i, left.length), 0, s);
    return { boxes: back, strokes: left };
  };
  return { boxes, strokes, undo };
}
