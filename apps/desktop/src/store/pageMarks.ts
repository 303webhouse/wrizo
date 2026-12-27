// PAGE BREAKS - THE MARKS (the Wrizors' spec draft 3, APPROVED: Nick, Nov 19). A T-square in BOTH margins on each break line: ├ left, ┤ right.
// The stem is 14 px, centred on the break line (the line box top of the next page's first line); the arm is 8 px on the break line, its tip 12 px
// from the text column (the column's edges, never the ragged line ends). 2 px stroke (Machina 1 px), on whole device pixels; they grow with the
// page like the words (the zoom's 1.6: 22 / 13 / 3, Machina 2). Drawn in a layer beside the editor (in its wrapper, never inside the editable),
// so they cannot be typed into, copied, counted or exported; aria-hidden, nothing to press; they scroll with the text and take the typewriter's
// fade (the mask is on the scroller / the zoomed column). Page 1 never has a mark; a section after the first opens with a pair [pageMarks §1]
import { cleanPoint } from './pageMeasure';
import { SEAM } from './seams';

const STEM = 14, ARM = 8, GAP = 12;
const LAYER = 'wz-pb-marks';
const ALL_UNDER = 24;   // a page with this many breaks or fewer draws every one (a handful of resolves)
const NEAR = 1.5;       // the band drawn: the view and this many views beyond it, each way

function layerFor(ed: HTMLElement): HTMLElement | null {
  const wrap = ed.parentElement;
  if (!wrap || !wrap.classList.contains('forward-only-editor-wrap')) return null;
  let L = wrap.querySelector(`:scope > .${LAYER}`) as HTMLElement | null;
  if (!L) {
    L = document.createElement('div');
    L.className = LAYER;
    L.setAttribute('aria-hidden', 'true');
    wrap.appendChild(L);
  }
  return L;
}

/** The client-px band the writer can see the page through: the editor's nearest scrolling ancestor, else the window. */
function viewBand(ed: HTMLElement): { top: number; bottom: number } {
  for (let el = ed.parentElement; el && el !== document.body; el = el.parentElement) {
    const oy = getComputedStyle(el).overflowY;
    if ((oy === 'auto' || oy === 'scroll') && el.clientHeight > 0) { const r = el.getBoundingClientRect(); return { top: r.top, bottom: r.bottom }; }
  }
  return { top: 0, bottom: window.innerHeight };
}

export function clearMarks(ed: HTMLElement | null): void {
  const L = ed?.parentElement?.querySelector(`:scope > .${LAYER}`);
  if (L) L.remove();
}

