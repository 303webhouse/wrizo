// NEW'S OWN LIST (PRESETS-B's; moved here by TRUST, Dec 25, so Find or Do offers the same presets by the same names): every preset, Plan and Board, and what tells two of a name apart. Nothing is saved.
import type { DeskTermId } from '../../store/lexicon/terms';
import { DECKS } from '../../decks/library';
import { VISUAL_PRESETS } from '../../decks/visual';
import { PRESETS } from '../docKinds';
import { libraryItems, type LibraryItem } from '../doors/doorData';
import { VISUAL_SEARCH } from '../searchWords';

type Say = (k: DeskTermId) => string;

// the Board column holds the Visual presets too, as the old Boards list did (Fable, Dec 25, 5:01 am): a press makes the Board from it; what each makes is searched with its name, and its own
// search words as a Board's presets window reads them, so "graphic novel" finds Comic Pages (Fable, Dec 26, 6:28 am)
export const newList = (t: Say): LibraryItem[] => [...libraryItems(t, DECKS), ...VISUAL_PRESETS.map((v) => ({ kind: 'deck' as const, id: v.id, name: t(v.nameTerm), family: null, asks: VISUAL_SEARCH[v.id] ?? [], words: [...(VISUAL_SEARCH[v.id] ?? []), ...[v.makesTerm, v.note.line].map((k) => t(k).toLowerCase())] }))];

export const newNames = (items: readonly LibraryItem[]): Record<string, number> => items.reduce<Record<string, number>>((n, x) => ({ ...n, [x.name]: (n[x.name] ?? 0) + 1 }), {});

// two of a name are not the same thing: the Board one says Board and the Plan one Plan, and then the Page one says Page (Fable, Dec 25, 1:15 am); of two presets for a Page, the screen's says Script
export const newTag = (t: Say, names: Record<string, number>, x: LibraryItem): string => (x.kind === 'deck' ? t('nwBoard') : x.kind === 'structure' ? t('nwPlan') : (names[x.name] ?? 0) < 2 ? '' : PRESETS.find((p) => p.id === x.id)?.kind === 'screenplay' ? t('doorScript') : t('nwPage'));
