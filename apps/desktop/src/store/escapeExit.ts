// Esc leaves the writing surface (Tab indents, so Esc is the way out): a popup open closes first; if nothing was open or nothing closed, focus goes to the current mode tab [escapeExit §1]

/** The id of the screen-reader-only hint both writing surfaces describe themselves by ("Press Escape to leave the page"). */
export const ESC_HINT_ID = 'wz-esc-hint';

// the Tools drawer closes on Esc too, so it is counted [escapeExit §2]
const OPEN_SELECTOR = [
  '[role="dialog"]', '[role="menu"]', '.wz-cascade-panel:not([data-leaving])', '.wz-tutor-panel[data-open="true"]', '.wz-sliver-panel[data-open="true"]', '.wz-beginnings',
].join(', ');

/** How many popups are open AND rendered (an aria-hidden or zero-size node is not open). */
export function openPopupCount(doc: Document = document): number {
  let n = 0;
  doc.querySelectorAll(OPEN_SELECTOR).forEach((el) => {
    if (el.closest('[aria-hidden="true"]')) return;
    if ((el as HTMLElement).getClientRects().length === 0) return;
    n += 1;
  });
  return n;
}

/** The current mode tab: the framed page's strip, or the unframed switcher, whichever is mounted. */
export function currentModeTab(doc: Document = document): HTMLElement | null {
  return doc.querySelector<HTMLElement>('.desk-mode-tab.active, .mode-tab.active, [role="tab"][aria-selected="true"]');
}

/** AN ASSUMPTION, NAMED: a popup's own Esc listener closes it within this window. It is a timer, not two animation frames, on
 *  purpose - a backgrounded or throttled tab may never run a frame, and an exit that waits on one would be a trap again. The
 *  harness (escexit.mjs) MEASURES how long each popup really takes to go and fails if it is not inside this window. */
export const POPUP_SETTLE_MS = 60;

/** Call from the editor's keydown. Returns true when it took the key. */
export function escapeFromEditor(e: KeyboardEvent, editor: HTMLElement): boolean {
  if (e.key !== 'Escape' || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return false;
  const before = openPopupCount();
  const L = ((window as unknown as { __esc?: string[] }).__esc ??= []);
  L.push('take before=' + before + ' tab=' + (currentModeTab() ? getComputedStyle(currentModeTab()!).visibility : 'none'));
  // her next key or press is hers: nothing is moved after it
  let hers = false;
  const stop = (): void => { hers = true; };
  window.setTimeout(() => { for (const n of ['keydown', 'pointerdown']) window.addEventListener(n, stop, { once: true, capture: true }); }, 0);
  // (on a Page just born her menus are still away while she writes, and a tab that is not drawn takes no keyboard: it is asked again while they come back - the walk with no mouse, Dec 25)
  const go = (tries: number): void => {
    L.push('node connected=' + editor.isConnected + ' active=' + String(document.activeElement?.className).slice(0, 24) + ' sameClass=' + !!document.activeElement?.closest?.('.forward-only-editor') + ' hidden=' + !!editor.closest('[aria-hidden="true"], [inert]') + ' rects=' + editor.getClientRects().length + ' where=' + String(editor.parentElement?.className).slice(0, 40));
    L.push('go ' + tries + ' hers=' + hers + ' in=' + editor.contains(document.activeElement) + ' after=' + openPopupCount() + ' tab=' + (currentModeTab() ? getComputedStyle(currentModeTab()!).visibility : 'none'));
    if (hers || !editor.contains(document.activeElement)) return;  // focus already moved (a popup's own handler, or the writer)
    currentModeTab()?.focus();
    if (editor.contains(document.activeElement) && tries > 0) window.setTimeout(() => go(tries - 1), 150);
  };
  window.setTimeout(() => {
    L.push('timer after=' + openPopupCount());
    if (before > 0 && openPopupCount() < before) return;          // this Esc closed a popup; the next one leaves
    go(6);
  }, POPUP_SETTLE_MS);
  return true;
}
