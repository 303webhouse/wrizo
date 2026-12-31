// NOMAD'S LAND, LAID (nomad/dunes.ts is the recipe; nomad/newLand.ts the switch). One canvas behind everything, in #nomad-room: the night sky, its stars and the land, or the day's sand. The land that stands in FRONT of
// her Page's foot by night is the same picture again, by styles/nomad-land.css (--nomad-land, --nomad-land-size, --nomad-land-lit on the root). Plain DOM, no React, no frame loop, no key or input listener. It paints on a canvas nobody sees, a slice at a time, never while she writes, and lays the finished picture in one step.
import { always, NIGHT_LOW, dayPic, drawStar, glowAt, hueOf, keeper, lie, litAt, nightHorizon, nightPic, skyRows, warmAt, type Calm } from './dunes';
import { HUES, type Sky } from './sky/map';
import { SIGNS } from './sky/ground';
import { DAWN, heldDown, HOUR } from './lights';
import { onTurn, stepNow, transitionOn, turnsBy } from './turn';
import { sinceALetter } from '../store/lastKey';
import { prefersReducedMotion } from '../store/ambianceDial';

const AT = '/brand/nomad/land/';
const root = document.documentElement;
const writing = (): boolean => sinceALetter() < 1200;   // (the mark data-wz-writing stays until her mouse moves: the light would wait for it)
const wait = (ms: number): Promise<void> => new Promise((r) => { window.setTimeout(r, ms); });
const rest = async (): Promise<void> => { await wait(0); while (writing()) await wait(300); };
const minutesNow = (): number => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const canvas = (w: number, h: number): HTMLCanvasElement => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const pen = (c: HTMLCanvasElement): CanvasRenderingContext2D => c.getContext('2d') as CanvasRenderingContext2D;

const pics = new Map<string, Promise<HTMLImageElement>>();
const pic = (name: string): Promise<HTMLImageElement> => {
  let p = pics.get(name);
  if (!p) { p = new Promise((ok, no) => { const i = new Image(); i.onload = () => { i.decode().then(() => ok(i), () => ok(i)); }; i.onerror = () => { pics.delete(name); no(new Error(name)); }; i.src = `${AT}${name}.webp`; }); pics.set(name, p); }
  return p;
};

// what stands on the window that a star keeps clear of: the rail, the names and the modes in the top row, the doors at her Page, her floating sign, the foot (sky/ground.ts, SIGNS)
interface Seen { page: { l: number; r: number; t: number } | null; calm: Calm[]; head: number }
function look(): Seen {
  const p = document.querySelector('.mode-page, .desk-frame-stage--screenplay .mode-pagecol')?.getBoundingClientRect();   // a script's column is its page
  const calm: Calm[] = [];
  for (const e of document.querySelectorAll(SIGNS)) { const r = e.getBoundingClientRect(); if (r.width > 2 && r.height > 2 && r.width < 700) calm.push({ x0: r.left, y0: r.top, x1: r.right, y1: r.bottom, keep: 0.06 }); }
  return { page: p && p.width > 200 ? { l: p.left, r: p.right, t: p.top } : null, calm, head: document.querySelector('.wz-tagview-head')?.childElementCount ?? 0 };   // a room with a head of its own (her Notes): coming to it from another room with no Page, the stars are laid again
}

interface Laid { room: 'day' | 'night'; step: number; warm: number[]; W: number; H: number; dpr: number; minute: number; page: string; stars: string[]; keep: (x: number, y: number) => number }
let laid: Laid | null = null;
interface Done { to: HTMLCanvasElement; is: Laid }
let land: HTMLCanvasElement | null = null;   // the night's land as it was last painted
let back: HTMLCanvasElement | null = null;
let turn = 0;
let hers = new Map<string, Sky>();   // the stars of the constellations she has finished (sky/NewSky.tsx), by name
const spotOf = (n: string): string => { const s = hers.get(n); return s ? `${n} ${Math.round(s.x)},${Math.round(s.y)}` : ''; };   // a star by its name AND its place: one that stood elsewhere is another (Nick, Dec 30: painted where it had been, it could not be found by her hand)
const pageKey = (s: Seen): string => (s.page ? [s.page.l, s.page.r, s.page.t].map((v) => Math.round(v / 8)).join() : '') + (s.head ? `h${s.head}` : '');
const roomNow = (): 'day' | 'night' => (root.getAttribute('data-nomad-room') === 'light' ? 'day' : 'night');

