import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon, type DeskTermId } from '../../store/deskLexicon';
import { balloonStroke } from '../../store/inkBalloon';
import { readingOrder } from '../../store/inkFrame';
import { inkTyped } from '../../store/inkHistory';
import { letterAt } from '../../store/inkLetter';
import { SHEET_PX } from '../../store/inkSheet';
import type { JournalEntry, SheetShape, Stroke, TextMark } from '../../types';
import type { InkPen } from '../InkStratum';
import { InkLayer } from '../ink/InkLayer';
import { InkTabSlot } from '../ink/InkTabSlot';
import { holdSheet } from '../ink/guideTool';
import { holdWordsDoor, inkToolNow, useInkTool } from '../ink/inkTool';
import { BoardCardPopup } from './BoardCardPopup';
import { besideScripts, SheetScript, SheetSection } from './SheetScript';
import { seenSheet } from '../../store/sheetSeen';
import { SheetGuides } from '../ink/SheetGuides';
import { useLetterWords } from './useLetterWords';

// VISUAL 2.1 - A SHEET OPENED LARGE, in the place the text pop-up opens (data B1). The drawing keeps its own units (SHEET_PX) and is scaled to fit, so the ink code sees one sheet on every screen. Her
// notes under it are the card editor itself, so the same rules hold for typing there as in any card. The tools beside it are the INK tab.
export const SHEET_TERM: Record<SheetShape, DeskTermId> = { page: 'inkSheetPage', frame: 'inkSheetFrame', spread: 'inkSheetSpread' };
const AROUND = { w: 340, h: 190 };   // the tools, the strip, the notes and the air about them
const LARGEST = 1.25;
const BESIDE = 438;   // VISUAL 2.6: what a Script beside the Sheet takes (its column and the gap)

const fit = (shape: SheetShape, beside = 0, bare = false) => Math.min(LARGEST, Math.max(0.2, Math.min((window.innerWidth - AROUND.w - beside) / SHEET_PX[shape].w, (window.innerHeight - (bare ? 84 : AROUND.h)) / SHEET_PX[shape].h)));

