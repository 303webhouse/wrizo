import { useEffect } from 'react';
import type { CSSProperties } from 'react';
import '../styles/nomad-splash.css';
import { glyphByName } from './glyphs';
import { NOMAD_MARK_PATH } from './NomadMark';

// NOMAD'S SPLASH, "Braid" v4 (Nick approved it Dec 5; the picture is the Wrizors' concept page nomad-splash-braid-v4-concept.html, its camera, channels, letters and timing kept): her WRIZO mark lies on the
// sand at the near left; a brass spark at the tip of the O's tail; the route leaves it, changing channels through four stages (no stage words, the glyphs from the one registry), Final draft popping while
// "for humans who write" is drawn beside it; then two doors with no box blow in and stay: Write, and Sign in (signed in: Open). One drawing, three places: `splash` plays it; `door` is its finished frame on
// the front door, the doors live; `still` is the finished frame behind the sign-in panel. Fetched only by a gated device wearing Nomad (components/SplashMark NomadSplash). All of its motion is the
// stylesheet's, one pass each: no frame loop, one timer. No colour here: styles/nomad-splash.css gives it day or night.
const CX = 683;
const HZ = 300;
const F = 600;
const CH = 2.9;
// the window cut from the 1366 x 900 picture, at the splash box's own 5 : 4
const CROP_X = 233;
const CROP_Y = 160;
const CROP_W = 900;
const CROP_H = 720;
// seconds from the start: the mark 0.15 to 0.8, the spark 0.82, the route T0 to T1, the tagline after it, the doors from DOORS_AT; the app is told at FLOOR_MS
const FLOOR_MS = 4100;
const T0 = 0.95;
const T1 = 2.95;
const DOORS_AT = 3.25;
const STEPS = 60;   // each channel is drawn in sixty steps; every loop below is counted by it or by a fixed table

type Pt = [number, number];
/** One channel on the ground: from (ax, az) to (bx, bz) (across, depth), its bow, the two phases of its meander (the picture's own draws), and how much of it there is (a dead end stops short). */
type Row = [ax: number, az: number, bx: number, bz: number, bow: number, ph: number, ph2: number, cut: number];
/** Where the route starts: the tip of the O's tail. */
const S0: Pt = [-0.6, 3.9];
const sw = (rest: [bx: number, bz: number, bow: number, ph: number, ph2: number, cut: number]): Row => [S0[0], S0[1], ...rest];

const LIT: Row[] = [
  sw([1.7, 5.6, -1.1, 5.303, 4.76, 1]),
  [1.7, 5.6, -1.9, 8.6, 0.9, 0.9148, 2.8569, 1],
  [-1.9, 8.6, 2.1, 14, -1.3, 0.2864, 1.2776, 1],
  [2.1, 14, 0.9, 38, 1.6, 3.7535, 2.1648, 1],
];
const DRY: Row[] = [
  sw([1.7, 5.6, -1.1, 5.303, 4.76, 1]),
  sw([1.7, 5.6, 0.5577, 0.8438, 5.3219, 1]),
  sw([1.7, 5.6, -1.9, 6.0039, 5.9524, 1]),
  sw([1.7, 5.6, -0.8999, 1.4944, 3.4178, 1]),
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
  sw([-1.9, 8.6, -2.6, 5.8823, 1.4338, 1]),
  [1.7, 5.6, 2.1, 14, -2.6, 2.7081, 1.85, 1],
  [-1.9, 8.6, 0.9, 38, 2.4, 6.1882, 4.0628, 1],
  // and dead ends
  [1.7, 5.6, 0.1473, 11.1671, 1.4772, 1.0438, 1.2047, 0.8035],
  [1.7, 5.6, 0.5818, 12.7005, -1.3781, 4.692, 3.136, 0.8829],
  [-1.9, 8.6, -2.7405, 13.8669, -0.5641, 4.8065, 4.9798, 0.6376],
  [-1.9, 8.6, -0.2919, 20.5354, 0.1449, 0.3148, 0.9717, 0.8892],
  [2.1, 14, 0.6522, 22.2135, 0.5146, 5.2808, 2.3421, 0.8542],
  // two short dead ends off the tail, so the start braids too
  sw([-2.9, 5.0, -0.9, 2.1, 3.3, 0.7]),
  sw([2.6, 4.4, 0.8, 4.4, 1.9, 0.75]),
];
const STAGES: { name: string; x: number; z: number }[] = [
  { name: 'Text', x: 1.7, z: 5.6 },
  { name: 'Feedback', x: -1.9, z: 8.6 },
  { name: 'Page', x: 2.1, z: 14 },
  { name: 'Final draft', x: 0.9, z: 38 },
];

