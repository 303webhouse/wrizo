// CONTINUITY CHECK, the server's pure half (TRUST; Fable, Dec 23, continuity-build-brief-dec23.md, part 2; Nick's "Yes to both", 7:24 pm). Nothing here calls a model, reads a request or touches a store: the
// instruction, the shape of what she sends, and the guard on what comes back. The route (continuity.ts) and its check import this file, so what a check proves is what the server runs.
//
// THE ONE RULE: what comes back is places and a kind. Every line of a pair is hers, found letter for letter in what she sent; at least one stands on her Page and at least one in a Card. Every other word of the
// reply is dropped, whoever wrote it.
import { asHers, MAX_CARDS, MAX_CARD_CHARS, PIECE_CHARS } from './studioDrops';

export const KINDS = ['kin', 'age', 'date', 'place', 'name', 'rule'] as const;
export const MAX_PAIRS = 50;
export const MAX_SECTIONS = 200;
export const MAX_LINE = 600;
const MIN_LINE = 6;
/** fifty pairs of three lines is about 3,000 tokens */
export const CONTINUITY_MAX_TOKENS = 4000;

export const CONTINUITY_SYSTEM = [
  'You read a writer\'s own Page and Cards and find places where two or three of her own lines may not agree.',
  'Rules:',
  '1. Look only for these kinds: kin, age, date, place, name, rule.',
  '2. Each pair is two or three lines copied letter for letter from her words, at least one from the PAGE and at least one from the CARDS. A line is one sentence or one field, copied exactly.',
  '3. Report only lines that cannot both be true. Suggest nothing, explain nothing, and write no words of your own.',
  'Reply with JSON only, in this shape, and nothing else: {"pairs":[{"kind":"","lines":["",""]}]}. If nothing disagrees: {"pairs":[]}',
].join('\n');

export interface ContinuitySection { id: string; text: string }
export interface ContinuityBody { page: ContinuitySection[]; cards: string[] }
export interface ContinuityPair { kind: (typeof KINDS)[number]; lines: string[] }

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const onlyKeys = (o: Record<string, unknown>, keys: string[]): boolean => Object.keys(o).every((k) => keys.includes(k));

/** The body of a press: `page` (her Sections, their words) and `cards` (each Card as it is sent) and nothing else, the caps held. null = refuse (400). */
export function readContinuityBody(body: unknown): ContinuityBody | null {
  if (!isObj(body) || !onlyKeys(body, ['page', 'cards'])) return null;
  const rawPage = body.page, rawCards = body.cards;
  if (!Array.isArray(rawPage) || rawPage.length === 0 || rawPage.length > MAX_SECTIONS || !Array.isArray(rawCards) || rawCards.length === 0 || rawCards.length > MAX_CARDS) return null;
  const page: ContinuitySection[] = [];
  let total = 0;
  for (const s of rawPage) {
    if (!isObj(s) || !onlyKeys(s, ['id', 'text']) || typeof s.id !== 'string' || !s.id || s.id.length > 80 || typeof s.text !== 'string') return null;
    total += s.text.length;
    page.push({ id: s.id, text: s.text });
  }
  if (total === 0 || total > PIECE_CHARS) return null;   // one piece or not at all, as What's Missing? reads
  if (!rawCards.every((c): c is string => typeof c === 'string' && c.length > 0 && c.length <= MAX_CARD_CHARS)) return null;
  return { page, cards: rawCards };
}

export const continuityMessage = (b: ContinuityBody): string =>
  `CARDS:\n${b.cards.join('\n---\n')}\n\nPAGE:\n${b.page.map((s) => s.text).join('\n\n')}`;

/** The reply's pairs that are hers, or null where the reply cannot be read at all. */
export function readPairs(reply: string, body: ContinuityBody): ContinuityPair[] | null {
  const from = reply.indexOf('{'), to = reply.lastIndexOf('}');
  if (from < 0 || to < from) return null;
  let raw: unknown;
  try { raw = JSON.parse(reply.slice(from, to + 1)); } catch { return null; }
  if (!isObj(raw) || !Array.isArray(raw.pairs)) return null;
  const onPage = (line: string): boolean => body.page.some((s) => s.text.includes(line));
  const inCard = (line: string): boolean => body.cards.some((c) => c.includes(line));
  const out: ContinuityPair[] = [];
  const seen = new Set<string>();
  for (const p of raw.pairs) {
    if (out.length >= MAX_PAIRS) break;
    if (!isObj(p) || typeof p.kind !== 'string' || !Array.isArray(p.lines) || p.lines.length < 2 || p.lines.length > 3) continue;
    const kind = KINDS.find((k) => k === (p.kind as string).trim().toLowerCase());
    // (a line of the reply's that differs from hers only in its quotation marks is hers, cut from her text: Fable, Dec 26)
    const said = p.lines.map((l) => (typeof l === 'string' ? asHers(l, [...body.page.map((s) => s.text), ...body.cards]) : l));
    const lines = said.filter((l): l is string => typeof l === 'string' && l.length >= MIN_LINE && l.length <= MAX_LINE && !l.includes('\n') && /\p{L}/u.test(l) && (onPage(l) || inCard(l)));
    if (!kind || lines.length !== p.lines.length || new Set(lines).size !== lines.length || !lines.some(onPage) || !lines.some(inCard)) continue;
    const key = JSON.stringify([kind, [...lines].sort()]);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ kind, lines });
  }
  return out;
}
