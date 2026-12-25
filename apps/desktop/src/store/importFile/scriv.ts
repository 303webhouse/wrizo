// IMPORT A DRAFT OPENS A SCRIVENER PROJECT: WHAT IT HOLDS AND WHAT IT WILL MAKE (EXPORT; Fable's scrivener-import-brief-dec24.md). The folder is read once, each document through scrivRtf.ts; planScriv
// then says what would be made of it, with her choice for each folder outside the Draft. Nothing is made here (store/importFile/scrivMake.ts makes it) and nothing is stored.
//   the Draft            one new Page named for the project: each folder a Section, each document under it a Section one level down, in the binder's order
//   synopses             its Plan: a row a Section, tied to it
//   document notes       Cards on a Board called Notes, each under its document's name
//   Characters, Places   Cards in her World: a Person or a Place each (her choice for each folder)
//   Research, the rest   a Page each for its documents; pictures on a Board called Research
import { wordCount } from '../wordCount';
import type { ParseXml } from './docx';
import { figureLine, pageText, type PlanPicture } from './plan';
import { openProject, type ProjectFolder, type ScrivGiven } from './scrivFolder';
import { readDoc, takeTags, type DocRead } from './scrivRtf';
import { decodeText, readBinder, readComments, readLinks, readStyles, type BinderItem, type Style } from './scrivx';
import type { Block, ReadFile, Run } from './types';
import { MAX_FILE } from './zipRead';

export type Choice = 'pages' | 'people' | 'places' | 'leave';
export const CHOICES: readonly Choice[] = ['pages', 'people', 'places', 'leave'];

export interface ScrivDoc {
  /** her title, else the first words of its synopsis or text; '' where there are none */
  name: string;
  read: ReadFile | null;
  comments: string[];
  synopsis: string;
  notes: string;
  /** an Image item: its file */
  image: string | null;
  /** in the Draft: how deep */
  level: 0 | 1 | 2;
  folder: boolean;
  /** a PDF or a web page: only its synopsis and notes come */
  left: boolean;
}
export interface ScrivFolder { key: string; name: string; guess: Choice; research: boolean; docs: ScrivDoc[] }
/** What stays behind, each counted from the project. */
export interface ScrivBehind {
  trash: number; snapshots: number; labels: number; keywords: number; collections: number; targets: boolean;
  pdfs: number; templates: number; other: number; unreadable: number; fonts: boolean; linkedPictures: number; pictures: number;
}
export interface ScrivProject {
  name: string;
  folder: ProjectFolder;
  draft: ScrivDoc[];
  folders: ScrivFolder[];
  loose: ScrivDoc[];
  documents: number; folderCount: number; words: number;
  behind: ScrivBehind;
  outOfCompile: number;
}

export interface PlanPage { name: string; text: string; words: number; pictures: PlanPicture[]; comments: string[]; image: string | null }
export interface ScrivPlan {
  name: string;
  /** the Draft, as the Sections of one new Page */
  sections: Array<PlanPage & { level: 0 | 1 | 2 }>;
  /** the Plan: a row a Section, when the project has synopses */
  rows: Array<{ name: string; synopsis: string; level: number }>;
  /** the Cards of the Board called Notes */
  notes: Array<{ name: string; text: string }>;
  /** her World: a Board a folder */
  boards: Array<{ name: string; kind: 'person' | 'place'; cards: Array<{ text: string; name: string; pictures: PlanPicture[]; image: string | null }> }>;
  /** a Page each, outside the Draft */
  pages: Array<PlanPage & { research: boolean }>;
  /** the picture files for the Board called Research */
  research: Array<{ name: string; path: string }>;
  footnotes: number; commentCount: number; words: number;
}

