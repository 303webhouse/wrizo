import { fugueNight, onFugueRoom } from './room';

// THE LIGHT (Nick, Dec 2: no progress bar, "a glow builds behind the page, and the room turns almost fully white, or fully black"). A band of light stands behind her Page between two edges with the slashes' own slope. At nothing written
// it is hidden behind the Page; as she goes on it opens toward both ends of the room, and at her goal its edges have left the window: by day all is white and the Page's edge is all that is left, by night all is black and the Page floats.
// It costs her typing nothing: it is moved at her pause alone (fugue/progress.ts), over a second and a third, by four clip paths and one color, on a layer of its own that nothing else is laid out by.
const root = document.documentElement;
const clamp = (v: number): number => Math.min(1, Math.max(0, v)), mix = (a: number, b: number, k: number): number => a + (b - a) * k, ease = (k: number): number => { const v = clamp(k); return v * v * (3 - 2 * v); };
const still = (): boolean => root.hasAttribute('data-distraction-free') || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;

let host: HTMLElement | null = null, parts: HTMLElement[] = [], now = 0, going = 0;
const pageBox = (): { mid: number; w: number } => { const r = document.querySelector('.mode-page')?.getBoundingClientRect(); return r && r.width > 40 ? { mid: r.left + r.width / 2, w: r.width } : { mid: window.innerWidth / 2, w: window.innerWidth * 0.5 }; };

function draw(p: number): void {
  now = p; if (!host) return;
  const W = window.innerWidth, H = window.innerHeight, { mid, w: page } = pageBox(), w0 = Math.max(30, page - H / 2), w1 = 2 * Math.max(mid, W - mid) + H / 2 + 80, w = mix(w0, w1, p), y0 = -30, y1 = H + 30, s = (y: number): number => (y - H / 2) / 2;
  const l = (y: number, d = 0): number => mid - w / 2 - s(y) - d, r = (y: number, d = 0): number => mid + w / 2 - s(y) + d, poly = (a: [number, number][]): string => `polygon(${a.map(([x, y]) => `${x.toFixed(1)}px ${y}px`).join(',')})`;
  const band = poly([[l(y0), y0], [r(y0), y0], [r(y1), y1], [l(y1), y1]]), e = 1.4, [spill, gap, a, b] = parts, dark = fugueNight();
  spill.style.clipPath = band; gap.style.clipPath = band;
  a.style.clipPath = poly([[l(y0, e), y0], [l(y0), y0], [l(y1), y1], [l(y1, e), y1]]); b.style.clipPath = poly([[r(y0), y0], [r(y0, e), y0], [r(y1, e), y1], [r(y1), y1]]);
  host.style.setProperty('--on', ease(p / 0.05).toFixed(3));
  gap.style.background = `rgb(${(dark ? [mix(9, 0, p), mix(10, 0, p), mix(12, 0, p)] : [mix(243, 255, p), mix(243, 255, p), mix(240, 255, p)]).map(Math.round).join()})`;
  spill.style.background = dark ? `rgba(148,164,190,${mix(0.2, 0.1, p).toFixed(3)})` : '#fff';
}
/** The light goes to `p` (nothing 0, her goal 1). */
export function lightTo(p: number, ms = 1300): void {
  const from = now, to = clamp(p), t0 = performance.now(), me = (going += 1);
  if (still() || Math.abs(from - to) < 0.0005) { draw(to); return; }
  const step = (n: number): void => { if (me !== going) return; const k = Math.min(1, (n - t0) / ms); draw(mix(from, to, ease(k))); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
/** Where her Page stands has changed (a menu, a Board beside it, the window): the band is laid out from its middle. */
export const lightAgain = (): void => draw(now);

export function initLight(): void {
  host = document.createElement('div'); host.id = 'fugue-light'; host.setAttribute('aria-hidden', 'true');
  host.innerHTML = '<div class="fugue-spill"><i></i></div><i class="fugue-gap"></i><i class="fugue-rim"></i><i class="fugue-rim"></i>';
  document.body.appendChild(host);
  parts = [host.querySelector<HTMLElement>('.fugue-spill i')!, host.querySelector<HTMLElement>('.fugue-gap')!, ...host.querySelectorAll<HTMLElement>('.fugue-rim')];
  draw(0); onFugueRoom(lightAgain); window.addEventListener('resize', lightAgain);
}
