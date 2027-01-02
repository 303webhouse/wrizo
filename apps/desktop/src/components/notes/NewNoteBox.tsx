import { pageHere } from '../../store/pageHere';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import { getJournalEntry, getSystemKind } from '../../store/persistence';
import { useDeskLexicon } from '../../store/deskLexicon';
import { addNote, undoNote, type NoteAt } from '../../store/notes';
import { NEW_NOTE, NOTE_KEPT, noteHere, openNewNote } from '../../store/newNote';
import { onMac } from '../../store/shortcuts';
import { NoteGlyph } from './NoteGlyph';
import { NoteTagList } from './NoteTagList';
import { useTheme } from '../../store/theme';
import { headOf } from '../../reorg/pageHead';
import { cutAtWord } from '../../store/entryText';
import { notePlace, type NotePlace } from '../../nomad/notePlace';

// NEW NOTE (TRUST, slice 1; the picture wrizors-dec16-notes R5): a box over her Page. The Page stays mounted and where it is; Keep puts the note in Notes and puts her caret back. Words she has not kept stay in the box for the next time
// she opens it (held in memory only). Mounted once, at the app's root.

const fromOf = (pathname: string): { id: string; name: string | null } | null => {
  const id = pageHere(pathname);   // a Page made in this visit too: its notes lost their Page (store/pageHere.ts)
  if (!id) return null;
  const e = getJournalEntry(id);
  if (!e || e.deletedAt || e.pageType === 'board' || getSystemKind(e)) return null;
  return { id, name: cutAtWord(headOf(e), 48) || null };
};

/** Where she was: the focused element and, in an editor, its selection. */
interface Spot { el: HTMLElement | null; range: Range | null }
const spotNow = (): Spot => {
  const el = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const sel = window.getSelection();
  const range = el?.isContentEditable && sel && sel.rangeCount && el.contains(sel.getRangeAt(0).startContainer) ? sel.getRangeAt(0).cloneRange() : null;
  return { el, range };
};
const goBack = (spot: Spot): void => {
  if (!spot.el || !spot.el.isConnected) return;
  spot.el.focus({ preventScroll: true });
  const sel = window.getSelection();
  if (spot.range && sel && spot.range.startContainer.isConnected) { sel.removeAllRanges(); sel.addRange(spot.range); }
};

const UNDO_MS = 8000;

// THE KEY: Alt J (Option J on a Mac, which types a character for it, so it is matched on the key itself and the character is stopped). From her Page, a Card or nowhere in particular; never from any other field.
const FIELD = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])';
const HERS = '.forward-only-editor, .script-el, .board-popup-editor';
const isTheKey = (e: KeyboardEvent): boolean => {
  if (e.code !== 'KeyJ' || !e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.repeat || e.isComposing) return false;
  const at = e.target instanceof Element ? e.target : null;
  return !at?.closest(FIELD) || !!at.closest(HERS);
};

// NEW NOTE'S OWN KEY (Fable, Dec 30): Alt N, and Control Option N on a Mac. Ctrl N is the browser's own (a new window) and stays for the desktop app.
const isNewKey = (e: KeyboardEvent): boolean => {
  if (e.code !== 'KeyN' || !e.altKey || e.metaKey || e.shiftKey || e.repeat || e.isComposing || e.ctrlKey !== onMac()) return false;
  const at = e.target instanceof Element ? e.target : null;
  return !at?.closest(FIELD) || !!at.closest(HERS);
};
/** The Page or Board she is on, if a note can hang from it (not Notes, the Trash or another built-in place). */
const hereForNote = (pathname: string): string | null => {
  const id = pageHere(pathname), e = id ? getJournalEntry(id) : null;
  return id && e && !e.deletedAt && !getSystemKind(e) ? id : null;
};

