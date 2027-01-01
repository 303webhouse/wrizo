import type { Box } from '../../types';
import { namedKindOf, type NamedKind } from '../../store/boardKind';
import { liveBoxes } from '../../store/boxTombstones';
import { kindsOn } from '../../store/cardKinds';
import { sheetOf } from '../../store/inkSheet';
import { heldLand } from '../../store/placeSigns';
import type { DeskTermId } from '../../store/deskLexicon';

// The six kinds' words and marks (mockups B10a, B10b), and the series Plan's (step 4 S5).
export const KIND_WORD: Readonly<Record<NamedKind, DeskTermId>> = {
  plan: 'boardKindPlan', world: 'boardKindWorld', map: 'boardKindMap', inside: 'insKind', storyboard: 'boardKindStoryboard', sources: 'boardKindSources', blank: 'boardKindBlank', 'series-plan': 'boardKindSeriesPlan',
};
export const KIND_LINE: Readonly<Record<NamedKind, DeskTermId>> = {
  plan: 'boardKindPlanLine', world: 'boardKindWorldLine', map: 'boardKindMapLine', inside: 'insKindSay', storyboard: 'boardKindStoryboardLine', sources: 'boardKindSourcesLine', blank: 'boardKindBlankLine', 'series-plan': 'boardKindSeriesPlanLine',
};

// What a Board in the list is told by (Fable, Dec 25, 11:02 pm): a kind she chose, else what stands on it
export type ListMark = NamedKind | 'cards' | 'people' | 'places' | 'timeline' | 'panels' | 'frames';
const PEOPLE_DECKS = ['people-and-houses', 'character-study', 'relationship-map'];
export function listMarkOf(boxes: Box[]): ListMark {
  const live = liveBoxes(boxes), named = namedKindOf({ boxes: live });
  if (named === 'map' || heldLand(live) !== '') return 'map';
  if (named !== 'blank') return named;
  const deck = live.find((b) => b.deckStep)?.deckStep?.deck ?? '', defs = kindsOn(live);
  const of = (word: string) => { const ids = new Set([word, ...defs.filter((k) => k.name.trim().toLowerCase() === word).map((k) => k.id)]); return live.filter((b) => !!b.cardKind && ids.has(b.cardKind)).length; };
  if (deck === 'timeline' || of('event')) return 'timeline';
  if (PEOPLE_DECKS.includes(deck) || live.some((b) => ['parent', 'parent2', 'partner'].some((f) => !!b.fields?.[f]))) return 'people';
  if (deck === 'worldbuilding') return 'world';
  const people = of('person') + of('house'), places = of('place');
  if (people || places) return people >= places ? 'people' : 'places';
  const sheets = live.map(sheetOf).filter(Boolean);
  return sheets.length ? (sheets.includes('frame') ? 'frames' : 'panels') : 'cards';
}

const MARKS: Readonly<Record<ListMark, JSX.Element>> = {
  cards: <path d="M5.5 6.5v-3h12v9h-3M2.5 6.5h12v10h-12z" />,
  people: <><circle cx="7.5" cy="6.5" r="2.8" /><path d="M2.5 17c0-3.2 2.2-5.4 5-5.4s5 2.2 5 5.4" /><circle cx="14" cy="7.5" r="2.2" /><path d="M13.6 11.8c2.4.1 4 1.9 4 4.4" /></>,
  places: <><path d="M10 18S4.5 12.2 4.5 8a5.5 5.5 0 0 1 11 0c0 4.200-5.500 10-5.500 10z" /><circle cx="10" cy="8" r="2" /></>,
  timeline: <><path d="M1.5 10h17M4.5 10V6M10 10v4M15.500 10V6" /><circle cx="4.500" cy="4.500" r="1.500" /><circle cx="10" cy="15.500" r="1.500" /><circle cx="15.500" cy="4.500" r="1.500" /></>,
  panels: <path d="M3.500 2.500h13v15h-13zM3.500 8h13M10.500 8v9.500" />,
  frames: <path d="M2.500 3h15v9h-15zM2.500 15h15M2.500 17.500h9" />,
  plan: <><rect x="2.5" y="2.5" width="4" height="4" /><rect x="2.5" y="13.5" width="4" height="4" /><path d="M4.5 6.5v7M10 4.5h8M10 15.5h8" /></>,
  world: <><circle cx="10" cy="10" r="8" /><ellipse cx="10" cy="10" rx="3.5" ry="8" /><path d="M2 10h16" /></>,
  map: <path d="M2.5 4.5l5-2 5 2 5-2v13l-5 2-5-2-5 2zM7.5 2.5v13M12.5 4.5v13" />,
  inside: <path d="M2.5 3h15v14h-15zM2.5 10h5M10.500 10h7M10 3v3.500M10 10v2M10 15v2" />,
  storyboard: <><rect x="2" y="3.5" width="7" height="5" /><rect x="11" y="3.5" width="7" height="5" /><rect x="2" y="11.5" width="7" height="5" /><rect x="11" y="11.5" width="7" height="5" /></>,
  sources: <path d="M2.5 16.5v-13h5l2 2.5h8v10.5zM6.5 11h7" />,
  blank: <rect x="3" y="2.5" width="14" height="15" strokeDasharray="3 2.4" />,
  'series-plan': <><rect x="2.5" y="2.5" width="4" height="4" /><rect x="2.5" y="13.5" width="4" height="4" /><path d="M4.5 6.5v7M10 4.5h8M10 10h8M10 15.5h8" /></>,
};

export const KindMark = ({ kind, size = 20 }: { kind: ListMark; size?: number }) => (
  <svg data-mark={kind} className="wz-kind-mark" viewBox="0 0 20 20" width={size} height={size} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.3">{MARKS[kind]}</svg>
);