const DOC_LIMIT = MAX_FILE;
const PEOPLE = /^\s*(?:characters?|cast|people)\s*$/i, PLACES = /^\s*(?:places?|locations?|settings?)\s*$/i;
const KNOWN = new Set(['DraftFolder', 'ResearchFolder', 'TrashFolder', 'Folder', 'Text', 'Image', 'PDF', 'WebArchive']);
const isFolder = (t: string): boolean => t === 'Folder' || t === 'ResearchFolder' || t === 'DraftFolder';
const guessOf = (title: string): Choice => (PEOPLE.test(title) ? 'people' : PLACES.test(title) ? 'places' : 'pages');
const firstWords = (s: string): string => {
  const line = s.trim().split('\n')[0].replace(/\s+/g, ' ').trim();
  if (line.length <= 60) return line;
  const cut = line.slice(0, 61).lastIndexOf(' ');
  return `${line.slice(0, cut > 20 ? cut : 60)}…`;
};
/** A document's words as plain lines, for a Card or a name: its footnotes in brackets where they stood, and its comments after their words. */
export function plainOf(read: ReadFile | null, comments: readonly string[]): string {
  if (!read) return '';
  const said = (runs: readonly Run[]): string => runs.map((r) => (r.note !== undefined ? ` (${(read.notes.get(r.note)?.runs ?? []).map((x) => x.t).join('').trim()})` : r.t)).join('');
  const lines = read.blocks.map((b: Block) => {
    if (b.kind === 'picture') return '';
    if (b.kind === 'table') return b.rows.map((r) => r.map((c) => said(c).trim()).join(' · ')).join('\n');
    const it = b.item;
    return `${it ? `${'\t'.repeat(Math.min(5, it.level))}${it.num ? `${it.num.n}. ` : '• '}` : ''}${said(b.runs)}`;
  });
  const { text, ranges } = takeTags(lines.filter((l) => l !== '').join('\n'));
  let out = text;
  for (const r of [...ranges].sort((a, b) => b.end - a.end)) if (comments[r.n]) out = `${out.slice(0, r.end)} [${comments[r.n]}]${out.slice(r.end)}`;
  return out.trim();
}
/** The words of her document, without its notes and comments. */
const wordsOf = (read: ReadFile | null): number => {
  if (!read) return 0;
  const said = (runs: readonly Run[]) => takeTags(runs.map((r) => r.t).join('')).text;
  return read.blocks.reduce((n, b) => n + (b.kind === 'p' ? wordCount(said(b.runs)) : b.kind === 'table' ? b.rows.flat().reduce((m, c) => m + wordCount(said(c)), 0) : 0), 0);
};

