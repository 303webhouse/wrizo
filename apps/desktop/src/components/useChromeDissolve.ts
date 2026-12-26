import { useCallback, useEffect, useRef, useState } from 'react';
import { useWritingSession } from './WritingSession';
import { useThemePrefs } from '../store/themePrefs';
import { useTheme } from '../store/theme';
import { fadeOutSeconds } from '../store/fluxReadouts';

// Mode-aware editor (Phase 2) — the push-back-to-writing engine. The richer
// successor to useChromeFade's binary recede, matching the prototype
// (apps/desktop/scratch/wrizo-modes-hybrid.html):
//
//   • Dissolve on write   — any keystroke recedes the chrome (rails/format-bar to
//                           a faint floor, top bar to 0%), fading out over ~1.2s.
//   • Return timing FIXED — after writing STOPS, wait 3 min, then fade the chrome
//                           back in slowly over ~2 min. A thinking writer is not
//                           nagged. (No Preview/Real toggle — that was a demo.)
//   • Explicit summon     — lingering at a page EDGE (a brief dwell, so a pointer
//                           passing through doesn't count), pressing Esc, or
//                           tapping outside the text fades chrome back gently
//                           (~0.7s) and cancels the slow timer. Casual pointer
//                           movement over the page does NOT summon — reaching
//                           the chrome should take a little more deliberate
//                           effort than just continuing to write.
//
// The engine drives WritingSession so the global header (App.tsx) recedes in step,
// and writes `--fade-dur` onto the root so CSS can run the slow/fast curves. The
// editor, caret, glow, and progress bar never carry the dissolve class.

const WAIT_MS = 180_000;      // 3-minute pause before chrome returns
const FADE_IN_S = 120;        // ~2-minute slow return
const FADE_OUT_S = 2.8;       // (Arbor's) recede on write/draw - Flux's is quicker, store/fluxReadouts.ts fadeOutSeconds — slow + near-imperceptible (was 1.2, felt abrupt on the Journal pen)
const QUICK_S = 0.7;          // explicit-summon return — gentle, not a snap (was 0.4)
const WAKE_PX = 12;              // a real move of the mouse: this far ...
const WAKE_MS = 400;             // ... inside this long (a bumped desk is a few px and is not it). Read from the pointer events alone: no layout, nothing but arithmetic
// PARKED (TRUST, Dec 18; Nick: "The bars are supposed to come back once the User moves their mouse". The edge dwell, the pointer approach onto a faded bar and the ember dot are gone; any real mouse movement wakes the bars). The former, verbatim:
//> const EDGE_PX = 56;           // reach this close to a viewport edge to summon
//> const EDGE_DWELL_MS = 260;    // must linger at the edge this long — a deliberate reach, not a pass-through
//> // FX5 S8 — a genuine, reproduced-on-trusted-events defect (see this hook's
//> // own onMove comment below for the full diagnosis): a real hand resting at
//> // an edge is not pixel-perfectly still, and every momentary jitter across
//> // the strict EDGE_PX boundary used to cancel the dwell outright, resetting
//> // the clock before it could ever accumulate an uninterrupted run. This is
//> // the grace window a brief excursion OFF the edge gets before the dwell
//> // actually cancels — short enough that a genuine, deliberate move away
//> // still reads as "left" promptly, long enough to absorb ordinary sensor-
//> // noise-scale jitter (found live at a ~3px oscillation, ~60ms apart).
//> const LEAVE_GRACE_MS = 150;

// PARKED (TRUST, Dec 18; Nick: "The bars are supposed to come back once the User moves their mouse". The edge dwell, the pointer approach onto a faded bar and the ember dot are gone; any real mouse movement wakes the bars). The former, verbatim:
//> // a dissolved surface is pointer-events:none and cannot be hovered, so the engine tests the pointer against every dissolving surface's rect; an element with data-open="false" is closed whatever its opacity [useChromeDissolve §1]
//> function overDissolvedChrome(x: number, y: number): boolean {
//>   if (typeof document === 'undefined') return false;
//>   const nodes = document.querySelectorAll<HTMLElement>('.chrome-fade, .desk-dissolve');
//>   for (const el of nodes) {
//>     if (el.dataset.open === 'false') continue; // a genuinely CLOSED local toggle — nothing to reach for, regardless of its ambient opacity
//>     const r = el.getBoundingClientRect();
//>     if (r.width === 0 || r.height === 0) continue; // collapsed — nothing to reach for
//>     if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return true;
//>   }
//>   return false;
//> }

