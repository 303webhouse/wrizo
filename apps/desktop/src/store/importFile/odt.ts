// IMPORT A DRAFT OPENS A FILE · OpenDocument, .odt (EXPORT; Fable's import-file-brief-dec24.md). LibreOffice's own file: a zip of XML, read here as the Word one is, into the same blocks. No address in it
// is ever opened, an entity is never declared (a file with a DOCTYPE is refused), and what cannot come is counted, so the plan screen can say it.
import { bulletOf, hasWords, kindOf, pictureType, trimStart, type ParseXml } from './docx';
import { openZip, type Zip } from './zipRead';
import { nothingBehind, Refusal, type Behind, type Block, type ListItem, type Note, type Para, type Picture, type ReadFile, type Run, type Style } from './types';
import { numberLabel, type NumberStyle } from '../markRuns';

const NS = {
  office: 'urn:oasis:names:tc:opendocument:xmlns:office:1.0', style: 'urn:oasis:names:tc:opendocument:xmlns:style:1.0', text: 'urn:oasis:names:tc:opendocument:xmlns:text:1.0',
  table: 'urn:oasis:names:tc:opendocument:xmlns:table:1.0', draw: 'urn:oasis:names:tc:opendocument:xmlns:drawing:1.0', fo: 'urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0',
  svg: 'urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0', xlink: 'http://www.w3.org/1999/xlink',
} as const;
type Ns = keyof typeof NS;
const XML_LIMIT = 64 * 1024 * 1024;
const MEDIA_LIMIT = 32 * 1024 * 1024;
const browserParse: ParseXml = (xml) => new DOMParser().parseFromString(xml, 'application/xml');
const decode = (b: Uint8Array): string => new TextDecoder().decode(b);

// ---- reading the tree ------------------------------------------------------------------------------------------------------------------------------------------------
const kids = (el: Element): Element[] => Array.from(el.children);
const is = (el: Element, ns: Ns, name: string): boolean => el.localName === name && el.namespaceURI === NS[ns];
const kid = (el: Element | undefined | null, ns: Ns, name: string): Element | undefined => (el ? kids(el).find((c) => is(c, ns, name)) : undefined);
const at = (el: Element | undefined | null, ns: Ns, name: string): string | null => (el && el.hasAttributeNS(NS[ns], name) ? el.getAttributeNS(NS[ns], name) : null);
const has = (el: Element, ns: Ns, name: string): boolean => kids(el).some((c) => is(c, ns, name) || has(c, ns, name));
function xmlOf(bytes: Uint8Array, parse: ParseXml): Element {
  const text = decode(bytes);
  if (/<!(DOCTYPE|ENTITY)/i.test(text)) throw new Refusal('importUnread');
  const doc = parse(text);
  const root = doc.documentElement;
  if (!root || root.localName === 'parsererror' || doc.getElementsByTagName('parsererror').length > 0) throw new Refusal('importNotWhole');
  return root;
}

// ---- styles ----------------------------------------------------------------------------------------------------------------------------------------------------------
interface Look { b?: boolean; i?: boolean; u?: boolean; s?: boolean; sup?: boolean; sub?: boolean; hide?: boolean }
interface ParaProps { align?: string; left?: number; indent?: number; before?: boolean; after?: boolean }
interface Def { parent: string | null; name: string; look: Look; para: ParaProps; page: boolean; font: boolean }
/** A style with all it stands on: `names` the display names, its own first. */
interface Resolved { names: string[]; look: Look; para: ParaProps; page: boolean; font: boolean }
interface Level { bullet?: string; format?: string; suffix: string; start: number; shown: number }
const defined = <T extends object>(o: T): T => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== null)) as T;
const inches = (v: string | null): number | undefined => {
  const m = /^(-?[\d.]+)(in|cm|mm|pt|pc|px)$/.exec(v ?? '');
  return m ? Number(m[1]) / { in: 1, cm: 2.54, mm: 25.4, pt: 72, pc: 6, px: 96 }[m[2] as 'in'] : undefined;
};
const on = (v: string | null): boolean | undefined => (v === null ? undefined : v !== 'none');
const plainName = (name: string): string => name.replace(/_20_/g, ' ').toLowerCase();

