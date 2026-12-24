// A PLACE'S SIGN AND ITS NAME (PRESETS-B; part F; the Wrizors' 10-draw-terrain and signs.py). Drawn inside the Card's own box, whose middle is the Card's x, y, so her press, drag and keys stay the Card's. It keeps
// its size on the screen whatever the zoom: 16 px words at 2560 and 12 at 1366, the sign in the same proportion. Nothing is saved. Loaded only on a Board that keeps a land.
import { signHalf, signScale, signShapes, type PlaceSignOf, type SignKind } from '../../store/placeSigns';
import { labelSide } from './placeLabel';

export default function PlaceSign({ sign, held, x, y, width, zoom }: {
  sign: PlaceSignOf; held: string; x: number; y: number;
  /** the sheet's width in the canvas's own pixels */
  width: number;
  /** how far the canvas is zoomed */
  zoom: number;
}) {
  const k = signScale() / (zoom || 1), font = 16 * k, kind = sign.kind === 'words' ? null : (sign.kind as SignKind), half = kind ? signHalf(kind) * k : 0;
  if (!kind) return <span className="wz-place-words" style={{ fontSize: font * 0.85 }}>{sign.name}</span>;
  // the face is fixed-width, so its letters' room is known without measuring anything
  const side = sign.name && width > 0 ? labelSide(held, x, y, (sign.name.length * font * 0.6) / width, (font * 1.25) / width, (half + 4 * k) / width) : 'right';
  const box = signHalf(kind);
  return (<>
    <svg className="wz-place-sign" viewBox={`${-box} ${-box} ${box * 2} ${box * 2}`} width={half * 2} height={half * 2} aria-hidden="true">
      {signShapes(kind).map((s, i) => (s.what === 'square' ? <rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} fill="currentColor" />
        : s.what === 'frame' ? <rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} fill="none" stroke="currentColor" strokeWidth={s.line} strokeDasharray={s.dash} />
          : <path key={i} d={s.d} fill="none" stroke="currentColor" strokeWidth={s.line} />))}
    </svg>
    {sign.name && <span className="wz-place-name" data-side={side} style={{ fontSize: font, ['--gap' as string]: `${4 * k}px` }}>{sign.name}</span>}
  </>);
}
