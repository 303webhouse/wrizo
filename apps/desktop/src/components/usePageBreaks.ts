// PAGE BREAKS - the writing surface's half (ModeStage). It keeps the one list (store/pageBreaks.ts) for the open page from the hidden letter page
// (store/pageMeasure.ts) and draws the marks (store/pageMarks.ts). THE CADENCE (the box turn, Nov 19: the work is 0.3 ms median, 0.7 worst):
//   per key   - the caret's row in the copy takes the key (one contained row's layout) and the walk runs again, only to decide the page-turn sound,
//               so it rings on the key that turns the page; nothing is published. It runs AFTER the key's frame is drawn, never before it, so no key
//               waits for it (Fable, Dec 4, 8:32 pm: about 10 ms of every key at 50,000 words);
//   a pause   - (400 ms) the copy takes the whole text (only the changed rows are rebuilt and measured), the list is published, and the marks and
//               the count move together (spec §4);
//   open      - the copy's rows are measured in idle slices of 50 rows (about 7 ms each at 50k), after first paint; a resize or the zoom only redraws
//               the marks (the copy reads no window). A Doc's closed Sections are laid ONE to a slice (Fable, Dec 22: 40 laid at once held a pause).
//               A KEY LAYS THE COPY ONLY WHERE IT COULD TURN THE PAGE (Fable, Dec 22: that one row's layout was 6 to 11 ms of every key at 50,000 words). The walk says whether the lines her new letters
//               could fill would put her caret on another page; where they would not, nothing is laid and the pause takes the words.
// The sound keeps #63's rules: it rings only for a turn the writing made (a key within 1.5 s) and once per page per sitting [usePageBreaks §1]
// PAGE NUMBERS S1 (Dec 22): the count is the WORD file's (store/pageGeometry.ts). The copy is set in the face, size and line the file will have, never the screen's; the page holds what her margin, head
// and foot leave; a blank line is the file's paragraph gap; the file's headings stand over their Sections; Sections that print alike flow on, one that differs starts a new page [usePageBreaks §2]
import { useEffect, type RefObject } from 'react';
import { pageAt, wouldTurn, setPageBreaks, clearPageBreaks, getPageBreaks, paginate, paragraphUnits, walkRun, type LineUnit, type RunPart } from '../store/pageBreaks';
import { LAID_KEPT, LetterPage, forgetLaid, PT_PX, chainKey, cleanCaret, cleanText, docRun, dressFor, headed, oneSpaced, dressKey, dressOf, familyOf, laidKept, layText, liveChain, type DocPart, type Laid } from '../store/pageMeasure';
import { PARA_GAP_PT, WORD_FACE, headingPoints, marginsOf, pageBody, paperOf, standsAt, wordsTwips } from '../store/pageGeometry';
import { LETTER_IN_BASE } from '../store/pageScale';
import { mapShape } from '../store/figureOut';
import { treeShare } from '../store/worldTreeOut';
import { sameSetup, type PageSetup } from '../store/proseDoc';
import { ensureFaceLoaded } from '../store/fontRoster';
import { subscribePageDress } from '../store/pageDress';
import { clearMarks, drawMarks } from '../store/pageMarks';
import { rowsFor, lineOf, caretPastSeam } from '../store/lineRows';
import { renumberSeams, screenLineStart, seamsOf, seamsStand, setEnds, setSeams, stepOffSeam, type Seam } from '../store/seams';
import { getJournalEntry } from '../store/persistence';
import { pageShowsInk } from '../store/pageInk';
import { figureBlocks, insideFigure, withFigures, type FigBlock } from '../store/pageFigures';
import { figureLabel, offerFor } from '../store/fillSpace';
import { fillThisSpace } from '../store/fillSpaceAct';
import { readFigures } from '../store/figures';
import { deskTerm } from '../store/deskLexicon';
import { noteRule, sectionNotes, withEnds, withNotes, type SectionNotes } from '../store/pageNotes';
import { footParts } from '../reorg/footHome';

const PAUSE_MS = 400;
const SLICE_ROWS = 50;

