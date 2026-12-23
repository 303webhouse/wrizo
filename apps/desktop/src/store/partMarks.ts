// A SECTION'S SPLIT AND JOIN, FOR HER MARKS (INK, Dec 23; Marks tip 0, Fable's brief 8:30 am, section 4: "a Section's split and join calling yours"). The pure part: reorg/parts.ts calls these three and writes what they give back.
// Each Section is its own entry with its own `pageSettings`, so its marks are `pageSettings.marks` of THAT entry. The engine (store/marks.ts: `splitMarks`, `joinMarks`, `locate`) does the work; this file only reads a Section's marks off its settings and says how a cut and a seam are handled.
//   SPLIT   the marks whose words went below the cut go with them; a mark across the cut becomes two (the engine's rule); a delete stamp stays above. The tail is a NEW Section, so it gets `right` and nothing else of the source's marks (parts.ts's `inheritedSettings` strips `marks`, or the tail would carry every one of them).
//   JOIN    the Section above keeps its marks and takes the lower one's, with their hints moved over the words above and the joiner. A lower mark whose id the upper already holds (a copied Section) is given a made one, never dropped.
//   UNDO    a split's undo is a join with no joiner; a join's undo is a split at the seam, so a mark made since goes where its words stand. Neither is a snapshot: a mark made after the join, in either half, is not lost.
//   A join may bring the list over the cap (200): none is dropped (her remarks are never dropped); the cap stops making more.
import { joinMarks, locate, readPageMarks, splitMarks, type Stored } from './marks';

/** A Section's marks, read safely off its settings. */
export const marksOfSettings = (ps: unknown): Stored[] => readPageMarks(ps && typeof ps === 'object' ? (ps as Record<string, unknown>).marks : undefined);

/** The settings with `marks` set to `list`; the key is ABSENT (never an empty list) when there is nothing to keep, as every per-Section key is. The same object back when nothing changes. */
export function withMarks<S extends object>(ps: S | null | undefined, list: readonly Stored[]): S | undefined {
  const base = (ps ?? undefined) as (S & { marks?: Stored[] }) | undefined;
  const had = base?.marks;
  if (list.length === 0) {
    if (!base || had === undefined) return base;
    const { marks, ...rest } = base; void marks;
    return rest as unknown as S;
  }
  if (had && JSON.stringify(had) === JSON.stringify(list)) return base;
  return { ...(base ?? {}), marks: [...list] } as unknown as S;
}

/** `{}` when the Section's marks are what `list` says already (a Section that has none gets no key at all, not `pageSettings: undefined`); else the one key to spread into a save. */
export function marksPatch<S extends object>(ps: S | null | undefined, list: readonly Stored[]): { pageSettings?: S } {
  const next = withMarks(ps, list);
  return next === (ps ?? undefined) ? {} : { pageSettings: next };
}

/** The words cut at `cut`: the marks above and the marks below. `text` is the words as they stood before the cut. */
export function splitSectionMarks(text: string, marks: readonly Stored[], cut: number, at: string = new Date().toISOString()): { left: Stored[]; right: Stored[] } {
  if (marks.length === 0) return { left: [], right: [] };
  const { left, right } = splitMarks(text, marks, locate(text, marks), cut);
  // A MARK THAT LEFT THIS SECTION IS A DELETE HERE. Marks join by id (store/carryMarks.ts, and the save's own guard in persistence/journal.ts), so a list that merely LACKS an id is read as "never heard of it" and the stored copy brings it back (found on the
  // hosted run, Dec 23: a split's `low` came back in the head). A stamp says it went, to this device's own guard and to the other device's older copy alike.
  const have = new Set(left.map((m) => m.id));
  const gone: Stored[] = marks.filter((m) => !m.gone && !have.has(m.id)).map((m) => ({ id: m.id, at, gone: true as const }));
  return { left: gone.length ? [...left, ...gone] : left, right };
}

/** The lower Section's marks put onto the upper's. `joiner` is what the join wrote between the two bodies of words. */
/** A mark the join gave a MADE id (`top~j`: it clashed with the upper Section's own `top`) goes home under the id it came with when the join is undone: the Section that comes back still holds its own `top`, and she would have two on one word. */
export const unclash = (marks: readonly Stored[]): Stored[] => marks.map((m) => (/(~j)+$/.test(m.id) ? { ...m, id: m.id.replace(/(~j)+$/, '') } : m));

export function joinSectionMarks(above: string, aboveMarks: readonly Stored[], belowMarks: readonly Stored[], joiner: string): Stored[] {
  if (belowMarks.length === 0) return [...aboveMarks];
  // a mark coming back to the Section it left (an Undo of a split) takes its own id again: the stamp it left here is dropped, not made into a clash
  const home = new Set(belowMarks.filter((m) => !m.gone).map((m) => m.id));
  const keep = aboveMarks.filter((m) => !(m.gone && home.has(m.id)));
  // and it comes back NEWER than the stamp it replaces: the stored copy still holds that stamp, and the newer of two copies of one id wins (mergeMarks), so a mark older than its own stamp would be put out again
  const stamps = new Map(aboveMarks.filter((m) => m.gone).map((m) => [m.id, m.at]));
  const back = belowMarks.map((m) => {
    const st = !m.gone ? stamps.get(m.id) : undefined;
    return st !== undefined && m.at <= st ? { ...m, at: new Date(Date.parse(st) + 1).toISOString() } : m;
  });
  return joinMarks(above, keep, back, joiner);
}

/** What a join wrote between the words above and the words below: the stretch of `joined` that is neither. When the join changed the seam itself (a closing mark peeled) there is no such stretch and the answer is the empty string: the places are only hints, `locate` reads the words. */
export function joinerOf(above: string, below: string, joined: string): string {
  return joined.startsWith(above) && joined.endsWith(below) && joined.length >= above.length + below.length
    ? joined.slice(above.length, joined.length - below.length)
    : '';
}
