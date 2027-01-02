// VISUAL 2.7 - EXPORT, the drawing made into a file (fetched when she first asks for one). It paints with the same renderStroke she sees, onto a canvas of its own, and hands the bytes to the app's one
// download door. Nothing is saved and nothing leaves her device.
import { brushesFor, darkSheetInk, inkColor, inkColorOf, inkedAs, renderStroke, setLetterLook } from '../../store/ink';
import { exportBox, exportName, exportPick, exportScale, pdfOfImage, type ExportKind, type ExportPaper } from '../../store/inkExport';
import { triggerDownload } from '../../store/download';
import { svgOfDrawing } from '../../store/inkSvg';
import { paintBox } from '../InkStratum';
import type { InkDrawing } from './inkTool';
import type { Stroke } from '../../types';

// the paper she sees behind the drawing: the sheet's own colour, or the first one under it that has one
function paperOf(sheet: HTMLElement): string {
  for (let e: HTMLElement | null = sheet; e; e = e.parentElement) {
    const c = getComputedStyle(e).backgroundColor;
    const parts = /rgba?\(([^)]+)\)/.exec(c)?.[1].split(/[ ,/]+/).filter(Boolean).map(Number);
    if (c && c !== 'transparent' && (!parts || parts.length < 4 || parts[3] > 0)) return c;
  }
  return '#ffffff';
}

const deflate = async (bytes: Uint8Array<ArrayBuffer>): Promise<Uint8Array> => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());

export async function exportDrawing(drawing: InkDrawing, paper: ExportPaper, kind: ExportKind): Promise<boolean> {
  const sheet = drawing.sheet();
  if (!sheet) return false;
  // on white or on nothing every ink is the one it is on paper, whatever room she is in (in Fugue by night the app's own ink is light: it went out light on white)
  const picked = exportPick(drawing.strokes(), drawing.selection()), strokes = paper === 'shown' ? picked : inkedAs(picked);
  await brushesFor(strokes);
  const sheetW = paintBox(sheet).width;
  // VISUAL 2.1: from an open Sheet with nothing selected, the whole sheet goes, as she sees it
  const whole = !drawing.selection().length && sheet.hasAttribute('data-ink-whole');
  const box = whole ? { x0: 0, y0: 0, w: sheetW, h: paintBox(sheet).height } : exportBox(strokes, sheetW);
  if (!box) return false;
  const name = exportName(kind, new Date());
  // VISUAL 8.4: SVG is written from the strokes themselves, with no canvas and no scale
  if (kind === 'svg') {
    const shown = paper === 'shown';
    const family = getComputedStyle(sheet).getPropertyValue('--ink-letter-face').trim();
    const ruler = document.createElement('canvas').getContext('2d');
    if (!ruler) return false;
    const ink = shown ? inkColor() : inkColorOf('walnut'), dim = shown ? darkSheetInk(sheet) : null;
    // a textured brush goes in as a picture of its own stroke, twice as fine as the sheet
    const picture = (stroke: Stroke): string | null => {
      const own = exportBox([stroke], sheetW);
      if (!own) return null;
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(own.w * 2));
      c.height = Math.max(1, Math.round(own.h * 2));
      const g = c.getContext('2d');
      if (!g) return null;
      g.setTransform(2, 0, 0, 2, -own.x0 * 2, -own.y0 * 2);
      renderStroke(g, stroke, sheetW, ink, undefined, dim);
      return `<image href="${c.toDataURL('image/png')}" x="${own.x0}" y="${own.y0}" width="${own.w}" height="${own.h}" preserveAspectRatio="none"/>`;
    };
    const svg = svgOfDrawing(strokes, sheetW, box, {
      picture,
      paper: paper === 'clear' ? null : shown ? paperOf(sheet) : '#ffffff', color: shown ? inkColor() : inkColorOf('walnut'), dark: shown ? darkSheetInk(sheet) : null,
      letter: { paper: shown ? paperOf(sheet) : '#ffffff', family: family || 'serif' }, measure: (text, font) => { ruler.font = font; return ruler.measureText(text).width; },
    });
    return triggerDownload(name, new TextEncoder().encode(svg), 'image/svg+xml');
  }
  const scale = exportScale(box.w, box.h);
  const w = Math.max(1, Math.round(box.w * scale)), h = Math.max(1, Math.round(box.h * scale));

  // the ink on a layer of its own: an erase takes ink away there and never cuts a hole in the paper laid under it
  const layer = document.createElement('canvas');
  layer.width = w; layer.height = h;
  const ink = layer.getContext('2d');
  if (!ink) return false;
  ink.setTransform(scale, 0, 0, scale, -box.x0 * scale, -box.y0 * scale);
  // as shown: the colours of this sheet. On white or on nothing: the default ink is her dark walnut, even if she drew on a dark sheet
  const shown = paper === 'shown';
  const color = shown ? inkColor() : inkColorOf('walnut');
  const dark = shown ? darkSheetInk(sheet) : null;
  setLetterLook(ink, { paper: shown ? paperOf(sheet) : '#ffffff', family: getComputedStyle(sheet).getPropertyValue('--ink-letter-face').trim() });   // VISUAL 2.3: this canvas stands nowhere
  for (const st of strokes) renderStroke(ink, st, sheetW, color, undefined, dark);

  const out = document.createElement('canvas');
  out.width = w; out.height = h;
  const ctx = out.getContext('2d');
  if (!ctx) return false;
  if (paper !== 'clear') { ctx.fillStyle = shown ? paperOf(sheet) : '#ffffff'; ctx.fillRect(0, 0, w, h); }
  ctx.drawImage(layer, 0, 0);

  if (kind === 'png') {
    const blob = await new Promise<Blob | null>((done) => out.toBlob(done, 'image/png'));
    return !!blob && triggerDownload(name, new Uint8Array(await blob.arrayBuffer()), 'image/png');
  }
  const data = ctx.getImageData(0, 0, w, h).data;
  const rgb = new Uint8Array(w * h * 3), alpha = paper === 'clear' ? new Uint8Array(w * h) : null;
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    rgb[p * 3] = data[i]; rgb[p * 3 + 1] = data[i + 1]; rgb[p * 3 + 2] = data[i + 2];
    if (alpha) alpha[p] = data[i + 3];
  }
  // the page is the drawing's own size: 96 sheet px to the inch, 72 points
  return triggerDownload(name, pdfOfImage({ w, h, rgb: await deflate(rgb), alpha: alpha ? await deflate(alpha) : null }, box.w * 0.75, box.h * 0.75), 'application/pdf');
}
