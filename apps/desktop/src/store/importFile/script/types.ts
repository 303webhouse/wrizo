// IMPORT A DRAFT OPENS A SCREENPLAY (EXPORT; Fable's next-wave-5-brief-dec24.md). What a reader makes of a script file, before anything is made of it: plan.ts beside this reads this and nothing else.
// The eight kinds of line are SCRIPT's own (types/script.ts); no kind is added here. Pure: no DOM, no store.
import type { ScriptElType } from '../../../types';
import type { TitleSheetFields } from '../../titlePage';

export type ScriptFormat = 'fountain' | 'fdx' | 'highland' | 'fadein';
export interface ScriptLine { t: ScriptElType; text: string }
/** An act, where the file has acts (Fountain's `#`, Final Draft's New Act), else the whole script. */
export interface ScriptSection { name: string | null; lines: ScriptLine[] }
/** What stays behind, each counted from the file itself. */
export interface ScriptBehind {
  notes: number; revisions: number; tags: number; lockedPages: number; pictures: number; sceneNumbers: number; emphasis: number;
  lyrics: number; synopses: number; setAside: number; headings: number; pageBreaks: number; centred: number; omitted: number;
}
export const nothingLeft = (): ScriptBehind => ({ notes: 0, revisions: 0, tags: 0, lockedPages: 0, pictures: 0, sceneNumbers: 0, emphasis: 0, lyrics: 0, synopses: 0, setAside: 0, headings: 0, pageBreaks: 0, centred: 0, omitted: 0 });
/** `dual`: how many times two people speak at once; their speeches come one after the other. */
export interface ScriptRead { sections: ScriptSection[]; title: TitleSheetFields | null; behind: ScriptBehind; dual: number }
/** A line, or where an act or a lower heading begins: every reader lists these in order and `sectionsOf` parts them. */
export type ScriptItem = ScriptLine | { depth: number; name: string };
