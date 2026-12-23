// HER MARKS, THE SMALL BAR (INK, Dec 23; Marks tip 1, brief section 1: "the small bar over selected words"). Stands over a selection inside the Page's editor and goes when the selection does; B I U are the Page's own format door (PageEditor's applyRailFormat, Draft only) and
// the three colours mark the words. It reads only the selection (the `selectionchange` listener does nothing at all unless words are selected), never takes focus (mousedown is kept), and is a portal with position:fixed, so the page's rect is the same with it open and shut.
// ON A SINGLE WORD it stands too (the brief: "a single selected word keeps the browser's menu, where her spelling corrections live, and the small bar marks it"); the right-click menu is tip 3.
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon } from '../store/deskLexicon';
import { askMarks } from '../store/markEvents';

const H = 36, GAP = 8;
type FormatAction = 'bold' | 'italic' | 'underline';

export function MarksBar({ entryId, onFormat }: { entryId: string; onFormat?: (a: FormatAction) => void }) {
  const { t } = useDeskLexicon();
  const [at, setAt] = useState<{ left: number; top: number; w: number } | null>(null);
  useEffect(() => {
    const place = () => {
      const sel = document.getSelection();
      let next: { left: number; top: number; w: number } | null = null;
      if (sel && !sel.isCollapsed && sel.rangeCount) {
        const range = sel.getRangeAt(0);
        const host = (range.commonAncestorContainer instanceof Element ? range.commonAncestorContainer : range.commonAncestorContainer.parentElement)?.closest('.forward-only-editor');
        const box = host ? range.getBoundingClientRect() : null;
        if (box && box.width > 0) {
          const w = onFormat ? 7 * 34 + 10 : 4 * 34 + 8;
          const above = box.top - H - GAP;
          next = { w, left: Math.round(Math.max(8, Math.min(window.innerWidth - w - 8, box.left + box.width / 2 - w / 2))), top: Math.round(above >= 8 ? above : box.bottom + GAP) };
        }
      }
      setAt((was) => (was?.left === next?.left && was?.top === next?.top && was?.w === next?.w ? was : next));
    };
    document.addEventListener('selectionchange', place);
    window.addEventListener('resize', place);
    document.addEventListener('scroll', place, true);
    return () => { document.removeEventListener('selectionchange', place); window.removeEventListener('resize', place); document.removeEventListener('scroll', place, true); };
  }, [entryId, onFormat]);
  if (!at || typeof document === 'undefined') return null;
  const paint = (c: 1 | 2 | 3) => askMarks(entryId, { op: 'paint', c });
  return createPortal(
    <div className="wz-marksbar" data-marks-bar="" role="toolbar" style={{ left: at.left, top: at.top }} onMouseDown={(e) => e.preventDefault()}>
      {onFormat && (<>
        <button type="button" data-format="bold" aria-label={t('stylingBold')} title={t('stylingBold')} onClick={() => onFormat('bold')}><b>B</b></button>
        <button type="button" data-format="italic" aria-label={t('stylingItalic')} title={t('stylingItalic')} onClick={() => onFormat('italic')}><i>I</i></button>
        <button type="button" data-format="underline" aria-label={t('stylingUnderline')} title={t('stylingUnderline')} onClick={() => onFormat('underline')}><u>U</u></button>
        <span className="wz-marksbar-rule" aria-hidden="true" />
      </>)}
      {([[1, 'marksBlue'], [2, 'marksRose'], [3, 'marksStone']] as const).map(([c, term]) => (
        <button key={c} type="button" className={`wz-marks-${c}`} data-mark-colour={c} aria-label={t(term)} title={t(term)} onClick={() => paint(c)}><span className="wz-marks-swatch" aria-hidden="true" /></button>
      ))}
      <button type="button" data-mark-comment="" aria-label={t('marksComment')} title={t('marksComment')} onClick={() => askMarks(entryId, { op: 'comment' })}>
        <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.3"><path d="M2.5 3h11v7.5H7L4 13v-2.5H2.5z" /></svg>
      </button>
    </div>,
    document.body,
  );
}
