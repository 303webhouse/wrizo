// NUMBERED LISTS, N-1: THE KEYS (docs/plans/numbered-lists-dec22.md; Fable's round 2, section 5: "As she types: '1.' and a space, or '1)' and a space, starts one, and one Undo gives her typed characters back. Enter makes the next. Tab goes in a level, Shift Tab comes out. Enter on an empty line ends it. The numbers count themselves.").
// PURE: text and offsets in, text and offsets out, so every key is testable without a browser and the editor only carries the result across (store/hiddenMarksEditing, components/ForwardOnlyEditor). Nothing here counts: the number is never saved (markRuns.ts listNumbers), what these keys write is the MARKER, which names the list's kind.
import { enterAt } from './hiddenMarks';
import { healRuns, numberToken, parseNumberToken, readLead, type NumberKind, type NumberMark } from './markRuns';

export interface ListEdit { text: string; start: number; end: number }

/** The deepest level a key will make: the picture's three sets go round, so a fourth level is not a new look, and a list this deep is a mistake the key does not make for her. */
export const MAX_LEVEL = 5;

const lineStart = (text: string, p: number): number => (p <= 0 ? 0 : text.lastIndexOf('\n', p - 1) + 1);
const lineEnd = (text: string, p: number): number => { const e = text.indexOf('\n', p); return e < 0 ? text.length : e; };
const L = { lists: true } as const;
const numbered = (line: string): boolean => line.includes('#') && readLead(line, L).tokens.some((t) => t.kind === 'number');
/** a list line of either kind: a numbered line or a bullet (Tab and Shift Tab take a bullet a level too: Fable's 10:34 pm, "bullets and numbers alike") */
const listed = (line: string): boolean => (line.includes('#') || line.includes('-')) && readLead(line, L).tokens.some((t) => t.kind === 'number' || t.kind.startsWith('bullet'));

// A DASH BEGINS A LIST TOO (Fable, Dec 26): a dash and then a space, at the start of a line, begins a list with dashes; a star or a dot of her own begins one with round bullets, as "1." begins a numbered one and as every
// other editor she knows does it. What she typed is what she sees. Her typed dash and star stand escaped in the text (TYPED-LITERAL, store/hiddenMarks.ts). One Undo gives her dash back, and then she meant a dash: for the rest of this visit her dashes are dashes (dialogue, a poem). In memory only.
const DASH = /^(\t*)(\\-|\\\*|\u2022) $/;
let dashesRest = false;
/** After an Undo: did it give a dash back that had become a bullet? */
export function dashTakenBack(text: string, caret: number | null): void { if (caret !== null && DASH.test(text.slice(lineStart(text, caret), caret))) dashesRest = true; }
/** For the checks: as on a new visit. */
export function dashesAgain(): void { dashesRest = false; }
/** The bullet the line above has, so that a list goes on in its own signs. */
const bulletAbove = (text: string, ls: number): string | null => (ls > 0 ? readLead(text.slice(lineStart(text, ls - 1), ls - 1), L).tokens.find((t) => t.kind.startsWith('bullet'))?.text ?? null : null);

/** "1." or "1)" and then the space she has just typed, at the start of a line (after its tabs and nothing else): the stretch to turn into the marker. `text` has the space in it and `caret` is after it. A dash, a star or a dot does the same for a bullet. */
export function findListTrigger(text: string, caret: number): { start: number; end: number; token: string } | null {
  const ls = lineStart(text, caret);
  const head = text.slice(ls, caret);
  const dash = dashesRest ? null : DASH.exec(head);
  if (dash) return { start: ls + dash[1].length, end: caret, token: bulletAbove(text, ls) ?? (dash[2] === '\\-' ? '-_ ' : '- ') };
  const m = /^(\t*)(\d{1,2})([.)]) $/.exec(head);
  if (!m) return null;
  const prev = ls > 0 ? text.slice(lineStart(text, ls - 1), ls - 1) : '';
  const n = parseInt(m[2], 10);
  // under a numbered line she is carrying a list on: the marker needs no start (only the first line of a list is read). A number that begins a list and is not 1 is where the list starts ("5." starts at 5).
  const start = numbered(prev) || n === 1 ? null : n;
  return { start: ls + m[1].length, end: caret, token: numberToken(m[3] === ')' ? 'decimal-paren' : 'decimal-dot', { start }) };
}

