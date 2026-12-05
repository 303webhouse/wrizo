// PROBE, NEVER MERGE: helpers/wirein-key-dec4.mjs says what is measured. B: the controls - Free Write without Wire In, all of Wire In's CSS off, and a short page.
const { measure } = await import('./helpers/wirein-key-dec4.mjs');
await measure('WIREIN-KEY-B-DEC4', [
  { name: 'draft', mode: 'drafting' },
  { name: 'wirein', mode: 'journal' },
  { name: 'wirein-less-block-caret', mode: 'journal', take: ['caret'] },
  { name: 'wirein-less-all-its-css-and-corridor', mode: 'journal', take: ['allcss'] },
  { name: 'machina-draft', mode: 'drafting', theme: 'machina' },
  { name: 'machina-free-write', mode: 'journal', theme: 'machina' },
  { name: 'draft-200-words', mode: 'drafting', page: 'lp-small' },
  { name: 'wirein-200-words', mode: 'journal', page: 'lp-small' },
]);
