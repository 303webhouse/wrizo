// HOW THE WHOLE DOCUMENT IS SET IN ITS FILE (Nick, Dec 25, 10:12 pm: "the User should always have the ability in the Export window to format the entire merged document however they want"). What she picks in the Export window
// (ExportFormat.tsx) is laid over every part alike just before the writers read it: her Pages are never touched, nothing is kept, and a key she has not picked leaves the file as it was, to the letter. What she picks wins over a style guide.
import { getJournalEntry } from '../store/persistence';
import { unnamedDoc } from '../store/docName';
import { isBreakLine, type SceneAs } from '../store/markRuns';
import { fileSize } from '../store/pageDefaults';
import type { DocPart } from '../store/pageMeasure';
import { WORD_FACE, WORD_MARGIN_TWIPS, WORD_POINTS, headingPoints, paperOf, paperTwips } from '../store/pageGeometry';
import { pdfCanSet } from '../store/pdfFaces';
import { PAGE_DEFAULT, bookMargins, hersOf, isBook, pageSetupOf, type PageSetup } from '../store/proseDoc';
import type { PubDoc, PubViewPart } from './publishing';
import { paperGuide } from './publishingText';
import { specialOf } from './docKinds';

export interface DocFormat {
  face?: string; points?: number;
  align?: 'left' | 'justify';
  /** room between paragraphs and no indent, or each first line half an inch in and no room */
  paras?: 'space' | 'indent';
  names?: 'left' | 'center' | 'none';
  /** her Section names: their size in points (never under her words'), in capitals (her letters kept), and a third down where one begins a page (Word and the PDF) */
  nameSize?: number;
  caps?: boolean;
  third?: boolean;
  /** how the first paragraph after a name that begins a page opens: its first letter three lines deep, or its first words in small capitals; absent: as it is */
  opening?: 'drop' | 'small';
  /** each Section on a page of its own, or none; absent: as the document is (a book's chapters each begin one) */
  fresh?: boolean;
  /** her breaks between scenes as three stars, a #, or one line's room; absent: as she typed them. Centred every way (store/markRuns.ts) */
  breaks?: SceneAs;
  /** margins, line spacing, page numbers, header and footer, for this file alone (This Project has no Page Settings of its own) */
  setup?: Partial<PageSetup>;
  /** a printed book's running heads where she typed over what stands there ('' : none on that side); absent: her Author on the left pages, the document's name on the right */
  heads?: { left?: string; right?: string };
  /** a screenplay's, not the prose's: its scene headings numbered in its files, at the left or at both sides (store/sceneNumbers.ts); absent: not */
  sceneNumbers?: 'left' | 'both';
  /** her book's PDF: her cover as its first sheet (her tick "Cover First"); absent: yes on Letter and A4, no at a book size (store/prosePdf.ts) */
  coverFirst?: boolean;
  /** her Title row (reorg/titleFacts.ts): where the file's title stands, its size in points, and "by <her author>" under it. A lone Page's own name is its title */
  titleAt?: 'left' | 'center' | 'none';
  titleSize?: number;
  byline?: boolean;
  /** the author that by-line says, laid in by the window as it makes the file (withByline); never kept */
  by?: string;
  /** TO READ ALOUD (Fable, Dec 27, 4:05), for Word, the PDF and Print: her sheets as she reads from them (born on for a Speech, a Toast, a Eulogy, a Sermon, Wedding Vows) */
  aloud?: true;
}
/** The ways out that wear what she picks; Markdown and plain text have no look to set. */
export type Way = 'docx' | 'pdf' | 'html' | 'epub' | 'md' | 'txt';
export const dresses = (way: Way): boolean => way !== 'md' && way !== 'txt';
export const isFormatted = (f: DocFormat | null | undefined): f is DocFormat => !!f && Object.keys(f).some((k) => k !== 'sceneNumbers' && k !== 'coverFirst' && k !== 'aloud' && k !== 'byline');   // (a screenplay's choice, her cover's place and To Read Aloud are no setting of Whole Document's; a by-line is one once it has her name to say: `by`)
/** One pick; `undefined` takes a key off, so what is put back is the file as it was. */
export function withFormat(f: DocFormat, patch: Partial<DocFormat>): DocFormat {
  const next: DocFormat = { ...f, ...patch };
  (Object.keys(next) as (keyof DocFormat)[]).forEach((k) => { if (next[k] === undefined) delete next[k]; });
  return next;
}

