import { ROSTER, storedFaceFor } from '../../store/fontRoster';
import { CARD_SHAPES } from '../../store/cardShape';
import { PEOPLE_FIELD_IDS, PEOPLE_KIND_IDS } from '../../store/peopleKinds';
import { TITLE_MAX, type BoardShape, type ShapeCard, type ShapeField, type ShapeKind } from '../../store/boardPreset';
import { read as readLand } from '../../studio/land/land';
import { readCover } from '../../studio/land/cover';
import { LOOKS } from '../../studio/map/looks/names';
import { cleanName, colorHex, colorSlot } from '../parts';
import { isStyleGuide } from '../docSettings';
import { HINT_MAX, NAME_MAX, PRESETS_CAP, type PresetSection, type PresetSetup, type PresetShape, type PresetShapeRow, type PresetType, type SectionForm } from './myPresets';
import type { ProjectShape, ProjectShapeBoard, ProjectShapePage } from './projectShape';

// A PRESET AS A FILE (PRESETS-B; Fable, Dec 24, wave four 5.3). The file is `The Name.wrizo-preset`: the preset's kind, its name and its own shape, and nothing else (no Project, no name of hers, no date, no id).
// A file that comes in is DATA: it is read field by field into a new object, so nothing this module does not know is ever kept, and a wrong value anywhere refuses the whole file. Nothing here writes.
// A colour or a typeface the app does not know is left out (it would paint as none); it is shown as it will be kept.

export const FILE_END = '.wrizo-preset';
/** A file past this cannot fit My Presets, however it is spaced: refused before it is read. */
export const FILE_MAX = 2 * PRESETS_CAP;

export type Brought =
  | { kind: 'page'; name: string; shape: PresetShape }
  | { kind: 'board'; name: string; shape: BoardShape }
  | { kind: 'project'; name: string; shape: ProjectShape };

/** The file's text: the shape without the account's own two facts about it (its kind is the file's, its date stays behind). */
export function presetFileText(kind: Brought['kind'], name: string, preset: object): string {
  const { kind: _k, name: _n, made: _m, ...shape } = preset as Record<string, unknown>;
  void _k; void _n; void _m;
  return JSON.stringify({ wrizo: 'preset', v: 1, kind, name, preset: shape }, null, 1);
}

export function presetFileName(name: string): string {
  // eslint-disable-next-line no-control-regex
  const safe = name.replace(/[\u0000-\u001f\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/^\.+|\.+$/g, '').trim();
  return `${safe || 'Preset'}${FILE_END}`;
}

class Not extends Error {}
const no = (): never => { throw new Not(); };
type Rec = Record<string, unknown>;
const rec = (v: unknown): Rec => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Rec) : no());
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : no());
const text = (v: unknown, max = Infinity): string => (typeof v === 'string' && v.length <= max ? v : no());
const num = (v: unknown, low: number, high: number): number => (typeof v === 'number' && Number.isFinite(v) && v >= low && v <= high ? v : no());
const whole = (v: unknown, low: number, high: number): number => (Number.isInteger(v) ? num(v, low, high) : no());
const one = <T extends string>(v: unknown, of: readonly T[]): T => (of.includes(v as T) ? (v as T) : no());
const bool = (v: unknown): boolean => (typeof v === 'boolean' ? v : no());
const named = (v: unknown): string => { const n = cleanName(text(v, NAME_MAX)); return n || no(); };
/** A colour as it is held: a slot, an old slot name or #rrggbb. Anything else is left out. */
const hue = (v: unknown): string | undefined => { const s = text(v); return colorHex(s) || colorSlot(s) ? s : undefined; };
const opt = <K extends string, V>(o: Rec, key: K, read: (v: unknown) => V): { [P in K]?: V } => {
  if (o[key] === undefined) return {};
  const out = read(o[key]);
  return (out === undefined ? {} : { [key]: out }) as { [P in K]?: V };
};

