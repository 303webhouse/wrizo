// READ ALOUD, WHAT IS SAID (TRUST; Fable, Dec 24: read-aloud-brief-dec24.md). Pure: her words in; what is spoken out, one sentence at a time, each with where it stands in those words, so the page can light
// it. WHAT SHOWS IS READ, NOT WHAT IS STORED: no mark of hers, no cite, no note number, no list mark, no note's own line; a table its caption; a picture its Description if she wrote one. Nothing is changed.
import { closeMark, readEscapes, readLead, readMarks } from '../../store/markRuns';
import { readFigures, type Figure } from '../../store/figures';
import { ABBREVIATIONS } from '../../store/sentences';

export interface Sentence { text: string; /** where it stands in her words */ from: number; to: number; /** a heading: a short rest follows */ heading?: boolean }
/** One paragraph as it is read: `map[i]` is where `text[i]` stands in her words. `whole`: one sentence, never split. `over`: said for a figure, lit over the whole of it. */
interface Block { text: string; map: number[]; heading?: boolean; whole?: boolean; over?: [number, number] }

const NOT_SAID = /\[@[^\]\n]*\]|\[\^[\w-]+\]|!\[(?:[^\]\\]|\\.)*\]\([^)\n]*\)(?:\{[^}\n]*\})?/g;
const NOTE_LINE = /^\[\^[\w-]+\]:/;
const SOMETHING = /[\p{L}\p{N}]/u;

/** One line, from `start` in her words. `lead`: its list or heading marks are read off first. */
function lineBlock(line: string, start: number, lead: boolean): Block | null {
  const tokens = lead ? readLead(line, { headings: true, numbers: true, lists: true }) : { tokens: [], length: 0 };
  const rest = line.slice(tokens.length), hide = new Set<number>(readEscapes(rest));
  for (const r of readMarks(rest)) {
    for (let k = 0; k < r.mark.length; k += 1) hide.add(r.open + k);
    for (let k = 0; k < closeMark(r).length; k += 1) hide.add(r.close + k);
  }
  for (const m of rest.matchAll(NOT_SAID)) {
    let a = m.index!;
    const b = a + m[0].length;
    if (a > 0 && rest[a - 1] === ' ' && /^($|[\s.,;:!?)\]])/.test(rest.slice(b))) a -= 1;   // the space before a cite goes with it where a stop or the line's end follows
    for (let i = a; i < b; i += 1) hide.add(i);
  }
  let text = '';
  const map: number[] = [];
  for (let i = 0; i < rest.length; i += 1) if (!hide.has(i)) { text += rest[i]; map.push(start + tokens.length + i); }
  const heading = tokens.tokens.some((t) => t.kind === 'heading');
  return SOMETHING.test(text) ? { text, map, heading, whole: heading } : null;
}

const attr = (f: Figure, key: string): string => f.attrs.find(([k]) => k === key)?.[1] ?? '';
function blocksOf(plain: string): Block[] {
  const figures = readFigures(plain), out: Block[] = [];
  let at = 0;
  for (const line of plain.split('\n')) {
    const start = at;
    at += line.length + 1;
    const fig = figures.find((f) => start >= f.start && start < f.end);
    if (fig) {
      const words = start !== fig.start ? '' : fig.kind === 'picture' ? attr(fig, 'alt') : fig.kind === 'table' ? fig.caption : attr(fig, 'alt') || fig.caption;
      if (SOMETHING.test(words)) out.push({ text: words, map: Array<number>(words.length).fill(fig.start), over: [fig.start, fig.end] });
      continue;
    }
    if (NOTE_LINE.test(line)) continue;
    const block = lineBlock(line, start, true);
    if (block) out.push(block);
  }
  return out;
}

