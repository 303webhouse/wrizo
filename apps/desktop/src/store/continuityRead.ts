import type { Box } from '../types';
import { liveBoxes } from './boxTombstones';
import { kindsOn } from './cardKinds';
import { namedCards, nameKey } from './cardNames';
import { plainLines } from './entryText';
import { findNames } from './storyNames';
import type { BibleBoard } from './storyBible';

// THE CONTINUITY CHECK'S OWN HALF, NOTHING SENT (MOBILE-B; Fable, Dec 23, start-builders-dec23.md section 5, tip 2). Pure. Two things and no more: which Cards would be read when she presses, and the guard on what comes back.
// No AI, no server road and no sending here: what is sent, and to whom, is Nick's to rule with the privacy sentence. Nothing is kept or written.
//   the Cards: every Board of her Project (`bibleBoards`, store/storyBibleStore.ts, reads them: its Page's own Boards first, then every Board of the Pages in its Project). A Card is read for its words and its fields together
//   at most 200 Cards: those the Page names (store/storyNames.ts's own finder), then the Cards they link to, then the others, each in the order her Boards give them. "200 of 340" is what she is told before she presses
//   a Card of more than 2,000 characters is read up to there and counted as cut short; the count she is shown is exactly the list that goes (`sentOf`)
//   the guard: an answer is a kind from the list below and two places in her words, and nothing else. A pair is kept only where both its lines are found letter for letter in the Page or in a Card as it was sent; every other word
//   of the answer, whoever wrote it, is dropped. A line is at least six characters with a letter in it and one line long (a shorter one would be found anywhere)

export const MAX_CARDS = 200;
export const MAX_CARD_CHARS = 2000;
export const MAX_PAIRS = 50;
const MIN_LINE = 6;
/** What a contradiction can be about: the list the guard keeps. Any other kind drops the pair. */
export const KINDS = ['age', 'date', 'place', 'name', 'appearance', 'relationship', 'event'] as const;
export type Kind = typeof KINDS[number];

export interface ReadItem {
  board: string;
  card: string;
  name: string;
  /** Her Card as it is sent: its words, then each field as "Name: value". */
  text: string;
  /** True where the Card was longer than the limit and is read only up to it. */
  cut: boolean;
  why: 'named' | 'linked' | 'other';
}
export interface ReadPlan {
  items: ReadItem[];
  /** Every Card there is to read, and how many go: "200 of 340". */
  total: number;
  sent: number;
  cutShort: number;
  /** No Cards at all: it says so, and nothing would go. */
  none: boolean;
}

function textOf(card: Box, fields: { id: string; name: string; hidden?: boolean }[] | undefined): string {
  const lines = plainLines(card.text ?? '');
  for (const f of fields ?? []) {
    if (f.hidden) continue;
    const v = card.fields?.[f.id];
    const value = typeof v === 'string' ? v.trim() : typeof v === 'number' ? String(v) : '';
    if (value) lines.push(`${f.name}: ${value}`);
  }
  return lines.join('\n');
}
const cutAt = (s: string): string => { const t = s.slice(0, MAX_CARD_CHARS); return /[\uD800-\uDBFF]$/.test(t) ? t.slice(0, -1) : t; };

