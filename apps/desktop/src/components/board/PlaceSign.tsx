// A PLACE'S SIGN AND ITS NAME (PRESETS-B; part F; the Wrizors' 10-draw-terrain and signs.py). Drawn inside the Card's own box, whose middle is the Card's x, y, so her press, drag and keys stay the Card's. It keeps
// its size on the screen whatever the zoom: 16 px words at 2560 and 12 at 1366, the sign in the same proportion; where its name stands is store/placeSigns.ts's plan. Nothing is saved.
import { signHalf, signScale, signShapes, type PlaceOnLand, type SignKind } from '../../store/placeSigns';
import ArborSign, { arborReach } from '../../studio/map/arbor/Sign';
import FluxSign, { fluxReach } from '../../studio/map/flux/Sign';
import LookSign, { lookClear, lookHand, lookLettering } from '../../studio/map/looks/Sign';

export default function PlaceSign({ place, zoom, look, view }: {
  place: PlaceOnLand;
  /** how far the canvas is zoomed */
  zoom: number;
  /** the map's look in force and its 2D or 3D: a look with its own hand draws its own sign (VISUAL-B: Arbor) */
  look?: string;
  view?: '3d';
}) {
  const { sign, dot, name } = place;
  // Arbor and Flux letter their names larger (at a 2560 screen 22 and 19), and their drawings are larger, so a name stands further out
  const arbor = look === 'arbor', flux = look === 'flux', lettering = arbor ? 22 : flux ? 19 : 16;
  // MAPS's three hands (Ink and Wash, Sea Chart, Hex): the recipe letters their names, and each says how much further a name stands to clear its drawing
  const hand = lookHand(look);
  const k = signScale() / (zoom || 1), font = (hand ? lookLettering(hand) : lettering) * k, kind = sign.kind === 'words' ? null : (sign.kind as SignKind);
  if (!kind) return <span className="wz-place-words" style={{ fontSize: font * 0.85 }}>{sign.name}</span>;
  const box = signHalf(kind);
  const out = (arbor || flux) && !dot && name ? Math.max(0, (arbor ? arborReach(kind, box) : fluxReach(kind)) - box) * k * (name.anchor === 'start' ? 1 : name.anchor === 'end' ? -1 : 0) : 0;
  const clear = hand && !dot && name ? lookClear(hand, kind, box, name) : { x: 0, y: 0 };
  return (<>
    {hand ? <LookSign hand={hand} kind={kind} name={sign.name} view={view} dot={dot} half={box} k={k} /> : arbor ? <ArborSign kind={kind} name={sign.name} view={view} dot={dot} half={box} k={k} /> : flux ? <FluxSign kind={kind} view={view} dot={dot} half={box} k={k} /> : <svg className="wz-place-sign" viewBox={`${-box} ${-box} ${box * 2} ${box * 2}`} width={box * 2 * k} height={box * 2 * k} aria-hidden="true">
      {dot ? <rect x={-3.2} y={-3.2} width={6.4} height={6.4} fill="currentColor" /> : signShapes(kind).map((s, i) => (s.what === 'square' ? <rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} fill="currentColor" />
        : s.what === 'frame' ? <rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} fill="none" stroke="currentColor" strokeWidth={s.line} strokeDasharray={s.dash} />
          : <path key={i} d={s.d} fill="none" stroke="currentColor" strokeWidth={s.line} />))}
    </svg>}
    {/* the plan's point is the name's baseline, from the sign's own middle (the Card's x, y) */}
    {name && <span className="wz-place-name" data-anchor={name.anchor} style={{ fontSize: font, left: `calc(50% + ${name.dx + out + clear.x * k}px)`, top: `calc(50% + ${name.dy - font * 0.96 + clear.y * k}px)` }}>{sign.name}</span>}
  </>);
}
