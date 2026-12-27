// IMPORT A DRAFT OPENS AN E-BOOK OR A ZIPPED WEB PAGE (EXPORT; Fable, Dec 26: "an .epub of her own", "one saved from Google Docs", whose other way of saving is a zip of a
// web page and its pictures). The zip is read here; the chapter files are joined into one web page and read by the web page reader (html.ts), with the book's own style
// sheets and pictures beside it, so italics said by a class are italics and a note standing in another file is still her note. Nothing in it is run or asked for.
import type { ParseXml } from './docx';
import { readHtml, type ParseHtml } from './html';
import { decodeText } from './text';
import { Refusal, type Block, type Para, type ReadFile } from './types';
import { openZip, type Zip } from './zipRead';

const PART = 16 * 1024 * 1024, PICTURE = 32 * 1024 * 1024;
const IMAGE = /\.(png|jpe?g|gif|webp|bmp)$/i, PAGE = /\.(x?html?)$/i;
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
/** Stands where each chapter file begins, in a paragraph of its own (a character no book writes). */
const HERE = '';

const browserXml: ParseXml = (xml) => new DOMParser().parseFromString(xml, 'application/xml');
const text = async (zip: Zip, name: string): Promise<string | null> => { const b = await zip.read(name, PART); return b ? decodeText(b) : null; };
/** A part of the package as XML: a DOCTYPE is taken off and an entity of its own is refused. */
function xml(source: string, parse: ParseXml): Element {
  if (/<!ENTITY/i.test(source)) throw new Refusal('importNotWhole');
  const doc = parse(source.replace(/<!DOCTYPE[^>[]*(\[[^\]]*\])?>/i, ''));
  const root = doc.documentElement;
  if (!root || root.localName === 'parsererror' || doc.getElementsByTagName('parsererror').length > 0) throw new Refusal('importNotWhole');
  return root;
}
const all = (el: Element, name: string): Element[] => { const out: Element[] = []; const walk = (e: Element) => { for (const c of Array.from(e.children)) { if (c.localName === name) out.push(c); walk(c); } }; walk(el); return out; };
const said = (el: Element | undefined): string => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();
/** `href` from the folder `from` stands in, as a path in the zip. */
const at = (from: string, href: string): string => {
  let h = href.split('#')[0];
  try { h = decodeURIComponent(h); } catch { /* a stray % is a letter */ }
  if (!h) return from;
  const out = h.startsWith('/') ? [] : from.split('/').slice(0, -1);
  for (const step of h.split('/')) { if (step === '..') out.pop(); else if (step && step !== '.') out.push(step); }
  return out.join('/');
};

interface Doc { path: string; label?: string }
interface Book { title: string; docs: Doc[]; css: string[]; cover: string; contents: boolean }

