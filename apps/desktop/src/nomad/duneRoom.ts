// NOMAD'S LAND, LAID (nomad/dunes.ts is the recipe; nomad/newLand.ts the switch). One canvas behind everything, in #nomad-room: the night sky, its stars and the land, or the day's sand. The land that stands in FRONT of
// her Page's foot by night is the same picture again, by styles/nomad-land.css (--nomad-land, --nomad-land-size, --nomad-land-lit on the root). Plain DOM, no React, no frame loop, no key or input listener. It paints on a canvas nobody sees, a slice at a time, never while she writes, and lays the finished picture in one step.
import type { FigAsk, Pt } from './constellation';
import { always, dayPic, drawStar, glowAt, hers, keeper, lie, litAt, marksFor, nightHorizon, nightPic, seedOf, skyRows, starsFor, warmAt, type Calm, type Way } from './dunes';

const AT = '/brand/nomad/land/';
const root = document.documentElement;
const writing = (): boolean => root.getAttribute('data-wz-writing') === 'true';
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

// her walk is a picture and a list of its marks (nomad/walk/<w>.json), asked for by day only; without them the land is laid all the same
const WAYS: Record<number, () => Promise<{ default: Way }>> = { 1536: () => import('./walk/1536.json'), 1920: () => import('./walk/1920.json'), 2560: () => import('./walk/2560.json') };
const way = (w: number): Promise<Way | null> => (WAYS[w]?.() ?? Promise.reject(new Error('no walk'))).then((m) => m.default).catch(() => null);

// what stands on the window that a star keeps clear of: the rail, the names and the modes in the top row, the doors at her Page, the foot
const SIGNS = '.wz-strip-item, .reorg-top button, .reorg-top [data-top-name], .wz-sliver-grip, .wz-tutor-grip, .wz-edge, .desk-frame-instrument, .wz-tagview-head > *';
interface Seen { page: { l: number; r: number; t: number } | null; calm: Calm[]; head: number }
function look(): Seen {
  const p = document.querySelector('.mode-page, .desk-frame-stage--screenplay .mode-pagecol')?.getBoundingClientRect();   // a script's column is its page
  const calm: Calm[] = [];
  for (const e of document.querySelectorAll(SIGNS)) { const r = e.getBoundingClientRect(); if (r.width > 2 && r.height > 2 && r.width < 700) calm.push({ x0: r.left, y0: r.top, x1: r.right, y1: r.bottom, keep: 0.06 }); }
  return { page: p && p.width > 200 ? { l: p.left, r: p.right, t: p.top } : null, calm, head: document.querySelector('.wz-tagview-head')?.childElementCount ?? 0 };   // a room with a head of its own (her Notes): coming to it from another room with no Page, the stars are laid again
}

interface Laid { room: 'day' | 'night'; W: number; H: number; dpr: number; minute: number; page: string; seed: number; stars: number; marks: number; figs: string[]; under: Map<string, { x: number; y: number; was: ImageData }>; keep: (x: number, y: number) => number; walked: HTMLCanvasElement | null; spots: number[][] }
let laid: Laid | null = null;
let land: HTMLCanvasElement | null = null;   // the night's land as it was last painted
let back: HTMLCanvasElement | null = null;
let words = 0, seed = 0, earned = true, turn = 0;
let figs = new Map<string, FigAsk>();   // her constellations' stars that are out (nomad/constellation.ts), by name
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
const spot = (ctx: CanvasRenderingContext2D, walked: HTMLCanvasElement, m: number[], x0: number, y0: number, dpr: number): void => {   // m: x, y, half along, half across, on the window, and how it lies
  ctx.save(); ctx.beginPath(); ctx.ellipse(m[0] * dpr, m[1] * dpr, m[2] * dpr, m[3] * dpr, m[4], 0, 6.2832); ctx.clip(); ctx.drawImage(walked, x0 * dpr, y0 * dpr); ctx.restore();
};
let origin: [number, number] = [0, 0];   // where the walked picture's own corner lies on the window

