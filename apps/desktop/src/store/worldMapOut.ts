import type { JournalEntry } from '../types';
import { landRecord } from './boardLand';
import { liveBoxes } from './boxTombstones';
import { mapShape, turnedRoom, type FigureWords, type OutFigure } from './figureOut';
import { WORD_MARGIN_TWIPS } from './pageGeometry';
import { getJournalEntry } from './persistence';
import { pageSetupOf } from './proseDoc';
import { mapCast } from './worldMap';
import { buildsOf, buildsWorld } from './worldSections';

// HER MAP SECTION IN WHAT GOES OUT (EXPORT; Fable, Dec 24): the picture where the Section stands, drawn from what mapCast hands over and from nothing else (store/worldMap.ts), as her Page draws it
// (components/MapBody.tsx). The files hold no words of it and print no heading over it: the picture has its own title. Reads only; nothing is kept.

export const isMapSection = (e: JournalEntry): boolean => buildsOf(e)?.kind === 'map' && buildsWorld(e);

/** How it stands, for the page count (store/pageMeasure.ts): null where there is no land to draw. No search of her words: the count runs while she writes. */
export function mapStands(e: JournalEntry): { turned: boolean } | null {
  const b = isMapSection(e) ? buildsOf(e) : null;
  const board = b ? getJournalEntry(b.board.id) : null;
  const held = board && landRecord(liveBoxes(board.boxes).find((x) => x.kind === 'board-meta')?.land)?.held;
  return held ? { turned: b!.stands?.v === 'turned' } : null;
}

/** The Section as a figure of its own (`id`: the Section's, for the screen to fill its frame); null where there is no map to draw. Its width is her words', by her margins. */
export function mapFigure(e: JournalEntry, words: FigureWords): OutFigure | null {
  const cast = isMapSection(e) ? mapCast(e) : null;
  if (!cast) return null;
  const margin = WORD_MARGIN_TWIPS[pageSetupOf(e.pageSettings).margins] / 1440, textW = 8.5 - 2 * margin, textH = 11 - 2 * margin;
  return { kind: 'map', id: e.id, above: [], below: [], head: [], rows: [], right: [], part: 1, alt: cast.wish.title, words, map: { wish: cast.wish, textW, textH }, ...(cast.wish.turned ? { sheet: turnedRoom(textW, textH, mapShape(textH)) } : {}) };
}
