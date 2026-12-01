// FLUX'S GLOW (Nick's Nov 30 review §7; Fable, Dec 1 10:26: "make Flux's glow one variable first, unchanged at the default"). The cyan the Flux room is drawn in lives once,
// as --flux-glow (a hex) and --flux-glow-rgb (the same colour as "r, g, b", for the translucent ones) on Flux's root (styles/04-flux.css). Every stylesheet reads it. This
// file is the one place a script writes the colour down: the default, for a script that draws before the sheet is read or under a theme that has no glow, and the readers
// the canvas and the SVG need (they cannot take a var()). The splash, the logo, the theme picker's plates and the presets guide show Flux as Flux whatever she picks and keep their own.
export const GLOW_DEFAULT = '#00C2FF';
export const GLOW_RGB_DEFAULT = '0, 194, 255';

const read = (name: string): string => {
  if (typeof document === 'undefined' || !document.documentElement) return '';
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
};
/** The glow as a hex, as the room is drawing it now (the default when the room has none). */
export const glowHex = (): string => read('--flux-glow') || GLOW_DEFAULT;
/** The glow's deeper shade, for the Schema on a light page (the default is the approved #00719C). */
export const GLOW_DEEP_DEFAULT = '#00719C';
export const glowDeepHex = (): string => read('--flux-glow-deep') || GLOW_DEEP_DEFAULT;
/** The glow deepened, as "r, g, b": the light page's edge and the light Schema's trail (default 0, 150, 200). */
export const GLOW_EDGE_RGB_DEFAULT = '0, 150, 200';
export const glowEdgeRgb = (): string => read('--flux-glow-edge-rgb') || GLOW_EDGE_RGB_DEFAULT;
/** The glow as "r, g, b", for rgba(). */
export const glowRgb = (): string => read('--flux-glow-rgb') || GLOW_RGB_DEFAULT;
/** A colour a pure module wrote down as the default glow, drawn in the glow the room has now; any other colour as it is. */
export const glowFor = (color: string): string => (color.toLowerCase() === GLOW_DEFAULT.toLowerCase() ? glowHex() : color);
// what draws the glow itself (the Schema's canvas) is told when she picks another: store/themeColours.ts calls glowChanged() after it sets the variables
const listeners = new Set<() => void>();
export const subscribeGlow = (fn: () => void): (() => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
export const glowChanged = (): void => { for (const fn of [...listeners]) fn(); };
/** `rgba()` in the glow, as a string a style can hold: the room's own, or the default where there is none. */
export const glowAlpha = (a: number | string): string => `rgba(var(--flux-glow-rgb, ${GLOW_RGB_DEFAULT}), ${a})`;
