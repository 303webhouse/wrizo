import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useDeskLexicon, type DeskTermId } from '../store/deskLexicon';
import { useTheme } from '../store/theme';
import { SplashMark, prefersReducedMotion } from './SplashMark';
import { isArbor2 } from '../arbor2/flag';
import { ArborFront, startArborFront, finishArborFront } from '../arbor2/frontLayer';
import { FLUX3 } from '../flux3/flag';
import { FX } from '../flux3/fluxMark';
import { beginFluxRun, finishFluxRun, fluxBoxFor } from '../flux3/FluxFive';
import { isNomad } from '../nomad/flag';

// the splash: pointer-events:none so it never eats a keystroke; sized by the ink's bounding box to about a quarter of the screen's area (capped at 60% height, 70% width); per-theme animation; holds until its animation ends and the app is ready; once per app load [Splash §1]

/** The asset's measured ink bounding box inside its own canvas. */
const INK = { w: 3077, h: 2458 };
const CANVAS = { w: 3374, h: 2699 };
const FILL_X = INK.w / CANVAS.w;   // 0.9120
const FILL_Y = INK.h / CANVAS.h;   // 0.9107
const ASPECT = INK.w / INK.h;      // 1.2518

// about a quarter of the screen's area [Splash §2]
const AREA_FRACTION = 0.25;
/** The ink never exceeds this share of the viewport's height / width, so the
 *  blurred app always shows on all four sides. Only bind at extreme shapes
 *  (very wide windows / narrow portrait phones). */
const MAX_INK_HEIGHT_FRACTION = 0.6;
const MAX_INK_WIDTH_FRACTION = 0.7;

// the escape hatch: /auth/me has no time limit, so after this long from mount the hold ends regardless of readiness (once the floor has passed); also the floor's backstop if the animation never signals [Splash §3]
const MAX_HOLD_MS = 10000;

/** The loading line's four per-theme lexicon phrases, and how often they cycle. */
const LOADING_LINE_KEYS: readonly DeskTermId[] = ['splashLoading1', 'splashLoading2', 'splashLoading3', 'splashLoading4'];
const LOADING_LINE_CYCLE_MS = 1400;

let alreadyShown = false;

// NOMAD: an Enter that skipped the splash asks the front door to write (components/Arrival.tsx takes it once it can)
export const NOMAD_WANT_WRITE = 'nomad-want-write';
let nomadWantsWrite = false;
export function takeNomadWrite(): boolean { const w = nomadWantsWrite; nomadWantsWrite = false; return w; }

/** The capture-pass override (test speed — e.g. '50' to skip past the splash
 *  fast), read at call time. `null` in every real launch, which is what lets
 *  `holdMs()` fall through to the backstop instead. */
function holdOverrideMs(): number | null {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem('wrizo-splash-hold') : null;
    const n = raw === null ? NaN : Number(raw);
    return Number.isFinite(n) && n > 0 ? n : null;
  } catch {
    return null;
  }
}

/** The floor's own backstop timer value: the override if a capture pass set
 *  one, else MAX_HOLD_MS (see its own comment — this almost never actually
 *  fires; SplashMark's `onFloorReached` is the normal trigger). */
function holdMs(): number {
  return holdOverrideMs() ?? MAX_HOLD_MS;
}

/** Test-only seam (round 4's own ceiling check): forces `ready` to read as false
 *  regardless of the real prop, so a harness can prove the ceiling fires without
 *  actually hanging a network call. Unset in every real launch. */
function forcedNotReady(): boolean {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem('wrizo-splash-force-not-ready') === '1';
  } catch {
    return false;
  }
}

/** ARBOR v2 MOCKUP r20 (Fable's ruling 3): under the flag the drawing's box takes EVEN whole sizes, so centred (the splash's flex, the front door's
 *  margins) it starts on a whole pixel in both places and the logo inside lands on the same whole pixel in each. */
