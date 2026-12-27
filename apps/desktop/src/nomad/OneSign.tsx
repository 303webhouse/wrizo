// NOMAD'S ONE FLOATING SIGN (Fable, Dec 26; the brief: fable-orders\nomad-glyph\brief.md). One sign in a ring, anywhere on the screen she likes, in place of the two at the Page's corners. A pull of six pixels moves it; a press opens
// the signs of both menus round it, each with its name; a press on one opens its menu beside the Page, and the sign turns orange; a press on it then shuts the menu. What each side has, and how it opens, it is told by the menus
// themselves (store/pageEdge.ts noteEdge, from reorg/edge/PageEdge.tsx): a screenplay's signs are its own. It goes with the bars while she writes and comes back with them.
// KEPT: its place, in this browser only, as a share of the window (KEY). Drawn where that place would lie over her words, or over an open menu, it stands in the nearest free one, and what is kept is not changed.
// NOTHING HERE RUNS ON A LETTER: no listener for keys on the document or the window and no frame loop (nomad-s1.mjs P2, P2b). Its one key handler is on itself, for a hand that is on it: a press takes the hand while the arc
// stands, and gives it back to where it was when the arc is put away.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { useEdgeRows, type EdgeRow } from '../store/pageEdge';
import { arcFor, around, CLEAR, inside, meets, nearestFree, PULL, RING, startAt, type Arc, type At, type Box, type Sign } from './signPlace';

const KEY = 'wrizo-nomad-sign';
const readKept = (): At | null => { try { const v = JSON.parse(localStorage.getItem('wrizo-nomad-sign') ?? 'null') as At | null; return v && Number.isFinite(v.x) && Number.isFinite(v.y) ? { x: Math.min(1, Math.max(0, v.x)), y: Math.min(1, Math.max(0, v.y)) } : null; } catch { return null; } };
const keep = (v: At): void => { try { localStorage.setItem(KEY, JSON.stringify({ x: Math.round(v.x * 1e6) / 1e6, y: Math.round(v.y * 1e6) / 1e6 })); } catch { /* this browser keeps nothing: it starts where it starts */ } };

const seen = (e: Element | null | undefined): Box | null => { const r = e?.getBoundingClientRect(); return r && r.width > 4 && r.height > 4 ? { left: r.left, top: r.top, right: r.right, bottom: r.bottom } : null; };
/** The column her words stand in, from the Page's top to the window's foot. A script's sheet keeps its margins out of it. */
function wordsBox(): Box | null {
  const sheet = seen(document.querySelector('.script-sheet'));
  if (sheet) { const w = sheet.right - sheet.left; return { left: sheet.left + w * 0.16, top: Math.max(0, sheet.top), right: sheet.right - w * 0.1, bottom: window.innerHeight }; }
  const own = [...document.querySelectorAll('.mode-page .forward-only-editor, .mode-page [data-built-list], .mode-page [data-title-sheet]')].map(seen).filter((b): b is Box => !!b && b.right > 0), page = seen(document.querySelector('.mode-page'));
  if (own.length) return { left: Math.min(...own.map((b) => b.left)), top: Math.max(0, page?.top ?? own[0].top), right: Math.max(...own.map((b) => b.right)), bottom: window.innerHeight };
  return page ? { ...page, bottom: window.innerHeight } : null;
}
const wide = (b: Box, by: number): Box => ({ left: b.left - by, top: b.top - by, right: b.right + by, bottom: b.bottom + by });
/** What it never lies over: her words, the rail, the top row; and, `menus`, whatever is open: the pane she sees, not the box it stands in, which runs to the Page's foot (the sign stepped aside for nothing). */
function inTheWay(menus: boolean): Box[] {
  const words = wordsBox(), all: (Box | null)[] = [words && wide(words, CLEAR), seen(document.querySelector('.desk-frame-strip')), seen(document.querySelector('.reorg-top'))];
  if (menus) for (const q of ['.wz-sliver[data-open="true"] .wz-drawer-slide', '.wz-tutor-panel[data-open="true"] :is(.wz-drawer-slide, .reorg-search)', '.wz-cascade-panel:not([data-visible="false"])', '.wz-cascade-survey']) all.push(...[...document.querySelectorAll(q)].map(seen));
  return all.filter((b): b is Box => !!b);
}

