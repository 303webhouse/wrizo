// THREE COLORS (STUDIO's Color Roll; Fable, Dec 24, next wave three, part 3): five sets of three colors that sit well together, rolled. PURE, nothing imported: a roll is only offered; a set she presses goes in as
// swatches she made (store/inkSwatches.ts). Each set has a dark, a middle and a light one, so it can draw, shade and light; the five come from five different ways of choosing hues.

/** The ways: how far round the wheel the other two hues stand from the first. */
export const WAYS: readonly (readonly [number, number])[] = [
  [30, -30],    // neighbors
  [180, 20],    // across the wheel
  [150, 210],   // across, split in two
  [120, 240],   // a triangle
  [8, -8],      // one hue, three weights
];
// how light each of the three looks (relative luminance, as the eye weighs red, green and blue), and how strong its color is: dark, middle, light
const BANDS: readonly (readonly [number, number, number, number])[] = [[0.03, 0.065, 0.4, 0.7], [0.18, 0.28, 0.42, 0.75], [0.52, 0.68, 0.35, 0.7]];
const lumOf = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((at, v, i) => at + v * [0.2126, 0.7152, 0.0722][i], 0);
// a color of this hue and strength that looks as light as asked: a yellow and a blue of one HSL lightness are far apart to the eye
const asLightAs = (h: number, s: number, lum: number) => { let lo = 0, hi = 1; for (let i = 0; i < 20; i++) { const l = (lo + hi) / 2; if (lumOf(hexOfHsl(h, s, l)) < lum) lo = l; else hi = l; } return hexOfHsl(h, s, (lo + hi) / 2); };

export function hexOfHsl(h: number, s: number, l: number): string {
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => { const k = (n + h / 30) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return '#' + [f(0), f(8), f(4)].map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
}

/** Five sets of three, dark to light. `rnd` answers 0 to 1. */
export function rollColors(rnd: () => number = Math.random): string[][] {
  const start = rnd() * 360;
  const shift = Math.floor(rnd() * WAYS.length);
  return WAYS.map((_, i) => {
    const [second, third] = WAYS[(i + shift) % WAYS.length];
    const hue = start + i * 72 + (rnd() - 0.5) * 30;
    // which of the three carries the first hue changes, so the dark one is not always it
    const turn = Math.floor(rnd() * 3);
    const hues = [hue, hue + second, hue + third];
    return BANDS.map(([lo, hi, slo, shi], k) => asLightAs((((hues[(k + turn) % 3]) % 360) + 360) % 360, slo + rnd() * (shi - slo), lo + rnd() * (hi - lo)));
  });
}
