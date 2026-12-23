import { closeMark, readEscapes, readLead, readMarks } from './markRuns';
import { escapeTyped, replaceRange } from './hiddenMarks';

// HER WORDS AS THEY SHOW, for a plain field or a reader that cannot draw marks: a line's lead, its formatting marks and the backslashes typing stores are left out. One reader for the tag reader
// (cardTags.ts), the tick line's Enter (tickLines.ts) and the Outline's rows (components/BoardProjection.tsx).

/** One stored line as it shows. Shown character i is `line.slice(from[i], to[i])`'s last character; its escape's backslash belongs to it. */
export function shownLine(line: string): { shown: string; from: number[]; to: number[]; lead: number } {
  const lead = readLead(line, { lists: true }).length;
  const rest = line.slice(lead);
  const escapes = new Set(readEscapes(rest));
  const marks = new Set<number>();
  for (const r of readMarks(rest)) {
    for (let k = 0; k < r.mark.length; k++) marks.add(r.open + k);
    for (let k = 0; k < closeMark(r).length; k++) marks.add(r.close + k);
  }
  let shown = '';
  const from: number[] = [];
  const to: number[] = [];
  for (let i = 0; i < rest.length; i++) {
    if (escapes.has(i) || marks.has(i)) continue;
    shown += rest[i];
    from.push(lead + i - (escapes.has(i - 1) ? 1 : 0));
    to.push(lead + i + 1);
  }
  return { shown, from, to, lead };
}

export const shownText = (text: string): string => text.split('\n').map((line) => shownLine(line).shown).join('\n');

/** The stored line after she changed what shows of it to `typed` (one line). Only the changed stretch is rewritten, stored as typing stores it; her formatting around it stays. */
export function editShownLine(line: string, typed: string): string {
  const { shown, from, to, lead } = shownLine(line);
  const next = typed.replace(/[\r\n]+/g, ' ');
  if (next === shown) return line;
  let head = 0;
  while (head < shown.length && head < next.length && shown[head] === next[head]) head++;
  let tail = 0;
  while (tail < shown.length - head && tail < next.length - head && shown[shown.length - 1 - tail] === next[next.length - 1 - tail]) tail++;
  const a = head < shown.length ? from[head] : shown.length ? to[shown.length - 1] : lead;
  const b = shown.length - tail > head ? to[shown.length - tail - 1] : a;
  return replaceRange(line, a, b, escapeTyped(next.slice(head, next.length - tail), line, a)).text;
}
