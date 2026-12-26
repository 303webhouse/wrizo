// SAVE A COPY: THE TWO ACTS (the brief, section 3). Bring This Back puts one Section's words in her Page as they stood, as one step that Ctrl + Z takes back,
// with their highlights and Comments. Make It a Page makes a Page of the whole copy. Neither touches the copy.
import type { JournalEntry } from '../../types';
import { createProject, generateId, getJournalEntry, getJournalEntryIncludingDeleted, getProject, patchJournalEntry, restoreEntry, saveJournalEntry } from '../../store/persistence';
import { clone } from '../../store/persistence/core';
import { createSet } from '../../store/place';
import { getSelectionOffsets } from '../../store/caretOffset';
import { editorPlainText } from '../../store/lineRows';
import { stripLine } from '../../store/markRuns';
import { markRefresh } from '../../store/markState';
import type { Stored } from '../../store/marks';
import { docCalled } from '../../store/docName';
import { PAGE_SETTINGS_FALLBACK } from '../../types/page';
import { docOfPage } from '../pageActs';
import { NOTEBOOK, newTargetOf, projectOfEntry } from '../railData';

const editorNow = (): HTMLElement | null => document.querySelector<HTMLElement>('.forward-only-editor');
const marksOf = (e: JournalEntry | null | undefined): Stored[] => ((e?.pageSettings as { marks?: Stored[] } | undefined)?.marks ?? []);
const live = (list: Stored[]): Stored[] => list.filter((m) => !(m as { gone?: boolean }).gone);

// Her highlights and Comments as they should stand now: `want` wins (stamped newer, so it beats a cut), and any other live one goes.
function setMarks(pageId: string, want: Stored[], words: string): void {
  const e = getJournalEntry(pageId);
  if (!e) return;
  const now = new Date().toISOString(), cur = marksOf(e), ids = new Set(live(want).map((m) => m.id));
  const next = [...live(want).map((m) => ({ ...m, at: now })), ...cur.filter((m) => !ids.has(m.id)).map((m) => ((m as { gone?: boolean }).gone ? m : ({ id: m.id, gone: true, at: now } as unknown as Stored)))];
  if (!next.length) return;
  patchJournalEntry(pageId, words, { pageSettings: { ...PAGE_SETTINGS_FALLBACK, ...e.pageSettings, marks: next } as JournalEntry['pageSettings'] });
  markRefresh(pageId, words);
}

// Ctrl + Z puts her words back through the editor; her highlights go back with them, and forward again on Redo
let watching: (() => void) | null = null;
function followUndo(pageId: string, before: { words: string; marks: Stored[] }, after: { words: string; marks: Stored[] }): void {
  watching?.();
  if (!live(before.marks).length && !live(after.marks).length) return;
  const on = (): void => {
    window.setTimeout(() => {
      const el = editorNow();
      if (!el) return;
      const words = editorPlainText(el);
      if (words === before.words) setMarks(pageId, before.marks, words);
      else if (words === after.words) setMarks(pageId, after.marks, words);
    }, 0);
  };
  window.addEventListener('wz-track-refresh', on);
  watching = () => { window.removeEventListener('wz-track-refresh', on); watching = null; };
}

/** The Section is the one open in the editor: its words go in through the editor's own road, so one Ctrl + Z takes them back. False when the editor is not ready. */
export function writeWords(pageId: string, section: JournalEntry): boolean {
  const el = editorNow(), e = getJournalEntry(pageId);
  if (!el || !e) return false;
  const before = { words: editorPlainText(el), marks: marksOf(e) };
  const want = marksOf(section);
  if (before.words !== section.text) {
    const caret = getSelectionOffsets(el)?.start ?? before.words.length;
    window.dispatchEvent(new CustomEvent('wz-track-write', { detail: { id: pageId, text: section.text, caret: Math.min(caret, section.text.length) } }));
    if (editorPlainText(el) !== section.text) return false;
  }
  setMarks(pageId, want, section.text);
  followUndo(pageId, before, { words: section.text, marks: want });
  return true;
}

/** A script Section: the script editor takes the lines as one step of its own Undo. */
export function writeScript(pageId: string, section: JournalEntry): boolean {
  if (!section.script) return false;
  return !window.dispatchEvent(new CustomEvent('wz-copy-script', { cancelable: true, detail: { id: pageId, script: clone(section.script) } }));
}

/** A Section she no longer has comes back in its old place. One still whole in the Trash is restored; otherwise a new record holds the copy's words, so nothing in the Trash is written over. */
export function bringSection(pageId: string, section: JournalEntry): string | null {
  const doc = docOfPage(pageId);
  if (!doc) return null;
  const kept = getJournalEntryIncludingDeleted(section.id);
  if (kept?.deletedAt && !kept.purgedAt && kept.text === section.text && kept.projectId === (doc.set?.id ?? kept.projectId)) { restoreEntry(section.id); return section.id; }
  const made: JournalEntry = { ...clone(section), id: generateId(), projectId: doc.set?.id ?? doc.lead.projectId ?? null, origin: doc.lead.origin, updatedAt: new Date().toISOString() };
  saveJournalEntry(made);
  return made.id;
}

/** The name her Page goes by. */
export function pageTitle(pageId: string): string {
  const doc = docOfPage(pageId);
  if (!doc) return '';
  const set = doc.set ? getProject(doc.set.id) : null;
  return (set ? docCalled(set) : '') || doc.lead.pageSettings?.name?.trim() || doc.lead.text.split('\n').map((l) => stripLine(l).trim()).find(Boolean)?.slice(0, 60) || '';
}

/** MAKE IT A PAGE: the whole copy, as a Page of its own in the same Project, under `name`. Returns the Page to open. */
export function makePageFrom(pageId: string, sections: JournalEntry[], name: string, untitled: string): string | null {
  const doc = docOfPage(pageId);
  if (!doc || !sections.length) return null;
  // in the same Project; a set that stands in none keeps none. More than one Section makes a set of its own, under the name
  const drawer = projectOfEntry(doc.lead);
  const inProject = !!drawer && drawer !== NOTEBOOK;
  let home: string | null = null;
  if (sections.length > 1) home = inProject ? createSet(drawer as string, name).id : createProject(name, 'creative').id;
  else if (inProject) { const to = newTargetOf(drawer as string, untitled); home = to && 'binderId' in to ? to.binderId : null; }
  const start = Date.now();
  let first: string | null = null;
  sections.forEach((s, i) => {
    const now = new Date(start + i).toISOString();
    const made: JournalEntry = { ...clone(s), id: generateId(), projectId: home, origin: home ? 'project' : drawer === NOTEBOOK ? 'journal' : 'loose', createdAt: now, updatedAt: now };
    if (sections.length === 1) made.pageSettings = { ...PAGE_SETTINGS_FALLBACK, ...made.pageSettings, name } as JournalEntry['pageSettings'];
    saveJournalEntry(made);
    first ??= made.id;
  });
  return first;
}
