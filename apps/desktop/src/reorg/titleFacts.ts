// WHERE HER FILE'S TITLE STANDS (Fable, Dec 27, 4:05): what the Title row, the first of Whole Document, shows for what is going out, and whether Before You Export says the Page has none.
import type { PageType } from './pageTypes';
import type { PubDoc, PubViewPart } from './publishing';
import { chosenParts, coveredTitle } from './publishingText';

/** headline: a Headline or Title Section says it; covered: a Title Page or a book's Front Matter does; doc: a made Doc's name; page: a lone Page's own name; headed: she headed her first words
 *  herself; unnamed: nothing does, and the row holds "Name This Page". */
export type TitleKind = 'headline' | 'covered' | 'doc' | 'page' | 'headed' | 'unnamed';
export function titleKind(doc: PubDoc, ids: readonly string[] | null): TitleKind {
  const chosen = chosenParts(doc.parts, ids) as PubViewPart[];
  if (chosen.some((p) => p.headline && p.md.trim()) && !chosen.some((p) => p.opens)) return 'headline';   // (a book of Pages keeps its own title)
  if (coveredTitle(chosen)) return 'covered';
  if (doc.title !== null) return 'doc';
  if (!doc.docId && chosen[0]?.name.trim() && !chosen[0].bare) return 'page';
  const first = chosen.find((p) => p.md.trim());
  return first && /^\s*(?:>< ?)?# /.test(first.src ?? first.md) ? 'headed' : 'unnamed';
}

// the kinds that are read aloud or sent as they are, and the papers, whose guide says where a title stands, are not asked
const NOT_ASKED: ReadonlySet<string> = new Set(['letter', 'poem', 'bio', 'obituary', 'eulogy', 'toast', 'speech', 'sermon', 'wedding-vows', 'monologue', 'cover-letter']);
/** "This Page Has No Title": not for a Letter, a Poem, a Script, a Bio, an Obituary, a Eulogy, a Toast, a Speech, a Sermon, Vows, or any MLA, APA or Chicago paper. */
export const askForTitle = (kind: TitleKind, what: { preset: string | null; type: PageType | string | null; guide: boolean }): boolean =>
  kind === 'unnamed' && !what.guide && !(what.preset && NOT_ASKED.has(what.preset)) && !['letter', 'poem', 'script'].includes(what.type ?? '');
