// THE NEW MAP AS A PICTURE (MAPS; Fable, Dec 30: "Save as Picture" goes on working over it). A second copy of the map is drawn off the screen, ten inches by six and a quarter at 300 dots, so that hers never
// moves: the land and what is built on it from the graphics chip, then her places, names, boxes and handwriting laid over, letter by letter where the screen put each one. Nothing is written and nothing is sent.
import { AtlasStage, type Shown } from './stage';
import type { Road } from './road';
import { ONE } from './measure';
import { DEFS } from './defs';
import './atlas.css';

/** how large it is drawn: its width in points, and the dots to each. One plot is 1200 by 750 points, so 3000 by 1875 dots; a larger map is as wide, and as high as it is. On a Page the map is drawn on fewer points, so that its names can be read in print */
export interface Drawn { wide: number; times: number; /** no name smaller than this many points, and none over another: a picture seen at its own size, on her Page or her phone. One that finds no room is left out */ least?: number; /** told where the land's edges lie in the picture, in its dots: left, top, right, bottom */ at?: { land?: [number, number, number, number] } }
const PAINTS = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray', 'opacity', 'paint-order', 'display', 'visibility'];
const NS = 'http://www.w3.org/2000/svg';

type Rect = [number, number, number, number];   // left, top, right, bottom
/** where each name stands so that none lies over another or over a place: under its place, above it, or at its side. Her letterings stand where she put them; the largest places are served first. Null: no room, left out. `small`: the places whose houses are too small to see from here; a ring marks each */
function roomFor(over: SVGSVGElement, WIDE: number, HIGH: number): { moved: Map<SVGTextElement, [number, number] | null>; small: { x: number; y: number; of: SVGTextElement }[] } {
  const small: { x: number; y: number; of: SVGTextElement }[] = [];
  const out = new Map<SVGTextElement, [number, number] | null>(), o = over.getBoundingClientRect(), at = (e: Element): Rect => { const r = e.getBoundingClientRect(); return [r.left - o.left, r.top - o.top, r.right - o.left, r.bottom - o.top]; };
  const meets = (a: Rect, b: Rect): boolean => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1], taken: Rect[] = [], names: { text: SVGTextElement; mark: Rect; rank: number }[] = [], marks: Rect[] = [];
  for (const text of over.querySelectorAll<SVGTextElement>('text.atlas-word')) {
    const g = text.closest<SVGElement>('g[data-id]');
    if (!g || !text.getNumberOfChars()) continue;
    if (text.classList.contains('of-place')) { let mark = at(g.firstElementChild!); const x = (mark[0] + mark[2]) / 2, y = (mark[1] + mark[3]) / 2; if (mark[2] - mark[0] < 15) { small.push({ x, y, of: text }); mark = [x - 5, y - 5, x + 5, y + 5]; } marks.push(mark); names.push({ text, mark, rank: ['size-metropolis', 'size-city', 'size-town', 'size-village'].findIndex((c) => text.classList.contains(c)) }); }
    else { const m = text.getCTM(); for (let i = 0; m && i < text.getNumberOfChars(); i += 1) { const e = text.getExtentOfChar(i), c = [[e.x, e.y], [e.x + e.width, e.y], [e.x, e.y + e.height], [e.x + e.width, e.y + e.height]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]), xs = c.map((p) => p[0]), ys = c.map((p) => p[1]); taken.push([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]); } }
  }
  names.sort((a, b) => (a.rank < 0 ? 9 : a.rank) - (b.rank < 0 ? 9 : b.rank));
  for (const { text, mark } of names) {
    const r = at(text), w = r[2] - r[0], tall = r[3] - r[1], mid = (mark[1] + mark[3]) / 2 - tall / 2 - r[1];
    const ways = ([[0, 0], [0, mark[1] - r[3]], [mark[2] + 3 - r[0], mid], [mark[0] - 3 - r[2], mid]] as [number, number][]).map(([dx, dy]): [number, number] => [dx + Math.max(0, 5 - r[0] - dx) - Math.max(0, r[0] + dx + w - WIDE + 5), dy]);
    const fits = (over2: Rect[]) => ways.find(([dx, dy]) => { const q: Rect = [r[0] + dx, r[1] + dy, r[2] + dx, r[3] + dy]; return q[1] > 2 && q[3] < HIGH - 2 && !over2.some((b) => meets(q, b)); });
    const way = fits([...taken, ...marks.filter((m) => m !== mark)]) ?? fits(taken) ?? null;
    out.set(text, way); if (way) taken.push([r[0] + way[0], r[1] + way[1], r[2] + way[0], r[3] + way[1]]);
  }
  return { moved: out, small };
}