function lookOf(p: Element | undefined): Look {
  if (!p) return {};
  const weight = at(p, 'fo', 'font-weight'), slant = at(p, 'fo', 'font-style'), position = at(p, 'style', 'text-position'), shown = at(p, 'text', 'display');
  const rise = position === null ? undefined : /^super/.test(position) ? 1 : /^sub/.test(position) ? -1 : Math.sign(parseFloat(position) || 0);
  return defined({
    b: weight === null ? undefined : weight === 'bold' || Number(weight) >= 600, i: slant === null ? undefined : slant !== 'normal',
    u: on(at(p, 'style', 'text-underline-style')), s: on(at(p, 'style', 'text-line-through-style')) ?? on(at(p, 'style', 'text-line-through-type')),
    sup: rise === undefined ? undefined : rise > 0, sub: rise === undefined ? undefined : rise < 0, hide: shown === null ? undefined : shown === 'none',
  });
}
function paraOf(p: Element | undefined): ParaProps {
  if (!p) return {};
  const before = at(p, 'fo', 'break-before'), after = at(p, 'fo', 'break-after');
  return defined({ align: at(p, 'fo', 'text-align') ?? undefined, left: inches(at(p, 'fo', 'margin-left')), indent: inches(at(p, 'fo', 'text-indent')), before: before === null ? undefined : before === 'page', after: after === null ? undefined : after === 'page' });
}
function levelsOf(list: Element): Level[] {
  const out: Level[] = [];
  for (const l of kids(list)) {
    const level = Number(at(l, 'text', 'level') ?? 0);
    if (!(level >= 1 && level <= 10)) continue;
    const bullet = is(l, 'text', 'list-level-style-bullet') ? at(l, 'text', 'bullet-char') || '•' : is(l, 'text', 'list-level-style-image') ? '•' : undefined;
    out[level - 1] = { bullet, format: at(l, 'style', 'num-format') || undefined, suffix: at(l, 'style', 'num-suffix') ?? '', start: Number(at(l, 'text', 'start-value') ?? 1) || 1, shown: Number(at(l, 'text', 'display-levels') ?? 1) || 1 };
  }
  return out;
}
/** The styles of both files; the body's own (content.xml, given last) win where a name is in both. */
function stylesOf(roots: Element[]) {
  const defs = new Map<string, Def>(), defaults = new Map<string, Def>(), lists = new Map<string, Level[]>();
  let outline: Level[] = [];
  for (const root of roots) for (const group of kids(root)) {
    if (!is(group, 'office', 'styles') && !is(group, 'office', 'automatic-styles')) continue;
    for (const s of kids(group)) {
      if (is(s, 'style', 'style') || is(s, 'style', 'default-style')) {
        const family = at(s, 'style', 'family') ?? '', name = at(s, 'style', 'name'), text = kid(s, 'style', 'text-properties');
        const def: Def = {
          parent: at(s, 'style', 'parent-style-name'), name: plainName(at(s, 'style', 'display-name') ?? name ?? ''), look: lookOf(text), para: paraOf(kid(s, 'style', 'paragraph-properties')),
          page: !!at(s, 'style', 'master-page-name'), font: !!(at(text, 'style', 'font-name') ?? at(text, 'fo', 'font-family')),
        };
        if (is(s, 'style', 'default-style')) defaults.set(family, def);
        else if (name) defs.set(`${family}:${name}`, def);
      } else if (is(s, 'text', 'list-style')) { const name = at(s, 'style', 'name'); if (name) lists.set(name, levelsOf(s)); }
      else if (is(s, 'text', 'outline-style')) outline = levelsOf(s);
    }
  }
  const made = new Map<string, Resolved>();
  const of = (name: string | null, family: 'paragraph' | 'text', seen: Set<string> = new Set()): Resolved => {
    const key = `${family}:${name ?? ''}`;
    const had = made.get(key);
    if (had) return had;
    const def = name ? defs.get(key) : undefined;
    seen.add(key);
    const d = defaults.get(family);
    const up: Resolved = def?.parent && !seen.has(`${family}:${def.parent}`) ? of(def.parent, family, seen) : { names: [], look: d?.look ?? {}, para: d?.para ?? {}, page: false, font: !!d?.font };
    const out: Resolved = def
      ? { names: [def.name, ...up.names], look: { ...up.look, ...def.look }, para: { ...up.para, ...def.para }, page: def.page || up.page, font: def.font || up.font }
      : { ...up, names: name ? [plainName(name)] : [] };
    made.set(key, out);
    return out;
  };
  return { of, lists, outline };
}

