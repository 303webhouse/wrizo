// The small drawings of the one right-click (TRUST; piece G): 18 px, the menu's own quiet ink, one stroke.
import type { ReactNode } from 'react';
import type { MenuIconName } from '../../store/contextMenu';

const PATHS: Record<MenuIconName, ReactNode> = {
  open: <><path d="M14 4h6v6" /><path d="M20 4l-9 9" /><path d="M18 14v5H5V6h5" /></>,
  beside: <><path d="M4 5h16v14H4z" /><path d="M13 5v14" /></>,
  restore: <><path d="M5 12a7 7 0 1 0 2-5" /><path d="M7 3v4h4" /></>,
  edit: <path d="M5 19l4-1 10-10-3-3L6 15z" />,
  card: <><path d="M4 6h16v12H4z" /><path d="M8 10h8M8 14h5" /></>,
  copy: <><path d="M9 9h11v11H9z" /><path d="M15 9V4H4v11h5" /></>,
  add: <><path d="M12 5v14M5 12h14" /></>,
  preset: <path d="M7 4h10v16l-5-3-5 3z" />,
  swatch: <><path d="M5 5h14v14H5z" /><path d="M5 14h14" /></>,
  pin: <><path d="M9 4h6l-1 6 3 3H7l3-3z" /><path d="M12 13v7" /></>,
  move: <><path d="M4 12h14" /><path d="M13 7l5 5-5 5" /></>,
  folder: <path d="M3 7h7l2 2h9v10H3z" />,
  light: <><circle cx="12" cy="12" r="4" /><path d="M12 3v3M12 18v3M3 12h3M18 12h3" /></>,
  trash: <><path d="M5 7h14" /><path d="M9 7V5h6v2" /><path d="M7 7l1 13h8l1-13" /></>,
  cut: <><circle cx="7" cy="17" r="2.5" /><circle cx="17" cy="17" r="2.5" /><path d="M8.5 15L16 4M15.500 15L8 4" /></>,
  paste: <><path d="M8 5H6v15h12V5h-2" /><path d="M9 3h6v4H9z" /></>,
  person: <><circle cx="9" cy="9" r="3" /><path d="M3 19c1-4 11-4 12 0" /><circle cx="17" cy="10" r="2.4" /><path d="M16 15c3 0 4.5 1.5 5 4" /></>,
  find: <><circle cx="11" cy="11" r="6" /><path d="M20 20l-4.5-4.5" /></>,
  comment: <path d="M4 5h16v11H11l-5 4v-4H4z" />,
  connect: <><path d="M10 14a4 4 0 0 1 0-6l3-3a4 4 0 0 1 6 6l-1.500 1.500" /><path d="M14 10a4 4 0 0 1 0 6l-3 3a4 4 0 0 1-6-6l1.500-1.500" /></>,
  picture: <><path d="M4 5h16v14H4z" /><path d="M5 17l5-5 4 4 2-2 3 3" /></>,
  page: <><path d="M7 3h7l4 4v14H7z" /><path d="M14 3v4h4" /></>,
  highlight: <><path d="M9 14l6-10 4 3-6 9z" /><path d="M9 14l-2 4h4l2-2" /><path d="M4 21h16" /></>,
  section: <><path d="M4 7h16M4 17h16" /><path d="M4 12h3M10.5 12h3M17 12h3" /></>,
  export: <path d="M12 4v11M7 11l5 5 5-5M5 20h14" />,
  gear: <><path d="M4 8h9M19 8h1M4 16h1M11 16h9" /><circle cx="16" cy="8" r="2.4" /><circle cx="8" cy="16" r="2.4" /></>,
  sort: <path d="M5 7h14M5 12h9M5 17h5" />,
  out: <><path d="M3 7h7l2 2h9v10H3z" /><path d="M9 14h6" /></>,
  up: <><path d="M12 19V5" /><path d="M7 10l5-5 5 5" /></>,
  down: <><path d="M12 5v14" /><path d="M7 14l5 5 5-5" /></>,
  check: <path d="M5 12.500l4.500 4.500L19 7.500" />,
  front: <><path d="M12 20V8" /><path d="M7 12.500L12 7.500l5 5" /><path d="M5 4h14" /></>,
  forward: <><path d="M12 19V6" /><path d="M7 10.500L12 5.500l5 5" /></>,
  backward: <><path d="M12 5v13" /><path d="M7 13.500l5 5 5-5" /></>,
  back: <><path d="M12 4v12" /><path d="M7 11.500l5 5 5-5" /><path d="M5 20h14" /></>,
  size: <><path d="M4 14v6h6M20 10V4h-6" /><path d="M4 20l7-7M20 4l-7 7" /></>,
  layers: <><path d="M12 4l8 4.500-8 4.500-8-4.500z" /><path d="M4 13l8 4.500 8-4.500" /></>,
  lock: <><path d="M6 11h12v9H6z" /><path d="M8.500 11V8a3.500 3.500 0 017 0v3" /></>,
  unlock: <><path d="M6 11h12v9H6z" /><path d="M8.500 11V8a3.500 3.500 0 016.800-1.200" /></>,
  blank: <><path d="M9 9h11v11H9z" /><path d="M4 15V4h11" strokeDasharray="2.500 2.500" /></>,
  board: <><path d="M5 5h5v5H5zM14 14h5v5h-5z" /><path d="M10 7.500h6.500V14" /></>,
  note: <><path d="M5 5h14v9l-5 5H5z" /><path d="M14 19v-5h5" /></>,
  indent: <><path d="M4 6h16M11 12h9M11 18h9" /><path d="M4 11l3 2.5L4 16" /></>,
  outdent: <><path d="M4 6h16M11 12h9M11 18h9" /><path d="M7 11l-3 2.5L7 16" /></>,
};

export const MenuIcon = ({ name }: { name?: MenuIconName }) => (
  <svg className="wz-ctx-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{name ? PATHS[name] : null}</svg>
);
