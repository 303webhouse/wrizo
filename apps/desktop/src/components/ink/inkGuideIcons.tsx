// GUIDES: their marks (INK, Dec 24). One family, 16 by 16, drawn in the text's own color.
const G = ({ children }: { children: React.ReactNode }) => <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>;
export const GUIDE_ICONS = {
  guides: <G><path d="M2.5 13.5V2.5l11 11z" /><path d="M5 11V8.4l2.6 2.6z" /></G>,
  ruler: <G><path d="M2 11.2 11.2 2l2.8 2.8L4.8 14z" /><path d="m4.6 8.6 1.3 1.3M6.6 6.6 7.9 7.9M8.6 4.6l1.3 1.3" /></G>,
  mirror: <G><path d="M8 1.8v12.4" strokeDasharray="2 1.6" /><path d="M5.6 4.5 2 8l3.6 3.5zM10.4 4.5 14 8l-3.6 3.5z" /></G>,
  ghost: <G><path d="M5.5 2.5h8v9h-2.2" /><path d="M2.5 4.5h8v9h-8z" strokeDasharray="2 1.6" /></G>,
  square: <G><path d="M2.5 2.5h11v11h-11zM2.5 6.2h11M2.5 9.8h11M6.2 2.5v11M9.8 2.5v11" /></G>,
  dots: <G>{[3.5, 8, 12.5].map((x) => [3.5, 8, 12.5].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r=".9" fill="currentColor" stroke="none" />))}</G>,
  slanted: <G><path d="M2 5.5 8 2l6 3.5v5L8 14l-6-3.5zM2 5.5l12 5M14 5.5l-12 5M8 2v12" /></G>,
  hex: <G><path d="M8 6 6.5 8.6h-3L2 6l1.5-2.6h3zM6.5 8.6 8 11.2h3l1.5-2.6L11 6H8z" /></G>,
  snap: <G><path d="M4 2.5v5a4 4 0 0 0 8 0v-5M4 5h2.4M9.6 5H12M6.4 2.5v5a1.6 1.6 0 0 0 3.2 0v-5M4 2.5h2.4M9.6 2.5H12" /></G>,
  p1: <G><circle cx="8" cy="6" r="1.2" fill="currentColor" /><path d="M8 6 1.8 13.5M8 6l6.2 7.5M8 6 1.8 3M8 6l6.2-3" /></G>,
  p2: <G><circle cx="2.5" cy="8" r="1.2" fill="currentColor" /><circle cx="13.5" cy="8" r="1.2" fill="currentColor" /><path d="M2.5 8 8 3l5.5 5L8 13z" /></G>,
  p3: <G><circle cx="2.5" cy="4" r="1.2" fill="currentColor" /><circle cx="13.5" cy="4" r="1.2" fill="currentColor" /><circle cx="8" cy="13.5" r="1.2" fill="currentColor" /><path d="M2.5 4 8 13.5 13.5 4z" /></G>,
};
