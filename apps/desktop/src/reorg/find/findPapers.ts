// A STYLE SHE NAMES (PRESETS-B; Fable, Dec 26, 7:54 am: brief "she asks for it by its everyday name", 4 and 5). Typed by its name, a paper's style offers one New row, a paper already in that style
// (New's own road makes the preset, then the Style Guide's own road sets the style), and says which style of a Page's Style Guide to light. Nothing is saved until she presses.
import type { DocStyle } from '../docKinds';

export type PaperStyle = 'mla' | 'apa' | 'chicago';
/** The paper each style makes. */
export const PAPER_IN: Readonly<Record<PaperStyle, string>> = { mla: 'class-essay', apa: 'academic-research', chicago: 'academic-research' };

const plain = (s: string): string => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
/** "mla", "apa format", "new mla essay": the style whose paper she asked for, else null. */
export function paperAsked(word: string): PaperStyle | null {
  const m = /^(?:(?:new|add|make|start) )?(?:(?:a|an|the|my) )?(mla|apa|chicago)(?: (?:paper|essay|format|style))?$/.exec(plain(word));
  return (m?.[1] as PaperStyle | undefined) ?? null;
}
/** The style she named, to light it in her Page's Style Guide; null where she named none ("style guide": hers is lit). */
export function guideAsked(word: string): DocStyle | null {
  const w = plain(word);
  return /\bmla\b/.test(w) ? 'mla' : /\bapa\b/.test(w) ? 'apa' : /\b(chicago|turabian)\b/.test(w) ? 'chicago' : /\bap\b/.test(w) ? 'ap' : null;
}
