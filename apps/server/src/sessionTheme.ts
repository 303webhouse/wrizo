// TRUST Q16 (Nick's yes, Dec 12, 11:29 pm: "which themes each writer opens, and how much time they spend in a theme"; Fable, Dec 13, 1:07 am: one nullable column on sessions_log, a word from the fixed list, gone with the account; a sitting counts for the theme it ended on).
//
// BUILT INERT (Fable, Dec 13, 2:45 am). Two things keep it from collecting before its sentence is live in the privacy notice:
//   1. SESSION_THEME_KEPT is false, so sessionThemeToStore returns null for EVERY input, even a word on the list. The sync write goes through it, so the column stays null.
//   2. The app does not send a theme on a session at all yet (scripts/harness/session-theme.mjs, S4).
// Turning it on is TWO deliberate edits in one later tip, after Nick has read the sentence: this switch, and the app stamping the theme a sitting ended on.
//
// Only the five fixed words are ever kept; anything else a device sends (another word, a number, her own words) is dropped to null.
export const THEME_WORDS = ['plateau', 'machina', 'flux', 'nomad', 'volant'] as const;
export const SESSION_THEME_KEPT = false;

export function sessionThemeToStore(raw: unknown): string | null {
  if (!SESSION_THEME_KEPT) return null;
  return typeof raw === 'string' && (THEME_WORDS as readonly string[]).includes(raw) ? raw : null;
}
