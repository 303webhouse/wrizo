// A BOARD PLAYS, DRAWN (PRESETS-B; Fable, Dec 24, animatic-brief-dec24.md, section 5). One way of drawing for the screen and for the video, so the file is what she saw: the dark room, the Sheet's own paper with
// her ink, the pictures and text Cards that lie over it in their places, the camera's move and her note underneath. How each Card and paper looks is read from the Board itself, which stays mounted behind.
import { SHEET_PX } from '../../store/inkSheet';
import { darkSheetInk, inkColor, renderStroke, setLetterLook } from '../../store/ink';
import { cardTurnOf } from '../../store/cardShape';
import { cardSizes } from '../../store/boardCardSize';
import { fileUrl } from '../../store/files';
import { cardTypeStyle } from '../../store/fontRoster';
import { bareWords } from '../../store/boardSheets';
import { frameAt, motionAt, type Frame, type Plan, type Rect, type Shot } from '../../store/animatic';
import type { Box } from '../../types';

export const ROOM = '#0a0a0b';
const NOTE_INK = '#e9e4da';
const TURNING = 0.5;   // a Dissolve or a Fade takes half a second
const GLIDE = 0.4;     // and the walk from one panel to the next a little less
const EDGE = 0.012;    // a panel is seen with a hair of its gutter round it, in Sheet widths
const KEPT = 6;        // drawn Sheets and panels held at once

/** How one Card looks on the Board, in the Board's own pixels (`w` is its width there). */
interface CardLook { bg: string; ink: string; family: string; size: number; weight: string; style: string; line: number; pad: number; edge: string; edgeW: number; radius: number; w: number; turn: number }
export interface Looks { paper: string; ink: string; dark: string | null; family: string; cards: Map<string, CardLook> }
export type Pictures = Map<string, HTMLImageElement>;

const clear = (c: string): boolean => !c || c === 'transparent' || /,\s*0\)$/.test(c);
const PAPER_INK = '#1a1206';
/** A color's lightness as the eye takes it (0 black, 1 white), whatever way it is written. */
function lightness(color: string): number {
  const ctx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })!;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = [...ctx.getImageData(0, 0, 1, 1).data].map((v) => { const s = v / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}
/** Words that would not be read on their paper are given the paper's own ink: a look whose Cards are drawn without paper has light words, made for its sky. */
function readable(ink: string, paper: string): string {
  const a = lightness(ink), b = lightness(paper);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) >= 3 ? ink : b > 0.18 ? PAPER_INK : NOTE_INK;
}

/** What a Sheet's drawing is made from: the Sheet and what lies over it. */
export type Drawable = Pick<Frame, 'shape' | 'sheet' | 'over'>;

/** The Board's width where its Cards are not on screen to be measured: the area every view of it fills; away from any Board, the window's. */
const boardWide = (): number => document.querySelector<HTMLElement>('.board-area')?.clientWidth || window.innerWidth;

/** How they look in a file: white paper and dark ink whatever the theme, as the Board's other files are; each Card keeps its own face and size from the Board. */
export function printLooks(pages: readonly Drawable[], wide: number = boardWide()): Looks {
  const looks = readLooks(pages, '', wide);
  const cards = new Map([...looks.cards].map(([id, c]) => [id, { ...c, bg: '#ffffff', ink: PAPER_INK, edge: '#777777', edgeW: 1, radius: 0 }]));
  return { paper: '#ffffff', ink: PAPER_INK, dark: null, family: looks.family, cards };
}