// ---- what the file lays around one Section's lines ----
interface Frame { /** To Read Aloud: a paragraph is kept whole on a page */ whole?: true; /** MLA, APA or Chicago: no room between paragraphs */ paper?: true; /** her own word on that, for this file (reorg/docFormat.ts) */ tight?: boolean; /** Chicago's list: the blank line above each entry */ apart?: number; H: number; newPage: boolean; flowGap: boolean; lead: number; spacing: number; /** her Map: one picture this tall */ picture?: number; /** a Poem: its stanzas are kept whole */ keep?: boolean; /** her heads' room in this Section (absent: a paper guide, a poem and a Title Page keep their own): their sizes by level, a single line's share of a size, her name's size where it is printed as a head, and whether a title or a name that is no head stands straight over her words */ heads?: { px: readonly number[]; single: number; name?: number; under?: true }; /** a poem of a collection with a name and no words yet, or a Title Page not filled yet: the file gives it a page, so the count has that page */ named?: boolean }
const headingPitch = (level: number, face: string, setup: PageSetup): number => (headingPoints(level) * dressOf(setup, face, headingPoints(level)).lineHeight + PARA_GAP_PT) * PT_PX;
// A HEAD (Fable, Dec 27; store/proseDocx.ts headTwips and store/prosePdf.ts, the same): over a name or a heading of hers one and a half times its size, under it half, its own lines single; a heading straight under
// a head takes none of its own, and a page's top keeps none of the room over it
function headRoom(out: LineUnit[], heads: NonNullable<Frame['heads']>, gap: number): void {
  for (let i = 0; i < out.length; i += 1) {
    const u = out[i]!, above = i ? out[i - 1]!.head : undefined;
    if (u.head) {
      const px = heads.px[u.head - 1]!;
      out[i] = { ...u, h: Math.max(1, u.n) * px * heads.single, hang: 0, ...(i ? { before: above ? heads.px[above - 1]! / 2 : Math.max(gap, px * 1.5) } : {}) };
    } else if (above) out[i] = { ...u, before: heads.px[above - 1]! / 2 };
  }
}
/** FILL THIS SPACE (figures-build-brief-dec23.md F2): where a break of Section `at` stands before a figure that left three lines or more of room behind it, and paragraphs after the figure could fill it. By the break's offset. */
export function fillsOf(texts: readonly string[], at: number, breaks: readonly number[], left: readonly number[], units: readonly LineUnit[], pitch: number): Map<number, NonNullable<Seam['fill']>> {
  const out = new Map<number, NonNullable<Seam['fill']>>();
  const text = texts[at] ?? '';
  if (!breaks.length) return out;
  const starts = new Set(readFigures(text).map((f) => f.start));
  breaks.forEach((b, k) => {
    if (!starts.has(b)) return;
    const n = offerFor(text, b, left[k] ?? 0, units, pitch), label = n ? figureLabel(texts, at, b) : null;
    if (label) out.set(b, { line: deskTerm('fillLine').replace('{label}', label), press: deskTerm('fillPress'), start: b, n, label });
  });
  return out;
}

// a name at the size she picked for the file may take more lines than one across her words (reorg/docFormat.ts): measured, bold as the file sets it
let pen: CanvasRenderingContext2D | null = null;
const namePitch = (p: DocPart, points: number, paper: boolean): number => {
  pen ??= document.createElement('canvas').getContext('2d');
  if (pen) pen.font = `700 ${points * PT_PX}px ${familyOf(p.face)}`;
  const lines = pen ? Math.max(1, Math.ceil(pen.measureText(p.name).width / ((wordsTwips(p.setup) / 20) * PT_PX))) : 1;
  return (points * dressOf(p.setup, p.face, points).lineHeight * lines + (paper ? 0 : PARA_GAP_PT)) * PT_PX;
};
const singleIn = (p: DocPart, points: number): number => dressOf({ ...p.setup, lineSpacing: 1 }, p.face, points).lineHeight;
// her name set as a head: its lines single, half its size under it (the room over it is the first unit's)
const headName = (p: DocPart, points: number): number => {
  let lines = 1;
  if (p.nameSize) {   // (a size she picked may wrap it: measured, as namePitch does)
    pen ??= document.createElement('canvas').getContext('2d');
    if (pen) pen.font = `700 ${points * PT_PX}px ${familyOf(p.face)}`;
    if (pen) lines = Math.max(1, Math.ceil(pen.measureText(p.name).width / ((wordsTwips(p.setup) / 20) * PT_PX)));
  }
  return points * (singleIn(p, points) * lines + 0.5) * PT_PX;
};