/** The finest grain, so that a picture kept in 256 steps shows none of them. */
function grain(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const t = canvas(256, 256), c = pen(t), im = c.createImageData(256, 256); let a = 71;
  for (let i = 0; i < im.data.length; i += 4) { a = (Math.imul(a, 1103515245) + 12345) >>> 0; const v = 126 + ((a >>> 16) % 4); im.data[i] = v; im.data[i + 1] = v; im.data[i + 2] = v; im.data[i + 3] = 255; }
  c.putImageData(im, 0, 0);
  ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.fillStyle = ctx.createPattern(t, 'repeat') as CanvasPattern; ctx.fillRect(0, 0, w, h); ctx.restore();
}
const css = (c: number[]): string => `rgb(${c.map((v) => Math.round(v)).join(',')})`;

async function layDay(mine: number, W: number, H: number, dpr: number, minute: number, step: number): Promise<Done | null> {
  const p = dayPic(W), l = lie(p, W, H, 'top'), land = await pic(step ? `day-${p.w}-${step}` : `day-${p.w}`), warm = warmAt(minute).map((v) => 255 - (255 - v) * HOUR[step]!);
  await rest(); if (mine !== turn) return null;
  const to = canvas(W * dpr, H * dpr), c = pen(to);
  c.imageSmoothingQuality = 'high';
  c.drawImage(land, l.x * dpr, l.y * dpr, p.w * l.k * dpr, p.h * l.k * dpr);
  c.globalCompositeOperation = 'multiply'; c.fillStyle = css(warm); c.fillRect(0, 0, to.width, to.height); c.globalCompositeOperation = 'source-over';
  grain(c, to.width, to.height);
  return { to, is: { room: 'day', step, warm, W, H, dpr, minute, page: '', stars: [], keep: () => 1 } };
}

/** These of her stars, by the same hand as every other; they keep clear of her words, and of what stands on the window, as the others do. */
function herOnes(c: CanvasRenderingContext2D, scratch: CanvasRenderingContext2D, names: string[], W: number, H: number, horizon: number, dpr: number, keep: (x: number, y: number) => number, from = hers): void {
  for (const n of names) { const s = from.get(n); if (s) drawStar(c, scratch, { x: s.x / W, y: s.y / (horizon * H), f: s.f, t: 0.5, c: hueOf(HUES[s.h]!) }, W, H, horizon, dpr, keep, 1.5); }
}

async function layNight(mine: number, W: number, H: number, dpr: number, minute: number, step: number): Promise<Done | null> {
  const to = canvas(W * dpr, H * dpr), c = pen(to), horizon = nightHorizon(W, H), dawn = DAWN[step] ? heldDown(DAWN[step]!, step, horizon) : null, glow = dawn?.glow ?? glowAt(minute), rows = 48;
  const im = c.createImageData(to.width, rows);
  for (let y = 0; y < to.height; y += rows) {
    const end = Math.min(to.height, y + rows);
    skyRows(im.data, to.width, to.height, y, end, horizon, glow, dawn ?? undefined);
    c.putImageData(im, 0, y, 0, 0, to.width, end - y);
    if ((y / rows) % 3 === 2) { await rest(); if (mine !== turn) return null; }
  }
  const s = look(), keep = keeper(s.page, s.calm), scratch = pen(canvas(64 * dpr, 64 * dpr));
  let i = 0;
  for (const st of always()) { drawStar(c, scratch, dawn ? { ...st, f: st.f * dawn.stars } : st, W, H, horizon, dpr, keep); i += 1; if (i % 500 === 0) { await rest(); if (mine !== turn) return null; } }
  const from = hers, names = [...from.keys()], spots = names.map(spotOf), keepHers = keeper(null, s.calm);   // hers stand clear of her words already (sky/map.ts): only what stands on the window dims them
  for (let k = 0; k < names.length; k += 150) { herOnes(c, scratch, names.slice(k, k + 150), W, H, horizon, dpr, keepHers, from); await rest(); if (mine !== turn) return null; }
  return { to, is: { room: 'night', step, warm: [], W, H, dpr, minute, page: pageKey(s), stars: spots, keep: keepHers } };
}

