import { useEffect, useState } from 'react';
import { FILE_IT_ON } from './fileItDoor';
import { QUESTIONS_ON } from './questionsDoor';

// TU1 S5 → TU2 S3 — the Tutor's one-time disclosure, now VERSIONED. TU1's
// flag was a bare '1'/'0' boolean, fine when the disclosure's wording never
// changed; TU2 S2 makes a delta of the writer's own recent page text travel
// alongside their question, so the disclosure's TEXT changed (S3's ratified
// v2 string, in deskLexicon's `tutorDisclosureBodyV2`) and the flag now has
// to say WHICH version a device has acknowledged, not just whether it has
// ever clicked through one. Still a plain client-local localStorage flag,
// never schema — the same store/firstRun.ts shape (HB1 F3's own precedent)
// this file already followed pre-versioning; only what's stored under it
// changed shape, from a boolean to a version number.
//
// Mechanism: store the highest disclosure version this device has
// acknowledged, as a plain integer. "Needs showing" is always the single
// comparison `seenVersion < CURRENT_DISCLOSURE_VERSION` — the SAME
// comparison covers a brand-new device (seenVersion 0, sees v2 once, done)
// and a future v2→v3 bump (seenVersion 2, sees v3 once, done): no
// version-specific branch anywhere past the one-time legacy migration read
// in `load()` below. A stored SET of every version ever individually seen
// would also satisfy the brief but buys nothing here — the panel only ever
// renders CURRENT_DISCLOSURE_VERSION's own copy, never an older version's,
// so there is no reason to remember which specific earlier versions a
// device happened to pass through on the way to the current one.
const KEY = 'wrizo-tutor-disclosure-seen-version';

// TU1 S5's own pre-versioning key, kept read-only here for exactly one
// purpose: migrating a device that acknowledged v1 before this version
// concept existed. Such a device has this set to '1' and nothing under
// `KEY` yet — `load()` below reads that as seenVersion 1, which is <
// CURRENT_DISCLOSURE_VERSION (2), so v2 still shows exactly once on next
// open. That is the brief's own "the v1 flag does not suppress v2"
// requirement, satisfied by the ordinary comparison rather than a bespoke
// v1-specific check. A brand-new device has NEITHER key set and reads as
// seenVersion 0 — it only ever sees v2, never a v1-then-v2 double prompt.
// Never written to by this file going forward; new acknowledgments write
// only `KEY`.
const LEGACY_BOOLEAN_KEY = 'wrizo-tutor-disclosure-seen';

// bump this, and add a new body id, the day the disclosure's wording changes: a device with a lower seenVersion sees it once more, with no other change [tutorDisclosure §1]
// 5 (Dec 4; DeepSeek's terms 3.3): the words are `tutorAgreeLine`, shown before her first send with "I Agree" (components/TutorAgree.tsx), and nothing is sent below this version. When the maker changes, that line
// changes with the privacy notice and this number goes up, so she is asked again.
// 6 (Dec 24; From My Notes and File It, Nick's yes): whoever agreed before is asked again before either of those two buttons works. The older doors send what they sent under 5, so they do not ask again.
// 7 with File It's door (Fable, Dec 24, 2:22 pm: the words she agrees to must be the words she has seen, and they name File It for the first time): the number moves by itself in the change that turns it on.
// 8 with the three that only ask (Dec 24; Who's Missing?, What Will a Reader Ask?, Interview): the same rule, by their door.
export const CURRENT_DISCLOSURE_VERSION: number = QUESTIONS_ON ? 8 : FILE_IT_ON ? 7 : 6;
const OLDER_DOORS_VERSION = 5;

function load(): number {
  try {
    if (typeof localStorage === 'undefined') return 0;
    const stored = localStorage.getItem(KEY);
    if (stored !== null) {
      const n = parseInt(stored, 10);
      return Number.isFinite(n) ? n : 0;
    }
    return localStorage.getItem(LEGACY_BOOLEAN_KEY) === '1' ? 1 : 0; // migration read, see header comment
  } catch {
    return 0;
  }
}

let current: number = load();
const subs = new Set<(v: number) => void>();

// Function names kept identical to TU1's own (getTutorDisclosureSeen /
// setTutorDisclosureSeen / useTutorDisclosureSeen) so Tutor.tsx's call
// sites need no rename — only this module's internal representation
// changed, from a boolean to a version number the boolean API is derived
// from.
export function getTutorDisclosureSeen(): boolean {
  return current >= OLDER_DOORS_VERSION;
}
/** From My Notes and File It: agreed to the words as they are now */
export function getNewDoorsAgreed(): boolean {
  return current >= CURRENT_DISCLOSURE_VERSION;
}

export function setTutorDisclosureSeen(next: boolean): void {
  // `next` is always `true` from the one real call site (Tutor.tsx's
  // acknowledgeDisclosure) — acknowledging means "seen the CURRENT
  // version." `false` is accepted for API symmetry with TU1's own
  // signature and resets the device below the current version, i.e.
  // exactly the un-acknowledged state.
  current = next ? CURRENT_DISCLOSURE_VERSION : 0;
  try { localStorage.setItem(KEY, String(current)); } catch { /* ignore */ }
  subs.forEach(fn => fn(current));
}

function useAgreedTo(version: number): boolean {
  const [value, setValue] = useState(current >= version);
  useEffect(() => {
    const fn = (v: number) => setValue(v >= version);
    subs.add(fn);
    setValue(current >= version);
    return () => { subs.delete(fn); };
  }, [version]);
  return value;
}
export const useTutorDisclosureSeen = (): boolean => useAgreedTo(OLDER_DOORS_VERSION);
export const useNewDoorsAgreed = (): boolean => useAgreedTo(CURRENT_DISCLOSURE_VERSION);
