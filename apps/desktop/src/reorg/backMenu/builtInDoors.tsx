import type { CSSProperties, ReactNode } from 'react';
import type { DeskTermId } from '../../store/lexicon/terms';
import { CardMap, deckMap, visualMap } from '../../components/CardMap';
import { FORMS_GROUPS, cardRange, coverTermKey } from '../../decks/formCounts';
import type { DeckDefinition } from '../../decks/types';
import type { VisualRow } from '../../decks/visual';
import type { KindsRow } from '../../decks/people';
import type { GuideNode } from '../presetGuide';
import { projectTree } from '../projects/projectGuide';
import { projectType } from '../projects/projectTypes';
import { presetBar } from './myPresets';
import { GENRE_SETS, type PlanPreset } from './planPresets';
import { presetsFor } from './PresetsMenu';
import { NEEDS } from '../newWindow/needs';

// THE BUILT-INS BESIDE MY PRESETS (PRESETS-B, Dec 15; mockup A1: "the built-in doors down the left, My Presets under them, in one picker"). Each place that opens PresetPicker.tsx hands it its own doors from here:
// the Plan tab its structures and sets, a Board the doors of its Presets window (all but the Guide, which opens only from its own door in that window), the New Project guide its first answers. (The New Page box's doors are the picker's own.)
// Nothing here writes: a door's `use` is the host's, and it is the same act as pressing that preset where it has always stood.

export interface BuiltInCard { id: string; name: string; kind: string; sum: string; map: ReactNode }
export interface BuiltInDoor {
  id: string;
  word: string;
  path?: string;
  /** the door's presets, shown in the box as cards; absent: pressing the door is `go` */
  cards?: () => readonly BuiltInCard[];
  use?: (cardId: string) => void;
  /** the button under this door's cards; absent: the box's own */
  action?: DeskTermId;
  go?: () => void;
}

type Say = (k: DeskTermId) => string;
const count = (t: Say, n: number, one: DeskTermId, many: DeskTermId): string => (n === 1 ? t(one) : t(many).replace('{n}', String(n)));
const sumOf = (t: Say, name: string, facts: string): string => t('myPresetSum').replace('{name}', () => name).replace('{facts}', () => facts);
const bar = (i: number, level: number, length: number) => <span key={i} className="wz-mine-bar" style={{ marginLeft: level * 8, width: `${Math.min(92 - level * 6, 34 + length * 2)}%`, '--bar': presetBar(undefined) } as CSSProperties} />;

const GUIDE_PATH = 'M7 1.5a5.5 5.5 0 1 0 0 11a5.5 5.5 0 1 0 0-11zM9.2 4.8L8 8L4.8 9.2L6 6z';

export function planDoors(t: Say, fill: (preset: PlanPreset) => void, kind = ''): BuiltInDoor[] {
  const door = (id: string, word: DeskTermId, path: string, list: readonly PlanPreset[]): BuiltInDoor => ({
    id, word: t(word), path, action: 'myPresetFill',
    cards: () => list.map((p) => {
      const rows = count(t, p.rows.length, 'myPresetRowOne', 'myPresetRows');
      return { id: p.id, name: t(p.name), kind: rows, sum: sumOf(t, t(p.name), rows), map: p.rows.slice(0, 7).map((r, i) => bar(i, r.depth, t(r.title).length)) };
    }),
    use: (cardId) => { const p = list.find((x) => x.id === cardId); if (p) fill(p); },
  });
  return [
    door('structures', 'myPresetStructures', 'M2 2.5h10M4.5 5.5h7.5M4.5 8.5h7.5M2 11.5h10', presetsFor(kind)),   // the Page's own kind stands first, as in the Plan's list (Fable, Dec 25)
    door('sets', 'planSetHead', 'M2 4h7v8H2zM5 4V2h7v8H9', GENRE_SETS),
  ];
}

