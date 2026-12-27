// IMPORT A DRAFT OPENS A FILE, THE MAKING (EXPORT; Fable's import-file-brief-dec24.md). What plan.ts planned is made as the paste makes it (the three kinds of Page, `importedAt`), one Section for each
// chapter. Nothing new is saved: Pages, Sections, notes, lists and Figures are the ones she makes by hand. The file itself is not kept. Undo puts what this made in the Trash and takes its pictures back.
import type { JournalEntry, Project } from '../../types';
import { createProject, flushNow, generateId, getBinderPages, getProject, isAutoSet, saveJournalEntry, softDeleteEntry, softDeleteProject } from '../persistence';
import { addFile, removeFile } from '../files';
import { bornPageSettings } from '../pageDefaults';
import { createSet } from '../place';
import { roomForBytes } from '../importRoom';
import { drawn } from './picture';
import { figureLine, type ImportPlan, type PlanSection } from './plan';

export type ImportKind = Extract<NonNullable<JournalEntry['pageType']>, 'manuscript' | 'research' | 'note'>;
/** `projectId` null: one Page that stands on its own, as + New makes one there. */
export interface Made { projectId: string | null; newProject: boolean; entryIds: string[]; refs: string[]; lostPictures: number }

/** Where it goes: a set she chose (a Doc, or a Project's holder of single Pages), a new Doc in a Project (a Drawer), or null: on its own. */
export type Into = string | { drawer: string } | null;

/** Whether it fits in the room left on this device (store/importRoom.ts). */
export const roomFor = (plan: ImportPlan): Promise<boolean> =>
  roomForBytes(plan.sections.reduce((n, s) => n + s.text.length * 2 + s.pictures.reduce((m, p) => m + p.data.length, 0), 0));

/** A Project's app-made holder keeps each of its Pages as a Doc of its own, so a file with chapters goes into a new Doc there; a Doc she chose takes them as more Sections. */
export const makesDoc = (plan: ImportPlan, projectId: string): boolean => isAutoSet(getProject(projectId)) && (plan.sections.length > 1 || !!plan.sections[0]?.name);

/** The Section's words with each kept picture's line where it stood; a picture that could not be kept leaves its caption, as words. */
async function withPictures(s: PlanSection, made: Made): Promise<string> {
  let text = s.text;
  for (const [n, p] of s.pictures.entries()) {
    const got = await drawn(p);
    const added = got ? await addFile(got.blob, 'picture') : null;
    let line = '';
    if (added?.ok) { made.refs.push(added.ref); line = figureLine(added.ref.slice('file:'.length), { ...p, w: got!.w, h: got!.h }); }
    if (!line) { made.lostPictures += 1; line = [p.caption, p.note].filter(Boolean).join('\n\n'); }
    text = text.split(`\u0001${n}\u0001`).join(line);
  }
  // (a Title Page's blank lines are places on its sheet: they stay as the file had them)
  return s.titlePage ? text.replace(/\n+$/, '') : text.replace(/\n{3,}/g, '\n\n').replace(/^\n+|\n+$/g, '');
}

/** `tick` is told how many Sections are made, and awaited so the screen can draw it. */
export async function makeFile(plan: ImportPlan, into: Into, kind: ImportKind, tick: (made: number) => Promise<void>): Promise<Made> {
  const target = typeof into === 'string' ? getProject(into) as Project : null;
  const newProject = typeof into === 'string' ? makesDoc(plan, into) : into ? true : plan.sections.length > 1 || !!plan.sections[0]?.name;
  const title = plan.title ?? plan.fileName;
  const drawer = into && typeof into !== 'string' ? into.drawer : target?.drawerId;
  const home = !newProject ? target : drawer ? createSet(drawer, title) : createProject(title, 'creative');
  const made: Made = { projectId: home?.id ?? null, newProject, entryIds: [], refs: [], lostPictures: 0 };
  // after the Sections that are there: by their order numbers where they all have one, else by the time of their making (a pasted Page has no number, and a numbered one would stand before it)
  const there = home ? getBinderPages(home.id) : [];
  const numbered = there.every((e) => e.orderIndex !== undefined);
  let next = numbered ? there.reduce((m, e) => Math.max(m, e.orderIndex! + 1), 0) : 0;
  const start = Date.now();
  for (const [i, s] of plan.sections.entries()) {
    const at = new Date(start + i).toISOString();
    const entry: JournalEntry = {
      id: generateId(),
      text: await withPictures(s, made),
      projectId: home?.id ?? null,
      pageType: kind,
      source: 'page',
      origin: home ? 'project' : 'loose',
      pageSettings: { ...bornPageSettings(), ...(s.name ? { name: s.name } : {}), ...(s.level ? { level: s.level } : {}), ...(s.titlePage ? { template: 'title' as const } : {}) },
      ...(numbered ? { orderIndex: next } : {}),
      importedAt: at,
      createdAt: at,
      updatedAt: at,
    };
    next += 1;
    saveJournalEntry(entry);
    made.entryIds.push(entry.id);
    await tick(i + 1);
  }
  flushNow();
  return made;
}

/** Words she pasted with no Project to go into: one Page of her own, as + New makes one. */
export function makePasted(text: string): string {
  const at = new Date().toISOString(), id = generateId();
  saveJournalEntry({ id, text, projectId: null, pageType: 'manuscript', source: 'page', origin: 'loose', pageSettings: bornPageSettings(), importedAt: at, createdAt: at, updatedAt: at });
  return id;
}

/** Everything the import made goes to the Trash (a new Doc with it), and the pictures it kept are taken back. */
export async function undoFile(made: Made): Promise<void> {
  for (const id of made.entryIds) softDeleteEntry(id);
  if (made.newProject && made.projectId) softDeleteProject(made.projectId);
  flushNow();
  for (const ref of made.refs) await removeFile(ref);
}