/** what stands on the land, drawn: each shape as an SVG picture of its own, painted with the colours it has in the page, then each name's letters */
async function lay(to: CanvasRenderingContext2D, over: SVGSVGElement, WIDE: number, HIGH: number, TIMES: number, apart: boolean): Promise<void> {
  const clone = over.cloneNode(true) as SVGSVGElement, was = [...over.querySelectorAll<SVGElement>('*')], now = [...clone.querySelectorAll<SVGElement>('*')];
  was.forEach((el, i) => {
    const cs = getComputedStyle(el);
    for (const p of PAINTS) { const v = cs.getPropertyValue(p); if (v && !v.startsWith('url(')) now[i].style.setProperty(p, v); }
  });
  // a gradient's stops take their colours from the page, which a picture of its own cannot read
  const shelf = over.closest('.wz-atlas')!.querySelector('.wz-atlas-defs defs')!.cloneNode(true) as SVGElement, theirs = [...over.closest('.wz-atlas')!.querySelectorAll('.wz-atlas-defs stop')];
  shelf.querySelectorAll('stop').forEach((s, i) => s.setAttribute('stop-color', getComputedStyle(theirs[i]).stopColor));
  clone.prepend(shelf);
  clone.querySelectorAll('text, .atlas-ring').forEach((t) => t.remove());
  clone.setAttribute('xmlns', NS); clone.setAttribute('width', String(WIDE * TIMES)); clone.setAttribute('height', String(HIGH * TIMES)); clone.setAttribute('viewBox', `0 0 ${WIDE} ${HIGH}`);
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(clone))}`;
  await img.decode();
  to.drawImage(img, 0, 0);
  const { moved, small } = apart ? roomFor(over, WIDE, HIGH) : { moved: null, small: [] };
  for (const { x, y, of } of small) { const cs = getComputedStyle(of); to.beginPath(); to.arc(x * TIMES, y * TIMES, 3.3 * TIMES, 0, Math.PI * 2); to.fillStyle = cs.stroke !== 'none' ? cs.stroke : '#FFFFFF'; to.fill(); to.lineWidth = 1.5 * TIMES; to.strokeStyle = cs.fill; to.stroke(); }
  for (const text of over.querySelectorAll<SVGTextElement>('text')) {
    const m = text.getCTM(), cs = getComputedStyle(text), g = text.closest<SVGElement>('g[data-id]'), by = moved ? moved.get(text) ?? [0, 0] : [0, 0];
    if (!m || cs.display === 'none' || !by) continue;
    to.save();
    to.globalAlpha = Number(g?.style.opacity || 1);
    to.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    to.textBaseline = 'alphabetic';
    const says = text.textContent ?? '', halo = cs.stroke !== 'none' ? cs.stroke : null;
    // letter by letter, so that a name on a bend, or one spaced out, stands as it does on the screen
    for (let i = 0; i < text.getNumberOfChars(); i += 1) {
      const at = text.getStartPositionOfChar(i);
      to.setTransform(TIMES * m.a, TIMES * m.b, TIMES * m.c, TIMES * m.d, TIMES * (m.e + by[0]), TIMES * (m.f + by[1]));
      to.translate(at.x, at.y); to.rotate((text.getRotationOfChar(i) * Math.PI) / 180);
      if (halo) { to.strokeStyle = halo; to.lineWidth = parseFloat(cs.strokeWidth); to.lineJoin = 'round'; to.strokeText(says[i] ?? '', 0, 0); }
      to.fillStyle = cs.fill; to.fillText(says[i] ?? '', 0, 0);
    }
    to.restore();
  }
}

/** `bare`: the land alone, flat and cut to its own edges, for the 3D file's skin */
export async function atlasPicture(shown: Omit<Shown, 'pad' | 'may' | 'hand'> & { /** a person's road, where one stands on the map */ road?: Road | null }, bare = false, size?: Drawn): Promise<HTMLCanvasElement | null> {
  if (bare) shown = { ...shown, view: '2d', things: [] };
  const S = shown.land?.sheet ?? ONE, WIDE = size?.wide ?? (S.cols > 1 ? 1600 : 1200), HIGH = Math.round((WIDE / S.w) * S.h), TIMES = (size?.times ?? 2.5) * (((window as unknown as { wrizoAtlasSize?: { ratio?: number } }).wrizoAtlasSize?.ratio) ?? 1);   // (the checks draw it small, as they do the map)
  const host = document.createElement('div'), canvas = document.createElement('canvas'), over = document.createElementNS(NS, 'svg') as SVGSVGElement;
  host.className = 'wz-atlas'; host.dataset.look = shown.look; host.dataset.night = String(shown.night); host.setAttribute('aria-hidden', 'true');
  host.style.cssText = `position:fixed;left:-20000px;top:0;right:auto;bottom:auto;width:${WIDE}px;height:${HIGH}px;pointer-events:none`;
  const defs = document.createElementNS(NS, 'svg');
  defs.setAttribute('class', 'wz-atlas-defs'); defs.setAttribute('width', '0'); defs.setAttribute('height', '0'); defs.innerHTML = `<defs>${DEFS}</defs>`;
  over.classList.add('wz-atlas-over');
  host.append(defs, canvas, over);
  document.body.appendChild(host);
  let stage: AtlasStage | null = null;
  try {
    await document.fonts?.ready;
    await new Promise<void>((stood, failed) => {
      const late = window.setTimeout(() => failed(new Error('the picture never stood')), 30000);
      stage = new AtlasStage(host, canvas, over, { act: () => {}, word: () => {}, open: () => {}, choose: () => {}, stands: () => { window.clearTimeout(late); stood(); } },
        { ...shown, pad: { l: 0, r: 0, t: 0, b: 0 }, may: false, hand: { tool: 'hand', size: .1, around: false, take: 'woods', sign: 'village' } }, { ...(window as unknown as { wrizoAtlasSize?: object }).wrizoAtlasSize, ratio: TIMES, fixed: true, least: size?.least });
    });
    const s = stage as unknown as AtlasStage, out = document.createElement('canvas');
    out.width = WIDE * TIMES; out.height = HIGH * TIMES;
    const to = out.getContext('2d')!;
    if (bare) s.whole(0);
    s.view.draw(0);   // drawn and taken in one breath: the chip keeps no picture past it
    to.drawImage(canvas, 0, 0, out.width, out.height);
    if (bare) {
      const [x0, y0] = s.screen(S.x0, S.y0 + S.h, 0), [x1, y1] = s.screen(S.x0 + S.w, S.y0, 0), land = document.createElement('canvas');
      land.width = Math.round((x1 - x0) * TIMES); land.height = Math.round((y1 - y0) * TIMES);
      land.getContext('2d')!.drawImage(out, x0 * TIMES, y0 * TIMES, (x1 - x0) * TIMES, (y1 - y0) * TIMES, 0, 0, land.width, land.height);
      return land;
    }
    if (size?.at) { const [x0, y0] = s.screen(S.x0, S.y0 + S.h, 0), [x1, y1] = s.screen(S.x0 + S.w, S.y0, 0); size.at.land = [x0 * TIMES, y0 * TIMES, x1 * TIMES, y1 * TIMES]; }
    if (shown.road && !size) s.setRoad({ ...shown.road, drawing: null });
    await lay(to, over, WIDE, HIGH, TIMES, !!size?.least);
    return out;
  } catch (e) {
    console.warn('Save as Picture', e);
    return null;
  } finally {
    (stage as AtlasStage | null)?.end();
    host.remove();
  }
}