export function arborBoxFor(vw: number, vh: number) { const b = splashSizeFor(vw, vh); return { ...b, width: 2 * Math.round(b.width / 2), height: 2 * Math.round(b.height / 2) }; }
export function splashSizeFor(vw: number, vh: number) {
  const byArea = Math.sqrt(vw * vh * AREA_FRACTION * ASPECT);
  const inkW = Math.min(byArea, vh * MAX_INK_HEIGHT_FRACTION * ASPECT, vw * MAX_INK_WIDTH_FRACTION);
  const inkH = inkW / ASPECT;
  return { width: inkW / FILL_X, height: inkH / FILL_Y, inkW, inkH };
}

// (ARBOR v2 MOCKUP, the Nick walk Nov 8, Fable's ruling A3: `authed` lets the Arbor splash draw the doors the front door will show - true / false,
// or null while the session has not answered; unused off the flag)
export function Splash({ ready, authed = null }: { ready: boolean; authed?: boolean | null }) {
  // the flag and data-splash-hold are read during the first render, not in an effect, so no frame paints a splash about to retract or a front door about to hide [Splash §4]
  const [live, setLive] = useState(() => {
    if (alreadyShown) return false;
    alreadyShown = true;
    if (typeof document !== 'undefined') document.documentElement.dataset.splashHold = 'true';
    return true;
  });
  const [leaving, setLeaving] = useState(false);
  const [box, setBox] = useState(() => (typeof window === 'undefined'
    ? { width: 0, height: 0 }
    : splashSizeFor(window.innerWidth, window.innerHeight)));
  const [lineIndex, setLineIndex] = useState(0);
  const goneRef = useRef(false);
  // The floor (holdMs()) and readiness (the `ready` prop) each end the hold only
  // together — neither alone. Refs, not state: the timer's own closure and the
  // ready-effect below both need the OTHER condition's latest value without
  // re-running the mount effect (which would restart the timer and the
  // listeners on every authState change).
  const floorPassedRef = useRef(false);
  const ceilingPassedRef = useRef(false);
  const readyRef = useRef(ready);
  readyRef.current = ready && !forcedNotReady();
  const { t } = useDeskLexicon();
  const theme = useTheme();
  // Checked once per mount (the same one-shot idiom this codebase already
  // uses — HomeFlow.tsx/RhizomeField.tsx/UnlockCeremony.tsx — nobody flips
  // the OS setting mid-splash), not a reactive subscription.
  const [reduced] = useState(prefersReducedMotion);
  // FLUX'S SPLASH, v5 (S5): under the redesign's flag the run ends on the front door's own finished frame. Reduced motion has no run at all: the finished frame at once.
  const fluxFive = FLUX3 && theme === 'flux';
  const [fluxRun] = useState(() => { const on = live && fluxFive && !reduced; if (on) beginFluxRun(); return on; });
  useLayoutEffect(() => {
    if (!live || !fluxFive || !reduced) return;
    goneRef.current = true;
    delete document.documentElement.dataset.splashHold;
    setLive(false);
  }, [live, fluxFive, reduced]);

  // SplashMark's timeline calls this once, at its hold point; refs keep its identity stable so SplashMark's mount effect never re-runs [Splash §5]
  const tryEndRef = useRef<(() => void) | null>(null);
  const onFloorReached = useCallback(() => {
    floorPassedRef.current = true;
    tryEndRef.current?.();
  }, []);
  // ARBOR v2 MOCKUP r19 (spec draft 38 §12c; Fable, Nov 4): in Arbor the sketch's end starts the front door's order (the logo, the typed tagline,
  // the doors: src/arbor2/frontLayer.tsx), and the hold's floor ends when the doors are in (~7.8 s at 1366, inside the 10 s ceiling).
  const arborFront = isArbor2() && theme === 'plateau';
  const arborFloor = useCallback(() => startArborFront(onFloorReached), [onFloorReached]);
  // NOMAD (splash v4): behind the gate its finished frame is the front door, so on '/' it hands over in the same box with no fade, and any click or key skips to it
  const nomadFront = (isNomad() && theme === 'nomad') || theme === 'volant';   // (Fugue's splash hands over in the same way: its last frame is the front door)
  // MACHINA (Nick, Nov 9, 6:44 pm: "A click or any key during the run skips to the finished frame. Enter means Write at any moment"): the same hand-over as Nomad's (components/MachinaFront.tsx)
  const ownFront = nomadFront || theme === 'machina';

  useEffect(() => {
    if (!live) return undefined;

    const resize = () => setBox((isArbor2() && theme === 'plateau' ? arborBoxFor : splashSizeFor)(window.innerWidth, window.innerHeight));
    resize();

    const tryEnd = () => {
      if (goneRef.current || !floorPassedRef.current) return;
      if (!readyRef.current && !ceilingPassedRef.current) return;
      goneRef.current = true;
      delete document.documentElement.dataset.splashHold;
      // FLUX v5: on the front door the finished frame is handed over in the same box, with no fade; over a page the splash leaves as it always has
      if (fluxRun) { finishFluxRun(); if (/^#?\/?$/.test(location.hash)) { setLive(false); return; } }
      if (ownFront && /^#?\/?$/.test(location.hash)) { setLive(false); return; }
      setLeaving(true);
    };
    tryEndRef.current = tryEnd;

    // these listeners no longer end the hold: the floor flips floorPassedRef, and tryEnd ends it once the floor and readiness (or the ceiling) hold [Splash §6]
    const hold = window.setTimeout(() => { floorPassedRef.current = true; tryEnd(); }, holdMs());
    const ceiling = window.setTimeout(() => { ceilingPassedRef.current = true; tryEnd(); }, MAX_HOLD_MS);
    const lineCycle = window.setInterval(() => setLineIndex((i) => (i + 1) % LOADING_LINE_KEYS.length), LOADING_LINE_CYCLE_MS);

    // PASSIVE, non-capturing, on window — kept for the same reason they always
    // existed: proof that input reaches the app untouched while the splash is
    // live (S2/S3's own claim). They observe and leave; they never dismiss
    // anything now, never `preventDefault`, never capture, never consume.
    const noop = () => {};
    // ARBOR v2 MOCKUP r19 - THE SPLASH IS ALWAYS SKIPPABLE (Fable, Nov 4): any click, Esc or key jumps to the finished frame with the doors -
    // the splash goes at once, ready or not (the front door's own boot state takes over); Enter = Write at any moment. Arbor only.
    const skip = (e: Event) => {
      if ((!arborFront && !fluxRun && !ownFront) || goneRef.current) return;
      if (ownFront && !/^#?\/?$/.test(location.hash)) return;   // over a page these two leave as they always have
      // (r20, main's splash law - "a writer who opens Wrizo and immediately types must not have that first character eaten"): the key is the
      // skip's own only on the front door, where no page waits under the splash; over a page it ends the splash and goes on to the page.
      const front = /^#?\/?$/.test(location.hash);
      const enter = front && e.type === 'keydown' && (e as KeyboardEvent).key === 'Enter';
      if (front) { if (e.type === 'keydown') e.preventDefault(); e.stopImmediatePropagation(); }
      if (ownFront) { if (enter) { nomadWantsWrite = true; window.dispatchEvent(new Event(NOMAD_WANT_WRITE)); } }
      else if (fluxRun) finishFluxRun({ compose: enter }); else finishArborFront({ write: enter });   // FLUX v5: a click or any key skips to the finished frame; Enter means COMPOSE
      goneRef.current = true;
      delete document.documentElement.dataset.splashHold;
      setLive(false);
    };
    if (arborFront || fluxRun || ownFront) { window.addEventListener('pointerdown', skip, true); window.addEventListener('keydown', skip, true); }
    const opts: AddEventListenerOptions = { passive: true, capture: false };
    const events = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const;
    events.forEach((e) => window.addEventListener(e, noop, opts));
    window.addEventListener('resize', resize);

    return () => {
      window.clearTimeout(hold);
      window.clearTimeout(ceiling);
      window.clearInterval(lineCycle);
      events.forEach((e) => window.removeEventListener(e, noop, opts));
      window.removeEventListener('pointerdown', skip, true); window.removeEventListener('keydown', skip, true);
      window.removeEventListener('resize', resize);
      tryEndRef.current = null;
      // Defensive, not the normal path (tryEnd already clears this when leaving
      // starts): an unmount with the hold never having ended must not leave the
      // front door's content hidden forever.
      delete document.documentElement.dataset.splashHold;
    };
  }, [live]);

  // Re-checks the SAME tryEnd condition whenever `ready` flips true — the case
  // where the app becomes ready AFTER the floor has already passed (the mount
  // effect's own timeout already fired and found `readyRef.current` still
  // false back then, so nothing else would ever re-check it). Round 4's own
  // force-not-ready seam applies here too — a test proving the ceiling must not
  // have THIS effect quietly end the hold anyway the moment `ready` turns true.
  useEffect(() => {
    if (!live || !ready || forcedNotReady() || !floorPassedRef.current || goneRef.current) return;
    if (fluxRun || ownFront) { tryEndRef.current?.(); return; }   // FLUX v5, NOMAD and MACHINA: the one hand-over, in tryEnd
    goneRef.current = true;
    delete document.documentElement.dataset.splashHold;
    setLeaving(true);
  }, [ready, live]);

  // The fade-out's end is what unmounts it. Reduced motion zeroes the
  // transition, so `transitionend` may never arrive — hence the timer as the
  // floor. Whichever lands first wins; neither is trusted alone.
  useEffect(() => {
    if (!leaving) return undefined;
    // splash-sweep: the brief's own fade is 0.45s (index.css's .wz-splash-veil/
    // -mark/-loading transitions moved from .38s to match) — this timer stays a
    // touch above it (the same ~40ms buffer the old 380/420 pair kept), the
    // floor this component trusts when reduced motion drops `transitionend`.
    const t = window.setTimeout(() => setLive(false), 490);
    return () => window.clearTimeout(t);
  }, [leaving]);

  if (!live || (fluxFive && reduced)) return null;
  const drawn = fluxFive ? fluxBoxFor(window.innerWidth, window.innerHeight) : box;

  return (
    <div
      className="wz-splash"
      data-leaving={leaving ? 'true' : 'false'}
      data-splash-theme={theme}
      aria-hidden="true"
      // ROUND 5 — `--mark-h` lets index.css's own .wz-splash-loading anchor itself
      // just below the drawing's own measured edge (CSS has no sibling-height
      // combinator), so the loading line can be an absolutely-positioned element,
      // never a flex participant that could shift the drawing off true centre again.
      style={{ ['--mark-h' as unknown as string]: `${drawn.height}px` } as React.CSSProperties}
    >
      <div className="wz-splash-veil" style={fluxFive ? { background: FX.ground } : undefined} />
      <div
        className="wz-splash-mark"
        style={{ width: `${drawn.width}px`, height: `${drawn.height}px` }}
        onTransitionEnd={() => { if (leaving) setLive(false); }}
      >
        <SplashMark theme={theme} reduced={reduced} width={drawn.width} height={drawn.height} authed={authed} onFloorReached={arborFront ? arborFloor : onFloorReached} />
        {/* ARBOR v2 MOCKUP r18 (Nick, via Fable, Nov 3): the logo written out where the drawing's top line stood, the tagline under it (src/arbor2/frontLayer.tsx) */}
        {arborFront && <ArborFront mode="splash" width={box.width} authed={authed} />}
      </div>
      {/* (r16's logo written out in the corner mark's rect moved into the drawing in r18, above) */}
      {/* role=status: announced politely; `key` (the words, so the same line twice stands still) remounts each new line to restart the fade, which reduced motion drops [Splash §7] */}
      {!fluxFive && t(LOADING_LINE_KEYS[lineIndex]) !== '' && (
        <div className="wz-splash-loading" role="status">
          <span key={t(LOADING_LINE_KEYS[lineIndex])} className="wz-splash-loading-text">{t(LOADING_LINE_KEYS[lineIndex])}</span>
        </div>
      )}
    </div>
  );
}

// test seam: the frame pass and splash.mjs read this code's sizing; the floor is measured empirically, not reported [Splash §8]
if (typeof window !== 'undefined') {
  (window as unknown as { wrizoSplash?: unknown }).wrizoSplash = {
    sizeFor: splashSizeFor,
    reset: () => { alreadyShown = false; },
    MAX_HOLD_MS,
    holdMs,
    INK,
    CANVAS,
  };
}
