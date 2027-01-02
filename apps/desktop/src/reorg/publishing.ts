import { bookPageOf } from './docKinds';
import { asTitleText, goesAsTitle, titleLine } from './headline';
import { breaksBetween, herNames, sourcesOf, takesHerTitle } from './sectionAsks';
import type { PageType } from './pageTypes';
import { isStoryKind, STORY_FACE_NAME, storyMarks, storyRead, type StoryKind } from '../store/storyDocs';
import { countDoc, startPages } from './countDoc';
import { docRun, type DocPart } from '../store/pageMeasure';
import { bookDepth, buildsContents, buildsItself, citedBy, contentsRows, isCollection, withBuilt } from '../store/builtSources';
import { indexLines, isIndexSection } from '../store/bookIndex';
import { indexOf, indexPrint, indexWords } from './indexActs';
import { wordIndexFor, wordWillNumber } from './indexWord';
import type { WordIndexPlan } from '../store/wordIndex';
import { namedKindOf } from '../store/boardKind';
import { citesAreNotes, citesOut } from '../store/citePrinter';
import { rowBooks } from '../store/seriesPlan';
import type { JournalEntry } from '../types';
import { getJournalEntry, getProject, isAutoSet } from '../store/persistence';
import { pageBodyPlain, exportPageFiles, safeFilenameBase, dateStampFallback } from '../store/pageExport';
import { borrowedName, firstLine, poemLine } from '../store/entryText';
import { fileSize } from '../store/pageDefaults';
import { wordCount, wordsInFigures } from '../store/wordCount';
import { decorateMarkdownForCard } from '../store/draftDecoration';
import { triggerDownload } from '../store/download';
import type { Leaves } from './leftOut';
import { copyText } from '../store/clipboard';
import { recordShadow } from '../store/voiceWall';
import { partsOfDoc } from './parts';
import { oneWordsFor } from '../store/lexicon/overrides/oneWords';
import { paperGuide, publicationText, chosenParts, wrapHtml, noteMarker, sourceHtml, webPicks, type PaperGuide, type PubAsset, type PubAttach, type PubFormat, type PubNote, type PubPart, type PubPlan } from './publishingText';
import { attachKey, docAssetsOf, styleGuideOf, menuTypeOf } from './docSettings';
import { lineNumbersOn } from './pageSetupScope';
import { turnOf, verseNumbers } from '../store/verse';
import { planRows, titleOfText } from './backMenu/planOps';
import { docOfPage, partOfRow } from './backMenu/planPart';
import { liveBoxes } from '../store/boxTombstones';
import { markdownToHtml, plainToHtml, inlineHtml } from './publishingHtml';
import { isBook, type PageSetup } from '../store/proseDoc';
import { stayHome, type BxPart } from './beforeExportRules';
import { readNotes, writeMarkers, noteStart, isNoteLine, markersIn } from './footnotes';
import { castFigures, figureMarker, liftFigures, putFigures, stripMarkers, withFigureStyle, type FigureCounters, type FigureWords, type OutFigure } from '../store/figureOut';
import { castEntries } from '../store/worldSections';
import { holdMap, readyArt } from '../store/figureArt';
import { isMapSection, mapFigure } from '../store/worldMapOut';
import { isTreeSection, treeFigure, treeStands } from '../store/worldTreeOut';
import { deskTerm } from '../store/deskLexicon';
import type { Guide } from '../store/figureCaptions';
import { breakEnds, stripLine } from '../store/markRuns';
import { parseTitlePage, type TitleSheetFields } from '../store/titlePage';
import { anchorComments, commentCount } from '../store/commentAnchors';
import { REORG, reorgFor } from './flag';
import { getTheme } from '../store/theme';
import type { DocxAsset } from '../store/proseDoc';
import type { PdfPage, ProsePdf } from '../store/prosePdf';
import type { PdfFace } from '../store/pdfFaces';
import { writers } from './writers';   // the Word and PDF writers, in their own file
import { firstPlanOf } from '../store/planShowing';
import { docCalled, docNameBorrowed, docTitle, pageNameBorrowed, unnamedDoc } from '../store/docName';
import type { Cover } from './bookCover';
import { withInk } from './publishInk';

// PUBLISHING AS A VIEW, AND EXPORT (reorg-plan-v2 #5 and #6; Fable Nov 20, 11:45 am: "the whole Doc as one read-only scroll, each Part under its heading, as the prototype draws it
// (stage-table.js, FINALIZE); export the whole Doc or chosen Parts, in order, today's .md and .txt. Red-first; switch-gated; no new saved data"; and 1:27 pm: "FINALIZE = your publish view:
// add Copy Text and Copy as Formatted, plus Export > Web (HTML) beside Markdown and Plain Text").
// This file READS the store and never writes it: the view and the files are built from what is stored, and the ticks that choose what goes out live in the view's own state, nowhere else.
// The words themselves come from the one export seam the app already has (store/pageExport.ts exportPageFiles: md keeps the conventions, txt reads the words, a Part's ink gets the same honest
// note), so a Part exports exactly as it does on its own. How the Parts are laid end to end is publishingText.ts (pure, unit-checked).

/** One Part as the view draws it: what goes out (PubPart, with its web markup) plus what the scroll needs. */
export interface PubViewPart extends PubPart {
  n: number;
  /** the heading drawn: her own name, else the Part's first words (the Parts list's own rule) */
  heading: string;
  words: number;
  /** the Part's words as the sheet paints them (the app's own marks, collapsed by its stylesheet): only for the sheet; the files and the clipboard take `html`, which stands on its own */
  view: string;
  /** no words and no ink: the view says so in a line, the file says nothing */
  empty: boolean;
  /** her Index (reorg/indexActs.ts): the Doc it reads, and its words with the pages as laid (the PDF's) */
  index?: string;
  indexPaged?: (ids: readonly string[], plan: PubPlan | null, as?: readonly PubViewPart[]) => ReturnType<NonNullable<PubPart['builds']>>;
  /** a Title Page's five fields, which the e-book sets as its title page (reorg/publishEpub.ts) */
  sheet?: TitleSheetFields;
  /** Word only: her Index is written as Word's own (store/wordIndex.ts) */
  wordIndex?: boolean;
  /** Word only (D7): its characters go as they are (a screenplay, a board, a template that is not prose); the page's own face and size when she chose them */
  plain?: boolean;
  face?: string;
  size?: number;
  /** its Page's type is Poem, and, where she has line numbers on, the number beside each line of `src` (store/verse.ts) */
  poem?: true;
  /** a poem of a collection, a chapter of a book: it begins a page in Word and the PDF, as in the count (store/builtSources.ts) */
  ownPage?: true;
  /** and what follows it begins another (with ownPage: her Title Page and her list of sources, each on pages of its own) */
  endsPage?: true;
  /** This Project: the part a Page of hers begins with (reorg/publishProject.ts) */
  opens?: true;
  verse?: readonly (number | null)[];
  /** Word and PDF (Nick, Dec 19: the export honours Page Setup): the five keys her Page Setup stored for this Section, those she has (store/proseDoc.ts reads a missing one as the app's default) */
  page?: Partial<PageSetup>;
  /** its tables and charts, for Word and the PDF (store/figureOut.ts) */
  figures?: readonly OutFigure[];
  /** its web markup with the figures' places still held, to be laid again once their images are had */
  webHeld?: string;
  /** a Section that builds itself, built again from what is chosen: its figures and held markup with it (Characters with portraits), or the ones it had would stand against the new words */
  builds?: (cited: readonly string[], ids: readonly string[]) => { md: string; txt: string; src?: string; html: string; figures?: readonly OutFigure[]; webHeld?: string } | null;
}

