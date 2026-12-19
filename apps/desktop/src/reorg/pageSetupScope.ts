// PAGE SETUP AND SECTION SETUP (POLISH, Dec 18; Nick's word of 11:03 am, Fable's order of 12:10 pm: "go on the two folds, no new saved field").
//
// A PAGE is a Doc and its SECTIONS are its Parts: separate entries, each with its own `pageSettings`. Nothing here adds a key: both folds write the five keys that
// were always there (margins, lineSpacing, pageNumbers, headers, footers), through `saveJournalEntry`, only the key she touched taking a new value.
//   - PAGE SETUP writes that key to every Section of her Page (a loose Page is its own one Section).
//   - SECTION SETUP writes it to the Section she is on and no other.
//   - "Same as the Page" is a COMPARISON: the Page's value, key by key, is the one most of her Sections hold (a tie goes to the earliest Section), and a Section reads "Same as the Page" when its own equals it. "Back to the Page's"
//     copies that value onto this Section. Nothing records that she chose a value for one Section, so a later Page Setup change reaches every Section (the `own` field,
//     which would keep a Section's choice alive, is Nick's to rule; adding it later is one new key beside these, read in `writePage`, not a rewrite).
// A Page-wide write is ONE save per Section per gesture (Fable, Dec 18, 7:03 pm): while a slider drags or a header is typed, the Section she is on follows live and the others are written once,
// when she lets go (`writePageRest`), and the Section she is on is saved last so it stays the newest Section (the resume pointer and a Doc row's way in read the newest).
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

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

/** The Page's settings, whole: for each key, the value most of her Sections hold (a tie goes to the earliest Section; a screenplay or Board is not counted). Still no stored Page value: this is read, never written. */
export function pageSettingsOf(entryId: string): PageSettings {
  const held = sectionIdsOf(entryId).map((id) => getJournalEntry(id)).filter((e) => dressable(e, entryId)).map((e) => wholePageSettings(e.pageSettings));
  if (!held.length) return wholePageSettings(getJournalEntry(entryId)?.pageSettings);
  const out: PageSettings = { ...held[0] };
  for (const k of SETUP_KEYS) {
    let best = held[0][k], bestN = 0;
    for (const h of held) {                       // in her order, so the first to reach the top count is the earliest holder
      const n = held.filter((x) => same(x[k], h[k])).length;
      if (n > bestN) { best = h[k]; bestN = n; }
    }
    (out as unknown as Record<string, unknown>)[k] = JSON.parse(JSON.stringify(best));
  }
  return out;
}

/** This Section's own settings, whole. */
export const sectionSettingsOf = (entryId: string): PageSettings => wholePageSettings(getJournalEntry(entryId)?.pageSettings);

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

/** PAGE SETUP, the Sections other than the one she is on: written once, when she lets go. Then the Section she is on is saved last, so it carries the newest stamp (`upsert` stamps every save, and the sync needs the stamp). */
export function writePageRest(entryId: string, patch: SetupPatch): number {
  const n = writeSetup(sectionIdsOf(entryId).filter((id) => id !== entryId), patch, entryId);
  const mine = n ? getJournalEntry(entryId) : undefined;
  if (mine) saveJournalEntry(mine);
  return n;
}
/** PAGE SETUP, all at once: the Section she is on first, then the rest (a press that is one gesture: a chip, a switch). */
export function writePage(entryId: string, patch: SetupPatch): number {
  const n = writeSetup([entryId], patch, entryId);
  return n + writePageRest(entryId, patch);
}
/** SECTION SETUP: the touched key goes to the Section she is on. */
export const writeSection = (entryId: string, patch: SetupPatch): number => writeSetup([entryId], patch, entryId);
/** "Back to the Page's": this Section takes the Page's value for the key. */
export function backToPage(entryId: string, key: SetupKey): number {
  const page = pageSettingsOf(entryId);
  return writeSection(entryId, { [key]: page[key] } as SetupPatch);
}
