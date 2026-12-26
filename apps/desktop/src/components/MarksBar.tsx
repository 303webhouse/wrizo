// HER MARKS, THE SMALL BAR (INK, Dec 23; Marks tip 1, brief section 1: "the small bar over selected words"). Stands over a selection inside the Page's editor and goes when the selection does; B I U are the Page's own format door (PageEditor's applyRailFormat, Draft only) and
// the three colours mark the words. It reads only the selection (the `selectionchange` listener does nothing at all unless words are selected), never takes focus (mousedown is kept), and is a portal with position:fixed, so the page's rect is the same with it open and shut.
// ON A SINGLE WORD it stands too (the brief: "a single selected word keeps the browser's menu, where her spelling corrections live, and the small bar marks it"); the right-click menu is tip 3.
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon } from '../store/deskLexicon';
import { askMarks } from '../store/markEvents';
import { termFromSelection } from '../store/bookIndex';
import { Icon } from '../reorg/IndexWindow';
import { useOpenContextMenu } from '../store/contextMenu';

const H = 36, GAP = 8;
type FormatAction = 'bold' | 'italic' | 'underline';

// A FIGURE SELECTED ALONE TAKES NO BAR (Fable, Dec 24: a press on a chart selects it whole, and there are no words there to format or mark). Words with a figure among them are words: the bar stands.
const nextRow = (r: Element): Element | null => r.nextElementSibling ?? r.parentElement?.nextElementSibling?.firstElementChild ?? null;   // (a long page keeps its rows in chunks)
function figureAlone(range: Range): boolean {
  const rowOf = (n: Node) => (n instanceof Element ? n : n.parentElement)?.closest('.wz-row') ?? null;
  let row = rowOf(range.startContainer);
  const last = rowOf(range.endContainer);
  if (!row || !last || !row.hasAttribute('data-fig-on') && !row.querySelector('.md-fig')) return false;
  while (row && row !== last) { if (!row.querySelector('.md-fig')) return false; row = nextRow(row); }
  return !!row && !!row.querySelector('.md-fig');
}

