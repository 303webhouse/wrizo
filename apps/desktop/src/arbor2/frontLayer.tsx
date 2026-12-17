// THE ARBOR FRONT DOOR'S LAYERS, over Nick's drawing in its own coordinates (the canvas, 3374 x 2699 px: the splash box and the front door's box keep its aspect, so a percentage is a point of it).
// SPLASH v2.1 (Nick approved it Dec 16): the rhizome grows over the drawing (splashRhizome.tsx) and, at 3.3 s, when its two runners have reached the logo's corner and the doors', THE LOGO, THE TAGLINE ("For humans
// who write.", EB Garamond, cream) and THE DOORS fade in and rise 6 px over 0.7 s, together. No write-out and no typing. The doors are his own hand, "write" and "resume", each a mask filled cream (brass on hover and
// focus); the words stay in the buttons for screen readers. Signed out, "Create Account" stands under the second door and comes in with them. THE NUDGE (Nick, kept): 5 s after the doors arrive one gentle
// cream -> brass -> cream brightening, then every 30 s; any act stops it for good. Reduced motion: the finished frame at once.
// ONE TIMELINE (this module's `seq`) drives both places: the splash shows it (its hold's floor ends when the doors are in), and the front door shows the same moment in the same rects, so the hand-over is the same
// frame and the brass flash runs on past it. A SKIP (any click, Esc or key on the splash: Splash.tsx) jumps the timeline to its end; Enter asks for Write too. Nothing is stored; window.wrizoArborFront is the
// proofs' read-only view.
import { useEffect, useLayoutEffect, useReducer, useRef, useState, type CSSProperties } from 'react';
import { distractionFreeMarked } from '../store/ambianceDial';
import { useDeskLexicon } from '../store/deskLexicon';
import { INTAKE_GATE } from '../store/intakeGate';
import { hasSignedOutWriting } from '../store/deviceWords';

const CW = 3374, CH = 2699;
export const TOP_LOGO = { x: 543, y: 534, w: 540, h: 240 };          // 1366: the logo box at (470, 232), 100.5 x 44.7
export const TAGLINE = { right: 768, top: 668, size: 86 };           // 1366: its last letter ends at ~x 512, top ~257, 16 px
// L20 (the Wrizors' arbor-lettering-brief §1): about 25% bigger (105 x 46 at 1366, 147 x 65 at 1920), and each moved 14 px outward at 1366 so the two stand apart.
export const DOORS = [
  { id: 'write', x: 2138.75, y: 2236.5, w: 562.5, h: 247 },
  { id: 'second', x: 2808.75, y: 2236.5, w: 562.5, h: 247 },
];
const TAGLINE_TEXT = 'For humans who write.';
const pct = (v: number, of: number) => `${(v / of) * 100}%`;
const place = (r: { x: number; y: number; w: number; h: number }) => ({ left: pct(r.x, CW), top: pct(r.y, CH), width: pct(r.w, CW), height: pct(r.h, CH) });

// ---- THE TIMELINE (ms on performance.now()) ----
const TAGLINE_LEN = TAGLINE_TEXT.length;
/** ms after the run's start: the logo, the tagline and the doors begin at FRONT_MS and take IN_MS; the brass flash is over by END_MS. */
export const RUN = { FRONT_MS: 3300, IN_MS: 700, END_MS: 6800 };
// (sketchDone is the run's start; `on` says it has one - a jump early in a page's life puts the start before performance.now()'s origin)
type Seq = { on: boolean; sketchDone: number; logoStart: number; logoDone: number; tagStart: number; tagDone: number; doorsIn: number; shownAt: number;
  pulses: number[]; acted: boolean; skipped: boolean; wantWrite: boolean; reduced: boolean };
