// PAGE SETUP AND SECTION SETUP (POLISH, Dec 18; Nick's word of 11:03 am, Fable's order of 12:10 pm: "go on the two folds, no new saved field").
//
// A PAGE is a Doc and its SECTIONS are its Parts: separate entries, each with its own `pageSettings`. Both folds write the five keys that
// were always there (margins, lineSpacing, pageNumbers, headers, footers), through `saveJournalEntry`, only the key she touched taking a new value.
//   - PAGE SETUP writes that key to every Section of her Page (a loose Page is its own one Section) EXCEPT a Section that holds the key as its OWN (below), unless "Apply to All Sections" is ticked.
//   - SECTION SETUP writes it to the Section she is on and no other, and marks the key that Section's OWN (Nick's yes, Dec 19, 1:01 pm: the `own` field, store/ownKeys.ts).
//   - THE PAGE'S VALUE, key by key, is what the Sections that do NOT hold the key as own hold: the value most of them hold (a tie goes to the earliest Section); when every Section holds it as own, the value most of all of them hold.
//     A Section reads "Same as the Page" when it is not own for any key and equals it. "Back to the Page's" copies that value onto this Section and clears the key from its own.
//   - "Apply to All Sections" TICKED: the touched key goes to every Section and is cleared from every Section's own. The box is not remembered (the fold unticks it each time it opens).
// A Page-wide write is ONE save per Section per gesture (Fable, Dec 18, 7:03 pm): while a slider drags or a header is typed, the Section she is on follows live and the others are written once,
// when she lets go (`writePageRest`), and the Section she is on is saved last so it stays the newest Section (the resume pointer and a Doc row's way in read the newest).
// A screenplay or a Board among the Sections is not dressed by a Page-wide write (a screenplay has its own fixed page); the Section she is on is always written.
import type { JournalEntry, PageSettings } from '../types';
import { getJournalEntry, isAutoSet, peekJournalEntry, peekProject, saveJournalEntry } from '../store/persistence';
import { wholePageSettings } from '../store/wholePageSettings';
import { isOwn, markGone, markOwn } from '../store/ownKeys';
import { partIdsOfDoc } from './parts';

/** The five keys both folds read and write. */
export const SETUP_KEYS = ['margins', 'lineSpacing', 'pageNumbers', 'headers', 'footers'] as const;
export type SetupKey = (typeof SETUP_KEYS)[number];
export type SetupPatch = Partial<Pick<PageSettings, SetupKey>>;

/** The ids of every Section of the Page this entry belongs to, in her order; a loose Page (or one with no Doc made) is its own one Section. */
export function sectionIdsOf(entryId: string): string[] {
  const e = peekJournalEntry(entryId);
  const set = e?.projectId ? peekProject(e.projectId) : null;
  if (!e || !set || isAutoSet(set)) return [entryId];   // a Drawer's own set holds loose pages: each is its own one Section
  const ids = partIdsOfDoc(set.id);
  return ids.includes(entryId) ? ids : [entryId];
}

/** More than one Section: the second fold is only worth drawing then (on a one-Section Page it would say what the first says). */
export const hasSections = (entryId: string): boolean => sectionIdsOf(entryId).length > 1;

/** A Page's own settings as a copy she can hold: everything but her marks is copied (small), her marks are the stored list itself (a reader of the Page's setup never changes them, and a copy of every mark each time the menu draws is what this exists to stop). */
function lookSettings(e: Readonly<JournalEntry> | null | undefined): Partial<PageSettings> | undefined {
  const ps = e?.pageSettings as unknown as Record<string, unknown> | undefined;
  if (!ps) return undefined;
  const { marks, ...rest } = ps;
  const out = JSON.parse(JSON.stringify(rest)) as Record<string, unknown>;
  if (marks !== undefined) out.marks = marks;
  return out as Partial<PageSettings>;
}

const dressable = (e: Readonly<JournalEntry> | null | undefined, openId: string): e is Readonly<JournalEntry> => !!e && (e.id === openId || (e.pageType !== 'script' && e.pageType !== 'board'));

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

/** The Page's settings, whole: for each key, the value most of the Sections that do not hold it as their own hold (a tie goes to the earliest Section; a screenplay or Board is not counted; when every Section holds it as own, all of them count). Still no stored Page value: this is read, never written. */
export function pageSettingsOf(entryId: string): PageSettings {
  const held = sectionIdsOf(entryId).map((id) => peekJournalEntry(id)).filter((e) => dressable(e, entryId)).map((e) => ({ s: wholePageSettings(lookSettings(e)), own: (k: string) => isOwn(e.pageSettings, k) }));
  if (!held.length) return wholePageSettings(lookSettings(peekJournalEntry(entryId)));
  const out: PageSettings = { ...held[0].s };
  for (const k of SETUP_KEYS) {
    const free = held.filter((h) => !h.own(k));
    const counted = (free.length ? free : held).map((h) => h.s);
    // each Section's value is said once and counted once (Fable, Dec 25: every one was set beside every other, so a book of sixty Sections took thirty milliseconds of every key she typed)
    const said = counted.map((h) => JSON.stringify(h[k])), times = new Map<string | undefined, number>();
    for (const v of said) times.set(v, (times.get(v) ?? 0) + 1);
    let best = counted[0][k], bestN = 0;
    counted.forEach((h, i) => { const n = times.get(said[i])!; if (n > bestN) { best = h[k]; bestN = n; } });   // in her order, so the first to reach the top count is the earliest holder
    (out as unknown as Record<string, unknown>)[k] = JSON.parse(JSON.stringify(best));
  }
  return out;
}

