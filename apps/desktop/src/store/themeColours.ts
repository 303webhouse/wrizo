// THE THEMES PANEL'S COLOURS (Nick's Nov 30 review §7; nov30-frames §3; themes-panel-v1.png; Fable, Dec 1 10:26: accepted with A to C). Saved with the switches in
// users.prefs themeCustom.<theme> as a hex per picker: page, accent, tabs. The FIRST swatch is today's look and saves nothing. Her own colour ("+") is kept only
// once it holds the floor: Page 13.9:1 for the page's words, Accent and Tab colours readable where they are drawn. Brass and the choice orange never move.
// This file puts what she picked on <html> (data-tc-page / -accent / -tabs and the --tc-* values); the sheets obey it (29-themes-panel.css for the page,
// arbor-v2.css and machina-v2.css for accents and tabs). A page pick also sets the page's tone, whatever the Page row says (ruling C).
import { useSyncExternalStore } from 'react';
import { subscribePrefs } from '../reorg/prefsSaved';
import { glowChanged } from './fluxGlow';
import { customValue, setCustomValue } from './themeCustom';
import { setPageOverride, type PageTone } from './themePrefs';
import type { ThemeId } from './theme';
import type { DeskTermId } from './deskLexicon';

export type ColourKey = 'tabs' | 'page' | 'accent' | 'glow';
export interface Swatch { hex: string; name: DeskTermId }

/** The swatches as the Wrizors drew them; Arbor's tabs are the app's own cloths (ruling A: today's three, every tab olive, every tab blue). */
export const SWATCHES: Record<ThemeId, Partial<Record<ColourKey, Swatch[]>>> = {
  plateau: {
    tabs: [{ hex: '#A8392F', name: 'themesGarden' }, { hex: '#56632E', name: 'themesOlive' }, { hex: '#7FA0BC', name: 'themesBlue' }],
    page: [{ hex: '#FBF7EC', name: 'themesCream' }, { hex: '#FFFFFF', name: 'themesWhite' }, { hex: '#F3EBD8', name: 'themesParchment' }],
    accent: [{ hex: '#C9D19F', name: 'themesOlive' }, { hex: '#E0B66A', name: 'themesHoney' }, { hex: '#B9AA8C', name: 'themesTaupe' }],
  },
  flux: {
    page: [{ hex: '#0D1927', name: 'themesNavy' }, { hex: '#101418', name: 'themesBlack' }, { hex: '#E7F4F1', name: 'themesPale' }],
    glow: [{ hex: '#00C2FF', name: 'themesCyan' }, { hex: '#FF3E9E', name: 'themesPink' }, { hex: '#7CFFB2', name: 'themesMint' }],
  },
  machina: {
    accent: [{ hex: '#9DB8CF', name: 'themesSteel' }, { hex: '#D9C27A', name: 'themesSand' }, { hex: '#A9B8A0', name: 'themesSage' }],
    page: [{ hex: '#FFFFFF', name: 'themesWhite' }, { hex: '#F6F4EE', name: 'themesIvory' }, { hex: '#1A1D25', name: 'themesSlate' }],
  },
  nomad: {},   // Nomad's page is the ground, so it has no colour pickers
  volant: {},   // Fugue's page is the light itself: white by day, black's neighbor by night
};

/** Each theme's own page, light and dark, as its sheets draw it: what the first Page swatch gives back while another colour is picked. */
export const TODAY_PAGE: Record<ThemeId, Record<PageTone, string>> = {
  plateau: { light: '#F3EDE1', dark: '#1A1510' },
  flux: { light: '#F4F7F8', dark: '#0C1826' },
  machina: { light: '#FBFBFA', dark: '#1A1B1D' },
  nomad: { light: '#F5F4E6', dark: '#140708' },   // the ground, day and night
  volant: { light: '#FFFFFF', dark: '#181B20' },
};

