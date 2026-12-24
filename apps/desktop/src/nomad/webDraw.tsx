// NOMAD'S HAND IN THE WEB (NOMAD; links-web-index-brief-dec24.md, A7: "Nomad as a constellation by night and tracks between stones by day"; seen by Fable, Dec 24, 1:51 am). The frame is VISUAL-B's (studio/web/WebView.tsx): it
// says where every dot stands and draws the faces, the names and the presses. This draws what lies under them, from webHand.ts's paths. The colours are the frame's own names (--web-...), given Nomad's values in webDraw.css.
//   NIGHT  a Card is a star, larger with its ties, its kind told by its shape; thin lines stop short of the stars
//   DAY    a Card is a stone on the sand, a Place a small cairn; between two stones a track, left foot and right
// Lit from the upper left, as the land is (studio/map/looks/sand.ts).
import { useEffect } from 'react';
import { FACE_R, type WebDot, type WebHand } from '../studio/web/hands';
import { dotReach, FOOT, RING, starR, starShape, STEP, stoneR, stones, tiePaths, type TiePaths } from './webHand';
import './webDraw.css';

const KINDS = ['person', 'place', 'house', 'event', 'other'] as const;

function Star({ d, s }: { d: WebDot; s: number }) {
  if (d.face) return <circle className="wz-web-facering" cx={d.x} cy={d.y} r={FACE_R * s} />;
  const { path, ring } = starShape(d, s);
  return (
    <>
      <circle cx={d.x} cy={d.y} r={starR(d.ties) * 3.1 * s} fill={`url(#nomad-web-${d.kind})`} />
      <path className="nomad-web-star" d={path} />
      {ring > 0 && <circle className="nomad-web-ring" cx={d.x} cy={d.y} r={ring} />}
    </>
  );
}

function Stone({ d, s }: { d: WebDot; s: number }) {
  const r = (d.face ? FACE_R : stoneR(d.ties)) * s, shade = `translate(${Math.round(r * 1.6) / 10} ${Math.round(r * 2.2) / 10})`;
  if (d.face) return <><circle className="nomad-web-shade" cx={d.x} cy={d.y} r={r} transform={shade} /><circle className="wz-web-facering" cx={d.x} cy={d.y} r={r} /></>;
  const all = stones(d, s);   // the lowest first: each lies on the one before it. A House's small ones are one path
  const heap = d.kind === 'house' ? [all[0], all.slice(1).join('')] : all;
  return (
    <>
      <path className="nomad-web-shade" d={all.join('')} transform={shade} />
      {heap.map((p, i) => <g key={i}><path className="nomad-web-stone" d={p} /><path d={p} fill="url(#nomad-web-lit)" /></g>)}
    </>
  );
}

/** while the Web stands, the sky's own stars (and by day her walk's marks) are not drawn: among her Cards they would read as Cards. They come back when she leaves it */
function SkyRests() {
  useEffect(() => {
    const sky = document.getElementById('nomad-sky');
    if (!sky) return undefined;
    sky.style.visibility = 'hidden';
    return () => { sky.style.visibility = ''; };
  }, []);
  return null;
}

/** the ties of one brightness: by night a line, by day two feet, each with the light on its lower right */
function Ties({ d, night, s, tone }: { d: TiePaths; night: boolean; s: number; tone: string }) {
  if (night) return d.left ? <path className={`nomad-web-line${tone}`} d={d.left} /> : null;
  if (!d.left && !d.right) return null;
  const foot = { strokeWidth: 3.5 * s, strokeDasharray: `${FOOT * s} ${(STEP - FOOT) * s}` };
  return (
    <g className={`nomad-web-track${tone}`}>
      <g className="nomad-web-lip" transform={`translate(${1.1 * s} ${1.1 * s})`}><path d={d.left} style={foot} /><path d={d.right} style={foot} /></g>
      <path d={d.left} style={foot} /><path d={d.right} style={foot} />
    </g>
  );
}

const hand: WebHand = {
  reach: (d, night, s) => dotReach(d, night, s),
  draw: ({ dots, ties, names, open, lit, night, scale: s }) => {
    const at = new Map(dots.map((d) => [d.id, d])), hers = ties.filter(([a, b]) => !!open && (a === open || b === open)), rest = hers.length ? ties.filter((t) => !hers.includes(t)) : ties;
    return (
      <>
        <SkyRests />
        <defs>
          {night ? KINDS.map((k) => <radialGradient key={k} id={`nomad-web-${k}`} className={`wz-web-k-${k}`}><stop offset="0" className="nomad-web-glow" stopOpacity=".62" /><stop offset=".45" className="nomad-web-glow" stopOpacity=".2" /><stop offset="1" className="nomad-web-glow" stopOpacity="0" /></radialGradient>)
            : <linearGradient id="nomad-web-lit" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stopColor="#FFFDF3" stopOpacity=".62" /><stop offset=".45" stopColor="#FFFDF3" stopOpacity=".08" /><stop offset="1" stopColor="#3A2C12" stopOpacity=".34" /></linearGradient>}
        </defs>
        <Ties d={tiePaths(rest, at, names, night, open, s)} night={night} s={s} tone={open ? ' wz-web-quiet' : ''} />
        <Ties d={tiePaths(hers, at, names, night, open, s)} night={night} s={s} tone=" nomad-web-hers" />
        {dots.map((d) => (
          <g key={d.id} className={`wz-web-mark wz-web-k-${d.kind}${lit && !lit.has(d.id) ? ' wz-web-quiet' : ''}`}>
            {night ? <Star d={d} s={s} /> : <Stone d={d} s={s} />}
            {d.id === open && <circle className="wz-web-open" cx={d.x} cy={d.y} r={dotReach(d, night, s) + RING * s} />}
          </g>
        ))}
      </>
    );
  },
};
export default hand;
