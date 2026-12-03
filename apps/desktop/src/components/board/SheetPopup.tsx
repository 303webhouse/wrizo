import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon, type DeskTermId } from '../../store/deskLexicon';
import { readingOrder } from '../../store/inkFrame';
import { SHEET_PX } from '../../store/inkSheet';
import type { SheetShape, Stroke, TextMark } from '../../types';
import type { InkPen } from '../InkStratum';
import { InkLayer } from '../ink/InkLayer';
import { InkTabSlot } from '../ink/InkTabSlot';
import { useInkTool } from '../ink/inkTool';
import { BoardCardPopup } from './BoardCardPopup';

// VISUAL 2.1 - A SHEET OPENED LARGE, in the place the text pop-up opens (data B1). The drawing keeps its own units (SHEET_PX) and is scaled to fit, so the ink code sees one sheet on every screen. Her
// notes under it are the card editor itself, so the same rules hold for typing there as in any card. The tools beside it are the INK tab.
export const SHEET_TERM: Record<SheetShape, DeskTermId> = { page: 'inkSheetPage', frame: 'inkSheetFrame', spread: 'inkSheetSpread' };
const AROUND = { w: 340, h: 190 };   // the tools, the strip, the notes and the air about them
const LARGEST = 1.25;

const fit = (shape: SheetShape) => Math.min(LARGEST, Math.max(0.2, Math.min((window.innerWidth - AROUND.w) / SHEET_PX[shape].w, (window.innerHeight - AROUND.h) / SHEET_PX[shape].h)));

export function SheetPopup({ shape, strokes, historyKey, onStrokes, pen, onPick, eraserArmed, onToggleEraser, notes, onNotes, onType, onClose }: {
  shape: SheetShape;
  strokes: Stroke[];
  historyKey: string;
  onStrokes: (next: Stroke[]) => void;
  pen: InkPen;
  onPick: (next: Partial<InkPen>) => void;
  eraserArmed: boolean;
  onToggleEraser: () => void;
  notes: { text: string; textMarks?: TextMark[] };
  onNotes: (text: string) => void;
  onType: () => void;
  onClose: () => void;
}) {
  const { t } = useDeskLexicon();
  const sheetRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(() => fit(shape));
  const [firstNotes] = useState(notes.text);
  // VISUAL 2.2: while a frame tool is in her hand the frames show their reading order; the numbers are never part of the drawing
  const { form } = useInkTool();
  const numbered = form === 'frame' || form === 'cut' ? readingOrder(strokes) : [];
  useEffect(() => {
    const size = () => setK(fit(shape));
    window.addEventListener('resize', size);
    return () => window.removeEventListener('resize', size);
  }, [shape]);
  // Esc closes unless something inside used it first (the INK tab's lists); Tab stays within the sheet. Listened for once: another Esc listener may redraw the Board during the same
  // key press, and a listener added then is not called for it, so this one must not be taken off and put back.
  // On the body, not the document: it is then heard before the drawer behind, which stands down once this one has used the key.
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { if (!e.defaultPrevented) { e.preventDefault(); closeRef.current(); } return; }
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const all = [...dialogRef.current.querySelectorAll<HTMLElement>('button:not(:disabled), input, [contenteditable="true"]')];
      if (!all.length) return;
      const first = all[0], last = all[all.length - 1], at = document.activeElement;
      if (e.shiftKey && (at === first || !dialogRef.current.contains(at))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (at === last || !dialogRef.current.contains(at))) { e.preventDefault(); first.focus(); }
    };
    document.body.addEventListener('keydown', onKeyDown);
    return () => document.body.removeEventListener('keydown', onKeyDown);
  }, []);

  const { w, h } = SHEET_PX[shape];
  return createPortal(
    <div className="board-popup-backdrop wz-sheet-backdrop" role="presentation">
      <div ref={dialogRef} className="wz-sheet-pop" role="dialog" aria-modal="true" aria-label={`${t('inkRowSheets')}: ${t(SHEET_TERM[shape])}`} data-sheet={shape}>
        <div className="wz-sheet-tools">
          <InkTabSlot opts={{ pen, onPick, eraserArmed, onToggleEraser, frames: true, sheet: () => sheetRef.current }} />
        </div>
        <div className="wz-sheet-main">
          <div className="board-popup-strip">
            <span className="eyebrow board-popup-eyebrow">{t(SHEET_TERM[shape])}</span>
            <button type="button" className="board-popup-close board-popup-done" aria-label={t('boardPopupClose')} title={t('boardPopupClose')} onClick={onClose}>
              <span aria-hidden="true">{'×'}</span>
            </button>
          </div>
          <div className="wz-sheet-fit" style={{ width: w * k, height: h * k }}>
            <div ref={sheetRef} className="wz-sheet-draw" data-ink-paint="layout" data-ink-whole="" style={{ width: w, height: h, transform: `scale(${k})`, '--wz-k': k } as React.CSSProperties}>
              <InkLayer permission="edit" sheetRef={sheetRef} strokes={strokes} onCommit={onStrokes} pen={pen} eraserArmed={eraserArmed} historyKey={historyKey} />
              {numbered.map((i, n) => {
                const { a, b } = strokes[i].shape!;
                return <span key={i} className="wz-frame-no" aria-hidden="true" style={{ left: Math.min(a.x, b.x) * w, top: Math.min(a.y, b.y) * w }}>{n + 1}</span>;
              })}
            </div>
          </div>
          <div className="wz-sheet-notes" style={{ width: w * k }}>
            <span className="eyebrow">{t('inkSheetNotes')}</span>
            <BoardCardPopup inline initialText={firstNotes} onCommit={onNotes} onClose={onClose} onType={onType} />
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
