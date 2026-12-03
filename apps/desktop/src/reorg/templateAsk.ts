// WHICH EMPTY SECTIONS HAVE HAD THEIR TEMPLATE BUTTONS PUT AWAY, FOR THIS VISIT (PRESETS-B; Fable, Dec 2, item 13: "a dismissal lasts the visit"). In memory only: NOTHING IS SAVED, and a reload shows the buttons
// again on a Section that is still empty. "Show Templates" in a Section's row menu (reorg/PartsList.tsx) asks for them back; the page that draws the Section listens (pages/PageEditor.tsx).

const putAway = new Set<string>();
const listeners = new Set<() => void>();
let version = 0;
let asked: string | null = null;
const emit = () => { version += 1; for (const l of listeners) l(); };

export const templatesPutAway = (partId: string): boolean => putAway.has(partId);
export function putTemplatesAway(partId: string): void { if (!putAway.has(partId)) { putAway.add(partId); emit(); } }
/** Her ask for them back: they show again on that Section, and its page brings itself to Draft. */
export function askTemplates(partId: string): void { putAway.delete(partId); asked = partId; emit(); }
/** The page takes the ask once. */
export function takeAsk(partId: string): boolean { if (asked !== partId) return false; asked = null; return true; }
export const subscribeTemplates = (l: () => void): (() => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const templatesVersion = (): number => version;
