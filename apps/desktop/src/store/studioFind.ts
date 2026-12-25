import { nameKey } from './cardNames';
import type { Box } from '../types';
import { withKind, withField, kindsOn } from './cardKinds';

// STUDIO · THE FIRST PAIR, the app's pure half (TUTOR-B; Fable, Dec 14, 2:28 am). FIND PLACES and WHAT'S MISSING? on one Board. Nothing here calls the AI, reads a store or draws anything: it is the seal on the rows the server
// sends back, "On this Board", the Cards a tick makes, where each one stands, the two Pages that disagree, and Undo. The screen (reorg/backMenu/StudioFeedback.tsx) calls it; the check (scripts/harness/studio-client-unit.mjs) runs it.
//
// R8 VERSION 2 (signed Dec 14, 12:28 am): "the AI may return a list of things found in her own text; she ticks; the app's own Card code makes a Card on a Board for each tick, in her words, letter for letter. The AI never
// writes prose into her Page." So a Card's name and text are copied FROM HER PAGE by this file, and the seal below checks them once more against the Page text the screen holds, so a wrong row from any source cannot become a Card.
//   WHAT A CARD IS: a text Card whose first line is her name for the place and whose next lines are her sentence (the first line of a Card is its name, as everywhere on a Board), with a link to its Page held as a field
//   of the kind "Place" (`fields.from = { e: pageId }`, the same record the opened Card's panel already shows). Nothing is stored about the press: not the list, the ticks, the questions or the choice of Pages (M17).
//   WHERE IT STANDS: only where HER sentence says so ("north of Orrin's Ford", "west of Varn", "south from Varn", "inside Varn's old walls"). A Card with no such sentence, or whose two Pages disagree, waits in a row under the
//   others (NOT PLACED YET). Nothing is guessed. A place already on the Board is never added twice; "on this Board" goes by the Card's name alone, letter for letter, so nothing new is saved to remember where a Card came from.

export interface StudioPageText { id: string; title: string; text: string }   // the PLAIN reading of a Page (no style marks, no typed escapes)
export interface StudioRow { name: string; sentence: string; pageId: string }
export interface StudioRelation { a: string; b: string; sentence: string; pageId: string }

/** the kind her Cards of this slice carry, and the one field that links to the Page the sentence came from */
export const STUDIO_KIND_ID = 'studio-place';
export const STUDIO_KIND_NAME = 'Place';
export const STUDIO_FIELD_ID = 'studio-from';
export const STUDIO_FIELD_NAME = 'From';
/** a Card that stands in NOT PLACED YET carries this second field (text); the Board's band counts the Cards that carry it, and she clears the field on the opened Card when she has placed it */
export const STUDIO_WHERE_ID = 'studio-where';
export const STUDIO_WHERE_NAME = 'Where';
export const STUDIO_WAITING = 'Not placed yet';