export interface PubDoc {
  /** the set's id; null for a loose page (a Doc of one Part the app made, not the writer) */
  docId: string | null;
  /** what the files lead with; null for a loose page, whose own words are the whole document */
  title: string | null;
  /** what the file is called */
  name: string;
  parts: PubViewPart[];
  /** her Comments' words, by the number each one's ends carry in the parts (only in a Doc read for the Word file with her Comments) */
  comments?: string[];
  /** a book: how deep a Section may stand and still begin a page (store/builtSources.ts bookDepth) */
  book?: number;
}

const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const GUIDES: Record<string, Guide> = { mla: 'MLA', apa: 'APA', chicago: 'Chicago', ap: 'AP' };
const guideFor = (id: string): Guide => GUIDES[styleGuideOf(id) ?? ''] ?? 'None';
const NONE: { figures: OutFigure[] } = { figures: [] };
const PAPER: Partial<Record<string, PaperGuide>> = { mla: 'mla', apa: 'apa', chicago: 'chicago' };
// The reading page keeps her characters (its page breaks are found in them): her note lines and each [^label] in her words are wrapped, so that the pages can set the notes where the file sets them
// (reorg/publishPages.ts). With no pages laid they read as they always did.
function viewOf(printed: string, draw: (text: string) => string, noted: boolean): string {
  const read = noted ? readNotes(printed) : null;
  if (!read || !read.notes.length) return draw(printed);
  const words = draw(writeMarkers(read.body, read.notes.map((n) => n.label), noteMarker)).replace(/\u0001([\w-]+)\u0002/g, '<sup class="wz-pub-ref" data-note="$1">[^$1]</sup>');
  return `${words}<span class="wz-pub-defs">${decorateMarkdownForCard(printed.slice(read.body.length), null)}</span>`;
}
// AN IN-WORLD DOCUMENT on the reading page (store/storyDocs.ts): each of her lines in its place, the Newspaper's words under its head in columns. The same words, so Copy and Find read as ever
function storyView(kind: StoryKind, text: string, hers: string, figures: readonly OutFigure[]): string {
  const { roles } = storyRead(kind, hers);   // her own lines say what each place is; the marked ones are what is drawn
  // each line's own break stands inside its box: nothing lies between the boxes for a theme's pre-wrap to draw as a second, empty line
  const lines = text.split('\n').map((l, i, all) => `<span class="wz-story-line${l.trim() ? '' : ' is-blank'}"${roles[i] ? ` data-role="${roles[i]}"` : ''}>${decorateMarkdownForCard(l, null)}${i < all.length - 1 ? '\n' : ''}</span>`);
  const from = kind === 'newspaper' ? roles.findIndex((r) => r === 'body') : -1;
  const html = from < 0 ? lines.join('') : `${lines.slice(0, from).join('')}<span class="wz-story-columns">${lines.slice(from).join('')}</span>`;
  return figures.length ? putFigures(html, figures as OutFigure[], 'html', inlineHtml) : html;
}
// THE VERSE PAGE on the reading page (store/verse.ts): a mark at the start of every fifth line, drawn in the margin by CSS; it has no text, so Copy and Find never take a number
function verseMarks(html: string, text: string): string {
  const nums = verseNumbers(text.replace(/^\u0003\d+\u0004$/gm, ''));
  return html.split('\n').map((l, i) => (nums[i] ? `<i class="wz-verse" data-n="${nums[i]}" aria-hidden="true"></i>${l}` : l)).join('\n');
}
// and each of her lines in a box of its own, hung as her Page hangs it (store/verse.ts turnOf); the characters are what they were, one for one
function verseTurns(html: string, text: string): string {
  const hers = text.split('\n');
  return html.split('\n').map((l, i) => { const n = turnOf(hers[i] ?? ''); return n === null ? l : `<span class="wz-turn"${n ? ` data-turn="${Math.min(n, 9)}"` : ''}>${l}</span>`; }).join('\n');
}
const figureWords = (): FigureWords => ({ picture: deskTerm('figOutPicture'), missing: deskTerm('figOutMissing') });

// a Title Page is the page's own dialect (centred lines), so Word reads it as prose does
const isTitlePage = (e: JournalEntry): boolean => e.pageType !== 'script' && e.pageType !== 'board' && e.pageSettings?.template === 'title';

/** The five Page Setup keys of this Section's record, the ones it holds; nothing when it holds none. */
function pageKeys(e: JournalEntry): { page: Partial<PageSetup> } | Record<string, never> {
  const s = e.pageSettings;
  if (!s) return {};
  const page: Partial<PageSetup> = {};
  if (s.margins) page.margins = s.margins;
  if (s.lineSpacing !== undefined) page.lineSpacing = s.lineSpacing;
  if (s.pageNumbers) page.pageNumbers = s.pageNumbers;
  if (s.headers) page.headers = s.headers;
  if (s.footers) page.footers = s.footers;
  return Object.keys(page).length ? { page } : {};
}

/** A Part with no words, no ink and no figure: the one rule the sheet's "Nothing written in this Part yet." and Before You Export's count both use. */
const isEmptyPart = (e: JournalEntry, words: number): boolean => words === 0 && !(e.strokes && e.strokes.length > 0) && liftFigures(e.text ?? '', guideFor(e.id), { figure: 0, table: 0 }, figureWords()).figures.length === 0;

/** What Before You Export reads (reorg/beforeExportRules.ts): each Part of the Doc in its order, with its number, its heading and whether it has no words. Light: no markup is built. */
export function publicationFacts(entryId: string): BxPart[] {
  const { docId, rows } = publicationList(entryId);
  const cited = rows.flatMap((r) => citedBy(getJournalEntry(r.id)?.text ?? ''));
  const named = rows.map((r) => { const e = getJournalEntry(r.id); return { id: r.id, name: e?.pageSettings?.name?.trim() ?? '', level: r.level, ...(e && menuTypeOf(r.id) === 'poem' ? { poem: true, text: e.text ?? '' } : {}) }; });
  const titled = !!docId && !unnamedDoc(getProject(docId)?.title);   // a named Doc's Title Page prints her name for it
  const lists = new Set<string>();   // her Contents that fill themselves: asked after, by their rows
  const facts = rows.map((r) => {
    const e = getJournalEntry(r.id);
    if (e && buildsContents(e)) lists.add(r.id);
    // her Index and a list that builds itself (her Sources, her world) store no words of their own: what they build is what goes out
    const built = !!e && (docId && isIndexSection(e) ? indexLines(indexOf(docId)).length > 0 : buildsItself(e) && !!withBuilt(e, cited).text);
    // her Map Section is its picture: never a Section with no words, where there is land to draw
    return { id: r.id, n: r.n, heading: r.heading, level: r.level, ...(e && isTitlePage(e) ? { bare: true, ...(titled ? { builds: true } : {}) } : {}), empty: !e || (!lists.has(r.id) && !built && !(isMapSection(e) && mapFigure(e, figureWords())) && !treeStands(e) && isEmptyPart(e, wordCount(pageBodyPlain(e)))) };
  });
  // a Contents lists what goes out (Fable, Dec 26, 12:17 pm: the same ones as the count at the foot), and with nothing to list it has nothing in it
  const home = new Set(stayHome(facts));
  return facts.map((p) => (lists.has(p.id) && !contentsRows(p.id, named.filter((x) => !home.has(x.id))).length ? { ...p, empty: true } : p));
}

