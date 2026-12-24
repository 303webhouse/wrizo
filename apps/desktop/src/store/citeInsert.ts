// THE OPEN PAGE'S WAY TO PUT A CITE WHERE HER CARET IS (TRUST, Cite step 6). The Sources tab is drawn apart from the page it cites into: the page sets this while it is open, the tab calls it.
let insert: ((cardId: string) => void) | null = null;
let onNote: () => boolean = () => false;
export const setCiteInsert = (f: ((cardId: string) => void) | null, noteLine: () => boolean = () => false): void => { insert = f; onNote = noteLine; };
export const citeHere = (cardId: string): void => { insert?.(cardId); };
/** Whether her caret, as the page last saw it, is on a note's own line, where a cite cannot stand. */
export const citeOnNoteLine = (): boolean => onNote();
