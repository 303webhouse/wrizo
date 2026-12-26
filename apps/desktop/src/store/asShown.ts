// The lines one find stands in, as the Page shows them (no asterisks round a bold word), and where the find is in them (the tablet walk, Dec 25: a row of Find or Do and of Search said
// "did not **lift** till"). Far enough out on both sides that an ellipsis still stands where her words go on. On its own, so the two readers share it without sharing anything else.
import { stripLine } from './markRuns';

export function asShown(text: string, at: number, len: number): { text: string; at: number; len: number } {
  const from = text.lastIndexOf('\n', Math.max(0, at - 60)) + 1, end = text.indexOf('\n', at + len + 80);
  const marked = [text.slice(from, at), text.slice(at, at + len), text.slice(at + len, end < 0 ? text.length : end)].join('\u0001');
  const cut = marked.split('\n').map((l) => stripLine(l, { lists: true })).join('\n').split('\u0001');
  return cut.length === 3 ? { text: cut.join(''), at: cut[0]!.length, len: cut[1]!.length } : { text, at, len };
}
