import type { DeskTermId } from '../../store/lexicon/terms';
import { CARD_H, colWidth, colX, rowY } from '../../decks/layout';
import type { Box } from '../../types';
import type { ProjectCards } from './projectTypes';

// THE TWO SMALL BOARDS THE PRESETS FILE WRITES (project-presets.md appendix A4 Series Arc and A5 Story Ideas; the questions copied from the catalogue's own). A card is its title with its question as the card's
// placeholder (Box.prompt), the shape every guided deck deals: the question is never her words. They are not in the Board library: they arrive with a Project type only.
// "How many to start with?" is answered Three, the first answer, as a deck's wizard is on arrival.

const COLS = 2;
const card = (id: string, i: number, title: string, prompt?: string, step?: string): Box => ({ id, kind: 'text', x: colX(i % COLS, COLS), y: rowY(Math.floor(i / COLS)), w: colWidth(COLS), h: CARD_H, z: i + 1, text: `${title}\n`, ...(prompt ? { prompt } : {}), ...(step ? { deckStep: { deck: 'tabletop-campaign', step } } : {}) });

export function projectCards(which: ProjectCards, t: (k: DeskTermId) => string, newId: () => string): Box[] {
  // the tabletop type's two (build step 3, slice T1): the Campaign Bible's open threads, each with the brief's question, and tonight's four, plain
  if (which === 'tabletop-threads') return [card(newId(), 0, t('guideProjCardTtPlots'), t('guideProjCardTtPlotsQ'), 'plots'), card(newId(), 1, t('guideProjCardTtPromises'), t('guideProjCardTtPromisesQ'), 'promises'), card(newId(), 2, t('guideProjCardTtClocks'), t('guideProjCardTtClocksQ'), 'clocks')];
  if (which === 'tabletop-prep') return [t('guideProjCardTtScenes'), t('guideProjCardTtEncounters'), t('guideProjCardTtSecrets'), t('guideProjCardTtLoose')].map((title, i) => card(newId(), i, title));
  if (which === 'story-ideas') return [0, 1, 2].map((i) => card(newId(), i, t('guideProjCardIdea'), t('guideProjCardIdeaQ')));
  const each = which === 'series-arc-books' ? t('guideProjCardBook') : t('guideProjCardEpisode');
  return [card(newId(), 0, t('guideProjCardLong'), t('guideProjCardLongQ')), ...[1, 2, 3].map((i) => card(newId(), i, each, t('guideProjCardTurnQ')))];
}
