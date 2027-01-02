// SOMEBODY'S MARK: two letters in the shape of the look (a square, the angled square, two corners cut, an open ring), and a color that is theirs in this circle. The color comes from the name, so it is the same for everyone who sees it and nothing is kept.
import type { CSSProperties } from 'react';
import { initials } from '../profile/look';
import type { State } from './shapes';

const HUES = 5;
const hueOf = (name: string): number => { let h = 7; for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % HUES; };
export function Mark({ name, you, state, big }: { name: string | null; you?: boolean; state?: State; big?: boolean }) {
  return <i className="wz-initials" data-you={you || undefined} data-big={big || undefined} data-state={state} data-nobody={name ? undefined : ''} style={name && !you ? ({ '--m': `var(--c-hue-${hueOf(name)})` } as CSSProperties) : undefined} aria-hidden="true">{name ? initials(name) : ''}</i>;
}
