// AN E-BOOK'S CHAPTERS (EXPORT; Fable, Dec 24: "To Read on a Phone or Kindle"). The Sections, Plan and attachments of her other files (publishingText.ts), each Section a file of its own in What Goes In's order;
// store/epubFile.ts lays the package round them. Loaded only when she chooses the e-book.
//   - Her marks, lists, quotes and verse as the web page writes them (publishingHtml.ts), then made well-formed by the browser's own reader.
//   - Notes as an e-book's own: a press on the number opens the note (epub:type noteref and footnote). Endnotes stand at the book's end, as in her other files.
//   - Her figures, pictures, Map and Family Tree as files of their own, with their Descriptions; a table stays a table; a portrait stands beside its person.
//   - A Title Page is the title page. Nothing is invented: the title is the file's Name, and an author only where a Title Page going out names one, or what the window holds for it (her own words).
import { DROP_CSS, HEAD_CSS, chosenParts, headStyled, headsIn, headsOwn, layNotes, nameStyle, openingHtml, planBlock, webLook, webParas, webPicks, webScenes, type PubAsset, type PubAttach, type PubPlan } from './publishingText';
import { inlineHtml } from './publishingHtml';
import { readyArt } from '../store/figureArt';
import { jpegUrl, type OutFigure } from '../store/figureOut';
import type { CaptionLine } from '../store/figureCaptions';
import type { TitleSheetFields } from '../store/titlePage';
import { chapterFile, epubFile, xmlSafe, type BookImage } from '../store/epubFile';
import type { PubDoc, PubViewPart } from './publishing';
import type { Cover } from './bookCover';
import { faceFiles, travels } from '../store/pdfFaces';

const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
type Held = { figures?: readonly OutFigure[]; webHeld?: string };

const captions = (lines: CaptionLine[], cls: string): string => lines.map((l) => `<p class="${cls}">${l.map((s) => { let t = esc(s.t); if (s.i) t = `<em>${t}</em>`; if (s.b) t = `<strong>${t}</strong>`; return t; }).join('')}</p>`).join('');

/** One figure, its picture a file of its own (`src` names it). One whose picture cannot be had says so; a chart without one keeps its numbers as a table. */
function figureBook(f: OutFigure, src: (f: OutFigure) => string): string {
  const missing = `<p class="fignote"><em>${esc(f.words.missing)}</em></p>`;
  if (f.kind === 'portrait') {
    const lines = (f.said ?? '').split('\n').map((l) => `<div>${inlineHtml(l)}</div>`).join('');
    return `<div class="cast">${f.art ? `<img class="face" src="${src(f)}" alt="${esc(f.alt)}">` : '<div class="face"></div>'}<div>${lines}</div></div>`;
  }
  const picture = (style = '') => `<img src="${src(f)}" alt="${esc(f.alt)}"${style}>`;
  if (f.kind === 'map' || f.kind === 'tree') return `<figure>${f.art ? picture() : missing}</figure>`;
  const cell = (tag: 'th' | 'td', c: string, k: number) => `<${tag}${f.right[k] ? ' class="num"' : ''}>${inlineHtml(c)}</${tag}>`;
  const table = () => (f.head.length || f.rows.length
    ? `<table>${f.head.length ? `<thead><tr>${f.head.map((c, k) => cell('th', c, k)).join('')}</tr></thead>` : ''}<tbody>${f.rows.map((r) => `<tr>${r.map((c, k) => cell('td', c, k)).join('')}</tr>`).join('')}</tbody></table>` : '');
  const body = f.kind === 'picture' ? (f.art ? picture(f.part < 1 ? ` style="width:${Math.round(f.part * 100)}%"` : '') : missing) : f.art ? picture() : table();
  return `<figure>${captions(f.above, 'figcap')}${body}${captions(f.below, 'fignote')}</figure>`;
}