const MARK = <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M9.5 5.5H21.5M9.5 12H21.5M9.5 18.5H21.5" /><circle cx="4.5" cy="5.5" r="1.6" fill="currentColor" /><circle cx="4.5" cy="12" r="1.6" fill="currentColor" /><circle cx="4.5" cy="18.5" r="1.6" fill="currentColor" /></svg>;
/** A tab's own glyph, or a Board square's, as Nomad's sheets draw it there: asked of the thing itself, so a glyph is drawn in one place. */
const maskOf = (mark: string, id: string): string => { const tab = document.querySelector(mark.replace('*', id)); return tab ? getComputedStyle(tab, '::before').webkitMaskImage || 'none' : 'none'; };
/** A name beside a sign: 14 px on a laptop, 17 at 2560, as in Nomad's own menus at that width (Fable, Dec 26, 5:50 pm). */
const namePx = (): number => Math.round((14 + 3 * Math.min(1, Math.max(0, (window.innerWidth - 1366) / 1194))) * 2) / 2;
let ruler: CanvasRenderingContext2D | null = null;
const widthOf = (word: string, font: string): number => { ruler ??= document.createElement('canvas').getContext('2d'); if (!ruler) return word.length * 8; ruler.font = font; return Math.ceil(ruler.measureText(word).width) + 2; };

