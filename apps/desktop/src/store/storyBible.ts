import { isKept } from './keptPerson';
import type { Box } from '../types';
import { liveBoxes } from './boxTombstones';
import { kindsOn, rowsOfCard } from './cardKinds';
import { namedCards, nameKey, type NamedCard } from './cardNames';
import { plainLines } from './entryText';
import type { DeskTermId } from './lexicon/terms';
import { withPeopleKinds, withPlaces } from './peopleKinds';
import { canTake, heldByOthers, holdsAName, partsOf } from './firstNames';
import { isPictureField } from './peoplePickers';
import { cardHeight, CARD_GAP, CARD_W, placeKindId, STUDIO_KIND_ID, STUDIO_WAITING, STUDIO_WHERE_ID, withPlaceKind } from './studioFind';
import { namesAPerson } from './keptNew';
import { isOwnPicture, pictureOfSlot } from './ownPicture';

// STORY BIBLE, THE LIST (PRESETS-B; Fable, Dec 22; place-card-brief-dec22.md section 4). Pure. Her own Person, Place and House Cards, read where they lie and never copied, with this script's scene counts.
// The names come from the script as store/scriptNames.ts gives them; "the same name" is store/cardNames.ts's one rule. Nothing is kept or written.
//   in this script first, most scenes first, then as first met; the rest after, with no number
//   a scene counts once for a Card, however many of its names are in it; `as` is each name the script used that is not the Card's own
//   two Cards with one name are two rows, each marked a twin so the screen can name its Board
//   Houses are listed when she has one, never counted; a Card of any other kind, or of none, is not listed

export interface BibleBoard { id: string; name: string; boxes?: Box[] | null }
type Named = readonly { name: string; scenes: readonly { no: number }[] }[];
export interface BibleRow { board: string; boardName: string; card: string; name: string; words: string; picture?: string; /** her Portrait as saved, when it is a person kept from the tray */ kept?: unknown; scenes: number | null; as: string[]; twin: boolean; offer?: { word: string; cue: string; n: number } }
export interface StoryBible { characters: BibleRow[]; otherCharacters: BibleRow[]; locations: BibleRow[]; otherLocations: BibleRow[]; houses: BibleRow[] }

type Kind = 'person' | 'place' | 'house' | 'word';   // a Word is found as a place is, and names nobody (Dec 24)
const kindOfCard = (id: string | undefined, name: string): Kind | null =>
  !id ? null : id === 'person' || namesAPerson(name) ? 'person' : id === 'house' || name === 'house' ? 'house' : id === STUDIO_KIND_ID || name === 'place' ? 'place' : id === 'word' || name === 'word' ? 'word' : null;

interface Said { nos: Set<number>; said: string[]; first: number }
const sceneMap = (list: Named): Map<string, Said> => {
  const out = new Map<string, Said>();
  list.forEach((n, i) => {
    const key = nameKey(n.name);
    const at = out.get(key) ?? { nos: new Set<number>(), said: [], first: i };
    n.scenes.forEach((s) => at.nos.add(s.no));
    at.said.push(n.name);
    out.set(key, at);
  });
  return out;
};

/** Her named Cards on one Board that are a Person, a Place or a House, each with its kind. Story Bible and a story's Names (store/storyNames.ts) read the same ones. */
export function kindedCards(board: BibleBoard): (NamedCard & { kind: Kind })[] {
  const kinds = new Map(kindsOn(liveBoxes(board.boxes)).map((k) => [k.id, nameKey(k.name)]));
  return namedCards([board]).flatMap((c) => { const kind = kindOfCard(c.card.cardKind, kinds.get(c.card.cardKind ?? '') ?? ''); return kind ? [{ ...c, kind }] : []; });
}

