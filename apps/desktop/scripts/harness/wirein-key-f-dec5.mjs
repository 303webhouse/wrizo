// PROBE, NEVER MERGE (Fable, Dec 5, 1:23 am): does Wire In with everything it adds taken away cost what Draft costs? helpers/wirein-key-dec4.mjs says what is measured and what BARE is.
const { measure, BARE } = await import('./helpers/wirein-key-dec4.mjs');
await measure('WIREIN-KEY-F-DEC5', [
  { name: 'draft', mode: 'drafting' },
  { name: 'wirein', mode: 'journal' },
  { name: 'no-corridor', mode: 'journal', take: ['corridor'] },
  { name: 'bare-wirein', mode: 'journal', take: BARE },
  { name: 'bare-wirein-no-theme-css', mode: 'journal', take: [...BARE, 'fluxcss'] },
  { name: 'machina-free-write', mode: 'journal', theme: 'machina' },
  { name: 'machina-free-write-no-zoom-no-band', mode: 'journal', theme: 'machina', take: ['zoom', 'band'] },
]);
