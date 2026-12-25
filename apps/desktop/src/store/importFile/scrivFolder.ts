// IMPORT A DRAFT OPENS A SCRIVENER PROJECT: THE FOLDER (EXPORT; Fable's scrivener-import-brief-dec24.md). A .scriv is a folder: she gives it with the folder chooser, drops it on the screen, or gives a zip
// of it (Scrivener's own backups are zips). Each way comes to the same thing: the names of the files in it, and each file read only when it is wanted. Nothing is run and nothing is asked for from an address.
import { openZipBlob } from './zipRead';
import { Refusal } from './types';

/** A dropped folder as the browser hands it over (FileSystemEntry), no more of it than is used here. */
export interface DroppedEntry {
  isFile: boolean;
  isDirectory: boolean;
  name: string;
  file?: (ok: (f: File) => void, no: (e: unknown) => void) => void;
  createReader?: () => { readEntries: (ok: (list: DroppedEntry[]) => void, no: (e: unknown) => void) => void };
}
/** What she gave: the chooser's files (their paths in the folder), a dropped folder, a zip, or the .scrivx alone. */
export type ScrivGiven = { kind: 'files'; files: readonly File[] } | { kind: 'dir'; entry: DroppedEntry } | { kind: 'zip'; file: Blob; name: string } | { kind: 'alone'; name: string };

interface Held { path: string; size: () => Promise<number>; bytes: (limit: number) => Promise<Uint8Array> }
/** The project's folder: every file in it by its path from there, with forward slashes. */
export interface ProjectFolder {
  /** the project's name: the .scrivx's, without its ending */
  name: string;
  /** the .scrivx's path */
  binder: string;
  paths: readonly string[];
  has: (path: string) => boolean;
  /** the file's bytes, or null where there is none (a document never written in has none) */
  read: (path: string, limit: number) => Promise<Uint8Array | null>;
  size: (path: string) => Promise<number>;
}

const MANY = 100_000, DEEP = 32;
/** A Mac's zip carries a shadow of each file beside it; neither it nor the folder it is kept in is her project. */
const shadow = (path: string): boolean => /(^|\/)__MACOSX\//.test(path) || /(^|\/)\._/.test(path);

const ofFile = (path: string, f: () => Promise<File>): Held => ({
  path,
  size: async () => (await f()).size,
  bytes: async (limit) => {
    const file = await f();
    if (file.size > limit) throw new Refusal('importTooBig');
    return new Uint8Array(await file.arrayBuffer());
  },
});

async function dropped(entry: DroppedEntry, prefix: string, out: Held[], depth: number): Promise<void> {
  if (entry.isFile) {
    if (out.length >= MANY) throw new Refusal('importTooBig');
    out.push(ofFile(prefix + entry.name, () => new Promise<File>((ok, no) => entry.file!(ok, no))));
    return;
  }
  if (!entry.isDirectory || depth > DEEP) return;
  const reader = entry.createReader!();
  // the browser hands a folder's names over a hundred at a time, and an empty list says that is all
  for (;;) {
    const batch = await new Promise<DroppedEntry[]>((ok, no) => reader.readEntries(ok, no));
    if (!batch.length) break;
    for (const e of batch) await dropped(e, `${prefix}${entry.name}/`, out, depth + 1);
  }
}

/** The files of what she gave, as they are named there. */
async function held(given: ScrivGiven): Promise<Held[]> {
  if (given.kind === 'files') {
    if (given.files.length > MANY) throw new Refusal('importTooBig');
    return given.files.map((f) => ofFile((f as File & { webkitRelativePath?: string }).webkitRelativePath || f.name, async () => f));
  }
  if (given.kind === 'dir') { const out: Held[] = []; await dropped(given.entry, '', out, 0); return out; }
  if (given.kind === 'zip') {
    const zip = await openZipBlob(given.file, { parts: MANY, total: 2 * 1024 * 1024 * 1024 });
    return [...zip.parts.values()].filter((p) => !p.name.endsWith('/')).map((p) => ({
      path: p.name.replace(/\\/g, '/'),
      size: async () => p.size,
      bytes: async (limit: number) => (await zip.read(p.name, limit))!,
    }));
  }
  return [];
}

/** The project inside what she gave: the folder of the .scrivx nearest the top. */
export async function openProject(given: ScrivGiven): Promise<ProjectFolder> {
  if (given.kind === 'alone') throw new Refusal('importScrivAlone');   // the .scrivx by itself lists the documents and holds none of their words
  const all = (await held(given)).filter((h) => !shadow(h.path));
  const depth = (p: string) => p.split('/').length;
  const binders = all.filter((h) => /\.scrivx$/i.test(h.path)).sort((a, b) => depth(a.path) - depth(b.path) || a.path.localeCompare(b.path));
  if (!binders.length) {
    // Scrivener 1 kept its binder under another name: it is told apart, so that she is told what to do
    throw new Refusal(all.some((h) => /(^|\/)binder\.scrivproj$/i.test(h.path)) ? 'importScrivOld' : 'importScrivNot');
  }
  const binder = binders[0].path, root = binder.slice(0, binder.lastIndexOf('/') + 1);
  const here = all.filter((h) => h.path.startsWith(root)).map((h) => ({ ...h, path: h.path.slice(root.length) }));
  // Windows does not tell one case from another, and a zip made there may not either
  const by = new Map(here.map((h) => [h.path.toLowerCase(), h]));
  return {
    name: binder.slice(root.length).replace(/\.scrivx$/i, ''),
    binder: binder.slice(root.length),
    paths: here.map((h) => h.path),
    has: (path) => by.has(path.toLowerCase()),
    read: async (path, limit) => { const h = by.get(path.toLowerCase()); return h ? h.bytes(limit) : null; },
    size: async (path) => { const h = by.get(path.toLowerCase()); return h ? h.size() : 0; },
  };
}