export default function OneSign() {
  const { t } = useDeskLexicon();
  const rows = useEdgeRows();
  const openRow: EdgeRow | undefined = rows.find((r) => r.open);
  const [at, setAt] = useState<At | null>(null);
  const [arc, setArc] = useState<Arc | null>(null);
  const [away, setAway] = useState(false);
  const button = useRef<HTMLButtonElement>(null), host = useRef<HTMLDivElement>(null);
  const pull = useRef<{ id: number; from: At; at: At; far: boolean } | null>(null), dragged = useRef(false), byKey = useRef(false), hand = useRef<HTMLElement | null>(null);

  const settle = useCallback(() => {
    if (pull.current) return;
    const w = window.innerWidth, h = window.innerHeight, kept = readKept(), want = kept ? inside({ x: kept.x * w, y: kept.y * h }, w, h) : startAt(w, h, wordsBox());
    const next = nearestFree(want, RING / 2, w, h, inTheWay(true));
    setAt((was) => (was && Math.abs(was.x - next.x) < 1 && Math.abs(was.y - next.y) < 1 ? was : next));
    setAway(!!document.querySelector('.desk-frame-stage[data-split], .mode-pagecol[data-zoom="true"]'));
  }, []);

  // the window, the Page and what stands open: looked at again when one of them moves, never while she writes (the sign is out of sight then)
  const open = rows.map((r) => (r.open ? r.side : '')).join('');
  useLayoutEffect(() => { settle(); const later = window.setTimeout(settle, 320); return () => window.clearTimeout(later); }, [settle, open, rows.length]);
  useEffect(() => {
    let soon = 0;
    const again = (): void => { if (!soon) soon = window.setTimeout(() => { soon = 0; if (document.documentElement.getAttribute('data-wz-writing') !== 'true') { setArc(null); settle(); } }, 30); };
    const stage = host.current?.closest('.desk-frame')?.querySelector('.desk-frame-stage');
    const beside = new MutationObserver(again);
    if (stage) beside.observe(stage, { attributes: true, attributeFilter: ['data-split', 'data-yield'] });
    window.addEventListener('resize', again); document.addEventListener('wz-board-moved', again); document.addEventListener('wz-rail-popout', again);
    return () => { window.clearTimeout(soon); beside.disconnect(); window.removeEventListener('resize', again); document.removeEventListener('wz-board-moved', again); document.removeEventListener('wz-rail-popout', again); };
  }, [settle]);

  const shut = useCallback((back: boolean) => { setArc(null); if (back) (byKey.current ? button.current : hand.current?.isConnected ? hand.current : button.current)?.focus({ preventScroll: true }); }, []);
  // while the arc stands a press elsewhere puts it away
  useEffect(() => {
    if (!arc) return undefined;
    const down = (e: PointerEvent): void => { if (!host.current?.contains(e.target as Node)) shut(false); };
    document.addEventListener('pointerdown', down, true);
    return () => { document.removeEventListener('pointerdown', down, true); };
  }, [arc, shut]);
  useEffect(() => { if (arc) (byKey.current ? host.current?.querySelector<HTMLElement>('[data-sign-of]') : button.current)?.focus({ preventScroll: true }); }, [arc]);

  const items = rows.flatMap((r) => r.items.filter((i) => !i.disabled && !i.locked).map((i) => ({ row: r, id: i.id, word: typeof i.label === 'string' ? i.label : document.querySelector(r.mark.replace('*', i.id))?.textContent?.trim() || i.id })));
  const press = (): void => {
    if (dragged.current) { dragged.current = false; return; }
    if (openRow) { openRow.press(openRow.value); return; }
    if (arc) { shut(true); return; }
    if (!at) return;
    const font = `500 ${namePx()}px ${getComputedStyle(button.current as HTMLElement).fontFamily}`;
    setArc(arcFor(at, items.map((i): Sign => ({ id: i.id, side: i.row.side, name: widthOf(i.word, font) })), window.innerWidth, window.innerHeight, inTheWay(true)));
  };
  const down = (e: React.PointerEvent<HTMLButtonElement>): void => { if (e.button !== 0 || !at) return; byKey.current = false; dragged.current = false; if (!arc && !host.current?.contains(document.activeElement)) hand.current = document.activeElement as HTMLElement | null; pull.current = { id: e.pointerId, from: { x: e.clientX, y: e.clientY }, at, far: false }; e.currentTarget.setPointerCapture(e.pointerId); };
  const move = (e: React.PointerEvent<HTMLButtonElement>): void => {
    const p = pull.current; if (!p || p.id !== e.pointerId) return;
    const dx = e.clientX - p.from.x, dy = e.clientY - p.from.y;
    if (!p.far && Math.hypot(dx, dy) < PULL) return;
    if (!p.far) { p.far = true; setArc(null); }
    setAt(inside({ x: p.at.x + dx, y: p.at.y + dy }, window.innerWidth, window.innerHeight));
  };
  const up = (e: React.PointerEvent<HTMLButtonElement>): void => {
    const p = pull.current; if (!p || p.id !== e.pointerId) return;
    pull.current = null; if (!p.far) return;
    dragged.current = true; window.setTimeout(() => { dragged.current = false; }, 0);
    const w = window.innerWidth, h = window.innerHeight, left = inside({ x: p.at.x + e.clientX - p.from.x, y: p.at.y + e.clientY - p.from.y }, w, h);
    // let go over her words it goes to the nearest place beside them, and that place is hers; over an open menu her own place is kept and it stands beside the menu until that is shut
    const words = inTheWay(false), mine = e.type === 'pointercancel' ? p.at : words.some((b) => meets(around(left, RING / 2), b)) ? nearestFree(left, RING / 2, w, h, words) : left;
    keep({ x: mine.x / w, y: mine.y / h }); settle();
  };
  const walk = (e: React.KeyboardEvent<HTMLDivElement>): void => {
    if (!arc) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); shut(true); return; }
    const all = [...(host.current?.querySelectorAll<HTMLElement>('[data-sign-of]') ?? [])], i = all.indexOf(document.activeElement as HTMLElement), n = all.length;
    const to = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? (i + 1) % n : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? (i - 1 + n) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1;
    if (to >= 0 && n) { e.preventDefault(); all[to].focus({ preventScroll: true }); } else if (e.key === 'Tab') shut(false);
  };

  if (!rows.length || !at) return <div ref={host} hidden />;
  const spot = arc?.at ?? at;
  return (
    <div ref={host} className="nomad-one chrome-fade desk-dissolve" data-nomad-one="" data-away={away ? '' : undefined} data-arc={arc ? '' : undefined} onKeyDown={walk}>
      <button ref={button} type="button" className="nomad-one-sign" data-nomad-one-sign="" data-on={openRow ? 'true' : undefined} aria-label={t('nomadOneSign')} aria-haspopup="menu" aria-expanded={!!arc || !!openRow}
        style={{ left: spot.x, top: spot.y }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClick={(e) => { byKey.current = e.detail === 0; press(); }}>{MARK}</button>
      {arc && <div role="menu" aria-label={t('nomadOneSign')} className="nomad-one-arc" style={{ fontSize: namePx() }}>
        {arc.signs.map((p) => { const i = items.find((x) => x.id === p.id && x.row.side === p.side); if (!i) return null; const mask = maskOf(i.row.mark, p.id), carry = i.row.carry?.id === p.id ? i.row.carry.as : null; return (
          <button key={`${p.side} ${p.id}`} type="button" role="menuitem" tabIndex={-1} className="nomad-one-of" data-sign-of={p.id} data-side={p.side} data-hand={p.hand} style={{ left: p.x, top: p.y, width: arc.ring, height: arc.ring, '--one-mask': mask } as CSSProperties}
            draggable={carry ? true : undefined} onDragStart={carry ? (e) => { e.dataTransfer.setData(carry, '1'); e.dataTransfer.effectAllowed = 'copy'; } : undefined} onDragEnd={carry ? () => setArc(null) : undefined}
            onClick={() => { setArc(null); i.row.press(p.id); }}><i aria-hidden="true" /><span>{i.word}</span></button>); })}
      </div>}
    </div>
  );
}
