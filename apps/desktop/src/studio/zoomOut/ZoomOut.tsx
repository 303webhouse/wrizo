// ZOOMING OUT PAST THE BOARD (MOBILE-B; Fable, Dec 24, zoom-out-build-brief-dec24.md; Nick, Nov 12: "a vibe of limitless possibilities"). Fetched at the first step past a Board, never by a Page.
//   2  her Project: its Boards and its Pages, a tile each, on one sheet; thin lines where she has connected them; the Board she came from marked
//   3  All Projects: a tile each, its Boards and Pages small inside; hers marked; open ground round them, to be seen and not used
// Out: the bar's −, Ctrl + −, a fresh roll of the wheel with Ctrl, the pinch. In: the bar's +, Ctrl + +, the wheel, into the tile under her pointer, else the marked one. Esc or Ctrl + 0: the Board she left, as she left it
// (it stays mounted under this, untouched). A press on a Board or a Page opens it; on a Project goes in to its sheet. Nothing here is moved, joined, renamed or made, and NOTHING IS SAVED.
// The move is by transform and opacity alone, from a picture of the Board (its blocks), and a key, a press or a wheel ends it at once at its end; with reduced motion or Minimal there is none.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useDeskLexicon } from '../../store/deskLexicon';
import { prefersReducedMotion, effectiveAmbianceDial } from '../../store/ambianceDial';
import { useTheme } from '../../store/theme';
import { flushNow, getJournalEntry } from '../../store/persistence';
import { routeForEntry } from '../../store/routeForEntry';
import { boardName } from '../../store/entryText';
import { painter, type Painter } from '../map/looks/door';
import { lookInForce } from '../map/looks/names';
import { smallPicture, SMALL_H, SMALL_W } from '../map/looks/thumbs';
import { layout, NAME_H, type Cell } from './layout';
import { allSheets, placeOf, sheetOf, type BoardTile, type PageTile, type Sheet } from './read';
import './zoomOut.css';

const OUT_MS = 420, IN_MS = 320, REST_MS = 250, HEAD_H = 56, BAR_H = 52;
const EASE = 'cubic-bezier(.2,.7,.2,1)';
type Rect = { left: number; top: number; width: number; height: number };

const still = () => prefersReducedMotion() || effectiveAmbianceDial() === 0;
const extentOf = (b: BoardTile) => Math.max(0.62, ...b.blocks.map((c) => c.y + c.h));

/** A Board's Cards as plain blocks where they stand, to scale, inside a box w by h. */
function Blocks({ board, w, h }: { board: BoardTile; w: number; h: number }) {
  const inset = Math.max(3, w * 0.04), s = Math.min((w - inset * 2) / 1, (h - inset * 2) / extentOf(board));
  const left = (w - s) / 2, top = (h - extentOf(board) * s) / 2;
  return (<>{board.blocks.map((c, i) => <i key={i} className="wz-zo-block" style={{ left: left + c.x * s, top: top + c.y * s, width: Math.max(2, c.w * s), height: Math.max(2, c.h * s), ...(c.colour ? { borderTopColor: c.colour, borderTopWidth: Math.max(2, c.h * s * 0.18) } : {}) }} />)}</>);
}

/** A Map Board's land, small, in the look in force: plain until it is painted. */
function Land({ board, theme }: { board: BoardTile; theme: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!board.land) return undefined;
    let live = true, paints: Painter | null = painter();
    const night = document.documentElement.getAttribute('data-page') === 'dark';
    void smallPicture(paints, { held: board.land.held, look: lookInForce(board.land.look, theme), ...(board.land.view ? { view: board.land.view } : {}), night, theme }).then((small) => {
      if (live && small) ref.current?.getContext('2d')?.drawImage(small, 0, 0);
      paints?.end(); paints = null;
    });
    return () => { live = false; paints?.end(); paints = null; };
  }, [board, theme]);
  return board.land ? <canvas ref={ref} className="wz-zo-land" width={SMALL_W} height={SMALL_H} aria-hidden="true" /> : null;
}

