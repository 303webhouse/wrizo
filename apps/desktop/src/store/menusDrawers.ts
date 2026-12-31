import { useSyncExternalStore } from 'react';
import { liveQuery, registerLiveSite } from './liveDom';
import { NARROW_W, onePanelAt } from './pageScale';
import { FLUX3 } from '../flux3/flag';
import { reorgFor } from '../reorg/flag';
import { NEW_LAND } from '../nomad/newLand';

// the two-drawer law: coexistence is a decision about both drawers, so it lives in one store (the useSyncExternalStore pub-sub shape); measuring here is a policy, not an anchor [menusDrawers §1]

// the page's two hands (tools, tutor) are now MEASURED too (see canHoldBoth below) [menusDrawers §2]
export type DrawerId = 'cascade' | 'tools' | 'tutor';

/** Which drawers believe they stand open (so the always-exclusive pair can find its rival without measuring anything). */
const stands = new Set<DrawerId>();

let openDrawer: DrawerId | null = null;      // whichever most recently opened
const listeners = new Set<() => void>();
const notify = () => listeners.forEach(l => l());

/** Widths are read from the rendered boxes where possible; these are only the
 *  fallbacks for a drawer that is currently closed (and so has no width to
 *  measure). They mirror the CSS, and are used ONLY by the policy test — never
 *  to place anything. */
const CLOSED_TOOLS_W = 200;   // .wz-sliver open width (panel + grip)
const CLOSED_CASCADE_W = 300; // .wz-cascade-panel width:min(300px, 86vw)

function measuredWidth(sel: string, fallback: number): number {
  if (typeof document === 'undefined') return fallback;
  const el = liveQuery(sel);
  if (!el) return fallback;
  const w = el.getBoundingClientRect().width;
  return w > 1 ? w : fallback;
}

/**
 * Can both drawers stand open on this surface, at this instant?
 * Reads rendered geometry only. Returns true when nothing is measurable yet
 * (first paint) so the policy never closes a drawer on missing information —
 * a wrong "no" is visible to the writer, a wrong "yes" self-corrects on the
 * next layout pass.
 */
// the paper, per surface: name the box the writer SEES (.mode-page, .board-canvas-wrap, .script-sheet), single-sourced with scripts/menus-probe.mjs; naming the wrong box disabled the law on screenplay [menusDrawers §3]
const PAPER_SEL = '.mode-page, .board-canvas-wrap, .script-sheet';
// THE LIVE PAGE, NEVER ITS MEASURING COPY (Fable, Nov 20; store/liveDom.ts): page breaks keep a hidden copy of the page column in <body>, so
// the paper and the stage the drawers lay out against are always the live page's
const menusPaper = (): Element | null => liveQuery(PAPER_SEL);
const menusStage = (): Element | null => liveQuery('.desk-frame-stage');
registerLiveSite('menus.paper', menusPaper);
registerLiveSite('menus.stage', menusStage);

export function canCoexist(): boolean {
  if (typeof document === 'undefined') return true;
  const paper = menusPaper();
  const rail = document.querySelector('.desk-frame-strip');
  if (!paper || !rail) return true;

  const paperBox = paper.getBoundingClientRect();
  const railBox = rail.getBoundingClientRect();

  // the measurement must prove itself before its answer counts: the permissive answer only when the boxes are laid out, never inferred from the band's sign [menusDrawers §4]
  const laidOut = paperBox.width > 0 && paperBox.height > 0
    && railBox.width > 0 && railBox.height > 0;
  if (!laidOut) return true;   // measurement failed — say yes, self-corrects next pass

  const band = paperBox.left - railBox.right;
  if (!Number.isFinite(band)) return true;   // measurement failed — same reason

  // Measured, and real. A band at or below zero is a surface whose paper
  // begins at or before the rail's own right edge — a full-bleed canvas has
  // no room to give, and 'no room' is a NO, not a shrug. This is the branch
  // the old code lacked: it returned TRUE here, which said 'they may coexist'
  // when the honest reading was 'there is no room at all'.
  if (band <= 0) return false;

  const tools = measuredWidth('.wz-sliver[data-open="true"]', CLOSED_TOOLS_W);
  const cascade = measuredWidth('.wz-cascade-panel[data-visible="true"]:not([data-leaving])', CLOSED_CASCADE_W)   // a pop-out that is EXITING (data-leaving) no longer occupies the band [menusDrawers §5]
  return band >= tools + cascade;
}

// the page's two hands, measured: both stand where there is DRAWER_MIN of desk on each side of the paper, else the later closes the other; the page never moves, so it reads the same open or shut; a failed measurement says yes [menusDrawers §6]
export const DRAWER_MIN = 200;   // a drawer's narrowest open width, px - page-size.mjs and the drawer harnesses read the same number
// #139 (Nick, Nov 26): a Board takes the screen and its menus open inward over it, each outer edge on the Board's edge. Flux's first (under its new look); Machina's and Arbor's
// too since Dec 4 (Nick: "the Board take up most of the real estate with the Front/Back menus opening in and over"), where the reorg is on. Nomad's too, on its new land (Nick, Dec 25, 5:59 am).
export const menusOpenInward = (theme: string, pageKind: string): boolean =>
  pageKind === 'board' && ((FLUX3 && theme === 'flux') || ((theme === 'machina' || theme === 'plateau' || theme === 'volant' || (NEW_LAND && theme === 'nomad')) && reorgFor(theme)));
