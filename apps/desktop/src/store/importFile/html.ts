// IMPORT A DRAFT OPENS A FILE: A WEB PAGE (EXPORT; Fable's import-file-brief-dec24.md). Read by the browser's own page reader, which runs nothing and asks for nothing: no script, no picture at an address, no
// style sheet. It reads into the same blocks the Word reader makes, so plan.ts treats it alike. LibreOffice's, Word's and Google Docs' own habits are read for what they are.
import { nothingBehind, Refusal, type Behind, type Block, type Bullet, type ListItem, type Note, type Para, type ReadFile, type Run, type Style, type Table } from './types';
import { dataPicture, decodeText, sniff, type Beside } from './text';
import type { NumberKind } from '../markRuns';

export type ParseHtml = (html: string) => { documentElement: Element };
const browserParse: ParseHtml = (html) => new DOMParser().parseFromString(html, 'text/html') as unknown as { documentElement: Element };

const kids = (n: Node): Node[] => Array.from(n.childNodes);
const isEl = (n: Node): n is Element => n.nodeType === 1;
const tagOf = (e: Element): string => e.localName.toLowerCase();
const attr = (e: Element, name: string): string => e.getAttribute(name) ?? '';
const words = (n: Node): string => (n.nodeType === 3 ? n.nodeValue ?? '' : kids(n).map(words).join(''));
function walkAll(n: Node, at: (e: Element) => void): void { for (const c of kids(n)) if (isEl(c)) { at(c); walkAll(c, at); } }

/** The declared character set of a page, where it says one the browser knows; else read as any text is. */
function htmlText(bytes: Uint8Array): string {
  const head = new TextDecoder('latin1').decode(bytes.subarray(0, 4096));
  const label = /<meta[^>]+charset\s*=\s*["']?\s*([A-Za-z0-9_-]+)/i.exec(head)?.[1].toLowerCase();
  if (label && label !== 'utf-8' && bytes[0] !== 0xef && !(bytes[0] === 0xff || bytes[0] === 0xfe)) {
    try { return new TextDecoder(label).decode(bytes); } catch { /* a name the browser does not know */ }
  }
  return decodeText(bytes);
}

// ---- styles said in classes (Google Docs) and on the element ------------------------------------------------------------------------------------------------------------
type Css = Record<string, string>;
const cssOf = (s: string): Css => Object.fromEntries(s.split(';').map((d) => d.split(':')).filter((d) => d.length >= 2).map(([k, ...v]) => [k.trim().toLowerCase(), v.join(':').trim().toLowerCase()]));
function sheetOf(root: Element): Map<string, Css> {
  const out = new Map<string, Css>();
  walkAll(root, (e) => {
    if (tagOf(e) !== 'style') return;
    for (const m of words(e).replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}@]+)\{([^{}]*)\}/g)) {
      for (const sel of m[1].split(',')) {
        const one = /^\s*([a-z0-9]*)\.([A-Za-z0-9_-]+)\s*$/i.exec(sel);
        if (one) { const key = `${one[1].toLowerCase()}.${one[2]}`; out.set(key, { ...out.get(key), ...cssOf(m[2]) }); }
      }
    }
  });
  return out;
}

const TAG_STYLE: Record<string, keyof Style> = { b: 'b', strong: 'b', i: 'i', em: 'i', cite: 'i', dfn: 'i', var: 'i', u: 'u', ins: 'u', s: 's', strike: 's', del: 's', sup: 'sup', sub: 'sub' };
const BLOCKS = new Set(['address', 'article', 'aside', 'blockquote', 'body', 'caption', 'center', 'dd', 'details', 'dialog', 'div', 'dl', 'dt', 'fieldset', 'figcaption', 'figure', 'footer', 'form', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'header', 'hr', 'li', 'main', 'nav', 'ol', 'p', 'pre', 'section', 'summary', 'table', 'tbody', 'td', 'tfoot', 'th', 'thead', 'tr', 'ul']);
const DROPPED = new Set(['script', 'style', 'template', 'noscript', 'title', 'meta', 'link', 'head', 'svg', 'math', 'select', 'button', 'input', 'textarea']);
const OBJECTS = new Set(['object', 'embed', 'iframe', 'video', 'audio', 'canvas', 'applet']);
const KIND_OF: Record<string, NumberKind> = { a: 'lower-alpha', A: 'upper-alpha', i: 'lower-roman', I: 'upper-roman', '1': 'decimal-dot', 'lower-alpha': 'lower-alpha', 'lower-latin': 'lower-alpha', 'upper-alpha': 'upper-alpha', 'upper-latin': 'upper-alpha', 'lower-roman': 'lower-roman', 'upper-roman': 'upper-roman' };
const BULLETS: Record<string, Bullet> = { circle: 'bullet-circle', square: 'bullet-square' };

