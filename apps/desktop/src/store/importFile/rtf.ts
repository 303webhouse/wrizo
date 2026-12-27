// IMPORT A DRAFT OPENS A FILE: RICH TEXT (EXPORT; Fable's import-file-brief-dec24.md). The file is read byte by byte into the same blocks the Word reader makes. Nothing in it is run or asked for: a field's
// instruction is never followed, an object's data is never opened. LibreOffice's and Word's own habits are read for what they are.
import { nothingBehind, Refusal, type Behind, type Block, type Bullet, type ListItem, type Note, type Para, type ReadFile, type Run, type Style } from './types';
import { sniff } from './text';
import type { NumberKind } from '../markRuns';

interface Para_ { align?: 'center' | 'right'; heading?: number; role?: 'title' | 'subtitle' | 'caption'; intbl?: boolean; ls?: number; ilvl?: number; pagebb?: boolean; quote?: boolean; left?: number; fi?: number }
/** Where the words of the group being read go. */
type Dest = 'body' | 'skip' | 'fonttbl' | 'stylesheet' | 'listtable' | 'listoverride' | 'pict' | 'listtext' | 'fldinst' | 'header' | 'footer' | 'sn';   // sn: a shape property's name
interface Field { inst: string }
interface Picture_ { type: string; hex: number[]; w: number; h: number; goalW: number; goalH: number; scaleX: number; scaleY: number; unreadable: boolean }
/** A run of paragraphs being gathered: the page's own, or a note's. */
interface Flow { blocks: Block[]; runs: Run[]; row: Run[][]; rows: Run[][][]; mark: string | null; breakNext: boolean; after: Block[]; room: number; pictured: boolean }   // after: pictures out of a table's cells, to stand after it; room: empty paragraphs since her last one
interface State {
  dest: Dest; style: Style; pp: Para_; uc: number; font: number | null; hidden: boolean; deleted: boolean;
  flow: Flow; field: Field | null; pict: Picture_ | null;
  /** a stylesheet entry being read */
  name: string[]; styleNo: number | null;
  /** the note whose group this is */
  note: string | null;
}
/** Groups within groups: a real file stays far under this; one that does not is not read. */
const DEPTH = 400;
const newFlow = (): Flow => ({ blocks: [], runs: [], row: [], rows: [], mark: null, breakNext: false, after: [], room: 0, pictured: false });

const CHARSET: Record<number, string> = { 0: 'windows-1252', 77: 'macintosh', 128: 'shift_jis', 129: 'euc-kr', 134: 'gbk', 136: 'big5', 161: 'windows-1253', 162: 'windows-1254', 163: 'windows-1258', 177: 'windows-1255', 178: 'windows-1256', 186: 'windows-1257', 204: 'windows-1251', 222: 'windows-874', 238: 'windows-1250' };
const PAGE: Record<number, string> = { 874: 'windows-874', 932: 'shift_jis', 936: 'gbk', 949: 'euc-kr', 950: 'big5', 1250: 'windows-1250', 1251: 'windows-1251', 1252: 'windows-1252', 1253: 'windows-1253', 1254: 'windows-1254', 1255: 'windows-1255', 1256: 'windows-1256', 1257: 'windows-1257', 1258: 'windows-1258', 10000: 'macintosh', 65001: 'utf-8' };
const WORDS: Record<string, string> = { emdash: '—', endash: '–', lquote: '‘', rquote: '’', ldblquote: '“', rdblquote: '”', bullet: '•', emspace: ' ', enspace: ' ', qmspace: ' ', tab: '\t', line: '\n' };
/** Destinations read past: nothing in them is her words. */
const SKIPPED = new Set(['colortbl', 'info', 'pgdsctbl', 'generator', 'xmlnstbl', 'themedata', 'colorschememapping', 'datastore', 'latentstyles', 'revtbl', 'rsidtbl', 'userprops', 'docvar', 'fchars', 'lchars', 'atnid', 'atnauthor', 'atntime', 'atndate', 'atnref', 'atrfstart', 'atrfend', 'bkmkstart', 'bkmkend', 'nonshppict', 'shprslt', 'objdata', 'objclass', 'objname', 'nonesttables', 'pn', 'pntxta', 'pntxtb', 'falt', 'panose', 'blipuid', 'picprop', 'listpicture', 'ftnsep', 'ftnsepc', 'aftnsep', 'aftnsepc', 'formfield', 'datafield', 'mmathPr', 'wgrffmtfilter', 'filetbl', 'template', 'private', 'xe', 'tc', 'txe', 'rxe']);
/** `\*` groups that are read into, not past. */
const ENTERED = new Set(['shppict', 'listtable', 'listoverridetable', 'fldinst', 'shpinst', 'footnote', 'annotation', 'ud', 'nesttableprops', 'moMath']);

