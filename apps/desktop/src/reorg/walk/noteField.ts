// THE WALK'S NOTE FIELD IS A CARD'S WORDS (TRUST, Dec 10; Fable, 12:57 am), so it follows the Card editor's rules (store/hiddenMarksEditing.ts, the one controller the page
// and the Card use): marks never show, a sign she types stays the sign she typed, Backspace and the arrows pass what is hidden, and Ctrl+Z is the field's own. Her bold and italic
// are the card's marks (store/textMarks.ts), laid over that drawing. Before this, the field drew the stored text (so "\#" showed) and stored what she typed bare (so the Board
// read her "# one" as a heading).
import { decorateEditorFor, decorateMarkdownForCard, editorHtmlFor, readEditorPlainText } from '../../store/draftDecoration';
import { attachHiddenMarkEditing } from '../../store/hiddenMarksEditing';
import { placeCaret } from '../../store/hiddenMarksDom';
import { getCaretOffset, setCaretOffset } from '../../store/caretOffset';
import { classifyEditKind, createTextUndoStack, type EditKind } from '../../store/textUndo';
import { MARK_KEYS, markedOver, remapMarks } from '../../store/textMarks';
import type { TextMark } from '../../types';

const signature = (marks: readonly TextMark[]): string => marks.map((m) => `${m.start}:${m.end}:${MARK_KEYS.map((k) => (m[k] ? k : '')).join('')}`).join(',');

export interface NoteField {
  /** The card's note and marks as saved: drawn again only if they are not what the field holds (a sync, a press of Bold); her caret is kept. */
  sync(note: string, marks: readonly TextMark[]): void;
  /** Focus, the caret after her last word. */
  toEnd(): void;
  detach(): void;
}

export function attachNoteField(el: HTMLElement, note: string, marks: readonly TextMark[], read: () => string, write: (note: string) => void): NoteField {
  let text = note;
  let worn: readonly TextMark[] = marks;
  let drawn = '';
  let composing = false;
  let kind: EditKind = 'atomic';
  const undo = createTextUndoStack({ text, caret: text.length });

  const decorate = (caret: number | null) => (t: string): string => {
    if (!t) return '';   // an empty field holds nothing, so its placeholder shows
    const usual = decorateMarkdownForCard(t, caret);
    return worn.length ? markedOver(usual, worn) : usual;
  };
  const draw = (caret: number | null) => {
    drawn = editorHtmlFor(text, decorate(caret));
    if (caret === null) { el.innerHTML = drawn; return; }
    decorateEditorFor(el, text, caret, setCaretOffset, decorate(caret));
    placeCaret(el, caret);
  };
  const keep = (next: string) => {
    if (next === text) return;
    worn = remapMarks(text, next, worn);   // as the card's own save carries them
    text = next;
    write(next);
  };
  const marksCtl = attachHiddenMarkEditing({
    el,
    plainNow: read,
    busy: () => composing,
    commit: (r, k) => { undo.record({ text: r.text, caret: r.caret }, k); keep(r.text); draw(r.caret); },
  });
  const here = () => readEditorPlainText(read(), getCaretOffset(el)).caret;

  const onInput = () => {
    let plain = read();
    let caret = here() ?? plain.length;
    if (composing) { keep(plain); return; }
    const wasRange = marksCtl.pendingWasRange();
    const r = marksCtl.repairInput(plain);
    if (r) { plain = r.text; caret = r.caret; }
    undo.record({ text: plain, caret }, wasRange ? 'atomic' : kind);
    keep(plain);
    draw(caret);
  };
  const onBeforeInput = (e: Event) => {
    const input = e as InputEvent;
    kind = classifyEditKind(input.inputType || '', input.data ?? null);
    marksCtl.beforeInput(input);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.isComposing || marksCtl.enter(e) || marksCtl.markKey(e)) return;
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
    const key = e.key.toLowerCase();
    const back = key === 'z' && !e.shiftKey;
    if (!back && !(key === 'y' || (key === 'z' && e.shiftKey))) return;
    e.preventDefault();
    const snap = back ? undo.undo() : undo.redo();
    if (!snap) return;
    marksCtl.reset();
    keep(snap.text);
    draw(snap.caret);
  };
  const onCompStart = () => { marksCtl.reset(); marksCtl.noteComposition(); composing = true; };
  const onCompEnd = () => {
    composing = false;
    let plain = read();
    let caret = here() ?? plain.length;
    const r = marksCtl.repairInput(plain);
    if (r) { plain = r.text; caret = r.caret; }
    undo.record({ text: plain, caret }, 'atomic');
    keep(plain);
    draw(caret);
  };
  // a mark the writer's caret touches (a quote or alignment sign from a Card) shows while it does, as in the Card editor
  const onSelection = () => {
    if (composing) return;
    marksCtl.selectionChange();
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount || !sel.isCollapsed || !sel.anchorNode || !el.contains(sel.anchorNode)) return;
    const caret = here();
    if (caret !== null && editorHtmlFor(text, decorate(caret)) !== drawn) draw(caret);
  };

  el.addEventListener('input', onInput);
  el.addEventListener('beforeinput', onBeforeInput);
  el.addEventListener('keydown', onKeyDown);
  el.addEventListener('compositionstart', onCompStart);
  el.addEventListener('compositionend', onCompEnd);
  document.addEventListener('selectionchange', onSelection);
  draw(null);

  return {
    sync(next, nextMarks) {
      if (composing || (next === text && signature(nextMarks) === signature(worn))) return;
      text = next;
      worn = nextMarks;
      draw(document.activeElement === el ? Math.min(here() ?? text.length, text.length) : null);
    },
    toEnd() { el.focus(); draw(text.length); },
    detach() {
      el.removeEventListener('input', onInput);
      el.removeEventListener('beforeinput', onBeforeInput);
      el.removeEventListener('keydown', onKeyDown);
      el.removeEventListener('compositionstart', onCompStart);
      el.removeEventListener('compositionend', onCompEnd);
      document.removeEventListener('selectionchange', onSelection);
      marksCtl.detach();
    },
  };
}
