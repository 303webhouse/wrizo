import { useFileUrl } from '../store/useFileUrl';

// A PERSON'S OR A PLACE'S SQUARE (MOBILE-B), in Where Did I Say That? and the Continuity Check: the Card's picture where it has one; the first letter of its name where it has not.
const initial = (name: string): string => Array.from(name.replace(/^the\s+/i, '').trim())[0]?.toUpperCase() ?? '';

export function SaidTile({ name, file }: { name: string; file?: string }) {
  const url = useFileUrl(file);
  return <span className="wz-said-tile" aria-hidden="true">{url ? <img src={url} alt="" draggable={false} /> : initial(name)}</span>;
}
