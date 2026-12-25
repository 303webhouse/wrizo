// IMPORT A DRAFT OPENS A FILE: WHICH READER (EXPORT). By the file's ending, and for a name that says nothing, by its first bytes. The other files she opened with a draft are its pictures.
import { readDocx, type ParseXml } from './docx';
import { readMarkdown, readText, type Beside } from './text';
import { MAX_FILE } from './zipRead';
import { Refusal, type ReadFile } from './types';

export type DraftKind = 'docx' | 'md' | 'txt';
const ENDINGS: Record<string, DraftKind> = { docx: 'docx', docm: 'docx', dotx: 'docx', doc: 'docx', md: 'md', markdown: 'md', mdown: 'md', mkd: 'md', txt: 'txt', text: 'txt' };
/** What the file chooser asks for: her draft, and any pictures that belong beside it. */
export const ACCEPT = `${Object.keys(ENDINGS).map((e) => `.${e}`).join(',')},image/png,image/jpeg,image/webp,image/gif`;
export const endingOf = (name: string): string => /\.([A-Za-z0-9]{1,8})$/.exec(name)?.[1].toLowerCase() ?? '';
export const draftKind = (name: string): DraftKind | null => ENDINGS[endingOf(name)] ?? null;
const PICTURE = /\.(png|jpe?g|webp|gif|bmp)$/i;

/** Of the files she chose or dropped, the draft (the first that is one) and the pictures beside it. */
export function sortFiles<T extends { name: string }>(files: readonly T[]): { draft: T | null; pictures: T[] } {
  const draft = files.find((f) => draftKind(f.name)) ?? files.find((f) => !PICTURE.test(f.name)) ?? null;
  return { draft, pictures: files.filter((f) => f !== draft && PICTURE.test(f.name)) };
}

export async function readDraft(name: string, bytes: Uint8Array, opts: { beside?: Beside; parse?: ParseXml; progress?: (done: number, of: number) => Promise<void> } = {}): Promise<ReadFile> {
  if (bytes.length > MAX_FILE) throw new Refusal('importTooBig');
  // a zip or an older Office file whatever its name says is read (or refused) as Word
  const office = (bytes[0] === 0x50 && bytes[1] === 0x4b) || (bytes[0] === 0xd0 && bytes[1] === 0xcf);
  const kind = draftKind(name) ?? (office ? 'docx' : null);
  if (kind === 'docx') return readDocx(bytes, { parse: opts.parse, progress: opts.progress });
  if (kind === 'md') return readMarkdown(bytes, opts.beside);
  if (kind === 'txt') return readText(bytes);
  throw new Refusal('importUnknownKind');
}
