// NOMAD'S ONE FLOATING SIGN (Nick, Dec 26, 6:02 pm: yes, "can we have it also open whatever the last tab opened was, defaulting to Text if no tab has been previously opened in that session"; Fable, 6:05 pm; the brief: fable-orders\nomad-glyph).
// One sign in a ring, anywhere on the screen she likes, in place of the two at the Page's corners and of a Board's two strips. A pull of six pixels moves it. ONE PRESS OPENS BOTH: the signs of both menus round it, each with its
// name, and the menu she last had open in this sitting (Text the first time; on a Board nothing the first time, its tools are the thing there). The signs are those menus' row of tabs: they stand as long as a menu stands and go with
// the last one, an open one's is orange, a press on another opens that one too, on its own side, and a press on an orange one shuts it. A press on the sign, or Esc, shuts everything. A press in her words leaves it all where it is.
// What each side has, and how it opens, it is told by the menus themselves (store/pageEdge.ts noteEdge), so a key that opens a menu brings the signs with it. It goes with the bars while she writes and comes back with them.
// KEPT: its place alone, in this browser only, as a share of the window (KEY). Where that place would lie over her words, or over an open menu, it stands in the nearest free one, and what is kept is not changed.
// NOTHING HERE RUNS ON A LETTER: no listener for keys on the document or the window and no frame loop (nomad-s1.mjs P2, P2b). Its one key handler is on itself, for a hand that is on it.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { backToScript } from '../reorg/search/openScript';
import { closeDrawer } from '../store/menusDrawers';
import { useEdgeRows } from '../store/pageEdge';
import { arcFor, around, CLEAR, holds, inside, meets, nearestFree, PULL, RING, startAt, type Arc, type At, type Box, type Sign } from './signPlace';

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
/** The open menus, as she sees them. */
const PANES = '.wz-sliver[data-open="true"] .wz-drawer-slide, .wz-tutor-panel[data-open="true"] :is(.wz-drawer-slide, .reorg-search)';
/** What drops out of a menu's head past its foot: the Plan's presets, a Section's presets. */
const DROPS = ':is(.wz-sliver[data-open="true"], .wz-tutor-panel[data-open="true"]) :is(.wz-back-plan-preset-list, .reorg-dockind-menu)';
const wide = (b: Box, by: number): Box => ({ left: b.left - by, top: b.top - by, right: b.right + by, bottom: b.bottom + by });
/** What it never lies over: her words, the rail, the top row; and, `menus`, whatever is open: the pane she sees, not the box it stands in, which runs to the Page's foot (the sign stepped aside for nothing). */
function inTheWay(menus: boolean, hers = true): Box[] {
  const words = hers ? wordsBox() : null, all: (Box | null)[] = [words && wide(words, CLEAR), seen(document.querySelector('.desk-frame-strip')), seen(document.querySelector('.reorg-top'))];
  if (menus) for (const q of [PANES, DROPS, '.wz-cascade-panel:not([data-visible="false"])', '.wz-cascade-survey']) all.push(...[...document.querySelectorAll(q)].map(seen));
  return all.filter((b): b is Box => !!b);
}

const MARK = <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M9.5 5.5H21.5M9.5 12H21.5M9.5 18.5H21.5" /><circle cx="4.5" cy="5.5" r="1.6" fill="currentColor" /><circle cx="4.5" cy="12" r="1.6" fill="currentColor" /><circle cx="4.5" cy="18.5" r="1.6" fill="currentColor" /></svg>;
/** A tab's own glyph, or a Board square's, as Nomad's sheets draw it there: asked of the thing itself, so a glyph is drawn in one place. */
const maskOf = (mark: string, id: string): string => { const tab = document.querySelector(mark.replace('*', id)); return tab ? getComputedStyle(tab, '::before').webkitMaskImage || 'none' : 'none'; };
/** A name beside a sign: 14 px on a laptop, 17 at 2560, as in Nomad's own menus at that width (Fable, Dec 26, 5:50 pm). */
const namePx = (): number => Math.round((14 + 3 * Math.min(1, Math.max(0, (window.innerWidth - 1366) / 1194))) * 2) / 2;
let ruler: CanvasRenderingContext2D | null = null;
const widthOf = (word: string, font: string): number => { ruler ??= document.createElement('canvas').getContext('2d'); if (!ruler) return word.length * 8; ruler.font = font; return Math.ceil(ruler.measureText(word).width) + 2; };

/** The menu last open in this sitting, on a Page (a script's is a Page's) and on a Board: in memory only. */
const lastOpen: Record<'page' | 'board', { side: string; id: string } | null> = { page: null, board: null };
const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

