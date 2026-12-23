// WHAT STANDS IN THE MIDDLE OF THE FRONT MENU ON THIS PAGE (PRESETS-B; Fable, Dec 23: a story's own Names). The table (./pageTypes.ts) is asked with the Page's facts; this file only gathers them. A script's
// Names is its own host's (components/ScriptEditor.tsx) and is not asked here.
//   'names'     a Story, or an ordinary Page whose Middle Tab she set to Names
//   'ink'       every other Page, today's
//   'ink-kept'  the Page carries ink, so Ink stays whatever its type or her pick says (the table's PROMISE 1: nothing she has used is taken away)
import { useLayoutEffect, useState } from 'react';
import { getBinderPages, getJournalEntry, getProject, isAutoSet, subscribe } from '../store/persistence';
import { docSettingsOf, menuTypeOf } from './docSettings';
import { menusFor } from './pageTypes';

export type Middle = 'names' | 'ink' | 'ink-kept';

/** middleOf, read again when the store changes while `live` (the menu open): never on a key of its own. */
export function useMiddleTab(entryId: string | undefined, live = true): Middle {
  const [middle, setMiddle] = useState<Middle>(() => (entryId ? middleOf(entryId) : 'ink'));
  useLayoutEffect(() => {
    const read = () => setMiddle(entryId ? middleOf(entryId) : 'ink');
    read();
    return live && entryId ? subscribe(read) : undefined;
  }, [entryId, live]);
  return middle;
}

// at the foot, for the hooks-order scanner on a Windows checkout (a `return` above a hook reads as an early return)
/** Any Section of the Page carries ink. */
function pageHasInk(entryId: string): boolean {
  const entry = getJournalEntry(entryId);
  if (!entry) return false;
  if (entry.strokes?.length) return true;
  const project = entry.projectId ? getProject(entry.projectId) : null;
  return !!project && !isAutoSet(project) && getBinderPages(project.id).some((p) => p.pageType !== 'board' && !!p.strokes?.length);
}

export function middleOf(entryId: string): Middle {
  const entry = getJournalEntry(entryId);
  const type = entry ? menuTypeOf(entryId) : null;
  if (!entry || !type || type === 'script') return 'ink';
  if (pageHasInk(entryId)) return 'ink-kept';
  const stored = (docSettingsOf(entryId) as { middleTab?: unknown }).middleTab ?? (entry.pageSettings as unknown as { middleTab?: unknown } | undefined)?.middleTab;
  return menusFor({ pageType: entry.pageType, menuType: type, middleTab: typeof stored === 'string' ? stored : null }).middle === 'names' ? 'names' : 'ink';
}
