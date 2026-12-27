// IMPORT A DRAFT OPENS A FILE · Word (EXPORT; Fable's import-file-brief-dec24.md). The file is read here, on this computer: no address inside it is ever opened, and no entity is ever declared (a file with
// a DOCTYPE is refused). Her words come out letter for letter; what cannot come is counted, so the plan screen can say it. The XML is read by the browser's own parser (`parse`, which the box check swaps).
import { MAX_FILE, openZip, type Zip } from './zipRead';
import { nothingBehind, Refusal, type Behind, type Block, type Bullet, type FigureMark, type ListItem, type Note, type Para, type Picture, type ReadFile, type Run, type SectionMark, type Style, type Table } from './types';
import { numberLabel, type NumberKind, type NumberStyle } from '../markRuns';

const W = ['http://schemas.openxmlformats.org/wordprocessingml/2006/main', 'http://purl.oclc.org/ooxml/wordprocessingml/main'];
const R = ['http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'http://purl.oclc.org/ooxml/officeDocument/relationships'];
const M = ['http://schemas.openxmlformats.org/officeDocument/2006/math', 'http://purl.oclc.org/ooxml/officeDocument/math'];
const MC = 'http://schemas.openxmlformats.org/markup-compatibility/2006';
const XML_LIMIT = 64 * 1024 * 1024;
const MEDIA_LIMIT = 32 * 1024 * 1024;
const EMU_PX = 9525;

export type ParseXml = (xml: string) => Document;
const browserParse: ParseXml = (xml) => new DOMParser().parseFromString(xml, 'application/xml');

const decode = (b: Uint8Array): string => new TextDecoder(b[0] === 0xff && b[1] === 0xfe ? 'utf-16le' : b[0] === 0xfe && b[1] === 0xff ? 'utf-16be' : 'utf-8').decode(b);
function xmlOf(bytes: Uint8Array, parse: ParseXml): Element {
  const text = decode(bytes);
  if (/<!(DOCTYPE|ENTITY)/i.test(text)) throw new Refusal('importNotWord');
  const doc = parse(text);
  const root = doc.documentElement;
  if (!root || root.localName === 'parsererror' || doc.getElementsByTagName('parsererror').length > 0) throw new Refusal('importNotWhole');
  return root;
}

// ---- reading the tree ------------------------------------------------------------------------------------------------------------------------------------------------
const kids = (el: Element): Element[] => Array.from(el.children);
const isW = (el: Element, name: string): boolean => el.localName === name && W.includes(el.namespaceURI ?? '');
const kid = (el: Element | undefined | null, name: string): Element | undefined => (el ? kids(el).find((c) => isW(c, name)) : undefined);
const inNs = (el: Element | undefined | null, spaces: readonly string[], name: string): string | null => {
  if (!el) return null;
  for (const ns of spaces) if (el.hasAttributeNS(ns, name)) return el.getAttributeNS(ns, name);
  return el.hasAttribute(name) ? el.getAttribute(name) : null;
};
const wval = (el: Element | undefined | null, name = 'val'): string | null => inNs(el, W, name);
const wnum = (el: Element | undefined | null, name = 'val'): number | undefined => { const v = wval(el, name); const n = v === null ? NaN : Number(v); return Number.isFinite(n) ? n : undefined; };
const onOff = (el: Element | undefined): boolean | undefined => { if (!el) return undefined; const v = wval(el); return !(v === '0' || v === 'false' || v === 'off' || v === 'none'); };
function walkAll(el: Element, visit: (e: Element) => boolean | void): void {   // every element under `el`; a `false` from visit goes no deeper
  for (const c of kids(el)) if (visit(c) !== false) walkAll(c, visit);
}
const findAll = (el: Element, local: string): Element[] => { const out: Element[] = []; walkAll(el, (e) => { if (e.localName === local) out.push(e); }); return out; };

// ---- the parts -------------------------------------------------------------------------------------------------------------------------------------------------------
interface Rel { target: string; external: boolean; type: string }
const resolvePath = (base: string, target: string): string => {
  if (target.startsWith('/')) return target.slice(1);
  const out = base.split('/').slice(0, -1);
  for (const step of target.split('/')) { if (step === '..') out.pop(); else if (step !== '.') out.push(step); }
  return out.join('/');
};
async function relsOf(zip: Zip, part: string, parse: ParseXml): Promise<Map<string, Rel>> {
  const cut = part.lastIndexOf('/') + 1;
  const bytes = await zip.read(`${part.slice(0, cut)}_rels/${part.slice(cut)}.rels`, XML_LIMIT);
  const out = new Map<string, Rel>();
  if (!bytes) return out;
  for (const r of kids(xmlOf(bytes, parse))) {
    const id = r.getAttribute('Id'), target = r.getAttribute('Target');
    if (!id || !target) continue;
    const external = r.getAttribute('TargetMode') === 'External';
    out.set(id, { external, type: (r.getAttribute('Type') ?? '').split('/').pop() ?? '', target: external ? target : resolvePath(part, target) });
  }
  return out;
}

// ---- looks and styles -------------------------------------------------------------------------------------------------------------------------------------------------
interface RunLook { b?: boolean; i?: boolean; u?: boolean; s?: boolean; sup?: boolean; sub?: boolean; vanish?: boolean }
interface ParaLook { jc?: string; numId?: string; ilvl?: number; outline?: number; left?: number; hanging?: number; breakBefore?: boolean }
interface StyleInfo { name: string; r: RunLook; p: ParaLook }
const defined = <T extends object>(o: T): T => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== null)) as T;

