// WHAT HER PRESSES DO TO THE LIST (INK, Dec 23; Marks tip 1, Fable's brief 8:53 am, section 2). PURE, like marks.ts and markActs.ts: a function of the words, the list, where each mark stands, and what she pressed. Nothing here reads a store, a clock or the page;
// the caller gives the time and the new id, and writes what comes back. Each press returns the new list and the ACT it was (store/markActs.ts), so Ctrl Z can take just that mark back.
//   PAINT    a colour pressed over selected words: new words become a mark; the words of a mark (exactly its stretch) with ANOTHER colour recolour it; with the SAME colour a plain highlight comes off; a mark with her words on it is not taken off by a colour (`comment`: the box opens, tip 2).
//   RECOLOUR the box's three colours, on one mark by id.   BIN  one mark by id (a delete stamp: the other device learns it).   The cap (200) stops a NEW mark, never a recolour or a bin.
//   Edges: the stretch is trimmed of the space and line breaks at its ends (a highlight never starts or ends on a space); an empty or all-space selection makes nothing.
import { afterEdit, atMarkCap, clearMark, locate, makeMark, NOTE_CAP, type Mark, type Placed, type Stored } from './marks';
import { actOf, type MarkAct } from './markActs';

export type MarkColour = 1 | 2 | 3;
export interface Pressed { marks: Stored[]; placed: Placed; act: MarkAct | null; /** why nothing was made: the cap, nothing to mark, or a comment stands there (tip 2 opens its box) */ refused?: 'cap' | 'empty' | 'comment'; /** the mark the press made, recoloured or took off */ id?: string }

const isLive = (m: Stored): m is Mark => !m.gone;

/** `[start, end)` with the space and line breaks at its two ends left out; null when nothing is left. */
export function trimmed(text: string, start: number, end: number): { start: number; end: number } | null {
  let a = Math.max(0, Math.min(start, end)), b = Math.min(text.length, Math.max(start, end));
  while (a < b && /\s/.test(text[a])) a += 1;
  while (b > a && /\s/.test(text[b - 1])) b -= 1;
  return b > a ? { start: a, end: b } : null;
}

/** A colour pressed over the words [start, end). `id` is the id a NEW mark would take; `at` the time of the press. */
export function paint(text: string, marks: readonly Stored[], placed: Placed, start: number, end: number, c: MarkColour, id: string, at: string): Pressed {
  const span = trimmed(text, start, end);
  const keep = { marks: marks as Stored[], placed, act: null as MarkAct | null };
  if (!span) return { ...keep, refused: 'empty' };
  const hit = marks.find((m): m is Mark => isLive(m) && placed[m.id]?.start === span.start && placed[m.id]?.end === span.end);
  if (hit) {
    if (hit.c === c) {
      if (typeof hit.note === 'string' && hit.note !== '') return { ...keep, refused: 'comment', id: hit.id };
      return bin(text, marks, hit.id, at);
    }
    return recolour(text, marks, hit.id, c, at);
  }
  if (atMarkCap(marks)) return { ...keep, refused: 'cap' };
  const made = makeMark(text, span.start, span.end, c, id, at);
  if (!made) return { ...keep, refused: 'empty' };
  const next = [...marks, made];
  return { marks: next, placed: locate(text, next), act: actOf(id, null, made), id };
}

/** One mark made another colour. Nothing when it already is that colour or is not there. */
export function recolour(text: string, marks: readonly Stored[], id: string, c: MarkColour, at: string): Pressed {
  const was = marks.find((m): m is Mark => m.id === id && isLive(m));
  if (!was || was.c === c) return { marks: marks as Stored[], placed: locate(text, marks), act: null, id };
  const now: Mark = { ...was, c, at };
  const next = marks.map((m) => (m === was ? now : m));
  return { marks: next, placed: locate(text, next), act: actOf(id, was, now), id };
}

/** One mark taken off: a delete stamp in its place (the other device must be told). Nothing when it is not there. */
export function bin(text: string, marks: readonly Stored[], id: string, at: string): Pressed {
  const was = marks.find((m): m is Mark => m.id === id && isLive(m));
  if (!was) return { marks: marks as Stored[], placed: locate(text, marks), act: null, id };
  const stamp = clearMark(was, at);
  const next = marks.map((m) => (m === was ? stamp : m));
  return { marks: next, placed: locate(text, next), act: actOf(id, was, stamp), id };
}

