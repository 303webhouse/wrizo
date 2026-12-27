// IMPORT REFERENCES, THE PURE HALF (PRESETS-B; Fable accepted the plan Dec 2, 11:14 pm, items 9 to 12; TUTOR-B's Build Bibliography calls the same layout). No store, no React, NO AI, no network.
// It READS what she picked (`.bib`, `.ris`, or a pasted list) and LAYS OUT each entry by code in her style (APA 7, MLA 9, Chicago 18th's bibliography). The layouts are held to twelve PUBLISHED examples, each with its
// source named, in scripts/harness/reorg-references-guides-unit.mjs (Fable, Dec 3: "checked against the guides, not memory"): change a layout there first. Nothing is invented: a field a file does not give is left out of
// the entry and named in `check`. A pasted list is kept line for line as she typed it: free text cannot be safely restyled. Unit-checked in scripts/harness/reorg-references-unit.mjs.

import type { DocStyle } from '../reorg/docKinds';

export type RefKind = 'book' | 'article' | 'chapter' | 'web' | 'other';
export interface Author { family: string; given: string }
export interface Reference {
  kind: RefKind;
  authors: Author[];
  /** a chapter's book editors, a book's editor; with no author they lead the entry, marked as editors */
  editors: Author[];
  year: string;
  /** the month and day where the file gives them (APA, MLA and Chicago write them for a web page; MLA for an article too) */
  month: string;
  day: string;
  title: string;
  /** the journal, the site or the book a chapter is in */
  container: string;
  /** the database it was read in (MLA names it as a second container) */
  database: string;
  publisher: string;
  volume: string;
  issue: string;
  pages: string;
  doi: string;
  url: string;
}
export type RefField = 'authors' | 'year' | 'title' | 'container' | 'publisher';

const empty = (): Reference => ({ kind: 'other', authors: [], editors: [], year: '', month: '', day: '', title: '', container: '', database: '', publisher: '', volume: '', issue: '', pages: '', doi: '', url: '' });
const one = (s: string): string => s.replace(/\s+/g, ' ').trim();
// which entries were read as conference papers: they are set as a chapter is, and no publisher is owed for them (nothing of this is saved)
const PROCEEDINGS = new WeakSet<Reference>();

// A HUGE FILE MUST NOT FREEZE HER PAGE (Fable, Dec 3, 7:51 am): over 2 MB or over 500 entries is refused, whole, with a plain line. The readers below look no further back than a field name's length and never
// across a run of lines, so a strange file is read in a time that grows with its size and no faster.
export const LIMIT_BYTES = 2 * 1024 * 1024;
export const LIMIT_ENTRIES = 500;
export const tooMuch = (bytes: number, entries: number): boolean => bytes > LIMIT_BYTES || entries > LIMIT_ENTRIES;

// ---------------------------------------------------------------- names

/** "Family, Given" or "Given Family" (an organisation written in braces keeps its whole name as the family). */
export function parseAuthor(raw: string): Author {
  const s = one(raw);
  if (!s) return { family: '', given: '' };
  if (s.startsWith('{') && s.endsWith('}')) return { family: s.slice(1, -1).trim(), given: '' };
  if (s.includes(',')) { const [family, ...rest] = s.split(','); return { family: family.trim(), given: rest.join(',').trim() }; }
  const words = s.split(' ');
  if (words.length === 1) return { family: s, given: '' };
  // a lower-case particle ("van", "de la") belongs to the family name
  let at = words.length - 1;
  while (at > 1 && /^[a-z]/.test(words[at - 1])) at -= 1;
  return { family: words.slice(at).join(' '), given: words.slice(0, at).join(' ') };
}

// ---------------------------------------------------------------- BibTeX

