// HER WHOLE MAP ON HER PAGE (Fable, Jan 1, 2027; Nick, Dec 31: "Could Users possibly start with a map this size but add on additional plots of land as they expand their world?", and Dec 23: "Not sure why we need to limit
// figures to black and white only"). The engraved map (pageMap.ts) knows her first plot alone. A map with land added at its sides is drawn here by the new map itself (studio/atlas), in Ink and Wash with the wash taken out, so
// that it prints in the one ink; then the same border, rose, rings, names and title are laid on it, and it stands on her Page as the engraved one does. In Color is her map as her Board shows it. Made of what it is handed
// (`whole`) and of nothing else. Null where this machine cannot draw the new map.
import { brushesFor } from '../../../store/ink';
import { readAtlas, type ReadMap } from '../../atlas/board';
import { atlasPicture } from '../../atlas/picture';
import { atlasLook, atlasOn } from '../../atlas/gate';
import type { Sheet } from '../../atlas/measure';
import { apart } from '../field';
import { ARBOR_MARGIN, ROSE_R, type Box, type Spot } from '../arbor/spots';
import { borderOps, roseOps } from './pageFrame';
import { DPI, inkStrokes, planWords, roseBox, titleKeeps, titleWords, type PageAsk } from './pagePlan';
import { cutAndTurn, FACE, layDrawing, layOps, layRing, layTitle, layWords, PAGE_INKS, sheet } from './pageDraw';
import type { PageMapPicture, PageMapWish } from './pageMap';

type Whole = PageMapWish & { whole: NonNullable<PageMapWish['whole']> };
type Drawn = ReadMap & { land: Float32Array };
/** a picture, and where the land lies in it */
interface On { w: number; h: number; left: number; top: number; wide: number; high: number }

/** the widest open sea a thing finds room on, or null: nothing under it, clear of `keep`. `lean`: of two alike, the one nearer that corner */
function openSea(d: Float32Array, S: Sheet, on: On, u: number, half: [number, number], keep: readonly Box[], lean: 'left' | 'right'): Spot | null {
  const c = 6 * u, cols = Math.ceil(on.w / c), rows = Math.ceil(on.h / c), busy = new Uint8Array(cols * rows);
  for (let j = 0; j < rows; j += 1) for (let i = 0; i < cols; i += 1) {
    const px = (i + 0.5) * c, py = (j + 0.5) * c, fx = (px - on.left) / on.wide, fy = (py - on.top) / on.high;
    if (fx <= 0 || fy <= 0 || fx >= 1 || fy >= 1 || d[(Math.min(S.gh - 1, Math.floor((1 - fy) * S.gh)) * S.gw + Math.min(S.gw - 1, Math.floor(fx * S.gw))) * 4] > -0.012 || keep.some((b) => px > b.x0 && px < b.x1 && py > b.y0 && py < b.y1)) busy[j * cols + i] = 1;
  }
  const sum = new Int32Array((cols + 1) * (rows + 1));
  for (let j = 0; j < rows; j += 1) for (let i = 0, run = 0; i < cols; i += 1) { run += busy[j * cols + i]; sum[(j + 1) * (cols + 1) + i + 1] = sum[j * (cols + 1) + i + 1] + run; }
  const a = Math.ceil(half[0] / c), b = Math.ceil(half[1] / c), far = apart(busy, cols, rows); let best = -Infinity, at: Spot | null = null;
  for (let j = b; j < rows - b; j += 1) for (let i = a; i < cols - a; i += 1) {
    if (sum[(j + b) * (cols + 1) + i + a] - sum[(j - b) * (cols + 1) + i + a] - sum[(j + b) * (cols + 1) + i - a] + sum[(j - b) * (cols + 1) + i - a]) continue;
    const px = (i + 0.5) * c, py = (j + 0.5) * c, score = Math.min(far[j * cols + i] * c, 190 * u) - ((lean === 'left' ? px : on.w - px) + py) * 0.03; if (score > best) { best = score; at = { x: px, y: py }; }
  }
  return at;
}

