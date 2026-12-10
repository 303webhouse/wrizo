import { cache } from './persistence/core';
import { flushNow, getJournalEntry, saveBoardBoxes } from './persistence';
import { flushAll } from './flushRegistry';
import { liveBoxes } from './boxTombstones';
import { withCardText } from './textMarks';
import { cardsWithTag, herTags, rewriteTag, tagKey, tagsIn, type HerTag } from './cardTags';
import type { Box, TextMark } from '../types';

// RENAME AND MERGE A TAG (T3; the notes brief of Dec 9). A tag lives only in her words, so renaming one rewrites that word in every Card that says it (cardTags.ts says which, and where it sits in the
// stored words); renaming it to a tag she already has is a Merge. Each act is one step to Undo, and an Undo restores only when every Card it wrote is still as it wrote it; otherwise it writes nothing.
// NOTHING NEW IS SAVED: a Card's words, through the Board's own save, and no stamp on the Card (typing a word does not stamp one either). An open Board takes the change (board/useBoardTakes.ts), so the
// editors' unsaved words are saved first: what she has just typed is rewritten with the rest instead of undoing it.

const NAME = /^\p{L}[\p{L}\p{M}\p{N}_/-]*$/u;

/** The name as a tag's name, without the "#"; null when it is no tag. */
export function tagName(typed: string): string | null {
  const name = typed.trim().replace(/^#/, '');
  return NAME.test(name) ? name : null;
}

interface Written { boardId: string; boxId: string; before: string; beforeMarks?: TextMark[]; after: string }
export interface TagStep { from: string; to: string; cards: Written[] }

/** Write these words into these Cards, one save for each Board. */
function writeCards(changes: Map<string, Map<string, (box: Box) => Box>>): void {
  for (const [boardId, byBox] of changes) {
    const board = getJournalEntry(boardId);
    if (!board) continue;
    saveBoardBoxes(boardId, liveBoxes(board.boxes).map((box) => byBox.get(box.id)?.(box) ?? box));
  }
  flushNow();
}

const note = (changes: Map<string, Map<string, (box: Box) => Box>>, boardId: string, boxId: string, change: (box: Box) => Box): void => {
  const byBox = changes.get(boardId) ?? new Map<string, (box: Box) => Box>();
  byBox.set(boxId, change);
  changes.set(boardId, byBox);
};

/** Give each of these Cards the words `next` makes of it. Null when no Card's words change. */
export function rewriteCards(cards: readonly { boardId: string; boxId: string }[], next: (box: Box) => string): Omit<TagStep, 'from' | 'to'> | null {
  flushAll();
  const written: Written[] = [];
  const changes = new Map<string, Map<string, (box: Box) => Box>>();
  for (const { boardId, boxId } of cards) {
    const box = liveBoxes(getJournalEntry(boardId)?.boxes).find((b) => b.id === boxId);
    if (!box) continue;
    const before = box.text ?? '';
    const after = next(box);
    if (after === before) continue;
    written.push({ boardId, boxId, before, beforeMarks: box.textMarks, after });
    note(changes, boardId, boxId, (b) => withCardText(b, after));
  }
  if (!written.length) return null;
  writeCards(changes);
  return { cards: written };
}

/** The words with every place this tag sits rewritten ("" takes it out), from the last one back so the earlier places hold. */
export function withTag(words: string, tag: string, replacement: string): string {
  const key = tagKey(tag);
  let out = words;
  for (const place of tagsIn(words).filter((t) => t.key === key).reverse()) out = rewriteTag(out, place, replacement);
  return out;
}

/** Rewrite the tag `from` as `to` in every Card that says it. Null when `to` is no tag or no Card's words change. */
export function renameTag(from: string, to: string): TagStep | null {
  const name = tagName(to);
  if (!name) return null;
  flushAll();   // what she has just typed is read too
  const done = rewriteCards(cardsWithTag(from), (box) => withTag(box.text ?? '', from, `#${name}`));
  return done ? { from: from.replace(/^#/, ''), to: name, cards: done.cards } : null;
}

/** Put every Card of the step back. False, writing nothing, when any of them has changed since. */
export function undoTag(step: Pick<TagStep, 'cards'>): boolean {
  flushAll();
  const changes = new Map<string, Map<string, (box: Box) => Box>>();
  for (const card of step.cards) {
    const box = liveBoxes(getJournalEntry(card.boardId)?.boxes).find((b) => b.id === card.boxId);
    if (!box || (box.text ?? '') !== card.after) return false;
    note(changes, card.boardId, card.boxId, (b) => {
      const back = withCardText(b, card.before);
      if (card.beforeMarks) back.textMarks = card.beforeMarks; else delete back.textMarks;
      return back;
    });
  }
  writeCards(changes);
  return true;
}

/** A Board's name line as stored, read in place: the store's own getter copies the whole Board, Cards and all, and the list asks for every row. */
export const boardWords = (id: string): string => cache.journalEntries.find((e) => e.id === id)?.text ?? '';

// HER TAGS, KEPT UNTIL A BOARD CHANGES. The store tells every screen after any save, a Page's among them, and reading every Card each time would cost her typing. A Board that is written gets a new list
// of boxes, so the same lists (and names) mean the same tags.
let seen: unknown[] = [];
let kept: HerTag[] = [];

export function tagList(): HerTag[] {
  const now: unknown[] = [];
  for (const e of cache.journalEntries) if (e.pageType === 'board') now.push(e.id, e.boxes, e.deletedAt, e.text);
  if (now.length !== seen.length || now.some((v, i) => v !== seen[i])) {
    seen = now;
    kept = herTags();
  }
  return kept;
}
