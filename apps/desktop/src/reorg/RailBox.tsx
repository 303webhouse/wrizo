import { lazy, Suspense } from 'react';
import { NEW_LAND } from '../nomad/newLand';
import { lettersOf } from './railData';
import { useBoxes } from './railMemory';
import { useTheme } from '../store/theme';
import { PinGlyph } from './pinIcons';
import { iconOf, showOf, type Pin } from './pins';
import { HONEY } from './railSaved';

// A PROJECT'S BOX (frames R1 to R5): its two letters on its colour, or her picture. Its look is Box settings' (step 4), held in memory only
// (railMemory.ts); absent, the defaults are derived and never stored: the letters from the name (railData.lettersOf) on the first swatch, no
// picture. The letters' ink is whichever of the rail's dark, white and black holds the most contrast on the colour, so it holds 4.5:1 on ANY
// colour (black or white always clears 4.58:1; the Wrizors' guard, Nov 11). A picture fills the box and carries no letters (no ink can be
// promised over a picture). Decorative: the button around it carries the name.

/** The ruled swatches (frame R5, sampled as drawn): pale, grey, blue, brass, orange. The first is every box's default. */
export const SWATCHES = ['#C9CED3', '#6A727B', '#41658A', '#B9A03A', '#FF9800'] as const;
/** ARBOR's six (arbor-reorg-spec.md §1: "Pale · Grey · Blue · Brass · Orange become Arbor's six: Olive · Sea · Cold blue · Madder · Honey · Iron. Never
 *  brass for a box: brass is her act"; §6's cloths, slots a to f). A choice is stored as its hex in the box's own colour, as her own colour already is. */
export const ARBOR_SWATCHES = ['#56632E', '#17454E', '#7FA0BC', '#A8392F', '#C9A46B', '#39414A'] as const;
/** ARBOR's uncoloured box (the Wrizors via Fable, Nov 21 11:20 pm: NOT olive): plain cream with walnut letters - cream 8.29:1 on the rail by day, 13.6 by
 *  night; walnut on cream 12.9. Derived, never stored; no swatch is chosen while a box has no colour of its own. */
export const ARBOR_PLAIN_BOX = '#EFE4CB';
export const ARBOR_PLAIN_INK = '#2B1D12';
/** FLUX's six signals (flux-reorg-words.md A: 01 to 06, named on hover; the same slots a to f as a Track's tag). Stored as the hex, as her own colour is. */
export const FLUX_SWATCHES = ['#00C2FF', '#B7FF3C', '#FF2E97', '#E7F4F1', '#7FA8A0', '#3A8FA5'] as const;
/** FLUX's uncoloured box (flux-reorg-spec.md section 11, rule 7: never a grey on the panel): node dress, a 1 px edge, text-hi letters. Derived, never stored. */
export const FLUX_PLAIN_BOX = '#04141A';
export const FLUX_PLAIN_INK = '#E7F4F1';
export const FLUX_PLAIN_EDGE = '#7EB4C4';
/** A code drawn ON a signal's colour (spec section 11, rule 2): dark on all six, lowest 5.05:1 on deep cyan. */
export const FLUX_CODE_INK = '#04141A';
/** The swatches in force: Arbor's six in Arbor, Flux's six signals in Flux, the ruled five elsewhere. */
export function useSwatches(): readonly string[] { const theme = useTheme(); return theme === 'plateau' ? ARBOR_SWATCHES : theme === 'flux' ? FLUX_SWATCHES : SWATCHES; }
const INKS = ['#1E262E', '#FFFFFF', '#000000'] as const;
/** Her first Page's pin when she has chosen no colour for it (C11, Dec 2: the pale honey is gone): one per theme, worked out when drawn. */
export const firstPinFill = (swatches: readonly string[]): string => (swatches === FLUX_SWATCHES ? '#FF4FB0' : swatches === ARBOR_SWATCHES ? '#C9D19F' : '#2F5F86');
/** A saved colour that is the old pale honey reads as no choice: it was the first pin's own fill. Nothing stored is rewritten. */
export const chosenColour = (colour: string | undefined): string | undefined => (colour?.toUpperCase() === HONEY ? undefined : colour);
/** Her first Page's pin: the firm gold-brown edge round it (the Wrizors' round 5). */
export const FIRST_EDGE = '#8A6A2E';

