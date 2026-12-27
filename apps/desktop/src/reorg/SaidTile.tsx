import { useFileUrl } from '../store/useFileUrl';
import { KeptFigure } from './KeptFigure';

// A PERSON'S OR A PLACE'S SQUARE (MOBILE-B), in Where Did I Say That? and the Continuity Check: the Card's picture where it has one, a person kept from the tray where that is her Portrait (head and shoulders); the first letter of its name where it has neither.
const initial = (name: string): string => Array.from(name.replace(/^the\s+/i, '').trim())[0]?.toUpperCase() ?? '';

export function SaidTile({ name, file, kept, of }: { name: string; file?: string; kept?: unknown; /** the Board their Card is on */ of?: string }) {
  const url = useFileUrl(file);
  return <span className="wz-said-tile" aria-hidden="true"><KeptFigure value={kept} of={of} head fallback={url ? <img src={url} alt="" draggable={false} /> : initial(name)} /></span>;
}
