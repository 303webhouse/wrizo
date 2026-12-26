import type { Box } from '../types';
import { liveBoxes } from './boxTombstones';
import { kindsOn } from './cardKinds';
import { isKept } from './keptPerson';
import { namedCards, nameKey } from './cardNames';
import { plainLines } from './entryText';
import { forEgress } from './forEgress';
import { unCurl } from './curly';
import { findNames } from './storyNames';
import type { BibleBoard } from './storyBible';

// THE CONTINUITY CHECK'S OWN HALF, NOTHING SENT (MOBILE-B; Fable, Dec 23, start-builders-dec23.md section 5, tip 2). Pure. Two things and no more: which Cards would be read when she presses, and the guard on what comes back.
// No AI, no server road and no sending here: what is sent, and to whom, is Nick's to rule with the privacy sentence. Nothing is kept or written.
//   the Cards: every Board of her Project (`bibleBoards`, store/storyBibleStore.ts, reads them: its Page's own Boards first, then every Board of the Pages in its Project). A Card is read for its words and its fields together
//   at most 200 Cards: those the Page names (store/storyNames.ts's own finder), then the Cards they link to, then the others, each in the order her Boards give them. "200 of 340" is what she is told before she presses
//   a Card of more than 2,000 characters is read up to there and counted as cut short; the count she is shown is exactly the list that goes (`sentOf`)
//   the guard: an answer is a kind from STUDIO's six and two or three places in her words, and nothing else (continuity-build-brief-dec23.md). Every line of a pair is found letter for letter in the Page or in a Card as it
//   was sent, at least one on the Page and at least one in a Card; every other word of the answer, whoever wrote it, is dropped. A line is at least six characters with a letter in it and one line long (a shorter one would be found anywhere)
//   a link field goes as the name of what it points to; a link whose Card or Board is gone stays out
//   BOTH RIGHT, REMEMBERED (the foot of this file): which pairs she cleared, and nothing else of them: her lines' own places and letters, and when she pressed. Pure: what is kept and where is TRUST's

export const MAX_CARDS = 200;
export const MAX_CARD_CHARS = 2000;
export const MAX_PAIRS = 50;
/** the road's own caps on the Page (TRUST's continuityDrops.ts, the same as What's Missing?): one press reads this much or nothing */
export const MAX_PAGE_CHARS = 120_000;
export const MAX_SECTIONS = 200;
/** Why this Page cannot go as it stands, or null where it can. Said before anything is sent. */
export function cannotGo(page: readonly { text: string }[]): 'empty' | 'long' | null {
  const chars = page.reduce((n, s) => n + s.text.length, 0);
  if (!page.some((s) => s.text.trim())) return 'empty';
  return chars > MAX_PAGE_CHARS || page.length > MAX_SECTIONS ? 'long' : null;
}
const MIN_LINE = 6;
/** What a contradiction can be about, STUDIO's six: the list the guard keeps. Any other kind drops the pair. */
export const KINDS = ['kin', 'age', 'date', 'place', 'name', 'rule'] as const;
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

/** The name of what a link field points to; null where it is gone or unknown. */
export type LinkNames = (value: { e: string; b?: string }) => string | null;

/** A link to a Card on one of these Boards, or to one of the Boards: what planRead can name by itself. A link to a Page needs the caller's `names`. */
function onBoards(boards: readonly BibleBoard[], value: { e: string; b?: string }): string | null {
  const board = boards.find((x) => x.id === value.e);
  if (!board) return null;
  if (!value.b) return board.name || null;
  const card = liveBoxes(board.boxes).find((x) => x.id === value.b);
  return card ? plainLines(card.text ?? '')[0] ?? null : null;
}

function textOf(card: Box, fields: { id: string; name: string; hidden?: boolean }[] | undefined, names: LinkNames): string {
  const lines = plainLines(card.text ?? '');
  for (const f of fields ?? []) {
    if (f.hidden) continue;
    const v = card.fields?.[f.id];
    if (isKept(v)) continue;   // a kept person is a picture: no word of it is read or sent (store/keptPerson.ts)
    const value = typeof v === 'string' ? v.trim() : typeof v === 'number' ? String(v) : v && typeof v === 'object' && typeof v.e === 'string' ? (names(v) ?? '').trim() : '';
    if (value) lines.push(`${f.name}: ${value}`);
  }
  return lines.join('\n');
}
const cutAt = (s: string): string => { const t = s.slice(0, MAX_CARD_CHARS); return /[\uD800-\uDBFF]$/.test(t) ? t.slice(0, -1) : t; };

