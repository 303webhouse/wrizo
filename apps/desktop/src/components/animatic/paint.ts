// A BOARD PLAYS, DRAWN (PRESETS-B; Fable, Dec 24, animatic-brief-dec24.md, section 5). One way of drawing for the screen and for the video, so the file is what she saw: the dark room, the Sheet's own paper with
// her ink, the pictures and text Cards that lie over it in their places, the camera's move and her note underneath. How each Card and paper looks is read from the Board itself, which stays mounted behind.
import { SHEET_PX } from '../../store/inkSheet';
import { darkSheetInk, inkColor, renderStroke, setLetterLook } from '../../store/ink';
import { cardTurnOf } from '../../store/cardShape';
import { fileUrl } from '../../store/files';
import { bareWords } from '../../store/boardSheets';
import { frameAt, motionAt, type Frame, type Plan } from '../../store/animatic';
import type { Box } from '../../types';

export const ROOM = '#0a0a0b';
const NOTE_INK = '#e9e4da';
const TURNING = 0.5;   // a Dissolve or a Fade takes half a second
const KEPT = 4;        // drawn Sheets held at once

/** How one Card looks on the Board, in the Board's own pixels (`w` is its width there). */
interface CardLook { bg: string; ink: string; family: string; size: number; weight: string; style: string; line: number; pad: number; edge: string; edgeW: number; radius: number; w: number; turn: number }
export interface Looks { paper: string; ink: string; dark: string | null; family: string; cards: Map<string, CardLook> }
export type Pictures = Map<string, HTMLImageElement>;

const clear = (c: string): boolean => !c || c === 'transparent' || /,\s*0\)$/.test(c);

/** The looks, read off the Board as it stands (a Board in another view has no Card faces to read: the theme's card tokens stand in). */
export function readLooks(frames: readonly Frame[], theme: string): Looks {
  const root = getComputedStyle(document.documentElement);
  const token = (name: string, fallback: string): string => root.getPropertyValue(name).trim() || fallback;
  const family = token('--font-prose', 'Georgia, serif');
  const on = (id: string, sel: string): HTMLElement | null => document.querySelector<HTMLElement>(`.board-box[data-box-id="${CSS.escape(id)}"] ${sel}`);
  const sheetFace = frames.map((f) => on(f.sheet.id, 'canvas.board-sheet-canvas')).find(Boolean) ?? null;
  const paper = sheetFace ? getComputedStyle(sheetFace).backgroundColor : '';
  const looks: Looks = { paper: clear(paper) ? token('--card-stock', '#fbf6ea') : paper, ink: inkColor(), dark: darkSheetInk(sheetFace ?? document.querySelector('.board-canvas')), family, cards: new Map() };
  for (const b of frames.flatMap((f) => f.over)) {
    const el = on(b.id, '.board-text');
    const css = el ? getComputedStyle(el) : null;
    const size = css ? parseFloat(css.fontSize) || 15 : 15;
    looks.cards.set(b.id, {
      bg: css && !clear(css.backgroundColor) ? css.backgroundColor : looks.paper,
      ink: css?.color || token('--ink-on-paper', '#1a1206'),
      family: css?.fontFamily || family,
      size, weight: css?.fontWeight || '400', style: css?.fontStyle || 'normal',
      line: css ? parseFloat(css.lineHeight) || size * 1.45 : size * 1.45,
      pad: css ? parseFloat(css.paddingLeft) || 8 : 8,
      edge: css && parseFloat(css.borderTopWidth) ? css.borderTopColor : '', edgeW: css ? parseFloat(css.borderTopWidth) || 0 : 0,
      radius: css ? parseFloat(css.borderTopLeftRadius) || 0 : 0,
      w: el?.offsetWidth || b.w * 1000,
      turn: theme === 'nomad' ? cardTurnOf(b) : 0,
    });
  }
  return looks;
}