/** The Sections that stay home until she ticks them (beforeExportRules.ts): what the Export window, Publish and printing leave unticked as they open. */
export const homeOf = (entryId: string): string[] => stayHome(publicationFacts(entryId));

/** The Doc this page is a Part of, read from the store (the caller flushes the open page's typing first). Null: no such page. With `said`, her Comments go with the words, for the Word file alone: their ends are written into a copy of each Part's words and their own words are gathered there (store/commentAnchors.ts). */
export function readPublication(entryId: string, said?: string[], /** her Index's marks, written into a copy of each Section's words (reorg/indexActs.ts) */ mark?: (id: string, text: string) => string): PubDoc | null {
  const e0 = getJournalEntry(entryId);
  if (!e0) return null;
  const set = e0.projectId ? getProject(e0.projectId) : null;
  const made = !!set && !isAutoSet(set);
  const rows = made && set
    ? partsOfDoc(set.id).map((p) => ({ id: p.id, name: p.named ? p.name : '', heading: p.name, level: p.level }))
    : [{ id: e0.id, name: (e0.pageSettings?.name ?? '').trim(), heading: (e0.pageSettings?.name ?? '').trim() || firstLine(e0.text ?? '').trim(), level: 0 }];
  const parts: PubViewPart[] = [];
  const cited = rows.flatMap((r) => citedBy(getJournalEntry(r.id)?.text ?? ''));
  const sections = rows.map((r) => getJournalEntry(r.id)), collection = isCollection(sections), book = bookDepth(sections, menuTypeOf(entryId));
  const counters: FigureCounters = { figure: 0, table: 0 };   // numbered through the whole piece, as on her screen
  const sourced = sourcesOf(rows.map((r) => r.name), menuTypeOf(entryId) as PageType | null);   // an annotated bibliography's "Source 1", "Source 2"...
  const working = herNames(rows.map((r) => r.name), menuTypeOf(entryId) as PageType | null);   // a preset's working names (a letter's "Why Me"): no heading in a file until she picks where names stand
  const broken = breaksBetween(rows.map((r) => r.name), menuTypeOf(entryId) as PageType | null);   // (a Short Story's Parts, a Lyric or Collage Essay's Sections: the files set them apart)
  rows.forEach((r, i) => {
    const hers = getJournalEntry(r.id);
    if (!hers) return;
    // her Map Section is its picture alone (store/worldMapOut.ts): no words of it, and no heading over it
    const chart = isMapSection(hers);
    // her Family Tree is one picture under the Section's name (store/worldTreeOut.ts); with nobody in it, nothing
    const family = isTreeSection(hers);
    // a Sources Section with nothing of hers in it goes out as the list it builds (store/builtSources.ts): read here from every Section, again from the chosen ones as a file is made
    // HER INDEX (store/bookIndex.ts): a Section that builds itself too. Here its entries stand with no page: the pages are a whole layout, worked out only where they are shown or go out
    const index = made && set && isIndexSection(hers) ? set.id : null;
    const indexAs = (ids: readonly string[] | null, plan: PubPlan | null, numbers: boolean, as?: readonly PubViewPart[]): JournalEntry => ({ ...hers, text: indexWords(indexPrint(r.id, index!, { ids, plan, numbers, as })) });
    const builds = !chart && !family && !index && buildsItself(hers), made0 = builds ? withBuilt(hers, cited) : index ? indexAs(null, null, false) : hers;
    const fields = (made: JournalEntry) => { if (!made.text) return null; const f = exportPageFiles(made); return { md: f.md, txt: f.txt, src: f.src, html: markdownToHtml(f.src, { scenes: true }) }; };
    const carried = said && !builds && !index ? withComments(made0, said) : made0;
    // her Index's marks go in last, into a copy: her Comments are anchored on her own words first (the marks' places are counted without the Comments' ends, store/wordIndex.ts)
    const e = mark ? { ...carried, text: mark(r.id, carried.text ?? '') } : carried;
    const tpl = e.pageSettings?.template;
    const story: StoryKind | null = e.pageType !== 'script' && e.pageType !== 'board' && isStoryKind(tpl) ? tpl : null;   // an in-world document (store/storyDocs.ts)
    const prose = e.pageType !== 'script' && e.pageType !== 'board' && (builds || !!index || !e.pageSettings?.template || !!story);
    // footnotes and endnotes (Nick ruled A, Nov 21): the note lines leave the words, each [^label] in them becomes a private marker the file's own numbering replaces (publishingText.ts layNotes), and the notes go beside the Part already written for the three formats
    // Chicago's cites become notes before hers are read, so the two are numbered together; the others are turned by the file's own words (store/pageExport.ts), so the count leaves them out
    const words0 = prose && reorgFor(getTheme()) ? notesToEnd(e.text ?? '') : e.text ?? '';
    const printed = prose ? citesOut(words0, e.id) : words0, out = prose && citesAreNotes(e.id) ? printed : words0;
    const nb = reorgFor(getTheme()) && prose ? readNotes(out) : null;
    const notes: PubNote[] = nb ? nb.notes.map((n) => ({ label: n.label, endnote: n.endnote, md: n.text, txt: stripLine(n.text, { lists: true }), html: inlineHtml(n.text) })) : [];
    const body = nb && nb.notes.length > 0 ? writeMarkers(nb.body, nb.notes.map((n) => n.label), noteMarker) : out;
    const from = { ...counters };   // Publish's reading page counts the same figures again, from the same number
    // Characters with portraits go out person by person, each with their picture (TRUST's castEntries); chosen again, the same person is the same figure, so a picture already fetched stays
    const faces = new Map<string, OutFigure>();
    const facedFor = (ids?: readonly string[]) => {
      const made = builds ? castFigures(castEntries(hers, ids), figureWords(), stripLine) : null;
      if (made) made.figures = made.figures.map((f) => { const key = `${f.id ?? ''}\n${f.said}`; return faces.get(key) ?? (faces.set(key, f), f); });
      return made;
    };
    const faced = facedFor();
    const map = chart ? mapFigure(hers, figureWords()) : null;
    if (map) holdMap(map);
    const tree = family ? treeFigure(hers, figureWords()) : null;
    const sheet = isTitlePage(e) ? parseTitlePage(e.text ?? '') : null;
    const paper = PAPER[styleGuideOf(e.id) ?? ''], blockHead = paper === 'mla' && (isTitlePage(e) || (e.pageSettings?.name ?? '').trim().toLowerCase() === 'heading block');
    const lifted = faced ?? (map || tree ? { text: figureMarker(0), figures: [(map ?? tree)!] } : prose ? liftFigures(body, guideFor(e.id), counters, figureWords()) : { text: body, ...NONE });
    // her Headline (or a Resume's name) goes out as the file's title: its first line headed as one, its own name not printed (reorg/headline.ts)
    const headline = prose && !builds && !index && !isTitlePage(e) && goesAsTitle(rows.map((x) => x.name), menuTypeOf(entryId) as PageType | null, r.name) && !!titleLine(lifted.text);
    // an in-world document goes out wearing its dress as the marks every writer of files reads (store/storyDocs.ts)
    const goes0 = story ? storyMarks(story, lifted.text) : lifted.text, goes = headline ? asTitleText(goes0) : goes0;
    const files = exportPageFiles({ ...e, text: goes });
    files.bare = stripMarkers(files.bare);   // a figure's marker is not a word either
    const words = builds || index ? 0 : wordCount(files.bare) + (prose && !faced ? wordsInFigures(e.text ?? '') : 0);   // N-2: a number written in the file is not a word she wrote; a built list is not her words. Her figures were lifted out of `bare`: their cells and captions are hers (Fable, Dec 24: one count)
    const annot = prose && sourced(r.name);   // a source: its citation hangs and her note is set in under it (the web page here; Word, the PDF and the count by this mark)
    const asWritten = prose ? markdownToHtml(files.src, { scenes: menuTypeOf(e.id) !== 'poem', verse: menuTypeOf(e.id) === 'poem' }) : '';   // (a poem keeps its own shape: its dividers as she set them)
    const web = annot ? sourceHtml(asWritten, paper === 'mla' ? '1in' : '.5in') : asWritten;
    // her Title Page is no prose, but its lines have places (at the left, at the right, in the middle), and a web page keeps them too
    const sheeted = isTitlePage(e) ? markdownToHtml(files.src) : '';   // ('' for an empty one: it still counts as holding nothing)
    const points = fileSize({ size: e.pageSettings?.size, born: e.pageSettings?.born });   // the size she picked; none: each file's own
    parts.push({
      id: e.id, name: r.name, level: r.level, md: putFigures(files.md, lifted.figures, 'md', inlineHtml), txt: putFigures(files.txt, lifted.figures, 'txt', inlineHtml), src: files.src, ...(notes.length > 0 ? { notes } : {}), ...(lifted.figures.length > 0 ? { figures: lifted.figures } : {}),
      n: i + 1, heading: r.heading, words,
      html: prose ? putFigures(web, lifted.figures, 'html', inlineHtml) : sheeted ? `<div data-title-page="${blockHead ? 'block' : ''}">\n${sheeted}\n</div>` : (tpl === 'bibliography' ? files.src.split(/\n{2,}/).filter((p) => p.trim()).map((p) => `<p>${p.split('\n').map(inlineHtml).join('<br>\n')}</p>`).join('\n') : plainToHtml(files.txt)), ...(lifted.figures.length > 0 ? { webHeld: web } : {}),
      ...(story ? { story } : {}),
      view: story ? storyView(story, goes, lifted.text, lifted.figures) : faced || map || tree ? putFigures(decorateMarkdownForCard(lifted.text, null), lifted.figures, 'html', inlineHtml) : chart ? esc(deskTerm('worldLandNone')) : family ? esc(deskTerm('worldTreeNone')) : !prose ? esc(files.txt) : viewOf(printed, (t) => { const numbered = !!(prose && menuTypeOf(e.id) === 'poem' && lineNumbersOn(e.id)); const poem = prose && menuTypeOf(e.id) === 'poem', plain = (x: string) => (poem ? verseTurns(decorateMarkdownForCard(x, null), x) : decorateMarkdownForCard(x, null)), draw = (x: string) => (numbered ? verseMarks(plain(x), x) : plain(x)); return lifted.figures.length === 0 ? draw(t) : putFigures(draw(liftFigures(t, guideFor(e.id), { ...from }, figureWords()).text), lifted.figures, 'html', inlineHtml); }, !!nb),
      empty: builds || index ? !e.text : !(chart && map) && !(family && tree) && isEmptyPart(e, words) && lifted.figures.length === 0,
      ...(chart || (family && !tree) ? { bare: true } : {}), ...(tree ? { pictured: true } : {}),
      ...(prose && buildsContents(hers) ? { contents: true } : {}),
      ...(prose || isTitlePage(e) ? {} : { plain: true }),
      ...(tpl === 'bibliography' ? { hang: true, ownPage: true as const, endsPage: true as const } : {}),
      ...(annot ? { annot: true as const } : {}),
      // a Poem keeps its stanzas whole in Word and the PDF, and carries its line numbers there where she has them on (store/verse.ts)
      ...(prose && menuTypeOf(e.id) === 'poem' ? { poem: true as const, ...(r.name.trim() && !working.has(r.name.trim().toLowerCase()) ? {} : { listed: poemLine(e.text ?? '') }), ...(lineNumbersOn(e.id) ? { verse: verseNumbers(files.src.replace(/\s+$/, '').replace(/^\u0003\d+\u0004$/gm, '')) } : {}) } : {}),
      // a FAQ's question, a story's or an essay's title: the contents call it by her first words (the heading they are, not the count)
      ...(prose && (e.text ?? '').trim() && takesHerTitle(rows.map((x) => x.name), menuTypeOf(entryId) as PageType | null, r.name) ? { listed: firstLine(e.text ?? '') } : {}),
      ...((collection && menuTypeOf(e.id) === 'poem') || (book !== null && r.level <= book) ? { ownPage: true as const } : {}),
      // no name over a Title Page (Fable, Dec 25, 8:03 pm): the Word file carries it out of sight and gives it back (store/proseDocx.ts)
      ...(isTitlePage(e) && !blockHead ? { titlePage: true as const, bare: true, ownPage: true as const, endsPage: true as const } : {}),
      // MLA has no title page: her heading block (or the Title Page she made of it) stands unnamed at the top of page 1, and her words go on under it
      ...(blockHead ? { blockHead: true as const, bare: true } : {}),
      ...(working.has(r.name.trim().toLowerCase()) ? { unsaid: true as const, bare: true } : {}),
      ...(headline ? { headline: true as const, bare: true, listed: titleLine(lifted.text) } : {}),
      // her own words in a Section whose break is the form (publishingText.ts apart): not a Title Page, a built list, a picture or a book's own page
      ...(broken && prose && !builds && !index && !chart && !family && !isTitlePage(e) && tpl !== 'bibliography' && !(menuTypeOf(e.id) === 'story' && bookPageOf(e.pageSettings?.name ?? '')) ? { apart: breakEnds(files.src) } : {}),
      ...(paper ? { guide: paper } : {}),
      // A BOOK'S PAGES, on a story (Fable, Dec 26): a page of its own, no name over it
      ...(((matter) => (matter ? { matter, bare: true as const, ownPage: true as const, endsPage: true as const } : {}))(prose && menuTypeOf(e.id) === 'story' ? bookPageOf(e.pageSettings?.name ?? '') : null)),
      // APA's abstract has a page of its own, and the text starts the next one
      ...(paper === 'apa' && (e.pageSettings?.name ?? '').trim().toLowerCase() === 'abstract' ? { abstract: true as const, ownPage: true as const, endsPage: true as const } : {}),
      ...(sheet ? { sheet } : {}),
      cites: citedBy(hers.text ?? ''),
      ...(builds ? { builds: (chosen: readonly string[], ids: readonly string[]) => {
        const made = withBuilt(hers, chosen, ids);
        if (!made.text) return null;
        const cast = facedFor(ids), f = exportPageFiles(cast ? { ...made, text: cast.text } : made), held = markdownToHtml(f.src, { scenes: true });
        if (!cast) return { md: f.md, txt: f.txt, src: f.src, html: held, figures: undefined, webHeld: undefined };
        const put = (s: string, how: 'md' | 'txt' | 'html') => putFigures(s, cast.figures, how, inlineHtml);
        return { md: put(f.md, 'md'), txt: put(f.txt, 'txt'), src: f.src, html: put(held, 'html'), figures: cast.figures, webHeld: held };
      } } : {}),
      ...(index ? { index, builds: (_c: readonly string[], ids: readonly string[]) => fields(indexAs(ids, null, false)), indexPaged: (ids: readonly string[], plan: PubPlan | null, as?: readonly PubViewPart[]) => fields(indexAs(ids, plan, true, as)) } : {}),
      ...(e.pageSettings?.face?.name ? { face: e.pageSettings.face.name } : story ? { face: STORY_FACE_NAME[story], dress: true as const } : {}),
      ...(points ? { size: points } : {}),
      ...pageKeys(e),
    });
  });
  // a Contents on the reading page: a row for each named Section after it; its pages are set with the rest (reorg/publishPages.ts)
  const named = parts.map((p) => ({ id: p.id, name: (p.headline || (p.unsaid && (p.poem || p.listed)) ? '' : p.name.trim()) || p.listed || '', level: p.level }));
  for (const p of parts) {
    if (!p.contents) continue;
    const toc = contentsRows(p.id, named);
    if (!toc.length) continue;
    p.empty = false;
    p.view = `<span class="wz-toc">${toc.map((r) => `<span class="wz-toc-row" data-toc="${esc(r.id)}" style="--toc-level:${r.level}">${esc(r.name)}</span>`).join('\n')}</span>`;
  }
  const title = made && set ? docTitle(set) : null;
  const called = (made && set ? docCalled(set) : parts[0]?.heading) ?? '';
  const name = (made && set ? docNameBorrowed(set) : pageNameBorrowed(e0)) ? borrowedName(called) : called;   // her first line stands for her name: cut short (store/entryText.ts)
  return { docId: made && set ? set.id : null, title, name, parts, ...(book !== null ? { book } : {}), ...(said ? { comments: said } : {}) };
}

