import { Fragment, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { useDeskLexicon } from '../../store/deskLexicon';
import { subscribe } from '../../store/persistence';
import { addNote, getNotes, type Note } from '../../store/notes';
import { tagsIn } from '../../store/cardTags';

// FROM THIS PAGE (TRUST, slice 3; the picture wrizors-dec16-notes R2): the first group of the Back menu's Notes tab. The notes she jotted while she was on THIS Page (a note keeps the Page it was made on,
// `fromPage`), newest first, with the + beside the head that is New Note. It reads and writes nothing of its own: the list is getNotes(), the + is the box every door opens, and a row hands its Board back to the tab.
const when = (iso: string | undefined): string => {
  const d = iso ? new Date(iso) : null;
  if (!d || Number.isNaN(d.getTime())) return '';
  return d.toDateString() === new Date().toDateString()
    ? d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    : d.toLocaleDateString([], { month: 'short', day: 'numeric' });
};

/** A note's words with its tags drawn as tags. */
export function noteWords(text: string): ReactNode {
  const at = tagsIn(text);
  if (at.length === 0) return text;
  const out: ReactNode[] = [];
  let i = 0;
  at.forEach((a, k) => {
    out.push(<Fragment key={`w${k}`}>{text.slice(i, a.from)}</Fragment>);
    out.push(<span key={`t${k}`} className="wz-note-tag" data-notes-here-tag="">{text.slice(a.from, a.to)}</span>);
    i = a.to;
  });
  out.push(<Fragment key="end">{text.slice(i)}</Fragment>);
  return out;
}

export function NotesHere({ pageId, onOpen, head, places }: { pageId: string; onOpen: (note: Note) => void; head?: string; places?: { id: string; name: string }[] }) {
  const { t } = useDeskLexicon();
  const [, tick] = useState(0);
  useEffect(() => subscribe(() => tick((n) => n + 1)), []);
  const [words, setWords] = useState('');
  const keep = () => { if (addNote(words, { from: pageId })) setWords(''); };
  // this Page's notes are its Sections' notes too, and each says where it hangs: its Section, when the Page has more than one
  const ids = new Set([pageId, ...(places ?? []).map((p) => p.id)]);
  const here = getNotes().filter((n) => !!n.box.fromPage && ids.has(n.box.fromPage));
  const whereOf = (n: Note): string => ((places?.length ?? 0) > 1 ? places?.find((p) => p.id === n.box.fromPage)?.name || t('reorgUntitled') : when(n.box.madeAt ?? n.box.updatedAt));
  return (
    <section className="wz-notes-here" data-notes-here="">
      {head && <div className="wz-graft-gh wz-notes-here-head"><span data-notes-here-head="">{head}</span></div>}
      {/* first a blank note she can type in at once (Fable, Dec 25, 3:11 am): Enter keeps it, and so does leaving it; a blank one keeps nothing */}
      <textarea className="wz-notes-here-blank" data-notes-here-blank="" rows={2} value={words} aria-label={t('notesPlaceholder')} placeholder={t('notesPlaceholder')}
        onChange={(e) => setWords(e.target.value)} onBlur={keep} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); keep(); } }} />
      {here.length > 0 && (
        <ul className="wz-links-list wz-notes-here-list">
          {here.map((n) => (
            <li key={`${n.boardId}:${n.box.id}`} className="wz-notes-here-item">
              <button type="button" className="wz-notes-here-row" data-notes-here-row="" onClick={() => onOpen(n)}>
                <span className="wz-notes-here-words" data-notes-here-words="">{noteWords((n.box.text ?? '').trim())}</span>
                <span className="wz-notes-here-when" data-notes-here-when="">{whereOf(n)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
