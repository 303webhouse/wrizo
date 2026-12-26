import { listNumbers, readEscapes, readLead, readMarks, closeMark, breakMark, isBreakLine, type MarkRun } from '../store/markRuns';

// THE PAGE'S WORDS AS WEB MARKUP, FOR A FILE AND THE CLIPBOARD (Fable, Nov 20, 1:27 pm: "Export > Web (HTML)" and "Copy as Formatted"). Pure: no store, no React.
// The app's own on-screen markup (store/draftDecoration.ts) is built to be painted by the app's stylesheet (its marks are hidden by a class, its bold is a class), so it means nothing outside the
// app. This turns the page's conventions into plain semantic HTML that reads the same anywhere: the SAME readers the page paints from (store/markRuns.ts readLead, readMarks, readEscapes), so
// "2 * 3 * 4" stays as it shows, a typed `\*` is the character, and no marker is ever left in the text.
//   bold <strong>, italic <em>, underline <u>, strike <s>, superscript <sup>, subscript <sub>, a size span <span style="font-size:Npt">; # headings <h1>..<h6>; "> " a <blockquote>; "- " a <ul>; "><" and ">>" align;
//   ">| " a block indent; a leading tab a first-line indent; lines of one paragraph are joined by <br>; a blank line ends a paragraph.

const escH = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const OPEN: Record<string, string> = { bold: '<strong>', italic: '<em>', underline: '<u>', strike: '<s>', sup: '<sup>', sub: '<sub>' };
const CLOSE: Record<string, string> = { bold: '</strong>', italic: '</em>', underline: '</u>', strike: '</s>', sup: '</sup>', sub: '</sub>' };
const openTag = (r: MarkRun): string => (r.kind === 'font' ? (r.points != null ? `<span style="font-size:${r.points}pt">` : '<span>') : OPEN[r.kind]);
const closeTag = (r: MarkRun): string => (r.kind === 'font' ? '</span>' : CLOSE[r.kind]);

/** One line's words (its structure already taken off) as inline markup: the runs the reader accepts become tags; every marker and escape backslash is gone; everything else is escaped text. */
export function inlineHtml(rest: string): string {
  const runs = readMarks(rest), marked = readEscapes(rest);
  if (runs.length === 0 && marked.length === 0) return escH(rest);   // nothing to tell apart: her line is escaped whole, not a character at a time
  const opens = new Map<number, MarkRun>(), closes = new Map<number, MarkRun>();
  for (const r of runs) { opens.set(r.open, r); closes.set(r.close, r); }
  const escapes = new Set(marked);
  let out = '';
  for (let i = 0; i < rest.length;) {
    const c = closes.get(i);
    if (c) { out += closeTag(c); i += closeMark(c).length; continue; }
    const o = opens.get(i);
    if (o) { out += openTag(o); i += o.mark.length; continue; }
    if (!escapes.has(i)) { const ch = rest[i]; out += ch === '&' || ch === '<' || ch === '>' ? escH(ch) : ch; }
    i += 1;
  }
  return out;
}

interface Block { kind: 'p' | 'h' | 'li' | 'ol' | 'scene'; key: string; quote: boolean; style: string; level: number; html: string; marker: string; /** a numbered item: the page's own count for it */ label?: string; depth?: number }
// the three more bullets, as the marker string a list item wears
const GLYPH_MARKER: Readonly<Record<string, string>> = { 'bullet-dash': '"\u2013 "', 'bullet-arrow': '"\u2192 "', 'bullet-tick': '"\u2713 "' };

