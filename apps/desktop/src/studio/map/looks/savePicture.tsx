// SAVE AS PICTURE (MAPS; Fable, Dec 24, 2:41 am: yes to the five lines: 10 inches at 300 dots, the look in force, 2D or 3D, as the map stands; her drawing and the scale; the signs and the names; no Card, no
// handle; the Map's own name and the day). Nothing here is loaded until she presses it. A look's land is drawn by the map's own worker, off her thread; the rest is laid over it by the code the screen uses, on a
// sheet as wide as the map's own units, so the picture is the same from any screen, and no Board need be on it (Export may ask). Nothing is written and nothing is sent.
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import type { Box, Stroke } from '../../../types';
import PlaceSign from '../../../components/board/PlaceSign';
import { NorthMark } from '../../../reorg/backMenu/StudioFeedback';
import { liveBoxes } from '../../../store/boxTombstones';
import { triggerDownload } from '../../../store/download';
import { brushesFor, darkSheetInk, inkColor, renderStroke } from '../../../store/ink';
import { planPlaces, signBox, signScale } from '../../../store/placeSigns';
import type { ThemeId } from '../../../store/theme';
import { read } from '../../land/land';
import { busied } from '../worlds/busy';
import { standingOn } from '../follow/standing';
import { stepAside } from '../follow/stepAside';
import { sceneKind } from '../../../store/sceneKind';
import { ArborFrame } from '../arbor/Frame';
import { drawLand } from '../draw';
import { paint } from '../paint';
import { printedOn } from './cardSheet';
import { painter } from './door';
import { coloursFor } from './MapPicture';
import { drawsNorth, lookInForce, pictured, type LookName } from './names';
import { atDpi, pictureName } from './pictureFile';

const WIDE = 3000, HIGH = 1875, DPI = 300;   // ten inches by six and a quarter
/** the sheet her ink and the frame are laid on: the map's own units */
const SHEET = 1600;

/** what the picture is made of besides the land, as the Board has it now */
export interface Made { name: string; boxes: readonly Box[]; strokes: readonly Stroke[]; /** where the new map (studio/atlas) lies over the Board: it makes the picture itself */ atlas?: (bare?: boolean) => Promise<HTMLCanvasElement | null> }
export interface Wanted extends Made { held: string; cover?: string; view?: '3d'; look?: string; theme: ThemeId }

const sized = (wide = WIDE, high = HIGH): HTMLCanvasElement => { const c = document.createElement('canvas'); c.width = wide; c.height = high; return c; };
/** the paper the map lies on: the first ground behind it that is not clear */
function paper(from: Element | null): string {
  for (let el = from; el; el = el.parentElement) { const c = getComputedStyle(el).backgroundColor; if (c && c !== 'transparent' && !/, 0\)$/.test(c)) return c; }
  return '#fff';
}
/** a sheet of the Board's own kind, off the screen, so that the page's rules dress it as they dress hers: its paper, its night, its faces */
function sheetOff(wide: number): { wrap: HTMLElement; sheet: HTMLElement } {
  const wrap = document.createElement('div'), sheet = document.createElement('div');
  wrap.className = 'board-canvas-wrap';
  sheet.className = 'board-canvas';
  wrap.setAttribute('aria-hidden', 'true');
  wrap.style.cssText = 'position:fixed;left:-20000px;top:0;overflow:visible;border:0;pointer-events:none';
  sheet.style.cssText = `position:relative;width:${wide}px;height:${wide / 1.6}px;overflow:visible;border:0`;
  wrap.appendChild(sheet);
  document.body.appendChild(wrap);
  return { wrap, sheet };
}

async function landOn(to: CanvasRenderingContext2D, w: Wanted, look: LookName, night: boolean, wide = WIDE, high = HIGH): Promise<boolean> {
  const land = read(w.held);
  if (!land) return false;
  const drawn = sized(wide, high), on = drawn.getContext('2d')!;
  if (!pictured(look, w.view)) {
    on.scale(wide / SHEET, wide / SHEET);
    paint(on, drawLand(land, SHEET, SHEET / 1.6, { night, ...(w.cover === undefined ? {} : { cover: w.cover }) }));
  } else {
    // a painter of its own, so that the pictures kept for the screen are not pushed out by this large one
    const by = painter(undefined, new Map(), 1);
    const picture = await by.paint({ held: w.held, cover: w.cover, look, view: w.view, night, colours: coloursFor(look), w: wide, h: high });
    by.end();
    if (!picture) return false;
    on.putImageData(picture.image, 0, 0);
    if (look === 'machina') { on.scale(wide / SHEET, wide / SHEET); printedOn(on, SHEET, SHEET / 1.6, night); }
  }
  to.drawImage(drawn, 0, 0);
  return true;
}

