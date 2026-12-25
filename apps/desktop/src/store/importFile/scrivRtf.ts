// IMPORT A DRAFT OPENS A SCRIVENER PROJECT: ONE DOCUMENT (EXPORT; Fable's scrivener-import-brief-dec24.md). Its Rich Text is read by the Rich Text reader (rtf.ts), and then what Scrivener writes in the
// words for itself is read and taken out:
//   - linked comments and footnotes: a link to scrivcmt://<ID> round their words, the note in the comments file; on a Mac before version 3 also a start and a length in <ID>.links;
//   - notes typed in the line: {\Scrv_fn=…\end_Scrv_fn} and {\Scrv_annot \color={…} \text=…\end_Scrv_annot}; kept formatting {\Scrv_ps=…\end_Scrv_ps};
//   - style marks <$Scr_H::1>…<!$Scr_H::1>, Scr_Ps and Scr_Cs; a linked picture {$SCRImageLink…}.
// NONE OF THESE MAY EVER SHOW ON HER PAGE (Fable). A footnote becomes a footnote where it stood. A comment's ends ride in the words as code points no character has (FDD0–FDEF) until the Page's text is
// made, and takeTags takes them out again. Pure: no store, no DOM.
import { readRtf } from './rtf';
import type { RangeComment, SideComment, Style } from './scrivx';
import type { Block, Note, Para, ReadFile, Run } from './types';

const OPEN = '﷐', CLOSE = '﷑', FOOT = '﷒', POINT = '﷓', END = '﷔';
const tag = (kind: string, n: number): string => kind + [...n.toString(16)].map((d) => String.fromCharCode(0xfde0 + parseInt(d, 16))).join('') + END;
const numberOf = (digits: string): number => parseInt([...digits].map((c) => (c.charCodeAt(0) - 0xfde0).toString(16)).join(''), 16);
const TAGS = /([﷐-﷓])([﷠-﷯]+)﷔/g;
const bare = (s: string): string => s.replace(TAGS, '');

export interface DocSide {
  /** content.comments: the linked notes, by id in capitals */
  linked: ReadonlyMap<string, SideComment>;
  /** <ID>.links: notes placed by the document's letters */
  ranged: readonly RangeComment[];
  /** content.styles: the style of each Scr_Ps number, in order */
  styles: ReadonlyArray<Style | undefined>;
}
/** A document as the planner reads it: its blocks, its notes, and the words of its comments by their number. */
export interface DocRead { read: ReadFile; comments: string[] }

/** The text with the comments' ends taken out, and where each comment stands in it: its edge spaces left out, one with no end running to the end of its line. */
export function takeTags(text: string): { text: string; ranges: Array<{ n: number; start: number; end: number }> } {
  let out = '', last = 0;
  const open = new Map<number, number>(), found: Array<{ n: number; start: number; end: number }> = [];
  for (const m of text.matchAll(TAGS)) {
    out += text.slice(last, m.index);
    last = m.index! + m[0].length;
    const n = numberOf(m[2]);
    if (m[1] === OPEN) open.set(n, out.length);
    else if (m[1] === CLOSE && open.has(n)) { found.push({ n, start: open.get(n)!, end: out.length }); open.delete(n); }
  }
  out += text.slice(last);
  for (const [n, start] of open) { const end = out.indexOf('\n', start); found.push({ n, start, end: end < 0 ? out.length : end }); }
  const ranges = found.flatMap(({ n, start, end }) => {
    while (start < end && /\s/.test(out[start])) start += 1;
    while (end > start && /\s/.test(out[end - 1])) end -= 1;
    return end > start ? [{ n, start, end }] : [];
  });
  return { text: out, ranges: ranges.sort((a, b) => a.start - b.start) };
}