/** A Board's own: the parts of its Presets window, in its order, each named for what she needs (reorg/newWindow/needs.ts); what none of them names stands last, as there. */
export function boardDoors(t: Say, o: { decks: readonly DeckDefinition[]; visual?: readonly VisualRow[]; kinds?: readonly KindsRow[]; use: (deckId: string) => void }): BuiltInDoor[] {
  const makes = (deck: DeckDefinition): string => {
    const range = cardRange(deck);
    if (!range) return t('boardPresetsMakesPages');
    const [a, b] = range;
    return a === b ? t('boardPresetsMakes').replace('{n}', String(a)) : t('boardPresetsMakesRange').replace('{a}', String(a)).replace('{b}', String(b));
  };
  const known = new Set(FORMS_GROUPS.flatMap((g) => g.decks as readonly string[]));
  const all = new Map<string, () => BuiltInCard>([
    ...o.decks.filter((d) => known.has(d.id)).map((d): [string, () => BuiltInCard] => [d.id, () => ({ id: d.id, name: t(d.nameTerm), kind: makes(d), sum: t(coverTermKey(d.id) as DeskTermId), map: <CardMap shape={deckMap(d)} /> })]),
    ...(o.kinds ?? []).map((r): [string, () => BuiltInCard] => [r.id, () => ({ id: r.id, name: t(r.nameTerm), kind: t(r.makesTerm), sum: t(r.lineTerm), map: <CardMap shape={r.map} /> })]),
    ...(o.visual ?? []).map((v): [string, () => BuiltInCard] => [v.id, () => ({ id: v.id, name: t(v.nameTerm), kind: t(v.makesTerm), sum: t(v.note.line), map: <CardMap shape={visualMap(v, t)} /> })]),
  ]);
  const named = new Set(NEEDS.flatMap((n) => n.of));
  return [...NEEDS.map((n) => ({ id: n.id, word: n.word, of: n.of.filter((x) => all.has(x)) })), { id: 'else', word: 'needElse' as DeskTermId, of: [...all.keys()].filter((x) => !named.has(x)) }]
    .filter((n) => n.of.length > 0)
    .map((n): BuiltInDoor => ({ id: n.id, word: t(n.word), action: 'myPresetUseDeck', use: o.use, cards: () => n.of.map((x) => all.get(x)!()) }));
}

export function projectDoors(t: Say, o: { start: (typeId: string, pilot: string | null) => void; guide: () => void }): BuiltInDoor[] {
  // the Project types an answer leads to, each once; a type the guide splits by a last question (TV Series: Half-Hour or Hour) is one card for each
  const landings = (node: GuideNode, said: DeskTermId): { type: string; pilot: string | null; said: DeskTermId }[] =>
    node.kind === 'question'
      ? [...node.answers, ...node.more].flatMap((a) => landings(a.next, a.word))
      : node.landing.project ? [{ type: node.landing.project, pilot: node.landing.pick.preset, said }] : [];
  const first = projectTree();
  return [
    ...[...first.answers, ...first.more].map((answer): BuiltInDoor => ({
      id: answer.id, word: t(answer.word), action: 'myPresetStartProject',
      cards: () => {
        const seen = new Map<string, { type: string; pilot: string | null; said: DeskTermId }>();
        for (const l of landings(answer.next, answer.word)) { const key = l.pilot ? `${l.type}:${l.pilot}` : l.type; if (!seen.has(key)) seen.set(key, l); }
        return [...seen].flatMap(([id, l]) => {
          const type = projectType(l.type);
          if (!type) return [];
          const name = l.pilot ? `${t(type.word)} · ${t(l.said)}` : t(type.word);
          const docs = count(t, type.pages.length, 'myPresetDocCountOne', 'myPresetDocCount');
          const boards = count(t, type.boards.length, 'myPresetBoardsOne', 'myPresetBoards');
          return [{
            id, name, kind: t('myPresetProjectCard').replace('{pages}', () => docs).replace('{boards}', () => boards), sum: sumOf(t, name, `${docs}, ${boards}`),
            map: <>{type.pages.slice(0, 4).map((p, i) => bar(i, 0, p.name ? t(p.name).length : 12))}<span className="wz-mine-blocks">{type.boards.slice(0, 8).map((_, i) => <i key={i} />)}</span></>,
          }];
        });
      },
      use: (cardId) => { const [type, pilot] = cardId.split(':'); o.start(type, pilot ?? null); },
    })),
    { id: 'guide', word: t('nwNotSure'), path: GUIDE_PATH, go: o.guide },
  ];
}
