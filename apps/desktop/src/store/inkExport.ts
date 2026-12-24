// VISUAL 2.7 - EXPORT, the parts with no screen (Fable, Dec 3, 4:22 am, from ink-tab-plan: "this sheet or the selection as a picture (PNG) or PDF. Three papers: as shown · on white · no background").
// Pure, like ink.ts: what goes out, how big the picture is, what it is called, and the PDF written by hand around it (no package). Nothing here is stored.
import { strokeBox, strokeWidth } from './ink';
import type { Stroke } from '../types';

export type ExportPaper = 'shown' | 'white' | 'clear';
export type ExportKind = 'png' | 'pdf' | 'svg';

/** The air around her drawing, in sheet px. */
export const EXPORT_PAD = 16;
export interface ExportBox { x0: number; y0: number; w: number; h: number }

/** The box that goes out, in sheet px: her ink with its own width and a margin. An erase takes ink away, so it never grows the box. Null when there is no ink. */
export function exportBox(strokes: Stroke[], sheetW: number): ExportBox | null {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const s of strokes) {
    if (s.eraser) continue;
    const b = strokeBox(s);
    if (!b) continue;
    const half = strokeWidth(s) * 0.8;   // a pressed line paints up to 1.6 x its width; a marker's square end reaches 0.71 x
    x0 = Math.min(x0, b.x0 * sheetW - half); y0 = Math.min(y0, b.y0 * sheetW - half);
    x1 = Math.max(x1, b.x1 * sheetW + half); y1 = Math.max(y1, b.y1 * sheetW + half);
  }
  if (x0 > x1) return null;
  const left = Math.floor(x0 - EXPORT_PAD), top = Math.floor(y0 - EXPORT_PAD);
  return { x0: left, y0: top, w: Math.ceil(x1 + EXPORT_PAD) - left, h: Math.ceil(y1 + EXPORT_PAD) - top };
}

/** What goes out: the strokes she has taken with Select, or all of them. */
export function exportPick(strokes: Stroke[], taken: number[]): Stroke[] {
  if (!taken.length) return strokes;
  return [...taken].sort((a, b) => a - b).map((i) => strokes[i]).filter(Boolean);
}

const SCALE = 2, SIDE_MAX = 4096, AREA_MAX = 16_000_000;
/** Twice her size, so it stands up to a closer look; smaller only where a canvas would be refused. */
export function exportScale(w: number, h: number): number {
  return Math.min(SCALE, SIDE_MAX / Math.max(w, h, 1), Math.sqrt(AREA_MAX / Math.max(w * h, 1)));
}

export function exportName(kind: ExportKind, now: Date): string {
  const two = (n: number) => String(n).padStart(2, '0');
  return `drawing-${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}.${kind}`;
}

/** One page holding one picture. `rgb` and `alpha` come already deflated (the PDF's FlateDecode); `ptW` x `ptH` is the page in points. A null `alpha` is a solid picture. */
export function pdfOfImage(img: { w: number; h: number; rgb: Uint8Array; alpha: Uint8Array | null }, ptW: number, ptH: number): Uint8Array<ArrayBuffer> {
  const enc = new TextEncoder();
  const parts: Uint8Array[] = [];
  const offsets: number[] = [];
  let length = 0;
  const put = (piece: string | Uint8Array) => { const bytes = typeof piece === 'string' ? enc.encode(piece) : piece; parts.push(bytes); length += bytes.length; };
  const num = (n: number) => String(Math.round(n * 100) / 100);
  const object = (body: string, stream?: Uint8Array) => {
    offsets.push(length);
    put(`${offsets.length} 0 obj\n`);
    if (stream) { put(`<< ${body} /Length ${stream.length} >>\nstream\n`); put(stream); put('\nendstream\n'); } else put(`<< ${body} >>\n`);
    put('endobj\n');
  };
  const picture = `/Type /XObject /Subtype /Image /Width ${img.w} /Height ${img.h} /BitsPerComponent 8 /Filter /FlateDecode`;
  put('%PDF-1.4\n');
  put(new Uint8Array([37, 226, 227, 207, 211, 10]));   // a line of high bytes: this file is not text
  object('/Type /Catalog /Pages 2 0 R');
  object('/Type /Pages /Kids [3 0 R] /Count 1');
  object(`/Type /Page /Parent 2 0 R /MediaBox [0 0 ${num(ptW)} ${num(ptH)}] /Resources << /XObject << /I 4 0 R >> >> /Contents 5 0 R`);
  object(`${picture} /ColorSpace /DeviceRGB${img.alpha ? ' /SMask 6 0 R' : ''}`, img.rgb);
  object('', enc.encode(`q ${num(ptW)} 0 0 ${num(ptH)} 0 0 cm /I Do Q`));
  if (img.alpha) object(`${picture} /ColorSpace /DeviceGray`, img.alpha);
  const table = length;
  put(`xref\n0 ${offsets.length + 1}\n0000000000 65535 f \n`);
  for (const at of offsets) put(`${String(at).padStart(10, '0')} 00000 n \n`);
  put(`trailer\n<< /Size ${offsets.length + 1} /Root 1 0 R >>\nstartxref\n${table}\n%%EOF\n`);
  const out = new Uint8Array(length);
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
}