const FORMS: readonly SectionForm[] = ['script', 'outline', 'title', 'bibliography', 'letter', 'newspaper', 'log', 'telegram'];
const TYPES: readonly PresetType[] = ['story', 'poem', 'paper', 'work', 'article'];
const MAX_LEVEL = 2, MAX_DEPTH = 12, FAR = 100000;

const section = (v: unknown): PresetSection => {
  const o = rec(v);
  return { ...opt(o, 'name', named), level: whole(o.level, 0, MAX_LEVEL), ...opt(o, 'colour', hue), ...opt(o, 'form', (f) => one(f, FORMS)) };
};
const row = (sections: number) => (v: unknown): PresetShapeRow => {
  const o = rec(v);
  return { name: named(o.name), level: whole(o.level, 0, MAX_DEPTH), ...opt(o, 'ask', (a) => text(a, HINT_MAX)), ...opt(o, 'colour', hue), ...opt(o, 'section', (s) => whole(s, 0, sections - 1)) };
};
const toggle = (v: unknown): { on: boolean } => ({ on: bool(rec(v).on) });
const setup = (v: unknown): PresetSetup => {
  const o = rec(v);
  return {
    ...opt(o, 'margins', (m) => one(m, ['normal', 'narrow', 'wide'] as const)),
    ...opt(o, 'lineSpacing', (n) => num(n, 0.5, 4)),
    ...opt(o, 'pageNumbers', (p) => ({ on: bool(rec(p).on), placement: one(rec(p).placement, ['bottom-center', 'bottom-right', 'top-right'] as const) })),
    ...opt(o, 'headers', toggle), ...opt(o, 'footers', toggle),
    // a typeface is one the app ships or names: the stored facts are the app's own, never the file's
    ...opt(o, 'face', (f) => { const name = text(rec(f).name, NAME_MAX); const known = ROSTER.find((r) => r.name === name); return known ? storedFaceFor(known) : undefined; }),
    ...opt(o, 'size', (n) => num(n, 6, 120)),
  };
};

const pageShape = (o: Rec): PresetShape => {
  const sections = list(o.sections).map(section);
  return {
    sections,
    ...opt(o, 'setup', setup),
    ...opt(o, 'style', (s) => (isStyleGuide(s) ? s : no())),
    ...opt(o, 'type', (t) => one(t, TYPES)),
    rows: list(o.rows).map(row(sections.length)),
  };
};

const BOARD_KINDS = ['board', 'book', 'plan', 'world', 'map', 'storyboard', 'sources', 'series-plan', 'inside'] as const;
const VIEWS = ['open', 'storyboard', 'outline', 'walk', 'flip', 'thumbnails'] as const;

const field = (kinds: number) => (v: unknown): ShapeField => {
  const o = rec(v);
  return {
    name: text(o.name), type: one(o.type, ['text', 'link'] as const),
    ...opt(o, 'to', (to) => (to === 'page' ? 'page' as const : whole(to, 0, kinds - 1))),
    ...opt(o, 'id', (id) => (PEOPLE_FIELD_IDS.has(id as string) ? (id as string) : no())),
  };
};
const cardKind = (kinds: number) => (v: unknown): ShapeKind => {
  const o = rec(v);
  return { name: text(o.name), fields: list(o.fields).map(field(kinds)), ...opt(o, 'app', (a) => (PEOPLE_KIND_IDS.has(a as string) ? (a as string) : no())) };
};
// a Card's parent stands before it, as a saved Board's order has it: no file can make a ring of parents
const card = (lanes: number, kinds: number) => (v: unknown, at: number): ShapeCard => {
  const o = rec(v);
  return {
    x: num(o.x, -FAR, FAR), y: num(o.y, -FAR, FAR), w: num(o.w, 0, FAR), h: num(o.h, 0, FAR),
    ...opt(o, 'colour', hue), ...opt(o, 'ask', (a) => text(a)), ...opt(o, 'hint', (a) => text(a)),
    ...opt(o, 'lane', (l) => whole(l, 0, lanes - 1)), ...opt(o, 'seq', (s) => num(s, -FAR, FAR)),
    ...opt(o, 'parent', (p) => whole(p, 0, at - 1)), ...opt(o, 'kind', (k) => whole(k, 0, kinds - 1)),
    ...opt(o, 'hand', (h) => (h === true ? true as const : no())), ...opt(o, 'title', (t) => text(t, TITLE_MAX)),
    ...opt(o, 'cardShape', (s) => one(s, CARD_SHAPES)), ...opt(o, 'cardTurn', (t) => whole(t, -179, 180)),
  };
};
const land = (v: unknown): NonNullable<BoardShape['land']> => {
  const o = rec(v);
  const held = text(o.held);
  if (!readLand(held)) no();
  return {
    held,
    ...opt(o, 'look', (l) => one(l, LOOKS)), ...opt(o, 'view', (w) => one(w, ['3d'] as const)),
    ...opt(o, 'cover', (c) => (typeof c === 'string' && readCover(c) ? c : no())),
  };
};