/** Where the live themes' --fade-dur is written instead of <html> (bug #90, the live themes' twin of ARBOR's #80 option (a)): an inherited custom property changed on the root makes every element in the document recompute its style, in the keystroke that starts writing (Machina: 888-984 of 1,945 elements, about half; arbor-keyflip's KF-FLIP and keyflip-live's KL-FLIP read it). The app's own root holds every element that reads it; the Machina nameplate's host (a <body> child) is the one outside it. Read at each write (a host may mount after the stage). A module constant, so a hook's targets keep their identity. */
export const LIVE_FADE_REFS: React.RefObject<HTMLElement>[] = ['root', 'machina2-mockup'].map((id) => ({ get current() { return typeof document === 'undefined' ? null : document.getElementById(id); } }) as React.RefObject<HTMLElement>);

/** Flux's --fade-dur sits on the elements that READ it, through one rule, never on an ancestor: an inherited property written on #root restyled the whole page at the first key (465 elements; keyflip-live KL-FLIP-flux, Fable's bar 400). A rule, so a reader that mounts later has it too. These are every selector that reads var(--fade-dur) outside Arbor's and Machina's own sheets (KL-REACH-flux reads that none is missed). */
const FLUX_FADE_READERS = '.chrome-fade, .mode-dissolve, .desk-dissolve, .brand-mark, .chrome-handle, .wz-sliver-panel, .wz-tutor-panel, .wz-sliver-grip, .wz-tutor-grip';
let fluxFadeRule: CSSStyleRule | null = null;
let fluxFadeValue = '';
function ensureFluxFadeRule(): CSSStyleRule | null {
  if (fluxFadeRule?.parentStyleSheet) return fluxFadeRule;
  const el = document.createElement('style');
  el.setAttribute('data-flux-fade', '');
  document.head.appendChild(el);
  if (!el.sheet) return null;
  el.sheet.insertRule(`:root[data-theme='flux'] :is(${FLUX_FADE_READERS}){}`, 0);
  fluxFadeRule = el.sheet.cssRules[0] as CSSStyleRule;
  fluxFadeValue = '';
  return fluxFadeRule;
}
function writeFluxFade(value: string): boolean {
  if (value === fluxFadeValue) return true;   // noteWrite runs on every key: only a real change touches the sheet
  const rule = ensureFluxFadeRule();
  if (!rule) return false;
  if (value) rule.style.setProperty('--fade-dur', value); else rule.style.removeProperty('--fade-dur');
  fluxFadeValue = value;
  return true;
}

interface Options {
  surface?: string;                       // names the active surface in the session
  // Where --fade-dur is written (defaults to <html>). Pass an array when the
  // engine's own root (e.g. ModeStage's .mode-stage) doesn't cover chrome that
  // lives OUTSIDE it in the DOM (e.g. PageEditor's top bar, a .mode-stage
  // sibling) — every ref in the array gets the same value.
  rootRef?: React.RefObject<HTMLElement> | React.RefObject<HTMLElement>[];
  editorSelector?: string;                 // a tap inside this is writing, not "tap outside"
}

export interface ChromeDissolve {
  dissolved: boolean;
  noteWrite: () => void;          // call on every forward keystroke
  resurface: (quick?: boolean) => void; // force chrome back
}

