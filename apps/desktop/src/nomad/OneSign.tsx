// NOMAD'S ONE FLOATING SIGN (Nick, Dec 26, 6:02 pm: yes, "can we have it also open whatever the last tab opened was, defaulting to Text if no tab has been previously opened in that session"; fable-orders\nomad-glyph).
// One sign in a ring, anywhere on the screen she likes, in place of the two at the Page's corners and of a Board's two strips. A pull of six pixels moves it.
// IT STAYS WHERE SHE PUT IT (Nick, Dec 30, 6:49 am: "It's disorienting as it works now"; Fable, 6:52 am, a to d). Nothing but her hand moves it: no nearest free place, no step aside for her words, a menu or the window's edge, and what is open
// goes with it when she pulls it. One press brings the signs of both menus round it, always in the same places (signPlace.ts ringFor), and opens the menu she last had in this sitting (Text the first time; on a Board nothing the first time,
// its tools are the thing there). THE MENUS ARE ONE BOX against the ring, beside it, above or below, whichever shows most of it: another sign changes what is in the box, the orange one shuts it, the sign or Esc shuts everything. The box
// lies over her Page and takes no room from it (components/DeskFrame.tsx `floats`); it keeps its side until she moves the sign or the window changes. A press in her words leaves it all where it is.
// What each side has, and how it opens, it is told by the menus themselves (store/pageEdge.ts noteEdge), so a key that opens a menu brings the signs with it. It goes with the bars while she writes and comes back with them.
// KEPT: its place alone, in this browser only, as a share of the window (KEY).
// NOTHING HERE RUNS ON A LETTER: no listener for keys on the document or the window and no frame loop (nomad-s1.mjs P2, P2b). Its one key handler is on itself, for a hand that is on it.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { backToScript } from '../reorg/search/openScript';
import { closeDrawer } from '../store/menusDrawers';
import { useEdgeRows } from '../store/pageEdge';
import { menuWidthFor } from '../store/sizeAt';
import { boxAt, boxHigh, inside, PULL, ringFor, sizesFor, startAt, UNDER_TOP, type At, type Box, type Side } from './signPlace';
import { useWordsOn } from './wordsFact';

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
/** The open menu, as she sees it. */
const PANE = '.wz-sliver[data-open="true"] .wz-drawer-slide, .wz-tutor-panel[data-open="true"] > :is(.wz-drawer-slide, .reorg-search, .wz-link-dock, .wz-copy)';

const MARK = <svg viewBox="0 0 24 24" width="50%" height="50%" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M9.5 5.5H21.5M9.5 12H21.5M9.5 18.5H21.5" /><circle cx="4.5" cy="5.5" r="1.6" fill="currentColor" /><circle cx="4.5" cy="12" r="1.6" fill="currentColor" /><circle cx="4.5" cy="18.5" r="1.6" fill="currentColor" /></svg>;
/** A tab's own glyph, or a Board square's, as Nomad's sheets draw it there: asked of the thing itself, so a glyph is drawn in one place. */
const maskOf = (mark: string, id: string): string => { const tab = document.querySelector(mark.replace('*', id)); return tab ? getComputedStyle(tab, '::before').webkitMaskImage || 'none' : 'none'; };
/** A name beside a sign: 14 px on a laptop, 17 at 2560, as in Nomad's own menus at that width (Fable, Dec 26, 5:50 pm). */
const namePx = (): number => Math.round((14 + 3 * Math.min(1, Math.max(0, (window.innerWidth - 1366) / 1194))) * 2) / 2;
let ruler: CanvasRenderingContext2D | null = null;
const widthOf = (word: string, font: string): number => { ruler ??= document.createElement('canvas').getContext('2d'); if (!ruler) return word.length * 8; ruler.font = font; return Math.ceil(ruler.measureText(word).width) + 2; };

