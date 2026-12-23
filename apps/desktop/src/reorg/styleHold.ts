// STYLE ON A PAPER AND AN ARTICLE, WHAT THE MENU READS (Fable, Dec 22; round 2 section 6). The Page's type is INK's table's answer (reorg/pageTypes.ts), from the `menuType` kept on the Doc's record, or on the
// Page itself where it has no Doc record. "Change" is this sitting only: nothing about the hold is saved (reorg/styleHeld.ts reads it from values).
import { useSyncExternalStore } from 'react';
import { getJournalEntry, subscribe } from '../store/persistence';
import type { DocStyle } from './docKinds';
import { docSettingsOf, styleGuideOf } from './docSettings';
import { menusFor, type PageType } from './pageTypes';
import { pageSettingsOf, sectionIdsOf, type SetupKey } from './pageSetupScope';
import { styleHeld, type HeldKey, type PageValues, type StyleHeld } from './styleHeld';

export const HELD_KEYS: readonly HeldKey[] = ['margins', 'lineSpacing', 'pageNumbers'];

export function typeOfPage(entryId: string): PageType | null {
  const e = getJournalEntry(entryId);
  if (!e) return null;
  const kept = (docSettingsOf(entryId) as { menuType?: unknown }).menuType ?? (e.pageSettings as unknown as { menuType?: unknown } | undefined)?.menuType;
  return menusFor({ pageType: e.pageType, menuType: typeof kept === 'string' ? kept : null }).type;
}
/** The Page's type, followed live: a change of type redraws what reads it. */
export function usePageType(entryId: string | undefined): PageType | null {
  return useSyncExternalStore(listen, () => (entryId ? typeOfPage(entryId) : null));
}
/** The two types whose Text tab leads with the Style Guide. */
export const hasStyleTab = (type: PageType | null): boolean => type === 'paper' || type === 'article';

// "Change" pressed: kept by the Page (its first Section's id), so Section Settings wakes with it
const woken = new Set<string>();
const heard = new Set<() => void>();
const keyOf = (entryId: string): string => sectionIdsOf(entryId)[0] ?? entryId;
export function setWoken(entryId: string, on: boolean): void {
  const k = keyOf(entryId);
  if (on) woken.add(k); else woken.delete(k);
  heard.forEach((f) => f());
}
const listen = (f: () => void) => { heard.add(f); const off = subscribe(f); return () => { heard.delete(f); off(); }; };

export interface StyleHold { type: PageType | null; styled: boolean; guide: DocStyle; page: PageValues; held: StyleHeld; awake: boolean; locked: ReadonlySet<SetupKey> }

export function useStyleHold(entryId: string): StyleHold {
  useSyncExternalStore(listen, () => {
    if (!hasStyleTab(typeOfPage(entryId))) return '';   // every other Page: nothing to follow
    return `${styleGuideOf(entryId) ?? 'none'}|${woken.has(keyOf(entryId))}|${JSON.stringify(getJournalEntry(entryId)?.pageSettings ?? null)}`;
  });
  const type = typeOfPage(entryId);
  const styled = hasStyleTab(type);
  const guide: DocStyle = styleGuideOf(entryId) ?? 'none';
  const page = pageSettingsOf(entryId);
  const held = styleHeld(guide, page);
  const awake = held.changed > 0 || (styled && woken.has(keyOf(entryId)));
  const locked = new Set<SetupKey>(styled && !awake ? HELD_KEYS.filter((k) => held.rows[k].held) : []);
  return { type, styled, guide, page, held, awake, locked };
}
