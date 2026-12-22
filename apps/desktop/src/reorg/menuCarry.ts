// THE FRONT MENU STAYS AS IT WAS WHEN SHE MOVES BETWEEN SECTIONS (POLISH; Nick, Dec 2, note B4: "switching Sections must feel like one document"). Each Section is its own Page, and the page view is
// rebuilt for it, so the menu that was open is a new one. Her own move says where it is going (movingToSection: partFocus.ts's wantPartFocus, and the two joins of the Sections list); the menu keeps what
// it showed (noteFrontMenu); the new Page's menu is born that way (frontCarry). A Page opened any other way (its address, the Desk, the browser's back) carries nothing. In memory only, and short-lived.
import { isUnborn } from '../store/persistence';
const LIFE_MS = 4000;
let going: { id: string; at: number } | null = null;
let shown: { open: boolean; tab: string } | null = null;
let scrolled = 0;

export function movingToSection(id: string): void { going = { id, at: Date.now() }; }
/** She is between two Sections right now. */
export function betweenSections(): boolean { return !!going && Date.now() - going.at < LIFE_MS; }
export function noteFrontMenu(open: boolean, tab: string): void { shown = { open, tab }; }
export function noteFrontScroll(top: number): void { scrolled = top; }
export function frontScroll(): number { return scrolled; }

/** Is this Page one she is moving to between Sections, just now? (What would greet a newly opened Page stays quiet for it.) */
/** The note's id for a Section that does not exist yet: "+ New Section" opens a blank page whose id is minted by that page (store/unbornPage.ts), so the note names the kind of page, not the page. */
export const NEW_SECTION = 'new-section';
export function sectionMove(id: string): boolean { return !!going && Date.now() - going.at < LIFE_MS && (going.id === id || (going.id === NEW_SECTION && isUnborn(id))); }

/** The open menu's tab, when this Page is the Section she is moving to and the menu was open; otherwise null. */
export function frontCarry(id: string): { tab: string } | null {
  return sectionMove(id) && shown?.open ? { tab: shown.tab } : null;
}

// THE NEW SECTION TAKES THE NAME FIRST (Nick, Dec 17: "put the User's cursor in a spot to type out a new Section name in the Front menu"). "+ New Section" leaves this note; the blank page that opens does not take the caret
// (PageEditor reads it once at mount), and the Front menu's row for the new Section takes it instead (reorg/PartsList.tsx takes the note). In memory only, and short-lived.
let naming: number | null = null;
export function wantSectionName(): void { naming = Date.now(); }
export function sectionNameWanted(): boolean { return naming !== null && Date.now() - naming < LIFE_MS; }
/** True once, for the row that takes the name. */
export function takeSectionName(): boolean { const w = sectionNameWanted(); naming = null; return w; }
