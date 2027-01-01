// FUGUE'S TWO MENUS ARE NOT ON THE PAGE'S EDGE (Nick, Dec 2: "hiding the menus is minimal enough"; the page "Fugue, to Try", Dec 30). A right-click on the empty room left of her Page opens the Front menu at that spot, right of it the Back menu;
// Ctrl + [ and Ctrl + ] open them at a third of the height. What is in them is today's, door for door: this file says where they stand (four lengths on <html>, read by styles/fugue-panes.css), and draws their tabs, which are circles: one, two, three.
// A press on the empty room, or Esc, shuts them. Nothing here is kept but one mark in this browser: that she has opened a menu here once, so the two small lines that say how never come again.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { closeDrawer } from '../store/menusDrawers';
import { menusAway, useEdgeRows, type EdgeRow } from '../store/pageEdge';

type Side = 'left' | 'right';
const KNOWS = 'wrizo-fugue-knows';
const knows = (): boolean => { try { return localStorage.getItem(KNOWS) === '1'; } catch { return true; } };
/** The empty room: the layers that hold everything and are themselves nothing. A press on anything else is that thing's own. */
const ROOM = 'html, body, #root, .app-main, .desk-frame-host, .desk-frame, .desk-frame-grid, .desk-frame-stagecol, .desk-frame-stage, .desk-frame-scroll-cap, .mode-stage, .mode-row, .mode-pagecol, .chrome-top, .reorg-top, .wz-strip, .desk-frame-strip, .wz-strip-section, .wz-reorg-doors, .wz-sliver, .desk-frame-sliver-anchor, .desk-frame-tutor-anchor, .desk-frame-tutor-panel-anchor';
const PANE: Record<Side, string> = { left: '.wz-sliver-panel[data-open="true"]', right: '.wz-tutor-panel[data-open="true"]' };
/** What stands in it: a tab, or in its place a source with its boxes, a Card, a saved copy (they stand in the back menu's pane while it is open; Fable, Dec 31). */
const HELD = ' > :is(.wz-drawer-slide, .reorg-search, .wz-link-dock, .wz-copy)';
const root = document.documentElement;
const seen = (q: string): DOMRect | null => { const r = document.querySelector(q)?.getBoundingClientRect(); return r && r.width > 1 && r.height > 1 ? r : null; };
const unit = (): number => Math.min(1.15, Math.max(0.62, Math.min(window.innerWidth / 2048, window.innerHeight / 1060)));
const between = (v: number, a: number, b: number): number => Math.max(a, Math.min(v, Math.max(a, b)));

/** Where a pane stands for a press at `x`, `y`: in the margin she pressed in, never over her words; on a small laptop it may lie over the rail. */
function place(side: Side, x: number, y: number, h: number): { x: number; y: number; w: number } {
  const u = unit(), page = seen('.mode-page'), W = window.innerWidth, H = window.innerHeight, w = Math.round(between(348 * u, 296, 420)), rail = seen('.desk-frame-strip')?.right ?? 0, gap = Math.round(18 * u);
  const edge = page ? (side === 'left' ? page.left : page.right) : W / 2;
  const left = side === 'left' ? between(x - w / 2, Math.min(rail + 4, Math.max(8, edge - w - gap)), edge - w - gap) : between(x - w / 2, edge + gap, W - w - Math.round(26 * u));
  return { x: Math.max(8, Math.min(left, W - w - 8)), y: between(y - h * 0.3, 62 * u, H - h - 24), w };
}

/** The empty room beside her Page, from the rail to its edge or from its edge to the window's: where the line that says how stands, never over her words. */
function margin(side: Side): { x: number; w: number } {
  const page = seen('.mode-page'), rail = seen('.desk-frame-strip')?.right ?? 0, a = side === 'left' ? rail : page?.right ?? 0, z = side === 'left' ? page?.left ?? 0 : window.innerWidth;
  return { x: a + 10, w: z - a - 20 };
}