function runLook(rPr: Element | undefined): RunLook {
  if (!rPr) return {};
  const u = kid(rPr, 'u'), vert = wval(kid(rPr, 'vertAlign'));
  return defined({
    b: onOff(kid(rPr, 'b')), i: onOff(kid(rPr, 'i')), u: u ? (wval(u) ?? 'single') !== 'none' : undefined,
    s: onOff(kid(rPr, 'strike')) ?? onOff(kid(rPr, 'dstrike')),
    sup: vert ? vert === 'superscript' : undefined, sub: vert ? vert === 'subscript' : undefined, vanish: onOff(kid(rPr, 'vanish')),
  });
}
function paraLook(pPr: Element | undefined): ParaLook {
  if (!pPr) return {};
  const num = kid(pPr, 'numPr'), ind = kid(pPr, 'ind');
  return defined({
    jc: wval(kid(pPr, 'jc')) ?? undefined,
    numId: wval(kid(num, 'numId')) ?? undefined, ilvl: wnum(kid(num, 'ilvl')),
    outline: wnum(kid(pPr, 'outlineLvl')),
    left: wnum(ind, 'left') ?? wnum(ind, 'start'), hanging: wnum(ind, 'hanging'),
    breakBefore: onOff(kid(pPr, 'pageBreakBefore')),
  });
}
function stylesOf(root: Element | null, behind: Behind): (id: string | null) => StyleInfo {
  const raw = new Map<string, Element>();
  if (root) {
    for (const s of kids(root)) if (isW(s, 'style')) { const id = wval(s, 'styleId'); if (id) raw.set(id, s); }
    const fonts = kid(kid(kid(kid(root, 'docDefaults'), 'rPrDefault'), 'rPr'), 'rFonts');
    if (fonts && wval(fonts, 'ascii')) behind.fonts = true;
  }
  const made = new Map<string, StyleInfo>();
  const of = (id: string | null, seen: Set<string> = new Set()): StyleInfo => {
    if (!id) return { name: '', r: {}, p: {} };
    const had = made.get(id);
    if (had) return had;
    const el = raw.get(id);
    if (!el) return { name: id.toLowerCase(), r: {}, p: {} };
    seen.add(id);
    const based = wval(kid(el, 'basedOn'));
    const up = based && !seen.has(based) ? of(based, seen) : { name: '', r: {}, p: {} };
    const info: StyleInfo = { name: (wval(kid(el, 'name')) ?? id).toLowerCase(), r: { ...up.r, ...runLook(kid(el, 'rPr')) }, p: { ...up.p, ...paraLook(kid(el, 'pPr')) } };
    made.set(id, info);
    return info;
  };
  return of;
}

// ---- lists ----------------------------------------------------------------------------------------------------------------------------------------------------------
interface Level { fmt: string; text: string; start: number; left: number }
interface Abstract { levels: Map<number, Level>; styleLink?: string; numStyleLink?: string }
interface Num { abs: string; over: Map<number, { start?: number; level?: Level }> }
const levelOf = (lvl: Element): Level => ({ fmt: wval(kid(lvl, 'numFmt')) ?? 'decimal', text: wval(kid(lvl, 'lvlText')) ?? '', start: wnum(kid(lvl, 'start')) ?? 1, left: wnum(kid(kid(lvl, 'pPr'), 'ind'), 'left') ?? wnum(kid(kid(lvl, 'pPr'), 'ind'), 'start') ?? 0 });
function numberingOf(root: Element | null): { level(numId: string, ilvl: number): Level | undefined; list(numId: string): string; next(numId: string, ilvl: number): { n: number; counts: number[] } } {
  const abstracts = new Map<string, Abstract>(), nums = new Map<string, Num>();
  if (root) for (const el of kids(root)) {
    if (isW(el, 'abstractNum')) {
      const a: Abstract = { levels: new Map(), styleLink: wval(kid(el, 'styleLink')) ?? undefined, numStyleLink: wval(kid(el, 'numStyleLink')) ?? undefined };
      for (const lvl of kids(el)) if (isW(lvl, 'lvl')) a.levels.set(wnum(lvl, 'ilvl') ?? 0, levelOf(lvl));
      abstracts.set(wval(el, 'abstractNumId') ?? '', a);
    } else if (isW(el, 'num')) {
      const n: Num = { abs: wval(kid(el, 'abstractNumId')) ?? '', over: new Map() };
      for (const o of kids(el)) if (isW(o, 'lvlOverride')) {
        const lvl = kid(o, 'lvl');
        n.over.set(wnum(o, 'ilvl') ?? 0, { start: wnum(kid(o, 'startOverride')), ...(lvl ? { level: levelOf(lvl) } : {}) });
      }
      nums.set(wval(el, 'numId') ?? '', n);
    }
  }
  const absOf = (id: string): [string, Abstract | undefined] => {
    const a = abstracts.get(id);
    if (a?.numStyleLink) { for (const [k, b] of abstracts) if (b.styleLink === a.numStyleLink && b !== a) return [k, b]; }
    return [id, a];
  };
  const level = (numId: string, ilvl: number): Level | undefined => {
    const n = nums.get(numId);
    if (!n) return undefined;
    return n.over.get(ilvl)?.level ?? absOf(n.abs)[1]?.levels.get(ilvl);
  };
  const counts = new Map<string, number[]>(), begun = new Set<string>();
  return {
    level,
    // lists that keep one count are one list (two of Word's lists over one definition count on: 3, 4, a, 5)
    list(numId: string): string { const n = nums.get(numId); return n ? absOf(n.abs)[0] : numId; },
    next(numId: string, ilvl: number) {
      const n = nums.get(numId), abs = n ? absOf(n.abs)[0] : numId;
      const c = counts.get(abs) ?? [];
      counts.set(abs, c);
      if (n && !begun.has(numId)) {   // a list that says where it starts does so the first time it is used
        begun.add(numId);
        for (const [k, o] of n.over) if (o.start !== undefined) { c[k] = o.start - 1; c.length = k + 1; }
      }
      for (let k = 0; k < ilvl; k += 1) if (c[k] === undefined) c[k] = level(numId, k)?.start ?? 1;
      if (c[ilvl] === undefined) c[ilvl] = (level(numId, ilvl)?.start ?? 1) - 1;
      c[ilvl] += 1;
      c.length = ilvl + 1;
      return { n: c[ilvl], counts: c.slice() };
    },
  };
}
const STYLE_OF: Record<string, NumberStyle> = { decimal: 'decimal', decimalZero: 'decimal', lowerLetter: 'lower-alpha', upperLetter: 'upper-alpha', lowerRoman: 'lower-roman', upperRoman: 'upper-roman' };
const BULLETS: ReadonlyArray<readonly [RegExp, Bullet]> = [
  [/^[○◦oºo]$/, 'bullet-circle'], [/^[▪■□◾▫]$/, 'bullet-square'], [/^[–—‒-]$/, 'bullet-dash'], [/^[→➔➢➤⇒]$/, 'bullet-arrow'], [/^[✓✔✅]$/, 'bullet-tick'],
];
export const bulletOf = (mark: string): Bullet => BULLETS.find(([re]) => re.test(mark))?.[1] ?? 'bullet';
/** The app's kind of numbered list for Word's way of writing its numbers. */
export function kindOf(fmt: string, text: string): NumberKind {
  if ((text.match(/%\d/g) ?? []).length > 1) return 'outline';
  const style = STYLE_OF[fmt] ?? 'decimal';
  if (style === 'lower-alpha') return 'lower-alpha';
  if (style === 'upper-alpha') return 'upper-alpha';
  if (style === 'lower-roman') return 'lower-roman';
  if (style === 'upper-roman') return 'upper-roman';
  return /\)\s*$/.test(text) ? 'decimal-paren' : 'decimal-dot';
}

