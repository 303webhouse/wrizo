import { useDeskLexicon } from '../../store/deskLexicon';
import { getNotes } from '../../store/notes';
import { openNewNote } from '../../store/newNote';
import { openNotesBoard, type CascadeContext } from './shared';
import { NoteGlyph } from '../notes/NoteGlyph';

// NOTES, the rail's pop-out (TRUST, slice 1; the picture wrizors-dec16-notes R1), in the Journal pop-out's place: New Note, her newest notes, Open Notes.
const when = (iso: string | undefined): string => {
  const d = iso ? new Date(iso) : null;
  if (!d || Number.isNaN(d.getTime())) return '';
  return d.toDateString() === new Date().toDateString()
    ? d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    : d.toLocaleDateString([], { month: 'short', day: 'numeric' });
};

export function NotesPanel({ navigate }: CascadeContext) {
  const { t } = useDeskLexicon();
  const newest = getNotes().slice(0, 4);
  return (
    <div className="wz-cascade-panel-body">
      <button type="button" className="wz-cascade-action wz-notes-new" data-notes-new="" onClick={openNewNote}><NoteGlyph size={16} /><span>{t('notesNew')}</span></button>
      <div className="wz-cascade-list wz-notes-list">
        {newest.length === 0 && <div className="wz-cascade-empty">{t('notesNone')}</div>}
        {newest.map((n) => (
          <div key={`${n.boardId}:${n.box.id}`} className="wz-cascade-list-item">
            <button type="button" className="wz-cascade-list-title wz-notes-row" data-notes-row="" onClick={() => navigate(`/page/${n.boardId}`)}>
              <span className="wz-notes-row-words">{(n.box.text ?? '').trim().split('\n')[0]}</span>
              <span className="wz-notes-row-when">{when(n.box.madeAt ?? n.box.updatedAt)}</span>
            </button>
          </div>
        ))}
      </div>
      <div className="wz-cascade-panel-footer">
        <button type="button" className="wz-cascade-link" data-notes-open="" onClick={() => openNotesBoard(navigate)}>{t('notesOpen')}</button>
      </div>
    </div>
  );
}
