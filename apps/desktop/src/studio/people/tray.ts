// SILHOUETTES: THE TRAY'S STATE, WITHOUT ITS LOOKS (INK, Dec 23; silhouettes brief, section 3 and the 9:05 pm box). PURE: one reducer, so the tray's screen is only a drawing of it and the checks can press everything without a browser.
// She points at a person (the open Card's Portrait tries it on: tried.ts), presses one (it is the one; its seven parts are shown, each with a padlock), locks a part (Roll Again keeps it and throws the rest), presses a world (a locked part with no place in it is let go),
// presses a part's picture (or a colour's swatch) to see the person she has once for each shape (or colour) of it, in the place of the twelve; a press on one takes it and leaves the choices open (a shape she picked by hand locks itself),
// and the picture pressed again, Escape or Roll Again brings the twelve back with her first among them; and goes back one throw with the arrow. Keep is not here: it saves something new and waits for Nick (S1).
import { isQuiet, letGo, locksFor, throwTwelve, fits, KINDS, WORLDS, type Kind, type Locks, type Person, type Worlds } from './throw';
import { SHAPES } from './shapes';
import { PALETTES } from './palettes';
import { blackOf, paintLine, pressed, setNameOf, setsFor, worldsOf, type Palettes, type Press } from './colours';
import type { ShapeSet } from './types';

/** what her small pictures and swatches open: the seven parts, and the three colours (`set` the clothes' colours, `skin`, `tint` the hair's) */
export type Open = Kind | 'set' | 'skin' | 'tint';
export const COLOUR_OPENS: readonly Open[] = ['set', 'skin', 'tint'];
const isKind = (o: Open): o is Kind => !COLOUR_OPENS.includes(o);

export interface TrayState {
  /** the twelve on the sheet */
  line: Person[];
  /** the throws before this one, newest last (the arrow brings back the twelve before) */
  before: Person[][];
  /** the worlds she has pressed, as letters; '' is none, which is all of them */
  worlds: string;
  /** what she has locked: part names, kept through every throw */
  locks: Locks;
  /** a lock the last world pressed let go of (the padlock opened, and says so once) */
  released: Kind[];
  /** the one she pressed, or null */
  chosen: number | null;
  /** where she is pointing, by hand or by key, or null */
  pointed: number | null;
  /** what is open on the sheet in the place of the twelve: a part (its shapes), or a colour (the clothes' set, the skin, the hair), or null */
  opened: Open | null;
  /** In Color or In Black: black is the start, colour is a press. Every person on the sheet has her colours thrown with her; they show only when this is on */
  colour: boolean;
  /** how many throws so far: the next seed is made from it and the start */
  count: number;
  start: number;
}
export type TrayAction =
  | { t: 'roll' }
  | { t: 'point'; i: number | null }
  | { t: 'press'; i: number }
  | { t: 'lock'; kind: Kind }
  | { t: 'world'; letter: string }
  | { t: 'back' }
  | { t: 'open'; kind: Open }
  | { t: 'shut' }
  | { t: 'anyworld' }
  | { t: 'pick'; kind: Kind; id: string }
  | { t: 'ink' }
  | { t: 'paint'; press: Press }
  | { t: 'arrow'; by: number }
  | { t: 'enter' };