/** `tick` is told how many documents are read, now and then, and awaited so the screen can draw it. */
export async function readProject(given: ScrivGiven, opts: { parse?: ParseXml; tick?: (done: number, of: number) => Promise<void> } = {}): Promise<ScrivProject> {
  const folder = await openProject(given);
  const binder = readBinder((await folder.read(folder.binder, 64 * 1024 * 1024))!, opts.parse);
  const styleFile = await folder.read('Files/styles.xml', 16 * 1024 * 1024);
  const styles: Map<string, Style> = styleFile ? readStyles(styleFile, opts.parse) : new Map();

  // the pictures and the PDFs kept beside the text, by their item's id
  const images = new Map<string, string>();
  for (const p of folder.paths) {
    const m = /^Files\/(?:Data\/([^/]+)\/content|Docs\/([^/._]+))\.(?:png|jpe?g|gif|bmp|webp|tiff?)$/i.exec(p);
    if (m) images.set((m[1] ?? m[2]).toUpperCase(), p);
  }

  const behind: ScrivBehind = {
    trash: 0, snapshots: folder.paths.filter((p) => /^Snapshots\/.*\.rtf$/i.test(p)).length, labels: 0, keywords: binder.keywords, collections: binder.collections, targets: binder.targets,
    pdfs: 0, templates: 0, other: 0, unreadable: 0, fonts: false, linkedPictures: 0, pictures: 0,
  };
  let documents = 0, folderCount = 0, outOfCompile = 0;
  const jobs: Array<{ item: BinderItem; doc: ScrivDoc }> = [];
  const counted = (items: BinderItem[]): number => items.reduce((n, i) => n + 1 + counted(i.children), 0);
  const tally = (item: BinderItem, inDraft: boolean): void => {
    if (item.type === 'Folder') folderCount += 1; else if (!isFolder(item.type)) documents += 1;
    if ((item.label !== -1 && binder.labels.has(item.label)) || (item.status !== -1 && binder.statuses.has(item.status))) behind.labels += 1;
    if (item.target) behind.targets = true;
    if (item.type === 'PDF' || item.type === 'WebArchive') behind.pdfs += 1;
    else if (!KNOWN.has(item.type)) behind.other += 1;
    if (inDraft && binder.compileKept && !item.compile) outOfCompile += 1;
  };
  const doc = (item: BinderItem, level: number): ScrivDoc => {
    const d: ScrivDoc = { name: item.title, read: null, comments: [], synopsis: '', notes: '', image: null, level: Math.min(2, level) as 0 | 1 | 2, folder: isFolder(item.type), left: item.type === 'PDF' || item.type === 'WebArchive' };
    jobs.push({ item, doc: d });
    return d;
  };

  const draft: ScrivDoc[] = [], folders: ScrivFolder[] = [], loose: ScrivDoc[] = [];
  const walkDraft = (item: BinderItem, level: number): void => {
    tally(item, true);
    draft.push(doc(item, level));
    for (const c of item.children) walkDraft(c, level + 1);
  };
  /** A folder outside the Draft: its documents, and a folder of people or places inside it on its own line. */
  const walkFolder = (item: BinderItem, research: boolean, into: ScrivFolder): void => {
    for (const c of item.children) {
      if (binder.template && c.id === binder.template) { behind.templates += counted(c.children); continue; }
      tally(c, false);
      if (isFolder(c.type) && guessOf(c.title) !== 'pages' && guessOf(c.title) !== into.guess) {
        const own: ScrivFolder = { key: c.id, name: c.title, guess: guessOf(c.title), research, docs: [doc(c, 0)] };
        folders.push(own);
        walkFolder(c, research, own);
        continue;
      }
      into.docs.push(doc(c, 0));
      walkFolder(c, research, into);
    }
  };
  for (const item of binder.items) {
    if (item.type === 'TrashFolder') { behind.trash += counted(item.children); continue; }
    if (binder.template && item.id === binder.template) { behind.templates += counted(item.children); continue; }
    if (item.type === 'DraftFolder') {
      // the Draft folder is the Page itself; words of its own open it
      draft.push(doc(item, 0));
      for (const c of item.children) walkDraft(c, 0);
      continue;
    }
    tally(item, false);
    if (isFolder(item.type) || item.children.length) {
      const research = item.type === 'ResearchFolder';
      const own: ScrivFolder = { key: item.id, name: item.title, guess: research ? 'pages' : guessOf(item.title), research, docs: [doc(item, 0)] };
      folders.push(own);
      walkFolder(item, research, own);
    } else loose.push(doc(item, 0));
  }

  // each document's files, read a few at a time and each in turn taken apart
  const get = async (path: string): Promise<Uint8Array | null> => (folder.has(path) ? folder.read(path, DOC_LIMIT) : null);
  const either = async (a: string, b: string): Promise<Uint8Array | null> => (await get(a)) ?? get(b);
  let shown = Date.now();
  for (let from = 0; from < jobs.length; from += 16) {
    const batch = jobs.slice(from, from + 16);
    const files = await Promise.all(batch.map(async ({ item }) => {
      const id = item.id;
      if (!id) return null;
      const data = `Files/Data/${id}/`, docs = `Files/Docs/${id}`;
      const [text, synopsis, notes, comments, links, styleList] = await Promise.all([
        either(`${data}content.rtf`, `${docs}.rtf`),
        either(`${data}synopsis.txt`, `${docs}_synopsis.txt`),
        either(`${data}notes.rtf`, `${docs}_notes.rtf`),
        either(`${data}content.comments`, `${docs}.comments`),
        get(`${docs}.links`),
        get(`${data}content.styles`),
      ]);
      return { text, synopsis, notes, comments, links, styleList };
    }));
    for (const [k, { item, doc: d }] of batch.entries()) {
      const f = files[k];
      if (!f) continue;
      d.synopsis = f.synopsis ? decodeText(f.synopsis).trim() : '';
      const side = {
        linked: f.comments ? readComments(f.comments, opts.parse) : new Map(),
        ranged: f.links ? readLinks(f.links, opts.parse) : [],
        styles: f.styleList ? decodeText(f.styleList).split(',').map((s) => styles.get(s.trim().toUpperCase())) : [],
      };
      const reads = async (bytes: Uint8Array | null, with_: typeof side): Promise<DocRead | null> => {
        if (!bytes) return null;
        try {
          const got = await readDoc(bytes, with_);
          const b = got.read.behind;
          behind.fonts ||= b.fonts; behind.linkedPictures += b.linkedPictures; behind.pictures += b.pictures;
          return got;
        } catch { behind.unreadable += 1; return null; }
      };
      if (!d.left) {
        const got = await reads(f.text, side);
        if (got) { d.read = got.read; d.comments = got.comments; }
        d.image = !got && images.has(item.id.toUpperCase()) ? images.get(item.id.toUpperCase())! : null;
      }
      const noted = await reads(f.notes, { linked: new Map(), ranged: [], styles: [] });
      if (noted) d.notes = plainOf(noted.read, noted.comments);
      if (!d.name) d.name = firstWords(d.synopsis) || firstWords(plainOf(d.read, []));
    }
    if (opts.tick && Date.now() - shown > 80) { await opts.tick(Math.min(jobs.length, from + 16), jobs.length); shown = Date.now(); }
  }
  const all = [...draft, ...folders.flatMap((x) => x.docs), ...loose];
  return { name: folder.name, folder, draft, folders, loose, documents, folderCount, words: all.reduce((n, d) => n + wordsOf(d.read), 0), behind, outOfCompile };
}

