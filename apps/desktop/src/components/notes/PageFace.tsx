// A NOTE THAT IS A PAGE, IN NOTES (MOBILE-B; Fable, Dec 26: "on the computer it stands among the Notes with its drawing small"): her words, her picture, her drawing small, and the day. A press opens
// the Page; Delete (or the right button's Delete) throws it away. It is not chosen with her Cards: the Cards' acts (move, rows, tags) are a Card's.
import { useEffect, useRef, type ReactNode } from 'react';
import { openContextMenu } from '../../store/contextMenu';
import { inkColor, renderThumbnail } from '../../store/ink';
import type { PageNote } from '../../store/notePages';
import { useFileUrl } from '../../store/useFileUrl';

export function PageFace({ note, when, onOpen, onTrash, onMake, label, makes }: { note: PageNote; when: string; onOpen: (id: string) => void; onTrash: (id: string) => void; onMake: (id: string) => void; /** the right button's words */ label: string; makes: string }): ReactNode {
  const picture = useFileUrl(note.file);
  const drawing = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => { if (drawing.current && note.strokes?.length) renderThumbnail(drawing.current, note.strokes, 120, getComputedStyle(drawing.current).color || inkColor()); }, [note.strokes]);
  return (
    <div className="wz-tagview-card wz-noteshome-note wz-noteshome-page" data-note-page={note.id} role="button" tabIndex={0}
      onClick={() => onOpen(note.id)}
      onContextMenu={(e) => { e.preventDefault(); openContextMenu(e.clientX, e.clientY, [...(note.strokes ? [] : [{ label: makes, onSelect: () => onMake(note.id) }]), { label, onSelect: () => onTrash(note.id) }]); }}   // (a note with a drawing is not offered "Make It a Page": as a Page her words would wrap again and her marks would lose theirs)
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(note.id); }
        else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); onTrash(note.id); }
      }}>
      {note.file && (picture ? <img data-note-picture="" src={picture} alt="" /> : <span data-note-picture="" />)}
      {note.words && <div className="wz-noteshome-pagewords">{note.words}</div>}
      {!!note.strokes?.length && <canvas ref={drawing} data-note-drawing="" />}
      <div className="wz-noteshome-foot"><span className="wz-noteshome-when" data-note-when>{when}</span></div>
    </div>
  );
}