/** The looks, read off the Board as it stands (a Board in another view has no Card faces to read: the theme's card tokens stand in). */
export function readLooks(frames: readonly Drawable[], theme: string, wide = 1000): Looks {
  const root = getComputedStyle(document.documentElement);
  const token = (name: string, fallback: string): string => root.getPropertyValue(name).trim() || fallback;
  const family = token('--font-prose', 'Georgia, serif');
  const on = (id: string, sel: string): HTMLElement | null => document.querySelector<HTMLElement>(`.board-box[data-box-id="${CSS.escape(id)}"] ${sel}`);
  const sheetFace = frames.map((f) => on(f.sheet.id, 'canvas.board-sheet-canvas')).find(Boolean) ?? null;
  const face = sheetFace ? getComputedStyle(sheetFace).backgroundColor : '';
  const paper = clear(face) ? token('--card-stock', '#fbf6ea') : face;
  // light ink only on dark paper (a look may hand a Sheet its sky's light ink while the paper stays light)
  const dark = lightness(paper) <= 0.18 ? darkSheetInk(sheetFace ?? document.querySelector('.board-canvas')) ?? NOTE_INK : null;
  const looks: Looks = { paper, ink: readable(inkColor(), paper), dark, family, cards: new Map() };
  const table = cardSizes(document.documentElement.getAttribute('data-theme') ?? '', wide);   // what the Board would set on a Card, at this width
  for (const b of frames.flatMap((f) => f.over)) {
    const el = on(b.id, '.board-text');
    const css = el ? getComputedStyle(el) : null;
    const own = css ? undefined : cardTypeStyle(b.fontFace, b.fontSize);   // a Card not on screen: the face and size she gave it still hold
    const size = css ? parseFloat(css.fontSize) || 15 : table.words * Number(own?.['--card-type-k'] ?? 1);
    const bg = css && !clear(css.backgroundColor) ? css.backgroundColor : '';   // a Card drawn without paper stays so
    looks.cards.set(b.id, {
      bg,
      ink: readable(css?.color || token('--ink-on-paper', PAPER_INK), bg || looks.paper),
      family: css?.fontFamily || own?.fontFamily || family,
      size, weight: css?.fontWeight || '400', style: css?.fontStyle || 'normal',
      line: css ? parseFloat(css.lineHeight) || size * 1.45 : size * table.lead,
      pad: css ? parseFloat(css.paddingLeft) || 8 : b.file ? 8 : table.padX,   // (a photo Card keeps its own narrow sides)
      edge: css && parseFloat(css.borderTopWidth) ? css.borderTopColor : '', edgeW: css ? parseFloat(css.borderTopWidth) || 0 : 0,
      radius: css ? parseFloat(css.borderTopLeftRadius) || 0 : 0,
      w: el?.offsetWidth || b.w * wide,   // the Board's width, where its Cards are not on screen to be measured
      turn: theme === 'nomad' ? cardTurnOf(b) : 0,
    });
  }
  return looks;
}

/** Her pictures, from her device's own copy or the server's. One that will not load is left out. */
export async function loadPictures(frames: readonly Drawable[], into: Pictures, each: () => void): Promise<void> {
  await Promise.all(frames.flatMap((f) => f.over).filter((b) => b.file && !into.has(b.id)).map(async (b) => {
    try {
      const url = await fileUrl(b.file!);
      if (!url) return;
      const img = new Image();
      img.src = url;
      await img.decode();
      into.set(b.id, img);
      each();
    } catch { /* left out */ }
  }));
}

/** Words in lines no wider than `wide`, her own line breaks kept; a word longer than a line is cut. */
function wrap(ctx: CanvasRenderingContext2D, text: string, wide: number): string[] {
  const out: string[] = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const tried = line ? `${line} ${word}` : word;
      if (ctx.measureText(tried).width <= wide) { line = tried; continue; }
      if (line) { out.push(line); line = ''; }
      for (const c of word) {
        if (line && ctx.measureText(line + c).width > wide) { out.push(line); line = ''; }
        line += c;
      }
    }
    out.push(line);
  }
  while (out.length && !out[out.length - 1]) out.pop();
  return out;
}

function card(ctx: CanvasRenderingContext2D, box: Box, look: CardLook, picture: HTMLImageElement | undefined, x: number, y: number, w: number, h: number): void {
  const k = w / look.w;
  ctx.save();
  if (look.turn) { ctx.translate(x + w / 2, y + h / 2); ctx.rotate((look.turn * Math.PI) / 180); ctx.translate(-x - w / 2, -y - h / 2); }
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, Math.min(look.radius * k, w / 2, h / 2));
  if (look.bg) { ctx.fillStyle = look.bg; ctx.fill(); }
  if (look.edge && !clear(look.edge)) { ctx.strokeStyle = look.edge; ctx.lineWidth = look.edgeW * k; ctx.stroke(); }
  ctx.clip();
  const pad = look.pad * k, wide = Math.max(1, w - 2 * pad);
  let top = y + pad;
  if (picture?.naturalWidth) {
    const tall = (wide * picture.naturalHeight) / picture.naturalWidth;
    ctx.drawImage(picture, x + pad, top, wide, tall);
    top += tall + pad;
  }
  const text = (bareWords([box.text ?? ''])[0] ?? '').trim();
  if (text) {
    ctx.fillStyle = look.ink;
    ctx.font = `${look.style} ${look.weight} ${look.size * k}px ${look.family}`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    for (const line of wrap(ctx, text, wide)) { ctx.fillText(line, x + pad, top + (look.line * k) / 2); top += look.line * k; }
  }
  ctx.restore();
}

