// THE LAND UNDER HER INK ON A MAP BOARD (TUTOR-B; Fable, Dec 23, 5:51 pm). The kept land, painted once and laid at the head of the Board's sheet, as wide as the sheet and under every Card and stroke. It takes no
// press and says nothing to a reader of the screen: what is on it is hers. The Board loads this only when it keeps a land.
import { useEffect, useRef, useState } from 'react';
import { read } from '../land/land';
import { darkSheetInk } from '../../store/ink';
import { pictureOf } from './paint';

export default function MapLand({ held, width, view }: { held: string; width: number; view?: '3d' }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  // dark where the sheet's ink is light: read from the sheet itself, again whenever the sheet is drawn again (a change of theme)
  const [night, setNight] = useState<boolean | null>(null);
  useEffect(() => { const sheet = canvas.current?.parentElement; if (sheet) setNight(!!darkSheetInk(sheet)); });
  // while the sheet is being resized the picture is stretched, and painted again once the size has rested
  const [at, setAt] = useState(width);
  useEffect(() => { if (width === at) return; const t = window.setTimeout(() => setAt(width), 200); return () => window.clearTimeout(t); }, [width, at]);
  const painted = useRef(0);
  useEffect(() => {
    const c = canvas.current, land = read(held), w = Math.round(at), h = Math.round(at / 1.6);
    if (!c || !land || w <= 0 || night === null) return;
    const sharp = Math.min(2, window.devicePixelRatio || 1), picture = pictureOf(land, w, h, { ...(view ? { view } : {}), night }, sharp);
    c.width = picture.width; c.height = picture.height;
    c.getContext('2d')!.drawImage(picture, 0, 0);
    c.dataset.painted = String((painted.current += 1));
  }, [held, at, view, night]);
  return <canvas ref={canvas} data-map-land={night === null ? undefined : night ? 'night' : 'day'} aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, width, height: width / 1.6, zIndex: 0, pointerEvents: 'none' }} />;
}