/** This Section's own settings, whole. */
export const sectionSettingsOf = (entryId: string): PageSettings => wholePageSettings(lookSettings(peekJournalEntry(entryId)));

/** The keys on which this Section differs from the Page, or that she made its own: the rows that offer "back to the Page's". */
export function departedKeys(entryId: string, /** the Page's own values, where the caller has them already: read once for many Sections */ page: PageSettings = pageSettingsOf(entryId)): SetupKey[] {
  const mine = sectionSettingsOf(entryId);
  return SETUP_KEYS.filter((k) => !same(page[k], mine[k]) || isOwn(mine, k));
}

/** Write the touched keys onto these entries; a Section whose own value already says it is not saved again. A Section that holds a touched key as its own keeps it, unless `all` (Apply to All Sections): then the value goes
 *  there too and the key is cleared from its own. Returns how many were written. */
export function writeSetup(ids: string[], patch: SetupPatch, openId: string = ids[0], all = false): number {
  let written = 0;
  const now = new Date().toISOString();
  for (const id of ids) {
    const e = getJournalEntry(id);
    if (!dressable(e, openId)) continue;
    // the record is kept and made whole (a partly written one is read whole, never as it lies: page-setup-partial P3), and only the touched keys take the new value: a Section's other settings stay its own
    const base = wholePageSettings(e.pageSettings);
    const touched = (Object.keys(patch) as SetupKey[]).filter((k) => SETUP_KEYS.includes(k));
    const keys = touched.filter((k) => !same(base[k], patch[k]) && (all || !isOwn(base, k)));
    const clear = all ? touched.filter((k) => isOwn(base, k)) : [];
    if (!keys.length && !clear.length) continue;
    let next: Record<string, unknown> = { ...base };
    for (const k of keys) next[k] = JSON.parse(JSON.stringify(patch[k]));
    if (clear.length) next = markGone(next, clear, now);
    saveJournalEntry({ ...e, pageSettings: next as unknown as PageSettings, updatedAt: new Date().toISOString() });
    written += 1;
  }
  return written;
}

/** PAGE SETUP, her own Section, live: the value she is dragging or typing (a Section that holds the key as own is not touched, unless `all`). */
export const writePageHere = (entryId: string, patch: SetupPatch, all = false): number => writeSetup([entryId], patch, entryId, all);
/** PAGE SETUP, the Sections other than the one she is on: written once, when she lets go. Then the Section she is on is saved last, so it carries the newest stamp (`upsert` stamps every save, and the sync needs the stamp). */
export function writePageRest(entryId: string, patch: SetupPatch, all = false): number {
  const n = writeSetup(sectionIdsOf(entryId).filter((id) => id !== entryId), patch, entryId, all);
  const mine = n ? getJournalEntry(entryId) : undefined;
  if (mine) saveJournalEntry(mine);
  return n;
}
/** PAGE SETUP, all at once: the Section she is on first, then the rest (a press that is one gesture: a chip, a switch). */
export function writePage(entryId: string, patch: SetupPatch, all = false): number {
  const n = writePageHere(entryId, patch, all);
  return n + writePageRest(entryId, patch, all);
}
/** SECTION SETUP: the touched key goes to the Section she is on, and is marked that Section's own (stamped at this gesture). */
export function writeSection(entryId: string, patch: SetupPatch): number {
  const e = getJournalEntry(entryId);
  if (!e) return 0;
  const touched = (Object.keys(patch) as SetupKey[]).filter((k) => SETUP_KEYS.includes(k));
  if (!touched.length) return 0;
  const next: Record<string, unknown> = { ...wholePageSettings(e.pageSettings) };
  for (const k of touched) next[k] = JSON.parse(JSON.stringify(patch[k]));
  saveJournalEntry({ ...e, pageSettings: markOwn(next, touched, new Date().toISOString()) as unknown as PageSettings, updatedAt: new Date().toISOString() });
  return 1;
}
/** "Back to the Page's": this Section takes the Page's value for the key, and the key is cleared from its own. */
export function backToPage(entryId: string, key: SetupKey): number {
  const e = getJournalEntry(entryId);
  if (!e) return 0;
  const page = pageSettingsOf(entryId);
  const base = wholePageSettings(e.pageSettings);
  if (same(base[key], page[key]) && !isOwn(base, key)) return 0;
  const next: Record<string, unknown> = { ...base, [key]: JSON.parse(JSON.stringify(page[key])) };
  saveJournalEntry({ ...e, pageSettings: markGone(next, [key], new Date().toISOString()) as unknown as PageSettings, updatedAt: new Date().toISOString() });
  return 1;
}

// A POEM'S LINE NUMBERS (store/verse.ts; Nick, Dec 24, 5:12 pm: yes). One yes for the whole Page, and no Section has a word of its own in it: a press on writes it on every Section, a press off takes it off every one,
// and a Section she adds later is numbered as the others are, because one of them says so.
export const lineNumbersOn = (entryId: string): boolean => sectionIdsOf(entryId).some((id) => peekJournalEntry(id)?.pageSettings?.lineNumbers === true);
export function writeLineNumbers(entryId: string, on: boolean): void {
  for (const id of [...sectionIdsOf(entryId).filter((x) => x !== entryId), entryId]) {   // the Section she is on last: it carries the newest stamp, as above
    const e = getJournalEntry(id);
    if (!dressable(e, entryId) || (e.pageSettings?.lineNumbers === true) === on) continue;
    const next: Record<string, unknown> = { ...wholePageSettings(e.pageSettings) };
    if (on) next.lineNumbers = true; else delete next.lineNumbers;
    saveJournalEntry({ ...e, pageSettings: next as unknown as PageSettings, updatedAt: new Date().toISOString() });
  }
}
