import { WrizoMark } from './WrizoMark';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { apiForgot, apiReset, passwordProblem, resetTokenFromSearch } from '../store/passwordReset';
import { unbornHref } from '../store/unbornPage';
import { setPhoneFrontUp } from '../store/phoneFrontUp';
import { setForwardLock } from '../store/forwardLock';
import { setWritingSettings } from '../store/writingSettings';
import { setFirstRunComplete, resolveFirstRun, markRegistered, firstRunWillWait, FIRST_PULL_CAP_MS } from '../store/firstRun';
import { firstPullDone, whenFirstPulled } from '../store/sync';
import { accountHasWork } from '../store/persistence';
import { getResumeTarget } from '../store/resume';
import { apiLogin, apiRegister, apiSignupStatus, type AuthUser } from '../store/api';
import { useDeskLexicon } from '../store/deskLexicon';
import { useDeskFrameViewport } from './DeskFrame';

import { isSignedOutHere } from '../store/signedOutHere';
import { INTAKE_GATE } from '../store/intakeGate';
import { getCurrentUser } from '../store/currentUser';
import { hasSignedInBefore, hasSignedOutWriting, readIntake, whenKeptWordsSettled, type Road } from '../store/deviceWords';
import { raiseShelfNote } from '../store/intakeShelfNote';
import { cache } from '../store/persistence/core';
import { runAuthCall } from '../store/authSubmit';
import { isArbor2 } from '../arbor2/flag';
import { useTheme, wearTheme } from '../store/theme';
import { IntakeSplash, intakeSplash } from './IntakeSplash';
import { FugueSplashMark, NomadSplash, SplashMark, prefersReducedMotion } from './SplashMark';
import { MachinaFront } from './MachinaFront';
import { splashSizeFor, arborBoxFor, takeNomadWrite, NOMAD_WANT_WRITE } from './Splash';
import { isNomad } from '../nomad/flag';
import { ArborFront, takeWantWrite, WANT_WRITE } from '../arbor2/frontLayer';
import { FLUX3 } from '../flux3/flag';
import { FluxFive, fluxBoxFor, onFluxRun, takeFluxCompose, useFluxRunning } from '../flux3/FluxFive';

// the Threshold, route '/' for every boot: Write is local-first and never needs an account; Open resumes an authed session or reaches sign-in [Arrival §1]
export type ArrivalAuthState = 'loading' | 'anon' | 'authed';
type Stage = 'doors' | 'signin' | 'account' | 'forgot' | 'reset';

// The two places a sign-in can take her back to: the phone's companion (/m/'s Sign In arrives as /?back=m, mobile/Companion.tsx) and Read's ask (/?back=read, apps/server/src/signerSignIn.ts, which keeps the ask itself).
// Only these two values, each to its one fixed address; nothing is saved.
const returnTo = (): '/m/' | '/oauth/resume' | null => {
  const b = new URLSearchParams(window.location.search).get('back');
  return b === 'm' ? '/m/' : b === 'read' ? '/oauth/resume' : null;
};

