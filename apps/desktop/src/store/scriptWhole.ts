// SCRIPT batch 3, item 13: a screenplay Page's Sections are one script (the review's finding 17). The one list of them, read by the screen and the PDF alike,
// so their page numbers cannot drift. A set the app made (loose pages share one) is not a script. Reads the store, writes none of it.
import type { JournalEntry, ScriptEl } from '../types';
import { flattenScenes } from './scriptDoc';
import { lineLedger } from './scriptLedger';
import { paginate } from './scriptPaginate';
import { compareSections } from './place';
import { getBinderPages, getJournalEntry, getProject, isAutoSet } from './persistence';
import { storedRowToken } from './persistence/entries';

export const scriptElements = (e: JournalEntry): ScriptEl[] => (e.script ? flattenScenes(e.script.scenes) : []);
export const hasScriptWords = (e: JournalEntry): boolean => scriptElements(e).some((el) => el.text.trim());

/** The screenplay Sections of a set, in her order. */
export const scriptSections = (projectId: string): JournalEntry[] => getBinderPages(projectId).filter((e) => e.pageType === 'script').sort(compareSections);

/** What the rest of the script gives the open Section. */
export interface ScriptRest {
  /** The sheets of the Sections before it: its first sheet is page `before + 1`. A Section with no words adds none, as in the PDF. */
  before: number;
  /** The sheets of the Sections after it. */
  after: number;
  /** The scene headings and character cues of the other Sections, which the suggestions read: those before it, and those after. */
  earlier: ScriptEl[];
  later: ScriptEl[];
  /** Changes only when another Section does. */
  key: string;
}
const ALONE: ScriptRest = { before: 0, after: 0, earlier: [], later: [], key: '' };

// one Section's sheets and names, kept until it is saved again: the count wraps and paginates the whole Section
const kept = new Map<string, { at: string; sheets: number; names: ScriptEl[] }>();
function read(e: JournalEntry): { sheets: number; names: ScriptEl[] } {
  const was = kept.get(e.id);
  if (was && was.at === e.updatedAt) return was;
  const elements = scriptElements(e);
  const now = {
    at: e.updatedAt,
    sheets: hasScriptWords(e) ? Math.max(1, paginate(lineLedger(elements)).length) : 0,
    names: elements.filter((el) => el.t === 'scene' || el.t === 'character'),
  };
  kept.set(e.id, now);
  return now;
}

export function restOfScript(entryId: string): ScriptRest {
  // the open Section's set, without copying its whole script out of the store (a Section not yet saved has no row: ask the store for it)
  const row = (storedRowToken(entryId).row ?? getJournalEntry(entryId)) as JournalEntry | null;
  const project = row?.projectId ? getProject(row.projectId) : null;
  if (!project || isAutoSet(project)) return ALONE;
  const all = scriptSections(project.id);
  const found = all.findIndex((e) => e.id === entryId);
  const at = found < 0 ? all.length : found;           // not saved yet: a new Section goes last
  const others = all.filter((e) => e.id !== entryId);
  if (!others.length) return ALONE;
  const earlier = others.slice(0, at).map(read);
  const later = others.slice(at).map(read);
  return {
    before: earlier.reduce((n, s) => n + s.sheets, 0),
    after: later.reduce((n, s) => n + s.sheets, 0),
    earlier: earlier.flatMap((s) => s.names),
    later: later.flatMap((s) => s.names),
    key: `${at}|${others.map((e) => `${e.id}:${e.updatedAt}`).join('|')}`,
  };
}
