// IMPORT A DRAFT OPENS A FILE (EXPORT; Fable's import-file-brief-dec24.md). What a reader makes of a file, before anything is made of it: store/importFile/plan.ts reads this and nothing else. No DOM, no store.
import type { NumberKind } from '../markRuns';

export interface Style { b?: true; i?: true; u?: true; s?: true; sup?: true; sub?: true }
/** A stretch of words in one look. `t` may hold '\n' (a soft break) and '\t'. `note`: a footnote's or an endnote's mark stands here (its key in `notes`), and `t` is ''. */
export interface Run extends Style { t: string; note?: string }
export type Bullet = 'bullet' | 'bullet-circle' | 'bullet-square' | 'bullet-dash' | 'bullet-arrow' | 'bullet-tick';
/** A line of a list. `list` names the list it belongs to (two lists that touch stay two). */
/** `indented`: how many half inches the paragraph stands further in than its list level says (the app's own Word writer gives a bullet its depth this way). */
export interface ListItem { level: number; list: string; bullet?: Bullet; num?: { kind: NumberKind; n: number }; indented?: number }
export interface Para {
  kind: 'p';
  runs: Run[];
  heading?: number;
  role?: 'title' | 'subtitle' | 'caption';
  align?: 'center' | 'right';
  quote?: true;
  block?: number;
  item?: ListItem;
  /** a page break stands before it */
  breakBefore?: true;
  /** empty paragraphs stood before it: her blank lines, one scene's room or a chapter pushed to a new page by Enter */
  room?: number;
  mark?: SectionMark;
  figure?: FigureMark;
}
/** In a file Wrizo wrote: this block is the first of a figure — `above` caption paragraphs, the table or picture, then `below`. */
export interface FigureMark { above: number; below: number }
/** The app's own marks in a Word file it wrote (store/proseDocx.ts): its title, a Section's name, an unnamed Section's first words. */
export interface SectionMark { /** `line`: her next line of the same paragraph; `again`: a paper's title said over its text once more; `notes`: the head of its endnotes' page; `scene`: a break between scenes; `between`: the file's own break between two Sections, dropped on the way back (store/proseDoc.ts) */ at: 'title' | 'name' | 'start' | 'keep' | 'line' | 'again' | 'notes' | 'scene' | 'between'; level: number; /** a Title Page */ cover?: true; /** a name, or over a Title Page the file's title, that was not printed */ said?: string; saidTitle?: string }
export interface Table { kind: 'table'; rows: Run[][][]; breakBefore?: true; mark?: SectionMark; figure?: FigureMark; caption?: Run[]; note?: Run[] }
/** `data` null: the picture is at an address or could not be had; nothing is asked for. */
export interface Picture { kind: 'picture'; data: Uint8Array | null; type: string; w: number; h: number; alt: string; breakBefore?: true; mark?: SectionMark; figure?: FigureMark; caption?: Run[]; note?: Run[] }
export type Block = Para | Table | Picture;
export interface Note { kind: 'footnote' | 'endnote'; runs: Run[] }
/** What stays behind, each counted from the file itself. */
export interface Behind {
  comments: number; textBoxes: number; headers: number; footers: number; fonts: boolean; contents: number; hiddenText: number;
  linkedPictures: number; pictures: number; charts: number; objects: number; equations: number; frontMatter: boolean;
  /** an e-book's cover: named as what it is (Fable, Dec 27, 12:34 am), not counted among her pictures */
  cover?: boolean;
}
export const nothingBehind = (): Behind => ({ comments: 0, textBoxes: 0, headers: 0, footers: 0, fonts: false, contents: 0, hiddenText: 0, linkedPictures: 0, pictures: 0, charts: 0, objects: 0, equations: 0, frontMatter: false });
export interface ReadFile { blocks: Block[]; notes: Map<string, Note>; behind: Behind; tracked: boolean; /** chapters may stand as lines of their own (plain text has no page breaks) */ chaptersAlone?: boolean; /** the book's own name, where the file keeps one */ title?: string }

export type RefusalKey = 'importNotWord' | 'importNotWhole' | 'importLocked' | 'importOldWord' | 'importNoWords' | 'importTooBig' | 'importUnread' | 'importUnknownKind' | 'importScrivNot' | 'importScrivBroken' | 'importScrivOld' | 'importScrivAlone' | 'importNotScript';
/** A file that will not be imported, and the one line that says why. */
export class Refusal extends Error { constructor(public why: RefusalKey) { super(why); } }
