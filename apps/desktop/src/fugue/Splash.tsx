// FUGUE'S SPLASH IS NICK'S OWN (Dec 16; Dec 30, 4:49 pm: "Let's have the slanted lines that cut down and spread out disappear once the words are in except for the buttons at the bottom, which retain the slanted lines as a left/right border for each").
// Two slashes come down for each line of words, part, and the words stand between them: the name, then the line under it, then the two doors. The name's and the line's slashes go; each door keeps its two, orange when pointed at.
// The door she presses opens the room itself: its slashes grow to the height of the window and part, and the desk stands between them (fugue/cut.ts openRoom).
// One drawing for all three uses (components/Splash.tsx, components/Arrival.tsx): 'splash' runs it, 'door' is its last frame with the doors alive, 'still' the last frame behind the sign-in. Every frame is worked out from the time alone.
import { useEffect, useRef, useState } from 'react';
import { openRoom } from './cut';

export interface FugueSplashProps { reduced: boolean; width?: number; height?: number; onFloorReached: () => void; mode?: 'splash' | 'door' | 'still'; authed?: boolean | null; words: readonly [string, string]; tagline: string; front?: boolean; live?: boolean; onWrite?: () => void; onSecond?: () => void }
interface Unit { id: string; cx: number; cy: number; size: number; weight: number; space: number; h: number; line: number; gap: number; travel: number; stretch: number; late: number; tIn: number; dIn: number; tPart: number; dPart: number; door?: boolean; trail?: boolean; tOut?: number; dOut?: number; soft?: boolean }
const UNITS: readonly Unit[] = [
  { id: 'logo', cx: 768, cy: 372, size: 46, weight: 400, space: 0.28, h: 78, line: 2.2, gap: 34, travel: 820, stretch: 7, late: 0.07, tIn: 0.25, dIn: 0.55, tPart: 0.95, dPart: 0.8, trail: true, tOut: 1.85, dOut: 0.55 },
  { id: 'tag', cx: 768, cy: 452, size: 13, weight: 300, space: 0.34, h: 22, line: 1.2, gap: 16, travel: 90, stretch: 2, late: 0.05, tIn: 1.8, dIn: 0.32, tPart: 2.12, dPart: 0.6, soft: true, tOut: 2.82, dOut: 0.5 },
  { id: 'write', cx: 656, cy: 548, size: 14, weight: 300, space: 0.3, h: 26, line: 1.3, gap: 15, travel: 90, stretch: 2, late: 0.05, tIn: 3.75, dIn: 0.32, tPart: 4.07, dPart: 0.5, door: true },
  { id: 'resume', cx: 880, cy: 548, size: 14, weight: 300, space: 0.3, h: 26, line: 1.3, gap: 15, travel: 90, stretch: 2, late: 0.05, tIn: 3.83, dIn: 0.32, tPart: 4.15, dPart: 0.5, door: true },
];
const FLOOR_MS = 4900, SX = -1 / Math.sqrt(5), SY = 2 / Math.sqrt(5);
const clamp = (v: number): number => Math.min(1, Math.max(0, v)), mix = (a: number, b: number, k: number): number => a + (b - a) * k, out = (k: number): number => 1 - (1 - clamp(k)) ** 3, io = (k: number): number => { const v = clamp(k); return v * v * (3 - 2 * v); };

