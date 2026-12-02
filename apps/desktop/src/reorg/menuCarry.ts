// THE FRONT MENU STAYS AS IT WAS WHEN SHE MOVES BETWEEN SECTIONS (POLISH; Nick, Dec 2, note B4: "switching Sections must feel like one document"). Each Section is its own Page, and the page view is
// rebuilt for it, so the menu that was open is a new one. Her own move says where it is going (movingToSection: partFocus.ts's wantPartFocus, and the two joins of the Sections list); the menu keeps what
// it showed (noteFrontMenu); the new Page's menu is born that way (frontCarry). A Page opened any other way (its address, the Desk, the browser's back) carries nothing. In memory only, and short-lived.
const LIFE_MS = 4000;
let going: { id: string; at: number } | null = null;
let shown: { open: boolean; tab: string } | null = null;
let scrolled = 0;

export function movingToSection(id: string): void { going = { id, at: Date.now() }; }
export function noteFrontMenu(open: boolean, tab: string): void { shown = { open, tab }; }
export function noteFrontScroll(top: number): void { scrolled = top; }
export function frontScroll(): number { return scrolled; }

/** The open menu's tab, when this Page is the Section she is moving to and the menu was open; otherwise null. */
export function frontCarry(id: string): { tab: string } | null {
  if (!going || going.id !== id || Date.now() - going.at >= LIFE_MS || !shown?.open) return null;
  return { tab: shown.tab };
}
