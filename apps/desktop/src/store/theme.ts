import { useEffect, useState } from 'react';
import { ensureThemeFonts } from './themeFonts';
import { NOMAD_GATE } from './nomadGate';
import { FUGUE_GATE } from './fugueGate';

// TH1 Slice 0 — the theme seam's selection mechanism. A theme is a
// `data-theme` attribute on <html> plus per-theme CSS blocks (index.css);
// this store owns only WHICH theme is active, persisted, and reflects it
// onto the attribute — zero runtime cost, no component reads this value to
// render (components read CSS custom properties, never `theme` itself).
//
// TH2 — 'flux' joins the union, exactly the literal-add TH1's comment
// anticipated; later Volant/Nomad/Machina follow the same pattern.
// NOMAD (Dec 1 2026): the fourth id joins the union, but it is REGISTERED only on a device that asked for it (store/nomadGate.ts, ?nomad=1): REGISTERED below stays Arbor, Flux, Machina, and isRegistered
// adds 'nomad' through the gate alone, so setTheme, load and the chooser never see the id anywhere else.
export type ThemeId = 'plateau' | 'flux' | 'machina' | 'nomad' | 'volant';   // volant is Fugue (its first name stays in the code; behind store/fugueGate.ts)

const REGISTERED: readonly ThemeId[] = ['plateau', 'flux', 'machina'];

// per-theme config: a new page's typewriter default is the theme's call; marked slots, not registered (each joins the union and this table in the same edit): nomad: { typewriterDefault: true }, volant: TBD (do not guess) [theme §1]
export interface ThemeConfig { typewriterDefault: boolean }
export const THEME_CONFIG: Record<ThemeId, ThemeConfig> = {
  plateau: { typewriterDefault: true },
  flux: { typewriterDefault: false },
  machina: { typewriterDefault: false },
  nomad: { typewriterDefault: false },   // "No Typewriter outside Arbor" (Nick, Oct 22)
  volant: { typewriterDefault: false },
};
const KEY = 'wrizo-theme';
const DEFAULT: ThemeId = 'plateau';

function isRegistered(v: unknown): v is ThemeId {
  return typeof v === 'string' && ((REGISTERED as readonly string[]).includes(v) || (v === 'nomad' && NOMAD_GATE) || (v === 'volant' && FUGUE_GATE));
}

function load(): ThemeId {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(KEY) : null;
    return isRegistered(raw) ? raw : DEFAULT;
  } catch {
    return DEFAULT;
  }
}

let current: ThemeId = load();
const subs = new Set<(t: ThemeId) => void>();

function applyAttribute(theme: ThemeId) {
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', theme);
  }
  ensureThemeFonts(theme);
}

/** Follow every theme switch (themeCast.ts's data-cast attribute appears and disappears with Machina itself). Returns the unsubscribe. */
export function subscribeTheme(fn: (t: ThemeId) => void): () => void {
  subs.add(fn);
  return () => { subs.delete(fn); };
}

export function getTheme(): ThemeId {
  return current;
}

/** "No theme chosen yet" (flourish-v3 §4, the first-open chooser): nothing has ever saved a theme on this device. Reads what setTheme writes; saves nothing. */
export function themeChosen(): boolean {
  try { return typeof localStorage !== 'undefined' && localStorage.getItem(KEY) !== null; } catch { return true; }
}

const going = new Set<() => void>();
/** Told just before another theme is put on, while the old one still stands: a theme lays her words out anew, and her Page keeps the line she is on (pages/pageEditor/useHerPlace.ts). */
export function onThemeGoing(fn: () => void): () => void { going.add(fn); return () => { going.delete(fn); }; }

export function setTheme(theme: ThemeId): void {
  if (!isRegistered(theme)) return; // unknown theme id — no-op, never a blank/broken root
  if (theme !== current) going.forEach((fn) => fn());
  current = theme;
  try { localStorage.setItem(KEY, theme); } catch { /* ignore */ }
  applyAttribute(current);
  subs.forEach(fn => fn(current));
}

/** The theme chosen ON THIS DEVICE, or null when none ever was. */
export function savedTheme(): ThemeId | null {
  return themeChosen() ? load() : null;
}

/** WEAR a theme without choosing it (the phone follows the desk's, src/mobile/dress.ts): applied and followed like a pick, and NOTHING is saved on the device. null puts this device's own back. */
export function wearTheme(theme: ThemeId | null): void {
  const next = theme ?? load();
  if (!isRegistered(next) || next === current) return;
  going.forEach((fn) => fn());
  current = next;
  applyAttribute(current);
  subs.forEach(fn => fn(current));
}

// Called once at app boot (main.tsx) — puts the attribute on <html> before
// first paint-adjacent render so there is never a themeless flash.
export function initTheme(): void {
  applyAttribute(current);
}

export function useTheme(): ThemeId {
  const [value, setValue] = useState(current);
  useEffect(() => {
    const fn = (t: ThemeId) => setValue(t);
    subs.add(fn);
    setValue(current);
    return () => { subs.delete(fn); };
  }, []);
  return value;
}

// Test/inspection seam (the resumeVocab.ts / wrizoVocab pattern).
if (typeof window !== 'undefined') {
  (window as unknown as { wrizoTheme?: unknown }).wrizoTheme = { get: getTheme, set: setTheme, REGISTERED };
}
