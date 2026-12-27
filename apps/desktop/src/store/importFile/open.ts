// IMPORT A DRAFT OPENS A FILE: WHICH READER (EXPORT). By the file's ending, and for a name that says nothing, by its first bytes. The other files she opened with a draft are its pictures.
import { readDocx, type ParseXml } from './docx';
import { SCRIPT_ENDINGS } from './script/open';
import { isEpub, isWebZip, readEpub, readWebZip } from './epub';
import { readHtml, type ParseHtml } from './html';
import { readOdt } from './odt';
import { readRtf } from './rtf';
import { readMarkdown, readText, type Beside } from './text';
import { MAX_FILE } from './zipRead';
import { Refusal, type ReadFile } from './types';

export type DraftKind = 'docx' | 'odt' | 'md' | 'txt' | 'html' | 'rtf' | 'epub';
const ENDINGS: Record<string, DraftKind> = { docx: 'docx', docm: 'docx', dotx: 'docx', doc: 'docx', odt: 'odt', ott: 'odt', md: 'md', markdown: 'md', mdown: 'md', mkd: 'md', txt: 'txt', text: 'txt', html: 'html', htm: 'html', xhtml: 'html', rtf: 'rtf', epub: 'epub' };
/** What the file chooser asks for: her draft or script, and any pictures that belong beside it. */
export const ACCEPT = `${[...Object.keys(ENDINGS), ...Object.keys(SCRIPT_ENDINGS)].map((e) => `.${e}`).join(',')},image/png,image/jpeg,image/webp,image/gif`;
export const endingOf = (name: string): string => /\.([A-Za-z0-9]{1,8})$/.exec(name)?.[1].toLowerCase() ?? '';
export const draftKind = (name: string): DraftKind | null => ENDINGS[endingOf(name)] ?? null;
const PICTURE = /\.(png|jpe?g|webp|gif|bmp)$/i;

/** Of the files she chose or dropped: the draft (the first that is one), the pictures beside it, and how many others are not opened. */
export function sortFiles<T extends { name: string }>(files: readonly T[]): { draft: T | null; pictures: T[]; more: number } {
  const draft = files.find((f) => draftKind(f.name) || SCRIPT_ENDINGS[endingOf(f.name)]) ?? files.find((f) => !PICTURE.test(f.name)) ?? null;
  const pictures = files.filter((f) => f !== draft && PICTURE.test(f.name));
  return { draft, pictures, more: files.length - pictures.length - (draft ? 1 : 0) };
}

export async function readDraft(name: string, bytes: Uint8Array, opts: { beside?: Beside; parse?: ParseXml; parseHtml?: ParseHtml; progress?: (done: number, of: number) => Promise<void> } = {}): Promise<ReadFile> {
  if (bytes.length > MAX_FILE) throw new Refusal('importTooBig');
  // a zip or an older Office file whatever its name says is read (or refused) as Word
  const office = (bytes[0] === 0x50 && bytes[1] === 0x4b) || (bytes[0] === 0xd0 && bytes[1] === 0xcf);
  // and a web page is known by how it begins, where its name says nothing
  const page = /^(?:\uFEFF)?\s*<(?:!doctype\s+html|html)[\s>]/i.test(new TextDecoder('latin1').decode(bytes.subarray(0, 512)).replace(/^\u00ef\u00bb\u00bf/, ''));
  // a file that begins as Rich Text is read as Rich Text, whatever its name says (Word names some of them .doc)
  const rich = /^(?:\u00ef\u00bb\u00bf)?\s*\{\\rtf/.test(new TextDecoder('latin1').decode(bytes.subarray(0, 64)));
  // an e-book whatever its name says, and a zip that holds a web page (Google Docs' other way of saving) is read as one
  const kind = rich ? 'rtf' : isEpub(bytes) ? 'epub' : isWebZip(bytes) ? 'webzip' : draftKind(name) ?? (office ? 'docx' : page ? 'html' : null);
  if (kind === 'epub') return readEpub(bytes, { parse: opts.parse, parseHtml: opts.parseHtml });
  if (kind === 'webzip') return readWebZip(bytes, { parseHtml: opts.parseHtml });
  if (kind === 'docx') return readDocx(bytes, { parse: opts.parse, progress: opts.progress });
  if (kind === 'odt') return readOdt(bytes, { parse: opts.parse, progress: opts.progress });
  if (kind === 'md') return readMarkdown(bytes, opts.beside);
  if (kind === 'txt') return readText(bytes);
  if (kind === 'html') return readHtml(bytes, { beside: opts.beside, parse: opts.parseHtml });
  if (kind === 'rtf') return readRtf(bytes, { progress: opts.progress });
  throw new Refusal('importUnknownKind');
}
