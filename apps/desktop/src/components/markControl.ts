// THE EDITOR'S SIDE OF HER MARKS (INK, Dec 23; Marks tip 1). Attached by ForwardOnlyEditor's free-edit branch (Draft and Revise) for a Page that has marks; the editor itself does little: it draws through lineRows' painter (store/markDraw.ts), calls this on the few moments a mark cares about, and
// this takes what she pressed (store/markEvents.ts: the small bar and the list ask by window event; neither holds the editor), makes the one mark act, records it as its own Undo step (store/textUndo.ts `recordMark`), and draws the rows again with her selection and caret put back.
//   EVERY CAUSE BUT A KEY redraws: a press, an Undo, the eye, another device's marks arriving at her pause. A key never reaches here beyond `store/markState.ts markTextChanged` (called from the autosave's change funnel), and the rows a key rewrites already carry their marks.
//   A REDRAW AT A PAUSE never touches a selection: while words are selected it waits (the arriving marks are read at the next pause with the selection gone).
import { getSelectionOffsets, setSelectionOffsets } from '../store/caretOffset';
import { editorPlainText, redrawRows, rowsFor, rowsPointFor } from '../store/lineRows';
import { MARK_EVENT, type MarkAsk } from '../store/markEvents';
import { lightForAMoment } from '../reorg/greenLight';
import { markBin, markBox, markEnd, markFlush, markCloseBox, markMarkAt, markOffset, markOpenBox, markPlaces, markRecolour, markUncomment, markRefresh, markReviveLast, markSetEye, markEye, markSetSelected, markStep, markPaint, markSubscribe } from '../store/markState';
import type { MarkStep } from '../store/markActs';
import type { TextUndoStack } from '../store/textUndo';
import { subscribe as subscribeStore } from '../store/persistence';

export interface MarkControl {
  /** the input type of the edit about to happen (beforeinput) */
  noteInput(inputType: string): void;
  /** after her words were reported changed: a paste or a drop brings back the highlights her last cut took */
  afterInput(): void;
  /** Ctrl Z or Ctrl Shift Z walked a step: a mark act is put as it says; words put back bring their highlights back */
  afterStep(snap: { mark?: MarkStep }): void;
  detach(): void;
}

