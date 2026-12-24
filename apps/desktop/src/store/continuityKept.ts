import type { JournalEntry, Project } from '../types';
import { joinPairs } from './carryKept';
import { bothRight, bringBack, type Kept, type Pair } from './continuityRead';
import { flushNow, getJournalEntry, getProject, isAutoSet, saveJournalEntry, saveProject } from './persistence';

// "BOTH RIGHT", KEPT (TRUST; Fable, Dec 23, continuity-build-brief-dec23.md; Nick's "Yes to both", 7:24 pm: only which pairs she cleared). Kept with the Doc her Page stands in; a Page that stands alone keeps its
// own. Each is MOBILE-B's Kept (continuityRead.ts): her lines' places and letters, the kind, when she pressed, and whether it is away. Nothing else of the check is stored. In the Trash with the Doc, gone with
// Delete for Good (the settings are). Two devices: store/carryKept.ts.
type Held = { continuityKept?: Kept[] };

function home(pageId: string): { kept: Kept[]; put: (next: Kept[]) => void } | null {
  const page = getJournalEntry(pageId);
  if (!page) return null;
  const set = page.projectId ? getProject(page.projectId) : null;
  if (set && !isAutoSet(set)) {
    return {
      kept: (set.docSettings as Held | undefined)?.continuityKept ?? [],
      put: (next) => saveProject({ ...set, docSettings: { ...(set.docSettings ?? {}), continuityKept: next } as Project['docSettings'] }),
    };
  }
  return {
    kept: (page.pageSettings as Held | undefined)?.continuityKept ?? [],
    put: (next) => saveJournalEntry({ ...page, pageSettings: { ...(page.pageSettings ?? {}), continuityKept: next } as unknown as JournalEntry['pageSettings'] }),
  };
}

/** The pairs she has pressed on, cleared and brought back both (notCleared(pairs, keptOf(id)) is what to show). */
export const keptOf = (pageId: string): Kept[] => home(pageId)?.kept ?? [];

function press(pageId: string, act: (kept: readonly Kept[]) => Kept[]): Kept[] {
  const at = home(pageId);
  if (!at) return [];
  const next = act(at.kept);
  // save only what changed: a save stamps the record newer, and an unchanged Doc stamped again would beat a change made on her other machine (Fable, Dec 23, 11:33 pm)
  if (JSON.stringify(next) !== JSON.stringify(joinPairs(at.kept, []))) { at.put(next); flushNow(); }
  return next;
}

/** These pairs, joined into what the Page already holds: the newer press wins, and nothing it had is lost. */
export const keepPairs = (pageId: string, pairs: readonly Kept[]): Kept[] => press(pageId, (kept) => joinPairs(kept, pairs));

/** She pressed Both Right on this pair. */
export const pressBothRight = (pageId: string, pair: Pair, now: string = new Date().toISOString()): Kept[] => press(pageId, (kept) => bothRight(kept, pair, now));
/** Her way back for one of them. */
export const pressBringBack = (pageId: string, key: string, now: string = new Date().toISOString()): Kept[] => press(pageId, (kept) => bringBack(kept, key, now));