// A PRINTED BOOK'S RUNNING HEADS (Fable, Dec 26): her Author on the left-hand pages and the document's name on the right, till she types over them. A loose Page with no name of its own has none to give.
export function headName(d: Pick<PubDoc, 'title' | 'docId' | 'parts'>): string {
  const name = (d.title ?? (d.docId ? '' : d.parts[0]?.name ?? '')).trim();
  return unnamedDoc(name) ? '' : name;
}
export const headsOf = (f: DocFormat, author: string, name: string): { left: string; right: string } => ({ left: f.heads?.left ?? author, right: f.heads?.right ?? name });
/** Her picks as the writers take them: a book size has the pair laid into its setup (never a Page's); any other paper is as it was. */
export const withHeads = (f: DocFormat, author: string, name: string): DocFormat => (isBook(f.setup?.stock) ? { ...f, setup: { ...f.setup, running: headsOf(f, author, name) } } : f);
/** A lone Page (no made Doc, and not This Project's book): its own name is its title. */
export const isLone = (doc: Pick<PubDoc, 'docId' | 'parts'>): boolean => !doc.docId && !doc.parts.some((p) => p.opens);
/** With "Under the Title" on, the by-line's author goes with her picks. */
export const withByline = (f: DocFormat, author: string): DocFormat => (f.byline && author.trim() ? { ...f, by: author.trim() } : f);

// what keeps a form of its own: a script's lines, an in-world document's dress; and, for paragraphs and their edges, a verse's lines and the pages set apart (her Title Page, her heading block, her abstract, her lists)
const isScript = (id: string): boolean => getJournalEntry(id)?.pageType === 'script';

/** Has what goes out a break of hers between scenes, or two Sections a break stands between? (The window's row for them stands only then; where the file takes a Section's words as they are, it has none to show.) */
export const hasScenes = (doc: PubDoc, ids: readonly string[] | null): boolean => doc.parts.filter((p) => (!ids || ids.includes(p.id)) && !!p.apart && !!p.md.trim()).length > 1 || doc.parts.some((p) => (!ids || ids.includes(p.id)) && !isScript(p.id) && !p.plain && !p.contents && !p.titlePage && !p.blockHead && !(p as { poem?: boolean }).poem && (p.src ?? p.md).split('\n').some(isBreakLine));
/** Has what goes out a Section's name printed over it? (The window's rows for the names stand only then.) */
export const hasNames = (doc: PubDoc, ids: readonly string[] | null): boolean => doc.parts.some((p) => (!ids || ids.includes(p.id)) && (!p.bare || p.unsaid) && !p.titlePage && !!p.name.trim());
const verseOrSet = (p: { poem?: boolean; titlePage?: boolean; blockHead?: boolean; abstract?: boolean; hang?: boolean; annot?: boolean }): boolean => !!(p.poem || p.titlePage || p.blockHead || p.abstract || p.hang || p.annot);
/** Do Align and Paragraphs reach this Section? Verse, a script, a list and the special Sections keep their own shape. */
const takesLines = (p: PubViewPart): boolean => !(p.story || isScript(p.id) || verseOrSet(p as { poem?: boolean }) || p.contents || p.plain || p.index);
/** Is nothing but verse going out? Align and Paragraphs do nothing to verse, so their rows do not stand (Fable, Dec 26, 5:05 am). */
export const verseAlone = (doc: PubDoc, ids: readonly string[] | null): boolean => { const going = doc.parts.filter((p) => !ids || ids.includes(p.id)); return going.some((p) => !!(p as { poem?: boolean }).poem) && !going.some(takesLines); };
/** A document of one Section that still has its preset's working name ("Poem") has no name to place: its Section Names row does not stand (Fable, Dec 26, 5:05 am). */
export const oneWorkingName = (doc: PubDoc): boolean => doc.parts.length === 1 && !!doc.parts[0]!.unsaid;
/** A Section whose first paragraph may open as a chapter's: her running words. No script, in-world document, verse, list or special Section does. */
const opensAsProse = (p: PubViewPart): boolean => !(p.story || p.dress || p.plain || p.contents || p.index || isScript(p.id) || verseOrSet(p as { poem?: boolean }) || specialOf({ id: p.id, name: p.name, template: null }));

