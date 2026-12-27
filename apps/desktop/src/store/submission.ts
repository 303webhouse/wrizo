// AS A SUBMISSION (Fable, Dec 24, wave four; EXPORT): her prose as the manuscript a fiction editor asks for. 12 pt Times or Courier Prime, double spaced, one-inch margins,
// ragged right, half-inch first lines, nothing between paragraphs, her italics kept. A story's first page carries her name, how to reach her and how long it is, then the
// title and her name, then the story; a book's Title Page stands alone and each chapter starts a third of the way down. A scene break is a centred #, the last line END,
// and from page 2 the top right says her surname, a word or two of the title and the page. Highlights, Comments, Ink and her Page's own look stay behind.
// The words are walked by the one walk Word and the PDF already read (store/proseDoc.ts); this file only arranges what comes back and writes it. Nothing is stored.
// Loaded when she asks for it (reorg/publishing.ts). Pure but for the two writers' own parts.
import { proseDocWithNotes, type Block, type DocWithNotes, type DocxPart, type LaidFigure, type PageSetup, type Seg } from './proseDoc';
import { isBreakLine } from './markRuns';
import type { Front, SubmissionFace } from './submissionFacts';

/** The arranged manuscript: its blocks (the title page first), the running head without its number, and what the writers need to know. */
export interface Manuscript { doc: DocWithNotes; head: string; words: string; face: SubmissionFace; book: boolean; title: string }

const SUFFIX = /^(?:jr|sr|ii|iii|iv|v|phd|md|esq)\.?$/i;
const PARTICLE = /^(?:le|la|de|del|della|der|den|van|von|du|da|di|dos|das|st\.?|san|mac|el|al|bin|ibn|ter|ten)$/i;
/** Her surname for the running head: the last word of her name, with the small words that belong to it ("Le Guin", "van der Berg"); never her first name. */
export function surname(name: string): string {
  const words = name.replace(/,/g, ' ').trim().split(/\s+/).filter(Boolean);
  while (words.length > 1 && SUFFIX.test(words[words.length - 1])) words.pop();
  if (!words.length) return '';
  let from = words.length - 1;
  while (from > 1 && PARTICLE.test(words[from - 1])) from -= 1;
  return words.slice(from).join(' ');
}

const ARTICLE = /^(?:the|a|an)$/i;
const SMALL_WORD = /^(?:of|and|the|a|an|in|on|to|for|with|at|from|by|or|is|&)$/i;
/** A word or two of the title, as a running head has it: a first "The" dropped, a second word only if it says something. */
export function headTitle(title: string): string {
  const words = title.trim().split(/\s+/).filter(Boolean);
  if (words.length > 1 && ARTICLE.test(words[0])) words.shift();
  const out = words.slice(0, 2);
  if (out.length === 2 && SMALL_WORD.test(out[1])) out.pop();
  return out.join(' ').replace(/[\s:;,.!?–—-]+$/, '');
}

// A LINE THAT IS ONLY A BREAK (store/markRuns.ts isBreakLine, the one reader): each is printed as the standard's one mark.
/** Her words with every break line written as the one mark, in a paragraph of its own (before the marks are read, so "* * *" is never taken for emphasis or a list). */
export function breaks(text: string): string {
  return text.split('\n').map((line) => (isBreakLine(line) ? '\n#\n' : line)).join('\n');
}

const plainRun = (l: Seg[]): Seg[] => l.filter((s) => !s.cm).map((s) => { const { font: _font, points: _points, ...rest } = s; return rest; });
const plainRuns = (ls: Seg[][]): Seg[][] => ls.map(plainRun);
const plainFigure = (f: LaidFigure): LaidFigure => ({ ...f, above: plainRuns(f.above), head: plainRuns(f.head), rows: f.rows.map(plainRuns), below: plainRuns(f.below), ...(f.beside ? { beside: plainRuns(f.beside) } : {}) });
/** A block without her Page's look: no face, no size, no Comment's end. */
const undressed = (b: Block): Block => ({ ...b, lines: plainRuns(b.lines), ...(b.figure ? { figure: plainFigure(b.figure) } : {}) });
const said = (l: Seg[]): string => l.map((s) => s.text).join('').trim();
const centred = (text: string): Block => ({ align: 'center', lines: [[{ text }]] });
const isBreak = (b: Block): boolean => b.align === 'center' && !b.heading && b.lines.length === 1 && said(b.lines[0]) === '#';

/** A plain paragraph of prose: not a heading, a list, a quote, a figure or a line she set left, right or centre. */
const isProse = (b: Block): boolean => !b.heading && !b.quote && !b.bullet && !b.num && !b.list && !b.toc && !b.figure && !b.align && !b.block;

/** Her words as a manuscript takes them: every line of prose its own paragraph with a half-inch first line, a break line the one centred mark. */
/** (`stanza`: a stanza of verse with another after it. A manuscript leaves no room between paragraphs, so the blank line between two stanzas is kept as her white space is, under the last line alone.) */
function paragraphs(b: Block, stanza = false): Block[] {
  const { section: _section, fresh: _fresh, steps, more, ...rest } = b, white = (more ?? 0) + (stanza ? 1 : 0);
  if (!isProse(b)) return [b.align === 'center' && b.lines.length === 1 && said(b.lines[0]) === '#' ? centred('#') : { ...(rest as Block), ...(more ? { more } : {}) }];
  const out = b.lines.flatMap((l, i) => (!said(l) && !l.some((s) => s.note) ? [] : said(l) === '#' && !l.some((s) => s.note) ? [centred('#')] : [{ ...(rest as Block), lines: [l], tabs: Math.max(1, steps?.[i] ?? b.tabs ?? 0) }]));
  if (white && out.length) out[out.length - 1] = { ...out[out.length - 1]!, more: white };
  return out;
}

