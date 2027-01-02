// HER DRAWING WHERE IT STANDS, IN A FILE (Fable, Dec 25: by paragraph). Her marks are sorted into the ones that lie by one paragraph on her Page and travel with it, and the ones far from any
// words, which follow them. A file breaks her lines its own way, so a paragraph is as fine as it goes. Each is a picture: her strokes on a white ground, which a file lays behind or under her
// words. Read and drawn only when a file is made: nothing here is ever stored.
import type { JournalEntry, Stroke } from '../types';
import { getJournalEntry } from './persistence';
import { brushesFor, inkedAs, renderStroke, setLetterLook } from './ink';
import { rowMarkupFor } from './lineRows';
import { readFigures } from './figures';
import { TOP, liveChain } from './pageMeasure';
import { readLead } from './markRuns';
import { noteStart } from '../reorg/footnotes';
import { inkKey, type InkMark } from './inkMarks';

const INK = '#1A1206';   // her pen when she names no ink (styles/01-tokens.css --ink-stroke)
const SHARP = 1600;      // picture pixels across the whole width of her page
const NEAR = 0.06;       // a mark this close to a paragraph lies by it (in widths of her page: about three lines)
const BREATH = 0.008;    // the white kept round a mark's own ink (about five px)

interface Box { x0: number; y0: number; x1: number; y1: number }
interface Para { key: string; nth: number; box: Box; /** a figure's block: the how-many-th of her Page's */ fig?: number }

const boxOf = (s: Stroke, pad: number): Box | null => {
  if (!s.points.length) return null;
  const b = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  for (const p of s.points) { b.x0 = Math.min(b.x0, p.x); b.y0 = Math.min(b.y0, p.y); b.x1 = Math.max(b.x1, p.x); b.y1 = Math.max(b.y1, p.y); }
  return { x0: b.x0 - pad, y0: b.y0 - pad, x1: b.x1 + pad, y1: b.y1 + pad };
};
const meet = (a: Box, b: Box): boolean => a.x0 <= b.x1 && b.x0 <= a.x1 && a.y0 <= b.y1 && b.y0 <= a.y1;
const both = (a: Box, b: Box): Box => ({ x0: Math.min(a.x0, b.x0), y0: Math.min(a.y0, b.y0), x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1) });

/** Strokes that touch are one mark (an arrow and its head; a word ringed twice). */
function clusters(strokes: readonly Stroke[]): { box: Box; of: Set<number> }[] {
  let out: { box: Box; of: Set<number> }[] = [];
  strokes.forEach((s, i) => {
    if (s.eraser) return;
    const b = boxOf(s, BREATH);
    if (!b) return;
    let one = { box: b, of: new Set([i]) };
    for (let grew = true; grew;) {
      grew = false;
      out = out.filter((c) => { if (!meet(c.box, one.box)) return true; one = { box: both(one.box, c.box), of: new Set([...one.of, ...c.of]) }; grew = true; return false; });
    }
    out.push(one);
  });
  return out.sort((a, b) => a.box.y0 - b.box.y0 || a.box.x0 - b.box.x0);
}

/** Her paragraphs as they stand on her Page, in widths of the page: laid off screen in a copy of the Page's own chain. Null when no Page is on screen to copy. */
function paragraphs(text: string): { paras: Para[]; column: Box; width: number } | null {
  const ed = document.querySelector<HTMLElement>('.forward-only-editor');
  const chain = ed && liveChain(ed);
  if (!chain) return null;
  let root: HTMLElement | null = null, cur: HTMLElement | null = null;
  for (const [i, c] of [...TOP, ...chain].entries()) {
    const el = document.createElement(c.tag);
    if (c.cls) el.setAttribute('class', c.cls);
    if (c.style) el.setAttribute('style', c.style);
    for (const k of Object.keys(c.data)) el.setAttribute(k, c.data[k]);
    if (i === 0) {
      root = el;
      el.classList.add('wz-letter-measure');
      el.setAttribute('aria-hidden', 'true');
      el.setAttribute('inert', '');
      Object.assign(el.style, { position: 'fixed', left: '-30000px', top: '0px', width: '1400px', height: '900px', visibility: 'hidden', pointerEvents: 'none', overflow: 'hidden' });
      el.style.setProperty('--wz-k', '1');
      el.style.setProperty('--wz-zoom', '1');
    }
    if (cur) cur.appendChild(el);
    cur = el;
  }
  const host = cur!;
  document.body.appendChild(root!);
  try {
    const lines = text.split('\n'), end = noteStart(lines);
    host.innerHTML = lines.map((_, i) => rowMarkupFor(lines, i)).join('\n');
    const rows = Array.from(host.children).filter((c) => c.classList.contains('wz-row')) as HTMLElement[];
    const sheet = (host.closest('.wz-ink-sheet') ?? host).getBoundingClientRect();
    if (!sheet.width || !rows.length) return null;
    const W = sheet.width;
    const at = (r: DOMRect): Box => ({ x0: (r.left - sheet.left) / W, y0: (r.top - sheet.top) / W, x1: (r.right - sheet.left) / W, y1: (r.bottom - sheet.top) / W });
    const column = at(host.getBoundingClientRect());
    const paras: Para[] = [], seen = new Map<string, number>();
    const figures = new Map(readFigures(text).map((f, k) => [text.slice(0, f.start).split('\n').length - 1, k]));
    for (let i = 0; i < Math.min(end, rows.length); i += 1) {
      if (!lines[i].trim()) continue;
      let j = i;
      while (j + 1 < Math.min(end, rows.length) && lines[j + 1].trim()) j += 1;
      const key = inkKey(lines[i].slice(readLead(lines[i], { lists: true }).length));
      const nth = seen.get(key) ?? 0;
      seen.set(key, nth + 1);
      const a = at(rows[i].getBoundingClientRect()), b = at(rows[j].getBoundingClientRect());
      if (key) paras.push({ key, nth, box: { x0: column.x0, y0: a.y0, x1: column.x1, y1: b.y1 }, ...(figures.has(i) ? { fig: figures.get(i) } : {}) });
      i = j;
    }
    return { paras, column, width: W };
  } finally { root!.remove(); }
}

