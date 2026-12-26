// SCRIPT #16: a small PDF writer for monospaced text, and nothing else a PDF can do (D7 added a run's size and faces, and level lines): US Letter pages, 12pt, every character 600 units
// (7.2pt) wide, runs of text placed at points, and the fonts embedded whole. Text is written as glyph numbers, and each font carries the
// map back to characters (ToUnicode), so the words can be selected, searched and read aloud. Pure but for the one inflate in readWoff.

import type { Stock } from './proseDoc';

/** One run of text: `x`, `y` are its baseline start in points from the page's bottom left. `size` is its point size (12 when absent; a character is 0.6 of it wide); `fonts` are the fonts it may be drawn from,
 *  by their place in the list (a bold run names the bold faces), every font when absent. */
export interface PdfRun { x: number; y: number; text: string; size?: number; fonts?: readonly number[]; /** the face the window draws it in, where it is one of hers */ family?: string }
/** A thin level line (an underline, a strike), from `x1` to `x2` at `y`. */
export interface PdfRule { x1: number; x2: number; y: number }
/** A JPEG set on a page: its lower left corner and size in points, and its own size in pixels. */
export interface PdfImage { x: number; y: number; w: number; h: number; jpeg: Uint8Array; pw: number; ph: number; /** her drawing: laid over what is under it, its white letting through */ over?: true }

export interface PdfFont {
  /** the TrueType file as it is embedded */
  sfnt: Uint8Array;
  /** code point to glyph number */
  glyphs: Map<number, number>;
  /** FontBBox, ascent, descent and cap height, in thousandths of the size */
  bbox: number[];
  ascent: number;
  descent: number;
  capHeight: number;
  /** the room a line keeps between its descent and the next line's ascent */
  gap?: number;
  /** a face whose letters are not one width (the manuscript's Times): its name, and each glyph's advance in thousandths of the size */
  name?: string;
  advance?: Map<number, number>;
}

export const CHAR_PT = 7.2;

/** How wide these characters are at `size` points: a fixed-pitch face counts them; a face with advances is measured, each from the first of `fonts` that draws it. */
export function measureText(all: readonly PdfFont[], text: string, size: number, fonts: readonly number[] = [0, 1]): number {
  let units = 0;
  for (const c of text) {
    const code = c.codePointAt(0)!;
    const font = fonts.map((i) => all[i]).find((f) => f?.glyphs.has(code));
    units += font?.advance?.get(font.glyphs.get(code)!) ?? 600;
  }
  return (units * size) / 1000;
}

const u16 = (b: Uint8Array, at: number): number => (b[at] << 8) | b[at + 1];
const s16 = (b: Uint8Array, at: number): number => (u16(b, at) << 16) >> 16;
const u32 = (b: Uint8Array, at: number): number => u16(b, at) * 0x10000 + u16(b, at + 2);
const ascii = (s: string): Uint8Array => Uint8Array.from(s, (c) => c.charCodeAt(0));
const hex4 = (n: number): string => n.toString(16).toUpperCase().padStart(4, '0');

function join(parts: Uint8Array[]): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
}

