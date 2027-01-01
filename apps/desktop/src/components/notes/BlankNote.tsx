import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useDeskLexicon } from '../../store/deskLexicon';
import { flushNow, getJournalEntry, saveBoardBoxes } from '../../store/persistence';
import { liveBoxes } from '../../store/boxTombstones';
import { addNote, undoNote, type NoteAt } from '../../store/notes';
import { withCardText } from '../../store/textMarks';
import { wall } from '../../reorg/backMenu/PresetRowParts';

// THE BLANK NOTE (the menus, piece P; rule 3: an empty place shows the blank thing itself). Where Notes has nothing to show, one blank note stands first in the room and takes her words at once. Nothing is written before her
// first word; from then on the note is saved as she types, and it stays in this field until she leaves it, so the Card never changes under her hands. Left with no words in it, it goes without a trace.

const write = (at: NoteAt, text: string): void => {
  const board = getJournalEntry(at.boardId);
  if (board) saveBoardBoxes(at.boardId, liveBoxes(board.boxes).map((b) => (b.id === at.boxId ? withCardText(b, text) : b)));
};

/** `at`: the note this field is writing, once there is one. `onMade` is told of it; `onLeave` when she leaves the field. */
/** `waits`: it stands among her notes and waits; with no note anywhere it takes the keys at once. */
export function BlankNote({ at, onMade, onLeave, waits }: { at: NoteAt | null; onMade: (at: NoteAt) => void; onLeave: () => void; waits?: boolean }) {
  const { t } = useDeskLexicon();
  const [words, setWords] = useState('');
  const made = useRef<NoteAt | null>(at);
  made.current = at ?? made.current;
  const field = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const f = field.current;
    if (!f) return;
    f.style.height = 'auto';
    f.style.height = `${f.scrollHeight}px`;
  }, [words]);
  useEffect(() => {
    const hide = () => { if (document.visibilityState === 'hidden') flushNow(); };
    document.addEventListener('visibilitychange', hide);
    return () => { document.removeEventListener('visibilitychange', hide); flushNow(); };
  }, []);

  const type = (next: string) => {
    setWords(next);
    if (made.current) { write(made.current, next); return; }
    const fresh = addNote(next);
    if (!fresh) return;
    made.current = fresh;
    write(fresh, next);   // addNote trims what it is given: her own spacing is put back
    onMade(fresh);
  };
  const leave = () => {
    const note = made.current;
    if (note && !words.trim()) { write(note, ''); undoNote(note, ''); }
    made.current = null;
    setWords('');
    flushNow();
    onLeave();
  };

  return (
    <div className="wz-tagview-card wz-noteshome-note wz-noteshome-blank" data-note-blank="">
      <textarea data-curls="" ref={field} autoFocus={!waits} rows={3} value={words} aria-label={t('notesPlaceholder')} placeholder={t('notesPlaceholder')}
        onChange={(e) => type(e.target.value)} onBlur={leave} onPaste={wall} onDrop={wall}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return;
          if (e.key === 'Escape' || (e.key === 'Enter' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); e.stopPropagation(); e.currentTarget.blur(); }
        }} />
    </div>
  );
}