interface Ctx {
  sheet: Map<string, Css>; behind: Behind; beside: Beside; office: boolean; word: boolean; tracked: boolean;   // office: LibreOffice's page; word: Word's
  noteRefs: Map<Element, string>; noteBlocks: Set<Element>; comments: Set<Element>;
  blocks: Block[]; runs: Run[]; para: Omit<Para, 'kind' | 'runs' | 'item'>; item: ListItem | null; after: Block[]; breakNext: boolean; room: number;   // room: empty paragraphs since her last one; item: the mark of the list item being read, for its first paragraph
  lists: Array<{ key: string; num: NumberKind | null; bullet: Bullet; next: number }>; listSeq: number; quote: number; pre: number;
}

const styleOf = (el: Element, ctx: Ctx): Css => {
  let css: Css = {};
  for (const c of Array.from(el.classList)) css = { ...css, ...ctx.sheet.get(`.${c}`), ...ctx.sheet.get(`${tagOf(el)}.${c}`) };
  return { ...css, ...cssOf(attr(el, 'style')) };
};
/** The looks an element gives her words. */
function looks(el: Element, style: Style, css: Css): Style {
  const out: Style = { ...style }, tag = TAG_STYLE[tagOf(el)];
  if (tag) out[tag] = true;
  const weight = css['font-weight'];
  if (weight && /^(bold|bolder|[6-9]00)$/.test(weight)) out.b = true;
  else if (weight && /^(normal|[1-4]00)$/.test(weight)) delete out.b;
  if (/italic|oblique/.test(css['font-style'] ?? '')) out.i = true;
  const deco = `${css['text-decoration'] ?? ''} ${css['text-decoration-line'] ?? ''}`;
  if (deco.includes('underline') && tagOf(el) !== 'a') out.u = true;
  if (deco.includes('line-through')) out.s = true;
  if (css['vertical-align'] === 'super') out.sup = true;
  if (css['vertical-align'] === 'sub') out.sub = true;
  return out;
}

// ---- paragraphs ----------------------------------------------------------------------------------------------------------------------------------------------------------
function add(ctx: Ctx, t: string, style: Style): void {
  if (t) ctx.runs.push({ ...style, t });
}
/** The words gathered so far become a paragraph: spaces as a browser shows them (runs of them one, none at the ends). */
function flush(ctx: Ctx): void {
  const runs: Run[] = [];
  let space = true;
  for (const r of ctx.runs) {
    let t = r.t;
    if (!ctx.pre && !r.note && t !== '\n') { if (space) t = t.replace(/^ +/, ''); }
    if (!t && !r.note) continue;
    space = t.endsWith(' ') || t.endsWith('\n');
    if (t === '\n' && runs.length) runs[runs.length - 1] = { ...runs[runs.length - 1], t: runs[runs.length - 1].t.replace(/ +$/, '') };
    runs.push({ ...r, t });
  }
  while (runs.length && !runs[runs.length - 1].note && !runs[runs.length - 1].t.trim()) runs.pop();
  if (runs.length && !runs[runs.length - 1].note) runs[runs.length - 1] = { ...runs[runs.length - 1], t: runs[runs.length - 1].t.replace(/[ \n]+$/, '') };
  ctx.runs = [];
  if (runs.length) {
    const p: Para = { kind: 'p', runs, ...ctx.para, ...(ctx.item ? { item: ctx.item } : {}) };
    if (ctx.breakNext) { p.breakBefore = true; ctx.breakNext = false; }
    if (ctx.room) { p.room = ctx.room; ctx.room = 0; }
    ctx.blocks.push(p);
    ctx.item = null;
  }
  ctx.blocks.push(...ctx.after);
  if (ctx.after.length) ctx.room = 0;
  ctx.after = [];
}