export function useChromeDissolve({
  surface = 'writing',
  rootRef,
  editorSelector = '.forward-only-editor',
}: Options = {}): ChromeDissolve {
  const { setWriting, beginSession, endSession } = useWritingSession();
  // TH1 Slice 3 — the Fade pref (canon §11). Default 'on' preserves today's
  // shipped behavior exactly; 'off' is a new opt-in that keeps chrome fully
  // surfaced (noteWrite becomes a no-op below) — no chrome ever recedes.
  const { fade } = useThemePrefs();
  const theme = useTheme();   // FLUX V2: the recede is quicker under Flux (fadeOutSeconds)
  const [dissolved, setDissolved] = useState(false);
  const dissolvedRef = useRef(false);
  dissolvedRef.current = dissolved;
  const returnTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // the rule exists before the first key, so that key does not also add a stylesheet
  useEffect(() => { if (theme === 'flux') ensureFluxFadeRule(); }, [theme]);

  const setFadeDur = useCallback((seconds: number | null) => {   // null: taken off again
    if (document.documentElement.getAttribute('data-theme') === 'flux' && writeFluxFade(seconds === null ? '' : `${seconds}s`)) return;
    const refs = Array.isArray(rootRef) ? rootRef : [rootRef];
    const targets = refs.map(r => r?.current).filter((el): el is HTMLElement => !!el);
    for (const el of targets.length ? targets : [document.documentElement]) {
      if (seconds === null) el.style.removeProperty('--fade-dur'); else el.style.setProperty('--fade-dur', `${seconds}s`);
    }
  }, [rootRef]);

  const slow = useRef(false);   // the two-minute return is on its way
  const lengthTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clearTimer = () => {
    if (returnTimer.current) { clearTimeout(returnTimer.current); returnTimer.current = null; }
    if (lengthTimer.current) { clearTimeout(lengthTimer.current); lengthTimer.current = null; }
  };

  const resurface = useCallback((quick = false) => {
    clearTimer();
    const away = dissolvedRef.current || slow.current;
    setDissolved(false);
    if (!away) return;   // the bars are all there: nothing comes back
    dissolvedRef.current = false;
    setFadeDur(quick ? QUICK_S : FADE_IN_S);
    // she is back before the slow return has ended: what is still on its way comes now
    if (quick && slow.current) for (const a of document.getAnimations()) { const ms = Number(a.effect?.getTiming().duration); if (a instanceof CSSTransition && a.transitionProperty === 'opacity' && ms > 5000) a.updatePlaybackRate(ms / (QUICK_S * 1000)); }
    slow.current = !quick;
    // THE LENGTH IS FOR THE BARS THAT COME BACK, NOT FOR WHAT SHE OPENS NEXT (Fable, Dec 25). It stayed on the desk after they were back, and a menu's own opening reads it: every menu took 0.7 s, and after three
    // minutes without a key two minutes, so that a menu she pressed did not seem to open at all. A transition keeps the length it began with, so once they are on their way it is taken off.
    lengthTimer.current = setTimeout(() => { lengthTimer.current = null; setFadeDur(null); }, 400);
  }, [setFadeDur]);

  // A forward keystroke means writing: recede fast, then arm the 3-minute return.
  const noteWrite = useCallback(() => {
    if (fade === 'off') return; // Fade:off — chrome stays fully surfaced, always
    clearTimer();
    slow.current = false;
    dissolvedRef.current = true;
    setFadeDur(fadeOutSeconds(theme, FADE_OUT_S));
    setDissolved(true);
    returnTimer.current = setTimeout(() => { returnTimer.current = null; resurface(false); }, WAIT_MS);
  }, [fade, theme, setFadeDur, resurface]);

  // Keep the global header (and any other session reader) in step.
  useEffect(() => { setWriting(dissolved); }, [dissolved, setWriting]);

  // turning Fade off mid-dissolve resurfaces the chrome at once, not at the next trigger [useChromeDissolve §2]
  useEffect(() => {
    if (fade === 'off' && dissolvedRef.current) resurface(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fade]);

  // Explicit-summon signals. Deliberate reach only: a viewport edge, Esc, or a tap
  // outside the text. Casual movement over the page is ignored (the menus are
  // never a procrastination surface mid-flow). Reaching an edge must LINGER
  // (EDGE_DWELL_MS) before it counts — a pointer merely passing through on its
  // way back to the text shouldn't summon anything; only pausing there (an
  // actual intent to reach for the chrome) does. Esc and a deliberate tap
  // outside the text are already unambiguous acts, so those stay instant.
  useEffect(() => {
    // any real movement of the mouse brings the bars back (Nick, Dec 18). The pointer's last place is kept always, so one long jump counts; the move is judged against where it was when the window of WAKE_MS began.
    let lx = -1, ly = -1, ax = 0, ay = 0, at = 0;
    const onMove = (e: PointerEvent) => {
      const px = lx, py = ly;
      lx = e.clientX; ly = e.clientY;
      if (e.pointerType !== 'mouse' || !(dissolvedRef.current || slow.current)) { at = 0; return; }   // a finger's drag and a pen's hover while she inks are not a mouse waking the bars
      if (!at || e.timeStamp - at > WAKE_MS) { at = e.timeStamp; ax = px < 0 ? e.clientX : px; ay = px < 0 ? e.clientY : py; }
      if (Math.hypot(e.clientX - ax, e.clientY - ay) >= WAKE_PX) { at = 0; resurface(true); }
    };
    const clearDwell = () => { at = 0; };   // an Esc, a press off the text and the focus leaving it start a new window
// PARKED (TRUST, Dec 18; Nick: "The bars are supposed to come back once the User moves their mouse". The edge dwell, the pointer approach onto a faded bar and the ember dot are gone; any real mouse movement wakes the bars). The former, verbatim:
//>     let dwellTimer: ReturnType<typeof setTimeout> | null = null;
//>     let leaveTimer: ReturnType<typeof setTimeout> | null = null;
//>     let inZone = false;
//>     const clearDwell = () => {
//>       if (dwellTimer) { clearTimeout(dwellTimer); dwellTimer = null; }
//>       if (leaveTimer) { clearTimeout(leaveTimer); leaveTimer = null; }
//>       inZone = false;
//>     };
//>     const onMove = (e: PointerEvent) => {
//>       if (!dissolvedRef.current) { clearDwell(); return; }
//>       // FX10 S3 — a genuine pointer approach onto a dissolved-but-open
//>       // chrome surface counts as the SAME "deliberate reach" signal a
//>       // viewport-edge dwell already does — same dwell timer, same jitter
//>       // grace, same instant restore once it fires. See overDissolvedChrome's
//>       // own header comment for the full root-cause writeup.
//>       const atEdge = e.clientX <= EDGE_PX || e.clientX >= window.innerWidth - EDGE_PX || e.clientY <= EDGE_PX
//>         || overDissolvedChrome(e.clientX, e.clientY);
//>       if (atEdge) {
//>         // Genuinely at (or back at) the edge: a pending "did they actually
//>         // leave" grace timer (below) is cancelled — the dwell that was
//>         // already running is UNDISTURBED, never restarted from zero.
//>         if (leaveTimer) { clearTimeout(leaveTimer); leaveTimer = null; }
//>         if (inZone) return; // already lingering — dwell timer running
//>         inZone = true;
//>         // FX4 S8 — `inZone` was never reset once the dwell timer actually FIRED
//>         // (only on a subsequent "left the edge" or "not at edge" move), so a
//>         // SECOND dissolve/resurface cycle within the same mount — the writer
//>         // reaches the edge again later in one long session, without the
//>         // pointer ever registering a genuine "left the zone" move in between —
//>         // found `inZone` still stuck `true` from the first summon and silently
//>         // dropped the new dwell, never re-arming. Diagnosed live (a two-cycle
//>         // harness probe on an unchanged mount): cycle 1 always resurfaced,
//>         // every subsequent cycle silently failed. Resetting `inZone` the
//>         // instant the timer fires — the same moment `resurface` runs — lets
//>         // the very next qualifying dwell arm fresh, regardless of whether the
//>         // pointer technically left the zone in between.
//>         dwellTimer = setTimeout(() => { dwellTimer = null; inZone = false; resurface(true); }, EDGE_DWELL_MS);
//>         return;
//>       }
//>       // FX5 S8 — a SECOND genuine defect, this one invisible to a synthetic
//>       // harness proof and only found by reproducing with a genuinely
//>       // TRUSTED pointer stream (CDP Input.dispatchMouseEvent, isTrusted:
//>       // true — see runtime-verify.mjs's own app.mouseMove): a real hand
//>       // resting near an edge is not pixel-perfectly still — mouse sensor
//>       // noise / small hand tremor routinely crosses the strict EDGE_PX
//>       // boundary for a single event without the writer moving away at all.
//>       // The OLD code (`if (!atEdge) { clearDwell(); return; }`) treated
//>       // every such flicker as "left the zone," instantly cancelling the
//>       // dwell timer and resetting `inZone` — if jitter recurs faster than
//>       // EDGE_DWELL_MS (confirmed live: a ~3px oscillation every ~60ms
//>       // never let the timer accumulate an uninterrupted 260ms run), the
//>       // writer could rest at the edge indefinitely and NEVER resurface.
//>       // Four synthetic multi-cycle probes (fx4.mjs's own S8 section) never
//>       // caught this because a hand-written test dispatches one clean
//>       // coordinate, never noisy ones. Fix: a brief excursion off the edge
//>       // gets a short grace window (LEAVE_GRACE_MS) before the dwell
//>       // actually cancels — long enough to absorb realistic jitter, short
//>       // enough that a genuine, deliberate move away still reads promptly.
//>       if (!inZone || leaveTimer) return; // nothing dwelling, or a grace timer is already running
//>       leaveTimer = setTimeout(() => { leaveTimer = null; clearDwell(); }, LEAVE_GRACE_MS);
//>     };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { clearDwell(); resurface(true); } };
    // A FADED THING TAKES NO FINGER (Fable, Dec 26, 1:18 pm). A finger has no hover to wake the bars first, so a touch that lands on something she cannot see (the handles keep their place while they fade) only
    // wakes them: the press goes no further, and the click that follows it is swallowed. A mouse is as it was.
    const unseen = (t: Element): boolean => { let o = 1; for (let n: Element | null = t; n && n !== document.body; n = n.parentElement) o *= Number(getComputedStyle(n).opacity); return o < 0.5; };
    const swallow = (e: Event) => { e.preventDefault(); e.stopPropagation(); };
    let spent: ReturnType<typeof setTimeout> | null = null;
    const onDown = (e: PointerEvent) => {
      if (!(dissolvedRef.current || slow.current)) return;
      const t = e.target as Element | null;
      if (!t || !t.closest || !t.closest(editorSelector)) {   // deliberate tap off the text
        if (e.pointerType === 'touch' && t && unseen(t)) {
          swallow(e);
          window.addEventListener('click', swallow, { capture: true, once: true });
          if (spent) clearTimeout(spent);
          spent = setTimeout(() => { window.removeEventListener('click', swallow, true); }, 700);
        }
        clearDwell(); resurface(true);
      }
    };
    // keyboard focus outside the text restores the chrome, as a pointer reaching it does [useChromeDissolve §3]
    const onFocusIn = (e: FocusEvent) => {
      if (!(dissolvedRef.current || slow.current)) return;
      const t = e.target as Element | null;
      if (t && t.closest && !t.closest(editorSelector)) { clearDwell(); resurface(true); }
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown, true);
    window.addEventListener('focusin', onFocusIn, true);
    return () => {
      clearDwell();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown, true);
      window.removeEventListener('focusin', onFocusIn, true);
    };
  }, [resurface, editorSelector]);

  // Own the session lifetime for this surface; tear down so chrome never sticks.
  useEffect(() => {
    beginSession(surface);
    // NOR DOES IT STAY WHEN SHE LEAVES THE PAGE (TRUST, Dec 25): gone while the bars are away, or within the 400 ms of a press that brings them back and leaves, the timer above never ran and the length stayed on #root (or in Flux's rule)
    return () => { clearTimer(); setFadeDur(null); endSession(surface); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { dissolved, noteWrite, resurface };
}
