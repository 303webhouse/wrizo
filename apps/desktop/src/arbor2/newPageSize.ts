import type { JournalEntry } from '../types';
import { PAGE_SETTINGS_FALLBACK } from '../types';
import { getUserPageDefaults, newPageSize as bornAt } from '../store/pageDefaults';
import { isArbor2 } from './flag';

// A PAGE BORN BY A ROAD THAT DOES NOT PASS THROUGH bornPageSettings (her first Page of all, a folder of notes brought in, a Note made a Page): it carries its theme's size from birth, its other settings taken the way the app
// already fills a new Page's (the writer's defaults, else the app's floor). The sizes are said once, in store/pageDefaults.ts (Nick, Jan 1, 2027: a line as long as Word's). It began in Arbor alone (the Wrizors' note, Nov 2: "New pages
// start at 11 pt; pages already written keep their size"); a Page already written is never touched: this runs only where a row is born.
const OLD_ARBOR = 11;
/** `asked`: the checks' own door (window.wrizoCreateJournalPage) makes a row as it is asked for, as the Pages of before: 11 points in Arbor, no size of its own elsewhere. */
export function newPageSize(e: JournalEntry, asked = false): JournalEntry {
  if (!isArbor2() || typeof document === 'undefined') return e;
  if (e.pageType === 'board') return e;
  if (e.pageSettings && typeof e.pageSettings.size === 'number') return e;
  if (asked && document.documentElement.getAttribute('data-theme') !== 'plateau') return e;
  e.pageSettings = { ...(e.pageSettings ?? getUserPageDefaults() ?? PAGE_SETTINGS_FALLBACK), size: asked ? OLD_ARBOR : bornAt() };
  return e;
}
