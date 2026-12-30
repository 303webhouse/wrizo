// WHAT STANDS IN A PROJECT'S CIRCLE IN NOMAD (Nick, Dec 30, 7:14 am; Fable, 8:49 am: "One face for one pin: the circle, in Nomad"): her picture, her icon, her letters or her color, or else the first letter of its title. The rail's pin wears it
// (PinCircles.tsx) and so does its row in Projects (reorg/RailBox.tsx asks for it there, for every row). Nothing here listens to anything.
import { PinGlyph } from '../reorg/pinIcons';
import { chosenColour, letterInk } from '../reorg/RailBox';
import { useBoxes } from '../reorg/railMemory';
import { drawnFor, OwnLetter } from './ownLetters';
import '../styles/nomad-pins.css';

/** Its first letter: The, An and A do not count, unless they are all there is. */
export const firstLetter = (title: string): string => { const t = title.replace(/^[^\p{L}\p{N}]+/u, ''), rest = t.replace(/^(the|an|a)\s+(?=.*[\p{L}\p{N}])/iu, ''); return ((rest.match(/[\p{L}\p{N}]/u) ?? t.match(/[\p{L}\p{N}]/u))?.[0] ?? '·').toUpperCase(); };
/** What stands in a circle for a title. */
export const Letter = ({ of }: { of: string }) => { const l = firstLetter(of); return drawnFor(l) ? <OwnLetter letter={l} /> : <>{l}</>; };

export function Face({ id, name, icon = 20 }: { id: string; name: string; icon?: number }) {
  const look = useBoxes()[id] ?? {}, colour = chosenColour(look.colour), own = look.show === 'icon' && look.icon ? 'icon' : look.show === 'letters' && look.letters ? 'letters' : null;
  if (look.picture && (look.show === 'picture' || !look.show)) return <i className="nomad-pin-picture" style={{ backgroundImage: `url("${look.picture}")` }} />;
  return <i className={colour ? 'nomad-pin-color' : undefined} style={colour ? { background: colour, color: letterInk(colour) } : undefined}>{own === 'icon' ? <PinGlyph icon={look.icon!} size={icon} /> : own === 'letters' ? look.letters : colour ? '' : <Letter of={name} />}</i>;
}

/** The circle in a row of a list. */
export default function PinFace({ id, name }: { id: string; name: string }) {
  return <span className="nomad-pin nomad-pin--row" aria-hidden="true" data-pin-face={id}><Face id={id} name={name} icon={16} /></span>;
}