/** Which Cards would be read. `page` is the Page's words, its Sections in order. */
export function planRead(boards: readonly BibleBoard[], page: readonly { id: string; text: string }[]): ReadPlan {
  const named = new Map(namedCards(boards).map((c) => [`${c.board} ${c.card.id}`, c] as const));
  const candidates: { board: string; card: Box; text: string; links: Set<string> }[] = [];
  for (const board of boards) {
    const boxes = liveBoxes(board.boxes);
    const kinds = new Map(kindsOn(boxes).map((k) => [k.id, k.fields]));
    const ends = boxes.filter((b) => b.kind === 'connection' && b.connA && b.connB);
    for (const card of boxes) {
      if (card.kind !== 'text') continue;
      const text = textOf(card, kinds.get(card.cardKind ?? ''));
      if (!text) continue;
      const links = new Set<string>();
      for (const e of ends) { if (e.connA === card.id && e.connB) links.add(e.connB); else if (e.connB === card.id && e.connA) links.add(e.connA); }
      candidates.push({ board: board.id, card, text, links });
    }
  }
  const forms = [...new Set(candidates.flatMap((c) => { const n = named.get(`${c.board} ${c.card.id}`); return n ? [n.name, ...n.also] : []; }))];
  const found = new Set(findNames(page.map((s) => s.text).join('\n'), forms).map((m) => m.key));
  const isNamed = (c: { board: string; card: Box }): boolean => { const n = named.get(`${c.board} ${c.card.id}`); return !!n && [n.name, ...n.also].some((f) => found.has(nameKey(f))); };
  const first = new Set(candidates.filter(isNamed).map((c) => `${c.board} ${c.card.id}`));
  const why = (c: { board: string; card: Box; links: Set<string> }): ReadItem['why'] =>
    first.has(`${c.board} ${c.card.id}`) ? 'named' : [...c.links].some((id) => first.has(`${c.board} ${id}`)) ? 'linked' : 'other';
  const order = { named: 0, linked: 1, other: 2 } as const;
  const ranked = candidates.map((c, i) => ({ c, i, why: why(c) })).sort((a, b) => order[a.why] - order[b.why] || a.i - b.i);
  const items = ranked.slice(0, MAX_CARDS).map(({ c, why: w }): ReadItem => {
    const cut = c.text.length > MAX_CARD_CHARS;
    return { board: c.board, card: c.card.id, name: named.get(`${c.board} ${c.card.id}`)?.name ?? plainLines(c.card.text ?? '')[0] ?? '', text: cut ? cutAt(c.text) : c.text, cut, why: w };
  });
  return { items, total: candidates.length, sent: items.length, cutShort: items.filter((i) => i.cut).length, none: candidates.length === 0 };
}

/** What goes: each Card as it is sent, in order. The count shown is this list's length. */
export const sentOf = (plan: ReadPlan): string[] => plan.items.map((i) => i.text);

/** A place in her words: in the Page (its Section and where) or in a Card as it was sent (its Board, the Card and where in `ReadItem.text`). */
export type Place = { in: 'page'; section: string; at: number; end: number } | { in: 'card'; board: string; card: string; at: number; end: number };
export interface Pair { kind: Kind; a: Place; b: Place }

const isKind = (k: unknown): k is Kind => typeof k === 'string' && (KINDS as readonly string[]).includes(k);
const usable = (line: unknown): line is string => typeof line === 'string' && line.length >= MIN_LINE && !line.includes('\n') && /\p{L}/u.test(line);

function find(line: string, page: readonly { id: string; text: string }[], plan: ReadPlan): Place | null {
  for (const s of page) { const at = s.text.indexOf(line); if (at >= 0) return { in: 'page', section: s.id, at, end: at + line.length }; }
  for (const i of plan.items) { const at = i.text.indexOf(line); if (at >= 0) return { in: 'card', board: i.board, card: i.card, at, end: at + line.length }; }
  return null;
}

/** What may come back from an answer: a kind and two places. `raw` is whatever the service said; anything not the shape, and every word of it that is not found in her own, is dropped. */
export function guardAnswer(raw: unknown, plan: ReadPlan, page: readonly { id: string; text: string }[]): Pair[] {
  const pairs = raw && typeof raw === 'object' ? (raw as { pairs?: unknown }).pairs : undefined;
  if (!Array.isArray(pairs)) return [];
  const out: Pair[] = [];
  const seen = new Set<string>();
  for (const p of pairs) {
    if (out.length >= MAX_PAIRS) break;
    if (!p || typeof p !== 'object') continue;
    const { kind, a, b } = p as { kind?: unknown; a?: unknown; b?: unknown };
    if (!isKind(kind) || !usable(a) || !usable(b)) continue;
    const pa = find(a, page, plan), pb = find(b, page, plan);
    if (!pa || !pb) continue;
    const key = JSON.stringify([kind, pa, pb]);
    if (JSON.stringify(pa) === JSON.stringify(pb) || seen.has(key)) continue;
    seen.add(key);
    out.push({ kind, a: pa, b: pb });
  }
  return out;
}
