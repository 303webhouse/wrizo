// THE NOTE, WHERE THE APP OPENS (MOBILE-B; Fable's phone brief, Dec 26, sections 1, 3 and 4). Blank, the cursor on the first line: no Send, no title, no box. It keeps itself (sendNote.keptNote) and goes up
// when she leaves it or puts the app away. Back within ten minutes she finds the same Note; after that, a blank one, and the old one is in Notes. "Kept in Notes" says where it goes and, pressed, where
// else it can. A small plus starts a fresh one once this one has something on it. A picture from the row lands on the Note she is on. ONE SHEET: her words and her ink. A pen draws with no button; a
// finger draws only while Draw is lit, two fingers then move, and a palm beside the pen draws nothing. Recording is not built yet.
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import type { DeskTermId } from '../store/lexicon/terms';
import type { Stroke, StrokeInk } from '../types';
import { getCurrentUser } from '../store/currentUser';
import { getJournalEntries, getJournalEntry } from '../store/persistence';
import { liveBoxes } from '../store/boxTombstones';
import { fileUrl } from '../store/files';
import { renderStroke } from '../store/ink';
import { Icon } from './icons';
import { useBackCloses } from './backCloses';
import { findMobileBoard } from './mobileBoard';
import { NOTE_KEY_PREFIX, type NotePhoto, type NoteTarget } from './noteQueue';
import { noteOnPage, notePictureLine } from '../store/notePages';
import { PHOTO_NAME, redrawPhoto } from './photo';
import { RowMark } from './rowMarks';
import { keptNote, waitingNotes } from './sendNote';
import { allBoardLines, boardName, onDeskDoc, placesFor } from './shelf';

const TEN = 10 * 60 * 1000;
type Was = { id: string; to: NoteTarget; at: number };   // where she was, for ten minutes: the Note's id and its place; the rest is read where it is held
type Found = { id: string; text: string; to: NoteTarget; photo?: NotePhoto; strokes?: Stroke[] };
type Tool = StrokeInk | 'eraser';
const INKS: Array<[StrokeInk, DeskTermId]> = [['walnut', 'inkWalnut'], ['sea', 'inkSea'], ['oxblood', 'inkOxblood']];   // dark, teal, red: the drawing's order
const EDGE = 20;   // the outer edge of both sides is the phone's own Back

const read = (key: string | null): Was | null => {
  try {
    const v = JSON.parse((key && localStorage.getItem(key)) || 'null') as Was | null;
    return v && typeof v.id === 'string' && !!v.to && Date.now() - v.at < TEN ? v : null;
  } catch { return null; }
};
// the Note with that id: on the queue while it waits, else where it landed (her Page of type 'note', or its Card)
function held(was: Was): Found | null {
  const q = waitingNotes().find((n) => n.id === was.id);
  if (q) return { id: q.id, text: q.text, to: q.to, ...(q.file ? { photo: { file: q.file, tall: q.tall ?? 0.75, ...(q.line ? { line: q.line } : {}) } } : {}), ...(q.strokes?.length ? { strokes: q.strokes } : {}) };
  const page = getJournalEntry(was.id);
  if (page && !page.deletedAt && !page.purgedAt && page.pageType === 'note') {
    const on = noteOnPage(page.text);
    return { id: page.id, text: on.words, to: was.to, ...(on.file ? { photo: { file: on.file, tall: 0.75, ...(on.line ? { line: on.line } : {}) } } : {}), ...(page.strokes?.length ? { strokes: page.strokes } : {}) };
  }
  for (const board of getJournalEntries()) {
    if (board.pageType !== 'board' || board.deletedAt || board.purgedAt) continue;
    const box = liveBoxes(board.boxes ?? []).find((b) => b.id === was.id);
    if (box) return { id: box.id, text: box.text ?? '', to: was.to, ...(box.file ? { photo: { file: box.file, tall: 0.75 } } : {}) };
  }
  return null;
}
// a point of her line as it is kept: four decimals, and the pen's pressure only where it says something
const four = (v: number): number => Math.round(v * 10000) / 10000;
const NEAR = 1 / 3;   // of a pixel: a point nearer than this to the last is not kept

