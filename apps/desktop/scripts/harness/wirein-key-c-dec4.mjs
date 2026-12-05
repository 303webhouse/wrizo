// PROBE, NEVER MERGE: helpers/wirein-key-dec4.mjs says what is measured. C: the corridor, one piece of it taken away at a time.
const { measure } = await import('./helpers/wirein-key-dec4.mjs');
await measure('WIREIN-KEY-C-DEC4', [
  { name: 'draft', mode: 'drafting' },
  { name: 'wirein', mode: 'journal' },
  { name: 'wirein-less-corridor-motion', mode: 'journal', take: ['motion'] },
  { name: 'wirein-less-corridor-frames', mode: 'journal', take: ['frames'] },
  { name: 'wirein-less-corridor-glow', mode: 'journal', take: ['glow'] },
  { name: 'wirein-less-corridor-lane', mode: 'journal', take: ['lane'] },
  { name: 'wirein-less-corridor-rails', mode: 'journal', take: ['rails'] },
  { name: 'wirein-less-corridor', mode: 'journal', take: ['corridor'] },
]);
