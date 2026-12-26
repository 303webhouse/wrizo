// #82 - THE WORDS OF ANOTHER WINDOW, CARRIED INTO EACH STATE OF HER UNDO HISTORY. The other window's change turns `base` (the text this editor last agreed with the record on) into `theirs`; each of her older states takes every
// place of that change where it now sits. A three-way merge that keeps both versions of a LINE (mergeText) is the wrong tool for this: a word of hers that stands next to theirs is a CONFLICT to it, so an Undo of her last word would have
// written the line twice. This goes word by word inside a line (store/textMerge.ts bothIn). Pure; the history it serves is store/textUndo.ts's.
// PARKED, NOT DELETED (Fable, Dec 25). It took the change as ONE edit, the span between the common start and the common end: true of one place, and wrong of two. A Replace All, a rename, two paragraphs changed on her other machine: the span was
// nearly the whole page, no older state held just those words, and it went in BESIDE them: Ctrl + Z after a Replace put her Page on the screen twice, and saved it so. The former, verbatim:
//> export function throughArrival(base: string, theirs: string): (t: string) => string {
//>   const m = Math.min(base.length, theirs.length);
//>   let p = 0;
//>   while (p < m && base.charCodeAt(p) === theirs.charCodeAt(p)) p += 1;
//>   let s = 0;
//>   while (s < m - p && base.charCodeAt(base.length - 1 - s) === theirs.charCodeAt(theirs.length - 1 - s)) s += 1;
//>   const del = base.slice(p, base.length - s);
//>   const ins = theirs.slice(p, theirs.length - s);
//>   return (t: string): string => {
//>     if (t === base) return theirs;
//>     const a = Math.max(0, Math.min(t.length, mapCaretThrough(base, t, p)));
//>     let b = a;
//>     if (del) {
//>       const e = Math.max(a, Math.min(t.length, mapCaretThrough(base, t, p + del.length)));
//>       if (t.slice(a, e) === del) b = e;   // the words they replaced are still there: replaced; else theirs go in beside what she made of them
//>     }
//>     return t.slice(0, a) + ins + t.slice(b);
//>   };
//> }
import { bothIn } from './textMerge';

export function throughArrival(base: string, theirs: string): (t: string) => string {
  return (t: string): string => (t === base ? theirs : bothIn(base, t, theirs));
}