/** The night's land: the picture's own light, dimmer as the glow goes. */
async function crest(W: number, H: number, dpr: number, minute: number, step: number): Promise<HTMLCanvasElement> {
  const p = nightPic(W), l = lie(p, W, H, 'foot'), img = await pic(`night-${p.w}`);
  const c = canvas(W * dpr, (p.h - p.top) * l.k * dpr), x = pen(c), dawn = DAWN[step] ?? null, lit = dawn ? 1 : litAt(minute);
  x.imageSmoothingQuality = 'high'; x.drawImage(img, l.x * dpr, 0, p.w * l.k * dpr, c.height);
  // pixel by pixel: a tint laid over the picture would gather on the crest's soft edge and show there as a pale seam
  if (lit < 0.995) { const im = x.getImageData(0, 0, c.width, c.height), d = im.data; for (let i = 0; i < d.length; i += 4) { d[i] *= lit; d[i + 1] *= lit; d[i + 2] *= lit; } x.putImageData(im, 0, 0); }
  if (dawn) { const im = x.getImageData(0, 0, c.width, c.height), d = im.data, [r, g, b] = dawn.mul, [r0, g0, b0] = dawn.add; for (let i = 0; i < d.length; i += 4) { d[i] = d[i]! * r + r0; d[i + 1] = d[i + 1]! * g + g0; d[i + 2] = d[i + 2]! * b + b0; } x.putImageData(im, 0, 0); }
  return c;
}

// the land that stands in front of her Page's foot is the picture itself, dimmed by the sheet; on the way to morning it is a picture of its own
let front = '';
const asFile = (c: HTMLCanvasElement): Promise<string> => new Promise((ok) => { c.toBlob((b) => ok(b ? URL.createObjectURL(b) : ''), 'image/webp', 0.95); });

/** What stood is laid over what is now, and goes: the sheet moves it (styles/nomad-heaven.css), nothing is drawn again while it does. The land before her Page has a cloth of its own. */
const GOES = 7000;
function veil(): void {
  if (!back || back.width < 2 || prefersReducedMotion()) return;
  document.querySelectorAll('.nomad-land-was, .nomad-foot-was').forEach((e) => e.remove());   // one that is still going gives way
  const was = canvas(back.width, back.height); was.className = 'nomad-land-back nomad-land-was'; pen(was).drawImage(back, 0, 0); back.after(was); window.setTimeout(() => was.remove(), GOES);
  const stage = laid?.room === 'night' ? document.querySelector(':is(.desk-frame-stage--prose, .desk-frame-stage--screenplay)') : null; if (!stage) return;
  const foot = document.createElement('div'), css2 = root.style; foot.className = 'nomad-foot-was'; foot.setAttribute('aria-hidden', 'true');
  foot.style.cssText = `background-image:${css2.getPropertyValue('--nomad-land')};background-size:${css2.getPropertyValue('--nomad-land-size')};background-position:center bottom calc(-1 * ${css2.getPropertyValue('--nomad-land-low') || '0px'});filter:brightness(${css2.getPropertyValue('--nomad-land-lit') || 1})`;
  stage.appendChild(foot); window.setTimeout(() => foot.remove(), GOES);
}

/** The room painted where nobody sees it; what comes back lays it, in one step. Null: something else was asked for meanwhile. */
async function paint(mine: number, room: 'day' | 'night', step: number): Promise<(() => void) | null> {
  const W = window.innerWidth, H = window.innerHeight, dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1)), minute = minutesNow();
  const done = room === 'day' ? await layDay(mine, W, H, dpr, minute, step) : await layNight(mine, W, H, dpr, minute, step);
  if (!done || mine !== turn) return null;
  const f = room === 'night' ? await crest(W, H, dpr, minute, step) : null, file = f && step ? await asFile(f) : '';
  if (mine !== turn) { if (file) URL.revokeObjectURL(file); return null; }
  return () => {
    if (!back) return; laid = done.is; land = f; if (f) pen(done.to).drawImage(f, 0, Math.round(done.to.height * (1 + NIGHT_LOW)) - f.height);
    back.width = done.to.width; back.height = done.to.height; pen(back).drawImage(done.to, 0, 0);
    if (room === 'night') { const p = nightPic(W); root.style.setProperty('--nomad-land', `url("${file || `${AT}night-${p.w}.webp`}")`); root.style.setProperty('--nomad-land-size', file ? '100% auto' : `${Math.ceil(p.w * lie(p, W, H, 'foot').k)}px auto`); root.style.setProperty('--nomad-land-lit', file ? '1' : litAt(minute).toFixed(3)); root.style.setProperty('--nomad-land-low', `${Math.round(H * NIGHT_LOW)}px`); } else root.style.removeProperty('--nomad-land-low');   // the day's land stands where it did
    if (front) { const old = front; window.setTimeout(() => URL.revokeObjectURL(old), GOES + 1000); } front = file;
    root.setAttribute('data-nomad-laid', room); tell(); more(); document.dispatchEvent(new Event('wz-nomad-laid'));   // and what she was told of while it was being painted
  };
}

