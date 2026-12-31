// THE OWNER'S DOOR (NOMAD, F3 slices 1 and 2): the six-digit box and the server's answers, on #/owner. Loaded only when owner/gate.ts says the page exists.
// The routes are TRUST's (TRUST-door-routes-for-NOMAD-dec15.md). EVERY SUCCESSFUL GET OF A SCREEN WRITES A LINE IN THE RECORD OF OPENINGS, so a screen is asked for once, when it is opened: no prefetch, no polling, no refetch on focus,
// and a second ask while the first is still on its way joins it. The code is held in this component's state while it is typed and nowhere else.
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Navigate } from 'react-router-dom';
import { OwnerScreens, type LookupAnswer } from './OwnerScreens';

type Door =
  | { state: 'asking' | 'code' | 'wrong' | 'locked' | 'unavailable' | 'gone' }
  | { state: 'open'; screen: string; body: unknown };

const asks = new Map<string, Promise<Door>>();

// THE HALF HOUR. The door is open for 30 minutes from the code the server accepted, and asking does not lengthen it. When it ends the page clears itself: a clock in the page, never a request (each request writes a line in the record).
// An answer that carries X-Owner-Door-Left says how many seconds remain, and that is counted; without it the 30 minutes are counted here, from the code, or from the first screen if the door was already open.
const OPEN_FOR_MS = 30 * 60_000;
const TICK_MS = 5_000;
let endsAt: number | null = null;
function heard(res: Response): void {
  const said = res.headers.get('X-Owner-Door-Left');
  if (said !== null && /^\d+$/.test(said)) endsAt = Date.now() + Math.min(Number(said) * 1000, OPEN_FOR_MS);
  else if (endsAt === null) endsAt = Date.now() + OPEN_FOR_MS;
}

function askScreen(screen: string): Promise<Door> {
  const running = asks.get(screen);
  if (running) return running;
  const ask = (async (): Promise<Door> => {
    try {
      const res = await fetch(`/api/owner/screen/${screen}`, { credentials: 'include' });
      if (res.status === 200) {
        const body = (await res.json()) as unknown;
        heard(res);
        return { state: 'open', screen, body };
      }
      if (res.status === 401) { endsAt = null; return (await signedOut(res)) ? { state: 'gone' } : { state: 'code' }; }
      if (res.status === 404) return { state: 'gone' };
      return { state: 'unavailable' };
    } catch {
      return { state: 'unavailable' };
    }
  })();
  asks.set(screen, ask);
  void ask.finally(() => { if (asks.get(screen) === ask) asks.delete(screen); });
  return ask;
}

// The door's own 401 says 'code' or 'wrong'. The app's says 'Not authenticated': she is not signed in, so there is no door to show her (the front door, as for anyone it is not for).
async function signedOut(res: Response): Promise<boolean> {
  try { return ((await res.json()) as { error?: unknown }).error === 'Not authenticated'; } catch { return false; }
}

async function sendCode(code: string): Promise<'right' | 'wrong' | 'locked' | 'gone' | 'unavailable'> {
  try {
    const res = await fetch('/api/owner/code', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }) });
    if (res.status === 204) { endsAt = null; heard(res); return 'right'; }
    if (res.status === 401) return (await signedOut(res)) ? 'gone' : 'wrong';
    if (res.status === 429) return 'locked';
    if (res.status === 404) return 'gone';
    return 'unavailable';
  } catch {
    return 'unavailable';
  }
}

