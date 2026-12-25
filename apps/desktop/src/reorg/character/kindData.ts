// WHAT A HOUSE AND A PLACE KEEP FOR COMPANY (VISUAL-B; Fable, Dec 24, 3:48 pm; house-place-brief-dec24.md). One screen with three feet: a person's Cast, a House's people, a Place's land. Pure readings of her
// Cards, by the screen's own readers: nothing here writes, and nothing new is kept.
import type { Box } from '../../types';
import { liveBoxes } from '../../store/boxTombstones';
import { walkOrder } from '../../store/walk';
import type { PersonRow } from '../../store/worldRoom';
import { faceKind } from '../CardFields';
import { castOf, yearsOf, type Place, type Year } from './characterData';

export type ScreenKind = 'person' | 'house' | 'place';
export const kindOf = (p: Place): ScreenKind => faceKind(liveBoxes(p.board.boxes ?? []), p.card) ?? 'person';
/** a person's screen as the other kinds see it */
const asCard = (p: Place, boardId: string, card: Box): Place => ({ ...p, board: { ...p.board, id: boardId, boxes: liveBoxes(p.boards.find((b) => b.id === boardId)?.boxes ?? []) }, card });

const links = (card: Box): { e: string; b: string }[] => Object.values(card.fields ?? {}).flatMap((v) => (v && typeof v === 'object' && 'b' in v && typeof (v as { b?: unknown }).b === 'string' ? [v as { e: string; b: string }] : []));
/** every person Card of the World, with its Board, in the Boards' order */
function everyone(p: Place): { boardId: string; card: Box }[] {
  return p.boards.flatMap((b) => walkOrder(liveBoxes(b.boxes ?? [])).filter((c) => faceKind(liveBoxes(b.boxes ?? []), c) === 'person').map((card) => ({ boardId: b.id, card })));
}

/** born, for the order of a House: the last number she wrote; no number, last */
const year = (born: string | undefined): number => { const n = born?.match(/\d+/g); return n ? Number(n[n.length - 1]) : Number.POSITIVE_INFINITY; };

export interface Member { boardId: string; row: PersonRow }
/** everybody whose House line names it, eldest first by Born, no year last (their rows as the World's own list draws them) */
export function membersOf(p: Place): Member[] {
  const house = p.card.id, board = p.board.id;
  const found = everyone(p).filter(({ card }) => links(card).some((v) => v.e === board && v.b === house));
  const rows = new Map(p.boards.filter((b) => found.some((f) => f.boardId === b.id)).flatMap((b) => castOf(asCard(p, b.id, p.card)).map((row) => [`${b.id} ${row.card}`, row] as const)));
  return found.flatMap(({ boardId, card }) => { const row = rows.get(`${boardId} ${card.id}`); return row ? [{ boardId, row }] : []; })
    .map((m, i) => ({ m, i })).sort((a, b) => year(a.m.row.born) - year(b.m.row.born) || a.i - b.i).map((x) => x.m);
}

/** the House whose Seat names this Place, if one does */
export function seatOf(p: Place): { name: string; crest?: string } | null {
  const place = p.card.id, board = p.board.id;
  for (const b of p.boards) {
    const boxes = liveBoxes(b.boxes ?? []);
    for (const house of walkOrder(boxes)) {
      if (faceKind(boxes, house) !== 'house') continue;
      const seat = house.fields?.seat;
      if (seat && typeof seat === 'object' && (seat as { b?: string }).b === place && (seat as { e?: string }).e === board) {
        const crest = house.fields?.crest, file = crest && typeof crest === 'object' ? boxes.find((x) => x.id === (crest as { b?: string }).b)?.file : undefined;
        return { name: (house.text ?? '').split('\n')[0]!.trim(), ...(file ? { crest: file } : {}) };
      }
    }
  }
  return null;
}

/** the Cards of the same kind on the same Board, in her order: what the arrows walk */
export function sameKind(p: Place, kind: ScreenKind): string[] {
  const boxes = liveBoxes(p.board.boxes ?? []);
  return walkOrder(boxes).filter((c) => faceKind(boxes, c) === kind).map((c) => c.id);
}

/** the name they go by: a first name, or the whole where it starts with The or A */
const calledBy = (name: string): string => { const at = name.indexOf(' '), first = name.slice(0, at); return at > 0 && !/^(the|a|an)$/i.test(first) ? first : name; };

export interface Named extends Year { who: string[] }
type Words = { event: string; when: string; timeline: string };
/** A HOUSE'S YEARS: every event that names it or anybody of it, and who. A PLACE'S: every event that names it, and who was there. In the Timeline's own order. */
export function yearsWithWho(p: Place, kind: ScreenKind, words: Words): Named[] {
  const own = yearsOf(p, words);
  const people = kind === 'house' ? membersOf(p).map((m) => ({ boardId: m.boardId, id: m.row.card, name: m.row.name })) : everyone(p).map(({ boardId, card }) => ({ boardId, id: card.id, name: (card.text ?? '').split('\n')[0]!.trim() }));
  const named = people.map((who) => {
    const card = liveBoxes(p.boards.find((b) => b.id === who.boardId)?.boxes ?? []).find((c) => c.id === who.id);
    return { who, years: card ? yearsOf(asCard(p, who.boardId, card), words) : [] };
  });
  const all = new Map<string, Year>(own.map((y) => [y.event.card, y]));
  if (kind === 'house') for (const n of named) for (const y of n.years) if (!all.has(y.event.card)) all.set(y.event.card, y);
  // the Timeline's order, as every reading of it keeps it
  const order = new Map<string, number>();
  for (const list of [own, ...named.map((n) => n.years)]) for (const y of list) if (!order.has(y.event.card)) order.set(y.event.card, order.size);
  const board = p.boards.find((b) => liveBoxes(b.boxes ?? []).some((x) => all.has(x.id)));
  if (board) walkOrder(liveBoxes(board.boxes ?? [])).forEach((x, i) => { if (all.has(x.id)) order.set(x.id, i); });
  return [...all.values()].sort((a, b) => order.get(a.event.card)! - order.get(b.event.card)!)
    .map((y) => ({ ...y, who: named.filter((n) => n.years.some((q) => q.event.card === y.event.card)).map((n) => calledBy(n.who.name)) }));
}

/** the House a person's House line leads to, or null (the World room's House name is a door to it) */
export function houseLinkOf(p: Place): { boardId: string; card: string } | null {
  for (const v of Object.values(p.card.fields ?? {})) {
    if (!v || typeof v !== 'object' || !('e' in v) || !('b' in v)) continue;
    const { e, b } = v as { e: string; b: string };
    const boxes = liveBoxes(p.boards.find((x) => x.id === e)?.boxes ?? []);
    const card = boxes.find((x) => x.id === b);
    if (card && faceKind(boxes, card) === 'house') return { boardId: e, card: b };
  }
  return null;
}

