// THE OPEN PAGE'S WAY TO PUT A CITE WHERE HER CARET IS (TRUST, Cite step 6). The Sources tab is drawn apart from the page it cites into: the page sets this while it is open, the tab calls it.
let insert: ((cardId: string) => void) | null = null;
export const setCiteInsert = (f: ((cardId: string) => void) | null): void => { insert = f; };
export const citeHere = (cardId: string): void => { insert?.(cardId); };