// Her words written under a note (the editor let her, before INK's mend): the file reads the note lines her words cite as notes, at the end, and prints those words above them (Fable, Dec 25, 8:03 pm)
const notesToEnd = (text: string): string => {
  const lines = text.split('\n'), cited = new Set(markersIn(lines.filter((l) => !isNoteLine(l)).join('\n')));
  const note = (l: string): boolean => { const label = /^\[\^([\w-]+)\]:/.exec(l)?.[1]; return !!label && cited.has(label); };
  if (!lines.slice(0, noteStart(lines)).some(note)) return text;
  return `${lines.filter((l) => !note(l)).join('\n').replace(/\s+$/, '')}\n\n${lines.filter(note).join('\n')}`;
};

/** A Page with her Comments' ends written into a copy of its words; a screenplay or a Board has none to carry. */
const withComments = (e: JournalEntry, said: string[]): JournalEntry =>
  e.pageType === 'script' || e.pageType === 'board' ? e : { ...e, text: anchorComments(e, (note) => said.push(note) - 1) };

/** Her Comments on what this Doc can send: `any` at all (the window shows its line only then), and how many go with what is ticked: the Parts she has not left out, and the pages she attached. */
export function commentsOf(entryId: string, doc: PubDoc, off: ReadonlySet<string>, attached: ReadonlySet<string>): { any: boolean; going: number } {
  const on = (e: JournalEntry | null | undefined): number => (!e || e.pageType === 'script' || e.pageType === 'board' || buildsItself(e) ? 0 : commentCount(e));
  let any = false, going = 0;
  for (const p of doc.parts) { const n = on(getJournalEntry(p.id)); any ||= n > 0; if (!off.has(p.id)) going += n; }
  for (const a of docAssetsOf(entryId)) {
    if (a.boxId || !attached.has(attachKey(a))) continue;
    const n = on(getJournalEntry(a.entryId)); any ||= n > 0; going += n;
  }
  return { any, going };
}