const ACCENTS: Record<string, string> = {
  "\\'a": 'á', "\\'e": 'é', "\\'i": 'í', "\\'o": 'ó', "\\'u": 'ú', '\\`a': 'à', '\\`e': 'è', '\\"a': 'ä', '\\"o': 'ö', '\\"u': 'ü', '\\^e': 'ê', '\\^o': 'ô', '\\~n': 'ñ', '\\c{c}': 'ç',
};
// LaTeX as far as it is safe: the common accents, escaped signs, and braces that only protect capitals. A command it does not know stays as written, for her to see.
function untex(v: string): string {
  let s = v;
  s = s.replace(/\{(\\[`'"^~])\{?([a-zA-Z])\}?\}/g, '$1$2').replace(/(\\[`'"^~])\{([a-zA-Z])\}/g, '$1$2');
  for (const [k, ch] of Object.entries(ACCENTS)) { s = s.split(k).join(ch); const up = k.replace(/[a-z](\}?)$/, (m) => m.toUpperCase()); if (up !== k) s = s.split(up).join(ch.toUpperCase()); }
  s = s.replace(/\\([&%$#_])/g, '$1').replace(/---/g, '—').replace(/--/g, '–').replace(/~/g, ' ');
  return one(s.replace(/[{}]/g, ''));
}

/** The value that starts at `i` (a braced group, a quoted string, or a bare word), and where it ends. */
function readValue(s: string, i: number): { value: string; end: number } {
  if (s[i] === '{') {
    let depth = 0, j = i;
    for (; j < s.length; j++) { if (s[j] === '{' && s[j - 1] !== '\\') depth += 1; else if (s[j] === '}' && s[j - 1] !== '\\') { depth -= 1; if (!depth) break; } }
    return { value: s.slice(i + 1, j), end: j + 1 };
  }
  if (s[i] === '"') {
    let depth = 0, j = i + 1;
    for (; j < s.length; j++) { if (s[j] === '{') depth += 1; else if (s[j] === '}') depth -= 1; else if (s[j] === '"' && !depth && s[j - 1] !== '\\') break; }
    return { value: s.slice(i + 1, j), end: j + 1 };
  }
  const m = /[^,}\s]*/.exec(s.slice(i));
  return { value: m ? m[0] : '', end: i + (m ? m[0].length : 0) };
}

/** A BibTeX name list, split at " and " outside braces, so an organisation's own "and" stays. */
function authorsOf(value: string | undefined): Author[] {
  const names: string[] = [];
  let depth = 0, from = 0;
  const raw = (value || '').replace(/\s+/g, ' ');
  for (let i = 0; i < raw.length; i++) {
    if (raw[i] === '{') depth += 1; else if (raw[i] === '}') depth -= 1;
    else if (!depth && raw.startsWith(' and ', i)) { names.push(raw.slice(from, i)); from = i + 5; i += 4; }
  }
  names.push(raw.slice(from));
  return names.map((n) => one(n)).filter((n) => n && n !== 'others').map((n) => { const a = parseAuthor(n); return { family: untex(a.family), given: untex(a.given) }; });
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** A month as its number, from "2", "02", "feb" or "February"; '' for anything else (a season is not a month). */
function monthOf(v: string): string {
  const s = v.trim().replace(/[{}"]/g, '').toLowerCase();
  if (/^\d{1,2}$/.test(s)) return Number(s) >= 1 && Number(s) <= 12 ? String(Number(s)) : '';
  const i = s.length >= 3 ? MONTHS.findIndex((m) => m.toLowerCase().startsWith(s)) : -1;
  return i < 0 ? '' : String(i + 1);
}
/** "2002-08-16", "2002/08/16/", "2002-08": the year, and the month and day where given. */
function dateOf(v: string): { year: string; month: string; day: string } {
  const m = /(\d{4})(?:[-/](\d{1,2}))?(?:[-/](\d{1,2}))?/.exec(v);
  if (!m) return { year: '', month: '', day: '' };
  const month = m[2] ? monthOf(m[2]) : '';
  return { year: m[1], month, day: month && m[3] ? String(Number(m[3])) : '' };
}

const BIB_KIND: Record<string, RefKind> = { book: 'book', booklet: 'book', article: 'article', inbook: 'chapter', incollection: 'chapter', inproceedings: 'chapter', conference: 'chapter', online: 'web', electronic: 'web', www: 'web' };

export function parseBibtex(text: string): Reference[] {
  const out: Reference[] = [];
  const head = /@([a-zA-Z]+)\s*\{/g;
  let m: RegExpExecArray | null;
  while ((m = head.exec(text))) {
    const type = m[1].toLowerCase();
    const whole = readValue(text, m.index + m[0].length - 1);
    head.lastIndex = whole.end;
    if (type === 'comment' || type === 'preamble' || type === 'string') continue;
    const body = whole.value;
    const fields: Record<string, string> = {};
    const field = /([a-zA-Z][\w-]{0,60})\s*=\s*/g;
    let f: RegExpExecArray | null;
    while ((f = field.exec(body))) {
      const v = readValue(body, f.index + f[0].length);
      fields[f[1].toLowerCase()] = v.value;
      field.lastIndex = v.end;
    }
    const r = empty();
    r.kind = BIB_KIND[type] ?? (fields.url && !fields.journal && !fields.publisher ? 'web' : 'other');
    if (type === 'inproceedings' || type === 'conference') PROCEEDINGS.add(r);
    r.authors = authorsOf(fields.author);
    r.editors = authorsOf(fields.editor);
    const date = dateOf(fields.date || '');
    r.year = date.year || (/\d{4}/.exec(fields.year || '') || [''])[0];
    r.month = date.month || monthOf(fields.month || '');
    r.day = date.day || (/^\d{1,2}$/.test((fields.day || '').trim()) ? String(Number(fields.day)) : '');
    r.database = untex(fields.database || '');
    r.title = untex(fields.title || '');
    r.container = untex(fields.journal || fields.journaltitle || fields.booktitle || fields.website || fields.organization || '');
    r.publisher = untex(fields.publisher || fields.school || fields.institution || '');
    r.volume = untex(fields.volume || '');
    r.issue = untex(fields.number || fields.issue || '');
    r.pages = untex(fields.pages || '').replace(/-+/g, '–');
    r.doi = untex(fields.doi || '').replace(/^https?:\/\/(dx\.)?doi\.org\//i, '');
    r.url = (fields.url || fields.howpublished || '').replace(/\\url\{|\}$/g, '').replace(/[{}\\]/g, '').trim();
    if (!/^https?:\/\//i.test(r.url)) r.url = '';
    if (r.title || r.authors.length || r.editors.length) out.push(r);
  }
  return out;
}

// ---------------------------------------------------------------- RIS

const RIS_KIND: Record<string, RefKind> = { BOOK: 'book', EBOOK: 'book', JOUR: 'article', JFULL: 'article', MGZN: 'article', NEWS: 'article', CHAP: 'chapter', CONF: 'chapter', CPAPER: 'chapter', ELEC: 'web', WEB: 'web', BLOG: 'web' };

export function parseRis(text: string): Reference[] {
  const out: Reference[] = [];
  let r: Reference | null = null;
  let start = '', end = '';
  const close = () => {
    if (r && (r.title || r.authors.length || r.editors.length)) { r.pages = start && end && start !== end ? `${start}–${end}` : start; out.push(r); }
    r = null; start = ''; end = '';
  };
  for (const line of text.split(/\r\n|\r|\n/)) {
    const m = /^([A-Z][A-Z0-9]) {1,2}- ?(.*)$/.exec(line);
    if (!m) continue;
    const [, tag, rawValue] = m;
    const v = one(rawValue);
    if (tag === 'TY') { close(); r = empty(); r.kind = RIS_KIND[v] ?? 'other'; if (v === 'CONF' || v === 'CPAPER') PROCEEDINGS.add(r); continue; }
    if (!r) continue;
    if (tag === 'ER') close();
    else if ((tag === 'AU' || tag === 'A1') && v) r.authors.push(parseAuthor(v));
    else if ((tag === 'ED' || (tag === 'A2' && (r.kind === 'chapter' || r.kind === 'book'))) && v) r.editors.push(parseAuthor(v));
    else if (tag === 'PY' || tag === 'Y1' || tag === 'DA') { const d = dateOf(v); r.year = r.year || d.year; if (d.month && !r.month) { r.month = d.month; r.day = d.day; } }
    else if (tag === 'DB' || tag === 'DP') r.database = r.database || v;
    else if (tag === 'TI' || tag === 'T1') r.title = r.title || v;
    else if (tag === 'T2' || tag === 'JO' || tag === 'JF') r.container = r.container || v;
    else if (tag === 'PB') r.publisher = v;
    else if (tag === 'VL') r.volume = v;
    else if (tag === 'IS') r.issue = v;
    else if (tag === 'SP') start = v;
    else if (tag === 'EP') end = v;
    else if (tag === 'DO') r.doi = v.replace(/^https?:\/\/(dx\.)?doi\.org\//i, '');
    else if (tag === 'UR') r.url = r.url || (/^https?:\/\//i.test(v) ? v : '');
  }
  close();
  return out;
}

/** What a picked file is, by what it holds (a `.txt` of RIS or BibTeX reads as what it is); null for neither. */
export function readReferences(text: string): Reference[] | null {
  if (/^[ \t]*TY {1,2}- /m.test(text)) return parseRis(text);
  if (/@[a-zA-Z]+\s*\{/.test(text)) return parseBibtex(text);
  return null;
}

/** A pasted list: one entry per line, kept as typed (blank lines dropped). */
export const pastedEntries = (text: string): string[] => text.split(/\r\n|\r|\n/).map((l) => l.trim()).filter(Boolean);

// ---------------------------------------------------------------- layout

/** The styles an entry is laid out in. With no style guide it is MLA; AP has no list of sources. */
export type LayoutStyle = 'apa' | 'mla' | 'chicago';
export const layoutStyleFor = (style: DocStyle): LayoutStyle | null => (style === 'ap' ? null : style === 'none' ? 'mla' : style);

const initials = (given: string): string => given.split(/\s+/).filter(Boolean).map((w) => w.split('-').map((p) => (p ? `${p[0].toUpperCase()}.` : '')).join('-')).join(' ');
const dot = (s: string): string => (s && !/[.?!]["”*]*$/.test(s) ? `${s}.` : s);
const italic = (s: string): string => (s ? `*${s}*` : '');
const quoted = (s: string): string => (s ? `"${/[.?!]$/.test(s) ? s : `${s}.`}"` : '');
const inverted = (a: Author): string => (a.given ? `${a.family}, ${a.given}` : a.family);
const natural = (a: Author): string => (a.given ? `${a.given} ${a.family}` : a.family);
const link = (r: Reference): string => (r.doi ? `https://doi.org/${r.doi}` : r.url);

const initialsFirst = (a: Author): string => (a.given ? `${initials(a.given)} ${a.family}` : a.family);
/** "A", "A and B", "A, B, and C" (Chicago and MLA's way of joining). */
const andList = (names: string[], amp = false): string => {
  const and = amp ? '&' : 'and';
  if (names.length < 2) return names[0] || '';
  if (names.length === 2) return amp ? `${names[0]} ${and} ${names[1]}` : `${names[0]} ${and} ${names[1]}`;
  return `${names.slice(0, -1).join(', ')}, ${and} ${names[names.length - 1]}`;
};

function authorsText(style: LayoutStyle, authors: Author[]): string {
  if (!authors.length) return '';
  if (style === 'apa') {
    const names = authors.map((a) => (a.given ? `${a.family}, ${initials(a.given)}` : a.family));
    if (names.length === 1) return names[0];
    if (names.length > 20) return `${names.slice(0, 19).join(', ')}, . . . ${names[names.length - 1]}`;
    return `${names.slice(0, -1).join(', ')}, & ${names[names.length - 1]}`;
  }
  if (style === 'mla') {
    if (authors.length === 1) return inverted(authors[0]);
    if (authors.length === 2) return `${inverted(authors[0])}, and ${natural(authors[1])}`;
    return `${inverted(authors[0])}, et al`;
  }
  const names = authors.map((a, i) => (i ? natural(a) : inverted(a)));
  if (names.length === 1) return names[0];
  // Chicago 18th: a bibliography lists up to six; with more, the first three
  if (names.length > 6) return `${names.slice(0, 3).join(', ')}, et al`;
  return names.length === 2 ? `${names[0]}, and ${names[1]}` : `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
}

/** The editors as they stand beside a title ("In ... (Eds.)", "edited by ..."): given names first. */
function editorsText(style: LayoutStyle, editors: Author[]): string {
  if (!editors.length) return '';
  if (style === 'apa') return andList(editors.map(initialsFirst), true);
  if (style === 'mla' && editors.length > 2) return `${natural(editors[0])} et al.`;
  return andList(editors.map(natural));
}
/** The editors LEADING an entry that has no author, marked as editors. */
function editorsLead(style: LayoutStyle, editors: Author[]): string {
  const names = authorsText(style, editors);
  const plural = editors.length > 1 ? 's' : '';
  if (style === 'apa') return `${names} (Ed${plural}.)`;
  return style === 'mla' ? `${names}, editor${plural}` : `${names}, ed${plural}`;
}

const bare = (url: string): string => url.replace(/^https?:\/\//i, '');
const MLA_MONTH = ['Jan.', 'Feb.', 'Mar.', 'Apr.', 'May', 'June', 'July', 'Aug.', 'Sept.', 'Oct.', 'Nov.', 'Dec.'];
/** The date as each style writes it, as full as the file gave it. */
function dateText(r: Reference, style: LayoutStyle): string {
  if (!r.year) return '';
  const m = Number(r.month);
  if (!m) return r.year;
  if (style === 'apa') return `${r.year}, ${MONTHS[m - 1]}${r.day ? ` ${r.day}` : ''}`;
  if (style === 'mla') return `${r.day ? `${r.day} ` : ''}${MLA_MONTH[m - 1]} ${r.year}`;
  return `${MONTHS[m - 1]}${r.day ? ` ${r.day},` : ''} ${r.year}`;
}

/** One entry, laid out, and the fields she should check because the file did not give them. */
export function layOut(r: Reference, style: LayoutStyle): { text: string; check: RefField[] } {
  const check: RefField[] = [];
  const edited = r.authors.length > 0 || r.kind === 'chapter' ? editorsText(style, r.editors) : '';
  if (!r.authors.length && !(r.editors.length && r.kind !== 'chapter')) check.push('authors');
  if (!r.year) check.push('year');
  if (!r.title) check.push('title');
  if ((r.kind === 'article' || r.kind === 'chapter') && !r.container) check.push('container');
  if ((r.kind === 'book' || (r.kind === 'chapter' && !PROCEEDINGS.has(r))) && !r.publisher) check.push('publisher');
  const who = r.authors.length ? authorsText(style, r.authors) : r.editors.length && r.kind !== 'chapter' ? editorsLead(style, r.editors) : '';
  // a work with its own volume (a book, a site) wears its title in italics; a part of one (an article, a chapter, a page) does not
  const whole = r.kind === 'book' || (r.kind === 'other' && !r.container);
  const out: string[] = [];
  const push = (s: string) => { if (s) out.push(s); };
  if (style === 'apa') {
    const date = r.year ? `(${r.kind === 'web' ? dateText(r, style) : r.year}).` : '(n.d.).';
    const title = whole || r.kind === 'web' ? italic(r.title) : r.title;
    const beside = whole && edited ? ` (${edited}, Ed${r.editors.length > 1 ? 's' : ''}.)` : '';
    if (who) { push(dot(who)); push(date); push(dot(`${title}${beside}`)); } else { push(dot(`${title}${beside}`)); push(date); }
    if (r.kind === 'article') push(dot([italic(r.container), r.volume ? `${italic(r.volume)}${r.issue ? `(${r.issue})` : ''}` : r.issue ? `(${r.issue})` : '', r.pages].filter(Boolean).join(', ')));
    else if (r.kind === 'chapter') {
      const eds = edited ? `${edited} (Ed${r.editors.length > 1 ? 's' : ''}.), ` : '';
      push(dot(r.container ? `In ${eds}${italic(r.container)}${r.pages ? ` (pp. ${r.pages})` : ''}` : ''));
      push(dot(r.publisher));
    } else {
      // APA leaves the site out when it is the author
      const sameAsAuthor = r.authors.length === 1 && !r.authors[0].given && r.authors[0].family.toLowerCase() === r.container.toLowerCase();
      if (r.kind === 'web' && !sameAsAuthor) push(dot(r.container));
      if (r.kind !== 'web') push(dot(r.publisher));
    }
    push(link(r));
  } else if (style === 'mla') {
    push(dot(who));
    push(whole ? dot(italic(r.title)) : quoted(r.title));
    const address = r.doi ? link(r) : bare(r.url);
    const rest = [
      r.kind === 'book' || r.kind === 'other' ? (whole ? '' : italic(r.container)) : italic(r.container),
      edited ? `${whole ? 'Edited by' : 'edited by'} ${edited}` : '',
      r.volume ? `vol. ${r.volume}` : '', r.issue ? `no. ${r.issue}` : '',
      r.kind === 'article' || r.kind === 'web' ? '' : r.publisher,
      r.kind === 'article' || r.kind === 'web' ? dateText(r, style) : r.year,
      r.pages ? `${/[–-]/.test(r.pages) ? 'pp.' : 'p.'} ${r.pages}` : '',
      r.database ? '' : address,
    ].filter(Boolean).join(', ');
    push(dot(rest));
    // a database is a second container of its own, after the first
    const second = r.database ? italic(r.database) : '';
    if (second) push(dot([second, address].filter(Boolean).join(', ')));
  } else {
    push(dot(who));
    push(whole ? dot(italic(r.title)) : quoted(r.title));
    if (r.kind === 'article') {
      const journal = [italic(r.container), r.volume].filter(Boolean).join(' ');
      const head = [journal, r.issue ? `no. ${r.issue}` : ''].filter(Boolean).join(', ');
      push(dot(`${head}${r.year ? ` (${r.year})` : ''}${r.pages ? `: ${r.pages}` : ''}`.trim()));
    } else if (r.kind === 'chapter') {
      push(dot(r.container ? `In ${[italic(r.container), edited ? `edited by ${edited}` : '', r.pages].filter(Boolean).join(', ')}` : ''));
      push(dot([r.publisher, r.year].filter(Boolean).join(', ')));
    } else if (r.kind === 'web') {
      push(dot(r.container));
      push(r.year ? dot(`Published ${dateText(r, style)}`) : '');
    } else {
      push(edited ? dot(`Edited by ${edited}`) : '');
      push(dot([r.publisher, r.year].filter(Boolean).join(', ')));
    }
    push(link(r) ? dot(link(r)) : '');
  }
  return { text: one(out.join(' ')), check };
}

/** The order a list of sources keeps (a dissertation walk, Dec 26: one author's books stood by year in MLA, with a book written with another between them). By the first author, family then given; what they
 *  wrote alone before what they wrote with others; then by title (MLA, Chicago) or by year (APA). A work with no author goes by its title. "A", "An" and "The" are not read. */
export const sortKey = (r: Reference, style?: LayoutStyle): string => {
  const who = r.authors[0], title = r.title.replace(/^\s*(a|an|the)\s+/i, ''), rest = style === 'apa' ? `${r.year} ${title}` : `${title} ${r.year}`;
  return one(who ? `${who.family}, ${who.given} ${r.authors.length > 1 ? `1 ${r.authors[1].family}` : '0'} ${rest}` : `${title} ${r.year}`).toLowerCase();
};
/** Entries that would read exactly as one above them: she is shown them unticked. */
export const sameAsAbove = (lines: readonly string[]): Set<number> => new Set(lines.flatMap((line, i) => (lines.indexOf(line) < i ? [i] : [])));

/** The card a reference becomes among her Sources: its title first, its details under it as plain lines. */
export function cardText(r: Reference): string {
  return [r.title || r.authors[0]?.family || '', r.authors.map(inverted).join('; '), r.year, r.container, r.publisher, [r.volume, r.issue].filter(Boolean).join('.'), r.pages, link(r)].filter(Boolean).join('\n');
}