export function canHoldBoth(): boolean {
  if (typeof document === 'undefined' || apart()) return true;
  const paper = menusPaper();
  const stage = menusStage();
  if (!paper || !stage) return true;
  const p = paper.getBoundingClientRect();
  const s = stage.getBoundingClientRect();
  if (!(p.width > 0 && p.height > 0 && s.width > 0 && s.height > 0)) return true;   // not laid out yet
  const left = p.left - s.left;
  const right = s.right - p.right;
  if (!Number.isFinite(left) || !Number.isFinite(right)) return true;
  // A BOARD IN MACHINA AND ARBOR, where the menus lie OVER it (Fable, Dec 5, 3:47 am): both stand where they do not meet, the Front from the Board's left edge and the Back from its right. Flux stays one at a time
  if (stage.classList?.contains('desk-frame-stage--board') && stage.hasAttribute('data-menus-inward') && document.documentElement.getAttribute('data-theme') !== 'flux') {
    return p.width >= measuredWidth('.desk-frame-sliver-anchor--board', 280) + measuredWidth('.wz-tutor-panel', 460);
  }
  return left >= DRAWER_MIN && right >= DRAWER_MIN;
}

// each drawer registers its own close path, so the exclusion handoff animates with exactly the slide it uses when closed on its own [menusDrawers §7]
const closers = new Map<DrawerId, () => void>();

export function registerDrawer(id: DrawerId, close: () => void): () => void {
  closers.set(id, close);
  return () => { if (closers.get(id) === close) closers.delete(id); };
}

// THE WAY IN FROM OUTSIDE (Nomad S2, Dec 1): a drawer also registers how to OPEN itself, so a door, Ctrl+[ / Ctrl+] or a right-click on the ground opens the Front menu ('tools') or the
// Back menu ('tutor') the way her own press on its grip does. openDrawerNow is false when that drawer is not mounted on this surface (nothing happens, nothing is faked).
const openers = new Map<DrawerId, () => void>();
export function registerOpener(id: DrawerId, open: () => void): () => void {
  openers.set(id, open);
  return () => { if (openers.get(id) === open) openers.delete(id); };
}
export function openDrawerNow(id: DrawerId): boolean {
  const open = openers.get(id);
  if (!open) return false;
  open();
  return true;
}

// ONE WAY TO OPEN A SIDE MENU AT A TAB (Fable, Dec 25, 1:58 am: "one function that opens a side menu at a named tab"). A tab is asked for by the word she reads on it, whichever side it stands on. Each menu says
// how it opens at one (Sliver.tsx, Tutor.tsx). False when this surface has no such tab: nothing opens, nothing is faked. page-edge-dec25.mjs E9
export type MenuTab = 'text' | 'names' | 'ink' | 'figures' | 'sections' | 'plan' | 'notes' | 'feedback' | 'export';
const TAB_OF: Record<MenuTab, { side: 'tools' | 'tutor'; id: string }> = {
  text: { side: 'tools', id: 'text' }, names: { side: 'tools', id: 'names' }, ink: { side: 'tools', id: 'ink' }, figures: { side: 'tools', id: 'figures' }, sections: { side: 'tools', id: 'parts' },
  plan: { side: 'tutor', id: 'plan' }, notes: { side: 'tutor', id: 'links' }, feedback: { side: 'tutor', id: 'tutor' }, export: { side: 'tutor', id: 'export' },
};
const tabOpeners = new Map<DrawerId, (id: string) => boolean>();
export function registerTabOpener(id: 'tools' | 'tutor', open: (tab: string) => boolean): () => void {
  tabOpeners.set(id, open);
  return () => { if (tabOpeners.get(id) === open) tabOpeners.delete(id); };
}
export function openMenuAt(tab: MenuTab): boolean {
  const at = TAB_OF[tab];
  return tabOpeners.get(at.side)?.(at.id) ?? false;
}
if (typeof window !== 'undefined') (window as unknown as { wrizoOpenMenuAt?: unknown }).wrizoOpenMenuAt = openMenuAt;   // for the checks, as theme.ts's wrizoTheme

