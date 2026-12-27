// THE WORDS THAT GO OUT (reorg-plan-v2 #5 and #6, Fable Nov 20: "Publishing as a view" and "export the whole Doc or chosen Parts, in order, today's .md and .txt"; and, the same day at 1:27 pm,
// "Export > Web (HTML) beside Markdown and Plain Text").
// Pure: no store, no React. publishing.ts reads the Parts and hands them here; this file only lays them end to end.
//
//   - The Doc's order, always. The writer chooses WHICH Parts go out; she never re-orders them here (moving a Part is the Parts menu's job, and
//     it is the Doc's order that every reader of the Doc shares).
//   - Every Part's words exactly as today's per-page export gives them (exportPageFiles: md keeps the conventions, txt reads the words); html is the same words as the view
//     draws them, as web markup.
//   - Nothing is added but a title and a heading for a Part the WRITER named. An unnamed Part reads its own first words in the Parts list; as a
//     heading in a file it would only repeat itself, so it has none.
//   - A Part with no words and no name goes out as nothing.

import type { SceneAs } from '../store/markRuns';

export type PubFormat = 'md' | 'txt' | 'html';

/** One note a Part carries (reorg/footnotes.ts), already written for each format; `endnote` notes go to the Doc's end, the rest to the Part's end. */
export interface PubNote { label: string; endnote: boolean; md: string; txt: string; html: string }

export interface PubPart {
  id: string;
  /** an in-world document (store/storyDocs.ts): its view and its Word file wear the document's dress */
  story?: 'letter' | 'newspaper' | 'log' | 'telegram';
  /** the writer's own name for the Part; '' when she gave none */
  name: string;
  /** 0 to 2: how far under the Part above it sits (the level as DRAWN) */
  level: number;
  /** the Part's words as a .md file carries them */
  md: string;
  /** the Part's words as a .txt file carries them */
  txt: string;
  /** N-2: the Part's words as the page keeps them, its list markers and all: the web page, Word and the PDF are made from this and count the numbers themselves (absent: `md`) */
  src?: string;
  /** the Part's words as web markup (the page's own marks collapsed, as the view draws them) */
  html: string;
  /** the notes this Part carries; the words hold noteMarker(label) where each was cited. Absent: none (a Part with no notes goes out exactly as it always did) */
  notes?: readonly PubNote[];
  /** the sources this Part cites */
  cites?: readonly string[];
  /** a Section that builds itself: its words for what the Sections going out cite; null: nothing to list, and it does not go out (store/builtSources.ts) */
  builds?: (cited: readonly string[], ids: readonly string[]) => { md: string; txt: string; src?: string; html: string } | null;
  /** no heading is printed over it (her Map: the picture has its own title, as on her Page), so where its words are none, as in Markdown and plain text, nothing of it is written */
  bare?: boolean;
  /** a preset's working name (reorg/sectionAsks.ts herNames): out of the file until she picks where the names stand */
  unsaid?: true;
  /** it is a Title Page, in whatever layout: it says its own title (coveredTitle), and a manuscript sets its own (reorg/submissionOut.ts) */
  titlePage?: true;
  /** a Headline or Title Section, or a Resume's first: its first line goes out as the file's title (reorg/headline.ts) */
  headline?: true;
  /** the Title row of the window (reorg/docFormat.ts): where the title stands, its size in points, and the author to say under it */
  titleAt?: 'left' | 'center' | 'none';
  titleSize?: number;
  byline?: string;
  /** a lone Page: its name is its title, and the by-line stands under it */
  lone?: true;
  /** the paper guide its Doc is under: Word and the PDF set it that way (paperGuide) */
  guide?: PaperGuide;
  /** MLA's heading block, her name and the rest at the top of page 1: never indented, and her title goes under it */
  blockHead?: true;
  /** APA's abstract: on a page of its own, its first line not indented */
  abstract?: true;
  /** a page of a book, laid as a book lays it (reorg/docKinds.ts bookPageOf; a story's alone) */
  matter?: BookPage;
  /** its words are a picture alone, under its name (her Family Tree): where words alone go, as in Markdown and plain text, nothing of it is written, its name either */
  pictured?: boolean;
  /** a Contents that fills itself (store/builtSources.ts): its rows are read from the Sections going out after it, and it does not go out with none */
  contents?: boolean;
  /** a poem with no name, or with its preset's ("Poem 3") while that stays out of print: what a Contents lists it by, its first line (store/entryText.ts poemLine) */
  listed?: string;
  /** a list of sources (its template is the bibliography): each entry hangs, as on her Page */
  hang?: boolean;
  /** those rows, once chosen: Word and the PDF set each with its page */
  toc?: readonly { id: string; name: string; level: number; bare?: boolean }[];
  /** THE WHOLE DOCUMENT AS SHE FORMATS IT IN THE EXPORT WINDOW (Nick, Dec 25, 10:12 pm; reorg/docFormat.ts dresses every part alike). Absent: as before, to the letter */
  justify?: boolean;   // (false: she picked the left edge, which only an e-book has to say, for a reader's device may justify by itself)
  /** true: each of her paragraphs begins half an inch in, with no room between them; false: none does, with room between, even under a guide */
  firstLine?: boolean;
  nameAt?: 'left' | 'center';
  /** her Section names as she picked them there: their size in points (never under her words'), in capitals (her letters kept: the Contents and an e-book's list read them as typed), and a third down the page one begins */
  nameSize?: number;
  nameCaps?: true;
  nameThird?: true;
  /** which of the face, the size and the line spacing she picked there: a Page's own size goes to Word as before, never to the PDF or the web page */
  picked?: { face?: true; size?: true; lineSpacing?: true; ownPage?: true };
  /** how she picked her breaks between scenes to be printed; absent: as she typed them, centred (store/markRuns.ts isBreakLine) */
  breaks?: SceneAs;
  /** A SECTION WHOSE BREAK IS THE FORM (a Short Story's Part, a Lyric or Collage Essay's Section: Fable, Dec 27, 4:21): where it follows one like it and no name parts them, a break stands between: the mark she picked,
   *  or one empty line. `top` and `foot`: a break line of her own already stands there, and hers is enough. */
  apart?: { top: boolean; foot: boolean };
  /** how she picked her chapter openings, on a Section whose first paragraph may open so (reorg/docFormat.ts) */
  opening?: 'drop' | 'small';
  /** its `face` is an in-world document's dress (store/storyDocs.ts), not one she chose: the PDF keeps its own */
  dress?: true;
  /** To Read Aloud (reorg/docFormat.ts): its paragraphs are kept whole on a sheet and her stage words stand small and italic */
  aloud?: true;
  /** a source of an annotated bibliography (reorg/sectionAsks.ts): its citation hangs and her note is set in under it */
  annot?: true;
}

