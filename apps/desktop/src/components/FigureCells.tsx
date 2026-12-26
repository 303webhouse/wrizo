// A CELL TYPED IN WHERE IT STANDS (INK, Dec 23; Fable's figures-build-brief-dec23.md, tip 3; the Wrizors' set 3, picture 06). A press on a cell of a table on the page opens ONE box over that cell, the size of the cell, in the page's own face; what she types goes into
// the table's words as she types it (store/figureTable.ts, through the page's own door, one coalesced step of Undo). The box is a fixed layer on the document, put by the cell's own screen rect (a transformed or scrolled parent cannot throw it). Tab goes to the next box, Enter to the next row (at the end, a new row is made), Shift+Tab back, Escape shuts it. A spreadsheet pasted in
// (tabs and line breaks) fills from this cell on. The box is laid OVER the page and moves nothing: the page's own rect is the same with it open (Page Is Primary).
import { createPortal } from 'react-dom';
import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState, type ClipboardEvent, type KeyboardEvent, type RefObject } from 'react';
import { setCell, useCell } from '../store/figureCell';
import { editFigures } from '../store/figureEdit';
import { keepCaret } from '../store/figurePicture';
import { tableCell, tablePaste, tableRows } from '../store/figureTable';
import { readFigures, type Figure } from '../store/figures';
import { editorPlainText } from '../store/lineRows';

const tableOf = (text: string, nth: number): Figure | null => readFigures(text).filter((f) => f.kind === 'table')[nth] ?? null;

/** The cell's box on the screen, from the drawing the page made of the table. */
function cellBox(editor: HTMLElement, nth: number, r: number, c: number): DOMRect | null {
  const head = editor.querySelectorAll('.md-fig-head.md-fig-table')[nth];
  const tr = head?.querySelectorAll('.md-fig-tr')[r + 1];
  const td = tr?.querySelectorAll(':scope > .md-fig-td')[c];
  return td ? td.getBoundingClientRect() : null;
}

/** The page's ground, for the box laid over a cell: the first ground that is not clear, going up from the editor. */
function groundOf(el: HTMLElement): string {
  for (let n: HTMLElement | null = el; n; n = n.parentElement) { const b = getComputedStyle(n).backgroundColor; if (b && b !== 'transparent' && !/rgba\(0, 0, 0, 0\)/.test(b)) return b; }
  return 'Canvas';
}

