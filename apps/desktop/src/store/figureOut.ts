// FIGURES IN WHAT GOES OUT (Figures tip 7; figures-build-brief-dec23.md; Fable, Dec 23, 7:35 pm). Pure: no store, no React, no screen.
// Her words keep each figure as its block lines (store/figures.ts). On the way out each block is lifted from a Section's words and a private marker line holds its place:
// Markdown, plain text, the web page and Publish's reading page are written here and put back where the marker stands; Word and the PDF take the figure as one block of
// their own (store/proseDoc.ts). A picture's file and a chart's image are fetched and drawn by store/figureArt.ts, which hangs them on the figure as `art`.
// THE NUMBERS ARE THE SCREEN'S: counted through the whole piece, a Section she leaves out included, so her own "see Table 3" still names Table 3.
import { colsOf, readFigures, type Figure } from './figures';
import { captionLines, type CaptionLine, type Guide } from './figureCaptions';
import { drawChart } from './chartDraw';
import type { MapWish } from './worldMap';

/** A picture or a drawn chart as a file takes it: its JPEG, and its size in pixels. */
export interface Art { jpeg: Uint8Array; w: number; h: number }
/** The two things a file may have to say of a picture. */
export interface FigureWords { picture: string; missing: string }
export interface OutFigure {
  /** 'portrait': a person of a Characters page with their picture (the words are `said`, the picture `id`); 'map': a Map Section's picture (`map`), alone; 'tree': a Family Tree Section's drawing
   *  (`svg` in the file's ink, `screen` in the page's), alone */
  kind: 'table' | 'chart' | 'picture' | 'portrait' | 'map' | 'tree';
  /** a Family Tree as a screen shows it: the drawing itself, this wide (store/worldTreeOut.ts) */
  screen?: { svg: string; w: number };
  /** a Map: what its picture is drawn from, and her text block in inches (store/worldMapOut.ts) */
  map?: { wish: MapWish; textW: number; textH: number };
  /** it stands alone on its page (a Map turned on its side), drawn this big, in inches: worked out here so the writers read it and load nothing of this file */
  sheet?: { w: number; h: number };
  /** a portrait: the person's lines as the page writes them, and the same with every mark taken out */
  said?: string;
  plain?: string;
  above: CaptionLine[];
  below: CaptionLine[];
  /** the column names; empty when the figure has none to show */
  head: string[];
  rows: string[][];
  /** a column of numbers stands to the right */
  right: boolean[];
  /** a picture's file, by id */
  id?: string;
  /** how much of the text's width it takes */
  part: number;
  /** a chart: its own drawing, for the web page and for the image */
  svg?: string;
  alt: string;
  words: FigureWords;
  /** its image once fetched or drawn; null when it could not be had; absent until asked for */
  art?: Art | null;
}
export interface FigureCounters { figure: number; table: number }

export const figureMarker = (i: number): string => `\u0003${i}\u0004`;
const MARKER = /\u0003(\d+)\u0004/g;
export const stripMarkers = (s: string): string => s.replace(MARKER, '');

const PART: Record<string, number> = { full: 1, 'two-thirds': 2 / 3, half: 0.5 };
const NUMBER = /^\s*[-−+]?[$€£]?\d[\d,]*(\.\d+)?\s*%?\s*$/;
function rightOf(rows: readonly string[][], columns: number): boolean[] {
  return Array.from({ length: columns }, (_, k) => {
    const filled = rows.map((r) => r[k] ?? '').filter((c) => c.trim() !== '');
    return filled.length > 0 && filled.every((c) => NUMBER.test(c));
  });
}
const attrOf = (f: Figure, key: string): string => (f.attrs ?? []).find(([k]) => k === key)?.[1] ?? '';

function outOf(f: Figure, guide: Guide, number: number, words: FigureWords): OutFigure {
  const lines = captionLines(guide, { kind: f.kind === 'table' ? 'table' : 'figure', number, caption: f.caption, note: attrOf(f, 'note') });
  const base = { kind: f.kind, above: lines.above, below: lines.below, alt: attrOf(f, 'alt') || f.caption, part: 1, words };
  if (f.kind === 'table') {
    const head = f.header ?? [], rows = (f.rows ?? []) as string[][];
    return { ...base, head, rows, right: rightOf(rows, head.length) };
  }
  if (f.kind === 'chart') {
    const data = (f.rows ?? []) as { label: string; value: number; text: string }[];
    const names = colsOf(f);
    const drawing = drawChart({ kind: f.chart!, rows: data, xName: names?.[0], yName: names?.[1], colours: attrOf(f, 'colour') || undefined }, { width: 624, height: 360, fontSize: 13, target: 'print' });
    return { ...base, head: names ? [names[0], names[1]] : [], rows: data.map((r) => [r.label, r.text]), right: [false, true], svg: drawing.svg, alt: attrOf(f, 'alt') || drawing.alt };
  }
  return { ...base, id: f.id, part: PART[attrOf(f, 'fit') || 'full'] ?? 1, head: [], rows: [], right: [] };
}

