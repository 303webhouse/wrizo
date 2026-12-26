// The Index's own signs: in Build Index (reorg/IndexWindow.tsx, its own file), on the Index Section and on the bar over chosen words.
export const ICONS: Record<string, string> = {
  add: 'M12 5v14M5 12h14',
  card: 'M4 6h16v12H4zM8 10h8M8 14h5',
  rename: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  join: 'M6 4v5c0 3 6 3 6 7v4M18 4v5c0 3-6 3-6 7',
  under: 'M5 4v9h11M13 9l4 4-4 4',
  see: 'M4 12h15M14 7l5 5-5 5',
  out: 'M6 6l12 12M18 6L6 18',
  go: 'M9 6l6 6-6 6',
  back: 'M15 6l-6 6 6 6',
  book: 'M6 4h11a1 1 0 011 1v15H7a2 2 0 01-2-2V5a1 1 0 011-1zM8 8h7M8 11h7',
  done: 'M5 12l5 5 9-11',
};
export const Icon = ({ of }: { of: keyof typeof ICONS }) => <svg className="wz-index-ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={ICONS[of]} /></svg>;