// a list mark typed at the head of a line (some writers type them, and the app's own file writes a counted number this way): the mark and its tab go, the line joins a list
const TYPED = /^(?:([•◦▪■▫□‣⁃∙●○✓✔➢➤→*–—-])|(\d{1,4}(?:\.\d{1,3})*\.|\d{1,4}\)|[a-zA-Z][.)]|(?:[ivxl]{2,}|[IVXL]{2,})[.)]|\d{1,3}(?:\.\d{1,3})+))\t/;
const ROMAN_VALUE: Record<string, number> = { i: 1, v: 5, x: 10, l: 50, c: 100 };
const romanValue = (s: string): number => [...s.toLowerCase()].reduce((sum, c, k, all) => sum + (ROMAN_VALUE[c] < (ROMAN_VALUE[all[k + 1]] ?? 0) ? -ROMAN_VALUE[c] : ROMAN_VALUE[c]), 0);
export function typedNumber(label: string): { kind: NumberKind; n: number; style: string } {
  const close = label.endsWith(')') ? ')' : '.', body = label.replace(/[.)]$/, '');
  if (/^\d+(\.\d+)+$/.test(body)) return { kind: 'outline', n: Number(body.split('.').pop()), style: `outline${body.split('.').length}` };
  if (/^\d+$/.test(body)) return { kind: close === ')' ? 'decimal-paren' : 'decimal-dot', n: Number(body), style: `1${close}` };
  if (/^[ivxl]{2,}$/.test(body) || body === 'i') return { kind: 'lower-roman', n: romanValue(body), style: `i${close}` };
  if (/^[IVXL]{2,}$/.test(body) || body === 'I') return { kind: 'upper-roman', n: romanValue(body), style: `I${close}` };
  const lower = body === body.toLowerCase();
  return { kind: lower ? 'lower-alpha' : 'upper-alpha', n: body.toLowerCase().charCodeAt(0) - 96, style: `${lower ? 'a' : 'A'}${close}` };
}

// ---- reading the words ------------------------------------------------------------------------------------------------------------------------------------------------
type Piece = { run: Run } | { brk: true } | { pic: Picture };
interface Field { instr: string; result: boolean; toc: boolean }
interface Ctx {
  style: (id: string | null) => StyleInfo;
  numbers: ReturnType<typeof numberingOf>;
  behind: Behind;
  tracked: boolean;
  fields: Field[];
  hidden: boolean;
  media: (id: string) => Promise<{ data: Uint8Array | null; type: string; linked: boolean } | null>;
  marks: SectionMark[];
  /** the hex of what the last mark's Section did not print (store/proseDocx.ts) */
  said: string;
  saidTitle: string;
  /** inside her Title Page, as the app's own file says: its blank lines are lines of it */
  sheet: boolean;
  sections: Element[];
  breakNext: boolean;
  join: Para | null;
  /** the empty paragraphs met since her last one */
  room: number;
  /** the paragraph before was a drop cap: this one carries on its words */
  capped?: boolean;
  figure?: FigureMark;
  typed: { styles: string[]; list: number };
}
const skipping = (ctx: Ctx): boolean => ctx.fields.some((f) => f.toc || !f.result);
const PICTURE_TYPES: ReadonlyArray<readonly [string, number[]]> = [['image/png', [0x89, 0x50, 0x4e, 0x47]], ['image/jpeg', [0xff, 0xd8, 0xff]], ['image/gif', [0x47, 0x49, 0x46, 0x38]], ['image/bmp', [0x42, 0x4d]]];
export const pictureType = (b: Uint8Array): string => PICTURE_TYPES.find(([, sig]) => sig.every((v, k) => b[k] === v))?.[0] ?? (b.length > 12 && b[0] === 0x52 && b[1] === 0x49 && b[8] === 0x57 && b[9] === 0x45 ? 'image/webp' : '');

