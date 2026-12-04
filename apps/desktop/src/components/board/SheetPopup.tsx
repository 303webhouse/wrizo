import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon, type DeskTermId } from '../../store/deskLexicon';
import { letterOf } from '../../store/ink';
import { readingOrder } from '../../store/inkFrame';
import { inkForget, inkTyped } from '../../store/inkHistory';
import { letterAt, plainWords } from '../../store/inkLetter';
import { SHEET_PX } from '../../store/inkSheet';
import type { SheetShape, Stroke, TextMark } from '../../types';
import type { InkPen } from '../InkStratum';
import { InkLayer } from '../ink/InkLayer';
import { InkTabSlot } from '../ink/InkTabSlot';
import { holdWordsDoor, inkToolNow, useInkTool } from '../ink/inkTool';
import { BoardCardPopup } from './BoardCardPopup';
import { besideScripts, SheetScript } from './SheetScript';

// VISUAL 2.1 - A SHEET OPENED LARGE, in the place the text pop-up opens (data B1). The drawing keeps its own units (SHEET_PX) and is scaled to fit, so the ink code sees one sheet on every screen. Her
// notes under it are the card editor itself, so the same rules hold for typing there as in any card. The tools beside it are the INK tab.
export const SHEET_TERM: Record<SheetShape, DeskTermId> = { page: 'inkSheetPage', frame: 'inkSheetFrame', spread: 'inkSheetSpread' };
const AROUND = { w: 340, h: 190 };   // the tools, the strip, the notes and the air about them
const LARGEST = 1.25;
const BESIDE = 438;   // VISUAL 2.6: what a Script beside the Sheet takes (its column and the gap)

const fit = (shape: SheetShape, beside = 0) => Math.min(LARGEST, Math.max(0.2, Math.min((window.innerWidth - AROUND.w - beside) / SHEET_PX[shape].w, (window.innerHeight - AROUND.h) / SHEET_PX[shape].h)));

// VISUAL 2.3: the piece of lettering whose words are open: its place in the drawing, the words as they stood, whether she has only just drawn it, and whether her typing is a step of its own yet
interface Words { i: number; first: string; fresh: boolean; stepped: boolean; n: number }

