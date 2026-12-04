// THE SCREENPLAY PAGE THAT IS OPEN, as Find and Replace needs it (SCRIPT #1). A script page holds its lines in its own state and saves them two seconds
// after the last key, so a replace asks it to save first (words typed a moment ago are replaced with the rest) and to take the new lines afterwards.

export interface OpenScript { flush: () => void; adopt: () => void; go?: (lineId: string) => void; place?: () => ScriptPlace | null; rest?: (place: ScriptPlace) => void }

const open = new Map<string, OpenScript>();

/** The page says it is open. Returns the call that says it has closed. */
export function registerOpenScript(id: string, host: OpenScript): () => void {
  open.set(id, host);
  return () => { if (open.get(id) === host) open.delete(id); };
}
export const flushOpenScript = (id: string): void => { open.get(id)?.flush(); };
export const flushOpenScripts = (): void => { open.forEach((host) => host.flush()); };
export const adoptOpenScript = (id: string): void => { open.get(id)?.adopt(); };

// SCRIPT batch 3, item 18: where she is on a screenplay, kept across the trip to a Board's full screen (../split/fullTrip.ts): her line, the caret in it, and how far the
// page is scrolled. A prose page keeps its own through its way back.
export interface ScriptPlace { line: string; offset: number; scroll: number }
export const openScriptPlace = (id: string): ScriptPlace | null => open.get(id)?.place?.() ?? null;
export const restOpenScript = (id: string, place: ScriptPlace): void => { open.get(id)?.rest?.(place); };

// SCRIPT batch 3, item 14: a jump to a scene. The open page goes there at once; a Section not yet open is told which line before it opens, and takes the note when
// it does (as reorg/partFocus.ts does for the caret). The note lives a few seconds, so a move that never reached its page leaves nothing behind.
export const goOpenScript = (id: string, lineId: string): void => { open.get(id)?.go?.(lineId); };
const JUMP_LIFE_MS = 4000;
let jump: { id: string; line: string; at: number } | null = null;
export function wantJump(id: string, lineId: string): void { jump = { id, line: lineId, at: Date.now() }; }
export function takeJump(id: string): string | null {
  if (!jump || jump.id !== id) return null;
  const line = Date.now() - jump.at < JUMP_LIFE_MS ? jump.line : null;
  jump = null;
  return line;
}