/** Her pictures, from her device's own copy or the server's. One that will not load is left out. */
export async function loadPictures(frames: readonly Frame[], into: Pictures, each: () => void): Promise<void> {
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
  ctx.fillStyle = look.bg;
  ctx.fill();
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

/** One Sheet as it is on the Board, drawn `wide` pixels wide: its paper, her ink (an erase takes her ink away, never the paper), then what lies over it. */
export function drawFrame(frame: Frame, looks: Looks, pictures: Pictures, wide: number): HTMLCanvasElement {
  const px = SHEET_PX[frame.shape], k = wide / px.w;
  const make = (): HTMLCanvasElement => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(wide)); c.height = Math.max(1, Math.round(px.h * k)); return c; };
  const ink = make(), pen = ink.getContext('2d')!;
  pen.scale(k, k);
  setLetterLook(pen, { paper: looks.paper, family: looks.family });
  for (const s of frame.sheet.strokes ?? []) renderStroke(pen, s, px.w, looks.ink, undefined, looks.dark);
  const out = make(), ctx = out.getContext('2d')!;
  ctx.fillStyle = looks.paper;
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.drawImage(ink, 0, 0);
  const unit = out.width / frame.sheet.w;   // canvas pixels to one Board width
  for (const b of frame.over) {
    const look = looks.cards.get(b.id);
    if (look) card(ctx, b, look, pictures.get(b.id), (b.x - frame.sheet.x) * unit, (b.y - frame.sheet.y) * unit, b.w * unit, b.h * unit);
  }
  return out;
}

export interface Show { frames: readonly Frame[]; plan: Plan; looks: Looks; pictures: Pictures; notes: boolean; motion: boolean; /** the drawn Sheets of this one size of screen, made as they are first needed */ drawn: Map<string, HTMLCanvasElement>; spare: HTMLCanvasElement }

/** Where a frame stands on a stage of this size: room for her note below, and round it for the tenth a move takes. */
export function place(frame: Frame, W: number, H: number, notes: boolean): { x: number; y: number; w: number; h: number; foot: number } {
  const foot = Math.round(H * (notes ? 0.2 : 0.04)), px = SHEET_PX[frame.shape], aspect = px.w / px.h;
  const w = Math.min(W * 0.86, (H - foot) * 0.86 * aspect), h = w / aspect;
  return { x: (W - w) / 2, y: (H - foot - h) / 2, w, h, foot };
}

function note(ctx: CanvasRenderingContext2D, text: string, family: string, W: number, H: number, foot: number): void {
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
  let y = H - foot + Math.max(0, (foot - lines.length * tall) / 2) + tall / 2;
  for (const line of lines) { ctx.fillText(line, W / 2, y); y += tall; }
}

/** The whole stage with frame `i` at `p` of its time. */
function scene(ctx: CanvasRenderingContext2D, W: number, H: number, show: Show, i: number, p: number): void {
  const frame = show.frames[i]!;
  ctx.fillStyle = ROOM;
  ctx.fillRect(0, 0, W, H);
  const at = place(frame, W, H, show.notes);
  const key = `${frame.sheet.id} ${Math.round(at.w)}`;
  let art = show.drawn.get(key);
  if (!art) {
    art = drawFrame(frame, show.looks, show.pictures, at.w * 1.1);   // a tenth larger, so a Push In stays sharp
    show.drawn.set(key, art);
    for (const old of show.drawn.keys()) { if (show.drawn.size <= KEPT) break; show.drawn.delete(old); }   // a long Board never holds every Sheet at once
  }
  const move = motionAt(show.motion ? frame.move : null, p);
  const w = at.w * move.scale, h = at.h * move.scale;
  ctx.drawImage(art, at.x + (at.w - w) / 2 + move.dx * at.w, at.y + (at.h - h) / 2 + move.dy * at.h, w, h);
  if (show.notes && frame.note) note(ctx, frame.note, show.looks.family, W, H, at.foot);
}

/** The stage at `t` seconds: a Dissolve comes in across the one before, a Fade from black; with less motion asked for, everything cuts. */
export function paintAt(ctx: CanvasRenderingContext2D, W: number, H: number, show: Show, t: number): void {
  const { i, into, p } = frameAt(show.plan, t);
  const frame = show.frames[i];
  if (!frame) { ctx.fillStyle = ROOM; ctx.fillRect(0, 0, W, H); return; }
  const come = frame.comes && show.motion ? Math.min(1, into / TURNING) : 1;
  if (come < 1 && frame.comes === 'dissolve' && i > 0) {
    scene(ctx, W, H, show, i - 1, 1);
    show.spare.width = W; show.spare.height = H;
    scene(show.spare.getContext('2d')!, W, H, show, i, p);
    ctx.save(); ctx.globalAlpha = come; ctx.drawImage(show.spare, 0, 0); ctx.restore();
    return;
  }
  scene(ctx, W, H, show, i, p);
  if (come < 1) { ctx.save(); ctx.globalAlpha = 1 - come; ctx.fillStyle = ROOM; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}
