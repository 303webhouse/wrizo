// THE ROAD OF "FROM MY NOTES" (the seam between PRESETS-B's window and TRUST's road; Fable, Dec 24, preset-from-notes-brief-dec24.md parts 2 and 3). The window asks it with her notes and nothing else. TRUST's road
// is not built yet: `notesRoad()` returns nothing, and no door is drawn until it returns something (no dead button, no switch), as the Continuity Check's was. The harness sets a stand-in on the window.

/** what her notes box takes, and what the road will take */
export const NOTES_MAX = 40000;

/** A proposed row: its name in her own words (the guard's to check), its level 1 to 3, and at most one question. */
export interface NoteRow { name: string; level: number; ask?: string }
export type NotesAnswer = { kind: 'rows'; rows: NoteRow[] } | { kind: 'signedOut' } | { kind: 'busy' } | { kind: 'off' } | { kind: 'fail' };
export interface NotesRoad { ask(notes: string): Promise<NotesAnswer> }

export const notesRoad = (): NotesRoad | null => (globalThis as { wrizoNotesRoad?: NotesRoad }).wrizoNotesRoad ?? null;
