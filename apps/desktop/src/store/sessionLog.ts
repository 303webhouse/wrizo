import { generateId, saveSession, flushNow } from './persistence';
import type { SessionLog } from '../types';

// F5 — TTFK instrumentation. Extends the existing SessionLog machinery onto the
// real writing paths (PageEditor, authored journal pages) so time-to-first-
// keystroke becomes a number in Railway SQL. Measurement only: no UI, no streaks.
//
// A SITTING IS WHAT SHE WROTE, NOT WHAT STOOD OPEN (Fable, Dec 30). The notice says "when you wrote, for how long, how many words", and the row said something else: `words` was the whole Page's count each time she left it (a chapter opened ten times
// counted ten times), `durationSec` how long the Page had been open, a night with the window left open and all, and a window closed on a Page left no row, for nothing runs when a window closes. Now:
//   words        the words she added in this sitting: the count now, less the count when it began, less what she pasted in; never below nothing, never more than the keys she pressed (and the words she spoke)
//   durationSec  her time at the keys: from one key to the next, two minutes at the most
//   a sitting    ends after half an hour without a key; the next key begins another, with its own row
//   the row      is written when the window is put away or closed and when she leaves the Page, under one id, so writing on after it brings the same row up to date
// The fields are the ones there were. What was written before RECORD_TRUE_SINCE is not to be summed (profile/record.ts, the owner's totals).
export const RECORD_TRUE_SINCE = '2026-12-31T00:00:00.000Z';

export type SessionSurface = NonNullable<SessionLog['surface']>;

const STALL_MS = 10_000;
export const SITTING_GAP_MS = 30 * 60_000;
const BETWEEN_KEYS_MS = 2 * 60_000;

// Desk→ink funnel (Slice 2): the Desk stamps this on mount; the NEXT session that
// RECORDS consumes it (one-shot — cleared on consume, never persisted app-side).
let deskOpenedAt: string | null = null;
export function consumeDeskOpened(): string | null {
  const v = deskOpenedAt;
  deskOpenedAt = null;
  return v;
}

/** Words she spoke into the page (components/DictateButton.tsx): one key's worth of an event may carry a sentence. */
let spoken = 0;
export function noteSpoken(text: string): void { spoken += countLoose(text); }
export const countLoose = (text: string): number => { const t = text.trim(); return t ? t.split(/\s+/).length : 0; };

export interface Sitting {
  id: string;
  surface: SessionSurface;
  startedAt: string;
  startedMs: number;
  firstKeystrokeAt: string | null;
  /** the last key, and her time at the keys so far */
  lastKeyMs: number;
  activeMs: number;
  keys: number;
  /** the Page's count when it began, the words she pasted since, and the words she had spoken by then */
  from: number;
  pasted: number;
  spokenBefore: number;
  desk?: string;
  /** the keys when its row was last written: with none since, there is nothing to write again */
  told: number;
}

export function beginSitting(surface: SessionSurface, words: number, at = Date.now()): Sitting {
  return { id: generateId(), surface, startedAt: new Date(at).toISOString(), startedMs: at, firstKeystrokeAt: null, lastKeyMs: at, activeMs: 0, keys: 0, from: words, pasted: 0, spokenBefore: spoken, told: -1 };
}

/** One key of hers. O(1): it runs on every key. True when this key begins a new sitting (she was away for half an hour): the caller closes the old one and begins another. */
export function keyIn(s: Sitting, at = Date.now()): boolean {
  if (s.firstKeystrokeAt === null) s.firstKeystrokeAt = new Date(at).toISOString();
  else if (at - s.lastKeyMs > SITTING_GAP_MS) return true;
  else s.activeMs += Math.min(at - s.lastKeyMs, BETWEEN_KEYS_MS);
  s.lastKeyMs = at; s.keys += 1;
  return false;
}

/** The words of a sitting, from the Page's count now. */
export const wordsOf = (s: Sitting, now: number): number => Math.max(0, Math.min(now - s.from - s.pasted, s.keys + (spoken - s.spokenBefore)));

// Record a surface session — fire-and-forget, never blocks writing.
// Litter guard: record ONLY IF a keystroke happened OR dwell ≥ 10s. A drive-by
// (<10s, zero ink) logs nothing; an opened-and-stalled session (≥10s, zero ink)
// logs with a null firstKeystrokeAt — the TTFK failure case, not noise. The Desk
// funnel stamp is consumed here, iff we actually record.
export function recordSession(s: Sitting, projectId: string | null, wordsNow: number, leaving: boolean): void {
  try {
    if (s.told === s.keys) return;
    const now = Date.now(), dwellMs = now - s.startedMs;
    if (!s.firstKeystrokeAt && (!leaving || dwellMs < STALL_MS)) return; // drive-by → nothing
    s.desk ??= consumeDeskOpened() ?? undefined;
    const session: SessionLog = {
      id: s.id,
      projectId,
      startedAt: s.startedAt,
      firstKeystrokeAt: s.firstKeystrokeAt,
      endedAt: new Date(s.firstKeystrokeAt ? s.lastKeyMs : now).toISOString(),
      words: s.firstKeystrokeAt ? wordsOf(s, wordsNow) : 0,
      durationSec: Math.max(0, Math.round((s.firstKeystrokeAt ? s.activeMs : Math.min(dwellMs, SITTING_GAP_MS)) / 1000)),
      surface: s.surface,
      deskOpenedAt: s.desk,
      updatedAt: new Date(now).toISOString(),
    };
    s.told = s.keys;
    saveSession(session);
    flushNow();
  } catch {
    // A logging failure is silent — the keystroke always wins.
  }
}
