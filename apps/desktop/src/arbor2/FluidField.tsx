// THE RHIZOME GROWING (fluid.ts is its shape). Nick, Dec 31: fluid, as on the splash, not "herky-jerky": what shows glides toward what her words have earned, a little at every frame. Jan 1: its growing ends are thin and half in the soil, always.
// TWO CANVASES: what has grown lies on the first and is not touched again; each growing end, its last few dozen pixels, is drawn afresh on the second at every frame, thinner and fainter toward the tip. The first is drawn whole again when the window, the room (day or night) or the lap
// changes, or when she takes a good deal back. It starts two frames after the key that earned it has painted, and on a machine that can't keep up it stands aside for her keys. Reduced motion: no glide.
// ITS PLACE IS THE WINDOW'S, not her page's: the strips beside her page as it stands at rest (RhizomeField gives them). A mode, a menu or a second page moves the hole her words stand in, never the rhizome.
import { memo, useEffect, useLayoutEffect, useRef, type CSSProperties } from 'react';
import { sinceALetter } from '../store/lastKey';
import { growLap, inkAt, pointAt, reaches, widthAt, type Lap, type Plot } from './fluid';

const GLIDE_MS = 620, HURRY_MS = 200;  // how long what shows takes to come most of the way; in the flash it hurries to be whole
const PIECE = 5;                       // the length of one stroke, in px
const TIP = 76;                        // how much of a growing end is still on its way out of the soil, in px
const calm = (): boolean => typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** How full a rhizome is at this goal: 3 at 100 words or fewer, 5 at 1,000 or more, by the log between (D4, Dec 6: a small goal must already read; a longer one may be fuller). */
export const branchesFor = (goalWords: number): number => Math.round(3 + 2 * Math.max(0, Math.min(1, Math.log10(Math.max(1, goalWords) / 100))));

/** Where the plot lies on the canvas: from where the desk begins under the top row, down to the WINDOW's foot, so a mode with a taller foot row covers a little of it and moves none of it, and a mode whose desk begins three pixels higher moves none of it either. */
interface Ground { W: number; H: number; k: number; up: number; plot: Plot }
/** the page at rest in this window, in px from the left (RhizomeField measures it) */
export type Strips = Omit<Plot, 'W' | 'H'>;
let head: { key: string; top: number } | null = null;
function groundOf(host: HTMLElement, { rail, pl, pr, sl, sr }: Strips): Ground | null {
  const W = host.clientWidth, H = host.clientHeight; if (W < 40 || H < 40) return null;
  const w = window.innerWidth, h = window.innerHeight, top = host.getBoundingClientRect().top, key = `${w}x${h}`;
  if (!head || head.key !== key || Math.abs(head.top - top) > 40) head = { key, top };
  return { W, H, k: Math.min(2, window.devicePixelRatio || 1), up: head.top - top, plot: { W: Math.round(W), H: Math.round(Math.max(40, h - head.top)), rail, pl, pr, sl, sr } };
}
function pen(canvas: HTMLCanvasElement, g: Ground): CanvasRenderingContext2D | null {
  const w = Math.round(g.W * g.k), h = Math.round(g.H * g.k);
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  const c = canvas.getContext('2d'); if (!c) return null;
  c.setTransform(g.k, 0, 0, g.k, 0, g.up * g.k); c.lineCap = 'butt'; c.lineJoin = 'round';
  return c;
}
const tipOf = (s: Lap['stems'][number]): number => Math.min(TIP, s.total * 0.5);
const major = (s: Lap['stems'][number]): boolean => s.kind === 'main' || s.kind === 'runner' || s.kind === 'piece';
type Box = [number, number, number, number];
/** One stretch of a stem, `a` to `b` px along it. `live`: the length it stands at, where its end is still growing (the last of it comes out of the soil as it stops). */
function stretch(c: CanvasRenderingContext2D, s: Lap['stems'][number], a: number, b: number, live: number | null, box?: Box): number {
  const tip = tipOf(s), u = live === null ? 1 : Math.max(0, Math.min(1, (live / s.total - 0.7) / 0.3)), done = u * u * (3 - 2 * u);
  let n = 0;
  for (let x = a; x < b; x += PIECE) {
    const y = Math.min(b, x + PIECE), m = (x + y) / 2, far = live === null ? 1 : Math.max(0, Math.min(1, (live - m) / tip)), near = far + (1 - far) * done, ink = inkAt(s, m) * near;
    if (ink < 0.02) continue;
    const p = pointAt(s, Math.max(0, x - 0.3)), q = pointAt(s, y);
    c.globalAlpha = ink; c.lineWidth = widthAt(s, m) * (0.35 + 0.65 * near); c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(q.x, q.y); c.stroke(); n += 1;
    if (box) { box[0] = Math.min(box[0], p.x, q.x); box[1] = Math.min(box[1], p.y, q.y); box[2] = Math.max(box[2], p.x, q.x); box[3] = Math.max(box[3], p.y, q.y); }
  }
  return n;
}
/** Lay down for good what has come out of the soil since the last frame, then each growing end on the canvas of ends. Less than what lies there already (words taken back): false, and the whole is drawn again. */
function draw(base: CanvasRenderingContext2D, ends: CanvasRenderingContext2D | null, lap: Lap, was: number[], now: number[], inks: readonly [string, string], boxes: Box[]): number | false {
  if (ends && lap.stems.some((s, i) => (was[i] ?? 0) > (now[i] >= s.total - 0.01 ? s.total : Math.max(0, now[i] - tipOf(s) * 0.5)) + 0.01)) return false;
  let strokes = 0;
  if (ends) for (const b of boxes) ends.clearRect(b[0] - 3, b[1] - 3, b[2] - b[0] + 6, b[3] - b[1] + 6);
  boxes.length = 0;
  lap.stems.forEach((s, i) => {
    const at = now[i]; if (at <= 0) return;
    const grown = at >= s.total - 0.01, to = grown || !ends ? at : Math.max(0, at - tipOf(s)), from = was[i] ?? 0, ink = major(s) ? inks[0] : inks[1];
    if (to > from) { base.strokeStyle = ink; strokes += stretch(base, s, from, to, null); was[i] = to; }
    if (!grown && ends) { const b: Box = [Infinity, Infinity, -Infinity, -Infinity]; ends.strokeStyle = ink; strokes += stretch(ends, s, was[i] ?? 0, at, at, b); if (b[2] >= b[0]) boxes.push(b); }
  });
  base.globalAlpha = 1; if (ends) ends.globalAlpha = 1;
  return strokes;
}

