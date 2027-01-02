// A PLACE'S FOOT IS ITS OWN MAP (VISUAL-B; house-place-brief-dec24.md): the Map painter that is there (studio/map/MapLand), with a window onto it, never a second one. This place stands in the middle with the orange
// line under its name; a press on another turns the screen to it; the mark at the corner opens the Map. A Place on no Map has no foot.
// (Fable, Jan 1, 2027: where this machine can draw the new map, the window is onto that one: studio/atlas/PlaceWindow.tsx. What stands below it is for a machine that cannot, and for a star chart or a town.)
import { lazy, Suspense, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { liveBoxes } from '../../store/boxTombstones';
import { boardName } from '../../store/entryText';
import { landReach, landRecord } from '../../store/boardLand';
import { placeSign, planPlaces, signBox } from '../../store/placeSigns';
import { lookInForce, trueLook } from '../../studio/map/looks/names';
import { atlasLook, atlasOn } from '../../studio/atlas/gate';
import { darkSheetInk } from '../../store/ink';
import { sceneKind } from '../../store/sceneKind';
import { useTheme } from '../../store/theme';
import type { Box, Stroke } from '../../types';

const MapLand = lazy(() => import('../../studio/map/MapLand'));
const PlaceSign = lazy(() => import('../../components/board/PlaceSign'));
const PlaceWindow = lazy(() => import('../../studio/atlas/PlaceWindow'));

export default function LandFoot({ boxes: raw, strokes, title, cardId, openLabel, onTurn, onOpenMap }: {
  boxes: Box[]; strokes: Stroke[]; title: string; cardId: string; openLabel: string; onTurn: (card: string) => void; onOpenMap: () => void;
}) {
  const theme = useTheme();
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const boxes = useMemo(() => liveBoxes(raw), [raw]), land = landRecord(boxes.find((b) => b.kind === 'board-meta')?.land);
  if (!land?.held) return null;
  const openMap = (
    <button type="button" className="wz-who-tool wz-who-openmap" data-who-openmap="" aria-label={openLabel} title={openLabel} onClick={onOpenMap}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z" /><path d="M9 4v13.5M15 6.5V20" /></svg>
    </button>
  );
  const me = boxes.find((b) => b.id === cardId), atlas = atlasOn() && !sceneKind(land.held) ? atlasLook(trueLook(land.look, theme)) : null;
  if (atlas) {
    const r = landReach(land); if (!me || me.x < r.x0 || me.x > r.x1 || me.y < r.y0 || me.y > r.y1) return null;   // it lies beside her map: it has no foot to stand on
    const places = boxes.flatMap((b) => { const sign = placeSign(boxes, b); return sign && sign.kind !== 'words' ? [{ id: b.id, name: sign.name }] : []; });
    return (
      <div className="wz-who-land" ref={ref} data-who-land="" data-new="">
        <div className="wz-who-landsheet board-canvas"><Suspense fallback={null}><PlaceWindow cards={boxes} strokes={strokes} look={atlas} night={!!darkSheetInk(ref.current)} card={cardId} name={boardName(title, '')} onTurn={onTurn} /></Suspense></div>
        {/* the map takes a press where it is pressed; these are the same doors for the keyboard and for a voice that reads */}
        {places.map(({ id, name }) => <button key={id} type="button" className="wz-sr-only" data-who-place={id} aria-current={id === cardId ? 'true' : undefined} onClick={() => { if (id !== cardId) onTurn(id); }}>{name}</button>)}
        {openMap}
      </div>
    );
  }
  // the sheet is 1.6 wide for 1 high; the window shows its whole width, moved so this place is in the middle and never off its edge
  const width = size.w, tall = width / 1.6;
  if (me && (me.x < 0 || me.x > 1 || me.y < 0 || me.y > 1 / 1.6)) return null;   // it stands on land she added at a side, and this draws the first plot alone
  const top = me ? Math.min(0, Math.max(size.h - tall, size.h / 2 - me.y * width)) : 0;
  const look = lookInForce(land.look, theme), signs = width ? planPlaces(boxes, width, 1, look) : new Map();
  return (
    <div className="wz-who-land" ref={ref} data-who-land="">
      {width > 0 && (
        <div className="wz-who-landsheet board-canvas" style={{ width, height: tall, top }}>
          <Suspense fallback={null}><MapLand held={land.held} cover={(land as { cover?: string }).cover} width={width} view={land.view} look={land.look} title={boardName(title, '')} /></Suspense>
          {boxes.map((box) => {
            const place = signs.get(box.id);
            if (!place) return null;
            return (
              <button key={box.id} type="button" className="board-box wz-place" data-who-place={box.id} data-sign={place.sign.kind} data-me={box.id === cardId ? '' : undefined} aria-current={box.id === cardId ? 'true' : undefined}
                aria-label={place.sign.name} onClick={() => { if (box.id !== cardId && place.sign.kind !== 'words') onTurn(box.id); }} style={{ position: 'absolute', ...signBox(place.sign, box, width, 1) }}>
                <Suspense fallback={null}><PlaceSign place={place} zoom={1} look={look} view={land.view} /></Suspense>
              </button>
            );
          })}
        </div>
      )}
      {openMap}
    </div>
  );
}
