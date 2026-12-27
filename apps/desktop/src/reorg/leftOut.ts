// NO FILE WITHOUT HER WORDS (EXPORT, L130; Fable, Dec 27, 4:49 am): before a file leaves, by any way out, what it says is held against What Goes Out: a ticked Section with words that gave none of them to it is
// named in Before You Export, and nothing is written until she presses again. PURE (what a file says, and her words, in; her Sections out); read with the Export window alone.
import type { PdfRun } from '../store/pdfWriter';

/** A ticked Section with words: its name as the window lists it, its words as they are read. */
export interface Held { id: string; name: string; text: string }
/** What one way out is about to write, as its writer made it: a Word file's or an e-book's bytes, a web page, plain words, or laid sheets. */
export type Leaving = { word: Uint8Array } | { book: Uint8Array } | { page: string } | { words: string } | { sheets: readonly { runs: readonly PdfRun[] }[] };
/** May it leave? (No: nothing is written, and whoever asked says why.) */
export type Leaves = (file: Leaving) => boolean;

/** The ticked Sections with words of her own (one that builds itself says other Sections' words). */
export const heldOf = (parts: readonly { id: string; heading: string; words: number; txt: string; builds?: unknown; contents?: boolean; toc?: unknown }[], untitled: string): Held[] =>
  parts.filter((p) => p.words > 0 && !p.builds && !p.contents && !p.toc).map((p) => ({ id: p.id, name: p.heading || untitled, text: p.txt }));

// (a number alone is left out of both sides: a list's numbers and a note's are each file's own business)
const tokens = (s: string): string[] => (s.normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).filter((w) => !/^\d+$/.test(w));
// what a file may draw for itself at a line's start (a letter or Roman numeral of a list, a box to tick), and a note's mark
const DRAWN = /^\s*(?:(?:[-*+•]\s*)?\[[ xX]?\]|(?:[a-z]|[ivxlcdm]{1,7})[.)](?=\s))\s*/i, NOTE = /\u0001[^\u0002]*\u0002/g;

/** A Section is known by any four of her words in a row, or by a whole line of fewer (run together, so how a file breaks her lines and runs does not matter). */
function known(text: string): string[] {
  const out: string[] = [];
  for (const line of text.replace(NOTE, ' ').split('\n')) {
    const w = tokens(line.replace(DRAWN, ''));
    if (!w.length) continue;
    if (w.length <= 4) out.push(w.join(''));
    else for (let i = 0; i + 4 <= w.length; i += 1) out.push(w.slice(i, i + 4).join(''));
  }
  const telling = out.filter((k) => k.length > 2);   // (a lone "I" or "1" is found anywhere)
  return telling.length ? telling : out;
}

const ENTITY: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const plain = (s: string): string => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
  if (e[0] !== '#') return ENTITY[e.toLowerCase()] ?? m;
  const n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : Number(e.slice(1));
  return n <= 0x10ffff ? String.fromCodePoint(n) : m;
});
const marked = (s: string): string => plain(s.replace(/<(head|style|script)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]*>/g, ' '));

/** The parts of one of our zips whose names `want` names, as text (ours are stored, never squeezed: store/zipStore.ts). */
function unzipped(b: Uint8Array, want: RegExp): string[] {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength), dec = new TextDecoder(), out: string[] = [];
  for (let at = 0; at + 30 <= b.length && v.getUint32(at, true) === 0x04034b50;) {
    const size = v.getUint32(at + 18, true), n = v.getUint16(at + 26, true), from = at + 30 + n + v.getUint16(at + 28, true);
    if (want.test(dec.decode(b.subarray(at + 30, at + 30 + n)))) out.push(dec.decode(b.subarray(from, from + size)));
    at = from + size;
  }
  return out;
}

/** What a file says: her words as it holds them. */
export function textOf(f: Leaving): string {
  if ('words' in f) return f.words;
  if ('page' in f) return marked(f.page);
  if ('sheets' in f) return f.sheets.map((s) => s.runs.map((r) => r.text).join(' ')).join(' ');
  // Word: the words of its runs (a hidden name it carries to come back with is not one of them), with its notes, its header and footer
  if ('word' in f) return unzipped(f.word, /^word\/(document|footnotes|endnotes|header\d*|footer\d*)\.xml$/)
    .map((x) => plain(Array.from(x.replace(/<w:r><w:rPr><w:vanish\/>[\s\S]*?<\/w:r>/g, '').matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g), (m) => m[1]).join(''))).join(' ');
  // the e-book: its Sections' own pages (its list of contents names them and holds none of their words)
  return unzipped(f.book, /^EPUB\/(?!nav\.)[^/]+\.xhtml$/).map(marked).join(' ');
}

/** The Sections of `held` that gave the file none of their words. */
export function leftOut(held: readonly Held[], file: Leaving): Held[] {
  if (!held.length) return [];
  const all = tokens(textOf(file)).join('');
  return held.filter((h) => { const k = known(h.text); return k.length > 0 && !k.some((x) => all.includes(x)); });
}