export function Arrival({ authState, onAuthed }: { authState: ArrivalAuthState; onAuthed: (user: AuthUser, road?: Road) => Promise<boolean> }) {
  const navigate = useNavigate();
  const { t } = useDeskLexicon();
  // TRUST T5 - PASSWORD RESET. The emailed link opens `#/?reset=TOKEN`: the token is read ONCE here (only a token of the shape the server makes counts) and the address is cleaned at once, so it is not left in the address bar or the history.
  const location = useLocation();
  const [resetToken] = useState<string | null>(() => resetTokenFromSearch(location.search));
  useEffect(() => { if (resetToken) navigate({ pathname: '/', search: '' }, { replace: true }); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const [again, setAgain] = useState('');
  const [forgotState, setForgotState] = useState<'idle' | 'sent'>('idle');
  const [resetState, setResetState] = useState<'form' | 'done' | 'invalid'>('form');
  // SIGNED OUT HERE — a device that signed out opens straight on the sign-in stage. A reset link opens the choose-a-new-password face, whatever else is true.
  // "Sign in." on the intake's screen comes here asking for the sign-in box
  // THE INTAKE'S ACCOUNT STEP (FIX piece E, behind ?intake=1): "Pick Your Theme ›" comes here asking for the account box, over the doors, with her words waiting. Both faces then take the intake's road.
  const [intakeFlow] = useState(() => INTAKE_GATE && !!(location.state as { intakeAccount?: boolean } | null)?.intakeAccount);
  // /m/'s Sign In (/?back=m) comes here asking for the sign-in box too: with the intake on, a phone's front would otherwise be that same button again
  const [stage, setStage] = useState<Stage>(() => (resetToken ? 'reset' : intakeFlow ? 'account' : isSignedOutHere() || (location.state as { signin?: boolean } | null)?.signin || returnTo() !== null ? 'signin' : 'doors'));
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  // ITEM 224 — sign-up by invite code, until launch.
  const [inviteCode, setInviteCode] = useState('');
  // the 18+ tick on the create-account face: this panel's own state, never stored on the device; it is sent only as adult: true, and only from the ticked form (apiRegister)
  const [adult, setAdult] = useState(false);
  const adultRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  // THE SQUEEZE (Fable Nov 18, 11:20 pm; the Wrizors' spec draft 8 s1): on a short window the fixed rows can leave the fields' window less than one whole field (36 px). Then the heading and the error line join the scrolling part (the error LAST, just above the pinned button row) and the panel's spacing tightens (data-squeeze); nothing else changes, no word changes.
  const [squeezed, setSqueezed] = useState(false);
  // ITEM 224, ROUND 2 — null while unchecked (renders nothing extra, not an
  // error); checked once per arrival at the account stage, never polled.
  const [signupOpen, setSignupOpen] = useState<boolean | null>(null);
  // focus starts in the first field when the panel opens (spec draft 4 §1: "Focus starts in the email field"; the create-account face's first field is the name)
  useEffect(() => {
    if (stage === 'doors') return undefined;
    const el = rootRef.current;
    if (!el) return undefined;
    const id = window.requestAnimationFrame(() => { (el.querySelector('.wz-popout input.wz-field') as HTMLInputElement | null)?.focus(); });
    return () => window.cancelAnimationFrame(id);
  }, [stage, signupOpen]);
  useEffect(() => {
    if (stage !== 'account') return;
    let cancelled = false;
    apiSignupStatus().then((open) => { if (!cancelled) setSignupOpen(open); });
    return () => { cancelled = true; };
  }, [stage]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useLayoutEffect(() => {
    if (stage === 'doors') { setSqueezed(false); return undefined; }
    const el = rootRef.current;
    if (!el) return undefined;
    const measure = () => {
      const pop = el.querySelector('.wz-popout') as HTMLElement | null;
      const sc = pop ? (pop.querySelector('.wz-popout-scroll') as HTMLElement | null) : null;
      if (!pop || !sc) { setSqueezed(false); return; }
      const win = sc.clientHeight;
      const h = pop.querySelector('.wz-bighead') as HTMLElement | null;
      const e = pop.querySelector('.wz-error') as HTMLElement | null;
      const gap = parseFloat(getComputedStyle(sc).rowGap) || 0;
      // squeezed -> back only when the window would still hold a whole field with the heading and the error out again AND the tightened spacing undone (32 px to spare: the squeeze's own padding and gap changes give back about 16, so a smaller margin flip-flops on a one-line error)
      setSqueezed((was) => (was ? win - ((h ? h.offsetHeight + gap : 0) + (e ? e.offsetHeight + gap : 0)) - 32 < 36 : win < 36));
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [stage, error, signupOpen, squeezed]);
  // when the error appears in the scrolling part, the part scrolls to the bottom so the line is in view (it stays the quiet colour and role=alert)
  useEffect(() => {
    if (!error || !squeezed) return;
    const sc = rootRef.current ? (rootRef.current.querySelector('.wz-popout-scroll') as HTMLElement | null) : null;
    if (sc) sc.scrollTop = sc.scrollHeight;
  }, [error, squeezed]);
  // On the 18+ error, focus moves to the tick AND the list scrolls it into view, above the error line (spec draft 4 §1; the Wrizors' v5 pass): the effect runs once the error line is in the layout, so the tick is placed against the shortened list, not the one before the line appeared
  useEffect(() => {
    if (error !== t('authAdultRequired')) return;
    const box = adultRef.current;
    if (!box) return;
    box.focus({ preventScroll: true });
    box.scrollIntoView({ block: 'nearest' });
  }, [error]); // eslint-disable-line react-hooks/exhaustive-deps
  // A ref as well as the state: two Enter presses in one tick both read busy=false before a re-render, and
  // would submit twice. The ref flips synchronously.
  const submitting = useRef(false);

  const ready = authState !== 'loading';
  // SIGNED OUT HERE — read every render: logout sets authState to 'anon' and re-renders this screen, which picks the flag up.
  // While locked there is no doors stage and no way back to it; sign-in and Create an account are the only doors.
  const locked = authState === 'anon' && isSignedOutHere();
  useEffect(() => { if (locked && stage === 'doors') setStage('signin'); }, [locked, stage]);
  // Esc closes the panel the way its "← back" does (spec draft 4 §1, §6 check 4; Fable Nov 18, 6:05 pm): the sign-in face returns to the doors, the create-account face returns to sign-in (where its back goes), and on a locked device the sign-in face has no back, so Esc does nothing there
  useEffect(() => {
    if (stage === 'doors') return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented || e.isComposing) return;
      if (stage === 'account' || stage === 'forgot' || stage === 'reset') { e.preventDefault(); setError(''); setStage('signin'); return; }
      if (stage === 'signin' && !locked) { e.preventDefault(); setError(''); setStage('doors'); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stage, locked]);
  // Signed in: the door is back to Write / Open, whatever stage the sign-in left behind.
  // (a reset link opened on a device that is still signed in keeps its face: she is choosing a new password, not opening her work)
  useEffect(() => { if (authState === 'authed') setStage((s) => (s === 'reset' ? s : 'doors')); }, [authState]);
  const framed = useDeskFrameViewport();
  // THE PHONE'S FRONT (Fable, Dec 6, 4:55 am): with the intake on, under 600 px a device with no account and no writing of hers has no 100-word screen to go to, so `/` is the phone's own line and Sign In, not the doors
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.innerWidth < 600);
  useEffect(() => { const on = () => setNarrow(window.innerWidth < 600); window.addEventListener('resize', on); return () => window.removeEventListener('resize', on); }, []);
  // THE INTAKE'S MACHINA PICK (Fable, Dec 6, 8:37 pm, build A): her pick is WORN at the account step, on this device only, nothing saved (the claim saves it, deviceWords.ts); Machina's own splash plays once over the step, then its box. Leaving puts the device's own theme back.
  const [intakePick] = useState(() => (intakeFlow ? readIntake()?.theme ?? null : null));
  const [introDone, setIntroDone] = useState(() => intakeSplash.played);
  useEffect(() => {
    if (!intakeFlow || intakePick !== 'machina') return undefined;
    wearTheme('machina');
    return () => wearTheme(null);
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const intro = intakeFlow && intakePick === 'machina' && !introDone && !prefersReducedMotion();
  const phoneFront = INTAKE_GATE && narrow && stage === 'doors' && authState === 'anon' && getCurrentUser() === null && !hasSignedInBefore() && !hasSignedOutWriting();
  useEffect(() => { setPhoneFrontUp(phoneFront); return () => setPhoneFrontUp(false); }, [phoneFront]);   // the corner's Full Screen takes her finger there (App.tsx)
  // ARBOR v2 MOCKUP r14 (Fable, Nov 1: "retire the Arrival screen in Arbor under the flag. The splash's Sign in door opens the existing
  // sign-in / sign-up forms (keep the invite-code field)"). Under the flag in Arbor, the threshold's hero (its logo, tagline, load bar and
  // doors) is not drawn: the splash's own finished frame stays as the front door - the same drawing at the same size and place on the same
  // ground - with the tagline and the doors beneath it: Write and Sign in for a visitor, Write and Open for a signed-in writer. Every door
  // keeps its own handler, and Sign in opens this file's existing sign-in and sign-up stages, unchanged (the invite code included).
  const theme = useTheme();
  const arborFront = isArbor2() && theme === 'plateau';
  // (r20: under the flag in Arbor the drawing's box takes even whole sizes, as the splash's does - the logo lands on the same whole pixel in both)
  // FLUX'S SPLASH, v5 (S5): the splash's finished frame IS the front door, in the same box, with its two doors live; signing in opens the same pop-out over it
  const fluxFive = FLUX3 && theme === 'flux';
  const fluxRunning = useFluxRunning();
  // NOMAD (splash v4, behind the gate): the splash's finished frame is the front door, in the same box, with its two doors live. If the drawing cannot be fetched the plain front door stands.
  const [nomadLost, setNomadLost] = useState(false);
  const nomadFront = ((isNomad() && theme === 'nomad') || theme === 'volant') && !nomadLost;   // Fugue's too: fugue/Splash.tsx
  const OwnSplash = theme === 'volant' ? FugueSplashMark : NomadSplash;
  // MACHINA: the splash's finished frame is the front door, in the same box, with the tagline and its two doors under it (components/MachinaFront.tsx)
  const machinaFront = theme === 'machina';
  const sizeFor = isArbor2() && theme === 'plateau' ? arborBoxFor : fluxFive ? fluxBoxFor : splashSizeFor;
  const [frontBox, setFrontBox] = useState(() => (typeof window === 'undefined' ? { width: 0, height: 0 } : sizeFor(window.innerWidth, window.innerHeight)));
  // (Flux holds its chart's finished frame behind the pop-out, the same box the splash drew it in, so it needs the box too)
  useEffect(() => {
    if (!arborFront && theme !== 'flux' && !nomadFront && !machinaFront) return undefined;
    const resize = () => setFrontBox(sizeFor(window.innerWidth, window.innerHeight));
    resize(); window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [arborFront, theme, nomadFront, machinaFront]);
  // D3 (Nick, Dec 6: "Middle of the window in every theme is fine"): the pop-out sits in the middle of the window, over the blurred splash, on every face and in every theme; it no longer keeps clear of the mark.
  // Its top is a whole pixel (--ptop, --pty): Machina's hairlines read a half pixel as 2.5:1. A short window keeps it 24 px clear above and below and the panel scrolls inside (the stylesheet's max-height).
  // (Before D3 this measured --popout-floor, the mark's foot + 8 px: Machina's logo box, Flux's WRIZO letters; Fable Nov 18.)
  useLayoutEffect(() => {
    if (stage === 'doors') return undefined;
    const el = rootRef.current;
    const pop = el ? (el.querySelector('.wz-popout') as HTMLElement | null) : null;
    if (!el || !pop) return undefined;
    const set = () => {
      // the panel grows with a wide window (`zoom`, 09-board-card.css): its own pixels are that much larger than the window's
      const z = Number((getComputedStyle(pop) as CSSStyleDeclaration & { zoom?: string }).zoom) || 1;
      pop.style.setProperty('--ptop', `${Math.max(24, Math.floor((el.clientHeight - pop.offsetHeight * z) / 2)) / z}px`);
      pop.style.setProperty('--pty', '0px');
    };
    set();
    const watch = new ResizeObserver(set);
    watch.observe(pop); watch.observe(el);
    return () => watch.disconnect();
  }, [stage, signupOpen, squeezed]);

  // ARBOR v2 MOCKUP r18 (Nick, via Fable, Nov 3: "Enter = Write"): on the front door's doors, Enter writes - unless a control or a field has
  // the key (a focused door presses itself; the sign-in form submits). Read through a ref so the listener always calls today's handler.
  const writeRef = useRef<() => void>(() => {});
  useEffect(() => {
    if ((!arborFront && !nomadFront && !machinaFront) || stage !== 'doors') return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.isComposing || e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const t = e.target as HTMLElement | null;
      if (t && t.closest && t.closest('input, textarea, select, button, a, [contenteditable="true"], [role="dialog"]')) return;
      e.preventDefault(); writeRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [arborFront, nomadFront, machinaFront, stage]);
  // NOMAD and MACHINA: an Enter that skipped the splash is taken here once the front door can
  useEffect(() => {
    if ((!nomadFront && !machinaFront) || stage !== 'doors') return undefined;
    const take = () => { if (ready && takeNomadWrite()) writeRef.current(); };
    take();
    window.addEventListener(NOMAD_WANT_WRITE, take);
    return () => window.removeEventListener(NOMAD_WANT_WRITE, take);
  }, [nomadFront, machinaFront, stage, ready]);

  // B10.1 - a quiet "Loading your pages" state while the landing waits for the account's first pull (capped).
  const [landing, setLanding] = useState(false);
  const writing = useRef(false);

  const handleWrite = async () => {
    if (!ready || writing.current) return;
    writing.current = true;
    try { await writeDoor(); } finally { writing.current = false; }
  };
  // (the Nick walk, Nov 8, Fable's ruling A3: with Open back beside it, Write is Write signed in too - a new page, as on main; Open resumes)
  writeRef.current = () => { if (landing) return; void handleWrite(); };
  // ARBOR v2 MOCKUP r19: an Enter that skipped the splash asks for Write - taken here once the front door can (ready, its doors up)
  useEffect(() => {
    if (!arborFront || stage !== 'doors') return undefined;
    const take = () => { if (ready && takeWantWrite()) writeRef.current(); };
    take();
    window.addEventListener(WANT_WRITE, take);
    return () => window.removeEventListener(WANT_WRITE, take);
  }, [arborFront, stage, ready]);
  // FLUX v5: Enter on the front door means COMPOSE (a focused door presses itself); an Enter that skipped the run is taken here once the door can
  useEffect(() => {
    if (!fluxFive || stage !== 'doors') return undefined;
    const take = () => { if (ready && takeFluxCompose()) writeRef.current(); };
    take();
    const off = onFluxRun(take);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.isComposing || e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return;
      const el = e.target as Element | null;
      if (el && el.closest && el.closest('input, textarea, select, button, a, [contenteditable="true"], [role="dialog"], [data-flux-door]')) return;
      e.preventDefault(); writeRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => { off(); window.removeEventListener('keydown', onKey); };
  }, [fluxFive, stage, ready]);

  const writeDoor = async () => {
    // THE INTAKE (FIX piece E; on for everyone since Dec 16): Write on a device that has never signed in and holds no writing of hers opens the 100-word screen. A device that has signed in (TRUST's hasSignedInBefore), or that already holds Pages she wrote signed out (hasSignedOutWriting: the screen would stand between her and them), goes on as it always did.
    if (INTAKE_GATE && getCurrentUser() === null && !hasSignedInBefore() && !hasSignedOutWriting()) { navigate('/intake'); return; }
    // B10.1 - derived per account, after the first pull (see store/firstRun.ts). Synchronous in every case but one: a signed-in
    // writer whose flag is unset and whose first pull has not landed yet.
    // The same quiet state and the doors disabled, but only when the wait is real (a flash on every Write would be noise).
    const waits = firstRunWillWait();
    if (waits) setLanding(true);
    let firstRun: boolean;
    try { firstRun = await resolveFirstRun(); } finally { if (waits) setLanding(false); }
    if (firstRun) {
      // S2 — forced first-session defaults, set explicitly (not merely
      // trusted from each store's own DEFAULT, which happens to already
      // match on a truly fresh device) so the founding page is guaranteed
      // Free Write / typewriter / forward-lock regardless of any prior
      // local override. FX1's own mechanics are unmodified — consumed as
      // shipped, per the brief's own invariant.
      setForwardLock(true);
      setWritingSettings({ typewriter: true });
      // F4 — no rite exists below the gate (framed-only), so there is no
      // ceremony there to ever flip firstRunComplete (PageEditor.tsx's
      // handleChooseTheme is the only other place that does). Flip it here
      // instead, once, so a sub-1100px writer's own later preference
      // changes aren't silently re-forced back on every subsequent Write.
      if (!framed) setFirstRunComplete(true);
    }
    // the Write door opens a room, it does not build one: no row until the first word, and the door's meaning (a loose page) rides in the address [Arrival §2]
    // behind ?intake=1, a signed-in Start Writing (past her first run) is a new Free Write with a goal of 250 words for that visit
    navigate(unbornHref({ origin: 'loose' }), firstRun ? { state: { firstRunGate: true } } : INTAKE_GATE && getCurrentUser() !== null ? { state: { visitGoal: true } } : undefined);
  };

  // Where an authed Open goes: the last Page or Board, else a fresh Free Write page. Shared by Open and by a
  // successful sign-in or sign-up, so signing in LEAVES the sign-in screen instead of sitting on it.
  const openAsAuthed = () => {
    {
      const target = getResumeTarget();
      // HB2-lite S1 (SV11 — the landing rule): Open resumes the last Page or Board.
      // getResumeTarget already routes EVERY surface to /page/:id or /project/:id
      // (routeForEntry, FX14) and excludes system boards, so a resumed target is never
      // a journal surface — a stale legacy journal-origin pointer lands on THE Page via
      // FX14's redirect. With NO last surface, Open degrades to a fresh Free Write page
      // (the SAME door as Write, typewriter on), NEVER the Journal Board — "the app
      // opens where the writing is, and never on a journal surface."
      if (target) { navigate(target.route, { state: { warmStart: true } }); }
      else { handleWrite(); }
    }
  };

  // B10.1 - THE LANDING WAITS FOR THE FIRST PULL. Choosing resume-or-new the instant a login answered sent a returning writer to a
  // blank page, because their pages had not arrived yet. 'always' (a sign-in, whose cache was just wiped) waits whatever the
  // cache holds; Open on an authed boot waits only if the cache is empty and the pull has not landed. The wait is capped, and
  // every outcome (pulled, capped, failed) then opens exactly as before.
  const openWhenLoaded = async (always: boolean) => {
    if (!firstPullDone() && (always || !accountHasWork())) {
      setLanding(true);
      try { await whenFirstPulled(FIRST_PULL_CAP_MS); } finally { setLanding(false); }
    }
    openAsAuthed();
  };

  const handleOpen = () => {
    if (!ready || landing) return;
    if (authState === 'authed') { void openWhenLoaded(false); return; }
    setError('');
    setStage('signin');
  };

  const handleSignin = async () => {
    if (busy || submitting.current) return;
    submitting.current = true;
    setError(''); setBusy(true);
    // try/finally: whatever happens, the form is given back. A thrown request becomes the network line, not a stuck button.
    try {
      const res = await runAuthCall(() => apiLogin(email.trim(), password));
      // /m/'s Sign In and Read's ask come here with a mark (returnTo): that sign-in takes her back where she came from
      const back = returnTo();
      // TRUST piece D: false from onAuthed = the browser had no room to set another writer's unsent words aside; she stays on this form and is told. The one question about words written signed out is answered (or put away with Esc) BEFORE she leaves for /m/: whenKeptWordsSettled
      if (res.ok && res.user && back) { if (!(await onAuthed(res.user))) { setError(t('authNoRoom')); return; } await whenKeptWordsSettled(res.user.id); window.location.replace(back); return; }
      if (res.ok && res.user) {
        const kept = intakeFlow ? readIntake() : null;
        if (await onAuthed(res.user, intakeFlow ? 'intake' : undefined)) {
          // her words went in as a new Page on her Shelf (not after a reload: then the one question stands, and says what it says): one line, once
          if (kept && cache.journalEntries.some((e) => e.id === kept.id)) raiseShelfNote();
          await openWhenLoaded(true);
        } else setError(t('authNoRoom'));
      }
      else setError(res.error || t('authSignInFailed'));
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  };

  // TRUST T5: ask for a link. The answer is the same whether or not the address has an account ('sent' only means the server took the request).
  const handleForgot = async () => {
    if (busy || submitting.current || !email.trim()) return;
    submitting.current = true;
    setError(''); setBusy(true);
    try {
      const r = await apiForgot(email.trim());
      if (r === 'sent') setForgotState('sent'); else setError(t('authForgotFailed'));
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  };

  // TRUST T5: spend the token on a new password. Her own checks first (short, then not the same), then one request.
  const handleReset = async () => {
    if (busy || submitting.current || !resetToken) return;
    const problem = passwordProblem(password, again);
    if (problem) { setError(problem === 'short' ? t('authResetShort') : t('authResetMismatch')); return; }
    submitting.current = true;
    setError(''); setBusy(true);
    try {
      const r = await apiReset(resetToken, password);
      if (r === 'ok') { setPassword(''); setAgain(''); setResetState('done'); }
      else if (r === 'invalid') setResetState('invalid');
      else setError(r === 'weak' ? t('authResetShort') : t('authResetFailed'));
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  };

  const handleCreate = async () => {
    if (busy || submitting.current) return;
    // the 18+ tick: no tick, no account (and no call to the server); the line says why [Arrival §authAdult]
    if (!adult) { setError(t('authAdultRequired')); return; }
    submitting.current = true;
    setError(''); setBusy(true);
    try {
      const res = await runAuthCall(() => apiRegister(email.trim(), password, name.trim(), inviteCode.trim(), adult));
      // B10.1 - a successful REGISTER is a first run on this device whatever the flag says (once per account).
      // An account made on the way from Read goes back to Read's ask; words from the intake go in first, as they would anyway.
      if (res.ok && res.user && returnTo() === '/oauth/resume') {
        markRegistered(res.user.id);
        if (!(await onAuthed(res.user, intakeFlow ? 'intake' : 'register'))) { setError(t('authNoRoom')); return; }
        await whenKeptWordsSettled(res.user.id);
        window.location.replace('/oauth/resume');
      }
      else if (res.ok && res.user && intakeFlow) {
        // the intake's road: her words go in as her first Page, unasked, on the page that took her first word (store/deviceWords.ts); after a reload it is the ordinary Create Account and the one question stands
        const kept = readIntake();
        if (!(await onAuthed(res.user, 'intake'))) setError(t('authNoRoom'));
        else if (kept && cache.journalEntries.some((e) => e.id === kept.id)) { setFirstRunComplete(true); navigate('/page/' + kept.id, { state: { warmStart: true } }); }
        else { markRegistered(res.user.id); openAsAuthed(); }
      }
      else if (res.ok && res.user) { markRegistered(res.user.id); if (await onAuthed(res.user, 'register')) openAsAuthed(); else setError(t('authNoRoom')); }
      // the server's own 18+ refusal answers 400 { error: 'adult_required' }: shown as the lexicon's line (never the raw code), and the existing error effect puts focus on the tick, as for the browser's own refusal [Fable Nov 19, 12:45 am]
      else setError(res.error === 'adult_required' ? t('authAdultRequired') : (res.error || t('authCreateFailed')));
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  };

  if (phoneFront) {
    return (
      <div className="wz-home wz-arrival wz-phonefront" ref={rootRef} data-stage="doors">
        <span className="wz-phonefront-brand">WRIZO</span>
        <button type="button" className="wz-phonefront-signin" onClick={() => { setError(''); setStage('signin'); }}>{t('mobileSignIn')}</button>
        <p className="wz-phonefront-line">{t('mobileNewHere')}</p>
      </div>
    );
  }

  return (
    <div className="wz-home wz-arrival" ref={rootRef} data-stage={stage} data-over-splash={stage === 'doors' ? undefined : ''} data-locked={locked ? 'true' : 'false'} data-intake-splash={intro ? '' : undefined}>
      {intro && <IntakeSplash onDone={() => { intakeSplash.played = true; setIntroDone(true); }} />}
      <div className="wz-ambient" aria-hidden="true" />
      {!arborFront && !fluxFive && !nomadFront && !machinaFront && <WrizoMark className="wz-mark show" alt="" />}

      {fluxFive && stage === 'doors' ? (
        <section className="flux5-front" aria-label="Wrizo" style={{ position: 'fixed', inset: 0, zIndex: 3, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>   {/* the room's colour is flux-v3.css's: the splash's ground until the picture has gone, then darker */}
          {!fluxRunning && (
            <FluxFive mode="door" width={frontBox.width} height={frontBox.height} authed={authState === 'authed'} ready={ready}
              onCompose={() => writeRef.current()} onLogin={() => { setError(''); setStage('signin'); }} onResume={handleOpen} />
          )}
        </section>
      ) : nomadFront && stage === 'doors' ? (
        <section className="nomad-front" aria-label="Wrizo">
          <div style={{ width: `${frontBox.width}px`, height: `${frontBox.height}px` }}>
            <OwnSplash mode="door" reduced={false} width={frontBox.width} height={frontBox.height} authed={authState === 'authed'} live={ready && !landing}
              onFloorReached={() => {}} onFail={() => setNomadLost(true)} onWrite={() => writeRef.current()} onSecond={handleOpen} />
          </div>
          {landing && <div className="wz-sub wz-arrival-loading nomad-front-loading" role="status">Loading your pages…</div>}
        </section>
      ) : machinaFront && stage === 'doors' ? (
        <MachinaFront box={frontBox} anon={authState === 'anon'} live={ready && !landing} landing={landing} onWrite={() => writeRef.current()} onSecond={handleOpen} />
      ) : machinaFront ? (
        <div className="wz-popout-chart machina-behind" aria-hidden="true" style={{ width: `${frontBox.width}px`, height: `${frontBox.height}px` }}>
          <SplashMark theme="machina" reduced width={frontBox.width} height={frontBox.height} onFloorReached={() => {}} />
        </div>
      ) : arborFront ? (
        /* POP-OUT (Nov 18): signed out and pressing Log in / Sign in, the front door STAYS (blurred and dimmed under .wz-arrival[data-over-splash]; `behind`) and the panel opens over it; it no longer goes. Not read out while behind, not pressable. */
        <section className={stage === 'doors' ? 'arbor2-front' : 'arbor2-front behind'} aria-label="Wrizo" aria-hidden={stage === 'doors' ? undefined : true}>
          <div className="arbor2-front-mark" style={{ width: `${frontBox.width}px`, height: `${frontBox.height}px`, marginLeft: `${-frontBox.width / 2}px`, marginTop: `${-frontBox.height / 2}px` }} aria-hidden="true">
            <SplashMark theme="plateau" reduced width={frontBox.width} height={frontBox.height} onFloorReached={() => {}} />
            {/* ARBOR v2 MOCKUP r18 (Nick, via Fable, Nov 3): the logo, still, where the drawing's top line stood, the tagline under it - the splash's
                last frame, in the same rect (src/arbor2/frontLayer.tsx) */}
            <ArborFront mode="door" part="top" width={frontBox.width} />
          </div>
          {/* r18: the doors are hand-drawn boxes INSIDE the drawing - Write and Log in (signed in: Write and Open); they come last, after the logo.
              Every door keeps its own handler; Log in opens this file's sign-in stage, unchanged (-> the sign-up with the invite code). */}
          {/* r19 (spec draft 38 §12c): Write and Sign in (signed in: Write only, into the last page), in the drawing's twin box (screen readers see them).
              The Nick walk, Nov 8 (Fable's ruling A3): signed in, Write and Open - main's pair; Write a new page, Open the last one. */}
          {stage === 'doors' && (
            <div className="arbor2-front-mark arbor2-front-doorbox" style={{ width: `${frontBox.width}px`, height: `${frontBox.height}px`, marginLeft: `${-frontBox.width / 2}px`, marginTop: `${-frontBox.height / 2}px` }}>
              <ArborFront mode="door" part="doors" width={frontBox.width} authed={authState === 'authed'} ready={ready} landing={landing}
                onWrite={() => writeRef.current()} onLogin={() => { setError(''); setStage('signin'); }} onCreate={() => { setError(''); setStage('account'); }} onOpen={handleOpen} />
            </div>
          )}
          {/* (r14's foot - the tagline and the doors under the drawing - moved into the drawing in r18; the quiet loading line stays under it) */}
          {landing && (
            <div className="arbor2-front-foot" style={{ top: `calc(50% + ${Math.round(frontBox.height / 2)}px + 8px)` }}>
              <div className="wz-sub wz-arrival-loading" role="status">Loading your pages…</div>
            </div>
          )}
        </section>
      ) : (
        <>
          {/* FLUX: the splash's chart, on its finished frame, is the picture behind the panel (as Arbor holds its sketch); the old hero and its door are not shown around the panel (stylesheet) [spec draft 4 §1, §4; Fable Nov 18, 3:50 pm] */}
          {theme === 'flux' && stage !== 'doors' && (
            <div className="wz-popout-chart" aria-hidden="true" style={{ width: `${frontBox.width}px`, height: `${frontBox.height}px` }}>
              <SplashMark theme="flux" reduced width={frontBox.width} height={frontBox.height} onFloorReached={() => {}} />
            </div>
          )}
          {nomadFront && (
            <div className="wz-popout-chart nomad-behind" aria-hidden="true" style={{ width: `${frontBox.width}px`, height: `${frontBox.height}px` }}>
              <OwnSplash mode="still" reduced width={frontBox.width} height={frontBox.height} onFloorReached={() => {}} />
            </div>
          )}
          {/* THE SIGN-IN POP-OUT (the Wrizors' spec, Nov 18): sign-in and sign-up are a small panel over the splash picture, not a page of their own. The picture stays (dimmed by a veil, `behind`), and the panel opens over it;
            the splash's own Sign in door and a device that signed out (`locked`, no back) both land on this one panel. */}
        <section className={stage === 'doors' ? 'wz-hero' : 'wz-hero behind'} aria-hidden={stage === 'doors' ? undefined : true}>
          <WrizoMark className="wz-logo" alt="Wrizo" />
          <div className="wz-tagline">{t('authTagline')}</div>
          <div className="wz-arrival-bootbar" data-ready={ready ? 'true' : 'false'} aria-hidden="true">
            <div className="wz-arrival-bootbar-fill" />
          </div>

          {stage === 'doors' && (
            <div className="wz-arrival-doors">
              <button type="button" className="wz-btn wz-primary wz-arrival-write" disabled={!ready || landing} onClick={() => { void handleWrite(); }}>
                {t('authDoorStart')}
              </button>
              {/* signed out this is also the Sign in door: handleOpen opens the same pop-up */}
              <button type="button" className={authState === 'anon' ? 'wz-link wz-arrival-open wz-arrival-signin' : 'wz-link wz-arrival-open'} disabled={!ready || landing} onClick={handleOpen}>
                {t('authDoorResume')}
              </button>
              {landing && <div className="wz-sub wz-arrival-loading" role="status">Loading your pages…</div>}
            </div>
          )}
          {/* the doors as the picture shows them behind the panel: not pressable, not read out (Machina's panel takes their place instead, stylesheet) */}
          {stage !== 'doors' && (
            <div className="wz-arrival-doors wz-arrival-doors-ghost" aria-hidden="true">
              <span className="wz-btn wz-primary wz-arrival-write">{t('authDoorStart')}</span>
              <span className="wz-link wz-arrival-open">{t('authDoorResume')}</span>
            </div>
          )}
        </section>
        </>
      )}

      {stage === 'signin' && (
        <section className="wz-screen show wz-popout" data-popout="signin" data-squeeze={squeezed ? 'true' : undefined} role="dialog" aria-modal="true" aria-labelledby="wz-popout-head" style={{ zIndex: 8 }}>
          {t('authPanelTag') && <div className="wz-popout-tag" aria-hidden="true">{t('authPanelTag')}</div>}
          {!squeezed && <div className="wz-bighead" id="wz-popout-head">{t('authWelcomeBack')}</div>}
          {intakeFlow && theme !== 'machina' && <div className="wz-sub wz-popout-subline wz-popout-intakeline">{t('intakeSignInLine')}</div>}
          {/* A real <form>: Enter submits, and a password manager recognises it. */}
          <form className="wz-form" onSubmit={(e) => { e.preventDefault(); void handleSignin(); }}>
            <div className="wz-popout-scroll">
            {squeezed && <div className="wz-bighead" id="wz-popout-head">{t('authWelcomeBack')}</div>}
            <div className="wz-fieldcol">
              <input className="wz-field" type="email" name="email" placeholder={t('authEmailPlaceholder')} autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} />
              <input className="wz-field" type="password" name="password" placeholder={t('authPasswordPlaceholder')} autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} />
            </div>
            {squeezed && error && <div className="wz-error">{error}</div>}
            </div>
            {!squeezed && error && <div className="wz-error">{error}</div>}
            <button type="submit" className="wz-btn" disabled={busy}>{busy ? t('authSigningIn') : t('authSignIn')}</button>
          </form>
          <div className="wz-secondary wz-popout-links">
            {!locked && (
              <button type="button" className="wz-link wz-popout-back" onClick={() => { setError(''); setStage('doors'); }}>{t('authBack')}</button>
            )}
            {/* a11y audit A2 (Blocker, WCAG 2.1.1 Keyboard) — was a <span onClick>,
                unreachable by keyboard. A real <button>; index.css resets its
                chrome so nothing looks different. */}
            {/* a device that holds Pages she wrote signed out keeps Create Account itself: it is how she keeps them, with no 100 words to write first */}
            {INTAKE_GATE && !hasSignedOutWriting() ? (
              /* under 600 px the 100 words are written on a computer (the phone's front says so): no way into that screen from a phone */
              !narrow && <button type="button" className="wz-link wz-popout-switch wz-popout-intake" onClick={() => { setError(''); navigate('/intake'); }}>{t('authIntakeNew')} <b>{t('authIntakeWrite')}</b></button>
            ) : (
              <button type="button" className="wz-link wz-popout-switch" onClick={() => { setError(''); setStage('account'); }}>{t('authNewHere')}</button>
            )}
            {/* TRUST T5: forgot-password, the same kind of quiet link as its neighbours */}
            <button type="button" className="wz-link wz-popout-forgot" onClick={() => { setError(''); setForgotState('idle'); setStage('forgot'); }}>{t('authForgot')}</button>
          </div>
        </section>
      )}

      {/* TRUST T5: THE FORGOT FACE: her email, one button, and the same answer whoever she is. Built from the sign-in face's own parts. */}
      {stage === 'forgot' && (
        <section className="wz-screen show wz-popout" data-popout="forgot" data-squeeze={squeezed ? 'true' : undefined} role="dialog" aria-modal="true" aria-labelledby="wz-popout-head" style={{ zIndex: 8 }}>
          {t('authPanelTag') && <div className="wz-popout-tag" aria-hidden="true">{t('authPanelTag')}</div>}
          {(!squeezed || forgotState === 'sent') && <div className="wz-bighead" id="wz-popout-head">{t('authForgotHeading')}</div>}
          {forgotState === 'sent' ? (
            <div className="wz-sub" role="status">{t('authForgotSent')}</div>
          ) : (
            <>
              <div className="wz-sub wz-popout-subline">{t('authForgotSub')}</div>
              <form className="wz-form" onSubmit={(e) => { e.preventDefault(); void handleForgot(); }}>
                <div className="wz-popout-scroll">
                  {squeezed && <div className="wz-bighead" id="wz-popout-head">{t('authForgotHeading')}</div>}
                  <div className="wz-fieldcol">
                    <input className="wz-field" type="email" name="email" placeholder={t('authEmailPlaceholder')} autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} />
                  </div>
                  {squeezed && error && <div className="wz-error" role="alert">{error}</div>}
                </div>
                {!squeezed && error && <div className="wz-error" role="alert">{error}</div>}
                <button type="submit" className="wz-btn" disabled={busy}>{busy ? t('authSigningIn') : t('authForgotSend')}</button>
              </form>
            </>
          )}
          <div className="wz-secondary">
            <button type="button" className="wz-link wz-popout-back" onClick={() => { setError(''); setStage('signin'); }}>{t('authBack')}</button>
          </div>
        </section>
      )}

      {/* TRUST T5: THE CHOOSE-A-NEW-PASSWORD FACE, reached only by the emailed link. Three endings: the form, "changed" (then Sign in), "this link is no good" (then ask again). */}
      {stage === 'reset' && (
        <section className="wz-screen show wz-popout" data-popout="reset" data-squeeze={squeezed ? 'true' : undefined} role="dialog" aria-modal="true" aria-labelledby="wz-popout-head" style={{ zIndex: 8 }}>
          {t('authPanelTag') && <div className="wz-popout-tag" aria-hidden="true">{t('authPanelTag')}</div>}
          {(!squeezed || resetState !== 'form') && <div className="wz-bighead" id="wz-popout-head">{t('authResetHeading')}</div>}
          {resetState === 'done' ? (
            <>
              <div className="wz-sub" role="status">{t('authResetDone')}</div>
              <button type="button" className="wz-btn" onClick={() => { setError(''); setStage('signin'); }}>{t('authSignIn')}</button>
            </>
          ) : resetState === 'invalid' ? (
            <>
              <div className="wz-error" role="alert">{t('authResetInvalid')}</div>
              <button type="button" className="wz-btn" onClick={() => { setError(''); setForgotState('idle'); setStage('forgot'); }}>{t('authForgotSend')}</button>
            </>
          ) : (
            <form className="wz-form" onSubmit={(e) => { e.preventDefault(); void handleReset(); }}>
              <div className="wz-popout-scroll">
                {squeezed && <div className="wz-bighead" id="wz-popout-head">{t('authResetHeading')}</div>}
                <div className="wz-fieldcol">
                  <input className="wz-field" type="password" name="new-password" placeholder={t('authResetPlaceholder')} autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} />
                  <input className="wz-field" type="password" name="new-password-again" placeholder={t('authResetAgainPlaceholder')} autoComplete="new-password" value={again} onChange={e => setAgain(e.target.value)} />
                </div>
                {squeezed && error && <div className="wz-error" role="alert">{error}</div>}
              </div>
              {!squeezed && error && <div className="wz-error" role="alert">{error}</div>}
              <button type="submit" className="wz-btn" disabled={busy}>{busy ? t('authSigningIn') : t('authResetSubmit')}</button>
            </form>
          )}
          <div className="wz-secondary">
            <button type="button" className="wz-link wz-popout-back" onClick={() => { setError(''); setStage('signin'); }}>{t('authBack')}</button>
          </div>
        </section>
      )}

      {stage === 'account' && (
        <section className="wz-screen show wz-popout" data-popout="account" data-squeeze={squeezed ? 'true' : undefined} role="dialog" aria-modal="true" aria-labelledby="wz-popout-head" style={{ zIndex: 8 }}>
          {t('authPanelTag') && <div className="wz-popout-tag" aria-hidden="true">{t('authPanelTag')}</div>}
          {!(squeezed && signupOpen === true) && <div className="wz-bighead" id="wz-popout-head">{t('authCreateHeading')}</div>}
          {/* ITEM 224, ROUND 2 — closed reads as a quiet fact, never a form
              the writer fills in only to be told no at the end. `null`
              (status not back yet) renders neither the form nor the
              message — a blink of nothing, never an error either. */}
          {signupOpen === false ? (
            <div className="wz-sub">{t('authSignupByInvitation')}</div>
          ) : signupOpen === true ? (
            <>
              {intakeFlow && theme !== 'machina' && <div className="wz-sub wz-popout-subline wz-popout-intakeline">{t('intakeCreateLine')}</div>}
              <div className="wz-sub wz-popout-subline">{t('authCreateSub')}</div>
              <form className="wz-form" onSubmit={(e) => { e.preventDefault(); void handleCreate(); }}>
              <div className="wz-popout-scroll">
              {squeezed && <div className="wz-bighead" id="wz-popout-head">{t('authCreateHeading')}</div>}
              <div className="wz-fieldcol">
                <input className="wz-field" type="text" placeholder={t('authNamePlaceholder')} autoComplete="given-name" value={name} onChange={e => setName(e.target.value)} />
                <input className="wz-field" type="email" name="email" placeholder={t('authEmailPlaceholder')} autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} />
                <input className="wz-field" type="password" name="new-password" placeholder={t('authNewPasswordPlaceholder')} autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} />
                {/* ITEM 224 — sign-up by invite code, until launch. */}
                <input className="wz-field" type="text" placeholder={t('authInviteCodePlaceholder')} autoComplete="off" value={inviteCode} onChange={e => setInviteCode(e.target.value)} />
              </div>
              {/* THE 18+ TICK: the account is not made without it. It lives in this panel's own state and is not stored on the device; ticked, the register request carries adult: true (apiRegister); unticked, the submit says the line below instead of calling the server. */}
              <label className="wz-adult">
                <input ref={adultRef} type="checkbox" className="wz-adult-box" name="adult" checked={adult} aria-required="true" onChange={(e) => { setAdult(e.target.checked); if (e.target.checked && error === t('authAdultRequired')) setError(''); }} />
                <span>{t('authAdultConfirm')}</span>
              </label>
              {/* TRUST T4: the consent line. Both links open in a new tab, so the form she is filling in is not lost. */}
              <p className="wz-sub wz-consent">{t('authConsentLead')} <a className="wz-link" href="#/terms" target="_blank" rel="noopener">{t('authConsentTerms')}</a> {t('authConsentAnd')} <a className="wz-link" href="#/privacy" target="_blank" rel="noopener">{t('authConsentPrivacy')}</a>.</p>
              {squeezed && error && <div className="wz-error" role="alert">{error}</div>}
              </div>
              {!squeezed && error && <div className="wz-error" role="alert">{error}</div>}
              <button type="submit" className="wz-btn" disabled={busy}>{busy ? t('authSigningIn') : t('authCreateSubmit')}</button>
              </form>
            </>
          ) : null}
          {/* Kept when locked: this back goes to SIGN-IN, never to the doors, so "New here?" is never a dead end. */}
          <div className="wz-secondary">
            {/* a11y audit A2 — same fix as sign-in's own "← back" above. */}
            <button type="button" className="wz-link wz-popout-back" onClick={() => { setError(''); setStage('signin'); }}>{t('authBack')}</button>
          </div>
        </section>
      )}
    </div>
  );
}
