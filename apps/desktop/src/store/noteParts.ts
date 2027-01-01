// A NOTE'S THREE PARTS (Nick, Dec 31, 5:41 pm: "It seems like there's no way currently to give the card a name or label. Cards need to be taggable"). What is kept is still ONE text, as it has always been:
// her name for the note is its first line, and her tags are its last line where that line is tags alone. The window (components/board/NoteWindow.tsx) shows each in a place of its own; the Board, Search, the phone and every
// file go on reading the one text, so nothing of hers has to be moved. `head` on the Card settles what the words alone can't: 'on' (she gave it a name, even with nothing under it), 'hid' (its name is kept and the Board does not show it) or 'off' (she took the name away).
import { shownLine } from './shownWords';
import { escapeTyped } from './hiddenMarks';

export interface NoteParts { name: string; body: string; tags: string[] }
export type NoteHead = 'on' | 'off' | 'hid' | undefined;
const NAME_MOST = 90;   // a longer first line is a paragraph, not a name
const ALONE = /^#\p{L}[\p{L}\p{M}\p{N}_/-]*$/u, LISTED = /^\s*(?:[-*+•>]|\\[->]|\d{1,3}[.)]|\[[ xX]?\])\s/;

/** Whether a line is her tags and nothing else. */
export const tagLine = (line: string): boolean => { if (!line.includes('#')) return false; const words = shownLine(line).shown.trim().split(/\s+/); return !!words[0] && words.every((w) => ALONE.test(w)); };
const lastOf = (lines: readonly string[]): number => { let n = lines.length - 1; while (n >= 0 && !lines[n].trim()) n -= 1; return n; };

/** Whether these words have a name at their head. `named`: a person's, a place's or a dealt step's Card, whose first line always is one. */
export function isNamed(text: string | undefined, named = false, head: NoteHead = undefined): boolean {
  const lines = (text ?? '').split('\n');
  if (!lines[0].trim() || head === 'off') return false;
  if (named || head === 'on' || head === 'hid') return true;
  const end = lastOf(lines), under = lines.slice(1, end > 0 && tagLine(lines[end]) ? end : undefined);
  return lines[0].length <= NAME_MOST && !LISTED.test(lines[0]) && !tagLine(lines[0]) && under.some((l) => !!l.trim());
}

/** Which line is her tags (the last one with words, where it is tags alone), or -1. */
const tagsAt = (lines: readonly string[], named: boolean, head: NoteHead): number => { const end = lastOf(lines); return end >= 0 && tagLine(lines[end]) && !(end === 0 && (named || head === 'on' || head === 'hid')) ? end : -1; };
export const tagsLine = (text: string | undefined, named = false, head: NoteHead = undefined): number => tagsAt((text ?? '').split('\n'), named, head);

export function noteParts(text: string | undefined, named = false, head: NoteHead = undefined): NoteParts {
  const lines = (text ?? '').split('\n'), end = lastOf(lines), tagged = tagsAt(lines, named, head) >= 0;
  const has = isNamed(text, named, head);
  return { name: has ? shownLine(lines[0]).shown.trim() : '', body: lines.slice(has ? 1 : 0, tagged ? end : undefined).join('\n'), tags: tagged ? shownLine(lines[end]).shown.trim().split(/\s+/).map((w) => w.slice(1)) : [] };
}

/** The one text again. A name is stored as typing would store it, so a star or a number sign in it stays what she typed. */
export function noteWords({ name, body, tags }: NoteParts): string {
  const said = name.replace(/\s+/g, ' ').trim(), rows = [...(said ? [escapeTyped(said, '', 0)] : []), ...(body || (!said && !tags.length) ? [body] : []), ...(tags.length ? [tags.map((t, i) => (i === 0 ? `\\#${t}` : `#${t}`)).join(' ')] : [])];
  return rows.join('\n');
}

/** What she typed for a tag, as a tag: no "#", no spaces; '' where it can't be one. */
export const asTag = (typed: string): string => { const w = typed.replace(/^#+/, '').trim().replace(/\s+/g, '-').replace(/[^\p{L}\p{M}\p{N}_/-]/gu, ''); return ALONE.test(`#${w}`) ? w.slice(0, 40) : ''; };