/** The open page's own Plan as the file carries it (item 5a): the rows of the board its Plan tab shows, hidden cards left out, in her order and indents. Null: no board, or nothing on it. Read at the moment of export, so a row she moved while the sheet was open is as she left it. */
export function publicationPlan(entryId: string, label: string, untitled: string): PubPlan | null {
  const page = getJournalEntry(entryId);
  const planId = firstPlanOf(entryId);   // the Page's, whichever Section she exports from (store/planShowing.ts)
  const board = planId ? getJournalEntry(planId) : null;
  if (!page || !board) return null;
  const hidden = new Set<string>(page.pageSettings?.hiddenPlanCards ?? []);
  const rows = planRows(liveBoxes(board.boxes), hidden, (b) => (b.entryId ? titleOfText(getJournalEntry(b.entryId)?.text) : ''));
  return rows.length === 0 ? null : { label, rows: rows.map((r) => ({ number: r.number, depth: r.depth, title: r.title || untitled })) };
}

/** One asset of the Doc as the file carries it, or null when it is gone (a deleted page, a card no longer on its board): a missing thing is not attached, nothing else is dropped. A page or board goes out as its own export does
 *  (the same seam a Part uses); one card of a board goes out as a board of that one card, so its text, a pinned page's name or the honest ink note are written exactly as the board's own export writes them. */
function assetSrc(a: { entryId: string; boxId?: string }, untitled: string): { src: JournalEntry; title: string } | null {
  const e = getJournalEntry(a.entryId);
  if (!e) return null;
  if (a.boxId) {
    const box = liveBoxes(e.boxes).find((b) => b.id === a.boxId);
    if (!box) return null;
    return { src: { ...e, pageType: 'board', boxes: [box] }, title: firstLine(box.text ?? '').trim() || untitled };
  }
  return { src: e, title: (e.pageSettings?.name ?? '').trim() || firstLine(e.text ?? '').trim() || untitled };
}

function assetOut(a: { entryId: string; boxId?: string }, untitled: string, said?: string[]): DocxAsset | null {
  const found = assetSrc(a, untitled);
  if (!found) return null;
  const s = said && !a.boxId ? { ...found, src: withComments(found.src, said) } : found;
  const prose = s.src.pageType !== 'script' && s.src.pageType !== 'board' && (!s.src.pageSettings?.template || isStoryKind(s.src.pageSettings.template));
  const lifted = prose ? liftFigures(s.src.text ?? '', guideFor(s.src.id), { figure: 0, table: 0 }, figureWords()) : { text: s.src.text ?? '', ...NONE };
  const files = exportPageFiles(lifted.figures.length > 0 ? { ...s.src, text: lifted.text } : s.src);
  const web = prose ? markdownToHtml(files.src, { scenes: true }) : '';
  return { title: s.title, md: putFigures(files.md, lifted.figures, 'md', inlineHtml), txt: putFigures(files.txt, lifted.figures, 'txt', inlineHtml), src: files.src, html: prose ? putFigures(web, lifted.figures, 'html', inlineHtml) : plainToHtml(files.txt), ...(lifted.figures.length > 0 ? { figures: lifted.figures, webHeld: web } : {}), ...(prose || isTitlePage(s.src) ? {} : { plain: true }) };
}

/** The Doc's own assets she can attach: each with the key it is ticked under and the name it is listed by. A missing one (a deleted page, a card gone from its board) is not offered. Light: no file is built. */
export function attachables(entryId: string, untitled: string): Array<{ key: string; title: string }> {
  const out: Array<{ key: string; title: string }> = [];
  for (const a of docAssetsOf(entryId)) {
    const s = assetSrc(a, untitled);
    if (s) out.push({ key: attachKey(a), title: s.title });
  }
  return out;
}

/** The assets she ticked, as the file carries them (item 5b; stage menus A4: attached only if she chooses, never by default): the Doc's OWN assets (docSettings `assets`, reorg/docSettings.ts) whose key is in `picked`, in the order they joined
 *  the Doc. Null: none ticked, none left, or a loose page (it has no Doc-level assets). Read at the moment of export. */