// ---- reading the words -------------------------------------------------------------------------------------------------------------------------------------------------
type Piece = { run: Run } | { pic: Picture } | { inner: Block[] };
interface ListState { key: string; counts: number[]; style: string }
interface Li { list: ListState; depth: number; start: string | null }
interface Ctx {
  zip: Zip;
  styles: ReturnType<typeof stylesOf>;
  behind: Behind;
  tracked: boolean;
  notes: Map<string, Note>;
  noteNo: number;
  /** a block has been made: a page style that changes at the very top is no break */
  started: boolean;
  breakNext: boolean;
  /** her empty paragraphs since her last one */
  room: number;
  listNo: number;
  byId: Map<string, ListState>;
  byStyle: Map<string, ListState>;
  heads: number[];
}
const NUMBERS: Record<string, { word: string; style: NumberStyle }> = {
  1: { word: 'decimal', style: 'decimal' }, a: { word: 'lowerLetter', style: 'lower-alpha' }, A: { word: 'upperLetter', style: 'upper-alpha' }, i: { word: 'lowerRoman', style: 'lower-roman' }, I: { word: 'upperRoman', style: 'upper-roman' },
};
const labelOf = (n: number, format: string): string => numberLabel(n, NUMBERS[format]?.style ?? 'decimal', '.').replace(/\.$/, '');

/** What a list item's first line is: a bullet or a numbered line (with the number as written, for a heading in a list). */
function lineOf(ctx: Ctx, li: Li): { item?: ListItem; label?: string } {
  const level = ctx.styles.lists.get(li.list.style)?.[Math.min(li.depth, 9)];
  if (!level || level.bullet) return { item: { level: li.depth, list: li.list.key, bullet: bulletOf(level?.bullet ?? '•') } };
  if (!level.format) return {};
  const had = li.list.counts[li.depth];
  const n = li.start !== null ? Number(li.start) || 1 : had !== undefined ? had + 1 : level.start;
  li.list.counts.length = li.depth + 1;
  li.list.counts[li.depth] = n;
  const kind = kindOf(NUMBERS[level.format]?.word ?? 'decimal', level.shown > 1 ? '%1.%2' : `%1${level.suffix}`);
  return { item: { level: li.depth, list: li.list.key, num: { kind, n } }, label: `${labelOf(n, level.format)}${level.suffix}` };
}
/** A heading's number where the file numbers its headings: it is part of the words she sees. */
function headNumber(ctx: Ctx, level: number): string {
  const rule = ctx.styles.outline[level - 1];
  if (!rule?.format) return '';
  const had = ctx.heads[level - 1];
  ctx.heads.length = level;
  ctx.heads[level - 1] = had === undefined ? rule.start : had + 1;
  const shown = Math.min(Math.max(1, rule.shown), level);
  return Array.from({ length: shown }, (_, k) => { const l = level - shown + k; return labelOf(ctx.heads[l] ?? 1, ctx.styles.outline[l]?.format ?? '1'); }).join('.') + rule.suffix;
}

