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
  waiting: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
};
export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 24, stroke = 1.6 }: { name: IconName; size?: number; stroke?: number }): ReactNode {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{PATHS[name]}</svg>;
}
