// THE CUT (Nick's splash of Dec 16, and the one idea of Fugue): everything that opens opens the way his splash does. Two slashes come down where she asked, part, and what opens stands between them; then they are gone.
// The slope is one across for two down. Down in 190 ms, parting over 470, gone by 920; what opened can be pressed from the first frame that shows it. The slashes are orange as they fall, for it is her act, and ink once they part.
// It is heard, never asked for: what is to be cut open has `animation-name: fugue-cut` in the sheet (styles/fugue-panes.css), and its start is the signal, so Minimal and a computer that asks for less motion switch it off in the sheet alone.
// The browser's own animations do all of it: nothing is drawn by hand, nothing runs while she types.
const root = document.documentElement;
const still = (): boolean => root.hasAttribute('data-distraction-free') || root.getAttribute('data-theme') !== 'volant' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
let press: { x: number; at: number } | null = null;

function slash(x: number, top: number, h: number, to: number, late: number, slow: number): void {
  const e = document.createElement('i'); e.className = 'fugue-slash'; e.setAttribute('aria-hidden', 'true');
  Object.assign(e.style, { left: `${x}px`, top: `${top}px`, height: `${h}px` });
  document.body.appendChild(e);
  // it comes down along its own slope, parts, and goes from its head to its foot. (Each stretch has its own pace: one laid over the whole would run ahead of what it opens.)
  const t = (dx: number, dy: number, tall: number): string => `translate(${dx - (h / 4) * (1 - tall)}px, ${dy + (h / 2) * (1 - tall)}px) skewX(-26.565deg) scaleY(${tall})`, all = 920 * slow, drop = h * 0.8, soft = 'cubic-bezier(.45,0,.55,1)';
  const a = e.animate([
    { transform: t(drop / 2, -drop, 1), opacity: 0, offset: 0 },
    { transform: t(drop / 2, -drop, 1), opacity: 1, offset: Math.max(0.001, (late * slow) / all), easing: 'cubic-bezier(.2,.8,.3,1)' },
    { transform: t(0, 0, 1), opacity: 1, offset: ((190 + late) * slow) / all, easing: soft },
    { transform: t(to, 0, 1), opacity: 1, offset: (660 * slow) / all, easing: soft },
    { transform: t(to, 0, 0), opacity: 0.2, offset: 1 },
  ], { duration: all, fill: 'forwards' });
  e.animate([{ background: 'var(--fg-act)' }, { background: 'var(--fg-act)', offset: 0.36 }, { background: 'var(--fg-ink)', offset: 0.5 }, { background: 'var(--fg-ink)' }], { duration: all, fill: 'forwards' });
  a.onfinish = () => e.remove(); a.oncancel = () => e.remove();
}
/** Cut `el` open. `slow`: a smaller thing goes a little faster. */
export function cutOpen(el: HTMLElement, slow = 1): void {
  if (still()) return;
  const r = el.getBoundingClientRect(); if (r.width < 12 || r.height < 12) return;
  // from where she pressed, when that is over what opens; else from its middle
  const from = press && performance.now() - press.at < 900 && press.x > r.left + 10 && press.x < r.right - 10 ? press.x : r.left + r.width / 2;
  const x = from - r.left, sl = r.height / 4, full = Math.max(x, r.width - x) + sl + 6, H = r.height, poly = (a: number): string => `polygon(${x - a + sl}px 0, ${x + a + sl}px 0, ${x + a - sl}px ${H}px, ${x - a - sl}px ${H}px)`;
  el.animate([{ clipPath: poly(0), offset: 0 }, { clipPath: poly(0), offset: 0.28 }, { clipPath: poly(2), offset: 0.29, easing: 'cubic-bezier(.45,0,.55,1)' }, { clipPath: poly(full), offset: 1 }], { duration: 660 * slow });
  const tall = H * 1.06, top = r.top - H * 0.03; slash(from, top, tall, -full, 0, slow); slash(from, top, tall, full, 45, slow);
}
/** The door she pressed opens the room itself: what stands now is held over the desk as it comes, and goes to both sides between two slashes as high as the window. */
export function openRoom(drawing: SVGSVGElement, x: number): void {
  if (still()) return;
  const W = window.innerWidth, H = window.innerHeight, sl = H / 4, full = Math.max(x, W - x) + sl + 10, ms = 1080, drop = 260 / ms, soft = 'cubic-bezier(.45,0,.55,1)';
  const side = (left: boolean, a: number): string => (left ? `polygon(-9999px 0, ${x - a + sl}px 0, ${x - a - sl}px ${H}px, -9999px ${H}px)` : `polygon(${x + a + sl}px 0, 99999px 0, 99999px ${H}px, ${x + a - sl}px ${H}px)`);
  for (const left of [true, false]) {
    const half = document.createElement('div'); half.className = 'fugue-half'; half.setAttribute('aria-hidden', 'true'); half.appendChild(drawing.cloneNode(true)); document.body.appendChild(half);
    const a = half.animate([{ clipPath: side(left, 0), offset: 0 }, { clipPath: side(left, 0), offset: drop, easing: soft }, { clipPath: side(left, full), offset: 1 }], { duration: ms, fill: 'forwards' });
    a.onfinish = () => half.remove(); a.oncancel = () => half.remove();
    slash(x, -H * 0.04, H * 1.08, left ? -full : full, left ? 0 : 45, ms / 660);
  }
}
/** Heard once, for as long as the app is open; outside Fugue nothing has the sheet's animation, so nothing is ever heard. */
export function initCut(): void {
  document.addEventListener('pointerdown', (e) => { press = { x: e.clientX, at: performance.now() }; }, { capture: true, passive: true });
  document.addEventListener('contextmenu', (e) => { press = { x: e.clientX, at: performance.now() }; }, { capture: true, passive: true });
  document.addEventListener('keydown', () => { press = null; }, { capture: true, passive: true });
  document.addEventListener('animationstart', (e) => { if (e.animationName === 'fugue-cut' && e.target instanceof HTMLElement) cutOpen(e.target, Number(getComputedStyle(e.target).getPropertyValue('--fg-slow')) || 1); }, true);
}