/** Which Cards would be read. `page` is the Page's words, its Sections in order. `pageName` names what a link points to outside these Boards (a Page); left out, only Boards and their Cards are named. */
export function planRead(boards: readonly BibleBoard[], page: readonly { id: string; text: string }[], pageName?: LinkNames): ReadPlan {
  const named = new Map(namedCards(boards).map((c) => [`${c.board} ${c.card.id}`, c] as const));
  const candidates: { board: string; card: Box; text: string; links: Set<string> }[] = [];
  for (const board of boards) {
    const boxes = liveBoxes(board.boxes);
    const kinds = new Map(kindsOn(boxes).map((k) => [k.id, k.fields]));
    const ends = boxes.filter((b) => b.kind === 'connection' && b.connA && b.connB);
    for (const card of boxes) {
      if (card.kind !== 'text') continue;
      const text = textOf(card, kinds.get(card.cardKind ?? ''), (v) => onBoards(boards, v) ?? (v.b ? null : pageName?.(v) ?? null));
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

/** Her Page as it goes (Rule A, the one door out; Fable, Dec 24): a figure as its label and never what is in it, a cite as the open page prints it, no code of ours. */
export const pageSent = (page: readonly { id: string; text: string }[]): { id: string; text: string }[] => page.map((s) => ({ id: s.id, text: forEgress(s.text) }));

/** A place in her words, with the line itself: in the Page (its Section and where) or in a Card as it was sent (its Board, the Card and where in `ReadItem.text`). */
export type Place = ({ in: 'page'; section: string } | { in: 'card'; board: string; card: string }) & { at: number; end: number; line: string };
/** Two or three places that may not agree: at least one on the Page and at least one in a Card. */
export interface Pair { kind: Kind; places: Place[] }

const kindOf = (k: unknown): Kind | null => (typeof k === 'string' && (KINDS as readonly string[]).includes(k.trim().toLowerCase()) ? (k.trim().toLowerCase() as Kind) : null);
const usable = (line: unknown): line is string => typeof line === 'string' && line.length >= MIN_LINE && !line.includes('\n') && /\p{L}/u.test(line);

function onPage(line: string, page: readonly { id: string; text: string }[]): Place | null {
  for (const s of page) { const at = unCurl(s.text).indexOf(unCurl(line)); if (at >= 0) return { in: 'page', section: s.id, at, end: at + line.length, line }; }
  // a line with a cite went out as it prints: it is known by what her own line went out as, and stands in the answer as she wrote it
  for (const s of page) for (const own of s.text.split('\n')) if (own.includes('[@') && unCurl(forEgress(own)).includes(unCurl(line))) { const at = s.text.indexOf(own); return { in: 'page', section: s.id, at, end: at + own.length, line: own }; }
  return null;
}
function inCard(line: string, plan: ReadPlan): Place | null {
  for (const i of plan.items) { const at = unCurl(i.text).indexOf(unCurl(line)); if (at >= 0) return { in: 'card', board: i.board, card: i.card, at, end: at + line.length, line }; }
  return null;
}
/** which place, whatever else has moved: the Section or the Card, and her letters */
const placeKey = (p: { in: string; section?: string; board?: string; card?: string; line: string }): string => JSON.stringify(p.in === 'page' ? ['page', p.section, p.line] : ['card', p.board, p.card, p.line]);

/** The places of one pair's lines: each found, at least one on the Page and one in a Card, no place twice. Null where that can't be. */
function placed(lines: readonly string[], page: readonly { id: string; text: string }[], plan: ReadPlan): Place[] | null {
  const hits = lines.map((l) => ({ page: onPage(l, page), card: inCard(l, plan) }));
  if (hits.some((h) => !h.page && !h.card)) return null;
  const out = hits.map((h) => (h.page ?? h.card) as Place);
  if (!out.some((p) => p.in === 'card')) {
    // every line was found on the Page: one that stands in a Card as well is the Card's
    for (let i = hits.length - 1; i >= 0; i--) if (hits[i].card) { out[i] = hits[i].card as Place; break; }
  }
  if (!out.some((p) => p.in === 'page') || !out.some((p) => p.in === 'card')) return null;
  return new Set(out.map(placeKey)).size === out.length ? out : null;
}

/** What may come back from an answer: a kind and two or three places. `raw` is whatever the service said (`{ pairs: [{ kind, lines: [..] }] }`); anything not the shape, and every word of it that is not found in her own, is dropped. */
export function guardAnswer(raw: unknown, plan: ReadPlan, page: readonly { id: string; text: string }[]): Pair[] {
  const pairs = raw && typeof raw === 'object' ? (raw as { pairs?: unknown }).pairs : undefined;
  if (!Array.isArray(pairs)) return [];
  const out: Pair[] = [];
  const seen = new Set<string>();
  for (const p of pairs) {
    if (out.length >= MAX_PAIRS) break;
    if (!p || typeof p !== 'object') continue;
    const { kind: said, lines } = p as { kind?: unknown; lines?: unknown };
    const kind = kindOf(said);
    if (!kind || !Array.isArray(lines) || lines.length < 2 || lines.length > 3 || !lines.every(usable)) continue;
    const places = placed(lines as string[], page, plan);
    if (!places) continue;
    const key = pairKey({ kind, places });
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ kind, places });
  }
  return out;
}

/** The pairs whose every line is still found where it was (the same Section or Card), with their places as they stand now: she has changed a line, and its pair leaves by itself. */
export function stillFound(pairs: readonly Pair[], plan: ReadPlan, page: readonly { id: string; text: string }[]): Pair[] {
  return pairs.flatMap((pair) => {
    const places = pair.places.map((p): Place | null => {
      const text = p.in === 'page' ? page.find((s) => s.id === p.section)?.text : plan.items.find((i) => i.board === p.board && i.card === p.card)?.text;
      const at = text === undefined ? -1 : unCurl(text).indexOf(unCurl(p.line));
      return at < 0 ? null : { ...p, at, end: at + p.line.length };
    });
    return places.every(Boolean) ? [{ kind: pair.kind, places: places as Place[] }] : [];
  });
}

// ---- Both Right, remembered ----

/** A line of a cleared pair: where it stands (a Section, or a Board's Card) and her letters. */
export type KeptLine = ({ in: 'page'; section: string } | { in: 'card'; board: string; card: string }) & { line: string };
/** What is kept of a pair she pressed Both Right on. `cleared` false is her way back, kept so the other device learns it too. */
export interface Kept { key: string; kind: Kind; lines: KeptLine[]; at: string; cleared: boolean }

/** How a pair is known again: its lines' places and letters, in any order, whatever kind an answer gives them. */
export function pairKey(pair: { kind?: Kind; places: readonly { in: string; section?: string; board?: string; card?: string; line: string }[] }): string {
  return pair.places.map(placeKey).sort().join('|');
}
const keptLine = (p: Place): KeptLine => (p.in === 'page' ? { in: 'page', section: p.section, line: p.line } : { in: 'card', board: p.board, card: p.card, line: p.line });
const upsert = (kept: readonly Kept[], next: Kept): Kept[] => [...kept.filter((k) => k.key !== next.key), next].sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));

