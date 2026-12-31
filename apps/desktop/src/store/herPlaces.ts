// WHERE SHE WAS ON EACH PAGE, WHILE THE APP IS OPEN (Fable, Dec 25). The way back (store/wayBack.ts) keeps one place, the last she left, so a look at another Section or at a Board and back threw her to the last line of a long chapter.
// Each Page's own is kept here, in memory: it is saved nowhere, and is gone when the app shuts. An arrow to the next Section, or the line at a Section's foot, still opens it at its start: she is reading on (reorg/PartMoves.tsx forgets the place first).

/** Her words then, what she had chosen (or her caret), the row her eye was on and where it stood on the screen; `own`: it is the row her caret was in; `edge`: where the page's own top edge stood; `first`: the page stood at its top. */
export interface HerPlace { text: string; at: { start: number; end: number } | null; row: number; y: number; own: boolean; edge: number; first: boolean }
/** A screenplay's: her line, the caret in it, how far the page was scrolled (reorg/search/openScript.ts). */
export interface HerLine { line: string; offset: number; scroll: number }

const pages = new Map<string, HerPlace>();
const scripts = new Map<string, HerLine>();

export const keepPlace = (id: string, place: HerPlace | null): void => { if (place) pages.set(id, place); else pages.delete(id); };
export const placeOn = (id: string): HerPlace | null => pages.get(id) ?? null;
export const keepLine = (id: string, line: HerLine | null): void => { if (line) scripts.set(id, line); else scripts.delete(id); };
export const lineOn = (id: string): HerLine | null => scripts.get(id) ?? null;
export const forgetPlace = (id: string): void => { pages.delete(id); scripts.delete(id); };
