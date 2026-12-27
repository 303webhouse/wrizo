// WHAT A PAGE IS HEADED BY IN A LIST AND ON A CARD (Fable, Dec 26): the name she gave it; else its first words. The top row has let her name a Page that is in no Project since November, and every list went on saying its first
// line, so a Page she had called "Slip, Before Work" could not be found by that name on the Shelf; and a Section pinned to a Board, or in a Project's own list, never said its name at all. Nothing is written for it.
import type { JournalEntry } from '../types';
import { firstLine } from '../store/entryText';
import { getJournalEntry } from '../store/persistence';
import { menuTypeOf } from './docSettings';
import type { PageType } from './pageTypes';
import { docOfPage } from './pageActs';
import { herNames, takesHerTitle } from './sectionAsks';

/** The name she gave this Page or Section, or ''. A Board goes by its first line. A preset's one working name ("Poem", a Flash Fiction's "Story") is not hers while there are words to go by: forty poems would all be "Poem". */
export function ownName(e: Pick<JournalEntry, 'id' | 'text' | 'pageType' | 'pageSettings'>): string {
  const own = e.pageType === 'board' ? '' : (e.pageSettings?.name ?? '').trim();
  return own && e.text.trim() && (isWorking(own, menuTypeOf(e.id) as PageType | null) || titled(e.id, own)) ? '' : own;
}
// (a "Story 1" alone says nothing about its Page: its other Sections' names are read, and only for a name that could be one)
const titled = (id: string, name: string): boolean => /^(story|essay) \d+$/i.test(name) && takesHerTitle((docOfPage(id)?.parts ?? []).map((p) => p.pageSettings?.name ?? ''), menuTypeOf(id) as PageType | null, name);
const asked = new Map<string, boolean>();   // (asked of every row and Card at every draw: the same few names over and over)
function isWorking(name: string, type: PageType | null): boolean {
  const key = `${type ?? ''}|${name.toLowerCase()}`;
  let is = asked.get(key);
  if (is === undefined) { if (asked.size > 2000) asked.clear(); is = !/^poem \d+$/i.test(name) && herNames([name], type).has(name.toLowerCase()); asked.set(key, is); }   // (a collection's "Poem 3" stays out of print, and the lists keep it until she names it: Fable, Dec 26, 11:52 am)
  return is;
}

/** Her name for it, else its first line; '' where there is neither. */
export const headOf = (e: Pick<JournalEntry, 'id' | 'text' | 'pageType' | 'pageSettings'>): string => ownName(e) || (e.text.trim() ? firstLine(e.text) : '');

// a check asks the one rule itself (scripts/harness/page-names-dec26.mjs)
if (typeof window !== 'undefined') (window as unknown as { wrizoPageHead?: unknown }).wrizoPageHead = (id: string): string | null => { const e = getJournalEntry(id); return e ? headOf(e) : null; };
