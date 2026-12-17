// FLUX'S SPLASH (S5; the Wrizors' build sheet, Nov 22; the drawing is v5's, which Nick approved Nov 9, 8:49 and 8:58 pm). Built from the approved page "Flux splash", on the schematic's own 1350 x 1080 drawing.
// ONE RUN, THREE PLACES: `splash` plays it on the app's opening splash; `door` is the same drawing on the front door, with the doors live; `still` is its at-rest frame behind the sign-in pop-out.
// The splash hands over to the front door on the same frame, in the same box, as soon as the doors have typed (3.735 s): `.wz-splash` is gone once the doors are live (the app's "splash gone" contract) and nothing holds a writer who opened a page.
// THE ENDING, v6 (Fable, Dec 5; the Wrizors' flux-splash-v6-concept.html, whose paint(ms) these timings are): the front door plays it with the doors already live. A failing monitor (scanlines, grain, a rolling bar, a stutter,
// a dead dot, a lone cursor, a slip, a sagging bulb), then an old TV switching off (surge, a line, a dot, afterglow). At 7.4 s only the two doors are left, where they stood: they are their own layer, which nothing here moves.
// With her Flicker off it is a plain 0.9 s fade. Reduced motion and Distraction Free have no run: the at-rest frame at once.
// v6.4 (Fable, Dec 9, 4:24 pm; the Wrizors' flux-splash-v6-4-concept.html, whose numbers these are): the doors read LAUNCH and RELOAD, the boxes IDEAS CODES DOC INPUT SHIP, a small current runs through I-D-E-A-S, and three glitches
// play (a faint one as it opens, each door's word on its own beat, thin see-through lines at rest). Pressing a door, Flicker off, reduced motion and Distraction Free each stop all three.
// Brass is on the wires, their dots and the links between the tiles only. A box comes online by its outline stepping from #2A6A76 to #8FB4AC. No arrowheads, no FINAL DRAFT pop. Every word comes through the lexicon; the schematic's own words are a drawing.
import { Fragment, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import type { DeskTermId } from '../store/deskLexicon';
import { getWritingSettings } from '../store/writingSettings';
import { distractionFree } from '../store/flourish';
import { BEAM, FX, FX_HEAD, FX_LABEL, FluxMarkArt, GLYPHS, WORD, paintFluxMark, useFluxMetrics, useMarkIdle } from './fluxMark';

const T = { boot: 200, step: 170, sw: 55, n: 5, tiles: 975, tag: 1500, tch: 50, sig: 2900, doors: 3350, dch: 35 };
const E = { hum: 3900, humEnd: 6300, stutter: 4200, stutterLen: 90, wrong: 4600, garble: 160, cursor: 4400, letter: 4850, letterLen: 110, slip: 5000, sag: 5300, blow: 6100, rest: 7400 };
const CALM = { fade: 3900, fadeLen: 900 };
export const FIVE_DONE = T.doors + 11 * T.dch;   // 3735: the doors have typed and are live (the splash hands over)
export const FIVE_END = E.rest;   // 7400: the ending is over (the front door plays what is left of it)
const LINES: readonly DeskTermId[] = ['splashLoading1', 'splashLoading2', 'splashLoading3', 'splashLoading4'];
const TILES: ReadonlyArray<readonly [string, number]> = [['I', 70], ['D', 120], ['E', 170], ['A', 220], ['S', 270]];
const WIRES: ReadonlyArray<readonly [string, string, number, number]> = [
  ['bus1', 'M314,540 L400,540', 1300, 160], ['bypass', 'M292,518 L292,400 L830,400 L830,505', 1300, 700], ['bus2', 'M580,540 L700,540', 1500, 280], ['out', 'M880,540 L1010,540', 1850, 260],
  ['tap1', 'M292,562 L292,830', 1250, 300], ['tap2', 'M556,575 L556,830', 1500, 300], ['tap3', 'M870,575 L870,830', 1820, 300], ['tap4', 'M1232,590 L1232,830', 2150, 300],
  ['armL', 'M292,830 L600,830', 1550, 350], ['armR', 'M1232,830 L800,830', 2450, 400],
];
const DOTS: ReadonlyArray<readonly [number, number, number]> = [[400, 540, 1460], [830, 505, 2000], [700, 540, 1780], [1010, 540, 2110], [292, 562, 1250], [556, 575, 1500], [870, 575, 1820], [1232, 590, 2150], [600, 830, 1900], [800, 830, 2850], [556, 830, 1800], [870, 830, 2740]];
const NODES: ReadonlyArray<readonly [string, number]> = [['text', 1460], ['page', 1780], ['final', 2110], ['feedback', 1900]];
const SUBS: ReadonlyArray<readonly [string, number, number]> = [
  ['STRUCTURE', 114, 618], ['RESEARCH', 114, 653], ['FLEXIBILITY', 114, 688], ['QUOTES', 450, 629], ['UNIQUE', 450, 664], ['INK', 450, 699], ['LINEAR', 736, 629], ['COHERENT', 736, 664],
  ['POLISH', 1060, 644], ['ERROR-FREE', 1060, 679], ['FILE TYPE', 1060, 714], ['SHAREABLE', 1060, 749], ['AUTOMATED', 650, 914], ['AI TUTOR', 650, 949], ['WORKSHOPS', 650, 984],
];
const TREES = ['M84,566 L84,681 M84,611 L104,611 M84,646 L104,646 M84,681 L104,681', 'M420,577 L420,692 M420,622 L440,622 M420,657 L440,657 M420,692 L440,692', 'M712,577 L712,657 M712,622 L728,622 M712,657 L728,657', 'M1030,592 L1030,742 M1030,637 L1050,637 M1030,672 L1050,672 M1030,707 L1050,707 M1030,742 L1050,742', 'M620,867 L620,977 M620,907 L640,907 M620,942 L640,942 M620,977 L640,977'];
const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (k: number) => k * k * (3 - 2 * k), easeIn = (k: number) => k * k * k;
const LOOP_TAG = 'N.04 · LOOP';
// the current between the tiles: four links in the 6-unit gaps of I-D-E-A-S; a pale pulse runs I to S every PULSE ms
const LINKS = [114, 164, 214, 264] as const;
const PULSE = 1400, PALE = '#FFE3A8';

// ---- THE GLITCHES, v6.4: all three are pure functions of the run's clock, so a held moment shows its glitch ----
// a door's word switches: from `start`, each door on its own period, RELOAD `apart` ms behind, `len` ms each
const SWITCH = { start: 4480, compose: 2300, right: 2950, apart: 900, len: 170 };
type Door = 'compose' | 'right';
/** how far through its switch a door's word is at `at` (0..1), or null while it reads whole */
function doorSwitch(at: number, door: Door): number | null {
  const u = at - SWITCH.start - (door === 'right' ? SWITCH.apart : 0);
  if (u < 0) return null;
  const p = u % SWITCH[door];
  return p < SWITCH.len ? p / SWITCH.len : null;
}
// the full screen: [start, length, weight]. The first is the faint one as the splash opens; then 4.5 s after the switch-off, and every 11 to 24 s from there (a fixed seed: the same moments every time)
type Glitch = readonly [number, number, number];
const SCREEN: Glitch[] = [[160, 260, 0.2]];
let seed = 11, nextScreen = E.rest + 4500;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function screenGlitches(until: number): Glitch[] {
  while (nextScreen <= until) { SCREEN.push([nextScreen, 320 + Math.round(rnd() * 140), 0.45 + rnd() * 0.1]); nextScreen += 11000 + Math.round(rnd() * 13000); }
  return SCREEN;
}
const screenGlitch = (at: number): Glitch | undefined => screenGlitches(at).find(([t, len]) => at >= t && at < t + len);
/** when the front door next has anything to draw: `at` itself while a glitch runs */
function nextGlitch(at: number): number {
  if (screenGlitch(at) || doorSwitch(at, 'compose') !== null || doorSwitch(at, 'right') !== null) return at;
  const beat = (door: Door) => { const first = SWITCH.start + (door === 'right' ? SWITCH.apart : 0); return at < first ? first : first + (Math.floor((at - first) / SWITCH[door]) + 1) * SWITCH[door]; };
  return Math.min(screenGlitches(at + 30000).find(([t]) => t > at)![0], beat('compose'), beat('right'));
}
const hash = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const scramble = (word: string, at: number, n: number) => [...word].map((c, i) => (c === ' ' ? c : GLYPHS[(i * 7 + n * 3 + Math.floor(at / 45)) % GLYPHS.length])).join('');
/** her Flicker off, reduced motion and Distraction Free: nothing glitches */
const unmoving = () => !getWritingSettings().flicker || distractionFree() || (typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

/** What the ending has done to the picture by one moment, for a drawing `width` by `height` pixels: the slip (`ty`) in drawing units, the beam in pixels. */
function endingAt(at: number, calm: boolean, width: number, height: number) {
  const s = { brass: 1, ty: 0, sx: 1, sy: 1, filter: '', picture: 1, doors: 1, out: false, scan: 0, vig: 0, grain: 0, roll: -1, beam: 0, bw: 0, bh: 0, skew: false, stutter: false, wrong: false, garble: false, lone: false, letter: false };
  if (calm) {
    const k = clamp((at - CALM.fade) / CALM.fadeLen);
    s.picture = 1 - ease(k); s.out = k > 0.5;
    return s;
  }
  if (at >= E.hum) {
    const k = ease(clamp((at - E.hum) / 1000)), r = (at - E.hum) / (E.humEnd - E.hum);
    s.scan = k; s.vig = k * 0.9; s.grain = 0.055 * ease(clamp((at - E.hum) / 2000)); s.roll = r < 1 ? lerp(-25, 103, r) : -1;
  }
  s.stutter = at >= E.stutter && at < E.stutter + E.stutterLen;
  s.wrong = at >= E.wrong; s.garble = s.wrong && at < E.wrong + E.garble;
  s.lone = at >= E.cursor && at < E.blow + 200 && Math.floor((at - E.cursor) / 500) % 2 === 0;
  s.letter = at >= E.letter && at < E.letter + E.letterLen;
  if (at >= E.slip && at < E.slip + 170) { const k = (at - E.slip) / 170; s.ty = k < 0.25 ? -7 : k < 0.55 ? 2.5 : k < 0.8 ? -1 : 0; s.skew = at >= E.slip + 20 && at < E.slip + 85; }
  if (at >= E.sag) {
    const u = at - E.sag;
    s.brass = u < 260 ? lerp(1, 0.55, ease(u / 260)) : u < 330 ? 0.55 : u < 400 ? 0.85 : lerp(0.85, 0.35, ease(clamp((u - 400) / 300)));
    s.picture = lerp(1, 0.82, clamp(u / 800));
  }
  const b0 = E.blow, b1 = b0 + 80, b2 = b1 + 220, b3 = b2 + 220;
  if (at < b0) return s;
  s.out = at >= b2;
  if (at < b1) { s.filter = 'brightness(1.3) contrast(1.1) blur(.4px)'; s.doors = 0.62; }
  else if (at < b2) {   // squeezed to a line
    const k = easeIn((at - b1) / 220);
    s.sy = lerp(1, 0.004, k); s.sx = lerp(1, 1.015, k); s.filter = `brightness(${lerp(1.6, 3, k)}) blur(${lerp(0.4, 1.2, k)}px)`; s.doors = 0.62;
    s.beam = clamp(k * 1.6); s.bw = width * s.sx; s.bh = Math.max(3, height * s.sy * 0.9); s.picture = 1 - k * 0.6;
  } else if (at < b3) {   // squeezed to a dot
    const k = easeIn((at - b2) / 220);
    s.sy = 0.004; s.sx = lerp(1.015, 0.004, k); s.picture = 0; s.beam = 1; s.bw = Math.max(7, width * s.sx); s.bh = lerp(3, 7, k); s.doors = lerp(0.62, 1, clamp((at - b2) / 150));
  } else {   // afterglow
    const k = clamp((at - b3) / (E.rest - b3));
    s.picture = 0; s.scan = 0; s.vig = 0; s.grain = 0; s.beam = 1 - ease(k); s.bw = lerp(7, 4, k); s.bh = s.bw;
    if (at < E.rest) { s.sx = 0.004; s.sy = 0.004; }   // at rest the hidden drawing is its own size again, so it measures true
  }
  return s;
}

/** The grain: six fixed frames of noise, the same every time, so the ending can be filmed and checked. */
function grainFrames(ctx: CanvasRenderingContext2D, w: number, h: number): ImageData[] {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: 6 }, () => {
    const im = ctx.createImageData(w, h), d = im.data;
    for (let i = 0; i < d.length; i += 4) { const v = rnd() * 255; d[i] = v * 0.8; d[i + 1] = v; d[i + 2] = v * 0.95; d[i + 3] = rnd() < 0.5 ? 255 : 0; }
    return im;
  });
}