/** The page's text as web markup, block by block. Empty text: an empty string. `scenes` (the files that go out): a break between scenes is a centred paragraph of its own, marked for her pick (publishingText.ts webScenes). */
export function markdownToHtml(text: string, how: { scenes?: boolean; /** a poem: the lines of a stanza stand together however each is set, and her white space is kept */ verse?: boolean } = {}): string {
  const blocks: Block[] = [];
  let gap = true, white = 0;   // a blank line (or the start) ends the paragraph before it
  const all = text.split('\n');
  const counted = text.includes('#') ? listNumbers(all) : [];   // N-2: the page's own count, once, so the web page and the screen read the same number
  for (let at = 0; at < all.length; at++) {
    const line = all[at];
    if (how.scenes && isBreakLine(line)) { blocks.push({ kind: 'scene', key: 'scene', quote: false, style: '', level: 0, html: escH(breakMark(line)), marker: '' }); gap = true; continue; }
    const lead = readLead(line, { lists: true });
    const rest = line.slice(lead.length).replace(/\r$/, '');
    if (!rest.trim() && lead.tokens.every((t) => t.kind === 'tab')) { gap = true; white += 1; continue; }
    const mine = counted[at] ?? null;
    let tabs = 0, block = 0, align = '', quote = false, level = 0, marker = '';
    let kind: Block['kind'] = 'p';
    for (const t of lead.tokens) {
      if (t.kind === 'tab') tabs += t.text.length;
      else if (t.kind === 'block') block += 1;
      else if (t.kind === 'align-center') align = 'center';
      else if (t.kind === 'align-right') align = 'right';
      else if (t.kind === 'quote') quote = true;
      else if (t.kind === 'heading') { kind = 'h'; level = Math.max(1, Math.min(6, t.text.trim().length)); }
      else if (t.kind === 'bullet' || t.kind === 'bullet-circle' || t.kind === 'bullet-square' || GLYPH_MARKER[t.kind]) { if (kind !== 'h') kind = 'li'; marker = t.kind === 'bullet-circle' ? 'circle' : t.kind === 'bullet-square' ? 'square' : GLYPH_MARKER[t.kind] ?? ''; }
      else if (t.kind === 'number' && mine && kind !== 'h') { kind = 'ol'; }
    }
    if (kind === 'ol') tabs = 0;   // a numbered line's tabs are its level, drawn by the item's own indent
    // a bullet's tabs are its level too (two ems a level, as a numbered item's): the item stands in, its mark with it, and the first line is not pushed in past its own mark
    const inward = kind === 'li' ? tabs : 0;
    if (kind === 'li') tabs = 0;
    const style = [align ? `text-align:${align}` : '', block || inward ? `margin-left:${(block + inward) * 2}em` : '', tabs ? `text-indent:${tabs * 2}em` : '', marker ? `list-style-type:${marker}` : ''].filter(Boolean).join(';');
    // a poem's own line, set to the left, turns over half an inch (three ems of 12 pt) farther in than it began
    const hung = !!how.verse && kind === 'p' && !quote && !align && !block;
    const key = `${kind}|${quote ? 'q' : ''}|${style}|${kind === 'h' ? level : ''}`;
    const prev = blocks[blocks.length - 1];
    const html = inlineHtml(rest);
    // consecutive lines of one kind and one look are one paragraph (their lines joined by a break), one list, or one quote; a heading is always alone
    if (!gap && prev && prev.key === key && kind === 'p' && !hung) prev.html += `<br>\n${html}`;
    else {
      const near = !!how.verse && !gap && kind === 'p' && prev?.kind === 'p' && !quote && !prev.quote, room = how.verse && gap && white > 1 && prev ? `margin-top:${1 + (white - 1) * 1.5}em` : '';
      if (near) prev!.style = [prev!.style, 'margin-bottom:0'].filter(Boolean).join(';');
      blocks.push({ kind, key, quote, style: [hung ? `margin-left:${Math.min(tabs, 9) * 2 + 3}em;text-indent:-3em` : style, near ? 'margin-top:0' : room].filter(Boolean).join(';'), level, html, marker, ...(kind === 'ol' && mine ? { label: mine.label, depth: mine.level } : {}) });
    }
    gap = false; white = 0;
  }
  const out: string[] = [];
  // (a dash, arrow or tick bullet's mark is a quoted CSS string: the quotes are written as the attribute holds them, or the style ends at the first one)
  const attr = (b: Block) => (b.style ? ` style="${b.style.replace(/"/g, '&quot;')}"` : '');
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    let html: string;
    if (b.kind === 'h') html = `<h${b.level}${attr(b)}>${b.html}</h${b.level}>`;
    else if (b.kind === 'scene') html = `<p class="wz-break" style="text-align:center;text-indent:0">${b.html}</p>`;   // (a reader's device may indent paragraphs by itself)
    else if (b.kind === 'li') {
      const items = [b];
      while (blocks[i + 1] && blocks[i + 1].kind === 'li' && blocks[i + 1].key === b.key) items.push(blocks[++i]);
      html = `<ul${attr(b)}>${items.map((x) => `<li>${x.html}</li>`).join('')}</ul>`;
    } else if (b.kind === 'ol') {
      // N-2: one ordered list for the run, each item hung at its level and wearing the number the page counts for it, written (not a browser's own count, which could not honour Start At, Carry On or 1.2.3.)
      const items = [b];
      while (blocks[i + 1] && blocks[i + 1].kind === 'ol' && blocks[i + 1].key === b.key) items.push(blocks[++i]);
      html = `<ol style="list-style:none;padding-left:0${b.style ? ';' + b.style : ''}">${items.map((x) => `<li style="margin-left:${(x.depth ?? 0) * 2}em"><span class="num">${escH(x.label ?? '')}</span> ${x.html}</li>`).join('')}</ol>`;
    } else html = `<p${attr(b)}>${b.html}</p>`;
    if (b.quote) {
      // quote lines of one look are one quote
      html = `<blockquote>${html}</blockquote>`;
    }
    out.push(html);
  }
  return out.join('\n');
}

/** Text that is not prose (a screenplay, a board's cards, a template page): its plain words, escaped, lines kept. */
export function plainToHtml(text: string): string {
  const t = text.replace(/\s+$/, '');
  return t ? `<p>${escH(t).split('\n').join('<br>\n')}</p>` : '';
}
