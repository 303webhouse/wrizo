// SEARCH'S LIGHT ON HER PAGE, BY THE PAGE'S LOOK (MOBILE-B; Fable, Dec 24, 12:04 am). A ::highlight() rule that reads var() is worked out again for every element the first key redraws (17 each on Machina,
// keyflip-live), so each theme and page tone has a pair of NAMES of its own, each rule bare with plain colours (styles/23-reorg-top.css, 24-reorg-flux.css, 25-reorg-arbor-back.css, where each theme's colours are
// declared). Which pair is worn is asked of <html> here, and followed while something is lit. A paint layer: nothing is written into her words and no letter's box changes.

type Registry = { set(name: string, lit: unknown): void; delete(name: string): boolean };
type Ctor = new (...ranges: Range[]) => unknown;
const registry = (): { reg: Registry; Lit: Ctor } | null => {
  const reg = (globalThis as { CSS?: { highlights?: Registry } }).CSS?.highlights;
  const Lit = (globalThis as { Highlight?: Ctor }).Highlight;
  return reg && Lit ? { reg, Lit } : null;
};
export const canLight = (): boolean => registry() !== null;

// 'none': a theme that declares no colours for the search; its names have no rule, so nothing is painted (as before, when the colours were unset)
const LOOKS = ['brass', 'bronze', 'glow', 'deep', 'olive', 'honey', 'none'] as const;
type Look = (typeof LOOKS)[number];
function lookOf(root: HTMLElement): Look {
  const theme = root.getAttribute('data-theme'), page = root.getAttribute('data-page');
  if (theme === 'machina' || (theme === 'nomad' && root.hasAttribute('data-nomad'))) return page === 'light' ? 'bronze' : 'brass';
  if (theme === 'flux' && root.hasAttribute('data-flux3')) return page === 'light' ? 'deep' : 'glow';
  if (theme === 'plateau' && root.hasAttribute('data-arbor2')) return page === 'dark' ? 'honey' : 'olive';
  return 'none';
}

/** what Search has found (null: nothing is being searched), and a place she pressed, lit as the one she is on for a moment */
let found: { all: Range[]; cur: Range | null } | null = null;
let pressed: { range: Range; timer: number } | null = null;
let watch: MutationObserver | null = null;

function paint(): void {
  const r = registry();
  if (!r) return;
  for (const look of LOOKS) { r.reg.delete(`wz-search-${look}`); r.reg.delete(`wz-search-cur-${look}`); }
  if (found || pressed) {
    const look = lookOf(document.documentElement);
    if (found) r.reg.set(`wz-search-${look}`, new r.Lit(...found.all));
    const cur = pressed?.range ?? found?.cur;
    if (cur) r.reg.set(`wz-search-cur-${look}`, new r.Lit(cur));
    // her theme or her page's tone may change while something is lit
    if (!watch) { watch = new MutationObserver(paint); watch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-page', 'data-arbor2', 'data-flux3', 'data-nomad'] }); }
  } else { watch?.disconnect(); watch = null; }
}
const drop = (): void => { if (pressed) window.clearTimeout(pressed.timer); pressed = null; };

/** Every find, and the one she is on. Search's own drawing takes the place of anything pressed before it. */
export function lightSearch(all: Range[], cur: Range | null): void { drop(); found = { all, cur }; paint(); }
export function unlightSearch(): void { drop(); found = null; paint(); }

/** One place she pressed (a note, a name, a figure), lit in Search's own mark for the find she is on; what Search had lit comes back after. */
export function lightPressed(range: Range, ms = 2200): void {
  drop();
  pressed = { range, timer: window.setTimeout(() => { pressed = null; paint(); }, ms) };
  paint();
}