// ---- runs, by their letters (a note's mark counts one) ---------------------------------------------------------------------------------------------------------------------------------------------------
const long = (r: Run): number => (r.note !== undefined ? 1 : r.t.length);
const textOfRuns = (runs: readonly Run[]): string => runs.map((r) => (r.note !== undefined ? '￼' : r.t)).join('');
function cutRuns(runs: readonly Run[], from: number, to: number): Run[] {
  const out: Run[] = [];
  let at = 0;
  for (const r of runs) {
    const a = Math.max(from, at), b = Math.min(to, at + long(r));
    if (b > a) out.push(r.note !== undefined ? r : { ...r, t: r.t.slice(a - at, b - at) });
    at += long(r);
  }
  return out;
}
/** `s` put into the runs at `offset`; where two runs meet, `lead` puts it at the start of the second (an opening end), else at the end of the first. */
function putAt(runs: Run[], offset: number, s: string, lead = false): Run[] {
  let at = 0;
  for (let i = 0; i < runs.length; i += 1) {
    const r = runs[i];
    if (r.note !== undefined) { if (offset <= at) return [...runs.slice(0, i), { t: s }, ...runs.slice(i)]; }
    else if (offset < at + r.t.length || (!lead && offset === at + r.t.length)) {
      const k = Math.max(0, offset - at);
      return [...runs.slice(0, i), { ...r, t: r.t.slice(0, k) + s + r.t.slice(k) }, ...runs.slice(i + 1)];
    }
    at += long(r);
  }
  return [...runs, { t: s }];
}
/** Each comment's ends moved onto her words: an opening one before the next letter, a closing one after the last, each in that letter's own run, so that no look is written round a mark or a space. */
function settled(runs: Run[]): Run[] {
  const ends: Array<{ kind: string; digits: string; at: number }> = [];
  let clean: Run[] = [], seen = 0;
  for (const r of runs) {
    if (r.note !== undefined) { clean.push(r); seen += 1; continue; }
    let t = '', last = 0;
    for (const m of r.t.matchAll(TAGS)) { t += r.t.slice(last, m.index); last = m.index! + m[0].length; ends.push({ kind: m[1], digits: m[2], at: seen + t.length }); }
    t += r.t.slice(last);
    if (t) clean.push({ ...r, t });
    seen += t.length;
  }
  if (!ends.length) return runs;
  const text = textOfRuns(clean);
  for (const e of ends) {
    if (e.kind === OPEN) while (e.at < text.length && /\s/.test(text[e.at])) e.at += 1;
    else while (e.at > 0 && /\s/.test(text[e.at - 1])) e.at -= 1;
  }
  // a comment left with no letter between its ends here is taken away
  const empty = new Set(ends.filter((o) => o.kind === OPEN && ends.some((c) => c.kind === CLOSE && c.digits === o.digits && c.at <= o.at)).map((o) => o.digits));
  for (const e of ends.filter((x) => !empty.has(x.digits)).sort((a, b) => b.at - a.at || (a.kind === OPEN ? -1 : 1))) clean = putAt(clean, e.at, e.kind + e.digits + END, e.kind === OPEN);
  return clean;
}
const blank = (runs: readonly Run[]): boolean => !runs.some((r) => r.note !== undefined || bare(r.t).trim() !== '');