/** Apply the trigger: the typed characters become the marker, and the caret stands after it. One Undo (the editor records the typed text first) gives her characters back. */
export function startList(text: string, caret: number): ListEdit | null {
  const t = findListTrigger(text, caret);
  if (!t) return null;
  const out = text.slice(0, t.start) + t.token + text.slice(t.end);
  const at = t.start + t.token.length;
  return { text: out, start: at, end: at };
}

/** Enter in a numbered line. Words after the marker: the line breaks as it always does (a bold run closes and opens again) and the next line leads with the same level and the same KIND (never a start or a carry: the first line of a list decides those). The marker and nothing else: Enter ENDS the list (the line becomes a plain one, at the level of the page). Not in a numbered line, or with a selection: null, and Enter does what it did. */
export function enterInList(text: string, s: number, e: number): ListEdit | null {
  if (s !== e) return null;
  const ls = lineStart(text, s), le = lineEnd(text, s);
  const line = text.slice(ls, le);
  const lead = readLead(line, L);
  // a bullet is a list line too (Fable, Dec 23, 1:45 am): Enter carries it as it carries a number, and Enter on an empty one ends the list. A bullet has no start and no carry, so its next marker is its own.
  const at = lead.tokens.findIndex((t) => t.kind === 'number' || t.kind.startsWith('bullet'));
  if (at < 0) return null;
  const tok = lead.tokens[at];
  const isNum = tok.kind === 'number';
  const markOf = (t: { text: string }): string => (isNum ? numberToken((tok.list as NumberMark).kind) : t.text);
  const col = s - ls;
  const rest = line.slice(lead.length);
  if (col < lead.length) return null;   // inside the marker's own tabs or the lead: enter's own rule
  if (col === lead.length && rest !== '') {
    // IN FRONT OF AN ITEM'S WORDS (Fable's 9:10 pm 2): an empty item opens ABOVE it and the caret stays in front of her words. The first line of a list is the one that carries its start and its carry, so a new first line takes them and the old one is plain.
    const first = isNum && (ls === 0 || !numbered(text.slice(lineStart(text, ls - 1), ls - 1)));
    const plain = lead.tokens.map((t, k) => (k === at ? markOf(t) : t.text)).join('');
    const above = first ? lead.tokens.map((t) => t.text).join('') : plain;
    const moved = first ? plain : lead.tokens.map((t) => t.text).join('');
    const out = text.slice(0, ls) + above + '\n' + moved + rest + text.slice(le);
    const caret = ls + above.length + 1 + moved.length;
    return { text: out, start: caret, end: caret };
  }
  if (col === lead.length && rest === '') {
    // an empty item: the list ends here. The tabs and the marker go; whatever else the line leads with (a quote) stays.
    const keep = lead.tokens.filter((t, k) => k !== at && t.kind !== 'tab').map((t) => t.text).join('');
    const cut = text.slice(0, ls) + keep + text.slice(le);
    const out = isNum ? healRuns(text, cut).text : cut;   // the lines below keep their count (Fable's 9:10 pm 4); a bullet has none to keep
    return { text: out, start: ls + keep.length, end: ls + keep.length };
  }
  const r = enterAt(text, s, e);
  const nl = r.text.lastIndexOf('\n', r.caret - 1) + 1;
  const next = lead.tokens.map((t, k) => (k === at ? markOf(t) : t.text)).join('');
  const out = r.text.slice(0, nl) + next + r.text.slice(nl);
  return { text: out, start: r.caret + next.length, end: r.caret + next.length };
}

