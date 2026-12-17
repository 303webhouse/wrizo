// WHOSE ARE THE WORDS ON THIS DEVICE (TRUST, piece D; Nick's yes, Dec 5, 5:56 pm; Fable, Dec 5, 6:36 pm): the decisions only, no storage (checked alone: scripts/harness/device-claim-unit.mjs).
// Two rules. Nothing written signed out enters an account without a yes. An account's words never go to, or show for, another account.

/** How she came to be signed in: the sign-in face, the create-account face, the intake's own account step, or a start that found a live session. */
export type Road = 'signin' | 'register' | 'intake' | 'boot';

export interface ClaimFacts {
  /** whose account this device last held, or null when it has no note */
  owner: string | null;
  user: string;
  road: Road;
  /** this device has synced an account before (a last-sync time), whether or not it noted which */
  syncedBefore: boolean;
  /** something unsent here is writing of hers (isWriting) */
  writing: boolean;
  /** none of that writing was on the device when this page loaded: it was all written on this page */
  writingAllFromThisPage: boolean;
}

/** move: false = what is here stays as it is. move: true = it is set aside first, for `owner`, or (null) for the one question. */
export type Claim = { move: false } | { move: true; owner: string | null };

export function decideClaim({ owner, user, road, syncedBefore, writing, writingAllFromThisPage }: ClaimFacts): Claim {
  if (owner === user) return { move: false };
  if (owner) return { move: true, owner };
  // no note, and a live session at start: a device from before the note, signed in to this account all along
  if (road === 'boot') return { move: false };
  // no note, yet an account's copies are here: whose is not known
  if (syncedBefore) return { move: true, owner: null };
  if (!writing) return { move: false };
  // the one exception: Create Account on the page that wrote it (not reloaded, so nobody else has come to it)
  if (road === 'register' && writingAllFromThisPage) return { move: false };
  return { move: true, owner: null };
}

/** Test seams open only in dev and on this machine (the same rule as the writing goal's seam), never on the live site. */
export const seamOpenFor = (dev: boolean, hostname: string): boolean => dev || hostname === '127.0.0.1' || hostname === 'localhost' || hostname === '::1';

/** The intake's kept words enter an account unasked only on the intake's own account step, on the page that took her first word. */
export const intakeGoesStraightIn = (road: Road, firstWordOnThisPage: boolean): boolean => road === 'intake' && firstWordOnThisPage;

interface MaybeWriting { text?: unknown; title?: unknown; name?: unknown; strokes?: unknown; boxes?: unknown; deletedAt?: unknown; purgedAt?: unknown; systemKind?: unknown }
const said = (v: unknown): boolean => typeof v === 'string' && v.trim().length > 0;
const some = (v: unknown): boolean => Array.isArray(v) && v.length > 0;
// a Card she deleted (a tombstone or purge marker, which stay in the list) or a connection (which hangs off Cards) is not writing
const someLive = (v: unknown): boolean => Array.isArray(v) && v.some((b) => !!b && typeof b === 'object' && !(b as { deletedAt?: unknown }).deletedAt && !(b as { purgedAt?: unknown }).purgedAt && (b as { kind?: unknown }).kind !== 'connection');

/** Writing she would call hers: a Page or Board with words, ink or Cards, a draft with words, a named Project or Drawer. Not what is deleted, blank, or built by the app. */
export function isWriting(collection: string, record: MaybeWriting): boolean {
  if (record.deletedAt || record.purgedAt) return false;
  // her notes are Cards on a system Board: it is writing once it holds one
  if (record.systemKind === 'notes') return someLive(Array.isArray(record.boxes) ? record.boxes.filter((b) => (b as { kind?: unknown } | null)?.kind === 'text') : null);
  if (record.systemKind) return false;
  if (collection === 'journalEntries') return said(record.text) || some(record.strokes) || someLive(record.boxes);
  if (collection === 'drafts') return said(record.text);
  if (collection === 'projects') return said(record.title);
  if (collection === 'drawers') return said(record.name);
  return false;
}
