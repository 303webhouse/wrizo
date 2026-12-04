// VISUAL 2.8 - THE DRAWING'S KEYS (Fable, Dec 3): P the brush, E the eraser, S Select, Ctrl+Z and Ctrl+Shift+Z (Cmd on a Mac) for the drawing. Heard only while the pen is on (InkStratum
// attaches under `edit`) and only when no text holds the caret: with a caret in her words every key is hers.
export type InkKey = 'pen' | 'eraser' | 'select' | 'undo' | 'redo';

/** The act a key asks of the drawing, or null. `letters` is false on a Page: there a letter is never a tool (on a Doc page it puts the pen down and lands in her words, "typing lands, always"). */
export function inkKeyOf(e: KeyboardEvent, letters: boolean): InkKey | null {
  if (e.defaultPrevented || e.altKey || e.isComposing) return null;
  const k = e.key.toLowerCase();
  if (e.ctrlKey || e.metaKey) return k === 'z' ? (e.shiftKey ? 'redo' : 'undo') : null;
  if (!letters || e.shiftKey) return null;
  return k === 'p' ? 'pen' : k === 'e' ? 'eraser' : k === 's' ? 'select' : null;
}

// her words and fields (not the tab's sliders, buttons or swatches), and the Board standing beside the page, keep their own keys
const HERS = 'textarea, select, [contenteditable]:not([contenteditable="false"]), input:not([type="range"]):not([type="button"]):not([type="checkbox"]):not([type="radio"]):not([type="color"]), .wz-split-asset';

/** Whether the focus is somewhere that keeps its keys: the list above, or a dialog or menu this drawing is not part of. */
export function keysAreHers(at: Element | null, drawing: Element | null): boolean {
  if (!at) return false;
  if (at.closest(HERS)) return true;
  const over = at.closest('[role="dialog"], [role="alertdialog"], [role="menu"]');
  return !!over && !over.contains(drawing);
}
