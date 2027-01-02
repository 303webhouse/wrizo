import { leftAsTyped } from './curly';

// THE LONG DASH, AS SHE TYPES (Nick, Jan 1, 2027: "Two hyphens + a space or letter should turn the hyphens into an em dash. Three hyphens should also just autoturn into an em dash"). Everywhere her prose is typed: Draft, Free Write, a note, a name, the phone. In a screenplay two hyphens stay two hyphens, as
// scripts are typed. Until then the dash came only after "--word ", in Draft alone, and nobody found it (FX5 S7, Word's own rule).
//   STAYS  a line of nothing but hyphens, which is a scene break, until a space or a letter follows it; four hyphens or more; code, a web address, a tag; two hyphens before a figure (1990--95)
//   UNDO   the swap is a step of its own: one Ctrl + Z gives the hyphens back, and they stay
// Pure: no screen, no list of her words read twice.
const WORD = /[ \u00a0\p{L}]/u;

/** How many characters right before her caret go, now that she types `c`: the hyphens, and the unseen `\` that keeps a first hyphen from being a list (store/hiddenMarks.ts). 0 where they stay. `head`: her text up to the caret, without `c`. */
export function hyphensBefore(head: string, c: string): number {
  if (!head.endsWith('-') || !(c === '-' || WORD.test(c))) return 0;
  let n = 0; while (head[head.length - 1 - n] === '-') n += 1;
  const at = head.length - n; let b = 0; while (head[at - 1 - b] === '\\') b += 1;
  const esc = b % 2, first = at - esc === 0 || head[at - esc - 1] === '\n';
  if (!(c === '-' ? n === 2 && !first : n === 2 || (n === 3 && first))) return 0;
  return leftAsTyped(head, head.length) ? 0 : n + esc;
}

/** Her text once the character she typed at `at` has had its say, and where her caret stands then. Null where nothing changes. */
export function dashTyped(text: string, at: number): { text: string; caret: number } | null {
  const c = text[at], cut = c === undefined ? 0 : hyphensBefore(text.slice(0, at), c);
  if (!cut) return null;
  const from = at - cut, keeps = c === '-' ? '' : c;   // (the third hyphen goes into the dash with the other two)
  return { text: `${text.slice(0, from)}—${keeps}${text.slice(at + 1)}`, caret: from + 1 + keeps.length };
}