/** Her Title Page, as it stands on her sheet: her lines at the left, her word line at the right, the title and her name in the middle. */
function titlePage(s: TitleSheetFields): string {
  const p = (cls: string, words: string) => (words ? `<p class="${cls}">${words}</p>` : '');
  const all = p('tp-contact', s.contact.map(inlineHtml).join('<br>')) + p('tp-words', inlineHtml(s.words))
    + (s.title ? `<h1 class="tp-mid">${inlineHtml(s.title)}</h1>` : '') + (s.author ? p('tp-mid', 'by') + p('tp-mid', inlineHtml(s.author)) : '');
  return all ? `<section data-ep="titlepage">${all}</section>` : '';
}

/** A note's line as the web page writes it (publishingText.ts layNotes), made an e-book's note: a footnote a reader can lift over the page. */
const noteBlock = (line: string): string => {
  const m = /^<p class="note" id="([\w-]+)">([\s\S]*)<\/p>$/.exec(line);
  if (!m) return line;
  const tag = m[1]!.startsWith('en-') ? 'div' : 'aside';   // an aside is kept off the page and shown when pressed; an endnote stands at the end of the book too
  return `<${tag} data-ep="footnote" id="${m[1]}"><p>${m[2]}</p></${tag}>`;
};

export interface LaidChapter { id: string; html: string; toc: string; level: number }
export interface LaidBook { chapters: LaidChapter[]; images: BookImage[]; author: string }

