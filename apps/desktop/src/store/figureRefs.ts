// "SEE FIGURE 1" AFTER A MOVE (INK, Dec 23; Fable's figures-build-brief-dec23.md F3 and tip 6: "Its number changes by itself; 'See Figure 1' in her sentence doesn't. The tab finds those places, shows them, and offers Change All 3 and Leave Them").
// PURE: no import but the engine, no document, no window. A figure's number is worked out (store/figureRows.ts); a sentence of hers that says "Figure 1" is her words and does not change by itself. This file knows two lists of marks,
// the figures as they stood when she last looked and as they stand now, finds which numbers changed places, and finds the sentences that still say the old ones.
//   marksOf       a piece's figures in order, each with the words of its own block (its SIGNATURE: a figure that moves keeps every character) and its number, worked out as the list does
//   renumbered    the old-number to new-number map when the SAME figures stand in another order; null when anything was added, taken out or changed (a number shifted by that is not a move), or nothing changed number
//   referencesIn  "Figure 3" / "Table 2" in her sentences (never inside a figure's own lines, never "Figure 3.2" or "Figures 1 and 2")
//   stalePlaces   her sentences whose number is in the map, each with the words round it, old and new
//   changeAll     one Section's words with its stale numbers changed, all at once (a swap of 1 and 2 is two changes read from the old words)
import { readFigures } from './figures';

export interface Mark { sig: string; label: string }
export interface Reference { start: number; end: number; word: string; n: number }
export interface Place { section: string; start: number; end: number; old: string; next: string; before: string; after: string }

/** The figures of a piece, in order, as the list numbers them: pictures and charts together as "Figure n", tables alone as "Table n". */
export function marksOf(sections: readonly { id: string; text: string }[]): Mark[] {
  const out: Mark[] = [];
  let figures = 0, tables = 0;
  for (const s of sections) for (const f of readFigures(s.text)) {
    const table = f.kind === 'table';
    out.push({ sig: s.text.slice(f.start, f.end), label: `${table ? 'Table' : 'Figure'} ${table ? (tables += 1) : (figures += 1)}` });
  }
  return out;
}

/** Old label to new label for the figures that changed number because they changed places, or null. */
export function renumbered(before: readonly Mark[], after: readonly Mark[]): Map<string, string> | null {
  if (before.length !== after.length || before.length < 2) return null;
  // the same figures: every signature as often as before; each is matched to its own place, in order (two figures with the same words are one another's)
  const pool = new Map<string, string[]>();
  for (const m of before) { const q = pool.get(m.sig); if (q) q.push(m.label); else pool.set(m.sig, [m.label]); }
  const map = new Map<string, string>();
  for (const m of after) {
    const q = pool.get(m.sig);
    if (!q || q.length === 0) return null;
    const was = q.shift() as string;
    if (was !== m.label) { if (map.has(was) && map.get(was) !== m.label) return null; map.set(was, m.label); }
  }
  return map.size ? map : null;
}

/** Where her sentences say "Figure n" or "Table n" (the word in either case; a whole number only), leaving out every figure's own lines. */
export function referencesIn(text: string): Reference[] {
  if (!/(figure|table)\s+\d/i.test(text)) return [];
  const skip = readFigures(text).map((f) => [f.start, f.end] as const);
  const out: Reference[] = [];
  for (const m of text.matchAll(/\b(Figure|Table|figure|table|FIGURE|TABLE) (\d{1,3})(?![\d.]\d|\d)/g)) {
    const start = m.index as number, end = start + m[0].length;
    if (skip.some(([a, b]) => start >= a && start < b)) continue;
    out.push({ start, end, word: m[1], n: Number(m[2]) });
  }
  return out;
}

const SHOWN = 24;
const cutBefore = (t: string, at: number): string => {
  const cut = t.slice(Math.max(0, at - SHOWN), at).replace(/\s+/g, ' ');
  return at > SHOWN ? `…${cut.replace(/^\S*\s/, '')}` : cut;   // a word cut in half is not shown
};
const cutAfter = (t: string, at: number): string => t.slice(at, at + SHOWN).replace(/\s+/g, ' ') + (at + SHOWN < t.length ? '…' : '');
const asCase = (word: string, canon: string): string => (word === word.toUpperCase() ? canon.toUpperCase() : word === word.toLowerCase() ? canon.toLowerCase() : canon);
/** The new label ("Figure 2") in the case her own word was written in ("figure 2", "FIGURE 2"). */
const relabel = (word: string, label: string): string => { const at = label.indexOf(' '); return `${asCase(word, label.slice(0, at))} ${label.slice(at + 1)}`; };

/** Her sentences that still say an old number: each place, with the words before and after it as she wrote them. */
export function stalePlaces(sections: readonly { id: string; text: string }[], map: ReadonlyMap<string, string>): Place[] {
  const out: Place[] = [];
  for (const s of sections) for (const r of referencesIn(s.text)) {
    const old = `${r.word[0].toUpperCase()}${r.word.slice(1).toLowerCase()} ${r.n}`, next = map.get(old);
    if (next === undefined || next === old) continue;
    out.push({ section: s.id, start: r.start, end: r.end, old: s.text.slice(r.start, r.end), next: relabel(r.word, next), before: cutBefore(s.text, r.start), after: cutAfter(s.text, r.end) });
  }
  return out;
}

/** One Section's words with its stale numbers changed, every one read from the old words (so a swap of 1 and 2 is a swap). */
export function changeAll(text: string, map: ReadonlyMap<string, string>): string {
  let out = text;
  const refs = referencesIn(text).reverse();
  for (const r of refs) {
    const old = `${r.word[0].toUpperCase()}${r.word.slice(1).toLowerCase()} ${r.n}`, next = map.get(old);
    if (next === undefined || next === old) continue;
    out = out.slice(0, r.start) + relabel(r.word, next) + out.slice(r.end);
  }
  return out;
}