/** the land alone, as the look in force draws it, on the paper the map lies on: the 3D file's one picture (save3d.ts) */
export async function landPicture(w: Wanted, wide: number, high: number): Promise<HTMLCanvasElement | null> {
  if (w.atlas) {
    const land = await w.atlas(true);
    if (!land) return null;
    const out = sized(wide, high);
    out.getContext('2d')!.drawImage(land, 0, 0, wide, high);
    return out;
  }
  const look = lookInForce(w.look, w.theme), stage = sheetOff(SHEET);
  try {
    // the page's own rules dress this sheet as they dress hers, so its paper and its night are read, never guessed
    if (pictured(look, w.view)) { const c = document.createElement('canvas'); c.dataset.mapLook = look; c.dataset.view = w.view ?? '2d'; c.style.display = 'none'; stage.sheet.appendChild(c); }
    const ink = document.createElement('div');
    ink.className = 'wz-board-ink-sheet';
    stage.sheet.appendChild(ink);
    const under = paper(stage.sheet), night = !!darkSheetInk(ink), out = sized(wide, high), to = out.getContext('2d')!;
    to.fillStyle = under;
    to.fillRect(0, 0, wide, high);
    return (await landOn(to, w, look, night, wide, high)) ? out : null;
  } finally { stage.wrap.remove(); }
}

// ---- the drawn pieces: an SVG from the screen's own components, painted with the colours it has in the page ----
const LEANT = ['defs', 'clipPath', 'mask', 'filter', 'linearGradient', 'radialGradient', 'pattern', 'symbol'];
const PAINTS = ['fill', 'fill-opacity', 'fill-rule', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-linecap', 'stroke-linejoin', 'stroke-miterlimit', 'stroke-dasharray', 'stroke-dashoffset', 'opacity', 'color', 'paint-order', 'vector-effect', 'display', 'visibility', 'stop-color', 'stop-opacity'];

/** lay one SVG of the stage on the picture, `s` picture dots to a page pixel. Each of its top pieces goes by itself, so that one that darkens what is under it still does. Its words are lettered after */
async function laySvg(to: CanvasRenderingContext2D, svg: SVGSVGElement, stage: DOMRect, s: number): Promise<void> {
  const r = svg.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const vb = svg.viewBox.baseVal, view = vb && vb.width > 0 ? { x: vb.x, y: vb.y, w: vb.width, h: vb.height } : { x: 0, y: 0, w: r.width, h: r.height };
  const held = svg.getBBox(), x0 = Math.min(view.x, held.x - 4), y0 = Math.min(view.y, held.y - 4), x1 = Math.max(view.x + view.w, held.x + held.width + 4), y1 = Math.max(view.y + view.h, held.y + held.height + 4);
  const k = Math.min(r.width / view.w, r.height / view.h), left = r.left - stage.left + (r.width - view.w * k) / 2 + (x0 - view.x) * k, top = r.top - stage.top + (r.height - view.h * k) / 2 + (y0 - view.y) * k;
  const wide = (x1 - x0) * k * s, high = (y1 - y0) * k * s;
  const clone = svg.cloneNode(true) as SVGSVGElement, was = [svg, ...svg.querySelectorAll<SVGElement>('*')], now = [clone, ...clone.querySelectorAll<SVGElement>('*')];
  // a paint taken from the SVG's own shelf stays as it is written: the computed form of it may name the page
  was.forEach((el, i) => { const cs = getComputedStyle(el); for (const p of PAINTS) { const v = cs.getPropertyValue(p); if (!v.startsWith('url(')) now[i].style.setProperty(p, v); } });
  const all = [...svg.children].map((el, i) => ({ piece: clone.children[i] as SVGElement, blend: getComputedStyle(el).mixBlendMode }));
  clone.querySelectorAll('text').forEach((t) => t.remove());
  // what a piece may lean on goes with every piece
  const leant = all.filter((p) => LEANT.includes(p.piece.tagName)).map((p) => p.piece);
  for (const [name, value] of [['width', `${wide}`], ['height', `${high}`], ['viewBox', `${x0} ${y0} ${x1 - x0} ${y1 - y0}`], ['preserveAspectRatio', 'none']]) clone.setAttribute(name, value);
  clone.removeAttribute('style');
  // a halo the page sets round the whole drawing (CSS), at the picture's size
  const halo = getComputedStyle(svg).filter;
  for (const { piece, blend } of all) {
    if (piece.tagName === 'text' || LEANT.includes(piece.tagName)) continue;
    clone.replaceChildren(...leant, piece);
    const img = new Image();
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(clone))}`;
    await img.decode();
    to.globalCompositeOperation = (blend && blend !== 'normal' ? blend : 'source-over') as GlobalCompositeOperation;
    to.filter = halo && halo !== 'none' ? halo.replace(/(-?[\d.]+)px/g, (_, n: string) => `${Number(n) * s}px`) : 'none';
    to.drawImage(img, left * s, top * s, wide, high);
    to.filter = 'none';
    to.globalCompositeOperation = 'source-over';
  }
  // an SVG's words (Arbor's title): lettered here, where the page's own faces can be used
  for (const el of svg.querySelectorAll('text')) {
    const m = el.getCTM(), cs = getComputedStyle(el), says = [...el.childNodes].map((n) => n.nodeValue ?? '').join('');
    if (!m || !says) continue;
    to.save();
    to.setTransform(s * m.a, s * m.b, s * m.c, s * m.d, s * (m.e + r.left - stage.left), s * (m.f + r.top - stage.top));
    to.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    to.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
    to.textAlign = cs.textAnchor === 'middle' ? 'center' : cs.textAnchor === 'end' ? 'right' : 'left';
    to.fillStyle = cs.fill;
    to.fillText(cs.textTransform === 'uppercase' ? says.toUpperCase() : says, el.x.baseVal.length ? el.x.baseVal[0].value : 0, el.y.baseVal.length ? el.y.baseVal[0].value : 0);
    to.restore();
  }
}

const fontOf = (cs: CSSStyleDeclaration): string => `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;

/** letter a name of the stage where it stands, with what the screen has round it: a halo, or a slip of paper and its shadow */
async function letter(to: CanvasRenderingContext2D, at: Element, says: string, stage: DOMRect, s: number): Promise<void> {
  const cs = getComputedStyle(at), r = at.getBoundingClientRect(), size = parseFloat(cs.fontSize);
  const text = cs.textTransform === 'uppercase' ? says.toUpperCase() : says;
  await document.fonts?.load(fontOf(cs), text).catch(() => undefined);
  to.save();
  to.setTransform(s, 0, 0, s, 0, 0);
  if (cs.backgroundColor !== 'transparent' && !/, 0\)$/.test(cs.backgroundColor)) {
    const cast = /(rgba?\([^)]*\))\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+([\d.]+)px/.exec(cs.boxShadow);
    if (cast) { to.shadowColor = cast[1]; to.shadowOffsetX = Number(cast[2]) * s; to.shadowOffsetY = Number(cast[3]) * s; to.shadowBlur = Number(cast[4]) * s; }
    to.fillStyle = cs.backgroundColor;
    to.fillRect(r.left - stage.left, r.top - stage.top, r.width, r.height);
    to.shadowColor = 'transparent';
  }
  to.font = fontOf(cs);
  to.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
  const m = to.measureText(text), pad = parseFloat(cs.paddingLeft) || 0;
  const x = r.left - stage.left + pad, y = r.top - stage.top + (r.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent;
  const round = /(rgba?\([^)]*\)|color\([^)]*\))/.exec(cs.textShadow)?.[1];
  if (round) { to.strokeStyle = round; to.lineWidth = size * 0.22; to.lineJoin = 'round'; to.strokeText(text, x, y); }
  to.fillStyle = cs.color;
  to.fillText(text, x, y);
  to.restore();
}

