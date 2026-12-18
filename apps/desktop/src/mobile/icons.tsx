// THE COMPANION'S SIGNS, drawn as the approved test version draws them (24-unit line icons). Decoration only: the control that holds one carries the word or the spoken name.
import type { ReactNode } from 'react';

const PATHS = {
  back: <path d="M15 6l-6 6 6 6" />,
  chevron: <path d="M9 6l6 6-6 6" />,
  x: <path d="M6 6l12 12M18 6L6 18" />,
  plus: <path d="M12 4v16M4 12h16" />,
  search: <><circle cx="11" cy="11" r="6" /><path d="M16 16l5 5" /></>,
  desk: <><rect x="3" y="5" width="18" height="12" /><path d="M9 21h6M12 17v4" /></>,
  library: <><rect x="4" y="4" width="4" height="16" /><rect x="10" y="4" width="4" height="16" /><path d="M16.5 6l3.5 13.5" /></>,
  board: <><rect x="3" y="4" width="8" height="7" /><rect x="13" y="4" width="8" height="5" /><rect x="3" y="13" width="8" height="7" /><rect x="13" y="11" width="8" height="9" /></>,
  addCard: <><rect x="4" y="5" width="16" height="14" /><path d="M12 9v6M9 12h6" /></>,
  write: <><path d="M4 20l1-4L16 5l3 3L8 19z" /><path d="M14 7l3 3" /></>,
  wall: <path d="M6 6h5v5H6zM13 6h5v5h-5zM6 13h5v5H6zM13 13h5v5h-5z" />,
  list: <path d="M6 8h12M6 12h12M6 16h12" />,
  camera: <><path d="M4 8h3.5L9 5.5h6L16.5 8H20v11H4z" /><circle cx="12" cy="13" r="3.5" /></>,
  undo: <><path d="M9 14L4 9l5-5" /><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" /></>,
  note: <><path d="M4 4h16v10l-6 6H4z" /><path d="M14 20v-6h6" /><path d="M8 9h8M8 13h3" /></>,
  waiting: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
};
export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 24, stroke = 1.6 }: { name: IconName; size?: number; stroke?: number }): ReactNode {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{PATHS[name]}</svg>;
}

/** An icon that stands alone (Fable, Dec 4, "Icons before words"): the picture, and its name in a small pop-up for hover and keyboard focus. The control carries `mc-tipped` and the same name as its `aria-label`. */
export function Sign({ icon, name }: { icon: IconName; name: string }): ReactNode {
  return <><Icon name={icon} /><span className="mc-tip" aria-hidden="true">{name}</span></>;
}
