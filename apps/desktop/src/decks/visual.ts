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
  // an Inside stands beside it, the same way: its press makes the Board one, and its own view lays the rooms (studio/inside)
  row('inside', 'insKind', 'insMakes', { line: 'insKindSay', does: 'insDoes', eg: 'insEg' }),
  row('thumbnail', 'visualThumbName', 'visualThumbMakes', { line: 'visualThumbLine', does: 'visualThumbDoes', eg: 'visualThumbEg' }, 'visualThumbPrompt'),
  row('comic', 'visualComicName', 'visualComicMakes', { line: 'visualComicLine', does: 'visualComicDoes', eg: 'visualComicEg', must: 'visualComicMust' }),
  // the other page grids, beside Comic Pages (Fable, Dec 24, wave four)
  row('splash', 'visualSplashName', 'visualSplashMakes', { line: 'visualSplashLine', does: 'visualSplashDoes', eg: 'visualSplashEg' }),
  row('manga', 'visualMangaName', 'visualMangaMakes', { line: 'visualMangaLine', does: 'visualMangaDoes', eg: 'visualMangaEg' }),
  row('yonkoma', 'visualYonkomaName', 'visualYonkomaMakes', { line: 'visualYonkomaLine', does: 'visualYonkomaDoes', eg: 'visualYonkomaEg' }),
  row('scroll', 'visualScrollName', 'visualScrollMakes', { line: 'visualScrollLine', does: 'visualScrollDoes', eg: 'visualScrollEg' }),
  row('storyboard', 'visualStoryName', 'visualStoryMakes', { line: 'visualStoryLine', does: 'visualStoryDoes', eg: 'visualStoryEg' }, 'visualStoryPrompt'),
  row('character', 'visualCharacterName', 'visualCharacterMakes', { line: 'visualCharacterLine', does: 'visualCharacterDoes', eg: 'visualCharacterEg' }, 'visualCharacterPrompt'),
  row('beats', 'visualBeatsName', 'visualBeatsMakes', { line: 'visualBeatsLine', does: 'visualBeatsDoes', eg: 'visualBeatsEg' }, 'visualBeatsPrompt'),
  row('dummy', 'visualDummyName', 'visualDummyMakes', { line: 'visualDummyLine', does: 'visualDummyDoes', eg: 'visualDummyEg' }, 'visualDummyPrompt'),
  row('spread', 'visualSpreadName', 'visualSpreadMakes', { line: 'visualSpreadLine', does: 'visualSpreadDoes', eg: 'visualSpreadEg' }),
  // wave three (Fable, Dec 24, 2:30 pm)
  row('ekonte', 'visualEkonteName', 'visualEkonteMakes', { line: 'visualEkonteLine', does: 'visualEkonteDoes', eg: 'visualEkonteEg' }, 'visualEkontePrompt'),
  row('chart', 'visualChartName', 'visualChartMakes', { line: 'visualChartLine', does: 'visualChartDoes', eg: 'visualChartEg' }, 'visualChartPrompt'),
  row('graphic', 'visualGraphicName', 'visualGraphicMakes', { line: 'visualGraphicLine', does: 'visualGraphicDoes', eg: 'visualGraphicEg' }, 'visualGraphicPrompt'),
  row('loop', 'visualLoopName', 'visualLoopMakes', { line: 'visualLoopLine', does: 'visualLoopDoes', eg: 'visualLoopEg' }, 'visualLoopPrompt'),
];

// Loop Wall's three lanes, as they stand left to right
const LOOP_LANES: readonly DeskTermId[] = ['visualLoopMinute', 'visualLoopSession', 'visualLoopGame'];

export const visualRowOf = (id: string): VisualRow | undefined => VISUAL_PRESETS.find((v) => v.id === id);

/** What a press on a row brings: the NEW pieces only, which the caller appends, so hers cannot be touched. */
export function visualArrival(row: VisualRow, answers: DeckAnswers, boxes: Box[], strokes: Stroke[], say: (k: DeskTermId) => string, newId: () => string, rows: readonly string[] = []): VisualPieces {
  return visualPieces(row.preset, answers.pages ?? null, row.promptTerm ? say(row.promptTerm) : '', boxes, strokes, newId, row.preset === 'loop' ? LOOP_LANES.map(say) : rows);
}

// DEAL FROM HER PAGES (Fable, Dec 24, next wave two 1b): where her Project has Sections, Thumbnail Sheet and Comic Pages offer one Sheet for each, first; where it has a screenplay, Storyboard asks for the first
// time, one frame for each scene or twelve. On a Board already dealt the same choice says what is still missing. Over sixty it says the number and asks once. `missing`: what has no frame here yet.
export const DEAL_MANY = 60;
export interface HerPagesCount { sections: number; missingSections: number; scenes: number; missingScenes: number; plans?: readonly { id: string; name: string }[] }
export function visualRowsFor(rows: readonly VisualRow[], hers: HerPagesCount, say: (k: DeskTermId) => string): readonly VisualRow[] {
  const words = (one: DeskTermId, many: DeskTermId, n: number): string => say(n === 1 ? one : many).replace('{n}', String(n));
  return rows.map((r) => {
    const scenes = r.preset === 'storyboard';
    if (r.preset === 'beats') return (hers.plans?.length ?? 0) > 1 ? { ...r, questions: [{ id: 'plan', promptTerm: 'visualAskPlan' as DeskTermId, options: hers.plans!.map((p) => ({ id: p.id, labelTerm: 'visualBeatsName' as DeskTermId, label: p.name })) }] } : r;
    if (r.preset !== 'thumbnail' && r.preset !== 'comic' && r.preset !== 'storyboard') return r;
    const all = scenes ? hers.scenes : hers.sections, left = scenes ? hers.missingScenes : hers.missingSections;
    if (!all || !left) return r;
    const whole = left === all;
    const label = whole
      ? words(scenes ? 'visualEachSceneOne' : 'visualEachSectionOne', scenes ? 'visualEachScene' : 'visualEachSection', left)
      : words(scenes ? 'visualMissingFrameOne' : 'visualMissingSheetOne', scenes ? 'visualMissingFrames' : 'visualMissingSheets', left);
    const mine = { id: 'hers', labelTerm: 'visualEachSection' as DeskTermId, label };
    const questions = scenes
      ? [{ id: 'frames', promptTerm: 'visualAskFrames' as DeskTermId, options: [mine, { id: '12', labelTerm: 'visualCount12' as DeskTermId }] }]
      : r.questions.map((q) => (q.id === 'pages' ? { ...q, options: [mine, ...q.options] } : q));
    const sure = left > DEAL_MANY ? [{ id: 'sure', promptTerm: 'visualAskMany' as DeskTermId, prompt: say('visualAskMany').replace('{n}', String(left)), onlyIf: { question: scenes ? 'frames' : 'pages', options: ['hers'] },
      options: [{ id: 'yes', labelTerm: 'visualMakeAll' as DeskTermId, label: say('visualMakeAll').replace('{n}', String(left)) }, { id: 'no', labelTerm: 'visualNotNow' as DeskTermId }] }] : [];
    return { ...r, questions: [...questions, ...sure] };
  });
}
