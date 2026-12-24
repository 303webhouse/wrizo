// PRESETS-B: A BOARD'S FOUR VISUAL PRESETS - their rows, questions and words (Fable, Dec 4, 12:19 and 12:53 am; load-sheet-visual.md). What each lays out is VISUAL-B's pure function (store/visualPresets.ts). They stand
// BESIDE the deck library, not in it, so the new-project door, Help Me Choose, Project types, Flux's nodes and the Forms block counts do not change. A row has a deck's shape only so the one wizard asks its question.
import { visualPieces, VISUAL_ANSWERS, type VisualPieces, type VisualPreset } from '../store/visualPresets';
import type { DeskTermId } from '../store/lexicon/terms';
import type { PresetNote } from '../reorg/presetNotes';
import type { Box, Stroke } from '../types';
import type { DeckAnswers, DeckDefinition } from './types';

export interface VisualRow extends DeckDefinition {
  preset: VisualPreset;
  makesTerm: DeskTermId;      // "It Makes"
  promptTerm?: DeskTermId;    // the grey prompt on its cards; none for Comic Pages
  note: PresetNote;           // the "?"
}

const COUNT: Record<string, DeskTermId> = { '4': 'visualCount4', '8': 'visualCount8', '12': 'visualCount12', '16': 'visualCount16', '24': 'visualCount24' };

function row(preset: VisualPreset, nameTerm: DeskTermId, makesTerm: DeskTermId, note: PresetNote, promptTerm?: DeskTermId): VisualRow {
  const counts = VISUAL_ANSWERS[preset];
  return {
    id: `visual-${preset}`, room: 'every', preset, nameTerm, makesTerm, note, promptTerm,
    questions: counts.length ? [{ id: 'pages', promptTerm: 'visualAskPages', options: counts.map((n) => ({ id: n, labelTerm: COUNT[n] })) }] : [],
    deal: () => [],   // nothing is dealt through the deck engine: the press calls visualArrival
  };
}

export const VISUAL_PRESETS: readonly VisualRow[] = [
  // the Map stands first, and its press makes New Board's Map Board (components/BoardEditor.tsx): nothing of visualPieces' Map is dealt, which only draws the card's small picture (Fable, Dec 24)
  row('map', 'visualMapName', 'visualMapMakes', { line: 'visualMapLine', does: 'visualMapDoes', eg: 'visualMapEg' }, 'visualMapPrompt'),
  row('thumbnail', 'visualThumbName', 'visualThumbMakes', { line: 'visualThumbLine', does: 'visualThumbDoes', eg: 'visualThumbEg' }, 'visualThumbPrompt'),
  row('comic', 'visualComicName', 'visualComicMakes', { line: 'visualComicLine', does: 'visualComicDoes', eg: 'visualComicEg', must: 'visualComicMust' }),
  row('storyboard', 'visualStoryName', 'visualStoryMakes', { line: 'visualStoryLine', does: 'visualStoryDoes', eg: 'visualStoryEg' }, 'visualStoryPrompt'),
];

export const visualRowOf = (id: string): VisualRow | undefined => VISUAL_PRESETS.find((v) => v.id === id);

/** What a press on a row brings: the NEW pieces only, which the caller appends, so hers cannot be touched. */
export function visualArrival(row: VisualRow, answers: DeckAnswers, boxes: Box[], strokes: Stroke[], say: (k: DeskTermId) => string, newId: () => string): VisualPieces {
  return visualPieces(row.preset, answers.pages ?? null, row.promptTerm ? say(row.promptTerm) : '', boxes, strokes, newId);
}
