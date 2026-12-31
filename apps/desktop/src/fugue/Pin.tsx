// A PIN IN FUGUE is the first letter of its title, in the pin's own color, with nothing round it ("The", "An" and "A" do not count: Nick's rule for Nomad, Dec 30); or the picture, the icon or the letters she gave it. The rail and the rows of a list wear the same (reorg/RailBox.tsx).
import { PinGlyph } from '../reorg/pinIcons';
import { chosenColour } from '../reorg/RailBox';
import { useBoxes } from '../reorg/railMemory';

const firstLetter = (title: string): string => { const t = title.replace(/^[^\p{L}\p{N}]+/u, ''), rest = t.replace(/^(the|an|a)\s+(?=.*[\p{L}\p{N}])/iu, ''); return ((rest.match(/[\p{L}\p{N}]/u) ?? t.match(/[\p{L}\p{N}]/u))?.[0] ?? '·').toUpperCase(); };
export default function FuguePin({ id, name, size }: { id: string | null; name: string; size: 'rail' | 'pin' | 'row' }) {
  const look = useBoxes()[id ?? ''] ?? {}, colour = chosenColour(look.colour), own = look.show === 'icon' && look.icon ? 'icon' : look.show === 'letters' && look.letters ? 'letters' : null;
  const style = colour ? { '--pin': colour } as React.CSSProperties : undefined;
  if (look.picture && (look.show === 'picture' || !look.show)) return <span className="fugue-pin" data-size={size} data-picture="" aria-hidden="true" style={{ backgroundImage: `url("${look.picture}")` }} />;
  return <span className="fugue-pin" data-size={size} data-own={colour ? '' : undefined} aria-hidden="true" style={style}>{own === 'icon' ? <PinGlyph icon={look.icon!} size={size === 'row' ? 16 : 20} /> : own === 'letters' ? look.letters : firstLetter(name)}</span>;
}