function picture(el: Element, ctx: Ctx): void {
  const src = attr(el, 'src').trim();
  // LibreOffice writes a text box as a drawing of it, named by its own name: it is a text box, not a picture of hers
  if (ctx.office && attr(el, 'alt') && attr(el, 'alt') === attr(el, 'name') && /^(left|right)$/i.test(attr(el, 'align'))) { ctx.behind.textBoxes += 1; return; }
  if (/^[a-z][a-z0-9+.-]*:/i.test(src) && !/^data:/i.test(src)) { ctx.behind.linkedPictures += 1; return; }
  const file = (() => { try { return decodeURIComponent(src); } catch { return src; } })().split(/[\\/]/).pop()!.toLowerCase();
  const data = /^data:/i.test(src) ? dataPicture(src) : ctx.beside.get(file) ?? null;
  if (!data || !sniff(data)) { if (src) ctx.behind.pictures += 1; return; }
  const size = (name: string) => Math.max(0, Math.round(parseFloat(attr(el, name)) || 0));
  ctx.after.push({ kind: 'picture', data, type: sniff(data), w: size('width'), h: size('height'), alt: attr(el, 'alt') === attr(el, 'name') ? '' : attr(el, 'alt') });
}

function table(el: Element, ctx: Ctx): void {
  const rows: Run[][][] = [], after: Block[] = [];
  const trs: Element[] = [];
  const rowsOf = (n: Element) => { for (const c of kids(n)) if (isEl(c)) { if (tagOf(c) === 'tr') trs.push(c); else if (['thead', 'tbody', 'tfoot'].includes(tagOf(c))) rowsOf(c); else if (tagOf(c) === 'caption') { walk(c, {}, ctx); flush(ctx); } } };
  rowsOf(el);
  for (const tr of trs) {
    const row: Run[][] = [];
    for (const td of kids(tr).filter(isEl).filter((c) => tagOf(c) === 'td' || tagOf(c) === 'th')) {
      const held = { blocks: ctx.blocks, para: ctx.para, item: ctx.item, after: ctx.after };
      ctx.blocks = []; ctx.para = {}; ctx.item = null; ctx.after = [];
      walk(td, {}, ctx);
      flush(ctx);
      const runs: Run[] = [];
      for (const b of ctx.blocks) {
        if (b.kind === 'p') { if (runs.length) runs.push({ t: ' ' }); if (b.item?.bullet) runs.push({ t: '• ' }); runs.push(...b.runs); }
        else if (b.kind === 'table') for (const r of b.rows) for (const cell of r) { if (runs.length) runs.push({ t: ' ' }); runs.push(...cell); }
        else after.push(b);
      }
      ctx.blocks = held.blocks; ctx.para = held.para; ctx.item = held.item; ctx.after = held.after;
      row.push(runs);
      for (let k = (Number(attr(td, 'colspan')) || 1) - 1; k > 0 && row.length < 200; k -= 1) row.push([]);
    }
    if (row.length) rows.push(row);
  }
  const t: Table = { kind: 'table', rows, ...(ctx.breakNext ? { breakBefore: true as const } : {}) };
  ctx.breakNext = false;
  ctx.room = 0;
  if (rows.length) ctx.blocks.push(t);
  ctx.blocks.push(...after);
}

/** A list item: its level and its number or mark, as the page it came from shows it. */
function item(li: Element, ctx: Ctx): ListItem {
  const top = ctx.lists[ctx.lists.length - 1];
  // Google Docs writes each level as a list of its own, beside the others: its class names the list and the level
  const google = /(?:^|\s)lst-([A-Za-z0-9_]+)-(\d)(?:\s|$)/.exec(attr(li.parentNode as Element, 'class'));
  const level = google ? Number(google[2]) : Math.max(0, ctx.lists.length - 1);
  const value = Number(attr(li, 'value'));
  const list = google ? `g${google[1]}` : ctx.lists[0].key;
  if (!top.num) return { level, list, bullet: BULLETS[styleOf(li.parentNode as Element, ctx)['list-style-type'] ?? ''] ?? top.bullet };
  const n = attr(li, 'value') && Number.isFinite(value) ? value : top.next;
  top.next = n + 1;
  return { level, list, num: { kind: top.num, n } };
}

