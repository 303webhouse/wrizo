// THE FIGURES TAB (INK, Dec 23; Fable's figures-build-brief-dec23.md, tip 1b; the Wrizors' set 3, pictures 01 and 12): the Front menu's middle place on a Paper, a Work and an Article. Every figure of the piece in order, each a row: a small drawing of its kind, its number
// and caption, and its page; a press goes there. The list is read from the words through the engine (store/figureRows.ts, store/figures.ts): COUNTED when the tab opens, when she moves to another Section and two seconds after she stops, never on a key and never while the menu is
// shut. The three buttons that make a figure (Table, Chart, Picture) are tips 2 to 4 and are not drawn until they act.
import { memo, useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { rangeFromPlainOffsets, setCaretOffset } from '../store/caretOffset';
import { useDeskLexicon } from '../store/deskLexicon';
import { figureRows, type FigureRow } from '../store/figureRows';
import { editorPlainText } from '../store/lineRows';
import { getPageBreaks, pageAt } from '../store/pageBreaks';
import { flushNow, getJournalEntry } from '../store/persistence';
import { routeForEntry } from '../store/routeForEntry';
import { movingToSection } from './menuCarry';
import { partsOfDoc } from './partsSeam';

const holdFocus = (e: MouseEvent) => e.preventDefault();
const AFTER_MS = 2000;
const LOOK_FRAMES = 90;

/** The drawing at a row's head: a table's rows, a chart's bars, a pie, a line, dots, a picture's frame. Plain shapes in the menu's own ink; the figure itself is drawn on the page. */
function Thumb({ row }: { row: FigureRow }) {
  const p = { viewBox: '0 0 40 28', width: 40, height: 28, 'aria-hidden': true as const, fill: 'none', stroke: 'currentColor', strokeWidth: 1.3 };
  if (row.kind === 'table') return <svg {...p}><path d="M3 4h34v20H3zM3 10h34M3 16h34M14 4v20M25 4v20" /></svg>;
  if (row.kind === 'picture') return <svg {...p}><path d="M3 4h34v20H3z" /><path d="M3 20l9-8 7 6 5-4 13 9" /><circle cx="28" cy="10" r="2" /></svg>;
  if (row.chart === 'pie') return <svg {...p}><circle cx="20" cy="14" r="10" /><path d="M20 14V4M20 14l8.5 5" /></svg>;
  if (row.chart === 'line') return <svg {...p}><path d="M3 4v20h34M6 20l9-8 7 4 12-11" /></svg>;
  if (row.chart === 'dots') return <svg {...p}><path d="M3 4v20h34" /><circle cx="12" cy="17" r="1.6" /><circle cx="20" cy="10" r="1.6" /><circle cx="29" cy="15" r="1.6" /></svg>;
  return <svg {...p}><path d="M3 24h34M8 24V14M16 24V8M24 24V12M32 24V6" /></svg>;
}

export const FiguresTab = memo(function FiguresTab({ entryId, open }: { entryId: string; open: boolean }) {
  const { t } = useDeskLexicon();
  const navigate = useNavigate();
  const [counted, setCounted] = useState<{ rows: FigureRow[]; ms: number; n: number } | null>(null);
  const times = useRef(0);
  const count = useCallback(() => {
    const from = performance.now();
    const sections = sectionsOf(entryId);
    const rows = figureRows(sections, pageInDoc(entryId));
    times.current += 1;
    setCounted({ rows, ms: Math.round((performance.now() - from) * 10) / 10, n: times.current });
  }, [entryId]);
  useEffect(() => {
    if (!open) return undefined;
    count();
    let timer = 0;
    const later = () => { window.clearTimeout(timer); timer = window.setTimeout(count, AFTER_MS); };
    document.addEventListener('input', later, true);
    document.addEventListener('keydown', later, true);
    return () => { window.clearTimeout(timer); document.removeEventListener('input', later, true); document.removeEventListener('keydown', later, true); };
  }, [open, count]);

  // a press: this Section's words are looked at again (the place is the one on the screen), then the caret goes there; another Section is gone to, as Names does
  const go = (row: FigureRow) => {
    const sections = sectionsOf(entryId);
    const fresh = figureRows(sections).find((r) => r.label === row.label && r.section === row.section);
    if (!fresh) return;
    if (fresh.section === entryId) { const editor = document.querySelector<HTMLElement>('.forward-only-editor'); if (editor) land(editor, fresh); return; }
    const to = getJournalEntry(fresh.section);
    if (!to) return;
    const before = sections.find((s) => s.id === fresh.section)?.text.slice(0, fresh.end) ?? '';
    flushNow();
    movingToSection(to.id);   // her own move between Sections: the menu stays open on Figures (./menuCarry.ts)
    navigate(routeForEntry(to));
    landWhenShown(fresh, before);
  };

  if (!counted) return <div className="wz-figs" data-figures="" data-counts={0} />;
  const { rows } = counted;
  return (
    <div className="wz-figs" data-figures="" data-counts={counted.n} data-ms={counted.ms}>
      {rows.length === 0
        ? <p className="wz-figs-empty" data-figures-empty="">{t('figuresNone')}</p>
        : (<>
          <div className="wz-figs-head"><span className="wz-figs-title" data-figures-title="">{t('figuresHead')} <span data-figures-count="">{rows.length}</span></span></div>
          <ul className="wz-figs-list">
            {rows.map((r) => (
              <li key={`${r.section}:${r.start}`} className="wz-fig-row" data-figure-row={r.label} data-figure-kind={r.kind}>
                <button type="button" className="wz-fig" data-figure-go="" onMouseDown={holdFocus} onClick={() => go(r)}>
                  <span className="wz-fig-thumb" aria-hidden="true"><Thumb row={r} /></span>
                  <span className="wz-fig-words"><span className="wz-fig-label" data-figure-label="">{r.label}</span><span className="wz-fig-caption" data-figure-caption="">{r.caption}</span></span>
                  {r.page !== null && <span className="wz-fig-page" data-figure-page={r.page}>{t('reorgScenePage').replace('{n}', String(r.page))}</span>}
                </button>
              </li>
            ))}
          </ul>
        </>)}
    </div>
  );
});

// The helpers stand at the foot (function declarations are hoisted): the hooks-order scanner on a Windows checkout reads a `return` above a component as an early return.
/** The piece's Sections as her Page has them, each with its words: the open Section's are the screen's (the Page saves on its own clock). A figure's lines are the words, so no footnote line is cut here: the footnotes stand after the figures. */
function sectionsOf(entryId: string): { id: string; text: string }[] {
  const entry = getJournalEntry(entryId);
  if (!entry) return [];
  const editor = document.querySelector<HTMLElement>('.forward-only-editor');
  const shown = editor ? editorPlainText(editor) : '';
  return partsOfDoc(entry).parts.filter((p) => p.kind === 'text').map((p) => ({ id: p.id, text: (p.id === entryId && shown) || (getJournalEntry(p.id)?.text ?? '') }));
}

/** The page a place stands on, as the page list has it for the open Section (the Doc's page: the Sections above count first); a place in another Section has none until that Section is open. */
function pageInDoc(entryId: string): (section: string, at: number) => number | null {
  return (section, at) => {
    const st = getPageBreaks();
    if (st.version === 0 || st.id !== entryId || section !== entryId) return null;
    return st.before + pageAt(st.breaks, at);
  };
}

/** The figure's lines on the screen: her caret just before them (never selecting, so typing can't replace them), brought into view and lit in Search's own mark for a moment. */
function land(editor: HTMLElement, row: FigureRow): void {
  editor.focus({ preventScroll: true });
  setCaretOffset(editor, row.start, { preventScroll: true });
  const range = rangeFromPlainOffsets(editor, row.start, Math.min(row.end, row.start + 1));
  if (!range) return;
  range.startContainer.parentElement?.scrollIntoView({ block: 'center' });
  const lit = (CSS as unknown as { highlights?: Map<string, unknown> }).highlights, Lit = (window as unknown as { Highlight?: new (r: Range) => unknown }).Highlight;
  if (!lit || !Lit) return;
  const CUR = 'wz-search-cur', mine = new Lit(range), was = lit.get(CUR);
  lit.set(CUR, mine);
  window.setTimeout(() => { if (lit.get(CUR) !== mine) return; if (was) lit.set(CUR, was); else lit.delete(CUR); }, 2200);
}

/** A figure in another Section: once that Section is the one on the screen (its words up to the figure), and its own mount has settled her caret. */
function landWhenShown(row: FigureRow, before: string): void {
  let frames = 0;
  const look = () => {
    const editor = document.querySelector<HTMLElement>('.forward-only-editor');
    if (!editor || !window.location.hash.includes(row.section) || !editorPlainText(editor).startsWith(before)) { if (++frames < LOOK_FRAMES) requestAnimationFrame(look); return; }
    requestAnimationFrame(() => requestAnimationFrame(() => land(editor, row)));
  };
  requestAnimationFrame(look);
}