/** A Section's words with each figure lifted out and its marker line in its place (a blank line either side, so it never joins a paragraph), and the figures, numbered on from `counters`. */
export function liftFigures(text: string, guide: Guide, counters: FigureCounters, words: FigureWords): { text: string; figures: OutFigure[] } {
  const found = readFigures(text);
  if (found.length === 0) return { text, figures: [] };
  const figures: OutFigure[] = [];
  let out = '', pos = 0;
  found.forEach((f, i) => {
    figures.push(outOf(f, guide, f.kind === 'table' ? (counters.table += 1) : (counters.figure += 1), words));
    const before = out + text.slice(pos, f.start);
    const gap = before === '' || before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n';
    out = before + gap + figureMarker(i);
    pos = f.end;
    const after = text.slice(pos);
    if (after !== '' && !after.startsWith('\n\n')) out += after.startsWith('\n') ? '\n' : '\n\n';
  });
  return { text: out + text.slice(pos), figures };
}

// ---- the written formats
const escH = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const mdSpan = (s: CaptionLine[number]): string => (s.b && s.i ? `***${s.t}***` : s.b ? `**${s.t}**` : s.i ? `*${s.t}*` : s.t);
const mdLines = (lines: CaptionLine[]): string => lines.map((l) => l.map(mdSpan).join('')).join('\n\n');
const plainLines = (lines: CaptionLine[]): string => lines.map((l) => l.map((s) => s.t).join('')).join('\n');
const htmlLines = (lines: CaptionLine[], cls: string): string => lines.map((l) => `<p class="${cls}">${l.map((s) => { let t = escH(s.t); if (s.i) t = `<em>${t}</em>`; if (s.b) t = `<strong>${t}</strong>`; return t; }).join('')}</p>`).join('\n');
/** Markdown and plain text hold no image: a picture is named where it stood, by its Description. */
const named = (f: OutFigure): string => (f.kind === 'picture' ? `[${f.words.picture}${f.alt ? `: ${f.alt}` : ''}]` : '');

/** A person of a Characters page: their lines, and their picture's file where they have one (store/cast.ts castEntries). */
export interface Faced { text: string; portrait: string | null }

/** CHARACTERS WITH PORTRAITS IN HER FILES (EXPORT; Fable, Dec 24): a marker for each person, a blank line apart, and each person as a figure of their own, so that every file sets the picture beside the
 *  words as the page does. It takes no figure number. Null: no portrait among them, and the page goes out as its words, as before. */
export function castFigures(people: readonly Faced[] | null, words: FigureWords, strip: (line: string) => string): { text: string; figures: OutFigure[] } | null {
  if (!people?.some((p) => p.portrait)) return null;
  const figures = people.map((p): OutFigure => {
    const plain = p.text.split('\n').map((l) => strip(l)).join('\n');
    return { kind: 'portrait', above: [], below: [], head: [], rows: [], right: [], part: 1, alt: plain.split('\n')[0]!.trim(), words, said: p.text, plain, ...(p.portrait ? { id: p.portrait.replace(/^file:/, '') } : {}) };
  });
  return { text: figures.map((_, i) => figureMarker(i)).join('\n\n'), figures };
}

export function figureMd(f: OutFigure): string {
  if (f.kind === 'map' || f.kind === 'tree') return '';   // words only: her Map and her Family Tree are pictures
  if (f.kind === 'portrait') return f.said ?? '';
  const cell = (c: string) => c.replace(/\|/g, '\\|');
  const row = (r: string[]) => `| ${r.map(cell).join(' | ')} |`;
  const columns = f.head.length || (f.rows[0]?.length ?? 0);
  const head = f.head.length ? f.head : Array.from({ length: columns }, () => '');
  const table = columns ? [row(head), `| ${Array.from({ length: columns }, (_, k) => (f.right[k] ? '---:' : '---')).join(' | ')} |`, ...f.rows.map(row)].join('\n') : '';
  return [mdLines(f.above), named(f), table, mdLines(f.below)].filter(Boolean).join('\n\n');
}

