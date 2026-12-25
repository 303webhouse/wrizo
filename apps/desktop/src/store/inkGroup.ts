// VISUAL 5.3 - GROUP (Nick's yes of Dec 24: "the drawing remembers which strokes belong together"). PURE. One short id that the strokes of a group share; nothing else is kept: not who, not when, no name.
// A group is moved, turned, ordered, lined up, copied and deleted as one thing, because a catch of any of it takes all of it (ink/inkSelect.ts, and the drawing's own double press in Draft and Revise).
import type { Stroke } from '../types';

const ID = /^[A-Za-z0-9-]{1,40}$/;
/** the group a stroke belongs to, as read: a short plain id on a stroke of ink, else none */
export const groupOf = (s: Stroke | undefined): string | null => (s && !s.eraser && typeof s.group === 'string' && ID.test(s.group) ? s.group : null);
export const newGroup = (): string => Math.random().toString(36).slice(2, 10);
const ink = (strokes: Stroke[], indices: number[]) => indices.filter((i) => strokes[i] && !strokes[i].eraser);

/** what was caught, with every stroke of any group it touched */
export function withGroups(strokes: Stroke[], indices: number[]): number[] {
  const want = new Set(indices.map((i) => groupOf(strokes[i])).filter(Boolean));
  if (!want.size) return indices;
  const out = new Set(indices);
  strokes.forEach((s, i) => { const g = groupOf(s); if (g && want.has(g)) out.add(i); });
  return [...out].sort((a, b) => a - b);
}
/** the one group that all the taken ink is, or null */
export function oneGroup(strokes: Stroke[], indices: number[]): string | null {
  const taken = ink(strokes, indices), g = taken.length ? groupOf(strokes[taken[0]]) : null;
  return g && taken.every((i) => groupOf(strokes[i]) === g) ? g : null;
}
/** make them one: every taken stroke of ink gets the same new id (groups among them become part of it); null where there is nothing to join */
export function groupStrokes(strokes: Stroke[], indices: number[], id: string = newGroup()): Stroke[] | null {
  const taken = new Set(ink(strokes, indices));
  if (taken.size < 2 || oneGroup(strokes, indices)) return null;
  return strokes.map((s, i) => (taken.has(i) ? { ...s, group: id } : s));
}
/** take them apart: the word goes from each, and nothing else of the stroke changes; null where nothing taken is in a group */
export function ungroupStrokes(strokes: Stroke[], indices: number[]): Stroke[] | null {
  const taken = new Set(ink(strokes, indices).filter((i) => groupOf(strokes[i])));
  if (!taken.size) return null;
  return strokes.map((s, i) => { if (!taken.has(i)) return s; const { group: _gone, ...rest } = s; return rest; });
}
/** copies (at these places) stay grouped as they were, each group under an id of its own: the copy and what it was copied from are never one */
export function regrouped(strokes: Stroke[], indices: number[], id: () => string = newGroup): Stroke[] {
  const made = new Map<string, string>(), copies = new Set(indices);
  return strokes.map((s, i) => {
    const g = copies.has(i) ? groupOf(s) : null;
    if (!g) return s;
    if (!made.has(g)) made.set(g, id());
    return { ...s, group: made.get(g)! };
  });
}
