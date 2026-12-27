import type { JournalEntry } from '../types';
import { bookPageOf, specialOf } from '../reorg/docKinds';
import { citesIn } from './citeMarks';
import { poemLine } from './entryText';
import { guideOf, sourceCards } from './citePrinter';
import { getJournalEntries, getProject, isAutoSet } from './persistence';
import { layOut, layoutStyleFor, sortKey } from './references';
import { referenceOf } from './sourceKind';
import { buildsWorld, worldText } from './worldSections';

// A SOURCES SECTION THAT BUILDS ITSELF (TRUST; Fable, Dec 23: tip 0 and its eight lines). A Sources Section with nothing of hers in it IS the list of what the Page cites, in its guide's form and order. It is
// worked out when it goes out; nothing is written into the Section and nothing of it is counted. Her own words in it always win. No new saved field.

export function buildsItself(e: JournalEntry): boolean {
  return buildsWorld(e) || listsSources(e);
}
/** A Sources Section with nothing of hers in it (a Section from her world answers for itself: store/worldSections.ts). */
function listsSources(e: JournalEntry): boolean {
  if ((e.text ?? '').trim() || e.pageType === 'board' || e.pageType === 'script' || e.pageSettings?.builds) return false;
  return specialOf({ id: e.id, name: e.pageSettings?.name ?? '', template: e.pageSettings?.template ?? null }) === 'sources';
}

// A CONTENTS THAT FILLS ITSELF (Fable, Dec 23, 11:56 pm; Nick's, Nov: built from the Sections' names, drawn and never typed). A Table of Contents Section with nothing of hers in it lists every named Section
// after it, with the page each starts on where the file has pages. Her own words in it stand as she wrote them.
export function buildsContents(e: JournalEntry): boolean {
  if ((e.text ?? '').trim() || e.pageType === 'board' || e.pageType === 'script') return false;
  return specialOf({ id: e.id, name: e.pageSettings?.name ?? '', template: e.pageSettings?.template ?? null }) === 'toc';
}
/** A COLLECTION OF POEMS, whose every poem begins a page (Fable, Dec 25, 5:31 pm): a Table of Contents among its Sections says so, hers or one that fills itself. A single Poem she has split has none, and its parts run on. (No preset is kept on a Page, so nothing else can say it.) */
export const isCollection = (sections: readonly (JournalEntry | undefined)[]): boolean => sections.some((e) => !!e && specialOf({ id: e.id, name: e.pageSettings?.name ?? '', template: e.pageSettings?.template ?? null }) === 'toc');
// A BOOK, WHOSE CHAPTERS EACH BEGIN A PAGE (Nick, Dec 25, 9:47 pm: every chapter is a Section of its own; no switch, and nothing kept). As with poems, what is there says so: a Section named as a chapter; or, in a story, Front Matter, a Prologue, an
// Epilogue or a Table of Contents, a Story 1 or an Essay 1, or the length of a novella. An essay, an article, a report and a short story run on, as they did.
const NUMBER = '(?:\\d+|[ivxlc]+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|[a-z]+teen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)\\b';
const CHAPTER = new RegExp(`^(?:chapter|ch\\.)\\s+${NUMBER}`, 'i'), PIECE = new RegExp(`^(?:story|essay)\\s+${NUMBER}`, 'i'), PART = new RegExp(`^(?:part|book|volume)\\s+${NUMBER}`, 'i');
const AROUND = /^(?:front matter|prologue|epilogue)\b/i;
const NOVELLA = 100_000;   // letters: about 17,500 words
/** How deep a Section of this book may stand and still begin a page (0, her Sections themselves; 1, the chapters under her Parts), or null where it is no book and its Sections run on. `type`: what her Page is (reorg/docSettings.ts menuTypeOf). */
export function bookDepth(sections: readonly (JournalEntry | undefined)[], type: string | null): number | null {
  const own = sections.flatMap((e) => (e && e.pageType !== 'board' ? [{ name: (e.pageSettings?.name ?? '').trim(), level: Math.max(0, Math.min(2, e.pageSettings?.level ?? 0)), e }] : []));
  if (own.length < 2 || type === 'script' || type === 'poem' || own.some((s) => s.e.pageType === 'script')) return null;
  const chapters = own.filter((s) => CHAPTER.test(s.name));
  if (chapters.length) return Math.max(...chapters.map((s) => s.level));
  if (type !== null && type !== 'blank' && type !== 'story') return null;
  const says = own.some((s) => AROUND.test(s.name) || PIECE.test(s.name) || specialOf({ id: s.e.id, name: s.name, template: s.e.pageSettings?.template ?? null }) === 'toc');
  if (!says && own.reduce((n, s) => n + (s.e.text ?? '').length, 0) < NOVELLA) return null;
  return own.some((s, i) => s.level === 0 && PART.test(s.name) && own[i + 1]?.level === 1) ? 1 : 0;
}
export interface ContentsRow { id: string; name: string; level: number }
export function contentsRows(id: string, sections: ReadonlyArray<ContentsRow & { bare?: boolean; map?: unknown; poem?: boolean; text?: string; /** its name is its preset's, and stays out of print */ unsaid?: boolean; /** what it is called by instead (her title) */ listed?: string }>): ContentsRow[] {
  const at = sections.findIndex((s) => s.id === id);
  // (a Map Section with no land to draw puts nothing in the file, so it is not listed)
  // (a book's front pages are never listed; About the Author is, though no name is printed over it: Fable, Dec 26)
  return at < 0 ? [] : sections.slice(at + 1).map((s) => (s.poem && (!s.name.trim() || (s.unsaid && s.bare)) ? { ...s, name: poemLine(s.text ?? ''), bare: false } : s.listed && s.unsaid && s.bare ? { ...s, name: s.listed, bare: false } : s)).flatMap((s) => { const page = bookPageOf(s.name); return s.name.trim() && page !== 'copyright' && page !== 'dedication' && page !== 'epigraph' && !(s.bare && !s.map && page !== 'about') ? [{ id: s.id, name: s.name.trim(), level: s.level }] : []; });
}

