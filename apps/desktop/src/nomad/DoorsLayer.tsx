import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { useDistractionFree, useFlourishChosen } from '../store/flourish';
import { useWriteQuiet } from '../flux3/jackIn';
import { doorsFor, STILL_PER_SIDE, Y_MIN, Y_MAX, type Door } from './doors';
import { paperOf, wordsOf } from './paper';
import { dimSpan, DIM_CAP } from './stars';
import { useProgress } from './progress';
import { floatUnasked, openMenu, ringOf } from './keys';
import { KeptStars } from './KeptStars';
import { NEW_LAND } from './newLand';
import { horizonHeight } from './horizon';
import { useMenusOnPage } from '../store/themeCustom';
import { useStandingHands } from '../store/menusDrawers';

// ROUND 2, BY DAY (Nick, Dec 18, note A: "the path is speckled with points of light glistening off the crystals in the sand"; the Wrizors' "A day": "the walk's path switchbacking up to the
// horizon, behind the page and through each side's door places, so the places are the same day and night and the first door never moves"; nomad-n1-grounds.mjs G5). One path a side, in that
// side's margin: it comes up from below the screen's foot, turns back and forth, passes through every door of that side from the nearest to the farthest, and climbs on in shorter and shorter
// legs to the horizon line. A leg's turn stands nearer the margin's middle the farther off it is, and the line is wider near her. Its turns are chance only in the Page's own seed, so a Page's
// path is the same every time it is drawn. It is drawn, never pressed, and the stylesheet shows it by day only.
type Pt = [number, number];
const seedOf = (s: string): number => { let h = 2166136261; for (let i = 0; i < s.length; i += 1) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
function pathThrough(stops: Pt[], lane: number[], vh: number, seed: number): { pts: Pt[]; w: number[] } {
  let s = seed || 1;
  const rnd = (): number => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  const far = vh * (1 - horizonHeight('day')), near = vh + 24;
  const depth = (y: number): number => Math.max(0, Math.min(1, (y - far) / (vh - far)));
  const [lo, hi] = lane, mid = (lo + hi) / 2, half = Math.max(8, (hi - lo) / 2 - 6);
  // a turn at height y on one side of the margin: nearer the middle the farther off it is, never quite the same reach twice
  let left = rnd() < 0.5;
  // the first frames: legs near the horizon still swung across the margin; a far turn now reaches a sliver of it, a near one most of it
  const turn = (y: number): Pt => { left = !left; const reach = half * (0.05 + 0.75 * depth(y) ** 1.4) * (0.5 + 0.5 * rnd()); return [mid + (left ? -reach : reach), y]; };
  const sorted = [...stops].sort((a, b) => b[1] - a[1]);
  const pts: Pt[] = [[mid + (rnd() - 0.5) * half, near]];
  for (const stop of sorted) {
    const from = pts[pts.length - 1];
    // a long climb turns more than once, a short one goes straight to the door
    const gap = from[1] - stop[1], turns = gap < vh * 0.06 ? 0 : Math.min(3, Math.max(1, Math.round(gap / (vh * 0.16))));
    for (let k = 1; k <= turns; k += 1) pts.push(turn(from[1] - gap * ((k - 0.5 + (rnd() - 0.5) * 0.4) / (turns + 0.5))));
    pts.push(stop);
  }
  // on past the farthest door: legs that shorten toward the horizon, then the line itself
  let y = pts[pts.length - 1][1];
  for (let i = 0; i < 8 && y - far > 4; i += 1) { y = far + (y - far) * (0.5 + 0.16 * rnd()); pts.push(turn(y)); }
  pts.push([mid + (rnd() - 0.5) * half * 0.12, far]);
  const w = pts.slice(1).map((p, i) => 0.8 + 4.2 * depth((p[1] + pts[i][1]) / 2));
  return { pts, w };
}

// THE DOORS, drawn (Nomad sky spec §0e; Fable's build brief S2): the Page's own fixed field (nomad/doors.ts) in the two margins, a star by night and a small crystal by day, each a button with a 24 px
// press area. A door on the left opens the Front menu, on the right the Back menu (the app's own drawers, through nomad/keys.ts). They are chrome, not a flourish: Distraction Free and "flourish off"
// never hide them, they hold them still at six a side (STILL_PER_SIDE); a new Page shows two, one a side. Only the margins are used: x runs between the rail and the page's left edge, and between the
// page's right edge and the screen's edge, so no door is ever over her page, the rail or the modes (the kept stars she can point at, nomad/KeptStars.tsx, stand in the same margins, under the doors); a margin too narrow for a 24 px door (a phone, a wide open menu) has none, and the keys and the
// rail still reach both menus. This layer reads the page's box when it opens, on resize and when the page resizes; it listens to no key and runs no frame loop (nomad-s1.mjs P2).
interface Box { words?: number[][]; railRight: number; pageLeft: number; pageRight: number; panelLeft: number; panelRight: number; vw: number; vh: number; top?: number; taken?: number[][]; scenery?: boolean }
// ON A BOARD (Fable, Dec 22, 3:56 pm: "The points of light stand clear of the Cards, as round 2 has it"; the Wrizors' choice 4: "no point of light sits among the Cards. The ones clear of the Cards still open the menus"). The
// Board is the window, so there are no margins: its left half holds the Front menu's points and its right half the Back's. Each side's places are the Board's own fixed sequence (nomad/doors.ts), and the first few that
// stand clear of every Card, the corner sign and the top row are lit; one that a Card comes to cover goes out and the next in the sequence lights. A side with no clear place keeps its handle. `taken`: what they keep clear of.
const BOARD_PER_SIDE = 2, BOARD_PLACES = 48, BOARD_CLEAR = 34, BOARD_HIGH = 0.2, BOARD_LOW = 0.84;   // heights: under the day's high horizon, over the night's low one
function measureBoard(): Box | null {
  if (!document.documentElement.hasAttribute('data-nomad-board')) return null;
  const wrap = document.querySelector('[data-board-window] .board-canvas-wrap')?.getBoundingClientRect();
  // A BOARD'S OTHER VIEWS (Fable, Dec 23, 12:44 am: "the two old edge handles... The points of light stand there in the Board's other views"): Storyboard, Outline, Walk, Table and Lineage stand in a column with a lane of sky each side
  // (useBoardBox.ts), so the points stand in the lanes, as beside a Page, and the handles go
  const column = wrap ? undefined : document.querySelector('[data-board-lanes] .board-area')?.getBoundingClientRect();
  // PARKED, NOT DELETED (the canvas only): if (!wrap || !(wrap.width > 0)) return null;
  const stand = wrap ?? column;
  if (!stand || !(stand.width > 0)) return null;
  const vw = window.innerWidth, vh = window.innerHeight, taken: number[][] = [];
  for (const el of document.querySelectorAll('[data-board-window] .board-box, [data-board-window] .wz-beginning, .nomad-shape-strip, .wz-dice-mark, .nomad-here, .board-filter > *, .desk-mode-strip')) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0 && r.right > 0 && r.left < vw && r.bottom > stand.top && r.top < vh) taken.push([r.left, r.top, r.right, r.bottom].map(Math.round));
  }
  // A MAP WITH A LAND ON IT is full: a point of light is a place there (studio/map/looks/sand.ts), and one that opens a menu would read as a place she never made. Both sides keep their handles.
  if (document.querySelector('[data-board-window] [data-map-land]')) taken.push([0, 0, vw, vh]);
  // where her Cards' words stand (Fable, Dec 23, 2:40 pm: "It fades out under a Card's words and comes back after, with a soft edge, set when the points of light are set and never during a drag")
  const words: number[][] = [], range = document.createRange();
  if (wrap) for (const el of document.querySelectorAll('[data-board-window] .board-box > .board-text')) {
    range.selectNodeContents(el);
    const r = range.getBoundingClientRect();
    if (r.width > 0 && r.height > 0 && r.right > 0 && r.left < vw && r.bottom > wrap.top && r.top < vh) words.push([r.left, r.top, r.width, r.height].map(Math.round));
  }
  const rail = document.querySelector('.wz-reorg-rail'), strip = rail && getComputedStyle(rail).visibility !== 'hidden' ? document.querySelector('.desk-frame-strip')?.getBoundingClientRect() : null;
  const pop = document.querySelector('.wz-cascade-panel')?.getBoundingClientRect();
  return { railRight: strip && strip.width > 0 ? Math.round(strip.right) : 0, pageLeft: column ? Math.round(column.left) : vw / 2, pageRight: column ? Math.round(column.right) : vw / 2, panelLeft: pop && pop.width > 40 && pop.left < vw / 2 ? Math.round(pop.right) : 0, panelRight: vw, vw, vh, top: Math.round(stand.top), taken, words };
}
/** THE NOTES HOME (Fable, Dec 22, 7:19 pm: by day "the path winding under the notes, as the Board has. Scenery only"): the whole window, with nothing to keep clear of; no point of light stands here and no menu opens. */
function measureNotes(): Box | null {
  if (!document.querySelector('[data-notes-home]')) return null;
  const vw = window.innerWidth, vh = window.innerHeight;
  return { railRight: 0, pageLeft: vw / 2, pageRight: vw / 2, panelLeft: 0, panelRight: vw, vw, vh, top: 0, taken: [], scenery: true };
}
const GAP = 28;      // clear air between a door's column and the page
const EDGE = 20;     // and between a door's column and the screen or the rail
const MIN_MARGIN = 44;
// THE FIRST TIME (round 2, B; picture 02: "Every point of light is ringed in two soft pulses, left then right, about 1.6 s in all, with 'Front Menu' and 'Back Menu' named once. The rings are pale,
// not orange. It plays once. With reduced motion the rings hold for 3 s."). Played once on this device (Fable, Dec 18: a device-only flag like store/firstRun.ts), marked when it starts, so a reload
// in the middle never plays it again. It waits for the splash to go (counted: at most 15 s of looking, then it plays). nomad-n2b-pulses.mjs
const NAMED = 'wrizo-nomad-doors-named';
const named = (): boolean => { try { return localStorage.getItem(NAMED) === '1'; } catch { return true; } };
const PULSE_MS = 800, HOLD_MS = 3000, SPLASH_LOOKS = 75;
type Intro = 'left' | 'right' | 'both';
const roomy = (b: Box, side: 'left' | 'right'): boolean => side === 'left' ? b.pageLeft - GAP - (Math.max(b.railRight, b.panelLeft) + EDGE) >= MIN_MARGIN : Math.min(b.vw, b.panelRight) - EDGE - (b.pageRight + GAP) >= MIN_MARGIN;