/** the looks whose standing picture gives her line a hair of its own paper, as map-looks.css does on the screen */
const HAIR: Partial<Record<LookName, string>> = { chart: '#F6F4EA', arbor: '#EADCBB' };

/** her drawing, on a layer of its own so that the rubber rubs only her ink */
function inkOn(to: CanvasRenderingContext2D, w: Wanted, look: LookName, colour: string, dark: string | null): void {
  const layer = sized(), pen = layer.getContext('2d')!;
  if (w.view === '3d') layer.dataset.view = '3d';   // a look's hand that keeps to flat ground learns that this one is standing
  pen.scale(WIDE / SHEET, WIDE / SHEET);
  for (const stroke of w.strokes) renderStroke(pen, stroke, SHEET, colour, undefined, dark, look);
  const hair = w.view === '3d' ? HAIR[look] : undefined, d = +((1.3 * WIDE) / SHEET).toFixed(2);   // four slanted shadows one upon another: no gap between her line and the hair
  to.save();
  if (hair) to.filter = `drop-shadow(${d}px ${d}px 0 ${hair}) drop-shadow(-${d}px -${d}px 0 ${hair}) drop-shadow(${d}px -${d}px 0 ${hair}) drop-shadow(-${d}px ${d}px 0 ${hair})`;
  to.drawImage(layer, 0, 0);
  to.restore();
}

