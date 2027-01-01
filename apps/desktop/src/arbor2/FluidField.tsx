// THE RHIZOME GROWING (fluid.ts is its shape). Nick, Dec 31: fluid, as on the splash, not "herky-jerky": what shows glides toward what her words have earned, a little at every frame, and while she writes it is never quite still.
// ONE CANVAS, AND ONLY WHAT IS NEW IS DRAWN ON IT: a stem only ever grows at its tip, so a frame lays a few short strokes and nothing else is touched. It is drawn whole again when the window, the room (day or night) or the lap changes, or when she
// deletes. It starts two frames after the key that earned it has painted, and on a machine that can't keep up it stands aside for her keys. Reduced motion: no glide.
// ITS PLACE IS THE WINDOW'S, not her page's: a mode, a menu or a second page moves the hole her words stand in (RhizomeField's mask), never the rhizome (Nick, the same day: "The current rhizome also glitches out when switching to Free Write from Draft").
import { memo, useEffect, useLayoutEffect, useRef, type CSSProperties } from 'react';
import { sinceALetter } from '../store/lastKey';
import { ROOM, growLap, pointAt, reaches, widthAt, type Lap, type Pt } from './fluid';

const RAIL = 66;                       // the left edge it keeps clear of, whether the rail stands or has stepped back
const GLIDE_MS = 620, HURRY_MS = 200;  // how long what shows takes to come most of the way; in the flash it hurries to be whole
const PIECE = 4;                       // the length of one stroke, in the room's own measure
const calm = (): boolean => typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Branches a long stem carries at this goal: 3 at 100 words or fewer, 5 at 1,000 or more, by the log between (D4, Dec 6: a small goal must already read; a longer one may be fuller). */
export const branchesFor = (goalWords: number): number => Math.round(3 + 2 * Math.max(0, Math.min(1, Math.log10(Math.max(1, goalWords) / 100))));

/** `H` is the canvas's own height. THE ROOM STANDS IN THE WINDOW: from where the desk begins under the top row, down to the WINDOW's foot, so a mode with a taller foot row covers a little of it and moves none of it; and a mode whose desk begins
 *  three pixels higher moves none of it either (`head`: the first desk measured in a window of this size is the one it keeps, until one begins somewhere else altogether, as the first visit's does) */
interface Ground { W: number; H: number; k: number; at: (q: Pt) => Pt; top: number }
let head: { w: number; h: number; top: number } | null = null;
function groundOf(host: HTMLElement): Ground | null {
  const W = host.clientWidth, H = host.clientHeight; if (W < 40 || H < 40) return null;
  const w = window.innerWidth, h = window.innerHeight, top = host.getBoundingClientRect().top;
  if (!head || head.w !== w || head.h !== h || Math.abs(head.top - top) > 40) head = { w, h, top };
  const up = head.top - top, down = Math.max(40, h - head.top), cx = RAIL + (W - RAIL) / 2, cy = (down * ROOM.y) / ROOM.h, l = (cx - RAIL) / ROOM.x, r = (W - cx) / (ROOM.w - ROOM.x), t = cy / ROOM.y, b = (down - cy) / (ROOM.h - ROOM.y);
  return { W, H, k: Math.min(2, window.devicePixelRatio || 1), top, at: (q) => ({ x: cx + (q.x - ROOM.x) * (q.x < ROOM.x ? l : r), y: up + cy + (q.y - ROOM.y) * (q.y < ROOM.y ? t : b) }) };
}
function pen(canvas: HTMLCanvasElement, g: Ground): CanvasRenderingContext2D | null {
  const w = Math.round(g.W * g.k), h = Math.round(g.H * g.k);
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  const c = canvas.getContext('2d'); if (!c) return null;
  c.setTransform(g.k, 0, 0, g.k, 0, 0); c.lineCap = 'round'; c.lineJoin = 'round';
  return c;
}
/** Draw each stem from where it was drawn to, to where it stands now. */
function draw(c: CanvasRenderingContext2D, g: Ground, lap: Lap, was: number[], now: number[], inks: readonly [string, string]): number {
  let strokes = 0;
  lap.stems.forEach((s, i) => {
    const to = now[i] * s.total, from = was[i] ?? 0;
    if (to - from < 0.4 && !(now[i] === 1 && to > from)) return;
    c.strokeStyle = s.level === 0 ? inks[0] : inks[1];
    let a = from, p = g.at(pointAt(s, a));
    while (a < to) {
      const b = Math.min(to, a + PIECE), q = g.at(pointAt(s, b));
      c.lineWidth = widthAt(s, (a + b) / 2); c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(q.x, q.y); c.stroke();
      p = q; a = b; strokes += 1;
    }
    was[i] = to;
  });
  return strokes;
}

