import type { Box, CardValue } from '../types';
import type { DeskTermId } from './lexicon/terms';
import type { Author, RefKind, Reference } from './references';
import { kindsOn, withField, withKind } from './cardKinds';

// A SOURCE'S DETAILS, EACH IN ITS OWN BOX ON HER CARD (TRUST, Cite step 2; Fable, Dec 22, 8:34 pm, after Nick's yes to S2). Pure. 'Source' is an ordinary Card kind, written as any kind she makes is
// written; only its ids are fixed, so a cite can read the boxes whatever she renames them. A box holds what the file gave, written so she can read and change it; an empty box is left empty: nothing
// is guessed. A kind holds twelve boxes at most (store/cardKinds.ts), so a volume and its issue share one. Unit-checked in scripts/harness/cite-source-card-dec23-unit.mjs.

export const SOURCE_KIND_ID = 'source';
export const SOURCE_FIELDS: readonly (readonly [string, DeskTermId])[] = [['src-type', 'sourceFieldType'], ['src-authors', 'sourceFieldAuthors'], ['src-editors', 'sourceFieldEditors'], ['src-year', 'sourceFieldYear'],
  ['src-date', 'sourceFieldDate'], ['src-title', 'sourceFieldTitle'], ['src-container', 'sourceFieldContainer'], ['src-database', 'sourceFieldDatabase'], ['src-publisher', 'sourceFieldPublisher'],
  ['src-volume', 'sourceFieldVolume'], ['src-pages', 'sourceFieldPages'], ['src-link', 'sourceFieldLink']];
export const SOURCE_FIELD_IDS: readonly string[] = SOURCE_FIELDS.map(([id]) => id);

/** What a source is, in the four words the app reads and writes, and how each is said (reorg/backMenu/SourcePane.tsx). */
export const SOURCE_TYPES: readonly (readonly [string, DeskTermId])[] = [['Book', 'sourceTypeBook'], ['Article', 'sourceTypeArticle'], ['Chapter', 'sourceTypeChapter'], ['Web Page', 'sourceTypeWeb']];
const TYPE: Record<RefKind, string> = { book: 'Book', article: 'Article', chapter: 'Chapter', web: 'Web Page', other: '' };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const plain = (s: string): string => s.replace(/\s+/g, ' ').trim().toLowerCase();

// a name with a comma or semicolon of its own and no given name is kept in braces, so it is read back whole
const nameOut = (a: Author): string => (a.given ? `${a.family}, ${a.given}` : /[,;]/.test(a.family) ? `{${a.family}}` : a.family);
function namesIn(s: string): Author[] {
  return (s.match(/\{[^}]*\}|[^;{]+/g) ?? []).map((raw) => raw.trim()).filter(Boolean).map((raw) => {
    if (raw.startsWith('{')) return { family: raw.slice(1, -1).trim(), given: '' };
    const at = raw.indexOf(',');
    return at < 0 ? { family: raw, given: '' } : { family: raw.slice(0, at).trim(), given: raw.slice(at + 1).trim() };   // no comma: kept whole, not split by a guess
  });
}
function dateIn(s: string): { month: string; day: string } {
  const m = /^([A-Za-z]{3,}|\d{1,2})\.?\s*(\d{1,2})?$/.exec(s.trim());
  const n = !m ? 0 : /^\d/.test(m[1]) ? Number(m[1]) : MONTHS.findIndex((x) => x.toLowerCase().startsWith(m[1].toLowerCase().slice(0, 3))) + 1;
  return m && n >= 1 && n <= 12 ? { month: String(n), day: m[2] ? String(Number(m[2])) : '' } : { month: '', day: '' };
}

/** The boxes a reference fills: only the ones it has something for. */
export function sourceValues(r: Reference): Record<string, string> {
  const month = MONTHS[Number(r.month) - 1] ?? '';
  const all: Record<string, string> = {
    'src-type': TYPE[r.kind], 'src-authors': r.authors.map(nameOut).join('; '), 'src-editors': r.editors.map(nameOut).join('; '), 'src-year': r.year,
    'src-date': month ? (r.day ? `${month} ${r.day}` : month) : '', 'src-title': r.title, 'src-container': r.container, 'src-database': r.database, 'src-publisher': r.publisher,
    'src-volume': r.issue ? `${r.volume}(${r.issue})` : r.volume, 'src-pages': r.pages, 'src-link': r.doi || r.url,
  };
  return Object.fromEntries(Object.entries(all).filter(([, v]) => !!v));
}

/** What a Source Card's boxes say, as a reference to lay out. */
export function referenceOf(values: Record<string, CardValue> | undefined): Reference {
  const at = (id: string): string => { const v = values?.[id]; return typeof v === 'string' ? v.trim() : ''; };
  const type = at('src-type'), volume = /^(.*?)\s*\(([^()]*)\)$/.exec(at('src-volume')), link = at('src-link');
  const kind: RefKind = /chapter/i.test(type) ? 'chapter' : /article|journal/i.test(type) ? 'article' : /book/i.test(type) ? 'book' : /web|site|online/i.test(type) ? 'web' : 'other';
  const doi = /^(https?:\/\/(dx\.)?doi\.org\/|10\.)/i.test(link);
  return {
    kind, authors: namesIn(at('src-authors')), editors: namesIn(at('src-editors')), year: at('src-year'), ...dateIn(at('src-date')), title: at('src-title'), container: at('src-container'),
    database: at('src-database'), publisher: at('src-publisher'), volume: volume ? volume[1] : at('src-volume'), issue: volume ? volume[2] : '', pages: at('src-pages'),
    doi: doi ? link.replace(/^https?:\/\/(dx\.)?doi\.org\//i, '') : '', url: doi ? '' : link,
  };
}

/** The Board with the Source kind and its boxes. A kind she already has by this id or name is hers, and nothing changes. */
export function withSourceKind(boxes: Box[], say: (k: DeskTermId) => string, now: string): Box[] {
  if (kindsOn(boxes).some((k) => k.id === SOURCE_KIND_ID || plain(k.name) === plain(say('sourceKind')))) return boxes;
  let out = withKind(boxes, { id: SOURCE_KIND_ID, name: say('sourceKind') }, now);
  for (const [id, name] of SOURCE_FIELDS) out = withField(out, SOURCE_KIND_ID, { id, name: say(name), type: 'text' }, now);
  return out;
}