const sheetShare = (length: number) => Math.min(1, Math.max(0.5, 0.5 + 0.5 * (Math.log10(1 + length) - 1.5) / 3));
const sheetBox = (p: PageTile, art: number) => { const h = Math.round(art * sheetShare(p.length)); return { w: Math.round(art * 0.58), h, top: Math.round((art - h) / 2) }; };

/** A Project's tile at the last step: up to twelve small Boards and twelve small Pages. */
function Minis({ sheet, w, h }: { sheet: Sheet; w: number; h: number }) {
  const boards = sheet.boards.slice(0, 12), pages = sheet.pages.slice(0, 12), more = sheet.boards.length - boards.length + (sheet.pages.length - pages.length);
  const bw = Math.floor((w - 40) / 4), bh = Math.floor(Math.min(bw * 0.68, (h * 0.66) / 3 - 6));
  return (
    <span className="wz-zo-minis">
      <span className="wz-zo-miniboards">{boards.map((b) => <span key={b.id} className="wz-zo-mini" data-zo-mini="board" style={{ width: bw, height: bh }}><Blocks board={b} w={bw} h={bh} /></span>)}</span>
      <span className="wz-zo-minipages">{pages.map((p) => <span key={p.id} className="wz-zo-mini wz-zo-mini-page" data-zo-mini="page" style={{ width: Math.max(8, Math.floor((w - 60) / 14)), height: Math.max(12, Math.floor(h * 0.2)) }} />)}
        {more > 0 && <span className="wz-zo-more">+{more}</span>}</span>
    </span>
  );
}

