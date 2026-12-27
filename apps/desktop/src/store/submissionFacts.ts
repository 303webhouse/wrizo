// AS A SUBMISSION, WHAT THE WINDOW MUST KNOW BEFORE SHE ASKS FOR IT (Fable, Dec 24, wave four; EXPORT): whether this Page is offered one, whether it is a book or a story,
// and what its first page says about her. The manuscript itself is store/submission.ts, loaded only when she turns it on. Pure: no store, no React, nothing kept.
import type { TitleSheetFields } from './titlePage';

export type SubmissionFace = 'times' | 'courier';
/** What the manuscript says that her words do not: who, how to reach her, how long it is, what it is called, and whether it is a book. */
export interface Front { face: SubmissionFace; author: string; contact: readonly string[]; words: string; title: string | null; book: boolean }

export interface FactsIn {
  /** the Page the window was opened on: its structure, the type she chose, and its style guide */
  pageType?: string | null;
  menuType: string | null;
  style: string | null;
  /** the Project it is a Section of, when she made one */
  set: { kind?: string; title: string } | null;
  /** every Section that could go out, in order */
  parts: ReadonlyArray<{ id: string; name: string; words: number; plain?: boolean; titlePage?: true; sheet?: TitleSheetFields; headline?: true; listed?: string; /** false: the manuscript leaves it behind (reorg/submissionOut.ts) */ goes?: boolean }>;
  /** the Sections ticked (null: every one) */
  ids: readonly string[] | null;
}
export interface Facts {
  /** a prose Page or Project of them: not a paper, a poem, a screenplay or a Board */
  offered: boolean;
  book: boolean;
  /** her Manuscript Title Page's five fields, where the Project has one */
  sheet: TitleSheetFields | null;
  title: string | null;
  /** her words in the Sections that go, her Title Page's not counted */
  words: number;
  /** what the window must ask her, because no Title Page of hers says it */
  asks: { name: boolean; contact: boolean };
}

const CHAPTER = /^(?:chapter|prologue|epilogue)\b/i;

export function factsOf({ pageType, menuType, style, set, parts, ids }: FactsIn): Facts {
  const words = (p: FactsIn['parts'][number]) => !p.plain && !p.titlePage;
  const chosen = ids === null ? parts : parts.filter((p) => ids.includes(p.id));
  const body = chosen.filter(words);
  const sheet = parts.find((p) => p.sheet)?.sheet ?? null;
  // AP is the news style; the other three are a paper's
  const offered = pageType !== 'script' && pageType !== 'board' && menuType !== 'poem' && menuType !== 'paper' && !(style && style !== 'ap') && parts.some(words);
  // A book: her Project says so, or its Sections are chapters, or it has a Title Page over more than one Section
  const book = !!set && (set.kind === 'book' || body.some((p) => CHAPTER.test(p.name.trim())) || (parts.some((p) => p.titlePage) && body.length > 1));
  const own = set ? (set.title !== 'Untitled' ? set.title : '') : parts[0]?.name ?? '';
  const headline = body.find((p) => p.headline && p.listed)?.listed;   // her Headline goes out as the title (Fable, Dec 27, 4:05)
  return {
    offered, book, sheet, title: sheet?.title.trim() || headline || own.trim() || null, words: body.reduce((n, p) => n + (p.goes === false ? 0 : p.words), 0),   // (what goes: not the Front Matter it leaves behind)
    asks: { name: !sheet?.author.trim(), contact: !sheet?.contact.some((l) => l.trim()) },
  };
}

/** "About 4,300 words": to the nearest hundred, from 20,000 up to the nearest thousand. A piece under a hundred words says its own count. */
export function aboutWords(n: number): string {
  if (n < 100) return `${n} ${n === 1 ? 'word' : 'words'}`;
  const to = n < 20000 ? 100 : 1000;
  return `About ${(Math.round(n / to) * to).toLocaleString('en-US')} words`;
}

/** The first page's words about her: her Title Page's own where it says them, else what she typed in the window for this file alone. */
export function frontOf(f: Facts, ask: { face: SubmissionFace; name: string; contact: string; typed: string }): Front {
  const author = f.sheet?.author.trim() || ask.name.trim();
  const mine = f.sheet?.contact.filter((l) => l.trim()) ?? [];
  return {
    face: ask.face, author, contact: mine.length ? mine : [author, ask.contact.trim()].filter(Boolean),
    words: f.sheet?.words.trim() || aboutWords(f.words), title: f.title ?? (ask.typed.trim() || null), book: f.book,
  };
}
