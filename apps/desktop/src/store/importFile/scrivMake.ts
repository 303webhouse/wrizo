// IMPORT A DRAFT OPENS A SCRIVENER PROJECT, THE MAKING (EXPORT; Fable's scrivener-import-brief-dec24.md). What scriv.ts planned is made with the app's own records, in the Project she chose at the door:
// the Draft as a new Page of it with its Sections, its Plan's rows tied to them, a Board called Notes, her World's Boards, a Page for every other document, a Board called Research. Nothing new is saved
// and nothing of her project is touched. Undo puts everything this made in the Trash and takes its pictures back.
import type { Box, Drawer, JournalEntry, PageLink, Project } from '../../types';
import { createDrawer, flushNow, generateId, getDrawer, getDrawers, getJournalEntry, getBinderPages, getProject, isAutoSet, saveJournalEntry, saveProject, softDeleteDrawer, softDeleteEntry, softDeleteProject } from '../persistence';
import { getOrCreatePlanBoard } from '../persistence/planPairing';
import { createSet, setsOfDrawer } from '../place';
import { addFile, removeFile } from '../files';
import { bornPageSettings } from '../pageDefaults';
import { deskTerm } from '../deskLexicon';
import { addMark, makeMark, NOTE_CAP, type Stored } from '../marks';
import { withPeopleKinds, withPlaces } from '../peopleKinds';
import { roomForBytes } from '../importRoom';
import { cardHeight, CARD_GAP, CARD_W, placeKindId } from '../studioFind';
import { freeName } from '../../reorg/projects/projectGuideActs';
import { drawn } from './picture';
import { figureLine, type PlanPicture } from './plan';
import { takeTags } from './scrivRtf';
import type { PlanPage, ScrivPlan, ScrivProject } from './scriv';
import { MAX_FILE } from './zipRead';

export interface ScrivMade { drawerId: string; newDrawer: boolean; setIds: string[]; entryIds: string[]; refs: string[]; lostPictures: number; openId: string | null }
/** The names the Boards are given. */
export interface ScrivNames { notes: string; research: string }

/** The Project the new Pages go into: the one the Doc she chose is in, or the Project the window's line names; else (on its own) a new one named for her project. */
export function destination(into: string, name: string): { drawer: Drawer | null; name: string } {
  const at = getProject(into)?.drawerId ?? into;
  const drawer = (at && getDrawer(at)) || null;
  return { drawer: drawer && !drawer.deletedAt ? drawer : null, name: drawer && !drawer.deletedAt ? drawer.name : freeName(name, getDrawers().map((d) => d.name)) };
}

/** Whether it fits in the room left on this device (store/importRoom.ts). */
export async function roomForScriv(project: ScrivProject, plan: ScrivPlan): Promise<boolean> {
  const docs = [...plan.sections, ...plan.pages], cards = plan.boards.flatMap((b) => b.cards);
  const words = [...docs, ...cards].map((d) => d.text).concat(plan.rows.map((r) => r.synopsis), plan.notes.map((n) => n.text)).reduce((n, s) => n + s.length * 2, 0);
  const held = [...docs, ...cards].flatMap((d) => d.pictures).reduce((n, p) => n + p.data.length, 0);
  const files = [...docs, ...cards].flatMap((d) => (d.image ? [d.image] : [])).concat(plan.research.map((r) => r.path));
  const sizes = await Promise.all(files.map((path) => project.folder.size(path)));
  return roomForBytes(words + held + sizes.reduce((n, s) => n + s, 0));
}

const TYPES: Record<string, string> = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', bmp: 'image/bmp', tif: 'image/tiff', tiff: 'image/tiff' };
type Range = { n: number; start: number; end: number };

/** No more than one empty line together and none at either end; the comments' places move with the words. */
function squeezed(text: string, ranges: Range[]): { text: string; ranges: Range[] } {
  const keep = new Uint8Array(text.length).fill(1);
  for (let i = 0, run = 0; i < text.length; i += 1) { run = text[i] === '\n' ? run + 1 : 0; if (run > 2) keep[i] = 0; }
  for (let i = 0; i < text.length && text[i] === '\n'; i += 1) keep[i] = 0;
  for (let i = text.length - 1; i >= 0 && text[i] === '\n'; i -= 1) keep[i] = 0;
  const at = new Uint32Array(text.length + 1);
  let out = '';
  for (let i = 0, j = 0; i < text.length; i += 1) { at[i] = j; if (keep[i]) { out += text[i]; j += 1; } }
  at[text.length] = out.length;
  return { text: out, ranges: ranges.map((r) => ({ n: r.n, start: at[r.start], end: at[r.end] })).filter((r) => r.end > r.start) };
}

