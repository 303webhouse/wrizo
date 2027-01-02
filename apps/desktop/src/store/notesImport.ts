// IMPORT A FOLDER OF NOTES, THE MAKING (EXPORT; Fable's links-web-index-brief-dec24.md, section E). What notesFolder.ts planned is made here with her own makers: a Project, a Board for each folder of short
// notes with a Card a note, a Page for each long one, the connections. Nothing new is saved (Cards, their fields and connections are the ones she makes by hand), and nothing in her folder is touched.
// Undo puts everything this made in the Trash, the Project with it.
import type { Box, CardValue, PageLink } from '../types';
import { deskTerm } from './deskLexicon';
import { planBytes, planNotes, takeHighlights, type NoteFile, type NotesPlan, type PlannedNote } from './notesFolder';
import { addMark, makeMark, type Stored } from './marks';
import { faceOfNote, hashOf, isMapWord, noteWords, silhouetteOf, type Sidecar } from './worldFolder';
import { faceOf, keptOf } from './keptPerson';
import { cardKey } from './worldPack';
import { addFile } from './files';
import { withPeopleKinds, withPlaces } from './peopleKinds';
import { createDrawer, createJournalPage, flushNow, generateId, getDrawers, getJournalEntry, saveJournalEntry, softDeleteDrawer, softDeleteEntry, softDeleteProject } from './persistence';
import { ensureSet } from './place';
import { freeName } from '../reorg/projects/projectGuideActs';
import { roomForBytes } from './importRoom';
import { cardHeight, CARD_GAP, CARD_W, placeKindId } from './studioFind';
import { ownFile } from './ownPicture';

export interface Made { drawerId: string; projectId: string; entryIds: string[] }

/** The name her new Project will have: the folder's, and a number where she has one of that name already. */
export const projectName = (title: string): string => freeName(title, getDrawers().map((d) => d.name));

/** Whether the plan fits in the room left on this device (store/importRoom.ts). */
export const roomFor = (plan: NotesPlan): Promise<boolean> => roomForBytes(planBytes(plan));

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
    const said = takeHighlights([alsoLine(n), n.text].filter(Boolean).join('\n\n'));   // her ==highlights== come in as highlights
    const marks = said.spans.reduce((list, [a, b]) => addMark(list, makeMark(said.text, a, b, 1, generateId(), now)), [] as Stored[]);
    createJournalPage({ id, pageType: n.draft ? 'manuscript' : 'note', projectId: project.id, origin: 'project', source: 'page', text: said.text, orderIndex: plan.boards.length + k });
    const e = getJournalEntry(id)!;
    finish(id, { importedAt: now, pageSettings: { ...(e.pageSettings ?? {}), name: n.name, ...(marks.length ? { marks } : {}) } });
    if (k % 25 === 24) await step(25);
  }
  if (plan.pages.length % 25) await step(plan.pages.length % 25);
  flushNow();
  return made;
}

/** The Silhouettes her notes' properties name, by each note's path: never from _wrizo.json. One whose parts this copy has no shape for is left out, so no Card asks for a figure that cannot be drawn.
 *  The shapes load only when a note names one. */
async function silhouettesIn(notes: readonly NoteFile[]): Promise<Map<string, CardValue>> {
  const all = notes.flatMap((n): [string, CardValue][] => { const v = faceOfNote(n.text) ?? silhouetteOf(n.text); return v ? [[n.path, v]] : []; });
  // a kept Face (INK, Dec 26): left out, as a Silhouette is, when this copy has no drawing for one of its parts
  const drawn = all.filter(([, v]) => !!faceOf(v));
  const knows = drawn.length ? (await import('../studio/faces/faceBitmap')).knows : null;
  const named = all.filter(([, v]) => !faceOf(v));
  const facesIn = drawn.filter(([, v]) => knows!(faceOf(v)!));
  if (!named.length) return new Map(facesIn);
  const { SHAPES: s } = await import('../studio/people/shapes');
  const has = (table: object, name: string, none?: string) => name === none || Object.prototype.hasOwnProperty.call(table, name);
  return new Map([...facesIn, ...named.filter(([, v]) => {
    const p = keptOf(v)!;
    return has(s.builds, p.build) && has(s.faces, p.face) && has(s.clothes, p.clothes, 'body') && has(s.hair, p.hair, 'none') && has(s.beards, p.beard, 'none') && has(s.hats, p.hat, 'none') && has(s.items, p.item, 'none');
  })]);
}

/** A world that went out comes back the same (store/worldFolder.ts): her Boards with every Card where it stood, its kind and lines and joins, the Map with its land and her drawing, the pictures. A note
 *  she changed outside brings its words; a note she added becomes a Card on its folder's Board. `pictures`: the folder's picture files by their path. */
