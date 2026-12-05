// PROBE, NEVER MERGE: helpers/wirein-key-dec4.mjs says what is measured. A: Draft, Wire In, and Wire In with one thing of its dress taken away each.
const { measure } = await import('./helpers/wirein-key-dec4.mjs');
await measure('WIREIN-KEY-A-DEC4', [
  { name: 'draft', mode: 'drafting' },
  { name: 'wirein', mode: 'journal' },
  { name: 'wirein-less-gradient-ink', mode: 'journal', take: ['gradient'] },
  { name: 'wirein-less-clip', mode: 'journal', take: ['clip'] },
  { name: 'wirein-less-band-mask', mode: 'journal', take: ['band'] },
  { name: 'wirein-less-zoom', mode: 'journal', take: ['zoom'] },
  { name: 'wirein-less-corridor', mode: 'journal', take: ['corridor'] },
]);