const boardShape = (o: Rec): BoardShape => {
  const lanes = list(o.lanes).map((l) => text(l));
  const rawKinds = list(o.kinds);
  const kinds = rawKinds.map(cardKind(rawKinds.length));
  return {
    ...opt(o, 'land', land),
    ...opt(o, 'boardKind', (k) => one(k, BOARD_KINDS)), ...opt(o, 'view', (w) => one(w, VIEWS)),
    ...opt(o, 'canvas', (c) => ({ w: num(rec(c).w, 1, FAR), h: num(rec(c).h, 1, FAR) })),
    lanes, kinds, cards: list(o.cards).map(card(lanes.length, kinds.length)),
  };
};

const hex = (v: unknown): string | undefined => { const s = text(v); return /^#[0-9a-fA-F]{6}$/.test(s) ? s : undefined; };
const projectShape = (o: Rec): ProjectShape => {
  const pages = list(o.pages).map((v): ProjectShapePage => { const p = rec(v); return { ...opt(p, 'name', named), ...pageShape(p) }; });
  const at = (v: unknown): number => whole(v, 0, pages.length - 1);
  const boards = list(o.boards).map((v): ProjectShapeBoard => {
    const b = rec(v);
    const shape = boardShape(b);
    const planOf = b.planOf === undefined ? undefined : at(b.planOf);
    return {
      ...shape, ...opt(b, 'name', named), ...opt(b, 'at', at), ...opt(b, 'links', (l) => list(l).map(at)), ...(planOf !== undefined ? { planOf } : {}),
      ...opt(b, 'joins', (j) => list(j).map((pair): [number, number] => { const [c, s] = list(pair); return [whole(c, 0, shape.cards.length - 1), whole(s, 0, 999)]; })),
    };
  });
  return {
    // the box's colour is painted as it stands: #rrggbb or nothing
    ...opt(o, 'box', (x) => { const b = rec(x); return { ...opt(b, 'letters', (l) => text(l, 8)), ...opt(b, 'colour', hex) }; }),
    pages, boards,
  };
};

/** The preset a file holds, or null: it is not a preset. */
export function readPresetFile(raw: string): Brought | null {
  try {
    const file = rec(JSON.parse(raw));
    if (file.wrizo !== 'preset' || file.v !== 1) return null;
    const name = named(file.name);
    const o = rec(file.preset);
    if (file.kind === 'page') {
      const shape = pageShape(o);
      return shape.sections.length || shape.rows.length ? { kind: 'page', name, shape } : null;
    }
    if (file.kind === 'board') return { kind: 'board', name, shape: boardShape(o) };
    if (file.kind === 'project') {
      const shape = projectShape(o);
      return shape.pages.length || shape.boards.length ? { kind: 'project', name, shape } : null;
    }
    return null;
  } catch {
    return null;
  }
}