/** Word's "Save as Web Page" writes a list as paragraphs, each with its mark in a span of its own. */
function wordItem(el: Element, ctx: Ctx, css: string): ListItem | null {
  const m = /mso-list:\s*(l\d+)\s+level(\d)/i.exec(css);
  if (!m) return null;
  let mark = '';
  walkAll(el, (e) => { if (!mark && /mso-list:\s*ignore/i.test(attr(e, 'style'))) mark = words(e).trim(); });
  const num = /^\(?(\d+|[a-z]{1,4}|[A-Z]{1,4})[.)]$/.exec(mark)?.[1];
  const level = Number(m[2]) - 1;
  if (!num) return { level, list: `w${m[1]}`, bullet: mark === 'o' ? 'bullet-circle' : mark === '§' || mark === '▪' ? 'bullet-square' : 'bullet' };
  if (/^\d+$/.test(num)) return { level, list: `w${m[1]}`, num: { kind: 'decimal-dot', n: Number(num) } };
  return { level, list: `w${m[1]}`, num: { kind: num === num.toLowerCase() ? 'lower-alpha' : 'upper-alpha', n: num.toLowerCase().charCodeAt(0) - 96 } };
}

// ---- the walk -----------------------------------------------------------------------------------------------------------------------------------------------------------
const POINTS: Record<string, number> = { pt: 1, px: 0.75, in: 72, cm: 28.35, mm: 2.835, em: 12, rem: 12 };
const points = (v: string | undefined): number => { const m = /^([\d.]+)(pt|px|in|cm|mm|em|rem)$/.exec((v ?? '').trim()); return m ? Number(m[1]) * POINTS[m[2]] : 0; };