/** Whether the file takes this Section at all: words, or a name of its own, her Map's picture, or her Title Page (empty, it is still its page). */
export const holds = (p: DocPart, text: string): boolean => !!p.map || !!p.tree || !!p.titlePage || text.trim() !== '' || (!p.bare && p.name !== '');
// her Map's picture as the file sets it (store/figureOut.ts, store/proseDocx.ts): across her words' width; turned, the whole page
const pictureH = (setup: PageSetup, turned: boolean, H: number): number => {
  const m = marginsOf(setup), wide = paperOf(setup).w / 72 - (m.inside + m.outside) / 1440;
  return turned ? H : Math.min(H, wide * mapShape(wide) * LETTER_IN_BASE);
};
// her Family Tree as the file sets it (store/worldTreeOut.ts): its own size, never wider than her words
const treeH = (setup: PageSetup, tree: { w: number; h: number }, H: number): number => {
  const m = marginsOf(setup), wide = paperOf(setup).w / 72 - (m.inside + m.outside) / 1440;
  return Math.min(H, wide * treeShare(tree, setup.margins) * (tree.h / tree.w) * LETTER_IN_BASE);
};
export function framesOf(title: string | null, sections: readonly DocPart[], texts: readonly string[]): Frame[] {
  const parts = sections.map((p) => ({ ...p, setup: headed(p) }));
  let any = { head: false, foot: false };
  parts.forEach((p, i) => { if (holds(p, texts[i]!)) { const s = standsAt(p.setup); any = { head: any.head || s.head, foot: any.foot || s.foot }; } });
  let prev: PageSetup | null = null, alone = false;   // alone: what stands before (a picture, her Title Page, her list of sources) has its page to itself
  let ran: DocPart['apart'];   // the words last counted were a Section that stands apart (store/proseDoc.ts)
  // a paper guide: its titles and headings are lines of 12 pt, and APA says her title once more over the first page of text (store/proseDoc.ts)
  const paper = parts.find((p) => p.paper)?.paper, over = (setup: PageSetup, face: string): number => 12 * dressOf(setup, face, 12).lineHeight * PT_PX;
  let again = paper === 'apa' && !!parts.find((p, i) => holds(p, texts[i]!))?.titlePage;
  const headline = parts.some((p, i) => p.headline && texts[i]!.trim() !== '');   // her Headline is the title (publishingText.ts coveredTitle)
  return parts.map((p, i) => {
    const turned = !!p.map?.turned;
    // EVERY POEM OF A COLLECTION BEGINS A PAGE (Fable, Dec 25, 4:36 and 5:31 pm), and every chapter of a book (Nick, 9:47 pm), no switch; the Word file and the PDF have the same rule (store/proseDoc.ts). The parts of a single Poem, a short story and an essay run on
    const newPage = prev !== null && (alone || turned || !!p.ownPage || !sameSetup(prev, p.setup));
    const flowGap = prev !== null && !newPage;
    let lead = 0;
    const titled = title !== null && prev === null && p.titleAt !== 'none' && !headline && !((p.titlePage || p.name.trim().toLowerCase() === 'front matter') && texts[i]!.trim()) && !p.own;   // (publishingText.ts coveredTitle)
    if (titled) lead += p.titleSize ? (p.titleSize * singleIn(p, p.titleSize) * Math.max(1, p.setup.lineSpacing) + (paper ? 0 : PARA_GAP_PT)) * PT_PX : paper ? over(p.setup, WORD_FACE) : headingPitch(1, WORD_FACE, p.setup);
    // the by-line under it, and under her Headline or a lone Page's name: a line of her words
    if (p.byline && (titled || (p.headline && texts[i]!.trim()) || (p.lone && !p.bare && !!p.name))) lead += (p.points * singleIn(p, p.points) * Math.max(1, p.setup.lineSpacing) + (paper ? 0 : PARA_GAP_PT)) * PT_PX;
    // her name a third down the page it begins (the first page's title with it), as the files set it
    const third = p.nameThird && holds(p, texts[i]!) && !p.titlePage && (prev === null ? titled || (!!p.name && !p.bare) : !!p.name && !p.bare && (!!p.ownPage || alone));
    const roomed = !(paper || p.poem || p.titlePage), named = !p.name || p.bare ? 0 : p.nameSize || headingPoints((title !== null ? 2 : 1) + p.level);
    const asHead = roomed && !third && named ? named * PT_PX : 0;
    if (named) lead += asHead ? headName(p, named) : p.nameSize ? namePitch(p, p.nameSize, !!paper) : paper ? over(p.setup, p.face) : headingPitch((title !== null ? 2 : 1) + p.level, p.face, p.setup);
    if (asHead && titled) lead += Math.max(0, asHead * 1.5 - PARA_GAP_PT * PT_PX);   // (the title's own room after it is within the title's pitch: the file takes the larger of the two)
    if (third) lead += Math.max(0, (paperOf(p.setup).h / 3 - pageBody(p.setup, any).top) * PT_PX);
    // between Sections that run into each other the files have a break of their own: a line of her words and a paragraph's room
    if (p.apart && ran && !newPage && !named && !ran.foot && !p.apart.top && texts[i]!.trim()) lead += ((p.points ?? 12) * dressOf(p.setup, p.face, p.points).lineHeight + (paper ? 0 : PARA_GAP_PT)) * PT_PX;
    if (again && holds(p, texts[i]!) && !p.titlePage && !p.abstract && !p.hang) { again = false; lead += over(p.setup, p.face); }
    if (holds(p, texts[i]!)) { prev = p.setup; alone = turned || !!p.endsPage; ran = texts[i]!.trim() ? p.apart : undefined; }
    const H = pageBody(p.setup, any).body * PT_PX, apart = oneSpaced(p) ? over({ ...p.setup, lineSpacing: 1 }, p.face) : 0;
    return { H, newPage, flowGap, lead, spacing: apart ? 1 : Math.max(1, p.setup.lineSpacing), ...(apart ? { apart } : {}), ...(paper ? { paper: true as const } : {}), ...(p.tight !== undefined ? { tight: p.tight } : {}), ...(p.titlePage ? { named: true } : {}), ...(p.aloud ? { whole: true as const } : {}), ...(p.poem ? { keep: true } : {}), ...(p.ownPage && p.name && !p.bare && !p.built && !p.hang ? { named: true } : {}), ...(p.map ? { picture: pictureH(p.setup, turned, H) } : p.tree ? { picture: treeH(p.setup, p.tree, H) } : {}), ...(roomed ? { heads: { px: dressFor(p).headsPx!, single: singleIn(p, p.points), ...(asHead ? { name: asHead } : titled || named ? { under: true as const } : {}) } } : {}) };
  });
}
export function framed(laid: { lines: readonly string[]; units: LineUnit[] }, f: Frame, figs: readonly FigBlock[] = [], notes: SectionNotes | null = null): LineUnit[] {
  const gap = (f.tight ?? f.paper) ? 0 : PARA_GAP_PT * PT_PX;   // the file's room between paragraphs (a paper guide has none)
  if (f.picture) return [{ h: f.picture, n: 1, starts: [0], base: 0, hang: 0, ...(f.lead ? { lead: f.lead } : {}), ...(f.flowGap ? { before: gap } : {}) }];
  // the file needs only the letters of a page's last line to fit: what the spacing adds below it may hang into the margin
  // (a figure is one line, as tall as the file sets it: nothing of it hangs; a paragraph's gap stands above it and under it, as the files set it: store/pageFigures.ts)
  const fig = withFigures(withNotes(laid, notes), figs, f.H);
  const out = paragraphUnits(fig.laid.lines, fig.laid.units, gap, f.paper, f.keep).map((u): LineUnit => ({ ...u, hang: (u.h / u.n) * (1 - 1 / f.spacing), ...(f.keep || f.whole ? { keep: true } : {}) }));
  if (fig.own.size) for (let i = 0; i < out.length; i += 1) {
    if (fig.own.has(out[i]!.base)) out[i] = { ...out[i]!, hang: 0, ...(i ? { before: gap } : {}) };
    else if (i && fig.own.has(out[i - 1]!.base)) out[i] = { ...out[i]!, before: gap };   // (and the room a paragraph leaves under it, as both files have it)
  }
  if (f.heads) headRoom(out, f.heads, gap);
  if (!out.length && f.named) return [{ h: 0, n: 1, starts: [0], base: 0, hang: 0, lead: f.lead }];
  if (out.length && (f.lead || f.flowGap)) {
    // what stands at this Section's top, where it is a head: her name, or her heading with none printed over it
    const h = f.heads, first = out[0]!, top = h ? h.name ?? (first.head ? h.px[first.head - 1]! : 0) : 0;
    const more = h?.under && first.head ? Math.max(0, h.px[first.head - 1]! * 1.5 - PARA_GAP_PT * PT_PX) : 0;
    out[0] = { ...first, lead: f.lead + more, ...(f.flowGap ? { before: Math.max(gap, top * 1.5) } : {}) };
  }
  if (f.apart) out.forEach((u, i) => { out[i] = i ? { ...u, before: f.apart } : { ...u, lead: f.lead ? f.lead + f.apart! : 0 }; });   // (under her list's name, at a page's top too)
  return out;
}