async function picture(ctx: Ctx, out: Piece[], id: string | null, w: number, h: number, alt: string): Promise<void> {
  if (!id) return;
  const got = await ctx.media(id);
  if (!got) return;
  if (got.linked) { ctx.behind.linkedPictures += 1; return; }
  if (!got.data || !got.type) { ctx.behind.pictures += 1; return; }
  out.push({ pic: { kind: 'picture', data: got.data, type: got.type, w: w > 0 ? w : 640, h: h > 0 ? h : 480, alt } });
}
async function drawing(el: Element, ctx: Ctx, out: Piece[]): Promise<void> {
  for (const box of kids(el)) {
    if (box.localName !== 'inline' && box.localName !== 'anchor') continue;
    const extent = kids(box).find((c) => c.localName === 'extent'), props = kids(box).find((c) => c.localName === 'docPr');
    const w = Math.round(Number(extent?.getAttribute('cx') ?? 0) / EMU_PX), h = Math.round(Number(extent?.getAttribute('cy') ?? 0) / EMU_PX);
    const boxes = findAll(box, 'txbxContent').length;
    ctx.behind.textBoxes += boxes;
    const uri = findAll(box, 'graphicData')[0]?.getAttribute('uri') ?? '';
    if (/\/(chart|diagram)/.test(uri) || /chartex/.test(uri)) { ctx.behind.charts += 1; continue; }
    const blips: Element[] = [];
    walkAll(box, (e) => { if (e.localName === 'txbxContent') return false; if (e.localName === 'blip') blips.push(e); return true; });
    for (const blip of blips) {
      const embed = inNs(blip, R, 'embed'), link = inNs(blip, R, 'link');
      await picture(ctx, out, embed || link, w, h, props?.getAttribute('descr') || '');
    }
    if (!blips.length && !boxes) ctx.behind.objects += 1;
  }
}
async function vml(el: Element, ctx: Ctx, out: Piece[]): Promise<void> {
  ctx.behind.textBoxes += findAll(el, 'txbxContent').length;
  const shape = findAll(el, 'shape')[0];
  const style = shape?.getAttribute('style') ?? '';
  const pt = (name: string) => Math.round(Number(new RegExp(`${name}:([\\d.]+)pt`).exec(style)?.[1] ?? 0) * 4 / 3);
  for (const data of findAll(el, 'imagedata')) await picture(ctx, out, inNs(data, R, 'id'), pt('width'), pt('height'), shape?.getAttribute('alt') ?? '');
}

