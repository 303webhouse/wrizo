// STYLE ON A PAPER AND AN ARTICLE, WHAT THE MENU READS (Fable, Dec 22; round 2 section 6). The Page's type is INK's table's answer (reorg/pageTypes.ts), from the `menuType` kept on the Doc's record, or on the
// Page itself where it has no Doc record. "Change" is this sitting only: nothing about the hold is saved (reorg/styleHeld.ts reads it from values).
import { useSyncExternalStore } from 'react';
import { peekJournalEntry, subscribe } from '../store/persistence';
import type { DocStyle } from './docKinds';
import { docSettingsOf, styleGuideOf } from './docSettings';
import { menusFor, type PageType } from './pageTypes';
import { pageSettingsOf, sectionIdsOf, sectionSettingsOf, type SetupKey } from './pageSetupScope';
import { styleHeld, type HeldKey, type PageValues, type StyleHeld } from './styleHeld';

export const HELD_KEYS: readonly HeldKey[] = ['margins', 'lineSpacing', 'pageNumbers'];

/** What the held rows draw from, as one string: the Page's settings without her marks (they move on a key, and no held row reads them), looked at and not copied. */
function styleSnapshotOf(entryId: string): string {
  const ps = peekJournalEntry(entryId)?.pageSettings as unknown as Record<string, unknown> | undefined;
  if (!ps) return 'null';
  const { marks: _marks, ...rest } = ps;
  return JSON.stringify(rest);
}

export function typeOfPage(entryId: string): PageType | null {
  const e = peekJournalEntry(entryId);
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

// "Change" pressed: the Page's rows and each Section's wake on their own (Section Settings has its own Change, picture menus-2-12)
const woken = new Set<string>();
const heard = new Set<() => void>();
export type HoldScope = 'page' | 'section';
const keyOf = (entryId: string, scope: HoldScope): string => (scope === 'page' ? sectionIdsOf(entryId)[0] ?? entryId : `section:${entryId}`);
export function setWoken(entryId: string, on: boolean, scope: HoldScope = 'page'): void {
  const k = keyOf(entryId, scope);
  if (on) woken.add(k); else woken.delete(k);
  heard.forEach((f) => f());
}
const listen = (f: () => void) => { heard.add(f); const off = subscribe(f); return () => { heard.delete(f); off(); }; };

export interface StyleHold { type: PageType | null; styled: boolean; guide: DocStyle; values: PageValues; held: StyleHeld; awake: boolean; locked: ReadonlySet<SetupKey> }

/** What a guide holds here: of the Page's values (scope 'page'), or of this Section's own (scope 'section'). */
export function useStyleHold(entryId: string, scope: HoldScope = 'page'): StyleHold {
  useSyncExternalStore(listen, () => {
    if (!hasStyleTab(typeOfPage(entryId))) return '';   // every other Page: nothing to follow
    return `${styleGuideOf(entryId) ?? 'none'}|${woken.has(keyOf(entryId, scope))}|${styleSnapshotOf(entryId)}`;
  });
  const type = typeOfPage(entryId);
  const styled = hasStyleTab(type);
  const guide: DocStyle = styleGuideOf(entryId) ?? 'none';
  const values: PageValues = scope === 'page' ? pageSettingsOf(entryId) : sectionSettingsOf(entryId);
  const held = styleHeld(guide, values);
  const awake = held.changed > 0 || (styled && woken.has(keyOf(entryId, scope)));
  const locked = new Set<SetupKey>(styled && !awake ? HELD_KEYS.filter((k) => held.rows[k].held) : []);
  return { type, styled, guide, values, held, awake, locked };
}