// PAGE NUMBERS S2: what a setup puts at a page's edges, as the Word file does (store/proseDocx.ts edge): her line centred, then the number where she put it
export const shows = (s: PageSetup): boolean => s.pageNumbers.on || (s.headers.on && !!s.headers.text) || (s.footers.on && !!s.footers.text);
// her ink stands where it was drawn, not on the words: a seam or an end would move the words out from under it, so an inked page has neither
const inked = (id: string | null, ed: HTMLElement): boolean => !!id && pageShowsInk(getJournalEntry(id), ed.closest('.wz-ink-sheet')?.getBoundingClientRect().width);
export function seamAt(brk: number, at: number, above: PageSetup, below: PageSetup, page: number): Seam {
  return {
    brk, at,
    foot: above.footers.on ? above.footers.text : '', footNum: above.pageNumbers.on && above.pageNumbers.placement !== 'top-right' ? String(page) : '', footRight: above.pageNumbers.placement === 'bottom-right',
    head: below.headers.on ? below.headers.text : '', headNum: below.pageNumbers.on && below.pageNumbers.placement === 'top-right' ? `${below.lead ? `${below.lead} ` : ''}${page + 1}` : '',
  };
}

// Free Write's last clean line, read backward from the page's end (struck runs and the end guard are not her text)
function lastCleanLine(ed: HTMLElement): string | null {
  const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT);
  let out = '';
  // elements are skipped, so the root's last child IS the page's last text node; previousNode walks back through the text in order
  for (let x: Node | null = w.lastChild(); x; x = w.previousNode()) {
    const tx = x as Text;
    if (tx.parentElement && tx.parentElement.closest('.fo-struck')) continue;
    const d = tx.data.split('​').join('');
    const k = d.lastIndexOf('\n');
    if (k >= 0) return d.slice(k + 1) + out;
    out = d + out;
  }
  return out;
}