export default function ZoomOut({ boardId, wrapRef, onClose }: { boardId: string; wrapRef: RefObject<HTMLDivElement | null>; onClose: () => void }) {
  const { t } = useDeskLexicon();
  const theme = useTheme();
  const navigate = useNavigate();
  const words = useMemo(() => ({ untitled: t('reorgUntitled'), none: t('reorgUnfiled') }), [t]);
  const home = useMemo(() => placeOf(boardId), [boardId]);
  const [step, setStep] = useState<2 | 3>(2);
  const [place, setPlace] = useState(home);
  const [rect, setRect] = useState<Rect | null>(null);
  const sheet = useMemo(() => sheetOf(place, words), [place, words]);
  const all = useMemo(() => (step === 3 ? allSheets(words) : []), [step, words]);
  const root = useRef<HTMLDivElement>(null);
  const point = useRef<{ x: number; y: number } | null>(null);
  const moves = useRef<Animation[]>([]);
  const arriving = useRef<'board' | 'project' | 'fade'>('board');   // what the next draw comes in from
  const closing = useRef(false);

  useLayoutEffect(() => {
    const measure = () => { const r = wrapRef.current?.getBoundingClientRect(); if (r) setRect({ left: r.left, top: r.top, width: r.width, height: r.height }); };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [wrapRef]);

  const headH = step === 2 ? HEAD_H : 0;
  const stage = rect ? { w: Math.floor(rect.width), h: Math.floor(rect.height - headH - BAR_H) } : null;
  const count = step === 2 ? sheet.boards.length + sheet.pages.length : all.length;
  // open ground: two outlines after the Projects, one where two would not stand
  const ghosts = step === 3 && stage ? (layout(count + 2, stage).scrolls && !layout(count, stage).scrolls ? 1 : 2) : 0;
  const laid = stage ? layout(count + ghosts, stage) : null;

  const settle = () => { moves.current.forEach((a) => a.finish()); moves.current = []; };
  /** The picture of where she came from, moved between the box `from` on screen and its own place; the rest come up or go. */
  const move = (from: DOMRect | null, mark: Element | null, ms: number, back: boolean): Animation[] => {
    const host = root.current;
    if (!host || still() || typeof host.animate !== 'function') return [];
    const out: Animation[] = [];
    const run = (el: Element, frames: Keyframe[]) => out.push(el.animate(back ? [...frames].reverse() : frames, { duration: ms, easing: EASE, fill: 'both' }));
    const art = mark?.querySelector<HTMLElement>('.wz-zo-art');
    if (art && from) {
      const to = art.getBoundingClientRect();
      if (to.width && to.height) run(art, [{ transformOrigin: '0 0', transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})` }, { transformOrigin: '0 0', transform: 'none' }]);
    }
    host.querySelectorAll('[data-zo-tile], [data-zo-ghost], .wz-zo-head, .wz-zo-links, .wz-zo-bar').forEach((el) => {
      if (el !== mark) run(el, [{ opacity: 0 }, { opacity: 1 }]);
      else el.querySelectorAll('[data-zo-label]').forEach((l) => run(l, [{ opacity: 0 }, { opacity: 1 }]));
    });
    return out;
  };
  const boardRect = () => {
    const w = wrapRef.current?.getBoundingClientRect(), c = wrapRef.current?.querySelector('.board-canvas')?.getBoundingClientRect();
    if (!w || !c) return null;
    const left = Math.max(w.left, c.left), top = Math.max(w.top, c.top);
    return new DOMRect(left, top, Math.min(w.right, c.right) - left, Math.min(w.bottom, c.bottom) - top);
  };

  // each step comes in once its tiles stand
  useLayoutEffect(() => {
    if (!laid) return;
    const kind = arriving.current;
    arriving.current = 'fade';
    settle();
    const mark = root.current?.querySelector('[data-zo-mark]') ?? null;
    const whole = rect ? new DOMRect(rect.left, rect.top, rect.width, rect.height - BAR_H) : null;
    moves.current = move(kind === 'board' ? boardRect() : kind === 'project' ? whole : null, mark, OUT_MS, false);
  }, [step, place, !!laid]);   // eslint-disable-line react-hooks/exhaustive-deps

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    settle();
    const mark = root.current?.querySelector(`[data-zo-tile="board"][data-zo-id="${CSS.escape(boardId)}"]`) ?? null;
    const back = mark ? move(boardRect(), mark, IN_MS, true) : [];
    if (!back.length) { onClose(); return; }
    moves.current = back;
    void Promise.all(back.map((a) => a.finished.catch(() => undefined))).then(onClose);
  }, [boardId, onClose]);   // eslint-disable-line react-hooks/exhaustive-deps

  const goTo = (entryId: string) => {
    const e = getJournalEntry(entryId), here = getJournalEntry(boardId);
    if (!e) return;
    flushNow();
    navigate(routeForEntry(e), { state: { fromBoardId: boardId, fromBoardTitle: boardName(here?.text ?? '', words.untitled) } });
    onClose();
  };
  const openBoard = (id: string) => { if (id === boardId) close(); else goTo(id); };
  const openProject = (p: string) => { arriving.current = 'fade'; setPlace(p); setStep(2); };
  const out = () => { if (step === 2) { arriving.current = 'project'; setStep(3); } };
  /** In, to the tile under her pointer, else the marked one. */
  const into = () => {
    const at = point.current ? document.elementFromPoint(point.current.x, point.current.y)?.closest<HTMLElement>('[data-zo-tile]') : null;
    if (step === 3) { openProject(at?.dataset.zoId ?? home); return; }
    if (at?.dataset.zoTile === 'board') openBoard(at.dataset.zoId ?? boardId);
    else close();
  };
  const acts = useRef({ out, into, close });
  acts.current = { out, into, close };

  useEffect(() => {
    let lastWheel = performance.now(), pinch: { d0: number; done: boolean } | null = null;
    const onKey = (e: KeyboardEvent) => {
      const inside = e.target instanceof Node && !!root.current?.contains(e.target);
      if (inside && (e.key === 'Tab' || e.key === 'Enter' || e.key === ' ') && !e.ctrlKey && !e.metaKey) return;
      e.stopImmediatePropagation();   // the Board under this takes no key of hers
      settle();
      const cmd = e.ctrlKey || e.metaKey;
      if (e.key === 'Escape' || (cmd && e.key === '0')) { e.preventDefault(); acts.current.close(); }
      else if (cmd && (e.key === '-' || e.key === '_')) { e.preventDefault(); acts.current.out(); }
      else if (cmd && (e.key === '=' || e.key === '+')) { e.preventDefault(); acts.current.into(); }
      else if (e.key === 'Delete' || e.key === 'Backspace') e.preventDefault();
    };
    // a step of its own: only a new roll, after a quarter of a second's rest, goes on
    const onWheel = (e: WheelEvent) => {
      settle();
      point.current = { x: e.clientX, y: e.clientY };
      const now = performance.now(), rested = now - lastWheel >= REST_MS;
      lastWheel = now;
      if (!(e.ctrlKey || e.metaKey)) return;   // the wheel alone scrolls a long sheet
      e.preventDefault();
      if (rested) { if (e.deltaY > 0) acts.current.out(); else acts.current.into(); }
    };
    const dist = (l: TouchList) => Math.hypot(l[0]!.clientX - l[1]!.clientX, l[0]!.clientY - l[1]!.clientY);
    const onTouchStart = (e: TouchEvent) => { settle(); if (e.touches.length === 2) pinch = { d0: dist(e.touches) || 1, done: false }; };
    const onTouchMove = (e: TouchEvent) => {
      if (!pinch || e.touches.length !== 2) return;
      e.preventDefault();
      const r = dist(e.touches) / pinch.d0;
      point.current = { x: (e.touches[0]!.clientX + e.touches[1]!.clientX) / 2, y: (e.touches[0]!.clientY + e.touches[1]!.clientY) / 2 };
      if (!pinch.done && (r < 0.8 || r > 1.25)) { pinch.done = true; if (r < 1) acts.current.out(); else acts.current.into(); }
    };
    const onMove = (e: PointerEvent) => { point.current = { x: e.clientX, y: e.clientY }; };
    const host = root.current;
    window.addEventListener('keydown', onKey, true);
    host?.addEventListener('wheel', onWheel, { passive: false });
    host?.addEventListener('touchstart', onTouchStart, { passive: true });
    host?.addEventListener('touchmove', onTouchMove, { passive: false });
    host?.addEventListener('pointermove', onMove);
    host?.addEventListener('pointerdown', settle);
    host?.focus({ preventScroll: true });
    return () => {
      window.removeEventListener('keydown', onKey, true);
      host?.removeEventListener('wheel', onWheel); host?.removeEventListener('touchstart', onTouchStart); host?.removeEventListener('touchmove', onTouchMove);
      host?.removeEventListener('pointermove', onMove); host?.removeEventListener('pointerdown', settle);
      settle();
    };
  }, [!!rect]);   // eslint-disable-line react-hooks/exhaustive-deps

  if (!rect || typeof document === 'undefined') return null;
  const at = (c: Cell): CSSProperties => ({ left: c.x, top: c.y, width: c.w, height: c.h });
  const tiles: ReactNode[] = [];
  const centre = new Map<string, [number, number]>();
  if (laid && step === 2) {
    sheet.boards.forEach((b, i) => {
      const c = laid.cells[i]!;
      centre.set(b.id, [c.x + c.w / 2, c.y + laid.art / 2]);
      tiles.push(
        <button key={b.id} type="button" className="wz-zo-tile wz-zo-board" data-zo-tile="board" data-zo-id={b.id} data-zo-name={b.name} data-zo-mark={b.id === boardId ? '' : undefined} style={at(c)} onClick={() => openBoard(b.id)}>
          <span className="wz-zo-art" style={{ height: laid.art }}><Land board={b} theme={theme} /><Blocks board={b} w={c.w} h={laid.art} /></span>
          <span className="wz-zo-label" data-zo-label="">{b.name}</span>
        </button>,
      );
    });
    sheet.pages.forEach((p, j) => {
      const c = laid.cells[sheet.boards.length + j]!, s = sheetBox(p, laid.art);
      centre.set(p.id, [c.x + s.w / 2, c.y + laid.art / 2]);
      tiles.push(
        <button key={p.id} type="button" className="wz-zo-tile wz-zo-page" data-zo-tile="page" data-zo-id={p.id} data-zo-name={p.name} style={at(c)} onClick={() => goTo(p.id)}>
          <span className="wz-zo-art wz-zo-sheet" data-script={p.script ? '' : undefined} style={{ width: s.w, height: s.h, marginTop: s.top }} />
          <span className="wz-zo-label wz-zo-beside" data-zo-label="" style={{ left: s.w + 10, top: s.top }}>{p.name}</span>
        </button>,
      );
    });
  }
  if (laid && step === 3) {
    all.forEach((s, i) => {
      const c = laid.cells[i]!;
      tiles.push(
        <button key={s.place} type="button" className="wz-zo-tile wz-zo-project" data-zo-tile="project" data-zo-id={s.place} data-zo-name={s.name} data-zo-mark={s.place === home ? '' : undefined} style={at(c)} onClick={() => openProject(s.place)}>
          <span className="wz-zo-art" style={{ height: laid.art }}><Minis sheet={s} w={c.w} h={laid.art} /></span>
          <span className="wz-zo-label wz-zo-projname" data-zo-label="">{s.name}</span>
        </button>,
      );
    });
    for (let g = 0; g < ghosts; g += 1) { const c = laid.cells[all.length + g]!; tiles.push(<div key={`ghost-${g}`} className="wz-zo-ghost" data-zo-ghost="" aria-hidden="true" style={{ left: c.x + c.w * 0.1, top: c.y + laid.art * 0.12, width: c.w * 0.8, height: laid.art * 0.76 }} />); }
  }

  const counts = `${sheet.boards.length === 1 ? t('zoomOutOneBoard') : t('zoomOutBoards').replace('{n}', String(sheet.boards.length))}, ${sheet.pages.length === 1 ? t('zoomOutOnePage') : t('zoomOutPages').replace('{n}', String(sheet.pages.length))}`;
  const figure = theme === 'machina' ? (step === 2 ? '1 : 5' : '1 : 25')
    : theme === 'flux' ? (step === 2 ? t('zoomOutFluxProject') : t('zoomOutFluxAll'))
      : step === 2 ? `${sheet.name} · ${counts}` : t('zoomOutAll');

  return createPortal(
    <div ref={root} className="wz-zo" data-zoom-out={step} tabIndex={-1} role="dialog" aria-label={step === 2 ? sheet.name : t('zoomOutAll')} style={{ left: rect.left, top: rect.top, width: rect.width, height: rect.height }}>
      {step === 2 && <div className="wz-zo-head"><b data-zo-label="">{sheet.name}</b><span>{t('zoomOutProject')}</span></div>}
      <div className="wz-zo-scroll" style={{ top: headH, height: rect.height - headH - BAR_H, overflowY: laid?.scrolls ? 'auto' : 'hidden' }}>
        <div className="wz-zo-stage" style={{ height: laid?.height }}>
          {step === 2 && laid && (
            <svg className="wz-zo-links" width={stage!.w} height={laid.height} aria-hidden="true">
              {sheet.links.map(([p, b]) => { const from = centre.get(p), to = centre.get(b); return from && to ? <line key={`${p} ${b}`} data-zo-link="" x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} /> : null; })}
            </svg>
          )}
          {tiles}
        </div>
      </div>
      <div className="wz-zo-bar" data-zo-bar="">
        <button type="button" data-zo-act="out" aria-label={t('reorgSplitZoomOut')} title={t('reorgSplitZoomOut')} disabled={step === 3} onClick={out}>−</button>
        {theme === 'machina' && (
          <svg className="wz-zo-ruler" width="110" height="14" viewBox="0 0 110 14" aria-hidden="true">
            <path d={`M1 10H109${Array.from({ length: 11 }, (_, i) => `M${1 + i * 10.8} 10V${i % 5 === 0 ? 3 : 6}`).join('')}`} fill="none" stroke="currentColor" strokeWidth="1" />
            <rect x={step === 2 ? 40 : 84} y="10" width="12" height="4" fill="currentColor" />
          </svg>
        )}
        <span className="wz-zo-figure">{figure}</span>
        <button type="button" data-zo-act="in" aria-label={t('reorgSplitZoomIn')} title={t('reorgSplitZoomIn')} onClick={into}>+</button>
      </div>
    </div>,
    document.body,
  );
}
