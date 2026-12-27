// HER FINISHED GOALS, KEPT AND CLEARED (S4c). The one place Nomad writes to her Pages: a finished goal, and "Clear the sky" with its Undo; everything else in Nomad reads. It runs at her pause (nomad/progress.ts) or at
// her press, never as she types. The record is the Page's own `pageSettings.nomadSky` (store/keptSky.ts says how two copies merge; the store's save and sync paths keep them). A Doc's sky is the goals of all its Parts.
// A write is the saved record with only its sky changed: her words are the ones already saved, so what she has typed since is saved over it by the editor as ever.
import { getJournalEntry, saveJournalEntry } from '../store/persistence';
import { clearSky, keepGoal, lightGoal, readSky, undoClear, type KeptGoal, type KeptSky } from '../store/keptSky';
import { customValue } from '../store/themeCustom';
import { partsOfDoc } from '../reorg/partsSeam';
import { PAGE_SETTINGS_FALLBACK, type JournalEntry } from '../types';

export type { KeptGoal };
export interface Finished { seed: string; section: string; figure: string }
export interface Taken { id: string; goals: KeptGoal[] }

/** "Clear the sky at each goal" (off unless she picks it): users.prefs.themeCustom.nomad. */
export const clearsEachGoal = (): boolean => customValue('nomad', 'clearEachGoal') === 'on';

const goalsOf = (id: string): KeptGoal[] => readSky(getJournalEntry(id)?.pageSettings?.nomadSky)?.goals ?? [];

/** The Pages of the Doc this Page is in, in her order (a loose Page: itself). */
export function docPageIds(pageId: string): string[] {
  const here = getJournalEntry(pageId);
  return here ? partsOfDoc(here).parts.map((p) => p.id) : [];
}

/** The kept goals of these Pages, oldest first. */
export function skyOf(ids: readonly string[]): KeptGoal[] {
  return ids.flatMap(goalsOf).sort((a, b) => Date.parse(a.at) - Date.parse(b.at) || (a.seed < b.seed ? -1 : 1));
}

// a Page with no settings of its own is drawn by the app's floor, so that is what its settings begin from: nothing she sees changes
function write(entry: JournalEntry, sky: KeptSky): void {
  saveJournalEntry({ ...entry, pageSettings: { ...(entry.pageSettings ?? PAGE_SETTINGS_FALLBACK), nomadSky: sky } });
}

export function keepFinished(pageId: string, goal: Finished, now: string = new Date().toISOString()): void {
  const entry = getJournalEntry(pageId);
  if (!entry || entry.purgedAt) return;
  if (clearsEachGoal()) { clearDocSky(pageId, now); return; }   // every goal starts a clean sky
  if (goalsOf(pageId).some((g) => g.seed === goal.seed)) return;
  write(entry, keepGoal(entry.pageSettings?.nomadSky, goal, now));
}

/** One star of a finished constellation clicked: its outline stays until she clicks one again. It is kept with the Page the goal was reached on. */
export function keepLit(ids: readonly string[], seed: string, lit: boolean, now: string = new Date().toISOString()): void {
  for (const id of ids) {
    if (!goalsOf(id).some((g) => g.seed === seed)) continue;
    const entry = getJournalEntry(id);
    if (entry && !entry.purgedAt) write(entry, lightGoal(entry.pageSettings?.nomadSky, seed, lit, now));
    return;
  }
}

/** "Clear the sky": every Page of the Doc that has kept goals. Returns what it took, for Undo. */
export function clearDocSky(pageId: string, now: string = new Date().toISOString()): Taken[] {
  const taken: Taken[] = [];
  for (const id of docPageIds(pageId)) {
    const entry = getJournalEntry(id);
    const goals = goalsOf(id);
    if (!entry || entry.purgedAt || !goals.length) continue;
    taken.push({ id, goals });
    write(entry, clearSky(entry.pageSettings?.nomadSky, now));
  }
  return taken;
}

export function undoDocSky(taken: readonly Taken[], now: string = new Date().toISOString()): void {
  for (const { id, goals } of taken) {
    const entry = getJournalEntry(id);
    if (entry && !entry.purgedAt) write(entry, undoClear(entry.pageSettings?.nomadSky, goals, now));
  }
}