/** A Sheet's whole extent, in its own widths. */
const wholeOf = (frame: Pick<Frame, 'shape'>): Rect => ({ x: 0, y: 0, w: 1, h: SHEET_PX[frame.shape].h / SHEET_PX[frame.shape].w });

/** One Sheet as it is on the Board, or one stretch of it (`view`, in Sheet widths), drawn `wide` pixels wide: its paper, her ink (an erase takes her ink away, never the paper), then what lies over it. */
export function drawFrame(frame: Drawable, looks: Looks, pictures: Pictures, wide: number, view: Rect = wholeOf(frame)): HTMLCanvasElement {
  const px = SHEET_PX[frame.shape], unit = wide / view.w, k = unit / px.w;   // canvas pixels to one Sheet width, and to one of its drawing units
  const make = (): HTMLCanvasElement => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(wide)); c.height = Math.max(1, Math.round(view.h * unit)); return c; };
  const ink = make(), pen = ink.getContext('2d')!;
  pen.setTransform(k, 0, 0, k, -view.x * unit, -view.y * unit);
  setLetterLook(pen, { paper: looks.paper, family: looks.family });
  for (const s of frame.sheet.strokes ?? []) renderStroke(pen, s, px.w, looks.ink, undefined, looks.dark);
  const out = make(), ctx = out.getContext('2d')!;
  ctx.fillStyle = looks.paper;
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.drawImage(ink, 0, 0);
  const board = unit / frame.sheet.w;   // canvas pixels to one Board width
  for (const b of frame.over) {
    const look = looks.cards.get(b.id);
    if (look) card(ctx, b, look, pictures.get(b.id), (b.x - frame.sheet.x) * board - view.x * unit, (b.y - frame.sheet.y) * board - view.y * unit, b.w * board, b.h * board);
  }
  return out;
}

export interface Show { frames: readonly Frame[]; /** what the camera holds on, in order; the plan is their times */ shots: readonly Shot[]; plan: Plan; looks: Looks; pictures: Pictures; notes: boolean; motion: boolean; /** the drawn Sheets of this one size of screen, made as they are first needed */ drawn: Map<string, HTMLCanvasElement>; spare: HTMLCanvasElement }

/** Where a frame (or a panel of it, filling more of the screen) stands on a stage of this size: room for her note below, and round it for the tenth a move takes. */
export function place(frame: Frame, W: number, H: number, notes: boolean, view?: Rect | null): { x: number; y: number; w: number; h: number; foot: number } {
  const foot = Math.round(H * (notes ? 0.2 : 0.04)), px = SHEET_PX[frame.shape], aspect = view ? view.w / view.h : px.w / px.h, share = view ? 0.92 : 0.86;
  const w = Math.min(W * share, (H - foot) * share * aspect), h = w / aspect;
  return { x: (W - w) / 2, y: (H - foot - h) / 2, w, h, foot };
}

function note(ctx: CanvasRenderingContext2D, text: string, family: string, W: number, H: number, at: { y: number; h: number; foot: number }): void {
  const foot = at.foot;
  let size = Math.max(12, H * 0.032), lines: string[] = [], most = 1;
  for (;;) {
    ctx.font = `400 ${size}px ${family}`;
    lines = wrap(ctx, text, W * 0.8);
    most = Math.max(1, Math.floor((foot * 0.94) / (size * 1.35)));
    if (lines.length <= most || size <= Math.max(11, H * 0.02)) break;
    size *= 0.92;
  }
  if (lines.length > most) { lines = lines.slice(0, most); lines[most - 1] = `${lines[most - 1]} …`; }
  ctx.fillStyle = NOTE_INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const tall = size * 1.35;
  // just under the frame, clear of the twentieth a move can take below it, and never off the stage
  let y = Math.min(at.y + at.h * 1.05 + H * 0.015, H - lines.length * tall) + tall / 2;
  for (const line of lines) { ctx.fillText(line, W / 2, y); y += tall; }
}