export function storyBible(boards: readonly BibleBoard[], script: { characters: Named; locations: Named }): StoryBible {
  const rows: Record<Exclude<Kind, 'word'>, { row: BibleRow; keys: string[] }[]> = { person: [], place: [], house: [] };
  for (const board of boards) {
    const boxes = liveBoxes(board.boxes);
    for (const { card, name, also, kind } of kindedCards(board)) {
      if (kind === 'word') continue;   // the Story Bible lists people and places; her words are the Glossary's
      const value = rowsOfCard(boxes, card).find((r) => isPictureField(r.id))?.value;
      const picture = pictureOfSlot(value, (e, b) => (e === board.id ? boxes.find((x) => x.id === b) : undefined));
      const row: BibleRow = { board: board.id, boardName: board.name, card: card.id, name, words: plainLines(card.text ?? '').slice(1).join(' '), scenes: null, as: [], twin: false };
      if (picture) row.picture = picture;
      if (isKept(value) && !isOwnPicture(value)) row.kept = value;
      rows[kind].push({ row, keys: [...new Set([name, ...also].map(nameKey).filter(Boolean))] });
    }
  }
  for (const list of Object.values(rows)) {
    const count = new Map<string, number>();
    for (const { row } of list) count.set(nameKey(row.name), (count.get(nameKey(row.name)) ?? 0) + 1);
    for (const { row } of list) row.twin = (count.get(nameKey(row.name)) ?? 0) > 1;
  }
  const split = (list: { row: BibleRow; keys: string[] }[], names: Map<string, Said>): [BibleRow[], BibleRow[]] => {
    const met: { row: BibleRow; first: number }[] = []; const rest: BibleRow[] = [];
    for (const { row, keys } of list) {
      const hits = keys.map((k) => names.get(k)).filter((h): h is Said => !!h);
      if (!hits.length) { rest.push(row); continue; }
      row.scenes = new Set(hits.flatMap((h) => [...h.nos])).size;
      row.as = hits.flatMap((h) => h.said).filter((s) => nameKey(s) !== nameKey(row.name));
      met.push({ row, first: Math.min(...hits.map((h) => h.first)) });
    }
    met.sort((a, b) => (b.row.scenes as number) - (a.row.scenes as number) || a.first - b.first);
    return [met.map((m) => m.row), rest];
  };
  const said = sceneMap(script.characters);
  const [characters, otherCharacters] = split(rows.person, said);
  // A CUE THAT IS ONE WORD OF HER NAME (Fable, Dec 23, 8:24 am: JORY, and a Card called Jory Oake) is offered, never counted by itself (store/firstNames.ts): the lists stand as they were, and the row says so.
  const persons = new Set(rows.person.map(({ row }) => `${row.board} ${row.card}`));
  const theirs = heldByOthers(boards.flatMap((b) => namedCards([b]).filter((c) => holdsAName(c.card.cardKind)).map((c) => ({ holder: persons.has(`${b.id} ${c.card.id}`) ? `person ${nameKey(c.name)}` : `${b.id} ${c.card.id}`, forms: [c.name, ...c.also] }))));
  const boxesOf = new Map(boards.map((b) => [b.id, liveBoxes(b.boxes)]));
  for (const { row, keys } of rows.person) {
    const best = partsOf(row.name, keys, (w) => theirs(w, `person ${nameKey(row.name)}`)).map((word) => ({ word, hit: said.get(nameKey(word)) })).filter((p) => p.hit)
      .sort((a, b) => (b.hit as Said).nos.size - (a.hit as Said).nos.size).find((p) => canTake(boxesOf.get(row.board) ?? [], row.card, p.word));
    if (best?.hit) row.offer = { word: best.word, cue: best.hit.said[0], n: best.hit.nos.size };
  }
  const [locations, otherLocations] = split(rows.place, sceneMap(script.locations));
  return { characters, otherCharacters, locations, otherLocations, houses: rows.house.map((h) => h.row) };
}

// + : A CARD IN HER OWN WORDS, from the list itself. It goes on the first Board that already holds its kind (the caller puts this script's own Boards first); with none the caller makes one. A place is never
// put on a map for her: on a Board that is a map it waits under Not Placed Yet.
export function boardFor(kind: 'person' | 'place', boards: readonly BibleBoard[]): string | null {
  for (const board of boards) {
    const boxes = liveBoxes(board.boxes);
    const names = new Map(kindsOn(boxes).map((k) => [k.id, nameKey(k.name)]));
    if ([...names].some(([id, name]) => kindOfCard(id, name) === kind) || boxes.some((b) => b.kind === 'text' && kindOfCard(b.cardKind, names.get(b.cardKind ?? '') ?? '') === kind)) return board.id;
  }
  return null;
}

/** The Board's boxes with the new Card: her name and nothing else, below what stands there. The kind and its fields are added where they are missing, by the same roads as the Board's own Presets. */
export function withNewCard(boxes: Box[], o: { kind: 'person' | 'place'; name: string; say: (k: DeskTermId) => string; now: string; id: string; waits: boolean }): Box[] {
  let out = o.kind === 'person' ? withPeopleKinds(boxes, o.say, o.now) : withPlaces(boxes, o.say, o.now);
  if (o.waits && o.kind === 'place') {
    const added = withPlaceKind(out, o.now);   // From and Where, which Not Placed Yet reads
    out = out.filter((b) => !added.some((a) => a.id === b.id)).concat(added);
  }
  const person = kindsOn(out).find((k) => k.id === 'person') ?? kindsOn(out).find((k) => nameKey(k.name) === 'person') ?? kindsOn(out).find((k) => namesAPerson(k.name));
  const stands = liveBoxes(out).filter((b) => b.kind === 'text' || b.kind === 'page-pin' || b.kind === 'ink');
  const card: Box = {
    id: o.id, kind: 'text', x: 0.05, y: stands.length ? Math.max(...stands.map((b) => b.y + b.h)) + CARD_GAP : 0.05, w: CARD_W, h: cardHeight(o.name),
    z: out.reduce((z, b) => Math.max(z, b.z), 0) + 1, text: o.name, cardKind: o.kind === 'person' ? (person?.id ?? 'person') : placeKindId(out), updatedAt: o.now,
  };
  if (o.waits && o.kind === 'place') card.fields = { [STUDIO_WHERE_ID]: STUDIO_WAITING };
  return out.concat(card);
}
