import { useSyncExternalStore } from 'react';
import { getDeletedEntries, getDrawers, getJournalEntries, getJournalEntry, getSystemKind, getTrashedCards, isPairedPlanBoard, subscribe } from '../store/persistence';
import { liveBoxes } from '../store/boxTombstones';
import { getNotes } from '../store/notes';
import { isDefaultRoot } from '../store/place';
import { unfiledMembers } from './railData';

// THE RAIL THAT GROWS (MOBILE-B, Dec 25; the build brief's piece K, Nick's yes of 12:41 am): a new writer's rail holds Pages, Themes, Settings and
// the three dots. Each other place arrives, in its own spot, when there is something in it: Projects and Trash with her second Page, Shelf with her
// first Project (or with her second Page, once anything stands on it), Boards and Notes with their first thing (the World's door already works so).
// A door she has learned does not vanish: what is in the Trash still counts (Fable, Dec 25, 1:07 am). It is READ from what is there, never
// remembered. The eye at the rail's foot shows every place until the app is opened again; nothing is saved.
export interface RailHas { projects: boolean; boards: boolean; notes: boolean; shelf: boolean; trash: boolean }

// THE DAY THE RAIL STARTS TO GROW: a writer whose oldest Page was made before it has the whole rail (Fable, Dec 25, 1:07 am). SET IT TO THE DAY
// THIS GOES LIVE. It is left late on purpose: a late day only delays the growing, an early one would take buttons away.
const GROWS_SINCE = '2027-01-01T00:00:00.000Z';

function read(): string {
  const live = getJournalEntries().filter((e) => !e.purgedAt && !getSystemKind(e));
  const gone = getDeletedEntries();   // in the Trash
  const had = [...live, ...gone];
  const pages = had.filter((e) => e.pageType !== 'board');
  if (pages.some((p) => p.createdAt < GROWS_SINCE)) return '111110';   // the sixth: 1 for a new writer (newWriter, below)
  const own = getDrawers().some((d) => !isDefaultRoot(d));   // the drawer an account is born with is not a Project she made
  const second = pages.length > 1;
  // an empty Plan paired with a Page is not yet a Board of hers
  const board = had.some((e) => e.pageType === 'board' && (!isPairedPlanBoard(e.id) || liveBoxes(e.boxes ?? []).length > 0));
  const cards = getTrashedCards();
  const note = getNotes().length > 0 || cards.some((c) => getSystemKind(getJournalEntry(c.boardId)) === 'notes');
  const shelf = own || (second && unfiledMembers().length > 0);
  const trash = second || gone.length > 0 || cards.length > 0;
  return `${[own || second, board, note, shelf, trash].map(Number).join('')}1`;
}

let memo: string | null = null;
let all = false;   // the eye
let timer = 0;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((l) => l());
// read again only once the writing has stopped for a moment: never on a keystroke, and the rail draws again only when an answer changes
subscribe(() => {
  if (memo === null) return;
  if (timer) clearTimeout(timer);
  timer = window.setTimeout(() => { timer = 0; const next = read(); if (next !== memo) { memo = next; tell(); } }, 400);
});
const listen = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const snapshot = () => `${(memo ??= read())}${all ? '+' : ''}`;

const whole = (): boolean => typeof window !== 'undefined' && !!(window as unknown as { __wrizoRailFull?: boolean }).__wrizoRailFull;
/** A NEW WRITER: every Page she has was made since the day the rail starts to grow, or she has none yet. The names on the icons start on for her (./railNames.ts; the build brief's piece A). Read, never remembered. */
export const newWriter = (): boolean => !whole() && (memo ??= read())[5] === '1';
export const watchNewWriter = listen;

/** The harness's own files keep the rail they were written against (runtime-verify.mjs), its pins' two view marks with it. */
export const railAsBefore = (): boolean => typeof window !== 'undefined' && !!(window as unknown as { __wrizoRailFull?: boolean }).__wrizoRailFull;
export const showEveryPlace = (on: boolean): void => { all = on; tell(); };

/** What the rail shows. `some`: a place is waiting, so the eye stands. `all`: the eye is pressed. */
export function useRailHas(): RailHas & { some: boolean; all: boolean } {
  const s = useSyncExternalStore(listen, snapshot);
  // the harness's own files were written against the whole rail: they keep it (runtime-verify.mjs), and a file that asks sees it grow
  const full = whole();
  const has = (i: number) => full || all || s[i] === '1';
  return { projects: has(0), boards: has(1), notes: has(2), shelf: has(3), trash: has(4), some: !full && s.slice(0, 5).includes('0'), all: s.endsWith('+') };
}
