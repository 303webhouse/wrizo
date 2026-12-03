import { proseDoc, type Block, type DocxPart, type Seg } from './proseDoc';
import { CHAR_PT, missingGlyphs, writePdf, type PdfFont, type PdfRule, type PdfRun } from './pdfWriter';
import type { PubAttach, PubPlan } from '../reorg/publishingText';

// THE PROSE PDF (D7; Fable accepted Dec 2, 3:00 am: "one fixed manuscript face" for every theme). The face is Courier Prime, the screenplay PDF's own: a manuscript face, and fixed-pitch, so a line is a count
// of characters and nothing has to be measured. US Letter, one-inch margins (65 characters a line), single spaced with a blank line between paragraphs, the page number centred at the foot. What goes in, and in
// what order, is store/proseDoc.ts, the same as the Word file's. Pure: the fonts are handed in (reorg/publishing.ts loads them).

/** The fonts, in this order: regular, bold, italic, bold italic - each as its Latin file then its Latin Extended file. */
const faceOf = (s: Seg, bold: boolean): readonly number[] => { const k = (bold || s.bold ? 1 : 0) + (s.italic ? 2 : 0); return [k * 2, k * 2 + 1]; };

const LEFT = 72, RIGHT = 540, FIRST = 711, FOOT = 72, LEAD = 12, SMALL = 8;

// one printable stretch: its characters, look, and how far it sits off the baseline
interface Piece { text: string; size: number; dy: number; fonts: readonly number[]; underline: boolean; strike: boolean }
const wide = (p: Piece): number => ([...p.text].length * CHAR_PT * p.size) / 12;
interface Line { pieces: Piece[]; indent: number }

// what the page can carry: a control character is dropped, half a surrogate pair (a broken paste) prints as "?"
const clean = (s: string): string => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g, '').replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, '?');

/** One of her lines set into printed lines: words kept whole (a word of several looks stays one word), a longer-than-a-line word broken, a line's own breaks kept. */
function wrap(segs: Seg[], bold: boolean, first: number, indent: number, room: number): Line[] {
  const words: Array<{ space: Piece[]; word: Piece[] } | 'break'> = [];
  let space: Piece[] = [], word: Piece[] = [];
  const close = () => { if (word.length) { words.push({ space, word }); space = []; word = []; } };
  for (const s of segs) {
    const look = { size: s.sup || s.sub ? SMALL : 12, dy: s.sup ? 4 : s.sub ? -2 : 0, fonts: faceOf(s, bold), underline: !!s.underline, strike: !!s.strike };
    for (const bit of clean(s.text).replace(/\t/g, '     ').split(/(\n| +)/)) {
      if (!bit) continue;
      if (bit === '\n') { close(); space = []; words.push('break'); }
      else if (bit.startsWith(' ')) { close(); space.push({ ...look, text: bit }); }
      else word.push({ ...look, text: bit });
    }
  }
  close();
  const lines: Line[] = [];
  let line: Line = { pieces: [], indent: indent + first };
  let used = 0;
  const free = () => room - (line.indent - indent) - used;
  const next = () => { lines.push(line); line = { pieces: [], indent }; used = 0; };
  for (const w of words) {
    if (w === 'break') { next(); continue; }
    const gap = w.space.reduce((n, p) => n + wide(p), 0), size = w.word.reduce((n, p) => n + wide(p), 0);
    if (used > 0 && gap + size > free() + 0.01) next();
    // spaces at a line's own start are kept only on her first line (an indent she typed); a wrapped line starts at its word
    else if (w.space.length) { line.pieces.push(...w.space); used += gap; }
    for (const p of w.word) {
      let chars = [...p.text];
      while (chars.length) {
        const each = (CHAR_PT * p.size) / 12;
        let fit = Math.floor((free() + 0.01) / each);
        if (fit <= 0) { if (used > 0) { next(); continue; } fit = 1; }
        const take = chars.slice(0, fit);
        line.pieces.push({ ...p, text: take.join('') });
        used += take.length * each;
        chars = chars.slice(fit);
        if (chars.length) next();
      }
    }
  }
  lines.push(line);
  return lines;
}

interface Set { lines: Line[]; heading: boolean; tight: boolean; align?: 'center' | 'right'; mark?: { text: string; x: number }; left: number; room: number }
const BULLETS = ['•', 'o', '-'];

