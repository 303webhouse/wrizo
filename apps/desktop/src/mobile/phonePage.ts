// HER PAGE AS THE PHONE READS IT (MOBILE-B; Fable, Dec 24, 12:55 am: "Nothing of the app's own code or marks may show as words, and nothing of hers may be missing without a line that says so"). The steps Publish
// takes for one Section (reorg/publishing.ts readPublication), from the same small readers and without its file writers: a Sources Section's built list, cites as they print, notes under their numbers, tables,
// charts and pictures as figures. Nothing is written.
import type { Box } from '../types';
import { liveBoxes } from '../store/boxTombstones';
import { buildsContents, buildsItself, citedBy, contentsRows, withBuilt } from '../store/builtSources';
import { mapCast, type MapWish } from '../store/worldMap';
import { buildsOf, buildsWorld } from '../store/worldSections';
import { isTreeSection, treeFigure, treeStands } from '../store/worldTreeOut';
import { partsOfDoc } from '../reorg/partsSeam';
import { fieldsOfKind } from '../store/cardKinds';
import { citesAreNotes, citesOut } from '../store/citePrinter';
import { deskTerm, type DeskTermId } from '../store/deskLexicon';
import { firstPlainLine } from '../store/entryText';
import type { Guide } from '../store/figureCaptions';
import { liftFigures, putFigures, type FigureCounters } from '../store/figureOut';
import { makePicture, readFigures, stripFigures } from '../store/figures';
import { stripLine } from '../store/markRuns';
import { exportPageFiles } from '../store/pageExport';
import { isPictureField } from '../store/peoplePickers';
import { faceOf, isKept, keptOf } from '../store/keptPerson';
import { getJournalEntry } from '../store/persistence';
import { menuTypeOf, styleGuideOf } from '../reorg/docSettings';
import { POEM_N } from '../reorg/sectionAsks';
import { readNotes, writeMarkers } from '../reorg/footnotes';
import { footParts } from '../reorg/footHome';
import { inlineHtml, markdownToHtml, plainToHtml } from '../reorg/publishingHtml';
import { noteMarker, publicationText } from '../reorg/publishingText';

const GUIDES: Record<string, Guide> = { mla: 'MLA', apa: 'APA', chicago: 'Chicago', ap: 'AP' };

/** Figures are numbered through the whole piece: what the Sections before this one hold is counted first. */
function countedBefore(before: readonly string[]): FigureCounters {
  const counters: FigureCounters = { figure: 0, table: 0 };
  for (const id of before) for (const f of readFigures(getJournalEntry(id)?.text ?? '')) counters[f.kind === 'table' ? 'table' : 'figure'] += 1;
  return counters;
}

// A CONTENTS THAT FILLS ITSELF, on the phone: the named Sections after it, in her order, with no page numbers (the phone has no pages). A Map Section with no land puts nothing on a page, so it is not listed.
const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function contents(e: Parameters<typeof partsOfDoc>[0], after: readonly string[]): string {
  const levels = new Map(partsOfDoc(e).parts.map((p) => [p.id, p.level]));
  const sections = [e.id, ...after].map((id) => {
    const x = getJournalEntry(id), map = !!x && buildsOf(x)?.kind === 'map' && buildsWorld(x);
    const tree = !!x && isTreeSection(x), empty = tree && !treeStands(x);   // a Family Tree with nobody in it puts nothing on a page either
    const built = !!x && (buildsItself(x) || buildsContents(x)), poem = !!x && menuTypeOf(id) === 'poem';
    return { id, name: x?.pageSettings?.name?.trim() ?? '', level: levels.get(id) ?? 0, text: (x && built ? withBuilt(x).text : x?.text) ?? '', built, ...(poem ? { poem: true, ...(POEM_N.test(x?.pageSettings?.name?.trim() ?? '') ? { unsaid: true, bare: true } : {}) } : {}), ...(map ? { bare: true, ...(mapCast(x!) ? { map: true } : {}) } : empty ? { bare: true } : tree ? { tree: true } : {}) };
  });
  // the same ones the files list: a Section with nothing in it is not one of them (reorg/footHome.ts; a Title Page stands before a Contents, never after it)
  const rows = contentsRows(e.id, footParts(sections, 0, false));
  return rows.length ? `<ol class="mc-toc">${rows.map((r) => `<li style="margin-left:${r.level * 16}px">${esc(r.name)}</li>`).join('')}</ol>` : '';
}

/** Her Map Section's picture, as her Page and her files ask for it (store/worldMap.ts); null where this isn't one, or its land is gone. */
export function phoneMap(id: string): MapWish | null {
  const e = getJournalEntry(id);
  return e && buildsOf(e)?.kind === 'map' && buildsWorld(e) ? mapCast(e)?.wish ?? null : null;
}