/** The live marks in the order they run down the words (where each stands now); a mark whose words are gone is put last, in the order it was made. */
export function runOrder(marks: readonly Stored[], placed: Placed): Mark[] {
  const live = marks.filter(isLive);
  const standing = live.filter((m) => placed[m.id]).sort((a, b) => (placed[a.id]!.start - placed[b.id]!.start) || (placed[a.id]!.end - placed[b.id]!.end) || (a.at < b.at ? -1 : a.at > b.at ? 1 : 0));
  const gone = live.filter((m) => !placed[m.id]).sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0));
  return [...standing, ...gone];
}


// ---- HER WORDS ON A MARK, A COMMENT (Marks tip 2; Nick, Dec 23: "her own remarks/notes on her writing" are a Comment) ------------------------------------------------------------------------------------------------------------------
/** A mark is a Comment when it carries words of hers. */
export const isComment = (m: Stored): m is Mark => !m.gone && typeof (m as Mark).note === 'string' && (m as Mark).note !== '';

/** The most characters a Comment holds (the engine's cap, handed on so a screen need not read the engine). */
export { NOTE_CAP };

// ---- WORDS CHANGED BEHIND THE EDITOR (Find and Replace; Fable's 9:41 am, tip 1 item 3: "say what happens to it, with a check each") ---------------------------------------------------------------------------------------------------
/** The marks after a Replace wrote its finds (one told edit each, last place first, so the places above stay true): each mark moves with its words, as it does for her typing; a plain highlight whose words the replace changed goes (a stamp), and is handed back as `cut` so the Replace's own Undo can bring it back; a Comment stays. */
export function afterReplace(before: string, marks: readonly Stored[], edits: ReadonlyArray<{ start: number; removed: number; added: string }>, at: string): { marks: Stored[]; cut: Mark[] } {
  let text = before, list: Stored[] = marks as Stored[], cut: Mark[] = [];
  for (const e of edits) {
    const next = text.slice(0, e.start) + e.added + text.slice(e.start + e.removed);
    const r = afterEdit(text, next, list, locate(text, list), at, e);
    list = r.marks; cut = [...cut, ...r.cut]; text = next;
  }
  return { marks: list, cut };
}
/** The Replace's Undo put the words back: every mark the Replace changed or took goes back as it was before (under its own id, newer than the stamp it left, so the merge does not put it out again); a mark the Replace did not touch, and any she made since, stand. */
export function restoreAfterReplace(before: readonly Stored[], now: readonly Stored[], at: string): Stored[] {
  const same = (a: Stored, b: Stored) => JSON.stringify(a) === JSON.stringify(b);
  const live = (before as Stored[]).filter((m) => !m.gone);
  const kept = (now as Stored[]).filter((m) => !live.some((b) => b.id === m.id));
  const put = live.map((b) => { const n = (now as Stored[]).find((m) => m.id === b.id); return n && same(n, b) ? n : { ...b, at }; });
  return [...kept, ...put];
}

/** Her words put on the mark `id` (a plain highlight becomes a Comment; empty words make it a plain highlight again). The key is ABSENT when there are none, as the engine writes it. Nothing when the words are what they were or the mark is not there. No act: the box records ONE act for a burst of typing (`noteAct`). */
export function setNote(text: string, marks: readonly Stored[], id: string, note: string, at: string): Pressed {
  const was = marks.find((m): m is Mark => m.id === id && isLive(m));
  const typed = note.slice(0, NOTE_CAP);
  // two wordings kept together are longer than one typed: she may shorten them without losing the rest, but not grow them
  const long = was?.note?.length ?? 0, next = long > NOTE_CAP ? note.slice(0, long) : typed;
  if (!was || (was.note ?? '') === next) return { marks: marks as Stored[], placed: locate(text, marks), act: null, id };
  const now: Mark = { ...was, at };
  if (next === '') delete now.note; else now.note = next;
  const list = marks.map((m) => (m === was ? now : m));
  return { marks: list, placed: locate(text, list), act: null, id };
}

/** The one Undo step for a box that was open: what the mark was when it opened and what it is now. Null when it is the same. */
export const noteAct = (id: string, before: Stored | null, after: Stored | null): MarkAct | null => actOf(id, before, after);

/** The numbers of her Comments, counted down the page from 1: only a Comment whose words stand has one; a plain highlight has none; they recount themselves as marks come and go. */
export function numbers(marks: readonly Stored[], placed: Placed): Record<string, number> {
  const out: Record<string, number> = {};
  let n = 0;
  for (const m of runOrder(marks, placed)) if (isComment(m) && placed[m.id]) out[m.id] = (n += 1);
  return out;
}