/** The manuscript's one page setup (a book has it twice: its Title Page's, and its chapters'). */
const SETUP: PageSetup = { margins: 'normal', lineSpacing: 2, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' } };

/** A book's Sections a manuscript never names (a Novel begins with "Front Matter"): their words stand on a page of their own. */
const UNNAMED = /^(?:front matter|back matter|dedication|epigraph)$/i;

/** The manuscript for the Sections chosen (`ids` null: every one). `parts` are the ones that go as words: her Title Page and any screenplay or Board are already left out.
 *  Null when nothing of hers is left to send. */
export function manuscript(parts: readonly DocxPart[], ids: readonly string[] | null, front: Front): Manuscript | null {
  const names = new Map(parts.map((p) => [p.id, p.bare ? '' : p.name.trim()]));
  const own = parts.map((p): DocxPart => {
    const { page: _page, face: _face, size: _size, wordIndex: _wordIndex, fresh: _fresh, lead: _lead, breaks: _breaks, apart: _apart, ...rest } = p;   // (a manuscript puts its own # between Sections)
    return { ...rest, name: '', md: breaks(p.md), ...(p.src === undefined ? {} : { src: breaks(p.src) }) };
  });
  const doc = proseDocWithNotes(null, own, ids, null, null);
  if (!doc) return null;
  const words = doc.blocks.map(undressed);
  for (const w of words) delete w.headRoom;   // (a manuscript keeps its own room about its heads: Fable, Dec 27)
  let title = (front.title ?? '').trim();
  // a lone Page with no name, whose words open with a heading: the heading is the title, said once
  if (!title && !front.book && words[0]?.heading) title = said(words[0].lines[0] ?? []);
  // her Headline is the title, said once (reorg/headline.ts): the first Page's words go on under it
  const hl = parts.some((p) => p.headline) && title ? words.findIndex((w) => !!w.heading && said(w.lines[0] ?? []).toLowerCase() === title.toLowerCase()) : -1;
  if (hl >= 0) { const [gone] = words.splice(hl, 1); if (gone!.section !== undefined && words[hl] && words[hl]!.section === undefined) words[hl] = { ...words[hl]!, section: gone!.section }; }
  const titled = !(front.title ?? '').trim() && !front.book && !!words[0]?.heading && !!title;
  title ||= 'Untitled';

  // her words Section by Section
  const groups: { id: string | undefined; blocks: Block[] }[] = [];
  words.slice(titled ? 1 : 0).forEach((b, i, all) => {
    const opens = titled && i === 0 ? (words[0].section ?? b.section) : b.section;
    if (opens !== undefined || !groups.length) groups.push({ id: opens, blocks: [] });
    groups[groups.length - 1].blocks.push(...paragraphs(b, !!b.steps && !!all[i + 1] && all[i + 1]!.section === undefined && !all[i + 1]!.figure));
  });

  const body: Block[] = [];
  let sections = 0;
  for (const g of groups) {
    // a break at a Section's start or end says nothing its edge does not already say, and two together are one
    const made = g.blocks.filter((x, i, all) => !isBreak(x) || (i > 0 && !isBreak(all[i - 1])));
    while (made.length && isBreak(made[made.length - 1])) made.pop();
    if (!made.length) continue;
    if (g.id !== undefined) {
      const name = names.get(g.id) ?? '';
      if (front.book) {
        // a chapter starts a page of its own, its name a third of the way down (her own heading that says the same is not said twice)
        const same = !!made[0].heading && said(made[0].lines[0] ?? []).toLowerCase() === name.toLowerCase();
        if (name && !same && !UNNAMED.test(name)) {
          body.push({ heading: 1, align: 'center', lead: 'next', place: 'chapter', fresh: true, lines: [[{ text: name }]] });
          made[0] = { ...made[0], place: 'gap' };
        } else made[0] = { ...made[0], place: 'chapter', fresh: true };
      } else if (sections > 0) body.push(centred('#'));   // a story's Sections run on, as scenes: their working names are hers and stay behind
      sections += 1;
    }
    for (const x of made) body.push(x.heading ? { ...x, align: 'center', lead: x.lead ?? 'next' } : x);
  }
  if (body.length === 0) return null;

  const contact: Block = { single: true, room: 288, lines: (front.contact.length ? front.contact : ['']).map((text) => [{ text }]) };
  const author = front.author.trim();
  const name: Block = { place: 'title', align: 'center', lines: [[{ text: title }], ...(author ? [[{ text: 'by' }], [{ text: author }]] : [])] };
  if (!front.book) body[0] = { ...body[0], place: 'gap' };
  // a book's Title Page is a setup of its own: it stands alone, with no number
  const all: Block[] = [...(front.book ? [{ ...contact, sec: 0 }, { ...name, sec: 0 }] : [contact, name]), ...(front.book ? body.map((b) => ({ ...b, sec: 1 })) : body), { ...centred('END'), ...(front.book ? { sec: 1 } : {}) }];
  const who = surname(author), few = headTitle(title);
  const head = [who, few].filter(Boolean).join(' / ');
  return {
    doc: { blocks: all, footnotes: doc.footnotes.map(plainRun), endnotes: doc.endnotes.map(plainRun), pages: front.book ? [SETUP, SETUP] : [SETUP], tail: all.length - 1 },
    head: head ? `${head} / ` : '', words: front.words, face: front.face, book: front.book, title,
  };
}
