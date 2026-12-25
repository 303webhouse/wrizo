import { liveBoxes } from './boxTombstones';
import { firstPlainLine } from './entryText';
import { peopleChart, placeRows, type ChartLine, type Seat } from './peopleChart';
import { getJournalEntry } from './persistence';
import { buildsOf, type Builds } from './worldSections';
import type { JournalEntry } from '../types';

// HER FAMILY TREE AS A SECTION (TRUST; Fable, Dec 24: next-wave-brief-dec24.md, part 2). Stricter than the other Sections: NOBODY is in it by itself. She lets people in, one by one or All of This House; a
// line stands only between two who are both in, and any line can be taken off. The rows and their order are the family chart's own arithmetic (store/peopleChart.ts), laid out again for those she let in.
// Kept: her presses alone, in the same shape as every world Section (cards[id].who; a line taken off under its own key). Reads only.

export interface TreePerson { card: string; name: string; on: boolean }
export interface TreeLine { id: string; kind: ChartLine['kind']; from: string; to: string; on: boolean }
export interface TreeHouse { card: string; name: string; people: string[] }
export interface TreeSeat { card: string; name: string; x: number; y: number; w: number; h: number }
export interface TreeCast { people: TreePerson[]; lines: TreeLine[]; houses: TreeHouse[]; seats: TreeSeat[]; paths: { id: string; d: string }[]; width: number; height: number; turned: boolean }

/** The drawing's measures, in its own units (it is scaled to the words' width). */
// NAMES NEVER PRINT UNDER 8 PT (Fable, Dec 24, 8:32 am): a box fits its names (a long one on two lines), and a drawing too wide for the words' width upright stands Turned, unless she says otherwise.
// `upright`: the widest drawing that still prints 15-unit names at 8 pt across 6.5 inches.
export const TREE = { box: 130, boxMin: 90, mate: 30, gap: 24, h: 44, row: 104, upright: 877 };
/** A name in its box: one too long for it breaks into two lines at the space nearest its middle. The Page (components/TreeBody.tsx) and the files (store/worldTreeOut.ts) both ask here. */
export function nameLines(name: string, width: number): string[] {
  if (name.length * 8 <= width - 12 || !name.includes(' ')) return [name];
  const at = [...name.matchAll(/ /g)].map((m) => m.index).sort((a, b) => Math.abs(a - name.length / 2) - Math.abs(b - name.length / 2))[0];
  return [name.slice(0, at), name.slice(at + 1)];
}
/** How wide a line may be drawn: a line still too long for the box is drawn in to its edges; any other is as wide as it is. */
export const drawnIn = (line: string, width: number): number | undefined => (line.length * 7.4 > width - 8 ? width - 8 : undefined);
const lineId = (l: { kind: string; from: string; to: string }): string => `line:${l.kind}:${l.from}:${l.to}`;

type Sec = Pick<JournalEntry, 'id' | 'text' | 'pageSettings'>;

