// One event opens the New Note box, so every door (the rail, the top bar, Catch, Drawers) is the same door. The box itself is components/notes/NewNoteBox.tsx.
export const NEW_NOTE = 'wrizo:new-note';
export const openNewNote = (): void => { window.dispatchEvent(new CustomEvent(NEW_NOTE)); };

// NEW NOTE HERE (Fable, Dec 30, on Nick's word): from a right-click on a Page or a Board, or Alt N. Her Notes tab opens on a note begun for this one, the caret in it.
// A note remembers the Page or Board it was made on, as every note does; words she had chosen start it, in quotes. Nothing new is saved.
export const NOTE_HERE = 'wrizo:note-here';
export const NOTE_KEPT = 'wrizo:note-kept';   // the line with Undo (NewNoteBox.tsx) says it was kept
let wanted: { id: string; text: string } | null = null;
export function noteHere(id: string, words = ''): void {
  wanted = { id, text: words.trim() ? `\u201c${words.trim()}\u201d\n` : '' };
  // the menu that holds the Notes tab says so by stopping the event; where there is none, the New Note box opens
  if (window.dispatchEvent(new CustomEvent(NOTE_HERE, { cancelable: true }))) { wanted = null; openNewNote(); }
}
/** The note asked for here, once: by the Notes tab of the Page or Board it is for. */
export function takeNote(ids: ReadonlySet<string>): string | null {
  if (!wanted || !ids.has(wanted.id)) return null;
  const { text } = wanted;
  wanted = null;
  return text;
}