export function SheetPopup({ shape, bare, strokes, ghost, historyKey, swatchEntry, section, onStrokes, pen, onPick, eraserArmed, onToggleEraser, notes, hint, onNotes, onType, onClose }: {
  shape: SheetShape;
  /** a drawing that is not a Board's Sheet but somebody's own picture (reorg/character/DrawWindow.tsx): their name stands at its head, and there are no notes under it and no Script beside it */
  bare?: string;
  strokes: Stroke[];
  /** the drawing of the Sheet before this one, for Ghost; absent on the first */
  ghost?: Stroke[] | null;
  historyKey: string;
  /** whose colours the Sheet's Ink tab keeps (I2a): the Board and the Card */
  swatchEntry?: { entryId: string; boxId?: string };
  /** the Section to read beside it, when its dot opened it (VISUAL 4.3; SheetDot.tsx) */
  section?: JournalEntry;
  onStrokes: (next: Stroke[]) => void;
  pen: InkPen;
  onPick: (next: Partial<InkPen>) => void;
  eraserArmed: boolean;
  onToggleEraser: () => void;
  notes: { text: string; textMarks?: TextMark[] };
  hint?: string;   // VISUAL 2.5: the grey question its notes card arrived with, shown while the notes are empty and never saved as hers
  onNotes: (text: string) => void;
  onType: () => void;
  onClose: () => void;
}) {
  const { t } = useDeskLexicon();
  const sheetRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(() => fit(shape, section ? BESIDE : 0, bare !== undefined));
  // THE SCRIPT CHANGED (VISUAL 4.3): opening the Sheet is what she has seen; kept in this browser only (store/sheetSeen.ts)
  useEffect(() => { if (swatchEntry?.boxId) seenSheet(swatchEntry.entryId, swatchEntry.boxId); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  // VISUAL 2.6: her Scripts as they stand when the Sheet opens; whether one shows beside it is this opening's alone, never saved
  const [scripts] = useState(() => (bare === undefined ? besideScripts() : []));
  const [script, setScript] = useState(false);
  const [firstNotes] = useState(notes.text);
  // VISUAL 2.2: while a frame tool is in her hand the frames show their reading order; the numbers are never part of the drawing
  const { form } = useInkTool();
  const numbered = form === 'frame' || form === 'cut' ? readingOrder(strokes) : [];
  useEffect(() => {
    const size = () => setK(fit(shape, script || section ? BESIDE : 0, bare !== undefined));
    size();
    window.addEventListener('resize', size);
    return () => window.removeEventListener('resize', size);
  }, [shape, script, section]);
  // VISUAL 2.3 - HER WORDS IN THE DRAWING are typed in the card editor, in the notes' place, so the paste wall and the pen rules are the card's own. One pointer on the sheet ends them first.
  const { words, wordsRef, strokesRef, endWords, openWords, typeWords } = useLetterWords(strokes, onStrokes, historyKey);
  const fitRef = useRef<HTMLDivElement>(null);
  const endRef = useRef(endWords);
  endRef.current = endWords;
  // GUIDES lie on this Sheet for as long as she is here, and go with her
  useEffect(() => holdSheet(sheetRef.current!, !!ghost), []);   // eslint-disable-line react-hooks/exhaustive-deps
  const openRef = useRef(openWords);
  openRef.current = openWords;
  useEffect(() => holdWordsDoor((i) => openRef.current(i, true)), []);
  useEffect(() => {
    const el = fitRef.current;
    if (!el) return;
    // VISUAL 2.8b: a press on the sheet also takes the caret out of her notes, so the drawing's keys are heard at once. The focus goes to the sheet, not to nothing: there the Board behind would hear them.
    const away = () => { endRef.current(); el.focus({ preventScroll: true }); };
    el.addEventListener('pointerdown', away, true);
    return () => el.removeEventListener('pointerdown', away, true);
  }, []);
  // a double tap on lettering, with Select or a kind of lettering in her hand, opens its words
  const reopen = (e: React.MouseEvent) => {
    const tool = inkToolNow(), rect = sheetRef.current?.getBoundingClientRect();
    if (!rect?.width || !(tool.select || tool.form === 'letter')) return;
    const i = letterAt(strokesRef.current, (e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.width);
    if (i !== null) openWords(i, false);
  };
  // VISUAL 4.4 - WORDS DRAGGED FROM THE SCRIPT BESIDE BECOME A BALLOON where she drops them: a step of the drawing's own Undo. Only a drag that began in that column is taken, so no words come in from outside.
  const carried = useRef('');
  const over = (e: React.DragEvent) => { if (!carried.current) return; e.preventDefault(); e.stopPropagation(); e.dataTransfer.dropEffect = 'copy'; };
  const dropped = (e: React.DragEvent) => {
    const words = carried.current, rect = sheetRef.current?.getBoundingClientRect();
    if (!words || !rect?.width) return;
    e.preventDefault();
    e.stopPropagation();
    carried.current = '';
    endWords();
    const before = strokesRef.current;
    const next = [...before, balloonStroke(words, { x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.width }, SHEET_PX[shape], pen, before)];
    strokesRef.current = next;
    inkTyped(historyKey, next, before);
    onStrokes(next);
  };
  const close = () => { endWords(); onClose(); };

  // Esc closes unless something inside used it first (the INK tab's lists); Tab stays within the sheet. Listened for once: another Esc listener may redraw the Board during the same
  // key press, and a listener added then is not called for it, so this one must not be taken off and put back.
  // On the body, not the document: it is then heard before the drawer behind, which stands down once this one has used the key.
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const above = bare !== undefined;
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (above && (e.key === 'Escape' || e.key === 'Tab')) e.stopPropagation();   // it lies over a Note's own window, which hears the same two keys on the document and would close, or take them back
      if (e.key === 'Escape') { if (!e.defaultPrevented) { e.preventDefault(); if (wordsRef.current) endRef.current(); else closeRef.current(); } return; }
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const all = [...dialogRef.current.querySelectorAll<HTMLElement>('button:not(:disabled), input, [contenteditable="true"], .wz-sheet-script-text')];
      if (!all.length) return;
      const first = all[0], last = all[all.length - 1], at = document.activeElement;
      if (e.shiftKey && (at === first || !dialogRef.current.contains(at))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (at === last || !dialogRef.current.contains(at))) { e.preventDefault(); first.focus(); }
    };
    document.body.addEventListener('keydown', onKeyDown);
    return () => document.body.removeEventListener('keydown', onKeyDown);
  }, [above]);

  const { w, h } = SHEET_PX[shape];
  return createPortal(
    <div className="board-popup-backdrop wz-sheet-backdrop" role="presentation">
      <div ref={dialogRef} className="wz-sheet-pop" role="dialog" aria-modal="true" aria-label={bare !== undefined ? `${t('pictureDraw')}: ${bare}` : `${t('inkRowSheets')}: ${t(SHEET_TERM[shape])}`} data-sheet={shape} data-sheet-bare={bare !== undefined ? '' : undefined}>
        <div className="wz-sheet-tools">
          <InkTabSlot opts={{ pen, onPick, eraserArmed, onToggleEraser, onSheet: true, lettering: true, sheet: () => sheetRef.current, swatchEntry }} />
        </div>
        <div className="wz-sheet-main">
          <div className="board-popup-strip">
            <span className="eyebrow board-popup-eyebrow" data-sheet-of={bare !== undefined ? '' : undefined}>{bare ?? t(SHEET_TERM[shape])}</span>
            {scripts.length > 0 && <button type="button" className="mode-tbtn wz-sheet-script-door" aria-pressed={script} data-on={script ? 'true' : undefined} onClick={() => setScript((on) => !on)}>{t('doorScript')}</button>}
            <button type="button" className="board-popup-close board-popup-done" aria-label={t('boardPopupClose')} title={t('boardPopupClose')} onClick={close}>
              <span aria-hidden="true">{'×'}</span>
            </button>
          </div>
          <div ref={fitRef} className="wz-sheet-fit" tabIndex={-1} style={{ width: w * k, height: h * k }} onDoubleClick={reopen} onDragEnter={over} onDragOver={over} onDrop={dropped}>
            <div ref={sheetRef} className="wz-sheet-draw" data-ink-paint="layout" data-ink-whole="" style={{ width: w, height: h, transform: `scale(${k})`, '--wz-k': k } as React.CSSProperties}>
              <InkLayer permission="edit" sheetRef={sheetRef} strokes={strokes} onCommit={onStrokes} pen={pen} eraserArmed={eraserArmed} onToggleEraser={onToggleEraser} historyKey={historyKey} />
              {numbered.map((i, n) => {
                const { a, b } = strokes[i].shape!;
                return <span key={i} className="wz-frame-no" aria-hidden="true" style={{ left: Math.min(a.x, b.x) * w, top: Math.min(a.y, b.y) * w }}>{n + 1}</span>;
              })}
            </div>
            <SheetGuides w={w} h={h} k={k} sheetRef={sheetRef} ghost={ghost ?? null} />
          </div>
          {/* the notes stay mounted while her words are open, so they keep their place and their Undo */}
          {bare === undefined && <div className="wz-sheet-notes" style={{ width: w * k }} hidden={!!words}>
            <span className="eyebrow">{t('inkSheetNotes')}</span>
            <BoardCardPopup inline initialText={firstNotes} prompt={hint} whole onCommit={onNotes} onClose={close} onType={onType} />
          </div>}
          {words && (
            <div className="wz-sheet-notes wz-sheet-words" style={{ width: w * k }}>
              <div className="wz-sheet-words-head">
                <span className="eyebrow">{t('inkLetterWords')}</span>
                <button type="button" className="mode-tbtn wz-letter-done" onClick={endWords}>{t('inkLetterDone')}</button>
              </div>
              <BoardCardPopup key={words.n} inline autoFocus initialText={words.first} onCommit={typeWords} onClose={endWords} onType={() => { /* lettering has no face or size to pick */ }} />
            </div>
          )}
        </div>
        {script ? <SheetScript scripts={scripts} onCarry={(words) => { carried.current = words; }} /> : section ? <SheetSection part={section} /> : null}
      </div>
    </div>,
    document.body,
  );
}