/** What the package says it holds: its name, its chapter files in order with the names its contents give them, its style sheets and its cover. */
async function bookOf(zip: Zip, parse: ParseXml): Promise<Book> {
  const container = await text(zip, 'META-INF/container.xml');
  if (!container) throw new Refusal('importUnread');
  const opfPath = all(xml(container, parse), 'rootfile')[0]?.getAttribute('full-path') ?? '';
  const opfText = opfPath ? await text(zip, opfPath) : null;
  if (!opfText) throw new Refusal('importNotWhole');
  const opf = xml(opfText, parse);
  const items = new Map(all(opf, 'item').map((i) => [i.getAttribute('id') ?? '', { path: at(opfPath, i.getAttribute('href') ?? ''), type: i.getAttribute('media-type') ?? '', props: ` ${i.getAttribute('properties') ?? ''} ` }]));
  const spine = all(opf, 'itemref').filter((r) => r.getAttribute('linear') !== 'no').map((r) => items.get(r.getAttribute('idref') ?? '')).filter((i): i is NonNullable<typeof i> => !!i);
  const nav = [...items.values()].find((i) => i.props.includes(' nav '));
  // a book whose chapters are locked (an e-shop's copy) is refused: fonts alone may be hidden this way and still be read
  const locked = await text(zip, 'META-INF/encryption.xml');
  if (locked && spine.some((i) => locked.includes(i.path.split('/').pop()!))) throw new Refusal('importLocked');
  // the names her contents give the chapters: the newer list, else the older one
  const labels = new Map<string, string>();
  const name = (path: string, label: string) => { if (label && !labels.has(path)) labels.set(path, label); };
  const navText = nav ? await text(zip, nav.path) : null;
  if (navText && nav) for (const m of navText.matchAll(/<a\b[^>]*\bhref\s*=\s*(["'])(.*?)\1[^>]*>([\s\S]*?)<\/a>/g)) name(at(nav.path, m[2]), m[3].replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim());
  const ncx = [...items.values()].find((i) => i.type === 'application/x-dtbncx+xml');
  const ncxText = ncx ? await text(zip, ncx.path) : null;
  if (ncxText && ncx) for (const p of all(xml(ncxText, parse), 'navPoint')) name(at(ncx.path, all(p, 'content')[0]?.getAttribute('src') ?? ''), said(all(p, 'text')[0]));
  const meta = all(opf, 'meta').find((m) => m.getAttribute('name') === 'cover')?.getAttribute('content') ?? '';
  const cover = [...items.entries()].find(([id, i]) => i.props.includes(' cover-image ') || id === meta)?.[1].path ?? '';
  return {
    title: said(all(opf, 'title')[0]),
    docs: spine.filter((i) => i !== nav && PAGE.test(i.path)).map((i) => ({ path: i.path, label: labels.get(i.path) })),
    css: [...items.values()].filter((i) => i.type === 'text/css').map((i) => i.path),
    cover, contents: !!nav && spine.includes(nav),
  };
}

/** A chapter file's own words as they stand in one page: its ids its own, its links into the book pointed there, and nothing left open that XML closes by itself. */
function inPage(source: string, path: string, n: number, order: ReadonlyMap<string, number>): { body: string; style: string } {
  const style = [...source.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join('\n');
  const body = (/<body\b[^>]*>([\s\S]*)<\/body>/i.exec(source)?.[1] ?? source)
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<([a-zA-Z][\w:-]*)((?:\s+[^<>]*?)?)\s*\/>/g, (m, tag: string, rest: string) => (VOID.has(tag.toLowerCase()) ? m : `<${tag}${rest}></${tag}>`))
    .replace(/(\s(?:id|name)\s*=\s*)(["'])(.*?)\2/g, (_m, a: string, q: string, id: string) => `${a}${q}d${n}-${id}${q}`)
    .replace(/(\shref\s*=\s*)(["'])(.*?)\2/g, (m, a: string, q: string, href: string) => {
      if (/^[a-z][\w+.-]*:/i.test(href)) return m;
      const to = order.get(at(path, href));
      return to === undefined ? m : `${a}${q}#d${to}-${href.split('#')[1] ?? ''}${q}`;
    });
  return { body, style };
}

/** A contents line for a front page: it names no chapter of hers. */
const FRONT = /^(?:cover|title(?: page)?|half title|copyright(?: page)?|contents|table of contents)$/i;
const words = (p: Para): string => p.runs.map((r) => r.t).join('').replace(/\s+/g, ' ').trim();
const same = (a: string, b: string): boolean => a.replace(/\s+/g, ' ').trim().toLowerCase() === b.replace(/\s+/g, ' ').trim().toLowerCase();

/** The blocks of each chapter file made hers: a title page's name is the title, a chapter begins a Section under its heading (or the name the contents give it). */
function chapters(parts: Block[][], book: Book): Block[] {
  const out: Block[] = [];
  let begun = false;
  parts.forEach((part, n) => {
    if (!begun && book.title) for (const b of part) if (b.kind === 'p' && b.heading && same(words(b), book.title)) { delete b.heading; b.role = 'title'; }
    const first = part.find((b): b is Para => b.kind === 'p' && words(b) !== '');
    const label = book.docs[n]?.label;
    if (first?.heading) { first.heading = 1; begun = true; }
    else if (label && !FRONT.test(label) && !(book.title && same(label, book.title)) && part.length) {
      if (first && same(words(first), label)) first.heading = 1; else part.unshift({ kind: 'p', heading: 1, runs: [{ t: label }] });
      begun = true;
    }
    if (part.length) part[0].breakBefore = true;
    out.push(...part);
  });
  // chapters that all stand one step down (their one top heading was the title page's) are her chapters
  if (!out.some((b) => b.kind === 'p' && b.heading === 1)) for (const b of out) if (b.kind === 'p' && b.heading && b.heading > 1) b.heading -= 1;
  return out;
}

export async function readEpub(bytes: Uint8Array, opts: { parse?: ParseXml; parseHtml?: ParseHtml } = {}): Promise<ReadFile> {
  const parse = opts.parse ?? browserXml;
  const zip = openZip(bytes);
  const book = await bookOf(zip, parse);
  const order = new Map(book.docs.map((d, i) => [d.path, i]));
  const beside = new Map<string, Uint8Array>();
  for (const name of zip.parts.keys()) if (IMAGE.test(name)) { const data = await zip.read(name, PICTURE); if (data) beside.set(name.split('/').pop()!.toLowerCase(), data); }
  const css: string[] = [];
  for (const path of book.css) css.push((await text(zip, path)) ?? '');
  let covers = 0, lists = 0;
  const bodies: string[] = [];
  for (const [n, doc] of book.docs.entries()) {
    const source = await text(zip, doc.path);
    let { body, style } = inPage(source ?? '', doc.path, n, order);
    css.push(style);
    // the cover's own page holds no words: her cover is a setting of the book, not a picture in it
    const bare = body.replace(/<[^>]*>/g, '').trim() === '';
    if (bare && /<(?:img|image)\b/i.test(body) && (/cover/i.test(doc.path) || (book.cover && body.includes(book.cover.split('/').pop()!)))) { covers += 1; body = ''; }
    // a contents page set among the chapters is the book's list of them, not words of hers
    if (/class\s*=\s*["']contents["']|epub:type\s*=\s*["']toc["']/.test(body)) { lists += 1; body = ''; }
    bodies.push(`<div style="page-break-before: always"><p>${HERE}${n}${HERE}</p>${body}</div>`);
  }
  const page = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${css.join('\n').replace(/<\/style/gi, '')}</style></head><body>${bodies.join('\n')}</body></html>`;
  const got = await readHtml(new TextEncoder().encode(page), { beside, parse: opts.parseHtml });
  const parts: Block[][] = book.docs.map(() => []);
  let n = 0;
  for (const b of got.blocks) {
    const mark = b.kind === 'p' ? new RegExp(`^${HERE}(\\d+)${HERE}$`).exec(words(b)) : null;
    if (mark) n = Number(mark[1]); else parts[n]?.push(b);
  }
  const behind = got.behind;
  if (covers) behind.cover = true;
  if (book.contents || lists) behind.contents += 1;
  return { ...got, blocks: chapters(parts, book), behind, chaptersAlone: false, ...(book.title ? { title: book.title } : {}) };
}

/** A zipped web page (Google Docs' "Web Page"): its one page and the pictures beside it. */
export async function readWebZip(bytes: Uint8Array, opts: { parseHtml?: ParseHtml } = {}): Promise<ReadFile> {
  const zip = openZip(bytes);
  const pages = [...zip.parts.keys()].filter((p) => PAGE.test(p) && !p.startsWith('__MACOSX/')).sort((a, b) => a.split('/').length - b.split('/').length || (zip.parts.get(b)!.size - zip.parts.get(a)!.size));
  if (!pages.length) throw new Refusal('importUnknownKind');
  const page = await zip.read(pages[0], PART);
  const beside = new Map<string, Uint8Array>();
  for (const name of zip.parts.keys()) if (IMAGE.test(name)) { const data = await zip.read(name, PICTURE); if (data) beside.set(name.split('/').pop()!.toLowerCase(), data); }
  return readHtml(page!, { beside, parse: opts.parseHtml });
}

/** Whether a zip is an e-book: a book keeps its `mimetype` first and unpacked, as the format asks, and names its package in META-INF/container.xml (one made carelessly has only that). */
export function isEpub(bytes: Uint8Array): boolean {
  if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) return false;
  if (new TextDecoder('latin1').decode(bytes.subarray(30, 58)) === 'mimetypeapplication/epub+zip') return true;
  try { return openZip(bytes).parts.has('META-INF/container.xml'); } catch { return false; }
}
/** A zip that is no e-book, no Word file and no OpenDocument, but holds a web page. */
export function isWebZip(bytes: Uint8Array): boolean {
  if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) return false;
  try {
    const names = [...openZip(bytes).parts.keys()];
    return !names.some((n) => /^word\/document|^content\.xml$|\.scrivx$/i.test(n)) && names.some((n) => PAGE.test(n));
  } catch { return false; }
}