const add = (out: Piece[], t: string, look: RunLook): void => {
  const style: Style = defined({ b: look.b || undefined, i: look.i || undefined, u: look.u || undefined, s: look.s || undefined, sup: look.sup || undefined, sub: look.sub || undefined });
  out.push({ run: { t, ...style } });
};
async function run(r: Element, ctx: Ctx, base: RunLook, out: Piece[]): Promise<void> {
  const rPr = kid(r, 'rPr');
  const rStyle = wval(kid(rPr, 'rStyle'));
  const named = rStyle ? ctx.style(rStyle) : null;
  // a note's reference and a link are set in a style of their own: their look is the style's, not hers
  const own = named && !/reference|hyperlink|internet link/.test(named.name) ? named.r : {};
  const look: RunLook = { ...base, ...own, ...runLook(rPr) };
  const fonts = kid(rPr, 'rFonts');
  if (fonts && wval(fonts, 'ascii')) ctx.behind.fonts = true;
  for (const c of kids(r)) {
    if (isW(c, 'fldChar')) {
      const type = wval(c, 'fldCharType');
      if (type === 'begin') ctx.fields.push({ instr: '', result: false, toc: false });
      else if (type === 'separate') {
        const f = ctx.fields[ctx.fields.length - 1];
        if (f) { f.result = true; f.toc = /^\s*TOC\b/i.test(f.instr); if (f.toc && ctx.fields.filter((x) => x.toc).length === 1) ctx.behind.contents += 1; }
      } else if (type === 'end') ctx.fields.pop();
      continue;
    }
    if (isW(c, 'instrText')) { const f = ctx.fields[ctx.fields.length - 1]; if (f && !f.result) f.instr += c.textContent ?? ''; continue; }
    if (skipping(ctx)) continue;
    if (c.localName === 'AlternateContent' && c.namespaceURI === MC) {
      const choice = kids(c).find((x) => x.localName === 'Choice') ?? kids(c).find((x) => x.localName === 'Fallback');
      if (choice) for (const x of kids(choice)) { if (isW(x, 'drawing')) await drawing(x, ctx, out); else if (isW(x, 'pict') || isW(x, 'object')) await vml(x, ctx, out); }
      continue;
    }
    if (look.vanish && (isW(c, 't') || isW(c, 'tab') || isW(c, 'br'))) { if (!ctx.hidden) ctx.behind.hiddenText += 1; ctx.hidden = true; continue; }
    if (isW(c, 't')) { const t = c.textContent ?? ''; if (t) { ctx.hidden = false; add(out, t, look); } }
    else if (isW(c, 'tab') || isW(c, 'ptab')) add(out, '\t', look);
    else if (isW(c, 'br')) { if (wval(c, 'type') === 'page' || wval(c, 'type') === 'column') out.push({ brk: true }); else add(out, '\n', look); }
    else if (isW(c, 'cr')) add(out, '\n', look);
    else if (isW(c, 'noBreakHyphen')) add(out, '-', look);
    else if (isW(c, 'sym')) { const code = parseInt(wval(c, 'char') ?? '', 16); if (code) add(out, String.fromCharCode(code >= 0xf000 ? code - 0xf000 : code), look); }
    else if (isW(c, 'footnoteReference')) out.push({ run: { t: '', note: `f${wval(c, 'id')}` } });
    else if (isW(c, 'endnoteReference')) out.push({ run: { t: '', note: `e${wval(c, 'id')}` } });
    else if (isW(c, 'drawing')) await drawing(c, ctx, out);
    else if (isW(c, 'pict')) await vml(c, ctx, out);
    else if (isW(c, 'object')) ctx.behind.objects += 1;
  }
}
async function inline(el: Element, ctx: Ctx, base: RunLook, out: Piece[]): Promise<void> {
  for (const c of kids(el)) {
    if (c.localName === 'AlternateContent' && c.namespaceURI === MC) {
      const choice = kids(c).find((x) => x.localName === 'Choice') ?? kids(c).find((x) => x.localName === 'Fallback');
      if (choice) await inline(choice, ctx, base, out);
    } else if (M.includes(c.namespaceURI ?? '') && (c.localName === 'oMath' || c.localName === 'oMathPara')) {
      const t = findAll(c, 't').map((x) => x.textContent ?? '').join('');
      if (t) add(out, t, base);
      ctx.behind.equations += 1;
    } else if (isW(c, 'r')) await run(c, ctx, base, out);
    else if (isW(c, 'ins') || isW(c, 'moveTo')) { ctx.tracked = true; await inline(c, ctx, base, out); }
    else if (isW(c, 'del') || isW(c, 'moveFrom')) ctx.tracked = true;
    else if (isW(c, 'sdt')) { const content = kid(c, 'sdtContent'); if (content) await inline(content, ctx, base, out); }
    else if (isW(c, 'hyperlink') || isW(c, 'smartTag') || isW(c, 'customXml') || isW(c, 'fldSimple') || isW(c, 'dir') || isW(c, 'bdo')) await inline(c, ctx, base, out);
    else if (isW(c, 'bookmarkStart')) mark(c, ctx);
  }
}
/** A mark the app's own Word writer left (store/proseDocx.ts): the title, a Section's name, an unnamed Section's first words, a Title Page's, and in hex what was not printed over it. */
function mark(el: Element, ctx: Ctx): void {
  const m = /^_Wz(Title|Name(\d)|Start(\d)|Cover(\d)|Keep|Line|Again|Notes|Scene|Between|Fig(\d+)x(\d+)|SaidT([0-9a-f]+)|Said([0-9a-f]+))_/.exec(wval(el, 'name') ?? '');
  if (!m) return;
  if (m[7]) { ctx.saidTitle += m[7]; return; }
  if (m[8]) { ctx.said += m[8]; return; }
  if (m[1].startsWith('Fig')) { ctx.figure = { above: Number(m[5]), below: Number(m[6]) }; return; }
  if (m[1].startsWith('Cover')) ctx.sheet = true; else if (m[1].startsWith('Name') || m[1].startsWith('Start')) ctx.sheet = false;
  ctx.said = ''; ctx.saidTitle = '';   // they follow their own mark
  ctx.marks.push(m[1] === 'Title' ? { at: 'title', level: 0 } : m[1] === 'Keep' || m[1] === 'Line' || m[1] === 'Again' || m[1] === 'Notes' || m[1] === 'Scene' || m[1] === 'Between' ? { at: m[1].toLowerCase() as 'keep' | 'line' | 'again' | 'notes' | 'scene' | 'between', level: 0 } : m[1].startsWith('Name') ? { at: 'name', level: Number(m[2]) } : m[1].startsWith('Cover') ? { at: 'start', level: Number(m[4]), cover: true } : { at: 'start', level: Number(m[3]) });
}
const fromHex = (hex: string): string => new TextDecoder().decode(new Uint8Array((hex.match(/../g) ?? []).map((x) => parseInt(x, 16)))).replace(/[\u0000-\u001f]/g, ' ');
/** The marks met since the last block, as this block's (the last wins). */
function takeMarks(ctx: Ctx): { mark?: SectionMark; figure?: FigureMark } {
  const m = ctx.marks[ctx.marks.length - 1], figure = ctx.figure, said = fromHex(ctx.said), saidTitle = fromHex(ctx.saidTitle);
  ctx.marks = []; ctx.figure = undefined; ctx.said = ''; ctx.saidTitle = '';
  return { ...(m ? { mark: { ...m, ...(said ? { said } : {}), ...(saidTitle ? { saidTitle } : {}) } } : {}), ...(figure ? { figure } : {}) };
}

export const hasWords = (runs: readonly Run[]): boolean => runs.some((r) => r.note !== undefined || r.t.trim() !== '');
/** The runs with the spaces and tabs before her first word taken off (a tab or a first-line indent at a paragraph's start is the page's own). */
export function trimStart(runs: Run[]): Run[] {
  const out = runs.slice();
  while (out.length && out[0].note === undefined) {
    const t = out[0].t.replace(/^[\t\n ]+/, '');
    if (t) { out[0] = { ...out[0], t }; break; }
    out.shift();
  }
  return out;
}

/** A paragraph that is only her Enter: no words, nothing drawn in it, and nothing an editor took out of it. */
const HOLDS = new Set(['drawing', 'pict', 'object', 'del', 'moveFrom', 'sym', 'oMath', 'oMathPara', 'fldSimple', 'instrText', 'br']);
function blank(p: Element, pieces: readonly Piece[], joins: boolean): boolean {
  if (joins || pieces.some((x) => !('run' in x) || hasWords([x.run]))) return false;
  let held = false;
  walkAll(p, (e) => { if (HOLDS.has(e.localName)) held = true; return !held; });
  return !held;
}

