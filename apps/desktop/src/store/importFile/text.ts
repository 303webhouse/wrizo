// IMPORT A DRAFT OPENS A FILE: MARKDOWN AND PLAIN TEXT (EXPORT; Fable's import-file-brief-dec24.md). Both read into the same blocks the Word reader makes, so plan.ts treats them alike.
// Her letters come as they are. A picture is taken only from a file she opened beside the draft; an address is never asked for.
import { nothingBehind, Refusal, type Behind, type Block, type Bullet, type ListItem, type Note, type Para, type ReadFile, type Run, type Style } from './types';

export type Beside = ReadonlyMap<string, Uint8Array>;   // the other files she opened with it, by name (lower case)

/** UTF-8 or UTF-16 by its mark, else UTF-8 where it reads as such, else Windows' western set (what an old editor wrote). */
export function decodeText(bytes: Uint8Array): string {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder('utf-16le').decode(bytes.subarray(2));
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder('utf-16be').decode(bytes.subarray(2));
  try { return new TextDecoder('utf-8', { fatal: true }).decode(bytes).replace(/^\uFEFF/, ''); } catch { return new TextDecoder('windows-1252').decode(bytes); }
}
const textOf = (bytes: Uint8Array): string => {
  const s = decodeText(bytes);
  if (s.includes('\u0000')) throw new Refusal('importUnread');
  return s.replace(/\r\n?/g, '\n').replace(/[\u0001-\u0008\u000b\u000e-\u001f]/g, '');
};

