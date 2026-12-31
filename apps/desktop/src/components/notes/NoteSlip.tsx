// A NOTE FROM HER PHONE SAYS SO WHEN IT IS OPENED AT THE COMPUTER (Nick, Dec 30, 5:26 pm: Continue had opened his own note on a whole Page, in the phone's narrow lines, with its two inks among his words, and he took it for a
// broken page). The note is a slip of the phone's width on a mat as wide as a Page (styles/14-ink-tab.css); beside its head one line says what it is, and one press makes it a Page: only its type goes, her words and her drawing stay
// as they are, and Undo gives the note back. The line goes with the bars while she writes.
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon } from '../../store/deskLexicon';

const STAYS_MS = 9000;

export function NoteSlip({ note, name, turn }: { /** it is a note still */ note: boolean; name: string; turn: (note: boolean) => void }) {
  const { t } = useDeskLexicon();
  const [made, setMade] = useState(false);
  useEffect(() => {
    if (!made) return undefined;
    const off = (): void => setMade(false), timer = window.setTimeout(off, STAYS_MS);
    return () => window.clearTimeout(timer);
  }, [made]);
  if (note) return (
    <aside className="wz-note-slip chrome-fade desk-dissolve" data-note-slip="" contentEditable={false}>
      <p>{t('noteFromPhone')}</p>
      <button type="button" data-note-make="" onMouseDown={(e) => e.preventDefault()} onClick={() => { setMade(true); turn(false); }}>{t('copyMakePage')}</button>
    </aside>
  );
  if (!made || typeof document === 'undefined') return null;
  return createPortal(
    <div className="action-toast wz-fill-done" data-shown="true" data-note-made="" role="status" onMouseDown={(e) => e.preventDefault()}>
      <span>{t('copyMade').replace('{name}', name)}</span>
      <button type="button" data-note-undo="" onClick={(e) => { e.stopPropagation(); setMade(false); turn(true); }}>{t('copyUndo')}</button>
    </div>,
    document.body,
  );
}