const tidy = (wish: Whole) => ({ places: (wish.places ?? []).map((p) => ({ x: p.x, y: p.y, name: p.name.trim() })), labels: (wish.labels ?? []).map((l) => ({ x: l.x, y: l.y, text: l.text.trim() })).filter((l) => l.text) });
/** the same letters on a wide map and on a tall one: as large as on a map as wide as her words */
const unit = (w: number, h: number): number => Math.min(6.5 * DPI, Math.max(w, h)) / 1200;

async function inInk(wish: Whole, map: Drawn): Promise<PageMapPicture | null> {
  const S = map.sheet, w = Math.max(300, Math.round(wish.inches * DPI)), u = unit(w, (w * S.h) / S.w) * (wish.near ?? 1), cut = Math.round(15 * u), e = Math.round(ARBOR_MARGIN * u), wide = w + 2 * cut - 2 * e, high = Math.round((wide * S.h) / S.w), W = wide + 2 * e, H = high + 2 * e;
  // the look draws a line of its own round the land: that strip goes under the border, and the land stays in its true measure
  const hem = Math.ceil((0.022 * wide) / S.w), lw = wide + 2 * hem, lh = high + 2 * hem, lx = e - hem, ly = e - hem;
  const k = lw / (S.w * 1000), win = { w: W, h: H, k, x0: S.x0 * 1000 - lx / k, y0: -(S.y0 + S.h - 1) * 1000 - ly / k }, on: On = { w: W, h: H, left: lx, top: ly, wide: lw, high: lh };
  // where a place of hers lies in the picture, said in the plan's measure
  const there = (p: { x: number; y: number }): { x: number; y: number } => ({ x: p.x, y: ((ly + ((S.y0 + S.h - 1 + p.y * 1.6) / S.h) * lh) / k + win.y0) / 1600 });
  const size = 22 * u, nameFont = `600 ${size}px ${FACE}`, labelFont = `italic 500 ${size}px ${FACE}`, { places, labels } = tidy(wish), title = titleWords(wish.title ?? '', W, u), caps = title.shown.toLocaleUpperCase();
  const drawing = inkStrokes(wish.whole.strokes.filter((s) => !s.line)), [land] = await Promise.all([atlasPicture({ look: 'ink', night: false, view: '2d', land: { d: map.land, lines: map.lines, sheet: S }, things: [], seed: 21 }, true, { wide: lw / 1.5, times: 1.5 }),
    document.fonts.load(nameFont, `${places.map((p) => p.name).join('')}${caps}a`), document.fonts.load(labelFont, `${labels.map((l) => l.text).join('')}a`), brushesFor(drawing)]);
  if (!land) return null;
  const [canvas, ctx] = sheet(W, H), [, meter] = sheet(1, 1), long = (text: string, font: string): number => { if (!text) return 0; meter.font = font; return meter.measureText(text).width; };
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, H); ctx.imageSmoothingQuality = 'high'; ctx.save(); ctx.beginPath(); ctx.rect(e, e, wide, high); ctx.clip(); ctx.drawImage(land, lx, ly, lw, lh); ctx.restore();
  // the wash comes out and the ink stays: what is light turns to paper, what is dark to the one ink
  const px = ctx.getImageData(e, e, wide, high), a = px.data;
  for (let i = 0; i < a.length; i += 4) { const t = Math.min(1, Math.max(0, (a[i] * 0.299 + a[i + 1] * 0.587 + a[i + 2] * 0.114 - 45) / 130)); a[i] = 27 + 228 * t; a[i + 1] = 30 + 225 * t; a[i + 2] = 33 + 222 * t; }
  ctx.putImageData(px, e, e);
  layDrawing(ctx, drawing, win);
  const ask: PageAsk = { u, places: places.map((p) => ({ ...there(p), w: long(p.name, nameFont) })), labels: labels.map((l) => ({ ...there(l), w: long(l.text, labelFont) })), title: title.half, ink: drawing.filter((s) => !s.eraser).flatMap((s) => s.points.filter((_, i) => i % 6 === 0).map((p) => ({ x: p.x, y: p.y }))) };
  // the words first: a rose and a title take what sea is left
  const said = planWords(ask, win, []), rr = Math.min(ROSE_R * 0.76 * u, high * 0.17), rose = openSea(map.land, S, on, u, [rr * 1.2, rr * 1.6], titleKeeps(ask, win, said.taken), 'right'), taken = rose ? [...said.taken, roseBox(rose, rr)] : said.taken;
  if (rose) layOps(ctx, roseOps(rose.x, rose.y, rr, u));
  for (const d of said.dots) layRing(ctx, d, u);
  said.names.forEach((at, i) => { if (at) layWords(ctx, places[i].name, at, nameFont, u); });
  said.labels.forEach((at, i) => layWords(ctx, labels[i].text, at, labelFont, u));
  const spot = title.half ? openSea(map.land, S, on, u, [title.half + 18 * u, 52 * u], titleKeeps(ask, win, taken), 'left') : null;
  if (spot) layTitle(ctx, spot, title, caps, u);
  layOps(ctx, borderOps(W, H, u, W / 1600));
  return cutAndTurn(canvas, cut, W - 2 * cut, H - 2 * cut, wish.turned);
}

