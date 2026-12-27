// EVERY PRESET, BY ITS NAME OR BY HER EVERYDAY WORD FOR IT (TRUST, Dec 25; PRESETS-B; Fable, Dec 26, 7:54 am: "she asks for it by its everyday name"). At most four rows. Her own things and the tools
// stand above (FindOrDo.tsx). The words are each item's own search words (searchWords.ts), the ones New's search reads. Nothing is saved.
// THE RANK, lowest first; ties keep the list's own order:
//   0 the name, typed whole
//   1 a Page preset one of whose words is exactly what she typed ("book" is Novel's, "homework" Class Essay's)
//   2 a name that begins with it
//   3 a name with a word that begins with it
//   4 a Board preset or a Plan one of whose words is exactly what she typed
//   5 any preset with a word that begins with what she typed, from four letters on
// A name counts from three letters; a word typed whole from two ("cv").
import type { LibraryItem } from '../doors/doorData';
import { nameRead } from '../../store/plainQuotes';

const flat = (s: string): string => nameRead(s).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
// "make a story" looks for "story", "my resume" for "resume": a first new, add, make or start is let go before looking, and an a, an, the or my. What she typed is looked for too.
const bare = (q: string): string => q.replace(/^((new|add|make|start) )?((a|an|the|my) )?/, '');
export function presetFinds(items: readonly LibraryItem[], word: string, most = 4): LibraryItem[] {
  const asked = flat(word);
  const looks = [asked, bare(asked)].filter((q) => q.length >= 2);   // two letters count only as a word typed whole ("cv")
  if (!looks.length) return [];
  const rank = (x: LibraryItem): number => {
    const name = flat(x.name), words = (x.asks ?? x.words).map(flat), is = words.some((w) => looks.includes(w));
    if (looks.includes(name)) return 0;
    if (is && x.kind === 'preset') return 1;
    if (looks.some((q) => q.length >= 3 && name.startsWith(q))) return 2;
    if (looks.some((q) => q.length >= 3 && ` ${name}`.includes(` ${q}`))) return 3;
    if (is) return 4;
    return looks.some((q) => q.length >= 4 && words.some((w) => w.startsWith(q))) ? 5 : 6;
  };
  return items.map((x) => [x, rank(x)] as const).filter(([, r]) => r < 6).sort((a, b) => a[1] - b[1]).slice(0, most).map(([x]) => x);
}
