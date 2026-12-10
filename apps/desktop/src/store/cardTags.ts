import { cache } from './persistence/core';
import { getSystemKind } from './persistence/systemBoards';
import { liveBoxes } from './boxTombstones';
import { escapeTyped } from './hiddenMarks';
import { closeMark, readEscapes, readLead, readMarks } from './markRuns';
import type { JournalEntry } from '../types';

// TAGS ARE HER WORDS (T1; the notes brief of Dec 9, and Fable's rulings of 4:53 pm). A tag is "#" and a letter, then letters, digits, "-", "_" or "/". It counts only at a line's start or after a space or an
// opening mark, read from what the Card SHOWS: what she types is stored with a backslash in places ("\#idea" at a line's start, "\_"), and words from the phone or from older copies have none; both read.
// Text Cards only, photo captions among them: never a Page's words, a Board's or a Section's name, a ported Card (a copy of a Page's words) or the Trash. NOTHING IS SAVED: every list is built when asked,
// from the cache in memory (walked in place, never copied), and no key in a Page asks.

/** One tag where it sits. `tag` is as typed, without the "#"; `key` folds case. `parts` are the ranges of the STORED words that make up what shows (a formatting mark inside a tag is not part of it). */
export interface TagAt { key: string; tag: string; from: number; to: number; parts: [number, number][] }
export interface HerTag { key: string; tag: string; count: number; boards: string[] }
export interface TagCard { boardId: string; boxId: string; at: TagAt[] }

