// THE WORLD PACK, ITS READING (EXPORT; Fable's next-wave-brief-dec24.md, section 4: "her whole world in one file, to keep or to hand to someone"). Pure: no store, no page; nothing is written and nothing saved.
// A part for each Board she ticks: the Map, People and Houses (with the family chart), Places, Timeline, then her other Boards in her order. Each Card as its name, her lines ("Born: 412", a link by the
// name it points to), what the Board's drawn lines join it to, its words and its picture. Out, as the brief says: the Tutor's words (a Card made by Save This Talk), her #tags; and the Trash and empty Cards.

import type { Box, TextMark } from '../types';
import { liveBoxes } from './boxTombstones';
import { kindsOn, rowsOfCard } from './cardKinds';
import { namedKindOf } from './boardKind';
import { nameKey } from './cardNames';
import { tagsIn } from './cardTags';
import { whenOf } from './eventKind';
import { escapeTyped } from './hiddenMarks';
import { isPictureField } from './peoplePickers';
import { peopleChart, placeRows, type ChartLine } from './peopleChart';
import { placeSign } from './placeSigns';
import { promptToShow } from './guided';
import { walkOrder } from './walk';
import { worldBoards, type WorldBoard } from './worldRoom';
import { figureMarker, type FigureWords, type OutFigure } from './figureOut';
import { pictureOfSlot } from './ownPicture';

export type PackSort = 'map' | 'people' | 'places' | 'timeline' | 'other';
/** The words of hers a part may need, from the lexicon. */
export interface PackWords { event: string; when: string; timeline: string; field: string; connected: string; chart: string }
export interface PackCard {
  id: string; name: string;
  /** her words after the name, in the page's own dialect */
  words: string;
  /** each line: its label, its words, and the Cards it names (`board/card`), where it names any */
  lines: [string, string, string[]?][];
  /** its pictures' files, `file:<id>`; a person's portrait is `portrait` */
  portrait?: string; pictures: string[];
  person: boolean;
}
export interface PackBoard { id: string; name: string; sort: PackSort; cards: PackCard[] }

const ORDER: PackSort[] = ['map', 'people', 'places', 'timeline', 'other'];
/** Boards that are her planning, not her world. */
const NOT_WORLD = new Set(['plan', 'series-plan', 'sources', 'storyboard']);

const personIds = (boxes: Box[]): Set<string> => new Set(['person', ...kindsOn(boxes).filter((k) => nameKey(k.name) === 'person').map((k) => k.id)]);

function sortOf(board: WorldBoard, words: PackWords): PackSort {
  const w = worldBoards([board], words.timeline, words.event);
  if (w.map.board) return 'map';
  if (w.timeline.board) return 'timeline';
  if (w.people.board) return 'people';
  return w.map.others.length ? 'places' : 'other';
}

/** Her Card's lines with its #tags left out (a line that was only tags goes with them): each as she reads it (`raw`) and as the page's dialect writes it, her formatting as marks and her own stars
 *  and dashes kept as the letters she typed. */
export function cardLines(text: string, marks: readonly TextMark[] | undefined): { raw: string; dialect: string }[] {
  const gone = new Uint8Array(text.length);
  for (const t of tagsIn(text)) for (const [from, to] of t.parts) gone.fill(1, from, to);
  const flags = new Uint8Array(text.length);
  for (const m of marks ?? []) {
    const bits = (m.b ? 1 : 0) | (m.i ? 2 : 0) | (m.u ? 4 : 0) | (m.s ? 8 : 0);
    for (let i = Math.max(0, m.start); i < Math.min(text.length, m.end); i++) flags[i] |= bits;
  }
  const open = (f: number) => `${f & 1 ? '**' : ''}${f & 2 ? '*' : ''}${f & 4 ? '__' : ''}${f & 8 ? '~~' : ''}`;
  const close = (f: number) => `${f & 8 ? '~~' : ''}${f & 4 ? '__' : ''}${f & 2 ? '*' : ''}${f & 1 ? '**' : ''}`;
  const tidy = (s: string) => s.replace(/(\S)[ \t]{2,}/g, '$1 ').replace(/[ \t]+$/, '');
  const out: { raw: string; dialect: string }[] = [];
  let start = 0;
  for (const line of text.split('\n')) {
    let raw = '', dialect = '';
    for (let i = 0; i < line.length;) {
      let j = i + 1;
      while (j < line.length && flags[start + j] === flags[start + i]) j++;
      let piece = '';
      for (let k = i; k < j; k++) if (!gone[start + k]) piece += line[k];
      raw += piece;
      const f = flags[start + i];
      // a mark stands against her letters, never against a space
      const at = /^(\s*)([\s\S]*?)(\s*)$/.exec(piece)!;
      if (f && at[2]) dialect += `${at[1]}${open(f)}${escapeTyped(at[2], '', 0)}${close(f)}${at[3]}`;
      else dialect += escapeTyped(piece, dialect, dialect.length);
      i = j;
    }
    const tagged = gone.slice(start, start + line.length).some(Boolean);
    if (tagged) { raw = tidy(raw); dialect = tidy(dialect); }
    if (!(tagged && !raw.trim())) out.push({ raw, dialect });
    start += line.length + 1;
  }
  return out;
}