/** What a document would be as a Page's words (the comments' ends still in them; scrivMake.ts takes them out once the pictures are placed). */
function pageOf(d: ScrivDoc, keepPictures: boolean): PlanPage {
  if (!d.read) return { name: d.name, text: '', words: 0, pictures: [], comments: d.comments, image: keepPictures ? d.image : null };
  const made = pageText(d.read, keepPictures);
  const seen = takeTags(made.text).text.replace(/\u0001(\d+)\u0001/g, (_, n: string) => figureLine('0'.repeat(32), made.pictures[Number(n)]));
  return { name: d.name, text: made.text, words: wordCount(seen), pictures: made.pictures, comments: d.comments, image: null };
}
/** A document with nothing in it at all (no words, no picture, no synopsis, no notes). */
const empty = (d: ScrivDoc): boolean => !d.synopsis && !d.notes && !d.image && (!d.read || !d.read.blocks.length);
/** The pictures inside a document's words. */
const picturesOf = (d: ScrivDoc, keepPictures: boolean): PlanPicture[] => (!keepPictures || !d.read ? [] : d.read.blocks.flatMap((b) => (b.kind === 'picture' && b.data ? [{ data: b.data, type: b.type, w: b.w, h: b.h, caption: '', note: '', alt: b.alt }] : [])));

export function planScriv(project: ScrivProject, choices: ReadonlyMap<string, Choice>, keepPictures: boolean): ScrivPlan {
  const notes: ScrivPlan['notes'] = [];
  const note = (d: ScrivDoc, synopsis: boolean): void => {
    const text = [synopsis ? d.synopsis : '', d.notes].filter(Boolean).join('\n\n');
    if (text) notes.push({ name: d.name, text });
  };
  // the Draft: a Draft folder with no words of its own makes no Section of its own
  const draft = project.draft.filter((d, i) => !d.left && !(i === 0 && d.folder && empty(d)));
  const sections = draft.map((d) => ({ ...pageOf(d, keepPictures), level: d.level }));
  for (const d of project.draft) note(d, d.left);
  // a name that only came from the synopsis says nothing the synopsis does not: that row carries the synopsis alone
  const rows = draft.some((d) => d.synopsis) ? draft.map((d) => ({ name: d.synopsis && d.name === firstWords(d.synopsis) ? '' : d.name, synopsis: d.synopsis, level: d.level })) : [];

  const boards: ScrivPlan['boards'] = [], pages: ScrivPlan['pages'] = [], research: ScrivPlan['research'] = [];
  const page = (d: ScrivDoc, inResearch: boolean): void => {
    if (d.left) { note(d, true); return; }
    // a folder with no words of its own is only where its documents stood
    if (d.folder && empty({ ...d, synopsis: '', notes: '' })) { note(d, true); return; }
    note(d, true);
    if (d.image) { if (keepPictures) research.push({ name: d.name, path: d.image }); return; }
    pages.push({ ...pageOf(d, keepPictures), research: inResearch });
  };
  for (const f of project.folders) {
    const choice = choices.get(f.key) ?? f.guess;
    if (choice === 'leave') continue;
    if (choice === 'pages') { for (const d of f.docs) page(d, f.research); continue; }
    const cards = f.docs.flatMap((d) => {
      note(d, false);
      if (d.left || (d.folder && empty({ ...d, notes: '' }))) return [];
      const words = plainOf(d.read, d.comments);
      return [{ name: d.name, text: [d.synopsis, words].filter(Boolean).join('\n\n'), pictures: picturesOf(d, keepPictures), image: keepPictures ? d.image : null }];
    });
    if (cards.length) boards.push({ name: f.name, kind: choice === 'people' ? 'person' : 'place', cards });
  }
  for (const d of project.loose) page(d, false);

  const all = [...sections, ...pages];
  const footnotes = [...draft, ...project.folders.flatMap((f) => ((choices.get(f.key) ?? f.guess) === 'pages' ? f.docs : [])), ...project.loose]
    .reduce((n, d) => n + (d.read ? d.read.blocks.reduce((m, b) => m + (b.kind === 'p' ? b.runs.filter((r) => r.note !== undefined && d.read!.notes.has(r.note)).length : 0), 0) : 0), 0);
  return {
    name: project.name, sections, rows, notes, boards, pages, research, footnotes,
    commentCount: all.reduce((n, p) => n + takeTags(p.text).ranges.length, 0),
    words: all.reduce((n, p) => n + p.words, 0) + boards.reduce((n, b) => n + b.cards.reduce((m, c) => m + wordCount(c.text), 0), 0),
  };
}
