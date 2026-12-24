// A BRUSH'S PICTURE, AS HER MAP WILL DRAW IT (TUTOR-B; terrain-build-brief-dec23.md, part D: "Each is shown as her map will draw it, in the look she is in"). One small made-up land has each brush's work in its own
// place; it is drawn once, at the map's own width and in the look in force, and each picture is cut out of it, so a tree in the picture is the size of a tree on her map. A look that draws in the worker shows Machina's
// lines until its picture arrives. Clear has no land to show: a rubber is drawn for it.
import { useEffect, useRef, useState } from 'react';
import { hold, W, H, SEA, type Land } from '../land/land';
import { lower, raise, water } from '../land/hand';
import { holdCover, paint as sow, MARSH, NO_STREAM, WOODS, type Cover } from '../land/cover';
import { pictureOf } from './paint';
import { paintMapLine, type MapLine } from '../../store/mapLines';
import { signShapes } from '../../store/placeSigns';
import { painter, sizeFor, type Picture } from './looks/door';
import { coloursFor } from './looks/MapPicture';
import { LOOK_COLOURS, lookInForce, type LookName } from './looks/names';
import { useTheme } from '../../store/theme';

export type Brush = 'land' | 'water' | 'raise' | 'lower' | 'woods' | 'marsh' | 'river' | 'road' | 'border' | 'place' | 'clear';

/** where each brush's picture is cut from, in map units (1600 across, 1000 down) */
const AT: Record<Exclude<Brush, 'clear'>, [number, number]> = { land: [230, 230], water: [600, 230], raise: [1000, 240], lower: [1400, 240], woods: [260, 660], marsh: [660, 660], river: [1040, 660], road: [1400, 660], border: [240, 885], place: [660, 885] };   // the last row stands clear of the woods and the marsh above it
/** her line across a line's picture, about its own middle, in map units */
const ACROSS: Record<MapLine, readonly (readonly [number, number])[]> = {
  river: [[-30, -70], [-12, -40], [-22, -12], [4, 8], [14, 40], [40, 56], [70, 62]],
  road: [[-80, 26], [-44, 20], [-12, 22], [8, 4], [40, -4], [80, -28]],
  border: [[-24, -70], [-10, -38], [6, -16], [8, 14], [24, 40], [34, 70]],
};

let made: { land: Land; held: string; cover: string } | null = null;
function sampler(): { land: Land; held: string; cover: string } {
  if (made) return made;
  let land: Land = { shape: 'drawn', side: 'west', z: new Uint8Array(W * H).fill(SEA + 8) };
  land = water(land, [[90, 100]], 185);
  land = water(land, [[586, 222], [616, 238]], 30);
  land = raise(land, [[965, 240], [1035, 240]], 130, 100);
  land = raise(land, [[985, 240], [1015, 240]], 70, 90);
  land = raise(land, [[1400, 240]], 190, 120);
  land = lower(land, [[1372, 130], [1428, 350]], 62, 80);
  // no streams in these pictures: they show what her own brushes do
  let cover: Cover = new Uint8Array(W * H).fill(NO_STREAM);
  cover = sow(cover, land, [AT.woods, [AT.woods[0] + 1, AT.woods[1]]], 150, WOODS);
  cover = sow(cover, land, [AT.marsh, [AT.marsh[0] + 1, AT.marsh[1]]], 150, MARSH);
  made = { land, held: hold(land), cover: holdCover(cover) };
  return made;
}

const shelf = new Map<string, Picture>();
const painting = new Map<string, Promise<Picture | null>>();
/** the look's picture of the little land: asked for once, however many brushes wait for it */
function asked(look: Exclude<LookName, 'machina'>, night: boolean, w: number, h: number): Promise<Picture | null> {
  const colours = coloursFor(look), key = `${look} ${night} ${w}x${h} ${JSON.stringify(colours)}`;
  let p = painting.get(key);
  if (!p) {
    const by = painter(undefined, shelf, 4), size = sizeFor(w, h, Math.min(2, window.devicePixelRatio || 1));
    const { held, cover } = sampler();
    p = by.paint({ held, cover, look, night, colours, ...size }).then((picture) => { by.end(); if (!picture) painting.delete(key); return picture; });
    painting.set(key, p);
  }
  return p;
}