/** read by the checks: what is on the screen, and what a frame of it cost */
interface Said { visit: number; shown: number; target: number; whole: number; frames: number; strokes: number; ms: number; side: number; stub: number; stems: { level: number; parent: number; join: number; reach: number; total: number; x0: number; y0: number; x1: number; y1: number }[] }
const seam = window as unknown as { wrizoRhizome?: () => Said | null };

export const FluidField = memo(function FluidField({ seed, visit, p, more, flash, style, waits }: {
  seed: string; /** which lap of this page's rhizome, from 0 */ visit: number; /** how much of it her words have earned, 0 to 1 */ p: number; more: number;
  /** the goal: 'true' while the whole of the finished lap rises in brass, 'fading' while the brass goes; `visit` is then the finished one, and then the next */ flash: { state: 'true' | 'fading'; visit: number } | null;
  /** the hole her words stand in, and whatever lies over it */ style: CSSProperties; waits: boolean;
}) {
  const host = useRef<HTMLDivElement | null>(null), canvas = useRef<HTMLCanvasElement | null>(null), brass = useRef<HTMLCanvasElement | null>(null);
  const live = useRef({ key: '', lap: null as Lap | null, visit: 0, shown: 0, target: 0, was: [] as number[], raf: 0, last: 0, slow: 0, hurry: false, whole: 0, frames: 0, strokes: 0, ms: 0, ground: null as Ground | null, inks: ['', ''] as readonly [string, string] });
  const act = useRef({ whole: () => {}, go: () => {} });
  act.current = {
    whole: () => {
      const L = live.current, el = host.current, cv = canvas.current; if (!el || !cv || !L.lap) return;
      const g = groundOf(el), c = g && pen(cv, g); if (!g || !c) return;
      // (the window's measure and the room's inks are read here and kept: a frame of growth asks the page nothing, so it never makes it lay itself out)
      const cs = getComputedStyle(el); L.ground = g; L.inks = [cs.color, cs.getPropertyValue('--arbor2-twig').trim() || cs.color];
      c.clearRect(0, 0, g.W, g.H); L.was = []; L.whole += 1;
      L.strokes = draw(c, g, L.lap, L.was, reaches(L.lap, L.shown), L.inks);
    },
    go: () => {
      const L = live.current; if (L.raf) return;
      L.last = 0;
      const step = (now: number): void => {
        L.raf = 0;
        const c = canvas.current?.getContext('2d'); if (!c || !L.lap || !L.ground) return;
        const dt = L.last ? now - L.last : 16; L.last = now;
        L.slow = dt > 27 ? Math.min(8, L.slow + 1) : Math.max(0, L.slow - 0.25);
        if (L.slow > 2 && sinceALetter() < 70) { L.raf = requestAnimationFrame(step); return; }   // her key first
        const t0 = performance.now(), gap = L.target - L.shown, next = Math.abs(gap) < 0.0008 || calm() ? L.target : L.shown + gap * (1 - Math.exp(-Math.min(120, dt) / (L.hurry ? HURRY_MS : GLIDE_MS)));
        const back = next < L.shown - 1e-9; L.shown = next;
        if (back) act.current.whole(); else L.strokes = draw(c, L.ground, L.lap, L.was, reaches(L.lap, L.shown), L.inks);
        L.frames += 1; L.ms = performance.now() - t0;
        if (L.shown !== L.target) L.raf = requestAnimationFrame(step);
      };
      L.raf = requestAnimationFrame(step);
    },
  };
  // another page, another lap, a longer goal: that lap, as far as it has come. (After a goal the next one begins from nothing but the piece left behind, and grows from there.)
  const key = `${seed}|${visit}|${more}`;
  useLayoutEffect(() => {
    const L = live.current, first = L.key === '', after = !first && L.key.startsWith(`${seed}|`) && visit === L.visit + 1;
    L.key = key; L.visit = visit; L.lap = growLap(seed, visit, more); L.target = p; L.shown = after ? 0 : p; L.was = [];
    act.current.whole();
    if (L.shown !== L.target) act.current.go();
  }, [key]);   // eslint-disable-line react-hooks/exhaustive-deps
  // her words: two frames after the key that wrote them has painted
  useEffect(() => {
    const L = live.current; L.hurry = flash?.state === 'true';
    if (L.target === p) return undefined;
    let a = 0, b = 0;
    a = requestAnimationFrame(() => { b = requestAnimationFrame(() => { L.target = p; act.current.go(); }); });
    return () => { cancelAnimationFrame(a); cancelAnimationFrame(b); };
  }, [p, flash?.state]);
  useEffect(() => {
    const el = host.current; if (!el) return undefined;
    const ro = new ResizeObserver(() => { const g = groundOf(el), cv = canvas.current; if (g && cv && (cv.width !== Math.round(g.W * g.k) || cv.height !== Math.round(g.H * g.k))) act.current.whole(); });
    ro.observe(el);
    const mo = new MutationObserver(() => act.current.whole());   // day to night and back: other inks
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-arbor2-room'] });
    seam.wrizoRhizome = () => {
      const L = live.current, g = host.current && groundOf(host.current); if (!L.lap || !g) return null;
      const r = reaches(L.lap, L.shown);
      return { visit: L.visit, shown: L.shown, target: L.target, whole: L.whole, frames: L.frames, strokes: L.strokes, ms: L.ms, side: L.lap.side, stub: L.lap.stems.filter((s) => s.to <= 0).length,
        stems: L.lap.stems.map((s, i) => { const a = g.at(s.pts[0]), b = g.at(pointAt(s, r[i] * s.total)); return { level: s.level, parent: s.parent, join: s.joinU, reach: r[i], total: s.total, x0: a.x, y0: a.y + g.top, x1: b.x, y1: b.y + g.top }; }) };   // (y from the window's top: where it stands on her screen)
    };
    return () => { ro.disconnect(); mo.disconnect(); cancelAnimationFrame(live.current.raf); live.current.raf = 0; delete seam.wrizoRhizome; };
  }, []);
  // THE GOAL: the finished lap, whole, in brass, on a canvas of its own that is only raised and let go (opacity alone); under it the finished one has given way to what it leaves behind
  const flashOf = flash?.visit;
  useLayoutEffect(() => {
    const cv = brass.current, el = host.current; if (flashOf === undefined || !cv || !el) return;
    const g = groundOf(el), c = g && pen(cv, g); if (!g || !c) return;
    const lap = growLap(seed, flashOf, more);
    c.clearRect(0, 0, g.W, g.H); draw(c, g, lap, [], lap.stems.map(() => 1), ['#FF9800', '#FF9800']);
  }, [flashOf, seed, more]);
  return (
    <>
      <div ref={host} className="arbor2-fluid" aria-hidden="true" data-fluid={visit} data-waits={waits ? '' : undefined} style={style}><canvas ref={canvas} /></div>
      {flash && <div className="arbor2-fluid-flash" aria-hidden="true" data-flash={flash.state} style={style}><canvas ref={brass} /></div>}
    </>
  );
});