// ---- the seal: her words, letter for letter ----
const SENTENCE_END = /[.!?…]["'”’)\]]*$/;
/** One whole sentence of `text`, letter for letter: it begins where a sentence begins, ends with its own full stop, holds no line break (the same rule the server's drop applies). */
export function isWholeSentence(text: string, s: string): boolean {
  if (!s || s !== s.trim() || /[\r\n]/.test(s)) return false;
  let from = 0;
  for (;;) {
    const at = text.indexOf(s, from);
    if (at < 0) return false;
    const before = at === 0 ? '' : text.slice(0, at);
    const startsRight = at === 0 || /\n$/.test(before) || /[.!?…]["'”’)\]]*\s+$/.test(before);
    const after = text.slice(at + s.length);
    const endsRight = SENTENCE_END.test(s) && (after === '' || /^\s/.test(after));
    if (startsRight && endsRight) return true;
    from = at + 1;
  }
}

/** keep a row only if the Page it names holds its name and its whole sentence, and the sentence holds the name */
export function sealRows(rows: readonly StudioRow[], pages: readonly StudioPageText[]): StudioRow[] {
  const byId = new Map(pages.map((p) => [p.id, p]));
  const seen = new Set<string>();
  const out: StudioRow[] = [];
  for (const r of rows) {
    const p = byId.get(r.pageId);
    if (!p || !r.name || !p.text.includes(r.name) || !r.sentence.includes(r.name) || !isWholeSentence(p.text, r.sentence) || seen.has(r.name)) continue;
    seen.add(r.name);
    out.push(r);
  }
  return out;
}
/** an event is kept only if its sentence is one whole sentence of its Page and the words that say when stand in it (FILE IT) */
export function sealEvents(events: readonly { when: string; sentence: string; pageId: string }[], pages: readonly StudioPageText[]): { when: string; sentence: string; pageId: string }[] {
  const byId = new Map(pages.map((p) => [p.id, p])), seen = new Set<string>();
  return events.filter((e) => {
    const p = byId.get(e.pageId), key = `${e.when}|${e.sentence}`;
    if (!p || !e.when || !e.sentence.includes(e.when) || !isWholeSentence(p.text, e.sentence) || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function sealRelations(rels: readonly StudioRelation[], pages: readonly StudioPageText[]): StudioRelation[] {
  const byId = new Map(pages.map((p) => [p.id, p]));
  return rels.filter((r) => { const p = byId.get(r.pageId); return !!p && !!r.a && !!r.b && p.text.includes(r.a) && p.text.includes(r.b) && r.sentence.includes(r.a) && r.sentence.includes(r.b) && isWholeSentence(p.text, r.sentence); });
}

// ---- the Board's own Cards ----
const liveText = (boxes: readonly Box[]): Box[] => boxes.filter((b) => b.kind === 'text' && !b.deletedAt && !b.purgedAt);
/** A Card's name: the first line of its text, trimmed (as the Board reads it everywhere). */
export const cardName = (b: Box): string => (b.text ?? '').split('\n')[0].trim();
/** "On this Board": a live text Card whose name is this name, letter for letter. Decided by the name alone; nothing is saved to remember it. */
export const onThisBoard = (boxes: readonly Box[], name: string): boolean => liveText(boxes).some((b) => cardName(b) === name);

// ---- where a sentence of hers puts a place ----
export type Dir = 'north' | 'south' | 'east' | 'west' | 'inside';
const OPPOSITE: Record<Dir, Dir | null> = { north: 'south', south: 'north', east: 'west', west: 'east', inside: null };
const esc = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export interface Stated { placed: string; ref: string; dir: Dir }
/** What her own sentence states about a relation of two places: the place that stands in a direction from the other, and which direction. "X ... west of Y", "North of Y the road climbs to X", "rode south from Y and reached X", "X stands inside Y's old walls". null = no direction stated. Never guessed. */
export function stated(rel: Pick<StudioRelation, 'a' | 'b' | 'sentence'>): Stated | null {
  const s = rel.sentence;
  for (const [ref, placed] of [[rel.b, rel.a], [rel.a, rel.b]] as const) {
    const r = esc(ref);
    const dirRe = new RegExp(`\\b(north|south|east|west)\\b\\s+(?:of|from)\\s+(?:the\\s+)?${r}(?![\\p{L}\\p{N}])`, 'iu');
    const m = dirRe.exec(s);
    if (m) return { placed, ref, dir: m[1].toLowerCase() as Dir };
    if (new RegExp(`\\binside\\s+(?:the\\s+)?${r}(?![\\p{L}\\p{N}])`, 'iu').test(s)) return { placed, ref, dir: 'inside' };
  }
  return null;
}

export interface Disagreement { a: string; b: string; says: Array<{ sentence: string; pageId: string; placed: string; ref: string; dir: Dir }> }
/** Two ticked Pages whose sentences for the same pair of places state different directions: the app says so in its own words, shows both sentences, picks neither, and the Cards of that pair wait. */
export function disagreements(rels: readonly StudioRelation[]): Disagreement[] {
  const byPair = new Map<string, Array<{ s: Stated; sentence: string; pageId: string }>>();
  for (const r of rels) {
    const st = stated(r);
    if (!st) continue;
    const key = [st.placed, st.ref].sort().join('\u0000');
    (byPair.get(key) ?? byPair.set(key, []).get(key)!).push({ s: st, sentence: r.sentence, pageId: r.pageId });
  }
  const out: Disagreement[] = [];
  for (const list of byPair.values()) {
    // read every statement as "<first name> is <dir> of <second name>", the same way round
    const first = [list[0].s.placed, list[0].s.ref].sort()[0];
    const norm = (x: { s: Stated }): string => (x.s.placed === first ? x.s.dir : OPPOSITE[x.s.dir] ?? `no-${x.s.dir}`);
    const dirs = new Set(list.map(norm));
    const pages = new Set(list.map((x) => x.pageId));
    if (dirs.size > 1 && pages.size > 1) {
      const seen = new Set<string>();
      const says = list.filter((x) => (seen.has(x.sentence) ? false : (seen.add(x.sentence), true))).map((x) => ({ sentence: x.sentence, pageId: x.pageId, placed: x.s.placed, ref: x.s.ref, dir: x.s.dir }));
      out.push({ a: list[0].s.placed, b: list[0].s.ref, says });
    }
  }
  return out;
}

// ---- the Cards a tick makes, and where they stand ----
export const CARD_W = 0.2;
export const CARD_GAP = 0.05;
const LINE_H = 0.0215;   // a Card line in the Board's own type, measured on the real build (Dec 14): about 24 px of a 1,130 px canvas
const CHARS_PER_LINE = 26;
/** the height a card of this text needs at CARD_W (normalized to the page width, as every Card is) */
export const cardHeight = (text: string): number => Math.max(1, text.split('\n').reduce((n, l) => n + Math.max(1, Math.ceil(l.length / CHARS_PER_LINE)), 0)) * LINE_H + 0.03;
/** How the Cards are DRAWN, as the screen measures them, all in the Board's own units (fractions of its width). A Card is often drawn taller than its stored height, and a theme may draw a header above it and a footer under it. */
export interface Drawn {
  /** the drawn top and bottom of a box that is on the Board already, header and footer included */
  of: (b: Box) => { top: number; bottom: number };
  /** the header above and the footer under a new Card (0 where the theme draws none) */
  above: number; below: number;
  /** the drawn height of a new Card that holds this text */
  textH: (text: string) => number;
}
const AS_STORED: Drawn = { of: (b) => ({ top: b.y, bottom: b.y + b.h }), above: 0, below: 0, textH: cardHeight };
/** everything a new Card must not cover: her Cards of words, her placed Pages and her drawings (a connection and a kind's definition are not drawn as Cards) */
const solid = (boxes: readonly Box[]): Box[] => boxes.filter((b) => (b.kind === 'text' || b.kind === 'page-pin' || b.kind === 'ink') && !b.deletedAt && !b.purgedAt);

export interface PlanInput {
  /** the ticked rows to add */
  rows: readonly StudioRow[];
  /** the Board's boxes now (live and not) */
  held: readonly Box[];
  relations: readonly StudioRelation[];
  now: string;
  newId: () => string;
  titleOf: (pageId: string) => string;
  /** how the Cards are drawn now; absent (no screen), stored heights and the estimate stand in */
  drawn?: Drawn;
}
export interface Plan { cards: Box[]; placed: string[]; waiting: string[]; disagree: Disagreement[] }

/** Make the Cards for the ticked rows. A row already on the Board is skipped (SP2). Placement follows only what her sentences state; a pair whose Pages disagree waits. */
export function planCards(input: PlanInput): Plan {
  const live = liveText(input.held);
  const drawn = input.drawn ?? AS_STORED;
  const rows = input.rows.filter((r, i, all) => !onThisBoard(input.held, r.name) && all.findIndex((x) => x.name === r.name) === i);
  const disagree = disagreements(input.relations);
  const bothWait = new Set(disagree.flatMap((d) => [d.a, d.b]));
  const stands = new Map<string, Box>();   // name -> the Card that stands (hers or new), for placing the next
  for (const b of live) if (!stands.has(cardName(b))) stands.set(cardName(b), b);
  const z0 = input.held.reduce((m, b) => Math.max(m, b.z), 0);
  const made: Box[] = [];
  const placed: string[] = []; const waiting: string[] = [];
  const kindId = placeKindId(input.held);
  const mk = (r: StudioRow, x: number, y: number, waits = false): Box => {
    const text = `${r.name}\n${r.sentence}`;
    return { id: input.newId(), kind: 'text', x, y, w: CARD_W, h: drawn.textH(text), z: z0 + made.length + 1, text, cardKind: kindId, fields: { [STUDIO_FIELD_ID]: { e: r.pageId }, ...(waits ? { [STUDIO_WHERE_ID]: STUDIO_WAITING } : {}) }, updatedAt: input.now };
  };
  // a Card that names a place already standing is placed from; passes repeat while a placement unlocks another
  const todo = [...rows]; const wait: StudioRow[] = [];
  const edge = (): Box[] => [...solid(input.held), ...made];
  const extent = (b: Box) => (made.includes(b) ? { top: b.y - drawn.above, bottom: b.y + b.h + drawn.below } : drawn.of(b));
  const inTheWay = (x: number, y: number, h: number): Box | undefined => edge().find((e) => {
    const s = extent(e);
    return x < e.x + e.w - 0.001 && e.x < x + CARD_W - 0.001 && y - drawn.above < s.bottom - 0.0004 && s.top < y + h + drawn.below - 0.0004;
  });
  let progressed = true;
  while (todo.length && progressed) {
    progressed = false;
    for (let i = 0; i < todo.length; i++) {
      const r = todo[i];
      if (bothWait.has(r.name)) continue;
      const rel = input.relations.map((x) => ({ x, st: stated(x) })).find((y) => y.st && y.st.placed === r.name && stands.has(y.st.ref));
      if (!rel || !rel.st) continue;
      const base = stands.get(rel.st.ref)!;
      const h = drawn.textH(`${r.name}\n${r.sentence}`);
      let x = base.x; let y = base.y;
      const d = rel.st.dir;
      if (d === 'inside') {
        // touching the bottom edge of the Card it is inside, never over it; under whatever already stands there
        x = base.x + 0.02; y = extent(base).bottom + drawn.above;
        for (let hit = inTheWay(x, y, h); hit; hit = inTheWay(x, y, h)) y = extent(hit).bottom + drawn.above;
      } else {
        for (let k = 1; k <= 4; k++) {
          x = base.x + (d === 'east' ? (CARD_W + CARD_GAP) * k : d === 'west' ? -(CARD_W + CARD_GAP) * k : 0);
          y = base.y + (d === 'south' ? (extent(base).bottom - base.y + drawn.above + CARD_GAP) * k : d === 'north' ? -(h + drawn.below + CARD_GAP) * k : 0);
          if (!inTheWay(x, y, h)) break;
          if (k === 4) { x = Number.NaN; }
        }
        if (Number.isNaN(x) || x < 0 || y < 0) continue;   // no free place in that direction on the page: it waits, never moves a card of hers
      }
      const card = mk(r, x, y);
      made.push(card); stands.set(r.name, card); placed.push(r.name);
      todo.splice(i, 1); i--; progressed = true;
    }
  }
  wait.push(...todo);
  const bottom = Math.max(0, ...edge().map((b) => extent(b).bottom));
  let rowY = bottom + 0.1;
  let wx = 0.05; let rowBottom = rowY;
  for (const r of wait) {
    if (wx + CARD_W > 1.001) { wx = 0.05; rowY = rowBottom + drawn.above + CARD_GAP; }   // the row stays inside the Board's width
    const card = mk(r, wx, rowY, true);
    made.push(card); waiting.push(r.name);
    rowBottom = Math.max(rowBottom, extent(card).bottom);
    wx += CARD_W + CARD_GAP;
  }
  return { cards: made, placed, waiting, disagree };
}

/** The kind her Place Cards wear on this Board: one she made herself and called Place (by the one rule for the same name, store/cardNames.ts), else Find Places' own (Fable, Dec 22, 10:13 pm). */
export function placeKindId(boxes: readonly Box[]): string {
  return kindsOn(boxes as Box[]).find((k) => k.id !== STUDIO_KIND_ID && nameKey(k.name) === nameKey(STUDIO_KIND_NAME))?.id ?? STUDIO_KIND_ID;
}
const isPlaceCard = (boxes: readonly Box[], b: Box): boolean => b.cardKind === STUDIO_KIND_ID || b.cardKind === placeKindId(boxes);

/** the kind's definition, if the Board does not hold it yet: made by the Board's own kind code (store/cardKinds.ts), a Card names its kind and the definition is the one extra entry (not a Card). [] when it is already there. */
export function withPlaceKind(boxes: readonly Box[], now: string): Box[] {
  const list = Array.from(boxes);
  const id = placeKindId(list);   // hers where she has one: From and Where join it
  const kind = withKind(list, { id, name: STUDIO_KIND_NAME }, now);
  const made = withField(withField(kind, id, { id: STUDIO_FIELD_ID, name: STUDIO_FIELD_NAME, type: 'link', to: 'page' }, now), id, { id: STUDIO_WHERE_ID, name: STUDIO_WHERE_NAME, type: 'text' }, now);
  return made.filter((b) => !list.includes(b));
}

/** UNDO: take back exactly the Cards that press made, by id, into the Board's own Trash (a tombstone, as a deleted Card is). Her own Cards and every other box are the same objects. */
export function undoCards(boxes: readonly Box[], ids: ReadonlySet<string>, now: string): Box[] {
  return boxes.map((b) => (ids.has(b.id) && !b.deletedAt ? { ...b, deletedAt: now, updatedAt: now } : b));
}

/** A waiting Card she has MOVED stops waiting (Fable, Dec 14, 3:39 pm, d; SP5): of `ids`, the Place Cards that stand somewhere else in `boxes` than they did in `before` lose the marker field and nothing else. The same list back when none did. */
export function stopWaiting(boxes: Box[], before: readonly Box[], ids: readonly string[], now: string): Box[] {
  let out: Box[] | null = null;
  boxes.forEach((b, i) => {
    if (!ids.includes(b.id) || !isPlaceCard(boxes, b) || b.fields?.[STUDIO_WHERE_ID] !== STUDIO_WAITING) return;
    const was = before.find((x) => x.id === b.id);
    if (!was || (was.x === b.x && was.y === b.y)) return;
    const { [STUDIO_WHERE_ID]: _marker, ...rest } = b.fields;
    const next: Box = { ...b, fields: rest, updatedAt: now };
    if (Object.keys(rest).length === 0) delete next.fields;
    (out ??= boxes.slice())[i] = next;
  });
  return out ?? boxes;
}
/** does this Board hold a PLACED Place Card (a live one that is not waiting): the north mark stands only then */
export const holdsPlaced = (boxes: readonly Box[]): boolean => liveText(boxes).some((b) => isPlaceCard(boxes, b) && b.fields?.[STUDIO_WHERE_ID] !== STUDIO_WAITING);

// ---- the Pages she reads ----
/** the Pages that start ticked on a NEW visit: only the Page this Board sits under, when there is exactly one; none, or more than one, and nothing starts ticked (Find waits for a tick). Her ticks are never saved. */
export function startTicks(sitsUnder: readonly string[]): string[] {
  const ids = [...new Set(sitsUnder)];
  return ids.length === 1 ? ids : [];
}

/** the Cards that stand in NOT PLACED YET on this Board (live Cards carrying the marker field): the band's count. Reads the Board's own boxes; keeps nothing. */
export const waitingCards = (boxes: readonly Box[]): Box[] => liveText(boxes).filter((b) => isPlaceCard(boxes, b) && b.fields?.[STUDIO_WHERE_ID] === STUDIO_WAITING);

/** The app's own line for two Pages that disagree, in her names and her Pages' titles; it asks, it picks neither: "Salt Marsh is north of Varn in World Bible and south of Varn in Chapter 2. Which is right?" */
export function disagreementLine(d: Disagreement, titleOf: (pageId: string) => string): string {
  const phrase = (x: Disagreement['says'][number]): string => (x.dir === 'inside' ? `inside ${x.ref}` : `${x.dir} of ${x.ref}`);
  const parts = d.says.map((x, i) => (i > 0 && d.says[i - 1].placed === x.placed ? phrase(x) : `${x.placed} is ${phrase(x)}`) + ` in ${titleOf(x.pageId)}`);
  return `${parts.join(' and ')}. Which is right?`;
}

// ---- the caps the server holds (apps/server/src/studioDrops.ts); the check compares these with the server's own numbers, so a press that would be refused is stopped here, with a line, before anything is sent ----
export const CAPS = { pages: 24, totalChars: 600_000, pieceChars: 120_000, cards: 200, cardChars: 2_000 } as const;
export interface Fit { ok: boolean; why?: 'pages' | 'chars' | 'piece' | 'cards' }
/** can these Pages (and, for What's Missing?, these Cards) go in one press */
export function fits(pages: ReadonlyArray<{ text: string }>, cards: ReadonlyArray<{ title: string; text: string }> | null): Fit {
  const total = pages.reduce((n, p) => n + p.text.length, 0);
  if (pages.length > CAPS.pages) return { ok: false, why: 'pages' };
  if (total > CAPS.totalChars) return { ok: false, why: 'chars' };
  if (cards) {
    if (cards.length > CAPS.cards || cards.some((c) => c.title.length > CAPS.cardChars || c.text.length > CAPS.cardChars)) return { ok: false, why: 'cards' };
    if (total > CAPS.pieceChars) return { ok: false, why: 'piece' };
  }
  return { ok: true };
}
/** this Board's Cards as What's Missing? reads them: the first line is the name, the rest is the Card's words. A kind's definition, a connection, a pin and a Card in the Trash are not Cards here. */
export function cardsToSend(boxes: readonly Box[]): Array<{ title: string; text: string }> {
  return liveText(boxes).map((b) => { const [first, ...rest] = (b.text ?? '').split('\n'); return { title: first.trim(), text: rest.join('\n').trim() }; }).filter((c) => c.title || c.text);
}
