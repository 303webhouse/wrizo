// THE MAP SHE WORKS ON (Fable, Dec 30, 2026; Nick, Dec 28 and 30). One canvas that the graphics chip paints, and over it one drawing for what stands on the land: places, names, text boxes, her handwriting. This file
// owns the hand, the camera, the brushes under her finger and the Eraser. It knows nothing of a Board: whoever holds the Board hands it the land and the things (`set`), and is asked for one act at a time (`Asks.act`),
// which is one Undo. It keeps no Undo of its own and saves nothing.
//
// THE HAND (Nick, Dec 30, 6:06 am) moves her view over a map larger than its window and stops at the map's edges; the map never leaves the window. A map wholly in view has nowhere to go: standing up, it turns on the spot.
// With any tool: Space or the middle button is the Hand while it is held; the right button or Shift turns; two fingers move, pinch and twist.
import { MapView, type Camera, type Pad } from './engine';
import { ONE, placeAt, sameSheet, type Sheet } from './measure';
import { blank, inkLines, type AtlasLand, type AtlasLine, type Pt } from './roll';
import { sides } from './walk';
import { area, cut, dab, within, type Brush } from './brushes';
import { FLAT, SITE } from './signs';
import { shift, together, type Packed } from './kit';
import { isBuilt, numberOf, raise, roads, SWELL } from './sites';
import { BUILT, type Built } from './towns';
import { RoadLayer, type Road, type RoadGround } from './road';

export type AtlasTool = 'hand' | 'land' | 'water' | 'raise' | 'flatten' | 'woods' | 'marsh' | 'river' | 'road' | 'border' | 'place' | 'name' | 'box' | 'pen' | 'rub';
export type Take = 'woods' | 'lines' | 'places' | 'words' | 'peaks' | 'all';
export type AtlasThing = { id: string; x: number; y: number; big?: number } & (
  | { is: 'place'; sign: string; name: string; /** the way it is built (towns.ts BUILT) */ built?: string; /** turned, in degrees */ turn?: number; /** another layout of the same kind of place */ roll?: number }
  | { is: 'name'; text: string; sea?: boolean; bend?: number; turn?: number }
  | { is: 'box'; text?: string; ink?: string; w?: number; h?: number }
  | { is: 'card'; name: string; kind?: string }
  | { is: 'ink'; strokes: Pt[][]; zoom: number });
export type NewThing = AtlasThing extends infer T ? (T extends AtlasThing ? Omit<T, 'id'> : never) : never;
/** one act of hers, whole: what is not named did not change */
export interface Act { land?: Float32Array; /** the land's plots, where they have changed with it */ sheet?: Sheet; lines?: AtlasLine[]; add?: NewThing[]; move?: { id: string; x: number; y: number; strokes?: Pt[][] }; remove?: string[] }
export interface Asks {
  act: (what: Act) => void;
  /** she pressed where a name or a text box goes: whoever holds the Board opens the typing (or the pad for her hand) there */
  word: (kind: 'name' | 'box', at: Pt, screen: { x: number; y: number }, sea: boolean) => void;
  open: (id: string) => void;
  /** a thing is picked, or none; `rect` is where it stands on the screen, again whenever it moves there */
  choose: (id: string | null, rect: DOMRect | null) => void;
  camera?: (tilt: number, whole: boolean) => void;
  /** she has drawn round a part of her land (Holding.lock) */
  outline?: (poly: Pt[]) => void;
  /** the right button pressed and let go where it was (dragged, it turns the land): the list of the thing under it, or of the land at `at` */
  menu?: (id: string | null, at: Pt, screen: { x: number; y: number }) => void;
  /** a pinch, or Ctrl and the wheel, going on out from the whole map: her Project beyond it */
  past?: () => void;
  /** the first picture stands (a graphics driver may take a second or two to make itself ready) */
  stands?: () => void;
}
export interface Holding { tool: AtlasTool; /** the brush's width, in the map's own measure (the map is 1.6 wide) */ size: number; /** outline a place and all of it is done at once */ around: boolean; take: Take; sign: string; built?: string; /** the outline is asked for alone: nothing is done to the land in it */ lock?: boolean }
export interface Shown { look: 'arbor' | 'nomad' | 'machina' | 'flux' | 'fugue' | 'ink' | 'chart' | 'hex'; night: boolean; view: '2d' | '3d'; land: AtlasLand | null; things: AtlasThing[]; seed: number; pad: Pad; hand: Holding; may: boolean; /** the part of her land that stays when the rest is rolled again: its outline is shown */ kept?: Pt[] | null }