export function attachMarkControl(el: HTMLElement, id: string, undo: TextUndoStack): MarkControl {
  let inputType = '';
  let last: { start: number; end: number } | null = null;   // her last selection of words on the page (a press from the list keeps it though focus moved)
  const places = (): Array<readonly [number, number]> => markPlaces(id);
  const draw = () => { if (rowsFor(el)) redrawRows(el, places()); };
  const selected = (): { start: number; end: number } | null => {
    const sel = getSelectionOffsets(el);
    return sel && sel.end > sel.start ? sel : null;
  };
  let wasSelected = false;
  const onSelection = () => {
    const sel = selected();
    if (sel) last = sel;
    else if (last && document.activeElement === el) last = null;   // the caret was put down on the page: the selection is gone
    markSetSelected(id, !!(sel ?? last));
    if (!sel && wasSelected) arriveSoon(200);   // the selection was put down: what arrived while it stood is read now
    wasSelected = !!sel;
  };
  let arrive: ReturnType<typeof setTimeout> | null = null;
  function arriveSoon(ms: number) { if (arrive) clearTimeout(arrive); arrive = setTimeout(() => { arrive = null; if (!selected() && markRefresh(id, editorPlainText(el))) draw(); }, ms); }
  document.addEventListener('selectionchange', onSelection);
  // THE BOX (tip 2): one open at a time; the editor puts her caret back when it closes, and the words she put on a mark in it are ONE Undo step (what the mark was when the box opened and what it is now)
  let held: { start: number; end: number } | null = null;
  const closeBox = (restore: boolean) => {
    const act = markCloseBox(id);
    if (act) undo.recordMark(act);
    if (restore && held) { try { el.focus({ preventScroll: true }); setSelectionOffsets(el, held.start, held.end); } catch { /* the page is gone */ } }
    held = null;
  };
  const openBox = (markId: string) => {
    const b = markBox(id);
    if (b && b.mark === markId) return;
    if (b) closeBox(false);
    else held = getSelectionOffsets(el) ?? last;
    markOpenBox(id, markId);
  };

  const unsub = markSubscribe(id, (cause) => {
    if (cause === 'press' || cause === 'undo' || cause === 'eye') { draw(); return; }
    if (cause === 'pause') {
      if (selected()) return;                           // a pause never redraws over a selection
      if (markRefresh(id, editorPlainText(el))) draw();
      return;
    }
    if (cause === 'remote') { if (!selected()) draw(); }
  });

  const onAsk = (e: Event) => {
    const d = (e as CustomEvent).detail as ({ id: string } & MarkAsk) | undefined;
    if (!d || d.id !== id) return;
    const text = editorPlainText(el);
    if (d.op === 'paint') {
      const sel = selected() ?? last;
      if (!sel) return;
      const p = markPaint(id, text, sel.start, sel.end, d.c);
      if (p.refused === 'comment' && p.id) { openBox(p.id); return; }   // the same colour on a Comment opens its box: a Comment goes only by its own bin
      if (p.act) undo.recordMark(p.act);
      return;
    }
    if (d.op === 'comment') {
      const sel = selected() ?? last;
      if (!sel) return;
      const there = markMarkAt(id, sel.start, sel.end);
      if (there) { openBox(there); return; }
      const p = markPaint(id, text, sel.start, sel.end, 1);
      if (p.act) undo.recordMark(p.act);
      if (p.id && !p.refused) openBox(p.id);
      return;
    }
    if (d.op === 'box') { openBox(d.mark); return; }
    if (d.op === 'unbox') { closeBox(true); return; }
    if (d.op === 'recolour') { const p = markRecolour(id, d.mark, d.c); if (p.act && markBox(id)?.mark !== d.mark) undo.recordMark(p.act); return; }
    if (d.op === 'bin') { const p = markBin(id, d.mark); if (p.act) undo.recordMark(p.act); return; }
    if (d.op === 'uncomment') { if (markBox(id)?.mark === d.mark) closeBox(true); const act = markUncomment(id, d.mark); if (act) undo.recordMark(act); return; }
    if (d.op === 'eye') { markSetEye(id, !markEye(id)); return; }
    if (d.op === 'jump') {
      const at = markOffset(id, d.mark);
      const R = rowsFor(el);
      const pt = R && at !== null ? rowsPointFor(R, at) : null;
      const target = pt ? (pt.node.nodeType === 1 ? (pt.node as HTMLElement) : pt.node.parentElement) : null;
      target?.scrollIntoView({ block: 'center' });
      const last = R && at !== null ? rowsPointFor(R, Math.max(at + 1, markEnd(id, d.mark) ?? at + 1)) : null;
      if (pt && last) { const words = document.createRange(); words.setStart(pt.node, pt.offset); words.setEnd(last.node, last.offset); lightForAMoment([words]); }
    }
  };
  window.addEventListener(MARK_EVENT, onAsk);
  // another device's marks reach the entry through the carry (store/carryMarks.ts): read them at a pause after the store changes, never in a key
  const offStore = subscribeStore(() => arriveSoon(400));

  return {
    noteInput(t) { inputType = t; },
    afterInput() { if (inputType === 'insertFromPaste' || inputType === 'insertFromDrop') markReviveLast(id); inputType = ''; },
    afterStep(snap) {
      if (snap.mark) markStep(id, snap.mark);
      else markReviveLast(id);
    },
    detach() { if (markBox(id)) closeBox(false); markFlush(id); offStore(); if (arrive) clearTimeout(arrive); window.removeEventListener(MARK_EVENT, onAsk); document.removeEventListener('selectionchange', onSelection); unsub(); markSetSelected(id, false); },
  };
}