async function paragraph(p: Element, ctx: Ctx, into: Block[]): Promise<void> {
  const pPr = kid(p, 'pPr');
  const styleId = wval(kid(pPr, 'pStyle'));
  const style = ctx.style(styleId);
  if (/^toc( \d+| heading)$/.test(style.name)) { if (!skipping(ctx)) ctx.behind.contents += 1; return; }
  const look: ParaLook = { ...style.p, ...paraLook(pPr) };
  const h = /^heading ([1-9])$/.exec(style.name) ?? /^heading([1-9])$/i.exec(styleId ?? '');
  const heading = h ? Math.min(6, Number(h[1])) : look.outline !== undefined && look.outline < 9 ? Math.min(6, look.outline + 1) : 0;
  const role = style.name === 'title' ? 'title' : style.name === 'subtitle' ? 'subtitle' : style.name === 'caption' ? 'caption' : undefined;
  const quote = /^(quote|intense quote|block text|block quote|quotations)$/.test(style.name);
  const markRPr = kid(pPr, 'rPr');
  // (a drop cap, as Word writes one and the app's export too: a framed paragraph of its letter before the paragraph it opens. The two are read as one, her letters as they stood)
  const dropCap = /^(drop|margin)$/.test(wval(kid(pPr, 'framePr'), 'dropCap') ?? '');
  const joins = dropCap || !!(kid(markRPr, 'del') ?? kid(markRPr, 'moveFrom'));
  if (kid(markRPr, 'ins') ?? kid(markRPr, 'del') ?? kid(markRPr, 'moveTo') ?? kid(markRPr, 'moveFrom')) ctx.tracked = true;
  // a heading, a title and a caption look as their style says; words set in italic or bold by their paragraph's style stay so
  const base: RunLook = heading || role ? {} : style.r;
  const pieces: Piece[] = [];
  await inline(p, ctx, base, pieces);
  const sect = kid(pPr, 'sectPr');
  if (sect) ctx.sections.push(sect);
  let breakBefore = ctx.breakNext || !!look.breakBefore;
  ctx.breakNext = false;

  const jc = look.jc === 'center' ? 'center' : look.jc === 'right' || look.jc === 'end' ? 'right' : undefined;
  const numbered = look.numId !== undefined && look.numId !== '0' ? ctx.numbers.level(look.numId, look.ilvl ?? 0) : undefined;
  let item: ListItem | undefined, label = '';
  if (numbered && numbered.fmt !== 'none') {
    const ilvl = look.ilvl ?? 0;
    if (heading) {
      // a numbered heading's number is written by Word: it is part of the words she sees
      if (numbered.fmt !== 'bullet') {
        const { counts } = ctx.numbers.next(look.numId!, ilvl);
        label = numbered.text.replace(/%(\d)/g, (_, k) => numberLabel(counts[Number(k) - 1] ?? 1, STYLE_OF[ctx.numbers.level(look.numId!, Number(k) - 1)?.fmt ?? 'decimal'] ?? 'decimal', '.').replace(/\.$/, ''));
      }
    } else if (numbered.fmt === 'bullet') item = { level: ilvl, list: `n${ctx.numbers.list(look.numId!)}`, bullet: bulletOf(numbered.text), indented: numbered.left && look.left ? Math.max(0, Math.round((look.left - numbered.left) / 720)) : 0 };
    else { const { n } = ctx.numbers.next(look.numId!, ilvl); item = { level: ilvl, list: `n${ctx.numbers.list(look.numId!)}`, num: { kind: kindOf(numbered.fmt, numbered.text), n } }; }
  }
  const typedHere = !item && !heading && (look.hanging !== undefined && look.hanging > 0 || /^list paragraph$/.test(style.name));

  // the app's mark names where a Section begins: it goes to the first thing this paragraph makes
  const flush = (runs: Run[]): void => {
    // (after a drop cap a space at the start is her own, between its letter and the next word)
    let words = ctx.sheet || (ctx.capped && ctx.join) ? runs : trimStart(runs);
    // (her break written as one line's room is a paragraph with no words: it comes back as a break)
    if (!ctx.sheet && !hasWords(words)) { if (ctx.marks.some((m) => m.at === 'scene')) into.push({ kind: 'p', runs: [], align: 'center', ...takeMarks(ctx) }); return; }
    let it = item;
    if (typedHere && words.length) {
      const first = words[0], m = first.note === undefined ? TYPED.exec(words.slice(0, 3).map((r) => r.t).join('')) : null;
      if (m) {
        let cut = m[0].length;
        words = words.slice();
        while (cut > 0 && words.length) { const t = words[0].t; if (t.length <= cut) { cut -= t.length; words.shift(); } else { words[0] = { ...words[0], t: t.slice(cut) }; cut = 0; } }
        const bullet = m[1], number = m[2] ? typedNumber(m[2]) : null;
        const key = bullet ?? number!.style;
        if (!ctx.typed.styles.length) ctx.typed.list += 1;
        const at = ctx.typed.styles.indexOf(key);
        const depth = at >= 0 ? at : ctx.typed.styles.push(key) - 1;
        ctx.typed.styles.length = depth + 1;
        const level = look.left !== undefined && look.hanging !== undefined && look.left > 720 ? Math.max(depth, Math.round(look.left / 720) - 1) : depth;
        it = { level, list: `t${ctx.typed.list}`, ...(bullet ? { bullet: bulletOf(bullet) } : { num: { kind: number!.kind, n: number!.n } }) };
      }
    }
    if (!it) ctx.typed.styles = [];
    if (label) words = [{ t: `${label} ` }, ...words];
    const para: Para = {
      kind: 'p', runs: words,
      ...(heading ? { heading } : {}), ...(role ? { role } : {}), ...(jc ? { align: jc } : {}), ...(quote ? { quote: true as const } : {}),
      ...(!it && !heading && !jc && !quote && (look.left ?? 0) >= 360 && !look.hanging ? { block: Math.min(6, Math.max(1, Math.round((look.left ?? 0) / 720))) } : {}),
      ...(it ? { item: it } : {}), ...(breakBefore ? { breakBefore: true as const } : {}), ...(ctx.room ? { room: ctx.room } : {}), ...takeMarks(ctx),
    };
    breakBefore = false;
    ctx.room = 0;
    if (ctx.join) {
      // (her paragraph's own look, not the cap's frame)
      if (ctx.capped) { const { runs: _, ...own } = para; Object.assign(ctx.join, own); }
      ctx.join.runs = [...ctx.join.runs, ...para.runs]; para.runs = [];
    } else into.push(para);
    ctx.join = joins ? (ctx.join ?? para) : null;
    ctx.capped = dropCap;
  };
  let line: Run[] = [];
  for (const piece of pieces) {
    if ('run' in piece) line.push(piece.run);
    else if ('brk' in piece) { flush(line); line = []; breakBefore = true; }
    else { flush(line); line = []; into.push({ ...piece.pic, ...(breakBefore ? { breakBefore: true as const } : {}), ...takeMarks(ctx) }); breakBefore = false; ctx.room = 0; }
  }
  flush(line);
  if (blank(p, pieces, joins)) ctx.room += 1;
  if (!joins) { ctx.join = null; ctx.capped = false; }
  // a break with nothing after it in this paragraph starts the next one
  if (breakBefore) ctx.breakNext = true;
  if (sect && (wval(kid(sect, 'type')) ?? 'nextPage') !== 'continuous') ctx.breakNext = true;
}

