// HER MAP'S PICTURE, OVER ITS LINES (MAPS; Fable, Dec 23, 7:47 pm: "While it works the Board shows Machina's lines in the theme's colours, then the picture fades in over a third of a second; with reduced motion it
// changes at once. A picture may be clear at its edges, so the layer paints no sheet under it"). The picture comes from the worker (door.ts). A change of the land shows the lines again until the new picture is
// ready; a change of look, view or size keeps the old picture until then. If it cannot be drawn, the lines stay. It takes no press and says nothing to a reader of the screen.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { painter, sizeFor, type Painter, type Picture } from './door';
import type { Colours, Drawn } from './names';

const FADE = 330;
const still = (): boolean => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

/** Nomad's five sand colours as the page has them now; null where they are not set (the worker then has its own) */
function coloursFor(look: Drawn): Colours | null {
  if (look !== 'sand') return null;
  const s = getComputedStyle(document.documentElement), out: Colours = {};
  for (const k of ['lo', 'mid', 'hi', 'top', 'sea']) {
    const m = /^#([0-9a-f]{6})$/i.exec(s.getPropertyValue(`--nomad-sand-${k}`).trim());
    if (!m) return null;
    out[k] = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)) as [number, number, number];
  }
  return out;
}

interface Laid extends Picture { n: number; held: string; look: Drawn; view?: '3d' }

export default function MapPicture({ held, look, view, night, w, h, width, onCover }: {
  held: string; look: Drawn; view?: '3d'; night: boolean;
  /** the size the map last rested at, and the size it is laid at now */
  w: number; h: number; width: number;
  /** the land whose picture now covers its lines ('' for none), and whether that picture is clear at its edges */
  onCover: (held: string, clear: boolean) => void;
}) {
  const paints = useRef<Painter>();
  const [laid, setLaid] = useState<Laid[]>([]);
  const count = useRef(0);
  useEffect(() => () => { paints.current?.end(); paints.current = undefined; onCover('', false); }, []);
  const colours = coloursFor(look), colourKey = colours ? JSON.stringify(colours) : '';
  useEffect(() => {
    let live = true;
    const size = sizeFor(w, h, Math.min(2, window.devicePixelRatio || 1));
    (paints.current ??= painter()).paint({ held, look, view, night, colours, ...size }).then((picture) => {
      if (!live) return;
      if (!picture) { setLaid([]); onCover('', false); return; }   // it could not be drawn: the lines
      setLaid((was) => [...was.filter((p) => p.held === held).slice(-1), { ...picture, n: (count.current += 1), held, look, view }]);
    });
    return () => { live = false; };
  }, [held, look, view, night, colourKey, w, h]);
  // another land's picture is never shown: her lines stand meanwhile
  return <>{laid.filter((p) => p.held === held).map((p) => (
    <Shown key={p.n} laid={p} width={width} onCover={onCover} onShown={() => setLaid((was) => was.filter((q) => q.n >= p.n))} />
  ))}</>;
}

function Shown({ laid, width, onCover, onShown }: { laid: Laid; width: number; onCover: (held: string, clear: boolean) => void; onShown: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = canvas.current!;
    c.width = laid.image.width; c.height = laid.image.height;
    c.getContext('2d')!.putImageData(laid.image, 0, 0);
    // a picture clear at its edges would let the lines' sheet show round it: then the lines go as it comes, not after
    const clear = laid.image.data[3] < 255;
    const done = () => { c.dataset.shown = 'true'; onCover(laid.held, clear); onShown(); };
    if (still() || !c.animate) { done(); return undefined; }
    if (clear) onCover(laid.held, clear);
    const fade = c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: FADE, easing: 'linear' });
    fade.onfinish = done;
    return () => { fade.onfinish = null; fade.cancel(); };
  }, []);
  return <canvas ref={canvas} data-map-look={laid.look} data-view={laid.view ?? '2d'} data-ms={laid.ms} aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, width, height: width / 1.6, zIndex: 0, pointerEvents: 'none' }} />;
}