export function publicationAttach(entryId: string, label: string, untitled: string, picked: ReadonlySet<string>, said?: string[]): PubAttach | null {
  if (picked.size === 0) return null;
  const items: PubAsset[] = [];
  for (const a of docAssetsOf(entryId)) {
    if (!picked.has(attachKey(a))) continue;
    const out = assetOut(a, untitled, said);
    if (out) items.push(out);
  }
  return items.length === 0 ? null : { label, items };
}

/** The open page's Plan against the Doc's Parts: the rows of the board its Plan tab shows (hidden cards left out, a pinned page or an ink card never counted: neither takes a Part), those of them with no Part (a row has one when
 *  FIX's partOfRow finds one in this Doc), and every Part some shown row points at. Before You Export, Workshop's counts and Analyze My Project (build step 5) read it here, so their numbers agree. Light: nothing is built. */
export interface PlanAgainst { rows: number; bare: { boxId: string; title: string }[]; covered: ReadonlySet<string> }
export function planAgainstParts(entryId: string, shown?: string | null): PlanAgainst {
  const none: PlanAgainst = { rows: 0, bare: [], covered: new Set() };
  const page = getJournalEntry(entryId);
  // Feedback counts the Plan showing (step 4 S2); Before You Export names none and counts the first, as the file carries it
  const id = shown === undefined ? firstPlanOf(entryId) : shown;
  const board = id ? getJournalEntry(id) : null;
  if (!page || !board) return none;
  const hidden = new Set<string>(page.pageSettings?.hiddenPlanCards ?? []);
  const docId = docOfPage(entryId);
  const cards = liveBoxes(board.boxes);
  const all = planRows(cards, hidden);
  const rows = all.filter((r) => !r.isPin && !r.isInk);
  // on the Project's series Plan (step 4 S5) only this book's rows are asked for a Section: not the book's own heading, and not the rows every book shares
  const books = namedKindOf(board) === 'series-plan' ? rowBooks(cards, all) : null;
  const asked = rows.filter((r) => !books || (!!docId && books.get(r.boxId) === docId && !cards.find((c) => c.id === r.boxId)?.planBook));
  const shownIds = new Set(rows.map((r) => r.boxId));
  const covered = new Set((board.pageLinks ?? []).filter((l) => !l.deletedAt && !!l.aBoxId && !l.bBoxId && shownIds.has(l.aBoxId)).map((l) => l.bEntryId));
  return { rows: asked.length, bare: asked.filter((r) => !partOfRow(board.id, r.boxId, docId)).map((r) => ({ boxId: r.boxId, title: r.title })), covered };
}

/** How many of those rows have no Part (Before You Export's line; stage menus F4). 0 for a page with no Plan. */
export function unattachedPlanRows(entryId: string, shown?: string | null): number {
  return planAgainstParts(entryId, shown).bare.length;
}

/** What the view's list is made of, as one string: the Parts, their order, their names. The view re-reads when it changes (a Part moved from the Front menu), never on her words. */
export function publicationSignature(entryId: string): string {
  // light on purpose: no markup is built, only the ids, levels and names
  const e0 = getJournalEntry(entryId);
  if (!e0) return '';
  const set = e0.projectId ? getProject(e0.projectId) : null;
  if (!set || isAutoSet(set)) return e0.id;
  return `${set.id}\u0001${set.title}\u0001${partsOfDoc(set.id).map((p) => `${p.id}:${p.level}:${p.name}`).join('\u0001')}`;
}

/** The list the Front menu's PARTS tab draws while she is in FINALIZE: the Parts in the Doc's order with their levels, and the Doc's id (null for a loose page: nothing to put in order). Light: no markup. */
export function publicationList(entryId: string): { docId: string | null; rows: Array<{ id: string; n: number; heading: string; level: number }> } {
  const e0 = getJournalEntry(entryId);
  if (!e0) return { docId: null, rows: [] };
  const set = e0.projectId ? getProject(e0.projectId) : null;
  if (!set || isAutoSet(set)) return { docId: null, rows: [{ id: e0.id, n: 1, heading: (e0.pageSettings?.name ?? '').trim() || firstLine(e0.text ?? '').trim(), level: 0 }] };
  return { docId: set.id, rows: partsOfDoc(set.id).map((p, i) => ({ id: p.id, n: i + 1, heading: p.name, level: p.level })) };
}

// THE ONE SET OF WORDS (Nick, Nov 30): the downloaded file's name counts Sections, as the screen beside it does
const partsWord = (): string => (typeof document !== 'undefined' && oneWordsFor(document.documentElement.getAttribute('data-theme')) ? 'Sections' : 'Parts');

export interface PubFile { filename: string; content: string; count: number; mime: string }

const MIME: Record<PubFormat, string> = { md: 'text/markdown', txt: 'text/plain', html: 'text/html' };

// what a file is called: the Page's name, and how many of its Sections went when she left one out (one with nothing in it stays home by itself: that is not her leaving it out)
export function fileBase(doc: PubDoc, ids: readonly string[] | null, count: number): string {
  const kept = ids === null ? null : new Set(chosenParts(doc.parts, ids).map((p) => p.id));
  const home = kept !== null && kept.size < doc.parts.length ? new Set(homeOf(doc.parts[0]!.id)) : null;
  const some = home !== null && doc.parts.some((p) => !kept!.has(p.id) && !home.has(p.id));
  return safeFilenameBase(doc.name, dateStampFallback()) + (some ? ` (${count} of ${doc.parts.length} ${partsWord()})` : '');
}

// HER PICTURES AND CHARTS, HAD BEFORE A FILE THAT HOLDS THEM IS WRITTEN (Figures tip 7): each is fetched or drawn once, and the web markup is laid again with it
type Held = { figures?: readonly OutFigure[]; webHeld?: string; html: string };
export async function withArt(doc: PubDoc, ids: readonly string[] | null, attach: PubAttach | null): Promise<void> {
  const held = [...chosenParts(doc.parts, ids), ...(attach?.items ?? [])] as Held[];
  const figures = held.flatMap((h) => h.figures ?? []);
  if (figures.length === 0) return;
  await readyArt(figures);
  for (const h of held) if (h.figures && h.webHeld !== undefined) h.html = putFigures(h.webHeld, h.figures, 'html', inlineHtml);
}

/** How long a printed book of these comes to, for its inside edge (Fable, Dec 26): the count's own pages, one made Doc at a time (reorg/countDoc.ts); where there is none to count with, her words at a page of a book. */
async function bookLength(chosen: readonly PubViewPart[], shape?: (parts: DocPart[]) => DocPart[]): Promise<number> {
  const docs: PubViewPart[][] = [];
  for (const p of chosen) { if (p.opens || !docs.length) docs.push([p]); else docs[docs.length - 1]!.push(p); }
  let pages = 0;
  for (const d of docs) {
    const c = await countDoc(d[0]!.id, d.map((p) => p.id), undefined, shape);
    pages += c ? c.paged.total : Math.ceil(d.reduce((n, p) => n + p.words, 0) / 250);
  }
  return pages;
}

/** This Project's Sections for the count (reorg/publishProject.ts): they are of more Docs than one, so each is read from its own; a Page's name over its Sections is no Section, and takes the dress of what
 *  follows it. The pages they begin and end are the file's own. No Project: nothing, and the count reads the one Doc as ever. */
