// WHAT SHE NEEDS, NOT WHAT IT IS CALLED (Nick, Dec 31: presets are there "to remove creativity blocks from writers who get overwhelmed with knowing how to start, how to organize, where to go next, or what's missing"). The gallery is in eight parts, each named for
// where a writer stands, and every preset stands in one of them. One added later and listed nowhere here stands last, under Everything Else, so none can be lost.
import type { DeskTermId } from '../../store/lexicon/terms';

export interface Need { id: string; word: DeskTermId; line: DeskTermId; of: readonly string[] }
export const NEEDS: readonly Need[] = [
  { id: 'start', word: 'needStart', line: 'needStartLine', of: ['memory-map', 'image-bank', 'narrow-my-question', 'visual-beats'] },
  { id: 'shape', word: 'needShape', line: 'needShapeLine', of: ['three-act', 'story-circle', 'hero-journey', 'feature-screenplay', 'scene-sequel', 'timeline'] },
  { id: 'people', word: 'needPeople', line: 'needPeopleLine', of: ['character-study', 'relationship-map', 'people-and-houses', 'visual-character', 'factions'] },
  { id: 'world', word: 'needWorld', line: 'needWorldLine', of: ['worldbuilding', 'visual-map', 'visual-inside', 'places', 'rules', 'canon', 'words'] },
  { id: 'case', word: 'needCase', line: 'needCaseLine', of: ['argument-essay', 'research-paper', 'thesis', 'literature-map', 'fact-check-ledger'] },
  { id: 'win', word: 'needWin', line: 'needWinLine', of: ['pitch-story', 'business-proposal', 'grant', 'logic-model', 'stakeholder-map', 'comparable-books'] },
  { id: 'sort', word: 'needSort', line: 'needSortLine', of: ['from-my-pages', 'collection-order', 'interview-notes', 'source-map', 'feature-story'] },
  { id: 'draw', word: 'needDraw', line: 'needDrawLine', of: ['visual-storyboard', 'visual-comic', 'visual-splash', 'visual-manga', 'visual-yonkoma', 'visual-scroll', 'visual-ekonte', 'visual-thumbnail', 'visual-dummy', 'visual-spread', 'visual-graphic', 'visual-loop', 'visual-chart'] },
];
/** the part a Board's own kind opens at, by the door it used to lead with */
export const NEED_FIRST: Readonly<Record<string, string>> = { story: 'shape', script: 'shape', paper: 'case', work: 'win', visual: 'draw' };