export default function FugueSplash({ reduced, onFloorReached, mode = 'splash', words, tagline, front = false, live = false, onWrite, onSecond }: FugueSplashProps) {
  const svg = useRef<SVGSVGElement>(null), [ready, setReady] = useState(false), run = mode === 'splash' && !reduced, doors = mode === 'door' || (mode === 'splash' && front);
  const units = doors ? UNITS : UNITS.filter((u) => !u.door), wordOf = (u: Unit): string => (u.id === 'logo' ? 'Wrizo' : u.id === 'tag' ? tagline.replace(/\.$/, '') : u.id === 'write' ? words[0] : words[1]);
  // the letters first: every line's slashes stand as wide apart as its words are long
  useEffect(() => { let here = true; void Promise.all(["400 46px 'Jost Variable'", "300 14px 'Jost Variable'"].map((f) => document.fonts.load(f).catch(() => undefined))).then(() => { if (here) setReady(true); }); const n = window.setTimeout(() => { if (here) setReady(true); }, 900); return () => { here = false; window.clearTimeout(n); }; }, []);
  useEffect(() => {
    if (mode !== 'splash') return undefined;
    if (reduced) { onFloorReached(); return undefined; }
    const n = window.setTimeout(onFloorReached, FLOOR_MS); return () => window.clearTimeout(n);
  }, [mode, reduced, onFloorReached]);
  useEffect(() => {
    const root = svg.current; if (!ready || !root) return undefined;
    const parts = units.map((u) => { const g = root.querySelector(`[data-unit="${u.id}"]`)!, text = g.querySelector('text')!; text.setAttribute('letter-spacing', String(u.space * u.size)); const w = text.getComputedTextLength() - u.space * u.size; return { u, text, half: w / 2 + u.gap + u.h / 4, lines: [...g.querySelectorAll<SVGLineElement>('.fg-s')], trails: [...root.querySelectorAll<SVGLineElement>(`[data-trail="${u.id}"]`)], cut: root.querySelector(`#fg-cut-${u.id}-${mode} polygon`)! }; });
    const at = (t: number): void => {
      for (const { u, text, half, lines, trails, cut } of parts) {
        const o = io((t - u.tPart) / u.dPart), shut = u.h * 0.2, off = mix(shut, half, o);
        lines.forEach((l, i) => {
          const k = out((t - u.tIn - i * u.late) / u.dIn), b = (1 - k) * u.travel, x = u.cx + (i ? off : -off) - SX * b, y = u.cy - SY * b, h = ((u.h / 2) * (1 + (1 - k) * u.stretch) * Math.sqrt(5)) / 2, gone = u.tOut === undefined ? 0 : io((t - u.tOut - i * u.late) / u.dOut!), up = h * (1 - 2 * gone);
          l.setAttribute('x1', String(x + SX * h)); l.setAttribute('y1', String(y + SY * h)); l.setAttribute('x2', String(x - SX * up)); l.setAttribute('y2', String(y - SY * up)); l.setAttribute('opacity', String(t < u.tIn + i * u.late || gone >= 1 ? 0 : Math.min(1, 0.25 + k * 1.5) * (1 - gone * gone)));
          const q = trails[i]; if (q) { const x0 = u.cx + (i ? shut : -shut), born = (t - u.tIn - i * u.late) / u.dIn; q.setAttribute('x1', String(x0 - SX * 900)); q.setAttribute('y1', String(u.cy - SY * 900)); q.setAttribute('x2', String(x)); q.setAttribute('y2', String(y)); q.setAttribute('opacity', String(born < 0 ? 0 : 0.22 * clamp(born * 3) * (1 - clamp((t - u.tIn - u.dIn * 0.7) / 0.55)))); }
        });
        const a = off - u.line - 3, top = u.cy - u.h / 2 - 4, foot = u.cy + u.h / 2 + 4, sl = (u.h / 2 + 4) / 2, space = u.space * u.size * mix(0.55, 1, o);
        cut.setAttribute('points', a <= 0 ? '' : `${u.cx - a + sl},${top} ${u.cx + a + sl},${top} ${u.cx + a - sl},${foot} ${u.cx - a - sl},${foot}`);
        text.setAttribute('letter-spacing', String(space)); text.setAttribute('x', String(u.cx + space / 2)); text.setAttribute('opacity', String(clamp(o * 4)));
      }
    };
    if (!run) { at(99); return undefined; }
    let raf = 0; const t0 = performance.now(), go = (n: number): void => { at((n - t0) / 1000); if (n - t0 < FLOOR_MS) raf = requestAnimationFrame(go); };
    at(0); raf = requestAnimationFrame(go); return () => cancelAnimationFrame(raf);
  }, [ready, run, doors, words, tagline, mode]);   // eslint-disable-line react-hooks/exhaustive-deps

  const press = (u: Unit, act?: () => void) => { if (!live || !act) return; const m = svg.current?.getScreenCTM(); if (m && svg.current && u.id === 'write') openRoom(svg.current, u.cx * m.a + m.e); act(); };
  return (
    <svg ref={svg} className="wz-fugue-splash" data-mode={mode} viewBox="0 0 1536 864" preserveAspectRatio="xMidYMid meet" role={mode === 'door' ? 'group' : undefined} aria-label={mode === 'door' ? `Wrizo. ${tagline}` : undefined} aria-hidden={mode === 'door' ? undefined : true}>
      <defs>{units.map((u) => <clipPath key={u.id} id={`fg-cut-${u.id}-${mode}`}><polygon points="" /></clipPath>)}</defs>
      {units.filter((u) => u.trail).flatMap((u) => [0, 1].map((i) => <line key={`${u.id}${i}`} data-trail={u.id} className="fg-trail" strokeWidth={1} opacity={0} />))}
      {units.map((u) => { const act = u.id === 'write' ? onWrite : onSecond, button = mode === 'door' && u.door; return (
        <g key={u.id} data-unit={u.id} className={u.door ? 'fg-door' : undefined} {...(button ? { role: 'button', tabIndex: 0, 'aria-label': wordOf(u), 'aria-disabled': live ? undefined : true, onClick: () => press(u, act), onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(u, act); } } } : {})}>
          {button && <rect x={u.cx - 96} y={u.cy - 26} width={192} height={52} fill="transparent" />}
          <text x={u.cx} y={u.cy} fontSize={u.size} fontWeight={u.weight} className={u.soft ? 'fg-soft' : undefined} clipPath={`url(#fg-cut-${u.id}-${mode})`} opacity={0}>{wordOf(u)}</text>
          {[0, 1].map((i) => <line key={i} className={`fg-s${u.soft ? ' fg-soft' : ''}`} strokeWidth={u.line} strokeLinecap="square" opacity={0} />)}
        </g>); })}
    </svg>
  );
}
