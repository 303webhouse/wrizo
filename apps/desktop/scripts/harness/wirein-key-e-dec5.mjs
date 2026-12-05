// PROBE, NEVER MERGE: helpers/wirein-key-dec4.mjs says what is measured. E: as D, the rest of the take-aways, and the same zoomed Free Write where there is no Wire In.
const { measure } = await import('./helpers/wirein-key-dec4.mjs');
await measure('WIREIN-KEY-E-DEC5', [
  { name: 'draft', mode: 'drafting' },
  { name: 'no-corridor', mode: 'journal', take: ['corridor'] },
  { name: 'machina-free-write', mode: 'journal', theme: 'machina' },
  { name: 'no-corridor-no-gradient-ink-or-clip', mode: 'journal', take: ['corridor', 'gradient', 'clip'] },
  { name: 'no-corridor-no-band-mask', mode: 'journal', take: ['corridor', 'band'] },
  { name: 'no-corridor-no-zoom', mode: 'journal', take: ['corridor', 'zoom'] },
  { name: 'no-corridor-nothing-around-the-page', mode: 'journal', take: ['corridor', 'around'] },
]);