/** A table's cells, each her words and their looks; a picture in a cell follows the table. */
async function table(tbl: Element, ctx: Ctx, into: Block[]): Promise<void> {
  const own = takeMarks(ctx);   // before its cells are read: a mark is the table's, not a cell's
  const rows: Run[][][] = [], after: Block[] = [];
  const cellsOf = (el: Element, name: string): Element[] => {
    const out: Element[] = [];
    for (const c of kids(el)) {
      if (isW(c, name)) out.push(c);
      else if (isW(c, 'sdt')) { const content = kid(c, 'sdtContent'); if (content) out.push(...cellsOf(content, name)); }
      else if (isW(c, 'ins') || isW(c, 'customXml') || isW(c, 'smartTag')) out.push(...cellsOf(c, name));
    }
    return out;
  };
  for (const tr of cellsOf(tbl, 'tr')) {
    if (kid(kid(tr, 'trPr'), 'del')) { ctx.tracked = true; continue; }
    const row: Run[][] = [];
    for (const tc of cellsOf(tr, 'tc')) {
      const props = kid(tc, 'tcPr'), merge = kid(props, 'vMerge');
      const inside: Block[] = [];
      await blocks(tc, ctx, inside);
      const runs: Run[] = [];
      for (const b of inside) {
        if (b.kind === 'p') { if (runs.length) runs.push({ t: ' ' }); if (b.item?.bullet) runs.push({ t: '• ' }); runs.push(...b.runs); }
        else if (b.kind === 'table') for (const r of b.rows) for (const cell of r) { if (runs.length) runs.push({ t: ' ' }); runs.push(...cell); }
        else after.push(b);
      }
      row.push(merge && (wval(merge) ?? 'continue') === 'continue' ? [] : runs);
      for (let k = (wnum(kid(props, 'gridSpan')) ?? 1) - 1; k > 0; k -= 1) row.push([]);
    }
    if (row.length) rows.push(row);
  }
  const t: Table = { kind: 'table', rows, ...(ctx.breakNext ? { breakBefore: true as const } : {}), ...own };
  ctx.breakNext = false;
  ctx.join = null;
  ctx.room = 0;
  if (rows.length) into.push(t);
  into.push(...after);
}

async function blocks(el: Element, ctx: Ctx, into: Block[], tick?: () => Promise<void>): Promise<void> {
  for (const c of kids(el)) {
    if (isW(c, 'p')) { await paragraph(c, ctx, into); if (tick) await tick(); }
    else if (isW(c, 'tbl')) await table(c, ctx, into);
    else if (isW(c, 'sdt')) {
      const gallery = wval(kid(kid(kid(c, 'sdtPr'), 'docPartObj'), 'docPartGallery'));
      if (gallery === 'Table of Contents') { ctx.behind.contents += 1; continue; }
      const content = kid(c, 'sdtContent');
      if (content) await blocks(content, ctx, into, tick);
    } else if (isW(c, 'ins') || isW(c, 'moveTo')) { ctx.tracked = true; await blocks(c, ctx, into, tick); }
    else if (isW(c, 'del') || isW(c, 'moveFrom')) ctx.tracked = true;
    else if (isW(c, 'customXml') || isW(c, 'smartTag')) await blocks(c, ctx, into, tick);
    else if (isW(c, 'bookmarkStart')) mark(c, ctx);
    else if (isW(c, 'sectPr')) ctx.sections.push(c);
    else if (isW(c, 'altChunk')) ctx.behind.objects += 1;
    else if (c.localName === 'AlternateContent' && c.namespaceURI === MC) { const choice = kids(c).find((x) => x.localName === 'Choice') ?? kids(c).find((x) => x.localName === 'Fallback'); if (choice) await blocks(choice, ctx, into, tick); }
  }
}