/** Null: not a Family Tree Section, or its Board is gone. */
export function treeCast(e: Sec): TreeCast | null {
  const b = buildsOf(e);
  if ((b?.kind as string) !== 'tree' || !b) return null;
  const board = getJournalEntry(b.board.id);
  if (!board) return null;
  const chart = peopleChart(board.boxes ?? [], board.id);
  const names = new Map(liveBoxes(board.boxes).filter((x) => x.kind === 'text').map((x) => [x.id, firstPlainLine(x.text ?? '') ?? '']));
  const isIn = (id: string): boolean => b.cards?.[id]?.who?.in === true && names.has(id);
  // everyone the chart knows, here or with no line at all
  const everyone = [...new Set([...chart.rows.flat(2).filter((s) => !s.gap).map((s) => s.card), ...chart.noParent, ...chart.houses.flatMap((h) => h.people)])].filter((id) => names.has(id));
  const people = everyone.map((id) => ({ card: id, name: names.get(id)!, on: isIn(id) }));
  const houses = chart.houses.filter((h) => !h.gap && names.has(h.card)).map((h) => ({ card: h.card, name: names.get(h.card)!, people: h.people.filter((id) => names.has(id)) }));
  const lines = chart.lines.filter((l) => !l.loop && isIn(l.from) && isIn(l.to)).map((l) => ({ id: lineId(l), kind: l.kind, from: l.from, to: l.to, on: b.cards?.[lineId(l)]?.who?.in !== false }));
  const shown = lines.filter((l) => l.on);
  // the chart's rows, keeping those let in; one who has no line there stands in the top row
  const seated = new Set<string>();
  const rows: Seat[][][] = chart.rows.map((row) => row.map((set) => set.filter((s) => !s.gap && isIn(s.card)).map((s) => { seated.add(s.card); return s; })).filter((set) => set.length)).filter((row) => row.length);
  const alone = people.filter((p) => p.on && !seated.has(p.card)).map((p) => [{ key: p.card, card: p.card }]);
  if (alone.length) { if (rows.length) rows[0] = [...rows[0], ...alone]; else rows.push(alone); }
  // one width for every box, from the longest name that is in (half of it, where it takes two lines; never less than its longest word)
  const inNames = people.filter((p) => p.on).map((p) => p.name);
  const need = Math.max(0, ...inNames.map((n) => Math.max(Math.ceil(n.length / 2), ...n.split(/\s+/).map((w) => w.length))));
  const box = Math.min(TREE.box, Math.max(TREE.boxMin, need * 8 + 20));
  const placed = placeRows(rows, shown.map((l) => ({ kind: l.kind, from: l.from, to: l.to, set: [] })), { box, mate: TREE.mate, gap: TREE.gap });
  const seats: TreeSeat[] = rows.flatMap((row, i) => row.flat().map((s) => ({ card: s.card, name: names.get(s.card)!, x: placed.x.get(s.key) ?? 0, y: i * TREE.row, w: box, h: TREE.h })));
  const at = new Map(seats.map((s) => [s.card, s]));
  // as the family chart draws it: one elbow for each child, from between its two parents where they stand together (each parent's line is that same elbow, so taking one off leaves the other's own)
  const setAt = new Map(rows.flatMap((row, r) => row.flatMap((set, g) => set.map((s) => [s.card, `${r}.${g}`] as const))));
  const parents = new Map<string, string[]>();
  for (const l of shown) if (l.kind === 'parent' && at.has(l.from)) parents.set(l.to, [...(parents.get(l.to) ?? []), l.from]);
  const paths = shown.flatMap((l) => {
    const a = at.get(l.from), z = at.get(l.to);
    if (!a || !z) return [];
    if (l.kind === 'partner') {
      const [left, right] = a.x <= z.x ? [a, z] : [z, a];
      // two lines, as in the family chart and the World Pack
      const y = left.y + left.h / 2, from = left.x + left.w;
      return [{ id: l.id, d: `M ${from} ${y - 3} H ${right.x} M ${from} ${y + 3} H ${right.x}` }];
    }
    const both = parents.get(l.to)!, to = z.x + z.w / 2;
    if (both.length === 2 && setAt.get(both[0]) === setAt.get(both[1])) {
      const x = both.reduce((sum, id) => sum + at.get(id)!.x + at.get(id)!.w / 2, 0) / 2, from = a.y + a.h / 2;
      return [{ id: l.id, d: Math.abs(x - to) < TREE.mate / 2 ? `M ${to} ${from} V ${z.y}` : `M ${x} ${from} V ${a.y + a.h + (z.y - a.y - a.h) / 2} H ${to} V ${z.y}` }];
    }
    // a child nearly under its parent hangs straight: a few pixels of jog read as a fault
    if (Math.abs(a.x + a.w / 2 - (z.x + z.w / 2)) < a.w / 2) return [{ id: l.id, d: `M ${z.x + z.w / 2} ${a.y + a.h} V ${z.y}` }];
    const mid = a.y + a.h + (z.y - a.y - a.h) / 2;
    return [{ id: l.id, d: `M ${a.x + a.w / 2} ${a.y + a.h} V ${mid} H ${z.x + z.w / 2} V ${z.y}` }];
  });
  const width = Math.max(box, placed.width), height = rows.length ? (rows.length - 1) * TREE.row + TREE.h : 0;
  const turned = b.stands?.v ? b.stands.v === 'turned' : width > TREE.upright;
  return { people, lines, houses, seats, paths, width, height, turned };
}

const put = (b: Builds, id: string, inIt: boolean, at: string): Builds => ({ ...b, cards: { ...b.cards, [id]: { ...b.cards?.[id], who: { in: inIt, at } } } });
export const pressPerson = (b: Builds, card: string, inIt: boolean, at: string): Builds => put(b, card, inIt, at);
export const pressLine = (b: Builds, id: string, on: boolean, at: string): Builds => put(b, id, on, at);
/** All of This House: each of its people let in by her press, as if one by one. */
export const letInHouse = (b: Builds, house: TreeHouse | undefined, at: string): Builds => (house?.people ?? []).reduce((made, id) => put(made, id, true, at), b);