// TO READ ALOUD (Fable, Dec 27, 4:05): 16 point, double-spaced, room between paragraphs, no paragraph broken over two sheets where one holds it (store/proseDoc.ts), the sheet's number large at the top right.
// Her own size and spacing still win: her pick in the window first, else a size or a spacing her Page was not born with. One size for the whole file, as the writers set one.
export const ALOUD_POINTS = 16, ALOUD_SPACING = 2;
const hersSize = (n?: number): n is number => n !== undefined && n !== 11;   // (11 was what every Page began at until 2027; what one begins at since is no size of a file's at all: store/pageDefaults.ts fileSize)
const aloudSize = (f: DocFormat, sizes: readonly (number | undefined)[]): number => f.points ?? sizes.find(hersSize) ?? ALOUD_POINTS;
const aloudSetup = (f: DocFormat, was: Partial<PageSetup> | undefined): Partial<PageSetup> => ({ ...was, lineSpacing: f.setup?.lineSpacing ?? (was?.lineSpacing !== undefined && was.lineSpacing !== PAGE_DEFAULT.lineSpacing ? was.lineSpacing : ALOUD_SPACING), pageNumbers: f.setup?.pageNumbers ?? { on: true, placement: 'top-right' }, loud: true });   // (page numbers she picked in the window stand as she picked them)

/** The document as she has set it, for every writer: the same parts with her picks laid over each (absent keys: the part as it is). */
export function formatted(doc: PubDoc, f: DocFormat | null | undefined): PubDoc {
  if (!f || !(f.aloud || isFormatted(f))) return doc;
  const depth = doc.book ?? 0, project = doc.parts.some((p) => p.opens), lone = isLone(doc);
  const loud = f.aloud ? aloudSize(f, doc.parts.filter((p) => !p.story && !isScript(p.id)).map((p) => p.size)) : 0;
  const parts = doc.parts.map((p): PubViewPart => {
    const own = !!p.story || isScript(p.id), lines = takesLines(p);
    const out: PubViewPart = { ...p };
    if (f.setup) out.page = { ...p.page, ...f.setup, ...(f.setup.margins ? { chosen: true as const } : {}) };   // (hers: a printed book keeps them)
    if (!own) { if (f.face) out.face = f.face; if (f.points) out.size = f.points; }
    // which of these are her picks: a Page's own size, say, goes to Word but not to the PDF (store/proseDoc.ts)
    const picked = { ...(f.face && !own ? { face: true as const } : {}), ...(f.points && !own ? { size: true as const } : {}), ...(f.setup?.lineSpacing !== undefined ? { lineSpacing: true as const } : {}), ...(f.fresh ? { ownPage: true as const } : {}) };
    if (Object.keys(picked).length) out.picked = picked;
    if (lines && f.align) out.justify = f.align === 'justify';
    if (lines && f.paras) out.firstLine = f.paras === 'indent';
    if (f.aloud && !own) {
      out.aloud = true; out.size = loud; out.page = aloudSetup(f, out.page); out.picked = { ...out.picked, size: true, lineSpacing: true };
      if (lines && !f.paras) out.firstLine = false;
    }
    if (!own && f.breaks) out.breaks = f.breaks;
    if (f.names === 'none') out.bare = true; else if (f.names) { out.nameAt = f.names; if (out.unsaid && !out.headline) delete out.bare; }   // (Left or Center asks for a preset's working names too; her Headline is its own heading)
    if (f.nameSize) out.nameSize = f.nameSize;
    if (f.caps) out.nameCaps = true;
    if (f.third) out.nameThird = true;
    // HER TITLE ROW. A lone Page's own name is its title; her Headline takes the picks as a made Doc's title does
    if (lone && !p.headline) {
      if (f.titleAt === 'none') out.bare = true; else if (f.titleAt) out.nameAt = f.titleAt;
      if (f.titleSize) out.nameSize = f.titleSize;
      if (f.by) { out.byline = f.by; out.lone = true; }
    } else {
      if (f.titleAt) out.titleAt = f.titleAt;
      if (f.titleSize) out.titleSize = f.titleSize;
      if (f.by) out.byline = f.by;
    }
    if (f.opening && !out.bare && opensAsProse(p)) out.opening = f.opening;   // (no name printed over it, none opens unseen: with none picked, the row is gone too)
    // in a Project it is each Page that begins on fresh paper or runs on; a book among them keeps its chapters' own
    if (f.fresh !== undefined && !p.endsPage && (!project || p.opens)) { delete out.ownPage; if (f.fresh && (project || p.level <= depth)) out.ownPage = true; }
    return out;
  });
  return { ...doc, parts };
}