/** The Section's words as markup, every word escaped by the readers Publish uses; '' where there is nothing to read. `before` and `after`: the Sections round it, in her order. */
export function phonePage(id: string, before: readonly string[], after: readonly string[] = [], /** the Sections that go (a reader's): a built list is made from them alone, as Publish makes it from the chosen ones */ ids?: readonly string[]): string {
  const hers = getJournalEntry(id);
  if (!hers) return '';
  if (buildsContents(hers)) return contents(hers, after);
  // her Family Tree is the picture her Page and her files use (store/worldTreeOut.ts); with nobody in it the Section says its name
  if (isTreeSection(hers)) {
    const tree = treeFigure(hers, { picture: deskTerm('figOutPicture'), missing: deskTerm('figOutMissing') });
    return tree?.screen ? `<figure class="mc-tree">${tree.screen.svg}</figure>` : '';
  }
  const builds = buildsItself(hers), e = builds ? withBuilt(hers, ids?.flatMap((x) => citedBy(getJournalEntry(x)?.text ?? '')), ids) : hers;
  if (!(e.text ?? '').trim()) return '';
  if (e.pageType === 'script') return plainToHtml(e.text ?? '');
  if (!builds && e.pageSettings?.template) return plainToHtml(exportPageFiles(e).txt);
  const out = citesAreNotes(e.id) ? citesOut(e.text ?? '', e.id) : e.text ?? '';
  const nb = readNotes(out);
  const notes = nb ? nb.notes.map((n) => ({ label: n.label, endnote: n.endnote, md: n.text, txt: stripLine(n.text, { lists: true }), html: inlineHtml(n.text) })) : [];
  const body = nb && nb.notes.length > 0 ? writeMarkers(nb.body, nb.notes.map((n) => n.label), noteMarker) : out;
  const lifted = liftFigures(body, GUIDES[styleGuideOf(e.id) ?? ''] ?? 'None', countedBefore(before), { picture: deskTerm('figOutPicture'), missing: deskTerm('figOutMissing') });
  const html = putFigures(markdownToHtml(exportPageFiles({ ...e, text: lifted.text }).src, menuTypeOf(e.id) === 'poem' ? { verse: true } : {}), lifted.figures, 'html', inlineHtml);
  // a note's number is not a link here: the companion's addresses are its own, and a press on "#fn-1" would leave the Page
  return publicationText(null, [{ id: e.id, name: '', level: 0, md: '', txt: '', html, notes }], 'html', null).content
    .replace(/ <a href="#(?:fn|en)ref-[^"]*">\u21a9<\/a>/g, '').replace(/<a href="#(?:fn|en)-[^"]*">([^<]*)<\/a>/g, '$1');
}

/** What the Page holds that the phone does not draw: one line for each, so nothing of hers is missing without a word. */
export function pageElsewhere(id: string): DeskTermId[] {
  const e = getJournalEntry(id);
  if (!e) return [];
  const out: DeskTermId[] = [];   // (her highlights and comments stand on the page: ./phoneMarks.ts)
  if (e.strokes?.length && (e.text ?? '').trim()) out.push('mobileDrawingThere');   // a drawing alone is shown; with words, the words are
  return out;   // (a Section that builds itself is read as it builds: words, or her Map's picture)
}

/** A Board's own: her land and her drawings. */
export function boardElsewhere(boxes: readonly Box[]): DeskTermId[] {
  const live = liveBoxes([...boxes]);
  const out: DeskTermId[] = [];
  if (live.some((b) => b.kind === 'board-meta' && !!b.land?.held)) out.push('mobileLandThere');
  if (live.some((b) => b.kind === 'ink')) out.push('mobileDrawingThere');
  return out;
}

export interface PhoneField { id: string; name: string; text: string; file?: string; /** a kept person's initial */ kept?: string; /** kept in 3D: the initial alone, with no line */ bare?: boolean }

/** A Card's filled boxes as words; a picture field (her Portrait) gives the picture's file. A field she removed says nothing, as on her screen. */
export function cardFacts(boardBoxes: readonly Box[], card: Box, untitled: string): PhoneField[] {
  if (!card.cardKind) return [];
  return fieldsOfKind([...boardBoxes], card.cardKind).flatMap((f): PhoneField[] => {
    const v = card.fields?.[f.id];
    if (!v) return [];
    if (typeof v === 'string') return v.trim() ? [{ id: f.id, name: f.name, text: v.trim() }] : [];
    // a person kept from the Silhouettes tray (store/keptPerson.ts): the drawing's code is 653 KB as it travels, over Fable's 120 KB line, so her initial stands and the phone says where she is drawn. Never a hole
    // a face (INK, Dec 26) is over it too with the grown kit (some 300 KB packed): the same
    // a person kept in 3D is their initial alone on the phone (the trial's edge)
    if (isKept(v)) return [{ id: f.id, name: f.name, text: '', kept: [...firstPlainLine(card.text ?? '')][0]?.toUpperCase() ?? '', ...(keptOf(v) || faceOf(v) ? {} : { bare: true }) }];
    const at = getJournalEntry(v.e);
    const to = v.b ? liveBoxes([...(at?.boxes ?? [])]).find((b) => b.id === v.b) : undefined;
    if (!at || at.deletedAt || at.purgedAt || (v.b && !to)) return [];
    if (isPictureField(f.id) && to?.file) return [{ id: f.id, name: f.name, text: '', file: to.file }];
    return [{ id: f.id, name: f.name, text: firstPlainLine(to ? to.text ?? '' : at.text ?? '') || untitled }];
  });
}

// ---- the phone's Note as a Page (the brief, 3): its picture is a line of its own in her words, as on every other Page ----
/** The line a Page keeps her picture by, from the file's name (`file:<id>`) and the picture's size. */
export const notePictureLine = (file: string, width: number, height: number): string | undefined => makePicture(file.replace(/^file:/, ''), Math.max(1, Math.round(width)), Math.max(1, Math.round(height)), '') ?? undefined;
/** A note Page's words without its picture's line, and the first picture it names. */
export function noteOnPage(text: string): { words: string; file?: string; line?: string } {
  const picture = readFigures(text).find((f) => f.kind === 'picture' && f.id);
  return { words: stripFigures(text).replace(/\n{3,}/g, '\n\n').trim(), ...(picture?.id ? { file: `file:${picture.id}`, line: text.slice(picture.start, picture.end) } : {}) };
}
