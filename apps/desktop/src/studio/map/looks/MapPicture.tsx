// HER MAP'S PICTURE, OVER ITS LINES (MAPS; Fable, Dec 23, 7:47 pm: "While it works the Board shows Machina's lines in the theme's colours, then the picture fades in over a third of a second; with reduced motion it
// changes at once. A picture may be clear at its edges, so the layer paints no sheet under it"). The picture comes from the worker (door.ts). A change of the land shows the lines again until the new picture is
// ready; a change of look, view or size keeps the old picture until then. If it cannot be drawn, the lines stay. It takes no press and says nothing to a reader of the screen.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { printedOn } from './cardSheet';
import { painter, sizeFor, type Painter, type Picture } from './door';
import { turned } from './hexLines';
import type { Colours, Drawn, LookName } from './names';
import { plainLand } from './plain';
import './map-looks.css';

const FADE = 330;
const still = (): boolean => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

/** Nomad's five sand colours as the page has them now; null where they are not set (the worker then has its own) */
export function coloursFor(look: LookName): Colours | null {
  if (look !== 'sand') return null;
  const s = getComputedStyle(document.documentElement), out: Colours = {};
  for (const k of ['lo', 'mid', 'hi', 'top', 'sea']) {
    const m = /^#([0-9a-f]{6})$/i.exec(s.getPropertyValue(`--nomad-sand-${k}`).trim());
    if (!m) return null;
    out[k] = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)) as [number, number, number];
  }
  return out;
}

/** what lies on the lines: a finished picture, or (while she tries a look on) the plain land in its colours */
interface Laid { n: number; held: string; look: Drawn; view?: '3d'; ms: number; image?: ImageData; plain?: HTMLCanvasElement }

export default function MapPicture({ held, cover, look, view, night, w, h, width, onCover, plainFirst }: {
  held: string; look: Drawn; view?: '3d'; night: boolean;
  /** her woods and marshes, as the land keeps them; left out where it keeps none */
  cover?: string;
  /** she is trying this look on: its plain land stands at once, until the picture is drawn */
  plainFirst?: boolean;
  /** the size the map last rested at, and the size it is laid at now */
  w: number; h: number; width: number;
  /** the land whose picture now covers its lines ('' for none), and whether that picture is clear at its edges */
  onCover: (held: string, clear: boolean) => void;
}) {
  const paints = useRef<Painter>();
  const [laid, setLaid] = useState<Laid[]>([]);
  const count = useRef(0), shownLook = useRef<Drawn>();
  useEffect(() => () => { paints.current?.end(); paints.current = undefined; onCover('', false); }, []);
  const colours = coloursFor(look), colourKey = colours ? JSON.stringify(colours) : '';
  useEffect(() => {
    let live = true;
    const size = sizeFor(w, h, Math.min(2, window.devicePixelRatio || 1)), wish = { held, cover, look, view, night, colours, ...size };
    const by = (paints.current ??= painter());
    const lay = (entry: Omit<Laid, 'n' | 'held' | 'look' | 'view'>) => setLaid((was) => [...was.filter((p) => p.held === held).slice(-1), { ...entry, n: (count.current += 1), held, look, view }]);
    if (plainFirst && shownLook.current !== look && !by.peek(wish)) {
      const plain = plainLand(held, size.w, size.h, look, night);
      if (plain) lay({ plain, ms: 0 });
    }
    shownLook.current = look;
    by.paint(wish).then((picture) => {
      if (!live) return;
      if (!picture) { setLaid([]); onCover('', false); return; }   // it could not be drawn: the lines
      lay({ image: picture.image, ms: picture.ms });
    });
    return () => { live = false; };
  }, [held, cover, look, view, night, colourKey, w, h]);
  // another land's picture is never shown: her lines stand meanwhile
  return <>{laid.filter((p) => p.held === held).map((p) => (
    <Shown key={p.n} laid={p} at={w} night={night} width={width} onCover={onCover} onShown={() => setLaid((was) => was.filter((q) => q.n >= p.n))} />
  ))}</>;
}

function Shown({ laid, at, night, width, onCover, onShown }: { laid: Laid; at: number; night: boolean; width: number; onCover: (held: string, clear: boolean) => void; onShown: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = canvas.current!, source = laid.plain ?? laid.image!;
    c.width = source.width; c.height = source.height;
    if (laid.plain) c.getContext('2d')!.drawImage(laid.plain, 0, 0); else c.getContext('2d')!.putImageData(laid.image!, 0, 0);
    // Machina's model carries no print of its own: her map's edge, grid, letters and north go on it from the code that draws her lines
    if (!laid.plain && laid.look === 'machina') { const ctx = c.getContext('2d')!; ctx.setTransform(c.width / at, 0, 0, c.width / at, 0, 0); printedOn(ctx, at, at / 1.6, night); ctx.setTransform(1, 0, 0, 1, 0, 0); }
    // a picture clear at its edges would let the lines' sheet show round it: then the lines go as it comes, not after
    const clear = !laid.plain && laid.image!.data[3] < 255;
    if (laid.look === 'hex') turned();   // her rivers keep to the sides lying flat and to her own path standing up: they are painted again
    const done = () => { c.dataset.shown = 'true'; onCover(laid.held, clear); onShown(); };
    if (laid.plain || still() || !c.animate) { done(); return undefined; }
    if (clear) onCover(laid.held, clear);
    const fade = c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: FADE, easing: 'linear' });
    fade.onfinish = done;
    return () => { fade.onfinish = null; fade.cancel(); };
  }, []);
  return <canvas ref={canvas} data-map-look={laid.look} data-view={laid.view ?? '2d'} data-ms={laid.ms} data-plain={laid.plain ? '' : undefined} aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, width, height: width / 1.6, zIndex: 0, pointerEvents: 'none' }} />;
}
