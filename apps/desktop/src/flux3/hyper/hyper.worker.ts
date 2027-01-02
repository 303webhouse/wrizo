// The worker that draws it (sky.ts), stepped by flight.ts. It hears a canvas once, then the corridor's speed (at most four times a second), its milestones and the window's size. It draws only while there is something to
// see; where the machine is too slow for it (no graphics chip) it draws fewer dots, and where that is still too slow it says so and stops for good.
import { HYPER, HYPER_SOON, flight } from './flight';
import { skyPen } from './sky';

/** her line: its middle from the window's top, half its width, its height, each a share of the window */
export interface Line { y: number; half: number; high: number }
/** `keep`: a check's machine has no graphics chip: draw the fewest dots and never give up; the number is how fast its clock goes (1 as the wall's; slower, for a film of it, with all its dots). 0 on a writer's machine. */
export type ToHyper = { canvas: OffscreenCanvas; w: number; h: number; line: Line; keep: number; /** a check's: seconds where a writer waits minutes */ soon: boolean } | { rate: number } | { milestone: 'unit' | 'goal' } | { w: number; h: number; line: Line } | { line: Line };
/** `gone`: how far the tunnel's own lines have given way, 0 to 1 */
export type FromHyper = { shows: boolean; nebula: boolean; gone: number } | { off: true };

const SHARE = [0.5, 0.36, 0.26];   // the picture's dots, as a share of the window's: half first, fewer where a picture takes too long
const MOST_W = 1280;
const LEAST_MS = 11;               // and never more than about 75 pictures a second
const SLOW_MS = 38;                // a picture every this long or longer, over a second, is too slow

const port = self as unknown as { postMessage: (m: FromHyper) => void; onmessage: ((e: MessageEvent<ToHyper>) => void) | null; requestAnimationFrame?: (f: (t: number) => void) => number };
const next = (f: (t: number) => void): void => { if (port.requestAnimationFrame) port.requestAnimationFrame(f); else setTimeout(() => f(performance.now()), 16); };
let fly = flight();
let canvas: OffscreenCanvas | null = null, pen: ReturnType<typeof skyPen> = null, at = 0, keep = 0, line: Line = { y: 0.55, half: 0.28, high: 0.046 }, size = { w: 0, h: 0 }, running = false, last = 0, off = false, said = '', long = 0, n = 0;

const fit = (): void => { if (!canvas) return; const k = Math.min(SHARE[at]!, MOST_W / Math.max(1, size.w)); canvas.width = Math.max(2, Math.round(size.w * k)); canvas.height = Math.max(2, Math.round(size.h * k)); };
const say = (shows: boolean, nebula: boolean, gone = 0): void => { const g = Math.round(gone * 25) / 25, s = `${shows}${nebula}${g}`; if (s !== said) { said = s; port.postMessage({ shows, nebula, gone: g }); } };   // (twenty-five steps in all, so no more than that many words to the page)
const frame = (t: number): void => {
  if (off || !pen) { running = false; return; }
  if (last && t - last < LEAST_MS) { next(frame); return; }   // (a screen of 120 or 144 pictures a second gets every second one)
  const ms = (last ? t - last : 16) * (keep || 1); last = t;
  fly.step(ms / 1000);
  fly.sky.Y += (line.y - fly.sky.Y) * Math.min(1, ms / 260);   // her line goes down a line at a time; the clear place round it goes after it
  pen(fly.sky);
  say(!fly.done, fly.sky.N > 0, fly.sky.H);
  if (ms < 250) { long += ms; n += 1; }   // (a pause of the whole window is not a slow picture)
  if (long > 1000) {
    if (long / n > SLOW_MS && !keep) { at += 1; if (at >= SHARE.length) { stop(); return; } fit(); }
    long = 0; n = 0;
  }
  if (fly.done) { running = false; last = 0; long = 0; n = 0; return; }
  next(frame);
};
const heard = (l: Line): void => { line = l; fly.sky.W = l.half; fly.sky.B = l.high; };
/** For good: the corridor has its own lines back. */
const stop = (): void => { if (off) return; off = true; say(false, false); port.postMessage({ off: true }); };
const wake = (): void => { if (!running && !fly.done && pen && !off) { running = true; last = 0; next(frame); } };

port.onmessage = (e) => {
  const m = e.data;
  if ('canvas' in m) { canvas = m.canvas; fly = flight(m.soon ? HYPER_SOON : HYPER); size = { w: m.w, h: m.h }; heard(m.line); fly.sky.Y = line.y; keep = m.keep; if (keep >= 1) at = SHARE.length - 1; fit(); try { pen = skyPen(canvas, keep > 0); } catch { pen = null; } if (!pen) stop(); else canvas.addEventListener('webglcontextlost', stop); }
  else if ('rate' in m) fly.rate(m.rate);
  else if ('milestone' in m) fly.milestone(m.milestone === 'goal');
  else { heard(m.line); if ('w' in m) { size = { w: m.w, h: m.h }; fit(); } }
  wake();
};