/** She pressed Both Right: `now` is when. */
export const bothRight = (kept: readonly Kept[], pair: Pair, now: string): Kept[] => upsert(kept, { key: pairKey(pair), kind: pair.kind, lines: pair.places.map(keptLine), at: now, cleared: true });
/** Her way back for one of them. */
export function bringBack(kept: readonly Kept[], key: string, now: string): Kept[] {
  const was = kept.find((k) => k.key === key);
  return was ? upsert(kept, { ...was, at: now, cleared: false }) : [...kept];
}
/** Two devices' records as one: pair by pair, the newer press wins; pressed at one moment, the pair is shown (the safer of the two). The same whichever way round. */
export function joinKept(a: readonly Kept[], b: readonly Kept[]): Kept[] {
  let out: Kept[] = [];
  for (const k of [...a, ...b]) {
    const was = out.find((x) => x.key === k.key);
    if (!was || k.at > was.at || (k.at === was.at && was.cleared && !k.cleared)) out = upsert(out, k);
  }
  return out;
}
/** The pairs to show: those she has not cleared. */
export function notCleared(pairs: readonly Pair[], kept: readonly Kept[]): Pair[] {
  // (a mark that only curled since she pressed Both Right is the same line)
  const away = new Set(kept.filter((k) => k.cleared).map((k) => unCurl(k.key)));
  return pairs.filter((p) => !away.has(unCurl(pairKey(p))));
}
