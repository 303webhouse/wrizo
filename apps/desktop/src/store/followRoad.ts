// FOLLOW A PERSON ACROSS THE MAP (MAPS; Fable, Dec 24, follow-a-person-brief-dec24.md). Pure: it reads her Cards and writes nothing.
// An event of hers (a Card on her Timeline Board, in her order) is a stop where it speaks of both a person and a place on her Map: by a field that holds one (either way
// round), by a line she drew, or by the name in its own words, Also Called too, found by the one rule that finds names (store/mentions.ts).
// The order is hers: a When is shown as she wrote it and is never read here.
import type { Box, CardValue } from '../types';
import { liveBoxes } from './boxTombstones';
import { isPictureField } from './peoplePickers';
import { nameKey } from './cardNames';
import { wordsOf } from './firstNames';
import { rowsOfCard } from './cardKinds';
import { kindedCards, type BibleBoard } from './storyBible';
import { nameLists } from './storyNames';
import { mentionsOf, type MentionPage } from './mentions';
import { walkOrder } from './walk';
import { whenOf, WHEN_ID } from './eventKind';
import { plainLines } from './entryText';
import { tagsIn } from './cardTags';
import { withoutFontMarks } from './markRuns';
import { landRecord } from './boardLand';

/** A place on her Map: its Card, and where its sign stands, in the Board's units (shares of its width). */
export interface FollowPlace { card: string; name: string; x: number; y: number }
/** An event: who it speaks of (people, by name), and which places on the Map, in the order her words name them. */
export interface FollowEvent { card: string; name: string; when?: string; who: string[]; where: string[] }
export interface FollowStop { place: string; events: string[] }
export interface FollowRoad { stops: FollowStop[]; off: string[] }
export interface FollowMeeting { place: string; event: string; who: string[] }
export interface Following {
  /** in the Timeline's order */
  events: FollowEvent[];
  places: FollowPlace[];
  /** each person's name as written, by the key the events use */
  names: ReadonlyMap<string, string>;
  /** the key of each Person Card, by "board card" */
  cards: ReadonlyMap<string, string>;
}