export interface PubText {
  content: string;
  /** how many Parts went out */
  count: number;
}

const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// FOOTNOTES AND ENDNOTES (Nick ruled A, Nov 21; reorg/footnotes.ts): the Part's words carry a private marker where a [^label] stood (the page's own label is only its own: two Parts may both have a [^1]), and this file numbers them
// for the Doc as it goes out - footnotes 1, 2, 3 in the order they are cited across the chosen Parts, endnotes i, ii, iii - then lays each footnote at its Part's end and every endnote at the Doc's end.
const NOTE_OPEN = '\u0001', NOTE_CLOSE = '\u0002';
/** The private marker a Part's words carry where `[^label]` stood. */
export const noteMarker = (label: string): string => NOTE_OPEN + label + NOTE_CLOSE;
const NOTE_MARKER = /\u0001([\w-]+)\u0002/g;
const roman = (n: number): string => { const T: Array<[number, string]> = [[10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']]; let r = ''; let k = n; for (const [v, s] of T) while (k >= v) { r += s; k -= v; } return r; };

/** (also the e-book's, reorg/publishEpub.ts, so that one book and her other files number her notes alike)
 *  One Part's words with its markers numbered, and its notes as lines: `foot` for its own end, `end` for the Doc's end. `counters` run across the Parts; `first` remembers which labels already carry an id (web). */
export function layNotes(p: PubPart, format: PubFormat, counters: { fn: number; en: number }, first: Set<string>): { body: string; foot: string[]; end: string[] } {
  const raw = format === 'md' ? p.md : format === 'html' ? p.html : p.txt;
  const notes = p.notes ?? [];
  if (notes.length === 0) return { body: raw, foot: [], end: [] };
  const nums = new Map<string, { n: number; end: boolean; note: PubNote }>();
  const give = (note: PubNote): void => {
    if (nums.has(note.label)) return;
    const end = note.endnote;
    const n = end ? ++counters.en : ++counters.fn;
    nums.set(note.label, { n, end, note });
  };
  for (const m of raw.matchAll(NOTE_MARKER)) { const note = notes.find((x) => x.label === m[1]); if (note) give(note); }
  for (const note of notes) give(note);
  const lab = (x: { n: number; end: boolean }): string => (x.end ? roman(x.n) : String(x.n));
  const body = raw.replace(NOTE_MARKER, (_m, l: string) => {
    const x = nums.get(l);
    if (!x) return '';
    const k = lab(x);
    if (format === 'md') return `[^${k}]`;
    if (format === 'txt') return `[${k}]`;
    const key = (x.end ? 'en' : 'fn') + k;
    const id = first.has(key) ? '' : ` id="${x.end ? 'enref' : 'fnref'}-${k}"`;
    first.add(key);
    return `<sup${id}><a href="#${x.end ? 'en' : 'fn'}-${k}">${k}</a></sup>`;
  });
  const foot: string[] = [], end: string[] = [];
  for (const x of [...nums.values()].sort((a, b) => a.n - b.n)) {
    const k = lab(x), nt = x.note;
    const line = format === 'md' ? `[^${k}]: ${nt.md}` : format === 'txt' ? `[${k}] ${nt.txt}`
      : `<p class="note" id="${x.end ? 'en' : 'fn'}-${k}"><sup>${k}</sup> ${nt.html} <a href="#${x.end ? 'enref' : 'fnref'}-${k}">\u21a9</a></p>`;
    (x.end ? end : foot).push(line);
  }
  return { body, foot, end };
}

// A HEAD'S ROOM IN THE WEB PAGE AND THE E-BOOK (Fable, Dec 27): over a name or a heading of hers one and a half times its size, under it half, none over the first, its own lines single. Marks the writers put
// (headsIn below): data-own-rules, a poem's, a Title Page's and an in-world document's headings, which keep their own; data-sub, one straight under its name or under another heading
// (the rule stands here and not in a module of its own: this file imports nothing at run time)
const EACH = [1, 2, 3, 4, 5, 6].map((n) => `h${n}`);
export const HEAD_CSS = `h1,h2,h3,h4,h5,h6{line-height:1.25}${EACH.map((h) => `${h}:not([data-own-rules])`).join(',')}{margin:1.5em 0 .5em;break-after:avoid;page-break-after:avoid}`
  + `${EACH.map((h) => `${h}:first-child`).join(',')}{margin-top:0}${EACH.map((h) => `${h}[data-sub]`).join(',')}{margin-top:0}`;
/** A Section's headings as that style reads them: a poem's, a Title Page's and an in-world document's keep their own (`own`); one straight under its name or under another heading takes no room over it */
export function headsIn(body: string, named: boolean, own: boolean): string {
  if (own) return body.replace(/<h([1-6])(?=[\s>])/g, '<h$1 data-own-rules=""');
  const under = named ? body.replace(/^(\s*<h[1-6])(?=[\s>])/, '$1 data-sub=""') : body;
  return under.replace(/(<\/h[1-6]>\s*<h[1-6])(?=[\s>])/g, '$1 data-sub=""');
}
export const headsOwn = (p: PubPart): boolean => { const q = p as PubPart & { poem?: true; blockHead?: boolean }; return !!(q.poem || q.story || q.titlePage || q.blockHead); };

/** A heading wearing `css` over whatever style it has of its own (one `style`, so an e-book's page stays sound). */
export const headStyled = (h: string, css: string): string => (css ? h.replace(/^<h([1-6])([^>]*)>/, (_m, n: string, a: string) => (/style="/.test(a) ? `<h${n}${a.replace(/style="([^"]*)"/, (_s, v: string) => `style="${v};${css}"`)}>` : `<h${n}${a} style="${css}">`)) : h);
/** The web page for a fragment: whole (doctype, charset, title), one plain readable style, nothing from the app. */
export function wrapHtml(title: string, body: string): string {
  return `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${esc(title)}</title>\n<style>body{max-width:40em;margin:2.5em auto;padding:0 1.25em;font:1.1rem/1.65 Georgia,'Times New Roman',serif;color:#1b1d1f;background:#fff}p{margin:0 0 1em}${HEAD_CSS}div[style="break-before:page"]+*{margin-top:0}${body.includes('<p class="wz-drop"') ? DROP_CSS : ''}</style>\n</head>\n<body>\n${body}</body>\n</html>\n`;
}

/** The Parts chosen, in the Doc's own order (`ids` null = every Part). The order of `ids` never matters. */
export function chosenParts(parts: readonly PubPart[], ids: readonly string[] | null): PubPart[] {
  return withLists(pickedParts(parts, ids));
}
function pickedParts(parts: readonly PubPart[], ids: readonly string[] | null): PubPart[] {
  if (!ids) return parts.slice();
  const want = new Set(ids);
  return parts.filter((p) => want.has(p.id));
}
// a list lists what goes out with it, and with nothing to list it stays behind: no bare heading (a Section that builds itself, store/builtSources.ts)
function withLists(picked: PubPart[]): PubPart[] {
  if (!picked.some((p) => p.builds || p.contents)) return picked;
  const cited = picked.flatMap((p) => p.cites ?? []);
  const made = picked.flatMap((p) => { if (!p.builds) return [p]; const got = p.builds(cited, picked.map((x) => x.id)); return got ? [{ ...p, ...got }] : []; });
  // a Contents names what follows it in what goes out
  return made.flatMap((p, i) => {
    if (!p.contents) return [p];
    // (a Map with no land to draw puts nothing in the file, so it is not listed)
    const toc = made.slice(i + 1).map((x) => (x.listed && (!x.name.trim() || ((x.unsaid || x.headline) && x.bare)) ? { ...x, name: x.listed, bare: undefined } : x)).filter((x) => x.name.trim() && !(x.bare && !x.html.trim()) && (!x.matter || x.matter === 'about')).map((x) => ({ id: x.id, name: x.name.trim(), level: x.level, ...((x.bare && x.matter !== 'about') || x.pictured ? { bare: true } : {}) }));
    return toc.length ? [{ ...p, toc, ...contentsWords(toc) }] : [];
  });
}
/** What a sheet's beginning is laid from (Fable, Dec 27, 4:54 am: it showed her first Section alone, and she would think the rest was missing): her ticked Sections from the first until `full` characters
 *  of them are had, never all of a long book; a picture's own letters are not counted. `parts` are chosenParts' own, so a list among them is already built from all that goes out, and is not built again
 *  from the few. */
export function sheetful(parts: readonly PubPart[], as: 'html' | 'md' | 'txt', full: number): PubPart[] {
  const out: PubPart[] = [];
  for (let i = 0, had = 0; i < parts.length && had < full; i += 1) {
    const p = parts[i]!;
    out.push({ ...p, builds: undefined, contents: undefined });
    had += (p[as] ?? '').replace(/data:image\/[a-z+]+;base64,[A-Za-z0-9+/=]+/g, '').length;
  }
  return out;
}
// the written formats have no pages: the names, each set under the one it belongs to
function contentsWords(rows: NonNullable<PubPart['toc']>): { md: string; txt: string; src: string; html: string } {
  const written = rows.filter((r) => !r.bare);   // what words alone can hold
  return {
    md: written.map((r) => `${'  '.repeat(r.level)}- ${r.name}`).join('\n'),
    txt: written.map((r) => `${'  '.repeat(r.level)}${r.name}`).join('\n'),
    src: rows.map((r) => r.name).join('\n'),
    html: '<ul>\n' + rows.map((r) => `<li style="margin-left:${r.level * 1.5}em">${esc(r.name)}</li>`).join('\n') + '\n</ul>',
  };
}

/** THE PLAN, WHEN SHE TICKS "Include the Plan" (reorg-plan-v2 item 5a; stage menus L4): her own rows in her own order, as an outline. Opt-in: the caller passes it only when she has ticked it. */
export interface PubPlanRow { number: string; depth: number; title: string }
export interface PubPlan { label: string; rows: PubPlanRow[] }

/** THE ASSETS SHE ATTACHES (item 5b; stage menus A4: "Assets can be attached to the exported Doc, but only if she chooses, never by default"): each already read and written for the three formats. Opt-in: the caller passes it only for the assets she ticked. */
export interface PubAsset { title: string; md: string; txt: string; html: string; /** N-2: the words as the page keeps them (Word and the PDF read this; absent: `md`) */ src?: string }
export interface PubAttach { label: string; items: PubAsset[] }

export function planBlock(plan: PubPlan, format: PubFormat): string {
  const rows = plan.rows;
  if (format === 'md') return rows.map((r) => `${'  '.repeat(r.depth)}- ${r.number} ${r.title}`).join('\n');
  if (format === 'html') return '<ul>\n' + rows.map((r) => `<li style="margin-left:${r.depth * 1.5}em">${esc(`${r.number} ${r.title}`)}</li>`).join('\n') + '\n</ul>';
  return rows.map((r) => `${'  '.repeat(r.depth)}${r.number} ${r.title}`).join('\n');
}

/** A TITLE PAGE SAYS ITS OWN TITLE (Fable, Dec 25, 8:03 pm: "no name is printed over a Title Page"): with one, written, first in what goes out, the Doc's name is not set over it either. */
/** Trailing blank lines go; the last line stands as it is (the space in `>< `, an empty centred line, is its mark: without it the two characters print). */
export const trimTail = (s: string): string => s.replace(/(?:\r?\n[ \t]*)+$/, '');
/** MLA, APA and Chicago set a paper their own way (Nick, Nov 20; Fable, Dec 25, 8:03 pm). AP is news copy and goes out as everything else does. */
export type PaperGuide = 'mla' | 'apa' | 'chicago';
/** The one guide everything with words going out is under; null where there is none, or they differ. */
export const paperGuide = (chosen: readonly PubPart[]): PaperGuide | null => {
  const written = chosen.filter((p) => p.md.trim()), g = written[0]?.guide;
  return g && written.every((p) => p.guide === g) ? g : null;
};
/** the Front Matter she has written says the title as a Title Page does (Fable, Dec 27, 4:21 am: it stood twice on the first sheet of a novel) */
export const coveredTitle = (chosen: readonly PubPart[]): boolean => { if (chosen.some((p) => p.headline && p.md.trim()) && !chosen.some((p) => (p as { opens?: boolean }).opens)) return true; /* (her headline says it; a book of Pages keeps its own title) */ const first = chosen.find((p) => p.md.trim() || (!p.bare && p.name.trim())); return !!first && (!!first.titlePage || (!!first.md.trim() && first.name.trim().toLowerCase() === 'front matter')); };

// HER CHAPTER OPENINGS (Fable, Dec 26; L124): the first paragraph after a name that begins a page, as a Drop Cap or Small Capitals. What goes into each, read once for every writer
/** A drop cap is the letter her paragraph opens with, any quotation mark before it going down with it; null where it opens with anything else. */
export const capOf = (text: string): string | null => /^["'“”‘’«»‹›„‚]*[\p{L}\p{N}]/u.exec(text)?.[0] ?? null;
/** Small capitals run to the first comma or six words: how many characters of her paragraph that is. */
export const openingWords = (text: string): number => /^\s*(?:\S+\s+){0,5}\S*/.exec(text.slice(0, /,(?=\s|$|["'”’»›])/.exec(text)?.index ?? text.length))![0].length;
const UNSEEN = /[\u{F0000}-\u{FFFFD}]/u;   // her Index's marks, as the Word and PDF writers carry them among her letters
const read = (text: string): string => text.replace(new RegExp(UNSEEN, 'gu'), '');
/** Her paragraph's stretches with the drop cap taken off their head (white space before it goes with it), and the stretch its letter came from; null where it opens with no letter a writer may take. */
export function splitCap<T extends { text: string; note?: unknown; change?: unknown }>(segs: readonly T[]): { cap: string; like: T; rest: T[] } | null {
  const cap = capOf(segs.map((s) => (s.note ? '\0' : read(s.text))).join('').replace(/^\s+/, ''));
  if (!cap) return null;
  let left = cap, like: T | undefined;
  const rest: T[] = [];
  for (const s of segs) {
    if (!left) { rest.push(s); continue; }
    if (s.note || s.change) return null;
    let kept = '', at = 0;
    for (const c of s.text) {
      if (!left) break;
      at += c.length;
      if (UNSEEN.test(c)) kept += c;
      else if (left.startsWith(c)) { left = left.slice(c.length); like = s; }
    }
    const after = kept + s.text.slice(at);
    if (after) rest.push({ ...s, text: after });
  }
  return like ? { cap, like, rest } : null;
}
/** Her paragraph's stretches with its first words marked for small capitals (openingWords). */
export function smallFirst<T extends { text: string; note?: unknown }>(segs: readonly T[]): Array<T & { smallCaps?: true }> {
  let left = openingWords(segs.map((s) => (s.note ? '' : read(s.text))).join(''));
  return segs.flatMap((s): Array<T & { smallCaps?: true }> => {
    if (left <= 0 || s.note) return [s];
    let at = 0;
    for (const c of s.text) { if (left <= 0) break; at += c.length; if (!UNSEEN.test(c)) left -= c.length; }
    const head = { ...s, text: s.text.slice(0, at), smallCaps: true as const };
    return at < s.text.length ? [head, { ...s, text: s.text.slice(at) }] : [head];
  });
}
/** Under about three lines of `line` characters: no drop cap where a writer cannot measure its own lines. */
export const shortForCap = (text: string, line: number): boolean => text.length < line * 2.2;

/** A drop cap where a reader's software can draw one, three lines deep (two for a paragraph of two); where it cannot, a large first letter the lines go round. A device that does neither shows her letter as it is. */
export const DROP_CSS = 'p.wz-drop{text-indent:0}p.wz-drop::first-letter{float:left;font-size:4.2em;line-height:.85;margin:0 .08em 0 0}p.wz-drop[data-deep="2"]::first-letter{font-size:2.75em}@supports (initial-letter:3) or (-webkit-initial-letter:3){p.wz-drop::first-letter{float:none;font-size:inherit;line-height:inherit;margin:0 .12em 0 0;-webkit-initial-letter:3;initial-letter:3}p.wz-drop[data-deep="2"]::first-letter{font-size:inherit;-webkit-initial-letter:2;initial-letter:2}}';
/** Her chapter opening in a web page or an e-book (`body`: one Section's paragraphs): on the first paragraph, where it is a plain one of hers, a drop cap or its first words in small capitals. */
export function openingHtml(body: string, as: 'drop' | 'small'): string {
  const at = /^(?:\s*<p(?: [^>]*)?>(?:\s|<br\s*\/?>|&nbsp;)*<\/p>)*\s*/.exec(body)![0].length;
  const first = /^<p(?: style="([^"]*)")?>([\s\S]*?)<\/p>/.exec(body.slice(at));
  if (!first || /text-align:\s*(?:center|right)|margin-left/.test(first[1] ?? '') || /^\s*<(?:sup|img|a )/.test(first[2]!)) return body;
  const inner = first[2]!;
  // her words as they are read: tags and note numbers out, the few entities back to their characters
  const said = inner.replace(/<sup[\s\S]*?<\/sup>|<[^>]*>/g, '').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/^\s+/, '');
  // (a page cannot count its own lines: by her letters, three deep, or two for what fills only two, and none for a single line)
  const rows = inner.split(/<br\s*\/?>/).length, deep = rows >= 3 || !shortForCap(said, 80) ? 3 : rows === 2 || said.length > 80 ? 2 : 0;
  if (as === 'drop' && (!capOf(said) || !deep)) return body;
  const style = (first[1] ?? '').replace(/text-indent:[^;]*;?/g, '').replace(/;$/, '');
  let made = inner;
  if (as === 'small') {
    let left = openingWords(said), started = false;
    made = inner.replace(/<sup[\s\S]*?<\/sup>|<[^>]*>|&[#\w]+;|[^<&]+/g, (bit) => {
      if (left <= 0 || bit.startsWith('<')) return bit;
      const space = started ? '' : /^\s*/.exec(bit)![0];
      const words = bit.startsWith('&') ? bit : bit.slice(space.length, space.length + left);
      if (!words) return bit;
      started = true;
      left -= bit.startsWith('&') ? 1 : words.length;
      return `${space}<span style="font-variant:small-caps">${words}</span>${bit.startsWith('&') ? '' : bit.slice(space.length + words.length)}`;
    });
  }
  return `${body.slice(0, at)}<p${as === 'drop' ? ` class="wz-drop"${deep === 2 ? ' data-deep="2"' : ''}` : ''}${style ? ` style="${style}"` : ''}>${made}</p>${body.slice(at + first[0].length)}`;
}

// HER PICKS WHERE WORDS GO AS MARKUP: the Web Page and the e-book (Fable, Dec 25, 10:16 pm; reorg/docFormat.ts). Only what she picked in the window: a Page's own face and size never go there.
type Picking = PubPart & { face?: string; size?: number; page?: { lineSpacing?: number }; ownPage?: true; poem?: true; plain?: boolean; fresh?: boolean; endsPage?: boolean };
export interface WebPicks { face?: string; size?: number; lineSpacing?: number; justify?: boolean; firstLine?: boolean; nameAt?: 'left' | 'center'; nameSize?: number; nameCaps?: true; ownPage?: true; breaks?: SceneAs }
export function webPicks(chosen: readonly PubPart[]): WebPicks | null {
  const out: WebPicks = {};
  for (const p of chosen as readonly Picking[]) {
    if (p.picked?.face && p.face) out.face ??= p.face;
    if (p.picked?.size && p.size) out.size ??= p.size;
    if (p.picked?.lineSpacing && p.page?.lineSpacing) out.lineSpacing ??= p.page.lineSpacing;
    if (p.picked?.ownPage) out.ownPage = true;
    if (p.justify !== undefined) out.justify = out.justify || p.justify;
    if (p.firstLine !== undefined) out.firstLine ??= p.firstLine;
    if (p.nameAt) out.nameAt ??= p.nameAt;
    if (p.nameSize) out.nameSize ??= p.nameSize;
    if (p.nameCaps) out.nameCaps = true;
    if (p.breaks) out.breaks ??= p.breaks;
  }
  return Object.keys(out).length ? out : null;
}
/** A Section's name in a web page or an e-book, as she picked it (a screen has no page to drop it down). */
export const nameStyle = (w: WebPicks | null): string => {
  const own = [w?.nameAt ? `text-align:${w.nameAt}` : '', w?.nameSize ? `font-size:${w.nameSize}pt` : '', w?.nameCaps ? 'text-transform:uppercase' : ''].filter(Boolean).join(';');
  return own ? ` style="${own}"` : '';
};
const SANS = ['Figtree', 'Source Sans 3', 'Titillium Web', 'Atkinson Hyperlegible', 'Chakra Petch'];
/** A face's names as CSS tries them: hers, then the app's own copy of it (its variable cut), then a face of its kind. */
export function webStack(face: string): string {
  const name = face.replace(/['"\\;{}<>]/g, '');
  if (name === 'Times New Roman') return "'Times New Roman', Tinos, Times, serif";
  if (name === 'Arial') return 'Arial, Arimo, Helvetica, sans-serif';
  if (name === 'Courier Prime') return "'Courier Prime', 'Courier New', monospace";
  const variable = ['Crimson Pro', 'Lora', 'EB Garamond', 'Source Serif 4', 'Figtree', 'Source Sans 3'].includes(name) ? `'${name} Variable', ` : '';
  return `'${name}', ${variable}${SANS.includes(name) ? 'sans-serif' : 'serif'}`;
}
/** Her face, size and line spacing as one style, set round all of it. A word processor's single line is about 1.15 of its size. */
export const webLook = (w: WebPicks, size: (points: number) => string): string =>
  [w.face ? `font-family:${webStack(w.face)}` : '', w.size ? `font-size:${size(w.size)}` : '', w.lineSpacing ? `line-height:${Math.round(w.lineSpacing * 115) / 100}` : '', w.justify === false ? 'text-align:left' : ''].filter(Boolean).join(';');
/** Her breaks between scenes as she picked them, where the writer of the words marked each (publishingHtml.ts, centred as she typed it): three stars, the #, or one line's room, kept off a screen's or a printed sheet's edge where its software will. */
export function webScenes(html: string, as: SceneAs | undefined): string {
  if (!as) return html;
  const made = as === 'space' ? '<hr class="wz-break" style="border:0;background:none;margin:0;height:1.6em;break-before:avoid;break-after:avoid;page-break-before:avoid;page-break-after:avoid">' : `<p class="wz-break" style="text-align:center;text-indent:0">${as === 'hash' ? '#' : '* * *'}</p>`;
  return html.replace(/<p class="wz-break" style="text-align:center;text-indent:0">[^<]*<\/p>/g, () => made);
}
/** An annotated bibliography's source on a web page (and so in an e-book): the citation hangs and her note stands set in under it, each of her lines a paragraph of its own, as in Word and the PDF. A line she
 *  set centred or right, and a quotation, keep their own shape. */
export function sourceHtml(html: string, note: '1in' | '.5in'): string {
  let cited = false, quoted = 0;
  return html.replace(/<blockquote[^>]*>|<\/blockquote>|<p( style="([^"]*)")?>([\s\S]*?)<\/p>/g, (m: string, _s: string | undefined, own: string | undefined, inner: string | undefined) => {
    if (m.startsWith('<blockquote')) { quoted += 1; return m; }
    if (m === '</blockquote>') { quoted -= 1; return m; }
    if (quoted || /text-align:/.test(own ?? '') || !inner!.replace(/<[^>]*>/g, '').trim()) return m;
    return inner!.split(/<br\s*\/?>\n?/).map((line) => {
      const place = cited ? `margin-left:${note};text-indent:0` : 'margin-left:.5in;text-indent:-.5in';
      if (line.replace(/<[^>]*>/g, '').trim()) cited = true;
      return `<p style="${own ? `${own.replace(/;$/, '')};` : ''}${place}">${line}</p>`;
    }).join('\n');
  });
}

/** A Section's paragraphs as she picked them: justified, first lines in or room between. Each of her lines is then a paragraph of its own, as in Word and the PDF; a quote and a list are never indented, and a line she
 *  set centred or right is left as it is. A heading block, a Title Page, a poem, a screenplay and a list of sources keep their own shape (the list is justified). */
export function webParas(p: PubPart, raw: string, w: WebPicks): string {
  const html = webScenes(raw, w.breaks);
  const q = p as Picking, running = !(q.titlePage || q.blockHead || q.hang || q.annot || q.poem || q.plain || q.contents);
  const first = running ? w.firstLine : undefined, just = !!w.justify && (running || !!q.hang || !!q.annot);
  if (first === undefined && !just) return html;
  let quoted = 0;
  const made = html.replace(/<blockquote[^>]*>|<\/blockquote>|<li( style="[^"]*")?>|<p( style="([^"]*)")?>([\s\S]*?)<\/p>/g, (m: string, li: string | undefined, _s: string | undefined, own: string | undefined, inner: string | undefined) => {
    if (m.startsWith('<blockquote')) { quoted += 1; return m; }
    if (m === '</blockquote>') { quoted -= 1; return m; }
    if (m.startsWith('<li')) return !just ? m : li ? m.replace('style="', 'style="text-align:justify;') : '<li style="text-align:justify">';
    if (/text-align:/.test(own ?? '')) return m;
    return inner!.split(/<br\s*\/?>\n?/).map((line, i) => {
      // (her own indent, typed with Tab, stays on the line she typed it on)
      const hers = i ? (own ?? '').replace(/text-indent:[^;]*;?/, '') : own ?? '';
      const style = [just ? 'text-align:justify' : '', quoted || first === undefined ? '' : first ? 'text-indent:.5in;margin:0' : 'text-indent:0;margin:0 0 1em', hers].filter(Boolean).join(';');
      return `<p${style ? ` style="${style}"` : ''}>${line}</p>`;
    }).join('\n');
  });
  // the last indented paragraph of a Section keeps its room before what follows
  const last = made.lastIndexOf('text-indent:.5in;margin:0');
  const roomed = last < 0 ? made : `${made.slice(0, last)}text-indent:.5in;margin:0 0 1em${made.slice(last + 'text-indent:.5in;margin:0'.length)}`;
  if (!first || q.guide) return roomed;
  // the first paragraph after her Section's name, a heading of hers or a break stands flush (as in Word and the PDF)
  const named = p.name.trim() && !p.bare ? roomed.replace(/^(\s*<p style="[^"]*?)text-indent:\.5in/, '$1text-indent:0') : roomed;
  return named.replace(/((?:<\/h[1-6]>|<p class="wz-break"[^>]*>[^<]*<\/p>|<hr class="wz-break"[^>]*>)\s*<p style="[^"]*?)text-indent:\.5in/g, '$1text-indent:0');
}

/** One file's text. `title` null: the Doc is one loose page, whose words are the whole document, so nothing is put above them. For html this is the fragment (wrapHtml makes the page).
 *  `plan`, when given with rows, goes after the title and before the first Part, under a heading of the Parts' own level; with no Part chosen nothing goes out, the Plan included.
 *  `attach`, when given with items, goes LAST (after the Parts and after the endnotes), under one heading of the Parts' own level and each asset under its own title one level down; the assets are attached to the Doc, they are not its body. */
export function publicationText(title: string | null, parts: readonly PubPart[], format: PubFormat, ids: readonly string[] | null, plan?: PubPlan | null, attach?: PubAttach | null): PubText {
  const chosen = chosenParts(parts, ids);
  if (chosen.length === 0) return { content: '', count: 0 };
  const blocks: string[] = [];
  const base = title === null ? 1 : 2;
  const head = (name: string, level: number): string => (format === 'md' ? `${'#'.repeat(level)} ${name}` : format === 'html' ? `<h${level}>${esc(name)}</h${level}>` : name);
  const picks = format === 'html' ? webPicks(chosen) : null;
  let begun = false, ended = false, headed = false;   // headed: a page began with a name and no words under it (a Page's name in a Project): the next name begins that page too
  let ran: PubPart['apart'];   // (the words last printed were a Section that stands apart, and what of hers stands at their foot)
  const planned = !!plan && plan.rows.length > 0;
  // HER TITLE ROW (Fable, Dec 27, 4:05): at the left, centred or none, its size and "by <her author>" under it (a web page's alone: Markdown and plain text have no look to set)
  const set = chosen.find((p) => p.titleAt || p.titleSize || p.byline);
  const titleAt = set?.titleAt === 'center' || (!set?.titleAt && picks?.nameAt === 'center') ? 'center' : undefined;   // (over centred names the title is centred too)
  const titleCss = format === 'html' ? [titleAt ? 'text-align:center' : '', set?.titleSize ? `font-size:${set.titleSize}pt` : ''].filter(Boolean).join(';') : '';
  const styled = (h: string): string => headStyled(h, titleCss);
  const by = (centre: boolean): string => `<p class="wz-byline" style="text-indent:0;margin:0 0 1em${centre ? ';text-align:center' : ''}">by ${esc(set!.byline!)}</p>`;
  if (title !== null && !coveredTitle(chosen) && set?.titleAt !== 'none') { blocks.push(styled(head(title, 1))); if (set?.byline && format === 'html') blocks.push(by(!!titleAt)); }
  if (plan && plan.rows.length > 0) blocks.push(head(plan.label, base), planBlock(plan, format));
  const counters = { fn: 0, en: 0 };
  const first = new Set<string>();
  const ends: string[] = [];
  for (const p of chosen) {
    if (p.pictured && format !== 'html') continue;
    const laid = layNotes(p, format, counters, first);
    const body = trimTail(laid.body);
    let shown = picks && body ? webParas(p, body, picks) : body;   // her paragraphs as she picked them
    ends.push(...laid.end);
    const name = p.name.trim();
    if (!body && !name && laid.foot.length === 0) continue;
    // her chapter opening, after a name that begins a page (the file's first among them, where no Plan stands over it), or under the title where there is no name
    const q = p as Picking;
    const titled = !!name && !p.bare, begins = titled && ((!begun && !planned) || ended || !!q.ownPage || !!q.fresh || headed);
    if (format === 'html' && q.opening && (titled ? begins : !begun && !planned && title !== null && !coveredTitle(chosen))) shown = openingHtml(shown, q.opening);
    headed = begins && !shown && laid.foot.length === 0;
    const printed = !!shown || laid.foot.length > 0;
    // a break between Sections that would run into each other: the web page's as her typed breaks are set, plain text's and Markdown's an empty line (a Markdown reader shows one only where it is written)
    const stands = !!p.apart && !!ran && printed && !titled && !ran.foot && !p.apart.top && !ended && !picks?.ownPage && !q.ownPage && !q.fresh;
    if (stands && shown) shown = format === 'html' ? `${webScenes('<p class="wz-break" style="text-align:center;text-indent:0">*</p>', picks?.breaks ?? 'space')}\n${shown}` : format === 'md' ? `&nbsp;\n\n${shown}` : `\n${shown}`;
    // HER HEADLINE GOES OUT AS THE TITLE: its first line at the title's size and side, the by-line under it
    if (p.headline && format === 'html' && shown) shown = shown.replace(/<h1[^>]*>[\s\S]*?<\/h1>/, (h) => `${styled(h)}${set?.byline ? by(!!titleAt) : ''}`);
    if (printed || titled) ran = printed ? p.apart : undefined;
    ended = !!q.endsPage;
    if (picks?.ownPage && begun) blocks.push('<div style="break-before:page"></div>');   // (printed, each Section begins a page)
    begun = true;
    if (name && !p.bare) { blocks.push(head(name, base + Math.max(0, Math.min(2, p.level))).replace('>', () => `${nameStyle(picks)}>`).replace(/>/, () => (format === 'html' && headsOwn(p) ? ' data-own-rules="">' : '>'))); }
    if (p.lone && set?.byline && format === 'html' && name && !p.bare) blocks.push(by(picks?.nameAt === 'center'));   // (a lone Page's name is its title)
    if (shown) blocks.push(format === 'html' ? headsIn(shown, !!name && !p.bare, headsOwn(p)) : shown);
    if (laid.foot.length > 0) blocks.push(laid.foot.join('\n'));
  }
  if (ends.length > 0) blocks.push(ends.join('\n'));
  if (attach && attach.items.length > 0) {
    blocks.push(head(attach.label, base));
    attach.items.forEach((a, i) => {
      blocks.push(format === 'html' && i === 0 ? headsIn(head(a.title, base + 1), true, false) : head(a.title, base + 1));
      const w = trimTail(format === 'md' ? a.md : format === 'html' ? webScenes(a.html, picks?.breaks) : a.txt);
      if (w) blocks.push(format === 'html' ? headsIn(w, true, false) : w);
    });
  }
  const text = blocks.join(format === 'html' ? '\n' : '\n\n') + '\n', look = picks ? webLook(picks, (points) => `${points}pt`) : '';
  return { content: look ? `<div style="${look}">\n${text}</div>\n` : text, count: chosen.length };
}
import type { BookPage } from './docKinds';