/** `tick` is told how far the making is, now and then, and awaited so the screen can draw it. */
export async function makeScriv(project: ScrivProject, plan: ScrivPlan, projectId: string, names: ScrivNames, tick: (made: number, of: number) => Promise<void>): Promise<ScrivMade> {
  const start = Date.now(), now = new Date(start).toISOString();
  const dest = destination(projectId, plan.name);
  const drawer = dest.drawer ?? createDrawer(dest.name);
  const made: ScrivMade = { drawerId: drawer.id, newDrawer: !dest.drawer, setIds: [], entryIds: [], refs: [], lostPictures: 0, openId: null };
  const of = plan.sections.length + plan.pages.length + plan.research.length + plan.boards.reduce((n, b) => n + b.cards.length, 0) + plan.notes.length;
  let done = 0, ticks = 0;
  const step = async () => { done += 1; if (done - ticks >= 20 || done === of) { ticks = done; await tick(done, of); } };
  let born = 0;
  const bornAt = () => new Date(start + (born += 1)).toISOString();

  /** A picture from her project's folder. */
  const fromFolder = async (path: string): Promise<PlanPicture | null> => {
    const data = await project.folder.read(path, MAX_FILE).catch(() => null);
    return data ? { data, type: TYPES[path.slice(path.lastIndexOf('.') + 1).toLowerCase()] ?? 'image/png', w: 0, h: 0, caption: '', note: '', alt: '' } : null;
  };
  const keep = async (p: PlanPicture | null): Promise<{ ref: string; w: number; h: number } | null> => {
    const got = p ? await drawn(p) : null;
    const added = got ? await addFile(got.blob, 'picture') : null;
    if (!added?.ok) { made.lostPictures += 1; return null; }
    made.refs.push(added.ref);
    return { ref: added.ref, w: got!.w, h: got!.h };
  };

  /** A document as the Page keeps it: each picture's line where it stood (else its caption), the comments as marks on their words. One too long for a mark, or past the Page's count, goes to the Notes. */
  const overflow: Array<{ name: string; text: string }> = [];
  const page = async (p: PlanPage): Promise<{ text: string; marks: Stored[] }> => {
    let text = p.text;
    const pictures = [...p.pictures];
    if (p.image) { const from = await fromFolder(p.image); if (from) { pictures.push(from); text += `\n\n\u0001${pictures.length - 1}\u0001`; } else made.lostPictures += 1; }
    for (const [n, pic] of pictures.entries()) {
      const kept = await keep(pic);
      const line = kept ? figureLine(kept.ref.slice('file:'.length), { ...pic, w: kept.w, h: kept.h }) : [pic.caption, pic.note].filter(Boolean).join('\n\n');
      text = text.split(`\u0001${n}\u0001`).join(line);
    }
    const taken = takeTags(text);
    const clean = squeezed(taken.text, taken.ranges);
    let marks: Stored[] = [];
    for (const r of clean.ranges) {
      const body = p.comments[r.n]?.trim();
      if (!body) continue;
      const short = body.length > NOTE_CAP ? `${body.slice(0, NOTE_CAP - 1)}…` : body;
      const next = addMark(marks, makeMark(clean.text, r.start, r.end, 1, generateId(), now, short));
      if (next === marks || short !== body) overflow.push({ name: p.name, text: body });
      marks = next;
    }
    return { text: clean.text, marks };
  };
  const settings = (name: string, level: number, marks: Stored[]) => ({ ...bornPageSettings(), ...(name ? { name } : {}), ...(level ? { level: level as 1 | 2 } : {}), ...(marks.length ? { marks } : {}) });
  const save = (e: Omit<JournalEntry, 'source' | 'origin' | 'createdAt' | 'updatedAt'>) => {
    const at = bornAt();
    saveJournalEntry({ ...e, source: 'page', origin: 'project', createdAt: at, updatedAt: at });
    made.entryIds.push(e.id);
    made.openId ??= e.id;
  };

  // the Draft: a new Page of the Project, a Section each
  const sectionIds: string[] = [];
  if (plan.sections.length) {
    const doc = createSet(drawer.id, plan.name);
    made.setIds.push(doc.id);
    for (const [i, s] of plan.sections.entries()) {
      const got = await page(s);
      const id = generateId();
      save({ id, text: got.text, projectId: doc.id, pageType: 'manuscript', pageSettings: settings(s.name, s.level, got.marks), orderIndex: i, importedAt: now });
      sectionIds.push(id);
      await step();
    }
  }

  // everything else goes where the Project keeps each Page on its own
  let holder: Project | null = null, order: number | undefined;
  const loose = (): Project => {
    if (holder) return holder;
    holder = setsOfDrawer(drawer.id).find(isAutoSet) ?? null;
    if (!holder) {
      const id = `auto-set-${drawer.id}`;   // as ensureSet makes it (store/place.ts), which would hand back the new Page's set here
      saveProject({ id, title: drawer.name, type: 'creative', storyPlanId: null, drawerId: drawer.id, createdAt: now, updatedAt: now });
      made.setIds.push(id);
      holder = getProject(id) as Project;
    }
    // after what is there, by the order numbers where they all have one
    const there = getBinderPages(holder.id);
    order = there.every((e) => e.orderIndex !== undefined) ? there.reduce((m, e) => Math.max(m, e.orderIndex! + 1), 0) : undefined;
    return holder;
  };
  const placed = () => { const home = loose().id; const at = order; if (order !== undefined) order += 1; return { projectId: home, ...(at !== undefined ? { orderIndex: at } : {}) }; };

  for (const p of plan.pages) {
    const got = await page(p);
    save({ id: generateId(), text: got.text, pageType: p.research ? 'research' : 'note', pageSettings: settings(p.name, 0, got.marks), importedAt: now, ...placed() });
    await step();
  }

  // the Plan of the new Page (its first Section's): a row a Section, joined to it
  if (plan.rows.length && sectionIds.length) {
    const board = getOrCreatePlanBoard(sectionIds[0]);
    if (board) {
      made.entryIds.push(board.id);
      const boxes: Box[] = [], links: PageLink[] = [], above: string[] = [];
      plan.rows.forEach((r, i) => {
        const id = generateId();
        const level = Math.min(r.level, above.length);
        const parentId = level ? above[level - 1] : undefined;
        above.length = level;
        above.push(id);
        boxes.push({ id, kind: 'text', x: level ? 0.4 : 0.05, y: 0.07 + i * 0.14, w: 0.3, h: 0.12, z: i + 1, seq: i, text: [r.name, r.synopsis].filter(Boolean).join('\n'), updatedAt: now, ...(parentId ? { parentId } : {}) });
        links.push({ id: generateId(), aEntryId: board.id, aBoxId: id, bEntryId: sectionIds[i], createdAt: now, updatedAt: now });
      });
      saveJournalEntry({ ...getJournalEntry(board.id)!, boxes, pageLinks: links });
    }
  }

  /** Cards in columns, each in the shortest one, none on another. A picture stands above its Card's words. */
  const columns = (cards: Array<{ text: string; kept?: { ref: string; w: number; h: number } | null; kind?: string }>, width: number, from: Box[]): Box[] => {
    const across = Math.max(1, Math.floor((1 - CARD_GAP) / (width + CARD_GAP)));
    const bottom = Array<number>(across).fill(CARD_GAP);
    return from.concat(cards.map((c, i): Box => {
      const col = bottom.indexOf(Math.min(...bottom));
      const h = (c.kept ? width * (c.kept.h / c.kept.w) + 0.02 : 0) + (c.text ? cardHeight(c.text) : 0);
      const box: Box = { id: generateId(), kind: 'text', x: CARD_GAP + col * (width + CARD_GAP), y: bottom[col], w: width, h, z: i + 1, text: c.text, updatedAt: now, ...(c.kind ? { cardKind: c.kind } : {}), ...(c.kept ? { file: c.kept.ref } : {}) };
      bottom[col] += h + CARD_GAP * 2;
      return box;
    }));
  };
  const board = (name: string, boxes: Box[]) => save({ id: generateId(), text: name, pageType: 'board', boxes, ...placed() });

  // her World: a Board a folder, a Person or a Place a document
  for (const b of plan.boards) {
    const kinds = b.kind === 'person' ? withPeopleKinds([], deskTerm, now) : withPlaces([], deskTerm, now);
    const kind = b.kind === 'person' ? 'person' : placeKindId(kinds);
    const cards: Array<{ text: string; kept?: { ref: string; w: number; h: number } | null; kind?: string }> = [];
    for (const c of b.cards) {
      const pictures = [...c.pictures];
      if (c.image) { const from = await fromFolder(c.image); if (from) pictures.push(from); else made.lostPictures += 1; }
      const [first, ...more] = pictures;
      cards.push({ text: [c.name, c.text].filter(Boolean).join('\n\n'), kept: first ? await keep(first) : null, kind });
      for (const pic of more) { const kept = await keep(pic); if (kept) cards.push({ text: c.name, kept }); }
      await step();
    }
    board(b.name, columns(cards, CARD_W, kinds));
  }

  // the documents' own notes, and any comment too long for its place
  const notes = [...plan.notes, ...overflow];
  if (notes.length) {
    board(names.notes, columns(notes.map((n) => ({ text: [n.name, n.text].filter(Boolean).join('\n\n') })), CARD_W, []));
    for (let i = 0; i < plan.notes.length; i += 1) await step();
  }

  const pictures: Array<{ text: string; kept: { ref: string; w: number; h: number } | null }> = [];
  for (const r of plan.research) {
    const kept = await keep(await fromFolder(r.path));
    if (kept) pictures.push({ text: r.name, kept });
    await step();
  }
  if (pictures.length) board(names.research, columns(pictures, 0.3, []));

  flushNow();
  return made;
}

/** Everything the import made goes to the Trash (the new Page's set and the Project with it, if it made them), and the pictures it kept are taken back. */
export async function undoScriv(made: ScrivMade): Promise<void> {
  for (const id of made.entryIds) softDeleteEntry(id);
  for (const id of made.setIds) softDeleteProject(id);
  if (made.newDrawer) softDeleteDrawer(made.drawerId);
  flushNow();
  for (const ref of made.refs) await removeFile(ref);
}
