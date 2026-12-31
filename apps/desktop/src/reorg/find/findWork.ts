// FIND OR DO, "IN YOUR WORK" (TRUST; piece J, Dec 25): her people first, then her words on a Page, then a Card on a Board; a few of each. Read from the store as she types; nothing is saved.
import { getJournalEntries, getProject, getSystemKind } from '../../store/persistence';
import { firstLine, firstWords } from '../../store/entryText';
import { ownName } from '../pageHead';
import { liveBoxes } from '../../store/boxTombstones';
import { asShown } from '../../store/asShown';
import { readFor } from '../../store/plainQuotes';
import type { Box, JournalEntry } from '../../types';
import { docCalled } from '../../store/docName';
import { isAutoSet } from '../../store/persistence';
import { isPersonKind } from '../../store/keptNew';
import { deskTerm } from '../../store/deskLexicon';

export interface Found { key: string; kind: 'person' | 'page' | 'card'; text: string; at: number; len: number; where: string; entryId: string; boxId: string | null; /** a find on a Page: where in her words it stands */ pos?: number; /** a loose Page with no name of its own: the day it was begun, which tells three mornings with a heron apart where its first words, said twice, did not */ begun?: string; /** the last Page shown, where others hold it too */ more?: true }

const EACH = 3;
const name = (e: JournalEntry): string => {
  const own = (e.pageSettings as { name?: unknown } | undefined)?.name;
  return typeof own === 'string' && own.trim() ? own.trim() : firstWords(e.text ?? '');   // (no name of its own: the few words her lists show for it, never its whole first line)
};
const inDoc = (e: JournalEntry): string => {
  const set = e.projectId ? getProject(e.projectId) : null;
  const at = set && !isAutoSet(set) ? docCalled(set) : set?.title?.trim() ?? '', part = name(e);
  return at && at.toLowerCase() !== part.toLowerCase() ? [at, part].filter(Boolean).join(', ') : part;
};
/** The words round a find, on one line: from the start of a word to the end of one, never inside (Fable, Dec 25, 1:15 am). */
function around(text: string, at: number, len: number): { text: string; at: number } {
  const start = text.lastIndexOf('\n', at) + 1, stop = text.indexOf('\n', at + len), end = stop < 0 ? text.length : stop;
  let from = Math.max(start, at - 24), to = Math.min(end, at + len + 36);
  if (from > start && !/\s/.test(text[from - 1]!)) {   // on to the next word, or back to the start of the one the find is in
    const next = text.slice(from, at).search(/\s/);
    from = next >= 0 ? from + next + 1 : start + text.slice(start, from).replace(/\S+$/, '').length;
  }
  if (to < end && !/\s/.test(text[to]!)) {   // back to the last whole word, or on to the end of the one the find is in
    const cut = text.slice(at + len, to).search(/\s\S*$/), on = text.slice(to, end).search(/\s/);
    to = cut >= 0 ? at + len + cut : on >= 0 ? to + on : end;
  }
  const lead = from > start ? '…' : '';
  return { text: lead + text.slice(from, to) + (to < end ? '…' : ''), at: at - from + lead.length };
}

/** `headed`: Pages already found by a name that is their first line; for those the words under it are looked in. */
export function findInWork(raw: string, headed?: ReadonlySet<string>): Found[] {
  const read = readFor(raw), q = read(raw.trim());
  if (q.length < 2) return [];
  const people: Found[] = [], pages: Found[] = [], cards: Found[] = [];
  const list = getJournalEntries().filter((e) => !e.deletedAt && !e.purgedAt).sort((a, b) => (b.updatedAt ?? '').localeCompare(a.updatedAt ?? ''));
  for (const e of list) {
    if (e.pageType === 'board') {
      if (getSystemKind(e) === 'trash') continue;
      for (const box of liveBoxes(e.boxes) as Box[]) {
        if (box.kind !== 'text') continue;
        const text = box.text ?? '', at = read(text).indexOf(q);
        if (at < 0) continue;
        if (isPersonKind(liveBoxes(e.boxes) as Box[], box.cardKind, deskTerm)) {
          const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
          const who = lines[0] ?? '', i = read(who).indexOf(q);
          if (i >= 0 && people.length < EACH) people.push({ key: `${e.id}|${box.id}`, kind: 'person', text: who, at: i, len: q.length, where: lines[1] ?? firstLine(e.text ?? '').trim(), entryId: e.id, boxId: box.id });
        } else if (cards.length < EACH) {
          const s = asShown(text, at, q.length), a = around(s.text, s.at, s.len);
          cards.push({ key: `${e.id}|${box.id}`, kind: 'card', text: a.text, at: a.at, len: s.len, where: firstLine(e.text ?? '').trim(), entryId: e.id, boxId: box.id });
        }
      }
    } else if (!pages[EACH - 1]?.more) {
      const text = e.text ?? '', low = read(text), under = headed?.has(e.id) ? low.search(/\S.*(\n|$)/) : -1;
      const from = under < 0 ? 0 : low.indexOf('\n', under), at = from < 0 ? -1 : low.indexOf(q, from);
      if (at < 0) continue;
      if (pages.length === EACH) { pages[EACH - 1].more = true; continue; }   // (one more is enough to know: the rest are Search's to count)
      const s = asShown(text, at, q.length), a = around(s.text, s.at, s.len);
      pages.push({ key: e.id, kind: 'page', text: a.text, at: a.at, len: s.len, where: inDoc(e), entryId: e.id, boxId: null, pos: at, ...(!e.projectId && !ownName(e) ? { begun: e.createdAt } : {}) });
    }
  }
  return [...people, ...pages, ...cards];
}
