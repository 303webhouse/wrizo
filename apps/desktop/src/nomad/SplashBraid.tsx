import { useEffect } from 'react';
import type { CSSProperties } from 'react';
import '../styles/nomad-splash.css';
import { glyphByName } from './glyphs';
import { NomadMark } from './NomadMark';

// NOMAD'S SPLASH, "Braid" v3 (S5; Nick approved it Oct 22; the picture is nomad-splash-b-v3.py, its camera, channels and timing kept): dry channels in the sand that split and rejoin toward the horizon, a brass
// route changing channels at each stage, no stage words, the five stage glyphs lighting as the route reaches each, FINAL DRAFT popping, about 3.4 s. Fetched only by a gated device wearing Nomad
// (components/SplashMark NomadSplash). All of its motion is the stylesheet's, one pass each: no frame loop, one timer. No colour here: styles/nomad-splash.css gives it day or night.
const CX = 683;
const HZ = 300;
const F = 600;
const CH = 2.9;
// the window cut from the 1366 x 900 picture, at the splash box's own 5 : 4
const CROP_X = 233;
const CROP_Y = 130;
const CROP_W = 900;
const CROP_H = 720;
const FLOOR_MS = 3400;
const T0 = 0.55;
const T1 = 2.55;
const STEPS = 60;   // each channel is drawn in sixty steps; every loop below is counted by it or by a fixed table

/** One channel on the ground: from (ax, az) to (bx, bz) (across, depth), its bow, the two phases of its meander (the picture file's own draws), and how much of it there is (a dead end stops short). */
type Row = [ax: number, az: number, bx: number, bz: number, bow: number, ph: number, ph2: number, cut: number];
const LIT: Row[] = [
  [-1.7, 3.6, 1.7, 5.6, -1.1, 5.303, 4.76, 1],
  [1.7, 5.6, -1.9, 8.6, 0.9, 0.9148, 2.8569, 1],
  [-1.9, 8.6, 2.1, 14, -1.3, 0.2864, 1.2776, 1],
  [2.1, 14, 0.9, 38, 1.6, 3.7535, 2.1648, 1],
];
const DRY: Row[] = [
  [-1.7, 3.6, 1.7, 5.6, -1.1, 5.303, 4.76, 1],
  [-1.7, 3.6, 1.7, 5.6, 0.5577, 0.8438, 5.3219, 1],
  [-1.7, 3.6, 1.7, 5.6, -1.9, 6.0039, 5.9524, 1],
  [-1.7, 3.6, 1.7, 5.6, -0.8999, 1.4944, 3.4178, 1],
  [1.7, 5.6, -1.9, 8.6, 0.9, 0.9148, 2.8569, 1],
  [1.7, 5.6, -1.9, 8.6, -1.1072, 3.6496, 1.2231, 1],
  [1.7, 5.6, -1.9, 8.6, 0.9459, 0.9305, 3.8683, 1],
  [1.7, 5.6, -1.9, 8.6, 0.7068, 6.1484, 2.8656, 1],
  [-1.9, 8.6, 2.1, 14, -1.3, 0.2864, 1.2776, 1],
  [-1.9, 8.6, 2.1, 14, 1.5687, 0.4214, 2.0448, 1],
  [-1.9, 8.6, 2.1, 14, -1.6522, 4.7972, 4.0492, 1],
  [-1.9, 8.6, 2.1, 14, -0.3123, 0.57, 5.2884, 1],
  [2.1, 14, 0.9, 38, 1.6, 3.7535, 2.1648, 1],
  [2.1, 14, 0.9, 38, -1.8808, 2.5041, 5.0204, 1],
  [2.1, 14, 0.9, 38, -1.1254, 6.0615, 3.385, 1],
  [2.1, 14, 0.9, 38, 0.0214, 0.1988, 6.0841, 1],
  // channels that pass a stage by
  [-1.7, 3.6, -1.9, 8.6, -2.6, 5.8823, 1.4338, 1],
  [1.7, 5.6, 2.1, 14, -2.6, 2.7081, 1.85, 1],
  [-1.9, 8.6, 0.9, 38, 2.4, 6.1882, 4.0628, 1],
  // and dead ends
  [1.7, 5.6, 0.1473, 11.1671, 1.4772, 1.0438, 1.2047, 0.8035],
  [1.7, 5.6, 0.5818, 12.7005, -1.3781, 4.692, 3.136, 0.8829],
  [-1.9, 8.6, -2.7405, 13.8669, -0.5641, 4.8065, 4.9798, 0.6376],
  [-1.9, 8.6, -0.2919, 20.5354, 0.1449, 0.3148, 0.9717, 0.8892],
  [2.1, 14, 0.6522, 22.2135, 0.5146, 5.2808, 2.3421, 0.8542],
];
const STAGES: { name: string; x: number; z: number }[] = [
  { name: 'Ideas', x: -1.7, z: 3.6 },
  { name: 'Text', x: 1.7, z: 5.6 },
  { name: 'Feedback', x: -1.9, z: 8.6 },
  { name: 'Page', x: 2.1, z: 14 },
  { name: 'Final draft', x: 0.9, z: 38 },
];

