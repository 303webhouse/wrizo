import type { ScriptEl, ScriptElType } from '../types';
import { widthChFor, spaceBeforeFor, headLinesFor, type ScriptForm } from './scriptMetrics';
import { contdCue } from './scriptSmartText';

// lineLedger: a pure function from a screenplay to the lines it occupies, from scriptMetrics' declared constants (never runtime `ch`), returning a structure the paginator needs, not a count [scriptLedger §1]

export interface LedgerEntry {
  id: string;
  t: ScriptElType;
  /** Wrapped line count for this element's own text. Never less than 1. */
  lines: number;
  /**
   * Blank lines this element's TYPE calls for above it — intrinsic, never
   * suppressed here. The consumer zeroes it at a page top.
   */
  spaceBefore: number;
  /**
   * May the paginator split this element across a page boundary? An action
   * block may at a sentence end (SCRIPT batch 2, item 4), and at any line when
   * it is longer than a full page. A speech's dialogue may at
   * any page foot, with (MORE) under it and the cue with (CONT'D) over the rest
   * (SCRIPT batch 2, items 1 and 2).
   */
  mayBreak: boolean;
  /**
   * SCRIPT batch 2, item 2 — the speech this line belongs to: the id of its
   * character cue, for the cue itself and for every parenthetical and dialogue
   * line that follows it without a break; null for every other line (a
   * dialogue line with no cue above it is not in a speech).
   */
  speech: string | null;
  /** Lines the cue with (CONT'D) takes at the top of a page that continues this line's speech; 0 outside a speech. */
  contdLines: number;
  /**
   * For dialogue and action: each line count k (1 <= k < lines) after which a
   * sentence ends, so a speech or an action block can break at a sentence
   * (SCRIPT batch 2, items 2 and 4). Empty for every other type.
   */
  sentenceEnds: number[];
}

// lines one element occupies at a measure: a word longer than the measure hard-breaks (the CSS overflow-wrap matches); hard breaks start lines; trailing whitespace is ignored for the wrap only [scriptLedger §2]
export function wrappedLines(text: string, widthCh: number): number {
  return Math.max(1, wrapToLines(text, widthCh).length);
}

// the same wrap, as the lines themselves: wrappedLines is its length, so count and cut cannot disagree; the lines concatenate back to the input exactly [scriptLedger §3]
export function wrapToLines(text: string, widthCh: number): string[] {
  if (!(widthCh > 0)) return [text];
  const segments = text.split('\n');
  const out: string[] = [];
  segments.forEach((segment, s) => {
    const lines = wrapSegmentLines(segment, widthCh);
    // The '\n' `split` consumed rides back on the line it ended — the writer's
    // own hard break, kept as theirs rather than reinvented as a soft one.
    if (s + 1 < segments.length) lines[lines.length - 1] += '\n';
    out.push(...lines);
  });
  return out.length ? out : [''];
}

// The screen also wraps inside a word, beside a hyphen or a dash. These are Chrome's own answers, measured for every printable character on
// each side of each (scripts/harness/script-hyphen-wrap.mjs holds this to the screen); a space is the only other place a line may turn.
const NOT_AFTER_HYPHEN = '!$),./:;?]}“”‘’«»‹›…–‐';                // "wait-." and "a-“" stay together
const NOT_AFTER_DASH = '!"\'),-./:;?]|}“”‘’«»‹›…–‐';              // the same for the en and em dashes
const NOT_BEFORE_EM = '"\'([{“”‘’«»‹›„‚—¡¿';                       // an em dash stays with the quote or bracket that opens before it
const LEADING_DASH_BREAKS = '$%(+0123456789[\\{„‚—€£¥¢°±¡¿';      // a word that starts with an en dash or U+2010 turns only before these
const LEADING_HYPHEN_BREAKS = '„‚—€£¥¢°±¡¿';                       // and one that starts with a hyphen, beyond ASCII, only before these
const HAS_DASH = /[-–—‐]/;

