// THE WORLD ROOM'S DOOR AND ITS ACTS (PRESETS-B; Fable, Dec 23; world-room-build-brief-dec23.md tip 1). The reading is store/worldRoom.ts; this is what a screen needs beside it. Machina first.
// Nothing is saved by looking. A Board is made by her first mark in an empty place, never before, and so is a person's Card.
import type { Box, JournalEntry } from '../../types';
import type { DeskTermId } from '../../store/lexicon/terms';
import { liveBoxes } from '../../store/boxTombstones';
import { kindsOn } from '../../store/cardKinds';
import { nameKey } from '../../store/cardNames';
import { generateId, createJournalPage, getJournalEntry, getProject, saveBoardBoxes, subscribe } from '../../store/persistence';
import { ensureSet } from '../../store/place';
import { plansOn } from '../../store/plansGate';
import { firstMark, type WorldSlot } from '../../store/worldRoom';
import { worldOf } from '../../store/worldRoomStore';
import { NEW_CARD_H, NEW_CARD_W } from '../../components/board/geometry';
import { lowestEdge } from '../../store/cardShape';
import { namesAPerson } from '../../store/keptNew';

type Say = (k: DeskTermId) => string;

/** The World is in this theme (Machina first, then Nomad, then Arbor: styles/arbor-world.css, and Flux: styles/65-flux-world.css). */
const DRESSED: readonly string[] = ['machina', 'nomad', 'plateau', 'flux', 'volant'];
export const worldOn = (theme: string): boolean => DRESSED.includes(theme) && plansOn(theme);

/** The Project (her word for a Drawer) a Page or a Board is in. */
export const drawerOfEntry = (e: { projectId?: string | null } | null | undefined): string | null => (e?.projectId ? getProject(e.projectId)?.drawerId ?? null : null);

export const worldIn = (drawerId: string, t: Say) => worldOf(drawerId, { timeline: t('guideProjBoardTimeline'), untitled: t('reorgUntitled'), event: t('eventKind') });

/** Whether this Project has a world. The rail asks at every redraw of the screen she writes on, so it is read once after a save and remembered until the next, never once per redraw. */
const known = new Map<string, boolean>();
subscribe(() => known.clear());
export function worldHas(drawerId: string, t: Say): boolean {
  const key = `${drawerId}|${t('guideProjBoardTimeline')}`;
  let has = known.get(key);
  if (has === undefined) { has = worldIn(drawerId, t).room.has; known.set(key, has); }
  return has;
}

/** Her first mark in an empty place: the Board it makes, in her Project, from that place's preset. */
export function makeBoard(drawerId: string, slot: WorldSlot, t: Say): string | null {
  const set = ensureSet(drawerId);
  if (!set) return null;
  const { nameTerm, boxes: starting } = firstMark(slot);
  return createJournalPage({ pageType: 'board', projectId: set.id, origin: 'project', text: t(nameTerm), boxes: starting(t, new Date().toISOString(), generateId) }).id;
}

/** What an empty place's Board will begin with (makeBoard): asked to draw a Card there before anything is written. */
export const startOf = (slot: WorldSlot, t: Say): Box[] => firstMark(slot).boxes(t, new Date().toISOString(), generateId);

export const boardBoxes = (boardId: string): Box[] => liveBoxes(getJournalEntry(boardId)?.boxes);

/** One write to a Board, from what it holds now (never from what a screen held a moment ago). */
export function writeBoard(boardId: string, next: Box[] | ((was: Box[]) => Box[])): void {
  const was = boardBoxes(boardId);
  const made = typeof next === 'function' ? next(was) : next;
  if (made !== was) saveBoardBoxes(boardId, made);
}

/** A person's Card that is not written yet: the Board's own Person kind, under the lowest of what is there. */
export function personDraft(boxes: Box[]): Box {
  const kind = kindsOn(boxes).find((k) => k.id === 'person') ?? kindsOn(boxes).find((k) => nameKey(k.name) === 'person') ?? kindsOn(boxes).find((k) => namesAPerson(k.name));
  const cards = boxes.filter((b) => b.kind !== 'connection' && b.kind !== 'board-meta');
  return {
    id: generateId(), kind: 'text', x: 0.05, y: cards.reduce((m, b) => Math.max(m, lowestEdge(b)), 0) + 0.05, w: NEW_CARD_W, h: NEW_CARD_H,
    z: boxes.reduce((m, b) => Math.max(m, b.z), 0) + 1, text: '', cardKind: kind?.id ?? 'person', updatedAt: new Date().toISOString(),
  };
}

export type WorldEntry = JournalEntry;
