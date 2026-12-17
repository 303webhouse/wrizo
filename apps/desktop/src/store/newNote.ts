// One event opens the New Note box, so every door (the rail, the top bar, Catch, Drawers) is the same door. The box itself is components/notes/NewNoteBox.tsx.
export const NEW_NOTE = 'wrizo:new-note';
export const openNewNote = (): void => { window.dispatchEvent(new CustomEvent(NEW_NOTE)); };
