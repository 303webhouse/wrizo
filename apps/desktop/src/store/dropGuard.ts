// AN OUTSIDE DROP NEVER LEAVES WRIZO (Fable, Dec 4, 12:53 am). The browser's own answer to a link or a file dropped where nothing takes it is to open it, in place of the app.
// This refuses that one default and nothing else. A drop some part of Wrizo takes has already been cancelled by the time it reaches the window, and is left as it is; words
// dropped into a field still land there; a drag of Wrizo's own kinds is not looked at, nor is an event a script made (no answer of the browser's is behind one). Nothing is
// read from the drag, kept or sent.

/** The kinds a browser will open: files, an address, and plain words (which may be one). */
const OPENABLE = ['Files', 'text/uri-list', 'text/plain'];
const WORD_FIELDS = 'textarea, input:not([type]), input[type="text"], input[type="search"], input[type="url"], input[type="email"], input[type="password"], input[type="tel"], input[type="number"]';

const elementAt = (t: EventTarget | null): Element | null => (t instanceof Element ? t : t instanceof Node ? t.parentElement : null);

/** A place the browser puts dropped words itself: an editable region, or a field that is open for typing. */
function takesWords(el: Element | null): boolean {
  if (!el) return false;
  if (el instanceof HTMLElement && el.isContentEditable) return true;
  const field = el.closest(WORD_FIELDS) as HTMLInputElement | HTMLTextAreaElement | null;
  return !!field && !field.disabled && !field.readOnly;
}

function guard(e: DragEvent): void {
  if (!e.isTrusted || e.defaultPrevented) return;                   // made by a script, or a part of Wrizo has it
  const types = e.dataTransfer?.types;
  if (!types || !OPENABLE.some((k) => types.includes(k))) return;   // nothing a browser would open
  const el = elementAt(e.target);
  if (el?.closest('input[type="file"]')) return;                    // a file picker takes its own files
  const field = takesWords(el);
  if (field && !types.includes('Files')) return;                    // words into a field are the browser's own to place
  e.preventDefault();
  // Over a field a FILE is still "accepted", so that the drop reaches the field's own listeners (a writing surface says why it refuses) and is cancelled there or here.
  // Anywhere else the pointer says it cannot be dropped, and no drop happens.
  if (!field && e.type === 'dragover' && e.dataTransfer) e.dataTransfer.dropEffect = 'none';
}

let installed = false;

/** Once per page, before the first render: both of the app's entries call it. */
export function installDropGuard(): void {
  if (installed) return;
  installed = true;
  window.addEventListener('dragover', guard);
  window.addEventListener('drop', guard);
}
