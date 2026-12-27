// WHAT A DOCUMENT IS CALLED (Fable, Dec 25, 6:12): the name she gave it; until she gives one, the title she typed on its first page (Fable, Dec 26: a paper was called by the first line of its heading block, her own
// name, and a Project's paper went to her teacher headed "Academic Research"), else the first words of its first Section that has any; 'Untitled' only while none has. Nothing is written for it. Every place that shows a
// document's name asks here.
import type { JournalEntry, Project } from '../types';
import { peekJournalEntries } from './persistence';
import { compareSections } from './place';
import { firstLine } from './entryText';
import { isPresetLabel } from './presetLabels';

/** What stands where she has typed no name: the app writes 'Untitled', or Flux's word for it. */
export const unnamedDoc = (title: string | null | undefined): boolean => { const t = (title ?? '').trim(); return !t || t === 'Untitled' || t === 'Unnamed'; };

const FIRST_PAGE = /^(title page|heading block)$/i;
/** The title on a document's first page, in any of its layouts (store/titleTemplates.ts, store/titlePage.ts): the first line set in the middle that has words. '' where this is no such page, or it has none yet. */
export function titleTyped(e: Pick<JournalEntry, 'text' | 'pageType' | 'pageSettings'> | null): string {
  if (!e || e.pageType === 'board' || e.pageType === 'script') return '';
  if (e.pageSettings?.template !== 'title' && !FIRST_PAGE.test((e.pageSettings?.name ?? '').trim())) return '';
  for (const line of (e.text ?? '').split('\n')) {
    if (!line.startsWith('><')) continue;
    const said = line.slice(2).replace(/[*_~`]+/g, '').trim();
    if (said && said !== 'by') return said.slice(0, 240);
  }
  return '';
}

function sectionsOf(id: string): { first: JournalEntry | null; lead: JournalEntry | null } {
  let first: JournalEntry | null = null, lead: JournalEntry | null = null;
  for (const r of peekJournalEntries()) {
    const e = r as JournalEntry;
    if (e.projectId !== id || e.deletedAt || e.purgedAt || e.pageType === 'board') continue;
    if (!first || compareSections(e, first) < 0) first = e;
    if (e.text.trim() && (!lead || compareSections(e, lead) < 0)) lead = e;
  }
  return { first, lead };
}

export function docCalled(set: Pick<Project, 'id' | 'title'>): string {
  const bare = unnamedDoc(set.title), own = set.title.trim();
  if (!bare && !isPresetLabel(own)) return own;
  const { first, lead } = sectionsOf(set.id), hers = titleTyped(first);
  if (hers || !bare) return hers || own;
  return lead ? firstLine(lead.text).slice(0, 240) : own || 'Untitled';
}

/** Words she headed with `#`: a title she typed. */
const headed = (text: string): boolean => /^(?:>< ?)?#{1,6} /.test((text ?? '').split('\n').find((l) => l.trim())?.trim() ?? '');

/** Whether a lone Page's name is only borrowed from her first line: she named it nothing, typed it no title and headed it with none. A file is then named shorter (entryText.ts borrowedName). */
export const pageNameBorrowed = (e: Pick<JournalEntry, 'text' | 'pageType' | 'pageSettings'>): boolean =>
  !e.pageSettings?.name?.trim() && e.pageType !== 'script' && e.pageType !== 'board' && !titleTyped(e) && !headed(e.text);

/** The same of a document: `docCalled` took its first words. */
export function docNameBorrowed(set: Pick<Project, 'id' | 'title'>): boolean {
  if (!unnamedDoc(set.title)) return false;
  const { first, lead } = sectionsOf(set.id);
  return !titleTyped(first) && !!lead && pageNameBorrowed(lead);
}

/** What a file is headed by: the name she gave the document, or the title she typed on its first page. A preset's word is neither, so it heads nothing. */
export function docTitle(set: Pick<Project, 'id' | 'title'>): string | null {
  if (!unnamedDoc(set.title) && !isPresetLabel(set.title)) return set.title;
  return isPresetLabel(set.title) ? titleTyped(sectionsOf(set.id).first) || null : null;
}