export function SheetPopup({ shape, strokes, historyKey, onStrokes, pen, onPick, eraserArmed, onToggleEraser, notes, hint, onNotes, onType, onClose }: {
  shape: SheetShape;
  strokes: Stroke[];
  historyKey: string;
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
  const [k, setK] = useState(() => fit(shape));
  // VISUAL 2.6: her Scripts as they stand when the Sheet opens; whether one shows beside it is this opening's alone, never saved
  const [scripts] = useState(besideScripts);
  const [script, setScript] = useState(false);
  const [firstNotes] = useState(notes.text);
  // VISUAL 2.2: while a frame tool is in her hand the frames show their reading order; the numbers are never part of the drawing
  const { form } = useInkTool();
  const numbered = form === 'frame' || form === 'cut' ? readingOrder(strokes) : [];
  useEffect(() => {
    const size = () => setK(fit(shape, script ? BESIDE : 0));
    size();
    window.addEventListener('resize', size);
    return () => window.removeEventListener('resize', size);
  }, [shape, script]);
  // VISUAL 2.3 - HER WORDS IN THE DRAWING are typed in the card editor, in the notes' place, so the paste wall and the pen rules are the card's own. One pointer on the sheet ends them first.
  const [words, setWords] = useState<Words | null>(null);
  const wordsRef = useRef(words);
  wordsRef.current = words;
  const strokesRef = useRef(strokes);
  strokesRef.current = strokes;
  const fitRef = useRef<HTMLDivElement>(null);
  const opened = useRef(0);
  const put = (next: Stroke[]) => { strokesRef.current = next; onStrokes(next); };
  const endWords = () => {
    const at = wordsRef.current;
    if (!at) return;
    wordsRef.current = null;
    setWords(null);
    const stroke = strokesRef.current[at.i];
    const letter = stroke ? letterOf(stroke) : null;
    // one with no words is not kept: never made, if she has only just drawn it
    if (!letter || letter.text.trim() || !(at.fresh || at.stepped)) return;
    const next = strokesRef.current.filter((_, j) => j !== at.i);
    if (at.fresh) inkForget(historyKey, next); else inkTyped(historyKey, next);
    put(next);
  };
  const openWords = (i: number, fresh: boolean) => {
    endWords();
    const stroke = fresh ? null : strokesRef.current[i];
    const next = { i, first: (stroke && letterOf(stroke)?.text) || '', fresh, stepped: false, n: ++opened.current };
    wordsRef.current = next;
    setWords(next);
  };
  const typeWords = (raw: string) => {
    const at = wordsRef.current;
    const before = strokesRef.current;
    const stroke = at ? before[at.i] : undefined;
    const letter = stroke ? letterOf(stroke) : null;
    const text = plainWords(raw);
    if (!at || !stroke || !letter || letter.text === text) return;
    const next = before.map((s, j) => (j === at.i ? { ...stroke, letter: { ...letter, text } } : s));
    inkTyped(historyKey, next, at.fresh || at.stepped ? undefined : before);
    at.stepped = true;
    put(next);
  };
  const endRef = useRef(endWords);
  endRef.current = endWords;
  const openRef = useRef(openWords);
  openRef.current = openWords;
  // taken away by another road (Delete, an Undo, another device): its words close
  useEffect(() => {
    const at = wordsRef.current;
    if (at && !(strokes[at.i] && letterOf(strokes[at.i]))) { wordsRef.current = null; setWords(null); }
  }, [strokes]);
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
  const close = () => { endWords(); onClose(); };

  // Esc closes unless something inside used it first (the INK tab's lists); Tab stays within the sheet. Listened for once: another Esc listener may redraw the Board during the same
  // key press, and a listener added then is not called for it, so this one must not be taken off and put back.
  // On the body, not the document: it is then heard before the drawer behind, which stands down once this one has used the key.
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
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
  }, []);

  const { w, h } = SHEET_PX[shape];
  return createPortal(
    <div className="board-popup-backdrop wz-sheet-backdrop" role="presentation">
      <div ref={dialogRef} className="wz-sheet-pop" role="dialog" aria-modal="true" aria-label={`${t('inkRowSheets')}: ${t(SHEET_TERM[shape])}`} data-sheet={shape}>
        <div className="wz-sheet-tools">
          <InkTabSlot opts={{ pen, onPick, eraserArmed, onToggleEraser, onSheet: true, sheet: () => sheetRef.current }} />
        </div>
        <div className="wz-sheet-main">
          <div className="board-popup-strip">
            <span className="eyebrow board-popup-eyebrow">{t(SHEET_TERM[shape])}</span>
            {scripts.length > 0 && <button type="button" className="mode-tbtn wz-sheet-script-door" aria-pressed={script} data-on={script ? 'true' : undefined} onClick={() => setScript((on) => !on)}>{t('doorScript')}</button>}
            <button type="button" className="board-popup-close board-popup-done" aria-label={t('boardPopupClose')} title={t('boardPopupClose')} onClick={close}>
              <span aria-hidden="true">{'×'}</span>
            </button>
          </div>
          <div ref={fitRef} className="wz-sheet-fit" tabIndex={-1} style={{ width: w * k, height: h * k }} onDoubleClick={reopen}>
            <div ref={sheetRef} className="wz-sheet-draw" data-ink-paint="layout" data-ink-whole="" style={{ width: w, height: h, transform: `scale(${k})`, '--wz-k': k } as React.CSSProperties}>
              <InkLayer permission="edit" sheetRef={sheetRef} strokes={strokes} onCommit={onStrokes} pen={pen} eraserArmed={eraserArmed} onToggleEraser={onToggleEraser} historyKey={historyKey} />
              {numbered.map((i, n) => {
                const { a, b } = strokes[i].shape!;
                return <span key={i} className="wz-frame-no" aria-hidden="true" style={{ left: Math.min(a.x, b.x) * w, top: Math.min(a.y, b.y) * w }}>{n + 1}</span>;
              })}
            </div>
          </div>
          {/* the notes stay mounted while her words are open, so they keep their place and their Undo */}
          <div className="wz-sheet-notes" style={{ width: w * k }} hidden={!!words}>
            <span className="eyebrow">{t('inkSheetNotes')}</span>
            <BoardCardPopup inline initialText={firstNotes} prompt={hint} whole onCommit={onNotes} onClose={close} onType={onType} />
          </div>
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
        {script && <SheetScript scripts={scripts} />}
      </div>
    </div>,
    document.body,
  );
}