/** The sources her words cite. */
export const citedBy = (text: string): string[] => citesIn(text).map((c) => c.id);

/** One entry a line for every source among `cited`, in the form and order of the Page's guide; '' with nothing to list, or a guide that keeps no list. */
export function sourceList(pageId: string, cited: readonly string[]): string {
  const style = layoutStyleFor(guideOf(pageId) ?? 'none');
  if (!style || !cited.length) return '';
  const cards = sourceCards();
  return [...new Set(cited)]
    .flatMap((id) => { const c = cards.get(id); const r = c ? referenceOf(c.box.fields) : null; return r && (r.title || r.authors.length || r.editors.length) ? [r] : []; })
    .sort((a, b) => sortKey(a, style).localeCompare(sortKey(b, style))).map((r) => layOut(r, style).text).join('\n');
}

/** The entry as it goes out: a Section that builds itself carries its list, under the bibliography's own lens; any other entry is itself. `cited`: what the Sections going out cite (absent: every other one). */
export function withBuilt(e: JournalEntry, cited?: readonly string[], ids?: readonly string[]): JournalEntry {
  if (buildsWorld(e)) return { ...e, text: worldText(e, ids) };   // the names the Sections going out say (store/worldSections.ts)
  if (!listsSources(e)) return e;
  return { ...e, text: sourceList(e.id, cited ?? citedInDoc(e)), pageSettings: { ...(e.pageSettings ?? {}), template: 'bibliography' } as JournalEntry['pageSettings'] };
}

/** What the Doc's other Sections cite; a page outside a Doc has none. */
export function citedInDoc(e: JournalEntry): string[] {
  const set = e.projectId ? getProject(e.projectId) : null;
  if (!set || isAutoSet(set)) return [];
  return getJournalEntries().filter((x) => x.projectId === set.id && x.pageType !== 'board' && x.id !== e.id).flatMap((x) => citedBy(x.text ?? ''));
}
