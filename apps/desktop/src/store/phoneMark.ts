// THE QUIET MARK ON THE DESK'S ASSETS TAB (MOBILE-B, Send to Desk; Fable, Dec 2, 2:15 am: "(a), a per-device key on the desktop"). It says: a Board connected to this Doc holds a card from the phone that is newer than the
// last time she looked at this Doc's Assets tab. A note sent from the phone is a Card whose id begins n- (noteQueue.ts makes it), so "from the phone" needs no field.
// What she has looked at is DEVICE MEMORY, like the last-place pointer: one localStorage key (wz.phoneSeen), never synced, never a row or a field of the account, nothing on the server. A device that cannot keep it
// simply shows the mark until she looks again. The Doc is the unit: looking from any Part of it clears it for all of them.
// A Doc's Boards are the ones the phone's own sheet offers (mobile/docBoards.ts, copied here because the desk's build holds nothing of the companion): a set's Boards filed in it or connected through its Assets
// (a whole Board, not one card of it); a loose page's, the Boards linked to it. Never a Plan face, a system Board or a deleted one.
import { useEffect, useRef, useState } from 'react';
import type { Box } from '../types';
import { getJournalEntries, getJournalEntry, getProject, getSystemKind, isPairedPlanBoard, subscribe } from './persistence';
import { liveBoxes } from './boxTombstones';
import { partsOfDoc } from '../reorg/partsSeam';
import { graftsOf } from './grafts';

const KEY = 'wz.phoneSeen';
const PHONE_CARD = /^n-/;

type Seen = Record<string, string>;   // a Doc's key -> when she last looked (ISO)

function readSeen(): Seen {
  try {
    const raw = localStorage.getItem(KEY);
    const v = raw ? (JSON.parse(raw) as Seen | null) : null;
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  } catch { return {}; }   // blocked storage or a malformed value: nothing is remembered
}

/** The Doc an entry belongs to, as a key: its set's id, or the page's own id (a loose page is a Doc of one Part). */
function docKeyOf(entryId: string): string | null {
  const e = getJournalEntry(entryId);
  if (!e || e.pageType === 'board') return null;
  return partsOfDoc(e).doc.set?.id ?? e.id;
}

/** The ids of the Boards connected to the Doc: its own Boards (filed or linked through its Assets), or a loose page's linked Boards. */
function boardsOfDoc(key: string): string[] {
  const set = getProject(key);
  const ids = new Set<string>();
  if (set) {
    const assets = (set.docSettings as { assets?: Array<{ entryId?: string; boxId?: string }> } | undefined)?.assets;
    for (const a of Array.isArray(assets) ? assets : []) if (a && typeof a.entryId === 'string' && !a.boxId) ids.add(a.entryId);
    for (const e of getJournalEntries()) if (e.pageType === 'board' && e.projectId === key) ids.add(e.id);
  } else {
    for (const r of graftsOf({ entryId: key }).Boards) ids.add(r.entryId);
  }
  return [...ids].filter((id) => {
    const b = getJournalEntry(id);
    return !!b && b.pageType === 'board' && !b.deletedAt && !b.purgedAt && b.origin !== 'system' && !getSystemKind(b) && !isPairedPlanBoard(b.id);
  });
}

const phoneCards = (live: Box[]): Box[] => live.filter((b) => b.kind === 'text' && PHONE_CARD.test(b.id));

/** Does a Board connected to this Doc hold a phone card newer than her last look at its Assets tab? (Never looked: any phone card counts.) */
export function hasUnseenPhoneCards(entryId: string): boolean {
  const key = docKeyOf(entryId);
  if (!key) return false;
  const seen = readSeen()[key] ?? '';
  return boardsOfDoc(key).some((id) => phoneCards(liveBoxes(getJournalEntry(id)?.boxes)).some((c) => (c.updatedAt ?? '') > seen));
}

/** She has looked at this Doc's Assets tab: remember it on this device. */
export function markSeen(entryId: string, at: string = new Date().toISOString()): void {
  const key = docKeyOf(entryId);
  if (!key) return;
  const seen = readSeen();
  if ((seen[key] ?? '') >= at) return;   // already at least that recent: no write per render
  seen[key] = at;
  try { localStorage.setItem(KEY, JSON.stringify(seen)); } catch { /* blocked or full: the device simply does not remember */ }
}

/**
 * The tab's mark. `looking` is true while the Assets tab is the one she has open: then the mark never shows, and her look is remembered (again whenever something arrives while she looks).
 * It re-reads when the store changes, but only re-renders its host when the answer changes, so a key typed in the page costs nothing here.
 */
export function usePhoneMark(entryId: string, looking: boolean): boolean {
  const [mark, setMark] = useState(false);
  const lookingRef = useRef(looking);
  lookingRef.current = looking;
  useEffect(() => {
    let timer: number | null = null;
    const read = () => {
      timer = null;
      if (lookingRef.current) { if (hasUnseenPhoneCards(entryId)) markSeen(entryId); setMark(false); } else setMark(hasUnseenPhoneCards(entryId));   // looking writes nothing when nothing from the phone is new
    };
    read();
    const off = subscribe(() => { if (timer === null) timer = window.setTimeout(read, 400); });
    return () => { off(); if (timer !== null) window.clearTimeout(timer); };
  }, [entryId, looking]);
  return mark && !looking;
}