export const worldsArg = (s: TrayState): Worlds => (s.worlds ? s.worlds : null);
const seedOf = (s: TrayState): number => (s.start + Math.imul(s.count + 1, 0x9E3779B1)) >>> 0;
/** the tray opens with a throw of twelve; `start` is any number (the app gives Math.random: a kept person is names, so nothing needs the dice again) */
export function trayStart(start: number, shapes: ShapeSet = SHAPES, pal: Palettes = PALETTES): TrayState {
  const s: TrayState = { line: [], before: [], worlds: '', locks: {}, released: [], chosen: null, pointed: null, opened: null, colour: false, count: 0, start };
  return { ...s, line: thrown(s, {}, [], shapes, pal), count: 1 };
}
/** twelve people, each with her colours thrown with her (a colour is the person's, never the line's) */
function thrown(s: TrayState, keep: Locks, last: Person[], shapes: ShapeSet, pal: Palettes): Person[] {
  const seed = seedOf(s), w = worldsArg(s);
  return paintLine(throwTwelve({ world: w, locks: keep, last, seed }, shapes), seed, pal, w, shapes);
}
/** Roll Again goes quiet when every part is locked (and a world has not just let one go) */
export const quiet = (s: TrayState, shapes: ShapeSet = SHAPES): boolean => isQuiet(worldsArg(s), s.locks, shapes);
/** the person the open Card's Portrait tries on: the one she points at (in the twelve, or in the choices when they are open), else the one she pressed, who stands there until she keeps them, presses another or shuts the tray (the Wrizors; Fable, Dec 24) */
export const triedOf = (s: TrayState, shapes: ShapeSet = SHAPES, pal: Palettes = PALETTES): Person | null => { const st = standing(s, shapes, pal); return s.pointed !== null ? st.people[s.pointed] ?? null : s.chosen === null || st.bar === null ? null : st.people[st.bar] ?? null; };
/** the twelve as she sees them: in black, nobody has her colours */
export const shown = (s: TrayState): Person[] => (s.colour ? s.line : s.line.map(blackOf));

/** the choices of the open part or colour: the person she has, once for each (whole), the one she has marked, and where "the worlds she pressed" end and "the rest" begin */
export interface Choices { people: Person[]; ids: string[]; /** the one she has now, or -1 */ now: number; /** where the rest begin (a thin line stands there), or -1 */ split: number }
export function choicesOf(s: TrayState, shapes: ShapeSet = SHAPES, pal: Palettes = PALETTES): Choices | null {
  if (s.opened === null || s.chosen === null) return null;
  const me = s.line[s.chosen], w = worldsArg(s), dress = (p: Person) => (s.colour ? p : blackOf(p));
  let ids: string[], make: (id: string) => Person, nowId: string, split = -1;
  if (isKind(s.opened)) {
    const kind = s.opened, all = options(me, kind, w, shapes), none = all.includes('none'), real = all.filter((id) => id !== 'none');
    const mine = w ? real.filter((id) => fits({ ...me, [kind]: id }, w, shapes, false)) : real, rest = w ? real.filter((id) => !mine.includes(id)) : [];
    ids = [...(none ? ['none'] : []), ...mine, ...rest]; split = w && mine.length && rest.length ? (none ? 1 : 0) + mine.length : -1;
    make = (id) => ({ ...me, [kind]: id } as Person); nowId = me[kind];
  } else if (s.opened === 'set') {
    const first = setsFor(pal, worldsOf(me, w, shapes)), at = (q: typeof pal.sets[number]) => String(pal.sets.indexOf(q));
    ids = [...first.map(at), ...pal.sets.filter((q) => !first.includes(q)).map(at)]; split = first.length < pal.sets.length ? first.length : -1;
    make = (id) => pressed(me, { set: +id }, pal); nowId = String(pal.sets.findIndex((q) => q.name === setNameOf(me, pal)));
  } else {
    const list = s.opened === 'skin' ? [...pal.skin, ...(shapes.faces[me.face]?.beast ? pal.beings : [])] : pal.hair;
    ids = list; make = (id) => pressed(me, s.opened === 'skin' ? { skin: id } : { hair: id }, pal); nowId = (s.opened === 'skin' ? me.colours?.skin : me.colours?.hair) ?? '';
  }
  return { people: ids.map((id) => dress(make(id))), ids, now: ids.indexOf(nowId), split };
}
/** what stands on the sheet: the choices when they are open, else the twelve */
export function standing(s: TrayState, shapes: ShapeSet = SHAPES, pal: Palettes = PALETTES): { people: Person[]; bar: number | null; split: number; choices: Choices | null } {
  const c = choicesOf(s, shapes, pal);
  return c ? { people: c.people, bar: c.now >= 0 ? c.now : null, split: c.split, choices: c } : { people: shown(s), bar: s.chosen, split: -1, choices: null };
}
/** the twelve come back with her first among them (she is the one she pressed, with every pick of hers) */
const shut = (s: TrayState): TrayState => {
  if (s.opened === null) return s;
  if (s.chosen === null) return { ...s, opened: null, pointed: null };
  return { ...s, line: [s.line[s.chosen], ...s.line.filter((_, i) => i !== s.chosen)], chosen: 0, pointed: null, opened: null };
};
/** the shapes she may pick for one part of a person: every shape of that kind that still goes with the other six in the worlds pressed (`none` where a part may be none) */
export function options(p: Person, kind: Kind, worlds: Worlds, shapes: ShapeSet = SHAPES): string[] {
  const names = kind === 'build' ? Object.keys(shapes.builds) : Object.keys(shapes[({ face: 'faces', hair: 'hair', beard: 'beards', hat: 'hats', clothes: 'clothes', item: 'items' } as const)[kind]] as object);
  if (kind === 'hair' || kind === 'beard' || kind === 'hat' || kind === 'item') names.push('none');
  return names.filter((id) => fits({ ...p, [kind]: id }, worlds, shapes, true));      // what she picks herself may come from any world; what never goes together still does not
}