function walk(el: Element, style: Style, ctx: Ctx): void {
  for (const c of kids(el)) {
    if (c.nodeType === 3) {
      const t = c.nodeValue ?? '';
      if (!ctx.pre) add(ctx, t.replace(/[ \t\r\n\f]+/g, ' '), style);
      else t.replace(/\r\n?/g, '\n').split('\n').forEach((line, i) => { if (i) add(ctx, '\n', style); add(ctx, line, style); });
      continue;
    }
    if (c.nodeType === 8) { if (ctx.office && !/^\s*\[(if|endif)/i.test(c.nodeValue ?? '')) ctx.behind.comments += 1; continue; }
    if (!isEl(c)) continue;
    const tag = tagOf(c);
    if (DROPPED.has(tag)) continue;
    if (OBJECTS.has(tag)) { ctx.behind.objects += 1; continue; }
    if (ctx.noteBlocks.has(c) || ctx.comments.has(c)) continue;
    const note = ctx.noteRefs.get(c);
    if (note !== undefined) { if (note) ctx.runs.push({ ...style, t: '', note }); continue; }
    const own = attr(c, 'style'), css = styleOf(c, ctx);
    if (/mso-list:\s*ignore/i.test(own)) continue;   // Word's own mark before a list item: the page draws its own
    const breaks = /always|page|left|right/.test(`${css['page-break-before'] ?? ''}${css['break-before'] ?? ''}`);
    // a page break said by a line end or a rule (Word's, Google Docs'): a break, and no words or scene break of its own
    if (breaks && (tag === 'br' || (tag === 'hr' && css.display === 'none'))) { flush(ctx); ctx.breakNext = true; continue; }
    if (css.display === 'none' || c.getAttribute('hidden') !== null) { if (words(c).trim()) ctx.behind.hiddenText += 1; continue; }
    const where = `${attr(c, 'title').toLowerCase()}|${own.toLowerCase()}`;
    if (tag === 'div' && /^header\||mso-element:\s*header/.test(where)) { if (words(c).trim()) ctx.behind.headers += 1; continue; }
    if (tag === 'div' && /^footer\||mso-element:\s*footer/.test(where)) { if (words(c).trim()) ctx.behind.footers += 1; continue; }
    if (tag === 'hr' && /mso-element:\s*[a-z]+-list|foot-?notes|end-?notes/i.test(`${attr(el, 'style')} ${attr(el, 'class')} ${attr(el, 'role')}`)) continue;   // the rule drawn over the notes
    if (tag === 'br') { add(ctx, '\n', style); continue; }
    if (tag === 'img') { picture(c, ctx); continue; }
    // tracked changes: every one taken (a page of another make keeps <del> as words struck through, which is what it shows)
    if ((tag === 'del' || tag === 'ins') && (ctx.office || ctx.word)) { ctx.tracked = true; if (tag === 'del') continue; walk(c, style, ctx); continue; }
    if (!ctx.behind.fonts && (css['font-family'] || css['font-size'] || (tag === 'font' && (attr(c, 'face') || attr(c, 'size')))) && words(c).trim()) ctx.behind.fonts = true;
    if (!BLOCKS.has(tag)) { walk(c, looks(c, style, css), ctx); continue; }

    // ---- a block of its own
    flush(ctx);
    if (breaks) ctx.breakNext = true;
    const held = { ...ctx.para };
    const align = (attr(c, 'align') || css['text-align'] || (tag === 'center' ? 'center' : '')).toLowerCase();
    if (align === 'center' || align === 'right') ctx.para.align = align;
    else if (align) delete ctx.para.align;
    if (tag === 'table') { table(c, ctx); ctx.para = held; continue; }
    if (tag === 'hr') { ctx.blocks.push({ kind: 'p', runs: [{ t: '* * *' }], align: 'center' }); ctx.para = held; continue; }
    const h = /^h([1-6])$/.exec(tag)?.[1];
    if (h) ctx.para.heading = Number(h);
    if (tag === 'blockquote') { ctx.quote += 1; ctx.para.quote = true; }
    if (tag === 'pre') ctx.pre += 1;
    if (tag === 'figcaption' || tag === 'caption') ctx.para.role = 'caption';
    if (tag === 'p' && /(?:^|\s)(?:title|MsoTitle)(?:\s|$)/.test(attr(c, 'class'))) ctx.para.role = 'title';
    if (tag === 'ul' || tag === 'ol') {
      const type = attr(c, 'type') || css['list-style-type'] || '';
      ctx.lists.push({ key: ctx.lists[0]?.key ?? `h${(ctx.listSeq += 1)}`, num: tag === 'ol' ? KIND_OF[type] ?? 'decimal-dot' : null, bullet: BULLETS[type] ?? (['bullet', 'bullet-circle', 'bullet-square'] as const)[Math.min(2, ctx.lists.length)], next: Number(attr(c, 'start')) || 1 });
    }
    if (tag === 'li' && ctx.lists.length) ctx.item = item(c, ctx);
    const word = tag === 'p' ? wordItem(c, ctx, own) : null;
    if (word) ctx.item = word;
    // A STANZA OF VERSE AS THE APP'S OWN PAGE SETS IT (reorg/publishingHtml.ts): each of her lines is a paragraph hung three ems, two ems farther in for a step, and one that goes on from the line before has no room over it
    const hung = tag === 'p' && css['text-indent'] === '-3em' && /^[\d.]+em$/.test(css['margin-left'] ?? ''), steps = hung ? Math.round((parseFloat(css['margin-left']!) - 3) / 2) : 0, at = ctx.blocks.length;
    if (steps > 0) add(ctx, '\t'.repeat(steps), style);
    // a paragraph set in from the margin (her verse, a letter) stays set in
    else if (tag === 'p' && !ctx.item && !hung && !(css['text-indent'] ?? '').startsWith('-') && points(css['margin-left']) >= 18) ctx.para.block = Math.min(6, Math.max(1, Math.round(points(css['margin-left']) / 36)));
    walk(c, h ? style : looks(c, style, css), ctx);   // a heading's own weight is the Page's to give
    flush(ctx);
    if (tag === 'p' && ctx.blocks.length === at && !words(c).trim() && !kids(c).some((x) => isEl(x) && tagOf(x) === 'img')) ctx.room += 1;   // her empty line
    const over = hung && css['margin-top'] === '0' ? ctx.blocks[at - 1] : undefined, mine = ctx.blocks[at];
    if (over?.kind === 'p' && mine?.kind === 'p' && !over.heading && !over.item && !over.align && !mine.breakBefore) { over.runs.push({ t: '\n' }, ...mine.runs); ctx.blocks.splice(at, 1); }   // lines of one paragraph again
    if (tag === 'ul' || tag === 'ol') ctx.lists.pop();
    if (tag === 'blockquote') ctx.quote -= 1;
    if (tag === 'pre') ctx.pre -= 1;
    if (tag === 'li') ctx.item = null;
    if (/always|page|left|right/.test(`${css['page-break-after'] ?? ''}${css['break-after'] ?? ''}`)) ctx.breakNext = true;
    ctx.para = held;
  }
}

// ---- notes: a link into the page whose end links back ------------------------------------------------------------------------------------------------------------------
function findNotes(root: Element): { refs: Map<Element, string>; blocks: Map<string, Element>; comments: Set<Element> } {
  const byId = new Map<string, Element>(), links: Element[] = [], order = new Map<Element, number>();
  let k = 0;
  walkAll(root, (e) => {
    order.set(e, (k += 1));
    for (const id of [attr(e, 'id'), tagOf(e) === 'a' ? attr(e, 'name') : '']) if (id && !byId.has(id)) byId.set(id, e);
    if (tagOf(e) === 'a' && attr(e, 'href').startsWith('#')) links.push(e);
  });
  const names = (e: Element) => [attr(e, 'id'), attr(e, 'name')].filter(Boolean);
  const blockOf = (e: Element): Element | null => {
    let n: Element | null = e;
    while (n && !['div', 'li', 'p', 'aside'].includes(tagOf(n))) n = n.parentNode && isEl(n.parentNode) ? n.parentNode : null;
    const up = n?.parentNode && isEl(n.parentNode) ? n.parentNode : null;
    // the note's own box, one step up (never Word's box of all the notes)
    if (up && ['div', 'aside'].includes(tagOf(up)) && !/mso-element:\s*[a-z]+-list/i.test(attr(up, 'style')) && /ft?n\d|note|cmnt|comment|msocom|_com_/i.test(`${attr(up, 'id')} ${attr(up, 'class')} ${attr(up, 'style')}`)) return up;
    return n;
  };
  const hasLink = (within: Element, to: string[]) => { let found = false; const look = (e: Element) => { if (tagOf(e) === 'a' && to.includes(attr(e, 'href').slice(1))) found = true; }; look(within); walkAll(within, look); return found; };
  const refs = new Map<Element, string>(), blocks = new Map<string, Element>(), comments = new Set<Element>();
  // a note's mark is a number, a letter or a sign; a contents line that links to a heading that links back is not one
  const MARK = /^[\[(]?\s*(?:\d{1,4}|[a-z]{1,2}\d{0,4}|[ivxlc]{1,7}|[*†‡§]{1,3}|[↑↩])\s*[\])]?$/i;
  const headed = (within: Element) => { let found = false; walkAll(within, (e) => { if (/^h[1-6]$/.test(tagOf(e))) found = true; }); return found; };
  // what an e-book says of itself (epub:type): a note's number, and the box that holds the note
  const kind = (e: Element) => ` ${attr(e, 'epub:type')} `;
  for (const a of links) {
    const target = byId.get(attr(a, 'href').slice(1));
    if (!target) continue;
    // the little sup around the mark goes with it; some pages give the sup the id the note points back to (the app's own web page and e-book)
    const mark = a.parentNode && isEl(a.parentNode) && tagOf(a.parentNode) === 'sup' && words(a.parentNode).trim() === words(a).trim() ? a.parentNode : a;
    const ids = mark === a ? names(a) : [...names(a), ...names(mark)];
    const declared = / noteref /.test(kind(a)) && / (?:footnote|endnote|rearnote) /.test(kind(target));
    if (!declared && (!ids.length || !MARK.test(words(a).trim()))) continue;
    const block = declared ? target : blockOf(target);
    // the note stands after what cites it
    if (!block || (!declared && ((order.get(block) ?? 0) <= (order.get(a) ?? 0) || !hasLink(block, ids) || headed(block)))) continue;
    const said = `${attr(a, 'href')} ${ids.join(' ')} ${attr(a, 'class')} ${attr(target, 'epub:type')}`.toLowerCase();
    if (/cmnt|comment|msocom/.test(said)) { refs.set(mark, ''); comments.add(block); continue; }
    const key = `${/end|edn/.test(said) ? 'e' : 'f'}${blocks.size + 1}`;
    refs.set(mark, key);
    blocks.set(key, block);
  }
  return { refs, blocks, comments };
}

/** The number a note's box opens with (`<sup>2</sup> The words`), which the Page draws for itself. */
function leadingSup(box: Element): Element | null {
  for (let e: Element | null = box; e;) {
    const first: Node | undefined = kids(e).find((c) => isEl(c) || (c.nodeValue ?? '').trim() !== '');
    if (!first || !isEl(first)) return null;
    if (tagOf(first) === 'sup') return /^[\[(]?\s*(?:\d{1,4}|[ivxlc]{1,7})\s*[\])]?$/i.test(words(first).trim()) ? first : null;
    e = first;
  }
  return null;
}

export async function readHtml(bytes: Uint8Array, opts: { beside?: Beside; parse?: ParseHtml } = {}): Promise<ReadFile> {
  const source = htmlText(bytes);
  if (source.includes('\u0000')) throw new Refusal('importUnread');
  const root = (opts.parse ?? browserParse)(source.replace(/[\u0001-\u0008\u000b\u000e-\u001f]/g, '')).documentElement;
  let office = false, word = false, body: Element = root;
  walkAll(root, (e) => {
    if (tagOf(e) === 'meta' && attr(e, 'name').toLowerCase() === 'generator') { office ||= /libreoffice|openoffice/i.test(attr(e, 'content')); word ||= /microsoft word/i.test(attr(e, 'content')); }
    if (tagOf(e) === 'body') body = e;
  });
  word ||= /urn:schemas-microsoft-com:office:word/i.test(attr(root, 'xmlns:w'));
  const found = findNotes(body);
  const ctx: Ctx = {
    sheet: sheetOf(root), behind: nothingBehind(), beside: opts.beside ?? new Map(), office, word, tracked: false,
    noteRefs: found.refs, noteBlocks: new Set(found.blocks.values()), comments: found.comments,
    blocks: [], runs: [], para: {}, item: null, after: [], breakNext: false, room: 0, lists: [], listSeq: 0, quote: 0, pre: 0,
  };
  walk(body, {}, ctx);
  flush(ctx);
  ctx.behind.comments += found.comments.size;
  // each note's words: its block, without the link back and the mark before it
  const notes = new Map<string, Note>();
  for (const [key, block] of found.blocks) {
    const held = ctx.blocks;
    ctx.blocks = []; ctx.para = {}; ctx.item = null; ctx.noteBlocks = new Set([...found.blocks.values()].filter((b) => b !== block));
    const back = new Set<Element>();
    walkAll(block, (e) => { if (tagOf(e) === 'a' && attr(e, 'href').startsWith('#')) back.add(e); });
    // and a number standing before the note's words in a sup of its own
    const head = leadingSup(block);
    if (head) back.add(head);
    ctx.noteRefs = new Map([...back].map((e) => [e, '']));
    walk(block, {}, ctx);
    flush(ctx);
    const runs: Run[] = [];
    for (const b of ctx.blocks) if (b.kind === 'p') { if (runs.length) runs.push({ t: ' ' }); runs.push(...b.runs); }
    if (runs.length) runs[0] = { ...runs[0], t: runs[0].t.replace(/^[\s\u00a0]+/, '') };
    if (runs.length) runs[runs.length - 1] = { ...runs[runs.length - 1], t: runs[runs.length - 1].t.replace(/[\s\u00a0]+$/, '') };
    notes.set(key, { kind: key.startsWith('e') ? 'endnote' : 'footnote', runs });
    ctx.blocks = held;
  }
  return { blocks: ctx.blocks, notes, behind: ctx.behind, tracked: ctx.tracked, chaptersAlone: !ctx.blocks.some((b) => b.kind === 'p' && b.heading) };
}
