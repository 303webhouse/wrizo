import { useEffect, useState } from 'react';
import { ensureThemeFonts } from './themeFonts';

// TH1 Slice 0 — the theme seam's selection mechanism. A theme is a
// `data-theme` attribute on <html> plus per-theme CSS blocks (index.css);
// this store owns only WHICH theme is active, persisted, and reflects it
// onto the attribute — zero runtime cost, no component reads this value to
// render (components read CSS custom properties, never `theme` itself).
//
// TH2 — 'flux' joins the union, exactly the literal-add TH1's comment
// anticipated; later Volant/Nomad/Machina follow the same pattern.
export type ThemeId = 'plateau' | 'flux' | 'machina';

const REGISTERED: readonly ThemeId[] = ['plateau', 'flux', 'machina'];

// per-theme config: a new page's typewriter default is the theme's call; marked slots, not registered (each joins the union and this table in the same edit): nomad: { typewriterDefault: true }, volant: TBD (do not guess) [theme §1]
export interface ThemeConfig { typewriterDefault: boolean }
export const THEME_CONFIG: Record<ThemeId, ThemeConfig> = {
  plateau: { typewriterDefault: true },
  flux: { typewriterDefault: false },
  machina: { typewriterDefault: false },
};
const KEY = 'wrizo-theme';
const DEFAULT: ThemeId = 'plateau';

function isRegistered(v: unknown): v is ThemeId {
  return typeof v === 'string' && (REGISTERED as readonly string[]).includes(v);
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

export function setTheme(theme: ThemeId): void {
  if (!isRegistered(theme)) return; // unknown theme id — no-op, never a blank/broken root
  current = theme;
  try { localStorage.setItem(KEY, theme); } catch { /* ignore */ }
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
