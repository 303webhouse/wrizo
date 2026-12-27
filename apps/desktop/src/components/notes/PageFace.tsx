// A NOTE THAT IS A PAGE, IN NOTES (MOBILE-B; Fable, Dec 26: "on the computer it stands among the Notes with its drawing small"): her words, her picture, her drawing small, and the day. A press opens
// the Page; Delete (or the right button's Delete) throws it away. It is not chosen with her Cards: the Cards' acts (move, rows, tags) are a Card's.
import { useEffect, useRef, type ReactNode } from 'react';
import { openContextMenu } from '../../store/contextMenu';
import { inkColor, renderThumbnail } from '../../store/ink';
import type { PageNote } from '../../store/notePages';
import type { Stroke } from '../../types';
import { useFileUrl } from '../../store/useFileUrl';

/** Her strokes as a small card shows them: her teal and red stay teal and red (the lighter pair where the card's letters are light, so the card is dark); her dark ink is the card's letters. */
function cardInks(canvas: HTMLCanvasElement, strokes: Stroke[], letters: string): Stroke[] {
  const [r = 0, g = 0, b = 0] = (letters.match(/[\d.]+/g) ?? []).map(Number), dark = 0.2126 * r + 0.7152 * g + 0.0722 * b > 128, css = getComputedStyle(canvas);
  return strokes.map((s) => {
    if (s.ink !== 'sea' && s.ink !== 'oxblood') return s.ink ? { ...s, ink: undefined } : s;
    const lit = dark ? css.getPropertyValue(`--lit-${s.ink}`).trim() : '';
    return lit && !s.hex ? { ...s, hex: lit } : s;
  });
}

export function PageFace({ note, when, onOpen, onTrash, onMake, label, makes }: { note: PageNote; when: string; onOpen: (id: string) => void; onTrash: (id: string) => void; onMake: (id: string) => void; /** the right button's words */ label: string; makes: string }): ReactNode {
  const picture = useFileUrl(note.file);
  const drawing = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => { const c = drawing.current; if (!c || !note.strokes?.length) return; const letters = getComputedStyle(c).color || inkColor(); renderThumbnail(c, cardInks(c, note.strokes, letters), 120, letters); }, [note.strokes]);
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