// where a full stop does not end a sentence: "Dr.", "St.", a single capital ("J. R."); "I." does end one
const short = (before: string): boolean => {
  const word = /(?:^|[\s("“‘'])([\p{L}.]+)\.["'”’)\]]*\s*$/u.exec(before)?.[1] ?? '';
  return !!word && (ABBREVIATIONS.has(word.toLowerCase()) || (/^\p{Lu}$/u.test(word) && word !== 'I'));
};
type Segmenter = new (locale: undefined, o: { granularity: 'sentence' }) => { segment(s: string): Iterable<{ index: number; segment: string }> };

function sentencesOf(block: Block): Sentence[] {
  const spans: [number, number][] = [];
  if (block.whole || block.over) spans.push([0, block.text.length]);
  else {
    const Seg = (Intl as unknown as { Segmenter: Segmenter }).Segmenter;
    for (const s of new Seg(undefined, { granularity: 'sentence' }).segment(block.text)) {
      const last = spans[spans.length - 1], end = s.index + s.segment.length;
      if (last && short(block.text.slice(last[0], last[1]))) last[1] = end; else spans.push([s.index, end]);
    }
  }
  return spans.flatMap(([a, b]) => {
    while (a < b && /\s/.test(block.text[a]!)) a += 1;
    while (b > a && /\s/.test(block.text[b - 1]!)) b -= 1;
    const text = block.text.slice(a, b);
    if (!SOMETHING.test(text)) return [];
    const [from, to] = block.over ?? [block.map[a]!, block.map[b - 1]! + 1];
    return [{ text, from, to, ...(block.heading ? { heading: true } : {}) }];
  });
}

/** A block cut to her selection; null where none of it is selected. */
function cut(block: Block, a: number, b: number): Block | null {
  if (block.over) return block.over[0] < b && block.over[1] > a ? block : null;
  let text = '';
  const map: number[] = [];
  block.map.forEach((at, i) => { if (at >= a && at < b) { text += block.text[i]; map.push(at); } });
  return SOMETHING.test(text) ? { ...block, text, map } : null;
}

/** A Page's words to be read. A selection: only what is selected. A caret: every sentence, starting at its paragraph. Neither: from the top. */
export function proseSentences(plain: string, sel: { start: number; end: number } | null): { list: Sentence[]; start: number } {
  const blocks = blocksOf(plain);
  if (sel && sel.end > sel.start) return { list: blocks.flatMap((b) => cut(b, sel.start, sel.end) ?? []).flatMap(sentencesOf), start: 0 };
  const list = blocks.flatMap(sentencesOf);
  const line = sel ? plain.lastIndexOf('\n', sel.start - 1) + 1 : 0;
  const start = sel && sel.start > 0 ? list.findIndex((s) => s.from >= line) : 0;
  return { list, start: start < 0 ? Math.max(0, list.length - 1) : start };
}

// ---- a screenplay -------------------------------------------------------------------------------------------------------------

export interface ScriptPart { /** the element's place in its Section */ index: number; type: string; text: string }
export interface Line extends Sentence { index: number; /** who says it; null: the narrator */ speaker: string | null; scene: number }
export interface At { index: number; at: number }
export const speakerName = (cue: string): string => cue.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim().toUpperCase();

/** A screenplay to be read, element by element: the narrator reads the headings and the action, each character their own lines. A name, a parenthetical and a transition are not spoken. `from` and `to`
 *  stand in the element's own text. A selection: only what is selected. */
export function scriptSentences(elements: readonly ScriptPart[], sel: { from: At; to: At } | null = null): Line[] {
  const out: Line[] = [];
  let speaker: string | null = null, scene = 0;
  for (const el of elements) {
    if (el.type === 'character') { speaker = speakerName(el.text) || null; continue; }
    if (el.type === 'paren' || el.type === 'transition') continue;
    if (el.type === 'scene') scene += 1;
    if (el.type !== 'dialogue') speaker = null;
    let block = lineBlock(el.text, 0, false);
    if (block && sel) block = el.index < sel.from.index || el.index > sel.to.index ? null : cut(block, el.index === sel.from.index ? sel.from.at : 0, el.index === sel.to.index ? sel.to.at : el.text.length);
    if (!block) continue;
    const said = sentencesOf(el.type === 'scene' ? { ...block, heading: true, whole: true } : block);
    out.push(...said.map((s) => ({ ...s, index: el.index, speaker, scene })));
  }
  return out;
}