const bare = (s: string): string => s.replace(/(\s*#[^\s#]+)+\s*$/, '').trim();
const at = (board: string, card: string): string => `${board} ${card}`;
const isScale = (b: Box): boolean => tagsIn(b.text ?? '').some((t) => t.key === 'scale');

export function followingOf(input: { boards: readonly BibleBoard[]; timeline: string; map: string; words: { event: string; when: string } }): Following {
  const { boards, timeline, map, words } = input;
  const live = new Map(boards.map((b) => [b.id, liveBoxes(b.boxes)]));
  const kinded = boards.flatMap((b) => kindedCards(b));
  const kindAt = new Map(kinded.map((c) => [at(c.board, c.card.id), c.kind]));

  // her people: one row for each name, with every form of it
  const people = new Map<string, { name: string; forms: Set<string>; parts: string[] }>();
  const cards = new Map<string, string>();
  const { forms: named, parts } = nameLists(boards);
  for (const c of kinded) {
    if (c.kind !== 'person') continue;
    const key = nameKey(c.name);
    const row = people.get(key) ?? { name: bare(c.name) || c.name, forms: new Set<string>(), parts: parts.get(key) ?? [] };
    for (const f of [c.name, bare(c.name), ...c.also]) if (f) row.forms.add(f);
    people.set(key, row);
    cards.set(at(c.board, c.card.id), key);
  }

  // the places that stand on her Map: the sign's middle is the Card's own x, y over a land, the Card's middle without one
  const mapBoxes = live.get(map) ?? [];
  const hasLand = !!landRecord(mapBoxes.find((b) => b.kind === 'board-meta')?.land)?.held;
  const places: FollowPlace[] = [];
  const placeForms = new Map<string, Set<string>>();
  for (const c of kinded) {
    if (c.kind !== 'place' || c.board !== map || isScale(c.card)) continue;
    const name = bare(c.name) || c.name;
    places.push({ card: c.card.id, name, x: hasLand ? c.card.x : c.card.x + c.card.w / 2, y: hasLand ? c.card.y : c.card.y + c.card.h / 2 });
    placeForms.set(c.card.id, new Set([c.name, name, ...c.also].filter(Boolean)));
  }
  const byName = new Map<string, string[]>();   // a form's key -> the places on the Map that go by it
  for (const [card, forms] of placeForms) for (const f of forms) byName.set(nameKey(f), [...(byName.get(nameKey(f)) ?? []), card]);
  // a Card of the same place on another Board (her Places) lends the Map's its Also Called
  for (const c of kinded) {
    if (c.kind !== 'place' || c.board === map) continue;
    for (const here of byName.get(nameKey(bare(c.name) || c.name)) ?? []) for (const f of c.also) { placeForms.get(here)!.add(f); byName.set(nameKey(f), [...new Set([...(byName.get(nameKey(f)) ?? []), here])]); }
  }

  // what she tied by hand: a field that holds a Card (never a face), either way round; a line drawn on the Timeline Board
  const ties = new Map<string, string[]>();
  const tie = (a: string, b: string) => { ties.set(a, [...(ties.get(a) ?? []), b]); ties.set(b, [...(ties.get(b) ?? []), a]); };
  for (const board of boards) {
    const boxes = live.get(board.id)!;
    for (const card of boxes) {
      if (card.kind !== 'text') continue;
      for (const f of rowsOfCard(boxes, card)) {
        const v = f.value as CardValue | null;
        if (!v || typeof v !== 'object' || !v.e || !v.b || isPictureField(f.id)) continue;
        tie(at(board.id, card.id), at(v.e, v.b));
      }
    }
  }
  for (const box of live.get(timeline) ?? []) if (box.kind === 'connection' && box.connA && box.connB) tie(at(timeline, box.connA), at(timeline, box.connB));

  // the events, in her order, and what each says
  const held = live.get(timeline) ?? [];
  const eventBoxes = walkOrder(held).filter((b) => { const k = kindAt.get(at(timeline, b.id)); return k !== 'person' && k !== 'place' && k !== 'house' && !isScale(b); });
  const pages: MentionPage[] = eventBoxes.map((card) => ({
    id: card.id,
    sections: [
      { id: 'words', text: withoutFontMarks(card.text ?? '').replace(/^\s+/, '') },
      ...rowsOfCard(held, card).filter((f) => f.id !== 'alsocalled' && f.id !== WHEN_ID && f.name?.trim().toLowerCase() !== words.when.trim().toLowerCase() && typeof f.value === 'string').map((f) => ({ id: f.id, text: f.value as string })),
    ],
  }));
  const wanted = [...new Set([...[...people.values()].flatMap((p) => [...p.forms]), ...[...placeForms.values()].flatMap((f) => [...f])])];
  const firsts = [...new Set([...people.values()].flatMap((p) => p.parts))];
  const known = new Set([...wanted, ...firsts].map(nameKey));
  // another name of hers keeps its own words ("Hollin Ford" is not Hollin): her people's, places', houses' and words', and of those only the ones that share a word with
  // a name looked for, as Where Did I Say That reads them (store/mentions.ts cardForms)
  const wordKeys = (form: string): string[] => wordsOf(form).map((w) => nameKey(w));
  const seen = new Set([...wanted, ...firsts].flatMap(wordKeys));
  const others: string[] = [];
  let rest = [...new Set([...named, ...[...parts.values()].flat()])].filter((f) => !known.has(nameKey(f)));
  for (let grew = true; grew;) {
    grew = false;
    rest = rest.filter((f) => {
      const theirs = wordKeys(f);
      if (!theirs.some((w) => seen.has(w))) return true;
      others.push(f); theirs.forEach((w) => seen.add(w)); grew = true;
      return false;
    });
  }
  const said = new Map<string, { key: string; part: boolean; order: number }[]>();
  if (wanted.length && pages.length) {
    const sectionAt = new Map(pages.flatMap((p) => p.sections.map((s, i) => [at(p.id, s.id), i] as const)));
    for (const slip of mentionsOf({ name: wanted[0], also: wanted.slice(1), parts: firsts }, pages, others)) {
      const word = slip.sentence.slice(slip.at - slip.from, slip.end - slip.from);
      const list = said.get(slip.page) ?? [];
      list.push({ key: nameKey(word), part: slip.part, order: (sectionAt.get(at(slip.page, slip.section)) ?? 0) * 1e7 + slip.at });
      said.set(slip.page, list);
    }
  }
  const byForm = new Map<string, string[]>();   // a person's form -> who goes by it
  for (const [key, p] of people) for (const f of p.forms) byForm.set(nameKey(f), [...new Set([...(byForm.get(nameKey(f)) ?? []), key])]);
  const byFirst = new Map<string, string[]>();
  for (const [key, p] of people) for (const f of p.parts) byFirst.set(nameKey(f), [...(byFirst.get(nameKey(f)) ?? []), key]);

  const placeIds = new Set(places.map((p) => p.card));
  const events: FollowEvent[] = eventBoxes.map((card) => {
    const who = new Set<string>(), where: string[] = [];
    const found = (said.get(card.id) ?? []).sort((a, b) => a.order - b.order);
    for (const s of found) {
      for (const key of (s.part ? byFirst : byForm).get(s.key) ?? []) who.add(key);
      for (const p of byName.get(s.key) ?? []) if (!where.includes(p)) where.push(p);
    }
    for (const end of ties.get(at(timeline, card.id)) ?? []) {
      const person = cards.get(end);
      if (person) who.add(person);
      const [b, c] = [end.slice(0, end.indexOf(' ')), end.slice(end.indexOf(' ') + 1)];
      if (kindAt.get(end) !== 'place') continue;
      const there = b === map && placeIds.has(c) ? [c] : byName.get(nameKey(bare(plainLines((live.get(b) ?? []).find((x) => x.id === c)?.text ?? '').find((l) => l.trim()) ?? ''))) ?? [];
      for (const p of there) if (!where.includes(p)) where.push(p);
    }
    const when = whenOf(held, card, words);
    return { card: card.id, name: plainLines(card.text ?? '').find((l) => l.trim())?.trim() ?? '', ...(when ? { when } : {}), who: [...who], where };
  });

  return { events, places, names: new Map([...people].map(([k, p]) => [k, p.name])), cards };
}

/** One person's road: the places in the Timeline's order, the same place twice running as one stop; and the events of theirs that name no place on the Map. */
export function roadOf(f: Following, person: string): FollowRoad {
  const stops: FollowStop[] = [], off: string[] = [];
  for (const e of f.events) {
    if (!e.who.includes(person)) continue;
    if (!e.where.length) { off.push(e.card); continue; }
    for (const place of e.where) {
      const last = stops[stops.length - 1];
      if (last?.place === place) { if (!last.events.includes(e.card)) last.events.push(e.card); } else stops.push({ place, events: [e.card] });
    }
  }
  return { stops, off };
}

/** A road is drawn only where there is somewhere to go: two stops or more. */
export const canFollow = (road: FollowRoad): boolean => road.stops.length >= 2;

/** Where two or more of the followed people meet: one event speaks of them, at one place. */
export function meetingsOf(f: Following, people: readonly string[]): FollowMeeting[] {
  const out: FollowMeeting[] = [];
  for (const e of f.events) {
    const who = people.filter((p) => e.who.includes(p));
    if (who.length < 2) continue;
    for (const place of e.where) out.push({ place, event: e.card, who });
  }
  return out;
}