const BULLET_OF: Record<string, Bullet> = { '-': 'bullet', '*': 'bullet', '+': 'bullet', '•': 'bullet', '◦': 'bullet-circle', '○': 'bullet-circle', '▪': 'bullet-square', '■': 'bullet-square', '–': 'bullet-dash', '→': 'bullet-arrow', '✓': 'bullet-tick' };
const ITEM = /^([ \t]*)(?:([-*+•◦○▪■→✓])|(\d{1,9}|[a-z]|[ivxl]{2,6})([.)]))[ \t]+(?=\S)/;
const SCENE = /^\s*(?:(?:\*[ \t]*){3,}|(?:-[ \t]*){3,}|(?:_[ \t]*){3,}|(?:[#~⁂•][ \t]*){1,5})$/;
const indentOf = (s: string): number => [...s].reduce((n, c) => n + (c === '\t' ? 4 : 1), 0);
/** Her lines of one paragraph: hard-wrapped prose is one line again; anything else keeps its line breaks. */
const joined = (lines: string[]): string => (lines.length > 2 && lines.slice(0, -1).every((l) => l.trim().length >= 55) ? lines.map((l) => l.trim()).join(' ') : lines.join('\n'));

/** The list lines of a block, nested by how far each stands in; numbers count as they are written. */
function makeLister() {
  let indents: number[] = [], lists = 0, open = false;
  return {
    end() { open = false; indents = []; },
    item(m: RegExpExecArray): ListItem {
      const depth = indentOf(m[1]);
      if (!open) { lists += 1; open = true; indents = [depth]; }
      while (indents.length > 1 && depth < indents[indents.length - 1]) indents.pop();
      if (depth > indents[indents.length - 1]) indents.push(depth);
      const level = indents.length - 1;
      if (m[2]) return { level, list: `t${lists}`, bullet: BULLET_OF[m[2]] };
      const body = m[3], close = m[4];
      if (/^\d+$/.test(body)) return { level, list: `t${lists}`, num: { kind: close === ')' ? 'decimal-paren' : 'decimal-dot', n: Number(body) } };
      if (body.length > 1) return { level, list: `t${lists}`, num: { kind: 'lower-roman', n: romanOf(body) } };
      return { level, list: `t${lists}`, num: { kind: 'lower-alpha', n: body.charCodeAt(0) - 96 } };
    },
  };
}
const romanOf = (s: string): number => { const v: Record<string, number> = { i: 1, v: 5, x: 10, l: 50 }; return [...s].reduce((n, c, i) => n + (v[c] < (v[s[i + 1]] ?? 0) ? -v[c] : v[c]), 0); };

// ---- plain text ---------------------------------------------------------------------------------------------------------------------------------------------------------
/** The column her lines were cut at, where a file's lines were cut (a copy from a PDF, an old editor): 0 where they were not. */
function cutColumn(filled: readonly string[]): number {
  if (filled.length < 6) return 0;
  const lengths = filled.map((l) => l.trimEnd().length).sort((a, b) => a - b);
  const top = lengths[Math.floor((lengths.length - 1) * 0.95)];
  return top >= 45 && top <= 100 && lengths.filter((n) => n > top - 15 && n <= top + 2).length >= lengths.length * 0.35 ? top : 0;
}
/** Was `line` cut before the word that begins `next`? Where the lines were not cut, the older rule: a long line runs on. */
const runsOn = (line: string, next: string, column: number): boolean => line.trimEnd().length + 1 + (/\S+/.exec(next)?.[0].length ?? 0) > column - 4;
/** Her lines of one paragraph, cut at a column, are one line again; a line that stopped short of it was hers to end. */
const uncut = (lines: readonly string[], column: number): string => (!column ? joined(lines.map((l) => l.trim())) : lines.reduce((out, l, i) => (i ? `${out}${runsOn(lines[i - 1], l, column) ? ' ' : '\n'}${l.trim()}` : l.trim()), ''));
const leading = (l: string): number => indentOf(/^[ \t]*/.exec(l)![0]);
const common = (values: readonly number[]): number => { const n = new Map<number, number>(); for (const v of values) n.set(v, (n.get(v) ?? 0) + 1); return [...n].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]?.[0] ?? 0; };

export function readText(bytes: Uint8Array): ReadFile {
  const all = textOf(bytes).split('\n'), blocks: Block[] = [], behind = nothingBehind();
  const filled = all.filter((l) => l.trim());
  const groups = all.join('\n').split(/\n[ \t]*\n/).filter((g) => g.trim()).length;
  const column = cutColumn(filled), base = common(filled.map(leading));
  // paragraphs told by a first line set in, with no blank line between: a line set in that the next, not set in, goes on from
  const firsts = column ? all.filter((l, i) => !!l.trim() && leading(l) >= base + 2 && leading(l) <= base + 8 && !!all[i + 1]?.trim() && leading(all[i + 1]) === base) : [];
  const indented = firsts.length >= Math.max(2, filled.length * 0.03);
  // a blank line between paragraphs: a paragraph is a group of lines (lines cut at a column make long groups)
  const grouped = !indented && groups > 1 && groups >= filled.length / (column ? 8 : 2);
  // verse: two lines or more set in farther than her prose, each short
  const deep = Math.max(base, indented ? common(firsts.map(leading)) : 0) + 3;
  const isVerse = (l: string | undefined): boolean => l !== undefined && !!l.trim() && leading(l) >= deep && l.trim().length <= 64 && !SCENE.test(l);
  const lister = makeLister();
  let held: string[] = [], verse = false, breakNext = false, room = 0, blanks = 0;
  const made = (runs: string, more: Partial<Para> = {}) => {
    blocks.push({ kind: 'p', runs: [{ t: runs }], ...more, ...(breakNext ? { breakBefore: true as const } : {}), ...(room ? { room } : {}) });
    breakNext = false; room = 0;
  };
  const flush = () => {
    if (held.length) made(verse ? held.map((l) => l.trim()).join('\n') : uncut(held, column), verse ? { block: 1 } : {});
    held = []; verse = false;
  };
  const numberedBeside = (i: number) => [all[i - 1], all[i + 1]].some((l) => l !== undefined && ITEM.exec(l)?.[3] !== undefined);
  all.forEach((raw, i) => {
    let line = raw;
    if (line.includes('\f')) { flush(); breakNext = true; line = line.replace(/\f/g, ''); }
    if (!line.trim()) { flush(); lister.end(); blanks += 1; return; }
    // the room over this paragraph: blank lines beyond the one that parts paragraphs
    if (blanks) room = grouped ? blanks - 1 : blanks;
    blanks = 0;
    const m = SCENE.test(line) ? null : ITEM.exec(line);
    // a number at a line's start is a list only where it is set in, or another number stands beside it ("1914. The year..." is a sentence)
    const isItem = !!m && (!!m[2] ? (m[2] !== '-' && m[2] !== '*') || !!m[1] || ITEM.exec(all[i - 1] ?? '')?.[2] === m[2] || ITEM.exec(all[i + 1] ?? '')?.[2] === m[2] : !!m[1] || numberedBeside(i));
    if (isItem) {
      flush();
      made(line.slice(m![0].length).trim(), { item: lister.item(m!) });
      return;
    }
    lister.end();
    if (isVerse(line) && (verse || isVerse(all[i + 1]))) { if (!verse) flush(); verse = true; held.push(line); return; }
    if (verse) flush();
    // no blank lines to go by: where lines were cut, a line goes on only from one cut to make room, and a line set in begins a paragraph
    if (column && !grouped && held.length && ((indented && leading(line) > base) || !runsOn(held[held.length - 1], line, column))) flush();
    held.push(line);
    if (!grouped && !column) flush();
  });
  flush();
  return { blocks, notes: new Map(), behind, tracked: false, chaptersAlone: true };
}

// ---- Markdown -------------------------------------------------------------------------------------------------------------------------------------------------------------
const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', mdash: '—', ndash: '–', hellip: '…', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”' };
const TAG: Record<string, keyof Style> = { u: 'u', ins: 'u', b: 'b', strong: 'b', i: 'i', em: 'i', s: 's', del: 's', strike: 's', sup: 'sup', sub: 'sub' };

/** One line's words with their looks. `notes` are the labels it may cite. */
function inline(text: string, style: Style, behind: Behind, out: Run[]): void {
  let plain = '';
  const flush = () => { if (plain) out.push({ ...style, t: plain }); plain = ''; };
  const opened: Array<keyof Style> = [];
  const at = (i: number) => text[i] ?? ' ';
  const word = (c: string) => /[\p{L}\p{N}]/u.test(c);
  let i = 0;
  while (i < text.length) {
    const c = text[i], rest = text.slice(i);
    if (c === '\\' && /[!-/:-@[-`{-~]/.test(at(i + 1))) { plain += at(i + 1); i += 2; continue; }
    if (c === '`') {
      const ticks = /^`+/.exec(rest)![0], end = text.indexOf(ticks, i + ticks.length);
      if (end > 0) { plain += text.slice(i + ticks.length, end); i = end + ticks.length; continue; }
    }
    if (c === '&') {
      const m = /^&(#x[0-9a-fA-F]{1,6}|#\d{1,7}|[a-zA-Z]{2,6});/.exec(rest);
      const v = m && (m[1][0] === '#' ? String.fromCodePoint(Math.min(0x10ffff, m[1][1] === 'x' ? parseInt(m[1].slice(2), 16) : Number(m[1].slice(1)))) : ENTITIES[m[1]]);
      if (m && v) { plain += v; i += m[0].length; continue; }
    }
    if (c === '<') {
      const comment = /^<!--[\s\S]*?-->/.exec(rest);
      if (comment) { behind.comments += 1; i += comment[0].length; continue; }
      const tag = /^<(\/)?([a-zA-Z][a-zA-Z0-9]*)(?:\s[^<>]*)?\/?>/.exec(rest);
      if (tag) {
        const look = TAG[tag[2].toLowerCase()];
        if (tag[2].toLowerCase() === 'br') { flush(); out.push({ ...style, t: '\n' }); }
        else if (look && !tag[1]) { flush(); style = { ...style, [look]: true }; opened.push(look); }
        else if (look && opened.includes(look)) { flush(); opened.splice(opened.lastIndexOf(look), 1); const next = { ...style }; delete next[look]; style = next; }
        i += tag[0].length; continue;
      }
    }
    const image = c === '!' ? /^!\[((?:\\.|[^\]\\])*)\]\(\s*(?:<[^<>]*>|(?:[^()\s]|\([^()\s]*\))+)(?:\s+"[^"]*")?\s*\)/.exec(rest) : null;
    if (image) { behind.pictures += 1; i += image[0].length; continue; }
    const note = c === '[' ? /^\[\^([^\]\s]{1,40})\]/.exec(rest) : null;
    if (note) { flush(); out.push({ ...style, t: '', note: `n${note[1]}` }); i += note[0].length; continue; }
    const link = c === '[' ? /^\[((?:\\.|\[(?:\\.|[^\]\\])*\]|[^\]\\[])*)\]\(\s*(?:<[^<>]*>|(?:[^()\s]|\([^()\s]*\))*)(?:\s+"[^"]*")?\s*\)/.exec(rest) : null;
    if (link) { flush(); inline(link[1], style, behind, out); i += link[0].length; continue; }
    if (c === '*' || c === '_' || c === '~') {
      const run = /^(\*+|_+|~+)/.exec(rest)![0], n = run.length;
      const canOpen = !/\s/.test(at(i + n)) && !(c === '_' && i > 0 && word(at(i - 1)));
      if (canOpen && (c !== '~' || n === 2) && n <= 3) {
        // the next run of the same mark and length that can close
        let end = -1;
        for (let j = i + n; j < text.length; j += 1) {
          if (text[j] === '\\') { j += 1; continue; }
          if (text[j] !== c) continue;
          const other = /^(\*+|_+|~+)/.exec(text.slice(j))![0].length;
          if (other === n && !/\s/.test(at(j - 1)) && !(c === '_' && word(at(j + n)))) { end = j; break; }
          j += other - 1;
        }
        if (end > 0) {
          flush();
          const next: Style = c === '~' ? { ...style, s: true } : n === 1 ? { ...style, i: true } : n === 2 ? { ...style, b: true } : { ...style, b: true, i: true };
          inline(text.slice(i + n, end), next, behind, out);
          i = end + n; continue;
        }
      }
      plain += run; i += n; continue;
    }
    plain += c; i += 1;
  }
  flush();
}

export function readMarkdown(bytes: Uint8Array, beside: Beside = new Map()): ReadFile {
  const behind = nothingBehind(), notes = new Map<string, Note>(), blocks: Block[] = [];
  let lines = textOf(bytes).split('\n');
  if (lines[0]?.trim() === '---') {
    const end = lines.findIndex((l, i) => i > 0 && /^(---|\.\.\.)\s*$/.test(l));
    if (end > 0 && lines.slice(1, end).every((l) => !l.trim() || /^[\s-]|^[A-Za-z_][\w -]*:/.test(l))) { behind.frontMatter = true; lines = lines.slice(end + 1); }
  }
  // the notes, taken out first: `[^label]: words`, and the set-in lines under it
  const rest: string[] = [], defined: Array<[string, string[]]> = [];
  for (let i = 0; i < lines.length; i += 1) {
    const d = /^ {0,3}\[\^([^\]\s]{1,40})\]:[ \t]?(.*)$/.exec(lines[i]);
    if (!d) { rest.push(lines[i]); continue; }
    const words = [d[2]];
    while (i + 1 < lines.length && (/^(?: {2,}|\t)\S/.test(lines[i + 1]) || (!lines[i + 1].trim() && /^(?: {2,}|\t)\S/.test(lines[i + 2] ?? '')))) words.push(lines[++i].trim());
    defined.push([d[1], words]);
  }
  const runsOf = (s: string): Run[] => { const out: Run[] = []; inline(s, {}, behind, out); return out; };
  for (const [label, words] of defined) notes.set(`n${label}`, { kind: /^e/i.test(label) ? 'endnote' : 'footnote', runs: runsOf(words.filter(Boolean).join(' ')) });

  const lister = makeLister();
  let held: string[] = [], quote = false, item: Para | null = null, itemLines: string[] = [], breakNext = false;
  const push = (p: Para) => { if (breakNext) { p.breakBefore = true; breakNext = false; } blocks.push(p); };
  const flush = () => {
    if (item) { item.runs = runsOf(itemLines.join(' ')); push(item); item = null; itemLines = []; }
    if (held.length) push({ kind: 'p', runs: runsOf(joined(held.map((l) => l.replace(/(?: {2,}|\\)$/, '').trim()))), ...(quote ? { quote: true as const } : {}) });
    held = [];
    quote = false;
  };
  const cells = (row: string): Run[][] => row.trim().replace(/^\|/, '').replace(/\|$/, '').split(/(?<!\\)\|/).map((c) => runsOf(c.trim().replace(/\\\|/g, '|')));
  for (let i = 0; i < rest.length; i += 1) {
    const line = rest[i];
    if (/^\f|<div[^>]+page-break|\\pagebreak|^\\newpage/i.test(line)) { flush(); lister.end(); breakNext = true; continue; }
    if (!line.trim()) {
      flush();
      // a blank line inside a list does not end it, where the next line is still of it
      if (!ITEM.test(rest[i + 1] ?? '') && !/^\s{2,}\S/.test(rest[i + 1] ?? '')) lister.end();
      continue;
    }
    const fence = /^ {0,3}(`{3,}|~{3,})/.exec(line);
    if (fence) {
      flush(); lister.end();
      while (i + 1 < rest.length && !rest[i + 1].trim().startsWith(fence[1])) { i += 1; if (rest[i].trim()) push({ kind: 'p', runs: [{ t: rest[i] }] }); }
      i += 1;
      continue;
    }
    const heading = /^ {0,3}(#{1,6})[ \t]+(.*?)(?:[ \t]+#+)?[ \t]*$/.exec(line);
    if (heading) { flush(); lister.end(); push({ kind: 'p', runs: runsOf(heading[2]), heading: heading[1].length }); continue; }
    const under = /^ {0,3}(=+|-+)[ \t]*$/.exec(rest[i + 1] ?? '');
    if (under && !held.length && !item && !ITEM.test(line) && !SCENE.test(line) && !/^ {0,3}>/.test(line)) { flush(); push({ kind: 'p', runs: runsOf(line.trim()), heading: under[1][0] === '=' ? 1 : 2 }); i += 1; continue; }
    if (SCENE.test(line)) { flush(); lister.end(); push({ kind: 'p', runs: [{ t: line.trim() }] }); continue; }
    if (line.includes('|') && /^ {0,3}\|?[ \t]*:?-+:?[ \t]*(\|[ \t]*:?-+:?[ \t]*)*\|?[ \t]*$/.test(rest[i + 1] ?? '') && /\|/.test(rest[i + 1] ?? '')) {
      flush(); lister.end();
      const rows = [cells(line)];
      for (i += 2; i < rest.length && rest[i].includes('|') && rest[i].trim(); i += 1) rows.push(cells(rest[i]));
      i -= 1;
      blocks.push({ kind: 'table', rows, ...(breakNext ? { breakBefore: true as const } : {}) });
      breakNext = false;
      continue;
    }
    const image = /^ {0,3}!\[((?:\\.|[^\]\\])*)\]\(\s*(<[^<>]*>|(?:[^()\s]|\([^()\s]*\))+)(?:\s+"[^"]*")?\s*\)\s*$/.exec(line);
    if (image) {
      flush(); lister.end();
      const at = image[2].replace(/^<|>$/g, ''), external = /^[a-z][a-z0-9+.-]*:/i.test(at) && !/^data:image\//i.test(at);
      const name = (() => { try { return decodeURIComponent(at); } catch { return at; } })().split(/[\\/]/).pop()!.toLowerCase();
      const data = external ? null : beside.get(name) ?? dataPicture(at);
      if (external) behind.linkedPictures += 1; else if (!data) behind.pictures += 1;
      blocks.push({ kind: 'picture', data: data ?? null, type: data ? sniff(data) : '', w: 0, h: 0, alt: image[1], ...(breakNext ? { breakBefore: true as const } : {}) });
      breakNext = false;
      continue;
    }
    const q = /^ {0,3}>[ \t]?(.*)$/.exec(line);
    if (q) {
      if (!quote) { flush(); quote = true; }
      const inner = q[1].replace(/^(>[ \t]?)+/, '');
      if (inner.trim()) held.push(inner); else { flush(); quote = true; }
      continue;
    }
    const m = ITEM.exec(line);
    if (m) {
      flush();
      item = { kind: 'p', runs: [], item: lister.item(m) };
      itemLines = [line.slice(m[0].length).trim()];
      continue;
    }
    if (item && /^\s{2,}\S/.test(line)) { itemLines.push(line.trim()); continue; }
    if (item) flush();
    if (quote) flush();
    lister.end();
    held.push(line.replace(/^ {0,3}/, ''));
  }
  flush();
  return { blocks, notes, behind, tracked: false, chaptersAlone: !blocks.some((b) => b.kind === 'p' && b.heading) };
}

const PICTURES: ReadonlyArray<readonly [string, number[]]> = [['image/png', [0x89, 0x50, 0x4e, 0x47]], ['image/jpeg', [0xff, 0xd8, 0xff]], ['image/gif', [0x47, 0x49, 0x46]], ['image/bmp', [0x42, 0x4d]]];
export const sniff = (b: Uint8Array): string => PICTURES.find(([, sig]) => sig.every((v, k) => b[k] === v))?.[0] ?? (b.length > 12 && b[0] === 0x52 && b[1] === 0x49 && b[8] === 0x57 && b[9] === 0x45 ? 'image/webp' : '');
/** A picture written into the file itself (a `data:` address): its bytes. Nothing else is an address we read. */
export function dataPicture(at: string): Uint8Array | null {
  const m = /^data:image\/[a-z+.-]+;base64,([A-Za-z0-9+/=\s]+)$/i.exec(at);
  if (!m) return null;
  try { const bin = atob(m[1].replace(/\s+/g, '')); return Uint8Array.from(bin, (c) => c.charCodeAt(0)); } catch { return null; }
}