/** how large each kind of place writes its name */
const SCALE: Record<string, number> = { village: 0.86, town: 1.02, port: 1.02, city: 1.26, metropolis: 1.56 };
const LOOKS = ['arbor', 'nomad', 'machina', 'flux', 'fugue', 'ink', 'chart', 'hex'], NS = 'http://www.w3.org/2000/svg', AREA: readonly AtlasTool[] = ['land', 'water', 'woods', 'marsh', 'rub'], BRUSHES: readonly AtlasTool[] = ['land', 'water', 'raise', 'flatten', 'woods', 'marsh', 'rub'];
const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));
const svg = (tag: string, at: Record<string, string | number> = {}): SVGElement => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(at)) e.setAttribute(k, String(v)); return e as SVGElement; };
/** a pen's line, softened between its points */
export const curve = (p: readonly Pt[]): string => { let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`; if (p.length < 2) return `${d}l.1 .1`; for (let i = 1; i < p.length - 1; i += 1) d += `Q${p[i][0].toFixed(1)} ${p[i][1].toFixed(1)} ${((p[i][0] + p[i + 1][0]) / 2).toFixed(1)} ${((p[i][1] + p[i + 1][1]) / 2).toFixed(1)}`; const l = p[p.length - 1]; return `${d}L${l[0].toFixed(1)} ${l[1].toFixed(1)}`; };
export const canStand = (): boolean => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };

export class AtlasStage {
  view: MapView; shown: Shown;
  private things: AtlasThing[] = []; private land: AtlasLand = blank(); private over: SVGSVGElement; private ring: HTMLElement; private ends: (() => void)[] = [];
  private drawings = new Map<AtlasThing, SVGElement>(); private order: SVGElement[] = []; private outline = svg('path', { class: 'atlas-around' }); private fence = svg('path', { class: 'atlas-around atlas-kept' });
  private due: 'all' | [number, number, number, number] | null = 'all'; private dueLines = true; private dirty = true; private frame = 0; private ratio: number; /** dots to a pixel: the most this screen can show, and what it gets while the view moves */ private best: number; private quick: number; private slow = 16; private brushed = 16; private ran = false; private at4 = ''; private tried = 0; private last = 0; private drawn = 0; private touched = 0;
  private raised = new Map<string, { key: string; x: number; y: number; parts: Packed; reach: number }>(); private grounds = new Uint8Array(ONE.gw * ONE.gh); private dueBuilt = true; private dueRoads = true; private ways: Packed | null = null; private labels = new Map<AtlasThing, [number, number, number]>();
  /** a person's road over the land (road.ts), and whether a way of it is drawing itself */ private way: RoadLayer | null = null; private walks = false;
  /** how far past its own edge the map may be moved: enough to see its frame; 0 in a window that shows land alone */ side = 0.045;
  private fixed = false; private least = 0; private long = 0; private lived = false; heavy = false;
  private rise = 1; private risen = 0; private riseMs = 1; private going = 0; private space = false; picked: string | null = null; private stood = false; private lost = false;
  private fingers = new Map<number, Pt>(); private doing: '' | 'two' | 'turn' | 'move' | 'thing' | 'word' | 'ink' | 'line' | 'around' | 'brush' = '';
  private down: { x: number; y: number; g: Pt; moved: boolean; t?: AtlasThing; off?: Pt; poly?: Pt[]; from?: AtlasThing } | null = null;
  private line: AtlasLine | null = null; private ink: Extract<AtlasThing, { is: 'ink' }> | null = null; private settling = 0; private gone: string[] = []; private was: { d: Float32Array; lines: AtlasLine[] } | null = null;
  private paper = document.createElement('canvas'); private measure = document.createElement('canvas').getContext('2d')!; private touch = matchMedia('(pointer:coarse)').matches; private calm = matchMedia('(prefers-reduced-motion: reduce)');

  constructor(private host: HTMLElement, private canvas: HTMLCanvasElement, over: SVGSVGElement, private asks: Asks, shown: Shown, size: { tw?: number; jw?: number; ratio?: number; /** exactly this many dots to a pixel, whatever the screen: a picture made off it */ fixed?: boolean; /** no name smaller than this many points (a picture seen at its own size: her Page, her phone) */ least?: number } = {}) {
    this.fixed = !!size.fixed; this.least = size.least ?? 0;
    this.over = over; this.shown = shown; this.paper.width = 2048; this.paper.height = 1280; this.view = new MapView(canvas, { tw: size.tw ?? (this.touch ? 1024 : 1536), jw: size.jw ?? (this.touch ? 512 : 768) });
    this.ratio = size.fixed ? size.ratio ?? 1 : Math.min(size.ratio ?? (this.touch ? 2 : 1.75), window.devicePixelRatio || 1) * (size.ratio && size.ratio < 1 ? size.ratio : 1); this.best = this.quick = this.ratio; if (size.ratio) this.tried = 2; this.ring = document.createElement('div'); this.ring.className = 'atlas-ring'; this.ring.hidden = true; host.append(this.ring); this.touched = performance.now(); this.sun(0.3);
    const on = <K extends keyof HTMLElementEventMap>(at: EventTarget, k: K | string, f: (e: never) => void, how?: AddEventListenerOptions) => { at.addEventListener(k, f as EventListener, how); this.ends.push(() => at.removeEventListener(k, f as EventListener, how)); };
    on(host, 'contextmenu', (e: MouseEvent) => { if (this.mine(e)) e.preventDefault(); }); on(host, 'mousedown', (e: MouseEvent) => { if (this.mine(e)) e.preventDefault(); });
    on(host, 'pointerdown', this.press); on(host, 'pointermove', this.move); on(host, 'pointerup', this.lift); on(host, 'pointercancel', this.lift); on(host, 'pointerleave', () => { this.ring.hidden = true; }); on(host, 'wheel', this.wheel, { passive: false });
    on(host, 'dblclick', (e: MouseEvent) => { if (!this.mine(e) || this.shown.hand.tool !== 'hand') return; const t = this.at(e.clientX, e.clientY); if (t) this.asks.open(t.id); });
    on(window, 'keydown', (e: KeyboardEvent) => { if (e.key === ' ' && !/INPUT|TEXTAREA|BUTTON|SELECT/.test((e.target as HTMLElement).tagName) && !(e.target as HTMLElement).isContentEditable && host.isConnected && host.matches(':hover, :focus-within')) { this.space = true; host.dataset.space = ''; e.preventDefault(); } }); on(window, 'keyup', (e: KeyboardEvent) => { if (e.key === ' ') { this.space = false; delete host.dataset.space; } });
    // a phone takes the graphics back while she is in another app: when it is given again everything is made anew, from what is held here
    on(canvas, 'webglcontextlost', (e: Event) => { e.preventDefault(); this.lost = true; }); on(canvas, 'webglcontextrestored', () => { const o = this.view; this.view = new MapView(canvas, { tw: o.asked, jw: size.jw ?? (this.touch ? 512 : 768) }); this.view.lay(o.sheet); Object.assign(this.view, { cam: o.cam, pad: o.pad, style: o.style, night: o.night, seed: o.seed, sun: o.sun, relief: o.relief, frame: o.frame }); this.due = 'all'; this.dueLines = true; this.dueBuilt = true; this.raised.clear(); this.lost = false; this.dirty = true; });
    // a canvas that changes its size is empty until it is drawn again: it is drawn in the same moment, before the window is shown, or the map goes out and comes back with every step of the divider beside a Page (Nick, Dec 31: "It jittered")
    const watch = new ResizeObserver(() => { this.fit(); if (this.stood && !this.lost) this.paint(performance.now()); }); watch.observe(host); this.ends.push(() => watch.disconnect()); this.set(shown); this.fit(); const c = this.view.whole(shown.view === '3d' ? 0.86 : 0, shown.view === '3d' ? -0.22 : 0); Object.assign(this.view.cam, c); this.frame = requestAnimationFrame(this.tick);
  }
  end(): void { cancelAnimationFrame(this.frame); clearTimeout(this.settling); this.ends.forEach((f) => f()); this.ring.remove(); this.over.textContent = ''; this.view.gl.getExtension('WEBGL_lose_context')?.loseContext(); }

  // ---------- what whoever holds the Board says ----------
  set(what: Partial<Shown>): void {
    const before = this.shown.hand.tool, s = (this.shown = { ...this.shown, ...what });
    if (what.land !== undefined) { this.land = s.land ? { ...s.land, d: s.land.d.slice() } : blank(); this.plots(this.land.sheet ?? ONE); /* painted into a copy of its own: what was handed over never changes under its owner */ this.due = 'all'; this.dueLines = true; }
    if (what.things || what.land !== undefined) this.dueBuilt = true; if (what.things) { this.things = what.things.slice(); if (this.ink) this.things.push(this.ink); if (this.picked && !this.things.some((t) => t.id === this.picked)) this.pick(null); }
    if (what.look !== undefined || (what.view !== undefined && s.look === 'hex')) this.dueLines = true; if (what.look !== undefined) { this.dueRoads = this.dueBuilt = true; this.view.style = Math.max(0, LOOKS.indexOf(s.look)); this.host.dataset.look = s.look; } if (what.night !== undefined) { this.view.night = s.night ? 1 : 0; this.host.dataset.night = String(s.night); } if (what.seed !== undefined) { this.view.seed = s.seed % 9973; this.view.stale = true; }
    if (what.pad) this.view.pad = s.pad; if (what.hand) { this.host.dataset.tool = s.hand.tool; if (what.hand.tool !== 'pen') this.settle(); if (what.hand.tool !== 'hand' && what.hand.tool !== before) this.pick(null); this.ring.hidden = true; }
    if (what.things || what.look !== undefined || what.night !== undefined) this.build(); this.dirty = true;
  }
  /** her map's plots, as the land in hand has them: where they are others than before, her view stays over the place it was over, as near as it was */
  private plots(S: Sheet): void {
    const v = this.view; if (sameSheet(S, v.sheet)) return; const c = v.cam, at: Pt = [c.x, c.y], near = v.near(), was = this.stood && !this.fits;
    v.lay(S); [this.paper.width, this.paper.height] = v.inked(); this.grounds = new Uint8Array(S.gw * S.gh); this.raised.clear(); this.dueRoads = this.dueBuilt = true; c.zoom *= near / v.near();
    if (this.stood) { if (was) { c.x = at[0]; c.y = at[1]; this.hold(); } else this.whole(700); }
  }
  /** how many plots her map has, and where */
  get extent(): Sheet { return this.view.sheet; }
  /** the whole map, inside the clear part of its window */
  whole(ms = 850): void { const up = this.shown.view === '3d', c = this.view.cam; this.go(this.view.whole(up ? 0.86 : 0, up ? (Math.abs(c.turn) < 0.02 ? -0.22 : clamp(c.turn, -0.7, 0.7)) : 0), ms); }
  /** lie it flat, or stand it up */
  stand(view: '2d' | '3d'): void { this.set({ view }); this.whole(); }
  tilt(v: number): void { this.view.cam.tilt = clamp(v, 0.2, 1.24); this.hold(); }
  sun(t: number): void { const a = Math.PI * (0.12 + t * 0.76); this.view.sun = [-Math.cos(a) * 0.9, 0.42 + 0.2 * Math.sin(a), 0.22 + 0.55 * Math.sin(a)]; this.view.stale = true; this.dirty = true; }
  nearer(k: number, x = this.canvas.getBoundingClientRect().left + this.canvas.clientWidth / 2, y = this.canvas.getBoundingClientRect().top + this.canvas.clientHeight / 2): void { const c = this.view.cam, a = this.ground(x, y); c.zoom = clamp(c.zoom * k, 0.3, 11 * (c.zoom / this.view.near())); const b = this.ground(x, y); c.x += a[0] - b[0]; c.y += a[1] - b[1]; this.hold(); }
  /** one step nearer or farther, by a button: over the middle of what she sees */
  step(k: number): void { const c = this.view.cam, was = { ...c }; this.nearer(k); const to = { ...c }; Object.assign(c, was); this.touched = performance.now(); this.go(to, 280); }
  /** a land arrives: it rises out of the sea */
  arrive(ms = 1500): void { this.rise = this.calm.matches ? 1 : 0; this.risen = performance.now(); this.riseMs = ms; this.dirty = true; }
  pick(id: string | null): void { if (this.picked === id) return; const cls = (q: string | null, on: boolean) => { const t = this.things.find((v) => v.id === q); if (t) this.drawings.get(t)?.classList.toggle('sel', on); }; cls(this.picked, false); this.picked = id; cls(id, true); this.dirty = true; if (!id) this.asks.choose(null, null); }
  /** the map as a picture of its own, for a file, a Page or a small preview: the land alone; what stands on it is the overlay's */
  picture(w: number): HTMLCanvasElement { const c = document.createElement('canvas'), S = this.view.sheet, h = Math.round((w / S.w) * S.h), { canvas, view } = this, [mx, my] = view.mid, was = { w: canvas.width, h: canvas.height, cam: { ...view.cam }, pad: view.pad, frame: view.frame }; canvas.width = w; canvas.height = h; view.pad = { l: 0, r: 0, t: 0, b: 0 }; Object.assign(view.cam, { x: mx, y: my, zoom: 1.03, tilt: 0, turn: 0 }); view.draw(0); c.width = w; c.height = h; c.getContext('2d')!.drawImage(canvas, 0, 0); canvas.width = was.w; canvas.height = was.h; view.pad = was.pad; Object.assign(view.cam, was.cam); this.dirty = true; return c; }
  /** A small picture of another land in the look she is in, for the five she chooses from; '' while the look is still being made ready. The map is put back at once: the next frame draws it before anything is shown. */
  small(land: AtlasLand, seed: number, w: number): string {
    const { canvas, view } = this, S = view.sheet, [mx, my] = view.mid, h = Math.round((w / S.w) * S.h), was = { w: canvas.width, h: canvas.height, cam: { ...view.cam }, pad: view.pad, frame: view.frame, seed: view.seed, alive: view.alive, relief: view.relief };
    Object.assign(view, { plain: true, seed: seed % 9973, pad: { l: 0, r: 0, t: 0, b: 0 }, frame: 0, alive: 0, relief: 0.155, part: null }); view.setLand(land.d); inkLines(this.paper, this.walked(land.lines), S); view.setLines(this.paper); canvas.width = w; canvas.height = h; Object.assign(view.cam, { x: mx, y: my, zoom: 1.03, tilt: 0, turn: 0 });
    let out = ''; if (view.draw(0)) { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d')!.drawImage(canvas, 0, 0); out = c.toDataURL('image/jpeg', 0.92); }
    canvas.width = was.w; canvas.height = was.h; Object.assign(view.cam, was.cam); Object.assign(view, { plain: false, pad: was.pad, frame: was.frame, seed: was.seed, alive: was.alive, relief: was.relief, stale: true }); this.due = 'all'; this.dueLines = true; this.dirty = true; return out;
  }
  /** the view stands over this one with so much of the map across its window (a Place's own page), at once or by a slide */
  above(id: string, across: number, ms = 0): void {
    const t = this.things.find((v) => v.id === id), c = this.view.cam, w = this.canvas.clientWidth; if (!t || !w) return; const was = { ...c };
    c.zoom *= (this.view.unit() * w) / across; Object.assign(c, { x: t.x, y: t.y - 20 * this.view.unit() /* its name stands under it */, turn: 0 }); this.hold(); if (ms) { const to = { ...c }; Object.assign(c, was); this.go(to, ms); } else this.going += 1;
  }
  /** the keyboard stands on this one: it is picked as a press picks it, and where it lies out of her sight the map slides to it */
  reach(id: string): void {
    const t = this.things.find((v) => v.id === id); if (!t) return;
    this.pick(id);
    const [x, y] = this.screen(t.x, t.y), p = this.view.pad, w = this.canvas.clientWidth, h = this.canvas.clientHeight, edge = 24;
    if (x >= p.l + edge && x <= w - p.r - edge && y >= p.t + edge && y <= h - p.b - edge) return;
    const c = this.view.cam, was = { ...c }; Object.assign(c, { x: t.x, y: t.y }); this.hold(); const to = { ...c }; Object.assign(c, was); this.go(to, 320);
  }
  /** the middle of what she has in view, on the map and never off it */
  middle(): Pt { const r = this.canvas.getBoundingClientRect(), p = this.view.pad, [x, y] = this.ground(r.left + (r.width + p.l - p.r) / 2, r.top + (r.height + p.t - p.b) / 2); const S = this.view.sheet; return [clamp(x, S.x0, S.x0 + S.w), clamp(y, S.y0, S.y0 + S.h)]; }
  ground(px: number, py: number): Pt {
    const r = this.canvas.getBoundingClientRect(), nx = ((px - r.left) / r.width) * 2 - 1, ny = 1 - ((py - r.top) / r.height) * 2, m = this.view.matrix(), [mx, my] = this.view.mid; let z = 0, X = 0, Y = 0;
    for (let i = 0; i < 5; i += 1) { const a = m[0] - nx * m[3], b = m[4] - nx * m[7], c = nx * (m[11] * z + m[15]) - m[8] * z - m[12], d = m[1] - ny * m[3], e = m[5] - ny * m[7], f = ny * (m[11] * z + m[15]) - m[9] * z - m[13], q = a * e - b * d || 1e-9; X = (c * e - b * f) / q; Y = (a * f - c * d) / q; z = Math.max(0, this.height(X + mx, Y + my)) * this.view.up(); }
    return [X + mx, Y + my];
  }
  /** does the map lie under this point of its window? (asked of the ground at the sea's level; near by the map's corners are behind her, so they cannot be asked where they are) */
  lies(x: number, y: number): boolean { const m = this.view.m ?? this.view.matrix(), nx = (x / (this.canvas.clientWidth || 1)) * 2 - 1, ny = 1 - (y / (this.canvas.clientHeight || 1)) * 2, a = m[0] - nx * m[3], b = m[4] - nx * m[7], c = nx * m[15] - m[12], d = m[1] - ny * m[3], e = m[5] - ny * m[7], f = ny * m[15] - m[13], q = a * e - b * d || 1e-9, X = (c * e - b * f) / q, Y = (a * f - c * d) / q; return Math.abs(X) < this.view.sheet.w / 2 && Math.abs(Y) < this.view.sheet.h / 2 && m[3] * X + m[7] * Y + m[15] > 0; }
  height(x: number, y: number): number { return this.land.d[placeAt(this.view.sheet, x, y) * 4]; }

  // ---------- the camera ----------
  /** where a place of the map stands in the window, in the canvas's own pixels */
  /** how high the land stands there to the eye: a hexagon stands at one height, its own */
  private rises(x: number, y: number): number {
    if (this.shown.look !== 'hex') return Math.max(0, this.height(x, y));
    const HW = 0.054, HR = (0.054 / Math.sqrt(3)) * 1.5, sy = 1 - y, near = Math.round(sy / HR); let mx = x, my = sy, bd = Infinity;
    for (let r = near - 1; r <= near + 1; r += 1) { const off = Math.abs(r % 2) * HW * 0.5, c = Math.round((x - off) / HW) * HW + off, d = (x - c) ** 2 + (sy - r * HR) ** 2; if (d < bd) { bd = d; mx = c; my = r * HR; } }
    let sum = 0; for (let i = 0; i < 7; i += 1) { const a = (i * Math.PI) / 3, k = i === 6 ? 0 : 0.015; sum += this.height(mx + Math.cos(a) * k, 1 - my + Math.sin(a) * k); }
    const h = sum / 7; return h <= 0 ? 0 : Math.floor(Math.min(1, h) / 0.07) * 0.07 + 0.012;
  }
  /** on the flat hex map a river and a border keep to the sides of the hexagons (walk.ts) */
  private walked(lines: readonly AtlasLine[]): readonly AtlasLine[] {
    if (this.shown.look !== 'hex' || this.shown.view === '3d') return lines;
    return lines.map((l) => (l.kind === 'road' || l.pts.length < 2 ? l : { ...l, pts: sides(l.pts.map(([x, y]) => ({ x: x * 1000, y: (1 - y) * 1000 }))).map((p): Pt => [p.x / 1000, 1 - p.y / 1000]) }));
  }
  screen(x: number, y: number, h = this.rises(x, y) * this.rise): Pt { const [a, b] = this.view.project(x, y, h); return [a * this.canvas.clientWidth, b * this.canvas.clientHeight]; }
  private room(): Pt { const { cam: c, pad: p } = this.view, u = this.view.unit(), w = ((this.canvas.clientWidth - p.l - p.r) * u) / 2, h = ((this.canvas.clientHeight - p.t - p.b) * u) / 2 / Math.max(0.3, Math.cos(c.tilt)), a = Math.abs(Math.cos(c.turn)), b = Math.abs(Math.sin(c.turn)), side = this.side; return [Math.max(0, this.view.sheet.w / 2 - (a * w + b * h) + side), Math.max(0, this.view.sheet.h / 2 - (b * w + a * h) + side)]; }
  get fits(): boolean { const [x, y] = this.room(); return x < 0.06 && y < 0.06; }
  private hold(): void { const c = this.view.cam, o = this.view.whole(c.tilt, c.turn); if (c.zoom < o.zoom * 0.94) c.zoom = o.zoom * 0.94; const [x, y] = this.room(), [cx, cy] = this.view.mid, mx = o.x + (cx - o.x) * Math.min(1, x * 3), my = o.y + (cy - o.y) * Math.min(1, y * 3); c.x = clamp(c.x, mx - x, mx + x); c.y = clamp(c.y, my - y, my + y); this.dirty = true; }
  private slide(dx: number, dy: number): void { const c = this.view.cam, r = this.canvas.getBoundingClientRect(), p = this.view.pad, mx = r.left + (r.width + p.l - p.r) / 2, my = r.top + (r.height + p.t - p.b) / 2, a = this.ground(mx, my), b = this.ground(mx - dx, my - dy); c.x += b[0] - a[0]; c.y += b[1] - a[1]; this.hold(); }
  private spin(dx: number, dy: number): void { const c = this.view.cam, whole = this.fits; c.turn += dx * 0.0042; c.tilt = clamp(c.tilt - dy * 0.004, 0.2, 1.24); if (whole) { const o = this.view.whole(c.tilt, c.turn); Object.assign(c, { x: o.x, y: o.y, zoom: o.zoom }); } else this.hold(); }
  go(to: Partial<Camera>, ms = 850): void { const c = this.view.cam, from = { ...c }, t0 = performance.now(), me = (this.going += 1); if (this.calm.matches || ms < 1) { Object.assign(c, to); this.dirty = true; return; } const step = (n: number) => { if (me !== this.going) return; const u = clamp((n - t0) / ms, 0, 1), e = 1 - Math.pow(1 - u, 3); for (const k of Object.keys(to) as (keyof Camera)[]) c[k] = k === 'zoom' ? from[k] * Math.pow(to[k]! / from[k], e) : from[k] + (to[k]! - from[k]) * e; this.dirty = true; if (u < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }
  private fit(): void { const w = this.canvas.clientWidth, h = this.canvas.clientHeight; if (!w || !h) return; const whole = this.canvas.width < 2 || this.fits; this.canvas.width = Math.round(w * this.ratio); this.canvas.height = Math.round(h * this.ratio); if (whole) this.whole(0); else this.hold(); this.dirty = true; }

  // ---------- one press ----------
  /** the tools, trays and menus that lie in the same box carry data-atlas-ui, and a press on them is theirs */
  private mine(e: Event): boolean { return !(e.target as HTMLElement).closest('[data-atlas-ui]'); }
  private inside([x, y]: Pt): boolean { const S = this.view.sheet; return x > S.x0 && y > S.y0 && x < S.x0 + S.w && y < S.y0 + S.h; }
  private press = (e: PointerEvent): void => {
    if (!this.mine(e)) return; this.host.setPointerCapture(e.pointerId); this.fingers.set(e.pointerId, [e.clientX, e.clientY]); this.going += 1; this.touched = performance.now(); const { hand, may } = this.shown, tool = hand.tool;
    if (this.fingers.size === 2) { this.drop(); this.doing = 'two'; this.ring.hidden = true; return; } if (this.fingers.size > 2) return;
    const g = this.ground(e.clientX, e.clientY); this.down = { x: e.clientX, y: e.clientY, g, moved: false }; if (e.button === 2 || (e.shiftKey && tool === 'hand')) { this.doing = 'turn'; return; }
    const got = tool === 'hand' && !this.space ? this.at(e.clientX, e.clientY) : null; if (got && this.stands(got) && got.id !== this.picked) { this.doing = 'move'; this.down.t = got; return; } if (got) { this.doing = 'thing'; this.down.t = got; this.down.from = got; this.down.off = [got.x - g[0], got.y - g[1]]; return; }
    this.pick(null); const drawsRound = hand.around && AREA.includes(tool); if (tool === 'hand' || !may || this.space || e.button === 1 || (!this.inside(g) && !drawsRound)) { this.doing = 'move'; return; }
    if (tool === 'place') { this.doing = ''; this.asks.act({ add: [{ is: 'place', sign: hand.sign, name: '', ...(hand.built ? { built: hand.built } : {}), x: g[0], y: g[1] }] }); return; } if (tool === 'name' || tool === 'box') { this.doing = 'word'; return; }
    if (tool === 'pen') { this.doing = 'ink'; if (!this.ink) { this.ink = { id: ' ink', is: 'ink', strokes: [], zoom: this.view.near(), x: g[0], y: g[1] }; this.things.push(this.ink); } clearTimeout(this.settling); this.ink.strokes.push([g]); this.build(); this.dirty = true; return; }
    this.was = { d: this.land.d.slice(), lines: this.land.lines }; this.gone = [];
    if (tool === 'river' || tool === 'road' || tool === 'border') { this.doing = 'line'; this.line = { kind: tool, pts: [g], wide: 0.55 }; this.land.lines = [...this.land.lines, this.line]; return; } if (drawsRound) { this.doing = 'around'; this.down.poly = [g]; return; }
    this.doing = 'brush'; this.stroke(g, g);
  };
  private move = (e: PointerEvent): void => {
    this.touched = performance.now(); this.showRing(e); if (!this.fingers.has(e.pointerId)) return; const was = this.fingers.get(e.pointerId)!, now: Pt = [e.clientX, e.clientY], c = this.view.cam, up = this.shown.view === '3d', d = this.down;
    if (this.doing === 'two' && this.fingers.size === 2) { const q = [...this.fingers].find(([k]) => k !== e.pointerId)![1]; let turn = Math.atan2(now[1] - q[1], now[0] - q[0]) - Math.atan2(was[1] - q[1], was[0] - q[0]); if (turn > Math.PI) turn -= 2 * Math.PI; if (turn < -Math.PI) turn += 2 * Math.PI; this.fingers.set(e.pointerId, now); if (up) c.turn -= turn; this.slide((now[0] - was[0]) / 2, (now[1] - was[1]) / 2); this.nearer(Math.hypot(now[0] - q[0], now[1] - q[1]) / (Math.hypot(was[0] - q[0], was[1] - q[1]) || 1), (now[0] + q[0]) / 2, (now[1] + q[1]) / 2); return; }
    this.fingers.set(e.pointerId, now); const dx = now[0] - was[0], dy = now[1] - was[1]; if (d && !d.moved && Math.hypot(now[0] - d.x, now[1] - d.y) > 5) d.moved = true;
    if (this.doing === 'move') { if (!d?.moved) return; if (up && this.fits) this.spin(dx, dy); else this.slide(dx, dy); } else if (this.doing === 'turn') { if (up) this.spin(dx, dy); }
    else if (this.doing === 'brush') { const g = this.ground(...now); this.stroke(d!.g, g); d!.g = g; }
    // where a frame takes long the browser hands over many moves as one: every point of them is hers, or a quick river comes out as two corners, or not at all (Fable, Dec 31)
    else if (this.doing === 'line') { for (const q of this.each(e)) this.along(q); }
    else if (this.doing === 'ink') { for (const q of this.each(e)) this.ink!.strokes[this.ink!.strokes.length - 1].push(this.ground(...q)); this.dirty = true; } else if (this.doing === 'around') { for (const q of this.each(e)) d!.poly!.push(this.ground(...q)); this.dirty = true; }
    else if (this.doing === 'thing' && d!.moved && this.shown.may) { const g = this.ground(...now), t = d!.t!, x = g[0] + d!.off![0], y = g[1] + d!.off![1], next = { ...t, x, y, ...(t.is === 'ink' ? { strokes: t.strokes.map((s) => s.map(([a, b]) => [a + x - t.x, b + y - t.y] as Pt)) } : {}) } as AtlasThing; this.swap(t, next); d!.t = next; this.dirty = true; }
  };
  /** every point the pointer went through since the last move told */
  private each(e: PointerEvent): Pt[] { const L = e.getCoalescedEvents?.() ?? []; return (L.length ? L : [e]).map((q) => [q.clientX, q.clientY]); }
  /** the line she is drawing goes on to here */
  private along(q: Pt): void { const L = this.line; if (!L) return; const g = this.ground(...q), p = L.pts[L.pts.length - 1]; if (Math.hypot(g[0] - p[0], g[1] - p[1]) > 0.01 / Math.min(3, this.view.near())) { L.pts.push(g); this.dueLines = true; this.dirty = true; } }
  private lift = (e: PointerEvent): void => {
    if (!this.fingers.delete(e.pointerId)) return; const d = this.down, { hand } = this.shown, doing = this.doing;
    if (doing === 'line') { this.along([e.clientX, e.clientY]); const L = this.line!; this.line = null; if (L.pts.length === 2) L.pts.splice(1, 0, [(L.pts[0][0] + L.pts[1][0]) / 2, (L.pts[0][1] + L.pts[1][1]) / 2]); if (L.pts.length < 3) this.putBack(); else { if (L.kind === 'river' && this.height(...L.pts[0]) < this.height(...L.pts[L.pts.length - 1])) L.pts.reverse(); this.dueLines = true; this.asks.act({ lines: this.land.lines }); } }
    else if (doing === 'ink') { clearTimeout(this.settling); this.settling = window.setTimeout(() => this.settle(), 1400); } else if (doing === 'word') this.asks.word(hand.tool as 'name' | 'box', d!.g, { x: e.clientX, y: e.clientY }, this.height(...d!.g) < 0);
    else if (doing === 'around' && hand.lock) { const poly = d!.poly!; d!.poly = undefined; this.putBack(); if (poly.length > 5) this.asks.outline?.(poly); this.dirty = true; }
    else if (doing === 'around') { const poly = d!.poly!; d!.poly = undefined; if (poly.length > 5) { if (hand.tool === 'rub') this.takeAway((x, y) => within(poly, x, y), (b) => area(this.land.d, b, poly, this.view.sheet)); else area(this.land.d, hand.tool as Brush, poly, this.view.sheet); this.due = 'all'; this.done(); } else this.putBack(); this.dirty = true; }
    else if (doing === 'brush') this.done(); else if (doing === 'thing') { if (!d!.moved) { this.pick(d!.t!.id); } else if (d!.t !== d!.from) { const t = d!.t!; this.asks.act({ move: { id: t.id, x: t.x, y: t.y, ...(t.is === 'ink' ? { strokes: t.strokes } : {}) } }); } }
    else if (doing === 'move' && d && !d.moved) this.pick(d.t?.id ?? null);
    // (a breath after the release: Windows tells of the browser's own list only then, and it is put away on this element, not on a list that would lie over it by then)
    else if (doing === 'turn' && d && !d.moved && e.button === 2) { const id = this.at(e.clientX, e.clientY)?.id ?? null, g = d.g, on = { x: e.clientX, y: e.clientY }; window.setTimeout(() => this.asks.menu?.(id, g, on), 40); }
    if (!this.fingers.size) this.doing = '';
  };
  private rolled = 0;   // when the wheel last turned: past the whole map only a new roll goes on out, after a quarter of a second's rest, as on any Board (flux3/useFluxCamera.ts)
  /** is the pointer over something of the map's own that scrolls by itself */
  private rolls(e: Event): boolean { for (let n = e.target as HTMLElement | null; n && n !== this.host; n = n.parentElement) if (n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY)) return true; return false; }
  /** her wheel comes nearer and goes farther, about the place she points at; over the map's own presses too, but for a list that scrolls (Nick, Dec 31, 1:45 am: "The scroll wheel should zoom in/out on the map") */
  private wheel = (e: WheelEvent): void => { if (!this.mine(e) && this.rolls(e)) return; e.preventDefault(); const now = performance.now(), rested = now - this.rolled >= 250; this.rolled = now; if ((e.ctrlKey || e.metaKey) && e.deltaY > 0 && this.fits && this.asks.past) { if (rested) this.asks.past(); return; } this.going += 1; this.touched = performance.now(); this.nearer(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0014)), e.clientX, e.clientY); };
  private done(): void { const w = this.was; this.was = null; if (!w) return; const lines = this.land.lines !== w.lines, land = this.land.d.some((v, i) => v !== w.d[i]); if (land || lines || this.gone.length) this.asks.act({ ...(land ? { land: this.land.d.slice() } : {}), ...(lines ? { lines: this.land.lines } : {}), ...(this.gone.length ? { remove: this.gone } : {}) }); this.gone = []; }
  /** a stroke that turned out to be something else (a second finger came down): as if it had not begun */
  private putBack(): void { const w = this.was; this.was = null; if (!w) return; this.land.d = w.d; this.land.lines = w.lines; this.line = null; this.due = 'all'; this.dueLines = true; if (this.gone.length) { this.gone = []; this.things = this.shown.things.slice(); this.build(); } this.dirty = true; }
  private drop(): void { if (this.doing === 'ink' && this.ink) { this.ink.strokes.pop(); if (!this.ink.strokes.length) { this.things = this.things.filter((t) => t !== this.ink); this.ink = null; } this.build(); } else if (this.doing === 'thing' && this.down?.t && this.down.from && this.down.t !== this.down.from) this.swap(this.down.t, this.down.from); else this.putBack(); if (this.down) this.down.poly = undefined; }
  private swap(a: AtlasThing, b: AtlasThing): void { this.things = this.things.map((t) => (t === a ? b : t)); if (a.is === 'place') this.dueBuilt = true; const g = this.drawings.get(a); if (g) { this.drawings.delete(a); this.drawings.set(b, g); } this.dirty = true; }
  /** her handwriting settles when she has stopped for a moment, or takes up another tool */
  private settle(): void { clearTimeout(this.settling); const ink = this.ink; if (!ink) return; this.ink = null; const all = ink.strokes.flat(), xs = all.map((p) => p[0]), ys = all.map((p) => p[1]); this.asks.act({ add: [{ is: 'ink', strokes: ink.strokes, zoom: ink.zoom, x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 } as NewThing] }); }

  // ---------- the brushes and the Eraser ----------
  private stroke(a: Pt, b: Pt): void {
    const { tool, size } = this.shown.hand, r = size * 0.5, n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (r * 0.3))), tall = tool === 'raise' || tool === 'flatten', R = r * 1.65;
    for (let i = 1; i <= n; i += 1) { const x = a[0] + ((b[0] - a[0]) * i) / n, y = a[1] + ((b[1] - a[1]) * i) / n; if (tool === 'rub') this.takeAway((X, Y) => Math.hypot(X - x, Y - y) < r, (k) => dab(this.land.d, k, x, y, r, 1, this.view.sheet)); else dab(this.land.d, tool as Brush, x, y, r * (tall ? 1.25 : 1), tall ? 0.8 : 0.7, this.view.sheet); }
    const p: [number, number, number, number] = [Math.min(a[0], b[0]) - R, Math.min(a[1], b[1]) - R, Math.max(a[0], b[0]) + R, Math.max(a[1], b[1]) + R]; if (this.due !== 'all') this.due = this.due ? [Math.min(this.due[0], p[0]), Math.min(this.due[1], p[1]), Math.max(this.due[2], p[2]), Math.max(this.due[3], p[3])] : p; this.dirty = true;
  }
  private takeAway(hit: (x: number, y: number) => boolean, paint: (b: Brush) => void): void {
    const k = this.shown.hand.take, all = k === 'all'; if (k === 'woods' || all) paint('clear'); if (k === 'peaks' || all) paint('flatten'); if (k === 'lines' || all) { const L = cut(this.land.lines, hit); if (L !== this.land.lines) { this.land.lines = L; this.dueLines = true; } }
    const left = this.things.filter((t) => { const word = t.is === 'name' || t.is === 'box' || t.is === 'ink'; if (t.is === 'card' || !(all || (word ? k === 'words' : k === 'places'))) return true; return !(hit(t.x, t.y) || (this.stands(t) && this.rim(t, 0.5).some(([x, y]) => hit(x, y))) || (t.is === 'ink' && t.strokes.some((s) => s.some(([x, y]) => hit(x, y))))); }); if (left.length !== this.things.length) { this.gone.push(...this.things.filter((t) => !left.includes(t)).map((t) => t.id)); this.things = left; this.build(); }
  }
  private showRing(e: PointerEvent): void { const { tool, size, around } = this.shown.hand, on = !this.touch && this.shown.may && !this.space && this.doing !== 'two' && this.doing !== 'move' && BRUSHES.includes(tool) && !(around && AREA.includes(tool)) && this.mine(e); this.ring.hidden = !on; if (!on) return; const r = this.host.getBoundingClientRect(), g = this.ground(e.clientX, e.clientY), a = this.screen(g[0] - size / 2, g[1], 0), b = this.screen(g[0] + size / 2, g[1], 0), w = Math.hypot(a[0] - b[0], a[1] - b[1]); this.ring.style.cssText = `left:${e.clientX - r.left}px;top:${e.clientY - r.top}px;width:${w}px;height:${w * Math.cos(this.view.cam.tilt)}px`; }

  // ---------- what stands on the land ----------
  private face(): string { return getComputedStyle(this.host).getPropertyValue('--atlas-face') || 'serif'; }
  private wrap(text: string, most: number): [string[], number] { this.measure.font = `500 15px ${this.face()}`; const out: string[] = [], wide = (s: string) => this.measure.measureText(s).width; for (const row of text.split('\n')) { let line = ''; for (const w of row.split(/\s+/)) { const next = line ? `${line} ${w}` : w; if (line && wide(next) > most) { out.push(line); line = w; } else line = next; } out.push(line); } return [out, Math.max(24, ...out.map(wide))]; }
  private sheet(w: number, h: number, body: SVGElement, cls = 'atlas-sheet'): SVGElement { const f = svg('g', { transform: `translate(${-w / 2} ${-h - 12})` }); f.append(svg('path', { class: cls, d: `M0 0H${w}V${h}H${w / 2 + 6}L${w / 2} ${h + 11}L${w / 2 - 6} ${h}H0z` }), body); return f; }
  private build(): void {
    this.over.textContent = ''; this.drawings.clear(); this.order = []; this.widths.clear(); this.downs.clear(); const defs = svg('defs'); this.over.append(defs); if (this.way) this.over.append(this.way.under);
    this.things.forEach((t, i) => {
      const g = svg('g', { class: `atlas-${t.is}${t.id === this.picked ? ' sel' : ''}` }); g.dataset.id = t.id; this.drawings.set(t, g);
      if (this.stands(t)) { g.classList.add('of-built'); g.append(svg('path', { class: 'atlas-foot' })); if (t.is === 'place' && t.name) { const n = svg('text', { class: `atlas-word of-place size-${t.sign}` }); n.textContent = t.name; g.append(n); } }
      else if (t.is === 'place') { const flat = FLAT.has(t.sign), s = svg('g', { transform: flat ? 'translate(-24 -24)' : 'translate(-24 -42)' }); s.innerHTML = (flat ? '' : '<ellipse class="under" cx="29" cy="42.500" rx="19" ry="3.200"/>') + (SITE[t.sign] ?? SITE.village).art; g.append(s); if (t.name) { const n = svg('text', { class: 'atlas-word of-place', y: 14 }); n.textContent = t.name; g.append(n); } }
      else if (t.is === 'name') { const big = (t.sea ? 25 : 22) * (t.big ?? 1), n = svg('text', { class: `atlas-word ${t.sea ? 'of-sea' : 'of-land'}`, 'font-size': big }); if (t.bend) { const w = 70 + t.text.length * big * 0.95, id = `atlas-bend-${i}`; defs.append(svg('path', { id, d: `M${-w / 2} 0Q0 ${-t.bend * w * 0.5} ${w / 2} 0`, fill: 'none' })); const p = svg('textPath', { href: `#${id}`, startOffset: '50%' }); p.textContent = t.text; n.append(p); } else n.textContent = t.text; g.append(n); }
      else if (t.is === 'box' && t.ink) g.append(this.sheet(t.w ?? 150, t.h ?? 84, svg('path', { class: 'atlas-pen', d: t.ink })));
      else if (t.is === 'box' || t.is === 'card') { const [rows, most] = this.wrap(t.is === 'box' ? t.text ?? '' : t.name, t.is === 'box' ? 190 : 150), n = svg('text', { class: 'atlas-note', x: 12, y: 23 }); rows.forEach((r, k) => { const s = svg('tspan', { x: 12, dy: k ? 19 : 0 }); s.textContent = r; n.append(s); }); g.append(this.sheet(most + 24, rows.length * 19 + 16, n, t.is === 'card' ? 'atlas-sheet of-card' : 'atlas-sheet')); }
      else g.append(svg('path', { class: `atlas-pen${t === this.ink ? ' live' : ''}` }));
      this.over.append(g);
    });
    this.onTop(); this.place();
  }
  private onTop(): void { this.over.append(this.fence, this.outline); if (this.way) this.over.append(this.way.over); }
  /** a name as large as `least` asks: a place's letters alone (its sign stays as it is), or a lettering whole, by what comes back */
  private atLeast(g: SVGElement, t: AtlasThing, by: number): number {
    const word = g.querySelector<SVGElement>('.atlas-word'); if (!word) return 1;
    const more = Math.max(1, this.least / ((t.is === 'name' ? (t.sea ? 25 : 22) * (t.big ?? 1) : 15.5) * by)); if (t.is === 'name') return more;
    if (more > 1) word.setAttribute('transform', `scale(${more})`); return 1;
  }
  private place(): void {
    const z = this.view.near(), wide = this.canvas.clientWidth >= 700, k = Math.pow(z / (wide ? 1 : 1.7), 0.5) * (wide ? 1.05 : 0.92), flat = (1.6 / 1130) * Math.pow(z, -0.32) * (wide ? 1 : 1.2), show = clamp(this.rise * 2 - 1, 0, 1), ys: [number, SVGElement][] = [];
    for (const t of this.things) {
      const g = this.drawings.get(t); if (!g) continue; const [x, y] = this.screen(t.x, t.y); ys.push([y, g]); let op = show;
      if (this.stands(t)) { const at = this.rim(t, 0.96).map(([a, b]) => this.screen(a, b)), ring = this.way?.ring(t.id) ?? 0, low = Math.max(...(ring ? this.rim(t, ring + 0.06).map(([a, b]) => this.screen(a, b)) : at).map((p) => p[1])); (g.firstChild as SVGElement).setAttribute('d', `M${at.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L')}z`); const s = Math.max(Math.min(k, 1.3) * (SCALE[(t as { sign: string }).sign] ?? 0.92), this.least / 15.5); this.labels.set(t, [x, low, s]); if (g.childNodes.length > 1) (g.lastChild as SVGElement).setAttribute('transform', `translate(${x} ${low + (ring ? 16 : 13) * s}) scale(${s})`); if (t.id !== this.picked && this.hidden(t.x, t.y)) op *= 0.2; }
      else if (t.is === 'ink') { const p = g.firstChild as SVGElement; p.setAttribute('d', t.strokes.map((s) => curve(s.map(([a, b]) => this.screen(a, b)))).join('')); p.style.strokeWidth = String(clamp((2.6 * z) / t.zoom, 0.4, 14)); }
      else if (t.is === 'name' || (t.is === 'place' && FLAT.has(t.sign))) { const e = 0.004, h = this.rises(t.x, t.y) * this.rise, a = this.screen(t.x + e, t.y, h), b = this.screen(t.x, t.y + e, h), s = (flat * (t.is === 'name' ? 1 : 2.5 * (t.big ?? 1))) / e, turn = ((t.is === 'name' ? t.turn ?? 0 : 0) * Math.PI) / 180, c = Math.cos(turn), n = Math.sin(turn), by = this.least ? this.atLeast(g, t, Math.hypot(a[0] - x, a[1] - y) * s) : 1, X = [(a[0] - x) * s * by, (a[1] - y) * s * by], Y = [(x - b[0]) * s * by, (y - b[1]) * s * by]; g.setAttribute('transform', `matrix(${X[0] * c + Y[0] * n} ${X[1] * c + Y[1] * n} ${Y[0] * c - X[0] * n} ${Y[1] * c - X[1] * n} ${x} ${y})`); }
      else { g.setAttribute('transform', `translate(${x} ${y}) scale(${k * (t.big ?? 1)})`); if (t.is === 'place') this.stepDown(g, t, y, k * (t.big ?? 1), z); if (this.least) this.atLeast(g, t, k * (t.big ?? 1)); if (t.id !== this.picked && this.hidden(t.x, t.y)) op *= 0.16; }
      g.style.opacity = String(op);
    }
    this.apart(k); if (this.shown.view === '3d') { ys.sort((a, b) => a[0] - b[0]); const next = ys.map((q) => q[1]); if (next.some((g, i) => g !== this.order[i])) { this.order = next; for (const g of next) this.over.append(g); this.onTop(); } }
    const kept = this.shown.kept; this.fence.setAttribute('d', kept?.length ? `M${kept.map(([x, y]) => this.screen(x, y).map((v) => v.toFixed(1)).join(' ')).join('L')}z` : '');
    const poly = this.down?.poly; this.outline.setAttribute('d', poly ? `${curve(poly.map(([x, y]) => this.screen(x, y)))}z` : ''); if (this.picked) { const t = this.things.find((v) => v.id === this.picked), g = t && this.drawings.get(t); if (g) this.asks.choose(this.picked, g.getBoundingClientRect()); }
    this.layWay(z);
  }
  /** her road, laid where the land lies in her view now; alone, without the land under it, while a way is only drawing itself */
  private layWay(z = this.view.near()): void { this.walks = !!this.way?.place(this.lend(z), this.fixed ? Infinity : performance.now()); }
  private lend(z = this.view.near()): RoadGround {
    return { at: (id) => { const t = this.things.find((v) => v.id === id); return t ? { x: t.x, y: t.y, reach: this.stands(t) ? this.taken(t) : this.signReach(z), tall: this.signTall(t, z) } : null; }, screen: (x, y) => this.screen(x, y), hidden: (x, y) => this.hidden(x, y) };
  }
  /** how far a sign that is drawn upright stands up from its place, on the screen: what is written over it stands clear of that */
  private signTall(t: AtlasThing, z: number): number { if (t.is !== 'place' || this.stands(t) || FLAT.has(t.sign)) return 0; const wide = this.canvas.clientWidth >= 700; return 42 * Math.pow(z / (wide ? 1 : 1.7), 0.5) * (wide ? 1.05 : 0.92) * (t.big ?? 1); }
  get road(): Road | null { return this.way?.road ?? null; }
  /** what stands over the land: a name for a place pressed by the keyboard or the pointer is shown from here */
  get overlay(): SVGSVGElement { return this.over; }
  /** A person's road, drawn on the land, or none (studio/map/follow/WorldFollow.tsx). While a way draws itself both its ends are in her sight. */
  setRoad(road: Road | null): void {
    if (!road && !this.way) return; this.way?.under.remove(); this.way?.over.remove(); this.way = road ? new RoadLayer(road) : null; this.dirty = true;
    if (!this.way) return; this.over.querySelector('defs')?.after(this.way.under); this.over.append(this.way.over); if (road!.drawing !== null) this.bring(this.way.wayOf(road!.drawing, this.lend()));
    if (this.fixed) this.place();   // a picture is taken in this breath: no later frame lays the road, or moves the names out from under its rings
  }
  private inSight(pts: readonly Pt[]): boolean { const p = this.view.pad, w = this.canvas.clientWidth, h = this.canvas.clientHeight, edge = 56; return pts.every(([a, b]) => { const [x, y] = this.screen(a, b); return x >= p.l + edge && x <= w - p.r - edge && y >= p.t + edge && y <= h - p.b - edge; }); }
  /** the map goes to where all of these are in her sight, no farther out than it must */
  private bring(pts: readonly Pt[]): void {
    if (!pts.length || this.inSight(pts)) return; const c = this.view.cam, was = { ...c }, xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    Object.assign(c, { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 }); for (let i = 0; i < 20 && !this.inSight(pts); i += 1) c.zoom *= 0.9; this.hold(); const to = { ...c }; Object.assign(c, was); this.go(to, 700);
  }
  /** the ground under a sign that is drawn: how far a road's ring round it reaches */
  private signReach(z: number): number { return 0.024 * clamp(Math.pow(z, -0.5), 0.34, 1); }
  private downs = new Map<string, number>();
  /** a sign's name stands under it, and below the ring where a road stops there */
  private stepDown(g: SVGElement, t: AtlasThing, y: number, s: number, z: number): void {
    const ring = this.way?.ring(t.id) ?? 0, down = ring ? Math.max(14, (this.screen(t.x, t.y - this.signReach(z) * (ring + 0.06))[1] - y + 16 * Math.min(1, s)) / s) : 14; if ((this.downs.get(t.id) ?? 14) === down) return;
    this.downs.set(t.id, down); g.querySelector('.atlas-word')?.setAttribute('y', down.toFixed(1));
  }
  /** built as a model, and not a sign drawn on the paper */
  private stands(t: AtlasThing): boolean { return t.is === 'place' && isBuilt(t.sign); }
  /** the edge of the ground a place takes (`k` of it), on the map */
  private taken(t: AtlasThing): number { return (this.raised.get(t.id)?.reach ?? 0.03) * (1 + (this.view.swell() - 1) * (SWELL[(t as { sign: string }).sign] ?? 1)); }
  private rim(t: AtlasThing, k: number): Pt[] { const r = this.taken(t) * k; return Array.from({ length: 28 }, (_, i) => [t.x + Math.cos((i / 28) * 2 * Math.PI) * r, t.y + Math.sin((i / 28) * 2 * Math.PI) * r] as Pt); }
  /** What stands on the land, built: each place once; one that she moves goes as it is. Only the ground that changed hands is worked out again. */
  private raiseAll(): void {
    const had = this.raised, now: typeof had = new Map(); let part: [number, number, number, number] | null = null; const touched = (m: { x: number; y: number; reach: number }) => { const r = m.reach * 1.2; part = part ? [Math.min(part[0], m.x - r), Math.min(part[1], m.y - r), Math.max(part[2], m.x + r), Math.max(part[3], m.y + r)] : [m.x - r, m.y - r, m.x + r, m.y + r]; };
    for (const t of this.things) {
      if (t.is !== 'place' || !isBuilt(t.sign)) continue; const sea = this.height(t.x, t.y) < 0, built = (BUILT.includes(t.built as Built) ? t.built : 'medieval') as Built, key = [t.sign, built, t.big ?? 1, t.turn ?? '', t.roll ?? 0, sea].join(' '); let m = had.get(t.id); had.delete(t.id);
      if (!m || m.key !== key) { if (m) touched(m); m = { key, x: t.x, y: t.y, ...raise(t.sign, built, t.x, t.y, (numberOf(t.id) + (t.roll ?? 0) * 7919) % 1000003, t.big ?? 1, t.turn === undefined ? undefined : (t.turn * Math.PI) / 180, sea) }; touched(m); } else if (m.x !== t.x || m.y !== t.y) { touched(m); shift(m.parts, t.x - m.x, t.y - m.y); m.x = t.x; m.y = t.y; touched(m); }
      now.set(t.id, m);
    }
    for (const m of had.values()) touched(m); this.raised = now; if (this.dueRoads) { this.ways = this.shown.look === 'flux' || this.shown.look === 'fugue' ? null : roads(this.land.lines); this.dueRoads = false; } else if (!part) return; const L = [...now.values()], G = this.grounds; G.fill(0);
    for (const m of L) { const R = m.reach * 1.18, S = this.view.sheet, U = 200, x0 = Math.max(0, Math.floor((m.x - R - S.x0) * U)), x1 = Math.min(S.gw - 1, Math.ceil((m.x + R - S.x0) * U)), y0 = Math.max(0, Math.floor((m.y - R - S.y0) * U)), y1 = Math.min(S.gh - 1, Math.ceil((m.y + R - S.y0) * U)); for (let j = y0; j <= y1; j += 1) for (let i = x0; i <= x1; i += 1) { const v = 255 * clamp((1.18 - Math.hypot((i + 0.5) / U + S.x0 - m.x, (j + 0.5) / U + S.y0 - m.y) / m.reach) / 0.34, 0, 1); if (v > G[j * S.gw + i]) G[j * S.gw + i] = v; } }
    this.view.keep = this.things.filter((t) => t.is === 'place' || t.is === 'name').map((t) => [t.x, t.y] as const); this.view.setParts(together([...(this.ways ? [this.ways] : []), ...L.map((m) => m.parts)]), part ? G : undefined, part);
  }
  /** two names never lie over each other: the larger place keeps its name, the other shows its sign alone until she comes closer */
  private widths = new Map<string, number>();
  private apart(k: number): void { const taken: number[][] = [], L = this.things.filter((t): t is Extract<AtlasThing, { is: 'place' }> => t.is === 'place' && !!t.name).sort((a, b) => Number(b.id === this.picked) - Number(a.id === this.picked) || (SCALE[b.sign] ?? 0.5) * (b.big ?? 1) - (SCALE[a.sign] ?? 0.5) * (a.big ?? 1)); for (const t of L) { const g = this.drawings.get(t); if (!g) continue; let w0 = this.widths.get(t.name); if (w0 === undefined) { this.measure.font = `600 15.5px ${this.face()}`; w0 = this.measure.measureText(t.name).width; this.widths.set(t.name, w0); } const label = this.stands(t) ? this.labels.get(t) : undefined, s = label ? label[2] : k * (t.big ?? 1), [x, y] = label ?? this.screen(t.x, t.y), w = (w0 * s) / 2 + 2, dn = label ? 0 : (this.downs.get(t.id) ?? 14) - 14, b = [x - w, y + (1 + dn) * s, x + w, y + (19 + dn) * s], on = Number(g.style.opacity) > 0.4 && !taken.some((q) => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]); (g.lastChild as SVGElement).style.display = on ? '' : 'none'; if (on) taken.push(b); } }
  /** behind a mountain, from where she stands */
  private hidden(x: number, y: number): boolean { if (this.shown.view !== '3d') return false; const e = this.view.eye(), up = this.view.up(), z0 = Math.max(0, this.height(x, y)) * up + 0.008, n = Math.hypot(e[0] - x, e[1] - y) || 1, dx = (e[0] - x) / n, dy = (e[1] - y) / n, dz = (e[2] - z0) / n; for (let s = 0.02; s < 0.4; s += 0.01) { const X = x + dx * s, Y = y + dy * s, z = z0 + dz * s; if (z > up || !this.inside([X, Y])) return false; if (this.height(X, Y) * up > z + 0.004) return true; } return false; }
  /** the place or the Card under a point of the screen, for what lies over the map and asks (How Long) */
  placeAt(x: number, y: number): string | null { const t = this.at(x, y); return t && (t.is === 'place' || t.is === 'card') ? t.id : null; }
  private at(x: number, y: number): AtlasThing | null { let best: AtlasThing | null = null, least = 1e9; for (const t of this.things) { const g = this.drawings.get(t), r = g?.getBoundingClientRect(), m = this.touch ? 9 : 4; if (!g || !r || Number(g.style.opacity) < 0.3) continue; if (x > r.left - m && x < r.right + m && y > r.top - m && y < r.bottom + m) { const s = r.width * r.height; if (s < least) { least = s; best = t; } } } return best; }

  // ---------- the clock ----------
  /** the map as it is now, on the canvas and with what stands over it */
  private paint(now: number): void {
      this.dirty = false; this.drawn = now; if (this.due === 'all') this.view.setLand(this.land.d); else if (this.due) this.view.setPart(this.land.d, ...this.due); this.due = null; if (this.dueLines) { inkLines(this.paper, this.walked(this.land.lines), this.view.sheet); this.view.setLines(this.paper); this.dueLines = false; this.dueRoads = this.dueBuilt = true; }
      if (this.dueBuilt) { this.dueBuilt = false; this.raiseAll(); }
      const ready = this.view.draw(now / 1000); if (!ready) this.dirty = true; else if (!this.stood) { this.stood = true; this.host.dataset.stands = ''; this.risen = now; this.asks.stands?.(); } this.place(); this.asks.camera?.(this.view.cam.tilt, this.fits);
  }
  /** so many of the screen's own dots to a pixel; where she looks stays where it is */
  private grain(r: number): void { const c = this.canvas; this.ratio = r; if (c.clientWidth && c.clientHeight) { c.width = Math.round(c.clientWidth * r); c.height = Math.round(c.clientHeight * r); } }
  /** how long one picture takes, the graphics chip's own work in it */
  private time(f: (ms: number) => void): void { const gl = this.view.gl, t0 = performance.now(); this.paint(t0); const s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); const ask = () => { if (!s || this.lost || !this.host.isConnected || gl.isContextLost()) return; const r = gl.clientWaitSync(s, 0, 0); if (r === gl.TIMEOUT_EXPIRED) { if (performance.now() - t0 < 1000) setTimeout(ask, 4); return; } gl.deleteSync(s); if (r !== gl.WAIT_FAILED) f(performance.now() - t0); }; setTimeout(ask, 4); }
  private tick = (now: number): void => {
    if (this.rise < 1 && this.stood) { const u = clamp((now - this.risen) / this.riseMs, 0, 1); this.rise = u >= 1 ? 1 : 1 - Math.pow(1 - u, 3); this.view.relief = 0.155 * this.rise; this.dirty = true; }
    // where four frames running take more than a seventh of a second each (a computer that draws without a graphics chip), the map stands still from then on and is drawn only when something on it changes: what she types beside it must not wait for the sea (Fable, Dec 31)
    // a map standing up is alive: its sea breathes and the shadows of clouds go over it, about twenty times a second, until she has left it alone for half a minute
    const brisk = this.quick >= this.best, live = !this.calm.matches && !this.heavy && this.shown.view === '3d' && this.shown.look !== 'machina' && this.shown.look !== 'fugue' && LOOKS.indexOf(this.shown.look) < 5 && !document.hidden && now - this.touched < (brisk ? 30000 : 400), a = this.view.alive, next = clamp(a + clamp((live ? 1 : 0) - a, brisk ? -0.02 : -0.2, 0.02), 0, 1); if (next !== a && (live || this.dirty || a > 0)) { this.view.alive = next; if (!live) this.dirty = true; }
    // Where the computer cannot keep up the map is drawn coarser WHILE ITS VIEW MOVES, and never for longer: at rest it is as sharp as her screen can show it. What is measured is pictures that follow each other with nothing else to be worked out between them, and one long wait (the app busy with something else) counts as one picture, not as proof. (Until Dec 31 one slow second at the opening left the map coarse for good: Nick's "a bit fuzzy/low-res".)
    if (!this.lost && (this.dirty || (live && now - this.drawn > 48))) {
      const c = this.view.cam, at = [c.x, c.y, c.zoom, c.tilt, c.turn].join(' '), moves = at !== this.at4, part = (!!this.due && this.due !== 'all') || (this.dueLines && !this.due), plain = !this.due && !this.dueLines && !this.dueBuilt, gap = now - this.last; this.at4 = at;
      if (moves && this.ratio > this.quick) this.grain(this.quick);
      this.paint(now);
      if (live && this.lived && !this.fixed) { this.long = gap > 140 ? this.long + 1 : 0; if (this.long > 3) { this.heavy = true; this.view.spare = true; this.view.alive = 0; this.dirty = true; } }
      if (this.ran && plain) this.slow = this.slow * 0.92 + Math.min(gap, 160) * 0.08; else if (this.ran && part) this.brushed = this.brushed * 0.9 + Math.min(gap, 160) * 0.1;
      if (!this.fixed) {
        if (this.slow > 60) this.view.spare = true;
        if (this.slow > 45 && this.quick > 1) { this.quick = Math.max(1, this.quick - 0.35); this.slow = 24; if (moves) { this.grain(this.quick); this.paint(now); } }
        if (this.brushed > 50 && this.view.asked > 1536) { this.view.finer(1536); this.dirty = true; }   // her brush must not wait for the finer land, nor her river (a line works the land out again at every step too: Jan 1, a computer with no graphics chip took three minutes for one)
      }
      this.ran = true;
    } else {
      this.ran = false; if (this.walks) this.layWay();
      if (!this.lost && this.stood && this.ratio < this.best && !this.heavy && this.slow < 130 && now - this.drawn > 160) { this.grain(this.best); this.paint(now); }
      // One picture is timed, once everything stands. A quick computer works the land out twice as fine. One that draws without a graphics chip (a quarter of a second and more, twice running) keeps to the coarser picture and to still water, so that what she types is never kept waiting
      else if (this.tried < 2 && !this.fixed && !this.touch && !this.lost && this.stood && this.rise >= 1 && now - this.drawn > 700) { this.tried += 1; this.time((ms) => { if (ms > 250) { if (this.tried > 1) { this.heavy = this.view.spare = true; this.best = this.quick = Math.min(1, this.best); if (this.ratio > this.best) { this.grain(this.best); this.paint(performance.now()); } } return; } this.tried = 2; if (ms < 30 && this.view.asked === 1536) { this.view.finer(3072); this.dirty = true; } }); }
    }
    this.last = now; this.lived = live; this.frame = requestAnimationFrame(this.tick);
  };
}