const NUMBERS: Record<number, NumberKind> = { 0: 'decimal-dot', 1: 'upper-roman', 2: 'lower-roman', 3: 'upper-alpha', 4: 'lower-alpha', 22: 'decimal-dot' };
const ROMAN: Record<string, number> = { i: 1, v: 5, x: 10, l: 50, c: 100, d: 500, m: 1000 };
const roman = (s: string): number => [...s.toLowerCase()].reduce((n, c, i, all) => n + ((ROMAN[all[i + 1]] ?? 0) > (ROMAN[c] ?? 0) ? -(ROMAN[c] ?? 0) : ROMAN[c] ?? 0), 0);
const bulletOf = (mark: string): Bullet => (/^[o◦○]/.test(mark) ? 'bullet-circle' : /^[▪■§]/.test(mark) ? 'bullet-square' : /^[-–—]/.test(mark) ? 'bullet-dash' : /^[➢→➔]/.test(mark) ? 'bullet-arrow' : /^[✓✔]/.test(mark) ? 'bullet-tick' : 'bullet');

const sameStyle = (a: Run, b: Style): boolean => !a.note && !!a.b === !!b.b && !!a.i === !!b.i && !!a.u === !!b.u && !!a.s === !!b.s && !!a.sup === !!b.sup && !!a.sub === !!b.sub;

/** `control`: a word of the caller's own, put into a copy of the file, stands for letters of its own (null: the word is read as any other). `at`: letters to stand at places of the document's text,
 *  counted as the program that wrote it counts them (a paragraph's end is one). A Scrivener project's comments come in by these (store/importFile/scrivRtf.ts). */
export interface RtfMarks { control?: (word: string, value: number) => string | null; at?: ReadonlyArray<{ at: number; text: string }> }