// may a line turn between word[i - 1] and word[i]?
function turnsAt(word: string, i: number): boolean {
  const a = word[i - 1];
  const b = word[i];
  const leading = i === 1;                          // the mark is the word's first character
  if (b === '—' && !NOT_BEFORE_EM.includes(a)) return true;
  if (a === '?' && b === '-') return true;
  if (a === '-') {
    if (NOT_AFTER_HYPHEN.includes(b)) return false;
    // "-5" is a number and stays whole; "A-1" and "3-4" may turn
    if (b >= '0' && b <= '9') return !leading && /[A-Za-z0-9]/.test(word[i - 2]);
    return !leading || b <= '~' || LEADING_HYPHEN_BREAKS.includes(b);
  }
  if (a === '–' || a === '‐') return !NOT_AFTER_DASH.includes(b) && (!leading || LEADING_DASH_BREAKS.includes(b));
  if (a === '—') return b !== '—' && !NOT_AFTER_DASH.includes(b);
  return false;
}

// the words and gaps again, each dashed word cut where a line may turn inside it; they concatenate back to the same text
function cutAtDashes(runs: readonly string[]): string[] {
  const out: string[] = [];
  for (const word of runs) {
    let from = 0;
    if (HAS_DASH.test(word)) for (let i = 1; i < word.length; i++) if (turnsAt(word, i)) { out.push(word.slice(from, i)); from = i; }
    out.push(word.slice(from));
  }
  return out;
}

function wrapSegmentLines(segment: string, width: number): string[] {
  const s = segment.replace(/\s+$/, '');          // trailing space hangs [scriptLedger §4]
  if (s === '') return [segment];                  // an empty line is a line [scriptLedger §5]
  const starts = [0];                              // character index each line begins at
  let col = 0;
  let pos = 0;
  const runs: readonly string[] = s.match(/\S+|\s+/g) ?? [];
  for (const token of HAS_DASH.test(s) ? cutAtDashes(runs) : runs) {   // a line may also turn inside a dashed word
    if (token[0] === ' ' || token[0] === '\t') { col += token.length; pos += token.length; continue; }
    let w = token.length;
    let at = pos;
    if (w > width) {                               // longer than the measure [scriptLedger §6]
      if (col > 0) { starts.push(at); col = 0; }   // it starts on a fresh line...
      while (w > width) { at += width; starts.push(at); w -= width; }   // ...then breaks at the measure
      col = w;
    } else if (col + w > width) {
      starts.push(pos); col = w;                   // ordinary soft wrap, at a space or a dash
    } else {
      col += w;
    }
    pos += token.length;
  }
  // Sliced from the ORIGINAL segment, so the last line carries the trailing
  // whitespace the wrap calculation ignored and the concatenation is exact.
  return starts.map((from, i) => segment.slice(from, i + 1 < starts.length ? starts[i + 1] : segment.length));
}

// one LedgerEntry per element, in document order; pure and synchronous [scriptLedger §7]
export function lineLedger(elements: ScriptEl[], form?: ScriptForm): LedgerEntry[] {
  let speech: string | null = null;
  let contdLines = 0;
  return elements.map((el) => {
    // a speech is a cue and the parentheticals and dialogue that follow it; any other line ends it
    if (el.t === 'character') { speech = el.id; contdLines = wrappedLines(contdCue(el.text), widthChFor('character', form)); }
    else if (el.t !== 'paren' && el.t !== 'dialogue') { speech = null; contdLines = 0; }
    // SC2 S2b — through the TOTAL lookups (scriptMetrics.ts). A doc carrying an
    // element type this build has no row for used to produce `undefined` here,
    // and `undefined` in the paginator's arithmetic is NaN, which paginates
    // every element onto a page of its own. Named at the seam, not caught later.
    const wrapped = wrapToLines(el.text, widthChFor(el.t, form));
    return {
      id: el.id,
      t: el.t,
      lines: Math.max(1, wrapped.length) + headLinesFor(el.t, form),
      spaceBefore: spaceBeforeFor(el.t),
      mayBreak: el.t === 'action' || el.t === 'dialogue',
      speech,
      contdLines: speech === null ? 0 : contdLines,
      sentenceEnds: el.t === 'dialogue' || el.t === 'action' ? sentenceEndsOf(wrapped) : NONE,
    };
  });
}

const NONE: number[] = [];
// a line ends a sentence when its last word ends in . ! ? (or an ellipsis), with any closing quote or bracket after it
const SENTENCE_END_RE = /[.!?…]["'”’)\]]*\s*$/;
function sentenceEndsOf(wrapped: string[]): number[] {
  const out: number[] = [];
  for (let k = 1; k < wrapped.length; k++) if (SENTENCE_END_RE.test(wrapped[k - 1])) out.push(k);
  return out;
}
