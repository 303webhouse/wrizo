// IMPORT REFERENCES, THE PURE HALF (PRESETS-B; Fable accepted the plan Dec 2, 11:14 pm, items 9 to 12; TUTOR-B's Build Bibliography calls the same layout). No store, no React, NO AI, no network.
// It READS what she picked (`.bib`, `.ris`, or a pasted list) and LAYS OUT each entry by code in her style (APA 7, MLA 9, Chicago's bibliography). Nothing is invented: a field a file does not give is left out of
// the entry and named in `check`. A pasted list is kept line for line as she typed it: free text cannot be safely restyled. Unit-checked in scripts/harness/reorg-references-unit.mjs.

import type { DocStyle } from '../reorg/docKinds';

export type RefKind = 'book' | 'article' | 'chapter' | 'web' | 'other';
export interface Author { family: string; given: string }
export interface Reference {
  kind: RefKind;
  authors: Author[];
  year: string;
  title: string;
  /** the journal, the site or the book a chapter is in */
  container: string;
  publisher: string;
  volume: string;
  issue: string;
  pages: string;
  doi: string;
  url: string;
}
export type RefField = 'authors' | 'year' | 'title' | 'container' | 'publisher';

const empty = (): Reference => ({ kind: 'other', authors: [], year: '', title: '', container: '', publisher: '', volume: '', issue: '', pages: '', doi: '', url: '' });
const one = (s: string): string => s.replace(/\s+/g, ' ').trim();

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
    const field = /([a-zA-Z][\w-]*)\s*=\s*/g;
    let f: RegExpExecArray | null;
    while ((f = field.exec(body))) {
      const v = readValue(body, f.index + f[0].length);
      fields[f[1].toLowerCase()] = v.value;
      field.lastIndex = v.end;
    }
    const r = empty();
    r.kind = BIB_KIND[type] ?? (fields.url && !fields.journal && !fields.publisher ? 'web' : 'other');
    // split on " and " outside braces, so an organisation's own "and" stays
    const names: string[] = [];
    let depth = 0, from = 0;
    const raw = (fields.author || fields.editor || '').replace(/\s+/g, ' ');
    for (let i = 0; i < raw.length; i++) {
      if (raw[i] === '{') depth += 1; else if (raw[i] === '}') depth -= 1;
      else if (!depth && raw.startsWith(' and ', i)) { names.push(raw.slice(from, i)); from = i + 5; i += 4; }
    }
    names.push(raw.slice(from));
    r.authors = names.map((n) => one(n)).filter((n) => n && n !== 'others').map((n) => { const a = parseAuthor(n); return { family: untex(a.family), given: untex(a.given) }; });
    r.year = (/\d{4}/.exec(fields.year || fields.date || '') || [''])[0];
    r.title = untex(fields.title || '');
    r.container = untex(fields.journal || fields.journaltitle || fields.booktitle || fields.website || fields.organization || '');
    r.publisher = untex(fields.publisher || fields.school || fields.institution || '');
    r.volume = untex(fields.volume || '');
    r.issue = untex(fields.number || fields.issue || '');
    r.pages = untex(fields.pages || '').replace(/-+/g, '–');
    r.doi = untex(fields.doi || '').replace(/^https?:\/\/(dx\.)?doi\.org\//i, '');
    r.url = (fields.url || fields.howpublished || '').replace(/\\url\{|\}$/g, '').replace(/[{}\\]/g, '').trim();
    if (!/^https?:\/\//i.test(r.url)) r.url = '';
    if (r.title || r.authors.length) out.push(r);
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
    if (r && (r.title || r.authors.length)) { r.pages = start && end && start !== end ? `${start}–${end}` : start; out.push(r); }
    r = null; start = ''; end = '';
  };
  for (const line of text.split(/\r\n|\r|\n/)) {
    const m = /^([A-Z][A-Z0-9]) {1,2}- ?(.*)$/.exec(line);
    if (!m) continue;
    const [, tag, rawValue] = m;
    const v = one(rawValue);
    if (tag === 'TY') { close(); r = empty(); r.kind = RIS_KIND[v] ?? 'other'; continue; }
    if (!r) continue;
    if (tag === 'ER') close();
    else if ((tag === 'AU' || tag === 'A1') && v) r.authors.push(parseAuthor(v));
    else if (tag === 'PY' || tag === 'Y1' || (tag === 'DA' && !r.year)) r.year = r.year || (/\d{4}/.exec(v) || [''])[0];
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
  if (/^\s*TY {1,2}- /m.test(text)) return parseRis(text);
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
  if (names.length > 10) return `${names.slice(0, 7).join(', ')}, et al`;
  return names.length === 2 ? `${names[0]}, and ${names[1]}` : `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
}

/** One entry, laid out, and the fields she should check because the file did not give them. */
export function layOut(r: Reference, style: LayoutStyle): { text: string; check: RefField[] } {
  const check: RefField[] = [];
  if (!r.authors.length) check.push('authors');
  if (!r.year) check.push('year');
  if (!r.title) check.push('title');
  if ((r.kind === 'article' || r.kind === 'chapter') && !r.container) check.push('container');
  if ((r.kind === 'book' || r.kind === 'chapter') && !r.publisher) check.push('publisher');
  const who = authorsText(style, r.authors);
  // a work with its own volume (a book, a site) wears its title in italics; a part of one (an article, a chapter, a page) does not
  const whole = r.kind === 'book' || (r.kind === 'other' && !r.container);
  const out: string[] = [];
  const push = (s: string) => { if (s) out.push(s); };
  if (style === 'apa') {
    const date = r.year ? `(${r.year}).` : '(n.d.).';
    const title = whole || r.kind === 'web' ? italic(r.title) : r.title;
    if (who) { push(dot(who)); push(date); push(dot(title)); } else { push(dot(title)); push(date); }
    if (r.kind === 'article') push(dot([italic(r.container), r.volume ? `${italic(r.volume)}${r.issue ? `(${r.issue})` : ''}` : r.issue ? `(${r.issue})` : '', r.pages].filter(Boolean).join(', ')));
    else if (r.kind === 'chapter') { push(dot(r.container ? `In ${italic(r.container)}${r.pages ? ` (pp. ${r.pages})` : ''}` : '')); push(dot(r.publisher)); }
    else { if (r.kind === 'web') push(dot(r.container)); push(dot(r.publisher)); }
    push(link(r));
  } else if (style === 'mla') {
    push(dot(who));
    push(whole ? dot(italic(r.title)) : quoted(r.title));
    const rest = [
      r.kind === 'book' || r.kind === 'other' ? (whole ? '' : italic(r.container)) : italic(r.container),
      r.volume ? `vol. ${r.volume}` : '', r.issue ? `no. ${r.issue}` : '',
      r.kind === 'article' ? '' : r.publisher, r.year, r.pages ? `${/[–-]/.test(r.pages) ? 'pp.' : 'p.'} ${r.pages}` : '', link(r),
    ].filter(Boolean).join(', ');
    push(dot(rest));
  } else {
    push(dot(who));
    push(whole ? dot(italic(r.title)) : quoted(r.title));
    if (r.kind === 'article') {
      const journal = [italic(r.container), r.volume].filter(Boolean).join(' ');
      const head = [journal, r.issue ? `no. ${r.issue}` : ''].filter(Boolean).join(', ');
      push(dot(`${head}${r.year ? ` (${r.year})` : ''}${r.pages ? `: ${r.pages}` : ''}`.trim()));
    } else if (r.kind === 'chapter') {
      push(dot(r.container ? `In ${italic(r.container)}${r.pages ? `, ${r.pages}` : ''}` : ''));
      push(dot([r.publisher, r.year].filter(Boolean).join(', ')));
    } else {
      if (r.kind === 'web') push(dot(r.container));
      push(dot([r.publisher, r.year].filter(Boolean).join(', ')));
    }
    push(link(r) ? dot(link(r)) : '');
  }
  return { text: one(out.join(' ')), check };
}

/** The order a list of sources keeps: by the first author's family name, a work with none by its title. */
export const sortKey = (r: Reference): string => one(`${r.authors[0]?.family || r.title.replace(/^(a|an|the)\s+/i, '')} ${r.year}`).toLowerCase();

/** The card a reference becomes among her Sources: its title first, its details under it as plain lines. */
export function cardText(r: Reference): string {
  return [r.title || r.authors[0]?.family || '', r.authors.map(inverted).join('; '), r.year, r.container, r.publisher, [r.volume, r.issue].filter(Boolean).join('.'), r.pages, link(r)].filter(Boolean).join('\n');
}