/** The same picks on the count's parts, so the pages said in the window are the file's. */
export function formattedRun(parts: readonly DocPart[], f: DocFormat | null | undefined, depth: number, /** a lone Page: its name is its title */ lone = false): DocPart[] {
  if (!f || !(f.aloud || isFormatted(f))) return [...parts];
  const loud = f.aloud ? aloudSize(f, parts.filter((p) => !isScript(p.id)).map((p) => fileSize(getJournalEntry(p.id)?.pageSettings))) : 0;
  return parts.map((p): DocPart => {
    const own = isScript(p.id), out: DocPart = { ...p };
    if (f.setup) out.setup = pageSetupOf({ ...p.setup, ...f.setup, ...(f.setup.margins ? { chosen: true as const } : {}) });
    if (!own) { if (f.face) out.face = f.face; if (f.points) { out.points = f.points; out.picked = true; } }
    if (!own && !verseOrSet(p) && f.paras) { if (f.paras === 'indent') { out.indent = true; out.tight = true; } else { delete out.indent; out.tight = false; } }
    if (f.names === 'none') out.bare = true; else if (f.names && out.unsaid && !out.headline) delete out.bare;
    if (f.nameSize) out.nameSize = f.nameSize;
    if (lone && !p.headline) {
      if (f.titleAt === 'none') out.bare = true;
      if (f.titleSize) out.nameSize = f.titleSize;
      if (f.by) { out.byline = f.by; out.lone = true; }
    } else {
      if (f.titleAt) out.titleAt = f.titleAt;
      if (f.titleSize) out.titleSize = f.titleSize;
      if (f.by) out.byline = f.by;
    }
    if (f.third) out.nameThird = true;
    if (f.fresh !== undefined && !p.endsPage) { delete out.ownPage; if (f.fresh && p.level <= depth) out.ownPage = true; }
    if (f.aloud && !own) {
      out.aloud = true; out.points = loud; out.picked = true; out.setup = pageSetupOf(aloudSetup(f, out.setup));
      if (!verseOrSet(p) && !f.paras) { delete out.indent; out.tight = false; }
    }
    return out;
  });
}

/** Her picks written into the web page's and the e-book's own words, at the sheet's scale (12 points as 9 px, an inch as 54). */
export const sheetHtml = (html: string, /** px to a point */ unit = 0.75): string => html.replace(/font-size:([\d.]+)pt/g, (_m, n: string) => `font-size:${(Number(n) * unit).toFixed(2)}px`).replace(/(text-indent|margin-left):(-?)(\.5|1)in/g, (_m, prop: string, sign: string, n: string) => `${prop}:${sign}${(n === '1' ? 72 : 36) * unit}px`);

/** What the window's own sheet of the Word file wears of it (58-export-window.css). */
export const sheetAs = (f: DocFormat): Record<string, string> => ({ ...(f.align ? { 'data-set-align': f.align } : {}), ...(f.paras ? { 'data-set-paras': f.paras } : {}), ...(f.names ? { 'data-set-names': f.names } : {}) });