function acrossDocs(title: string, chosen: readonly PubViewPart[], shape: (parts: DocPart[]) => DocPart[] = (x) => x): { title: string | null; parts: DocPart[] } | undefined {
  if (!chosen.some((p) => p.opens)) return undefined;
  const known = new Map<string, DocPart>();
  for (const p of chosen) if (!known.has(p.id) && !p.id.startsWith('page:')) for (const s of docRun(p.id).parts) known.set(s.id, s);
  const list: DocPart[] = [];
  for (let i = 0; i < chosen.length; i += 1) {
    const p = chosen[i]!, next = known.get(p.id) ?? chosen.slice(i + 1).map((x) => known.get(x.id)).find((x) => x);
    if (!next) return undefined;
    list.push(known.get(p.id) ?? { id: p.id, text: '', setup: next.setup, face: next.face, points: next.points, name: p.name, level: p.level });
  }
  const parts = shape(list).map((s, i) => {
    const p = chosen[i]!, out: DocPart = { ...s, level: p.level };
    delete out.ownPage; delete out.endsPage;
    return { ...out, ...(p.ownPage ? { ownPage: true } : {}), ...(p.endsPage ? { endsPage: true } : {}), ...(p.bare ? { bare: true } : {}) };
  });
  return { title: title || null, parts };
}

/** Word (.docx), D7: the same Sections, Plan and attachments as the other formats (store/proseDocx.ts writes the file). False when nothing was chosen or the download could not start. */
export async function downloadWord(doc: PubDoc, ids: readonly string[] | null, plan: PubPlan | null = null, attach: PubAttach | null = null, named?: string, /** her words as Track Changes kept them (reorg/changesOut.ts): the file then shows her changes */ was: PubDoc | null = null, /** how she set the whole document, for the count its Contents reads (reorg/docFormat.ts formattedRun) */ shape?: (parts: DocPart[]) => DocPart[], /** what the file says, shown before it is saved (reorg/leftOut.ts) */ leaves?: Leaves): Promise<boolean> {
  const w = await writers().catch(() => null);
  if (!w) return false;   // the writer could not be read (offline before it was ever fetched): nothing is saved, and she is told the download failed
  const own = wordsOwnIndex(doc, ids), hers = own?.doc ?? doc;
  await withArt(hers, ids, attach);
  const out = await withInk(hers, ids);
  // her words as kept are walked the way her words as they stand are: the Index she asked for is Word's one field in both, or the whole list would show as taken out and put back
  if (was) await withArt(was, ids, null);
  const fields = new Set(out.parts.filter((p) => p.wordIndex).map((p) => p.id));
  const before = was?.parts.map((p) => (fields.has(p.id) ? { ...p, wordIndex: true as const } : p)) ?? null;
  // her Contents takes each Section's page from the one count (reorg/countDoc.ts); with none to count it names the Sections
  const chosen = chosenParts(out.parts, ids);
  const counted = chosen.some((p) => p.toc) ? await countDoc(chosen[0]!.id, chosen.map((p) => p.id), undefined, shape, acrossDocs(out.title, chosen as PubViewPart[], shape)).catch(() => null) : null;
  const bytes = w.proseDocx(out.title, out.parts, ids, plan, attach, out.comments, counted ? startPages(counted) : undefined, own?.plan ?? null, before ? { parts: before, merge: w.trackedDoc } : null, (chosen as PubViewPart[]).some((p) => isBook(p.page?.stock)) ? await bookLength(chosen as PubViewPart[], shape) : 0);
  if (bytes && leaves && !leaves({ word: bytes })) return false;
  return !!bytes && triggerDownload(`${named ?? fileBase(doc, ids, chosenParts(doc.parts, ids).length)}.docx`, new Uint8Array(bytes), w.DOCX_MIME);
}

// HER INDEX IN THE WORD FILE is Word's own (reorg/indexWord.ts): where it goes out, the Sections are read once more, a mark after each mention, and its words are wrapped in Word's INDEX field. Her
// Comments keep the numbers the first read gave them (the Sections are read in the same order), and `comments` stays that read's list, with what she attached
const indexGoing = (doc: PubDoc, ids: readonly string[] | null) => doc.parts.find((p) => p.index && (ids === null || ids.includes(p.id)));
/** Will Word ask to number her Index as this file opens? The window says so before she exports. */
export function wordWillAsk(doc: PubDoc, ids: readonly string[] | null): boolean {
  const at = indexGoing(doc, ids);
  return !!at && wordWillNumber(at.index!, ids);
}
function wordsOwnIndex(doc: PubDoc, ids: readonly string[] | null): { doc: PubDoc; plan: WordIndexPlan } | null {
  const at = indexGoing(doc, ids);
  const made = at ? wordIndexFor(at.index!, ids) : null;
  const again = made ? readPublication(at!.id, doc.comments ? [] : undefined, made.mark) : null;
  return again ? { doc: { ...doc, parts: again.parts.map((p) => (p.id === at!.id ? { ...p, wordIndex: true } : p)) }, plan: made!.plan } : null;
}

// HER INDEX IN THE PDF carries the pages as laid; the web page and the two plain files carry the entries alone
function withPages(parts: readonly PubViewPart[], plan: PubPlan | null): readonly PubViewPart[] {
  return parts.map((p) => (p.indexPaged ? { ...p, builds: (_c: readonly string[], ids: readonly string[]) => p.indexPaged!(ids, plan, parts) } : p));
}

/** The PDF's plain face is Times New Roman's widths, as the Word file's is (Fable, Dec 26, 4:08 am); Courier Prime picked for the whole file, under no paper guide, is set as it always was. Read with that export alone. */
const pdfFaces = async (doc: PubDoc, ids: readonly string[] | null) => {
  const w = await writers();
  const parts = doc.parts.filter((p) => ids === null || ids.includes(p.id)), picked = parts.find((p) => p.picked);
  return picked?.picked?.face && picked.face === 'Courier Prime' && !paperGuide(parts) ? w.prosePdfFonts() : w.tinosPdfFonts();
};
/** And her own (Fable, Dec 25): each face a Section or a stretch of words names, read with that export alone. */
async function herFaces(doc: PubDoc, ids: readonly string[] | null, plan: PubPlan | null, attach: PubAttach | null): Promise<Map<string, PdfFace> | null> {
  const w = await writers();
  const names = w.pdfFaceNames(doc.title, doc.parts, ids, plan, attach);   // (her Index unpaged: its pages are a whole layout, and name no face)
  return names.length ? new Map(await Promise.all(names.map(async (n): Promise<[string, PdfFace]> => [n, await w.pdfFace(n)]))) : null;
}

/** PDF, D7: the same again, set in the manuscript face (store/prosePdf.ts). `missing`: the face lacks these characters, so there is no file. */
export async function downloadProsePdf(doc: PubDoc, ids: readonly string[] | null, plan: PubPlan | null = null, attach: PubAttach | null = null, named?: string, cover: Cover | null = null, leaves?: Leaves): Promise<'ok' | 'failed' | { missing: string[] }> {
  try {
    await withArt(doc, ids, attach);
    const inked = await withInk(doc, ids);
    const out = (await writers()).prosePdf(inked.title, withPages(inked.parts, plan), ids, await pdfFaces(inked, ids), plan, attach, await herFaces(inked, ids, plan, attach), cover);
    if (!out) return 'failed';
    if ('missing' in out) return out;
    if (leaves && !leaves({ sheets: out.pages })) return 'failed';
    return triggerDownload(`${named ?? fileBase(doc, ids, chosenParts(doc.parts, ids).length)}.pdf`, out.bytes, 'application/pdf') ? 'ok' : 'failed';
  } catch {
    return 'failed';   // the face could not be read (offline before it was ever fetched): nothing is saved, and she is told the download failed
  }
}

