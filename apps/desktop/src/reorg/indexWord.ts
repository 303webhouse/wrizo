// HER INDEX, FOR THE WORD FILE (EXPORT; Fable, Dec 24). SCRIPT's Index is read as it is (reorg/indexActs.ts): which places get a mark, and what each mark says. Her words are only read; nothing is kept.
import { indexLines } from '../store/bookIndex';
import { deskTerm } from '../store/deskLexicon';
import { inFormat, putMarks, xeEntry, xeSee, type WordIndexPlan, type XeMark } from '../store/wordIndex';
import { entryMentions, indexCards, indexOf, indexedSections } from './indexActs';

/** Word's marks for the Sections going out (`ids` null: every one), and the writing of them into a copy of a Section's words. Null: nothing her Index counts goes out, so there is nothing for Word to number. */
export function wordIndexFor(docId: string, ids: readonly string[] | null): { plan: WordIndexPlan; mark: (id: string, text: string) => string } | null {
  const index = indexOf(docId), lines = indexLines(index);
  if (!lines.length) return null;
  const sections = indexedSections(docId).filter((s) => !ids || ids.includes(s.id)), cards = indexCards(docId);
  const hidden = new Map(sections.map((s) => [s.id, inFormat(s.text)]));
  const marks: XeMark[] = [], loose: XeMark[] = [];
  const puts = new Map<string, Array<{ at: number; n: number }>>();
  let main = '';
  lines.forEach((line, i) => {
    const e = index.entries[line.id];
    if (line.depth === 0) main = line.term;
    const name: XeMark = line.depth ? { main: xeEntry(main), sub: xeEntry(line.term) } : { main: xeEntry(line.term) };
    if (!(line.depth ? name.sub : name.main)) return;
    const { all, dropped } = entryMentions(e, sections, cards);
    const counted = all.filter((m) => !dropped.has(m.key) && !hidden.get(m.section)?.(m.start));
    for (const m of counted) {
      const list = puts.get(m.section) ?? [];
      list.push({ at: m.end, n: marks.push(name) - 1 });
      puts.set(m.section, list);
    }
    const see = (e.see ?? []).filter((id) => index.entries[id] && !index.entries[id].gone).map((id) => xeSee(index.entries[id].term));
    if (see.length) loose.push({ ...name, see: { lead: deskTerm(counted.length ? 'idxPrintSeeAlso' : 'idxPrintSee'), to: see.join('; ') } });
    else if (!counted.length && !(line.depth === 0 && lines[i + 1]?.depth === 1)) loose.push({ ...name, none: true });
  });
  return marks.length ? { plan: { marks, loose }, mark: (id, text) => putMarks(text, puts.get(id) ?? []) } : null;
}