/** One mark as a picture: her strokes of it, and her erasing over them, on white. */
async function picture(strokes: readonly Stroke[], of: ReadonlySet<number>, box: Box, width: number): Promise<{ jpeg: Uint8Array; pw: number; ph: number }> {
  const k = SHARP / width;
  const canvas = (): HTMLCanvasElement => { const c = document.createElement('canvas'); c.width = Math.max(2, Math.round((box.x1 - box.x0) * SHARP)); c.height = Math.max(2, Math.round((box.y1 - box.y0) * SHARP)); return c; };
  const ink = canvas(), pen = ink.getContext('2d')!;
  pen.scale(k, k);
  pen.translate(-box.x0 * width, -box.y0 * width);
  setLetterLook(pen, { paper: '#ffffff', family: getComputedStyle(document.documentElement).getPropertyValue('--font-prose').trim() || 'serif' });
  inkedAs(strokes).forEach((s, i) => { if (of.has(i) || (s.eraser && meet(boxOf(s, 0.02) ?? box, box))) renderStroke(pen, s, width, INK, undefined, null); });
  const paper = canvas(), ctx = paper.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, paper.width, paper.height);
  ctx.drawImage(ink, 0, 0);
  const blob = await new Promise<Blob>((done, fail) => paper.toBlob((b) => (b ? done(b) : fail(new Error('no picture'))), 'image/jpeg', 0.9));
  return { jpeg: new Uint8Array(await blob.arrayBuffer()), pw: paper.width, ph: paper.height };
}

/** Her marks on one Page, each with the paragraph it lies by. With no Page on screen to measure against, they all follow her words. */
export async function inkMarks(id: string): Promise<InkMark[]> {
  const entry: JournalEntry | null | undefined = getJournalEntry(id);
  const strokes = entry?.strokes ?? [];
  if (!entry || entry.pageType === 'script' || entry.pageType === 'board' || !strokes.some((s) => !s.eraser)) return [];
  if (strokes.some((s) => s.letter) && document.fonts) await document.fonts.ready;
  await brushesFor(strokes);
  const laid = paragraphs(entry.text ?? '');
  const width = laid?.width ?? 600;
  const column: Box = laid?.column ?? { x0: 0, y0: 0, x1: 1, y1: 0 };
  const W = column.x1 - column.x0 || 1;
  const out: InkMark[] = [];
  for (const c of clusters(strokes)) {
    let near: Para | null = null, best = -Infinity;
    for (const p of laid?.paras ?? []) {
      // how much of its height the two share; where they share none, how far apart they are
      const share = Math.min(c.box.y1, p.box.y1) - Math.max(c.box.y0, p.box.y0);
      if (share > best) { best = share; near = p; }
    }
    // IN ROOM OF ITS OWN (Fable, Dec 26): a mark that shares no height with any paragraph, with words above it, stands after the paragraph above; a file gives it its own room, so her next words stand under it
    // (its breath is not its ink: a boat whose breath alone reached the next line stood behind her words in Word; Fable, Dec 27. A thin mark, a line under her words, keeps its place by them)
    const above = best <= (c.box.y1 - c.box.y0 > 4 * BREATH ? BREATH : 0) ? [...(laid?.paras ?? [])].reverse().find((p) => p.box.y1 <= c.box.y0 + 0.012) : undefined;
    if (above) near = above;
    else if (near && best < -NEAR) near = null;
    const at = near?.box ?? column;
    const H = near ? Math.max(0.001, at.y1 - at.y0) : W;
    const w = (c.box.x1 - c.box.x0) / W, h = (c.box.y1 - c.box.y0) / H;
    out.push({
      // (under a figure: the file knows it by its place among the figures)
      by: above?.fig !== undefined ? '#fig' : near?.key ?? '', nth: above?.fig ?? near?.nth ?? 0,
      x: (c.box.x0 - at.x0) / W, y: near ? (c.box.y0 - at.y0) / H : 0, w, h,
      ...(above ? { room: true as const } : near && w >= 0.6 && h >= 0.8 ? { round: true as const } : {}),
      ...(await picture(strokes, c.of, c.box, width)),
    });
  }
  return out;
}