async function layDay(mine: number, W: number, H: number, dpr: number, minute: number): Promise<HTMLCanvasElement | null> {
  const p = dayPic(W), l = lie(p, W, H, 'top');
  const [land, walk, trail] = await Promise.all([pic(`day-${p.w}`), pic(`walk-${p.w}`).catch(() => null), way(p.w)]);
  await rest(); if (mine !== turn) return null;
  const to = canvas(W * dpr, H * dpr), c = pen(to), warm = css(warmAt(minute));
  c.imageSmoothingQuality = 'high';
  c.drawImage(land, l.x * dpr, l.y * dpr, p.w * l.k * dpr, p.h * l.k * dpr);
  c.globalCompositeOperation = 'multiply'; c.fillStyle = warm; c.fillRect(0, 0, to.width, to.height); c.globalCompositeOperation = 'source-over';
  grain(c, to.width, to.height);
  await rest(); if (mine !== turn) return null;
  // the same sand with the whole walk in it: a mark is shown by uncovering it here, so each one is lit by the same sun
  let w: HTMLCanvasElement | null = null, spots: number[][] = [], n = 0;
  if (walk && trail) {
    const [bx, by, bw, bh] = trail.box; origin = [l.x + bx * l.k, l.y + by * l.k];
    w = canvas(bw * l.k * dpr, bh * l.k * dpr); const wc = pen(w);
    wc.imageSmoothingQuality = 'high'; wc.drawImage(walk, 0, 0, w.width, w.height);
    wc.globalCompositeOperation = 'multiply'; wc.fillStyle = warm; wc.fillRect(0, 0, w.width, w.height);
    spots = trail.marks.map((m) => [l.x + m[0] * l.k, l.y + m[1] * l.k, m[2] * l.k, m[3] * l.k, m[4]]).filter((m) => m[1] < H - 6);
    n = earned ? marksFor(words, spots.length) : 0;
    for (let i = 0; i < n; i += 1) spot(c, w, spots[i], origin[0], origin[1], dpr);
  }
  laid = { room: 'day', W, H, dpr, minute, page: '', seed, stars: 0, marks: n, figs: [], under: new Map(), keep: () => 1, walked: w, spots };
  return to;
}

/** These stars of her constellations, by the same hand as every other star; they keep clear of what stands on the window as the others do. */
function figStars(c: CanvasRenderingContext2D, scratch: CanvasRenderingContext2D, names: string[], W: number, H: number, horizon: number, dpr: number, keep: (x: number, y: number) => number, under: Laid['under']): void {
  const places = new Map<string, Pt[] | null>();
  for (const name of names) {
    const a = figs.get(name); if (!a) continue;
    if (!places.has(a.seed)) places.set(a.seed, a.at());
    const at = places.get(a.seed)?.[a.i]; if (!at) continue;
    const s = a.how(at, a.seed, a.i), R = Math.ceil(30 * dpr), px = Math.round(s.x * dpr) - R, py = Math.round(s.y * dpr) - R;
    if (name[0] === '*') under.set(name, { x: px, y: py, was: c.getImageData(px, py, R * 2, R * 2) });   // what lay under a bright one, for when it settles
    drawStar(c, scratch, { x: s.x / W, y: s.y / (horizon * H), f: s.f, t: s.t }, W, H, horizon, dpr, keep, s.glow);
  }
}

