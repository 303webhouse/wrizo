// THE LINE SHE PRESSED ON A PERSON'S PAGE, held until its Section stands (./PhonePerson.tsx asks; Companion's read view answers). Memory only.
import { PRINTS_OTHERWISE, shown, wrapWords } from './phoneMarks';

let wanted: { section: string; words: string } | null = null;

/** Words as they will show on the page: the stretch of the sentence round her first mention, between any cite or note number. */
export function wantLine(section: string, sentence: string, [a, b]: [number, number]): void {
  let from = 0, to = sentence.length;
  for (const x of sentence.matchAll(PRINTS_OTHERWISE)) {
    const s = x.index ?? 0, e = s + x[0].length;
    if (e <= a) from = e;
    else if (s >= b) { to = s; break; }
  }
  wanted = { section, words: shown(sentence, from, to).trim() };
}

/** Light the wanted line where it stands in this Section and bring it to the middle. */
export function showWanted(section: string, root: HTMLElement): void {
  if (wanted?.section !== section || !wanted.words) return;
  const spans = wrapWords(root, wanted.words, '', 'mc-found');
  if (!spans.length) return;
  wanted = null;
  spans[0].scrollIntoView({ block: 'center' });
}