export function PhoneNote({ t, untitled, notesName, fresh, start, who, onStood, quiet, drawing, onDrawing, shot, onShot, onFresh, onLost }: {
  t: (term: DeskTermId) => string; untitled: string; notesName: string;
  /** she asked for a new one: the last is not taken up again */ fresh: boolean; onStood: () => void;
  /** the Note a pull brought, by its own id (./swipe.tsx); and where the screen says which Note stands on it */ start?: string | null; who?: { current: (() => { id: string | null; has: boolean }) | null };
  /** no keyboard: she came for the camera, or to draw */ quiet: boolean;
  /** the row's Draw is lit */ drawing: boolean; onDrawing: (on: boolean) => void;
  shot: File | null; onShot: () => void; onFresh: () => void; onLost: (why: DeskTermId) => void;
}): ReactNode {
  const account = getCurrentUser()?.id;
  const key = account ? NOTE_KEY_PREFIX + account : null;
  const was = useMemo(() => { const at = start ? { id: start, to: { kind: 'unfiled' } as NoteTarget, at: Date.now() } : fresh ? null : read(key); return at ? held(at) : null; }, []);   // eslint-disable-line react-hooks/exhaustive-deps -- as she found it, once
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

  // where she was, for ten minutes: the Note's own id and its place, on this phone only and only under her account (it goes at sign-out with what waits)
  const remember = () => {
    if (!key) return;
    const at = keeping.current!.at(), n = now.current;
    try {
      if (!at || !(n.text.trim() || at.photo || n.strokes.length)) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify({ id: at.id, to: n.place, at: Date.now() } satisfies Was));
    } catch { /* storage full: the note itself is on the queue */ }
  };

  const placeKey = JSON.stringify(place);
  useEffect(() => { if (!keeping.current!.keep(text, place)) setSays('mobileNotKept'); remember(); }, [text, placeKey]);   // eslint-disable-line react-hooks/exhaustive-deps -- the place by its value
  useEffect(() => {
    onStood();
    if (who) who.current = () => ({ id: keeping.current!.at()?.id ?? null, has: now.current.something });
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
  const canvas = useRef<HTMLCanvasElement | null>(null);     // her finished lines
  const alive = useRef<HTMLCanvasElement | null>(null);      // the one she is drawing
  const drawn = useRef<{ lines: readonly Stroke[]; w: number; h: number }>({ lines: [], w: 0, h: 0 });
  const box = useRef<[number, number, number, number] | null>(null);   // what the living line has touched
  // once a pen has drawn on this sheet only the pen draws, and her finger moves the sheet, until she presses Draw again
  const [penned, setPenned] = useState(false);
  const pennedNow = useRef(false);
  const setPen = (on: boolean) => { pennedNow.current = on; setPenned(on); };
  useEffect(() => { if (drawing) setPen(false); }, [drawing]);
  const words = useRef<HTMLTextAreaElement | null>(null);
  const live = useRef<{ id: number; stroke: Stroke } | null>(null);
  const penDown = useRef(false);
  const touches = useRef(new Map<number, number>());   // each finger's height on the glass
  const two = useRef(false);
  const lit = useRef(drawing);
  lit.current = drawing;
  const top = (): number => (sheet.current ? parseFloat(getComputedStyle(sheet.current).paddingTop) || 0 : 0);
  // a canvas the size of the sheet; returns its pen, or null where there is nothing to draw on
  const fit = (c: HTMLCanvasElement | null, w: number, h: number): CanvasRenderingContext2D | null => {
    const k = window.devicePixelRatio || 1;
    if (!c || !w || !h) return null;
    if (c.width !== Math.round(w * k) || c.height !== Math.round(h * k)) { c.width = Math.round(w * k); c.height = Math.round(h * k); c.style.height = `${h}px`; }
    const ctx = c.getContext('2d');
    ctx?.setTransform(k, 0, 0, k, 0, k * top());   // her lines are measured from where her words start, as a Page's are (InkStratum's inkOriginY)
    return ctx;
  };
  /** Her finished lines. A line added is drawn on the others; anything else (Undo, a new size) draws them all again. */
  const paint = (again = false) => {
    const s = sheet.current, c = canvas.current;
    if (!s || !c) return;
    const w = s.clientWidth, h = s.offsetHeight, lines = now.current.strokes, was = drawn.current;
    const sized = c.width === Math.round(w * (window.devicePixelRatio || 1)) && was.w === w && was.h === h;
    const more = !again && sized && lines.length >= was.lines.length && was.lines.every((line, i) => lines[i] === line);
    if (more && lines.length === was.lines.length) return;
    const ctx = fit(c, w, h);
    if (!ctx) return;
    if (!more) ctx.clearRect(0, -top(), w, h);
    const ink = getComputedStyle(c).color;
    for (const stroke of more ? lines.slice(was.lines.length) : lines) renderStroke(ctx, stroke, w, ink);
    drawn.current = { lines, w, h };
  };
  /** The living line alone: what it touched is cleared and it is drawn there again. The eraser rubs her finished lines as it goes. */
  const paintLive = () => {
    const s = sheet.current;
    if (!s) return;
    const w = s.clientWidth, h = s.offsetHeight;
    const ctx = fit(alive.current, w, h);
    if (!ctx) return;
    if (box.current) { const [x0, y0, x1, y1] = box.current; ctx.clearRect(x0, y0, x1 - x0, y1 - y0); }
    const line = live.current?.stroke;
    if (!line) { box.current = null; return; }
    if (line.eraser) { const under = canvas.current?.getContext('2d'); if (under) renderStroke(under, line, w, getComputedStyle(canvas.current!).color); return; }
    const last = line.points[line.points.length - 1]!, pad = 8;
    const at = box.current ?? [last.x * w - pad, last.y * w - pad, last.x * w + pad, last.y * w + pad];
    box.current = [Math.min(at[0], last.x * w - pad), Math.min(at[1], last.y * w - pad), Math.max(at[2], last.x * w + pad), Math.max(at[3], last.y * w + pad)];
    renderStroke(ctx, line, w, getComputedStyle(alive.current!).color);
  };
  /** The living line goes, undrawn. */
  const drop = () => { const rubbed = live.current?.stroke.eraser; live.current = null; paintLive(); if (rubbed) paint(true); };
  // her words take the height they need (they and her ink move together), and the canvas the sheet's
  useLayoutEffect(() => { const ta = words.current; if (ta) { ta.style.height = 'auto'; ta.style.height = `${ta.scrollHeight}px`; } paint(); });
  // a new light or look paints her lines in its ink
  useEffect(() => {
    const m = window.matchMedia('(prefers-color-scheme: light)'), on = () => paint(true), worn = new MutationObserver(on);
    m.addEventListener?.('change', on);
    worn.observe(document.documentElement, { attributes: true, attributeFilter: ['data-dress', 'data-nomad', 'data-anew'] });
    return () => { m.removeEventListener?.('change', on); worn.disconnect(); };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps -- once
  useEffect(() => {
    const s = sheet.current;
    if (!s) return;
    const watch = new ResizeObserver(() => paint());
    watch.observe(s);
    // a pen, or a finger while Draw is lit, draws: the phone must not scroll or bring the keyboard up under it
    const hold = (e: TouchEvent) => { if (penDown.current || (lit.current && !pennedNow.current && !(e.target as HTMLElement).closest('button'))) e.preventDefault(); };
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
    const r = sheet.current!.getBoundingClientRect(), p = Math.round((e.pressure || 0.5) * 100) / 100;
    return { x: four((e.clientX - r.left) / r.width), y: four((e.clientY - r.top - top()) / r.width), ...(p === 0.5 ? {} : { p }) };
  };
  const down = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    if (e.pointerType === 'touch') {
      if (penDown.current) { e.preventDefault(); return; }   // her palm, while the pen is down
      if (pennedNow.current) return;                          // the pen has drawn here: a finger moves the sheet
      touches.current.set(e.pointerId, e.clientY);
      if (lit.current && touches.current.size > 1) { two.current = true; drop(); return; }   // two fingers move: the line the first had begun goes
    }
    // A PEN ALWAYS WINS: a line a resting hand had begun ends and is dropped
    if (e.pointerType === 'pen') { if (live.current && !penDown.current) drop(); two.current = false; }
    if (!(e.pointerType === 'pen' || lit.current) || two.current || live.current) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.pointerType === 'touch' && (e.clientX < EDGE || e.clientX > window.innerWidth - EDGE)) return;
    e.preventDefault();
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* a pointer already gone */ }
    if (e.pointerType === 'pen') { penDown.current = true; if (!pennedNow.current) setPen(true); }
    live.current = { id: e.pointerId, stroke: tool === 'eraser' ? { points: [point(e)], eraser: true } : { points: [point(e)], tip: 'pen', nib: 'broad', ink: tool } };
    paintLive();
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
    const all = e.nativeEvent.getCoalescedEvents?.() ?? [], w = sheet.current!.clientWidth;
    let added = false;
    for (const each of all.length ? all : [e.nativeEvent]) {
      const next = point(each), last = l.stroke.points[l.stroke.points.length - 1]!;
      if (Math.hypot(next.x - last.x, next.y - last.y) * w < NEAR) continue;
      l.stroke.points.push(next);
      added = true;
    }
    if (added) paintLive();
  };
  const up = (e: ReactPointerEvent<HTMLDivElement>) => {
    touches.current.delete(e.pointerId);
    if (!touches.current.size) two.current = false;
    if (e.pointerType === 'pen') { penDown.current = false; if (sheet.current) sheet.current.style.touchAction = ''; }   // the pen is up: her finger may move the sheet
    const l = live.current;
    if (!l || l.id !== e.pointerId) return;
    if (e.type === 'pointercancel') { drop(); return; }
    live.current = null;
    paintLive();
    commit([...now.current.strokes, l.stroke]);
  };

  // HER MARKS STAY ON THEIR WORDS: a picture comes in above her words, so what she drew below its place goes down with them, and back up when the picture goes
  const photoHeight = (): number => { const img = sheet.current?.querySelector<HTMLElement>('[data-note-photo]'), w = sheet.current?.clientWidth; return img && w ? four(img.getBoundingClientRect().height / w) : 0; };
  const moveInk = (from: number, to: number) => {
    const had = now.current.strokes;
    if (!had.length || from === to) return;
    commit(had.map((s) => (s.points.every((p) => p.y >= from - 0.005) ? { ...s, points: s.points.map((p) => ({ ...p, y: four(p.y + to - from) })) } : s)));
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
      const was = photoHeight(), tallNow = four((1 - 48 / 390) * (drawn.height / drawn.width));   // the picture's height, in sheet widths (it stands between the sheet's margins)
      moveInk(was, tallNow);
      setSays(null); setPicture(url);
      const refused = await keeping.current!.picture(drawn.blob, PHOTO_NAME, drawn.height / drawn.width, (file) => notePictureLine(file, drawn.width, drawn.height));
      if (!refused) { remember(); return; }
      const why: DeskTermId = refused === 'not-kept' ? 'mobileNotKept' : refused === 'full' ? 'mobilePhotoFull' : refused === 'unreadable' ? 'mobilePhotoUnreadable' : 'mobilePhotoFailed';
      if (gone.current) { onLost(why); return; }
      if (refused !== 'not-kept') { setPicture(null); moveInk(tallNow, 0); }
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
  const tall = low ? Math.round(low * (sheet.current?.clientWidth || window.innerWidth) + 80 + top()) : undefined;

  return (
    <div className={drawing && !penned ? 'mc-note-screen mc-lit-note' : 'mc-note-screen'}>
      <div className="mc-note-top">
        <button type="button" className="mc-note-kept" data-note-kept disabled={gonUp} aria-expanded={choosing} onClick={() => (choosing ? shutPlaces() : setChoosing(true))}><span>{t('mobileKeptIn').replace('{name}', where)}</span>{!gonUp && <Icon name="chevron" size={16} />}</button>
        {!gonUp && desk && deskPlaces && deskPlaces.kind !== 'none' && (
          <button type="button" className="mc-note-kept mc-note-desk" data-note-desk onClick={() => (deskPlaces.kind === 'one' ? choose({ kind: 'board', id: deskPlaces.board.id }) : setChoosing(true))}><Icon name="desk" size={16} /><span>{desk.name}</span></button>
        )}
        {something && <button type="button" className="mc-note-plus" data-note-plus aria-label={t('mobileNewNote')} title={t('mobileNewNote')} onClick={onFresh}><i className="mc-beam" aria-hidden="true" /><span className="mc-fx"><RowMark name="plus" /></span></button>}
      </div>
      <div className="mc-sheet4" ref={sheet} style={tall ? { minHeight: tall } : undefined} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onPointerOver={(e) => { if (e.pointerType === 'pen' && sheet.current) sheet.current.style.touchAction = 'none'; }} onPointerLeave={(e) => { if (e.pointerType === 'pen' && sheet.current) sheet.current.style.touchAction = ''; }}
        onContextMenu={(e) => { if (lit.current || penDown.current) e.preventDefault(); }}>
        {picture && <div className="mc-note-photo"><img data-note-photo src={picture} alt={t('mobilePhoto')} /><button type="button" className="mc-ib mc-note-unshot" data-photo-remove aria-label={t('mobileRemovePhoto')} title={t('mobileRemovePhoto')} onClick={() => { const h = photoHeight(); keeping.current!.noPicture(); setPicture(null); moveInk(h, 0); }}><Icon name="x" /></button></div>}
        {says && <p role="alert" className="mc-note-says">{t(says)}</p>}
        <textarea ref={words} data-note-text data-curls="" className="mc-note-words" autoFocus={!quiet && !drawing && !start} readOnly={drawing} aria-label={t('mobileNoteLabel')} value={text} onChange={(e) => setText(e.target.value)} />
        <canvas ref={canvas} className="mc-note-ink" aria-hidden="true" />
        <canvas ref={alive} className="mc-note-ink mc-note-alive" aria-hidden="true" />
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
          <i className="mc-beam" aria-hidden="true" />
          <button type="button" className="mc-lit" data-draw-stop aria-pressed="true" aria-label={t('mobileDraw')} title={t('mobileDraw')} onClick={() => onDrawing(false)}><span className="mc-fx"><RowMark name="nib" /></span></button>
          {INKS.map(([ink, word]) => <button key={ink} type="button" data-ink={ink} aria-pressed={tool === ink} aria-label={t(word)} title={t(word)} onClick={() => setTool(ink)}><span className={`mc-dot mc-dot-${ink}`} /></button>)}
          <button type="button" className={tool === 'eraser' ? 'mc-lit' : undefined} data-eraser aria-pressed={tool === 'eraser'} aria-label={t('inkEraser')} title={t('inkEraser')} onClick={() => setTool('eraser')}><span className="mc-fx"><RowMark name="erase" /></span></button>
          <button type="button" data-undo aria-label={t('mobileUndo')} title={t('mobileUndo')} disabled={!strokes.length} onClick={() => commit(now.current.strokes.slice(0, -1))}><span className="mc-fx"><RowMark name="undo" /></span></button>
          <button type="button" data-type aria-label={t('mobileKeyboard')} title={t('mobileKeyboard')} onClick={() => { onDrawing(false); window.setTimeout(() => words.current?.focus(), 0); }}><span className="mc-fx"><RowMark name="type" /></span></button>
        </nav>
      )}
    </div>
  );
}