async function inColor(wish: Whole, map: Drawn): Promise<PageMapPicture | null> {
  const S = map.sheet, look = atlasLook(wish.look!) ?? 'ink', w = Math.max(300, Math.round(wish.inches * DPI)), near = wish.near ?? 1, u = unit(w, (w * S.h) / S.w) * near, points = Math.max(300, (wish.inches * 126) / near), at: { land?: [number, number, number, number] } = {};
  const made = await atlasPicture({ look, night: false, view: '2d', land: { d: map.land, lines: map.lines, sheet: S }, things: map.things, seed: 21 }, false, { wide: points, times: w / points, least: 15, at });   // (126 points to an inch: the names as large as in ink)
  if (!made) return null;
  const v = (u * made.width) / w, title = titleWords(wish.title ?? '', made.width, v), caps = title.shown.toLocaleUpperCase(), ctx = made.getContext('2d')!;
  if (title.half && at.land) {
    await document.fonts.load(`600 ${title.size}px ${FACE}`, `${caps}a`);
    const [x0, y0, x1, y1] = at.land, on: On = { w: made.width, h: made.height, left: x0, top: y0, wide: x1 - x0, high: y1 - y0 }, px = (x: number, y: number): Spot => ({ x: x0 + ((x - S.x0) / S.w) * on.wide, y: y1 - ((y - S.y0) / S.h) * on.high });
    const keep = map.things.map((t): Box => { const q = px(t.x, t.y), says = t.is === 'place' || t.is === 'card' ? t.name : t.is === 'name' ? t.text : '', half = Math.max(20 * v, says.length * 7 * v); return { x0: q.x - half, x1: q.x + half, y0: q.y - 30 * v, y1: q.y + 40 * v }; });
    const edge = 34 * v, spot = openSea(map.land, S, { ...on, left: on.left + edge, top: on.top + edge, wide: on.wide - 2 * edge, high: on.high - 2 * edge }, v, [title.half + 18 * v, 46 * v], keep, 'left');
    if (spot) layTitle(ctx, spot, title, caps, v, inksOf(look));
  }
  return cutAndTurn(made, 0, made.width, made.height, wish.turned);
}
/** a look's own paper and ink, as its sheet has them (atlas.css) */
function inksOf(look: string): { ink: string; paper: string; curl?: string } {
  const e = document.createElement('div'); e.className = 'wz-atlas'; e.dataset.look = look; e.style.display = 'none'; document.body.append(e);
  const cs = getComputedStyle(e), ink = cs.getPropertyValue('--ink').trim(), paper = cs.getPropertyValue('--paper').trim(); e.remove();
  return ink && paper ? { ink, paper, ...(look === 'arbor' || look === 'flux' ? { curl: look === 'flux' ? ink : paper } : {}) } : PAGE_INKS;
}

export async function pageWhole(wish: Whole): Promise<PageMapPicture | null> {
  if (!atlasOn()) return null;
  try {
    const map = readAtlas(wish.whole);
    return map?.land ? await (wish.look ? inColor : inInk)(wish, map as Drawn) : null;
  } catch (e) { console.warn('her whole map on her Page', e); return null; }
}