// The account lookup. The address goes in the body and nowhere else. A 404 here can be the lookup's own switch, off, so it is a sentence and not the front door.
async function askLookup(email: string): Promise<LookupAnswer | 'code'> {
  const say = (words: string): LookupAnswer => ({ kind: 'say', words });
  try {
    const res = await fetch('/api/owner/lookup', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
    if (res.status === 200) return (await res.json()) as LookupAnswer;
    if (res.status === 401) { endsAt = null; return 'code'; }
    if (res.status === 400) return say('That doesn’t look like one email address.');
    if (res.status === 404) return say('Looking up an account isn’t turned on.');
    if (res.status === 429) return say('Too many lookups. Try again in a minute.');
  } catch { /* the sentence below */ }
  return say('The lookup can’t answer right now.');
}

// THE DARK MODE SWITCH (Nick, Dec 11: "Looks good, except I'll want a dark mode"; ruled: it follows the device, with a switch, and the choice stays in this browser). Nothing is sent and nothing is kept on the account.
const TONE_KEY = 'wrizo-owner-tone';
type Tone = 'light' | 'dark';
function keptTone(): Tone | null {
  try { const v = localStorage.getItem(TONE_KEY); return v === 'dark' || v === 'light' ? v : null; } catch { return null; }
}
const DEVICE_DARK = '(prefers-color-scheme: dark)';

function ToneSwitch({ dark, onPress }: { dark: boolean; onPress: () => void }) {
  const name = dark ? 'Light mode' : 'Dark mode';
  return (
    <button type="button" className="od-tone" data-owner-tone aria-label={name} title={name} onClick={onPress}>
      <svg viewBox="0 0 20 20" aria-hidden="true">
        {dark
          ? <><circle cx="10" cy="10" r="3.6" /><path d="M10 2v2.4M10 15.6V18M2 10h2.4M15.6 10H18M4.3 4.3L6 6M14 14l1.7 1.7M15.7 4.3L14 6M6 14l-1.7 1.7" /></>
          : <path d="M16.2 12.4A6.8 6.8 0 0 1 7.6 3.8a6.8 6.8 0 1 0 8.6 8.6z" />}
      </svg>
    </button>
  );
}

const SAY: Record<string, string> = {
  wrong: 'That code didn’t work.',
  locked: 'Try again in 15 minutes.',
  unavailable: 'The dashboard can’t open right now.',
};

const STYLE = `
.owner-door { --od-room: #F3F3F0; --od-card: #FFFFFF; --od-line: #CFCFC8; --od-big: #1E2226; --od-quiet: #6B7178; --od-red: #A2423D; --od-rail: #EAEAE6; --od-hair: #E0E0DA; --od-body: #3D434A; --od-blue: #2F6690; position: fixed; inset: 0; z-index: 10000; display: grid; place-items: center; background: var(--od-room); color: var(--od-big); font-family: system-ui, sans-serif; }
@media (prefers-color-scheme: dark) { .owner-door { --od-room: #1A1D21; --od-card: #22262B; --od-line: #454C54; --od-big: #E6E8EB; --od-quiet: #969DA5; --od-red: #EC8D85; --od-rail: #15181B; --od-hair: #31363D; --od-body: #C3C8CE; --od-blue: #7FB2DA; } }
.owner-door[data-od-tone="light"] { --od-room: #F3F3F0; --od-card: #FFFFFF; --od-line: #CFCFC8; --od-big: #1E2226; --od-quiet: #6B7178; --od-red: #A2423D; --od-rail: #EAEAE6; --od-hair: #E0E0DA; --od-body: #3D434A; --od-blue: #2F6690; }
.owner-door[data-od-tone="dark"] { --od-room: #1A1D21; --od-card: #22262B; --od-line: #454C54; --od-big: #E6E8EB; --od-quiet: #969DA5; --od-red: #EC8D85; --od-rail: #15181B; --od-hair: #31363D; --od-body: #C3C8CE; --od-blue: #7FB2DA; }
.od-tone { position: absolute; top: 14px; right: 16px; z-index: 1; width: 34px; height: 34px; display: grid; place-items: center; padding: 0; border: 1px solid var(--od-hair); border-radius: 10px; background: var(--od-card); color: var(--od-big); cursor: pointer; }
.od-tone svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }
.od-tone:focus-visible { outline: 2px solid var(--od-blue); outline-offset: 1px; }
.owner-door h1, .owner-door h2, .owner-door h3 { font-family: system-ui, sans-serif; letter-spacing: normal; }
.owner-door-card { width: 320px; box-sizing: border-box; padding: 28px; background: var(--od-card); border: 1px solid var(--od-line); border-radius: 16px; display: grid; gap: 14px; text-align: center; }
.owner-door-card h1 { margin: 0; font-size: 18px; font-weight: 650; }
.owner-door-card p { margin: 0; font-size: 14px; color: var(--od-quiet); }
.owner-door-card p[role="alert"] { color: var(--od-red); }
.owner-door-card input { box-sizing: border-box; width: 100%; height: 48px; border: 1px solid var(--od-line); border-radius: 10px; background: transparent; color: inherit; text-align: center; font-size: 24px; letter-spacing: 0.35em; font-variant-numeric: tabular-nums; }
.owner-door-card button { font-family: inherit; height: 42px; border: 0; border-radius: 10px; background: var(--od-big); color: var(--od-card); font-size: 15px; font-weight: 600; cursor: pointer; }
.owner-door-card button:disabled { opacity: 0.4; cursor: default; }
@media (min-width: 1600px) { .owner-door-card { zoom: 1.25; } }
`;

const FIRST = 'this_week';

export default function OwnerDoor() {
  const [door, setDoor] = useState<Door>({ state: 'asking' });
  const [code, setCode] = useState('');
  const [sending, setSending] = useState(false);
  const [tone, setTone] = useState<Tone | null>(keptTone);
  const [deviceDark, setDeviceDark] = useState(() => window.matchMedia(DEVICE_DARK).matches);
  useEffect(() => {
    const media = window.matchMedia(DEVICE_DARK);
    const heardTone = () => setDeviceDark(media.matches);
    media.addEventListener('change', heardTone);
    return () => media.removeEventListener('change', heardTone);
  }, []);
  const dark = tone ? tone === 'dark' : deviceDark;
  const flip = () => {
    const next: Tone = dark ? 'light' : 'dark';
    setTone(next);
    try { localStorage.setItem(TONE_KEY, next); } catch { /* the choice lasts this visit */ }
  };
  // the screen last asked for: an answer that comes back after another screen was pressed, or after the half hour ended, is dropped
  const want = useRef(FIRST);
  const ended = useRef(0);
  const show = useCallback(async (screen: string) => {
    want.current = screen;
    const turn = ended.current;
    const next = await askScreen(screen);
    if (want.current === screen && ended.current === turn) setDoor(next);
  }, []);

  // while numbers are up, the page watches for the end of the half hour; a laptop that slept is caught as it wakes
  const open = door.state === 'open';
  useEffect(() => {
    if (!open) return;
    const look = () => {
      if (endsAt === null || Date.now() < endsAt) return;
      endsAt = null;
      ended.current += 1;
      asks.clear();
      setDoor({ state: 'code' });
    };
    const timer = window.setInterval(look, TICK_MS);
    document.addEventListener('visibilitychange', look);
    window.addEventListener('focus', look);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', look);
      window.removeEventListener('focus', look);
    };
  }, [open]);

  useEffect(() => {
    void show(FIRST);
  }, [show]);

  const look = useCallback(async (email: string) => {
    const got = await askLookup(email);
    if (got !== 'code') return got;
    setDoor({ state: 'code' });
    return null;
  }, []);

  // while the owner's page is up, the app behind it takes no focus and no presses
  const [layer, setLayer] = useState<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!layer) return;
    const behind = Array.from(document.body.children).filter((e) => e !== layer && !e.hasAttribute('inert'));
    behind.forEach((e) => e.setAttribute('inert', ''));
    return () => { behind.forEach((e) => e.removeAttribute('inert')); };
  }, [layer]);

  const submit = useCallback(async (e: { preventDefault(): void }) => {
    e.preventDefault();
    if (sending || code.length !== 6) return;
    setSending(true);
    const said = await sendCode(code);
    setCode('');
    if (said === 'right') await show(want.current);
    else setDoor({ state: said });
    setSending(false);
  }, [code, sending, show]);

  if (door.state === 'gone') return <Navigate to="/" replace />;
  if (door.state === 'asking') return null;
  const box = door.state === 'code' || door.state === 'wrong';
  return createPortal(
    <div className="owner-door" ref={setLayer} data-owner-door={door.state} data-od-tone={tone ?? undefined}>
      <style>{STYLE}</style>
      <ToneSwitch dark={dark} onPress={flip} />
      {door.state === 'open' ? (
        <OwnerScreens screen={door.screen} data={door.body} look={look} onGo={(screen) => { if (screen !== door.screen || want.current !== door.screen) void show(screen); }} />
      ) : (
        <form className="owner-door-card" onSubmit={(e) => { void submit(e); }}>
          <h1>Wrizo · Owner</h1>
          {box && <p>The six numbers your phone is showing.</p>}
          {SAY[door.state] && <p role="alert">{SAY[door.state]}</p>}
          {box && (
            <>
              <input data-owner-code value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                inputMode="numeric" autoComplete="one-time-code" aria-label="The six numbers your phone is showing" autoFocus />
              <button type="submit" data-owner-send disabled={code.length !== 6 || sending}>Open</button>
            </>
          )}
        </form>
      )}
    </div>,
    document.body,
  );
}
