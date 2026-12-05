// PROBE, NEVER MERGE (-n-: the corridor's ground alone costs nothing, its pieces without the ground cost it all): each piece ALONE on the ground. helpers/wirein-key-dec4.mjs says what is measured.
const { measure, bareBut } = await import('./helpers/wirein-key-dec4.mjs');
const base = bareBut('corridor');
const only = (piece, ...more) => [...base, ...['frames', 'glow', 'lane', 'rails'].filter((p) => p !== piece), ...more];
await measure('WIREIN-KEY-O-DEC5', [
  { name: 'draft', mode: 'drafting' },
  { name: 'corridor-only', mode: 'journal', take: base },
  { name: 'ground-alone', mode: 'journal', take: only('') },
  { name: 'ground-and-frames', mode: 'journal', take: only('frames') },
  { name: 'ground-and-frames-held-still', mode: 'journal', take: only('frames', 'motion') },
  { name: 'ground-and-glow', mode: 'journal', take: only('glow') },
  { name: 'ground-and-rails', mode: 'journal', take: only('rails') },
  { name: 'ground-and-quiet-oval', mode: 'journal', take: only('lane') },
]);
