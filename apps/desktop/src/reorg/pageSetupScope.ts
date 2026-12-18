// PAGE SETUP AND SECTION SETUP (POLISH, Dec 18; Nick's word of 11:03 am, Fable's order of 12:10 pm: "go on the two folds, no new saved field").
//
// A PAGE is a Doc and its SECTIONS are its Parts: separate entries, each with its own `pageSettings`. Nothing here adds a key: both folds write the five keys that
// were always there (margins, lineSpacing, pageNumbers, headers, footers), through `saveJournalEntry`, only the key she touched taking a new value.
//   - PAGE SETUP writes that key to every Section of her Page (a loose Page is its own one Section).
//   - SECTION SETUP writes it to the Section she is on and no other.
//   - "Same as the Page" is a COMPARISON: the Page's value is the first Section's, and a Section reads "Same as the Page" when its own equals it. "Back to the Page's"
//     copies that value onto this Section. Nothing records that she chose a value for one Section, so a later Page Setup change reaches every Section (the `own` field,
//     which would keep a Section's choice alive, is Nick's to rule; adding it later is one new key beside these, read in `writePage`, not a rewrite).
// A screenplay or a Board among the Sections is not dressed by a Page-wide write (a screenplay has its own fixed page); the Section she is on is always written.
import type { JournalEntry, PageSettings } from '../types';
import { getJournalEntry, getProject, saveJournalEntry } from '../store/persistence';
import { wholePageSettings } from '../store/wholePageSettings';
import { partsOfDoc } from './parts';

/** The five keys both folds read and write. */
export const SETUP_KEYS = ['margins', 'lineSpacing', 'pageNumbers', 'headers', 'footers'] as const;
export type SetupKey = (typeof SETUP_KEYS)[number];
export type SetupPatch = Partial<Pick<PageSettings, SetupKey>>;

/** The ids of every Section of the Page this entry belongs to, in her order; a loose Page (or one with no Doc made) is its own one Section. */
export function sectionIdsOf(entryId: string): string[] {
  const e = getJournalEntry(entryId);
  const set = e?.projectId ? getProject(e.projectId) : null;
  if (!e || !set) return [entryId];
  const parts = partsOfDoc(set.id);
  return parts.some((p) => p.id === entryId) ? parts.map((p) => p.id) : [entryId];
}

/** More than one Section: the second fold is only worth drawing then (on a one-Section Page it would say what the first says). */
export const hasSections = (entryId: string): boolean => sectionIdsOf(entryId).length > 1;

const dressable = (e: JournalEntry | undefined, openId: string): e is JournalEntry => !!e && (e.id === openId || (e.pageType !== 'script' && e.pageType !== 'board'));

/** The Page's settings, whole: the first Section's own (a screenplay or Board first Section is passed over). */
export function pageSettingsOf(entryId: string): PageSettings {
  const first = sectionIdsOf(entryId).map((id) => getJournalEntry(id)).find((e) => dressable(e, entryId));
  return wholePageSettings((first ?? getJournalEntry(entryId))?.pageSettings);
}

/** This Section's own settings, whole. */
export const sectionSettingsOf = (entryId: string): PageSettings => wholePageSettings(getJournalEntry(entryId)?.pageSettings);

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

/** The keys on which this Section differs from the Page: the rows that offer "back to the Page's". */
export function departedKeys(entryId: string): SetupKey[] {
  const page = pageSettingsOf(entryId);
  const own = sectionSettingsOf(entryId);
  return SETUP_KEYS.filter((k) => !same(page[k], own[k]));
}

/** Write the touched keys onto these entries; a Section whose own value already says it is not saved again. Returns how many were written. */
export function writeSetup(ids: string[], patch: SetupPatch, openId: string = ids[0]): number {
  let written = 0;
  for (const id of ids) {
    const e = getJournalEntry(id);
    if (!dressable(e, openId)) continue;
    // the record is kept and made whole (a partly written one is read whole, never as it lies: page-setup-partial P3), and only the touched keys take the new value: a Section's other settings stay its own
    const base = wholePageSettings(e.pageSettings);
    const keys = (Object.keys(patch) as SetupKey[]).filter((k) => SETUP_KEYS.includes(k) && !same(base[k], patch[k]));
    if (!keys.length) continue;
    const next: Record<string, unknown> = { ...base };
    for (const k of keys) next[k] = JSON.parse(JSON.stringify(patch[k]));
    saveJournalEntry({ ...e, pageSettings: next as unknown as PageSettings, updatedAt: new Date().toISOString() });
    written += 1;
  }
  return written;
}

/** PAGE SETUP: the touched key goes to every Section of her Page. */
export const writePage = (entryId: string, patch: SetupPatch): number => writeSetup(sectionIdsOf(entryId), patch, entryId);
/** SECTION SETUP: the touched key goes to the Section she is on. */
export const writeSection = (entryId: string, patch: SetupPatch): number => writeSetup([entryId], patch, entryId);
/** "Back to the Page's": this Section takes the Page's value for the key. */
export function backToPage(entryId: string, key: SetupKey): number {
  const page = pageSettingsOf(entryId);
  return writeSection(entryId, { [key]: page[key] } as SetupPatch);
}