/** Draw a pair at each offset in `at` (clean offsets of the lines that open a page). Positions come from the live page's own layout. */
export function drawMarks(ed: HTMLElement, at: readonly number[]): void {
  const L = layerFor(ed);
  if (!L) return;
  const wrap = L.parentElement as HTMLElement;
  const wr = wrap.getBoundingClientRect();
  // the page's painted scale (k, times the zoom): the painted width over the LAYOUT width, both fractional (offsetWidth rounds: 462 for 462.109)
  const layoutW = parseFloat(getComputedStyle(wrap).width) || wrap.offsetWidth;
  const s = layoutW ? wr.width / layoutW : 1;
  if (!(s > 0)) return;
  const dpr = window.devicePixelRatio || 1;
  const fine = document.documentElement.getAttribute('data-theme') === 'machina';
  const D = (v: number) => Math.max(1, Math.round(v * s * dpr));   // a size in device px
  const T = D(fine ? 1 : 2), H = D(STEM), A = D(ARM), G = D(GAP);
  // the text column, in device px
  const es = getComputedStyle(ed);
  const er = ed.getBoundingClientRect();
  const colL = Math.round((er.left + (ed.clientLeft + (parseFloat(es.paddingLeft) || 0)) * s) * dpr);
  const colR = Math.round((er.left + (ed.clientLeft + ed.clientWidth - (parseFloat(es.paddingRight) || 0)) * s) * dpr);
  const toLocalX = (dev: number) => (dev / dpr - wr.left) / s;
  const toLocalY = (dev: number) => (dev / dpr - wr.top) / s;
  const len = (dev: number) => dev / dpr / s;
  // THE MARKS STAY IN THE SHEET'S SCROLLER: where its margins are folded away (an upright tablet) they stood past its edge, and her Page could be dragged sideways by 10 px
  const sc = ed.closest<HTMLElement>('.mode-scroll'), box = sc?.getBoundingClientRect();
  const minL = sc && box ? Math.round((box.left + sc.clientLeft * s) * dpr) : -Infinity, maxR = sc && box ? Math.round((box.left + (sc.clientLeft + sc.clientWidth) * s) * dpr) : Infinity;
  const R = document.createRange();
  const out: string[] = [];
  // the line top of the break at clean offset `o`, in client px (null: nothing of it is drawn)
  const yFor = (o: number): number | null => {
      // a break with a seam (Revise): its mark stands at the seam's middle
      const seam = ed.querySelector(`.${SEAM}[data-brk="${o}"]`);
      if (seam) { const z = seam.getBoundingClientRect(); return z.top + z.height / 2; }
      const pt = cleanPoint(ed, o);
      let y: number | null = null;
      // a figure's row: its own top is the line's (its words are out of sight)
      const fig = pt && (pt.node.nodeType === Node.TEXT_NODE ? pt.node.parentElement : pt.node as Element)?.closest('.wz-row');
      if (fig && fig.querySelector(':scope > .md-fig')) return fig.getBoundingClientRect().top;
      // an empty row (a blank line opening the page): its own box top is the line's top
      if (pt && pt.node.nodeType === Node.ELEMENT_NODE && (pt.node as Element).classList.contains('wz-row')) y = (pt.node as Element).getBoundingClientRect().top;
      if (pt && pt.node.nodeType === Node.TEXT_NODE) {
        const row = (pt.node as Text).parentElement?.closest('.wz-row') as HTMLElement | null;
        // the first DRAWN character from the point on (a heading's hidden marker - "## " - has no box), within its row
        const w = document.createTreeWalker(row ?? ed, NodeFilter.SHOW_TEXT);
        w.currentNode = pt.node;
        let t: Text | null = pt.node as Text, k = pt.offset, tries = 0;
        while (t && y === null && tries < 60) {
          if (k >= t.data.length) { t = w.nextNode() as Text | null; k = 0; continue; }
          tries++;
          R.setStart(t, k); R.setEnd(t, k + 1);
          k++;
          const q = Array.from(R.getClientRects()).find((r) => r.height >= 4);
          if (!q) continue;
          if (row && !row.getElementsByClassName(SEAM).length) {
            // the line's box top, in the walk's own unit: the row's top plus (its line index) x (row height / row lines), never a guess at the leading
            const rr = row.getBoundingClientRect();
            const tops = lineTops(row);
            const idx = tops.filter((v) => v < q.top - 3).length;
            y = rr.top + idx * (rr.height / Math.max(1, tops.length));
          } else {
            // Free Write's flow (no rows): the glyph box less half the leading of its own line-height
            const lh = parseFloat(getComputedStyle(t.parentElement as Element).lineHeight);
            y = q.top - (Number.isFinite(lh) ? (lh * s - q.height) / 2 : 0);
          }
        }
        if (y === null && row) y = row.getBoundingClientRect().top;   // a row with nothing drawn: its own top is its line's
      }
    return y;
  };
  // THE BREAKS IN OR NEAR THE VIEW (#114): a page of 50,000 words has hundreds, and a point resolved for each (a tree walk apiece) was 74 ms a key on every scroll rest; the marks outside the view are never seen.
  // The offsets run down the page, so their lines do too: the first and last in the band (the view and a view and a half beyond it each way) are found by search, a handful of resolves, and only those are drawn.
  // The scroll rest and the pause redraw, so the band follows the view. A short page (a few breaks) draws them all, as ever; any break that will not resolve draws them all.
  let list: readonly number[] = at;
  if (at.length > ALL_UNDER) {
    const band = viewBand(ed);
    const lo = band.top - NEAR * (band.bottom - band.top), hi = band.bottom + NEAR * (band.bottom - band.top);
    const firstFrom = (limit: number, wantAfter: boolean): number => {   // the first index whose line is at or below `limit` (wantAfter), else the last whose line is at or above it
      let l = 0, r = at.length - 1, found = -1;
      while (l <= r) {
        const m = (l + r) >> 1;
        const y = yFor(at[m]);
        if (y === null) return -2;
        if (wantAfter ? y >= limit : y <= limit) { found = m; if (wantAfter) r = m - 1; else l = m + 1; } else if (wantAfter) l = m + 1; else r = m - 1;
      }
      return found;
    };
    const i0 = firstFrom(lo, true), i1 = firstFrom(hi, false);
    list = i0 === -2 || i1 === -2 ? at : i0 >= 0 && i1 >= i0 ? at.slice(i0, i1 + 1) : [];
  }
  for (const o of list) {
    const y = yFor(o);
    if (y === null) continue;
    // each piece snapped to whole device pixels from the UNROUNDED break line, so the stem's centre stays within half a pixel of it (an odd stem -
    // 15 at 1.088 - rounded from a rounded line drifted a whole pixel)
    const Y = y * dpr;
    const stemTop = Math.round(Y - H / 2), armTop = Math.round(Y - T / 2);
    const lTip = Math.max(colL - G, minL + A), rTip = Math.min(colR + G, maxR - A);
    const piece = (x: number, top: number, w: number, h: number) =>
      `<i style="left:${toLocalX(x).toFixed(4)}px;top:${toLocalY(top).toFixed(4)}px;width:${len(w).toFixed(4)}px;height:${len(h).toFixed(4)}px"></i>`;
    out.push(`<span class="wz-pb-pair" data-at="${o}">`
      + `<span class="wz-pb-mark" data-side="left">${piece(lTip - A, stemTop, T, H)}${piece(lTip - A, armTop, A, T)}</span>`
      + `<span class="wz-pb-mark" data-side="right">${piece(rTip + A - T, stemTop, T, H)}${piece(rTip, armTop, A, T)}</span>`
      + '</span>');
  }
  const html = out.join('');
  if (drawn.get(L) !== html) { L.innerHTML = html; drawn.set(L, html); }
}
const drawn = new WeakMap<HTMLElement, string>();

// the distinct line tops of a row's text (a count, as the walk counts them)
function lineTops(row: HTMLElement): number[] {
  const R = document.createRange();
  R.selectNodeContents(row);
  const tops = Array.from(R.getClientRects()).filter((q) => q.height >= 4).map((q) => q.top).sort((a, b) => a - b);
  const out: number[] = [];
  for (const t of tops) if (!out.length || t - out[out.length - 1] > 3) out.push(t);
  return out.length ? out : [row.getBoundingClientRect().top];
}
