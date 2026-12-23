import { useSyncExternalStore } from 'react';
import { PAGE_SETTINGS_FALLBACK, type PageSettings } from '../types';
import { wholePageSettings } from './wholePageSettings';

// ITEM 83 M3 (R6) — THE PAPER IS THE PREVIEW.
//
// PAGE SETUP's margins and line spacing must land on the writer's actual sheet
// as they choose them: no modal preview, no Apply, no committed-versus-draft
// state. A decision that is expensive to unmake will not be made.
//
// WHY A STORE RATHER THAN A PROP. The control lives in the cascade's PAGE face
// (CascadePanels.tsx, which holds the entry) and the sheet is rendered by
// ModeStage (which does not — it receives mode/words/refs, never the entry).
// Threading the entry down through ModeStage would touch every page host for a
// value only the paper's own CSS needs. This is the same tiny pub-sub shape as
// deskFrameActive.ts / menusDrawers.ts, and it carries ONE thing: the dress the
// visible sheet should wear right now.
//
// WHAT IT DOES NOT DO. Nothing here persists — the durable value is
// JournalEntry.pageSettings, written through saveJournalEntry by the control.
// This store is presentation only, so a stale value can never corrupt a page;
// worst case the sheet re-dresses on the next set.
//
// NUMBERS / HEADERS / FOOTERS are deliberately absent from the applied vars:
// F6's default makes them sheet furniture for print and export, with the
// screen page staying continuous. They are stored and exported, not painted.

let dress: PageSettings | null = null;
const listeners = new Set<() => void>();

export function setPageDress(next: PageSettings | null): void {
  dress = next;
  listeners.forEach(l => l());
}

/** The CSS custom properties the sheet wears. Kept here so the mapping from
 *  a semantic choice ('narrow') to a rendered measure lives in ONE place —
 *  the same one-source-of-truth discipline the anchor law enforces for
 *  geometry. index.css consumes these with its own values as the fallback,
 *  so a page with no dress renders exactly as it did before M3. */
export function dressVars(s: PageSettings | null): Record<string, string> {
  if (!s) return {};
  // the margin is a multiple of the page-inch (the paper is a fixed letter page; the margin moves the text inside it); the multipliers keep the old ratio, and index.css turns them back into px off the letter page [pageDress §1]
  const w = wholePageSettings(s);
  const marginIn = w.margins === 'narrow' ? '0.684' : w.margins === 'wide' ? '1.526' : '1';
  // lineHeight is a REAL property here rather than a custom property with a
  // fallback: `line-height: var(--x, 1.6)` in CSS would force 1.6 onto every
  // undressed page, overriding whatever it inherits today. Returning {} for an
  // undressed page sets nothing at all, which is the only way to guarantee
  // byte-identity with pre-M3 rendering.
  return { '--wz-page-margin-in': marginIn, lineHeight: String(w.lineSpacing) };
}

function subscribe(l: () => void): () => void {
  listeners.add(l);
  return () => { listeners.delete(l); };
}
const getSnapshot = (): PageSettings | null => dress;
/** For a reader that is not a component (the page count: components/usePageBreaks.ts). */
export const subscribePageDress = subscribe;

/** The line the EDITOR draws her words at: her spacing x 1.0625, so the default 1.6 draws the 1.7 the page always had and the slider moves it (Fable, Dec 22, 12:50 pm, D5). The editor carries its own
 *  inline line height, which beats the dress's on the sheet, so the spacing she set reaches a row only through this. */
export function editorLine(s: PageSettings | null | undefined): number {
  return Math.round(wholePageSettings(s ?? null).lineSpacing * 10625) / 10000;
}

export function usePageDress(): PageSettings | null {
  return useSyncExternalStore(subscribe, getSnapshot);
}

export { PAGE_SETTINGS_FALLBACK };