/** A Board's lit points: the first few of each side's places that stand clear. */
function boardDoors(id: string, box: Box, lane: Record<'left' | 'right', number[]>, perSide: number): Door[] {
  const lit = { left: 0, right: 0 };
  return doorsFor(id, BOARD_PLACES).map((d) => ({ ...d, y: BOARD_HIGH + ((d.y - Y_MIN) / (Y_MAX - Y_MIN)) * (BOARD_LOW - BOARD_HIGH) })).filter((d) => {
    const [lo, hi] = lane[d.side], x = lo + d.x * (hi - lo), y = d.y * box.vh;
    if (lit[d.side] >= perSide || hi - lo < MIN_MARGIN || y < (box.top ?? 0) + BOARD_CLEAR) return false;
    if ((box.taken ?? []).some(([l, t, r, b]) => x > l - BOARD_CLEAR && x < r + BOARD_CLEAR && y > t - BOARD_CLEAR && y < b + BOARD_CLEAR)) return false;
    lit[d.side] += 1;
    return true;
  });
}
const lanesOf = (box: Box): Record<'left' | 'right', number[]> => ({ left: [Math.max(box.railRight, box.panelLeft) + EDGE, box.pageLeft - GAP], right: [box.pageRight + GAP, Math.min(box.vw, box.panelRight) - EDGE] });

