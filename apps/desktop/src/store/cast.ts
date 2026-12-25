import { liveBoxes } from './boxTombstones';
import { nameKey } from './cardNames';
import { firstPlainLine, plainLines } from './entryText';
import { isPictureField } from './peoplePickers';
import { kindedCards, type BibleBoard } from './storyBible';
import { findNames, nameLists } from './storyNames';
import { peopleRows } from './worldRoom';

// WHO IS ON HER PAGE, AND WHAT SHE LET IN (TRUST; Fable, Dec 24: her world on her Page, tips 2 and 3, Characters). By itself a Section shows only what the Page already says: each Person of the chosen
// Board whose name the Page's words say, written as the Page writes it, in the order they first appear. Anything more of her Card is there because she pressed it in, and it is held as it stood then:
// a later change on the Card waits until she takes it. Names are found the one way the Names tab finds them (store/storyNames.ts); a Card's House, birth and words are read as the World room reads them
// (store/worldRoom.ts). Pure: nothing is read from the store and nothing is kept.

/** What can be let in of one Person's Card. */
export const PARTS = ['line', 'portrait', 'house', 'born', 'alsoCalled', 'fullName', 'said', 'means', 'whose'] as const;   // the presses' own order (picture 04). A portrait is a picture: it follows the Board and is never held
export type Part = typeof PARTS[number];
/** PLACES ARE CHARACTERS FOR ANOTHER KIND (next-wave brief, part 2): her line, Picture and Also Called; a Place's Size, Condition, Terrain and Weather are never read here (they may be rolled words). */
export type Who = 'person' | 'place' | 'word';
/** A Word's line is the word, how it is said, what it means and whose (the Glossary; Fable, Dec 24, 10:18 am). */
export const PARTS_OF: Record<Who, readonly Part[]> = { person: ['line', 'portrait', 'house', 'born', 'alsoCalled', 'fullName'], place: ['line', 'portrait', 'alsoCalled'], word: ['said', 'means', 'whose'] };
/** Her own copy of a word let in; `was`: what the Card said then, only where hers differs. */
export interface Held { mine: string; was?: string; at: string }
export interface CardChoice {
  who?: { in: boolean; at: string };
  show?: Partial<Record<Part, { on: boolean; at: string }>>;
  held?: Partial<Record<Part, Held>>;
}
export type CastChoices = Record<string, CardChoice | undefined>;

/** A Section that goes out, in the Doc's order. */
export interface CastSection { id: string; text: string }
export interface CastRow {
  card: string;
  /** her Card's own name */
  name: string;
  /** as this Page writes it (the Card's name where the Page never says it) */
  shown: string;
  /** where the Page first says any name of theirs; null: it never does */
  first: { section: string; at: number } | null;
  /** her other names for them that the Page says too, so she can see it; nothing on the Page says they are one */
  others: string[];
  /** listed: the Page names them, unless she took them off or let them in */
  on: boolean;
  /** what the Card says today */
  facts: Record<Part, string>;
  show: Record<Part, boolean>;
  held: Partial<Record<Part, Held>>;
  /** let in, and the Card says otherwise now */
  changed: Part[];
  who: Who;
  /** her Card, or its Board, is in the Trash: what she let in stays, and nothing is drawn from the Card */
  trashed: boolean;
}

const capital = (s: string): string => s.charAt(0).toLocaleUpperCase() + s.slice(1);

