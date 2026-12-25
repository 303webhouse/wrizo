// IMPORT A DRAFT OPENS A SCRIVENER PROJECT: THE BINDER AND ITS SMALL FILES (EXPORT; Fable's scrivener-import-brief-dec24.md). The .scrivx names every item of the project in her order; beside each document
// there may be its comments (content.comments or <ID>.comments, or on a Mac before Scrivener 3 <ID>.links) and the project's styles. All are XML. Nothing in them is run; a file with a DOCTYPE is not read.
import type { ParseXml } from './docx';
import { Refusal, type RefusalKey } from './types';

export interface BinderItem { id: string; type: string; title: string; compile: boolean; label: number; status: number; target: boolean; children: BinderItem[] }
export interface Binder {
  items: BinderItem[];
  /** whether the project records what goes into Compile at all */
  compileKept: boolean;
  labels: Set<number>; statuses: Set<number>; keywords: number; collections: number; targets: boolean;
  /** the folder of template sheets */
  template: string | null;
}
export interface Style { name: string; heading: number | null; quote: boolean }
export interface SideComment { footnote: boolean; body: string }
export interface RangeComment { footnote: boolean; id: string | null; from: number; to: number; body: string }

const browserParse: ParseXml = (xml) => new DOMParser().parseFromString(xml, 'application/xml');
const DEEP = 200, MANY = 50_000;
export const decodeText = (b: Uint8Array): string => new TextDecoder(b[0] === 0xff && b[1] === 0xfe ? 'utf-16le' : b[0] === 0xfe && b[1] === 0xff ? 'utf-16be' : 'utf-8').decode(b);

/** The root of an XML file, or the refusal `why` when it is not one. */
function rootOf(bytes: Uint8Array, parse: ParseXml, why: RefusalKey): Element {
  const text = decodeText(bytes);
  if (/<!(DOCTYPE|ENTITY)/i.test(text)) throw new Refusal(why);
  const doc = parse(text);
  const root = doc.documentElement;
  if (!root || root.localName === 'parsererror' || doc.getElementsByTagName('parsererror').length > 0) throw new Refusal(why);
  return root;
}
const kids = (el: Element | undefined, name?: string): Element[] => (el ? Array.from(el.children).filter((c) => !name || c.localName === name) : []);
const kid = (el: Element | undefined, name: string): Element | undefined => kids(el, name)[0];
const said = (el: Element | undefined): string => (el?.textContent ?? '').trim();
/** An item's id is part of its files' names: anything that could step out of the project's folder is taken away. */
export const safeId = (id: string): string => id.replace(/[^A-Za-z0-9-]/g, '');