const nameIn = (card: Box): string => cardLines(card.text ?? '', undefined).find((l) => l.raw.trim())?.raw.trim() ?? '';
/** Her words after the line the name is read from. */
function restOf(card: Box): string {
  const lines = cardLines(card.text ?? '', card.textMarks);
  const at = lines.findIndex((l) => l.raw.trim());
  return at < 0 ? '' : lines.slice(at + 1).map((l) => l.dialect).join('\n').replace(/^\s*\n/, '').replace(/\s+$/, '');
}

export interface PackInput {
  /** the Project's Boards, in her order, each with its stored Cards */
  boards: readonly WorldBoard[];
  words: PackWords;
  /** a Page's name, for a link that points at a Page */
  pageName: (id: string) => string | null;
  /** her lines drawn between Cards on two Boards, each end `board/card` (they are kept beside the Boards, not on them) */
  links?: readonly (readonly [string, string])[];
}

/** The words in her Map's strap: the Board's name, or her World's where she never named it (`unnamed`: the names the app gives a Board itself), as her Map Section says (store/worldMap.ts). */
export const mapTitle = (board: string, unnamed: readonly string[], world: string): string => (!board.trim() || unnamed.includes(board.trim()) ? world : board.trim());

/** A Card's place among her Boards, `board/card`. */
export const cardKey = (board: string, card: string): string => `${board}/${card}`;
const pair = (a: string, b: string): string => [a, b].sort().join(' ');

/** Every Board that may go in, in the file's order, each with the Cards that go. */
export function packBoards({ boards, words, pageName, links }: PackInput): PackBoard[] {
  const cardOn = new Map(boards.flatMap((b) => liveBoxes(b.boxes).filter((x) => x.kind === 'text').map((x) => [cardKey(b.id, x.id), x] as const)));
  const far = (v: { e: string; b?: string }): Box | undefined => (v.b ? cardOn.get(cardKey(v.e, v.b)) : undefined);
  // a photo that is someone's portrait or crest is their picture, not a Card of its own
  const used = new Set(boards.flatMap((b) => { const bx = liveBoxes(b.boxes); return bx.filter((c) => c.kind === 'text').flatMap((c) => rowsOfCard(bx, c).flatMap((r) => (isPictureField(r.id) && r.value && typeof r.value !== 'string' && r.value.b ? [cardKey(r.value.e, r.value.b)] : []))); }));
  const rows = boards.map((board) => {
    const boxes = liveBoxes(board.boxes);
    const sort = sortOf(board, words);
    if (NOT_WORLD.has(namedKindOf({ boxes }) ?? '') && sort !== 'timeline') return null;
    const shown = walkOrder(boxes).filter((c) => !c.talk && !(sort === 'map' && placeSign(boxes, c)?.kind === 'words'));
    return { board, boxes, sort, shown };
  }).filter((r): r is NonNullable<typeof r> => !!r);
  const on = new Set(rows.flatMap((r) => r.shown.map((c) => cardKey(r.board.id, c.id))));
  // the lines drawn between two Cards, on one Board or across two; one that only repeats what a line of hers says is not said again
  const drawn = [
    ...rows.flatMap((r) => r.boxes.filter((b) => b.kind === 'connection' && b.connA && b.connB).map((j) => [cardKey(r.board.id, j.connA!), cardKey(r.board.id, j.connB!)] as const)),
    ...(links ?? []),
  ].filter(([a, b]) => a !== b && on.has(a) && on.has(b));
  const said = new Set(rows.flatMap((r) => r.shown.flatMap((c) => rowsOfCard(r.boxes, c).flatMap((row) => (row.value && typeof row.value !== 'string' && row.value.b ? [pair(cardKey(r.board.id, c.id), cardKey(row.value.e, row.value.b))] : [])))));
  const out = rows.map(({ board, boxes, sort, shown }): PackBoard => {
    const persons = personIds(boxes);
    const cards: PackCard[] = [];
    for (const card of shown) {
      const lines: PackCard['lines'] = [], pictures: string[] = [];
      let portrait: string | undefined;
      for (const row of rowsOfCard(boxes, card)) {
        const v = row.value;
        if (v === null) continue;
        if (typeof v !== 'string') {
          const to = far(v);
          if (isPictureField(row.id)) {
            const file = pictureOfSlot(v, () => (to?.talk ? undefined : to));
            if (file) { if (row.id === 'portrait') portrait = file; else pictures.push(file); }
            continue;
          }
          const name = v.b ? (to && !to.talk ? nameIn(to) : '') : pageName(v.e) ?? '';
          if (name) lines.push(v.b ? [row.name ?? words.field, name, [cardKey(v.e, v.b)]] : [row.name ?? words.field, name]);
          continue;
        }
        if (v.trim()) lines.push([row.name ?? words.field, v.trim()]);
      }
      const when = whenOf(boxes, card, words);
      if (when && !lines.some(([, x]) => x === when.trim())) lines.unshift([words.when, when.trim()]);
      if (card.file) pictures.push(card.file);
      const self = cardKey(board.id, card.id);
      const tied = [...new Set(drawn.flatMap(([a, b]) => (a === self ? [b] : b === self ? [a] : [])))].filter((k) => !said.has(pair(self, k)) && nameIn(cardOn.get(k)!));
      if (tied.length) lines.push([words.connected, tied.map((k) => nameIn(cardOn.get(k)!)).join(', '), tied]);
      const name = nameIn(card), rest = restOf(card);
      // a preset's question still waiting for her is not hers yet
      if (card.deckStep && promptToShow(card) && !rest && !lines.length && !pictures.length && !portrait) continue;
      if (!name && !rest && !lines.length && !pictures.length && !portrait) continue;
      if (used.has(self) && !name && !rest && !lines.length) continue;
      cards.push({ id: card.id, name, words: rest, lines, portrait, pictures, person: !!card.cardKind && persons.has(card.cardKind) });
    }
    return { id: board.id, name: board.name, sort, cards };
  });
  return out.map((b, i) => [b, i] as const).sort(([a, i], [b, j]) => ORDER.indexOf(a.sort) - ORDER.indexOf(b.sort) || i - j).map(([b]) => b);
}

