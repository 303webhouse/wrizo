// EVERY PRESET, BY ITS NAME OR BY HER EVERYDAY WORD FOR IT (TRUST, Dec 25; PRESETS-B; Fable, Dec 26, 7:54 am: "she asks for it by its everyday name"). At most four rows. Her own things and the tools
// stand above (FindOrDo.tsx). The words are each item's own search words (searchWords.ts), the ones New's search reads. Nothing is saved.
// THE RANK, lowest first; ties keep the list's own order:
//   0 the name, typed whole
//   0.5 a name people use for it that has this one answer (askedNames.ts)
//   1 a Page preset one of whose words is exactly what she typed ("book" is Novel's, "homework" Class Essay's)
//   2 a name that begins with it
//   3 a name with a word that begins with it
//   4 a Board preset or a Plan one of whose words is exactly what she typed
//   5 any preset with a word that begins with what she typed, from four letters on
// A name counts from three letters; a word typed whole from two ("cv").
import type { LibraryItem } from '../doors/doorData';
import { nameRead } from '../../store/plainQuotes';

const flat = (s: string): string => nameRead(s).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
// "make a story" looks for "story", "my resume" for "resume", "how to write a eulogy" for "eulogy": the asking words are let go before looking, and an a, an, the or my. What she typed is looked for too.
const bare = (q: string): string => q.replace(/^(how (do i|to) (write|make) |help me (write|make) |i (need|want) to (write|make) |i need |(new|add|make|start|write|writing) )?((a|an|the|my) )?/, '');
const looksOf = (word: string): string[] => { const asked = flat(word); return [asked, bare(asked)].filter((q) => q.length >= 2); };   // two letters count only as a word typed whole ("cv")
const rankOf = (x: LibraryItem, looks: readonly string[]): number => {
  const name = flat(x.name), words = (x.asks ?? x.words).map(flat), is = words.some((w) => looks.includes(w));
  if (looks.includes(name)) return 0;
  if ((x.asked ?? []).some((w) => looks.includes(flat(w)))) return 0.5;
  if (is && x.kind === 'preset') return 1;
  if (looks.some((q) => q.length >= 3 && name.startsWith(q))) return 2;
  if (looks.some((q) => q.length >= 3 && ` ${name}`.includes(` ${q}`))) return 3;
  if (is) return 4;
  return looks.some((q) => q.length >= 4 && words.some((w) => w.startsWith(q))) ? 5 : 6;
};
export function presetFinds(items: readonly LibraryItem[], word: string, most = 4): LibraryItem[] {
  const looks = looksOf(word);
  if (!looks.length) return [];
  return items.map((x) => [x, rankOf(x, looks)] as const).filter(([, r]) => r < 6).sort((a, b) => a[1] - b[1]).slice(0, most).map(([x]) => x);
}

/** Every word a tool goes by: its name, each word of its name ("script" is New Script's), and its everyday words. */
export const toolWordsOf = (tools: readonly { name: string; everyday: readonly string[] }[]): Set<string> => new Set(tools.flatMap((x) => [x.name.toLowerCase(), ...x.name.toLowerCase().split(/\s+/), ...x.everyday]));

// A KIND OF WRITING STANDS FIRST (Fable, Dec 26, 10:49 pm): when what she typed names one, above our tools and above lines of her own. It names one when it is a Page preset's name, or a name people use for it,
// typed whole; a word of the sheet's counts too, but not where a tool goes by that very word ("sources", "script").
export function kindAsked(items: readonly LibraryItem[], word: string, toolWords: ReadonlySet<string>): boolean {
  const looks = looksOf(word), top = presetFinds(items, word, 1)[0];
  if (!top) return false;
  const r = rankOf(top, looks);
  return r === 0.5 || (top.kind === 'preset' && (r === 0 || (r === 1 && !toolWords.has(flat(word)))));
}
/** Whole words, not pieces of them: "letter" is not in "lettering". Its plural counts. */
export function saidWhole(said: readonly string[], word: string): boolean {
  const q = flat(word);
  return !!q && said.some((s) => [` ${q} `, ` ${q}s `].some((w) => ` ${flat(s)} `.includes(w)));
}
