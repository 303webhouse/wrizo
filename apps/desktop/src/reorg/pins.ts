import { useSyncExternalStore } from 'react';
import { getJournalEntries, getJournalEntry, getDrawer, getSystemKind, isPairedPlanBoard } from '../store/persistence';
import { firstLine } from '../store/entryText';
import { ownName } from './pageHead';
import { getCurrentUser } from '../store/currentUser';
import type { JournalEntry } from '../types';
import { NOTEBOOK } from './railData';
import { allPinsOf, getSavedRail, pinFirstPageSaved, railRecordIn, savedRailVersion, subscribeSavedRail, type PinIcon, type PinKind, type PinShow, type RailBoxFacts, type RailRecord } from './railSaved';

// HER PINS, AS THE RAIL DRAWS THEM (Nick, Nov 30; the Wrizors' rounds 4 and 5): Projects, Pages and Boards, in her order, each with its look (Letters, Icon or Picture; an icon; a colour).
// What a pin IS and how it looks are saved with the account (railSaved.ts); this file only reads them, and pins her first Page once.

export interface Pin { id: string; kind: 'project' | PinKind; first: boolean }

/** A pin whose Project, Page or Board is gone is not drawn (the fact stays: a Trash restore brings it back). */
export function pinStands(id: string, kind: Pin['kind']): boolean {
  if (kind === 'project') return id === NOTEBOOK || !!getDrawer(id);
  const e = getJournalEntry(id);
  return !!e && !e.deletedAt && !e.purgedAt;
}

let pinsAt = -1;
let pins: readonly Pin[] = [];
function readPins(): readonly Pin[] {
  if (pinsAt !== savedRailVersion()) {
    const r = getSavedRail();
    pins = allPinsOf(r).map((p) => ({ ...p, first: r.first?.id === p.id }));
    pinsAt = savedRailVersion();
  }
  return pins;
}
export function usePins(): readonly Pin[] { return useSyncExternalStore(subscribeSavedRail, readPins, readPins); }
export function usePinnedHere(id: string): boolean {
  return usePins().some((p) => p.id === id);
}

/** How a pin shows. Until she chooses: a Project as its box always did (her picture, else its letters); a Page or a Board as an icon, unless it has a picture. */
export function showOf(kind: Pin['kind'], facts: RailBoxFacts | undefined): PinShow {
  if (facts?.show) return facts.show;
  if (facts?.picture) return 'picture';
  return kind === 'project' ? 'letters' : 'icon';
}
/** Her icon; else the leaf on her first Page, the board mark on a Board, the page mark elsewhere. */
export function iconOf(pin: { kind: Pin['kind']; first: boolean }, facts: RailBoxFacts | undefined): PinIcon {
  if (facts?.icon) return facts.icon;
  if (pin.first) return 'leaf';
  return pin.kind === 'board' ? 'board' : pin.kind === 'project' ? 'book' : 'page';
}
/** A Page's or a Board's name for its pin: her name for it, else its first line. */
export function entryName(e: JournalEntry | null | undefined, untitled: string): string {
  const line = e ? (ownName(e) || firstLine(e.text)).trim() : '';
  return line ? line.slice(0, 60) : untitled;
}

// HER FIRST PAGE (Fable, Nov 30, 5:07 pm): the oldest Page she has. Asked only once it is KNOWN whether it was ever pinned: the account's record is in, or she is signed out.
export function firstPageOf(): JournalEntry | null {
  let first: JournalEntry | null = null;
  for (const e of getJournalEntries()) {
    if (e.deletedAt || e.purgedAt || e.source !== 'page' || e.pageType === 'board' || getSystemKind(e) || isPairedPlanBoard(e.id)) continue;
    if (!first || e.createdAt < first.createdAt || (e.createdAt === first.createdAt && e.id < first.id)) first = e;
  }
  return first;
}
export function pinFirstPageOnce(): void {
  const r: RailRecord = getSavedRail();
  if (r.first) return;
  if (getCurrentUser() && !railRecordIn()) return;
  const e = firstPageOf();
  if (e) pinFirstPageSaved(e.id);
}