function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}

export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

/** The letters' ink on a colour: the rail's dark ink, white or black, whichever holds the most contrast (first wins a tie). */
export function letterInk(colour: string): string {
  return INKS.reduce((best, ink) => (contrast(ink, colour) > contrast(best, colour) ? ink : best), INKS[0] as string);
}

const FuguePin = lazy(() => import('../fugue/Pin'));   // in Fugue a pin is its letter alone
const PinFace = lazy(() => import('../nomad/PinFace'));   // (in Nomad a Project's row wears the circle its pin has in the rail: Fable, Dec 30, 8:49 am)
/** `pin`: what the pin is (a Page's or a Board's box shows an icon until she chooses otherwise, on parchment; her first Page's wears its edge). */
export function RailBox(p: { id: string | null; name: string; size?: 'rail' | 'pin' | 'row'; pin?: Pick<Pin, 'kind' | 'first'> }) {
  const theme = useTheme();
  if (theme === 'volant') return <Suspense fallback={null}><FuguePin id={p.id} name={p.name} size={p.size ?? 'rail'} /></Suspense>;
  return p.size === 'row' && p.id && theme === 'nomad' && NEW_LAND ? <Suspense fallback={<Box {...p} />}><PinFace id={p.id} name={p.name} /></Suspense> : <Box {...p} />;
}
function Box({ id, name, size = 'rail', pin }: { id: string | null; name: string; size?: 'rail' | 'pin' | 'row'; pin?: Pick<Pin, 'kind' | 'first'> }) {
  const look = useBoxes()[id ?? ''] || {};
  const swatches = useSwatches();
  const flux = swatches === FLUX_SWATCHES;
  const kind = pin?.kind ?? 'project';
  const chosen = chosenColour(look.colour), firstDefault = !chosen && (!!pin?.first || look.colour !== undefined);
  const plain = !chosen && !firstDefault && (swatches === ARBOR_SWATCHES || flux || kind !== 'project');   // the uncoloured box: Arbor's cream with walnut letters (and a Page's or a Board's parchment), Flux's node dress
  const colour = chosen || (firstDefault ? firstPinFill(swatches) : plain ? (flux ? FLUX_PLAIN_BOX : ARBOR_PLAIN_BOX) : swatches[0]);
  const show = showOf(kind, { show: look.show, picture: look.picture });
  const first = pin?.first ? { edge: { boxShadow: `inset 0 0 0 2px ${FIRST_EDGE}` } } : null;
  const ink = plain ? (flux ? FLUX_PLAIN_INK : ARBOR_PLAIN_INK) : letterInk(colour);
  const fluxEdge = plain && flux ? { border: `1px solid ${FLUX_PLAIN_EDGE}` } : {};
  // ARBOR: the letters' ink is also their text FILL. Arbor's night dim (arbor-v2.css section 6.2) letters every dimmed hook in --text-hi with a `color`
  // !important, which turned the cream box's walnut letters cream on cream (the frames on 2fc46347); the fill paints the letters and that rule does
  // not reach it, so they keep their ink and only the dim's opacity applies. Machina draws as before.
  const arborInk = swatches === ARBOR_SWATCHES ? { WebkitTextFillColor: ink } : {};
  if (show === 'picture' && look.picture) {
    return <span className={`wz-reorg-box wz-reorg-box--${size} wz-reorg-box--picture`} aria-hidden="true" data-box-picture="" style={{ backgroundImage: `url("${look.picture}")` }} />;
  }
  return (
    <span className={`wz-reorg-box wz-reorg-box--${size}`} aria-hidden="true" data-first-pin={first ? '' : undefined} style={{ background: colour, color: ink, ...arborInk, ...fluxEdge, ...first?.edge }}>
      {show === 'icon' ? <PinGlyph icon={iconOf({ kind, first: !!pin?.first }, { icon: look.icon })} size={size === 'row' ? 14 : 18} ink={ink} /> : look.letters !== undefined ? look.letters : lettersOf(name)}
    </span>
  );
}
