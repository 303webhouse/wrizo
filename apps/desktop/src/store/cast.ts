import { nameKey } from './cardNames';
import { kindedCards, type BibleBoard } from './storyBible';
import { findNames, nameLists } from './storyNames';

// WHO IS ON HER PAGE (TRUST; Fable, Dec 24: her world on her Page, tip 2, Characters, names only). By itself a Section shows only what the Page already says: each Person of the chosen Board whose name the
// Page's words say, written as the Page writes it, in the order they first appear. Her Card's other words, House, picture and dates are not read here. Names are found the one way the Names tab finds them
// (store/storyNames.ts): whole names, Also Called, and a word of a name that is nobody else's. Pure: nothing is read from the store and nothing is kept.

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
}
export type CastChoices = Record<string, { who?: { in: boolean; at: string } } | undefined>;

const capital = (s: string): string => s.charAt(0).toLocaleUpperCase() + s.slice(1);

/** Every Person of the Board: those the Page names first, in the order it first names them, then the rest by name. */
export function castOf(board: BibleBoard, sections: readonly CastSection[], choices: CastChoices = {}): CastRow[] {
  // a Card of the Tutor's words is never hers to list (Save This Talk)
  const talk = new Set(kindedCards(board).filter((c) => c.card.talk).map((c) => c.card.id));
  const also = new Map<string, string[]>();
  for (const c of kindedCards(board)) if (c.kind === 'person' && !c.card.talk) also.set(nameKey(c.name), [...(also.get(nameKey(c.name)) ?? []), ...c.also]);
  const { lists, forms, parts } = nameLists([board]);
  const looked = [...forms, ...[...parts.values()].flat()];
  const found = sections.map((s) => findNames(s.text, looked));
  const rows = [...lists.person].filter(([, p]) => !talk.has(p.card)).map(([key, p]): CastRow => {
    const words = parts.get(key) ?? [], others = also.get(key) ?? [];
    const mine = new Set([...p.keys, ...words.map(nameKey)]);
    const mentions = found.flatMap((list, i) => list.filter((m) => mine.has(m.key)).map((m) => ({ ...m, section: sections[i].id })));
    const written = (k: string): string => [p.name, ...others, ...words].find((form) => nameKey(form) === k) ?? p.name;
    const full = mentions.some((m) => m.key === key);
    const shown = !mentions.length || full ? p.name : capital(written(mentions[0].key));
    const said = [...new Set(mentions.map((m) => m.key))].filter((k) => others.some((o) => nameKey(o) === k)).map((k) => capital(written(k)));
    return {
      card: p.card, name: p.name, shown,
      first: mentions.length ? { section: mentions[0].section, at: mentions[0].at } : null,
      others: said.filter((o) => o !== shown),
      on: choices[p.card]?.who?.in ?? mentions.length > 0,
    };
  });
  const order = (r: CastRow): [number, number] => (r.first ? [sections.findIndex((s) => s.id === r.first!.section), r.first.at] : [Infinity, 0]);
  return rows.sort((a, b) => { const x = order(a), y = order(b); return x[0] - y[0] || x[1] - y[1] || a.name.localeCompare(b.name); });
}

/** The names as they stand on the page: hers who are listed, in the rows' order. */
export const castLines = (rows: readonly CastRow[]): string[] => rows.filter((r) => r.on).map((r) => r.shown);
