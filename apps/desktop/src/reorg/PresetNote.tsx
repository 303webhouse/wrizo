import { useEffect, useRef, type ReactNode } from 'react';
import { DrawerNote } from '../components/DrawerNote';
import { useDeskLexicon } from '../store/deskLexicon';
import type { PresetNote } from './presetNotes';

// THE "?" BESIDE A NEW PRESET (PRESETS-B item 3, Nov 23): the app's own pressable DrawerNote (a button the keyboard reaches and Enter or Space opens; Escape or a press elsewhere closes it; never hover-only; an overlay that displaces nothing),
// one in the PLAN tab's Presets list and one in the PARTS menu's preset list. Its words are the note's lexicon keys (presetNotes.ts): in a line, what it does, the example, the credit, the line the "?" must say, the old names.
// A *starred* span in a word is italic (a book's title in a credit).
export const emph = (s: string): ReactNode[] => s.split(/(\*[^*]+\*)/).map((p, i) => (/^\*[^*]+\*$/.test(p) ? <em key={i}>{p.slice(1, -1)}</em> : p));

// THE NOTE ESCAPES THE MENU (Nov 23, 7:28 pm, Fable: "YES to the escape rule"): both lists scroll (the PARTS menu is an overflow box), so a note drawn inside them was clipped to a sliver at the box's edge. The stylesheet makes the pop position:fixed (a fixed box
// is not clipped by an ancestor's overflow); this places it, from the "?" button's rect, below the button, and keeps its whole box inside the window: clamped left and right, flipped above the button when it would run off the bottom, scrolled inside itself if the window is shorter than it.
const EDGE = 8;
// a list that scrolls paints its own scroll bar over whatever lies under it, a fixed note too: the note stops at that list's inner edge (Fable, Dec 27: at 1366 the bar lay over the last six pixels)
function innerRight(from: HTMLElement): number {
  for (let el = from.parentElement; el && el !== document.body; el = el.parentElement) {
    if (el.scrollHeight <= el.clientHeight || !/auto|scroll/.test(getComputedStyle(el).overflowY)) continue;
    const r = el.getBoundingClientRect();
    return r.left + (el.clientLeft + el.clientWidth) * (el.offsetWidth ? r.width / el.offsetWidth : 1);
  }
  return window.innerWidth;
}
function place(root: HTMLElement) {
  const pop = root.querySelector<HTMLElement>('[role="note"]');
  const btn = root.querySelector<HTMLElement>('.wz-drawer-note-btn');
  if (!pop || !btn) return;
  const b = btn.getBoundingClientRect();
  // the chrome scale zooms the drawers (Machina, 1366 up: 23-reorg-top.css "a zoomed box's own left and top scale too"): the box's own pixels are k viewport pixels, so sizes are measured and offsets written in its own
  const k = pop.offsetWidth ? pop.getBoundingClientRect().width / pop.offsetWidth : 1;
  const room = window.innerHeight - 2 * EDGE;
  pop.style.maxHeight = room / k + 'px';
  pop.style.overflowY = 'auto';
  const w = pop.offsetWidth * k, h = pop.offsetHeight * k;   // viewport pixels
  const left = Math.max(EDGE, Math.min(b.left, Math.min(window.innerWidth - EDGE, innerRight(root)) - w));
  let top = b.bottom + 4;
  if (top + h > window.innerHeight - EDGE) top = Math.max(EDGE, b.top - 4 - h);
  pop.style.left = left / k + 'px';
  pop.style.top = top / k + 'px';
  pop.style.right = 'auto';
  // a fixed box inside a panel that has been moved is laid out from that panel, not from the window, and came out far off the screen (the Plan's list in the menu's head): set it right by where it landed
  const at = pop.getBoundingClientRect();
  if (Math.abs(at.left - left) > 1 || Math.abs(at.top - top) > 1) { pop.style.left = (2 * left - at.left) / k + 'px'; pop.style.top = (2 * top - at.top) / k + 'px'; }
}

/** A preset's "?" words, line by line: shared by the "?" pop here and by the door cards' note, which opens in place (reorg/doors/NewDoors.tsx). */
export function NoteBody({ note }: { note: PresetNote }) {
  const { t } = useDeskLexicon();
  const label = (k: Parameters<typeof t>[0]) => <><strong>{t(k)}</strong>{': '}</>;
  return (
    <>
      <span className="reorg-preset-note-line" data-note-part="line"><strong>{emph(t(note.line))}</strong></span><br />
      <span className="reorg-preset-note-line" data-note-part="does">{emph(t(note.does))}</span>
      {note.eg && <><br /><span className="reorg-preset-note-line" data-note-part="eg">{label('reorgPreNoteEg')}{emph(t(note.eg))}</span></>}
      {note.names && <><br /><span className="reorg-preset-note-line" data-note-part="names">{label('reorgPreNoteNames')}{emph(t(note.names))}</span></>}
      {note.must && <><br /><span className="reorg-preset-note-line" data-note-part="must">{emph(t(note.must))}</span></>}
      {note.credit && <><br /><span className="reorg-preset-note-line" data-note-part="credit">{label('reorgPreNoteCredit')}{emph(t(note.credit))}</span></>}
    </>
  );
}

export function PresetNoteButton({ id, name, note }: { id: string; name: string; note: PresetNote }) {
  const { t } = useDeskLexicon();
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const go = () => place(root);
    const mo = new MutationObserver(go);   // the pop mounts when the "?" opens: placed before it is painted
    mo.observe(root, { childList: true, subtree: true });
    window.addEventListener('resize', go);
    window.addEventListener('scroll', go, true);
    return () => { mo.disconnect(); window.removeEventListener('resize', go); window.removeEventListener('scroll', go, true); };
  }, []);
  return (
    <span ref={ref} className="reorg-preset-note" data-preset-note={id}>
      <DrawerNote label={t('reorgPreNoteLabel').replace('{name}', name)}>
        <NoteBody note={note} />
      </DrawerNote>
    </span>
  );
}
