// TO A SECTION FROM HER WORLD, WITH ITS OWN TOOLS UP (EXPORT; Fable, Dec 24: "each a press that goes there"): the Section's Page, in Draft (a Page opened from a list never drops her into Free Write:
// store/listOpen.ts), with the Sections tab open, where such a Section shows What Shows (reorg/WhatShows.tsx, TimelineShows.tsx). A Section she is already on has no Page to open: the menu, the list and the
// stage are told instead.
import { getJournalEntry } from '../store/persistence';
import { routeForEntry } from '../store/routeForEntry';
import { movingToSection, noteFrontMenu } from './menuCarry';

export const SHOW_SECTIONS = 'wz-show-sections';

export function toWorldSection(id: string, from: string, navigate: (to: string) => void): void {
  const target = getJournalEntry(id);
  if (!target) return;
  // the menu of the Page that opens (or of the stage that comes back) is born open on the Sections tab (reorg/menuCarry.ts)
  movingToSection(id);
  noteFrontMenu(true, 'parts');
  if (id === from) window.dispatchEvent(new Event(SHOW_SECTIONS));
  else navigate(routeForEntry(target));
}
