// SILHOUETTES: THE TRAY'S STATE, WITHOUT ITS LOOKS (INK, Dec 23; silhouettes brief, section 3 and the 9:05 pm box). PURE: one reducer, so the tray's screen is only a drawing of it and the checks can press everything without a browser.
// She points at a person (the open Card's Portrait tries it on: tried.ts), presses one (it is the one; its seven parts are shown, each with a padlock), locks a part (Roll Again keeps it and throws the rest), presses a world (a locked part with no place in it is let go),
// presses a part's picture to pick among all the shapes of that part on the person she has, and goes back one throw with the arrow. Keep is not here: it saves something new and waits for Nick (S1).
import { isQuiet, letGo, locksFor, throwTwelve, fits, KINDS, WORLDS, type Kind, type Locks, type Person, type Worlds } from './throw';
import { SHAPES } from './shapes';
import { PALETTES } from './palettes';
import { blackOf, paintLine, pressed, type Palettes, type Press } from './colours';
import type { ShapeSet } from './types';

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
  /** the part whose shapes are open to pick from, or null */
  opened: Kind | null;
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
  | { t: 'open'; kind: Kind | null }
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
/** the person the open Card's Portrait tries on: the one she points at, and nobody once she points away */
export const triedOf = (s: TrayState): Person | null => { const p = s.pointed !== null ? s.line[s.pointed] ?? null : null; return p && !s.colour ? blackOf(p) : p; };
/** the sheet as she sees it: in black, nobody has her colours */
export const shown = (s: TrayState): Person[] => (s.colour ? s.line : s.line.map(blackOf));
/** the shapes she may pick for one part of a person: every shape of that kind that still goes with the other six in the worlds pressed (`none` where a part may be none) */
export function options(p: Person, kind: Kind, worlds: Worlds, shapes: ShapeSet = SHAPES): string[] {
  const names = kind === 'build' ? Object.keys(shapes.builds) : Object.keys(shapes[({ face: 'faces', hair: 'hair', beard: 'beards', hat: 'hats', clothes: 'clothes', item: 'items' } as const)[kind]] as object);
  if (kind === 'hair' || kind === 'beard' || kind === 'hat' || kind === 'item') names.push('none');
  return names.filter((id) => fits({ ...p, [kind]: id }, worlds, shapes, true));      // what she picks herself may come from any world; what never goes together still does not
}

export function reduce(s: TrayState, a: TrayAction, shapes: ShapeSet = SHAPES, pal: Palettes = PALETTES): TrayState {
  switch (a.t) {
    case 'roll': {
      if (quiet(s, shapes)) return s;
      const keep = locksFor(worldsArg(s), s.locks, shapes);
      const line = thrown(s, keep, s.line, shapes, pal);
      return { ...s, before: [...s.before, s.line], line, locks: keep, released: [], chosen: null, pointed: null, opened: null, count: s.count + 1 };
    }
    case 'point': return s.pointed === a.i ? s : { ...s, pointed: a.i };
    case 'press': return a.i < 0 || a.i >= s.line.length ? s : { ...s, chosen: a.i, pointed: a.i, opened: null };
    case 'lock': {
      if (s.chosen === null) return s;                    // a padlock belongs to the picture of a part of the one she pressed
      const next = { ...s.locks };
      if (next[a.kind] !== undefined) delete next[a.kind]; else next[a.kind] = s.line[s.chosen][a.kind];
      return { ...s, locks: next, released: s.released.filter((k) => k !== a.kind) };
    }
    case 'world': {
      if (a.letter.length !== 1 || !WORLDS.includes(a.letter)) return s;          // one of the thirteen letters, or nothing
      const set = new Set(s.worlds); if (set.has(a.letter)) set.delete(a.letter); else set.add(a.letter);
      const worlds = [...set].sort().join('');
      const gone = letGo(worlds || null, s.locks, shapes);
      return { ...s, worlds, locks: locksFor(worlds || null, s.locks, shapes), released: gone };
    }
    case 'back': {
      if (!s.before.length) return s;
      const line = s.before[s.before.length - 1];
      return { ...s, line, before: s.before.slice(0, -1), chosen: null, pointed: null, opened: null };
    }
    case 'open': return s.chosen === null ? s : { ...s, opened: s.opened === a.kind ? null : a.kind };
    case 'pick': {
      if (s.chosen === null) return s;
      const now = s.line[s.chosen], next = { ...now, [a.kind]: a.id } as Person;
      if (!options(now, a.kind, worldsArg(s), shapes).includes(a.id)) return s;
      const line = s.line.map((p, i) => (i === s.chosen ? { ...next, colours: p.colours } : p));
      return { ...s, line, locks: s.locks[a.kind] !== undefined ? { ...s.locks, [a.kind]: a.id } : s.locks, opened: null };     // a part she has locked and then picked is locked to the new one
    }
    case 'arrow': {
      if (!s.line.length) return s;
      const at = s.pointed === null ? (a.by > 0 ? 0 : s.line.length - 1) : Math.max(0, Math.min(s.line.length - 1, s.pointed + a.by));
      return { ...s, pointed: at };
    }
    case 'ink': return { ...s, colour: !s.colour };
    case 'paint': {
      if (s.chosen === null) return s;                    // a colour belongs to the one she pressed
      const line = s.line.map((p, i) => (i === s.chosen ? pressed(p, a.press, pal) : p));
      return { ...s, line, colour: true };
    }
    case 'enter': return s.pointed === null ? s : reduce(s, { t: 'press', i: s.pointed }, shapes, pal);
  }
}
export { KINDS };