/** A WORLD ROLLS AT ONCE: the button must not say Medieval over the old twelve. The one she pressed stays first; choices that are open stay open on her. With all seven locked there is nothing to throw */
function atOnce(n: TrayState, shapes: ShapeSet, pal: Palettes): TrayState {
  if (quiet(n, shapes)) return n;
  const line = thrown(n, n.locks, n.line, shapes, pal), held = n.chosen === null ? null : n.line[n.chosen];
  return { ...n, before: [...n.before, n.line], line: held ? [held, ...line.slice(0, line.length - 1)] : line, chosen: held ? 0 : null, pointed: null, opened: held ? n.opened : null, count: n.count + 1 };
}

export function reduce(s: TrayState, a: TrayAction, shapes: ShapeSet = SHAPES, pal: Palettes = PALETTES): TrayState {
  switch (a.t) {
    case 'roll': {
      if (quiet(s, shapes)) return s;
      const keep = locksFor(worldsArg(s), s.locks, shapes);
      const line = thrown(s, keep, s.line, shapes, pal);
      // THE ONE SHE PRESSED IS NEVER ROLLED AWAY: Roll Again brings the twelve with her first, still hers, and the other eleven thrown
      if (s.chosen !== null) return { ...s, before: [...s.before, s.line], line: [s.line[s.chosen], ...line.slice(0, line.length - 1)], locks: keep, released: [], chosen: 0, pointed: null, opened: null, count: s.count + 1 };
      return { ...s, before: [...s.before, s.line], line, locks: keep, released: [], chosen: null, pointed: null, opened: null, count: s.count + 1 };
    }
    case 'point': return s.pointed === a.i ? s : { ...s, pointed: a.i };
    case 'press': {
      if (s.opened !== null) {                             // a press on a choice takes it and leaves the choices open
        const c = choicesOf(s, shapes, pal); if (!c || a.i < 0 || a.i >= c.ids.length) return s;
        const id = c.ids[a.i], now = { ...s, pointed: a.i };
        return isKind(s.opened) ? reduce(now, { t: 'pick', kind: s.opened, id }, shapes, pal) : reduce(now, { t: 'paint', press: s.opened === 'set' ? { set: +id } : s.opened === 'skin' ? { skin: id } : { hair: id } }, shapes, pal);
      }
      // A SECOND PRESS LETS GO (Fable, Dec 24, 4:53 pm): the one she pressed, pressed again, is not pressed
      return a.i < 0 || a.i >= s.line.length ? s : { ...s, chosen: a.i === s.chosen ? null : a.i, pointed: a.i, opened: null };
    }
    case 'lock': {
      // a padlock belongs to the picture of a part of the one she pressed; a SHUT one stays on the bar and opens whoever is or isn't pressed
      if (s.chosen === null && s.locks[a.kind] === undefined) return s;
      const next = { ...s.locks };
      if (next[a.kind] !== undefined) delete next[a.kind]; else next[a.kind] = s.line[s.chosen!][a.kind];
      return { ...s, locks: next, released: s.released.filter((k) => k !== a.kind) };
    }
    case 'world': {
      if (a.letter.length !== 1 || !WORLDS.includes(a.letter)) return s;          // one of the thirteen letters, or nothing
      const set = new Set(s.worlds); if (set.has(a.letter)) set.delete(a.letter); else set.add(a.letter);
      const worlds = [...set].sort().join('');
      const gone = letGo(worlds || null, s.locks, shapes);
      return atOnce({ ...s, worlds, locks: locksFor(worlds || null, s.locks, shapes), released: gone }, shapes, pal);
    }
    case 'back': {
      if (!s.before.length) return s;
      // the twelve before, as they were; the one she pressed comes too (in her own place if she stood there, else first)
      const was = s.before[s.before.length - 1], held = s.chosen === null ? null : s.line[s.chosen], at = held ? was.findIndex((p) => JSON.stringify(p) === JSON.stringify(held)) : -1;
      const line = !held || at >= 0 ? was : [held, ...was.slice(0, was.length - 1)];
      return { ...s, line, before: s.before.slice(0, -1), chosen: held ? Math.max(0, at) : null, pointed: null, opened: null };
    }
    case 'open': {
      if (s.chosen === null || (!isKind(a.kind) && !s.colour)) return s;        // a colour is opened only in colour
      return s.opened === a.kind ? shut(s) : { ...s, opened: a.kind, pointed: null };
    }
    case 'shut': return shut(s);
    case 'anyworld': {
      if (!s.worlds) return s;
      return atOnce({ ...s, worlds: '', locks: locksFor(null, s.locks, shapes), released: [] }, shapes, pal);
    }
    case 'pick': {
      if (s.chosen === null) return s;
      const now = s.line[s.chosen], next = { ...now, [a.kind]: a.id } as Person;
      if (!options(now, a.kind, worldsArg(s), shapes).includes(a.id)) return s;
      const line = s.line.map((p, i) => (i === s.chosen ? { ...next, colours: p.colours } : p));
      return { ...s, line, locks: { ...s.locks, [a.kind]: a.id }, released: s.released.filter((k) => k !== a.kind) };     // what she picks by hand locks itself (or her first roll would throw it away), and the choices stay open
    }
    case 'arrow': {
      if (!s.line.length) return s;
      const n = s.opened !== null && s.chosen !== null ? choicesOf(s, shapes, pal)?.ids.length ?? s.line.length : s.line.length;
      const at = s.pointed === null ? (a.by > 0 ? 0 : n - 1) : Math.max(0, Math.min(n - 1, s.pointed + a.by));
      return { ...s, pointed: at };
    }
    case 'ink': return { ...s, colour: !s.colour, opened: s.colour && s.opened !== null && !isKind(s.opened) ? null : s.opened };        // In Black closes the colours' choices: there are none to see
    case 'paint': {
      if (s.chosen === null) return s;                    // a colour belongs to the one she pressed
      const line = s.line.map((p, i) => (i === s.chosen ? pressed(p, a.press, pal) : p));
      return { ...s, line, colour: true };                // the choices, if open, stay open
    }
    case 'enter': return s.pointed === null ? s : reduce(s, { t: 'press', i: s.pointed }, shapes, pal);
  }
}
export { KINDS };
