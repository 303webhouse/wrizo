// HER COMMENTS' NUMBERS IN THE MARGIN (INK, Dec 23; Marks tip 2, Fable's brief 8:53 am section 2 and 4: "a layer of their own beside the words"). A square with the Comment's number stands in the sheet's right margin at its first line; a press opens its box. A line shows as many
// numbers as its margin holds, the last place then reads "+2" (a press on it lights those rows in the list). Never over her words (the margin is past the column), never under a menu (it stops at the sheet's own edge, which is where a menu begins).
// A portal with position:fixed: the page's rect, its rows and its words are untouched (PAGE IS PRIMARY). Where the words are is READ at her pause, at a press and on a scroll or a resize, never in a key (the 'text' cause is not listened to).
import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon } from '../store/deskLexicon';
import { askMarks } from '../store/markEvents';
import { markLight, markSubscribe, markView, type MarkCause } from '../store/markState';
import { rowsRectAt } from '../store/lineRows';
import { sizeT } from '../store/sizeAt';

const listen = (id: string) => (fn: () => void) => markSubscribe(id, (cause: MarkCause) => { if (cause !== 'text' && cause !== 'sel') fn(); });
interface Put { key: string; left: number; top: number; label: string; ids: string[]; c: number | null; n: number | null }

/** The part of the screen her line can be SEEN in: the sheet, cut by every ancestor that clips what scrolls under it, and by the window. A number whose line is outside it is not drawn (Fable, Dec 23, 5:51 pm: it stood alone in the top margin when its line had scrolled away under it). */
export function seenFrom(ed: HTMLElement, sheet: DOMRect): { top: number; bottom: number } {
  let top = Math.max(sheet.top, 0), bottom = Math.min(sheet.bottom, window.innerHeight);
  for (let p: HTMLElement | null = ed.parentElement; p && p !== document.body; p = p.parentElement) {
    const oy = getComputedStyle(p).overflowY;
    if (oy === 'visible') continue;
    const r = p.getBoundingClientRect();
    top = Math.max(top, r.top); bottom = Math.min(bottom, r.bottom);
  }
  return { top, bottom };
}

/** The sheet the editor stands on: the nearest ancestor that paints a ground and is wider than the column; where the Page has no paper (Nomad), the Page itself. (Without that the column was taken for the sheet:
 *  it left no margin, so a Comment's number was never drawn in Nomad. NOMAD, Dec 27; nomad-rooms-late-dec27.mjs L6.) */
export function sheetOf(ed: HTMLElement): DOMRect {
  const e = ed.getBoundingClientRect();
  let p: HTMLElement | null = ed.parentElement;
  while (p && p !== document.body) {
    const r = p.getBoundingClientRect();
    const bg = getComputedStyle(p).backgroundColor;
    const painted = bg && bg !== 'transparent' && !/rgba\(\s*\d+,\s*\d+,\s*\d+,\s*0\s*\)/.test(bg);
    if (painted && r.width > e.width + 24) return r;
    p = p.parentElement;
  }
  return ed.closest('.mode-page')?.getBoundingClientRect() ?? e;
}

export function MarkNumbers({ entryId }: { entryId: string }) {
  const { t } = useDeskLexicon();
  const snap = useSyncExternalStore(listen(entryId), () => markView(entryId));
  const [put, setPut] = useState<Put[]>([]);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let f = 0;
    const again = () => { cancelAnimationFrame(f); f = requestAnimationFrame(() => setTick((x) => x + 1)); };
    window.addEventListener('resize', again);
    document.addEventListener('scroll', again, true);
    return () => { cancelAnimationFrame(f); window.removeEventListener('resize', again); document.removeEventListener('scroll', again, true); };
  }, []);
  useLayoutEffect(() => {
    const ed = document.querySelector<HTMLElement>('.forward-only-editor');
    const comments = snap.rows.filter((r) => r.n !== null && r.start !== null);
    if (!ed || !snap.show || comments.length === 0) { setPut((was) => (was.length ? [] : was)); return; }
    const sheet = sheetOf(ed), e = ed.getBoundingClientRect(), seen = seenFrom(ed, sheet);
    const cs = getComputedStyle(ed);
    const wz = sizeT(window.innerWidth);   // the same t the sheet uses, from the width, with nothing read from the page (Fable, Dec 23 4:50 pm)
    const size = 17 + 7 * wz, gap = 4;
    const from = e.right - (parseFloat(cs.paddingRight) || 0) + 10, to = sheet.right - 6;
    const fit = Math.floor((to - from + gap) / (size + gap));
    const lines = new Map<number, Array<{ id: string; n: number; c: number; top: number }>>();
    for (const r of comments) {
      const box = rowsRectAt(ed, r.start as number, (r.start as number) + 1);
      if (!box || box.bottom <= seen.top || box.top >= seen.bottom) continue;
      const y = Math.round(box.top);
      const at = [...lines.keys()].find((k) => Math.abs(k - y) < 4) ?? y;
      (lines.get(at) ?? lines.set(at, []).get(at)!).push({ id: r.id, n: r.n as number, c: r.c, top: box.top + (box.height - size) / 2 });
    }
    const out: Put[] = [];
    if (fit >= 1) {
      for (const list of lines.values()) {
        const shown = list.length <= fit ? list : list.slice(0, Math.max(0, fit - 1));
        shown.forEach((m, i) => out.push({ key: m.id, left: from + i * (size + gap), top: m.top, label: String(m.n), ids: [m.id], c: m.c, n: m.n }));
        if (shown.length < list.length) {
          const rest = list.slice(shown.length);
          out.push({ key: `more-${list[0].id}`, left: from + shown.length * (size + gap), top: list[0].top, label: `+${rest.length}`, ids: rest.map((m) => m.id), c: null, n: null });
        }
      }
    }
    setPut((was) => (JSON.stringify(was) === JSON.stringify(out) ? was : out));
  }, [snap, tick]);
  if (put.length === 0 || typeof document === 'undefined') return null;
  return createPortal(
    <div className="wz-marknums" data-mark-numbers="" aria-hidden={false}>
      {put.map((p) => p.n !== null
        ? <button key={p.key} type="button" className={`wz-marknum wz-marknum-${p.c}`} data-mark-number={p.ids[0]} data-open={snap.box === p.ids[0] ? 'true' : undefined} style={{ left: p.left, top: p.top }} aria-label={`${t('marksComment')} ${p.label}`}
            onMouseDown={(e) => e.preventDefault()} onClick={() => askMarks(entryId, { op: 'box', mark: p.ids[0] })}>{p.label}</button>
        : <button key={p.key} type="button" className="wz-marknum wz-marknum-more" data-mark-more={p.ids.join(' ')} style={{ left: p.left, top: p.top }} aria-label={t('marksMoreLabel')}
            onMouseDown={(e) => e.preventDefault()} onClick={() => markLight(entryId, p.ids)}>{p.label}</button>)}
    </div>,
    document.body,
  );
}
