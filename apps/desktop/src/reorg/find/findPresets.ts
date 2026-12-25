// EVERY PRESET BY ITS NAME (TRUST; Fable, Dec 25, 7:49 am: "Novel" makes one, through New's own list). By name only, from the start of a word, three letters or more: her own words come first in the box,
// and New's wider search words stay New's. The name typed whole stands first. Nothing is saved.
import type { LibraryItem } from '../doors/doorData';

const flat = (s: string): string => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
export function presetFinds(items: readonly LibraryItem[], word: string, most = 4): LibraryItem[] {
  const q = flat(word);
  if (q.length < 3) return [];
  const rank = (x: LibraryItem): number => { const n = flat(x.name); return n === q ? 0 : n.startsWith(q) ? 1 : ` ${n}`.includes(` ${q}`) ? 2 : 3; };
  return items.map((x) => [x, rank(x)] as const).filter(([, r]) => r < 3).sort((a, b) => a[1] - b[1]).slice(0, most).map(([x]) => x);
}