/** A Sheet (or a stretch of it) drawn for this stage, made when first needed and held while it is in use. */
function art(show: Show, frame: Frame, wide: number, view?: Rect): HTMLCanvasElement {
  const key = `${frame.sheet.id} ${Math.round(wide)} ${view ? `${view.x} ${view.y} ${view.w}` : ''}`;
  let made = show.drawn.get(key);
  if (!made) {
    made = drawFrame(frame, show.looks, show.pictures, wide, view);
    show.drawn.set(key, made);
    for (const old of show.drawn.keys()) { if (show.drawn.size <= KEPT) break; show.drawn.delete(old); }   // a long Board never holds every Sheet at once
  }
  return made;
}

const edged = (r: Rect): Rect => ({ x: r.x - EDGE, y: r.y - EDGE, w: r.w + 2 * EDGE, h: r.h + 2 * EDGE });
const between = <T extends Rect>(a: T, b: T, q: number): Rect => ({ x: a.x + (b.x - a.x) * q, y: a.y + (b.y - a.y) * q, w: a.w + (b.w - a.w) * q, h: a.h + (b.h - a.h) * q });

/** The whole stage with shot `i`, `into` seconds into its time, `p` of the way through it. */
function scene(ctx: CanvasRenderingContext2D, W: number, H: number, show: Show, i: number, into: number, p: number): void {
  const shot = show.shots[i]!, frame = show.frames[shot.f]!;
  ctx.fillStyle = ROOM;
  ctx.fillRect(0, 0, W, H);
  const view = shot.view ? edged(shot.view) : null;
  const at = place(frame, W, H, show.notes, view);
  const last = show.shots[i - 1];
  // the camera walks from the last panel of this page to this one
  const gone = show.motion && last && last.f === shot.f && into < GLIDE ? Math.max(0, into / GLIDE) : 1;
  if (gone < 1) {
    const q = gone * gone * (3 - 2 * gone), from = last!.view ? edged(last!.view) : null;
    const src = between(from ?? wholeOf(frame), view ?? wholeOf(frame), q);
    const dst = between(place(frame, W, H, show.notes, from), at, q);
    const page = art(show, frame, place(frame, W, H, show.notes).w * 1.1), unit = page.width;
    ctx.drawImage(page, src.x * unit, src.y * unit, src.w * unit, src.h * unit, dst.x, dst.y, dst.w, dst.h);
  } else {
    const picture = art(show, frame, at.w * 1.1, view ?? undefined);   // a tenth larger, so a Push In stays sharp
    const move = motionAt(show.motion ? shot.move : null, p);
    const w = at.w * move.scale, h = at.h * move.scale;
    ctx.drawImage(picture, at.x + (at.w - w) / 2 + move.dx * at.w, at.y + (at.h - h) / 2 + move.dy * at.h, w, h);
  }
  if (show.notes && frame.note) note(ctx, frame.note, show.looks.family, W, H, at);
}

/** The stage at `t` seconds: a Dissolve comes in across the one before, a Fade from black; with less motion asked for, everything cuts. */
export function paintAt(ctx: CanvasRenderingContext2D, W: number, H: number, show: Show, t: number): void {
  const { i, into, p } = frameAt(show.plan, t);
  const shot = show.shots[i];
  if (!shot) { ctx.fillStyle = ROOM; ctx.fillRect(0, 0, W, H); return; }
  const come = shot.comes && show.motion ? Math.min(1, into / TURNING) : 1;
  if (come < 1 && shot.comes === 'dissolve' && i > 0) {
    scene(ctx, W, H, show, i - 1, GLIDE, 1);
    show.spare.width = W; show.spare.height = H;
    scene(show.spare.getContext('2d')!, W, H, show, i, into, p);
    ctx.save(); ctx.globalAlpha = come; ctx.drawImage(show.spare, 0, 0); ctx.restore();
    return;
  }
  scene(ctx, W, H, show, i, into, p);
  if (come < 1) { ctx.save(); ctx.globalAlpha = 1 - come; ctx.fillStyle = ROOM; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}