const has = (bytes: Uint8Array, name: string): boolean => {
  const want = new Uint8Array([...name].flatMap((c) => [c.charCodeAt(0), 0]));
  outer: for (let i = 0; i + want.length <= bytes.length; i += 1) { for (let k = 0; k < want.length; k += 1) if (bytes[i + k] !== want[k]) continue outer; return true; }
  return false;
};
/** Why these bytes are no Word file, said before they are opened; null: they start as a zip does. A locked .docx and a .doc from before 2007 are the same older kind of file (OLE), told apart by what stands in it. */
function refusalOf(bytes: Uint8Array): Refusal | null {
  if (bytes.length > MAX_FILE) return new Refusal('importTooBig');
  if (bytes[0] === 0x50 && bytes[1] === 0x4b) return null;
  if (bytes[0] === 0xd0 && bytes[1] === 0xcf && bytes[2] === 0x11 && bytes[3] === 0xe0) {
    if (has(bytes, 'EncryptedPackage')) return new Refusal('importLocked');
    return new Refusal(has(bytes, 'WordDocument') ? 'importOldWord' : 'importNotWord');
  }
  return new Refusal('importNotWord');
}

export async function readDocx(bytes: Uint8Array, opts: { parse?: ParseXml; progress?: (done: number, of: number) => Promise<void> } = {}): Promise<ReadFile> {
  const parse = opts.parse ?? browserParse;
  const no = refusalOf(bytes);
  if (no) throw no;
  const zip = openZip(bytes);
  const read = async (name: string): Promise<Element | null> => { const b = await zip.read(name, XML_LIMIT); return b ? xmlOf(b, parse) : null; };
  const top = await relsOf(zip, '', parse);
  const main = [...top.values()].find((r) => r.type === 'officeDocument')?.target ?? 'word/document.xml';
  const root = await read(main);
  const body = root ? kid(root, 'body') : undefined;
  if (!root || !body) throw new Refusal('importNotWord');
  const rels = await relsOf(zip, main, parse);
  const partOf = async (type: string): Promise<Element | null> => { const r = [...rels.values()].find((x) => x.type === type && !x.external); return r ? read(r.target) : null; };

  const behind = nothingBehind();
  const style = stylesOf(await partOf('styles'), behind);
  const numbers = numberingOf(await partOf('numbering'));
  const got = new Map<string, { data: Uint8Array | null; type: string; linked: boolean }>();
  const media = async (id: string) => {
    const had = got.get(id);
    if (had) return had;
    const rel = rels.get(id);
    if (!rel) return null;
    let out: { data: Uint8Array | null; type: string; linked: boolean };
    if (rel.external) out = { data: null, type: '', linked: true };
    else { const data = await zip.read(rel.target, MEDIA_LIMIT); out = { data, type: data ? pictureType(data) : '', linked: false }; }
    got.set(id, out);
    return out;
  };
  const fresh = (): Ctx => ({ style, numbers, behind, tracked: false, fields: [], hidden: false, media, marks: [], said: '', saidTitle: '', sheet: false, sections: [], breakNext: false, join: null, room: 0, typed: { styles: [], list: 0 } });

  const notes = new Map<string, Note>();
  for (const kind of ['footnote', 'endnote'] as const) {
    const part = await partOf(`${kind}s`);
    if (!part) continue;
    for (const n of kids(part)) {
      if (!isW(n, kind)) continue;
      const type = wval(n, 'type');
      if (type && type !== 'normal') continue;
      const ctx = fresh(), inside: Block[] = [];
      await blocks(n, ctx, inside);
      const runs: Run[] = [];
      for (const b of inside) if (b.kind === 'p') { if (runs.length) runs.push({ t: ' ' }); runs.push(...b.runs); }
      notes.set(`${kind[0]}${wval(n, 'id')}`, { kind, runs: trimStart(runs) });
    }
  }

  const ctx = fresh();
  const out: Block[] = [];
  const total = body.children.length;
  let seen = 0;
  await blocks(body, ctx, out, async () => { seen += 1; if (opts.progress && seen % 200 === 0) await opts.progress(Math.min(seen, total), total); });

  // what stays behind that stands in its own part
  const comments = await partOf('comments');
  if (comments) behind.comments = kids(comments).filter((c) => isW(c, 'comment')).length;
  const visible = (el: Element): boolean => { let yes = false; walkAll(el, (e) => { if ((e.localName === 't' && (e.textContent ?? '').trim()) || e.localName === 'fldSimple' || e.localName === 'instrText' || e.localName === 'drawing' || e.localName === 'pict') yes = true; return !yes; }); return yes; };
  const edges = { header: new Set<string>(), footer: new Set<string>() };
  for (const sect of ctx.sections) for (const c of kids(sect)) {
    const kind = isW(c, 'headerReference') ? 'header' : isW(c, 'footerReference') ? 'footer' : null;
    const rel = kind ? rels.get(inNs(c, R, 'id') ?? '') : null;
    if (kind && rel && !rel.external) edges[kind].add(rel.target);
  }
  for (const [kind, parts] of Object.entries(edges) as Array<['header' | 'footer', Set<string>]>) {
    let n = 0;
    for (const target of parts) { const el = await read(target); if (el && visible(el)) n += 1; }
    if (kind === 'header') behind.headers = n; else behind.footers = n;
  }
  return { blocks: out, notes, behind, tracked: ctx.tracked };
}