export function usePageBreaks(scrollRef: RefObject<HTMLElement | null>, pageId: string | undefined, onTurn: (page: number, fromKey: boolean) => void): void {
  useEffect(() => {
    const scroll = scrollRef.current;
    if (!scroll) return;
    const id = pageId ?? null;
    let page: LetterPage | null = null;
    let lastKeyAt = 0;
    let pauseT = 0, sliceT = 0, selT = 0, marksT = 0, raf = 0, afterT = 0;
    let breaks: number[] = [];
    let before = 0, total = 1, head = false;
    let starts: Record<string, number> | undefined;   // where each Section starts, on a Contents that fills itself
    let openFrame: Frame = { H: 0, newPage: false, flowGap: false, lead: 0, spacing: 1 }, used0 = 0;
    let openFigs: readonly FigBlock[] = [];   // the open Section's figures, by line
    let openNotes: SectionNotes | null = null, openRule = 0;   // and its notes, with the room of the rule above a page's footnotes
    let openFills: ReadonlyMap<number, NonNullable<Seam['fill']>> = new Map();   // and where a figure left room to fill, by break
    const faces = new Set<string>();   // faces whose files are in
    let clear = { at: -1, lines: 0 };   // where in the copy she writes, as the walk last cleared it, and for how many lines of new letters (none once the copy changes)
    let lastPage = 0;
    let dead = false;
    let mySetup: PageSetup | null = null, aboveSetup: PageSetup | null = null;   // the open Section's page setup, and the one of the page above it (the seams')
    let firstHere = false, lastHere = false;   // whether page 1 begins on this Section, and whether its last page ends with it (the page's two ends)

    const editor = () => scroll.querySelector('.forward-only-editor') as HTMLElement | null;
    const ring = (p: number) => { if (p !== lastPage) { const up = p > lastPage; lastPage = p; if (up) onTurn(p, Date.now() - lastKeyAt <= 1500); } };

    // THE SEAMS (S2), in Revise: where each stands is the start of the SCREEN line that holds the break. null: the rows cannot answer just now (an edit not yet drawn)
    const seamList = (ed: HTMLElement): Seam[] | null => {
      if (ed.getAttribute('spellcheck') !== 'true' || !mySetup || inked(id, ed)) return [];
      const R = rowsFor(ed);
      if (!R) return [];
      if (R.stale) return null;
      const out: Seam[] = [];
      if (head && aboveSetup && (shows(aboveSetup) || shows(mySetup))) out.push(seamAt(0, 0, aboveSetup, mySetup, before));
      if (!shows(mySetup)) return out;
      // (in Draft and Revise her clean text IS the rows' text, so a break's offset is a place in them: no walk of the page)
      for (let k = 0; k < breaks.length; k += 1) {
        const i = lineOf(R, breaks[k]!), row = R.rows[i];
        // (a table longer than a page breaks between its rows: the count goes on, and no seam is drawn in the drawing)
        const fill = openFills.get(breaks[k]!);
        if (row && !insideFigure(openFigs, i)) out.push({ ...seamAt(breaks[k]!, R.starts[i]! + screenLineStart(row, breaks[k]! - R.starts[i]!), mySetup, mySetup, before + k + 1), ...(fill ? { fill } : {}) });
      }
      return out;
    };
    // WHAT THE SEAMS WERE LAST MEASURED FOR: what wraps a line or changes their words, and each break's place in ITS OWN paragraph. A letter typed anywhere else moves no seam (each row wraps by itself),
    // so a pause then touches nothing: only a paragraph that holds a break, or a new width, face, setup or page count, is measured again
    let seamKey = '', seamSpots: (string | number)[] = [];
    let composing = false;   // an input method is writing: its text node is left alone
    const drawSeams = (ed: HTMLElement) => {
      if (ed.getAttribute('spellcheck') !== 'true' || inked(id, ed)) {
        if (seamsOf(ed).length) { setSeams(ed, [], [], []); mo.takeRecords(); }
        seamKey = '';
        return;
      }
      const R = rowsFor(ed);
      if (!R || R.stale || composing) return;
      const cs = getComputedStyle(ed);
      const drawn = breaks.filter((o) => !insideFigure(openFigs, lineOf(R, o)));   // the breaks that have a seam
      const key = JSON.stringify([ed.clientWidth, cs.font, cs.paddingLeft, drawn.length, before, head, mySetup, aboveSetup, [...openFills]]);
      const spots: (string | number)[] = [];
      for (const o of drawn) { const i = lineOf(R, o); spots.push(o - R.starts[i]!, R.lines[i]!); }
      if (seamKey === key && spots.length === seamSpots.length && spots.every((v, i) => v === seamSpots[i]) && seamsStand(ed)) {
        const lead = seamsOf(ed).length - (mySetup && shows(mySetup) ? drawn.length : 0);   // the Section's own head seam, at its first character
        renumberSeams(ed, [...(lead > 0 ? [0] : []), ...drawn]);
        return;
      }
      // measured with none on the page: a seam her words have moved off its line's start would bend the wrapping it is measured in
      setSeams(ed, [], R.rows, R.starts);
      const want = seamList(ed) ?? [];
      setSeams(ed, want, R.rows, R.starts);
      caretPastSeam(ed, want.map((x) => x.at));
      seamKey = key; seamSpots = spots;
      mo.takeRecords();   // our own spans are not a change of hers
    };

    // THE PAGE'S TWO ENDS: page 1's header and the last page's footer stand at no break (in Revise, with the seams)
    const drawEnds = (ed: HTMLElement) => {
      const s = ed.getAttribute('spellcheck') === 'true' && !inked(id, ed) ? mySetup : null;
      const top = s && firstHere ? seamAt(0, 0, s, s, before) : null;
      const end = s && lastHere ? seamAt(0, 0, s, s, before + breaks.length + 1) : null;
      setEnds(ed, top && { a: top.head, b: top.headNum, right: true }, end && { a: end.foot, b: end.footNum, right: end.footRight });
      mo.takeRecords();
    };

    const publish = (ed: HTMLElement) => {
      const caret = cleanCaret(ed);
      const pageInSection = pageAt(breaks, caret ?? 0);
      const docPage = before + pageInSection;
      setPageBreaks({ id, breaks, before, total, page: docPage, sectionHead: head, ...(starts ? { starts } : {}) });
      ring(docPage);
      drawSeams(ed);
      drawEnds(ed);
      drawMarks(ed, head ? [0, ...breaks] : breaks);
    };

    // the whole text into the copy; idle slices measure what changed; then the Doc's Sections as the file takes them, the walk, the list and the marks
    const settle = () => {
      if (dead) return;
      const ed = editor();
      if (!ed) return;
      const chain = liveChain(ed);
      if (!chain) return;
      const key = chainKey(chain);
      const whole = id ? docRun(id) : { title: null, parts: [] };
      const at = whole.parts.findIndex((p) => p.id === id);
      // what goes out, and the Section she is in: one with nothing in it takes no page (reorg/footHome.ts). Her own is asked by the words on her screen: the store has them only two seconds later
      const own = cleanText(ed);
      const run = { title: whole.title, parts: footParts(whole.parts.map((p, i) => (i === at && !p.built ? { ...p, text: own } : p)), at, whole.title !== null) };
      const mine = run.parts[at];
      if (!mine) return;
      // the faces' files first: a line laid before its file arrives is laid in the fallback
      const wanted = [...new Set([WORD_FACE, ...run.parts.map((p) => p.face)])].filter((f) => !faces.has(f));
      if (wanted.length) {
        void Promise.all(wanted.map((f) => ensureFaceLoaded(f).then(() => document.fonts.load(`16px ${familyOf(f)}`)).catch(() => undefined)))
          .then(() => { wanted.forEach((f) => faces.add(f)); if (!dead) settle(); });
        return;
      }
      // (a Section that builds itself is empty on the page she sees, and takes the lines of what it builds)
      const texts = run.parts.map((p, i) => (i !== at || (p.built && !own.trim()) ? p.text : own));
      const frames = framesOf(run.title, run.parts, texts);
      const dress = dressFor(mine);
      if (!page || page.key !== `${key}|${dressKey(dress)}`) { page?.destroy(); page = new LetterPage(chain, key, dress); }
      clear.at = -1;
      page.setLines(texts[at]!.split('\n'));
      // the closed Sections the file takes: the ones still kept are read at once, a missing one is laid in a slice of its own (never in the task that laid the open page)
      const closed = new Map<number, Laid>();
      let next = 0;
      const pump = (slice: boolean) => {
        sliceT = 0;
        if (dead || !page) return;
        const later = () => { sliceT = window.setTimeout(() => pump(true), 0); };
        if (!page.measureSome(SLICE_ROWS)) { later(); return; }
        const laid = page.laid();
        if (!laid) return;
        for (; next < run.parts.length; next += 1) {
          const p = run.parts[next]!;
          if (next === at || !holds(p, texts[next]!)) continue;
          const dressOfIt = dressFor(p);
          let got = laidKept(key, dressOfIt, texts[next]!);
          if (!got) {
            if (!slice) { later(); return; }
            got = layText(chain, key, dressOfIt, texts[next]!, Math.max(LAID_KEPT, run.parts.length));
            closed.set(next, got); next += 1; later(); return;
          }
          closed.set(next, got);
        }
        const figs = run.parts.map((p, i) => figureBlocks(id, texts[i]!, dressOf(p.setup, p.face, p.points)));
        openFigs = figs[at]!;
        const notes = run.parts.map((p, i) => (holds(p, texts[i]!) ? sectionNotes(p.id, texts[i]!, p.setup, p.face, p.paper, p.points) : null));
        openNotes = notes[at]!; openRule = openNotes ? noteRule(mine.setup, mine.face) : 0;
        const parts: RunPart[] = run.parts.map((p, i) => {
          const f = frames[i]!;
          const its = i === at ? laid : closed.get(i);
          return { units: its ? framed(its, f, figs[i], notes[i]) : [], H: f.H, newPage: f.newPage, ...(f.picture ? { whole: true } : {}), ...(notes[i] ? { sep: noteRule(p.setup, p.face) } : {}) };
        });
        // the endnotes follow the Doc's last words (under a paper guide they have a page of their own: `parts` stays hers, a Section each)
        const paged = paginate(withEnds(run.parts, parts, notes, texts));
        const own = paged.parts[at]!;
        starts = mine.built ? Object.fromEntries(run.parts.flatMap((p, i) => (parts[i]!.units.length ? [[p.id, paged.parts[i]!.before + 1]] : []))) : undefined;
        breaks = own.breaks; before = own.before; total = paged.total; used0 = own.used0; openFrame = frames[at]!;
        { const d = dressOf(mine.setup, mine.face, mine.points); openFills = fillsOf(texts, at, own.breaks, own.left, parts[at]!.units, d.sizePx * d.lineHeight); }
        const written = (x: RunPart) => x.units.length > 0;
        head = own.startsPage && parts.slice(0, at).some(written);
        const follows = parts.findIndex((x, i) => i > at && written(x));
        firstHere = !parts.slice(0, at).some(written);
        lastHere = follows < 0 || paged.parts[follows]!.startsPage;
        mySetup = headed(mine);
        const up = [...run.parts.slice(0, at)].reverse().find((p, i) => holds(p, texts[at - 1 - i]!));
        aboveSetup = up ? headed(up) : null;
        const live = editor();
        if (live) publish(live);
      };
      clearTimeout(sliceT);
      pump(false);
    };
    // per key, once the key's frame is drawn: the caret's row takes the key in the copy and the walk decides the sound (when the copy already holds
    // this many lines)
    const onKeyFrame = () => {
      raf = 0;
      const ed = editor();
      if (!ed || !page || !page.complete()) return;
      const text = rowsFor(ed);
      let i: number, line: string, caret: number | null, col: number;   // col: the caret within its row
      if (text && !text.stale) {
        caret = cleanCaret(ed);
        if (caret === null || text.lines.length !== page.lineCount) return;
        i = lineOf(text, caret); line = text.lines[i]; col = caret - text.starts[i];
      } else {
        // Free Write writes forward at its end: its last line is the caret's, read backward from the end (never the whole page per key); a new
        // line (Enter) waits for the pause, which also reads the exact caret
        const last = lastCleanLine(ed);
        if (last === null) return;
        i = page.lineCount - 1; line = last; caret = page.offsetOfLine(i) + last.length; col = last.length;
      }
      if (!openFrame.H) return;
      const was = page.lineAt(i), gained = Math.max(0, line.length - was.length), lines = Math.ceil(Math.max(1, gained) / page.least);
      const at = page.offsetOfLine(i) + Math.max(0, col - gained);   // where her new letters began, in the copy's own count
      if (clear.at === at && lines <= clear.lines) return;
      // (two more in hand: a word that wraps, and a line broken in its middle; a blank row's first letter is always laid, it may take a paragraph's gap)
      const now = was.trim() ? page.laid() : null;
      if (now && !wouldTurn(framed(now, openFrame, openFigs, openNotes), at, lines + 2, openFrame.H, used0, openRule)) { clear = { at, lines }; return; }
      clear.at = -1;
      if (line.length > 6000) return;   // one paragraph of a thousand words and more: every line of it would be read again at each key (125 ms, at ten thousand words). Its page turns at her pause
      if (!page.remeasure(i, line)) return;
      const laid = page.laid();
      if (laid) ring(before + pageAt(walkRun(framed(laid, openFrame, openFigs, openNotes), openFrame.H, used0, openRule).breaks, caret));
    };

    // a frame callback runs before its frame is drawn; the task it queues runs after
    const afterFrame = () => { afterT = window.setTimeout(onKeyFrame, 0); };
    const onChange = () => {
      clearTimeout(pauseT);
      pauseT = window.setTimeout(settle, PAUSE_MS);
      if (!raf && Date.now() - lastKeyAt < 200) raf = requestAnimationFrame(afterFrame);
    };
    const onKey = (e: Event) => {
      lastKeyAt = Date.now();
      // on the way down, before the editor's own handlers: a delete key beside a seam works on her words, not on the seam
      const k = (e as KeyboardEvent).key, ed = k === 'Backspace' || k === 'Delete' ? editor() : null;
      if (ed && seamsOf(ed).length) stepOffSeam(ed, k === 'Delete');
    };
    // a caret move alone changes only the count's page: arithmetic on the list, no layout
    const onSel = () => {
      clearTimeout(selT);
      selT = window.setTimeout(() => {
        // while she types the caret moves with every key: the pause publishes the count with the marks (they move together)
        if (Date.now() - lastKeyAt < PAUSE_MS) return;
        const ed = editor();
        if (!ed || !ed.contains(document.getSelection()?.focusNode ?? null)) return;
        const c = cleanCaret(ed);
        const st = getPageBreaks();
        if (c === null || st.id !== id) return;
        const p = before + pageAt(breaks, c);
        if (p !== st.page) setPageBreaks({ ...st, page: p });
      }, 120);
    };
    // a resize, the zoom or a dress change: the copy reads no window, so only the marks are redrawn (and the copy re-keyed if its chain changed)
    const onResize = () => {
      clearTimeout(marksT);
      marksT = window.setTimeout(() => {
        const ed = editor();
        if (!ed) return;
        const chain = liveChain(ed);
        if (chain && page && page.chain !== chainKey(chain)) { settle(); return; }
        drawSeams(ed);   // a new width wraps her lines anew
        drawEnds(ed);
        drawMarks(ed, head ? [0, ...breaks] : breaks);
      }, 120);
    };

    // the marks' own layer is not the text: its redraw must never count as a change (or every pause would schedule the next)
    const mine = (n: Node) => !!(n instanceof Element ? n : n.parentElement)?.closest('.wz-pb-marks, .wz-seam, .wz-page-end');
    // a scroll can land on a fractional offset (the Typewriter, a restored position): the marks are redrawn on whole device pixels once it rests
    let scrollT = 0;
    const onScroll = () => { clearTimeout(scrollT); scrollT = window.setTimeout(() => { const ed = editor(); if (ed && breaks.length + (head ? 1 : 0) > 0) drawMarks(ed, head ? [0, ...breaks] : breaks); }, 150); };
    scroll.addEventListener('scroll', onScroll, { passive: true });
    const mo = new MutationObserver((recs) => { if (recs.some((r) => !mine(r.target))) onChange(); });
    mo.observe(scroll, { childList: true, subtree: true, characterData: true });
    const ro = new ResizeObserver(onResize);
    ro.observe(scroll);
    // a face that arrives after the breaks were measured (a cold start: they fell letters off until the Page was opened again; Fable, Dec 25): everything kept is forgotten and the walk runs again
    let faceT = 0;
    // only for a face her Page wears (Fable, 12:34): the typeface list loads eleven at once, and a long draft is not walked again for those
    const names = (s: string): string[] => s.split(',').map((x) => x.trim().replace(/^["']|["']$/g, '').toLowerCase()).filter((x) => x && !['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui'].includes(x) && !x.startsWith('var('));
    const onFace = (e: Event) => {
      const hers = new Set<string>();
      if (page) for (const n of names(page.family)) hers.add(n);
      for (const p of id ? docRun(id).parts : []) for (const n of names(familyOf(p.face))) hers.add(n);
      const landed = (e as FontFaceSetLoadEvent).fontfaces;
      if (landed && !landed.some((f) => names(f.family).some((n) => hers.has(n)))) return;
      clearTimeout(faceT);
      faceT = window.setTimeout(() => { if (dead) return; forgetLaid(); page?.destroy(); page = null; clear.at = -1; settle(); }, PAUSE_MS);
    };
    document.fonts?.addEventListener('loadingdone', onFace);
    // a head, a foot or a number moves no line on screen, so no observer above sees it: the Page's dress says when its settings change
    const unsubscribe = subscribePageDress(onChange);
    // the chain's own attributes (the zoom, the dress on the page, the face and size on the editor), never the attributes inside the text
    const col = scroll.closest('.mode-pagecol');
    // (the Typewriter writes its variables on the scroller's and the column's style per key: those are not the chain changing)
    const relevant = (r: MutationRecord) => {
      const t = r.target as Element;
      const ed = editor();
      if (mine(t) || (ed && t !== ed && ed.contains(t))) return false;
      if (r.attributeName === 'style' && (t.classList.contains('mode-scroll') || t.classList.contains('mode-pagecol'))) return false;
      return true;
    };
    const attrs = new MutationObserver((recs) => { if (recs.some(relevant)) onResize(); });
    if (col) attrs.observe(col, { attributes: true, subtree: true, attributeFilter: ['data-zoom', 'style', 'class', 'spellcheck'] });   // spellcheck: she went into or out of Revise
    attrs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-page', 'data-cast', 'data-arbor2-room'] });
    scroll.addEventListener('keydown', onKey, true);
    // the press in a seam (FILL THIS SPACE): it never takes her caret
    const pressOf = (e: Event) => (e.target instanceof Element ? e.target.closest<HTMLElement>('.wz-seam [data-fill-press]') : null);
    const holdCaret = (e: Event) => { if (pressOf(e)) e.preventDefault(); };
    const onFill = (e: Event) => {
      const b = pressOf(e);
      if (!b || !id || (e instanceof KeyboardEvent && e.key !== 'Enter' && e.key !== ' ')) return;
      e.preventDefault(); e.stopPropagation();
      fillThisSpace({ section: id, start: Number(b.dataset.fillStart), n: Number(b.dataset.fillN), label: b.dataset.fillLabel ?? '' }, true);
    };
    scroll.addEventListener('mousedown', holdCaret, true);
    scroll.addEventListener('click', onFill, true);
    scroll.addEventListener('keydown', onFill, true);
    const onCompose = (e: Event) => { composing = e.type === 'compositionstart'; };
    scroll.addEventListener('compositionstart', onCompose, true);
    scroll.addEventListener('compositionend', onCompose, true);
    document.addEventListener('selectionchange', onSel);
    // the first count, after first paint
    let first = 0;
    const firstRaf = requestAnimationFrame(() => { first = window.setTimeout(settle, 0); });
    return () => {
      dead = true;
      unsubscribe();
      mo.disconnect(); ro.disconnect(); attrs.disconnect();
      scroll.removeEventListener('keydown', onKey, true);
      scroll.removeEventListener('mousedown', holdCaret, true);
      scroll.removeEventListener('click', onFill, true);
      scroll.removeEventListener('keydown', onFill, true);
      scroll.removeEventListener('compositionstart', onCompose, true);
      scroll.removeEventListener('compositionend', onCompose, true);
      scroll.removeEventListener('scroll', onScroll);
      clearTimeout(scrollT);
      document.fonts?.removeEventListener('loadingdone', onFace);
      clearTimeout(faceT);
      document.removeEventListener('selectionchange', onSel);
      cancelAnimationFrame(firstRaf); clearTimeout(first); clearTimeout(pauseT); clearTimeout(sliceT); clearTimeout(selT); clearTimeout(marksT); cancelAnimationFrame(raf); clearTimeout(afterT);
      clearMarks(editor());
      { const ed = editor(); if (ed) { setSeams(ed, [], [], []); setEnds(ed, null, null); } }
      page?.destroy();
      clearPageBreaks(id);
    };
  }, [scrollRef, pageId]);   // eslint-disable-line react-hooks/exhaustive-deps
}