// ---- a comment's or a footnote's own words ---------------------------------------------------------------------------------------------------------------------------------------------------------------
const OWN = /\{\\Scrv_(?:fn|ps)=|\{\\Scrv_annot\b(?:\s*\\color=\{[^{}]*\})?(?:\s*\\text=)?|\\end_Scrv_[A-Za-z]*\}?|\{\\Scrv_[A-Za-z]*=?|\{\$SCRImageLink[^{}]*\}|<!?\$Scr[A-Za-z_]*(?:::\d+)?>/g;
/** A linked note's body: Rich Text again, or on Windows sometimes plain words. */
async function bodyRuns(body: string): Promise<Run[]> {
  if (!/^\s*\{\\rtf/.test(body)) return body.trim() ? [{ t: body.trim().replace(OWN, '') }] : [];
  let ascii = '';
  for (let i = 0; i < body.length; i += 1) { const c = body.charCodeAt(i); ascii += c < 128 ? body[i] : `{\\uc1\\u${c > 32767 ? c - 65536 : c}?}`; }
  try {
    const read = await readRtf(new TextEncoder().encode(ascii));
    const runs: Run[] = [];
    for (const b of read.blocks) if (b.kind === 'p') { if (runs.length) runs.push({ t: '\n' }); runs.push(...b.runs.filter((r) => r.note === undefined).map((r) => ({ ...r, t: r.t.replace(OWN, '') }))); }
    return runs;
  } catch { return []; }
}
const bodyText = async (body: string): Promise<string> => (await bodyRuns(body)).map((r) => r.t).join('').trim();

// ---- the links round a comment's words -------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** Where the group that opens at `i` closes (its braces counted, an escaped one not), or -1. */
function closeOf(s: string, i: number): number {
  let depth = 0;
  for (let k = i; k < s.length; k += 1) {
    const c = s[k];
    if (c === '\\') { k += 1; continue; }
    if (c === '{') depth += 1;
    else if (c === '}') { depth -= 1; if (!depth) return k; }
  }
  return -1;
}
/** Each \field that links to scrivcmt://<ID> is taken apart: its words stay, and what `for_` says stands before the first of one comment's links and after its last. */
function linked(rtf: string, for_: (id: string) => { before: string; after: string } | null): string {
  const found: Array<{ from: number; end: number; id: string; words: string }> = [];
  for (let i = rtf.indexOf('{\\field'), past = 0; i >= 0; i = rtf.indexOf('{\\field', i + 1)) {
    if (i < past) continue;
    const end = closeOf(rtf, i);
    if (end < 0) break;
    const field = rtf.slice(i, end + 1);
    const id = /scrivcmt:\/\/([A-Za-z0-9-]+)/i.exec(field)?.[1];
    const at = id === undefined ? -1 : field.indexOf('{\\fldrslt');
    const last = at < 0 ? -1 : closeOf(field, at);
    if (id === undefined || last < 0) continue;
    // her words in their own group, so their looks end with them; the space that ended the word \fldrslt is not one of them
    found.push({ from: i, end, id: id.toUpperCase(), words: `{${field.slice(at + '{\\fldrslt'.length, last + 1).replace(/^ /, '')}` });
    past = end + 1;
  }
  let out = '', from = 0;
  found.forEach((f, k) => {
    const round = for_(f.id);
    out += rtf.slice(from, f.from) + (found.findIndex((o) => o.id === f.id) === k ? round?.before ?? '' : '') + f.words + (found.map((o) => o.id).lastIndexOf(f.id) === k ? round?.after ?? '' : '');
    from = f.end + 1;
  });
  return out + rtf.slice(from);
}

// ---- what Scrivener writes in the words ------------------------------------------------------------------------------------------------------------------------------------------------------------------
const TOKEN = /\{\\Scrv_(fn|ps)=|\{\\Scrv_annot\b(?:\s*\\color=\{[^{}]*\})?(?:\s*\\text=)?|\\end_Scrv_(fn|annot|ps)\}|\{\$SCRImageLink[^{}]*\}|<(!?)\$Scr_(H|Ps|Cs)::(\d+)>|<!?\$Scr[A-Za-z_]*(?:::\d+)?>|\{\\Scrv_[A-Za-z]*=?|\\end_Scrv_[A-Za-z]*\}?|﷒([﷠-﷯]+)﷔/g;
interface Capture { kind: 'fn' | 'annot'; lines: Run[][]; key: string; n: number; pointed?: true }

/** The words with Scrivener's own marks read and taken out. A note split at a change of its looks (or on Windows at each paragraph) is one note again; a paragraph's end just inside a note's edge belongs
 *  to the words round it; a note never closed gives its words back to the page. */
function dialect(read: ReadFile, styles: DocSide['styles'], comments: string[], feet: Run[][], notes: Map<string, Note>): Block[] {
  const out: Block[] = [];
  let line: Run[] = [], host: Para | null = null, under = 0, quoted = false, carried = '';
  let cap: Capture | null = null, shut: Capture | null = null, broke = false;   // `shut`: the note just closed, while nothing but a paragraph's end (`broke`) has come since
  let heading = 0, style: Style | undefined, keys = 0, hosted = false;

  /** A paragraph as made. A line of nothing but a comment's ends hands them on. */
  const flush = (): void => {
    const p = host;
    host = null;
    if (!p) return;
    if (blank(line)) { carried += line.map((r) => r.t).join('').match(TAGS)?.join('') ?? ''; line = []; return; }
    let runs = line;
    line = [];
    if (carried) { runs = putAt(runs, 0, carried); carried = ''; }
    const made: Para = { ...p, runs };
    if (under && !made.item) {
      made.heading = under;
      // a heading's own weight is its style's, not a mark of hers (as the Rich Text reader has it)
      for (const look of ['b', 'i', 'u'] as const) if (made.runs.every((r) => r.note !== undefined || r[look] || !bare(r.t).trim())) made.runs = made.runs.map((r) => { const o = { ...r }; delete o[look]; return o; });
    }
    if (quoted && !made.heading) made.quote = true;
    out.push(made);
  };
  const add = (runs: Run[]): void => {
    if (!runs.length) return;
    if (cap) { cap.lines[cap.lines.length - 1].push(...runs); return; }
    line.push(...runs);
    const words = runs.some((r) => r.note !== undefined || bare(r.t) !== '');
    if (words) shut = null;
    if (!blank(runs)) { if (heading || style?.heading) under = heading || style!.heading!; if (style?.quote) quoted = true; }
  };
  const footnote = (runs: Run[]): void => { const key = `s${(keys += 1)}`; notes.set(key, { kind: 'footnote', runs }); add([{ t: '', note: key }]); };
  const finish = (c: Capture): void => {
    const lines = c.lines.filter((l) => !blank(l));
    if (c.kind === 'fn') notes.get(c.key)!.runs = lines.reduce<Run[]>((all, l) => (all.length && !/\s$/.test(textOfRuns(all)) ? [...all, { t: ' ' }, ...l] : [...all, ...l]), []);
    else comments[c.n] = lines.map((l) => bare(textOfRuns(l)).trim()).join('\n').trim();
  };
  const open = (kind: Capture['kind']): void => {
    if (shut && shut.kind === kind) { cap = shut; if (broke) cap.lines.push([]); shut = null; return; }
    shut = null;
    if (kind === 'fn') {
      const key = `s${(keys += 1)}`;
      notes.set(key, { kind: 'footnote', runs: [] });
      add([{ t: '', note: key }]);
      cap = { kind, lines: [[]], key, n: -1 };
    } else {
      const n = comments.push('') - 1;
      cap = { kind, lines: [[]], key: '', n };
    }
  };
  const close = (kind: string): void => {
    if (!cap || cap.kind !== kind) return;   // a closer with nothing open: it goes, the words stay
    const c = cap;
    // a paragraph's end just before the closer belongs to the words round the note
    if (c.lines.length > 1 && blank(c.lines[c.lines.length - 1])) { c.lines.pop(); const p = host; flush(); host = p; }
    cap = null;
    finish(c);
    if (c.kind === 'annot' && !c.pointed) { c.pointed = true; add([{ t: tag(POINT, c.n) }]); }
    shut = c;
    broke = false;
  };

  const token = (m: RegExpMatchArray, after: string): void => {
    const t = m[0];
    if (t.startsWith('{\\Scrv_fn=') || t.startsWith('{\\Scrv_annot')) {
      const kind = t.startsWith('{\\Scrv_fn=') ? 'fn' as const : 'annot' as const;
      if (cap) {
        // one typed right after another is written with its opener before the other's closer, the two touching: two notes side by side
        if (after.startsWith(`\\end_Scrv_${cap.kind}}`)) { const was = cap; close(was.kind); shut = null; open(kind); }
        return;
      }
      open(kind);
      return;
    }
    if (m[2]) { close(m[2]); return; }
    if (t.startsWith('{$SCRImageLink')) { read.behind.linkedPictures += 1; return; }
    if (m[4] === 'H') { heading = m[3] ? 0 : Math.min(6, Math.max(1, Number(m[5]))); return; }
    if (m[4] === 'Ps') { style = m[3] ? undefined : styles[Number(m[5])]; return; }
    if (m[6] !== undefined) { footnote(feet[numberOf(m[6])] ?? []); return; }
  };

  const paragraph = (runs: Run[]): void => {
    const text = textOfRuns(runs);
    let from = 0;
    for (const m of text.matchAll(TOKEN)) {
      add(cutRuns(runs, from, m.index!));
      from = m.index! + m[0].length;
      token(m, text.slice(from, from + 24));
    }
    add(cutRuns(runs, from, text.length));
  };

  for (const block of read.blocks) {
    if (block.kind !== 'p') {
      if (cap) { const p = host; flush(); host = p; } else flush();
      if (block.kind === 'table') {
        // a comment cannot stand in a table's line: one in a cell goes to the words after the table
        const moved = new Set<number>();
        const cell = (runs: Run[]): Run[] => {
          const keep: Run[] = [];
          const was: { line: Run[]; host: Para | null; cap: Capture | null } = { line, host, cap };
          line = []; cap = null;
          paragraph(runs);
          if (cap) { const c = cap as Capture; cap = null; if (c.kind === 'fn') notes.delete(c.key); add(c.lines.flat()); }
          for (const r of line) keep.push(r.note !== undefined ? r : { ...r, t: r.t.replace(TAGS, (_, k: string, d: string) => { if (k !== FOOT) moved.add(numberOf(d)); return ''; }) });
          ({ line, host, cap } = was);
          return keep;
        };
        const rows = block.rows.map((r) => r.map(cell));
        carried += [...moved].map((n) => tag(POINT, n)).join('');
        out.push({ ...block, rows });
      } else out.push(block);
      continue;
    }
    if (!host) { host = block; under = block.heading ?? 0; quoted = !!block.quote; hosted = true; }
    paragraph(block.runs);
    broke = true;
    if (!cap) { flush(); continue; }
    // the paragraph's end is the note's own, unless nothing of the note has come yet
    if (cap.lines.every(blank)) flush();
    else cap.lines.push([]);
  }
  if (cap) {   // never closed: its words are hers, and come to the page
    const c = cap as Capture;
    cap = null;
    if (c.kind === 'fn') notes.delete(c.key);
    else comments[c.n] = '';
    flush();
    for (const l of c.lines) if (!blank(l)) out.push({ kind: 'p', runs: l });
  }
  flush();
  if (carried && hosted) {
    const last = [...out].reverse().find((b): b is Para => b.kind === 'p');
    if (last) last.runs = putAt(last.runs, textOfRuns(last.runs).length, carried);
    else out.push({ kind: 'p', runs: [{ t: carried }] });
  }
  return out;
}

const WORD = /[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu;
/** Each annotation stands on the word before it, else on the next: its ends are put round that word. */
function onWords(blocks: Block[], comments: string[]): Block[] {
  const paras = blocks.filter((b): b is Para => b.kind === 'p');
  const view = (p: Para): { raw: string; seen: string; at: number[] } => {
    const raw = textOfRuns(p.runs);
    let seen = '';
    const at: number[] = [];
    let i = 0;
    for (const m of [...raw.matchAll(TAGS), null]) {
      const stop = m ? m.index! : raw.length;
      for (; i < stop; i += 1) { at.push(i); seen += raw[i]; }
      if (m) i = stop + m[0].length;
    }
    at.push(raw.length);
    return { raw, seen, at };
  };
  const lost: number[] = [];
  paras.forEach((p, k) => {
    for (;;) {
      const raw = textOfRuns(p.runs);
      const m = /﷓([﷠-﷯]+)﷔/.exec(raw);
      if (!m) break;
      const n = numberOf(m[1]);
      p.runs = [...cutRuns(p.runs, 0, m.index), ...cutRuns(p.runs, m.index + m[0].length, raw.length)];
      if (!comments[n]) continue;
      const here = view(p);
      const pos = here.at.findIndex((r) => r >= m.index);
      const words = [...here.seen.matchAll(WORD)];
      let target: { p: Para; a: number; b: number } | null = null;
      const pick = (of: Para, v: { at: number[] }, w: RegExpMatchArray) => ({ p: of, a: v.at[w.index!], b: v.at[w.index! + w[0].length - 1] + 1 });
      const before = words.filter((w) => w.index! < (pos < 0 ? here.seen.length : pos));
      if (before.length) target = pick(p, here, before[before.length - 1]);
      else if (words.length) target = pick(p, here, words[0]);
      else {
        for (const j of [...paras.keys()].slice(k + 1).concat([...paras.keys()].slice(0, k).reverse())) {
          const v = view(paras[j]), all = [...v.seen.matchAll(WORD)];
          if (all.length) { target = pick(paras[j], v, all[j > k ? 0 : all.length - 1]); break; }
        }
      }
      if (!target) { lost.push(n); continue; }
      target.p.runs = putAt(putAt(target.p.runs, target.b, tag(CLOSE, n)), target.a, tag(OPEN, n), true);
    }
  });
  // a document of nothing but annotations keeps them as its words
  return lost.length ? [...blocks, ...lost.map((n): Para => ({ kind: 'p', runs: [{ t: comments[n] }] }))] : blocks;
}

/** One document (content.rtf, <ID>.rtf or a document's notes), its notes and its comments. */
export async function readDoc(bytes: Uint8Array, side: DocSide): Promise<DocRead> {
  const comments: string[] = [], feet: Run[][] = [], used = new Set<string>();
  let file = bytes;
  const head = new TextDecoder('latin1').decode(bytes);
  if (/scrivcmt:\/\//i.test(head)) {
    const found: Array<{ id: string; footnote: boolean; body: string }> = [];
    for (const m of head.matchAll(/scrivcmt:\/\/([A-Za-z0-9-]+)/gi)) {
      const id = m[1].toUpperCase();
      const c = side.linked.get(id) ?? side.ranged.find((r) => r.id === id);
      if (c && !used.has(id)) { used.add(id); found.push({ id, footnote: c.footnote, body: c.body }); }
    }
    const made = new Map<string, { before: string; after: string }>();
    for (const c of found) {
      if (c.footnote) made.set(c.id, { before: '', after: `\\wzfn${feet.push(await bodyRuns(c.body)) - 1} ` });
      else { const n = comments.push(await bodyText(c.body)) - 1; made.set(c.id, { before: `\\wzco${n} `, after: `\\wzcc${n} ` }); }
    }
    // the file is bytes, one letter each: taken apart and put back the same way
    let s = '';
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    const next = linked(s, (id) => made.get(id) ?? null);
    file = new Uint8Array(next.length);
    for (let i = 0; i < next.length; i += 1) file[i] = next.charCodeAt(i) & 0xff;
  }
  const at: Array<{ at: number; text: string }> = [];
  for (const r of side.ranged) {
    if (r.from < 0 || (r.id && used.has(r.id))) continue;
    if (r.footnote) at.push({ at: r.to, text: tag(FOOT, feet.push(await bodyRuns(r.body)) - 1) });
    else { const n = comments.push(await bodyText(r.body)) - 1; at.push({ at: r.from, text: tag(OPEN, n) }, { at: r.to, text: tag(CLOSE, n) }); }
  }
  const read = await readRtf(file, {
    at: at.sort((a, b) => a.at - b.at),
    control: (word, n) => (word === 'wzfn' ? tag(FOOT, n) : word === 'wzco' ? tag(OPEN, n) : word === 'wzcc' ? tag(CLOSE, n) : null),
  });
  // a note of the Rich Text's own loses Scrivener's marks too
  for (const note of read.notes.values()) note.runs = note.runs.map((r) => ({ ...r, t: r.t.replace(OWN, '') }));
  const notes = new Map(read.notes);
  const blocks = onWords(dialect(read, side.styles, comments, feet, notes), comments);
  for (const b of blocks) if (b.kind === 'p') b.runs = settled(b.runs);
  return { read: { ...read, blocks, notes }, comments };
}