/** The menu last open in this sitting, on a Page (a script's is a Page's) and on a Board: in memory only. */
const lastOpen: Record<'page' | 'board', { side: string; id: string } | null> = { page: null, board: null };
const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

/** Where it stands until she has put it anywhere, as a share of the window: found once, beside her Page at rest, and held for the sitting (a menu that opened used to move her words, and the sign with them). */
let started: At | null = null;
/** By touch alone, no mouse beside it. */
const byTouch = (): boolean => window.matchMedia('(pointer: coarse) and (not (any-pointer: fine))').matches;
const VARS = ['--one-left', '--one-top', '--one-bottom', '--one-w', '--one-max'] as const;

export default function OneSign() {
  const { t } = useDeskLexicon();
  const rows = useEdgeRows(), words = useWordsOn();
  const [at, setAt] = useState<At | null>(null);
  const [win, setWin] = useState({ w: window.innerWidth, h: window.innerHeight });
  const [ring, setRing] = useState(false);
  const [away, setAway] = useState(false);
  const button = useRef<HTMLButtonElement>(null), host = useRef<HTMLDivElement>(null);
  const side = useRef<Side | null>(null);   // the side the box has, until she moves the sign or the window changes
  const pull = useRef<{ id: number; from: At; at: At; far: boolean } | null>(null), dragged = useRef(false), byKey = useRef(false), had = useRef(false);

  const board = rows.some((r) => r.board), opened = rows.filter((r) => r.open), open = opened.map((r) => `${r.side} ${r.value}`).join(' | ');
  const items = rows.flatMap((r) => r.items.filter((i) => !i.disabled && !i.locked).map((i) => ({ row: r, id: i.id, word: typeof i.label === 'string' ? i.label : document.querySelector(r.mark.replace('*', i.id))?.textContent?.trim() || i.id })));
  const row = items.map((i) => `${i.row.side} ${i.id}`).join('|'), sizes = sizesFor(byTouch()), names = items.map((i) => `${i.row.side} ${i.word}`).join('|');
  const circle = useMemo(() => ringFor(row ? row.split('|').map((v) => { const at = v.indexOf(' '); return { side: v.slice(0, at) as 'left' | 'right', id: v.slice(at + 1) }; }) : [], sizes.sign, sizes.tab), [row, sizes.sign, sizes.tab]);

  /** Her place, or where it starts; asked when it first stands and when the window changes, and by nothing else. */
  const settle = useCallback(() => {
    if (pull.current) return;
    const w = window.innerWidth, h = window.innerHeight, half = sizesFor(byTouch()).sign / 2, kept = readKept();
    if (!kept && !started) { const p = startAt(w, h, wordsBox(), half); started = { x: p.x / w, y: p.y / h }; }
    const from = kept ?? started as At, next = inside({ x: from.x * w, y: from.y * h }, w, h, half);
    setWin((was) => { if (was.w === w && was.h === h) return was; side.current = null; return { w, h }; });
    setAt((was) => (was && Math.abs(was.x - next.x) < 1 && Math.abs(was.y - next.y) < 1 ? was : next));
    setAway(!!document.querySelector('.desk-frame-stage[data-split], .mode-pagecol[data-zoom="true"]'));
  }, []);
  // her Page comes to rest in the first moments: the sign first stands then, once, and does not travel with it
  useLayoutEffect(() => { if (readKept() || started) { settle(); return undefined; } const n = window.setTimeout(settle, 480); return () => window.clearTimeout(n); }, [settle]);
  useEffect(() => {
    let soon = 0;
    const again = (): void => { window.clearTimeout(soon); soon = window.setTimeout(settle, 30); };
    const stage = host.current?.closest('.desk-frame')?.querySelector('.desk-frame-stage'), beside = new MutationObserver(again);
    if (stage) beside.observe(stage, { attributes: true, subtree: true, attributeFilter: ['data-split', 'data-zoom'] });
    window.addEventListener('resize', again);
    return () => { window.clearTimeout(soon); beside.disconnect(); window.removeEventListener('resize', again); };
  }, [settle]);

  // THE BOX (styles/nomad-one-sign.css): where a menu stands, told before one opens, so that it is there when it comes
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (!at) return undefined;
    const font = `500 ${namePx()}px ${getComputedStyle(document.body).getPropertyValue('--font-ui') || 'sans-serif'}`, long = (s: 'left' | 'right'): number => (words ? Math.max(0, ...names.split('|').filter((n) => n.startsWith(`${s} `)).map((n) => widthOf(n.slice(s.length + 1), font) + 8)) : 0);
    const reach = { x: circle.radius + sizes.tab / 2, y: Math.max(sizes.sign / 2, ...circle.signs.map((p) => Math.abs(p.y) + sizes.tab / 2)), name: { left: long('left'), right: long('right') } }, wide = win.w >= 1600 ? Math.max(320, Math.round(menuWidthFor(win.w) * 0.84)) : 320;   // (as wide as they stood beside her Page: 374 on his window, 470 at 2560)
    const most = win.h >= 1000 ? 620 : 560, hers = !!readKept();   // hers: she has put the sign there
    const held = boxAt(at, reach, { w: wide, h: hers ? most : boxHigh(most, at, reach.y) }, win, seen(document.querySelector('.mode-page')), side.current, seen(document.querySelector('.desk-frame-strip'))?.right ?? 0, hers ? undefined : UNDER_TOP);
    side.current = held.side;
    root.setAttribute('data-nomad-box', held.side);
    [`${held.left}px`, held.top === null ? 'auto' : `${held.top}px`, held.bottom === null ? 'auto' : `${held.bottom}px`, `${wide}px`, `${held.max}px`].forEach((v, i) => root.style.setProperty(VARS[i], v));
    return undefined;
  }, [at, win, circle, sizes.sign, sizes.tab, words, names]);
  useEffect(() => () => { document.documentElement.removeAttribute('data-nomad-box'); [...VARS, '--one-head'].forEach((v) => document.documentElement.style.removeProperty(v)); }, []);
  // its × stands at its head, which is as high as what is in it where the box stands on the ring
  useEffect(() => {
    if (!open) return undefined;
    const root = document.documentElement, look = (): void => { const pane = seen(document.querySelector(PANE)); if (pane) root.style.setProperty('--one-head', `${Math.round(pane.top)}px`); };
    // (what stands in it can be put in another's place while it is open: a source with its boxes, a saved copy, and the list again. The × stayed at the first one's head. Fable, Dec 31)
    const grew = new ResizeObserver(look), hold = (): void => { grew.disconnect(); document.querySelectorAll(PANE).forEach((e) => grew.observe(e)); look(); }, put = new MutationObserver(hold);
    hold(); document.querySelectorAll('.wz-sliver-panel, .wz-tutor-panel').forEach((e) => put.observe(e, { childList: true }));
    const later = [60, 240].map((ms) => window.setTimeout(look, ms));
    return () => { grew.disconnect(); put.disconnect(); later.forEach((n) => window.clearTimeout(n)); };
  }, [open, at, win]);

  // it stands, or stands somewhere else: her sky measures the window again, so that no star lies under it (nomad/sky/NewSky.tsx)
  const stands = !!at; useEffect(() => { if (stands) document.dispatchEvent(new Event('wz-nomad-sign')); }, [stands]);

  // the signs come with the first menu, whoever opened it, and go with the last. ONE BOX: a menu that opens beside another puts the other away, by a key as by a press
  const before = useRef<Record<string, string>>({});
  useEffect(() => {
    const fresh = opened.filter((r) => before.current[r.side] !== r.value);
    for (const r of fresh) if (!r.board || r.side === 'right') lastOpen[r.board ? 'board' : 'page'] = { side: r.side, id: r.value };
    if (!board && opened.length > 1) { const last = fresh[fresh.length - 1] ?? opened[0], other = opened.find((r) => r !== last); if (other) closeDrawer(other.side === 'left' ? 'tools' : 'tutor'); }
    before.current = Object.fromEntries(opened.map((r) => [r.side, r.value]));
    if (open) setRing(true); else if (had.current) setRing(false);
    had.current = !!open;
  }, [open]);   // eslint-disable-line react-hooks/exhaustive-deps

  const shut = (): void => { for (const r of opened) { if (r.board && r.side === 'left') r.press(r.value); else closeDrawer(r.side === 'left' ? 'tools' : 'tutor'); } setRing(false); if (byKey.current) button.current?.focus({ preventScroll: true }); };
  // on a Board the signs can stand with nothing open: then a press elsewhere puts them away. With a menu open they are its tabs, and stay
  const alone = ring && !open;
  useEffect(() => {
    if (!alone) return undefined;
    const down = (e: PointerEvent): void => { if (!host.current?.contains(e.target as Node)) setRing(false); };
    document.addEventListener('pointerdown', down, true);
    return () => { document.removeEventListener('pointerdown', down, true); };
  }, [alone]);
  // opened by the keyboard, or alone, the hand is on them (Esc is theirs then); opened by a press beside a menu her caret stays where it was
  const standing = ring && !!at;
  useEffect(() => { if (standing && byKey.current) (host.current?.querySelector<HTMLElement>('[data-sign-of][data-on]') ?? host.current?.querySelector<HTMLElement>('[data-sign-of]'))?.focus({ preventScroll: true }); else if (standing && board && !open) button.current?.focus({ preventScroll: true }); }, [standing]);   // eslint-disable-line react-hooks/exhaustive-deps

  const press = (): void => {
    if (dragged.current) { dragged.current = false; return; }
    if (ring || open) { shut(); return; }
    setRing(true);
    const want = lastOpen[board ? 'board' : 'page'], kept = want && items.find((i) => i.row.side === want.side && i.id === want.id), first = kept || (board ? undefined : items.find((i) => i.row.side === 'left') ?? items[0]);
    first?.row.press(first.id);
  };
  // (a Board's tool that opens a window takes the signs away with it: the hand is put on the sign first, so that what gives the keyboard back when it shuts finds something there)
  const pick = (i: (typeof items)[number]): void => { const goes = i.row.board && i.row.side === 'left' && i.id !== 'line' && i.id !== 'draw' && !open; if (goes) button.current?.focus({ preventScroll: true }); i.row.press(i.id); if (goes) setRing(false); };
  const down = (e: React.PointerEvent<HTMLButtonElement>): void => { if (e.button !== 0 || !at) return; byKey.current = false; dragged.current = false; pull.current = { id: e.pointerId, from: { x: e.clientX, y: e.clientY }, at, far: false }; e.currentTarget.setPointerCapture(e.pointerId); };
  const move = (e: React.PointerEvent<HTMLButtonElement>): void => {
    const p = pull.current; if (!p || p.id !== e.pointerId) return;
    const dx = e.clientX - p.from.x, dy = e.clientY - p.from.y;
    if (!p.far && Math.hypot(dx, dy) < PULL) return;
    p.far = true;
    setAt(inside({ x: p.at.x + dx, y: p.at.y + dy }, win.w, win.h, sizes.sign / 2));   // the signs and the box are laid from the same middle: they go with it
  };
  const up = (e: React.PointerEvent<HTMLButtonElement>): void => {
    const p = pull.current; if (!p || p.id !== e.pointerId) return;
    pull.current = null; if (!p.far) return;
    dragged.current = true; window.setTimeout(() => { dragged.current = false; }, 0);
    const mine = e.type === 'pointercancel' ? p.at : inside({ x: p.at.x + e.clientX - p.from.x, y: p.at.y + e.clientY - p.from.y }, win.w, win.h, sizes.sign / 2);
    keep({ x: mine.x / win.w, y: mine.y / win.h }); side.current = null; setAt({ ...mine });   // moved: the box may think again which side shows most of it
    document.dispatchEvent(new Event('wz-nomad-sign'));
  };
  const walk = (e: React.KeyboardEvent<HTMLDivElement>): void => {
    if (!ring && !open) {   // Escape on the sign while nothing stands gives her words back, her caret where it was (as on the icon of a shut menu: components/DrawerTabs.tsx)
      if (e.key === 'Escape' && !backToScript()) { const page = document.querySelector<HTMLElement>('.mode-page .forward-only-editor'); if (page) { e.preventDefault(); page.focus({ preventScroll: true }); } }
      return;
    }
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); byKey.current = true; shut(); return; }
    const all = [...(host.current?.querySelectorAll<HTMLElement>('[data-sign-of]') ?? [])], i = all.indexOf(document.activeElement as HTMLElement), n = all.length;
    const to = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? (i + 1) % n : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? (i - 1 + n) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1;
    if (to >= 0 && n) { e.preventDefault(); all[to].focus({ preventScroll: true }); }
  };
  const hold = (e: React.MouseEvent): void => e.preventDefault();   // her caret stays in her words

  if (!rows.length || !at) return <div ref={host} hidden />;
  // over her words, or on a Board, whose Cards may lie under it, a sign has a ground to be read on; on the bare land it has none
  const under = ring ? (board ? 'all' : wordsBox()) : null, over = (p: { x: number; y: number }): boolean => { const r = sizes.tab / 2, x = at.x + p.x, y = at.y + p.y; return under === 'all' || (!!under && x + r > under.left && x - r < under.right && y + r > under.top && y - r < under.bottom); };
  const placed = ring ? circle.signs : [];
  return (
    <div ref={host} className="nomad-one chrome-fade desk-dissolve" data-nomad-one="" data-away={away ? '' : undefined} data-arc={ring ? '' : undefined} onKeyDown={walk} style={{ '--one-sign': `${sizes.sign}px`, '--one-tab': `${sizes.tab}px` } as CSSProperties}>
      <button ref={button} type="button" className="nomad-one-sign" data-nomad-one-sign="" data-on={open ? 'true' : undefined} aria-label={t('nomadOneSign')} aria-expanded={ring || !!open}
        style={{ left: at.x, top: at.y }} onMouseDown={hold} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClick={(e) => { byKey.current = e.detail === 0; host.current?.toggleAttribute('data-by-hand', !byKey.current); press(); }}>{MARK}</button>
      {ring && <div role="toolbar" aria-label={t('nomadOneSign')} className="nomad-one-arc" style={{ fontSize: namePx() }}>
        {placed.map((p) => { const i = items.find((x) => x.id === p.id && x.row.side === p.side); if (!i) return null; const mask = maskOf(i.row.mark, p.id), carry = i.row.carry?.id === p.id ? i.row.carry.as : null, lit = i.row.open && i.row.value === p.id; return (
          <button key={`${p.side} ${p.id}`} type="button" aria-label={i.word} aria-pressed={lit} tabIndex={-1} className="nomad-one-of" data-sign-of={p.id} data-side={p.side} data-hand={p.side} data-mark-word={p.side} data-on={lit ? '' : undefined} data-over={over(p) ? '' : undefined} style={{ left: at.x + p.x, top: at.y + p.y, '--one-mask': mask } as CSSProperties}
            draggable={carry ? true : undefined} onDragStart={carry ? (e) => { e.dataTransfer.setData(carry, '1'); e.dataTransfer.effectAllowed = 'copy'; } : undefined} onDragEnd={carry ? () => { if (!open) setRing(false); } : undefined}
            onMouseDown={carry ? undefined : hold} onClick={(e) => { byKey.current = e.detail === 0; pick(i); }}><i aria-hidden="true" /><span aria-hidden="true">{i.word}</span></button>); })}
      </div>}
    </div>
  );
}