const typed = (s: string): string => escapeTyped(s, '', 0);
const bare = (kind: OutFigure['kind'], words: FigureWords, more: Partial<OutFigure>): OutFigure => ({ kind, above: [], below: [], head: [], rows: [], right: [], part: 1, alt: '', words, ...more });

/** A Board's part in the page's dialect, with its pictures as figures. `first`: a drawing that leads it (the Map's picture, the family chart). `strip` reads a line's marks off, for the plain formats. */
export function packSource(board: PackBoard, first: OutFigure | null, words: FigureWords, strip: (line: string) => string): { src: string; figures: OutFigure[] } {
  const figures: OutFigure[] = [];
  const put = (f: OutFigure): string => figureMarker(figures.push(f) - 1);
  const blocks: string[] = first ? [put(first)] : [];
  // people with a portrait among them stand as the page's Characters do: the picture beside the name and lines, an empty place for one without
  const faced = board.cards.some((c) => c.person && c.portrait);
  for (const c of board.cards) {
    const head = [...(c.name ? [`**${typed(c.name)}**`] : []), ...c.lines.map(([k, v]) => `${typed(k)}: ${typed(v)}`)].join('\n');
    if (faced && c.person) blocks.push(put(bare('portrait', words, { alt: c.name, said: head, plain: head.split('\n').map(strip).join('\n'), ...(c.portrait ? { id: c.portrait.replace(/^file:/, '') } : {}) })));
    else if (head) blocks.push(head);
    for (const file of [...(faced && c.person ? [] : c.portrait ? [c.portrait] : []), ...c.pictures]) blocks.push(put(bare('picture', words, { alt: c.name, id: file.replace(/^file:/, ''), part: 0.5 })));
    if (c.words) blocks.push(c.words);
  }
  return { src: blocks.join('\n\n'), figures };
}

// ---- the family chart, drawn for a file: the screen's own rows and places (store/peopleChart.ts), in black on white
const BOX_W = 200, BOX_H = 56, MATE = 28, GAP = 40, ROW = 64, PAD = 8, MOST = 2000;
const xml = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const cut = (s: string, n: number): string => ([...s].length > n ? `${[...s].slice(0, n - 1).join('')}…` : s);

