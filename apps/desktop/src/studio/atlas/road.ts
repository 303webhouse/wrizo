// A PERSON'S ROAD ON HER MAP (Fable, Jan 1, 2027): Follow (studio/map/follow/WorldFollow.tsx) drew on the map before this one, so that map came back while a road stood. Here the road lies on the land she made: round dots where the person walks, along her roads and over the hills, dashes where a ship takes
// them, a ring on the ground round each place with the numbers of its stops, and in Play the way draws itself with the person at its head. What is a stop, and in which order, is store/followRoad.ts's; the way is howlong/way.ts's; the colours are follow.css's. The stage (stage.ts) asks this to draw again
// whenever her view moves.
import type { Pt } from './roll';

/** a stretch of a way, on foot or by ship, in the map's own measure */
export interface RoadPart { water: boolean; pts: readonly Pt[] }
export interface RoadWay { n: number; from: string; to: string; /** its stretches from the one place to the other; null: there is no way, and it is drawn as an arc; absent: not worked out yet, and nothing is drawn */ parts?: readonly RoadPart[] | null; /** how many lines' room it lies to the left of the way, where others go between the same two places */ aside: number; /** the step of Play it belongs to */ step: number; /** the days it takes, in words, once to a pair of places */ words?: string }
export interface RoadStop { place: string; rows: readonly { n: number; says: string; name?: string }[]; meet: boolean; lit: boolean; tip: string; label: string }
export interface Road { ways: readonly RoadWay[]; stops: readonly RoadStop[]; /** the step whose way is drawing itself now, and since when */ drawing: number | null; since: number; look: string; night: boolean; square: boolean }
/** what the stage lends: a place on the map, a point of it on the screen, and whether the land hides it */
export interface RoadGround { /** where a place stands, how far its ground reaches, and how far its sign stands up on the screen */ at: (id: string) => { x: number; y: number; reach: number; tall: number } | null; screen: (x: number, y: number) => Pt; hidden: (x: number, y: number) => boolean }

export const DRAW_MS = 950;   // (the checks draw it slowly, as they draw the map small: a computer without a graphics chip shows a picture a second)
const STEP = 0.011, LINE = 0.0085, NS = 'http://www.w3.org/2000/svg';
const el = (tag: string, at: Record<string, string | number> = {}, text?: string): SVGElement => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(at)) e.setAttribute(k, String(v)); if (text !== undefined) e.textContent = text; return e; };
const f = (v: number): string => v.toFixed(1), dot = ([x, y]: Pt): string => `${f(x)} ${f(y)}`;
interface Mark { x: number; y: number; water: boolean; /** how much of the way lies behind it, 0 to 1 */ q: number }

/** the way as points a small step apart, each beside the line by as much as it lies aside (less towards its two ends, where all lines meet) */
function along(way: RoadWay, a: { x: number; y: number }, b: { x: number; y: number }): Mark[] {
  let parts = way.parts as readonly RoadPart[] | null;
  if (!parts) { const dx = b.x - a.x, dy = b.y - a.y, bend = 0.13 + Math.abs(way.aside) * 0.05; parts = [{ water: false, pts: Array.from({ length: 25 }, (_, i): Pt => { const q = i / 24, u = 2 * q * (1 - q) * bend; return [a.x + dx * q - dy * u, a.y + dy * q + dx * u]; }) }]; }
  const raw: { x: number; y: number; water: boolean; nx: number; ny: number; s: number }[] = []; let s = 0;
  for (const p of parts) for (let i = 0; i + 1 < p.pts.length; i += 1) {
    const [x0, y0] = p.pts[i], [x1, y1] = p.pts[i + 1], len = Math.hypot(x1 - x0, y1 - y0); if (!len) continue; const n = Math.max(1, Math.ceil(len / STEP));
    for (let k = 0; k < n; k += 1) raw.push({ x: x0 + ((x1 - x0) * k) / n, y: y0 + ((y1 - y0) * k) / n, water: p.water, nx: -(y1 - y0) / len, ny: (x1 - x0) / len, s: s + (len * k) / n }); s += len;
  }
  return raw.map((r, i) => {
    if (!way.aside || !way.parts) return { x: r.x, y: r.y, water: r.water, q: r.s / s };
    let nx = 0, ny = 0; for (let j = Math.max(0, i - 4); j <= Math.min(raw.length - 1, i + 4); j += 1) { nx += raw[j].nx; ny += raw[j].ny; } const n = Math.hypot(nx, ny) || 1, by = (way.aside * LINE * Math.min(1, Math.min(r.s, s - r.s) / 0.07)) / n;
    return { x: r.x + nx * by, y: r.y + ny * by, water: r.water, q: r.s / s };
  });
}

