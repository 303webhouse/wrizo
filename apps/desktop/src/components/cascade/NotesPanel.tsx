import { useEffect, useState } from 'react';
import { useDeskLexicon } from '../../store/deskLexicon';
import { getNotes } from '../../store/notes';
import { openNewNote } from '../../store/newNote';
import { offerTags } from '../../store/cardTags';
import { tagList } from '../../store/tagOps';
import { notesIn } from '../../store/notesGate';
import { newSince, notesOpenedAt, markNotesOpened } from '../../store/notesOpened';
import { useTheme } from '../../store/theme';
import { openNotesBoard, type CascadeContext } from './shared';
import { NoteGlyph } from '../notes/NoteGlyph';

// NOTES, the rail's pop-out (TRUST, slice 1; INK, slice 2; the picture wrizors-dec16-notes R1), in the Journal pop-out's place: New Note, a search of her notes ("#" lists her tags), her Tags, her newest notes with how many are new, Open Notes.
const when = (iso: string | undefined): string => {
  const d = iso ? new Date(iso) : null;
  if (!d || Number.isNaN(d.getTime())) return '';
  return d.toDateString() === new Date().toDateString()
    ? d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    : d.toLocaleDateString([], { month: 'short', day: 'numeric' });
};
const fill = (s: string, n: number): string => s.replace('{n}', String(n));
const MOST = 8;   // rows a search or a tag list shows at once

export function NotesPanel({ navigate }: CascadeContext) {
  const { t } = useDeskLexicon();
  const theme = useTheme();
  const tagsOn = notesIn(theme);
  const [q, setQ] = useState('');
  const [tagsOpen, setTagsOpen] = useState(false);
  // the first time any door reads it there is nothing new: it makes the stamp that later notes are counted from
  useEffect(() => { if (notesOpenedAt() === null) markNotesOpened(); }, []);
  const all = getNotes();
  const tags = tagsOn ? tagList() : [];
  const word = q.trim().toLowerCase();
  const asTags = tagsOn && word.startsWith('#');
  const shown = asTags ? [] : word ? all.filter((n) => (n.box.text ?? '').toLowerCase().includes(word)).slice(0, MOST) : all.slice(0, 4);
  const listed = asTags ? offerTags(tags, word.slice(1), MOST).tags : tagsOpen ? tags.slice(0, 12) : [];
  const fresh = word ? 0 : newSince(all.map((n) => n.box.madeAt ?? n.box.updatedAt));
  const openTag = (tag: string) => navigate(`/tags/${encodeURIComponent(tag)}`);
  return (
    <div className="wz-cascade-panel-body">
      <button type="button" className="wz-cascade-action wz-notes-new" data-notes-new="" onClick={openNewNote}><NoteGlyph size={16} /><span>{t('notesNew')}</span></button>
      {/* no note yet: the one press stands alone; a box to search nothing, a zero and a head over nothing do not (Fable, Dec 26) */}
      {(all.length > 0 || (tagsOn && tags.length > 0)) && <div className="wz-notes-search">
        <input type="text" data-notes-search="" autoComplete="off" value={q} aria-label={t('notesSearch')} placeholder={t('notesSearch')} onChange={(e) => setQ(e.target.value)} />
        {tagsOn && <span className="wz-notes-search-hint" data-notes-search-hint="" aria-hidden="true">#</span>}
      </div>}
      {tagsOn && tags.length > 0 && (
        <button type="button" className="wz-cascade-action wz-notes-tags" data-notes-tags="" aria-expanded={tagsOpen} onClick={() => { setQ(''); setTagsOpen((v) => !v); }}>
          <span>{t('reorgSearchTags')}</span><span className="wz-notes-tags-count">{tags.length}</span><span aria-hidden="true">{tagsOpen ? '\u2304' : '\u203a'}</span>
        </button>
      )}
      {!word && all.length > 0 && (
        <div className="wz-notes-newest">
          <span>{t('notesNewest')}</span>
          {fresh > 0 && <span className="wz-notes-new-count" data-notes-new-count="">{fill(t('notesNewCount'), fresh)}</span>}
        </div>
      )}
      {!word && fresh > 0 && <p className="wz-notes-new-line" data-notes-new-line="">{t('notesNewLine')}</p>}
      {listed.length > 0 && (
        <div className="wz-cascade-list wz-notes-tag-list">
          {listed.map((tag) => (
            <div key={tag.key} className="wz-cascade-list-item">
              <button type="button" className="wz-cascade-list-title wz-notes-row" data-notes-tag={tag.key} onClick={() => openTag(tag.tag)}>
                <span className="wz-notes-row-words">#{tag.tag}</span>
                <span className="wz-notes-row-when" data-notes-tag-count="">{tag.count}</span>
              </button>
            </div>
          ))}
        </div>
      )}
      {!(tagsOpen && !word) && (
        <div className="wz-cascade-list wz-notes-list">
          {!!word && shown.length === 0 && !asTags && <div className="wz-cascade-empty">{t('notesNoMatch')}</div>}
          {asTags && listed.length === 0 && <div className="wz-cascade-empty">{t('notesNoMatch')}</div>}
          {shown.map((n) => (
            <div key={`${n.boardId}:${n.box.id}`} className="wz-cascade-list-item">
              <button type="button" className="wz-cascade-list-title wz-notes-row" data-notes-row="" onClick={() => navigate(`/page/${n.boardId}`)}>
                <span className="wz-notes-row-words">{(n.box.text ?? '').trim().split('\n')[0]}</span>
                <span className="wz-notes-row-when">{when(n.box.madeAt ?? n.box.updatedAt)}</span>
              </button>
            </div>
          ))}
        </div>
      )}
      {all.length > 0 && <div className="wz-cascade-panel-footer">
        <button type="button" className="wz-cascade-link" data-notes-open="" onClick={() => openNotesBoard(navigate)}>{t('notesOpen')}</button>
      </div>}
    </div>
  );
}