export function NewNoteBox() {
  const { t } = useDeskLexicon();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [words, setWords] = useState('');
  const [kept, setKept] = useState<{ at: NoteAt; text: string } | null>(null);
  const spot = useRef<Spot>({ el: null, range: null });
  const field = useRef<HTMLTextAreaElement>(null);
  // NOMAD: the box opens by her caret and the page is not dimmed (the Wrizors' picture 08b); every other theme, and Nomad with no caret on a page, opens it in the middle
  const theme = useTheme();
  const box = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<NotePlace | null>(null);
  const caretTo = useRef<number | null>(null);   // where her caret goes once a picked tag is written

  useEffect(() => {
    const on = () => { setOpen((was) => { if (!was) spot.current = spotNow(); return true; }); };
    window.addEventListener(NEW_NOTE, on);
    return () => window.removeEventListener(NEW_NOTE, on);
  }, []);
  useEffect(() => {
    const on = (e: KeyboardEvent) => { if (!isTheKey(e)) return; e.preventDefault(); openNewNote(); };
    window.addEventListener('keydown', on, true);
    return () => window.removeEventListener('keydown', on, true);
  }, []);
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (!isNewKey(e)) return;
      e.preventDefault();
      const here = hereForNote(pathname), sel = window.getSelection();
      const chosen = sel && !sel.isCollapsed && sel.anchorNode?.parentElement?.closest(HERS) ? sel.toString() : '';
      if (here) noteHere(here, chosen); else openNewNote();
    };
    window.addEventListener('keydown', on, true);
    return () => window.removeEventListener('keydown', on, true);
  }, [pathname]);
  useEffect(() => {
    const on = (e: Event) => setKept((e as CustomEvent<{ at: NoteAt; text: string }>).detail);
    window.addEventListener(NOTE_KEPT, on);
    return () => window.removeEventListener(NOTE_KEPT, on);
  }, []);
  useLayoutEffect(() => {
    const b = box.current;
    if (!open || theme !== 'nomad' || !b) { setPlace(null); return; }
    const r = spot.current.range, line = r ? r.getClientRects()[0] ?? r.startContainer.parentElement?.getBoundingClientRect() ?? null : null;
    setPlace(notePlace(line, b.offsetWidth, b.offsetHeight));
  }, [open, theme]);
  useEffect(() => {
    if (!open) return undefined;
    const f = field.current;
    if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); }
    // what is under the box takes no key and no click while it is open
    const root = document.getElementById('root');
    root?.setAttribute('inert', '');
    return () => { root?.removeAttribute('inert'); goBack(spot.current); };
  }, [open]);
  useEffect(() => {
    if (!kept) return undefined;
    const h = setTimeout(() => setKept(null), UNDO_MS);
    return () => clearTimeout(h);
  }, [kept]);

  useEffect(() => {
    const f = field.current;
    if (caretTo.current !== null && f) { f.focus(); f.setSelectionRange(caretTo.current, caretTo.current); caretTo.current = null; }
  }, [words]);

  const from = open ? fromOf(pathname) : null;
  const keep = useCallback(() => {
    const at = addNote(words, { from: fromOf(pathname)?.id ?? null });
    if (!at) return;
    setKept({ at, text: words });
    setWords('');
    setOpen(false);
  }, [words, pathname]);
  const undo = () => {
    if (!kept) return;
    if (undoNote(kept.at, kept.text)) setWords((now) => now || kept.text);
    setKept(null);
  };

  return createPortal(
    <>
      {open && (
        <div className="wz-note-veil" data-by-caret={place ? '' : undefined} onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
          <div ref={box} className="wz-note-box wz-win wz-win-lg" style={place ? { position: 'fixed', left: place.left, top: place.top } : undefined} role="dialog" aria-modal="true" aria-label={t('notesNew')} data-new-note=""
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.nativeEvent.isComposing) return;
              if (e.key === 'Escape') { e.preventDefault(); setOpen(false); }
              else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); keep(); }
            }}>
            <div className="wz-note-head">
              <NoteGlyph />
              <span className="wz-note-title">{t('notesNew')}</span>
              <span className="wz-note-to">{t('drawerPlaceNotes')}</span>
              <button type="button" className="wz-note-close" data-new-note-close="" aria-label={t('notesClose')} title={t('notesClose')} onClick={() => setOpen(false)}>
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </div>
            <textarea data-curls="" ref={field} className="wz-note-field" rows={5} value={words} aria-label={t('notesPlaceholder')} placeholder={t('notesPlaceholder')} onChange={(e) => setWords(e.target.value)} />
            <NoteTagList field={field} words={words} onPick={(next, caret) => { caretTo.current = caret; setWords(next); }} />
            <div className="wz-note-foot">
              {from ? (
                <span className="wz-note-from" data-new-note-from="" title={t('notesFrom').replace('{name}', () => from.name ?? t('reorgUntitled'))}>
                  <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M7 3h7l4 4v14H7z" /><path d="M14 3v4h4" /></svg>
                  <span className="wz-note-from-name">{from.name ?? t('reorgUntitled')}</span>
                </span>
              ) : null}
              <button type="button" className="wz-note-keep wz-win-go" data-new-note-keep="" disabled={!words.trim()} onClick={keep}>
                {t('notesKeep')} <kbd aria-hidden="true">Ctrl &#8629;</kbd>
              </button>
            </div>
          </div>
        </div>
      )}
      {kept && !open && (
        <div className="wz-note-line" role="status" data-notes-kept="">
          <span>{t('notesKept')}</span>
          <button type="button" data-notes-undo="" onMouseDown={(e) => e.preventDefault()} onClick={undo}>{t('graftUndo')}</button>
        </div>
      )}
    </>,
    document.body,
  );
}