// ---- the colour sums (WCAG's own) ------------------------------------------------------------------------------------
const HEX = /^#[0-9A-F]{6}$/;
const rgb = (h: string): number[] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hexOf = (c: number[]): string => `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
const lum = (h: string): number => rgb(h).map((v) => { const s = v / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
export const contrast = (a: string, b: string): number => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const mix = (a: string, b: string, t: number): string => { const to = rgb(b); return hexOf(rgb(a).map((v, i) => v + (to[i] - v) * t)); };
/** The first step from `from` toward `to` at which `holds`, and how far that is. */
function toward(from: string, to: string, holds: (c: string) => boolean): { hex: string; far: number } {
  for (let k = 0; k <= 100; k++) { const c = mix(from, to, k / 100); if (holds(c)) return { hex: c, far: k / 100 }; }
  return { hex: to, far: 1 };
}
const BLACK = '#000000';
const WHITE = '#FFFFFF';
const PAGE_FLOOR = 14;   // 13.9:1 is the floor; a hair above it, so a rounded reading never falls under

/** A page colour that can hold her words: itself, or the nearest shade that can. */
export function fitPage(hex: string): string {
  if (contrast(hex, BLACK) >= PAGE_FLOOR || contrast(hex, WHITE) >= PAGE_FLOOR) return hex;
  const lighter = toward(hex, WHITE, (c) => contrast(c, BLACK) >= PAGE_FLOOR);
  const darker = toward(hex, BLACK, (c) => contrast(c, WHITE) >= PAGE_FLOOR);
  return lighter.far <= darker.far ? lighter.hex : darker.hex;
}
export const toneOf = (hex: string): PageTone => (contrast(hex, BLACK) >= contrast(hex, WHITE) ? 'light' : 'dark');

// each theme's own words on a light and a dark page: kept when they hold the floor on her colour, moved only as far as they must
const INK: Record<ThemeId, Record<PageTone, [string, string]>> = {
  plateau: { light: ['#241A10', '#6B5F4E'], dark: ['#EFE4CB', '#B9AA8C'] },
  flux: { light: ['#042632', '#063848'], dark: ['#E8F6FA', '#57D0F5'] },
  machina: { light: ['#1C1C1C', '#5E666E'], dark: ['#E8E8E5', '#9AA1A8'] },
  nomad: { light: ['#1F2415', '#5A6140'], dark: ['#F0E9D6', '#C9A98A'] },
  volant: { light: ['#23272B', '#4E545B'], dark: ['#E8E9E6', '#A6ABB1'] },
};
function pageSet(theme: ThemeId, paper: string): Record<string, string> {
  const tone = toneOf(paper);
  const end = tone === 'light' ? BLACK : WHITE;
  const [ink0, low0] = INK[theme][tone];
  const ink = toward(ink0, end, (c) => contrast(paper, c) >= PAGE_FLOOR).hex;
  const low = toward(low0, end, (c) => contrast(paper, c) >= 4.6).hex;
  return { '--tc-paper': paper, '--tc-paper-dim': mix(paper, ink, 0.04), '--tc-paper-border': mix(paper, ink, 0.18), '--tc-ink': ink, '--tc-ink-low': low };
}

// the accent is drawn on dark surfaces and on light ones: one shade for each, from the same pick. The two surfaces are each theme's least forgiving.
const SURFACE: Partial<Record<ThemeId, { dark: string; light: string }>> = {
  plateau: { dark: '#33261B', light: '#E9E1D2' },
  machina: { dark: '#262A31', light: '#EEF0F5' },
};
function accentSet(theme: ThemeId, pick: string): Record<string, string> | null {
  const on = SURFACE[theme];
  if (!on) return null;
  return {
    '--tc-accent-lit': toward(pick, WHITE, (c) => contrast(c, on.dark) >= 4.6).hex,
    '--tc-accent-deep': toward(pick, BLACK, (c) => contrast(c, on.light) >= 4.6).hex,
  };
}

// a folder tab carries its word: Arbor's cream or walnut, whichever reads; a cloth neither reads on is moved until one does
const CREAM = '#EFE4CB';
const WALNUT = '#2B1D12';
const wordOn = (cloth: string): string => (contrast(cloth, CREAM) >= contrast(cloth, WALNUT) ? CREAM : WALNUT);
function fitCloth(hex: string): string {
  const word = wordOn(hex);
  if (contrast(hex, word) >= 4.6) return hex;
  return toward(hex, word === CREAM ? BLACK : WHITE, (c) => contrast(c, word) >= 4.6).hex;
}

// Flux's glow is drawn on its dark glass (the lightest of it, --ink-800) and read as text in places (the rail's chosen row, a notice's button): it holds 4.6:1 there,
// which is also the 3:1 the room asked for with room to spare. Its deeper shade is the Schema's selected link on a light page, 3:1 on that page.
const GLOW_ROOM = '#122336';
const GLOW_LIGHT = '#F4F7F8';
const fitGlow = (hex: string): string => toward(hex, WHITE, (c) => contrast(c, GLOW_ROOM) >= 4.6).hex;
function glowSet(pick: string): Record<string, string> {
  const g = fitGlow(pick);
  return { '--flux-glow': g, '--flux-glow-rgb': rgb(g).join(', '), '--flux-glow-deep': toward(g, BLACK, (c) => contrast(c, GLOW_LIGHT) >= 3.05).hex, '--flux-glow-edge-rgb': rgb(mix(g, BLACK, 0.23)).join(', ') };
}

/** What a pick of hers becomes before it is kept: itself, or the nearest shade that holds its floor. */
export function fitPick(theme: ThemeId, key: ColourKey, hex: string): string {
  const h = hex.toUpperCase();
  if (key === 'page') return fitPage(h);
  if (key === 'tabs') return fitCloth(h);
  if (key === 'glow') return fitGlow(h);
  const on = SURFACE[theme];
  // an accent under 3:1 on the theme's dark chrome is moved there; the light surfaces take their own deeper shade of it
  return on ? toward(h, WHITE, (c) => contrast(c, on.dark) >= 3.05).hex : h;
}

/** Her pick for this picker, or undefined (today's look). A value that is no colour, or on a theme without the picker, is not hers. */
export function colourOf(theme: ThemeId, key: ColourKey): string | undefined {
  if (!SWATCHES[theme]?.[key]) return undefined;
  const v = customValue(theme, key);
  return typeof v === 'string' && HEX.test(v) ? v : undefined;
}
export const setColour = (theme: ThemeId, key: ColourKey, hex: string | undefined): void => setCustomValue(theme, key, hex);
export function useColour(theme: ThemeId, key: ColourKey): string | undefined {
  return useSyncExternalStore(subscribePrefs, () => colourOf(theme, key));
}

// ---- onto <html> ------------------------------------------------------------------------------------------------------
const ALL_VARS = ['--flux-glow', '--flux-glow-rgb', '--flux-glow-deep', '--flux-glow-edge-rgb', '--tc-paper', '--tc-paper-dim', '--tc-paper-border', '--tc-ink', '--tc-ink-low', '--tc-accent-lit', '--tc-accent-deep', '--tc-tab', '--tc-tab-ink'];
function apply(): void {
  const root = document.documentElement;
  const theme = root.getAttribute('data-theme') as ThemeId | null;
  const want: Record<string, string> = {};
  const marks = { 'data-tc-page': false, 'data-tc-accent': false, 'data-tc-tabs': false, 'data-tc-glow': false };
  let tone: PageTone | null = null;
  if (theme && SWATCHES[theme]) {
    const page = colourOf(theme, 'page');
    if (page) { const paper = fitPage(page); Object.assign(want, pageSet(theme, paper)); tone = toneOf(paper); marks['data-tc-page'] = true; }
    const accent = colourOf(theme, 'accent');
    const shades = accent ? accentSet(theme, accent) : null;
    if (shades) { Object.assign(want, shades); marks['data-tc-accent'] = true; }
    const glow = colourOf(theme, 'glow');
    if (glow) { Object.assign(want, glowSet(glow)); marks['data-tc-glow'] = true; }
    const tabs = colourOf(theme, 'tabs');
    if (tabs) { const cloth = fitCloth(tabs); want['--tc-tab'] = cloth; want['--tc-tab-ink'] = wordOn(cloth); marks['data-tc-tabs'] = true; }
  }
  const before = root.style.getPropertyValue('--flux-glow');
  for (const name of ALL_VARS) { if (want[name]) root.style.setProperty(name, want[name]); else root.style.removeProperty(name); }
  if (root.style.getPropertyValue('--flux-glow') !== before) glowChanged();
  for (const [attr, on] of Object.entries(marks)) root.toggleAttribute(attr, on);
  setPageOverride(tone);
}

if (typeof document !== 'undefined' && typeof MutationObserver !== 'undefined' && document.documentElement?.setAttribute) {
  apply();
  subscribePrefs(apply);
  new MutationObserver(apply).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
}