const seq: Seq = { on: false, sketchDone: 0, logoStart: 0, logoDone: 0, tagStart: 0, tagDone: 0, doorsIn: 0, shownAt: 0, pulses: [], acted: false, skipped: false, wantWrite: false, reduced: false };
if (typeof window !== 'undefined') (window as unknown as { wrizoArborFront?: Seq }).wrizoArborFront = seq;
const subs = new Set<() => void>();
const tell = () => subs.forEach((f) => f());
let timers: number[] = [];
let onShown: (() => void) | null = null;
const reducedNow = () => distractionFreeMarked() || (typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const plan = (from: number) => {
  seq.on = true;
  seq.sketchDone = from;
  seq.logoStart = seq.logoDone = seq.tagStart = seq.tagDone = seq.doorsIn = from + RUN.FRONT_MS;
  seq.shownAt = seq.doorsIn + RUN.IN_MS;
};
const arm = () => {
  timers.forEach((t) => window.clearTimeout(t)); timers = [];
  const now = performance.now();
  for (const at of [seq.doorsIn, seq.shownAt]) if (at > now) timers.push(window.setTimeout(tell, at - now + 4));
  timers.push(window.setTimeout(() => { const f = onShown; onShown = null; f?.(); }, Math.max(0, seq.shownAt - now)));
  tell();
};
/** The splash's drawing is up: the run starts; `shown` when the logo, the tagline and the doors are in. */
export function startArborFront(shown: () => void): void {
  onShown = shown;
  if (seq.on) { arm(); return; }
  seq.reduced = reducedNow();
  if (seq.reduced) { finishArborFront(); return; }
  plan(performance.now());
  arm();
}
/** Jump to the finished frame (a skip, or reduced motion): every step done now. `write` = the skip was Enter. */
export function finishArborFront({ write = false }: { write?: boolean } = {}): void {
  const now = performance.now();
  if (write) { seq.wantWrite = true; window.setTimeout(() => window.dispatchEvent(new Event(WANT_WRITE)), 0); }
  if (!seq.on || seq.sketchDone + RUN.END_MS > now) {
    seq.skipped = !seq.reduced;
    plan(now - RUN.END_MS);
  }
  arm();
}
export const WANT_WRITE = 'arbor2-want-write';
/** The front door takes the Write a skip asked for (once). */
export function takeWantWrite(): boolean { const w = seq.wantWrite; seq.wantWrite = false; return w; }
// THE RECORDING'S CLOCK (checks and frames only, in memory, like arbor2Clock): window.wrizoArborFrontClock(ms) holds the timeline at ms after the run's start, so a moment can be read exactly; null gives the real
// clock back. Nothing else uses it.
let clockAt: number | null = null;
/** How far the run has come, in ms. */
export function arborRunAt(): number { return clockAt ?? (seq.on ? performance.now() - seq.sketchDone : 0); }
/** Told when the run starts, is skipped or is held. */
export function watchArborRun(f: () => void): () => void { subs.add(f); return () => { subs.delete(f); }; }
if (typeof window !== 'undefined') (window as unknown as { wrizoArborFrontClock?: (ms: number | null) => number }).wrizoArborFrontClock = (ms) => { clockAt = ms; tell(); return seq.sketchDone; };
type Phase = 'wait' | 'in' | 'shown';
const phaseNow = (): Phase => { const t = arborRunAt(); return !seq.on || t < RUN.FRONT_MS ? 'wait' : t < RUN.FRONT_MS + RUN.IN_MS ? 'in' : 'shown'; };
const useSeq = () => { const [, bump] = useReducer((x: number) => x + 1, 0); useEffect(() => watchArborRun(bump), []); return phaseNow(); };
// the rise is one CSS animation, begun where the clock stands when the phase is entered (so the front door's copy takes it up where the splash left it); a held clock holds it
function useRise(phase: Phase): CSSProperties {
  const key = `${phase}:${clockAt}`;
  const made = useRef<{ key: string; style: CSSProperties } | null>(null);
  if (made.current?.key !== key) {
    made.current = { key, style: { ['--arbor2-in-at' as string]: `${Math.round(RUN.FRONT_MS - arborRunAt())}ms`, ['--arbor2-in-play' as string]: clockAt == null ? 'running' : 'paused' } as CSSProperties };
  }
  return made.current.style;
}

// ---- THE LOGO ----
// r20 (Fable's ruling 3, after r19's 1920 hand-over): the logo's box is placed on WHOLE pixels on the screen, in both places. Its container may
// stand on a fraction (the splash's flex centre, the front door's margins - the same fraction in both), so after layout the box's offset is chosen
// to land it on the same whole pixel in each, and the splash's layer and the front door rasterise it alike. Its size is unchanged.
function useWholePixels(ref: React.RefObject<HTMLDivElement | null>): CSSProperties | null {
  const [at, setAt] = useState<{ left: number; top: number } | null>(null);
  useLayoutEffect(() => {
    const place = () => {
      const el = ref.current, box = el?.parentElement; if (!el || !box) return;
      const b = box.getBoundingClientRect(), u = b.width / CW;
      const left = Math.round(b.left + TOP_LOGO.x * u) - b.left, top = Math.round(b.top + TOP_LOGO.y * u) - b.top;
      setAt((p) => (p && Math.abs(p.left - left) < 0.001 && Math.abs(p.top - top) < 0.001 ? p : { left, top }));
    };
    place();
    addEventListener('resize', place);
    return () => removeEventListener('resize', place);
  });
  return at ? { left: `${at.left}px`, top: `${at.top}px` } : null;
}
function Logo({ phase }: { phase: Phase }) {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const snapped = useWholePixels(boxRef);
  const style = { ...place(TOP_LOGO), ...(snapped ?? {}) };
  return (
    <div ref={boxRef} className="arbor2-top-logo" data-writing={phase === 'wait' ? 'wait' : 'still'} style={style}>
      <svg className="arbor2-splash-logo-svg arbor2-top-svg" viewBox="0 0 900 400" preserveAspectRatio="xMidYMid meet">
        <image className="arbor2-top-still" href="/brand/arbor2/wrizo-logo-night.png" x="0" y="0" width="900" height="400" />
      </svg>
    </div>
  );
}

// ---- THE TAGLINE ----
function Tagline({ phase }: { phase: Phase }) {
  return (
    <div className="arbor2-top-tagline" data-state={phase === 'wait' ? 'wait' : 'done'} data-typed={phase === 'wait' ? 0 : TAGLINE_LEN} style={{ right: pct(CW - TAGLINE.right, CW), top: pct(TAGLINE.top, CH) }}>
      {TAGLINE_TEXT}
    </div>
  );
}

// Arbor's doors say Write and Resume (Nick, Dec 16; the other themes' say New and Continue), drawn from his own hand: public/brand/arbor2/hand/arbor-hand-write.png and arbor-hand-resume.png, used as they are.
type Door = { word: string; cls: string; disabled: boolean; onClick: () => void };

// ---- THE DOORS ----
// (the Nick walk, Nov 8, Fable's ruling A3: signed in, the doors are Write + Open - main's pair - not r19's Write alone; `authed` null = not
// known yet (the splash before the session answers): the second door waits rather than show the wrong one)
function Doors({ mode, phase, authed, ready, landing, onWrite, onLogin, onCreate, onOpen }: { mode: 'splash' | 'door'; phase: Phase; authed: boolean | null; ready: boolean; landing: boolean; onWrite: () => void; onLogin: () => void; onCreate: () => void; onOpen: () => void }) {
  const { t } = useDeskLexicon();
  const rise = useRise(phase);
  const [pulse, setPulse] = useState(0);
  // THE NUDGE (Nick, kept, via Fable Nov 4): 5 s after the doors arrive, then every 30 s; any act of the writer stops it for good. The front door only.
  const armed = useRef(false);
  useEffect(() => {
    if (mode !== 'door' || phase === 'wait' || seq.reduced || seq.acted || armed.current) return undefined;
    armed.current = true;
    const ts: number[] = [];
    const fire = () => { if (seq.acted) return; seq.pulses.push(performance.now()); setPulse((p) => p + 1); ts.push(window.setTimeout(fire, 30000)); };
    ts.push(window.setTimeout(fire, Math.max(0, seq.doorsIn + 5000 - performance.now())));
    const act = () => { seq.acted = true; ts.forEach((x) => window.clearTimeout(x)); };
    window.addEventListener('keydown', act, true); window.addEventListener('pointerdown', act, true);
    return () => { armed.current = false; ts.forEach((x) => window.clearTimeout(x)); window.removeEventListener('keydown', act, true); window.removeEventListener('pointerdown', act, true); };
  }, [mode, phase === 'wait']);   // eslint-disable-line react-hooks/exhaustive-deps
  const doors: Door[] = [
    { word: t('authDoorWrite'), cls: 'wz-arrival-write', disabled: mode === 'splash' || !ready || landing, onClick: onWrite },
    ...(authed === true ? [{ word: t('splashDoorResume'), cls: 'wz-arrival-open', disabled: mode === 'splash' || !ready || landing, onClick: onOpen }]
      : authed === false ? [{ word: t('splashDoorResume'), cls: 'wz-arrival-signin', disabled: mode === 'splash' || !ready, onClick: onLogin }] : []),
  ];
  return (
    <div className="arbor2-front-doors" data-phase={phase} data-pulse={pulse} data-mode={mode} data-reduced={seq.reduced ? 'true' : undefined} style={rise}>
      {doors.map((d, i) => (
        <button key={d.cls} type="button" className={`arbor2-door ${d.cls}`} data-door={DOORS[i].id} disabled={d.disabled} tabIndex={mode === 'splash' ? -1 : undefined} onClick={d.onClick}
          style={{ ...place(DOORS[i]), ['--arbor2-door-i' as string]: String(i) } as CSSProperties}>
          {/* keyed by the pulse, so each nudge plays once from a fresh element */}
          <span key={pulse} className="arbor2-door-hand"><span className="arbor2-door-word">{d.word}</span></span>
        </button>
      ))}
      {/* §2: signed out only, under the second door; it opens the sign-in pop-out on its create-an-account face (nothing new for sign-up) */}
      {/* Nick's ruling 8 (Dec 5, Fable Dec 6): with the intake on, the way to a new account is Start Writing, so the link is not drawn */}
      {/* ...except on a device that holds Pages she wrote signed out, where it is how she keeps them (FIX, Dec 17) */}
      {authed === false && (!INTAKE_GATE || hasSignedOutWriting()) && (
        <button type="button" className="arbor2-door-create" disabled={mode === 'splash' || !ready} tabIndex={mode === 'splash' ? -1 : undefined} onClick={onCreate}
          style={{ left: pct(DOORS[1].x + DOORS[1].w / 2, CW), top: pct(DOORS[1].y + DOORS[1].h, CH), ['--arbor2-door-i' as string]: '1' } as CSSProperties}>
          <span>{t('authDoorCreate')}</span>
        </button>
      )}
    </div>
  );
}

/** The front door's layers in the drawing's box: on the splash (`mode='splash'`, the logo written out, the doors shown but not pressed) and on
 *  the front door (`mode='door'`, the same frame, the doors live). width = the drawing's box width (its height keeps the canvas's aspect). */
// part: 'all' (the splash), or the front door's two halves - 'top' (the logo and the tagline, inside the drawing's aria-hidden box) and 'doors'
// (the doors, in a twin box screen readers see)
export function ArborFront({ mode, part = 'all', width, authed = false, ready = false, landing = false, onWrite = () => {}, onLogin = () => {}, onCreate = () => {}, onOpen = () => {} }: {
  mode: 'splash' | 'door'; part?: 'all' | 'top' | 'doors'; width: number; authed?: boolean | null; ready?: boolean; landing?: boolean; onWrite?: () => void; onLogin?: () => void; onCreate?: () => void; onOpen?: () => void;
}) {
  const phase = useSeq();
  const rise = useRise(phase);
  // the front door never waits on a splash that is not there (a reload past the splash, a later visit in the session): the finished frame
  useEffect(() => { if (mode === 'door' && !seq.on && !document.querySelector('.wz-splash')) finishArborFront(); }, [mode]);
  return (
    <div className="arbor2-top" data-mode={mode} data-phase={phase} data-reduced={seq.reduced ? 'true' : undefined} aria-hidden={mode === 'splash' ? 'true' : undefined} style={{ ...rise, ['--arbor2-u' as string]: `${width / CW}px` } as CSSProperties}>
      {part !== 'doors' && <Logo phase={phase} />}
      {part !== 'doors' && <Tagline phase={phase} />}
      {part !== 'top' && <Doors mode={mode} phase={phase} authed={authed} ready={ready} landing={landing} onWrite={onWrite} onLogin={onLogin} onCreate={onCreate} onOpen={onOpen} />}
    </div>
  );
}
