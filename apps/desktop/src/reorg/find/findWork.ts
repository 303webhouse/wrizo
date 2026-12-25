// FIND OR DO, "IN YOUR WORK" (TRUST; piece J, Dec 25): her people first, then her words on a Page, then a Card on a Board; a few of each. Read from the store as she types; nothing is saved.
import { getJournalEntries, getProject, getSystemKind } from '../../store/persistence';
import { firstLine } from '../../store/entryText';
import { liveBoxes } from '../../store/boxTombstones';
import type { Box, JournalEntry } from '../../types';

export interface Found { key: string; kind: 'person' | 'page' | 'card'; text: string; at: number; len: number; where: string; entryId: string; boxId: string | null }

const EACH = 3;
const name = (e: JournalEntry): string => {
  const own = (e.pageSettings as { name?: unknown } | undefined)?.name;
  return typeof own === 'string' && own.trim() ? own.trim() : firstLine(e.text ?? '').trim();
};
const inDoc = (e: JournalEntry): string => {
  const set = e.projectId ? getProject(e.projectId) : null;
  return set?.title?.trim() ? `${set.title.trim()}, ${name(e)}` : name(e);
};
/** The words round a find, on one line. */
function around(text: string, at: number, len: number): { text: string; at: number } {
  const from = Math.max(0, text.lastIndexOf('\n', at) + 1, at - 24);
  const end = text.indexOf('\n', at + len);
  const to = Math.min(end < 0 ? text.length : end, at + len + 36);
  const lead = from > 0 && text[from - 1] !== '\n' ? '…' : '';
  return { text: lead + text.slice(from, to) + (to < text.length && text[to] !== '\n' ? '…' : ''), at: at - from + lead.length };
}

export function findInWork(raw: string): Found[] {
  const q = raw.trim().toLowerCase();
  if (q.length < 2) return [];
  const people: Found[] = [], pages: Found[] = [], cards: Found[] = [];
  const list = getJournalEntries().filter((e) => !e.deletedAt && !e.purgedAt).sort((a, b) => (b.updatedAt ?? '').localeCompare(a.updatedAt ?? ''));
  for (const e of list) {
    if (e.pageType === 'board') {
      if (getSystemKind(e) === 'trash') continue;
      for (const box of liveBoxes(e.boxes) as Box[]) {
        if (box.kind !== 'text') continue;
        const text = box.text ?? '', at = text.toLowerCase().indexOf(q);
        if (at < 0) continue;
        if (box.cardKind === 'person') {
          const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
          const who = lines[0] ?? '', i = who.toLowerCase().indexOf(q);
          if (i >= 0 && people.length < EACH) people.push({ key: `${e.id}|${box.id}`, kind: 'person', text: who, at: i, len: q.length, where: lines[1] ?? firstLine(e.text ?? '').trim(), entryId: e.id, boxId: box.id });
        } else if (cards.length < EACH) {
          const a = around(text, at, q.length);
          cards.push({ key: `${e.id}|${box.id}`, kind: 'card', text: a.text, at: a.at, len: q.length, where: firstLine(e.text ?? '').trim(), entryId: e.id, boxId: box.id });
        }
      }
    } else if (pages.length < EACH) {
      const text = e.text ?? '', at = text.toLowerCase().indexOf(q);
      if (at < 0) continue;
      const a = around(text, at, q.length);
      pages.push({ key: e.id, kind: 'page', text: a.text, at: a.at, len: q.length, where: inDoc(e), entryId: e.id, boxId: null });
    }
  }
  return [...people, ...pages, ...cards];
}
