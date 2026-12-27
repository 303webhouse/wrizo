// THE WINDOW AS THE SKY SEES IT (sky/map.ts, Ground): measured when the land is laid and she is not writing, never while she types. The stars keep the places they were given while no menu stood open: a menu that moves her Page moves no star; the ones her
// words would then lie on are only put out until it goes (NewSky.tsx).
import { lie, nightPic } from '../dunes';
import type { Box, Ground } from './map';

export const SIGNS = '.wz-strip-item, .reorg-top button, .reorg-top [data-top-name], .wz-sliver-grip, .wz-tutor-grip, .wz-edge, .desk-frame-instrument, .wz-tagview-head > *, .nomad-one-sign';
const MENUS = ".wz-sliver-panel[data-open='true'], .wz-tutor-panel[data-open='true'], .wz-cascade-panel[data-visible='true']";
const boxOf = (r: DOMRect): Box => ({ l: r.left, t: r.top, r: r.right, b: r.bottom });

/** Her column of words: a script's sheet, or the Page less the margin the sky pales into (dunes.ts, keeper). */
export function wordsBox(): Box | null {
  const r = document.querySelector('.mode-page, .desk-frame-stage--screenplay .mode-pagecol')?.getBoundingClientRect(); if (!r || r.width < 200) return null;
  const m = r.width * 0.05; return { l: r.left + m, t: r.top - 20, r: r.right - m, b: window.innerHeight };
}
export const menusOpen = (): boolean => [...document.querySelectorAll(MENUS)].some((e) => { const r = e.getBoundingClientRect(); return r.width > 40 && r.right > 0 && r.left < window.innerWidth; });
export function measure(): Ground {
  const w = window.innerWidth, h = window.innerHeight, p = nightPic(w), l = lie(p, w, h, 'foot'), signs: Box[] = [];
  for (const e of document.querySelectorAll(SIGNS)) { const r = e.getBoundingClientRect(); if (r.width > 2 && r.height > 2 && r.width < 700) signs.push(boxOf(r)); }
  return { w, h, low: l.y + p.top * l.k - 6, page: wordsBox(), signs, signed: !!document.querySelector('.nomad-one-sign')?.getClientRects().length };
}
