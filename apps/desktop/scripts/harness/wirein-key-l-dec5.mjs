// PROBE, NEVER MERGE: the corridor's own pieces, on bare Wire In with the corridor on, one taken away each.
const { measure, bareBut } = await import('./helpers/wirein-key-dec4.mjs');
const base = bareBut('corridor');
await measure('WIREIN-KEY-L-DEC5', [
  { name: 'draft', mode: 'drafting' },
  { name: 'corridor-only', mode: 'journal', take: base },
  { name: 'corridor-frames-held-still', mode: 'journal', take: [...base, 'motion'] },
  { name: 'corridor-without-frames', mode: 'journal', take: [...base, 'frames'] },
  { name: 'corridor-without-glow', mode: 'journal', take: [...base, 'glow'] },
  { name: 'corridor-without-quiet-oval', mode: 'journal', take: [...base, 'lane'] },
  { name: 'corridor-without-rails', mode: 'journal', take: [...base, 'rails'] },
]);