type Pt = [number, number];
const proj = ([x, z]: Pt): Pt => [CX + (F * x) / z, HZ + (F * CH) / z];
const one = (v: number) => Math.round(v * 10) / 10;
// the hand-drawn waver, worked into the points themselves (a filter over two thousand strokes would be repainted all through the reveal); it depends on the place alone, so channels still meet
const waver = ([x, y]: Pt): Pt => [one(x + 1.2 * Math.sin(x * 0.071 + y * 0.113)), one(y + 0.9 * Math.sin(x * 0.097 - y * 0.061))];

/** The channel's points on the ground, as the picture file lays them. */
function ground([ax, az, bx, bz, bow, ph, ph2, cut]: Row): Pt[] {
  const pts: Pt[] = [];
  for (let k = 0; k <= STEPS; k += 1) {
    const t = k / STEPS;
    const z = az * (bz / az) ** t;
    const arc = Math.sin(Math.PI * t);
    const lat = bow * arc * (1 + 0.25 * Math.sin(3 * Math.PI * t + ph)) + 0.1 * Math.sin(7 * t + ph2) * arc;
    pts.push([ax + (bx - ax) * t + lat * z ** 0.35, z]);
  }
  return pts.slice(0, Math.floor((STEPS + 1) * cut));
}
const line = (pts: Pt[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ');

// the dry channels: nearer is wider; one that runs to the window's side fades before it and is not drawn past it
const dry: { d: string; w: number; o: number }[] = [];
for (const row of DRY) {
  const g = ground(row);
  let run: Pt[] = [], look = '';
  let w = 0, o = 0;
  const close = () => { if (run.length > 1) dry.push({ d: line(run), w, o }); run = []; };
  for (let i = 1; i < g.length; i += 1) {
    const a = waver(proj(g[i - 1])), b = waver(proj(g[i]));
    const inside = [a, b].every(([x]) => x >= CROP_X + 2 && x <= CROP_X + CROP_W - 2);
    const edge = Math.min(a[0], b[0]) - CROP_X, far = CROP_X + CROP_W - Math.max(a[0], b[0]);
    const nw = Math.round(Math.max(0.5, (1.6 * 3.6) / ((g[i - 1][1] + g[i][1]) / 2)) * 5) / 5;
    const no = Math.round(Math.max(0, Math.min(1, Math.min(edge, far) / 90)) * 4) / 4;
    if (!inside) { close(); look = ''; continue; }
    if (`${nw}/${no}` !== look) { close(); run = [a]; look = `${nw}/${no}`; w = nw; o = no; }
    run.push(b);
  }
  close();
}

// the brass route: in fours of steps, each appearing when the route's own length on the ground reaches it; a stage lights when its leg ends
const grounds = LIT.map(ground);
const stepLength = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], (b[1] - a[1]) * 0.35);
const total = grounds.reduce((sum, g) => sum + g.slice(1).reduce((s, p, i) => s + stepLength(g[i], p), 0), 0);
const lit: { d: string; w: number; at: number }[] = [];
const stageAt: number[] = [0.3];
let clock = T0;
for (const g of grounds) {
  for (let i = 0; i + 1 < g.length; i += 4) {
    const part = g.slice(i, i + 5);
    const depth = part.reduce((s, p) => s + p[1], 0) / part.length;
    lit.push({ d: line(part.map((p) => waver(proj(p)))), w: one(Math.max(0.7, (2.6 * 3.6) / depth)), at: Math.round(clock * 1000) / 1000 });
    clock += ((T1 - T0) * part.slice(1).reduce((s, p, k) => s + stepLength(part[k], p), 0)) / total;
  }
  stageAt.push(Math.round(clock * 1000) / 1000);
}
const at = (seconds: number) => ({ '--at': `${seconds}s` }) as CSSProperties;