export default function BrushPicture({ brush, wide, tall, sheet, look, night }: { brush: Brush; wide: number; tall: number; /** the map's width on the screen */ sheet: number; look?: string; night: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const name = lookInForce(look, useTheme());
  const w = Math.max(600, Math.round(sheet)), h = Math.round(w / 1.6);
  const [drawn, setDrawn] = useState<{ of: string; image: ImageData } | null>(null);
  const of = `${name} ${night} ${w}`;
  useEffect(() => {
    if (brush === 'clear' || name === 'machina') return undefined;
    let live = true;
    void asked(name, night, w, h).then((picture) => { if (live && picture) setDrawn({ of, image: picture.image }); });
    return () => { live = false; };
  }, [brush, of]);
  useEffect(() => {
    const c = canvas.current;
    if (!c || brush === 'clear') return;
    const sharp = Math.min(2, window.devicePixelRatio || 1);
    let from: HTMLCanvasElement;
    if (drawn && drawn.of === of) {
      from = document.createElement('canvas'); from.width = drawn.image.width; from.height = drawn.image.height;
      from.getContext('2d')!.putImageData(drawn.image, 0, 0);
    } else {
      const s = sampler();
      from = pictureOf(s.land, w, h, { night, cover: s.cover }, sharp);
    }
    const k = from.width / w, [x, y] = AT[brush];
    c.width = Math.round(wide * sharp); c.height = Math.round(tall * sharp);
    const ctx = c.getContext('2d')!;
    ctx.drawImage(from, ((x / 1600) * w - wide / 2) * k, ((y / 1600) * w - tall / 2) * k, wide * k, tall * k, 0, 0, c.width, c.height);
    // her lines and a place lie over the map, as they do on the Board
    // a look with its own paper keeps it by day and by night, and her ink goes on it in that look's colour (the walk, Dec 24: by day Flux's navy took the day's dark ink, and Road, Border and Place showed nothing)
    const ink = LOOK_COLOURS[name]?.ink ?? (night ? '#AEB8C0' : '#1B1E21');
    ctx.save(); ctx.scale(sharp, sharp); ctx.translate(wide / 2, tall / 2);
    if (brush === 'river' || brush === 'road' || brush === 'border') paintMapLine(ctx, brush, ACROSS[brush].map(([dx, dy]) => ({ x: (dx * w) / 1600, y: (dy * w) / 1600 })), w, ink, night, name);
    if (brush === 'place') {
      ctx.fillStyle = ink;
      for (const q of signShapes('village')) if (q.what === 'square') ctx.fillRect(q.x!, q.y!, q.w!, q.h!);
    }
    ctx.restore();
    c.dataset.of = drawn && drawn.of === of ? name : name === 'machina' ? 'machina' : 'plain';
  }, [brush, wide, tall, of, drawn]);
  if (brush === 'clear') {
    return (
      <span aria-hidden="true" style={{ display: 'flex', width: wide, height: tall, alignItems: 'center', justifyContent: 'center', color: 'var(--text-hi)' }}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round"><path d="M9 19 3.5 13.5 13 4l7 7-8 8H9Z" /><path d="m8 9 7 7" /><path d="M12 19h8" /></svg>
      </span>
    );
  }
  return (
    <span aria-hidden="true" style={{ position: 'relative', display: 'block', width: wide, height: tall }}>
      <canvas ref={canvas} data-draw-picture={brush} style={{ display: 'block', width: wide, height: tall }} />
      {(brush === 'raise' || brush === 'lower') && <span style={{ position: 'absolute', right: 0, bottom: 0, padding: '1px 5px', background: 'var(--chrome-surface)', color: 'var(--text-hi)', fontSize: 14, lineHeight: 1.2 }}>{brush === 'raise' ? '↑' : '↓'}</span>}
    </span>
  );
}
