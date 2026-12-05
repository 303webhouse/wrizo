// PROBE, NEVER MERGE: helpers/wirein-key-dec4.mjs says what is measured. D: on main with the cursor mend. The corridor is a known part of the cost; with it already gone, one more thing each.
const { measure } = await import('./helpers/wirein-key-dec4.mjs');
await measure('WIREIN-KEY-D-DEC5', [
  { name: 'draft', mode: 'drafting' },
  { name: 'wirein', mode: 'journal' },
  { name: 'no-corridor', mode: 'journal', take: ['corridor'] },
  { name: 'no-corridor-no-theme-css', mode: 'journal', take: ['corridor', 'fluxcss'] },
  { name: 'no-corridor-no-animation', mode: 'journal', take: ['corridor', 'anim'] },
  { name: 'no-corridor-no-shadow-or-filter', mode: 'journal', take: ['corridor', 'shadows'] },
]);
