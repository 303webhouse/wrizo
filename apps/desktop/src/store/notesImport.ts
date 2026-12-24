// IMPORT A FOLDER OF NOTES, THE MAKING (EXPORT; Fable's links-web-index-brief-dec24.md, section E). What notesFolder.ts planned is made here with her own makers: a Project, a Board for each folder of short
// notes with a Card a note, a Page for each long one, the connections. Nothing new is saved (Cards, their fields and connections are the ones she makes by hand), and nothing in her folder is touched.
// Undo puts everything this made in the Trash, the Project with it.
import type { Box, PageLink } from '../types';
import { deskTerm } from './deskLexicon';
import { planBytes, type NotesPlan, type PlannedNote } from './notesFolder';
import { withPeopleKinds, withPlaces } from './peopleKinds';
import { createDrawer, createJournalPage, flushNow, generateId, getDrawers, getJournalEntry, saveJournalEntry, softDeleteDrawer, softDeleteEntry, softDeleteProject } from './persistence';
import { ensureSet } from './place';
import { freeName } from '../reorg/projects/projectGuideActs';
import { STORAGE_ASSUMED_QUOTA_BYTES } from './storageHealth';
import { cardHeight, CARD_GAP, CARD_W, placeKindId } from './studioFind';

export interface Made { drawerId: string; projectId: string; entryIds: string[] }

/** The name her new Project will have: the folder's, and a number where she has one of that name already. */
export const projectName = (title: string): string => freeName(title, getDrawers().map((d) => d.name));

/** Whether the plan fits in the room left on this device, measured as her work is kept and against the figure the app warns by. */
export function roomFor(plan: NotesPlan): boolean {
  let chars = 0;
  try {
    for (let i = 0; i < localStorage.length; i += 1) { const k = localStorage.key(i) ?? ''; chars += k.length + (localStorage.getItem(k)?.length ?? 0); }
  } catch { return true; }
  return chars * 2 + planBytes(plan) < STORAGE_ASSUMED_QUOTA_BYTES * 0.9;
}

const COLUMNS = 4;
const push = <V>(m: Map<string, V[]>, k: string, v: V) => { const at = m.get(k); if (at) at.push(v); else m.set(k, [v]); };

/** `tick` is told how many notes are made, now and then, and awaited so the screen can draw it. */
export async function makeNotes(plan: NotesPlan, tick: (made: number) => Promise<void>): Promise<Made> {
  const now = new Date().toISOString();
  // A Project is a Drawer, as New Project makes it. Its notes go into the Drawer's app-made set: there a Page is its own Doc and a Board a Board with no Doc
  const drawer = createDrawer(projectName(plan.title));
  const project = ensureSet(drawer.id)!;
  const made: Made = { drawerId: drawer.id, projectId: project.id, entryIds: [] };

  // where every note will stand: its Board and Card, or its Page
  const at = new Map<number, { entry: string; box?: string }>();
  const boardIds = plan.boards.map(() => generateId());
  plan.boards.forEach((b, k) => b.notes.forEach((n) => at.set(n, { entry: boardIds[k], box: generateId() })));
  for (const n of plan.pages) at.set(n, { entry: generateId() });

  // a connection is a line on one Board, or a link record kept by the Card's end (by either Page's, between two Pages)
  const lines = new Map<string, [string, string][]>(), records = new Map<string, PageLink[]>();
  for (const [a, b] of plan.links) {
    let x = at.get(a)!, y = at.get(b)!;
    if (x.box && y.box && x.entry === y.entry) { push(lines, x.entry, [x.box, y.box]); continue; }
    if (!x.box && y.box) [x, y] = [y, x];
    push(records, x.entry, { id: generateId(), aEntryId: x.entry, ...(x.box ? { aBoxId: x.box } : {}), bEntryId: y.entry, ...(y.box ? { bBoxId: y.box } : {}), createdAt: now, updatedAt: now });
  }

  let done = 0;
  const step = async (n: number) => { done += n; await tick(done); };
  const alsoLine = (n: PlannedNote) => (n.also.length ? `${deskTerm('peopleFieldAlsoCalled')}: ${n.also.join(', ')}` : '');
  const finish = (id: string, extra: Record<string, unknown>) => {
    const e = getJournalEntry(id)!;
    saveJournalEntry({ ...e, ...extra, ...(records.has(id) ? { pageLinks: records.get(id) } : {}) });
    made.entryIds.push(id);
  };

  for (const [k, board] of plan.boards.entries()) {
    const notes = board.notes.map((i) => plan.notes[i]);
    let boxes: Box[] = [];
    if (notes.some((n) => n.cardKind === 'person' || n.cardKind === 'house')) boxes = withPeopleKinds(boxes, deskTerm, now);
    if (notes.some((n) => n.cardKind === 'place')) boxes = withPlaces(boxes, deskTerm, now);
    // the Cards stand in columns, each in the shortest one, none on another
    const bottom = Array<number>(COLUMNS).fill(CARD_GAP);
    notes.forEach((n, i) => {
      const kind = n.cardKind === 'place' ? placeKindId(boxes) : n.cardKind ?? undefined;   // her folder's name says what its Cards are
      const hasField = (n.cardKind === 'person' || n.cardKind === 'place') && n.also.length > 0;
      const text = [n.name, hasField ? '' : alsoLine(n), n.text].filter(Boolean).join('\n\n');
      const col = bottom.indexOf(Math.min(...bottom)), h = cardHeight(text);
      boxes = boxes.concat({
        id: at.get(n.id)!.box!, kind: 'text', x: CARD_GAP + col * (CARD_W + CARD_GAP), y: bottom[col], w: CARD_W, h, z: i + 1, text, updatedAt: now,
        ...(kind ? { cardKind: kind } : {}), ...(hasField ? { fields: { alsocalled: n.also.join(', ') } } : {}),
      });
      bottom[col] += h + CARD_GAP * 2;
    });
    let z = notes.length;
    for (const [a, b] of lines.get(boardIds[k]) ?? []) boxes = boxes.concat({ id: generateId(), kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: (z += 1), connA: a, connB: b });
    createJournalPage({ id: boardIds[k], pageType: 'board', projectId: project.id, origin: 'project', source: 'page', text: board.name, boxes, orderIndex: k });
    finish(boardIds[k], {});
    await step(notes.length);
  }

  for (const [k, i] of plan.pages.entries()) {
    const n = plan.notes[i], id = at.get(i)!.entry;
    createJournalPage({ id, pageType: n.draft ? 'manuscript' : 'note', projectId: project.id, origin: 'project', source: 'page', text: [alsoLine(n), n.text].filter(Boolean).join('\n\n'), orderIndex: plan.boards.length + k });
    const e = getJournalEntry(id)!;
    finish(id, { importedAt: now, pageSettings: { ...(e.pageSettings ?? {}), name: n.name } });
    if (k % 25 === 24) await step(25);
  }
  if (plan.pages.length % 25) await step(plan.pages.length % 25);
  flushNow();
  return made;
}

/** Everything the import made goes to the Trash, and the Project with it. */
export function undoNotes(made: Made): void {
  for (const id of made.entryIds) softDeleteEntry(id);
  softDeleteProject(made.projectId);
  softDeleteDrawer(made.drawerId);
  flushNow();
}
