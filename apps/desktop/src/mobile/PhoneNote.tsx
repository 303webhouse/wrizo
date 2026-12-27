// THE NOTE, WHERE THE APP OPENS (MOBILE-B; Fable's phone brief, Dec 26, sections 1, 3 and 4). Blank, the cursor on the first line: no Send, no title, no box. It keeps itself (sendNote.keptNote) and goes up
// when she leaves it or puts the app away. Back within ten minutes she finds the same Note; after that, a blank one, and the old one is in Notes. "Kept in Notes" says where it goes and, pressed, where
// else it can. A small plus starts a fresh one once this one has something on it. A picture from the row lands on the Note she is on. ONE SHEET: her words and her ink. A pen draws with no button; a
// finger draws only while Draw is lit, two fingers then move, and a palm beside the pen draws nothing. Recording is not built yet.
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import type { DeskTermId } from '../store/lexicon/terms';
import type { Stroke, StrokeInk } from '../types';
import { getCurrentUser } from '../store/currentUser';
import { getJournalEntry } from '../store/persistence';
import { fileUrl } from '../store/files';
import { renderStroke } from '../store/ink';
import { Icon } from './icons';
import { useBackCloses } from './backCloses';
import { findMobileBoard } from './mobileBoard';
import { NOTE_KEY_PREFIX, type NotePhoto, type NoteTarget } from './noteQueue';
import { notePictureLine } from './phonePage';
import { PHOTO_NAME, redrawPhoto } from './photo';
import { RowMark } from './rowMarks';
import { keptNote } from './sendNote';
import { allBoardLines, boardName, onDeskDoc, placesFor } from './shelf';

const TEN = 10 * 60 * 1000;
type Was = { id: string; text: string; to: NoteTarget; photo?: NotePhoto; strokes?: Stroke[]; at: number };
type Tool = StrokeInk | 'eraser';
const INKS: Array<[StrokeInk, DeskTermId]> = [['walnut', 'inkWalnut'], ['oxblood', 'inkOxblood'], ['sea', 'inkSea']];
const EDGE = 20;   // the outer edge of both sides is the phone's own Back

const read = (key: string | null): Was | null => {
  try {
    const v = JSON.parse((key && localStorage.getItem(key)) || 'null') as Was | null;
    return v && typeof v.id === 'string' && typeof v.text === 'string' && Date.now() - v.at < TEN ? v : null;
  } catch { return null; }
};

