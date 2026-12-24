import { noAiOn } from './noAi';
import { getTutorDisclosureSeen } from './tutorDisclosure';

// THE ROAD OF FROM MY NOTES (the seam between PRESETS-B's window and TRUST's road; Fable, Dec 24, preset-from-notes-brief-dec24.md part 3). The window asks only through this, at her press, after "I Agree",
// and never with No AI on. What goes is the words of her notes box and nothing else; what comes back is rows whose every word the server has found in those notes or on its small fixed list
// (server notesPresetDrops.ts). The door stays out of the picker until Nick's yes, and the server's own door is shut until then (NOTES_PRESET_ON).

export interface NotesRowIn { name: string; level: 1 | 2 | 3; question?: string }
export type NotesAnswer = { ok: true; rows: NotesRowIn[] } | { ok: false; why: 'offline' | 'limit' | 'off' | 'error' | 'signedout' };

export async function presetFromNotes(notes: string): Promise<NotesAnswer> {
  // held here as well as in the window, so that nothing is ever sent without both
  if (noAiOn() || !getTutorDisclosureSeen()) return { ok: false, why: 'off' };
  try {
    const res = await fetch('/api/tutor/notes-preset', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify({ notes }) });
    if (res.status === 401) return { ok: false, why: 'signedout' };
    if (res.status === 429) return { ok: false, why: 'limit' };
    if (!res.ok) return { ok: false, why: 'error' };
    const data = (await res.json()) as { configured?: boolean; rows?: unknown };
    if (data.configured === false) return { ok: false, why: 'off' };
    const rows = Array.isArray(data.rows) ? data.rows.flatMap((r) => (r && typeof r === 'object' && typeof (r as NotesRowIn).name === 'string' ? [r as NotesRowIn] : [])) : [];
    return { ok: true, rows };
  } catch {
    return { ok: false, why: 'offline' };
  }
}