const pageIdOf = (hash: string): string | null => {
  const m = /^#\/page\/([^/?#]+)/.exec(hash);
  if (!m) return null;
  try { return decodeURIComponent(m[1]); } catch { return m[1]; }
};

// HER PAGE IS HER WORDS' COLUMN (the first frames, Dec 2: .mode-page spans 92 to 1264 px at 1366 wide while the words run 230 to 1107, so measuring the surface left no margin and every door crowded into one 44 px strip):
// the margins are read from the writing column itself, the editor, falling back to the surface where a page has no editor
function measure(): Box | null {
  const board = measureBoard() ?? measureNotes();
  if (board) return board;
  const page = wordsOf();
  if (!page) return null;
  const r = page.getBoundingClientRect();
  if (!(r.width > 0)) return null;
  const rail = document.querySelector('.desk-frame-strip')?.getBoundingClientRect();
  // an OPEN Front or Back menu takes its side of the margin (the frames, Dec 2: the stars drew over the open Back menu): panelLeft is the Front menu's right edge, panelRight the Back menu's left edge
  const shown = (sel: string): DOMRect | null => {
    for (const el of document.querySelectorAll(sel)) {
      const b = el.getBoundingClientRect();
      if (b.width > 40 && b.right > 0 && b.left < window.innerWidth && getComputedStyle(el).visibility !== 'hidden') return b;
    }
    return null;
  };
  const front = shown('.wz-sliver-panel'), back = shown('.wz-tutor-panel');
  // S3c (its frames: doors lay on the open Themes panel's switches): the rail's own pop-out panels take their side too, whichever side the rail is on
  const pop = shown('.wz-cascade-panel');
  const popLeft = pop && pop.left + pop.width / 2 < r.left + r.width / 2 ? pop.right : 0;
  // WHAT STANDS BESIDE THE PAGE (Split Screen's Board or Page, Workshop's side) takes the right margin whole: a point of light and its trail stood on top of it (seen at 1366, Dec 23)
  const side = shown('.wz-split-asset');
  const popRight = Math.min(pop && !popLeft ? pop.left : window.innerWidth, side && side.left > r.left ? side.left : window.innerWidth);
  // THE SHEET IS THE PAGE (item 3g, Dec 18; N1a's frames at 1366: a door stood on the sheet's edge, 12 px in, with the path under it): since the page became a sheet, .mode-page is the paper she sees,
  // wider than her words' column, so the margins end at whichever edge is outermost
  const sheet = paperOf()?.getBoundingClientRect();
  const edgeL = sheet && sheet.width > 0 ? Math.min(r.left, sheet.left) : r.left, edgeR = sheet && sheet.width > 0 ? Math.max(r.right, sheet.right) : r.right;
  // PARKED, NOT DELETED (N1a: the margins end at the sheet, not the words):
  //>  return { railRight: rail && rail.width > 0 && rail.right < r.left ? rail.right : 0, pageLeft: r.left, pageRight: r.right,
  return { railRight: rail && rail.width > 0 && rail.right < edgeL ? rail.right : 0, pageLeft: edgeL, pageRight: edgeR,
    // N2: a menu floating from its point (nomad/keys.ts) stands over the sky and takes no margin: the doors stay where they are
    panelLeft: Math.max(front && front.left < r.left && !document.documentElement.hasAttribute('data-nomad-front-at') ? front.right : 0, popLeft), panelRight: Math.min(back && back.right > r.right && !document.documentElement.hasAttribute('data-nomad-back-at') ? back.left : window.innerWidth, popRight), vw: window.innerWidth, vh: window.innerHeight };
}
const same = (a: Box | null, b: Box | null): boolean => a === b || (!!a && !!b && a.railRight === b.railRight && a.pageLeft === b.pageLeft && a.pageRight === b.pageRight && a.panelLeft === b.panelLeft && a.panelRight === b.panelRight && a.vw === b.vw && a.vh === b.vh && a.top === b.top && a.scenery === b.scenery && String(a.taken) === String(b.taken) && String(a.words) === String(b.words));

