import { XE_SPLIT, type Block, type DocWithNotes, type LaidFigure, type Seg } from './proseDoc';
import { changesOf } from './track';

// HER CHANGES IN A WORD FILE (EXPORT; the Wrizors' picture 4, "With Changes Shown"). The walk Word is written from (store/proseDoc.ts) is made twice, from the copy of her words Track Changes keeps
// (store/track.ts) and from her words as they stand, and the two are compared by TRUST's own changesOf: the words as the file prints them, so a mark is never cut in half and a style alone is never a
// change. What she took out comes back as Word's `del`, what she added is its `ins`, and a paragraph's own mark is `del` or `ins` where the paragraph was. So accepting all in Word gives the file
// without changes, and rejecting all gives the file of the kept copy. Pure: no store, no React.

type Kind = 'ins' | 'del';
/** One place in a document: a character (or a note's number, a figure, a line's break, a paragraph's end). `k` is what is compared, `c` what is written; `held` stands before it with no words of its own. */
interface Atom { k: string; c: string; s: Seg | null; b: Block; held?: Seg[]; end?: true }

const said = (segs: readonly Seg[] | undefined): string => (segs ?? []).map((s) => s.text).join('');
const weigh = (bytes: Uint8Array): number => { let h = 2166136261; for (let i = 0; i < bytes.length; i += 61) h = Math.imul(h ^ bytes[i]!, 16777619); return h >>> 0; };
/** A figure is itself when its words, its cells and its picture are. The number its caption opens with moves when a figure is put above it, and is no change of hers. */
const figureSig = (f: LaidFigure): string => JSON.stringify([
  [...f.above, ...f.below].map((l) => said(l).replace(/^(\p{L}+ )\d+/u, '$1#')), f.head.map(said), f.rows.map((r) => r.map(said)), (f.beside ?? []).map(said),
  f.art ? [f.art.jpeg.length, weigh(f.art.jpeg), f.art.alt.replace(/^(\p{L}+ )\d+/u, '$1#')] : 0,
]);

function atoms(doc: DocWithNotes, code: (sig: string) => string): Atom[] {
  const out: Atom[] = [];
  let held: Seg[] | undefined;
  const add = (a: Atom) => { if (held) { a.held = held; held = undefined; } out.push(a); };
  const hold = (s: Seg) => { (held ??= []).push(s); };   // a Comment's end, an Index mark: they stand in her words as they are now and are never compared
  for (const b of doc.blocks) {
    if (b.figure) { add({ k: code(`figure ${figureSig(b.figure)}`), c: '', s: null, b }); continue; }
    b.lines.forEach((line, j) => {
      if (j) add({ k: '\u000B', c: '\n', s: { text: '' }, b });
      for (const s of line) {
        if (s.cm) hold(s);
        else if (s.note) add({ k: code(`${s.note.kind} ${said((s.note.kind === 'endnote' ? doc.endnotes : doc.footnotes)[s.note.id - 1])}`), c: '', s, b });
        else s.text.split(XE_SPLIT).forEach((bit, i) => {
          if (i % 2) hold({ ...s, text: bit });
          else for (let n = 0; n < bit.length; n += 1) add({ k: bit[n] === '\n' ? '\u000B' : bit[n]!, c: bit[n]!, s, b });
        });
      }
    });
    add({ k: '\n', c: '', s: null, b, end: true });
  }
  return out;
}

/** THE FILE IS EXACT (Fable, Dec 24). On the screen a paragraph broken or joined is no change; in Word it is one, or rejecting all would not give the kept copy back. So the stretches the comparing says are the same
 *  are walked letter by letter, and wherever the space between the words differs (a paragraph's end for a space, two spaces for one) that space is a change of its own. Anything else that differs there (a number
 *  the comparing read as a list's mark) is a change too, from there to the stretch's end: the file never says a word is hers that is not. */
interface Step { keptFrom: number; keptTo: number; from: number; to: number }
const SPACE = /\s/;
function exact(a: string, b: string, changes: readonly Step[]): Step[] {
  const out: Step[] = [];
  const add = (c: Step) => { const l = out[out.length - 1]; if (l && l.keptTo === c.keptFrom && l.to === c.from) { l.keptTo = c.keptTo; l.to = c.to; } else if (c.keptTo > c.keptFrom || c.to > c.from) out.push({ keptFrom: c.keptFrom, keptTo: c.keptTo, from: c.from, to: c.to }); };
  const same = (i: number, iEnd: number, j: number, jEnd: number) => {
    while (i < iEnd || j < jEnd) {
      if (i < iEnd && j < jEnd && a[i] === b[j] && !SPACE.test(a[i]!)) { i += 1; j += 1; continue; }
      let i2 = i, j2 = j;
      while (i2 < iEnd && SPACE.test(a[i2]!)) i2 += 1;
      while (j2 < jEnd && SPACE.test(b[j2]!)) j2 += 1;
      if (i2 === i && j2 === j) { add({ keptFrom: i, keptTo: iEnd, from: j, to: jEnd }); return; }
      if (a.slice(i, i2) !== b.slice(j, j2)) add({ keptFrom: i, keptTo: i2, from: j, to: j2 });
      i = i2;
      j = j2;
    }
  };
  let i = 0, j = 0;
  for (const c of changes) { same(i, c.keptFrom, j, c.from); add(c); i = c.keptTo; j = c.to; }
  same(i, a.length, j, b.length);
  return out;
}

