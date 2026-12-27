// STUDIO'S DICE: THE WRIZORS' MARKS (their drawing of Dec 22, world-a-00: a die, a door ajar, a letter with sound coming off it), on a 24 grid, square cornered, in the text's colour.
const Mark = ({ children }: { children: React.ReactNode }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">{children}</svg>
);
export const DieMark = () => (
  <Mark><path d="M4 4h16v16H4z" /><g fill="currentColor" stroke="none"><circle cx="8.6" cy="8.6" r="1.25" /><circle cx="12" cy="12" r="1.25" /><circle cx="15.4" cy="15.4" r="1.25" /></g></Mark>
);
export const DoorMark = () => (
  <Mark><path d="M7 19.5v-16h9v16M16 3.8l3.2 1.6v12.4L16 19.4M4 19.9h16" /><circle cx="13.2" cy="12" r="1" fill="currentColor" stroke="none" /></Mark>
);
export const PeopleMark = () => (
  <Mark><circle cx="12" cy="6" r="2.6" /><path d="M8 21l1.2-8.4h5.6L16 21M9.2 12.6C9.4 10.6 10.4 9.6 12 9.6s2.6 1 2.8 3" /></Mark>
);
/** Faces: a face, beside the Silhouettes' standing figure */
export const FaceMark = () => (
  <Mark><circle cx="12" cy="12" r="9" /><path d="M8.6 10h.1M15.3 10h.1M8.4 15c1 1.2 2.2 1.800 3.6 1.800s2.6-.6 3.6-1.800" /></Mark>
);
export const NamesMark = () => (
  <Mark><path d="M2.6 19L7.8 5.6 13 19M4.6 14.2h6.4M15.6 9.4a3.6 3.6 0 0 1 0 5.2M18.2 6.8a7.2 7.2 0 0 1 0 10.4" /></Mark>
);