export function figureTxt(f: OutFigure): string {
  if (f.kind === 'map' || f.kind === 'tree') return '';
  if (f.kind === 'portrait') return f.plain ?? '';
  const all = [...(f.head.length ? [f.head] : []), ...f.rows];
  const wide = (s: string) => [...s].length;
  const widths = all.reduce<number[]>((w, r) => { r.forEach((c, k) => { w[k] = Math.max(w[k] ?? 0, wide(c)); }); return w; }, []);
  const pad = (c: string, k: number) => { const room = ' '.repeat(Math.max(0, widths[k] - wide(c))); return f.right[k] ? room + c : c + room; };
  const table = all.map((r) => r.map(pad).join('   ').replace(/\s+$/, '')).join('\n');
  return [plainLines(f.above), named(f), table, plainLines(f.below)].filter(Boolean).join('\n\n');
}

const base64 = (bytes: Uint8Array): string => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(s); };
/** A figure's image as an address a screen or a web page can hold. */
export const jpegUrl = (bytes: Uint8Array): string => `data:image/jpeg;base64,${base64(bytes)}`;

/** `inline` is the web writer's own reader of a line's marks (reorg/publishingHtml.ts inlineHtml), so a cell's bold is bold here too. A picture whose image is not asked for yet is an empty frame naming its file. */
export function figureHtml(f: OutFigure, inline: (s: string) => string): string {
  if (f.kind === 'map') {
    // her Map as her Page shows it, as wide as her words; turned, on its side and alone on a printed page. Its description says its title and no more
    const size = f.map ? ` width="${Math.round((f.sheet ? f.sheet.w : f.map.textW) * 96)}"` : '';   // for a place that reads no style (a paste)
    const pic = f.art === null ? `<p class="fignote"><em>${escH(f.words.missing)}</em></p>`
      : f.art ? `<img src="${jpegUrl(f.art.jpeg)}" alt="${escH(f.alt)}"${size}>` : `<img data-fig-map="${escH(f.id ?? '')}" data-fig-missing="${escH(f.words.missing)}" alt="${escH(f.alt)}"${size}>`;
    return `<figure class="wz-fig wz-map${f.sheet ? ' wz-map-turned' : ''}">${pic}</figure>`;
  }
  if (f.kind === 'tree') {
    // her Family Tree as her Page shows it, centred: on a screen the drawing itself; once drawn for a file, its picture (which a paste can take)
    const w = Math.round(f.screen?.w ?? 0);
    const pic = f.art === null ? `<p class="fignote"><em>${escH(f.words.missing)}</em></p>`
      : f.art ? `<img src="${jpegUrl(f.art.jpeg)}" alt="${escH(f.alt)}" width="${w}" style="display:block;margin:0 auto">`
        : `<div role="img" aria-label="${escH(f.alt)}">${f.screen?.svg ?? ''}</div>`;
    return `<figure class="wz-fig wz-tree"><div align="center">${pic}</div></figure>`;
  }
  if (f.kind === 'portrait') {
    // her picture beside the person's lines; one without keeps the place, empty (components/CastBody.tsx). One not asked for yet is a frame naming its file, for the screen to fill
    const size = 'width="72" height="96"';   // the page's 4.5 x 6 em, for a place that reads no style (a paste)
    const pic = !f.id || f.art === null ? '' : f.art ? `<img src="${jpegUrl(f.art.jpeg)}" alt="${escH(f.alt)}" ${size}>` : `<img data-fig-file="${escH(f.id)}" data-fig-missing="" alt="${escH(f.alt)}" ${size}>`;
    return `<figure class="wz-fig wz-cast-entry"><div class="wz-cast-picture">${pic}</div><div class="wz-cast-words">${(f.said ?? '').split('\n').map((l) => `<div>${inline(l)}</div>`).join('')}</div></figure>`;
  }
  const cell = (tag: 'th' | 'td', c: string, k: number) => `<${tag}${f.right[k] ? ' class="num"' : ''}>${inline(c)}</${tag}>`;
  const wide = f.part < 1 ? ` style="width:${Math.round(f.part * 100)}%"` : '';
  const body = f.kind === 'picture'
    ? f.art === null ? `<p class="fignote"><em>${escH(f.words.missing)}</em></p>`
      : f.art ? `<img src="${jpegUrl(f.art.jpeg)}" alt="${escH(f.alt)}"${wide}>`
        : `<img data-fig-file="${escH(f.id ?? '')}" data-fig-missing="${escH(f.words.missing)}" alt="${escH(f.alt)}"${wide}>`
    : f.svg
      ? `<div role="img" aria-label="${escH(f.alt)}">${f.svg}</div>`
      : f.head.length || f.rows.length
        ? `<table>${f.head.length ? `\n<thead><tr>${f.head.map((c, k) => cell('th', c, k)).join('')}</tr></thead>` : ''}\n<tbody>\n${f.rows.map((r) => `<tr>${r.map((c, k) => cell('td', c, k)).join('')}</tr>`).join('\n')}\n</tbody>\n</table>`
        : '';
  return ['<figure class="wz-fig">', htmlLines(f.above, 'figcap'), body, htmlLines(f.below, 'fignote'), '</figure>'].filter(Boolean).join('\n');
}