/** Tab and Shift Tab on the numbered lines the selection touches: one level in (a tab before the marker, up to MAX_LEVEL) or one out. A selection that touches no numbered line is not this key's: null, and the key does what it did. */
export function shiftList(text: string, s: number, e: number, outward: boolean): ListEdit | null {
  const a = Math.min(s, e), b = Math.max(s, e);
  const lines: Array<{ ls: number; le: number }> = [];
  for (let ls = lineStart(text, a); ; ) {
    const le = lineEnd(text, ls);
    lines.push({ ls, le });
    if (le >= b || le >= text.length) break;
    ls = le + 1;
  }
  if (lines.length > 1 && lines[lines.length - 1].ls === b && b > a) lines.pop();
  const mine = lines.filter((l) => listed(text.slice(l.ls, l.le)));
  if (mine.length === 0) return null;
  const edits: Array<{ at: number; del: number; ins: string }> = [];
  for (const l of mine) {
    const line = text.slice(l.ls, l.le);
    const level = readLead(line, L).tokens.filter((t) => t.kind === 'tab').length;
    if (outward) { if (level > 0 && line[0] === '\t') edits.push({ at: l.ls, del: 1, ins: '' }); }
    else if (level < MAX_LEVEL) edits.push({ at: l.ls, del: 0, ins: '\t' });
  }
  if (edits.length === 0) return { text, start: s, end: e };   // at the top or the bottom of the levels: the key is hers and does nothing
  let out = '', cur = 0;
  for (const x of edits) { out += text.slice(cur, x.at) + x.ins; cur = x.at + x.del; }
  out += text.slice(cur);
  // a position moves with every edit before it (an insert at its own place moves it too, so the caret stays on the same character; a deleted tab moves only what is after it)
  const map = (p: number): number => p + edits.reduce((d, x) => d + ((x.del ? p > x.at : p >= x.at) ? x.ins.length - x.del : 0), 0);
  return { text: out, start: map(s), end: map(e) };
}

/** Start At and Carry On From Above: the first line of the list the caret is in is rewritten (every line's marker says its list's kind and start, and only that first line is read, so the others are left alone). `start: null` clears it. */
export function setListStart(text: string, caret: number, how: { start?: number | null; carry?: boolean }): ListEdit | null {
  let ls = lineStart(text, caret);
  if (!numbered(text.slice(ls, lineEnd(text, ls)))) return null;
  while (ls > 0) {
    const pls = lineStart(text, ls - 1);
    if (!numbered(text.slice(pls, ls - 1))) break;
    ls = pls;
  }
  const le = lineEnd(text, ls);
  const line = text.slice(ls, le);
  const lead = readLead(line, L);
  const tok = lead.tokens.find((t) => t.kind === 'number');
  if (!tok) return null;
  const mark = tok.list as NumberMark;
  const next = numberToken(mark.kind, { start: how.start === undefined ? mark.start : how.start, carry: how.carry === undefined ? mark.carry : how.carry });
  if (next === tok.text) return { text, start: caret, end: caret };
  const out = text.slice(0, ls + tok.start) + next + text.slice(ls + tok.end);
  const shift = next.length - tok.text.length;
  const at = caret > ls + tok.end ? caret + shift : caret;
  return { text: out, start: at, end: at };
}

/** What the lists' box shows about the line the caret is on (Fable's round 2, picture 10): a numbered line says its list's KIND, its START (as the list's first line says it; 1 when it says none) and whether the list CARRIES ON; a bullet says its kind. null off a list line. */
export type ListInfo = { list: 'number'; kind: NumberKind; start: number; carry: boolean } | { list: 'bullet'; kind: string };
export function listInfoAt(text: string, caret: number): ListInfo | null {
  const ls = lineStart(text, caret);
  const line = text.slice(ls, lineEnd(text, ls));
  if (!listed(line)) return null;
  const tok = readLead(line, L).tokens.find((t) => t.kind === 'number' || t.kind.startsWith('bullet'));
  if (!tok) return null;
  if (tok.kind !== 'number') return { list: 'bullet', kind: tok.kind };
  let first = ls;
  while (first > 0) {
    const pls = lineStart(text, first - 1);
    if (!numbered(text.slice(pls, first - 1))) break;
    first = pls;
  }
  const ftok = readLead(text.slice(first, lineEnd(text, first)), L).tokens.find((t) => t.kind === 'number');
  const mark = (ftok ?? tok).list as NumberMark;
  return { list: 'number', kind: mark.kind, start: mark.start ?? 1, carry: mark.carry };
}

export type { NumberKind };
export { parseNumberToken };
