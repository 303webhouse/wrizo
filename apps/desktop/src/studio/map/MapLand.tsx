// THE LAND UNDER HER INK ON A MAP BOARD (TUTOR-B; Fable, Dec 23, 5:51 pm). The kept land, painted once and laid at the head of the Board's sheet, as wide as the sheet and under every Card and stroke. It takes no
// press and says nothing to a reader of the screen: what is on it is hers. The Board loads this only when it keeps a land.
// HER LOOK (MAPS; Fable, Dec 23, 7:47 pm): where the map's look is not Machina's own, these lines stand while the worker draws the look's picture, which then fades in over them (looks/MapPicture.tsx).
import { Suspense, lazy, memo, useEffect, useMemo, useRef, useState } from 'react';
import { read, type Land } from '../land/land';
import { drawLand } from './draw';
import { darkSheetInk } from '../../store/ink';
import { useTheme } from '../../store/theme';
import { lookInForce, pictured } from './looks/names';
import { paint, pictureOf } from './paint';
import { inArborsBrown } from './looks/first';
import { busied } from './worlds/busy';
import { sceneKind } from '../../store/sceneKind';

const MapPicture = lazy(() => import('./looks/MapPicture'));   // loaded only where a map has a look of its own
const ArborFrame = lazy(() => import('./arbor/Frame').then((m) => ({ default: memo(m.ArborFrame) })));   // Arbor's border, rose and title, only on her map

export default function MapLand({ held, width, view: asked, look, trying, title, keep, cover: growth, live }: {
  /** the land under her brush, handed over as it is while she draws: nothing is packed or kept by for it (Fable, Dec 23, 11:19 pm) */
  live?: Land | null; held: string; width: number; view?: '3d'; look?: string; /** `look` is one she is trying on */ trying?: boolean; /** her woods and marshes, where the land keeps them */ cover?: string;
  /** the Board's own name, and her Cards on it, both ways a share of the sheet's width: Arbor's title frame says the one and stands clear of the others */
  title?: string; keep?: readonly { x: number; y: number; w: number; h: number }[] }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  // dark where the sheet's ink is light: read from the sheet itself, again whenever the sheet is drawn again (a change of theme)
  const [night, setNight] = useState<boolean | null>(null);
  useEffect(() => { const sheet = canvas.current?.parentElement; if (sheet) setNight(!!darkSheetInk(sheet)); });
  // a room turned from day to night draws nothing again by itself: watched, so that the lines and the picture follow it
  const [, turned] = useState(0);
  useEffect(() => {
    const watch = new MutationObserver(() => turned((n) => n + 1));
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-room', 'data-nomad-room'] });
    return () => watch.disconnect();
  }, []);
  const name = lookInForce(look, useTheme());
  const view = sceneKind(held) ? undefined : asked;   // a star chart or a town is flat, whatever view the Board's record keeps (MAPS)
  const land = useMemo(() => (name === 'arbor' ? busied(read(held)) : null), [name, held]);   // a star chart or a town says where its drawing is, for the rose and the title (MAPS)
  // her Cards as they lay when her hand last rested (Fable, Dec 23, 10:40 pm): finding the title's place reads the whole land, so nothing is worked out, and the title doesn't hop, while she drags one
  const lying = name === 'arbor' && keep ? keep.map((b) => [b.x, b.y, b.w, b.h].map((v) => v.toFixed(4)).join(',')).join('|') : '';
  const [rested, setRested] = useState(lying);
  useEffect(() => {
    if (lying === rested) return undefined;
    const wait = window.setTimeout(() => setRested(lying), 400);
    return () => window.clearTimeout(wait);
  }, [lying, rested]);
  const clearOf = useMemo(() => (rested ? rested.split('|').map((b) => { const [x, y, w, h] = b.split(',').map((v) => Number(v) * width); return { x0: x, y0: y, x1: x + w, y1: y + h }; }) : undefined), [rested, width]);
  const [cover, setCover] = useState({ held: '', clear: false });   // the land whose picture now covers these lines
  const laid = pictured(name, view);   // Machina's lines are her map lying flat; standing, it is a picture like the others (MAPS, Dec 24)
  const covered = !live && laid && cover.held === held;
  // while the sheet is being resized the picture is stretched, and painted again once the size has rested
  const [at, setAt] = useState(width);
  useEffect(() => { if (width === at) return; const t = window.setTimeout(() => setAt(width), 200); return () => window.clearTimeout(t); }, [width, at]);
  const painted = useRef(0);
  useEffect(() => {
    const c = canvas.current, w = Math.round(at), h = Math.round(at / 1.6);
    if (!c || w <= 0 || night === null) return;
    const arbor = name === 'arbor';   // Arbor's lines are its brown on its parchment, by day and by night (looks/first.ts)
    const sharp = Math.min(2, window.devicePixelRatio || 1), how = { ...(view ? { view } : {}), night: arbor ? false : night, ...(growth === undefined ? {} : { cover: growth }) };
    if (live || arbor) {
      // drawn straight onto the sheet: under the brush, in lines; a look of her own comes back when she lifts
      const land = live ?? read(held);
      if (!land) return;
      c.width = Math.round(w * sharp); c.height = Math.round(h * sharp);
      const ctx = c.getContext('2d')!;
      ctx.scale(sharp, sharp);
      const lines = drawLand(land, w, h, how);
      paint(ctx, arbor ? inArborsBrown(lines) : lines);
    } else {
      const land = read(held);
      if (!land) return;
      const picture = pictureOf(land, w, h, how, sharp);
      c.width = picture.width; c.height = picture.height;
      c.getContext('2d')!.drawImage(picture, 0, 0);
    }
    c.dataset.painted = String((painted.current += 1));
  }, [held, live, at, view, night, growth, name]);
  return (
    <>
      <canvas ref={canvas} data-map-land={night === null ? undefined : night ? 'night' : 'day'} data-first={name === 'arbor' ? 'arbor' : undefined} aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, width, height: width / 1.6, zIndex: 0, pointerEvents: 'none', opacity: covered ? 0 : 1, transition: covered && cover.clear ? 'opacity 330ms linear' : 'none' }} />
      {!live && laid && night !== null && Math.round(at) > 0 ? (
        <Suspense fallback={null}><MapPicture held={held} cover={growth} look={name} view={view} night={night} w={Math.round(at)} h={Math.round(at / 1.6)} width={width} plainFirst={trying} onCover={(of, clear) => setCover({ held: of, clear })} /></Suspense>
      ) : null}
      {!live && name === 'arbor' && night !== null && land ? (
        // it comes with the picture: over the lines that stand while that is drawn, there would be two borders, two norths and her map's letters under the title (Fable, Dec 23, 11:25 pm)
        <div data-map-frame="" style={{ opacity: covered ? 1 : 0, transition: covered ? 'opacity 330ms linear' : 'none' }}><Suspense fallback={null}><ArborFrame land={land} width={width} height={width / 1.6} name={title} view={view} keep={clearOf} /></Suspense></div>
      ) : null}
    </>
  );
}