export default function OneSign() {
  const { t } = useDeskLexicon();
  const rows = useEdgeRows();
  const [at, setAt] = useState<At | null>(null);
  const [ring, setRing] = useState(false);
  const [arc, setArc] = useState<Arc | null>(null);
  const [away, setAway] = useState(false);
  const button = useRef<HTMLButtonElement>(null), host = useRef<HTMLDivElement>(null);
  const stood = useRef<Arc | null>(null);   // the arc as it was last laid
  const pull = useRef<{ id: number; from: At; at: At; far: boolean } | null>(null), dragged = useRef(false), byKey = useRef(false), had = useRef(false);

  const board = rows.some((r) => r.board), opened = rows.filter((r) => r.open), open = opened.map((r) => `${r.side} ${r.value}`).join(' | ');
  const items = rows.flatMap((r) => r.items.filter((i) => !i.disabled && !i.locked).map((i) => ({ row: r, id: i.id, word: typeof i.label === 'string' ? i.label : document.querySelector(r.mark.replace('*', i.id))?.textContent?.trim() || i.id })));
  const row = items.map((i) => `${i.row.side} ${i.word}`).join('|');
  const now = useRef({ items, ring });
  now.current = { items, ring };

  /** Where the sign stands, and the signs round it while they are out: asked again whenever the window, the Page or a menu has moved, never while she writes (it is out of sight then). */
  // `stay`: something open grew or shrank under them. Then they move only if they must: a Plan's row is a little taller under her pointer, and as she left it for the sign the sign went thirty pixels aside under her press (NOMAD, Dec 26)
  const settle = useCallback((stay = false) => {
    if (pull.current) return;
    const w = window.innerWidth, h = window.innerHeight, kept = readKept(), want = kept ? inside({ x: kept.x * w, y: kept.y * h }, w, h) : startAt(w, h, wordsBox()), mine = wordsBox(), hard = inTheWay(true, false), off = mine ? [wide(mine, CLEAR), ...hard] : hard;
    const next = nearestFree(want, RING / 2, w, h, off);
    setAt((was) => (was && Math.abs(was.x - next.x) < 1 && Math.abs(was.y - next.y) < 1 ? was : next));
    const font = `500 ${namePx()}px ${getComputedStyle(document.body).getPropertyValue('--font-ui') || 'sans-serif'}`;
    // and off the names of the constellations she keeps lit, where there is room for that (nomad/sky/NewSky.tsx)
    const names = [...document.querySelectorAll('.nomad-lines:is([data-kind="lit"], [data-kind="shown"]) text')].map(seen).filter((b): b is Box => !!b), clear = [...off, ...names];
    const signs = now.current.items.map((i): Sign => ({ id: i.id, side: i.row.side, name: widthOf(i.word, font) })), was0 = stay ? stood.current : null;
    const off2 = names.length ? arcFor(next, signs, w, h, clear, hard) : null;   // (off the lit names only where the signs find a place beside her words so)
    const out = !now.current.ring ? null : was0 && holds(was0, signs, w, h, off, hard) ? was0 : off2 && !off2.foot ? off2 : arcFor(next, signs, w, h, off, hard);
    stood.current = out; setArc((was) => (same(was, out) ? was : out));
    setAway(!!document.querySelector('.desk-frame-stage[data-split], .mode-pagecol[data-zoom="true"]'));
  }, []);

  // it stands: her sky measures the window again, so that no star lies under it (nomad/sky/NewSky.tsx)
  const stands = !!at; useEffect(() => { if (stands) document.dispatchEvent(new Event('wz-nomad-sign')); }, [stands]);

  // a row along the window's foot stands where the count of her words does: that is away as long (styles/nomad-one-sign.css)
  const foot = !!arc?.foot;
  useLayoutEffect(() => { if (!foot) return undefined; document.documentElement.setAttribute('data-nomad-foot-row', ''); return () => document.documentElement.removeAttribute('data-nomad-foot-row'); }, [foot]);

  // the signs come with the first menu, whoever opened it, and go with the last
  const before = useRef<Record<string, string>>({});
  useEffect(() => {
    for (const r of opened) if (before.current[r.side] !== r.value && (!r.board || r.side === 'right')) lastOpen[r.board ? 'board' : 'page'] = { side: r.side, id: r.value };
    before.current = Object.fromEntries(opened.map((r) => [r.side, r.value]));
    if (open) setRing(true); else if (had.current) setRing(false);
    had.current = !!open;
  }, [open]);   // eslint-disable-line react-hooks/exhaustive-deps
  // the menus and the Page take a third of a second to come to rest
  useLayoutEffect(() => { settle(); const later = [120, 340, 700].map((ms) => window.setTimeout(() => settle(), ms)); return () => later.forEach((n) => window.clearTimeout(n)); }, [settle, open, ring, row]);
  useEffect(() => {
    let soon = 0, later = 0;
    const calm = (): void => { if (document.documentElement.getAttribute('data-wz-writing') !== 'true') settle(); };
    // (and once more when the Page has come to rest: in a window made smaller the sign was laid beside words that had not moved yet)
    const again = (): void => { if (!soon) soon = window.setTimeout(() => { soon = 0; calm(); }, 30); window.clearTimeout(later); later = window.setTimeout(calm, 450); };
    const stage = host.current?.closest('.desk-frame')?.querySelector('.desk-frame-stage');
    const beside = new MutationObserver(again);
    if (stage) beside.observe(stage, { attributes: true, attributeFilter: ['data-split', 'data-yield'] });
    window.addEventListener('resize', again); document.addEventListener('wz-board-moved', again); document.addEventListener('wz-rail-popout', again);
    return () => { window.clearTimeout(soon); window.clearTimeout(later); beside.disconnect(); window.removeEventListener('resize', again); document.removeEventListener('wz-board-moved', again); document.removeEventListener('wz-rail-popout', again); };
  }, [settle]);

  // a menu grows and shrinks while it stands (a Plan filled from a preset, a list unfolded): the signs step off it again. Asked of the panes themselves, and not while she writes
  useEffect(() => {
    if (!open) return undefined;
    let soon = 0;
    const look = (): void => { window.clearTimeout(soon); soon = window.setTimeout(() => { if (document.documentElement.getAttribute('data-wz-writing') !== 'true') settle(true); }, 40); };
    const grew = new ResizeObserver(look), dropped = new MutationObserver(look);
    document.querySelectorAll(PANES).forEach((e) => { grew.observe(e); dropped.observe(e, { childList: true, subtree: true }); });
    return () => { window.clearTimeout(soon); grew.disconnect(); dropped.disconnect(); };
  }, [open, settle]);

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
  const standing = !!arc;
  useEffect(() => { if (standing && byKey.current) (host.current?.querySelector<HTMLElement>('[data-sign-of][data-on]') ?? host.current?.querySelector<HTMLElement>('[data-sign-of]'))?.focus({ preventScroll: true }); else if (standing && !now.current.items.some((i) => i.row.open)) button.current?.focus({ preventScroll: true }); }, [standing]);

  const press = (): void => {
    if (dragged.current) { dragged.current = false; return; }
    if (ring || open) { shut(); return; }
    setRing(true);
    const want = lastOpen[board ? 'board' : 'page'], kept = want && items.find((i) => i.row.side === want.side && i.id === want.id), first = kept || (board ? undefined : items.find((i) => i.row.side === 'left') ?? items[0]);
    first?.row.press(first.id);
  };
  // (a Board's tool that opens a window takes the signs away with it: the hand is put on the sign first, so that what gives the keyboard back when it shuts finds something there)
  const pick = (i: (typeof items)[number]): void => { const goes = i.row.board && i.row.side === 'left' && i.id !== 'line' && i.id !== 'draw' && !open; if (goes) button.current?.focus({ preventScroll: true }); i.row.press(i.id); if (goes) setRing(false); };
  const down = (e: React.PointerEvent<HTMLButtonElement>): void => { if (e.button !== 0 || !at) return; byKey.current = false; dragged.current = false; pull.current = { id: e.pointerId, from: { x: e.clientX, y: e.clientY }, at: arc?.at ?? at, far: false }; e.currentTarget.setPointerCapture(e.pointerId); };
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
  const spot = arc?.at ?? at;
  return (
    <div ref={host} className="nomad-one chrome-fade desk-dissolve" data-nomad-one="" data-away={away ? '' : undefined} data-arc={arc ? '' : undefined} onKeyDown={walk}>
      <button ref={button} type="button" className="nomad-one-sign" data-nomad-one-sign="" data-on={open ? 'true' : undefined} aria-label={t('nomadOneSign')} aria-expanded={ring || !!open}
        style={{ left: spot.x, top: spot.y }} onMouseDown={hold} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClick={(e) => { byKey.current = e.detail === 0; press(); }}>{MARK}</button>
      {arc && <div role="toolbar" aria-label={t('nomadOneSign')} className="nomad-one-arc" style={{ fontSize: namePx() }}>
        {arc.signs.map((p) => { const i = items.find((x) => x.id === p.id && x.row.side === p.side); if (!i) return null; const mask = maskOf(i.row.mark, p.id), carry = i.row.carry?.id === p.id ? i.row.carry.as : null, lit = i.row.open && i.row.value === p.id; return (
          <button key={`${p.side} ${p.id}`} type="button" aria-pressed={lit} tabIndex={-1} className="nomad-one-of" data-sign-of={p.id} data-side={p.side} data-hand={p.hand} data-on={lit ? '' : undefined} style={{ left: p.x, top: p.y, width: arc.ring, height: arc.ring, '--one-mask': mask } as CSSProperties}
            draggable={carry ? true : undefined} onDragStart={carry ? (e) => { e.dataTransfer.setData(carry, '1'); e.dataTransfer.effectAllowed = 'copy'; } : undefined} onDragEnd={carry ? () => { if (!open) setRing(false); } : undefined}
            onMouseDown={carry ? undefined : hold} onClick={(e) => { byKey.current = e.detail === 0; pick(i); }}><i aria-hidden="true" /><span>{i.word}</span></button>); })}
      </div>}
    </div>
  );
}
