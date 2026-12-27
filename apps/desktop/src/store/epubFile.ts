// AN E-BOOK (.epub), the package alone (EXPORT; Fable, Dec 24: "To Read on a Phone or Kindle"). EPUB 3, one file a Section, in What Goes In's order, with a toc.ncx for old readers.
// What goes in each chapter is reorg/publishEpub.ts's; this file only lays the package around it. Pure: chapters in, bytes out (store/zipStore.ts).
//   - `mimetype` is first and stored, as the format asks; the rest is stored too (the words are small, and the app carries no library to squeeze them).
//   - The book's id is worked out from the Page's own, so a new export takes the old one's place on her reader. Nothing new is saved.
//   - A cover she picks (Fable, Dec 26) is named every way a reader knows one: the picture marked `cover-image`, a cover page first, and the old `meta name="cover"`.
//   - Margins, spacing, page numbers, headers and type are the reader's device's: the style sheet sets none of them,
//     but for what she picks herself in the Export window (Dec 25): her face, size, spacing and paragraphs.
import { zipStore, type ZipFile } from './zipStore';

export interface BookImage { name: string; data: Uint8Array }
export interface BookChapter {
  /** the body's own markup, well-formed XHTML; a link to another chapter names its file (chapterFile) */
  body: string;
  /** what the contents lists it as; '' leaves it out of the contents (a Section with no name) */
  toc: string;
  /** 0 to 2 */
  level: number;
}
export interface BookCover { data: Uint8Array; w: number; h: number }
export interface Book {
  /** what the id is worked out from: the Page's (a made Doc's set) own id */
  seed: string;
  title: string;
  /** '' : none is named */
  author: string;
  chapters: readonly BookChapter[];
  images: readonly BookImage[];
  /** a JPEG of hers for the shelf and the first screen */
  cover?: BookCover;
  /** her picks for the whole document, where she made them (reorg/docFormat.ts): rules after the book's own, and the files of an open face she chose */
  css?: string;
  /** a head's room (Fable, Dec 27: reorg/publishingText.ts HEAD_CSS): before the title page's own rules, which keep theirs */
  heads?: string;
  fonts?: readonly BookImage[];
}

export const chapterFile = (i: number): string => `s${String(i + 1).padStart(3, '0')}.xhtml`;

const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** XML holds no control character but the tab and the line ends, and no half of a pair. */
export const xmlSafe = (s: string): string => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, '');

/** A name for the book made from the Page's own id: the same Page gives the same one every time (a UUID of the custom kind, four mixed lanes of FNV-1a). */
export function bookId(seed: string): string {
  let hex = '';
  for (let lane = 0; lane < 4; lane++) {
    let h = 0x811c9dc5;
    const s = `${lane}:${seed}`;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
    h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16;
    hex += (h >>> 0).toString(16).padStart(8, '0');
  }
  const variant = '89ab'[parseInt(hex[16]!, 16) & 3];
  return `urn:uuid:${hex.slice(0, 8)}-${hex.slice(8, 12)}-8${hex.slice(13, 16)}-${variant}${hex.slice(17, 20)}-${hex.slice(20)}`;
}

const CSS = [
  'img{max-width:100%;height:auto}',
  'figure{margin:1em 0}', 'figure p{margin:.2em 0}', 'figure img{display:block;margin:0 auto}',
  'table{border-collapse:collapse}', 'th,td{padding:.2em .6em;text-align:left;vertical-align:top}', '.num{text-align:right}',
  'thead tr{border-top:1px solid;border-bottom:1px solid}', 'tbody tr:last-child{border-bottom:1px solid}',
  '.cast{clear:both;margin:0 0 1em}', '.face{float:left;width:4.5em;height:6em;margin:0 1em .25em 0}',
  '.contents{list-style:none;padding-left:0}',
  '.ends{margin-top:2em;border-top:1px solid;padding-top:.5em}',
].join('\n') + '\n';
// her Title Page's own, after a head's room (above), so that they are what its lines keep
const TITLE_CSS = ['.tp-contact{text-align:left}', '.tp-words{text-align:right}', '.tp-mid{text-align:center}', 'h1.tp-mid{margin-top:40%}'].join('\n') + '\n';

const XML = '<?xml version="1.0" encoding="UTF-8"?>\n';
const NS = 'xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"';
const document_ = (title: string, body: string): string =>
  `${XML}<!DOCTYPE html>\n<html ${NS} lang="en" xml:lang="en">\n<head>\n<meta charset="utf-8"/>\n<title>${esc(title)}</title>\n<link rel="stylesheet" type="text/css" href="style.css"/>\n</head>\n<body>\n${body}\n</body>\n</html>\n`;

const COVER_IMAGE = 'images/cover.jpg', COVER_PAGE = 'cover.xhtml';
/** The first screen: her picture whole, as large as the screen lets it be (an SVG, which every reader scales; the manifest says so). */
const coverPage = (title: string, c: BookCover): string =>
  `${XML}<!DOCTYPE html>\n<html ${NS} lang="en" xml:lang="en">\n<head>\n<meta charset="utf-8"/>\n<title>${esc(title)}</title>\n<style type="text/css">html,body{margin:0;padding:0;height:100%}svg{display:block}</style>\n</head>\n<body epub:type="cover">\n<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" version="1.1" width="100%" height="100%" viewBox="0 0 ${c.w} ${c.h}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(title)}">\n<image width="${c.w}" height="${c.h}" xlink:href="${COVER_IMAGE}"/>\n</svg>\n</body>\n</html>\n`;