/** The drawing is a portion of the screen, the room round it (Nick, Dec 1): 75% of the window's height (810 x 648 at 1536 x 864), never wider than the window. At the shared splash size its 17-unit tags would be about 8 px at 1366 x 768, so Flux takes this much (the sheet's guard 2: no word under 10 px, held by the labels' own floor). */
// D1: the share of the WINDOW (not the drawing) each door is raised, and moved toward its own edge (Nick, Dec 6: 5 to 10% each way; 8% for the first frames), and the gap between the pair at rest
export const DOOR_UP = 0.08, DOOR_OUT = 0.08, DOOR_GAP = 72, DOOR_EDGE = 8;
export function fluxBoxFor(vw: number, vh: number) {
  const s = Math.min(vw / 1350, (vh * 0.75) / 1080), width = 1350 * s, height = 1080 * s;
  return { width, height, inkW: width, inkH: height };
}

// ---- THE RUN (once per app load; held in memory, never stored) ----
let running = false, startAt = 0, endedAt = 0, frozen: number | null = null, wantCompose = false, seekHere: ((ms: number) => void) | null = null;
let chosen = false;   // she has pressed a door: the glitches are over for this app load
const subs = new Set<() => void>();
const tell = () => subs.forEach((f) => f());
export function beginFluxRun(): void { running = true; startAt = performance.now(); frozen = null; chosen = false; tell(); }
export function finishFluxRun({ compose = false }: { compose?: boolean } = {}): void { if (compose) wantCompose = true; endedAt = performance.now() - startAt; running = false; tell(); }
/** The moment of the ending the front door still has to play: the splash hands over at 3.735 s, the ending runs to 7.4 s. A skip (the run ended before the doors) plays none. */
function tailAt(): number | null { const at = performance.now() - startAt; return endedAt >= FIVE_DONE && at < FIVE_END ? at : null; }
export function takeFluxCompose(): boolean { const w = wantCompose; wantCompose = false; return w; }
export function onFluxRun(fn: () => void): () => void { subs.add(fn); return () => { subs.delete(fn); }; }
export function useFluxRunning(): boolean { return useSyncExternalStore(onFluxRun, () => running, () => false); }
// test seam (the page's own paint(ms)): holds the drawing at a moment, on the splash and then on the front door. Past DONE it ends the run as the clock would.
if (typeof window !== 'undefined') (window as unknown as { wrizoFluxSplash?: unknown }).wrizoFluxSplash = { DONE: FIVE_DONE, END: FIVE_END, seek: (ms: number) => { frozen = ms; seekHere?.(ms); }, glitches: (n: number) => screenGlitches(E.rest + n * 24000).slice(0, n) };