/** The file for the Parts chosen (`ids` null: every Part), in the Doc's own order. Nothing chosen: no file (count 0). */
export function publicationFile(doc: PubDoc, format: PubFormat, ids: readonly string[] | null, plan: PubPlan | null = null, attach: PubAttach | null = null): PubFile | null {
  const text = publicationText(doc.title, doc.parts, format, ids, plan, attach);
  if (text.count === 0) return null;
  const base = fileBase(doc, ids, text.count);
  return { filename: `${base}.${format}`, content: format === 'html' ? withFigureStyle(wrapHtml(doc.name || base, text.content)) : text.content, count: text.count, mime: MIME[format] };
}

/** The Web Page as it is saved: her pictures in it, and the letters of a face she picked in the window (base64, so it reads the same on any computer). */
export async function webPage(doc: PubDoc, ids: readonly string[] | null, plan: PubPlan | null = null, attach: PubAttach | null = null): Promise<PubFile | null> {
  await withArt(doc, ids, attach);
  const f = publicationFile(await withInk(doc, ids, true), 'html', ids, plan, attach);
  const face = webPicks(chosenParts(doc.parts, ids))?.face;
  if (!f || !face) return f;
  const w = await writers();
  if (!w.travels(face)) return f;
  const base64 = (bytes: Uint8Array): string => { let s = ''; for (let i = 0; i < bytes.length; i += 32768) s += String.fromCharCode(...bytes.subarray(i, i + 32768)); return btoa(s); };
  const { css } = await w.faceFiles(face, (_i, bytes) => `data:font/woff;base64,${base64(bytes)}`);
  return { ...f, content: (f.content as string).replace('</style>', () => `</style>\n<style>\n${css}\n</style>`) };
}

/** Hand the file to the browser's own download (the app's one mechanism). False when nothing was chosen or the download could not start. */
export async function downloadPublication(doc: PubDoc, format: PubFormat, ids: readonly string[] | null, plan: PubPlan | null = null, attach: PubAttach | null = null, named?: string, leaves?: Leaves): Promise<boolean> {
  const f = format === 'html' ? await webPage(doc, ids, plan, attach).catch(() => null) : publicationFile(doc, format, ids, plan, attach);
  if (f && leaves && !leaves(format === 'html' ? { page: f.content } : { words: f.content })) return false;
  // a name she typed in the Export window goes before the ending the file already has
  return !!f && triggerDownload(named ? named + f.filename.slice(f.filename.lastIndexOf('.')) : f.filename, f.content, f.mime);
}

/** An e-book (.epub): the same Sections, Plan and attachments, a Section a file (reorg/publishEpub.ts, loaded when she asks for it). False when nothing was chosen or the download could not start. */
export async function downloadEpub(doc: PubDoc, ids: readonly string[] | null, plan: PubPlan | null = null, attach: PubAttach | null = null, named?: string, title?: string, hers?: { cover?: Cover | null; author?: string }, leaves?: Leaves): Promise<boolean> {
  try {
    const { epubBytes } = await import('./publishEpub');
    const bytes = await epubBytes(await withInk(doc, ids, true), ids, plan, attach, title || doc.name.trim() || fileBase(doc, null, doc.parts.length), hers);
    if (bytes && leaves && !leaves({ book: bytes })) return false;
    return !!bytes && triggerDownload(`${named ?? fileBase(doc, ids, chosenParts(doc.parts, ids).length)}.epub`, new Uint8Array(bytes), 'application/epub+zip');
  } catch {
    return false;   // a picture that could not be drawn is left out with its line; anything worse saves nothing and says so
  }
}

/** The PDF's own laid pages, for the Export window's preview: what the file would hold, page by page. */
export async function publicationPages(doc: PubDoc, ids: readonly string[] | null, plan: PubPlan | null = null, attach: PubAttach | null = null, cover: Cover | null = null): Promise<PdfPage[] | null> {
  const out = await publicationPrint(doc, ids, plan, attach, cover);
  return out && 'pages' in out ? out.pages : null;
}
/** The PDF as the download makes it, for the window's picture and for Print: its pages, or the letters the face lacks. */
export async function publicationPrint(doc: PubDoc, ids: readonly string[] | null, plan: PubPlan | null = null, attach: PubAttach | null = null, cover: Cover | null = null): Promise<ProsePdf | null> {
  try {
    await withArt(doc, ids, attach);
    const inked = await withInk(doc, ids);
    return (await writers()).prosePdf(inked.title, withPages(inked.parts, plan), ids, await pdfFaces(inked, ids), plan, attach, await herFaces(inked, ids, plan, attach), cover);
  } catch {
    return null;
  }
}

/** What the clipboard is given, for the Parts chosen: the plain words (Copy Text) or the words as the page draws them with the plain words beside (Copy as Formatted). Null: nothing chosen. */
export function publicationCopy(doc: PubDoc, kind: 'text' | 'formatted', ids: readonly string[] | null, plan: PubPlan | null = null, attach: PubAttach | null = null): { plain: string; html: string | null } | null {
  const plain = publicationText(doc.title, doc.parts, 'txt', ids, plan, attach);
  if (plain.count === 0) return null;
  return { plain: plain.content, html: kind === 'formatted' ? publicationText(doc.title, doc.parts, 'html', ids, plan, attach).content : null };
}

/** Copy the Parts chosen. Formatted puts web markup AND the plain words on the clipboard (the receiving app takes the one it reads); where the browser cannot, the plain words go. True only when something landed. */
export async function copyPublication(doc: PubDoc, kind: 'text' | 'formatted', ids: readonly string[] | null, plan: PubPlan | null = null, attach: PubAttach | null = null, leaves?: Leaves): Promise<boolean> {
  if (kind === 'formatted') await withArt(doc, ids, attach);
  const c = publicationCopy(doc, kind, ids, plan, attach);
  if (!c) return false;
  if (leaves && !leaves(c.html !== null ? { page: c.html } : { words: c.plain })) return false;
  if (c.html !== null && typeof navigator !== 'undefined' && navigator.clipboard?.write && typeof ClipboardItem !== 'undefined') {
    recordShadow(c.plain);   // the writer's own words, copied out: pasting them back passes the wall (copyText's own rule)
    (window as unknown as { __wzLastCopy?: string; __wzLastCopyHtml?: string }).__wzLastCopy = c.plain;
    (window as unknown as { __wzLastCopyHtml?: string }).__wzLastCopyHtml = c.html;
    try {
      await navigator.clipboard.write([new ClipboardItem({
        'text/html': new Blob([c.html], { type: 'text/html' }),
        'text/plain': new Blob([c.plain], { type: 'text/plain' }),
      })]);
      return true;
    } catch { /* fall through to the plain words */ }
  }
  return copyText(c.plain);
}

// the harness's door: read and build, the same functions the view calls; present only under the reorg switch
if (REORG && typeof window !== 'undefined') {
  (window as unknown as { wrizoPublish?: unknown }).wrizoPublish = {
    read: (id: string) => readPublication(id),
    page: (id: string) => { const e = getJournalEntry(id); return e ? exportPageFiles(e) : null; },   // one Section's own files, as Download Everything makes them
    file: (id: string, format: PubFormat, ids: string[] | null) => { const d = readPublication(id); return d ? publicationFile(d, format, ids) : null; },
    copy: (id: string, kind: 'text' | 'formatted', ids: string[] | null) => { const d = readPublication(id); return d ? publicationCopy(d, kind, ids) : null; },
  };
}