/** ... and what the Page's own settings give it: her margins, her spacing, her size, at the sheet's scale (a Letter page 612 points wide, 12 points as 9 px), and A4's shape where she picked A4. A printed book's page is drawn point for point inside its own box (exportShell.tsx WordSpread): its right-hand page, the inside edge by `pages`. */
export function sheetStyle(p: { page?: Partial<PageSetup>; size?: number }, pages = 0): { padding: string; lineHeight: number; fontSize: string; aspectRatio?: string } {
  const s = pageSetupOf(p.page), sheet = paperOf(s);
  if (isBook(s.stock)) {
    const hers = hersOf(s), m = bookMargins(hers ? WORD_MARGIN_TWIPS[hers] : null, pages);
    return { padding: `${m.head / 20}px ${m.outside / 20}px ${m.foot / 20}px ${m.inside / 20}px`, lineHeight: s.lineSpacing, fontSize: `${p.size ?? WORD_POINTS}px` };
  }
  return { ...(s.stock === 'a4' ? { aspectRatio: `${sheet.w} / ${sheet.h}` } : {}), padding: `${((WORD_MARGIN_TWIPS[s.margins] / paperTwips(s).w) * 100).toFixed(2)}%`, lineHeight: s.lineSpacing, fontSize: `${((p.size ?? WORD_POINTS) * 0.75).toFixed(2)}px` };
}

const one = <T,>(all: readonly T[]): T | null => (all.length && all.every((x) => x === all[0]) ? all[0]! : null);
/** What her document wears before she picks anything, for the window's rows: null where her Sections differ. A PDF's plain face is Word's (Fable, Dec 26), at her Page's size as the Word file is (at 12 under a
 *  style guide, and for a screenplay), leaves an
 *  in-world document's dress on the Page, and cannot hold a face from her own computer: `lacks` is the first of those. A web page is in Georgia; an e-book is as its reader's device has it: null. */
export function formatNow(doc: PubDoc, ids: readonly string[] | null, way: Way): { face: string | null; points: number | null; lacks?: string; fresh: boolean; indent: boolean; setup: PageSetup; name: number | null; /** where her Section names stand till she picks: none, where every one is a preset's working name */ names: 'left' | 'none' } {
  const pdf = way === 'pdf';
  const going = doc.parts.filter((p) => !ids || ids.includes(p.id)), prose = going.filter((p) => !p.story && !isScript(p.id)), said = prose.filter((p) => p.words > 0), hers = said.length ? said : prose;
  const faceOf = (p: PubViewPart): string => (pdf && p.dress ? WORD_FACE : p.face ?? WORD_FACE), lacks = pdf ? hers.map(faceOf).find((n) => !pdfCanSet(n)) : undefined;
  const called = going.filter((p) => (!p.bare || p.unsaid) && !p.titlePage && p.name.trim()), names = called.length && called.every((p) => p.unsaid) ? 'none' as const : 'left' as const;
  if (way === 'html' || way === 'epub') return { face: way === 'html' ? 'Georgia' : null, points: null, fresh: false, indent: false, setup: pageSetupOf((hers[0] ?? going[0])?.page), name: null, names };
  // her Section names as the file has them until she picks: the first one's own heading size (12 points under a paper guide)
  const first = called[0];
  const name = !first ? null : paperGuide(going) ? 12 : headingPoints((doc.title === null ? 1 : 2) + Math.max(0, Math.min(2, first.level)));
  return {
    face: one(hers.map((p) => (pdf && !pdfCanSet(faceOf(p)) ? WORD_FACE : faceOf(p)))), points: pdf && ((paperGuide(going) && !hers.some((p) => p.aloud)) || !hers.length) ? WORD_POINTS : one(hers.map((p) => p.size ?? WORD_POINTS)), ...(lacks ? { lacks } : {}),
    fresh: going.some((p) => p.ownPage && !p.endsPage && (!going.some((x) => x.opens) || p.opens)), indent: going.some((p) => !!p.guide && p.firstLine !== false), setup: pageSetupOf((hers[0] ?? going[0])?.page), name, names,
  };
}