/** A paragraph she took out, as it was: it takes the page setup of where it stood, and a number of its own, so that the list it left keeps its own count. */
function gone(from: Block, line: Seg[], sec: number | undefined): Block {
  const { section, fresh, fieldStart, fieldEnd, loose, mark, sec: was, ...rest } = from;
  void section; void fresh; void fieldStart; void fieldEnd; void loose; void mark; void was;
  return { ...rest, ...(sec !== undefined ? { sec } : {}), ...(rest.num ? { num: { ...rest.num, run: -1 - rest.num.run } } : {}), lines: [line], change: 'del' };
}

/** `now` with what changed since `was` marked in it. Nothing changed: `now`, untouched. */
export function trackedDoc(was: DocWithNotes, now: DocWithNotes): DocWithNotes {
  const codes = new Map<string, string>();
  const code = (sig: string): string => { let c = codes.get(sig); if (!c) { c = String.fromCharCode(0xe000 + (codes.size % 0x1900)); codes.set(sig, c); } return c; };
  const A = atoms(was, code), B = atoms(now, code);
  const kept = A.map((a) => a.k).join(''), hers = B.map((a) => a.k).join(''), changes = exact(kept, hers, changesOf(kept, hers));
  if (!changes.length) return now;

  const blocks: Block[] = [];
  const footnotes = now.footnotes.slice(), endnotes = now.endnotes.slice();
  let line: Seg[] = [], from: Seg | null = null;   // the paragraph being gathered, and the stretch its last piece came from
  let sec = now.blocks[0]?.sec;
  let tail = -1;   // where what she attached starts in the new list
  const close = (b: Block, change?: Kind) => {
    blocks.push(change === 'del' ? gone(b, line, sec) : { ...b, lines: [line], ...(change ? { change } : {}) });
    line = []; from = null;
  };
  const emit = (list: Atom[], a0: number, a1: number, change?: Kind) => {
    for (let i = a0; i < a1; i += 1) {
      const a = list[i]!;
      if (change !== 'del') {
        sec = a.b.sec;
        if (tail < 0 && now.tail < now.blocks.length && a.b === now.blocks[now.tail]) tail = blocks.length;
        if (a.held) { line.push(...a.held); from = null; }
      }
      if (a.end) close(a.b, change);
      else if (a.b.figure) {
        if (line.length) close({ lines: [], ...(sec !== undefined ? { sec } : {}) }, line[line.length - 1]!.change);
        blocks.push(!change ? a.b : change === 'ins' ? { ...a.b, change } : { ...gone(a.b, [], sec), lines: [] });
      } else if (a.s?.note) {
        const kind = a.s.note.kind, list2 = kind === 'endnote' ? endnotes : footnotes;
        let id = a.s.note.id;
        if (change === 'del') { list2.push(((kind === 'endnote' ? was.endnotes : was.footnotes)[id - 1] ?? []).map((s) => ({ ...s, change }))); id = list2.length; }
        else if (change === 'ins') list2[id - 1] = (list2[id - 1] ?? []).map((s) => ({ ...s, change }));
        line.push({ text: '', note: { kind, id }, ...(change ? { change } : {}) });
        from = null;
      } else {
        const last = line[line.length - 1];
        if (last && from === a.s && last.change === change) last.text += a.c;
        else { line.push({ ...a.s!, text: a.c, ...(change ? { change } : {}) }); from = a.s; }
      }
    }
  };
  let done = 0;
  for (const c of changes) {
    emit(B, done, c.from);
    emit(A, c.keptFrom, c.keptTo, 'del');
    emit(B, c.from, c.to, 'ins');
    done = c.to;
  }
  emit(B, done, B.length);
  if (line.length) close({ lines: [], ...(sec !== undefined ? { sec } : {}) }, line[line.length - 1]!.change);
  // (her changes shown change no format: the guide, the face and size she picked and the notes' page stay)
  return { blocks, footnotes, endnotes, pages: now.pages, tail: tail < 0 ? blocks.length : tail, ...(now.ended ? { ended: true as const } : {}), ...(now.paper ? { paper: now.paper } : {}), ...(now.notesHead ? { notesHead: now.notesHead } : {}), ...(now.arabic ? { arabic: now.arabic } : {}), ...(now.face ? { face: now.face } : {}), ...(now.size ? { size: now.size } : {}) };
}