// a WOFF 1 file is a TrueType file with each table zlib-compressed
async function inflate(bytes: Uint8Array<ArrayBuffer>): Promise<Uint8Array> {
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

// the character map: the Windows Unicode table (platform 3, encoding 1, format 4)
function readCmap(cmap: Uint8Array): Map<number, number> {
  const glyphs = new Map<number, number>();
  for (let i = 0; i < u16(cmap, 2); i++) {
    const record = 4 + i * 8;
    const at = u32(cmap, record + 4);
    if (u16(cmap, record) !== 3 || u16(cmap, record + 2) !== 1 || u16(cmap, at) !== 4) continue;
    const segments = u16(cmap, at + 6) / 2;
    const ends = at + 14, starts = ends + segments * 2 + 2, deltas = starts + segments * 2, offsets = deltas + segments * 2;
    for (let s = 0; s < segments; s++) {
      const end = u16(cmap, ends + s * 2), start = u16(cmap, starts + s * 2), delta = u16(cmap, deltas + s * 2), offset = u16(cmap, offsets + s * 2);
      for (let c = start; c <= end && c < 0xffff; c++) {
        const raw = offset === 0 ? c : u16(cmap, offsets + s * 2 + offset + (c - start) * 2);
        const glyph = offset !== 0 && raw === 0 ? 0 : (raw + delta) & 0xffff;
        if (glyph) glyphs.set(c, glyph);
      }
    }
  }
  return glyphs;
}

/** Unpack a WOFF 1 font file into what the writer needs. `face` names a font whose letters differ in width: its advances are read too. */
export async function readWoff(woff: Uint8Array, face?: string): Promise<PdfFont> {
  const count = u16(woff, 12);
  const tables: Array<{ tag: Uint8Array; sum: Uint8Array; data: Uint8Array }> = [];
  for (let i = 0; i < count; i++) {
    const entry = 44 + i * 20;
    const at = u32(woff, entry + 4), packed = u32(woff, entry + 8), size = u32(woff, entry + 12);
    const raw = woff.slice(at, at + packed);
    tables.push({ tag: woff.slice(entry, entry + 4), sum: woff.slice(entry + 16, entry + 20), data: packed < size ? await inflate(raw) : raw });
  }
  // rebuild the TrueType file: header, table directory, then the tables on 4-byte boundaries
  const head = new DataView(new ArrayBuffer(12 + count * 16));
  const log = Math.floor(Math.log2(count));
  head.setUint32(0, u32(woff, 4));
  head.setUint16(4, count);
  head.setUint16(6, (1 << log) * 16);
  head.setUint16(8, log);
  head.setUint16(10, count * 16 - (1 << log) * 16);
  const headBytes = new Uint8Array(head.buffer);
  const body: Uint8Array[] = [];
  let at = headBytes.length;
  tables.forEach((t, i) => {
    const entry = 12 + i * 16;
    headBytes.set(t.tag, entry);
    headBytes.set(t.sum, entry + 4);
    head.setUint32(entry + 8, at);
    head.setUint32(entry + 12, t.data.length);
    const padded = new Uint8Array(Math.ceil(t.data.length / 4) * 4);
    padded.set(t.data);
    body.push(padded);
    at += padded.length;
  });
  const table = (name: string): Uint8Array => tables.find((t) => String.fromCharCode(...t.tag) === name)!.data;
  const em = u16(table('head'), 18);
  const scale = (n: number) => Math.round((n * 1000) / em);
  const glyphs = readCmap(table('cmap'));
  let widths: { name: string; advance: Map<number, number> } | undefined;
  if (face) {
    const hmtx = table('hmtx'), many = u16(table('hhea'), 34);
    widths = { name: face, advance: new Map([...glyphs.values()].map((g) => [g, scale(u16(hmtx, Math.min(g, many - 1) * 4))])) };
  }
  return {
    ...widths,
    sfnt: join([headBytes, ...body]),
    glyphs,
    bbox: [36, 38, 40, 42].map((o) => scale(s16(table('head'), o))),
    ascent: scale(s16(table('hhea'), 4)),
    descent: scale(s16(table('hhea'), 6)),
    gap: scale(s16(table('hhea'), 8)),
    capHeight: scale(s16(table('OS/2'), 88)),
  };
}

/** The characters of these texts that no font can draw, each once, in the order met. */
export function missingGlyphs(fonts: PdfFont[], texts: string[]): string[] {
  const missing = new Set<string>();
  for (const text of texts) {
    for (const c of text) if (!fonts.some((f) => f.glyphs.has(c.codePointAt(0)!))) missing.add(c);
  }
  return [...missing];
}

/** A PDF page's paper, in points (L123): US Letter, or A4 or a printed book's size where the Export window says so. */
export const sheetOf = (stock?: Stock): { w: number; h: number } => (stock === 'a4' ? { w: 595.28, h: 841.89 } : stock === '5x8' ? { w: 360, h: 576 } : stock === '55x85' ? { w: 396, h: 612 } : stock === '6x9' ? { w: 432, h: 648 } : { w: 612, h: 792 });

/** The file. Every character must be in one of the fonts (see missingGlyphs). */
export function writePdf(pages: PdfRun[][], fonts: PdfFont[], rules: PdfRule[][] = [], images: PdfImage[][] = [], /** every page's paper, in points */ box: { w: number; h: number } = sheetOf()): Uint8Array<ArrayBuffer> {
  const objects: Uint8Array[] = [];          // object n is objects[n - 1]
  const reserve = (): number => objects.push(new Uint8Array(0));
  const set = (n: number, body: string) => { objects[n - 1] = ascii(body); };
  const add = (body: string): number => { const n = reserve(); set(n, body); return n; };
  const addStream = (data: Uint8Array, extra = ''): number => {
    const n = reserve();
    objects[n - 1] = join([ascii(`<< /Length ${data.length}${extra} >>\nstream\n`), data, ascii('\nendstream')]);
    return n;
  };

  const catalog = reserve(), tree = reserve();
  const used = fonts.map(() => new Map<number, number>());   // per font: glyph number to code point

  const placed: string[] = [];   // each page's own images, by name; a page with none says nothing of them
  const mult = images.some((p) => p?.some((i) => i.over)) ? add('<< /Type /ExtGState /BM /Multiply >>') : 0;
  const contents = pages.map((runs, page) => {
    let ops = '';
    placed[page] = (images[page] ?? []).map((im, k) => {
      const at = addStream(im.jpeg, ` /Type /XObject /Subtype /Image /Width ${im.pw} /Height ${im.ph} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode`);
      ops += `q ${im.over ? '/Mult gs ' : ''}${im.w.toFixed(2)} 0 0 ${im.h.toFixed(2)} ${im.x.toFixed(2)} ${im.y.toFixed(2)} cm /Im${k + 1} Do Q\n`;
      return `/Im${k + 1} ${at} 0 R`;
    }).join(' ');
    for (const run of runs) {
      const chars = [...run.text];
      const size = run.size ?? 12;
      const step = (CHAR_PT * size) / 12;
      const allowed = run.fonts ?? fonts.map((_, i) => i);
      let from = 0;
      while (from < chars.length) {
        // one operator for each stretch of characters that one font draws
        const pick = (c: string) => allowed.find((i) => fonts[i].glyphs.has(c.codePointAt(0)!)) ?? -1;
        const font = pick(chars[from]);
        let hex = '', to = from;
        for (; to < chars.length && pick(chars[to]) === font; to++) {
          const code = chars[to].codePointAt(0)!;
          const glyph = fonts[font].glyphs.get(code)!;
          if (!used[font].has(glyph)) used[font].set(glyph, code);
          hex += hex4(glyph);
        }
        const at = fonts[font].advance ? measureText(fonts, chars.slice(0, from).join(''), size, allowed) : from * step;
        ops += `BT /F${font + 1} ${size} Tf ${(run.x + at).toFixed(2)} ${run.y.toFixed(2)} Td <${hex}> Tj ET\n`;
        from = to;
      }
    }
    for (const r of rules[page] ?? []) ops += `0.6 w ${r.x1.toFixed(2)} ${r.y.toFixed(2)} m ${r.x2.toFixed(2)} ${r.y.toFixed(2)} l S\n`;
    return addStream(ascii(ops));
  });

  const resources = fonts.map((font, i) => {
    if (used[i].size === 0) return '';
    const tag = i < 26 ? `WRIZO${String.fromCharCode(65 + i)}` : `WRIZ${String.fromCharCode(65 + Math.floor(i / 26), 65 + (i % 26))}`;   // six letters, each font its own
    const name = `${tag}+${font.name ?? 'CourierPrime'}`;
    const file = addStream(font.sfnt, ` /Length1 ${font.sfnt.length}`);
    const descriptor = add(`<< /Type /FontDescriptor /FontName /${name} /Flags ${font.advance ? 34 : 33} /FontBBox [${font.bbox.join(' ')}] /ItalicAngle 0 /Ascent ${font.ascent} /Descent ${font.descent} /CapHeight ${font.capHeight} /StemV 80 /FontFile2 ${file} 0 R >>`);
    const cid = add(`<< /Type /Font /Subtype /CIDFontType2 /BaseFont /${name} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ${descriptor} 0 R ${font.advance ? `/DW 500 /W [${[...used[i].keys()].sort((a, b) => a - b).map((g) => `${g} [${font.advance!.get(g) ?? 500}]`).join(' ')}]` : '/DW 600'} /CIDToGIDMap /Identity >>`);
    const pairs = [...used[i]].map(([glyph, code]) => {
      const units = String.fromCodePoint(code);
      return `<${hex4(glyph)}> <${Array.from({ length: units.length }, (_, k) => hex4(units.charCodeAt(k))).join('')}>`;
    });
    const blocks: string[] = [];
    for (let k = 0; k < pairs.length; k += 100) {
      const block = pairs.slice(k, k + 100);
      blocks.push(`${block.length} beginbfchar\n${block.join('\n')}\nendbfchar`);
    }
    const map = addStream(ascii(`/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n${blocks.join('\n')}\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend`));
    const top = add(`<< /Type /Font /Subtype /Type0 /BaseFont /${name} /Encoding /Identity-H /DescendantFonts [${cid} 0 R] /ToUnicode ${map} 0 R >>`);
    return `/F${i + 1} ${top} 0 R`;
  }).filter(Boolean).join(' ');

  const kids = contents.map((c, page) => add(`<< /Type /Page /Parent ${tree} 0 R /MediaBox [0 0 ${box.w} ${box.h}] /Resources << /Font << ${resources} >>${placed[page] ? ` /XObject << ${placed[page]} >>` : ''}${images[page]?.some((i) => i.over) ? ` /ExtGState << /Mult ${mult} 0 R >>` : ''} >> /Contents ${c} 0 R >>`));
  set(catalog, `<< /Type /Catalog /Pages ${tree} 0 R >>`);
  set(tree, `<< /Type /Pages /Count ${kids.length} /Kids [${kids.map((k) => `${k} 0 R`).join(' ')}] >>`);

  // the header's second line is four high bytes, so tools treat the file as binary
  const parts: Uint8Array[] = [ascii('%PDF-1.7\n%'), new Uint8Array([0xe2, 0xe3, 0xcf, 0xd3, 0x0a])];
  let at = parts.reduce((n, p) => n + p.length, 0);
  const offsets = objects.map((body, i) => {
    const offset = at;
    const whole = join([ascii(`${i + 1} 0 obj\n`), body, ascii('\nendobj\n')]);
    parts.push(whole);
    at += whole.length;
    return offset;
  });
  const xref = offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('');
  parts.push(ascii(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${xref}trailer\n<< /Size ${objects.length + 1} /Root ${catalog} 0 R >>\nstartxref\n${at}\n%%EOF\n`));
  return join(parts);
}
