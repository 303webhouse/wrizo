// NOTES ON A PAGE AS THE WORD FILE SETS THEM (Publish as the file is; Fable, Dec 23, 11:19 pm): her note lines leave the running lines; a footnote takes room at the foot of the page that cites it, in Word's note
// size, under its rule; the endnotes follow the last words. The count of Revise and of Publish both read this, so a page ends where the file ends it. Read from her words alone, on a second reading nothing is saved.
import { readNotes } from '../reorg/footnotes';
import { reorgFor } from '../reorg/flag';
import { getTheme } from './theme';
import { citesAreNotes, citesOut } from './citePrinter';
import type { LineUnit, RunPart } from './pageBreaks';
import { PT_PX, dressKey, dressOf, type Dress, type Laid } from './pageMeasure';
import { inline, type PageSetup } from './proseDoc';

export interface PageNote { label: string; end: boolean; text: string; /** the line that cites it first, and where in the line; -1: cited nowhere (the file sets it as a paragraph) */ line: number; col: number; h: number }
export interface SectionNotes { /** her words' lines, the note lines left out */ lines: number; /** in the order they are cited */ notes: PageNote[] }

const FINE = 8;            // measured large and read back divided, as the copy is (store/pageMeasure.ts)
const NOTE_PT = 10;        // Word's note size (store/proseDocx.ts noteStyles)
const RULE_PT = 12;        // the rule's own paragraph, at the page's size
const KEEP = 400;
const kept = new Map<string, number>();

const noteDress = (setup: PageSetup, face: string, points: number): Dress => dressOf({ ...setup, lineSpacing: 1 }, face, points);
/** The room the rule above a page's footnotes takes. */
export const noteRule = (setup: PageSetup, face: string): number => { const d = noteDress(setup, face, RULE_PT); return d.sizePx * d.lineHeight; };

function heightOf(text: string, dress: Dress): number {
  const key = `${dressKey(dress)}|${text}`;
  let h = kept.get(key);
  if (h !== undefined) return h;
  const d = document.createElement('div');
  d.style.cssText = `position:fixed;left:-30000px;top:0;visibility:hidden;pointer-events:none;white-space:pre-wrap;overflow-wrap:break-word;width:${dress.widthPx * FINE}px;font-size:${dress.sizePx * FINE}px;line-height:${dress.lineHeight};font-kerning:none;font-variant-ligatures:none`;
  d.style.fontFamily = dress.family;
  if (dress.indentPx) d.style.textIndent = `${dress.indentPx * FINE}px`;
  d.setAttribute('aria-hidden', 'true');
  d.textContent = `00 ${text}`;   // the note's number and the space after it
  document.body.appendChild(d);
  h = d.getBoundingClientRect().height / FINE;
  d.remove();
  kept.set(key, h);
  if (kept.size > KEEP) kept.delete(kept.keys().next().value!);
  return h;
}

/** A Section's notes and the lines that cite them, or null where its words carry none. */
export function sectionNotes(pageId: string, text: string, setup: PageSetup, face: string, /** a paper guide begins each note half an inch in */ paper = false): SectionNotes | null {
  if (!text.includes('[^') && !text.includes('[@')) return null;
  if (!reorgFor(getTheme())) return null;   // the files keep her note lines as words there, so the count does too
  const out = citesAreNotes(pageId) ? citesOut(text, pageId) : text;
  const { body, notes } = readNotes(out);
  if (!notes.length) return null;
  const lines = body.split('\n');
  const dress = { ...noteDress(setup, face, NOTE_PT), ...(paper ? { indentPx: 36 * PT_PX } : {}) };
  const at = new Map<string, { line: number; col: number }>();
  lines.forEach((l, line) => { for (const m of l.matchAll(/(?<!\\)\[\^([\w-]+)\]/g)) if (!at.has(m[1]!)) at.set(m[1]!, { line, col: m.index! }); });
  const list = notes.map((n) => ({ label: n.label, end: n.endnote, text: n.text, ...(at.get(n.label) ?? { line: -1, col: 0 }), h: heightOf(inline(n.text, {}, new Map()).map((s) => s.text).join(''), dress) }));   // the words as the file sets them
  list.sort((a, b) => (a.line < 0 ? Infinity : a.line) - (b.line < 0 ? Infinity : b.line) || a.col - b.col);
  return { lines: lines.length, notes: list };
}

/** The laid Section with her note lines out of the running lines and each footnote's room on the screen line that cites it. */
export function withNotes(laid: Laid, notes: SectionNotes | null): Laid {
  if (!notes) return laid;
  const lines = laid.lines.slice(), units: LineUnit[] = laid.units.slice();
  for (let i = notes.lines; i < lines.length; i += 1) lines[i] = '';
  for (const n of notes.notes) {
    const u = units[n.line];
    if (n.end || n.line < 0 || !u) continue;
    const room = u.notes ? u.notes.slice() : Array<number>(Math.max(1, u.n)).fill(0);
    let k = 0;
    while (k + 1 < u.starts.length && u.starts[k + 1]! <= n.col) k += 1;
    room[k] = (room[k] ?? 0) + n.h;
    units[n.line] = { ...u, notes: room };
  }
  return { ...laid, lines, units };
}

/** What follows the last words: the endnotes, and a note cited nowhere (the file sets it as a paragraph of its own), each a line of its own at offset `base`. */
export function endUnits(all: ReadonlyArray<SectionNotes | null>, base: number): LineUnit[] {
  const trail = all.flatMap((s) => (s ? s.notes.filter((n) => n.end || n.line < 0) : []));
  return trail.map((n) => ({ h: n.h, n: 1, starts: [0], base }));
}

/** `ends` after the last Section's words (`parts[last]`): on their page, or on a page of their own where that Section has its pages to itself (her list of sources). */
export function addEnds(parts: RunPart[], last: number, ends: LineUnit[], alone: boolean): void {
  if (!ends.length) return;
  if (alone) parts.push({ units: ends, H: parts[last]!.H, newPage: true });
  else parts[last] = { ...parts[last]!, units: [...parts[last]!.units, ...ends] };
}