const proj = ([x, z]: Pt): Pt => [CX + (F * x) / z, HZ + (F * CH) / z];
const one = (v: number) => Math.round(v * 10) / 10;
const ms = (v: number) => Math.round(v * 1000) / 1000;
// the hand-drawn waver, worked into the points themselves (a filter over two thousand strokes would be repainted all through the reveal); it depends on the place alone, so channels still meet
const waver = ([x, y]: Pt): Pt => [one(x + 1.2 * Math.sin(x * 0.071 + y * 0.113)), one(y + 0.9 * Math.sin(x * 0.097 - y * 0.061))];

/** The channel's points on the ground, as the picture lays them. */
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

// the dry channels: nearer is wider; one that runs out of the window fades before its side and is not drawn past it
const dry: { d: string; w: number; o: number }[] = [];
for (const row of DRY) {
  const g = ground(row);
  let run: Pt[] = [], look = '';
  let w = 0, o = 0;
  const close = () => { if (run.length > 1) dry.push({ d: line(run), w, o }); run = []; };
  for (let i = 1; i < g.length; i += 1) {
    const a = waver(proj(g[i - 1])), b = waver(proj(g[i]));
    const inside = [a, b].every(([x, y]) => x >= CROP_X + 2 && x <= CROP_X + CROP_W - 2 && y <= CROP_Y + CROP_H - 2);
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
const stageAt: number[] = [];
let clock = T0;
for (const g of grounds) {
  for (let i = 0; i + 1 < g.length; i += 4) {
    const part = g.slice(i, i + 5);
    const depth = part.reduce((s, p) => s + p[1], 0) / part.length;
    lit.push({ d: line(part.map((p) => waver(proj(p)))), w: one(Math.max(0.7, (2.6 * 3.6) / depth)), at: ms(clock) });
    clock += ((T1 - T0) * part.slice(1).reduce((s, p, k) => s + stepLength(part[k], p), 0)) / total;
  }
  stageAt.push(ms(clock));
}

// ---- THE MARK AND THE TAGLINE LIE ON THE SAND (Nick, Dec 5): every point of their outlines is put on the ground and seen through the same camera ----
/** An outline (absolute M H V L C Q Z only: the mark and the letters give nothing else) with every point moved by `to`. */
function mapPath(d: string, to: (u: number, v: number) => Pt): string {
  const tk = d.match(/[MLHVCQZz]|-?[\d.]+(?:e-?\d+)?/g) ?? [];
  let i = 0, cx = 0, cy = 0, cmd = '', out = '';
  const at = (u: number, v: number) => { const [x, y] = to(u, v); return `${x.toFixed(2)} ${y.toFixed(2)}`; };
  const next = () => parseFloat(tk[i++]);
  while (i < tk.length) {
    if (/[A-Za-z]/.test(tk[i])) cmd = tk[i++];
    if (cmd === 'M' || cmd === 'L') { cx = next(); cy = next(); out += cmd + at(cx, cy); }
    else if (cmd === 'H') { cx = next(); out += `L${at(cx, cy)}`; }
    else if (cmd === 'V') { cy = next(); out += `L${at(cx, cy)}`; }
    else if (cmd === 'C') { const a: Pt = [next(), next()], b: Pt = [next(), next()]; cx = next(); cy = next(); out += `C${at(...a)} ${at(...b)} ${at(cx, cy)}`; }
    else if (cmd === 'Q') { const a: Pt = [next(), next()]; cx = next(); cy = next(); out += `Q${at(...a)} ${at(cx, cy)}`; }
    else if (cmd === 'Z' || cmd === 'z') { out += 'Z'; cmd = ''; }
    else i += 1;
  }
  return out;
}
// the mark: 1.6 units across the sand, its depth in proportion; the tip of the O's tail lands on the route's start
const MWG = 1.6;
const MDG = (MWG * 545) / 1079;
const TIP: Pt = [1061, 39];
const mxL = S0[0] - (TIP[0] / 1079) * MWG;
const mzFar = S0[1] + (TIP[1] / 545) * MDG;
const markD = mapPath(NOMAD_MARK_PATH, (u, v) => proj([mxL + (u / 1079) * MWG, mzFar - (v / 545) * MDG]));
// the tagline (Nick, Dec 5): right of Final draft, in brass, in the glyphs' own hand (single strokes, round ends), on the far sand. The exact camera would squash it to a hairline there, so the plane is
// softened: the strokes lean as the mark does, the letters narrow a little as they recede and flatten by half, and they stay readable. It is a drawing, not a word of the app's.
const LET: Record<string, [width: number, d: string]> = {
  f: [8, 'M8 3 C6 1.5 3.5 2 3.5 5 L3.5 20 M1 10.5 L7 10.5'], o: [14, 'M7 10 C11.5 10 13 12.5 13 15 C13 18 11 20 7 20 C3 20 1 18 1 15 C1 12 3 10 7 10'],
  r: [9, 'M2 10 L2 20 M2 14 C3.5 11 6 10 9 10.5'], h: [14, 'M2 2 L2 20 M2 14 C3 11 5.5 10 8 10 C11 10 12 12 12 14.5 L12 20'],
  u: [14, 'M2 10 L2 15.5 C2 18.5 4 20 7 20 C10 20 12 18.5 12 15.5 L12 10 M12 15 L12 20'],
  m: [20, 'M2 10 L2 20 M2 14 C3 11 4.5 10 6.5 10 C8.5 10 10 11.5 10 14 L10 20 M10 14 C11 11 12.5 10 14.5 10 C16.5 10 18 11.5 18 14 L18 20'],
  a: [14, 'M12 10 L12 20 M12 15 C12 12 10 10 7 10 C3.5 10 1.5 12.5 1.5 15 C1.5 18 3.5 20 7 20 C10 20 12 18 12 15'],
  n: [14, 'M2 10 L2 20 M2 14 C3 11 5.5 10 8 10 C11 10 12 12 12 14.5 L12 20'],
  s: [13, 'M11 11.5 C10 10.3 8.5 10 6.5 10 C3.5 10 2 11.2 2 12.8 C2 14.5 4 15 6.8 15.3 C9.8 15.6 11.5 16.4 11.5 17.9 C11.5 19.3 9.8 20 7 20 C4.5 20 2.8 19.4 1.8 18.3'],
  w: [19, 'M1 10 L5 20 L9.5 11.5 L14 20 L18 10'], i: [5, 'M2.5 10 L2.5 20 M2.5 5.6 L2.5 6.4'], t: [9.5, 'M4 4 L4 17 C4 19 5 20 7 20 L8.5 20 M1 10.5 L8 10.5'],
  e: [14, 'M1.5 15 L12.5 15 C12.5 12 10.5 10 7 10 C3.5 10 1.5 12.5 1.5 15 C1.5 18 3.5 20 7 20 C9.5 20 11.2 19.2 12.2 17.8'], ' ': [6, ''],
};
const WF = 1.3, GAP = 5;   // wider letters, more room between them
let tagSrc = '', pen = 0;
for (const ch of 'for humans who write') {
  const [w, d] = LET[ch];
  if (d) tagSrc += `${d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_m, a: string, b: string) => `${(Number(a) * WF + pen).toFixed(2)} ${b}`)} `;
  pen += w * WF + GAP;
}
const TAGW = pen - GAP;
const [fdx, fdy] = proj([0.9, 38]);
const TX0 = fdx + 30, TBASE = fdy + 6, TSX = 0.6, TSY = 0.5, LEAN = -0.48, TAPER = 0.02;
const tagD = mapPath(tagSrc, (u, v) => {
  const up = 20 - v;   // how far up the letter (away from her, into the distance)
  const k = 1 - (TAPER * up) / 18, mid = TAGW / 2;
  return [TX0 + mid * TSX + (u - mid) * TSX * k - up * TSY * LEAN, TBASE - up * TSY];
});
const [sparkX, sparkY] = waver(proj(S0));
// the doors (v4.1, Nick's D2): upright (they must read and press easily), stacked on the right in the near sand, left-aligned at x 800, 24 above and 24 below the middle of the mark
const DY = proj([0, mzFar - MDG / 2])[1];

const at = (seconds: number) => ({ '--at': `${seconds}s` }) as CSSProperties;

export interface BraidProps {
  reduced: boolean;
  width: number;
  height: number;
  onFloorReached: () => void;
  mode?: 'splash' | 'door' | 'still';
  /** signed in: the second door is Open (false or not yet answered: Sign in) */
  authed?: boolean | null;
  /** the two doors' words, from the caller (the lexicon's) */
  words: readonly [string, string];
  /** splash: the front door is under it, so the doors blow in (over a page there are none) */
  front?: boolean;
  /** door: the doors can be pressed */
  live?: boolean;
  onWrite?: () => void;
  onSecond?: () => void;
}

export function SplashBraid({ reduced, width, height, onFloorReached, mode = 'splash', authed = null, words, front = false, live = false, onWrite, onSecond }: BraidProps) {
  useEffect(() => {
    if (mode !== 'splash') return undefined;
    if (reduced) {
      onFloorReached();
      return undefined;
    }
    const floor = window.setTimeout(onFloorReached, FLOOR_MS);
    return () => window.clearTimeout(floor);
  }, [mode, reduced, onFloorReached]);

  const still = reduced || mode !== 'splash';
  const doors = mode === 'door' || (mode === 'splash' && front);
  const button = mode === 'door';
  const door = (i: number, id: string, glyph: string, word: string, x: number, dy: number, press?: () => void) => {
    const from = DOORS_AT + i * 0.14;
    // the press area is 48 tall, 4 more than the page draws, so the two meet and each stays 24 px tall in a small window; the glyph and the word are the page's own places
    const box = { x: x - 12, y: one(DY + dy - 24), width: word.length * 14 + 64, height: 48 };
    // on the front door the thing pressed is a real button (Tab reaches it; Enter and Space press it by themselves, so nothing here listens for a key); the splash's doors are only drawn
    return (
      <g key={id} className={live ? 'door live' : 'door'} data-nomad-door={id}>
        {button
          ? <foreignObject {...box}><button type="button" className="hit" aria-label={word} disabled={!live} onClick={press} /></foreignObject>
          : <rect className="hit" {...box} />}
        <g className="dg" style={at(ms(from))}>
          <g transform={`translate(${x} ${one(DY + dy - 15)}) scale(1.25)`}>{(glyphByName(glyph)?.paths ?? []).map((d) => <path key={d} d={d} />)}</g>
        </g>
        <text x={x + 40} y={one(DY + dy + 7)}>{[...word].map((c, k) => <tspan key={k} style={at(ms(from + 0.12 + k * 0.032))}>{c === ' ' ? ' ' : c}</tspan>)}</text>
      </g>
    );
  };

  return (
    <svg className={still ? 'wz-nomad-splash still' : 'wz-nomad-splash'} width={width} height={height} viewBox={`${CROP_X} ${CROP_Y} ${CROP_W} ${CROP_H}`} role={button ? 'group' : 'img'} aria-label="Wrizo: for humans who write">
      <defs>
        <radialGradient id={`ns-glow-${mode}`}>
          <stop offset="0" className="glow-in" />
          <stop offset="1" className="glow-out" />
        </radialGradient>
        <linearGradient id={`ns-line-${mode}`} gradientUnits="userSpaceOnUse" x1={CROP_X} y1={HZ} x2={CROP_X + CROP_W} y2={HZ}>
          <stop offset="0" className="line-end" />
          <stop offset="0.14" className="line-mid" />
          <stop offset="0.86" className="line-mid" />
          <stop offset="1" className="line-end" />
        </linearGradient>
      </defs>
      <ellipse cx={790} cy={324} rx={320} ry={185} fill={`url(#ns-glow-${mode})`} />
      <path className="horizon" d={`M${CROP_X} ${HZ + 0.5} C 400 ${HZ - 1}, 900 ${HZ + 1.5}, ${CROP_X + CROP_W} ${HZ}`} stroke={`url(#ns-line-${mode})`} />
      {dry.map((s, i) => <path key={i} className="ch" d={s.d} strokeWidth={s.w} strokeOpacity={s.o} />)}
      {lit.map((s) => <path key={s.at} className="lit" d={s.d} strokeWidth={s.w} style={at(s.at)} />)}
      {STAGES.map((stage, i) => {
        const [x, y] = proj([stage.x, stage.z]);
        const scale = 1.7 * Math.max(0.95, Math.min(1.9, 6.2 / stage.z ** 0.62));
        return (
          <g key={stage.name} className="stage" data-stage={stage.name} data-x={one(x)} data-y={one(y)} data-scale={ms(scale)} style={at(stageAt[i])} transform={`translate(${one(x)} ${one(y)}) scale(${ms(scale)}) translate(-12 -12)`}>
            <g className="pop">
              {(glyphByName(stage.name)?.paths ?? []).map((d) => <path key={d} d={d} />)}
            </g>
          </g>
        );
      })}
      <path className="mark" d={markD} fillRule="evenodd" />
      <path className="tag" d={tagD} />
      <circle className="spark" cx={sparkX} cy={sparkY} r={5} />
      {doors && door(0, 'write', 'Begin', words[0], 800, -24, onWrite)}
      {doors && door(1, authed ? 'open' : 'signin', 'Here', words[1], 800, 24, onSecond)}
    </svg>
  );
}