export interface FluxFiveProps {
  mode: 'splash' | 'door' | 'still';
  width: number;
  height: number;
  authed?: boolean | null;
  /** door: the session has answered, so the doors can be pressed */
  ready?: boolean;
  onFloorReached?: () => void;
  onLogin?: () => void;
  onCompose?: () => void;
  onResume?: () => void;
}

export function FluxFive({ mode, width, height, authed = null, ready = false, onFloorReached, onLogin, onCompose, onResume }: FluxFiveProps) {
  const { t } = useDeskLexicon();
  const met = useFluxMetrics();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const grain = useRef<{ key: string; frames: ImageData[] } | null>(null);
  const said = useRef(new WeakMap<Element, string>());
  const floorRef = useRef(onFloorReached);
  floorRef.current = onFloorReached;
  const front = mode !== 'splash' || (typeof location !== 'undefined' && /^#?\/?$/.test(location.hash));
  const doors = front;
  const live = mode === 'door' && ready;
  // D1 (FIX; Nick, Dec 6: Flux's doors are Start Writing and Resume Writing, the words of every other front door): the words come from authDoorStart / authDoorResume; the brackets and capitals stay this drawing's
  //> const words = { wiring: t('splashWiringIn').toUpperCase(), tagline: t('splashTagline').toUpperCase(), login: `[ ${t('authSignIn').toUpperCase()} ]`, compose: `[ ${t('splashDoorCompose').toUpperCase()} ]`, resume: `[ ${t('splashDoorResume').toUpperCase()} ]`, lines: LINES.map((k) => t(k).toUpperCase()) };   // SUPERSEDED, kept verbatim: [ LOG IN ] / [ COMPOSE ] / [ RESUME ]
  //> const words = { ...login: `[ ${t('authDoorResume').toUpperCase()} ]`, compose: `[ ${t('authDoorStart').toUpperCase()} ]`, resume: `[ ${t('authDoorResume').toUpperCase()} ]` };   // SUPERSEDED by v6.4 (Dec 9): [ START WRITING ] / [ RESUME WRITING ] stay the words of every other front door and of the sign-in pop-out
  // (Dec 16, Nick 2:04 pm: Flux's doors say Enter and Reboot, its own authDoorStart and authDoorResume; splashFluxLaunch and splashFluxReload are unread)
  const words = { wiring: t('splashWiringIn').toUpperCase(), tagline: t('splashTagline').toUpperCase(), login: `[ ${t('authDoorResume').toUpperCase()} ]`, compose: `[ ${t('authDoorStart').toUpperCase()} ]`, resume: `[ ${t('authDoorResume').toUpperCase()} ]`, lines: LINES.map((k) => t(k).toUpperCase()) };
  const wordsRef = useRef(words);
  wordsRef.current = words;
  const authedRef = useRef(authed);
  authedRef.current = authed;
  // D1, THE DOORS' PLACE (the Wrizors' v6.1, doors-01 and doors-02; Nick, Dec 6: "move the two buttons up 5-10%, and toward their respective edges 5-10%"; Fable: 8% both ways for the first frames): the pair stands in one band under the drawing, centred on its axis
  // with the words' own widths (72 apart), START WRITING on the left and RESUME WRITING on the right; each is then raised by DOOR_UP of the window's height and moved toward its own edge by DOOR_OUT of the window's width.
  // The drawing does not move; the doors are their own layer and may stand outside its box.
  const [win, setWin] = useState(() => ({ w: typeof window === 'undefined' ? 1366 : window.innerWidth, h: typeof window === 'undefined' ? 768 : window.innerHeight }));
  useEffect(() => {
    const f = () => setWin({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', f);
    return () => window.removeEventListener('resize', f);
  }, []);
  const [reach, setReach] = useState({ start: 0, right: 0 });   // the two doors' full words, measured in the drawing's own units
  const measureRef = useRef<SVGGElement | null>(null);

  // ---- paint one moment of the run, on the elements (60 frames a second never go through React) ----
  const paint = (at: number) => {
    const root = rootRef.current;
    if (!root) return;
    const w = wordsRef.current, end = endingAt(at, !getWritingSettings().flicker, width, height);
    const chars: (string | null)[] = [], code: boolean[] = [];
    for (let i = 0; i < 4; i += 1) {
      const s0 = T.boot + i * T.step;
      if (at < s0) { chars.push(null); code.push(false); }
      else if (at < s0 + T.n * T.sw) { chars.push(GLYPHS[(i * 7 + Math.floor((at - s0) / T.sw) * 3 + 2) % GLYPHS.length]); code.push(true); }
      else { chars.push(WORD[i]); code.push(false); }
    }
    if (end.letter) { chars[2] = '|'; code[2] = true; }
    const mark = root.querySelector('[data-flux-mark]');
    if (mark) paintFluxMark(mark, chars, code, true, at >= T.sig && at < T.sig + 420 ? { mode: 'signal', g: at - T.sig, letter: 0 } : null);
    const write = (el: Element | null, v: string) => { if (el) el.textContent = v; };
    const look = (sel: string) => root.querySelector<HTMLElement>(sel);
    write(root.querySelector('[data-flux-tagline]'), w.tagline.slice(0, Math.max(0, Math.min(w.tagline.length, Math.floor((at - T.tag) / T.tch) + 1))));
    root.querySelectorAll<SVGGElement>('[data-flux-tile]').forEach((g, k) => {
      const on = at >= T.tiles + k * 45;
      g.querySelector('rect')?.setAttribute('stroke', on ? FX.mid : FX.hair2);
      g.querySelector('text')?.setAttribute('fill', on ? FX.ink : FX.mid);
    });
    const brass = end.brass < 1 ? end.brass.toFixed(3) : '';
    root.querySelectorAll<SVGPathElement>('[data-flux-wire]').forEach((p, k) => {
      p.setAttribute('stroke-dashoffset', (1 - clamp((at - WIRES[k][2]) / WIRES[k][3])).toFixed(4));
      p.style.opacity = end.stutter && (WIRES[k][0] === 'bus2' || WIRES[k][0] === 'out') ? '0' : brass;
    });
    const cursor = root.querySelector<SVGElement>('[data-flux-cursor]');
    if (cursor) cursor.style.opacity = brass;
    root.querySelectorAll('[data-flux-dot]').forEach((c, k) => c.setAttribute('fill', at >= DOTS[k][2] && !(end.wrong && k === 9) ? FX.brass : FX.hair2));
    root.querySelectorAll('[data-flux-node]').forEach((g, k) => {
      const on = at >= NODES[k][1];
      g.querySelector('rect')?.setAttribute('stroke', on ? FX.mid : FX.hair2);
      g.querySelector('[data-name]')?.setAttribute('fill', on && !(end.wrong && NODES[k][0] === 'feedback') ? FX.ink : FX.mid);
    });
    write(root.querySelector('[data-f5-looptag]'), end.garble ? LOOP_TAG.slice(0, 7) + Array.from({ length: 4 }, (_, i) => GLYPHS[(i * 7 + 6 + Math.floor(at / 45)) % GLYPHS.length]).join('') : LOOP_TAG);
    // the doors type; once they are live their words are paintGlitches' (whole, or mid-switch)
    if (at < FIVE_DONE) {
      const typed = Math.max(0, Math.floor((at - T.doors) / T.dch) + 1);
      say(root.querySelector('[data-flux-door=login] .cmd, [data-flux-door=resume] .cmd'), (authedRef.current ? w.resume : w.login).slice(0, typed));
      say(root.querySelector('[data-flux-door=compose] .cmd'), w.compose.slice(0, typed));
    }
    root.querySelectorAll<SVGPathElement>('[data-f5-link]').forEach((l, i) => {
      const on = at >= T.tiles + (i + 1) * 45, hot = on && Math.abs((((at - T.tiles) % PULSE) / PULSE) * 5 - i - 0.5) < 0.6;
      l.setAttribute('opacity', on ? '1' : '0'); l.setAttribute('stroke', hot ? PALE : FX.brass); l.setAttribute('stroke-width', hot ? '4' : '3');
      l.style.opacity = end.brass < 1 ? end.brass.toFixed(3) : '';
    });
    write(root.querySelector('[data-status-a]'), at >= T.sig ? '' : w.wiring);
    write(root.querySelector('[data-status-b]'), at >= T.sig ? '' : ` // ${w.lines[Math.min(3, Math.floor(at / 950))]}`);
    root.querySelector('[data-f5-lone]')?.setAttribute('opacity', end.lone ? '0.9' : '0');
    // THE ENDING, on the picture's own layers: the doors are not in them
    const screen = look('[data-f5-screen]'), picture = look('[data-f5-picture]'), scale = width / 1350;
    if (screen) {
      screen.style.transform = end.ty || end.sx !== 1 || end.sy !== 1 ? `translateY(${end.ty * scale}px) scale(${end.sx},${end.sy})` : '';
      screen.style.filter = end.filter;
    }
    if (picture) picture.style.opacity = String(end.picture);
    root.querySelector('[data-f5-body]')?.setAttribute('display', end.picture > 0 ? 'inline' : 'none');
    root.querySelector('[data-f5-skew]')?.setAttribute('display', end.skew ? 'inline' : 'none');
    const set = (sel: string, opacity: number) => { const el = look(sel); if (el) el.style.opacity = String(opacity); return el; };
    set('[data-f5-scan]', end.scan);
    set('[data-f5-vig]', end.vig);
    const roll = set('[data-f5-roll]', end.roll === -1 ? 0 : 1);
    if (roll && end.roll !== -1) roll.style.top = `${end.roll}%`;
    const canvas = set('[data-f5-grain]', end.grain) as HTMLCanvasElement | null;
    const ctx = end.grain > 0 ? canvas?.getContext('2d') : null;
    if (canvas && ctx) {
      const key = `${canvas.width}x${canvas.height}`;
      if (grain.current?.key !== key) grain.current = { key, frames: grainFrames(ctx, canvas.width, canvas.height) };
      ctx.putImageData(grain.current.frames[Math.floor(at / 60) % 6], 0, 0);
    }
    const beam = set('[data-f5-beam]', end.beam);
    if (beam) { beam.style.width = `${end.bw}px`; beam.style.height = `${end.bh}px`; }
    set('[data-f5-doors]', end.doors);
    // the room goes darker as the picture goes (`data-out`; the splash's veil and the front door read it)
    root.toggleAttribute('data-out', end.out);
    paintGlitches(at);
  };
  // a live door's words are written only when they change, so nothing is swapped out from under her press
  const say = (el: Element | null, v: string) => { if (el && said.current.get(el) !== v) { said.current.set(el, v); el.textContent = v; } };
  // the at-rest frame behind the sign-in pop-out never glitches, nor anything once she has pressed a door
  const quiet = () => mode === 'still' || chosen || unmoving();
  const paintGlitches = (at: number) => {
    const root = rootRef.current;
    if (!root) return;
    const w = wordsRef.current, off = quiet();
    if (at >= FIVE_DONE) {
      ([['compose', '[data-flux-door=compose] .cmd', w.compose], ['right', '[data-flux-door=login] .cmd, [data-flux-door=resume] .cmd', authedRef.current ? w.resume : w.login]] as const).forEach(([door, sel, word], j) => {
        const el = root.querySelector<SVGTextElement>(sel);
        if (!el) return;
        const p = off ? null : doorSwitch(at, door);
        if (p === null) { say(el, word); el.removeAttribute('dx'); el.style.fill = ''; return; }
        const keep = Math.floor(Math.max(0, (p - 0.55) / 0.45) * word.length);   // all of it switches, then it resolves left to right
        say(el, word.slice(0, keep) + scramble(word.slice(keep), at, j + 5));
        el.setAttribute('dx', ((hash(Math.floor(at / 33) + j) - 0.5) * 6).toFixed(1));
        el.style.fill = p < 0.5 ? '#C6FF00' : '';
      });
    }
    const stage = root.querySelector<HTMLElement>('[data-f5-stage]'), lines = root.querySelector<HTMLElement>('[data-f5-glitch]');
    if (!stage || !lines) return;
    const g = off ? undefined : screenGlitch(at);
    if (!g) { stage.style.transform = ''; stage.style.filter = ''; lines.style.display = 'none'; return; }
    const [t0, len, weight] = g, k = (at - t0) / len, faint = weight < 0.3;
    const f = Math.floor(at / 50) + t0, amp = (k < 0.2 ? 1 : 1 - (k - 0.2) / 0.8) * weight;   // hits, then lets go
    const split = (2 + hash(f + 3) * 3) * amp;
    stage.style.transform = `translateX(${((hash(f) - 0.5) * 10 * amp).toFixed(1)}px) skewX(${((hash(f + 9) - 0.5) * 1.2 * amp).toFixed(2)}deg)`;
    stage.style.filter = `drop-shadow(${split.toFixed(1)}px 0 rgba(255,40,96,${faint ? 0.18 : 0.35})) drop-shadow(${(-split).toFixed(1)}px 0 rgba(var(--flux-glow-rgb),${faint ? 0.2 : 0.4})) contrast(${(1 + 0.1 * amp).toFixed(3)})`;
    lines.style.display = 'block';
    lines.style.opacity = faint ? '0.14' : '0.6';
    Array.from(lines.children as HTMLCollectionOf<HTMLElement>).forEach((b, i) => {
      b.style.display = hash(f * 13 + i) < 0.2 + 0.4 * amp ? 'block' : 'none';
      b.style.top = `${(hash(f * 7 + i * 3) * 96).toFixed(1)}%`;
      b.style.height = `${(0.15 + hash(f + i * 5) * 0.9 * amp).toFixed(2)}%`;
      b.style.transform = `translateX(${((hash(f * 3 + i) - 0.5) * 40 * amp).toFixed(0)}px)`;
      b.style.backdropFilter = i % 2 === 0 ? 'hue-rotate(90deg) saturate(2) brightness(1.3)' : 'brightness(1.4)';
      b.style.background = i % 3 === 0 ? 'rgba(var(--flux-glow-rgb),.3)' : i % 3 === 1 ? 'rgba(183,255,60,.2)' : 'rgba(143,180,172,.22)';
    });
  };
  const paintRef = useRef(paint);
  paintRef.current = paint;
  const glitchRef = useRef({ draw: paintGlitches, quiet });
  glitchRef.current = { draw: paintGlitches, quiet };

  // the tagline's place is measured once, on its whole text, so it types in without moving
  useLayoutEffect(() => {
    const tag = rootRef.current?.querySelector<SVGTextElement>('[data-flux-tagline]');
    if (!tag) return;
    tag.textContent = wordsRef.current.tagline; tag.setAttribute('x', '0');
    const len = tag.getComputedTextLength();
    tag.setAttribute('x', (675 - len / 2).toFixed(1));
    paintRef.current(mode === 'splash' ? (frozen ?? performance.now() - startAt) : mode === 'door' ? frozen ?? tailAt() ?? FIVE_END + 1 : FIVE_END + 1);
  }, [met, mode, authed, width]);

  // the run's clock
  useEffect(() => {
    if (mode !== 'splash') return undefined;
    let raf = 0, floored = false;
    const floor = () => { if (!floored) { floored = true; floorRef.current?.(); } };
    const tick = () => {
      raf = 0;
      if (frozen !== null) return;
      const at = performance.now() - startAt;
      paintRef.current(at);
      if (at >= FIVE_DONE) floor();
      if (at >= FIVE_END) return;
      raf = requestAnimationFrame(tick);
    };
    const hold = (ms: number) => { cancelAnimationFrame(raf); raf = 0; paintRef.current(ms); if (ms >= FIVE_DONE) floor(); };
    seekHere = hold;
    if (frozen !== null) hold(frozen); else raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); if (seekHere === hold) seekHere = null; };
  }, [mode]);

  // the front door takes the hand-over at 3.735 s and plays the rest of the ending, then wakes only for a glitch
  useEffect(() => {
    if (mode !== 'door') return undefined;
    let raf = 0, timer = 0, rested = false;
    const base = tailAt() !== null ? startAt : performance.now() - FIVE_END - 1;   // a door met at rest (no run left to finish) counts from the switch-off
    const halt = () => { cancelAnimationFrame(raf); window.clearTimeout(timer); raf = 0; timer = 0; };
    const step = () => {
      halt();
      if (frozen !== null) return;
      const at = performance.now() - base;
      if (at < FIVE_END) { paintRef.current(at); raf = requestAnimationFrame(step); return; }
      if (!rested) { rested = true; paintRef.current(FIVE_END + 1); }
      glitchRef.current.draw(at);
      if (glitchRef.current.quiet()) return;
      const wait = nextGlitch(at) - at;
      if (wait <= 0) raf = requestAnimationFrame(step); else timer = window.setTimeout(step, wait);
    };
    const hold = (ms: number) => { halt(); paintRef.current(ms); };
    seekHere = hold;
    if (frozen !== null) hold(frozen); else raf = requestAnimationFrame(step);
    // a door wears the hover colour for focus that Tab brought, never for the focus it is given
    // (the first Tab only shows the focus she was given on COMPOSE: moving on at once would take it off the page unseen)
    const tabbed = (e: globalThis.KeyboardEvent) => {
      const root = rootRef.current;
      if (e.key !== 'Tab' || !root) return;
      if (!root.hasAttribute('data-tab') && !e.shiftKey && root.querySelector('[data-flux-door=compose]') === document.activeElement) e.preventDefault();
      root.setAttribute('data-tab', '');
    };
    const pointed = () => rootRef.current?.removeAttribute('data-tab');
    window.addEventListener('keydown', tabbed, true); window.addEventListener('pointerdown', pointed, true);
    return () => { halt(); if (seekHere === hold) seekHere = null; window.removeEventListener('keydown', tabbed, true); window.removeEventListener('pointerdown', pointed, true); };
  }, [mode]);

  useMarkIdle(rootRef, 5000, false);   // the mark is gone at rest: nothing is left to glitch

  // focus starts on COMPOSE, once, when the doors are live
  const focused = useRef(false);
  useEffect(() => {
    if (!live || focused.current) return;
    focused.current = true;
    rootRef.current?.querySelector<SVGGElement>('[data-flux-door=compose]')?.focus({ preventScroll: true });
  }, [live]);

  useLayoutEffect(() => {
    const g = measureRef.current;
    if (!g) return undefined;
    const read = () => {
      const a = g.querySelector<SVGTextElement>('[data-m="start"]'), b = g.querySelector<SVGTextElement>('[data-m="right"]');
      const s = a ? a.getComputedTextLength() : 0, r = b ? b.getComputedTextLength() : 0;
      setReach((p) => (Math.abs(p.start - s) < 0.5 && Math.abs(p.right - r) < 0.5 ? p : { start: s, right: r }));
    };
    read();
    const fonts = typeof document !== 'undefined' ? document.fonts : undefined;
    void fonts?.ready.then(read);
    fonts?.addEventListener('loadingdone', read);
    return () => fonts?.removeEventListener('loadingdone', read);
  }, [width, height, doors, words.compose, words.login]);   // eslint-disable-line react-hooks/exhaustive-deps

  // a door pressed: every glitch stops, there and then
  const choose = (fn?: () => void) => { if (!live) return; chosen = true; glitchRef.current.draw(FIVE_END + 1); fn?.(); };
  const press = (fn?: () => void) => () => choose(fn);
  const key = (fn?: () => void) => (e: KeyboardEvent) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault(); e.stopPropagation();
    choose(fn);
  };
  const cmdStyle = { fontFamily: FX_LABEL, fontWeight: 600, fontSize: 'max(26px, calc(12.05px / var(--f5s)))', letterSpacing: '.12em' };
  const k5 = width / 1350, up = (DOOR_UP * win.h) / k5;
  const room = (win.w / 2 - DOOR_EDGE) / k5 - DOOR_GAP / 2 - Math.max(reach.start, reach.right);   // in a narrow window the move outward gives way first, so the longer word still ends DOOR_EDGE px inside the window (Fable, Dec 6, 7:43 pm)
  const out = Math.max(0, Math.min((DOOR_OUT * win.w) / k5, room));   // the window's share, in the drawing's units
  const dy = 1032 - up, xs = 675 - DOOR_GAP / 2 - reach.start - out, xr = 675 + DOOR_GAP / 2 + out;
  const door = (id: 'login' | 'resume' | 'compose', box: readonly [number, number, number, number], cmd: readonly [number, number], label: string, fn?: () => void) => (
    <g key={id} data-flux-door={id} data-wait={live ? undefined : ''} role={mode === 'door' ? 'button' : undefined} tabIndex={mode === 'door' ? (live ? 0 : -1) : undefined} aria-label={mode === 'door' ? label : undefined}
      onClick={press(fn)} onKeyDown={key(fn)} style={{ cursor: live ? 'pointer' : 'default', outline: 'none', pointerEvents: live ? 'auto' : 'none' }}>
      {/* the clear stroke pads the press area by 6 screen px each side, whatever the picture's scale: never under 24 px tall in a small window (Fable, Dec 5, 6:01 pm) */}
      <rect className="hit" x={box[0]} y={box[1]} width={box[2]} height={box[3]} fill="transparent" stroke="transparent" strokeWidth={12} vectorEffect="non-scaling-stroke" />
      <text className="cmd" x={cmd[0]} y={cmd[1]} fill={FX.ink} style={cmdStyle} />
    </g>
  );

  const label = (size: number) => ({ fontFamily: FX_LABEL, fontSize: `max(${size}px, calc(10.05px / var(--f5s)))` });
  const tagStyle = { ...label(17), letterSpacing: '.12em' };
  const subStyle = { ...label(19), letterSpacing: '.14em' };
  const nameStyle = { fontFamily: FX_HEAD, fontWeight: 600, fontSize: 27, letterSpacing: '.08em' };
  const box = (x: number, y: number, w: number, h: number) => <rect x={x} y={y} width={w} height={h} fill={FX.box} stroke={FX.hair2} strokeWidth={3} />;
  const name = (x: number, word: string, y = 551) => <text data-name="" x={x} y={y} textAnchor="middle" fill={FX.mid} style={nameStyle}>{word}</text>;
  const dotsId = `wz-flux5-dots-${mode}`, bodyId = `wz-flux5-body-${mode}`, skewId = `wz-flux5-skew-${mode}`;
  const over: React.CSSProperties = { position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0 };
  const layer: React.CSSProperties = { position: 'absolute', inset: 0, display: 'block', overflow: 'visible' };

  return (
    <div ref={rootRef} className="wz-flux5" role={mode === 'door' ? 'group' : 'img'} aria-label="Wrizo" style={{ ['--f5s' as string]: width / 1350, position: 'relative', width, height } as React.CSSProperties}>
      <div data-f5-stage="" style={{ position: 'absolute', inset: 0 }}>
      <div data-f5-screen="" style={{ position: 'absolute', inset: 0, overflow: 'hidden', transformOrigin: '50% 50%' }}>
      <svg data-f5-picture="" width={width} height={height} viewBox="0 0 1350 1080" aria-hidden="true" style={layer}>
      <defs>
        <pattern id={dotsId} width={30} height={30} patternUnits="userSpaceOnUse"><circle cx={1.5} cy={1.5} r={1.5} fill={FX.hair} /></pattern>
        <clipPath id={skewId}><rect x={-60} y={522} width={1470} height={34} /></clipPath>
      </defs>
      <g data-f5-body="" id={bodyId}>
      <rect x={40} y={40} width={1270} height={1000} fill={`url(#${dotsId})`} opacity={0.55} />
      <path d="M40,80 L40,40 L80,40 M1270,40 L1310,40 L1310,80 M1310,1000 L1310,1040 L1270,1040 M80,1040 L40,1040 L40,1000" fill="none" stroke={FX.hair} strokeWidth={2} />
      <FluxMarkArt met={met} top={150} cap={62} />
      <text data-flux-tagline="" y={262} fill={FX.mid} style={{ ...label(22), letterSpacing: '.3em' }} />
      {TREES.map((d) => <path key={d} d={d} fill="none" stroke={FX.hair} strokeWidth={2} />)}
      {SUBS.map(([word, x, y]) => <text key={word} x={x} y={y} fill={FX.mid} style={subStyle}>{word}</text>)}
      {WIRES.map(([id, d]) => <path key={id} d={d} fill="none" stroke={FX.hair2} strokeWidth={3} strokeLinecap="square" strokeLinejoin="miter" />)}
      {WIRES.map(([id, d]) => <path key={id} data-flux-wire={id} d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1} fill="none" stroke={FX.brass} strokeWidth={4} strokeLinecap="square" strokeLinejoin="miter" />)}
      <text x={70} y={462} fill={FX.cyan} style={tagStyle}>{`N.01 · ${t('splashFluxSource').toUpperCase()}`}</text>
      {TILES.map(([ch, x]) => <g key={ch} data-flux-tile={ch}><rect x={x} y={518} width={44} height={44} fill={FX.box} stroke={FX.hair2} strokeWidth={3} /><text x={x + 22} y={550} textAnchor="middle" fill={FX.mid} style={{ fontFamily: FX_HEAD, fontWeight: 600, fontSize: 28 }}>{ch}</text></g>)}
      {LINKS.map((x) => <path key={x} data-f5-link="" d={`M${x},540 L${x + 6},540`} stroke={FX.brass} strokeWidth={3} opacity={0} />)}
      <text x={400} y={490} fill={FX.cyan} style={tagStyle}>N.02</text>
      <g data-flux-node="text">{box(400, 505, 180, 70)}{name(490, t('splashFluxCodes').toUpperCase())}</g>
      <text x={700} y={490} fill={FX.cyan} style={tagStyle}>N.03</text>
      <g data-flux-node="page">{box(700, 505, 180, 70)}{name(790, t('splashFluxDoc').toUpperCase())}</g>
      <text x={1010} y={444} fill={FX.cyan} style={tagStyle}>N.05 · OUTPUT</text>
      <g data-flux-node="final">{box(1010, 490, 240, 100)}<rect x={1019} y={499} width={222} height={82} fill="none" stroke={FX.hair2} strokeWidth={2} />{name(1130, t('splashFluxShip').toUpperCase())}</g>
      <text data-f5-looptag="" x={600} y={783} fill={FX.cyan} style={tagStyle}>{LOOP_TAG}</text>
      <g data-flux-node="feedback">{box(600, 795, 200, 70)}{name(700, t('splashFluxInput').toUpperCase(), 841)}</g>
      {DOTS.map(([cx, cy]) => <circle key={`${cx},${cy}`} data-flux-dot="" cx={cx} cy={cy} r={6} fill={FX.hair2} />)}
      <text data-flux-status="" x={84} y={1012} fill={FX.mid} style={{ ...label(17), letterSpacing: '.14em' }}><tspan data-status-a="" fill={FX.lime} /><tspan data-status-b="" /></text>
      <rect data-f5-lone="" x={84} y={994} width={12} height={22} fill={FX.lime} opacity={0} />
      </g>
      <g data-f5-skew="" display="none" clipPath={`url(#${skewId})`}><use href={`#${bodyId}`} transform="translate(16,0)" /></g>
      </svg>
      <canvas data-f5-grain="" width={Math.max(1, Math.round(width / 2))} height={Math.max(1, Math.round(height / 2))} style={{ ...over, width: '100%', height: '100%', mixBlendMode: 'screen', imageRendering: 'pixelated' }} />
      <div data-f5-scan="" style={{ ...over, background: 'repeating-linear-gradient(0deg, rgba(0,0,0,.26) 0 1px, transparent 1px 3px)' }} />
      <div data-f5-roll="" style={{ ...over, bottom: 'auto', height: '22%', background: 'linear-gradient(180deg, transparent, rgba(190,235,225,.045) 45%, rgba(190,235,225,.06) 50%, rgba(190,235,225,.045) 55%, transparent)' }} />
      <div data-f5-vig="" style={{ ...over, background: 'radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,.45) 100%)' }} />
      </div>
      <div data-f5-beam="" style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)', borderRadius: '50%', pointerEvents: 'none', opacity: 0, background: `radial-gradient(ellipse at center, #F4FFFB 0%, #E3F1EC 35%, ${BEAM.core} 70%, transparent 100%)`, boxShadow: `0 0 18px ${BEAM.core}, 0 0 46px ${BEAM.halo}` }} />
      <svg data-f5-doors="" width={width} height={height} viewBox="0 0 1350 1080" style={layer}>
      {doors && (
        <Fragment>
          {/* PARKED (D1, Dec 6; the doors stood left and right of the drawing's middle, LOG IN / RESUME at [56, 466] and COMPOSE at [996, 446]):
          authed ? door('resume', [56, 466, 272, 48], [70, 500], t('splashDoorResume'), onResume) : door('login', [56, 466, 272, 48], [70, 500], t('authSignIn'), onLogin)
          door('compose', [996, 446, 268, 48], [1010, 480], t('splashDoorCompose'), onCompose) */}
          {door('compose', [xs - 14, dy - 34, reach.start + 28, 48], [xs, dy], t('authDoorStart'), onCompose)}
          {authed ? door('resume', [xr - 14, dy - 34, reach.right + 28, 48], [xr, dy], t('authDoorResume'), onResume) : door('login', [xr - 14, dy - 34, reach.right + 28, 48], [xr, dy], t('authDoorResume'), onLogin)}
          <g ref={measureRef} visibility="hidden" aria-hidden="true">
            <text data-m="start" x={0} y={0} style={cmdStyle}>{words.compose}</text>
            <text data-m="right" x={0} y={0} style={cmdStyle}>{words.login}</text>
          </g>
        </Fragment>
      )}
      </svg>
      </div>
      {/* the glitch's lines, over the whole window; nothing here is ever pressed */}
      <div data-f5-glitch="" aria-hidden="true" style={{ position: 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none', display: 'none' }}>
        {Array.from({ length: 8 }, (_, i) => <i key={i} style={{ position: 'absolute', left: 0, right: 0, display: 'none' }} />)}
      </div>
    </div>
  );
}