export function readBinder(bytes: Uint8Array, parse: ParseXml = browserParse): Binder {
  const root = rootOf(bytes, parse, 'importScrivBroken');
  if (root.localName !== 'ScrivenerProject') throw new Refusal('importScrivNot');
  const binder = kid(root, 'Binder');
  if (!binder) throw new Refusal('importScrivBroken');
  let count = 0, compileKept = false;
  const item = (el: Element, depth: number): BinderItem => {
    if (depth > DEEP || (count += 1) > MANY) throw new Refusal('importScrivBroken');
    const meta = kid(el, 'MetaData'), included = said(kid(meta, 'IncludeInCompile'));
    if (included === 'Yes') compileKept = true;
    const num = (name: string): number => { const v = Number(said(kid(meta, name))); return said(kid(meta, name)) && Number.isFinite(v) ? v : -1; };
    const target = [kid(meta, 'Target'), kid(kid(el, 'TextSettings'), 'Target')].some((t) => Number(said(t)) > 0);
    return {
      id: safeId(el.getAttribute('UUID') ?? el.getAttribute('ID') ?? ''),
      type: el.getAttribute('Type') ?? '',
      title: said(kid(el, 'Title')),
      compile: included === 'Yes',
      label: num('LabelID'),
      status: num('StatusID'),
      target,
      children: kids(kid(el, 'Children'), 'BinderItem').map((c) => item(c, depth + 1)),
    };
  };
  const items = kids(binder, 'BinderItem').map((c) => item(c, 0));
  const ids = (list: Element[]) => new Set(list.map((e) => Number(e.getAttribute('ID'))).filter((n) => Number.isFinite(n) && n !== -1));
  const words = (el: Element | undefined): number => kids(el, 'Keyword').reduce((n, k) => n + 1 + words(kid(k, 'Children')), 0);
  const targets = kid(root, 'ProjectTargets');
  return {
    items,
    compileKept,
    labels: ids(kids(kid(kid(root, 'LabelSettings'), 'Labels'), 'Label')),
    statuses: ids(kids(kid(kid(root, 'StatusSettings'), 'StatusItems'), 'Status')),
    keywords: words(kid(root, 'Keywords')),
    collections: kids(kid(root, 'Collections'), 'Collection').filter((c) => !['Binder', 'RecentSearch'].includes(c.getAttribute('Type') ?? '')).length,
    targets: ['DraftTarget', 'SessionTarget'].some((n) => Number(said(kid(targets, n))) > 0),
    template: safeId(said(kid(root, 'TemplateFolderUUID') ?? kid(root, 'TemplateFolderID'))) || null,
  };
}

/** Files/styles.xml: what each style is for. A heading says so in its name or in its sample; a quote in its name. */
export function readStyles(bytes: Uint8Array, parse: ParseXml = browserParse): Map<string, Style> {
  const out = new Map<string, Style>();
  let root: Element;
  try { root = rootOf(bytes, parse, 'importScrivBroken'); } catch { return out; }   // no styles: the words still come, plain
  for (const s of kids(root, 'Style')) {
    const name = s.getAttribute('Name') ?? '', sample = said(kid(s, 'Format'));
    const level = /^heading (\d)/i.exec(name)?.[1] ?? /<\$Scr_H::(\d)>/.exec(sample)?.[1];
    out.set((s.getAttribute('ID') ?? '').toUpperCase(), { name, heading: level ? Number(level) : null, quote: /quot/i.test(name) });
  }
  return out;
}

/** content.comments (version 3) or <ID>.comments (versions 1 and 2): the linked notes of one document, by their id. A file that cannot be read gives none, and the words stay. */
export function readComments(bytes: Uint8Array, parse: ParseXml = browserParse): Map<string, SideComment> {
  const out = new Map<string, SideComment>();
  let root: Element;
  try { root = rootOf(bytes, parse, 'importScrivBroken'); } catch { return out; }
  for (const c of kids(root, 'Comment')) {
    const id = safeId(c.getAttribute('ID') ?? '').toUpperCase();
    if (id) out.set(id, { footnote: (c.getAttribute('Footnote') ?? '') === 'Yes', body: said(c) });
  }
  return out;
}

/** <ID>.links, as Scrivener for Mac wrote before version 3: each comment or footnote with its place as a start and a length in the document's letters. */
export function readLinks(bytes: Uint8Array, parse: ParseXml = browserParse): RangeComment[] {
  let root: Element;
  try { root = rootOf(bytes, parse, 'importScrivBroken'); } catch { return []; }
  return kids(kid(root, 'CommentsAndFootnotes'), 'Comment').flatMap((c) => {
    const at = /^(\d+)\s*,\s*(\d+)$/.exec(said(kid(c, 'Range')));
    const body = said(kid(c, 'RTF'));
    const id = safeId(c.getAttribute('ID') ?? '').toUpperCase() || null;
    if (!at && !id) return [];
    const from = at ? Number(at[1]) : -1;
    return [{ footnote: (c.getAttribute('IsFootnote') ?? '') === 'Yes', id, from, to: at ? from + Number(at[2]) : -1, body }];
  });
}
