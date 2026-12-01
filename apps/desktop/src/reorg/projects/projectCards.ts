import type { DeskTermId } from '../../store/lexicon/terms';
import { CARD_H, colWidth, colX, rowY } from '../../decks/layout';
import type { Box } from '../../types';
import type { ProjectCards } from './projectTypes';

// THE TWO SMALL BOARDS THE PRESETS FILE WRITES (project-presets.md appendix A4 Series Arc and A5 Story Ideas; the questions copied from the catalogue's own). A card is its title with its question as the card's
// placeholder (Box.prompt), the shape every guided deck deals: the question is never her words. They are not in the Board library: they arrive with a Project type only.
// "How many to start with?" is answered Three, the first answer, as a deck's wizard is on arrival.

const COLS = 2;
const card = (id: string, i: number, title: string, prompt: string): Box => ({ id, kind: 'text', x: colX(i % COLS, COLS), y: rowY(Math.floor(i / COLS)), w: colWidth(COLS), h: CARD_H, z: i + 1, text: `${title}\n`, prompt });

export function projectCards(which: ProjectCards, t: (k: DeskTermId) => string, newId: () => string): Box[] {
  if (which === 'story-ideas') return [0, 1, 2].map((i) => card(newId(), i, t('guideProjCardIdea'), t('guideProjCardIdeaQ')));
  const each = which === 'series-arc-books' ? t('guideProjCardBook') : t('guideProjCardEpisode');
  return [card(newId(), 0, t('guideProjCardLong'), t('guideProjCardLongQ')), ...[1, 2, 3].map((i) => card(newId(), i, each, t('guideProjCardTurnQ')))];
}
