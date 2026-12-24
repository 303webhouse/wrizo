import { useEffect, useRef, useState } from 'react';
import type { MapWish } from '../store/worldMap';

// HER MAP ON HER PAGE (TRUST; Fable, Dec 24; picture 05): MAPS's Page Ink picture, made from what the Section hands over (store/worldMap.ts) and from nothing else. Nothing of the drawing loads before a Map
// Section is on the screen. The last picture stays while the next is drawn, so her page never blinks. The text block is Letter less one inch a side.
const TEXT_W = 6.5, TEXT_H = 9;
export function MapBody({ wish, drawing }: { wish: MapWish; drawing: string }) {
  const key = JSON.stringify(wish);
  const [picture, setPicture] = useState<{ key: string; url: string; w: number; h: number } | null>(null);
  const shown = useRef<string | null>(null);
  useEffect(() => {
    let here = true;
    void import('../studio/map/looks/pageMap').then(async (m) => {
      const made = await m.pageMap({ ...wish, inches: m.pageMapInches(TEXT_W, TEXT_H, wish.turned) });
      if (!here || !made) return;
      const url = URL.createObjectURL(made.png);
      if (shown.current) URL.revokeObjectURL(shown.current);
      shown.current = url;
      setPicture({ key, url, w: made.width, h: made.height });
    });
    return () => { here = false; };
  }, [key]);
  useEffect(() => () => { if (shown.current) URL.revokeObjectURL(shown.current); }, []);
  return (
    <div className="wz-map-page" data-map-page="" data-map-state={picture?.key === key ? 'drawn' : 'drawing'} data-map-places={wish.places.map((p) => p.name).join('|')} data-map-labels={wish.labels.map((l) => l.text).join('|')}>
      {picture ? <img src={picture.url} width={picture.w} height={picture.h} alt={wish.title} /> : <div className="wz-built-none">{drawing}</div>}
    </div>
  );
}
