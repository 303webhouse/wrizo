// RENAME EVERYWHERE ON A STORY (MOBILE-B, Dec 25; Fable, 2:20 am: "their Card changes with the words, in the same one Undo"). The name as their Card has it, wherever
// it stands as a whole name in this story's Sections (store/storyNames.ts's rule), and their Card's first line. A part of the name alone, and an Also Called, are left
// as they are. The writes are Find and Replace's own (../search/replace.ts): each Section through the store's patch, their marks moved with their words; one Undo
// puts back each Section that is still as the rename left it, and the Card.
import { flushNow, getJournalEntry, patchJournalEntry, saveBoardBoxes } from '../../store/persistence';
import { liveBoxes } from '../../store/boxTombstones';
import { marksOfSettings, marksPatch } from '../../store/partMarks';
import { afterReplace, restoreAfterReplace } from '../../store/markOps';
import { findNames } from '../../store/storyNames';
import { noteOwnAct, noteTakenBack, type OwnAct } from '../../store/ownAct';

export interface StoryRenamed { from: string; to: string; places: number; /** says how many Sections had changed since and were left */ undo: () => number }

const AN = /^the\s+/i;

/** the Card's first line as it stands, or null when there is no such Card */
function cardLine(board: string, card: string): string | null {
  const b = getJournalEntry(board);
  const box = b && liveBoxes(b.boxes).find((x) => x.id === card);
  return box ? (box.text ?? '').split('\n')[0] ?? '' : null;
}

/** the Card's first line, with the name in it changed; returns the line as it was, or null when there is no such Card */
function setCardName(board: string, card: string, from: string, to: string): string | null {
  const b = getJournalEntry(board);
  const box = b && liveBoxes(b.boxes).find((x) => x.id === card);
  if (!b || !box) return null;
  const rows = (box.text ?? '').split('\n'), was = rows[0] ?? '';
  rows[0] = was.includes(from) ? was.replace(from, () => to) : to;
  saveBoardBoxes(board, liveBoxes(b.boxes).map((x) => (x.id === card ? { ...x, text: rows.join('\n'), updatedAt: new Date().toISOString() } : x)));
  return was;
}

export function renameInStory(sections: readonly string[], board: string, card: string, from: string, typed: string): StoryRenamed | null {
  const to = typed.trim();
  if (!to || to === from) return null;
  flushNow();
  type Told = { start: number; removed: number; added: string }[];
  const steps: { id: string; before: string; after: string; held: ReturnType<typeof marksOfSettings>; told: Told }[] = [];
  let places = 0;
  for (const id of sections) {
    const e = getJournalEntry(id);
    if (!e || e.pageType === 'board') continue;
    const was = e.text ?? '';
    const found = findNames(was, [from]);
    if (!found.length) continue;
    let text = was;
    const told: Told = [];
    for (const m of [...found].reverse()) {
      const said = text.slice(m.at, m.end);
      // "the Warden" keeps the "the" that already stands before it
      const put = !AN.test(said) && AN.test(from) ? to.replace(AN, '') : to;
      const shout = said === said.toLocaleUpperCase() && said.replace(/[^\p{L}]/gu, '').length > 1;
      const added = shout ? put.toLocaleUpperCase() : put;
      text = text.slice(0, m.at) + added + text.slice(m.end);
      told.push({ start: m.at, removed: m.end - m.at, added });
    }
    const held = marksOfSettings(e.pageSettings);
    const moved = held.length ? afterReplace(was, held, told, new Date().toISOString()) : null;
    patchJournalEntry(id, text, moved ? marksPatch(e.pageSettings, moved.marks) : {});
    steps.push({ id, before: was, after: text, held, told });
    places += found.length;
  }
  const line = setCardName(board, card, from, to), after = cardLine(board, card);   // as it was, and as the rename leaves it
  flushNow();
  if (!places && line === null) return null;
  const undo = (): number => {
    flushNow();
    let left = 0;
    for (const s of steps) {
      const e = getJournalEntry(s.id);
      if (!e || (e.text ?? '') !== s.after) { left += 1; continue; }
      patchJournalEntry(s.id, s.before, s.held.length ? marksPatch(e.pageSettings, restoreAfterReplace(s.held, marksOfSettings(e.pageSettings), new Date().toISOString())) : {});
    }
    // the Card goes back only where the rename's own line still stands: a name she has typed there since is hers, as a changed Section is (Fable, Dec 25, 4:11 am)
    if (line !== null && after !== null && cardLine(board, card) === after) setCardName(board, card, to, from);
    flushNow();
    return left;
  };
  // Ctrl + Z and Ctrl + Y in her words know it too (store/ownAct.ts): the whole rename or none of it
  const words = (way: 'before' | 'after'): Record<string, string> => Object.fromEntries(steps.map((s) => [s.id, s[way]]));
  const all = (way: 'before' | 'after'): boolean => { flushNow(); return steps.every((s) => (getJournalEntry(s.id)?.text ?? null) === s[way]); };
  const act: OwnAct = {
    before: words('before'), after: words('after'),
    undo: () => all('after') && undo() === 0,
    redo: () => {
      if (!all('before')) return false;
      for (const s of steps) { const e = getJournalEntry(s.id), marks = marksOfSettings(e?.pageSettings); patchJournalEntry(s.id, s.after, e && marks.length ? marksPatch(e.pageSettings, afterReplace(s.before, marks, s.told, new Date().toISOString()).marks) : {}); }
      if (line !== null && cardLine(board, card) === line) setCardName(board, card, from, to);
      flushNow();
      return true;
    },
  };
  if (steps.length) noteOwnAct(act);
  return { from, to, places, undo: () => { const left = undo(); if (!left) noteTakenBack(act); return left; } };
}