async function layNight(mine: number, W: number, H: number, dpr: number, minute: number): Promise<HTMLCanvasElement | null> {
  const to = canvas(W * dpr, H * dpr), c = pen(to), horizon = nightHorizon(W, H), glow = glowAt(minute), rows = 48;
  const im = c.createImageData(to.width, rows);
  for (let y = 0; y < to.height; y += rows) {
    const end = Math.min(to.height, y + rows);
    skyRows(im.data, to.width, to.height, y, end, horizon, glow);
    c.putImageData(im, 0, y, 0, 0, to.width, end - y);
    if ((y / rows) % 3 === 2) { await rest(); if (mine !== turn) return null; }
  }
  const s = look(), keep = keeper(s.page, s.calm), scratch = pen(canvas(64 * dpr, 64 * dpr));
  let i = 0;
  for (const st of always()) { drawStar(c, scratch, st, W, H, horizon, dpr, keep); i += 1; if (i % 500 === 0) { await rest(); if (mine !== turn) return null; } }
  const n = earned ? starsFor(words) : 0, own = seed;   // whose: another Page may be opened while these are drawn (more, below, sees it)
  for (let k = 0; k < n; k += 1) { for (const st of hers(own, k)) drawStar(c, scratch, st, W, H, horizon, dpr, keep); if (k % 70 === 69) { await rest(); if (mine !== turn) return null; } }
  const out = earned ? [...figs.keys()] : [];
  const under: Laid['under'] = new Map();
  figStars(c, scratch, out, W, H, horizon, dpr, keep, under);
  laid = { room: 'night', W, H, dpr, minute, page: pageKey(s), seed: own, stars: n, marks: 0, figs: out, under, keep, walked: null, spots: [] };
  return to;
}

/** The night's land: the picture's own light, dimmer as the glow goes. */
async function crest(W: number, H: number, dpr: number, minute: number): Promise<HTMLCanvasElement> {
  const p = nightPic(W), l = lie(p, W, H, 'foot'), img = await pic(`night-${p.w}`);
  const c = canvas(W * dpr, (p.h - p.top) * l.k * dpr), x = pen(c), lit = litAt(minute);
  x.imageSmoothingQuality = 'high'; x.drawImage(img, l.x * dpr, 0, p.w * l.k * dpr, c.height);
  // pixel by pixel: a tint laid over the picture would gather on the crest's soft edge and show there as a pale seam
  if (lit < 0.995) { const im = x.getImageData(0, 0, c.width, c.height), d = im.data; for (let i = 0; i < d.length; i += 4) { d[i] *= lit; d[i + 1] *= lit; d[i + 2] *= lit; } x.putImageData(im, 0, 0); }
  return c;
}

/** Paint it all again: a new window, a new room, a new hour, another Page. */
async function lay(): Promise<void> {
  if (!back || root.getAttribute('data-theme') !== 'nomad') return;
  turn += 1; const mine = turn;
  const W = window.innerWidth, H = window.innerHeight, dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1)), minute = minutesNow(), room = roomNow();
  try {
    const done = room === 'day' ? await layDay(mine, W, H, dpr, minute) : await layNight(mine, W, H, dpr, minute);
    if (!done || mine !== turn) return;
    const f = room === 'night' ? await crest(W, H, dpr, minute) : null;
    if (mine !== turn) return;
    land = f; if (f) pen(done).drawImage(f, 0, done.height - f.height);
    back.width = done.width; back.height = done.height; pen(back).drawImage(done, 0, 0);
    root.setAttribute('data-nomad-laid', room); tell(); more(); document.dispatchEvent(new Event('wz-nomad-laid'));   // and what she was told of while it was being painted
    if (room === 'night') { const p = nightPic(W); root.style.setProperty('--nomad-land', `url("${AT}night-${p.w}.webp")`); root.style.setProperty('--nomad-land-size', `${Math.ceil(p.w * lie(p, W, H, 'foot').k)}px auto`); root.style.setProperty('--nomad-land-lit', litAt(minute).toFixed(3)); }
  } catch { /* a picture that did not come: the ground's own colors stand (styles/nomad-dunes.css) */ }
}

/** How many of her stars or marks stand, written on the canvas: a picture cannot be counted (nomad-land-dec25.mjs). */
function tell(): void { if (back && laid) back.dataset.hers = String(laid.room === 'night' ? laid.stars : laid.marks); }

let soon = 0;
const later = (ms: number): void => { window.clearTimeout(soon); soon = window.setTimeout(() => { void lay(); }, ms); };