export async function makeWorld(side: Sidecar, notes: readonly NoteFile[], pictures: ReadonlyMap<string, File>, tick: (made: number) => Promise<void>): Promise<Made> {
  const now = new Date().toISOString();
  const drawer = createDrawer(projectName(side.title));
  const project = ensureSet(drawer.id)!;
  const made: Made = { drawerId: drawer.id, projectId: project.id, entryIds: [] };
  const fileRef = new Map<string, string>();
  for (const [old, path] of Object.entries(side.pictures)) {
    const file = pictures.get(path);
    const added = file ? await addFile(file) : null;
    if (added?.ok) fileRef.set(old, added.ref);
  }
  const boardId = new Map(side.boards.map((b) => [b.id, generateId()]));
  const texts = new Map(notes.map((n) => [n.path, n.text]));
  const noteOf = new Map(side.notes.map((n) => [cardKey(n.board, n.box), n]));
  const faces = await silhouettesIn(notes);
  const moved = (v: CardValue): CardValue => { const file = ownFile(v); return typeof v === 'string' ? v : file ? { ...v, file: fileRef.get(file) ?? file } : boardId.has(v.e) ? { ...v, e: boardId.get(v.e)! } : v; };

  // notes she added: a Card on the Board whose folder they are in
  const known = new Set(side.notes.map((n) => n.path));
  const folderOf = (path: string) => (path.includes('/') ? path.slice(0, path.lastIndexOf('/')) : '');
  const added = new Map<string, NoteFile[]>();
  for (const n of notes) {
    if (known.has(n.path) || !/\.(md|markdown|mdown|txt)$/i.test(n.path)) continue;
    const home = side.notes.find((s) => folderOf(s.path) === folderOf(n.path))?.board ?? `new:${folderOf(n.path)}`;
    push(added, home, n);
  }
  const boards = [...side.boards, ...[...added.keys()].filter((k) => k.startsWith('new:')).map((k) => ({ id: k, name: k.slice(4).split('/').pop() || side.title, boxes: [] as Box[], strokes: undefined }))];

  let done = 0;
  for (const [k, board] of boards.entries()) {
    const id = boardId.get(board.id) ?? generateId();
    const boxes: Box[] = board.boxes.map((x) => {
      const out: Box = { ...x, updatedAt: now };
      if (x.file) out.file = fileRef.get(x.file) ?? x.file;
      if (x.fields) out.fields = Object.fromEntries(Object.entries(x.fields).map(([f, v]) => [f, moved(v)]));
      const note = x.kind === 'text' ? noteOf.get(cardKey(board.id, x.id)) : undefined;
      const now_ = note ? texts.get(note.path) : undefined;
      if (note && now_ !== undefined && hashOf(now_) !== note.hash) {
        // she changed it outside: the name it had, the space she left under it, then the note's words (none, if she took them all out)
        const said = noteWords(now_, side.connected);
        const [, name, gap] = /^([^\n]*)(\n*)/.exec(x.text ?? '')!;
        const head = said.text ? `${name}${gap || '\n'}` : name;
        out.text = head + said.text;
        out.textMarks = [...(x.textMarks ?? []).filter((m) => m.end <= name.length), ...said.textMarks.map((m) => ({ ...m, start: m.start + head.length, end: m.end + head.length }))];
        if (!out.textMarks?.length) delete out.textMarks;
      }
      // a kept Silhouette comes back to the Portrait, unless a picture of hers stands there
      const face = note ? faces.get(note.path) : undefined;
      if (face && !out.fields?.portrait) out.fields = { ...out.fields, portrait: face };
      return out;
    });
    const extra = added.get(board.id) ?? [];
    let y = Math.max(CARD_GAP, ...boxes.filter((x) => x.kind === 'text' && x.h > 1).map((x) => x.y + x.h + CARD_GAP * 2));
    // a note she added is read as the notes import reads one: its name, its front matter's lines, its words
    for (const [i, n] of planNotes(side.title, extra).notes.entries()) {
      const text = [n.name, n.also.length ? `${deskTerm('peopleFieldAlsoCalled')}: ${n.also.join(', ')}` : '', n.text].filter(Boolean).join('\n\n');
      boxes.push({ id: generateId(), kind: 'text', x: CARD_GAP, y, w: CARD_W, h: cardHeight(text), z: boxes.length + i + 1, text, updatedAt: now });
      y += cardHeight(text) + CARD_GAP * 2;
    }
    createJournalPage({ id, pageType: 'board', projectId: project.id, origin: 'project', source: 'page', text: board.name, boxes, orderIndex: k, ...(board.strokes ? { strokes: board.strokes } : {}) });
    made.entryIds.push(id);
    done += board.boxes.filter((x) => noteOf.has(cardKey(board.id, x.id)) && !isMapWord(board.boxes, x)).length + extra.length;
    await tick(done);
  }

  // her lines drawn across two Boards, kept by the first end as the page keeps them
  const records = new Map<string, PageLink[]>();
  for (const [a, b] of side.links) {
    const [ae, abox] = a.split('/'), [be, bbox] = b.split('/');
    const x = boardId.get(ae), y = boardId.get(be);
    if (x && y && abox && bbox) push(records, x, { id: generateId(), aEntryId: x, aBoxId: abox, bEntryId: y, bBoxId: bbox, createdAt: now, updatedAt: now });
  }
  for (const [id, list] of records) saveJournalEntry({ ...getJournalEntry(id)!, pageLinks: list });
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
