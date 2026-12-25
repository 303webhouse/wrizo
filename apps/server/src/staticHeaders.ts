// WHAT THE BUILT CLIENT'S FILES SAY ABOUT KEEPING THEM (index.ts gives it to express.static). Pure, so a check reads the real rule.
//   - index.html (the desk's and /m/'s) is asked again every load: a new deploy shows at once.
//   - /assets/* are named by their content: kept for good.
//   - THE WORKERS (sw.js, and sw-off.js, the way back) are kept by nothing between her and the server (Fable, Dec 24): the way back must reach a device at its next visit.
export function cacheControlFor(filePath: string): string | null {
  const name = filePath.split(/[\\/]/).pop() ?? '';
  if (name === 'sw.js' || name === 'sw-off.js') return 'no-cache, no-store, must-revalidate';
  if (name === 'index.html') return 'no-cache';
  if (/[\\/]assets[\\/]/.test(filePath)) return 'public, max-age=31536000, immutable';
  return null;
}