/** Her words on this Page, told at her pause (nomad/SkyLayer.tsx). Fewer words take nothing away until the land is next laid. */
export function herWords(pageId: string, n: number, on: boolean): void { seed = seedOf(`land|${pageId}`); words = n; earned = on; if (back) back.dataset.told = `${n} ${on ? 'shown' : 'not shown'}`; more(); }

/** Her constellations, told at her pause (nomad/SkyLayer.tsx): a star that has come out is added; one that is gone or has settled among the others needs the sky laid again. */
export function herFigures(next: Map<string, FigAsk>): void { figs = next; if (back) back.dataset.figs = String(next.size); more(); }

const FEW = 40;   // more stars than this at once are not one stretch of work: the sky is laid again, a slice at a time
/** Only the stars or the marks her words have earned since the land was laid are added. Another Page's, or none wanted: it is laid again. */
function more(): void {
  if (!laid || !back) return;
  if (laid.stars + laid.marks + laid.figs.length > 0 && (laid.seed !== seed || !earned)) { later(60); return; }
  if (!earned) return;
  laid.seed = seed;
  const c = pen(back);
  if (laid.room === 'night') {
    // a goal is behind her: its nine settle where they stand, though she writes on. Anything else that is gone (another figure, a cleared sky) needs the sky laid again, when she rests
    let low = false;
    for (const n of laid.figs.filter((k) => !figs.has(k)).reverse()) {   // the last painted first: what lay under it may hold the one before
      const u = laid.under.get(n);
      if (u && figs.has(n.slice(1))) { c.putImageData(u.was, u.x, u.y); low ||= !!land && u.y + u.was.height > back.height - land.height; laid.under.delete(n); laid.figs = laid.figs.filter((k) => k !== n); } else later(60);
    }
    if (low && land) c.drawImage(land, 0, back.height - land.height);
    const to = starsFor(words), born = [...figs.keys()].filter((n) => !laid!.figs.includes(n)), scratch = pen(canvas(64 * laid.dpr, 64 * laid.dpr)), horizon = nightHorizon(laid.W, laid.H);
    if (to - laid.stars > FEW) { later(60); return; }
    if (laid.stars < to) { for (; laid.stars < to; laid.stars += 1) for (const st of hers(seed, laid.stars)) drawStar(c, scratch, st, laid.W, laid.H, horizon, laid.dpr, laid.keep); if (land) c.drawImage(land, 0, back.height - land.height); }   // a star low in the sky is behind the land
    if (born.length) { figStars(c, scratch, born, laid.W, laid.H, horizon, laid.dpr, laid.keep, laid.under); laid.figs.push(...born); }
  } else if (laid.walked) {
    const to = marksFor(words, laid.spots.length);
    for (; laid.marks < to; laid.marks += 1) spot(c, laid.walked, laid.spots[laid.marks], origin[0], origin[1], laid.dpr);
  }
  tell();
}

/** The marks she has walked so far, as they lie on the window (nomad/goalMoment.tsx runs a line along them once). */
export const walkedSoFar = (): [number, number, number][] => (laid && laid.room === 'day' ? laid.spots.slice(0, laid.marks).map((m) => [m[0]!, m[1]!, m[2]!]) : []);

export function initLand(host: HTMLElement): void {
  back = canvas(1, 1); back.className = 'nomad-land-back'; host.appendChild(back);
  void lay();
  window.addEventListener('resize', () => later(180));
  new MutationObserver(() => later(20)).observe(root, { attributes: true, attributeFilter: ['data-nomad-room', 'data-theme'] });
  // another place (a Page, a Board, the World): the stars keep clear of what stands there
  window.setInterval(() => {
    if (!laid || writing() || root.getAttribute('data-theme') !== 'nomad') return;
    const hour = Math.abs(minutesNow() - laid.minute) >= 6, moved = laid.room === 'night' && pageKey(look()) !== laid.page;
    if (hour || moved) later(20);
  }, 1500);
}
