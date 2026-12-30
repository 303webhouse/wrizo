// A NEW BOARD (MOBILE-B; Fable, Dec 27, 3:45 am, from Nick's words: "a new Note, Page, or Board"): it opens blank with one Card ready to type, and is not kept until something is on it. The Board is
// the same row a loose Board born at the desk is; her Card goes to it as every phone note does (./sendNote.ts), so it keeps itself, with the signal gone too.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { DeskTermId } from '../store/lexicon/terms';
import { generateId, saveJournalEntry, softDeleteEntry } from '../store/persistence';
import { keptNote } from './sendNote';

export function PhoneNewBoard({ t, onMade }: { t: (term: DeskTermId) => string; /** the Board stands: the row can offer another Card; null while she has emptied it, for an empty Board is not kept */ onMade: (id: string | null) => void }): ReactNode {
  const [text, setText] = useState('');
  const made = useRef<{ id: string; keeping: ReturnType<typeof keptNote> } | null>(null);
  const now = useRef(''), timer = useRef(0);
  const keep = () => {
    window.clearTimeout(timer.current);
    if (!made.current) {
      if (!now.current.trim()) return;
      const at = new Date().toISOString(), id = generateId();
      saveJournalEntry({ id, text: '', projectId: null, pageType: 'board', boxes: [], source: 'page', origin: 'loose', createdAt: at, updatedAt: at });
      made.current = { id, keeping: keptNote() };
      onMade(id);
    }
    made.current.keeping.keep(now.current, { kind: 'board', id: made.current.id });
  };
  useEffect(() => {
    const away = () => { keep(); made.current?.keeping.leave(); };
    const hidden = () => { if (document.visibilityState === 'hidden') away(); };
    document.addEventListener('visibilitychange', hidden);
    window.addEventListener('pagehide', away);
    return () => {
      document.removeEventListener('visibilitychange', hidden);
      window.removeEventListener('pagehide', away);
      away();
      if (made.current && !now.current.trim()) softDeleteEntry(made.current.id);   // she emptied it again: nothing is on it, so it is not kept
    };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps -- once: leaving the screen is leaving the Board
  return (
    <div className="mc-body mc-boardcards">
      <ul className="mc-wall">
        <li>
          <textarea className="mc-card mc-newcard" data-new-card="" data-curls="" autoFocus aria-label={t('mobileNewCard')} value={text}
            onChange={(e) => { now.current = e.target.value; setText(e.target.value); if (made.current) onMade(now.current.trim() ? made.current.id : null); window.clearTimeout(timer.current); timer.current = window.setTimeout(keep, 600); }} />
        </li>
      </ul>
    </div>
  );
}
