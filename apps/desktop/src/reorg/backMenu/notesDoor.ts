import { presetFromNotes, type NotesAnswer } from '../../store/notesRoad';

// THE DOOR TO "FROM MY NOTES" (PRESETS-B; Fable, Dec 24: preset-from-notes-brief-dec24.md). The window asks only through TRUST's road (store/notesRoad.ts).

/** what her notes box takes: the road's own cap (server notesPresetDrops.ts NOTES_MAX) */
export const NOTES_MAX = 40000;

/** On since Nick's yes of Dec 24 on the notice's two sentences; turned on in the same change as the server's NOTES_PRESET_ON. The notice shows its From My Notes paragraph only while this is true. */
export const NOTES_DOOR_ON = true;

export interface NotesDoor { ask(notes: string): Promise<NotesAnswer> }

/** The road the window asks, or none (and then no door is drawn). A harness may set a stand-in on the window: it answers instead of the road, so nothing is sent. */
export const notesDoor = (): NotesDoor | null => (globalThis as { wrizoNotesRoad?: NotesDoor }).wrizoNotesRoad ?? (NOTES_DOOR_ON ? { ask: presetFromNotes } : null);
