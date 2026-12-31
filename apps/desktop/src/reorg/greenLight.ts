// THE GREEN LIGHT ON HER PAGE (Where Did I Say That?; Fable, Dec 23): the words she pressed on a green tint, the others under a thin green line, painted over her words (the Highlight API): nothing is written or
// selected. Deep green on light paper, pale on a dark page: TWO PAIRS OF NAMES, each rule in the sheet BARE with its own plain colour (styles/62-where-said.css). A ::highlight() rule that asks the root which page it
// is on, by an attribute in front of it or by var(), is worked out again for every element the first key redraws (keyflip-live: 1,561 for 242 in Flux, 1,471 for 342 in Nomad by night; CHAT 1, L110).
type Registry = { set(name: string, lit: unknown): void; delete(name: string): boolean };
const DEEP = ['wz-said-here', 'wz-said-other'] as const, PALE = ['wz-said-here-pale', 'wz-said-other-pale'] as const;
let shown: { here: Range[]; other: Range[] } | null = null;
let watch: MutationObserver | null = null;

function paint(): void {
  const lit = (CSS as unknown as { highlights?: Registry }).highlights, Lit = (window as unknown as { Highlight?: new (...r: Range[]) => unknown }).Highlight;
  if (!lit || !Lit) return;
  for (const name of [...DEEP, ...PALE]) lit.delete(name);
  if (!shown) return;
  const [here, other] = document.documentElement.getAttribute('data-page') === 'dark' ? PALE : DEEP;
  lit.set(here, new Lit(...shown.here));
  lit.set(other, new Lit(...shown.other));
}

export function lightGreen(here: Range[], other: Range[]): void {
  shown = { here, other };
  if (!watch) { watch = new MutationObserver(paint); watch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-page'] }); }   // her page may turn dark while they are lit
  paint();
}

export function unlightGreen(): void { shown = null; watch?.disconnect(); watch = null; paint(); }

let going = 0;
/** The same light for a moment: the words she pressed in a list are shown to her on the Page, also where they stood in sight already (a highlight or a comment in Feedback; Fable, Dec 31: the press did nothing she could see). */
export function lightForAMoment(here: Range[], ms = 2200): void { if (!here.length) return; window.clearTimeout(going); lightGreen(here, []); going = window.setTimeout(unlightGreen, ms); }