export function DoorsLayer() {
  const [hash, setHash] = useState(() => location.hash);
  const [box, setBox] = useState<Box | null>(null);
  const df = useDistractionFree();
  const chosen = useFlourishChosen('nomad');
  const still = df || !chosen;
  // FREE WRITE AND SPRINT ARE HER PAGE AND NOTHING ELSE (Fable, Dec 2; #147, #149: the app closes its menus there): the app's own quiet mark, the same in every theme, and no door is drawn
  const quiet = useWriteQuiet();
  // MORE DOORS ARRIVE AS SHE WRITES (S3b; §0e: "With the flourish on, more arrive... they are doors too"): her words as read at her last pause
  const progress = useProgress();
  const [intro, setIntro] = useState<Intro | null>(null);
  // MENUS ON THE PAGE (round 2, D): the points of light stay as scenery and stop being doors: no press, no tab stop, nothing read out, and no first-time pulses naming them
  const onPage = useMenusOnPage();
  // THE POINT SHE PRESSED STAYS LIT (round 2, B: "The point turns orange with its circle lit while the menu is open"; Fable, Dec 21, 7:32 am, N2 item 4): the door she pressed is marked until its
  // side's menu folds away (the drawers' own record of which stand open), then it goes out. nomad-n2-mend M4
  const hands = useStandingHands();
  const [lit, setLit] = useState<{ side: 'left' | 'right'; id: string } | null>(null);
  const [wasOpen, setWasOpen] = useState(false);
  const litOpen = !!lit && (lit.side === 'left' ? hands.tools : hands.tutor);
  useEffect(() => {
    if (litOpen) { setWasOpen(true); return; }
    if (wasOpen) { setWasOpen(false); setLit(null); }
  }, [litOpen, wasOpen]);
  const showing = !quiet && !!pageIdOf(hash) && !!box && !box.scenery && (roomy(box, 'left') || roomy(box, 'right'));
  // THE HANDLES GO ONLY WHERE A DOOR STANDS (Fable, Dec 21, 7:32 am, N2 item 5, "with both switches off, the page wears no handles"; a Board, or a margin too narrow for doors, keeps its handle,
  // or its menu could not be opened): the sides whose margin holds doors on this Page, quiet or not (so nothing comes and goes while she types). nomad-v1.css hides that side's handle. nomad-n2-mend M6
  const here = pageIdOf(hash), onBoard = !!box?.taken;
  const clear = onBoard && here && box ? boardDoors(here, box, lanesOf(box), still ? STILL_PER_SIDE : BOARD_PER_SIDE) : null;
  // AN OPEN MENU NEEDS NO HANDLE (the walk, Dec 23: Search, opened from the top row, takes the margin, and the old handle came back at its edge): it has its own ×, or its Close. Menus laid out as in Arbor and Machina keep theirs
  const held = (s: 'left' | 'right'): boolean => (s === 'left' ? hands.tools : hands.tutor) && !document.documentElement.hasAttribute('data-nomad-laid-out');
  // PARKED, NOT DELETED: const doorSides = !here || !box || box.scenery ? '' : (['left', 'right'] as const).filter((s) => (clear ? clear.some((d) => d.side === s) : roomy(box, s))).join(' ');
  const doorSides = !here || !box || box.scenery || NEW_LAND ? '' : (['left', 'right'] as const).filter((s) => (clear ? clear.some((d) => d.side === s) : roomy(box, s)) || held(s)).join(' ');
  useEffect(() => {
    const root = document.documentElement;
    if (doorSides) root.setAttribute('data-nomad-doors', doorSides); else root.removeAttribute('data-nomad-doors');
  }, [doorSides]);
  useEffect(() => () => document.documentElement.removeAttribute('data-nomad-doors'), []);

  useEffect(() => {
    let page: Element | null = null;
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => take()) : null;
    function take(): void {
      if (document.querySelector('[data-board-window] .board-canvas[data-dragging="true"]')) return;   // never during a drag (Fable, Dec 23, 2:40 pm): the points and the path wait for her to let go
      floatUnasked();   // a menu that opened by itself, on the way in
      const next = measure();
      setBox((was) => (same(was, next) ? was : next));
      const now = wordsOf();
      if (now !== page) { if (page) ro?.unobserve(page); page = now; if (page) ro?.observe(page); }
    }
    const onHash = () => { setHash(location.hash); window.setTimeout(take, 150); window.setTimeout(take, 700); };
    take();
    window.addEventListener('hashchange', onHash);
    window.addEventListener('resize', take);
    const poll = window.setInterval(take, 2000);   // a menu opening narrows the page from its side (AGENTS.md, Nov 26): read again, set state only when the box moved
    // the app says when a pop-out panel opens, changes or goes: look at once, and again when it has settled
    const onPop = () => { window.setTimeout(take, 30); window.setTimeout(take, 350); };
    document.addEventListener('wz-rail-popout', onPop);
    // on a Board the Cards move under the points: look again when she lets go of one, and when a scroll has come to rest
    let rest = 0;
    const onRest = () => { if (!document.documentElement.hasAttribute('data-nomad-board')) return; window.clearTimeout(rest); rest = window.setTimeout(take, 140); };
    document.addEventListener('scroll', onRest, true);
    document.addEventListener('pointerup', onRest, true);
    document.addEventListener('wz-board-moved', onPop);
    return () => { window.clearTimeout(rest); document.removeEventListener('scroll', onRest, true); document.removeEventListener('pointerup', onRest, true); document.removeEventListener('wz-board-moved', onPop); document.removeEventListener('wz-rail-popout', onPop); window.removeEventListener('hashchange', onHash); window.removeEventListener('resize', take); window.clearInterval(poll); ro?.disconnect(); };
  }, []);

  useEffect(() => {
    if (!showing || onPage || named()) return undefined;
    const timers: number[] = [];
    let looks = 0;
    const start = (): void => {
      try { localStorage.setItem(NAMED, '1'); } catch { /* a device that keeps nothing sees it each time */ }
      const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce) { setIntro('both'); timers.push(window.setTimeout(() => setIntro(null), HOLD_MS)); return; }
      setIntro('left');
      timers.push(window.setTimeout(() => setIntro('right'), PULSE_MS));
      timers.push(window.setTimeout(() => setIntro(null), PULSE_MS * 2));
    };
    const wait = (): void => { if (!document.querySelector('.wz-splash') || looks >= SPLASH_LOOKS) start(); else { looks += 1; timers.push(window.setTimeout(wait, 200)); } };
    wait();
    return () => { timers.forEach((n) => window.clearTimeout(n)); setIntro(null); };
  }, [showing, onPage]);

  if (quiet) return null;
  if (NEW_LAND) return null;   // on the land drawn again no star is a door: the Page's own two handles are, in his glyphs (nomad/newLand.ts, store/themeCustom.ts)
  const id = pageIdOf(hash);
  if (!id || !box) return null;
  const lane = lanesOf(box);
  // a side holds what its margin can (about one door to each 30 px square of the band), never more than DIM_CAP; past that the oldest fade first. Distraction Free and "flourish off" hold six, still.
  const words = progress && progress.pageId === id ? progress.words : 0;
  const holds = (side: 'left' | 'right') => Math.max(1, Math.min(DIM_CAP, Math.floor(Math.max(0, lane[side][1] - lane[side][0]) / 30) * Math.floor((box.vh * (Y_MAX - Y_MIN)) / 30)));
  const spans = { left: dimSpan(words, holds('left')), right: dimSpan(words, holds('right')) };
  const doors = clear ?? (still ? doorsFor(id, STILL_PER_SIDE) : doorsFor(id, spans.left.to).filter((d) => { const span = spans[d.side]; return d.index >= span.from && d.index < span.to; }));
  const firstOf = { left: doors.find((d) => d.side === 'left')?.id, right: doors.find((d) => d.side === 'right')?.id };
  // where each drawn door stands (the same places the buttons below take), for the day's path
  const placed = (side: 'left' | 'right'): Pt[] => { const [lo, hi] = lane[side]; return hi - lo < MIN_MARGIN ? [] : doors.filter((d) => d.side === side).map((d) => [Math.round(lo + d.x * (hi - lo)), Math.round(d.y * box.vh)] as Pt); };
  const paths = (['left', 'right'] as const).map((side) => { const stops = placed(side); return stops.length ? { side, ...pathThrough(stops, lane[side], box.vh, seedOf(id + ':' + side)) } : null; });
  // on a Board the day's path runs under her Cards, so it is drawn with the land, not over the Board with the points
  const land = onBoard ? document.getElementById('nomad-room') : null;
  const path = (
      <svg className="nomad-paths" aria-hidden="true" focusable="false">
        {!!box.words?.length && <defs>
          <filter id="nomad-path-soft" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="9" /></filter>
          <mask id="nomad-path-clear" maskUnits="userSpaceOnUse" x="0" y="0" width={box.vw} height={box.vh}><rect width={box.vw} height={box.vh} fill="#fff" />{box.words.map(([x, y, w, h], i) => <rect key={i} data-clear="" x={x - 14} y={y - 8} width={w + 28} height={h + 16} fill="#000" filter="url(#nomad-path-soft)" />)}</mask>
        </defs>}
        {paths.map((p) => p && (
          <g key={p.side} className="nomad-path" data-side={p.side} mask={box.words?.length ? 'url(#nomad-path-clear)' : undefined}>
            {p.pts.slice(1).map((b, i) => { const a = p.pts[i]; return <line key={i} className="nomad-path-core" x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} style={{ strokeWidth: `${p.w[i].toFixed(2)}px` }} />; })}
          </g>
        ))}
      </svg>
  );
  if (box.scenery) return land && !NEW_LAND ? createPortal(path, land) : null;
  return (
    <div className="nomad-doors" data-still={still ? 'true' : 'false'} data-intro={intro ?? undefined}>
      {NEW_LAND ? null : land ? createPortal(path, land) : path}
      {onBoard ? null : !still && <KeptStars snap={progress && progress.pageId === id ? progress : null} w={box.vw} h={box.vh}
        left={[Math.max(box.railRight, box.panelLeft) + 12, box.pageLeft - 12]} right={[box.pageRight + 12, Math.min(box.vw, box.panelRight) - 12]} />}
      {doors.map((d) => {
        const [lo, hi] = lane[d.side];
        if (hi - lo < MIN_MARGIN) return null;
        const px = lo + d.x * (hi - lo);
        const style = { left: `${Math.round(px)}px`, top: `${Math.round(d.y * box.vh)}px`, '--tone': d.tone } as CSSProperties;
        return (
          <button key={d.id} type="button" className="nomad-door" data-side={d.side} data-door={d.id} style={style} tabIndex={!onPage && d.id === firstOf[d.side] ? 0 : -1} aria-hidden={onPage ? 'true' : undefined} data-scenery={onPage ? 'true' : undefined}
            aria-label={d.side === 'left' ? 'Front menu' : 'Back menu'} aria-haspopup="menu" data-lit={lit && lit.id === d.id ? 'true' : undefined}
            onClick={(e) => { if (onPage) return; const b = e.currentTarget.getBoundingClientRect(); setLit({ side: d.side, id: d.id }); setWasOpen(false); openMenu(d.side, { x: b.left + b.width / 2, y: b.top + b.height / 2, r: ringOf(e.currentTarget, b) }); }}>
            {intro === 'both' || intro === d.side ? <span className="nomad-door-ring" aria-hidden="true" /> : null}
          </button>
        );
      })}
      {intro && (['left', 'right'] as const).filter((s) => intro === 'both' || intro === s).map((s) => {
        const d = doors.find((x) => x.id === firstOf[s]);
        const [lo, hi] = lane[s];
        if (!d || hi - lo < MIN_MARGIN) return null;
        return <span key={`name-${s}`} className="nomad-door-name" data-side={s} aria-hidden="true" style={{ left: `${Math.round(lo + d.x * (hi - lo))}px`, top: `${Math.round(d.y * box.vh)}px` }}>{s === 'left' ? 'Front Menu' : 'Back Menu'}</span>;
      })}
    </div>
  );
}
