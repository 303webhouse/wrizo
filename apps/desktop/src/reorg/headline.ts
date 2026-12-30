// A SECTION THAT GOES OUT AS THE TITLE (Fable, Dec 27, 4:05: "A Section called Headline or Title (News Story, Feature, Blog Post and their kin have one, or will) goes out as the title: its words in the
// title's size, its own name not printed, and the Page's name not printed a second time"; 4:31: a Resume's first Section is her name, and the file then has it once, large, at the top). Read by the files
// (reorg/publishing.ts) and by the count (store/pageMeasure.ts), so that the two agree.
import type { PageType } from './pageTypes';
import { presetOfNames } from './sectionAsks';

export const goesAsTitle = (names: readonly string[], type: PageType | null, name: string): boolean => {
  const n = name.trim().toLowerCase();
  return n === 'headline' || n === 'title' || (n === 'name and contact' && presetOfNames(names, type) === 'resume');
};

// (a line that only holds a figure's place, a picture, a table, a fence or a quote is no heading)
const NOT_WORDS = /^\s*(\u0003\d+\u0004\s*$|!\[|\||```|>(?!<))/;
const lead = (lines: readonly string[]): number => lines.findIndex((l) => l.trim() && !NOT_WORDS.test(l));
const MARKED = /^\s*((?:>< ?)?)\s*(?:#{1,6} )?/;
/** Her words with their first line a heading of the top level, as the file heads it (the rest of her words as they are). */
export function asTitleText(text: string): string {
  const lines = text.split('\n'), i = lead(lines);
  if (i < 0) return text;
  lines[i] = lines[i]!.replace(MARKED, '$1# ');
  return lines.join('\n');
}
/** That line's words, unmarked: what the contents call it by. */
export function titleLine(text: string): string {
  const lines = text.split('\n'), i = lead(lines);
  return i < 0 ? '' : lines[i]!.replace(MARKED, '').replace(/\[\^[\w-]+\]|[*_~`]+/g, '').trim();
}