/** Every Person of the Board: those the Page names first, in the order it first names them, then the rest by name. `boards`: any others a Card's links reach (its House). */
export function castOf(board: BibleBoard, sections: readonly CastSection[], choices: CastChoices = {}, boards: readonly BibleBoard[] = [board], trashed: ReadonlySet<string> = new Set(), who: Who = 'person'): CastRow[] {
  // a Card of the Tutor's words is never hers to list (Save This Talk)
  const talk = new Set(kindedCards(board).filter((c) => c.card.talk).map((c) => c.card.id));
  const also = new Map<string, string[]>();
  for (const c of kindedCards(board)) if (c.kind === who && !c.card.talk) also.set(nameKey(c.name), [...(also.get(nameKey(c.name)) ?? []), ...c.also]);
  const { lists, forms, parts } = nameLists([board]);
  const looked = [...forms, ...[...parts.values()].flat()];
  const found = sections.map((s) => findNames(s.text, looked));
  const read: CardRead[] = who === 'person' ? peopleRows(board, boards) : who === 'place' ? placesOf(board, boards) : wordsOf(board, boards);
  const people = new Map(read.map((r) => [r.card, r]));
  const rows = [...lists[who]].filter(([, p]) => !talk.has(p.card)).map(([key, p]): CastRow => {
    // a part of a name counts for a Person alone (the Names tab's rule)
    const words = who === 'person' ? parts.get(key) ?? [] : [], others = also.get(key) ?? [];
    const mine = new Set([...p.keys, ...words.map(nameKey)]);
    const mentions = found.flatMap((list, i) => list.filter((m) => mine.has(m.key)).map((m) => ({ ...m, section: sections[i].id })));
    const written = (k: string): string => [p.name, ...others, ...words].find((form) => nameKey(form) === k) ?? p.name;
    const full = mentions.some((m) => m.key === key);
    // a Glossary lists the word as her Card has it, however the Page last said it
    const shown = who === 'word' || !mentions.length || full ? p.name : capital(written(mentions[0].key));
    const said = [...new Set(mentions.map((m) => m.key))].filter((k) => others.some((o) => nameKey(o) === k)).map((k) => capital(written(k)));
    const card = people.get(p.card), choice = choices[p.card];
    const show = Object.fromEntries(PARTS.map((k) => [k, !!choice?.show?.[k]?.on])) as Record<Part, boolean>;
    const held = choice?.held ?? {};
    // a trashed Card says nothing new: what she holds stands as its facts, and there is no picture of it
    const away = trashed.has(p.card);
    const facts: Record<Part, string> = away
      ? (Object.fromEntries(PARTS.map((k) => [k, k === 'portrait' ? '' : held[k]?.mine ?? ''])) as Record<Part, string>)
      : { line: card?.words ?? '', portrait: card?.picture ?? '', house: card?.house?.name ?? '', born: card?.born ?? '', alsoCalled: others.join(', '), fullName: p.name, said: card?.said ?? '', means: card?.means ?? '', whose: card?.whose ?? '' };
    return {
      card: p.card, name: p.name, shown,
      first: mentions.length ? { section: mentions[0].section, at: mentions[0].at } : null,
      others: said.filter((o) => o !== shown),
      on: choice?.who?.in ?? mentions.length > 0,
      facts, show, held, who,
      changed: away ? [] : PARTS.filter((k) => k !== 'portrait' && show[k] && !!held[k] && facts[k] !== (held[k]!.was ?? held[k]!.mine)),
      trashed: away,
    };
  // a Card in the Trash stays only for what is held of it, or because she let the person in (a name the Page merely says goes with its Card; a picture is never held)
  }).filter((r) => !r.trashed || (r.on && (choices[r.card]?.who?.in === true || PARTS.some((k) => k !== 'portrait' && r.show[k] && !!r.held[k]?.mine.trim()))));
  const order = (r: CastRow): [number, number] => (r.first ? [sections.findIndex((s) => s.id === r.first!.section), r.first.at] : [Infinity, 0]);
  return rows.sort((a, b) => { const x = order(a), y = order(b); return x[0] - y[0] || x[1] - y[1] || a.name.localeCompare(b.name); });
}

/** What a Section reads of one Card beyond its names (a Person's, as the World room reads them; a Place has no House and no birth). */
interface CardRead { card: string; words: string; picture?: string; house?: { name: string }; born?: string; said?: string; means?: string; whose?: string }
/** Her Place Cards as a Section reads them: the words after the name, and the picture its Picture field points at. */
function placesOf(board: BibleBoard, boards: readonly BibleBoard[]): CardRead[] {
  const all = new Map(boards.map((b) => [b.id, liveBoxes(b.boxes)]));
  return kindedCards(board).filter((c) => c.kind === 'place').map(({ card }) => {
    const link = Object.entries(card.fields ?? {}).find(([field]) => isPictureField(field))?.[1] as { e?: string; b?: string } | undefined;
    const picture = link?.e && link.b ? all.get(link.e)?.find((x) => x.id === link.b)?.file : undefined;
    return { card: card.id, words: plainLines(card.text ?? '').slice(1).join(' ').trim(), ...(picture ? { picture } : {}) };
  });
}

