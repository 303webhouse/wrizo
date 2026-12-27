// NEW'S OWN LIST (PRESETS-B's; moved here by TRUST, Dec 25, so Find or Do offers the same presets by the same names): every preset, Plan and Board, and what tells two of a name apart. Nothing is saved.
import type { DeskTermId } from '../../store/lexicon/terms';
import { DECKS } from '../../decks/library';
import { VISUAL_PRESETS } from '../../decks/visual';
import { PRESETS } from '../docKinds';
import { libraryItems, type LibraryItem } from '../doors/doorData';
import { VISUAL_SEARCH } from '../searchWords';
import { ASKED_BOARDS, ASKED_PRESETS } from '../find/askedNames';
import { presetFinds } from '../find/findPresets';
import { searchLibrary } from '../doors/doorData';

type Say = (k: DeskTermId) => string;

// the Board column holds the Visual presets too, as the old Boards list did (Fable, Dec 25, 5:01 am): a press makes the Board from it; what each makes is searched with its name, and its own
// search words as a Board's presets window reads them, so "graphic novel" finds Comic Pages (Fable, Dec 26, 6:28 am)
const listed = (t: Say): LibraryItem[] => [...libraryItems(t, DECKS), ...VISUAL_PRESETS.map((v) => ({ kind: 'deck' as const, id: v.id, name: t(v.nameTerm), family: null, asks: VISUAL_SEARCH[v.id] ?? [], words: [...(VISUAL_SEARCH[v.id] ?? []), ...[v.makesTerm, v.note.line].map((k) => t(k).toLowerCase())] }))];

// what people call their own writing is matched with the sheet's words (find/askedNames.ts)
export const newList = (t: Say): LibraryItem[] => listed(t).map((x) => {
  const asked = x.kind === 'preset' ? ASKED_PRESETS[x.id] : x.kind === 'deck' ? ASKED_BOARDS[x.id] : undefined;
  return asked ? { ...x, asked, words: [...x.words, ...asked], ...(x.asks ? { asks: [...x.asks, ...asked] } : {}) } : x;
});

/** What Every Preset and New's own field find: the kind she named first, as Find or Do ranks it, then whatever else holds what she typed. */
export const newSearch = (items: readonly LibraryItem[], query: string): LibraryItem[] => {
  const first = presetFinds(items, query, items.length);
  return [...first, ...searchLibrary(items, query).filter((x) => !first.includes(x))];
};

export const newNames = (items: readonly LibraryItem[]): Record<string, number> => items.reduce<Record<string, number>>((n, x) => ({ ...n, [x.name]: (n[x.name] ?? 0) + 1 }), {});

// two of a name are not the same thing: the Board one says Board and the Plan one Plan, and then the Page one says Page (Fable, Dec 25, 1:15 am); of two presets for a Page, the screen's says Script
export const newTag = (t: Say, names: Record<string, number>, x: LibraryItem): string => (x.kind === 'deck' ? t('nwBoard') : x.kind === 'structure' ? t('nwPlan') : (names[x.name] ?? 0) < 2 ? '' : PRESETS.find((p) => p.id === x.id)?.kind === 'screenplay' ? t('doorScript') : t('nwPage'));