/** The rules a web page with a figure needs, and only such a page wears: rules above and below the column names and at the foot, as the guides set a table. */
export const FIGURE_CSS = 'figure.wz-fig{margin:1.2em 0}figure.wz-fig p{margin:.2em 0}figure.wz-fig table{border-collapse:collapse;margin:.4em 0}figure.wz-fig th,figure.wz-fig td{padding:.2em .9em;text-align:left;vertical-align:top}figure.wz-fig .num{text-align:right}figure.wz-fig thead tr{border-top:1px solid;border-bottom:1px solid}figure.wz-fig tbody tr:last-child{border-bottom:1px solid}figure.wz-fig img,figure.wz-fig svg{display:block;max-width:100%;height:auto}';

/** Put the figures back into a written format: the marker line (in the web page, the paragraph that holds only the marker) becomes the figure's own lines. */
export function putFigures(written: string, figures: readonly OutFigure[], format: 'md' | 'txt' | 'html', inline: (s: string) => string): string {
  if (figures.length === 0) return written;
  const laid = (i: string): string => { const f = figures[Number(i)]; return !f ? '' : format === 'md' ? figureMd(f) : format === 'txt' ? figureTxt(f) : figureHtml(f, inline); };
  const whole = format === 'html' ? written.replace(/<p[^>]*>\u0003(\d+)\u0004<\/p>/g, (_m, i: string) => laid(i)) : written;
  return whole.replace(MARKER, (_m, i: string) => laid(i));
}

/** The rows of people with portraits, as the page sets them (styles/29-plan-sources.css); a page with them takes these, a page with figures the rules above. */
export const CAST_CSS = 'figure.wz-cast-entry{display:flex;align-items:center;gap:1.2em;margin:0 0 1em}.wz-cast-picture{flex:0 0 4.5em;height:6em}.wz-cast-picture img{display:block;width:100%;height:100%;object-fit:cover}.wz-cast-words{flex:1 1 auto;min-width:0}';

/** Her Map in the web page: across the words' width; turned, never taller than a printed page, and on a page of its own when printed. */
export const MAP_CSS = 'figure.wz-map{margin:1.2em 0}figure.wz-map img{display:block;width:100%;height:auto}figure.wz-map-turned{break-before:page;break-after:page}figure.wz-map-turned img{width:auto;max-width:100%;max-height:9in;margin:0 auto}';

// HER MAP'S SHAPE AND ROOM, the one rule the page count, Word, the PDF and the web page read
/** The picture's height over its width, as MAPS's page picture is cut `inches` long (studio/map/looks/pagePlan.ts pageSize, which the unit check holds this to): turned, its width over its height. */
export function mapShape(inches: number): number {
  const w = Math.max(300, Math.round((inches || 6.5) * 300)), cut = Math.round((15 * w) / 1200);
  return (Math.round((w + 2 * cut) / 1.6) - 2 * cut) / w;
}
/** Turned it stands alone on a page, on its side: as tall as the text block will take, and never wider than her words. `ratio`: its width over its height. */
export function turnedRoom(textW: number, textH: number, ratio: number): { w: number; h: number } {
  const h = Math.min(textH * 0.98, textW / ratio);
  return { w: h * ratio, h };
}

/** The web page a file holds, given the figure rules only when it holds a figure (every other page is written as before). */
export const withFigureStyle = (page: string): string => {
  const rules = `${page.includes('<figure class="wz-fig">') ? FIGURE_CSS : ''}${page.includes('<figure class="wz-fig wz-cast-entry">') ? CAST_CSS : ''}${page.includes('<figure class="wz-fig wz-map') ? MAP_CSS : ''}`;
  return rules ? page.replace('</style>', () => `${rules}</style>`) : page;
};