export async function readRtf(bytes: Uint8Array, opts: { progress?: (done: number, of: number) => Promise<void> } & RtfMarks = {}): Promise<ReadFile> {
  const n = bytes.length;
  const ascii = new TextDecoder('latin1');   // only ever given bytes under 0x80
  let start = 0;
  if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) start = 3;
  while (start < n && (bytes[start] === 0x20 || bytes[start] === 0x0d || bytes[start] === 0x0a || bytes[start] === 0x09)) start += 1;
  if (ascii.decode(bytes.subarray(start, start + 5)) !== '{\\rtf') throw new Refusal('importUnread');

  const behind: Behind = nothingBehind();
  const notes = new Map<string, Note>();
  const fonts = new Map<number, string>(), styles = new Map<number, { heading?: number; role?: Para_['role']; quote?: boolean }>();
  const lists = new Map<number, Array<{ nfc: number; start: number }>>(), overrides = new Map<number, number>();
  let level: { nfc: number; start: number } | null = null, levels: Array<{ nfc: number; start: number }> = [], override: { id?: number; ls?: number } = {};
  const body = newFlow();
  let codepage = 'windows-1252', tracked = false, hiding = false, font = 0, noteNo = 0, headerWords = false, footerWords = false, property = '';

  const decoders = new Map<string, TextDecoder>();
  const decode = (label: string, b: number[]): string => {
    let d = decoders.get(label);
    if (!d) { try { d = new TextDecoder(label); } catch { d = new TextDecoder('windows-1252'); } decoders.set(label, d); }
    return d.decode(new Uint8Array(b));
  };

  // ---- the page being built ----------------------------------------------------------------------------------------------------------------------------------------------
  const flushTable = (flow: Flow): void => {
    if (flow.row.length) { flow.rows.push(flow.row); flow.row = []; }
    if (!flow.rows.length) return;
    flow.blocks.push({ kind: 'table', rows: flow.rows, ...(flow.breakNext ? { breakBefore: true as const } : {}) }, ...flow.after);
    flow.rows = []; flow.breakNext = false; flow.after = []; flow.room = 0;
  };
  const tidy = (runs: Run[]): Run[] => {
    const out = runs.slice();
    while (out.length && !out[0].note) { const t = out[0].t.replace(/^[ \t\n ]+/, ''); if (t) { out[0] = { ...out[0], t }; break; } out.shift(); }
    while (out.length && !out[out.length - 1].note) { const t = out[out.length - 1].t.replace(/[ \t\n ]+$/, ''); if (t) { out[out.length - 1] = { ...out[out.length - 1], t }; break; } out.pop(); }
    return out;
  };
  /** A list item's mark and level, from the typed mark the file keeps beside it and its list's own table. */
  const itemOf = (pp: Para_, mark: string | null): ListItem | null => {
    const shown = (mark ?? '').replace(/[\t ]+$/g, '').trim();
    const lv = Math.max(0, pp.ilvl ?? 0);
    const nfc = pp.ls === undefined ? undefined : lists.get(overrides.get(pp.ls) ?? NaN)?.[lv]?.nfc;
    if (!shown || nfc === 255) return null;
    const list = `r${pp.ls ?? 0}`;
    const counted = /^\(?(\d+|[a-z]+|[A-Z]+)[.)]$/.exec(shown)?.[1];
    if (nfc === 23 || (nfc === undefined && !counted)) return { level: lv, list, bullet: bulletOf(shown) };
    const kind: NumberKind = NUMBERS[nfc ?? -1] ?? (/^\d/.test(counted ?? '') ? 'decimal-dot' : /^[ivxl]+$/.test(counted ?? '') ? 'lower-roman' : /^[a-z]/.test(counted ?? '') ? 'lower-alpha' : 'upper-alpha');
    const word = counted ?? shown.replace(/[^A-Za-z0-9]/g, '');
    const num = /^\d+$/.test(word) ? Number(word) : kind === 'lower-roman' || kind === 'upper-roman' ? roman(word) : word ? word.toLowerCase().charCodeAt(0) - 96 : 1;
    return { level: lv, list, num: { kind, n: num } };
  };
  const paragraph = (flow: Flow, pp: Para_): void => {
    flushTable(flow);
    let runs = tidy(flow.runs);
    flow.runs = [];
    // Rich Text writes a style's looks on the words themselves: a heading's, a title's or a caption's own weight is its style, not a mark of hers
    if (pp.heading || pp.role) for (const look of ['b', 'i', 'u'] as const) if (runs.every((r) => r.note !== undefined || r[look] || !r.t.trim())) runs = runs.map((r) => { const out = { ...r }; delete out[look]; return out; });
    const mark = flow.mark;
    flow.mark = null;
    if (pp.pagebb) flow.breakNext = true;
    const pictured = flow.pictured;
    flow.pictured = false;
    if (!runs.length) { if (!pictured) flow.room += 1; return; }   // her empty paragraph (not the end of a picture's own)
    const item = pp.heading ? null : itemOf(pp, mark);
    const p: Para = { kind: 'p', runs, ...(pp.heading ? { heading: pp.heading } : {}), ...(pp.role ? { role: pp.role } : {}), ...(pp.align ? { align: pp.align } : {}), ...(pp.quote ? { quote: true as const } : {}), ...(item ? { item } : {}) };
    // set in from the margin (her verse, a letter); a hung line is a list's
    if (!item && !pp.heading && !pp.align && !pp.quote && (pp.left ?? 0) >= 360 && !((pp.fi ?? 0) < 0)) p.block = Math.min(6, Math.max(1, Math.round((pp.left ?? 0) / 720)));
    if (flow.breakNext) { p.breakBefore = true; flow.breakNext = false; }
    if (flow.room) { p.room = flow.room; flow.room = 0; }
    flow.blocks.push(p);
  };
  const push = (flow: Flow, t: string, style: Style): void => {
    const last = flow.runs[flow.runs.length - 1];
    if (last && sameStyle(last, style)) last.t += t;
    else flow.runs.push({ ...style, t });
  };
  const picture = (flow: Flow, p: Picture_, inCell: boolean): void => {
    if (p.unreadable) { behind.pictures += 1; return; }
    const data = new Uint8Array(p.hex.length >> 1);
    for (let i = 0; i < data.length; i += 1) data[i] = (p.hex[2 * i] << 4) | p.hex[2 * i + 1];
    const type = sniff(data);
    if (!type) { behind.pictures += 1; return; }
    const size = (goal: number, scale: number, own: number) => Math.round(goal ? (goal * (scale || 100)) / 100 / 15 : own);
    const made: Block = { kind: 'picture', data, type, w: size(p.goalW, p.scaleX, p.w), h: size(p.goalH, p.scaleY, p.h), alt: '' };
    if (inCell) { flow.after.push(made); return; }
    // a picture ends the words before it on its line: they are a paragraph of their own, the picture after them
    const before = tidy(flow.runs);
    if (before.length) { flow.blocks.push({ kind: 'p', runs: before, ...(flow.breakNext ? { breakBefore: true as const } : {}) }); flow.breakNext = false; }
    flow.runs = [];
    flushTable(flow);
    flow.blocks.push({ ...made, ...(flow.breakNext ? { breakBefore: true as const } : {}) });
    flow.breakNext = false;
    flow.room = 0;
    flow.pictured = true;
  };

  // ---- the file, byte by byte ---------------------------------------------------------------------------------------------------------------------------------------------
  let state: State = { dest: 'body', style: {}, pp: {}, uc: 1, font: null, hidden: false, deleted: false, flow: body, field: null, pict: null, name: [], styleNo: null, note: null };
  const stack: State[] = [];
  let held: number[] = [];   // bytes of the file's own code page, waiting to be read together
  let skip = 0;              // characters to pass over after a \u
  let star = false;          // the group just opened began with \*

  // the caller's letters at their places (opts.at): `seen` counts the document's letters, `due` is the next to stand
  const marks = opts.at ?? [];
  let seen = 0, due = 0;
  const placed = (t: string): string => {
    let out = '', from = 0;
    while (due < marks.length && marks[due].at < seen + t.length) { const k = Math.max(from, marks[due].at - seen); out += t.slice(from, k) + marks[due].text; from = k; due += 1; }
    seen += t.length;
    return out + t.slice(from);
  };
  /** a paragraph's end: what is due at it stands before it, and it counts as one letter */
  const ended = (): void => { while (due < marks.length && marks[due].at <= seen) { push(state.flow, marks[due].text, state.style); due += 1; } seen += 1; };

  const words = (t: string): void => {
    if (!t) return;
    switch (state.dest) {
      case 'body':
        if (state.deleted) return;
        if (state.hidden) { if (!hiding && t.trim()) { behind.hiddenText += 1; hiding = true; } return; }
        if (t.trim()) hiding = false;
        push(state.flow, marks.length ? placed(t) : t, state.style);
        return;
      case 'listtext': state.flow.mark = (state.flow.mark ?? '') + t; seen += t.length; return;
      case 'sn': property += t; return;
      case 'fldinst': if (state.field) state.field.inst += t; return;
      case 'stylesheet': state.name.push(t); return;
      case 'header': if (t.trim()) headerWords = true; return;
      case 'footer': if (t.trim()) footerWords = true; return;
      case 'pict': if (state.pict) for (let i = 0; i < t.length; i += 1) { const v = parseInt(t[i], 16); if (v >= 0) state.pict.hex.push(v); } return;
      default:
    }
  };
  const settle = (): void => {
    if (!held.length) return;
    const b = held;
    held = [];
    words(decode((state.font !== null && fonts.get(state.font)) || codepage, b));
  };

  /** A group ends: what it gathered is made. */
  const close = (): void => {
    const done = state, up = stack.pop()!;
    state = up;
    if (done.dest === 'pict' && up.dest !== 'pict' && done.pict) picture(done.flow, done.pict, !!done.pp.intbl);
    if (!stack.length) paragraph(body, done.pp);   // the file's last paragraph, where no \par closed it
    if (done.flow !== up.flow) {   // a note's group ends: its words, and its mark where it stood
      paragraph(done.flow, done.pp);
      const runs: Run[] = [];
      for (const b of done.flow.blocks) if (b.kind === 'p') { if (runs.length) runs.push({ t: ' ' }); runs.push(...b.runs); }
      notes.get(done.note!)!.runs = tidy(runs);
    }
    if (done.dest === 'stylesheet' && done.styleNo !== null && up.dest === 'stylesheet') {
      const name = done.name.join('').replace(/;.*$/s, '').trim().toLowerCase();
      const h = /^heading (\d)/.exec(name)?.[1];
      styles.set(done.styleNo, h ? { heading: Number(h) } : name === 'title' ? { role: 'title' } : name === 'subtitle' ? { role: 'subtitle' } : /caption/.test(name) ? { role: 'caption' } : /quot|block text/.test(name) ? { quote: true } : {});
    }
    if (done.dest === 'listoverride' && override.id !== undefined && override.ls !== undefined) { overrides.set(override.ls, override.id); override = {}; }
  };

  let i = start, said = 0;
  while (i < n) {
    const c = bytes[i];
    if (c === 0x7b) {   // {
      settle(); skip = 0;
      if (stack.length >= DEPTH) throw new Refusal('importUnread');
      stack.push(state);
      state = { ...state, style: { ...state.style }, pp: { ...state.pp }, name: [], styleNo: null };
      star = false;
      i += 1;
      continue;
    }
    if (c === 0x7d) {   // }
      settle(); skip = 0;
      if (!stack.length) break;
      close();
      i += 1;
      if (!stack.length) break;
      continue;
    }
    if (c === 0x0d || c === 0x0a) { i += 1; continue; }
    if (c !== 0x5c) {   // her words, as bytes
      if (c >= 0x80) { if (skip > 0) skip -= 1; else held.push(c); i += 1; continue; }
      settle();
      let j = i + 1;
      while (j < n) { const d = bytes[j]; if (d === 0x5c || d === 0x7b || d === 0x7d || d === 0x0d || d === 0x0a || d >= 0x80) break; j += 1; }
      let from = i;
      if (skip > 0) { const passed = Math.min(skip, j - i); skip -= passed; from += passed; }
      if (j > from) words(ascii.decode(bytes.subarray(from, j)));
      i = j;
      if (opts.progress && i - said > 262144) { said = i; await opts.progress(i, n); }
      continue;
    }
    // a backslash
    const next = bytes[i + 1];
    if (next === 0x27) {   // \'hh
      const hex = parseInt(ascii.decode(bytes.subarray(i + 2, i + 4)), 16);
      i += 4;
      if (skip > 0) skip -= 1; else if (hex >= 0) held.push(hex);
      continue;
    }
    settle();
    const letter = (b: number) => (b >= 0x41 && b <= 0x5a) || (b >= 0x61 && b <= 0x7a);
    if (!letter(next)) {   // a sign of its own
      i += 2;
      if (skip > 0) { skip -= 1; continue; }
      if (next === 0x2a) star = true;
      else if (next === 0x7b || next === 0x7d || next === 0x5c) words(String.fromCharCode(next));
      else if (next === 0x7e) words(' ');
      else if (next === 0x5f) words('-');
      else if (next === 0x2d) words('­');
      else if ((next === 0x0a || next === 0x0d) && state.dest === 'body') { if (marks.length) ended(); paragraph(state.flow, state.pp); }
      else if (next === 0x09) words('\t');
      continue;
    }
    let j = i + 1;
    while (j < n && letter(bytes[j])) j += 1;
    const word = ascii.decode(bytes.subarray(i + 1, j));
    let k = j;
    if (bytes[k] === 0x2d) k += 1;
    while (k < n && bytes[k] >= 0x30 && bytes[k] <= 0x39) k += 1;
    const value = k > j ? Number(ascii.decode(bytes.subarray(j, k))) : null;
    if (bytes[k] === 0x20) k += 1;
    i = k;
    if (word === 'bin') { const len = Math.max(0, value ?? 0); if (state.dest === 'pict' && state.pict) for (let b = i; b < Math.min(n, i + len); b += 1) state.pict.hex.push(bytes[b] >> 4, bytes[b] & 15); i += len; continue; }
    if (skip > 0) { skip -= 1; continue; }
    const starred = star;
    star = false;
    // ---- destinations
    if (state.dest === 'skip') continue;
    if (opts.control && value !== null && word.startsWith('wz')) {
      const own = opts.control(word, value);
      if (own !== null) { if (state.dest === 'body' && !state.deleted && !state.hidden) push(state.flow, own, state.style); continue; }
    }
    if (word === 'fonttbl') { state.dest = 'fonttbl'; continue; }
    if (word === 'stylesheet') { state.dest = 'stylesheet'; continue; }
    if (word === 'listtable') { state.dest = 'listtable'; continue; }
    if (word === 'listoverridetable') { state.dest = 'listoverride'; continue; }
    if (word === 'listtext' || word === 'pntext') { state.dest = state.dest === 'body' ? 'listtext' : 'skip'; if (state.dest === 'listtext') state.flow.mark = ''; continue; }
    if (word === 'header' || word === 'headerl' || word === 'headerr' || word === 'headerf') { state.dest = 'header'; continue; }
    if (word === 'footer' || word === 'footerl' || word === 'footerr' || word === 'footerf') { state.dest = 'footer'; continue; }
    if (word === 'annotation') { behind.comments += 1; state.dest = 'skip'; continue; }
    if (word === 'shptxt') { behind.textBoxes += 1; state.dest = 'skip'; continue; }
    if (word === 'moMath') { behind.equations += 1; state.dest = 'skip'; continue; }
    if (word === 'object') { behind.objects += 1; continue; }
    if (word === 'footnote') {
      if (state.dest !== 'body') { state.dest = 'skip'; continue; }
      const kind = 'footnote' as const, key = `f${(noteNo += 1)}`;
      notes.set(key, { kind, runs: [] });
      if (!state.deleted && !state.hidden) state.flow.runs.push({ t: '', note: key });
      state.flow = newFlow(); state.style = {}; state.pp = {}; state.note = key;
      continue;
    }
    if (word === 'ftnalt') { const own = state.note ? notes.get(state.note) : undefined; if (own) own.kind = 'endnote'; continue; }
    if (word === 'field') { state.field = { inst: '' }; continue; }
    if (word === 'fldinst') { state.dest = 'fldinst'; continue; }
    if (word === 'fldrslt') {
      const inst = state.field?.inst ?? '';
      if (/^\s*TOC\b/i.test(inst)) { behind.contents += 1; state.dest = 'skip'; }
      else if (/^\s*INCLUDEPICTURE\b/i.test(inst) && /[a-z][a-z0-9+.-]*:\/\/|\\\\/i.test(inst)) { behind.linkedPictures += 1; state.dest = 'skip'; }
      continue;
    }
    if (word === 'pict') {
      if (state.dest === 'header' || state.dest === 'footer' || state.dest === 'listtable') { state.dest = 'skip'; continue; }
      state.dest = 'pict';
      state.pict = { type: '', hex: [], w: 0, h: 0, goalW: 0, goalH: 0, scaleX: 100, scaleY: 100, unreadable: false };
      continue;
    }
    // a shape's properties: only a picture kept there (Word's floating pictures) is read
    if (word === 'sn') { state.dest = 'sn'; property = ''; continue; }
    if (word === 'sv') { if (property.trim() !== 'pib') state.dest = 'skip'; continue; }
    if (SKIPPED.has(word)) { state.dest = 'skip'; continue; }
    if (starred && !ENTERED.has(word)) { state.dest = 'skip'; continue; }

    // ---- the tables a file keeps about itself
    if (state.dest === 'fonttbl') {
      if (word === 'f' && value !== null) font = value;
      else if (word === 'fcharset' && value !== null) { const label = CHARSET[value]; if (label) fonts.set(font, label); }
      else if (word === 'cpg' && value !== null) { const label = PAGE[value]; if (label) fonts.set(font, label); }
      continue;
    }
    if (state.dest === 'stylesheet') { if (word === 's' && value !== null) state.styleNo = value; continue; }
    if (state.dest === 'listtable') {
      if (word === 'list') levels = [];
      else if (word === 'listlevel') { level = { nfc: 0, start: 1 }; levels.push(level); }
      else if ((word === 'levelnfc' || word === 'levelnfcn') && level && value !== null) level.nfc = value;
      else if (word === 'levelstartat' && level && value !== null) level.start = value;
      else if (word === 'listid' && value !== null) lists.set(value, levels);
      continue;
    }
    if (state.dest === 'listoverride') { if (word === 'listid' && value !== null) override.id = value; else if (word === 'ls' && value !== null) override.ls = value; continue; }
    if (state.dest === 'pict' && state.pict) {
      const p = state.pict;
      if (word === 'pngblip') p.type = 'image/png';
      else if (word === 'jpegblip') p.type = 'image/jpeg';
      else if (word === 'emfblip' || word === 'wmetafile' || word === 'dibitmap' || word === 'wbitmap' || word === 'macpict') p.unreadable = true;
      else if (word === 'picw') p.w = value ?? 0;
      else if (word === 'pich') p.h = value ?? 0;
      else if (word === 'picwgoal') p.goalW = value ?? 0;
      else if (word === 'pichgoal') p.goalH = value ?? 0;
      else if (word === 'picscalex') p.scaleX = value ?? 100;
      else if (word === 'picscaley') p.scaleY = value ?? 100;
      continue;
    }

    // ---- words and their looks
    if (word === 'u' && value !== null) { words(String.fromCharCode(value < 0 ? value + 65536 : value)); skip = state.uc; continue; }
    if (word === 'uc') { state.uc = Math.max(0, value ?? 1); continue; }
    if (word in WORDS) { words(WORDS[word]); continue; }
    if (word === 'ansicpg' && value !== null) { codepage = PAGE[value] ?? codepage; continue; }
    if (word === 'mac') { codepage = 'macintosh'; continue; }
    const off = value === 0;
    const look = (key: keyof Style) => { if (off) delete state.style[key]; else state.style[key] = true; };
    switch (word) {
      case 'b': look('b'); break;
      case 'i': look('i'); break;
      case 'strike': case 'striked': look('s'); break;
      case 'ulnone': delete state.style.u; break;
      case 'ul': case 'uld': case 'uldash': case 'uldashd': case 'uldashdd': case 'uldb': case 'ulth': case 'ulw': case 'ulwave': look('u'); break;
      case 'super': state.style.sup = true; delete state.style.sub; break;
      case 'sub': state.style.sub = true; delete state.style.sup; break;
      case 'nosupersub': delete state.style.sup; delete state.style.sub; break;
      case 'plain': state.style = {}; state.hidden = false; state.deleted = false; state.font = null; break;
      case 'v': state.hidden = !off; break;
      case 'deleted': state.deleted = !off; tracked = true; break;
      case 'revised': tracked = true; break;
      case 'f': state.font = value; if (state.dest === 'body') behind.fonts = true; break;
      case 'fs': if (state.dest === 'body') behind.fonts = true; break;
      // ---- the paragraph
      case 'pard': state.pp = {}; break;
      case 's': { const st = value === null ? undefined : styles.get(value); if (st) { if (st.heading) state.pp.heading = st.heading; if (st.role) state.pp.role = st.role; if (st.quote) state.pp.quote = true; } break; }
      case 'outlinelevel': if (value !== null && value < 9) state.pp.heading = value + 1; break;
      case 'qc': state.pp.align = 'center'; break;
      case 'qr': state.pp.align = 'right'; break;
      case 'ql': case 'qj': delete state.pp.align; break;
      case 'ls': if (value !== null) state.pp.ls = value; break;
      case 'ilvl': if (value !== null) state.pp.ilvl = value; break;
      case 'intbl': state.pp.intbl = true; break;
      case 'li': case 'lin': state.pp.left = value ?? 0; break;
      case 'fi': state.pp.fi = value ?? 0; break;
      case 'pagebb': state.pp.pagebb = !off; break;
      default:
    }
    if (state.dest !== 'body') continue;
    const flow = state.flow;
    // ---- where paragraphs, cells and pages end
    if (marks.length && (word === 'par' || word === 'cell' || word === 'page')) ended();
    if (word === 'par') { if (state.pp.intbl) push(flow, ' ', {}); else paragraph(flow, state.pp); }
    else if (word === 'cell') { flow.row.push(tidy(flow.runs)); flow.runs = []; flow.mark = null; }
    else if (word === 'nestcell') push(flow, ' ', {});
    else if (word === 'row') { flow.rows.push(flow.row); flow.row = []; }
    else if (word === 'page') { paragraph(flow, state.pp); flow.breakNext = true; }
    else if (word === 'sect') { paragraph(flow, state.pp); }
    else if (word === 'sbkpage') flow.breakNext = true;
  }
  if (stack.length) throw new Refusal('importNotWhole');
  settle();
  for (; due < marks.length; due += 1) push(body, marks[due].text, {});
  paragraph(body, state.pp);
  flushTable(body);
  behind.headers = headerWords ? 1 : 0;
  behind.footers = footerWords ? 1 : 0;
  return { blocks: body.blocks, notes, behind, tracked };
}
