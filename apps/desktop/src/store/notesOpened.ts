// WHEN SHE LAST OPENED NOTES (INK, Notes slice 2; Fable, Dec 17, 1:51 pm: "N new, jotted since you last opened Notes"). This device's own, like the line about the Journal's move she has closed: one key in this browser's localStorage, no
// collection, nothing on the account. Every notes door that finds no stamp makes the first one, so the first time it is read there is nothing new.
const KEY = 'wrizo-notes-opened';

export function notesOpenedAt(): string | null {
  try { return typeof localStorage === 'undefined' ? null : localStorage.getItem(KEY); } catch { return null; }
}

export function markNotesOpened(): void {
  try { localStorage.setItem(KEY, new Date().toISOString()); } catch { /* storage refused: nothing is new, nothing is lost */ }
}

/** How many of these were made after she last opened Notes; none until there is a stamp. */
export function newSince(madeAt: readonly (string | undefined)[]): number {
  const at = notesOpenedAt();
  return at ? madeAt.filter((m) => !!m && m > at).length : 0;
}
