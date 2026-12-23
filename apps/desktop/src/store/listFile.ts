// NUMBERED LISTS, N-2: WHAT A FILE SAYS (docs/plans/numbered-lists-dec22.md, row 7; Fable's 9:10 pm: "a text export of a three-item list came out with no numbers at all ... N-1 and N-2 go up in one release").
// The number is never saved; the page counts it (store/markRuns.ts listNumbers). A FILE has nowhere to count it, so the file is where it is WRITTEN: the .md carries "1. words", the .txt carries "1. words", and nothing of hers
// is changed by it. PURE: a text in, a text out. The same counted label the page draws (one count, one place), so a file and the screen can never disagree.
import { listNumbers, readLead } from './markRuns';

const GLYPH: Readonly<Record<string, string>> = { 'bullet-dash': '–', 'bullet-arrow': '→', 'bullet-tick': '✓' };

/** The lines of `text` with each numbered line's tabs and marker replaced by its counted label and a space, indented `indent` for each level it sat in ("2. words", "  a. words"). Other lead tokens of the line (a quote) stay where they were. A text with no numbered line comes back as the same string. */
export function writeNumbers(text: string, indent: string): string {
  if (!text.includes('#')) return text;
  const lines = text.split('\n');
  const nums = listNumbers(lines);
  if (!nums.some(Boolean)) return text;
  return lines.map((line, i) => {
    const n = nums[i];
    if (!n) return line;
    const lead = readLead(line, { lists: true });
    const at = lead.tokens.findIndex((t) => t.kind === 'number');
    const head = lead.tokens.map((t, k) => (k < at && t.kind === 'tab' ? '' : k === at ? indent.repeat(n.level) + n.label + ' ' : t.text)).join('');
    return head + line.slice(lead.length);
  }).join('\n');
}

/** The three more bullets as the glyph she sees ("– ", "→ ", "✓ "), the rest of the line as it was: a file in a Markdown app has no token for them. */
export function writeBullets(text: string): string {
  if (!/-[_}%] /.test(text)) return text;
  return text.split('\n').map((line) => {
    if (!/-[_}%] /.test(line)) return line;
    const lead = readLead(line, { lists: true });
    if (!lead.tokens.some((t) => GLYPH[t.kind])) return line;
    return lead.tokens.map((t) => (GLYPH[t.kind] ? GLYPH[t.kind] + ' ' : t.text)).join('') + line.slice(lead.length);
  }).join('\n');
}

/** The .md: counted numbers (nested lists indent four spaces a level, as Markdown nests) and the glyph bullets. Everything else is her text as it was. */
export const listsForMarkdown = (text: string): string => writeBullets(writeNumbers(text, '    '));
/** The .txt, before its conventions are taken out: counted numbers (two spaces a level). The bullets are taken out with the rest of the marks, as every bullet always was. */
export const listsForPlain = (text: string): string => writeNumbers(text, '  ');

/** `writeNumbers` with the way back: `at(p)` is where position `p` of the text stands in the written one. A position inside a numbered line's own lead (its tabs and marker) stands at the start of the written line when it is a START and at the end of the written lead when it is an END, so a stretch that touches a marker takes the whole number with it. */
export function writeNumbersMapped(text: string, indent: string): { text: string; at: (p: number, end?: boolean) => number } {
  const written = writeNumbers(text, indent);
  if (written === text) return { text, at: (p) => p };
  const lines = text.split('\n'), out = written.split('\n');
  const oldStart: number[] = [], newStart: number[] = [], oldLead: number[] = [], newLead: number[] = [];
  let po = 0, pn = 0;
  for (let i = 0; i < lines.length; i++) {
    oldStart.push(po); newStart.push(pn);
    const ol = lines[i] === out[i] ? 0 : readLead(lines[i], { lists: true }).length;
    oldLead.push(ol); newLead.push(ol ? out[i].length - (lines[i].length - ol) : 0);
    po += lines[i].length + 1; pn += out[i].length + 1;
  }
  return {
    text: written,
    at: (p, end = false) => {
      let i = 0;
      for (let lo = 0, hi = lines.length - 1; lo <= hi; ) { const mid = (lo + hi) >> 1; if (oldStart[mid] <= p) { i = mid; lo = mid + 1; } else hi = mid - 1; }
      const within = p - oldStart[i];
      if (oldLead[i] && within < oldLead[i]) return newStart[i] + (end ? newLead[i] : 0);
      return newStart[i] + (oldLead[i] ? newLead[i] + (within - oldLead[i]) : within);
    },
  };
}