/** the Map as a PNG in her downloads; false where it could not be made */
export async function savePicture(w: Wanted): Promise<boolean> {
  if (w.atlas) {
    const out = await w.atlas(), blob = out && await new Promise<Blob | null>((done) => out.toBlob(done, 'image/png'));
    return !!blob && triggerDownload(pictureName(w.name, new Date()), atDpi(new Uint8Array(await blob.arrayBuffer()), DPI), 'image/png');
  }
  if (sceneKind(w.held)) w = { ...w, view: undefined };   // a star chart or a town is flat, whatever view its record keeps
  await brushesFor(w.strokes);
  const look = lookInForce(w.look, w.theme), px = SHEET * signScale(), at = WIDE / px;
  const boxes = liveBoxes(w.boxes as Box[]), places = planPlaces(boxes, px, 1, look), shown = boxes.filter((b) => places.has(b.id));
  const stage = sheetOff(px), frame = sheetOff(SHEET);
  const signs = createRoot(stage.sheet, { identifierPrefix: 'picture-signs-' }), framed = createRoot(frame.sheet, { identifierPrefix: 'picture-frame-' });
  try {
    // the Board's north mark, where it shows one, and her places as the Board renders them, their names where the plan puts them on a sheet this wide
    const road = standingOn(w.held)?.draw(px);   // a person's road, only while it stands on the Map
    flushSync(() => signs.render(<>
      {pictured(look, w.view) ? <canvas data-map-look={look} data-view={w.view ?? '2d'} style={{ display: 'none' }} /> : null}
      {road?.under}
      {drawsNorth(look, !!sceneKind(w.held)) ? null : <NorthMark boxes={boxes} pageWidthPx={px} />}
      <div className="wz-board-ink-sheet" />
      {shown.map((b) => (
        <div key={b.id} className="board-box wz-place" data-place={b.id} data-kind={b.kind} data-sign={places.get(b.id)!.sign.kind} data-selected="false"
          style={{ position: 'absolute', ...signBox(places.get(b.id)!.sign, b, px, 1) }}><PlaceSign place={places.get(b.id)!} zoom={1} look={look} view={w.view} /></div>
      ))}
      {road?.over}
    </>));
    if (road) stepAside(stage.sheet);   // and, as on the screen, a name steps aside where a ring stands
    // all that is read from the page is read now: the room may be turned while the land is painted
    const under = paper(stage.sheet), dark = darkSheetInk(stage.sheet.querySelector('.wz-board-ink-sheet') ?? stage.sheet), colour = inkColor();   // as her ink's own layer has it
    const land = busied(read(w.held));   // a scene says where its drawing is, for Arbor's rose and title
    if (!land) return false;
    const out = sized(), to = out.getContext('2d')!;
    to.fillStyle = under;
    to.fillRect(0, 0, WIDE, HIGH);
    if (!(await landOn(to, w, look, !!dark))) return false;
    if (look === 'arbor') {
      // her title keeps clear of her Cards as it does on the screen, though no Card is drawn
      const clear = boxes.filter((b) => b.kind === 'text' || b.kind === 'page-pin').map((b) => ({ x0: b.x * SHEET, y0: b.y * SHEET, x1: (b.x + b.w) * SHEET, y1: (b.y + b.h) * SHEET }));
      flushSync(() => framed.render(<ArborFrame land={land} width={SHEET} height={SHEET / 1.6} name={w.name} view={w.view} keep={clear} />));
    }
    await document.fonts?.ready;
    const behind = frame.sheet.getBoundingClientRect(), from = stage.sheet.getBoundingClientRect();
    for (const svg of frame.sheet.querySelectorAll('svg')) await laySvg(to, svg, behind, WIDE / SHEET);
    for (const svg of stage.sheet.querySelectorAll('svg')) await laySvg(to, svg, from, at);
    for (const n of stage.sheet.querySelectorAll('.wz-studio-north > span')) await letter(to, n, n.firstChild?.nodeValue ?? '', from, at);
    for (const el of stage.sheet.querySelectorAll<HTMLElement>('.wz-place')) {
      const says = places.get(el.dataset.place!)!.sign.name;
      for (const span of el.querySelectorAll('.wz-place-name, .wz-place-words')) await letter(to, span, says, from, at);
    }
    inkOn(to, w, look, colour, dark);
    const blob = await new Promise<Blob | null>((done) => out.toBlob(done, 'image/png'));
    if (!blob) return false;
    return triggerDownload(pictureName(w.name, new Date()), atDpi(new Uint8Array(await blob.arrayBuffer()), DPI), 'image/png');
  } catch (e) {
    console.warn('Save as Picture', e);
    return false;
  } finally {
    signs.unmount();
    framed.unmount();
    stage.wrap.remove();
    frame.wrap.remove();
  }
}
