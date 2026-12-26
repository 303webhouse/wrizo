import type { Box } from '../types';
import { liveBoxes } from './boxTombstones';
import { kindsOn } from './cardKinds';
import { firstPlainLine } from './entryText';

// WHO COULD SPEAK NEXT (Fable, Dec 26, 9:21 am: "A name's first time is typed whole, though Characters has it"). Where she types who speaks, the list offers the names already spoken in this script (store/scriptAutocomplete.ts), and after them the ones here:
// those on the script's own Characters page, then the people Cards of her Project's World, each once. It offers, and fills in nothing. A person's "Also called" is not offered. This file is the rules, with no store; store/scriptWhoStore.ts reads hers.

/** The Section that lists who is in it, by the name it has: the presets' "Characters", and what a playwright calls the same page. */
export const CAST_PAGE = /^(the )?(characters|cast|cast of characters|dramatis personae)$/i;
/** small words inside a name, which stand in small letters ("Joan of Arc", "Ludwig van Beethoven") */
const SMALL = new Set(['of', 'the', 'de', 'da', 'di', 'du', 'del', 'der', 'den', 'des', 'von', 'van', 'la', 'le', 'el', 'al', 'y', 'bin', 'ibn']);
const TITLES = /\b(Dr|Mr|Mrs|Ms|Mx|St|Jr|Sr|Prof|Rev|Capt|Sgt|Lt|Col|Gen)\./gi;

/** The names a Characters page begins its lines with: "MAREN, forty. She keeps the wall." is Maren. A line that begins with no name says nothing. */
export function namesOnPage(text: string): string[] {
  const out: string[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/[*_~`]+/g, '').replace(/^\s*(?:[#>•·–—-]+|\d+[.)])\s*/, '').replace(TITLES, '$1․').trim();
    const cut = /\s*(?:[,:;.(\t]|\s[-–—]+\s|[–—])/.exec(line), head = (cut ? line.slice(0, cut.index) : line).replace(/․/g, '.').trim(), words = head.split(/\s+/);
    if (head.length < 2 || head.length > 40 || words.length > (cut ? 5 : 3)) continue;
    if (!/^[\p{Lu}\d]/u.test(head) || !/\p{L}/u.test(head) || !words.every((w) => /^[\p{Lu}\d"“'‘]/u.test(w) || SMALL.has(w))) continue;
    out.push(head);
  }
  return out;
}

const plain = (s: string): string => s.replace(/\s+/g, ' ').trim().toLowerCase();
/** The people on these Boards, by the names their Cards have, in the order given. */
export function peopleOn(boards: readonly { boxes?: readonly Box[] | null }[]): string[] {
  return boards.flatMap((b) => {
    const boxes = liveBoxes(b.boxes), person = new Set(['person', ...kindsOn(boxes).filter((k) => plain(k.name) === 'person').map((k) => k.id)]);
    return boxes.filter((c) => c.kind === 'text' && !!c.cardKind && person.has(c.cardKind)).map((c) => firstPlainLine(c.text ?? '')).filter((n): n is string => !!n);
  });
}
