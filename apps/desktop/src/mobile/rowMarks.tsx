// THE ROW'S SIGNS (MOBILE-B; from the phone mock-up, foot.js). Each is drawn twice, and mobile.css shows the one the look wears: a thin line sign (Arbor, Machina, Flux), and Nomad's own signs, the desktop's,
// in the same hand. Decoration only: the button carries the name.
import type { ReactNode } from 'react';

const F = { fill: 'currentColor', stroke: 'none' } as const;
const LINE = {
  erase: <><path d="M8.6 19.4L4.4 15.2 14.6 5l5 5-9.4 9.4z" /><path d="M9.6 10l5 5M8.6 19.4H20" /></>,
  undo: <><path d="M9 14L4.4 9.4 9 4.8" /><path d="M4.6 9.4h9.6a5.2 5.2 0 0 1 0 10.4h-3" /></>,
  type: <><rect x="3" y="6.4" width="18" height="11.4" rx="1.6" /><path d="M6.4 10h.01M9.6 10h.01M12.8 10h.01M16 10h.01M8 14.2h8" strokeWidth="1.9" /></>,
  edit: <><path d="M4 20l1-4L16 5l3 3L8 19z" /><path d="M14 7l3 3" /></>,
  listen: <path d="M4 9h4l5-4v14l-5-4H4zM16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11" />,
  sections: <><path d="M8.5 6.5H20M8.5 12H20M8.5 17.5H20" /><path d="M4.4 6.5h.01M4.4 12h.01M4.4 17.5h.01" strokeWidth="2.2" /></>,
  show: <><rect x="7" y="3" width="10" height="18" rx="2" /><path d="M11 17.6h2" /></>,
  share: <><path d="M12 15V3M8 7l4-4 4 4" /><path d="M6 11H5v10h14V11h-1" /></>,
  board: <><rect x="4" y="5" width="7" height="6" /><rect x="13" y="8" width="7" height="6" /><rect x="6" y="14" width="7" height="5" /></>,
  plus: <path d="M12 4.5v15M4.5 12h15" />,
  nib: <><path d="M19.6 3.6L9.4 11.2l-2.2 5.6 5.6-2.2 7.6-10.2z" /><path d="M7.2 16.8l4.4-4.4" /><path d="M4 20.2c2.6.6 4.4-.2 6-.2 1.8 0 2.2.8 4.2.6 1.6-.2 2.6-.8 4-.8" /></>,
  cam: <><path d="M4 8h3.5L9 5.5h6L16.5 8H20v11H4z" /><circle cx="12" cy="13" r="3.5" /></>,
  menu: <path d="M4.6 7h14.8M4.6 12h14.8M4.6 17h14.8" />,
  notes: <><path d="M4.8 4.8h14.4v9.4l-5 5H4.8z" /><path d="M19.2 14.2h-5v5" /><path d="M8.2 9h7.6M8.2 12.6h3.8" /></>,
  pages: <><path d="M6.6 3.8h7.2l4 4v12.4H6.6z" /><path d="M13.8 3.8v4h4" /><path d="M9.6 12.2h5M9.6 15.6h5" /></>,
  find: <><circle cx="11" cy="11" r="6" /><path d="M16 16l4.5 4.5" /></>,
  open: <><path d="M4 18.6V6.4h5.4l2 2.4H20v9.8z" /><path d="M4 11.4h16" /></>,
  // Themes, Settings and Minimal View (VISUAL-B; the mock-up's signs)
  themes: <><path d="M12 4.200a7.800 7.800 0 1 0 0 15.600c1.300 0 1.700-.9 1.300-1.800-.6-1.500.3-2.600 1.800-2.600h1.700a3 3 0 0 0 3-3c0-4.500-3.500-8.200-7.800-8.200z" /><path d="M8.200 11.200h.01M10.400 8h.01M14.200 8h.01" strokeWidth="2.200" /></>,
  settings: <><path d="M4 8.200h8.600M17 8.200h3M4 15.800h2.800M11.200 15.800H20" /><circle cx="14.800" cy="8.200" r="2.200" /><circle cx="9" cy="15.800" r="2.200" /></>,
  min: <rect x="5" y="5" width="14" height="14" />,
};
const NOMAD: Record<keyof typeof LINE, ReactNode> = {
  erase: <><path d="M3 12C6.2 8.4 8.8 8.4 12 12S17.8 15.6 21 12" /><path d="M4.5 19.5L19.5 4.5" /></>,
  undo: <><path d="M20 19L20 9.5L5.5 9.5" /><path d="M10.5 3.5L4.5 9.5L10.5 15.5" /></>,
  type: <><path d="M5 5C7.52 2.33 9.48 2.33 12 5S16.48 7.67 19 5" /><circle cx="5" cy="5" r="2.25" {...F} /><circle cx="19" cy="5" r="2.25" {...F} /><circle cx="19" cy="19" r="2.25" {...F} /><circle cx="5" cy="19" r="2.25" {...F} /></>,
  board: <path d="M8.5 3L8.5 21M15.5 3L15.5 21M3 8.5L21 8.5M3 15.5L21 15.5" />,
  share: <><path d="M3.5 5L20.41 13.45" /><path d="M3.5 19L20.41 10.55" /></>,
  show: <><rect x="6.5" y="3" width="11" height="18" /><circle cx="12" cy="16.5" r="1.75" {...F} /></>,
  edit: <><path d="M10 5L14 5" /><path d="M19 10L19 14" /><path d="M10 19L14 19" /><path d="M5 10L5 14" /><circle cx="5" cy="5" r="2.25" {...F} /><circle cx="19" cy="5" r="2.25" {...F} /><circle cx="19" cy="19" r="2.25" {...F} /><circle cx="5" cy="19" r="2.25" {...F} /></>,
  listen: <><circle cx="5" cy="12" r="2.5" {...F} /><path d="M10 6.8A7.4 7.4 0 0 1 10 17.2" /><path d="M14.4 3.4A12.4 12.4 0 0 1 14.4 20.6" /></>,
  sections: <><path d="M4 7.75L4 4L20 4L20 7.75" /><path d="M4 16.25L4 20L20 20L20 16.25" /><circle cx="4" cy="12" r="2.25" {...F} /><circle cx="20" cy="12" r="2.25" {...F} /></>,
  nib: <path d="M12 4.5L17.5 12L12 19.5L6.5 12Z" {...F} />,
  plus: <><circle cx="12" cy="4.5" r="2.25" {...F} /><circle cx="12" cy="19.5" r="2.25" {...F} /><circle cx="4.5" cy="12" r="2.25" {...F} /><circle cx="19.5" cy="12" r="2.25" {...F} /><circle cx="12" cy="12" r="2.75" {...F} /></>,
  cam: <><rect x="3.75" y="3.75" width="16.5" height="16.5" /><path d="M3.75 14.75L20.25 14.75" /><circle cx="8.75" cy="9.5" r="2.25" {...F} /></>,
  menu: <><path d="M9.5 5.5H21.5M9.5 12H21.5M9.5 18.5H21.5" /><circle cx="4.5" cy="5.5" r="2.25" {...F} /><circle cx="4.5" cy="12" r="2.25" {...F} /><circle cx="4.5" cy="18.5" r="2.25" {...F} /></>,
  notes: <><path d="M5 4L5 20M9.67 4L9.67 20M14.33 4L14.33 20M19 4L19 20M2 17L22 7" /></>,
  pages: <><rect x="9" y="3.75" width="6" height="6" /><rect x="3.75" y="14.25" width="6" height="6" /><rect x="14.25" y="14.25" width="6" height="6" /></>,
  find: <><path d="M13.12 4.08A8 8 0 0 1 15.75 4.93M17.56 6.25A8 8 0 0 1 19.19 8.49M19.88 10.62A8 8 0 0 1 19.88 13.38M19.19 15.51A8 8 0 0 1 17.56 17.75M15.75 19.07A8 8 0 0 1 13.12 19.92M10.88 19.92A8 8 0 0 1 8.25 19.07M6.44 17.75A8 8 0 0 1 4.81 15.51M4.12 13.38A8 8 0 0 1 4.12 10.62M4.81 8.49A8 8 0 0 1 6.44 6.25M8.25 4.93A8 8 0 0 1 10.88 4.08" /><circle cx="12" cy="12" r="2.75" {...F} /></>,
  open: <><path d="M8 4L4 4L4 20L8 20M16 4L20 4L20 20L16 20" /><circle cx="12" cy="12" r="2.75" {...F} /></>,
  themes: <><path d="M12 3L21 12L12 21L3 12Z" /><path d="M12 3L12 21L3 12Z" {...F} /></>,
  settings: <><path d="M2 15.5L5 15.5" /><circle cx="7" cy="15.5" r="2.25" {...F} /><path d="M7 15.5L16.5 7.5" /><circle cx="17" cy="15.5" r="2.25" {...F} /><path d="M19 15.5L22 15.5" /></>,
  min: <path d="M12 3L21 12L12 21L3 12Z" />,
};
export type MarkName = keyof typeof LINE;

export function RowMark({ name }: { name: MarkName }): ReactNode {
  return (
    <>
      <svg className="mc-mk-line" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.55} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{LINE[name]}</svg>
      <svg className="mc-mk-nomad" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="butt" strokeLinejoin="miter" aria-hidden="true" focusable="false">{NOMAD[name]}</svg>
    </>
  );
}
