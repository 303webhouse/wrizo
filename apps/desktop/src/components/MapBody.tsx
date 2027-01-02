import { useEffect, useRef, useState } from 'react';
import type { MapWish } from '../store/worldMap';

// HER MAP ON HER PAGE (TRUST; Fable, Dec 24; picture 05): MAPS's Page Ink picture, made from what the Section hands over (store/worldMap.ts) and from nothing else. Nothing of the drawing loads before a Map
// Section is on the screen. The last picture stays while the next is drawn, so her page never blinks. The text block is Letter less one inch a side.
const TEXT_W = 6.5, TEXT_H = 9;
export function MapBody({ wish, drawing }: { wish: MapWish; drawing: string }) {
  const { whole, ...rest } = wish, key = JSON.stringify([rest, whole?.boxes.map((b) => (b.land ? b.land.at : b)), whole?.strokes]);   // (her land by its own time: its plots are long)
  const [picture, setPicture] = useState<{ key: string; url: string; w: number; h: number; share: number } | null>(null);
  const shown = useRef<string | null>(null);
  useEffect(() => {
    let here = true;
    void import('../studio/map/looks/pageMap').then(async (m) => {
      const inches = m.pageMapInches(TEXT_W, TEXT_H, wish.turned, wish.ratio), made = await m.pageMap({ ...wish, inches });
      if (!here || !made) return;
      const url = URL.createObjectURL(made.png);
      if (shown.current) URL.revokeObjectURL(shown.current);
      shown.current = url;
      setPicture({ key, url, w: made.width, h: made.height, share: (wish.turned ? inches / (wish.ratio ?? 1.6) : inches) / TEXT_W });   // as wide on her page as it prints: a tall map is narrower than her words
    });
    return () => { here = false; };
  }, [key]);
  useEffect(() => () => { if (shown.current) URL.revokeObjectURL(shown.current); }, []);
  return (
    <div className="wz-map-page" data-map-page="" data-map-state={picture?.key === key ? 'drawn' : 'drawing'} data-map-places={wish.places.map((p) => p.name).join('|')} data-map-labels={wish.labels.map((l) => l.text).join('|')}>
      {picture ? <img src={picture.url} width={picture.w} height={picture.h} alt={wish.title} style={picture.share < 0.995 ? { width: `${(picture.share * 100).toFixed(1)}%`, marginInline: 'auto' } : undefined} /> : <div className="wz-built-none">{drawing}</div>}
    </div>
  );
}