// #133 - on a small screen the page takes most of the width, so one side panel stands at a time: a rail pop-out, the Front menu or the Back menu. The prose Page and, below, a script; the board keeps its own sizing [menusDrawers §11]
// A SCRIPT TOO SINCE ITS SHEET GIVES THE RIGHT MENU ITS ROOM (Fable, Dec 25, 11:09 am: "one menu at a time stands on a laptop"), with the redesign on: the sheet gives one side (store/scriptYield.ts)
// FUGUE (Dec 31): its two menus float in the empty room, one on each side of her Page, and never meet: both may stand on a laptop too. On a Board they stand where every look's do
const apart = (): boolean => document.documentElement.getAttribute('data-theme') === 'volant' && !menusStage()?.classList.contains('desk-frame-stage--board');
const onePanel = (): boolean => {
  if (typeof window === 'undefined' || !onePanelAt(window.innerWidth)) return false;
  if (window.innerWidth < NARROW_W) return true;   // under NARROW_W one menu at a time on every surface
  if (apart()) return false;
  const stage = menusStage()?.classList;
  return !!stage && (stage.contains('desk-frame-stage--prose') || (stage.contains('desk-frame-stage--screenplay') && !!reorgFor(document.documentElement.getAttribute('data-theme'))));
};
function closeOthers(keep: DrawerId): DrawerId | null {
  let closed: DrawerId | null = null;
  for (const other of [...stands]) {
    if (other === keep) continue;
    stands.delete(other); closers.get(other)?.(); closed = other;
  }
  return closed;
}
// a window made narrow with two open keeps the latest
if (typeof window !== 'undefined') {
  window.addEventListener('resize', () => {
    if (stands.size > 1 && onePanel()) { closeOthers(openDrawer && stands.has(openDrawer) ? openDrawer : [...stands][stands.size - 1]); notify(); }
  });
}

/**
 * Announce that `id` is opening. If the other drawer stands and the band
 * cannot hold both, the other is closed through its own path. Returns the
 * drawer that yielded, or null when both may stand.
 */
export function requestOpen(id: DrawerId): DrawerId | null {
  // the rival yields only where the page and both hands do not fit; the guard's text is exact: one-drawer.mjs's mutants anchor on it [menusDrawers §8]
  let yielded: DrawerId | null = onePanel() ? closeOthers(id) : null;
  if (id === 'tools' || id === 'tutor') {
    const rival: DrawerId = id === 'tools' ? 'tutor' : 'tools';
    if (stands.has(rival) && !canHoldBoth()) { stands.delete(rival); closers.get(rival)?.(); yielded = rival; }
  }
  // the far-left cascade against the Tools drawer: the width-measured law, exactly as before
  let mustClose: DrawerId | null = null;
  if (id !== 'tutor') {
    const other: DrawerId = id === 'cascade' ? 'tools' : 'cascade';
    // `stands`, not `openDrawer`: openDrawer is only the MOST RECENT opener, so after cascade -> Tutor -> Tools it reads 'tutor' and the width law would never see the cascade still standing.
    // THE FRONT MENU AND THE RAIL'S POP-OUT CLOSE EACH OTHER (Nick, Nov 30; nov30-review-plan.md section 3), with the redesign on, however wide the window; with it off, only where both cannot stand
    const pair = typeof document !== 'undefined' && reorgFor(document.documentElement?.getAttribute('data-theme'));
    mustClose = stands.has(other) && !canCoexist() ? other : null;
    if (pair && stands.has(other)) mustClose = other;
    if (mustClose) { stands.delete(mustClose); closers.get(mustClose)?.(); }
  }
  stands.add(id);
  openDrawer = id;
  notify();
  return yielded ?? mustClose;
}

export function noteClosed(id: DrawerId): void {
  const had = stands.has(id);
  stands.delete(id);
  if (openDrawer === id) { openDrawer = null; notify(); }
  else if (had) notify();   // a hand that stood and closed is news to useStandingHands, even when it was not the latest opener [menusDrawers §9]
}

/** PAGE-SIZE (spec point 3) - the zoom TUCKS the page's two hands: each closes through its OWN registered path (the same slide it uses when
 *  closed by hand), and each path notes its own close back here. A hand already shut is asked nothing. The grips stay; the writer may reopen. */
export function tuckDrawers(): void {
  for (const id of ['tools', 'tutor'] as const) {
    if (stands.has(id)) closers.get(id)?.();
  }
}

// #145: a box opened in the lane beside the page takes that lane: a menu standing there is closed through its own path
export function closeDrawer(id: 'tools' | 'tutor'): void {
  if (stands.has(id)) closers.get(id)?.();
}

function subscribe(l: () => void): () => void {
  listeners.add(l);
  return () => { listeners.delete(l); };
}

// which of the page's two hands stand open (the board narrows beside them); a string snapshot so the store's identity is stable between changes [menusDrawers §10]
// #144: how much longer a closing menu can still be seen: what is left of its panel's own fade. The fade's length changes with the chrome's state, so it is read
// from the running transition, never assumed
export function fadeLeftMs(selector: string): number {
  const el = typeof document !== 'undefined' ? liveQuery(selector) : null;
  let left = 0;
  for (const a of el?.getAnimations?.() ?? []) {
    if ((a as unknown as { transitionProperty?: string }).transitionProperty !== 'opacity') continue;
    left = Math.max(left, Number(a.effect?.getComputedTiming().endTime ?? 0) - Number(a.currentTime ?? 0));
  }
  return Math.min(2000, left);
}

const getHands = (): string => (stands.has('tools') ? 'T' : '') + (stands.has('tutor') ? 'U' : '');
export function useStandingHands(): { tools: boolean; tutor: boolean } {
  const h = useSyncExternalStore(subscribe, getHands);
  return { tools: h.includes('T'), tutor: h.includes('U') };
}