const styleOf = (look: Look): Style => defined({ b: look.b || undefined, i: look.i || undefined, u: look.u || undefined, s: look.s || undefined, sup: look.sup || undefined, sub: look.sub || undefined });
/** A paragraph's own words and marks, in order. Runs of white space in the file are one space (the file writes her own extra spaces as elements). */
async function inline(el: Element, ctx: Ctx, look: Look, out: Piece[], space: { last: boolean }): Promise<void> {
  const add = (t: string) => { out.push({ run: { t, ...styleOf(look) } }); };
  for (const node of Array.from(el.childNodes)) {
    if (node.nodeType === 3 || node.nodeType === 4) {
      let t = (node.textContent ?? '').replace(/[\t\n\r ]+/g, ' ');
      if (space.last && t.startsWith(' ')) t = t.slice(1);
      if (t) { space.last = t.endsWith(' '); add(t); }
      continue;
    }
    if (node.nodeType !== 1) continue;
    const c = node as Element;
    if (is(c, 'text', 'span')) {
      const inner = { ...look, ...ctx.styles.of(at(c, 'text', 'style-name'), 'text').look };
      if (ctx.styles.of(at(c, 'text', 'style-name'), 'text').font) ctx.behind.fonts = true;
      if (inner.hide) { if ((c.textContent ?? '').trim()) ctx.behind.hiddenText += 1; } else await inline(c, ctx, inner, out, space);
    } else if (is(c, 'text', 's')) { add(' '.repeat(Math.min(1000, Number(at(c, 'text', 'c') ?? 1) || 1))); space.last = false; }
    else if (is(c, 'text', 'tab')) { add('\t'); space.last = false; }
    else if (is(c, 'text', 'line-break')) { add('\n'); space.last = false; }
    else if (is(c, 'text', 'note')) {
      const end = at(c, 'text', 'note-class') === 'endnote', body = kid(c, 'text', 'note-body');
      const inside: Block[] = [], keep = { breakNext: ctx.breakNext, started: ctx.started };
      ctx.breakNext = false;
      if (body) await blocks(body, ctx, inside);
      Object.assign(ctx, keep);
      const runs: Run[] = [];
      for (const b of inside) if (b.kind === 'p') { if (runs.length) runs.push({ t: ' ' }); runs.push(...b.runs); }
      const key = `${end ? 'e' : 'f'}${ctx.noteNo += 1}`;
      ctx.notes.set(key, { kind: end ? 'endnote' : 'footnote', runs: trimStart(runs) });
      out.push({ run: { t: '', note: key } });
      space.last = false;
    } else if (is(c, 'office', 'annotation')) ctx.behind.comments += 1;
    else if (c.namespaceURI === NS.draw) { await shape(c, ctx, out); space.last = false; }
    else if (is(c, 'text', 'ruby')) { const base = kid(c, 'text', 'ruby-base'); if (base) await inline(base, ctx, look, out, space); }
    // a link, a field, a bookmark: the words it shows
    else await inline(c, ctx, look, out, space);
  }
}

