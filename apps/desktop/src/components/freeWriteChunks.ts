// FREE WRITE ON VERY LONG PAGES (MOBILE-B; Fable, Dec 24, 8:58 am). Free Write's host is a few `fo-run` spans and the `fo-word` she is on, so one inline flow holds the whole Page and every letter lays it out.
// Finished lines of hers go into chunks (`fo-chunk`, an inline-block as wide as the editor, styles/15-boards-connected.css), so a letter lays out only what follows the last one. Pure: html in, html out.
//   a chunk ends only at a newline of hers that is not struck, after a line with words; that newline stands between the chunk and what follows, so textContent, innerText and Copy are byte for byte as before
//   what follows the last chunk is at least a chunk, and stays as it was: the run and the word are the host's own children, so her caret, the word writer and the append path keep their elements
//   under two chunks' worth there is no chunk at all: today's html, byte for byte
//   the cut is worked out from the start of the Page, so words that are unchanged are cut the same way again
import { runElementHtml, type RunHtml } from './freeWriteHost';

/** About how many letters a chunk holds (her Free Write paragraphs are long, so by size and not by lines). */
export const CHUNK = 4000;

interface Piece { run: number; html: string }
/** One line of the Page: the pieces of the runs that make it. `lineEnd` is the run that holds its newline (-1: the line she is on). */
interface Line { pieces: Piece[]; lineEnd: number; letters: number }

const letters = (html: string): number => (html.indexOf('<') < 0 ? html.length : html.replace(/<[^>]*>/g, '').length);

function linesOf(runs: readonly RunHtml[]): Line[] {
  const lines: Line[] = [];
  let pieces: Piece[] = [], size = 0;
  runs.forEach((r, run) => {
    r.inner.split('\n').forEach((html, i) => {
      if (i > 0) { lines.push({ pieces, lineEnd: run, letters: size + 1 }); pieces = []; size = 0; }
      pieces.push({ run, html });
      size += letters(html);
    });
  });
  lines.push({ pieces, lineEnd: -1, letters: size });
  return lines;
}

/** Where the chunks end: the index of the line after each. */
function cuts(runs: readonly RunHtml[], lines: readonly Line[]): number[] {
  let left = lines.reduce((n, l) => n + l.letters, 0), size = 0;
  const out: number[] = [];
  for (let i = 0; i < lines.length - 1 && left >= 2 * CHUNK; i += 1) {
    const line = lines[i]!;
    size += line.letters;
    if (size < CHUNK || runs[line.lineEnd]!.struck || line.letters <= 1 || left - size < CHUNK) continue;
    out.push(i + 1);
    left -= size;
    size = 0;
  }
  return out;
}

/** Lines `from` to `to` (not including it) as run spans; the last line's newline is left out. */
function spans(runs: readonly RunHtml[], lines: readonly Line[], from: number, to: number): string {
  let out = '', run = -1, inner = '';
  const close = () => { if (run >= 0) out += runElementHtml({ struck: runs[run]!.struck, inner }); };
  for (let i = from; i < to; i += 1) {
    const line = lines[i]!;
    line.pieces.forEach((p, k) => {
      if (p.run !== run) { close(); run = p.run; inner = ''; }
      inner += p.html;
      if (k === line.pieces.length - 1 && i < to - 1) inner += '\n';
    });
  }
  close();
  return out;
}

/** The host's html for her runs (the word span apart): chunked where the Page is long, today's where it isn't. */
export function chunkedHtml(runs: readonly RunHtml[]): string {
  const lines = linesOf(runs), at = cuts(runs, lines);
  if (!at.length) return runs.map(runElementHtml).join('');
  let out = '', from = 0;
  for (const to of at) { out += `<span class="fo-chunk">${spans(runs, lines, from, to)}</span>\n`; from = to; }
  return out + spans(runs, lines, from, lines.length);
}

/** How many chunks her runs make. */
export const chunkCount = (runs: readonly RunHtml[]): number => cuts(runs, linesOf(runs)).length;

/** How many letters a node shows. */
function length(node: Node): number {
  if (node.nodeType === 3) return (node as Text).data.length;
  const walk = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
  let n = 0;
  for (let t = walk.nextNode(); t; t = walk.nextNode()) n += (t as Text).data.length;
  return n;
}

/** A wash painted over words that stand after the last chunk (a found word, a mark) lives on the very nodes a seal writes again. */
function washed(host: HTMLElement): boolean {
  if (host.querySelector(':scope > .fo-run .wz-mk')) return true;
  const lit = typeof CSS === 'undefined' ? undefined : (CSS as unknown as { highlights?: Map<string, Iterable<AbstractRange>> }).highlights;
  const after = (n: Node) => host.contains(n) && !(n instanceof Element ? n : n.parentElement)?.closest('.fo-chunk');
  let found = false;
  lit?.forEach((painted) => { for (const r of painted) if (after(r.startContainer) || after(r.endContainer)) found = true; });
  return found;
}

/** At her pause, never in a key: where her new lines have made another chunk, only what followed the last one is written again; the chunks already there, and the word she is on, stay the nodes they were.
 *  What stands after the last chunk is looked at first, and where it is under two chunks' worth the Page is not read at all; while a wash lies there, the chunk waits. */
export function sealChunks(host: HTMLElement, word: Element, runs: readonly RunHtml[]): boolean {
  const have = host.querySelectorAll(':scope > .fo-chunk');
  const from: ChildNode | null = have.length ? have[have.length - 1]!.nextSibling!.nextSibling : host.firstChild;
  let after = 0;
  for (let n = from; n && n !== word; n = n.nextSibling) after += length(n);
  if (after < 2 * CHUNK || washed(host)) return false;
  if (chunkCount(runs) <= have.length) return false;
  const made = document.createElement('div');
  made.innerHTML = chunkedHtml(runs);
  let first: ChildNode | null = made.firstChild;   // the first node that is new: after the chunks the host already holds, and their newlines
  for (let i = 0; i < have.length && first; i += 1) first = first.nextSibling?.nextSibling ?? null;
  let old: ChildNode | null = from;
  while (old && old !== word) { const next: ChildNode | null = old.nextSibling; old.remove(); old = next; }
  while (first) { const next: ChildNode | null = first.nextSibling; host.insertBefore(first, word); first = next; }
  return true;
}

/** The host's own children as her runs stand in it, a chunk opened out: what a reader of "the editor's own child" wants. */
export const hostRuns = (host: Element): Element[] => Array.from(host.children).flatMap((c) => (c.classList.contains('fo-chunk') ? Array.from(c.children) : [c]));
