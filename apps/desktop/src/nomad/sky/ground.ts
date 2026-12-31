// THE WINDOW AS THE SKY SEES IT (sky/map.ts, Ground): measured when the land is laid and she is not writing, never while she types. The stars keep the places they were given while no menu stood open: a menu that moves her Page moves no star; the ones her
// words would then lie on are only put out until it goes (NewSky.tsx).
import { lie, nightPic } from '../dunes';
import type { Box, Ground } from './map';

export const SIGNS = '.wz-strip-item, .reorg-top button, .reorg-top [data-top-name], .wz-sliver-grip, .wz-tutor-grip, .wz-edge, .desk-frame-instrument, .wz-tagview-head > *, .nomad-one-sign';
const MENUS = ".wz-sliver-panel[data-open='true'], .wz-tutor-panel[data-open='true'], .wz-cascade-panel[data-visible='true']";
const boxOf = (r: DOMRect): Box => ({ l: r.left, t: r.top, r: r.right, b: r.bottom });

const EDGE = 24;   // how near her words a star may stand
/** Her words as they lie now: the text's own column, or a script's sheet less a little. What of the sky they lie on is put out (NewSky.tsx). */
export function wordsBox(): Box | null {
  const p = document.querySelector('.mode-page, .desk-frame-stage--screenplay .mode-pagecol'), r = p?.getBoundingClientRect(); if (!p || !r || r.width < 200) return null;
  const e = p.querySelector('.forward-only-editor')?.getBoundingClientRect(), m = r.width * 0.05;
  return e && e.width > 100 ? { l: e.left - EDGE, t: r.top - 20, r: e.right + EDGE, b: window.innerHeight } : { l: r.left + m, t: r.top - 20, r: r.right - m, b: window.innerHeight };
}
/** HER COLUMN AT REST AND AT ITS WIDEST, whichever stands: the sky is laid for both, once, so that no star goes elsewhere when she changes mode (Nick, Dec 30). Draft's Page and Free Write's stand in the middle of the window; the second is the first grown by
 *  --wz-zoom (components/DeskFrame.tsx). Beside her Circle (a split) the Page has moved: it is measured by its width, in the middle, where it goes back to. */
export function columns(): { page: Box | null; far: Box | null } {
  const p = document.querySelector<HTMLElement>('.mode-page, .desk-frame-stage--screenplay .mode-pagecol'), r = p?.getBoundingClientRect(); if (!p || !r || r.width < 200) return { page: null, far: null };
  const stage = p.closest<HTMLElement>('.desk-frame-stage'), zoom = Math.max(1, parseFloat(stage ? getComputedStyle(stage).getPropertyValue('--wz-zoom') : '') || 1), grown = !!p.closest(".mode-pagecol[data-zoom='true']"), e = p.querySelector('.forward-only-editor')?.getBoundingClientRect();
  const rest = grown ? r.width / zoom : r.width, wide = rest * zoom, mid = stage?.hasAttribute('data-split') ? window.innerWidth / 2 : (r.left + r.right) / 2, t = r.top - 20, b = window.innerHeight;
  const [from, to] = e && e.width > 100 ? [(e.left - r.left) / r.width, (e.right - r.left) / r.width] : [0.05, 0.95];
  return { page: { l: mid - rest * 0.45, t, r: mid + rest * 0.45, b }, far: { l: mid - wide / 2 + from * wide, t, r: mid - wide / 2 + to * wide, b } };
}
export const menusOpen = (): boolean => [...document.querySelectorAll(MENUS)].some((e) => { const r = e.getBoundingClientRect(); return r.width > 40 && r.right > 0 && r.left < window.innerWidth; });
export function measure(): Ground {
  const w = window.innerWidth, h = window.innerHeight, p = nightPic(w), l = lie(p, w, h, 'foot'), signs: Box[] = [];
  for (const e of document.querySelectorAll(SIGNS)) { const r = e.getBoundingClientRect(); if (r.width > 2 && r.height > 2 && r.width < 700) signs.push(boxOf(r)); }
  return { w, h, low: l.y + p.top * l.k - 6, ...columns(), signs, signed: !!document.querySelector('.nomad-one-sign')?.getClientRects().length };
}