export function MarksBar({ entryId, onFormat, index, marks = true, host: within = '.forward-only-editor' }: {
  entryId: string; onFormat?: (a: FormatAction) => void;
  /** ADD TO INDEX on the selected words (Fable, Dec 24), where her Project can have one */ index?: { has: (term: string) => boolean; add: (term: string) => void };
  /** false: the bar holds Add to Index alone (Publish, where nothing is marked) */ marks?: boolean; /** where her words are read */ host?: string;
}) {
  const { t } = useDeskLexicon();
  const [at, setAt] = useState<{ left: number; top: number; w: number; term: string; has: boolean } | null>(null);
  const menuUp = !!useOpenContextMenu();
  // THE HOST HANDS A NEW `onFormat` AT EVERY DRAW, and a selection draws the page: an effect that hung on it took these listeners off in the middle of each selectionchange, before their turn came, so a drag with a real pointer never showed the bar (Fable, 9:49 am: "your K2 selects by script, once, and passes"). The effect hangs on whether there is a format door, and the function is read from a ref.
  const formats = !!onFormat, format = useRef(onFormat);
  format.current = onFormat;
  const indexed = !!index, asked = useRef(index);
  asked.current = index;
  useEffect(() => {
    // IT COMES UP WHEN SHE LETS GO (Fable, 9:41 am: "while she is still dragging it comes up over the line above and gets under her pointer when she drags upward"): the pointer's release, or the last key coming up for a selection made with keys. While she drags or holds such a key, it is down.
    let holding = false;
    const place = () => {
      if (holding) return;
      const sel = document.getSelection();
      let next: { left: number; top: number; w: number; term: string; has: boolean } | null = null;
      if (sel && !sel.isCollapsed && sel.rangeCount) {
        const range = sel.getRangeAt(0);
        const host = (range.commonAncestorContainer instanceof Element ? range.commonAncestorContainer : range.commonAncestorContainer.parentElement)?.closest(within);
        const box = host && !figureAlone(range) ? range.getBoundingClientRect() : null;
        const term = host && asked.current ? termFromSelection(sel.toString()) : '';
        if (box && box.width > 0 && (marks || term)) {
          const w = !marks ? 34 + 8 : (formats ? 7 * 34 + 10 : 4 * 34 + 8) + (term ? 34 + 8 : 0);
          const above = box.top - H - GAP;
          next = { w, term, has: !!term && !!asked.current?.has(term), left: Math.round(Math.max(8, Math.min(window.innerWidth - w - 8, box.left + box.width / 2 - w / 2))), top: Math.round(above >= 8 ? above : box.bottom + GAP) };
        }
      }
      setAt((was) => (was?.left === next?.left && was?.top === next?.top && was?.w === next?.w && was?.term === next?.term && was?.has === next?.has ? was : next));
    };
    const down = (e: Event) => { const el = e.target instanceof Element ? e.target : null; if (el && !el.closest('.wz-marksbar')) { holding = true; setAt(null); } };
    const up = () => { if (!holding) return; holding = false; requestAnimationFrame(place); };
    const keyDown = (e: KeyboardEvent) => { if (e.key === 'Shift' || e.shiftKey || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a')) { holding = true; setAt(null); } };
    document.addEventListener('pointerdown', down, true);
    document.addEventListener('pointerup', up, true);
    document.addEventListener('pointercancel', up, true);
    document.addEventListener('keydown', keyDown, true);
    document.addEventListener('keyup', up, true);
    document.addEventListener('selectionchange', place);
    window.addEventListener('resize', place);
    document.addEventListener('scroll', place, true);
    return () => {
      document.removeEventListener('pointerdown', down, true); document.removeEventListener('pointerup', up, true); document.removeEventListener('pointercancel', up, true);
      document.removeEventListener('keydown', keyDown, true); document.removeEventListener('keyup', up, true);
      document.removeEventListener('selectionchange', place); window.removeEventListener('resize', place); document.removeEventListener('scroll', place, true);
    };
  }, [entryId, formats, indexed, marks, within]);
  if (menuUp || !at || typeof document === 'undefined') return null;   // the right-click says these itself while it is open (TRUST; piece G)
  const paint = (c: 1 | 2 | 3) => askMarks(entryId, { op: 'paint', c });
  return createPortal(
    <div className="wz-marksbar" data-marks-bar="" role="toolbar" style={{ left: at.left, top: at.top }} onMouseDown={(e) => e.preventDefault()}>
      {marks && formats && (<>
        <button type="button" data-format="bold" aria-label={t('stylingBold')} title={t('stylingBold')} onClick={() => format.current?.('bold')}><b>B</b></button>
        <button type="button" data-format="italic" aria-label={t('stylingItalic')} title={t('stylingItalic')} onClick={() => format.current?.('italic')}><i>I</i></button>
        <button type="button" data-format="underline" aria-label={t('stylingUnderline')} title={t('stylingUnderline')} onClick={() => format.current?.('underline')}><u>U</u></button>
        <span className="wz-marksbar-rule" aria-hidden="true" />
      </>)}
      {marks && (<>
      {([[1, 'marksBlue'], [2, 'marksRose'], [3, 'marksStone']] as const).map(([c, term]) => (
        <button key={c} type="button" className={`wz-marks-${c}`} data-mark-colour={c} aria-label={t(term)} title={t(term)} onClick={() => paint(c)}><span className="wz-marks-swatch" aria-hidden="true" /></button>
      ))}
      <button type="button" data-mark-comment="" aria-label={t('marksComment')} title={t('marksComment')} onClick={() => askMarks(entryId, { op: 'comment' })}>
        <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.3"><path d="M2.5 3h11v7.5H7L4 13v-2.5H2.5z" /></svg>
      </button>
      </>)}
      {index && at.term && (<>
        {marks && <span className="wz-marksbar-rule" aria-hidden="true" />}
        <button type="button" data-mark-index="" aria-pressed={at.has} aria-label={t(at.has ? 'idxInIndex' : 'idxAddToIndex')} title={t(at.has ? 'idxInIndex' : 'idxAddToIndex')}
          onClick={() => { if (at.has) return; index.add(at.term); setAt((was) => was && { ...was, has: true }); }}>
          <Icon of={at.has ? 'done' : 'book'} />
        </button>
      </>)}
    </div>,
    document.body,
  );
}