/** The chapters, in order, from the Sections going out (chosenParts has already built her lists from them), the Plan before them and the attachments after. Her pictures are asked for before this. */
export function layBook(parts: readonly PubViewPart[], plan: PubPlan | null, attach: PubAttach | null): LaidBook {
  const images: BookImage[] = [];
  const names = new Map<OutFigure, string>();
  const src = (f: OutFigure): string => {
    let n = names.get(f);
    if (!n) { n = `images/i${String(images.length + 1).padStart(3, '0')}.jpg`; names.set(f, n); images.push({ name: n, data: f.art!.jpeg }); }
    return n;
  };
  const put = (held: string, figures: readonly OutFigure[] | undefined): string => {
    if (!figures?.length) return held;
    const laid = (i: string): string => { const f = figures[Number(i)]; return f ? figureBook(f, src) : ''; };
    return held.replace(/<p[^>]*>\u0003(\d+)\u0004<\/p>/g, (_m, i: string) => laid(i)).replace(/\u0003(\d+)\u0004/g, (_m, i: string) => laid(i));
  };
  const chapters: LaidChapter[] = [];
  if (plan && plan.rows.length > 0) chapters.push({ id: '', html: `<h1>${esc(plan.label)}</h1>${planBlock(plan, 'html')}`, toc: plan.label, level: 0 });
  const counters = { fn: 0, en: 0 };
  const first = new Set<string>();
  const ends: string[] = [];
  let author = '', last = -1;
  const picks = webPicks(parts), at = nameStyle(picks);   // as she formats it (each Section is a file of its own: a page of its own already)
  for (const p of parts) {
    const name = p.name.trim(), level = Math.max(0, Math.min(2, p.level));
    if (p.sheet) {
      author ||= p.sheet.author.trim();
      const page = titlePage(p.sheet);
      if (page) { chapters.push({ id: p.id, html: page, toc: name, level }); last = chapters.length - 1; }
      continue;
    }
    const own = headsOwn(p);
    const head = name && !p.bare ? `<h${level + 1}${at}${own ? ' data-own-rules=""' : ''}>${esc(name)}</h${level + 1}>` : '';
    // her Title row: a lone Page's by-line stands under its name; her Headline takes the title's side and size, and the by-line under it (reorg/publishingText.ts)
    const by = p.byline ? `<p class="wz-byline" style="text-indent:0;margin:0 0 1em${(p.lone ? picks?.nameAt : p.titleAt) === 'center' ? ';text-align:center' : ''}">by ${esc(p.byline)}</p>` : '';
    let body = '', foot = '';
    if (p.contents && p.toc) {
      body = `<ul class="contents">${p.toc.map((r) => `<li style="margin-left:${r.level * 1.5}em"><a data-toc="${esc(r.id)}">${esc(r.name)}</a></li>`).join('')}</ul>`;
    } else {
      const laid = layNotes({ ...p, html: p.figures && p.webHeld !== undefined ? p.webHeld : p.html }, 'html', counters, first);
      body = put(picks ? webParas(p, laid.body, picks) : laid.body, p.figures);   // (her breaks as she picked them are among her paragraphs' picks)
      if (p.opening && head) body = openingHtml(body, p.opening);   // (each Section is a file of its own here: every name begins a page)
      body = body.replace(/<a href="#(fn|en)-/g, '<a data-ep="noteref" href="#$1-').trim();
      foot = laid.foot.map(noteBlock).join('');
      ends.push(...laid.end);
    }
    body = headsIn(body, !!head, own);   // (her headings as the style reads them: publishingText.ts)
    if (p.headline) {
      const css = [p.titleAt === 'center' ? 'text-align:center' : '', p.titleSize ? `font-size:${p.titleSize}pt` : ''].filter(Boolean).join(';');
      body = body.replace(/<h1[^>]*>[\s\S]*?<\/h1>/, (h) => `${headStyled(h, css)}${by}`);
    }
    // a book's own page is laid as a book lays it (the style below; a reader's device may refuse it without harm)
    if (p.matter && body) body = `<div class="book-${p.matter}">${body}</div>`;
    if (!head && !body && !foot) continue;
    // a book's front pages are not in the contents (Fable, Dec 26): About the Author is
    chapters.push({ id: p.id, html: head + (p.lone && head ? by : '') + body + foot, toc: p.matter && p.matter !== 'about' ? '' : (p.headline ? p.listed : name || p.listed) || '', level });
    last = chapters.length - 1;
  }
  const endAt = ends.length > 0 ? last : -1;
  // (a rule over the endnotes, as her Word and PDF draw one: they stand after the last Section's own words)
  if (endAt >= 0) chapters[endAt]!.html += `<section class="ends" data-ep="endnotes">${ends.map(noteBlock).join('')}</section>`;
  if (attach && attach.items.length > 0) {
    const items = attach.items as ReadonlyArray<PubAsset & Held>;
    chapters.push({ id: '', toc: attach.label, level: 0, html: headsIn(`<h1>${esc(attach.label)}</h1>${items.map((a) => `<h2>${esc(a.title)}</h2>${put(webScenes(a.figures && a.webHeld !== undefined ? a.webHeld : a.html, picks?.breaks), a.figures)}`).join('')}`, false, false) });
  }
  // a note her words never point to (its line stands at the Section's end, its number nowhere) has no place to go back to: that arrow is left out, for a link to nothing makes the book a faulty one
  const marked = new Set(chapters.flatMap((c) => Array.from(c.html.matchAll(/ id="((?:fn|en)ref-\w+)"/g), (m) => m[1]!)));
  chapters.forEach((c) => { c.html = c.html.replace(/ <a href="#((?:fn|en)ref-\w+)">\u21a9<\/a>/g, (m, id: string) => (marked.has(id) ? m : '')); });
  // the links that cross from one file to another: her Contents' rows, an endnote's number, and the way back from it
  const fileOf = new Map(chapters.flatMap((c, i) => (c.id ? [[c.id, chapterFile(i)] as const] : [])));
  const cited = new Map<string, number>();
  chapters.forEach((c, i) => { for (const m of c.html.matchAll(/ id="(enref-\w+)"/g)) cited.set(m[1]!, i); });
  chapters.forEach((c, i) => {
    c.html = c.html.replace(/<a data-toc="([^"]*)">([\s\S]*?)<\/a>/g, (_m, id: string, words: string) => { const f = fileOf.get(id); return f ? `<a href="${f}">${words}</a>` : words; });
    if (endAt < 0) return;
    if (i !== endAt) c.html = c.html.replace(/href="#en-/g, `href="${chapterFile(endAt)}#en-`);
    else c.html = c.html.replace(/href="#(enref-\w+)"/g, (m, id: string) => { const at = cited.get(id); return at === undefined || at === i ? m : `href="${chapterFile(at)}#${id}"`; });
  });
  return { chapters, images, author };
}

/** The page's markup as XML reads it, by the browser's own reader and writer (the file must be well-formed to open at all). */
function xhtmlOf(html: string): string {
  const d = new DOMParser().parseFromString(`<!DOCTYPE html><body>${xmlSafe(html)}</body>`, 'text/html');
  d.body.querySelectorAll('[data-ep]').forEach((el) => { el.setAttribute('epub:type', el.getAttribute('data-ep')!); el.removeAttribute('data-ep'); });
  return new XMLSerializer().serializeToString(d.body).replace(/^<body[^>]*>/, '').replace(/<\/body>$/, '');
}

/** The e-book of the Sections chosen (`ids` null: every Section), under `title`, with her cover and the author she left in the window. Null: nothing to put in it. */
export async function epubBytes(doc: PubDoc, ids: readonly string[] | null, plan: PubPlan | null, attach: PubAttach | null, title: string, hers: { cover?: Cover | null; author?: string } = {}): Promise<Uint8Array | null> {
  const parts = chosenParts(doc.parts, ids) as PubViewPart[];
  if (parts.length === 0) return null;
  await readyArt([...parts, ...((attach?.items ?? []) as Held[])].flatMap((h) => h.figures ?? []));
  const laid = layBook(parts, plan, attach);
  if (laid.chapters.length === 0) return null;
  // her face, size and line spacing are the book's style, the size beside the reader's own; an open face's letters go in the book
  const picks = webPicks(parts), fonts: { name: string; data: Uint8Array }[] = [];
  let css = picks ? webLook(picks, (points) => `${(points / 12).toFixed(3)}em`) : '';
  if (css) css = `body{${css}}\n`;
  if (picks?.face && travels(picks.face)) {
    const got = await faceFiles(picks.face, (i) => `fonts/f${i + 1}.woff`);
    got.files.forEach((data, i) => fonts.push({ name: `fonts/f${i + 1}.woff`, data }));
    css = `${got.css}\n${css}`;
  }
  if (parts.some((p) => p.matter)) css = `${BOOK_PAGES}${css}`;
  if (laid.chapters.some((c) => c.html.includes('<p class="wz-drop"'))) css += DROP_CSS;
  const cover = hers.cover ? { data: hers.cover.jpeg, w: hers.cover.pw, h: hers.cover.ph } : undefined;
  return epubFile({ css, heads: HEAD_CSS, fonts, cover, seed: doc.docId ?? doc.parts[0]?.id ?? '', title, author: hers.author ?? laid.author, images: laid.images, chapters: laid.chapters.map((c) => ({ body: xhtmlOf(c.html), toc: c.toc, level: c.level })) });
}

const BOOK_PAGES = '.book-copyright{font-size:.75em;margin-top:60%}.book-dedication{text-align:center;font-style:italic;margin-top:30%}.book-epigraph{margin:30% 12% 0}.book-epigraph p:last-child{text-align:right}.book-copyright p,.book-dedication p,.book-epigraph p{text-indent:0}\n';

/** The file's first chapter, for the window: the same laying, her pictures in place, and no link that would leave the window. */
export async function epubOpening(doc: PubDoc, ids: readonly string[] | null, plan: PubPlan | null): Promise<string> {
  for (const p of chosenParts(doc.parts, ids)) {
    const one = [{ ...p, builds: undefined }] as PubViewPart[];   // a list it builds was built from all that goes out, above
    await readyArt(one.flatMap((h) => h.figures ?? []));
    const laid = layBook(one, plan, null);
    const first = laid.chapters[0];
    if (!first) continue;
    const pictures = new Map(laid.images.map((im) => [im.name, jpegUrl(im.data)]));
    const html = first.html.replace(/src="(images\/\w+\.jpg)"/g, (_m, n: string) => `src="${pictures.get(n) ?? ''}"`).replace(/ href="[^"]*"/g, '');
    const picks = webPicks(one), look = picks ? webLook(picks, (points) => `${points}pt`) : '';
    return look ? `<div style="${look}">${html}</div>` : html;
  }
  return '';
}
