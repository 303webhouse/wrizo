import type { JournalEntry } from '../types';
import { drawerOfEntry } from '../reorg/world/worldData';
import { getBinderPages, getJournalEntry, getProject, isAutoSet } from './persistence';
import { uniqueUpper } from './scriptAutocomplete';
import { CAST_PAGE, namesOnPage, peopleOn } from './scriptWho';
import { unCurl } from './curly';
import { worldBoardsOf } from './worldRoomStore';

/** For the script this Section is of: its Characters page first, then its World's people, in capitals as a cue is, each once. */
export function whoCouldSpeak(id: string): string[] {
  const entry = getJournalEntry(id), set = entry?.projectId ? getProject(entry.projectId) : null;
  if (!entry || !set) return [];
  const pages = isAutoSet(set) ? [] : getBinderPages(set.id).filter((e) => !e.deletedAt);
  const cast = pages.filter((e: JournalEntry) => e.pageType !== 'board' && e.pageType !== 'script' && CAST_PAGE.test((e.pageSettings as { name?: string } | null | undefined)?.name?.trim() ?? ''));
  const world = drawerOfEntry(entry), boards = world ? worldBoardsOf(world, '') : pages.filter((e) => e.pageType === 'board');
  return uniqueUpper([...cast.flatMap((e) => namesOnPage(e.text ?? '')), ...peopleOn(boards)].map((n) => unCurl(n.split('(')[0]!)));   // a script's marks stay straight: a Card's "D’Arcy" is D'ARCY there
}