export function PhoneNote({ t, untitled, notesName, fresh, onStood, quiet, drawing, onDrawing, shot, onShot, onFresh, onLost }: {
  t: (term: DeskTermId) => string; untitled: string; notesName: string;
  /** she asked for a new one: the last is not taken up again */ fresh: boolean; onStood: () => void;
  /** no keyboard: she came for the camera, or to draw */ quiet: boolean;
  /** the row's Draw is lit */ drawing: boolean; onDrawing: (on: boolean) => void;
  shot: File | null; onShot: () => void; onFresh: () => void; onLost: (why: DeskTermId) => void;
}): ReactNode {
  const account = getCurrentUser()?.id;
  const key = account ? NOTE_KEY_PREFIX + account : null;
  const was = useMemo(() => (fresh ? null : read(key)), []);   // eslint-disable-line react-hooks/exhaustive-deps -- as she found it, once
  const keeping = useRef<ReturnType<typeof keptNote> | null>(null);
  if (!keeping.current) { keeping.current = keptNote({ asPage: true }); if (was) keeping.current.resume(was.id, was.text, was.to, was.photo, was.strokes); }
  const [text, setText] = useState(was?.text ?? '');
  const [place, setPlace] = useState<NoteTarget>(was?.to ?? { kind: 'unfiled' });
  const [picture, setPicture] = useState<string | null>(null);
  useEffect(() => { if (was?.photo) void fileUrl(was.photo.file).then((url) => { if (url) setPicture(url); }); }, []);   // eslint-disable-line react-hooks/exhaustive-deps -- the picture of the one she was on
  const [strokes, setStrokes] = useState<Stroke[]>(was?.strokes ?? []);
  const [tool, setTool] = useState<Tool>('walnut');
  const [says, setSays] = useState<DeskTermId | null>(null);
  const [choosing, setChoosing] = useState(false);
  const shutPlaces = useBackCloses(choosing, () => setChoosing(false));   // Back closes "Kept in" and the Note stays
  const something = !!text.trim() || !!picture || strokes.length > 0;
  const now = useRef({ text, place, something, strokes });
  now.current = { text, place, something, strokes };
  const gone = useRef(false);

  // where she was, for ten minutes: the Note's own id, its words, drawing and place, on this phone only and only under her account (it goes at sign-out with what waits)
  const remember = () => {
    if (!key) return;
    const at = keeping.current!.at(), n = now.current;
    try {
      if (!at || !(n.text.trim() || at.photo || n.strokes.length)) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify({ id: at.id, text: n.text, to: n.place, ...(at.photo ? { photo: at.photo } : {}), ...(n.strokes.length ? { strokes: n.strokes } : {}), at: Date.now() } satisfies Was));
    } catch { /* storage full: the note itself is on the queue */ }
  };

  const placeKey = JSON.stringify(place);
  useEffect(() => { if (!keeping.current!.keep(text, place)) setSays('mobileNotKept'); remember(); }, [text, placeKey]);   // eslint-disable-line react-hooks/exhaustive-deps -- the place by its value
  useEffect(() => {
    onStood();
    gone.current = false;
    const left = () => { remember(); keeping.current!.leave(); };
    // put away and brought back: within ten minutes it is as she left it; after that, a blank one (the old one has gone up and is in Notes)
    let away = 0;
    const putAway = () => {
      if (document.visibilityState === 'hidden') { away = Date.now(); left(); return; }
      if (away && Date.now() - away >= TEN && now.current.something) onFresh();
      away = 0;
    };
    document.addEventListener('visibilitychange', putAway);
    window.addEventListener('pagehide', left);
    return () => { gone.current = true; document.removeEventListener('visibilitychange', putAway); window.removeEventListener('pagehide', left); left(); };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps -- once: leaving the screen is leaving the note

  // ---- her ink: the sheet is measured, the strokes are in its widths (as on every Page), and the canvas lies over the words without taking a finger from them ----
  const sheet = useRef<HTMLDivElement | null>(null);
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const words = useRef<HTMLTextAreaElement | null>(null);
  const live = useRef<{ id: number; stroke: Stroke } | null>(null);
  const penDown = useRef(false);
  const touches = useRef(new Map<number, number>());   // each finger's height on the glass
  const two = useRef(false);
  const lit = useRef(drawing);
  lit.current = drawing;
  const paint = () => {
    const c = canvas.current, s = sheet.current;
    if (!c || !s) return;
    const w = s.clientWidth, h = s.offsetHeight, k = window.devicePixelRatio || 1;
    if (!w || !h) return;
    if (c.width !== Math.round(w * k) || c.height !== Math.round(h * k)) { c.width = Math.round(w * k); c.height = Math.round(h * k); c.style.height = `${h}px`; }
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const ink = getComputedStyle(c).color;
    for (const stroke of live.current ? [...now.current.strokes, live.current.stroke] : now.current.strokes) renderStroke(ctx, stroke, w, ink);
  };
  // her words take the height they need (they and her ink move together), and the canvas the sheet's
  useLayoutEffect(() => { const ta = words.current; if (ta) { ta.style.height = 'auto'; ta.style.height = `${ta.scrollHeight}px`; } paint(); });
  useEffect(() => {
    const s = sheet.current;
    if (!s) return;
    const watch = new ResizeObserver(paint);
    watch.observe(s);
    // a pen, or a finger while Draw is lit, draws: the phone must not scroll or bring the keyboard up under it
    const hold = (e: TouchEvent) => { if (penDown.current || (lit.current && !(e.target as HTMLElement).closest('button'))) e.preventDefault(); };
    s.addEventListener('touchstart', hold, { passive: false });
    s.addEventListener('touchmove', hold, { passive: false });
    return () => { watch.disconnect(); s.removeEventListener('touchstart', hold); s.removeEventListener('touchmove', hold); };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps -- once; they read the refs
  useEffect(() => { if (drawing) (document.activeElement as HTMLElement | null)?.blur?.(); }, [drawing]);
  const commit = (next: Stroke[]) => {
    now.current = { ...now.current, strokes: next, something: !!now.current.text.trim() || !!picture || next.length > 0 };
    setStrokes(next);
    if (!keeping.current!.strokes(next)) setSays('mobileNotKept');
    remember();
  };
  const point = (e: { clientX: number; clientY: number; pressure: number }) => {
    const r = sheet.current!.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.width, p: e.pressure || 0.5 };
  };
  const down = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    if (e.pointerType === 'touch') {
      if (penDown.current) { e.preventDefault(); return; }   // her palm, while the pen is down
      touches.current.set(e.pointerId, e.clientY);
      if (lit.current && touches.current.size > 1) { two.current = true; live.current = null; paint(); return; }   // two fingers move: the line the first had begun goes
    }
    if (!(e.pointerType === 'pen' || lit.current) || two.current || live.current) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.pointerType === 'touch' && (e.clientX < EDGE || e.clientX > window.innerWidth - EDGE)) return;
    e.preventDefault();
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* a pointer already gone */ }
    if (e.pointerType === 'pen') penDown.current = true;
    live.current = { id: e.pointerId, stroke: tool === 'eraser' ? { points: [point(e)], eraser: true } : { points: [point(e)], tip: 'pen', nib: 'broad', ink: tool } };
    paint();
  };
  const move = (e: ReactPointerEvent<HTMLDivElement>) => {
    const at = e.pointerType === 'touch' ? touches.current.get(e.pointerId) : undefined;
    if (at !== undefined) {
      touches.current.set(e.pointerId, e.clientY);
      if (two.current) { window.scrollBy(0, (at - e.clientY) / Math.max(1, touches.current.size)); return; }
    }
    const l = live.current;
    if (!l || l.id !== e.pointerId) return;
    e.preventDefault();
    const all = e.nativeEvent.getCoalescedEvents?.() ?? [];
    for (const each of all.length ? all : [e.nativeEvent]) l.stroke.points.push(point(each));
    paint();
  };
  const up = (e: ReactPointerEvent<HTMLDivElement>) => {
    touches.current.delete(e.pointerId);
    if (!touches.current.size) two.current = false;
    if (e.pointerType === 'pen') penDown.current = false;
    const l = live.current;
    if (!l || l.id !== e.pointerId) return;
    live.current = null;
    if (e.type === 'pointercancel') { paint(); return; }
    commit([...now.current.strokes, l.stroke]);
  };

  const took = useRef<File | null>(null);
  useEffect(() => {
    if (!shot || took.current === shot) return;
    took.current = shot;
    void (async () => {
      const drawn = await redrawPhoto(shot);
      onShot();
      if (!drawn) { setSays('mobilePhotoUnreadable'); return; }
      const url = URL.createObjectURL(drawn.blob);
      setSays(null); setPicture(url);
      const refused = await keeping.current!.picture(drawn.blob, PHOTO_NAME, drawn.height / drawn.width, (file) => notePictureLine(file, drawn.width, drawn.height));
      if (!refused) { remember(); return; }
      const why: DeskTermId = refused === 'not-kept' ? 'mobileNotKept' : refused === 'full' ? 'mobilePhotoFull' : refused === 'unreadable' ? 'mobilePhotoUnreadable' : 'mobilePhotoFailed';
      if (gone.current) { onLost(why); return; }
      if (refused !== 'not-kept') setPicture(null);
      setSays(why);
    })();
  }, [shot]);   // eslint-disable-line react-hooks/exhaustive-deps -- each picture once

  const gonUp = !!keeping.current.at()?.gone;   // once it has gone up it stays where it went
  const nameOf = (id: string) => boardName(getJournalEntry(id), untitled);
  const where = place.kind === 'board' ? nameOf(place.id) : notesName;
  const desk = onDeskDoc(untitled);
  const deskPlaces = desk ? placesFor(desk.id) : null;
  const mobile = findMobileBoard();
  const choose = (to: NoteTarget) => { setPlace(to); if (choosing) shutPlaces(); };
  // the sheet is at least as tall as her lowest line
  const low = strokes.reduce((m, s) => (s.eraser ? m : s.points.reduce((n, p) => Math.max(n, p.y), m)), 0);
  const tall = low ? Math.round(low * (sheet.current?.clientWidth || window.innerWidth) + 80) : undefined;

  return (
    <div className={drawing ? 'mc-note-screen mc-lit-note' : 'mc-note-screen'}>
      <div className="mc-note-top">
        <button type="button" className="mc-note-kept" data-note-kept disabled={gonUp} aria-expanded={choosing} onClick={() => (choosing ? shutPlaces() : setChoosing(true))}><span>{t('mobileKeptIn').replace('{name}', where)}</span>{!gonUp && <Icon name="chevron" size={16} />}</button>
        {!gonUp && desk && deskPlaces && deskPlaces.kind !== 'none' && (
          <button type="button" className="mc-note-kept mc-note-desk" data-note-desk onClick={() => (deskPlaces.kind === 'one' ? choose({ kind: 'board', id: deskPlaces.board.id }) : setChoosing(true))}><Icon name="desk" size={16} /><span>{desk.name}</span></button>
        )}
        {something && <button type="button" className="mc-ib mc-note-plus" data-note-plus aria-label={t('mobileNewNote')} title={t('mobileNewNote')} onClick={onFresh}><Icon name="plus" /></button>}
      </div>
      <div className="mc-sheet4" ref={sheet} style={tall ? { minHeight: tall } : undefined} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onPointerOver={(e) => { if (e.pointerType === 'pen' && sheet.current) sheet.current.style.touchAction = 'none'; }} onPointerLeave={(e) => { if (e.pointerType === 'pen' && sheet.current) sheet.current.style.touchAction = ''; }}
        onContextMenu={(e) => { if (lit.current || penDown.current) e.preventDefault(); }}>
        {picture && <div className="mc-note-photo"><img data-note-photo src={picture} alt={t('mobilePhoto')} /><button type="button" className="mc-ib mc-note-unshot" data-photo-remove aria-label={t('mobileRemovePhoto')} title={t('mobileRemovePhoto')} onClick={() => { keeping.current!.noPicture(); setPicture(null); }}><Icon name="x" /></button></div>}
        {says && <p role="alert" className="mc-note-says">{t(says)}</p>}
        <textarea ref={words} data-note-text data-curls="" className="mc-note-words" autoFocus={!quiet && !drawing} readOnly={drawing} aria-label={t('mobileNoteLabel')} value={text} onChange={(e) => setText(e.target.value)} />
        <canvas ref={canvas} className="mc-note-ink" aria-hidden="true" />
      </div>
      {choosing && (
        <div className="mc-note-places" role="dialog" aria-label={t('mobileSendTo')} onClick={(e) => { if (e.target === e.currentTarget) shutPlaces(); }} onKeyDown={(e) => { if (e.key === 'Escape') shutPlaces(); }}>
          <ul>
            <li><button type="button" data-note-place="journal" aria-pressed={place.kind !== 'board'} onClick={() => choose({ kind: 'unfiled' })}>{notesName}</button></li>
            {allBoardLines(untitled).filter((b) => b.id !== mobile && !b.plan).map((b) => (
              <li key={b.id}><button type="button" data-note-place={b.id} aria-pressed={place.kind === 'board' && place.id === b.id} onClick={() => choose({ kind: 'board', id: b.id })}>{b.name}</button></li>
            ))}
          </ul>
        </div>
      )}
      {/* while she draws the row is this one (the brief, 1): Draw lit, three inks, the eraser, Undo, the keyboard */}
      {drawing && (
        <nav className="mc-draw" data-draw-row aria-label={t('mobileDraw')}>
          <button type="button" data-draw-stop aria-pressed="true" aria-label={t('mobileDraw')} title={t('mobileDraw')} onClick={() => onDrawing(false)}><RowMark name="nib" /></button>
          {INKS.map(([ink, word]) => <button key={ink} type="button" data-ink={ink} aria-pressed={tool === ink} aria-label={t(word)} title={t(word)} onClick={() => setTool(ink)}><span className={`mc-dot mc-dot-${ink}`} /></button>)}
          <button type="button" data-eraser aria-pressed={tool === 'eraser'} aria-label={t('inkEraser')} title={t('inkEraser')} onClick={() => setTool('eraser')}><RowMark name="erase" /></button>
          <button type="button" data-undo aria-label={t('mobileUndo')} title={t('mobileUndo')} disabled={!strokes.length} onClick={() => commit(now.current.strokes.slice(0, -1))}><RowMark name="undo" /></button>
          <button type="button" data-type aria-label={t('mobileKeyboard')} title={t('mobileKeyboard')} onClick={() => { onDrawing(false); window.setTimeout(() => words.current?.focus(), 0); }}><RowMark name="type" /></button>
        </nav>
      )}
    </div>
  );
}