interface Row { title: string; file: string; depth: number }

/** The contents: the named chapters, each no more than one step under the one above it. With none named, the book's own name leads to its start (a contents may not be empty). */
function contentsOf(book: Book): Row[] {
  const rows: Row[] = [];
  book.chapters.forEach((c, i) => {
    const title = c.toc.trim();
    if (title) rows.push({ title, file: chapterFile(i), depth: rows.length ? Math.max(0, Math.min(c.level, rows[rows.length - 1]!.depth + 1)) : 0 });
  });
  return rows.length ? rows : [{ title: book.title, file: chapterFile(0), depth: 0 }];
}

function navList(rows: readonly Row[]): string {
  let out = '<ol>', depth = 0;
  rows.forEach((r, k) => {
    if (k > 0) out += r.depth > depth ? '<ol>' : '</li>' + '</ol></li>'.repeat(depth - r.depth);
    out += `<li><a href="${r.file}">${esc(r.title)}</a>`;
    depth = r.depth;
  });
  return out + '</li>' + '</ol></li>'.repeat(depth) + '</ol>';
}

function ncxPoints(rows: readonly Row[]): string {
  let out = '', depth = 0;
  rows.forEach((r, k) => {
    if (k > 0 && r.depth <= depth) out += '</navPoint>'.repeat(depth - r.depth + 1);
    out += `<navPoint id="n${k + 1}" playOrder="${k + 1}"><navLabel><text>${esc(r.title)}</text></navLabel><content src="${r.file}"/>`;
    depth = r.depth;
  });
  return out + '</navPoint>'.repeat(depth + 1);
}

export function epubFile(book: Book, at: Date = new Date()): Uint8Array {
  const id = bookId(book.seed);
  const title = xmlSafe(book.title).trim() || 'Untitled';
  const rows = contentsOf({ ...book, title });
  const items = [
    '<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>',
    '<item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>',
    '<item id="css" href="style.css" media-type="text/css"/>',
    ...(book.cover ? [`<item id="cover-image" href="${COVER_IMAGE}" media-type="image/jpeg" properties="cover-image"/>`, `<item id="cover" href="${COVER_PAGE}" media-type="application/xhtml+xml" properties="svg"/>`] : []),
    ...book.chapters.map((_, i) => `<item id="s${i + 1}" href="${chapterFile(i)}" media-type="application/xhtml+xml"/>`),
    ...book.images.map((im, i) => `<item id="i${i + 1}" href="${esc(im.name)}" media-type="image/jpeg"/>`),
    ...(book.fonts ?? []).map((f, i) => `<item id="f${i + 1}" href="${esc(f.name)}" media-type="font/woff"/>`),
  ];
  const opf = `${XML}<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="book-id" xml:lang="en">\n<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">\n<dc:identifier id="book-id">${id}</dc:identifier>\n<dc:title>${esc(title)}</dc:title>\n<dc:language>en</dc:language>\n${book.author.trim() ? `<dc:creator>${esc(xmlSafe(book.author).trim())}</dc:creator>\n` : ''}<meta property="dcterms:modified">${at.toISOString().replace(/\.\d+Z$/, 'Z')}</meta>\n${book.cover ? '<meta name="cover" content="cover-image"/>\n' : ''}</metadata>\n<manifest>\n${items.join('\n')}\n</manifest>\n<spine toc="ncx">\n${book.cover ? '<itemref idref="cover"/>\n' : ''}${book.chapters.map((_, i) => `<itemref idref="s${i + 1}"/>`).join('\n')}\n</spine>\n</package>\n`;
  const nav = document_(title, `<nav epub:type="toc" id="toc">\n${navList(rows)}\n</nav>`);
  const ncx = `${XML}<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1">\n<head>\n<meta name="dtb:uid" content="${id}"/>\n</head>\n<docTitle><text>${esc(title)}</text></docTitle>\n<navMap>\n${ncxPoints(rows)}\n</navMap>\n</ncx>\n`;
  const container = `${XML}<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">\n<rootfiles><rootfile full-path="EPUB/package.opf" media-type="application/oebps-package+xml"/></rootfiles>\n</container>\n`;
  const enc = new TextEncoder();
  const file = (name: string, text: string): ZipFile => ({ name, data: enc.encode(xmlSafe(text)) });
  return zipStore([
    { name: 'mimetype', data: enc.encode('application/epub+zip') },
    file('META-INF/container.xml', container),
    file('EPUB/package.opf', opf),
    file('EPUB/nav.xhtml', nav),
    file('EPUB/toc.ncx', ncx),
    file('EPUB/style.css', CSS + (book.heads ? `${book.heads}\n` : '') + TITLE_CSS + (book.css ?? '')),
    ...(book.cover ? [file(`EPUB/${COVER_PAGE}`, coverPage(title, book.cover)), { name: `EPUB/${COVER_IMAGE}`, data: book.cover.data }] : []),
    ...book.chapters.map((c, i) => file(`EPUB/${chapterFile(i)}`, document_(c.toc.trim() || title, c.body))),
    ...[...book.images, ...(book.fonts ?? [])].map((f) => ({ name: `EPUB/${f.name}`, data: f.data })),
  ], at);
}
