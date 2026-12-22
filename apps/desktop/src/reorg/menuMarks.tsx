import type { ContextMenuItem } from '../store/contextMenu';
import type { DeskTermId } from '../store/deskLexicon';
import { COLOUR_SLOTS, SLOT_WORD, type ColourSlot } from './colourSlots';

// ICONS BEFORE WORDS (Nick, Dec 4; Fable, Dec 5): what a menu draws in place of words, written once for every menu that has it.

// THE COLOURS, one line of swatches: "no colour" first, then the six. Each names itself; the one worn is marked (her own custom colour marks none).
export function colourPicks(t: (id: DeskTermId) => string, worn: ColourSlot | null, none: boolean, pick: (c: ColourSlot | null) => void): ContextMenuItem {
  return { group: t('reorgColour'), picks: [
    { id: 'none', label: t('reorgColourNone'), colour: 'none', checked: none, onSelect: () => pick(null) },
    ...COLOUR_SLOTS.map((c) => ({ id: c, label: t(SLOT_WORD[c]), colour: c, checked: worn === c, onSelect: () => pick(c) })),
  ] };
}

// A SECTION'S FOUR MOVES: up and down are arrows; in and out are the indent and outdent marks (lines with a small arrow), so the four never read as "move it four ways".
const MARKS = {
  up: 'M7 12V2M3 6l4-4 4 4',
  down: 'M7 2v10M3 8l4 4 4-4',
  in: 'M1 2h12M7 5.5h6M7 8.5h6M1 12h12M1 7h4M3 5l2 2-2 2',
  out: 'M1 2h12M7 5.5h6M7 8.5h6M1 12h12M5 7H1M3 5L1 7l2 2',
} as const;

export const MoveMark = ({ way }: { way: keyof typeof MARKS }) => (
  <svg className="wz-menu-mark" data-move-mark={way} viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" focusable="false"><path d={MARKS[way]} /></svg>
);

// THE TRASH, in the Section's own icon size (Trash a Section, from its row menu and from Structure)
export const TrashMark = () => (
  <svg className="wz-menu-mark" data-move-mark="trash" viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" focusable="false"><path d="M2 3.5h10M5.5 3.5V1.8h3v1.7M3.2 3.5l.6 8.7h6.4l.6-8.7M5.7 6v4M8.3 6v4" /></svg>
);