/** read by the checks: what is on the screen, and what a frame of it cost */
interface Said { visit: number; shown: number; target: number; whole: number; frames: number; strokes: number; ms: number; side: number; plot: Plot; stub: number; stems: { kind: string; parent: number; from: number; to: number; w: number; reach: number; total: number; x0: number; y0: number; x1: number; y1: number }[] }
const seam = window as unknown as { wrizoRhizome?: () => Said | null };

export const FluidField = memo(function FluidField({ seed, visit, p, more, flash, style, at }: {
  seed: string; /** which lap of this page's rhizome, from 0 */ visit: number; /** how much of it her words have earned, 0 to 1 */ p: number; more: number;
  /** the goal: 'true' while the whole of the finished lap rises in brass, 'fading' while the brass goes; `visit` is then the finished one, and then the next */ flash: { state: 'true' | 'fading'; visit: number } | null;
  /** the hole her words stand in, and whatever lies over it */ style: CSSProperties; /** where it may grow; the same object until the page at rest is another size */ at: Strips;
}) {
  const host = useRef<HTMLDivElement | null>(null), canvas = useRef<HTMLCanvasElement | null>(null), ends = useRef<HTMLCanvasElement | null>(null), brass = useRef<HTMLCanvasElement | null>(null);
  const live = useRef({ key: '', lap: null as Lap | null, visit: 0, shown: 0, target: 0, was: [] as number[], boxes: [] as Box[], raf: 0, last: 0, slow: 0, hurry: false, whole: 0, frames: 0, strokes: 0, ms: 0, ground: null as Ground | null, inks: ['', ''] as readonly [string, string] });
  const act = useRef({ whole: () => {}, go: () => {} });
  act.current = {
    whole: () => {
      const L = live.current, el = host.current, cv = canvas.current, ev = ends.current; if (!el || !cv || !ev) return;
      const g = groundOf(el, at), c = g && pen(cv, g), e = g && pen(ev, g); if (!g || !c || !e) return;
      // (the window's measure and the room's inks are read here and kept: a frame of growth asks the page nothing, so it never makes it lay itself out)
      const cs = getComputedStyle(el); L.ground = g; L.inks = [cs.color, cs.getPropertyValue('--arbor2-twig').trim() || cs.color];
      L.lap = growLap(seed, L.visit, more, g.plot);
      for (const x of [c, e]) x.clearRect(0, -g.up, g.W, g.H);
      L.was = []; L.boxes = []; L.whole += 1;
      L.strokes = draw(c, e, L.lap, L.was, reaches(L.lap, L.shown), L.inks, L.boxes) || 0;
    },
    go: () => {
      const L = live.current; if (L.raf) return;
      L.last = 0;
      const step = (now: number): void => {
        L.raf = 0;
        const c = canvas.current?.getContext('2d'), e = ends.current?.getContext('2d'); if (!c || !e || !L.lap || !L.ground) return;
        const dt = L.last ? now - L.last : 16; L.last = now;
        L.slow = dt > 27 ? Math.min(8, L.slow + 1) : Math.max(0, L.slow - 0.25);
        if (L.slow > 2 && sinceALetter() < 70) { L.raf = requestAnimationFrame(step); return; }   // her key first
        const t0 = performance.now(), gap = L.target - L.shown;
        L.shown = Math.abs(gap) < 0.0008 || calm() ? L.target : L.shown + gap * (1 - Math.exp(-Math.min(120, dt) / (L.hurry ? HURRY_MS : GLIDE_MS)));
        const n = draw(c, e, L.lap, L.was, reaches(L.lap, L.shown), L.inks, L.boxes);
        if (n === false) { L.shown = L.target; act.current.whole(); } else L.strokes = n;
        L.frames += 1; L.ms = performance.now() - t0;
        if (L.shown !== L.target) L.raf = requestAnimationFrame(step);
      };
      L.raf = requestAnimationFrame(step);
    },
  };
  // another page, another lap, a longer goal, another window: that lap, as far as it has come. (After a goal the next one begins from nothing but the piece left behind, and grows from there.)
  const key = `${seed}|${visit}|${more}`, stood = useRef(at);
  useLayoutEffect(() => {
    const L = live.current, first = L.key === '', after = !first && L.key.startsWith(`${seed}|`) && visit === L.visit + 1;
    L.key = key; L.visit = visit; L.target = p; L.shown = after ? 0 : p; stood.current = at;
    act.current.whole();
    if (L.shown !== L.target) act.current.go();
  }, [key]);   // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => { if (stood.current === at) return; stood.current = at; act.current.whole(); }, [at]);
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
    const ro = new ResizeObserver(() => { const k = Math.min(2, window.devicePixelRatio || 1), cv = canvas.current; if (cv && (cv.width !== Math.round(el.clientWidth * k) || cv.height !== Math.round(el.clientHeight * k))) act.current.whole(); });
    ro.observe(el);
    const mo = new MutationObserver(() => act.current.whole());   // day to night and back: other inks
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-arbor2-room'] });
    seam.wrizoRhizome = () => {
      const L = live.current, g = L.ground; if (!L.lap || !g || !host.current) return null;
      const r = reaches(L.lap, L.shown), y = host.current.getBoundingClientRect().top + g.up;
      return { visit: L.visit, shown: L.shown, target: L.target, whole: L.whole, frames: L.frames, strokes: L.strokes, ms: L.ms, side: L.lap.side, plot: g.plot, stub: L.lap.stems.filter((s) => s.to <= 0).length,
        stems: L.lap.stems.map((s, i) => { const a = s.pts[0], b = pointAt(s, r[i]); return { kind: s.kind, parent: s.parent, from: s.from, to: s.to, w: s.w0, reach: s.total ? r[i] / s.total : 0, total: s.total, x0: a.x, y0: a.y + y, x1: b.x, y1: b.y + y }; }) };   // (y from the window's top: where it stands on her screen)
    };
    return () => { ro.disconnect(); mo.disconnect(); cancelAnimationFrame(live.current.raf); live.current.raf = 0; delete seam.wrizoRhizome; };
  }, []);
  // THE GOAL: the finished lap, whole, in brass, on a canvas of its own that is only raised and let go (opacity alone); under it the finished one has given way to what it leaves behind
  const flashOf = flash?.visit;
  useLayoutEffect(() => {
    const cv = brass.current, el = host.current; if (flashOf === undefined || !cv || !el) return;
    const g = groundOf(el, at), c = g && pen(cv, g); if (!g || !c) return;
    const lap = growLap(seed, flashOf, more, g.plot);
    c.clearRect(0, -g.up, g.W, g.H); draw(c, null, lap, [], lap.stems.map((s) => s.total), ['#FF9800', '#FF9800'], []);
  }, [flashOf, seed, more]);   // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <div ref={host} className="arbor2-fluid" aria-hidden="true" data-fluid={visit} style={style}><canvas ref={canvas} /><canvas ref={ends} /></div>
      {flash && <div className="arbor2-fluid-flash" aria-hidden="true" data-flash={flash.state} style={style}><canvas ref={brass} /></div>}
    </>
  );
});