function setBlock(b: Block): Set {
  const left = LEFT + (b.block ?? 0) * 36 + (b.quote ? 36 : 0) + (b.bullet ? 36 : 0) + Math.round((b.depth ?? 0) * 3) * CHAR_PT;
  const right = RIGHT - (b.quote ? 36 : 0);
  const room = Math.max(CHAR_PT * 10, right - left);
  const first = (b.tabs ?? 0) * 36;
  const lines = b.lines.flatMap((segs, i) => wrap(segs, !!b.heading, i ? 0 : first, 0, room));
  return { lines, heading: !!b.heading, tight: !!(b.bullet || b.list), align: b.align, ...(b.bullet ? { mark: { text: BULLETS[b.bullet - 1], x: left - 21.6 } } : {}), left, room };
}

interface Page { runs: PdfRun[]; rules: PdfRule[] }

/** The blocks set on pages. A blank line stands between paragraphs (none between the rows of one list), and a heading never ends a page. */
function paginate(blocks: Block[]): Page[] {
  const pages: Page[] = [{ runs: [], rules: [] }];
  let y = FIRST;
  const page = () => pages[pages.length - 1];
  const turn = () => { pages.push({ runs: [], rules: [] }); y = FIRST; };
  let before: Set | null = null;
  const sets = blocks.map(setBlock);
  for (let i = 0; i < sets.length; i += 1) {
    const s = sets[i];
    if (before && !(before.tight && s.tight) && y < FIRST) y -= LEAD;
    if (s.heading) {
      // the heading, a blank line and the first line of what follows, or the next page
      const need = (s.lines.length + (i + 1 < sets.length ? 2 : 0)) * LEAD;
      if (y < FIRST && y - need + LEAD < FOOT) turn();
    }
    s.lines.forEach((line, k) => {
      if (y < FOOT) turn();
      const width = line.pieces.reduce((n, p) => n + wide(p), 0);
      let x = s.left + line.indent + (s.align === 'center' ? Math.max(0, (s.room - line.indent - width) / 2) : s.align === 'right' ? Math.max(0, s.room - line.indent - width) : 0);
      if (k === 0 && s.mark) page().runs.push({ x: s.mark.x, y, text: s.mark.text, fonts: [0, 1] });
      for (const p of line.pieces) {
        const w = wide(p);
        const runs = page().runs;
        const last = runs[runs.length - 1];
        if (last && last.y === y + p.dy && (last.size ?? 12) === p.size && last.fonts?.[0] === p.fonts[0] && Math.abs(last.x + ([...last.text].length * CHAR_PT * p.size) / 12 - x) < 0.01) last.text += p.text;
        else runs.push({ x, y: y + p.dy, text: p.text, fonts: p.fonts, ...(p.size !== 12 ? { size: p.size } : {}) });
        for (const [on, off] of [[p.underline, -2], [p.strike, 3.5]] as const) {
          if (!on) continue;
          const rule = page().rules.find((r) => r.y === y + off && Math.abs(r.x2 - x) < 0.01);
          if (rule) rule.x2 = x + w; else page().rules.push({ x1: x, x2: x + w, y: y + off });
        }
        x += w;
      }
      y -= LEAD;
    });
    before = s;
  }
  pages.forEach((p, i) => { const text = String(i + 1); p.runs.push({ x: 306 - (text.length * CHAR_PT) / 2, y: 36, text, fonts: [0, 1] }); });
  return pages;
}

export type ProsePdf = { bytes: Uint8Array<ArrayBuffer> } | { missing: string[] };

/** The PDF for the Sections chosen (`ids` null: every one). Nothing chosen: null. A character the face lacks: no file, and the characters (as the screenplay's PDF says). */
export function prosePdf(title: string | null, parts: readonly DocxPart[], ids: readonly string[] | null, fonts: PdfFont[], plan: PubPlan | null = null, attach: PubAttach | null = null): ProsePdf | null {
  const blocks = proseDoc(title, parts, ids, plan, attach);
  if (!blocks) return null;
  const pages = paginate(blocks);
  const missing = missingGlyphs(fonts.slice(0, 2), pages.flatMap((p) => p.runs.map((r) => r.text)));
  if (missing.length) return { missing };
  return { bytes: writePdf(pages.map((p) => p.runs), fonts, pages.map((p) => p.rules)) };
}
