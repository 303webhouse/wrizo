// WHAT STANDS ON THE CHARACTER SCREEN (VISUAL-B; Fable, Dec 24, 8:09 am; character-screen-brief-dec24.md). Pure readings of her Cards, by the World's own readers: nothing here writes, and nothing new is kept.
import type { Box, JournalEntry } from '../../types';
import { liveBoxes } from '../../store/boxTombstones';
import { boardName, firstPlainLine } from '../../store/entryText';
import { getDrawer, getJournalEntry, getProject } from '../../store/persistence';
import { peopleChart } from '../../store/peopleChart';
import { mentionsOf, cardForms } from '../../store/mentions';
import { peopleRows, timelineRows, worldBoards, type EventRow, type PersonRow, type WorldBoard } from '../../store/worldRoom';
import { listOf } from '../railData';

export interface Place { board: JournalEntry; card: Box; drawerId: string | null; boards: WorldBoard[] }

const asBoard = (e: JournalEntry): WorldBoard => ({ id: e.id, name: boardName(e.text ?? '', ''), boxes: liveBoxes(e.boxes ?? []) });

/** The Card and the Board it stands on, with its World's Boards (or its Board alone, where it is in no World). Null when either is gone. */
export function placeOf(boardId: string, cardId: string): Place | null {
  const board = getJournalEntry(boardId);
  const card = board ? liveBoxes(board.boxes).find((b) => b.id === cardId && b.kind === 'text') : undefined;
  if (!board || !card) return null;
  const set = board.projectId ? getProject(board.projectId) : null, drawerId = set?.drawerId && getDrawer(set.drawerId) ? set.drawerId : null;
  const list = drawerId ? listOf(drawerId) : null;
  const boards = list ? [...list.docs.flatMap((d) => d.boards), ...list.boards.map((b) => b.board)].map(asBoard) : [];
  if (!boards.some((b) => b.id === board.id)) boards.push(asBoard(board));
  return { board, card, drawerId, boards };
}

/** Her words as two parts of the one Card: its first line is the name, the rest its words. Written back as they were read. */
export const nameAndWords = (text: string): { name: string; words: string } => {
  const at = text.indexOf('\n');
  return at < 0 ? { name: text, words: '' } : { name: text.slice(0, at), words: text.slice(at + 1) };
};

/** Everybody on this People Board, in her order (the World's own list). */
export const castOf = (p: Place): PersonRow[] => peopleRows(p.boards.find((b) => b.id === p.board.id) ?? asBoard(p.board), p.boards);

export interface Kin { card: string; name: string; row: PersonRow | null }
export interface Family { parents: Kin[]; with: Kin[]; children: Kin[]; partners: Kin[] }

/** Parents, those who share a parent (she among them), children and partners: only people who are there (the family chart's own lines). */
export function familyOf(p: Place, cast: readonly PersonRow[]): Family | null {
  const boxes = liveBoxes(p.board.boxes), chart = peopleChart(boxes, p.board.id), me = p.card.id;
  const rows = new Map(cast.map((r) => [r.card, r]));
  const here = new Set(boxes.filter((b) => b.kind === 'text').map((b) => b.id));
  const kin = (ids: Iterable<string>): Kin[] => [...new Set(ids)].filter((id) => here.has(id)).map((id) => {
    const row = rows.get(id) ?? null;
    return { card: id, name: row?.name ?? firstPlainLine(boxes.find((b) => b.id === id)?.text ?? '') ?? '', row };
  });
  const parentOf = chart.lines.filter((l) => l.kind === 'parent' && !l.loop);
  const parents = kin(parentOf.filter((l) => l.to === me).map((l) => l.from));
  const mine = new Set(parents.map((k) => k.card));
  const siblings = parentOf.filter((l) => mine.has(l.from) && l.to !== me).map((l) => l.to);
  const children = kin(parentOf.filter((l) => l.from === me).map((l) => l.to));
  const partners = kin(chart.lines.filter((l) => l.kind === 'partner' && !l.loop && (l.from === me || l.to === me)).map((l) => (l.from === me ? l.to : l.from)));
  if (!parents.length && !children.length && !partners.length && !siblings.length) return null;
  return { parents, with: kin([me, ...siblings]), children, partners };
}

export interface Year { event: EventRow; name: string; when?: string }

/** The events that name her, in her Timeline's order: by her name or Also Called in the event's words (the reading Where Did I Say That? uses), or by a line of the event that holds her Card. */
export function yearsOf(p: Place, words: { event: string; when: string; timeline: string }, /** another Timeline than the World's standing one (a Board's own line asks for itself) */ on?: WorldBoard): Year[] {
  const board = on ? null : worldBoards(p.boards, words.timeline, words.event).timeline.board;
  const time = on ?? (board ? p.boards.find((b) => b.id === board) : undefined);
  if (!time) return [];
  const found = cardForms(p.boards, p.board.id, p.card.id);
  const rows = timelineRows(time, p.boards, words);
  const boxes = new Map(liveBoxes(time.boxes).map((b) => [b.id, b]));
  // an event that says her first name is about her where nobody else here has it (her Timeline is short, and says people by the name they go by)
  const first = (n: string): string => { const w = n.trim().replace(/^(the|a|an)\s+/i, ''), at = w.indexOf(' '); return at > 0 ? w.slice(0, at) : w; };
  const mine = found ? first(found.card.name) : '', alone = mine.length > 1 && castOf(p).filter((r) => first(r.name).toLowerCase() === mine.toLowerCase()).length === 1;
  return rows.filter((e) => {
    const linked = Object.values(boxes.get(e.card)?.fields ?? {}).some((v) => !!v && typeof v === 'object' && (v as { b?: string }).b === p.card.id);
    if (linked || !found) return linked;
    const page = { id: e.card, sections: [{ id: e.card, text: `${e.name}\n${e.words}` }] };
    // the event's own name is no other person: "Maren takes the harbour" is about Maren
    return mentionsOf({ name: found.card.name, also: [...(found.card.also ?? []), ...(alone ? [mine] : [])] }, [page], found.others.filter((o) => o !== mine && o !== e.name)).length > 0;
  }).map((e) => ({ event: e, name: e.name, ...(e.when ? { when: e.when } : {}) }));
}