/** Paint it all again: a new window, a new room, a new hour, another Page, a step of the turning day. */
async function lay(): Promise<void> {
  if (!back || root.getAttribute('data-theme') !== 'nomad') return;
  turn += 1; const mine = turn, room = roomNow(), step = stepNow();
  try {
    if (transitionOn() && step + 1 < DAWN.length && room === 'day') void pic(`day-${dayPic(window.innerWidth).w}-${step + 1}`).catch(() => undefined);   // the next light, so that it is there when she gets there
    const put = await paint(mine, room, step); if (!put) return;
    if (laid && laid.room === room && laid.step !== step) veil();
    put();
  } catch { /* a picture that did not come: the ground's own colors stand (styles/nomad-dunes.css) */ }
}

/** The fifth goal: day and night change places. The other room is painted first; then her words' color, the menus and the land turn together, the old crossing into the new (the browser's own hand; one without it turns at once). */
async function turnTo(next: 'light' | 'dark', set: () => void): Promise<void> {
  turn += 1; const mine = turn; let put: (() => void) | null = null;
  try { put = await paint(mine, next === 'light' ? 'day' : 'night', 0); } catch { put = null; }
  const go = (): void => { still = true; set(); put?.(); window.setTimeout(() => { still = false; if (!put) later(20); }, 60); };
  const d = document as Document & { startViewTransition?: (fn: () => void) => { finished: Promise<void>; skipTransition: () => void } };
  if (!put || !d.startViewTransition || prefersReducedMotion()) { go(); return; }
  root.setAttribute('data-nomad-turning', '');
  // the crossing is a picture of her Page coming up out of another: a letter written in its first seconds would be as faint as the picture. So it gives way to her first one
  const crossing = d.startViewTransition(go), ear = window.setInterval(() => { if (sinceALetter() < 300) crossing.skipTransition(); }, 60), over = (): void => { window.clearInterval(ear); root.removeAttribute('data-nomad-turning'); };
  crossing.finished.then(over, over);
}
let still = false;   // the room is turned by turnTo, which lays the land itself

/** How many of her stars stand, written on the canvas: a picture cannot be counted (nomad-land-dec25.mjs). */
function tell(): void { if (back && laid) back.dataset.hers = String(laid.stars.length); }

let soon = 0;
const later = (ms: number): void => { window.clearTimeout(soon); soon = window.setTimeout(() => { void lay(); }, ms); };

/** The stars of what she has finished, told at her pause (sky/NewSky.tsx): those that have come are added; when one is gone (another Page, a cleared sky) the sky is laid again. */
export function herStars(next: Map<string, Sky>): void { hers = next; more(); }

function more(): void {
  if (!laid || !back || laid.room !== 'night') return;
  const now = new Set([...hers.keys()].map(spotOf)), then = new Set(laid.stars);
  if (laid.stars.some((n) => !now.has(n))) { later(60); return; }
  const born = [...hers.keys()].filter((n) => !then.has(spotOf(n))); if (!born.length) return;
  if (born.length > 120) { later(60); return; }   // a whole sky at once is laid a slice at a time
  herOnes(pen(back), pen(canvas(64 * laid.dpr, 64 * laid.dpr)), born, laid.W, laid.H, nightHorizon(laid.W, laid.H), laid.dpr, laid.keep); laid.stars.push(...born.map(spotOf));
  if (land) pen(back).drawImage(land, 0, back.height - land.height);   // a star low in the sky is behind the land
  tell();
}

/** The day's sand as it lies now, for what is pressed into it (sky/walk/NewWalk.tsx); null by night, and until it is laid. */
export const sandNow = (): { ink: CanvasRenderingContext2D; W: number; H: number; dpr: number; minute: number; step: number; warm: number[] } | null => (back && laid?.room === 'day' ? { ink: pen(back), W: laid.W, H: laid.H, dpr: laid.dpr, minute: laid.minute, step: laid.step, warm: laid.warm } : null);

export function initLand(host: HTMLElement): void {
  back = canvas(1, 1); back.className = 'nomad-land-back'; host.appendChild(back);
  void lay();
  window.addEventListener('resize', () => later(180));
  turnsBy((next, set) => { void turnTo(next, set); });
  onTurn(() => { if (!still) later(20); });
  new MutationObserver(() => { if (!still) later(20); }).observe(root, { attributes: true, attributeFilter: ['data-nomad-room', 'data-theme'] });
  // another place (a Page, a Board, the World): the stars keep clear of what stands there
  window.setInterval(() => {
    if (!laid || writing() || root.getAttribute('data-theme') !== 'nomad') return;
    const hour = Math.abs(minutesNow() - laid.minute) >= 6, moved = laid.room === 'night' && pageKey(look()) !== laid.page;
    if (hour || moved) later(20);
  }, 1500);
}
