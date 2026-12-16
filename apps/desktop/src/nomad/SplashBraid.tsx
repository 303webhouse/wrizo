import { useEffect } from 'react';
import type { CSSProperties } from 'react';
import '../styles/nomad-splash.css';
import { glyphByName } from './glyphs';
import { NOMAD_MARK_PATH } from './NomadMark';

// NOMAD'S SPLASH, "Braid" v5.1 (Nick, Dec 9: the splashes are final; the picture is the Wrizors' concept page nomad-splash-v5-1-concept.html, its camera, channels, glyphs and timing kept): her WRIZO mark
// lies on the sand at the near left; a brass spark at the tip of the O's tail; the route leaves it, changing channels through four stages (no stage words, the glyphs from the one registry), Final draft
// popping while "for humans who write" is drawn beside it as four brass glyphs, under an afterglow on the horizon; then two door glyphs blow in past the mark and stay: the pen touching down (Start
// Writing) and the line carried on after a break (Resume Writing), each name in a small box under its glyph on hover and on Tab. One drawing, three places: `splash` plays it; `door` is its finished frame
// on the front door, the doors live; `still` is the finished frame behind the sign-in panel. Fetched only by a gated device wearing Nomad (components/SplashMark NomadSplash). All of its motion is the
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
// the tagline (Nick, Dec 5 and Dec 9): right of Final draft, in brass, on the far sand, as four glyphs in the stages' own hand: for, humans, who, write. The exact camera would squash it to a hairline there,
// so the plane is softened: the strokes lean as the mark does, narrow a little as they recede and flatten by half. It is a drawing, not a word of the app's; the picture's own name reads the four words.
const WORD_GLYPHS: [width: number, d: string][] = [
  [18, 'M2 9 C3 17.5 15 17.5 16 9 M9 4.6 L9 5.4'],
  [20, 'M3 6 C3 3.3 7 3.3 7 6 C7 8.7 3 8.7 3 6 M5 9.6 L5 20 M13 6 C13 3.3 17 3.3 17 6 C17 8.7 13 8.7 13 6 M15 9.6 L15 20 M5 13.6 C8 16.4 12 16.4 15 13.6'],
  [16, 'M4 8 C4 2.7 12 2.7 12 8 C12 13.3 4 13.3 4 8 M8 12.2 L8 16.8 M8 19.6 L8 20.2'],
  [23, 'M1 15 C4 7.5 6 7.5 7 13 C8 18.5 10 18.5 11.5 13 C13 7.5 15 7.5 16 13 C17 17.5 19.5 17.5 22 11'],
];
const WF = 2.8, GAP = 5, KY = 2.6;   // wide, tall and well apart, so they read from the near sand
let tagSrc = '', pen = 0;
for (const [w, d] of WORD_GLYPHS) {
  tagSrc += `${d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_m, a: string, b: string) => `${(Number(a) * WF + pen).toFixed(2)} ${(20 - (20 - Number(b)) * KY).toFixed(2)}`)} `;
  pen += w * WF + GAP * 3;
}
const TAGW = pen - GAP * 3;
const [fdx, fdy] = proj([0.9, 38]);
const TX0 = fdx + 30, TBASE = fdy + 6, TSX = 0.6, TSY = 0.5, LEAN = -0.48, TAPER = 0.02;
const tagD = mapPath(tagSrc, (u, v) => {
  const up = 20 - v;   // how far up the letter (away from her, into the distance)
  const k = 1 - (TAPER * up) / 18, mid = TAGW / 2;
  return [TX0 + mid * TSX + (u - mid) * TSX * k - up * TSY * LEAN, TBASE - up * TSY];
});
const [sparkX, sparkY] = waver(proj(S0));
// the doors (v5.1): two glyphs, upright, side by side just past the mark, both played on the tagline's "write" line. The first glyph's corner is 40 right of the mark as it lies (right edge 591.1) and 8% down
// it (742.5 to 848.2); the second is DOOR_STEP on. Drawn at 2.4.
const DOOR_X = 631.1, DOOR_Y = 750.9, DOOR_STEP = 84;
// ON A PHONE (Nick, Dec 10: 22 px): the wider glyph is never under GLYPH_PX on the screen, each grown about its own middle; where that would bring the two within GLYPH_GAP_PX, the second stands further right
// and where a grown glyph would come within GLYPH_OVER_PX of its name box (a 320 phone, where the box is lifted to stay in the picture), both stand higher
const GLYPH_PX = 22, GLYPH_GAP_PX = 5, GLYPH_OVER_PX = 3;
const GLYPH_SIZE = { start: { wide: 18.6, mid: [12.3, 12.05], foot: 16.7 }, resume: { wide: 20.2, mid: [12.1, 13.1], foot: 16.9 } };   // each drawing's width, middle and lowest point, in its own units
// the mark's right edge at the height the doors' name boxes stand (798 units down and lower; higher up its pen tip reaches 591.1)
const MARK_FOOT = 546;
const DOOR_GLYPHS = {
  start: ['M3 15.2 a1.5 1.5 0 1 0 3 0 a1.5 1.5 0 1 0 -3 0', 'M7.6 14.6 C9.6 8.6 11.4 8.6 12.4 13 C13.4 17.4 15.2 17.4 16.6 13 C17.8 9.2 19.6 7.8 21.6 7.4'],
  resume: ['M2 14.6 C4 8.6 5.8 8.6 6.8 13 C7.3 15.2 7.9 16.4 8.8 16.9', 'M13.2 16.4 C14.2 15.2 14.8 13.2 15.4 11.4 C16.2 9.2 17.6 8.4 18.6 10.4 C19.6 12.4 20.8 12.6 22.2 9.6'],
};
// a press area is not drawn: a square at least this many screen px on a side, whatever size the picture is, so a phone's finger finds it; the two meet between the glyphs and never overlap
const PRESS_PX = 44;
// the words in a door's box are never smaller than this on the screen (the page's 13, in the picture's units, would be 9 px in a 1366 window and 4 on a phone)
const TIP_PX = 12;
const BOX_EDGE_PX = 1;   // the least clear screen px under a door's name box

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
  const perUnit = width / CROP_W;   // screen px to a unit of the picture
  const side = Math.max(76, Math.ceil(PRESS_PX / perUnit) + 1);
  const font = one(Math.max(13, TIP_PX / perUnit));
  const grow = Math.max(1, GLYPH_PX / (GLYPH_SIZE.resume.wide * 2.4 * perUnit));
  const { start: a, resume: b } = GLYPH_SIZE;
  const between = DOOR_STEP + 2.4 * (b.mid[0] - a.mid[0]) - 2.4 * grow * (a.wide + b.wide) / 2;   // clear units between the two glyphs
  const further = grow > 1 ? Math.max(0, GLYPH_GAP_PX / perUnit - between) : 0;
  const foot = DOOR_Y + 2.4 * Math.max(...[a, b].map((g) => g.mid[1] + grow * (g.foot - g.mid[1])));   // the lower of the two grown glyphs' feet
  // the name boxes' top: the page's own place, or higher, so that a box ends BOX_EDGE_PX or more inside the picture (nearer than that on a phone, the edge cuts its bottom line off)
  const boxTop = one(Math.min(DOOR_Y + 64, CROP_Y + CROP_H - one(24 * (font / 13)) - Math.max(1, BOX_EDGE_PX / perUnit)));
  const lift = grow > 1 ? Math.max(0, foot + GLYPH_OVER_PX / perUnit - boxTop) : 0;
  const door = (i: number, id: string, glyph: keyof typeof DOOR_GLYPHS, word: string, press?: () => void) => {
    const x = one(DOOR_X + i * (DOOR_STEP + further));
    const [mx, my] = GLYPH_SIZE[glyph].mid;
    const grown = grow > 1 ? ` translate(${mx} ${ms(my - lift / 2.4)}) scale(${ms(grow)}) translate(${-mx} ${-my})` : '';
    const meet = DOOR_X + 70.4;   // between the two glyphs
    const box = { x: one(i === 0 ? meet - side : meet), y: one(DOOR_Y + 30 - side / 2), width: side, height: side };
    // the small box with the door's name, under the glyph; it grows with its words, and a grown one is lifted so it stays inside the picture
    const k = font / 13;
    const plate = { width: one((word.length * 8.2 + 20) * k), height: one(24 * k) };
    const top = boxTop;
    // centred under the glyph; a box grown wide for a phone starts just past the mark instead of lying over it
    const middle = one(Math.max(x + 29, MARK_FOOT + 6 + plate.width / 2));
    // on the front door the thing pressed is a real button (Tab reaches it; Enter and Space press it by themselves, so nothing here listens for a key); the splash's doors are only drawn
    return (
      <g key={id} className={live ? 'door live' : 'door'} data-nomad-door={id}>
        {button
          ? <foreignObject {...box}><button type="button" className="hit" aria-label={word} disabled={!live} onClick={press} /></foreignObject>
          : <rect className="hit" {...box} />}
        <g className="dg" style={at(ms(DOORS_AT + i * 0.16))}>
          <g transform={`translate(${x} ${DOOR_Y}) scale(2.4)${grown}`}>{DOOR_GLYPHS[glyph].map((d) => <path key={d} d={d} />)}</g>
        </g>
        {/* the button already says the name to a screen reader */}
        <g className="tip" aria-hidden="true">
          <rect x={one(middle - plate.width / 2)} y={top} width={plate.width} height={plate.height} />
          <text x={middle} y={one(top + 16.5 * k)} textAnchor="middle" style={{ fontSize: `${font}px` }}>{word.toLowerCase()}</text>
        </g>
      </g>
    );
  };

  return (
    <svg className={still ? 'wz-nomad-splash still' : 'wz-nomad-splash'} width={width} height={height} viewBox={`${CROP_X} ${CROP_Y} ${CROP_W} ${CROP_H}`} role={button ? 'group' : 'img'} aria-label="Wrizo: for humans who write">
      <defs>
        {/* the afterglow on the horizon (v5.1): amber, rose and dusky violet going up, a faint reflection on the near sand, the whole wide and flat under one soft mask */}
        <linearGradient id={`ns-ag-${mode}`} gradientUnits="userSpaceOnUse" x1={0} y1={CROP_Y} x2={0} y2={HZ}>
          <stop offset="0" className="ag0" />
          <stop offset="0.42" className="ag1" />
          <stop offset="0.78" className="ag2" />
          <stop offset="0.97" className="ag3" />
          <stop offset="1" className="ag4" />
        </linearGradient>
        <linearGradient id={`ns-agr-${mode}`} gradientUnits="userSpaceOnUse" x1={0} y1={HZ} x2={0} y2={HZ + 70}>
          <stop offset="0" className="ag3r" />
          <stop offset="1" className="ag0" />
        </linearGradient>
        <radialGradient id={`ns-agm-${mode}`} gradientUnits="userSpaceOnUse" cx={700} cy={HZ} r={440} gradientTransform={`translate(700 ${HZ}) scale(1 .5) translate(-700 -${HZ})`}>
          <stop offset="0" className="agm0" />
          <stop offset="0.35" className="agm1" />
          <stop offset="0.75" className="agm2" />
          <stop offset="1" className="agm3" />
        </radialGradient>
        <mask id={`ns-agmask-${mode}`} maskUnits="userSpaceOnUse" x={CROP_X} y={CROP_Y} width={CROP_W} height={CROP_H}>
          <rect x={CROP_X} y={CROP_Y} width={CROP_W} height={CROP_H} fill={`url(#ns-agm-${mode})`} />
        </mask>
        <linearGradient id={`ns-line-${mode}`} gradientUnits="userSpaceOnUse" x1={CROP_X} y1={HZ} x2={CROP_X + CROP_W} y2={HZ}>
          <stop offset="0" className="line-end" />
          <stop offset="0.14" className="line-mid" />
          <stop offset="0.86" className="line-mid" />
          <stop offset="1" className="line-end" />
        </linearGradient>
      </defs>
      <g mask={`url(#ns-agmask-${mode})`}>
        <rect x={CROP_X} y={CROP_Y} width={CROP_W} height={HZ - CROP_Y} fill={`url(#ns-ag-${mode})`} />
        <rect x={CROP_X} y={HZ} width={CROP_W} height={70} fill={`url(#ns-agr-${mode})`} />
        <rect className="agline" x={CROP_X} y={HZ - 1.2} width={CROP_W} height={2} />
      </g>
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
      {doors && door(0, 'write', 'start', words[0], onWrite)}
      {doors && door(1, authed ? 'open' : 'signin', 'resume', words[1], onSecond)}
    </svg>
  );
}
