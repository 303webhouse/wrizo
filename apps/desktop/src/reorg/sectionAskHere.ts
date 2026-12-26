// THE QUESTION AN EMPTY SECTION SHOWS HERE, AND THE SWITCH THAT TAKES THEM ALL AWAY (Fable, Dec 26; the rule and the words are sectionAsks.ts). Read from her Sections' names as they stand, only while the Section is empty.
// The switch is kept in this browser alone, and only once she has turned it off.
import { useSyncExternalStore } from 'react';
import { peekJournalEntry } from '../store/persistence';
import { menuTypeOf } from './docSettings';
import type { PageType } from './pageTypes';
import { docOfPage } from './pageActs';
import { askOf } from './sectionAsks';

const KEY = 'wrizo-section-questions';
const read = (): boolean => { try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; } };
let on = read();
const heard = new Set<() => void>();
export function setSectionQuestions(next: boolean): void {
  on = next;
  try { if (next) localStorage.removeItem(KEY); else localStorage.setItem(KEY, 'off'); } catch { /* a browser that keeps nothing asks again next time */ }
  heard.forEach((f) => f());
}
export const useSectionQuestions = (): boolean => useSyncExternalStore((f) => { heard.add(f); return () => { heard.delete(f); }; }, () => on);

/** The question this empty Section shows; null for none (her own name on it, a poem, a script, no preset of ours). */
export function askHere(entryId: string): string | null {
  const e = peekJournalEntry(entryId), name = e?.pageSettings?.name?.trim() ?? '';
  if (!e || !name || e.pageType === 'script' || e.pageType === 'board') return null;
  const doc = docOfPage(entryId);
  return askOf(doc?.parts.length ? doc.parts.map((p) => p.pageSettings?.name ?? '') : [name], menuTypeOf(entryId) as PageType | null, name);
}