/** The chart of one People Board as an SVG, or null where nobody is joined to anybody. */
export function familySvg(board: WorldBoard): string | null {
  const boxes = liveBoxes(board.boxes);
  const chart = peopleChart(boxes, board.id);
  if (!chart.rows.length || !chart.lines.some((l) => !l.loop)) return null;
  const card = new Map(boxes.map((b) => [b.id, b]));
  const nameOf = (id: string): string => { const b = card.get(id); return b && !b.talk ? nameIn(b) : ''; };
  const houseOf = new Map<string, string>();
  for (const h of chart.houses) if (!h.gap) for (const p of h.people) if (!houseOf.has(p)) houseOf.set(p, nameOf(h.card));
  const under = (id: string): string => { const born = card.get(id)?.fields?.born; return [houseOf.get(id), typeof born === 'string' ? born.trim() : ''].filter(Boolean).join(' · '); };
  const placed = placeRows(chart.rows, chart.lines, { box: BOX_W, mate: MATE, gap: GAP });
  const at = new Map<string, { x: number; y: number }>();
  chart.rows.forEach((row, r) => row.forEach((set) => set.forEach((s) => at.set(s.key, { x: PAD + (placed.x.get(s.key) ?? 0), y: PAD + r * (BOX_H + ROW) }))));
  const mid = (k: string) => at.get(k)!.x + BOX_W / 2;
  const paths: string[] = [], boxed: string[] = [];
  const setOf = new Map<string, string>();
  chart.rows.forEach((row, r) => row.forEach((set, g) => set.forEach((s) => setOf.set(s.key, `${r}.${g}`))));
  const shown = chart.lines.filter((l: ChartLine) => !l.loop && at.has(l.from) && at.has(l.to));
  // partners side by side: a double line across the space between them; partners who cannot share a row, a line between them
  for (const l of shown) {
    if (l.kind !== 'partner') continue;
    const a = at.get(l.from)!, b = at.get(l.to)!;
    if (l.across) { paths.push(`M ${mid(l.from)} ${a.y + BOX_H} L ${mid(l.to)} ${b.y}`); continue; }
    const [left, right] = a.x <= b.x ? [a, b] : [b, a];
    for (const dy of [-3, 3]) paths.push(`M ${left.x + BOX_W} ${left.y + BOX_H / 2 + dy} H ${right.x}`);
  }
  // one elbow for each child, from between its parents down to it
  const parents = new Map<string, string[]>();
  for (const l of shown) if (l.kind === 'parent') parents.set(l.to, [...(parents.get(l.to) ?? []), l.from]);
  for (const [child, ps] of parents) {
    const c = at.get(child)!, low = Math.max(...ps.map((p) => at.get(p)!.y + BOX_H));
    const turn = Math.round(c.y - Math.max(12, (c.y - low) / 2));
    const together = ps.length === 2 && setOf.get(ps[0]) === setOf.get(ps[1]);
    const x = ps.reduce((sum, p) => sum + mid(p), 0) / ps.length;
    paths.push(together ? `M ${x} ${at.get(ps[0])!.y + BOX_H / 2} V ${turn} H ${mid(child)} V ${c.y}` : ps.map((p) => `M ${mid(p)} ${at.get(p)!.y + BOX_H} V ${turn} H ${mid(child)} V ${c.y}`).join(' '));
  }
  for (const s of chart.rows.flat(2)) {
    const p = at.get(s.key)!;
    boxed.push(`<rect x="${p.x}" y="${p.y}" width="${BOX_W}" height="${BOX_H}" rx="6" fill="#fff" stroke="#222"${s.gap ? ' stroke-dasharray="4 4"' : ''}/>`);
    if (s.gap) continue;
    const u = under(s.card);
    boxed.push(`<text x="${p.x + BOX_W / 2}" y="${p.y + (u ? 25 : 34)}" font-size="16" font-weight="bold">${xml(cut(nameOf(s.card), 22))}</text>`);
    if (u) boxed.push(`<text x="${p.x + BOX_W / 2}" y="${p.y + 43}" font-size="12">${xml(cut(u, 32))}</text>`);
  }
  const w = Math.ceil(placed.width + PAD * 2), h = Math.ceil(chart.rows.length * (BOX_H + ROW) - ROW + PAD * 2);
  const k = Math.min(1, MOST / w);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w * k)}" height="${Math.round(h * k)}" viewBox="0 0 ${w} ${h}" font-family="Georgia, 'Times New Roman', serif" text-anchor="middle" fill="#111">`
    + `<path d="${paths.join(' ')}" fill="none" stroke="#222" stroke-width="1.5"/>${boxed.join('')}</svg>`;
}
