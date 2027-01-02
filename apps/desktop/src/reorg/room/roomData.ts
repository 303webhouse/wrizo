import type { Box, JournalEntry } from '../../types';
import { getDrawers, getJournalEntries } from '../../store/persistence';
import { liveBoxes } from '../../store/boxTombstones';
import { firstLine, plainLines } from '../../store/entryText';
import { shownText } from '../../store/shownWords';
import { headOf } from '../pageHead';
import { isDefaultRoot } from '../../store/place';
import { planName } from '../../components/PlanFlag';
import { assetColour, assetHex } from '../assetColour';
import type { ColourSlot } from '../colourSlots';
import { listOf, type RailDoc } from '../railData';
import { docCalled } from '../../store/docName';

// WHAT THE PROJECT ROOM SHOWS (T3): the Project's own list (railData.listOf, the same read the rail's list draws), as cards. Its Pages in their order, then its Boards in the order they were made. Every value is
// read from records that exist; nothing here writes.

export interface RoomCard {
  /** the entry the card opens: a Page's first Section, or the Board */
  id: string;
  kind: 'page' | 'board';
  name: string;
  /** a Page's Sections, or a Board's Cards */
  count: number;
  /** her first lines on a Page, as they stand ('' when it has none yet) */
  lines: string;
  /** a Page's Sections by name: what kind of page it will be, while it has no words */
  sections: string[];
  script: boolean;
  /** what stands on a Board, for its picture */
  held: readonly Box[];
  /** a Page's own Plan: it reads as a list */
  plan: boolean;
  slot: ColourSlot | null;
  hex: string | null;
}
export interface Room { name: string; pages: RoomCard[]; boards: RoomCard[] }

const LINES = 420;
const sectionName = (e: JournalEntry): string => ((e.pageSettings as { name?: unknown } | undefined)?.name as string | undefined)?.trim() ?? '';
const colourOf = (id: string) => ({ slot: assetColour({ entryId: id }), hex: assetHex({ entryId: id }) });

function pageCard(d: RailDoc, untitled: string): RoomCard {
  const first = d.parts[0];
  return {
    id: first.id, kind: 'page', name: d.set ? docCalled(d.set) : headOf(first).slice(0, 60) || untitled, count: d.parts.length,
    lines: d.parts.map((p) => plainLines(shownText((p.text ?? '').slice(0, 700))).filter((l) => l.trim()).join('\n').slice(0, LINES)).find(Boolean) ?? '',
    sections: d.parts.map(sectionName).filter(Boolean), script: d.parts.some((p) => p.pageType === 'script'), held: [], plan: false, ...colourOf(first.id),
  };
}

function boardCard(e: JournalEntry, untitled: string, planSuffix: string): RoomCard {
  const boxes = liveBoxes(e.boxes), plan = planName(e, planSuffix);
  return {
    id: e.id, kind: 'board', name: plan ?? (firstLine(e.text).slice(0, 60) || untitled), count: boxes.filter((b) => b.kind === 'text' || b.kind === 'ink' || b.kind === 'page-pin').length,
    lines: '', sections: [], script: false, held: boxes, plan: plan !== null, ...colourOf(e.id),
  };
}

/** How many things the room would show: the Project's Pages and every Board of it. */
export function roomSize(drawerId: string): number {
  const list = listOf(drawerId);
  return list.docs.length + list.docs.reduce((n, d) => n + d.boards.length, 0) + list.boards.length;
}

export function roomOf(drawerId: string, names: { root: string; untitled: string; untitledBoard: string; planSuffix: string }): Room | null {
  const drawer = getDrawers().find((d) => d.id === drawerId);
  if (!drawer) return null;
  const list = listOf(drawerId);
  // Boards by the order they were made. Boards a type brings are often made in the same instant, so the tie is broken by their place in the store (the order they were written), never by their random ids.
  const place = new Map(getJournalEntries().map((e, i) => [e.id, i]));
  const made = (a: JournalEntry, b: JournalEntry): number => {
    if (a.orderIndex !== undefined && b.orderIndex !== undefined && a.orderIndex !== b.orderIndex) return a.orderIndex - b.orderIndex;
    return a.createdAt.localeCompare(b.createdAt) || (place.get(a.id) ?? 0) - (place.get(b.id) ?? 0);
  };
  const boards = [...list.docs.flatMap((d) => d.boards), ...list.boards.map((b) => b.board)].sort(made);
  return {
    name: isDefaultRoot(drawer) ? names.root : drawer.name,
    pages: list.docs.map((d) => pageCard(d, names.untitled)),
    boards: boards.map((b) => boardCard(b, names.untitledBoard, names.planSuffix)),
  };
}