/** the two layers of it: the ways lie under the signs, the rings and their numbers over them */
export class RoadLayer {
  readonly under = el('g', { 'data-follow-road': '', class: 'wz-follow-road atlas-road' }); readonly over = el('g', { 'data-follow-stops': '', class: 'wz-follow-stops atlas-road' });
  private ways: { way: RoadWay; marks: Mark[] | null; of: string; paths: { foot: SVGElement[]; ship: SVGElement[]; far: SVGElement }; head: SVGElement; words: SVGElement | null }[] = []; private stops: { stop: RoadStop; all: SVGElement; rings: SVGElement[]; badges: SVGElement }[] = [];
  private readonly ms = (window as unknown as { wrizoAtlasSize?: { draws?: number } }).wrizoAtlasSize?.draws ?? DRAW_MS;
  constructor(readonly road: Road) {
    for (const g of [this.under, this.over]) { g.dataset.look = road.look; if (road.night) g.dataset.night = ''; if (road.square) g.dataset.square = ''; }
    for (const way of road.ways) {
      const g = el('g', { 'data-n': way.n, 'data-follow-leg': '' }), line = (cls: string, wide: number, dash: string) => el('path', { class: cls, 'stroke-width': wide, 'stroke-dasharray': dash });
      const far = line('wz-follow-leg atlas-road-far', 3, '0.1 8'), foot = [line('wz-follow-halo', 6.5, '0.1 8'), line('wz-follow-leg', 4, '0.1 8')], ship = [line('wz-follow-halo at-sea', 5.5, '8 9'), line('wz-follow-leg at-sea', 2.8, '8 9')], head = el('circle', { class: 'atlas-road-head', r: 7, display: 'none' });
      const words = way.words ? el('text', { class: 'atlas-road-days', 'text-anchor': 'middle' }, way.words) : null; g.append(far, ...foot, ...ship, head, ...(words ? [words] : [])); this.under.append(g); this.ways.push({ way, marks: null, of: '', paths: { foot, ship, far }, head, words });
    }
    for (const stop of road.stops) {
      const g = el('g', { 'data-follow-stop': stop.place, 'data-tip': stop.tip, tabindex: 0, role: 'img', 'aria-label': stop.label, ...(stop.meet ? { 'data-meet': '' } : {}), ...(stop.lit ? { 'data-lit': '' } : {}) }), rings: SVGElement[] = [], badges = el('g');
      for (let i = 0; i < (stop.meet ? 2 : 1); i += 1) { const n = (stop.rows[i] ?? stop.rows[0]).n, halo = el('path', { class: 'wz-follow-halo', 'stroke-width': 5 }), ring = el('path', { class: 'wz-follow-ring', 'data-n': n, 'stroke-width': 2.6 }); g.append(halo, ring); rings.push(halo, ring); }
      const wide = stop.rows.map((r) => r.says.length * 7.4 + 12), all = wide.reduce((a, b) => a + b + 3, -3); let x = -all / 2;
      stop.rows.forEach((r, i) => { const b = el('g', { class: 'wz-follow-badge', 'data-n': r.n }); b.append(el('rect', { x: f(x), y: -19, width: f(wide[i]), height: 19, rx: road.square ? 0 : 3 }), el('text', { x: f(x + wide[i] / 2), y: -5, 'font-size': 13, 'text-anchor': 'middle' }, r.says)); badges.append(b); x += wide[i] + 3; });
      let up = 0; for (const r of stop.rows) if (r.name) { badges.append(el('text', { class: 'atlas-road-name', 'data-n': r.n, x: 0, y: -26 - 16 * up, 'text-anchor': 'middle' }, r.name)); up += 1; }
      g.append(badges); this.over.append(g); this.stops.push({ stop, all: g, rings, badges });
    }
  }
  /** how far out the ring round a place lies, as so much of its ground; 0 where none stands. Its name steps down below that */
  ring(id: string): number { const s = this.road.stops.find((v) => v.place === id); return s ? (s.meet ? 1.42 : 1.16) : 0; }
  /** the way of one step, as the stage's view has to hold it */
  wayOf(step: number, on: RoadGround): readonly Pt[] { const w = this.ways.find((v) => v.way.step === step), a = w && on.at(w.way.from), b = w && on.at(w.way.to); if (!w || !a || !b) return []; return [[a.x, a.y], [b.x, b.y], ...(w.way.parts ?? []).flatMap((p) => p.pts)]; }
  /** Lays it where it stands now. True while a way is still drawing itself. */
  place(on: RoadGround, now: number): boolean {
    const { road } = this, grown = Math.min(1, Math.max(0, (now - road.since) / this.ms)); let more = false;
    for (const w of this.ways) {
      const { way, paths, head, words } = w, a = on.at(way.from), b = on.at(way.to), mine = road.drawing === way.step; let foot = '', ship = '', dim = '', last: Pt | null = null, mid: Pt | null = null;
      if (a && b && way.parts !== undefined) {
        const of = `${a.x} ${a.y} ${b.x} ${b.y}`; if (!w.marks || w.of !== of) { w.marks = along(way, a, b); w.of = of; }
        let was = ''; const to = mine ? grown : 1;
        for (const m of w.marks) {
          if (m.q > to) break; if (Math.hypot(m.x - a.x, m.y - a.y) < a.reach * 1.25 || Math.hypot(m.x - b.x, m.y - b.y) < b.reach * 1.25) { was = ''; continue; }
          const p = on.screen(m.x, m.y), kind = on.hidden(m.x, m.y) ? 'far' : m.water ? 'ship' : 'foot', d = `${was === kind ? 'L' : 'M'}${dot(p)}`; if (kind === 'foot') foot += d; else if (kind === 'ship') ship += d; else dim += d; was = kind; last = p; if (!mid && m.q >= 0.5) mid = p;
        }
        if (mine && grown < 1) more = true;
      }
      for (const e of paths.foot) e.setAttribute('d', foot); for (const e of paths.ship) e.setAttribute('d', ship); paths.far.setAttribute('d', dim);
      if (mine && last && grown < 1) { head.setAttribute('cx', f(last[0])); head.setAttribute('cy', f(last[1])); head.removeAttribute('display'); } else head.setAttribute('display', 'none');
      if (words) { const p = a && on.screen(a.x, a.y), q = b && on.screen(b.x, b.y); if (mid && p && q && Math.hypot(p[0] - q[0], p[1] - q[1]) > 90) { words.setAttribute('x', f(mid[0])); words.setAttribute('y', f(mid[1] - 9)); words.removeAttribute('display'); } else words.setAttribute('display', 'none'); }
    }
    for (const { stop, all, rings, badges } of this.stops) {
      const t = on.at(stop.place); if (!t) { all.setAttribute('display', 'none'); continue; } all.removeAttribute('display'); all.style.opacity = on.hidden(t.x, t.y) ? '.4' : '';
      let top: Pt = [0, Infinity]; rings.forEach((e, i) => { const r = t.reach * (i < 2 ? 1.16 : 1.42), at = Array.from({ length: 32 }, (_, k) => on.screen(t.x + Math.cos((k / 32) * 2 * Math.PI) * r, t.y + Math.sin((k / 32) * 2 * Math.PI) * r)); for (const p of at) if (p[1] < top[1]) top = [(Math.min(...at.map((q) => q[0])) + Math.max(...at.map((q) => q[0]))) / 2, p[1]]; e.setAttribute('d', `M${at.map(dot).join('L')}z`); });
      const foot = on.screen(t.x, t.y); badges.setAttribute('transform', `translate(${f(t.tall ? foot[0] : top[0])} ${f(Math.min(top[1], foot[1] - t.tall) - 7)})`);
    }
    return more;
  }
}