export default function FugueMenus() {
  const { t } = useDeskLexicon(), rows = useEdgeRows();
  const [spots, setSpots] = useState<Partial<Record<Side, { x: number; y: number; w: number }>>>({});
  const asked = useRef<Partial<Record<Side, { x: number; y: number }>>>({}), rowsRef = useRef(rows); rowsRef.current = rows;
  const board = rows.some((r) => r.board), open = rows.filter((r) => r.open && !r.board), key = open.map((r) => `${r.side} ${r.value}`).join('|');

  const settle = useCallback((side: Side): void => {
    const pane = document.querySelector<HTMLElement>(PANE[side] + HELD), h = pane?.offsetHeight ?? 0, W = window.innerWidth, H = window.innerHeight, at = asked.current[side] ?? { x: side === 'left' ? W * 0.13 : W * 0.87, y: H * 0.36 };
    const p = place(side, at.x, at.y, h || H * 0.5);
    [['x', p.x], ['y', p.y], ['w', p.w]].forEach(([k, v]) => root.style.setProperty(`--fg-${side}-${k}`, `${Math.round(v as number)}px`));
    setSpots((was) => (was[side] && Math.abs(was[side].x - p.x) < 1 && Math.abs(was[side].y - p.y) < 1 && was[side].w === p.w ? was : { ...was, [side]: p }));
  }, []);
  // told before a menu opens, so that it is there when it comes; and again as it grows, a tab changes or the window does: its head stays where it is unless its foot would leave the window
  useLayoutEffect(() => {
    for (const s of ['left', 'right'] as const) settle(s);
    const grew = new ResizeObserver(() => { for (const r of rowsRef.current) if (r.open && !r.board) settle(r.side); });
    const hold = (): void => { grew.disconnect(); for (const r of rowsRef.current) { const e = r.open && !r.board ? document.querySelector(PANE[r.side] + HELD) : null; if (e) grew.observe(e); } }, put = new MutationObserver(hold);
    hold(); document.querySelectorAll('.wz-sliver-panel, .wz-tutor-panel').forEach((e) => put.observe(e, { childList: true }));
    const again = (): void => { for (const s of ['left', 'right'] as const) settle(s); };
    window.addEventListener('resize', again);
    return () => { grew.disconnect(); put.disconnect(); window.removeEventListener('resize', again); };
  }, [key, settle]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { for (const s of ['left', 'right']) for (const k of ['x', 'y', 'w']) root.style.removeProperty(`--fg-${s}-${k}`); }, []);
  // a menu that has gone forgets where she asked for it: by a key it comes where it comes by itself
  useEffect(() => { for (const s of ['left', 'right'] as const) if (!open.some((r) => r.side === s)) delete asked.current[s]; if (open.length) { try { localStorage.setItem(KNOWS, '1'); } catch { /* as it was */ } setTold(true); } }, [key]);   // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const inRoom = (e: Event): boolean => e.target instanceof Element && e.target.matches(ROOM) && !document.querySelector('[aria-modal="true"]');
    const menu = (e: MouseEvent): void => {
      if (!inRoom(e) || menusAway() || document.querySelector(".desk-frame-stage[data-split='true']")) return;   // beside a second page her own two menus are put away, in every look
      const page = seen('.mode-page'), side: Side = e.clientX < (page ? (page.left + page.right) / 2 : window.innerWidth / 2) ? 'left' : 'right', row = rowsRef.current.find((r) => r.side === side && !r.board);
      if (!row) return;
      e.preventDefault(); e.stopPropagation();
      asked.current[side] = { x: e.clientX, y: e.clientY };
      settle(side);
      if (!row.open) { const live = row.items.filter((i) => !i.disabled && !i.locked), first = live.find((i) => i.id === row.value) ?? live[0]; if (first) row.press(first.id); }
    };
    const down = (e: PointerEvent): void => { if (e.button === 0 && inRoom(e)) for (const r of rowsRef.current) if (r.open && !r.board) closeDrawer(r.side === 'left' ? 'tools' : 'tutor'); };
    window.addEventListener('contextmenu', menu, true); window.addEventListener('pointerdown', down, true);
    return () => { window.removeEventListener('contextmenu', menu, true); window.removeEventListener('pointerdown', down, true); };
  }, [settle]);

  // THE TWO LINES THAT SAY HOW: once, at the first pause after the room opens, in each margin where the menu would come; gone at the first key, and for good after her first menu
  const [told, setTold] = useState(knows), [hint, setHint] = useState(false), page = board ? null : rows.length > 0;
  useEffect(() => {
    if (told || !page) return undefined;
    const come = window.setTimeout(() => setHint(true), 1600), go = (): void => { window.clearTimeout(come); setHint(false); };
    window.addEventListener('keydown', go, { once: true });
    return () => { window.clearTimeout(come); window.removeEventListener('keydown', go); };
  }, [told, page]);

  const circles = (r: EdgeRow) => {
    const s = spots[r.side]; if (!s) return null;
    const items = r.items.filter((i) => !i.locked);
    return (
      <div key={r.side} role="tablist" aria-label={t(r.side === 'left' ? 'keysFrontMenu' : 'keysBackMenu')} className="fugue-tabs chrome-fade desk-dissolve" data-side={r.side} style={{ left: s.x, top: s.y, width: s.w } as CSSProperties}>
        {items.map((i, n) => { const word = typeof i.label === 'string' ? i.label : document.querySelector(r.mark.replace('*', i.id))?.textContent?.trim() || i.id; return (
          <button key={i.id} type="button" role="tab" data-fugue-tab={i.id} data-mark-word="under" aria-label={word} aria-selected={r.value === i.id} disabled={i.disabled} onMouseDown={(e) => e.preventDefault()} onClick={() => { if (r.value !== i.id) r.press(i.id); }}>
            {Array.from({ length: n + 1 }, (_, k) => <i key={k} aria-hidden="true" />)}</button>); })}
      </div>);
  };
  return <>
    {open.map(circles)}
    {hint && !told && !open.length && (['left', 'right'] as const).map((s) => { const m = margin(s); return m.w >= 90 ? <p key={s} className="fugue-how chrome-fade desk-dissolve" aria-hidden="true" style={{ left: m.x, top: window.innerHeight * 0.36, width: m.w }}>{t('fugueHow')}</p> : null; })}
  </>;
}
