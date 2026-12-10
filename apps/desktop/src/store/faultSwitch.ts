// A TEST-ONLY SWITCH: makes one part of the screen throw while it draws, so a check can see what a broken part leaves standing (components/Boundary.tsx).
// Only the seam window.wrizoBreak (store/persistence/seams.ts) sets it. It lives in memory: a reload clears it.
export type Part = 'page' | 'rail' | 'front' | 'back'
  | 'header' | 'desk-rail'   // the top corner and the old side rail
  | 'ctx' | 'delete' | 'destroy' | 'help' | 'logout' | 'stale' | 'purged' | 'samepage' | 'walk' | 'story' | 'room' | 'alpha' | 'kept' | 'newboard'   // pop-ups and notices
  | 'splash' | 'effects' | 'caret' | 'mark' | 'whisper' | 'arrival'   // decoration
  | 'app';   // everything else

let broken: Part | null = null;
const listeners = new Set<() => void>();

export function breakPart(part: Part | null): void {
  broken = part;
  listeners.forEach((l) => l());
}
export const brokenPart = (): Part | null => broken;
export function subscribeBroken(listener: () => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