/** Her Word Cards as the Glossary reads them: how it is said, what it means, and whose it is (the name of the Card its link reaches). */
function wordsOf(board: BibleBoard, boards: readonly BibleBoard[]): CardRead[] {
  const all = new Map(boards.map((b) => [b.id, liveBoxes(b.boxes)]));
  return kindedCards(board).filter((c) => c.kind === 'word').map(({ card }) => {
    const f = (card.fields ?? {}) as Record<string, unknown>;
    const text = (v: unknown): string => (typeof v === 'string' ? v.trim() : '');
    const link = f.whose as { e?: string; b?: string } | undefined;
    const owner = link?.e && link.b ? all.get(link.e)?.find((x) => x.id === link.b) : undefined;
    return { card: card.id, words: '', said: text(f.said), means: text(f.means), whose: owner ? firstPlainLine(owner.text ?? '') ?? '' : text(f.whose) };
  });
}

/** The names as they stand on the page: hers who are listed, in the rows' order. */
export const castLines = (rows: readonly CastRow[]): string[] => rows.filter((r) => r.on).map((r) => r.shown);

const value = (r: CastRow, k: Part): string => (r.show[k] ? (r.held[k]?.mine ?? '').replace(/\s*\n\s*/g, ' ').trim() : '');
const pictureOfRow = (r: CastRow): string | null => (r.show.portrait && r.facts.portrait ? r.facts.portrait : null);

/** One listed person as the page sets them: their lines, and their picture where she let portraits in and they have one. */
export interface CastEntry { card: string; text: string; portrait: string | null }
export function castEntries(rows: readonly CastRow[], say: (k: 'worldBorn' | 'worldAlsoCalled') => string): CastEntry[] {
  return rows.filter((r) => r.on).map((r) => {
    if (r.who === 'word') return { card: r.card, text: [`**${r.shown}**`, value(r, 'said'), value(r, 'means'), value(r, 'whose')].filter(Boolean).join(' · '), portrait: null };   // a Glossary's line
    const house = value(r, 'house'), born = value(r, 'born');
    let alsoCalled = value(r, 'alsoCalled');
    // a place stands under the name her Page says: that one is not said again, and her Card's own name is said with the others (Fable, Dec 24; NOMAD's find)
    if (r.who === 'place' && alsoCalled) alsoCalled = [r.name, ...alsoCalled.split(', ')].filter((n, i, all) => nameKey(n) !== nameKey(r.shown) && all.findIndex((x) => nameKey(x) === nameKey(n)) === i).join(', ');
    const text = [`**${value(r, 'fullName') || r.shown}**${house ? ` *${house}*` : ''}`, born && say('worldBorn').replace('{v}', born), alsoCalled && say('worldAlsoCalled').replace('{v}', alsoCalled), value(r, 'line')].filter(Boolean).join('\n');
    return { card: r.card, text, portrait: pictureOfRow(r) };
  });
}
/** Anything more than names is let in: the page stands at the left. */
export const castOpen = (rows: readonly CastRow[]): boolean => rows.some((r) => r.on && (!!pictureOfRow(r) || PARTS.some((k) => k !== 'portrait' && !!value(r, k))));

/** The Section's words. Names alone stand centred, as in a playbill; the moment anything more is let in they stand at the left, each person's name, then what she let in, a line apart. */
export function castText(rows: readonly CastRow[], say: (k: 'worldBorn' | 'worldAlsoCalled') => string): string {
  const lineEach = rows.some((r) => r.who === 'word');
  return castOpen(rows) ? castEntries(rows, say).map((e) => e.text).join(lineEach ? '\n' : '\n\n') : castLines(rows).map((n) => `>< ${n}`).join('\n');
}