const bytesFrom = (base64: string): Uint8Array | null => { try { return Uint8Array.from(atob(base64.replace(/\s+/g, '')), (c) => c.charCodeAt(0)); } catch { return null; } };
/** Something drawn: a picture comes; a box of words, a drawing, a chart or a formula is counted. A picture boxed with its caption (LibreOffice's Insert Caption) comes with it. */
async function shape(el: Element, ctx: Ctx, out: Piece[]): Promise<void> {
  if (is(el, 'draw', 'a') || is(el, 'draw', 'g')) { for (const c of kids(el)) if (c.namespaceURI === NS.draw) await shape(c, ctx, out); return; }
  if (!is(el, 'draw', 'frame')) { if ((el.textContent ?? '').trim()) ctx.behind.textBoxes += 1; else ctx.behind.objects += 1; return; }
  const box = kid(el, 'draw', 'text-box');
  if (box) {
    if (!has(box, 'draw', 'image')) { ctx.behind.textBoxes += 1; return; }
    const inside: Block[] = [];
    await blocks(box, ctx, inside);
    out.push({ inner: inside });
    return;
  }
  const images = kids(el).filter((c) => is(c, 'draw', 'image'));
  if (kid(el, 'draw', 'object') || kid(el, 'draw', 'object-ole') || !images.length) { ctx.behind.objects += 1; return; }
  let data: Uint8Array | null = null, linked = false;
  // a frame may hold the same picture twice (a drawing and a plain copy): the first that can be kept
  for (const image of images) {
    const inline64 = kid(image, 'office', 'binary-data'), href = at(image, 'xlink', 'href') ?? '';
    if (inline64) data = bytesFrom(inline64.textContent ?? '');
    else if (/^([a-z][a-z0-9+.-]*:|\/|\.\.\/)/i.test(href)) linked = true;
    else if (href) data = await ctx.zip.read(href.replace(/^\.\//, ''), MEDIA_LIMIT);
    if (data && pictureType(data)) break;
    data = null;
  }
  if (!data) { if (linked) ctx.behind.linkedPictures += 1; else ctx.behind.pictures += 1; return; }
  const size = (name: 'width' | 'height', else_: number) => Math.round((inches(at(el, 'svg', name)) ?? 0) * 96) || else_;
  const alt = (kid(el, 'svg', 'desc')?.textContent || kid(el, 'svg', 'title')?.textContent || '').trim();
  out.push({ pic: { kind: 'picture', data, type: pictureType(data), w: size('width', 640), h: size('height', 480), alt } });
}

async function paragraph(p: Element, ctx: Ctx, into: Block[], li?: Li): Promise<void> {
  const style = ctx.styles.of(at(p, 'text', 'style-name'), 'paragraph');
  if (style.font) ctx.behind.fonts = true;
  if (style.look.hide) { if ((p.textContent ?? '').trim()) ctx.behind.hiddenText += 1; return; }
  const named = style.names.map((n) => /^heading (\d+)$/.exec(n)?.[1]).find(Boolean);
  const level = is(p, 'text', 'h') ? Number(at(p, 'text', 'outline-level') ?? 1) || 1 : Number(named ?? 0);
  const heading = Math.min(6, level);
  const role = style.names.includes('title') ? 'title' : style.names.includes('subtitle') ? 'subtitle' : style.names.includes('caption') ? 'caption' : undefined;
  const quote = style.names.some((n) => /^(quotations|quote|intense quote|block text|block quotation)$/.test(n));
  // a heading, a title and a caption look as their style says; words set in italic or bold by their paragraph's style stay so
  const pieces: Piece[] = [];
  await inline(p, ctx, heading || role ? {} : style.look, pieces, { last: true });
  let breakBefore = ctx.breakNext || !!style.para.before || (style.page && ctx.started);
  ctx.breakNext = !!style.para.after;
  const align = style.para.align === 'center' ? 'center' : style.para.align === 'end' || style.para.align === 'right' ? 'right' : undefined;
  const line = li ? lineOf(ctx, li) : {};
  const item = heading ? undefined : line.item;
  let label = !heading ? '' : line.label ?? (at(p, 'text', 'is-list-header') === 'true' ? '' : headNumber(ctx, level));
  const left = style.para.left ?? 0;
  let runs: Run[] = [];
  const flush = (): void => {
    let words = trimStart(runs);
    runs = [];
    if (!hasWords(words)) return;
    const last = words[words.length - 1];
    if (last.note === undefined) words = [...words.slice(0, -1), { ...last, t: last.t.replace(/ +$/, '') }];
    if (label) { words = [{ t: `${label} ` }, ...words]; label = ''; }
    const para: Para = {
      kind: 'p', runs: words,
      ...(heading ? { heading } : {}), ...(role ? { role } : {}), ...(align ? { align } : {}), ...(quote ? { quote: true as const } : {}),
      ...(!item && !heading && !align && !quote && left >= 0.25 && !((style.para.indent ?? 0) < 0) ? { block: Math.min(6, Math.max(1, Math.round(left * 2))) } : {}),
      ...(item ? { item } : {}), ...(breakBefore ? { breakBefore: true as const } : {}), ...(ctx.room ? { room: ctx.room } : {}),
    };
    breakBefore = false;
    ctx.started = true;
    ctx.room = 0;
    into.push(para);
  };
  for (const piece of pieces) {
    if ('run' in piece) { runs.push(piece.run); continue; }
    flush();
    const made: Block[] = 'pic' in piece ? [piece.pic] : piece.inner;
    if (!made.length) continue;
    into.push(breakBefore ? { ...made[0], breakBefore: true as const } : made[0], ...made.slice(1));
    breakBefore = false;
    ctx.started = true;
    ctx.room = 0;
  }
  flush();
  // her empty paragraph: only her Enter
  if (!pieces.some((x) => !('run' in x) || hasWords([x.run])) && !has(p, 'draw', 'frame')) ctx.room += 1;
  // a break with nothing after it in this paragraph starts the next one
  if (breakBefore) ctx.breakNext = true;
}

async function list(el: Element, ctx: Ctx, into: Block[], depth: number, outer?: ListState): Promise<void> {
  let state = outer;
  if (state) state.counts.length = Math.min(state.counts.length, depth);   // a list inside an item starts again
  else {
    const style = at(el, 'text', 'style-name') ?? '', from = at(el, 'text', 'continue-list');
    state = (from ? ctx.byId.get(from) : at(el, 'text', 'continue-numbering') === 'true' ? ctx.byStyle.get(style) : undefined) ?? { key: `o${ctx.listNo += 1}`, counts: [], style };
    ctx.byStyle.set(style, state);
  }
  const id = el.getAttribute('xml:id');
  if (id) ctx.byId.set(id, state);
  for (const item of kids(el)) {
    const header = is(item, 'text', 'list-header');
    if (!header && !is(item, 'text', 'list-item')) continue;
    let first = !header;
    const start = at(item, 'text', 'start-value');
    for (const c of kids(item)) {
      if (is(c, 'text', 'list')) await list(c, ctx, into, depth + 1, state);
      else if (is(c, 'text', 'p') || is(c, 'text', 'h')) { await paragraph(c, ctx, into, first ? { list: state, depth, start } : undefined); first = false; }
      else await block(c, ctx, into);
    }
  }
}

/** A table's cells, each her words and their looks; a picture in a cell follows the table. */
async function table(el: Element, ctx: Ctx, into: Block[]): Promise<void> {
  const rows: Run[][][] = [], after: Block[] = [];
  const rowsOf = (e: Element): Element[] => kids(e).flatMap((c) => (is(c, 'table', 'table-row') ? [c] : c.namespaceURI === NS.table && /^table-(header-rows|rows|row-group)$/.test(c.localName) ? rowsOf(c) : []));
  const breakBefore = ctx.breakNext;
  ctx.breakNext = false;
  for (const tr of rowsOf(el)) {
    const row: Run[][] = [];
    for (const cell of kids(tr)) {
      const covered = is(cell, 'table', 'covered-table-cell');
      if (!covered && !is(cell, 'table', 'table-cell')) continue;
      const times = Math.min(64, Number(at(cell, 'table', 'number-columns-repeated') ?? 1) || 1);
      const runs: Run[] = [];
      if (!covered) {
        const inside: Block[] = [];
        await blocks(cell, ctx, inside);
        for (const b of inside) {
          if (b.kind === 'p') { if (runs.length) runs.push({ t: ' ' }); if (b.item?.bullet) runs.push({ t: '• ' }); runs.push(...b.runs); }
          else if (b.kind === 'table') for (const r of b.rows) for (const inner of r) { if (runs.length) runs.push({ t: ' ' }); runs.push(...inner); }
          else after.push(b);
        }
      }
      for (let k = 0; k < times; k += 1) row.push(runs);
    }
    if (row.length) rows.push(row);
  }
  ctx.breakNext = false;
  ctx.started = true;
  ctx.room = 0;   // (an empty cell is no empty line of hers)
  if (rows.length) into.push({ kind: 'table', rows, ...(breakBefore ? { breakBefore: true as const } : {}) });
  into.push(...after);
}

async function block(c: Element, ctx: Ctx, into: Block[]): Promise<void> {
  if (is(c, 'text', 'p') || is(c, 'text', 'h')) await paragraph(c, ctx, into);
  else if (is(c, 'text', 'list')) await list(c, ctx, into, 0);
  else if (is(c, 'table', 'table')) await table(c, ctx, into);
  else if (c.namespaceURI === NS.draw) {
    const out: Piece[] = [];
    await shape(c, ctx, out);
    for (const piece of out) if ('pic' in piece) into.push(piece.pic); else if ('inner' in piece) into.push(...piece.inner);
  } else if (is(c, 'text', 'tracked-changes')) { if (has(c, 'text', 'insertion') || has(c, 'text', 'deletion')) ctx.tracked = true; }   // the body holds the words with every change made
  else if (c.namespaceURI === NS.text && /^(table-of-content|[a-z]+(-[a-z]+)?-index|bibliography)$/.test(c.localName)) ctx.behind.contents += 1;
  else if (is(c, 'text', 'section') && at(c, 'text', 'display') === 'none') { if ((c.textContent ?? '').trim()) ctx.behind.hiddenText += 1; }
  else if (is(c, 'office', 'annotation')) ctx.behind.comments += 1;
  else if (!is(c, 'office', 'forms') && !(c.namespaceURI === NS.text && /-decls$/.test(c.localName))) await blocks(c, ctx, into);
}
async function blocks(el: Element, ctx: Ctx, into: Block[], tick?: () => Promise<void>): Promise<void> {
  for (const c of kids(el)) { await block(c, ctx, into); if (tick) await tick(); }
}

/** The pages' headers and footers that hold words. */
function edgesOf(styles: Element | null): { header: number; footer: number } {
  const found = { header: new Set<string>(), footer: new Set<string>() };
  const master = styles ? kid(styles, 'office', 'master-styles') : undefined;
  for (const page of master ? kids(master) : []) for (const part of kids(page)) {
    const kind = /^header/.test(part.localName) ? 'header' : /^footer/.test(part.localName) ? 'footer' : null;
    const words = (part.textContent ?? '').trim();
    if (kind && words && at(part, 'style', 'display') !== 'false') found[kind].add(words);
  }
  return { header: found.header.size, footer: found.footer.size };
}

export async function readOdt(bytes: Uint8Array, opts: { parse?: ParseXml; progress?: (done: number, of: number) => Promise<void> } = {}): Promise<ReadFile> {
  const parse = opts.parse ?? browserParse;
  const zip = openZip(bytes);
  const part = async (name: string): Promise<Element | null> => { const b = await zip.read(name, XML_LIMIT); return b ? xmlOf(b, parse) : null; };
  const kind = await zip.read('mimetype', 1000);
  if (kind && !decode(kind).startsWith('application/vnd.oasis.opendocument.text')) throw new Refusal('importUnread');
  const manifest = await zip.read('META-INF/manifest.xml', XML_LIMIT);
  if (manifest && decode(manifest).includes('encryption-data')) throw new Refusal('importLocked');
  const content = await part('content.xml');
  const text = kid(kid(content, 'office', 'body'), 'office', 'text');
  if (!content || !text) throw new Refusal('importUnread');
  const styleRoot = await part('styles.xml');
  const styles = stylesOf(styleRoot ? [styleRoot, content] : [content]);
  const ctx: Ctx = { zip, styles, behind: nothingBehind(), tracked: false, notes: new Map(), noteNo: 0, started: false, breakNext: false, room: 0, listNo: 0, byId: new Map(), byStyle: new Map(), heads: [] };
  const out: Block[] = [];
  const total = text.children.length;
  let seen = 0;
  await blocks(text, ctx, out, async () => { seen += 1; if (opts.progress && seen % 200 === 0) await opts.progress(Math.min(seen, total), total); });
  const edges = edgesOf(styleRoot);
  ctx.behind.headers = edges.header;
  ctx.behind.footers = edges.footer;
  return { blocks: out, notes: ctx.notes, behind: ctx.behind, tracked: ctx.tracked };
}
