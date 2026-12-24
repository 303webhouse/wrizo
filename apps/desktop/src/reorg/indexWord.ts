// HER INDEX, FOR THE WORD FILE (EXPORT; Fable, Dec 24). SCRIPT's Index is read as it is (reorg/indexActs.ts): which places get a mark, and what each mark says. Her words are only read; nothing is kept.
import { indexLines } from '../store/bookIndex';
import { deskTerm } from '../store/deskLexicon';
import { inFormat, putMarks, xeEntry, xeSee, type WordIndexPlan, type XeMark } from '../store/wordIndex';
import { entryMentions, indexCards, indexOf, indexedSections } from './indexActs';

/** Her entries in order, and for one of them the mentions Word is to number: in the Sections going out (`ids` null: every one), not dropped, not inside her formatting. */
function reading(docId: string, ids: readonly string[] | null) {
  const index = indexOf(docId), lines = indexLines(index);
  const sections = lines.length ? indexedSections(docId).filter((s) => !ids || ids.includes(s.id)) : [], cards = lines.length ? indexCards(docId) : [];
  const formats = new Map<string, (at: number) => boolean>();
  const hidden = (id: string, at: number): boolean => {
    let inside = formats.get(id);
    if (!inside) formats.set(id, (inside = inFormat(sections.find((s) => s.id === id)?.text ?? '')));
    return inside(at);
  };
  const counted = (entry: string) => {
    const { all, dropped } = entryMentions(index.entries[entry], sections, cards);
    return all.filter((m) => !dropped.has(m.key) && !hidden(m.section, m.start));
  };
  return { index, lines, counted };
}

/** Is there anything for Word to number? The Export window asks this as it draws, so it stops at the first mention. */
export function wordWillNumber(docId: string, ids: readonly string[] | null): boolean {
  const { lines, counted } = reading(docId, ids);
  return lines.some((line) => !!xeEntry(line.term) && counted(line.id).length > 0);
}

/** Word's marks for the Sections going out, and the writing of them into a copy of a Section's words. Null: nothing her Index counts goes out, so there is nothing for Word to number. */
export function wordIndexFor(docId: string, ids: readonly string[] | null): { plan: WordIndexPlan; mark: (id: string, text: string) => string } | null {
  const { index, lines, counted } = reading(docId, ids);
  const xes: XeMark[] = [], loose: XeMark[] = [];
  const puts = new Map<string, Array<{ at: number; n: number }>>();
  let main = '';
  lines.forEach((line, i) => {
    const e = index.entries[line.id];
    if (line.depth === 0) main = line.term;
    const name: XeMark = line.depth ? { main: xeEntry(main), sub: xeEntry(line.term) } : { main: xeEntry(line.term) };
    if (!(line.depth ? name.sub : name.main)) return;
    const mine = counted(line.id);
    for (const m of mine) {
      const list = puts.get(m.section) ?? [];
      list.push({ at: m.end, n: xes.push(name) - 1 });
      puts.set(m.section, list);
    }
    const see = (e.see ?? []).filter((id) => index.entries[id] && !index.entries[id].gone).map((id) => xeSee(index.entries[id].term));
    if (see.length) loose.push({ ...name, see: { lead: deskTerm(mine.length ? 'idxPrintSeeAlso' : 'idxPrintSee'), to: see.join('; ') } });
    else if (!mine.length && !(line.depth === 0 && lines[i + 1]?.depth === 1)) loose.push({ ...name, none: true });
  });
  return xes.length ? { plan: { xes, loose }, mark: (id, text) => putMarks(text, puts.get(id) ?? []) } : null;
}