export const tagKey = (tag: string): string => tag.replace(/^#/, '').normalize('NFC').toLowerCase();

const TAG = /(?<=^|[\s([{"'“‘«])#\p{L}[\p{L}\p{M}\p{N}_/-]*/gu;

/** Every tag in one Card's stored words, in order. */
export function tagsIn(words: string): TagAt[] {
  const out: TagAt[] = [];
  if (!words.includes('#')) return out;
  let start = 0;
  for (const line of words.split('\n')) {
    if (line.includes('#')) {
      const lead = readLead(line).length;
      const rest = line.slice(lead);
      const escapes = new Set(readEscapes(rest));
      const marks = new Set<number>();
      for (const r of readMarks(rest)) {
        for (let k = 0; k < r.mark.length; k++) marks.add(r.open + k);
        for (let k = 0; k < closeMark(r).length; k++) marks.add(r.close + k);
      }
      let shown = '';
      const at: number[] = [];   // where each shown character sits in `rest`
      for (let i = 0; i < rest.length; i++) if (!escapes.has(i) && !marks.has(i)) { shown += rest[i]; at.push(i); }
      for (const m of shown.matchAll(TAG)) {
        const parts: [number, number][] = [];
        for (let j = m.index; j < m.index + m[0].length; j++) {
          const first = start + lead + at[j] - (escapes.has(at[j] - 1) ? 1 : 0);   // an escape's backslash belongs to the character it escapes
          const end = start + lead + at[j] + 1;
          const last = parts[parts.length - 1];
          if (last && last[1] === first) last[1] = end; else parts.push([first, end]);
        }
        const tag = m[0].slice(1);
        out.push({ key: tagKey(tag), tag, from: parts[0][0], to: parts[parts.length - 1][1], parts });
      }
    }
    start += line.length + 1;
  }
  return out;
}

/** The stored words with one tag replaced ("" takes it out). Only what the chip shows changes; formatting marks stay. The new words are stored as typing would store them. */
export function rewriteTag(words: string, at: TagAt, replacement: string): string {
  let out = words;
  for (let i = at.parts.length - 1; i >= 0; i--) {
    const [a, b] = at.parts[i];
    out = out.slice(0, a) + (i === 0 && replacement ? escapeTyped(replacement, words, a) : '') + out.slice(b);
  }
  return out;
}

const readsTags = (e: JournalEntry): boolean => e.pageType === 'board' && !e.deletedAt && getSystemKind(e) !== 'trash';

function eachTaggedCard(visit: (board: JournalEntry, boxId: string, at: TagAt[]) => void): void {
  for (const board of cache.journalEntries) {
    if (!readsTags(board)) continue;
    for (const box of liveBoxes(board.boxes)) {
      if (box.kind !== 'text' || box.sourceEntryId || !box.text || !box.text.includes('#')) continue;
      const at = tagsIn(box.text);
      if (at.length) visit(board, box.id, at);
    }
  }
}

/** Her tags, most used first. The shown spelling is the one on the most recently changed Board; `count` is Cards, not times written. */
export function herTags(skip?: { boardId: string; boxId: string }): HerTag[] {
  const found = new Map<string, { tag: string; changed: string; count: number; boards: Set<string> }>();
  eachTaggedCard((board, boxId, at) => {
    if (skip && skip.boxId === boxId && skip.boardId === board.id) return;
    const changed = board.updatedAt ?? '';
    for (const key of new Set(at.map((t) => t.key))) {
      const spelt = [...at].reverse().find((t) => t.key === key)!.tag;
      const have = found.get(key);
      if (!have) { found.set(key, { tag: spelt, changed, count: 1, boards: new Set([board.id]) }); continue; }
      have.count += 1;
      have.boards.add(board.id);
      if (changed >= have.changed) { have.tag = spelt; have.changed = changed; }
    }
  });
  return [...found].map(([key, v]) => ({ key, tag: v.tag, count: v.count, boards: [...v.boards] })).sort(mostUsed);
}
const mostUsed = (a: HerTag, b: HerTag): number => b.count - a.count || a.key.localeCompare(b.key);

// ---- T2: what the "#" list in a Card's editor reads (components/board/TagPicker.tsx) ----

/** The tag being typed: "#" and what follows it, ending at the caret. Read by asking what the words would be with one more letter there, so the bare "#" and both stored forms answer alike. */
export function typingTag(words: string, caret: number): (TagAt & { query: string }) | null {
  const found = tagsIn(words.slice(0, caret) + 'a' + words.slice(caret)).find((t) => t.to === caret + 1);
  if (!found) return null;
  const parts = found.parts.map(([a, b]) => [a, b] as [number, number]);
  const last = parts[parts.length - 1];
  last[1] -= 1;
  if (last[1] <= last[0]) parts.pop();
  const tag = found.tag.slice(0, -1);
  return { key: tagKey(tag), tag, query: tag, from: parts[0][0], to: caret, parts };
}

/** Her tags as offered from inside one Card: every other Card from the cache, and this one from the words in front of her, without the tag she is typing (it starts at `typing`). */
export function tagsFor(boardId: string, boxId: string, words: string, typing: number): HerTag[] {
  const all = herTags({ boardId, boxId });
  const mine = tagsIn(words).filter((t) => t.from !== typing);
  for (const key of new Set(mine.map((t) => t.key))) {
    const spelt = [...mine].reverse().find((t) => t.key === key)!.tag;
    const have = all.find((t) => t.key === key);
    if (have) { have.count += 1; have.tag = spelt; }
    else all.push({ key, tag: spelt, count: 1, boards: [boardId] });
  }
  return all.sort(mostUsed);
}

/** What the list offers for what she has typed: her tags that start with it, and whether "New tag" stands (she has typed something no tag of hers is). */
export function offerTags(all: HerTag[], query: string, most = 6): { tags: HerTag[]; fresh: boolean } {
  const key = tagKey(query);
  return { tags: all.filter((t) => t.key.startsWith(key)).slice(0, most), fresh: key !== '' && !all.some((t) => t.key === key) };
}

/** Every Card that says this tag, with where it sits in each. */
export function cardsWithTag(tag: string): TagCard[] {
  const key = tagKey(tag);
  const out: TagCard[] = [];
  eachTaggedCard((board, boxId, at) => {
    const mine = at.filter((t) => t.key === key);
    if (mine.length) out.push({ boardId: board.id, boxId, at: mine });
  });
  return out;
}