export function SplashBraid({ reduced, width, height, onFloorReached }: { reduced: boolean; width: number; height: number; onFloorReached: () => void }) {
  useEffect(() => {
    if (reduced) {
      onFloorReached();
      return undefined;
    }
    const floor = window.setTimeout(onFloorReached, FLOOR_MS);
    return () => window.clearTimeout(floor);
  }, [reduced, onFloorReached]);

  return (
    <svg className={reduced ? 'wz-nomad-splash still' : 'wz-nomad-splash'} width={width} height={height} viewBox={`${CROP_X} ${CROP_Y} ${CROP_W} ${CROP_H}`} role="img" aria-label="Wrizo: from Ideas to Final Draft">
      <defs>
        <radialGradient id="ns-glow">
          <stop offset="0" className="glow-in" />
          <stop offset="1" className="glow-out" />
        </radialGradient>
        <linearGradient id="ns-line" gradientUnits="userSpaceOnUse" x1={CROP_X} y1={HZ} x2={CROP_X + CROP_W} y2={HZ}>
          <stop offset="0" className="line-end" />
          <stop offset="0.14" className="line-mid" />
          <stop offset="0.86" className="line-mid" />
          <stop offset="1" className="line-end" />
        </linearGradient>
      </defs>
      <ellipse cx={790} cy={324} rx={320} ry={185} fill="url(#ns-glow)" />
      <path className="horizon" d={`M${CROP_X} ${HZ + 0.5} C 400 ${HZ - 1}, 900 ${HZ + 1.5}, ${CROP_X + CROP_W} ${HZ}`} stroke="url(#ns-line)" />
      {dry.map((s, i) => <path key={i} className="ch" d={s.d} strokeWidth={s.w} strokeOpacity={s.o} />)}
      {lit.map((s) => <path key={s.at} className="lit" d={s.d} strokeWidth={s.w} style={at(s.at)} />)}
      {STAGES.map((stage, i) => {
        const [x, y] = proj([stage.x, stage.z]);
        const scale = 1.7 * Math.max(0.95, Math.min(1.9, 6.2 / stage.z ** 0.62));
        return (
          <g key={stage.name} className="stage" data-stage={stage.name} data-x={one(x)} data-y={one(y)} data-scale={Math.round(scale * 1000) / 1000} style={at(stageAt[i])} transform={`translate(${one(x)} ${one(y)}) scale(${Math.round(scale * 1000) / 1000}) translate(-12 -12)`}>
            <g className="pop">
              {(glyphByName(stage.name)?.paths ?? []).map((d) => <path key={d} d={d} />)}
            </g>
          </g>
        );
      })}
      <svg className="mark" x={CROP_X + 24} y={CROP_Y + 18} width={128} height={65}><NomadMark /></svg>
    </svg>
  );
}