export const FigureCells = memo(function FigureCells({ editorRef }: { editorRef: RefObject<HTMLElement | null> }) {
  const cell = useCell();
  const box = useRef<HTMLInputElement>(null);
  const [at, setAt] = useState<{ left: number; top: number; width: number; height: number; ground: string; ink: string; font: string; size: number } | null>(null);
  const [value, setValue] = useState('');
  const cellKey = cell && cell.editing ? `${cell.nth}:${cell.r}:${cell.c}` : '';
  const live = useRef(cell);
  live.current = cell;
  // Enter goes to the next row at the column she began the run at (as a spreadsheet does): the column of the last cell she came to by a press or by Enter, not by Tab
  const runStart = useRef(0), viaTab = useRef(false);

  // where the cell is on the screen now, and again whenever the page draws the table again (each key of hers does)
  const place = useCallback(() => {
    const cur = live.current, editor = editorRef.current;
    if (!cur || !cur.editing || !editor) { setAt(null); return; }
    const rect = cellBox(editor, cur.nth, cur.r, cur.c);
    if (!rect) { setAt(null); return; }
    const cs = getComputedStyle(editor);
    setAt((p) => {
      // the page may be drawn enlarged (a zoom, or a scale), and this box stands on the window: its words are written at the size the cell's are seen at
      const near = editor as HTMLElement & { currentCSSZoom?: number }, zoom = near.currentCSSZoom || 1, scale = near.offsetWidth > 0 ? near.getBoundingClientRect().width / (near.offsetWidth * zoom) : 1;
      const n = { left: Math.round(rect.left), top: Math.round(rect.top), width: Math.round(rect.width), height: Math.round(rect.height), ground: groundOf(editor), ink: cs.color, font: cs.font, size: Math.round(parseFloat(cs.fontSize) * zoom * (scale > 0.2 && scale < 5 ? scale : 1) * 10) / 10 };
      return p && p.left === n.left && p.top === n.top && p.width === n.width && p.height === n.height && p.ground === n.ground && p.ink === n.ink && p.font === n.font && p.size === n.size ? p : n;
    });
  }, [editorRef]);
  useLayoutEffect(() => {
    place();
    const editor = editorRef.current;
    if (!cellKey || !editor) return undefined;
    let frame = 0;
    const later = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(place); };
    const mo = new MutationObserver(later);
    mo.observe(editor, { childList: true, subtree: true });
    // the room can turn while she is in a cell (Nomad's sky does it by itself): the box takes the page's new ground, or her words are light on white (NOMAD's walk, Dec 24)
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-page', 'data-theme', 'data-nomad-room', 'data-arbor2-room', 'data-machina2-room'] });
    window.addEventListener('resize', later);
    window.addEventListener('scroll', later, true);   // the page's own scroller, or any other
    return () => { cancelAnimationFrame(frame); mo.disconnect(); window.removeEventListener('resize', later); window.removeEventListener('scroll', later, true); };
  }, [cellKey, place, editorRef]);

  // the cell's words when she comes to it; the box takes the focus. AT ONCE where the box already stands (Tab and Enter walk it from cell to cell): a letter typed in a gap went into the old cell's words, and the late
  // select() threw it away with them (walk 5, Dec 26: "Crates" was kept as "ates")
  useLayoutEffect(() => {
    if (!cellKey || !editorRef.current) return;
    const cur = live.current as NonNullable<typeof cell>;
    if (!viaTab.current) runStart.current = Math.max(0, cur.c);
    viaTab.current = false;
    const f = tableOf(editorPlainText(editorRef.current), cur.nth);
    const words = f ? (cur.r === -1 ? f.header?.[cur.c] : (f.rows as string[][] | undefined)?.[cur.r]?.[cur.c]) ?? '' : '';
    setValue(words);
    const stands = box.current;
    if (stands) { stands.value = words; stands.focus({ preventScroll: true }); stands.select(); return undefined; }
    const t = window.setTimeout(() => { box.current?.focus({ preventScroll: true }); box.current?.select(); }, 0);
    return () => window.clearTimeout(t);
  }, [cellKey, editorRef]);

  const change = (make: (text: string, start: number) => string | null, kind: 'char' | 'atomic') => editFigures((text, caret) => {
    const f = tableOf(text, live.current?.nth ?? -1);
    const next = f ? make(text, f.start) : null;
    return next === null ? null : { text: next, caret: keepCaret(text, next, caret) };
  }, kind);

  const type = (v: string) => {
    setValue(v);
    const cur = live.current;
    if (cur) change((text, start) => tableCell(text, start, cur.r, cur.c, v), 'char');
  };
  const dims = (): { rows: number; cols: number } | null => {
    const editor = editorRef.current, cur = live.current;
    const f = editor && cur ? tableOf(editorPlainText(editor), cur.nth) : null;
    return f ? { rows: (f.rows ?? []).length, cols: (f.header ?? []).length } : null;
  };
  const go = (r: number, c: number) => { const cur = live.current; if (cur) setCell({ nth: cur.nth, r, c, editing: true }); };
  const key = (e: KeyboardEvent<HTMLInputElement>) => {
    const cur = live.current, d = dims();
    if (!cur || !d) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setCell({ ...cur, editing: false }); editorRef.current?.focus({ preventScroll: true }); return; }
    if (e.key === 'Tab') {
      e.preventDefault();
      const next = e.shiftKey ? (cur.c > 0 ? [cur.r, cur.c - 1] : cur.r > -1 ? [cur.r - 1, d.cols - 1] : null) : (cur.c < d.cols - 1 ? [cur.r, cur.c + 1] : cur.r < d.rows - 1 ? [cur.r + 1, 0] : 'new');
      viaTab.current = true;
      if (next === 'new') { if (change((text, start) => tableRows(text, start, 'add', d.rows), 'atomic')) go(d.rows, 0); else viaTab.current = false; }
      else if (next) go(next[0], next[1]);
      else viaTab.current = false;
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      if (cur.r < d.rows - 1) go(cur.r + 1, runStart.current);
      else if (change((text, start) => tableRows(text, start, 'add', d.rows), 'atomic')) go(d.rows, runStart.current);
    }
  };
  const paste = (e: ClipboardEvent<HTMLInputElement>) => {
    const words = e.clipboardData.getData('text/plain');
    const cur = live.current;
    if (!cur || !/[\t\n\r]/.test(words.replace(/[\r\n]+$/, ''))) return;   // one cell's words are the browser's own to paste
    e.preventDefault();
    let end: { row: number; col: number } | null = null;
    const done = editFigures((text, caret) => {
      const f = tableOf(text, cur.nth);
      const r = f ? tablePaste(text, f.start, cur.r, cur.c, words) : null;
      if (!r) return null;
      end = r.end;
      return { text: r.text, caret: keepCaret(text, r.text, caret) };
    }, 'atomic');
    if (done && end) go((end as { row: number; col: number }).row, (end as { row: number; col: number }).col);
  };

  if (!cell || !cell.editing || !at) return null;
  return createPortal(
    <input data-curls="" ref={box} className="wz-fig-cell-in" data-figure-cell-in="" aria-label="Cell" value={value}
      style={{ position: 'fixed', left: at.left, top: at.top, width: at.width, height: at.height, background: at.ground, color: at.ink, font: at.font, fontSize: at.size, zIndex: 60 }}
      onChange={(e) => type(e.target.value)} onKeyDown={key} onPaste={paste}
      onBlur={() => { const cur = live.current; if (cur && cur.editing) setCell({ ...cur, editing: false }); }} />,
    document.body,
  );
});
