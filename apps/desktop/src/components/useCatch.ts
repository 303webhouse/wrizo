import { openNewNote } from '../store/newNote';

// Catch: one shared capture gesture behind its doors. Since Notes replaced the Journal it opens the New Note box over wherever she is; nothing is made until she keeps it [useCatch §1]
export function useCatch(): () => void {
  return openNewNote;
}
