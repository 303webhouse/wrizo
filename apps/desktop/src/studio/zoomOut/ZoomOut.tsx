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
import { layout, NAME_H, type Cell } from './layout';
import { fitted, Inside, PageSheet, Paper, shapeOf, sheetShare } from './art';
import { allSheets, placeOf, sheetOf } from './read';
import './zoomOut.css';

const OUT_MS = 420, IN_MS = 320, REST_MS = 250, HEAD_H = 64, BAR_H = 52;
const EASE = 'cubic-bezier(.2,.7,.2,1)';
type Rect = { left: number; top: number; width: number; height: number };

const still = () => prefersReducedMotion() || effectiveAmbianceDial() === 0;

/** The paper this theme gives her Board and its Cards, read where it lies, so that a tile is the Board seen from far. */
function lookOfBoard(wrap: HTMLElement | null): CSSProperties {
  const canvas = wrap?.querySelector<HTMLElement>('.board-canvas');
  if (!canvas) return {};
  let ground = '';
  for (let e: HTMLElement | null = canvas; e && e !== document.body && !ground; e = e.parentElement) {
    const c = getComputedStyle(e).backgroundColor;
    if (c && c !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(c)) ground = c;
  }
  const card = canvas.querySelector<HTMLElement>('.board-box[data-kind="text"] > .board-text');
  const cs = card ? getComputedStyle(card) : null;
  return { ...(ground ? { '--zo-board': ground } : {}), ...(cs ? { '--zo-card': cs.backgroundColor, '--zo-card-edge': cs.borderTopColor, '--zo-ink': cs.color } : {}) } as CSSProperties;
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
  const paper = useMemo(() => lookOfBoard(wrapRef.current), [wrapRef]);
  const here = useMemo(() => { const c = wrapRef.current?.querySelector<HTMLElement>('.board-canvas'); return c && c.offsetWidth ? c.offsetHeight / c.offsetWidth : 0.62; }, [wrapRef]);

  useLayoutEffect(() => {
    const measure = () => { const r = wrapRef.current?.getBoundingClientRect(); if (r) setRect({ left: r.left, top: r.top, width: r.width, height: r.height }); };
    measure();
    // her Board is away while this stands: Nomad's ground fades in from the sky, and the Board's own Cards and filter must not show through the fade (nomad-board.css)
    const stage = wrapRef.current?.closest('.desk-frame-stage');
    stage?.setAttribute('data-board-away', '');
    window.addEventListener('resize', measure);
    return () => { window.removeEventListener('resize', measure); stage?.removeAttribute('data-board-away'); };
  }, [wrapRef]);

  const headH = step === 2 ? HEAD_H : 0;
  const stage = rect ? { w: Math.floor(rect.width), h: Math.floor(rect.height - headH - BAR_H) } : null;
  const count = step === 2 ? sheet.boards.length + sheet.pages.length : all.length;
  // open ground: two outlines after the Projects, one where two would not stand
  const ghosts = step === 3 && stage ? (layout(count + 2, stage, { art: stage.h / stage.w }).scrolls && !layout(count, stage, { art: stage.h / stage.w }).scrolls ? 1 : 2) : 0;
  // at the last step a tile has the shape of the sheet itself, so that the sheet shrinks into it
  const measure = step === 3 && stage ? { art: stage.h / stage.w } : {};
  const laid = stage ? layout(count + ghosts, stage, measure) : null;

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
      if (to.width && to.height) run(art, [{ transformOrigin: '0 0', transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})` }, { transformOrigin: '0 0', transform: 'none' }]);
    }
    host.querySelectorAll('[data-zo-tile], [data-zo-ghost], .wz-zo-head, .wz-zo-links, .wz-zo-bar').forEach((el) => {
      if (el !== mark) run(el, [{ opacity: 0 }, { opacity: 1 }]);
      else el.querySelectorAll('[data-zo-label]').forEach((l) => run(l, [{ opacity: 0 }, { opacity: 1 }]));
    });
    return out;
  };
  const boardRect = () => wrapRef.current?.querySelector('.board-canvas')?.getBoundingClientRect() ?? null;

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

  // a tie begins under its Board's name (Fable, Dec 24): straight down from the foot, past the name's line and clear of its letters, then across
  useLayoutEffect(() => {
    root.current?.querySelectorAll<SVGPolylineElement>('polyline[data-zo-to]').forEach((line) => {
      const tile = root.current?.querySelector<HTMLElement>(`[data-zo-tile="board"][data-zo-id="${CSS.escape(line.dataset.zoTo ?? '')}"]`);
      const paper = tile?.querySelector<HTMLElement>('.wz-zo-art'), name = tile?.querySelector<HTMLElement>('.wz-zo-name');
      if (!tile || !paper) return;
      const left = tile.offsetLeft + paper.offsetLeft, foot = tile.offsetTop + paper.offsetTop + paper.offsetHeight;
      // three quarters across, or past the last letter of a long name
      const x = Math.min(left + paper.offsetWidth - 4, Math.max(left + paper.offsetWidth * 0.75, tile.offsetLeft + tile.offsetWidth / 2 + (name?.offsetWidth ?? 0) / 2 + 10));
      line.setAttribute('points', `${x},${foot} ${x},${foot + NAME_H} ${line.dataset.zoFrom}`);
    });
  });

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
    };
  }, [!!rect]);   // eslint-disable-line react-hooks/exhaustive-deps
  // the move ends with this view, and not with the listeners above: they are laid again the moment the sheet is measured, which is when the first move begins (Fable, Dec 24)
  useEffect(() => settle, []);   // eslint-disable-line react-hooks/exhaustive-deps

  if (!rect || typeof document === 'undefined') return null;
  const at = (c: Cell): CSSProperties => ({ left: c.x, top: c.y, width: c.w, height: c.h });
  const tiles: ReactNode[] = [];
  const centre = new Map<string, [number, number]>();
  if (laid && step === 2) {
    sheet.boards.forEach((b, i) => {
      const c = laid.cells[i]!, p = fitted(shapeOf(b, here), c.w, laid.art), left = (c.w - p.w) / 2, top = laid.art - p.h;
      // a line reaches a Board at its foot, three quarters across, clear of its name
      centre.set(b.id, [c.x + left + p.w * 0.75, c.y + top + p.h]);
      tiles.push(
        <button key={b.id} type="button" className="wz-zo-tile wz-zo-board" data-zo-tile="board" data-zo-id={b.id} data-zo-name={b.name} data-zo-mark={b.id === boardId ? '' : undefined} style={at(c)} onClick={() => openBoard(b.id)}>
          <Paper board={b} theme={theme} w={p.w} h={p.h} style={{ marginLeft: left, marginTop: top }} />
          <span className="wz-zo-label" data-zo-label=""><span className="wz-zo-name">{b.name}</span></span>
        </button>,
      );
    });
    sheet.pages.forEach((pg, j) => {
      const c = laid.cells[sheet.boards.length + j]!, h = Math.round(laid.art * sheetShare(pg.length)), w = Math.min(c.w, Math.round(laid.art * 0.74)), left = (c.w - w) / 2, top = laid.art - h;
      // and leaves a Page at the middle of its top
      centre.set(pg.id, [c.x + left + w / 2, c.y + top]);
      tiles.push(
        <button key={pg.id} type="button" className="wz-zo-tile wz-zo-page" data-zo-tile="page" data-zo-id={pg.id} data-zo-name={pg.name} style={at(c)} onClick={() => goTo(pg.id)}>
          <PageSheet page={pg} w={w} h={h} style={{ marginLeft: left, marginTop: top }} />
          <span className="wz-zo-label" data-zo-label="">{pg.name}</span>
        </button>,
      );
    });
  }
  if (laid && step === 3) {
    all.forEach((p, i) => {
      const c = laid.cells[i]!;
      tiles.push(
        <button key={p.place} type="button" className="wz-zo-tile wz-zo-project" data-zo-tile="project" data-zo-id={p.place} data-zo-name={p.name} data-zo-mark={p.place === home ? '' : undefined} style={at(c)} onClick={() => openProject(p.place)}>
          <span className="wz-zo-art wz-zo-inside" style={{ width: c.w, height: laid.art }}><Inside sheet={p} theme={theme} w={c.w} h={laid.art} here={here} /></span>
          <span className="wz-zo-label wz-zo-projname" data-zo-label="">{p.name}</span>
        </button>,
      );
    });
    for (let g = 0; g < ghosts; g += 1) { const c = laid.cells[all.length + g]!; tiles.push(<div key={`ghost-${g}`} className="wz-zo-ghost" data-zo-ghost="" aria-hidden="true" style={{ left: c.x + c.w * 0.08, top: c.y + laid.art * 0.1, width: c.w * 0.84, height: laid.art * 0.8 }} />); }
  }

  const counts = `${sheet.boards.length === 1 ? t('zoomOutOneBoard') : t('zoomOutBoards').replace('{n}', String(sheet.boards.length))}, ${sheet.pages.length === 1 ? t('zoomOutOnePage') : t('zoomOutPages').replace('{n}', String(sheet.pages.length))}`;
  const figure = theme === 'machina' ? (step === 2 ? '1 : 5' : '1 : 25')
    : theme === 'flux' ? (step === 2 ? t('zoomOutFluxProject') : t('zoomOutFluxAll'))
      : step === 2 ? `${sheet.name} · ${counts}` : t('zoomOutAll');

  return createPortal(
    <div ref={root} className="wz-zo" data-zoom-out={step} tabIndex={-1} role="dialog" aria-label={step === 2 ? sheet.name : t('zoomOutAll')} style={{ ...paper, left: rect.left, top: rect.top, width: rect.width, height: rect.height }}>
      {step === 2 && <div className="wz-zo-head"><b data-zo-label="">{sheet.name}</b><span>{t('zoomOutProject')}</span></div>}
      <div className="wz-zo-scroll" style={{ top: headH, height: rect.height - headH - BAR_H, overflowY: laid?.scrolls ? 'auto' : 'hidden' }}>
        <div className="wz-zo-stage" style={{ height: laid?.height }}>
          {step === 2 && laid && (
            <svg className="wz-zo-links" width={stage!.w} height={laid.height} aria-hidden="true">
              {sheet.links.map(([p, b]) => { const from = centre.get(p), to = centre.get(b); return from && to ? <polyline key={`${p} ${b}`} data-zo-link="" data-zo-to={b} data-zo-from={`${from[0]},${from[1]}`} points={`${to[0]},${to[1]} ${to[0]},${to[1] + NAME_H} ${from[0]},${from[1]}`} /> : null; })}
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
