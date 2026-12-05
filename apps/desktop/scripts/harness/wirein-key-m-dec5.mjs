// PROBE, NEVER MERGE (the box's -k-: whole Wire In less its shadows reads as corridor-only does): which of the three it is. helpers/wirein-key-dec4.mjs says what is measured.
const { measure, bareBut } = await import('./helpers/wirein-key-dec4.mjs');
await measure('WIREIN-KEY-M-DEC5', [
  { name: 'draft', mode: 'drafting' },
  { name: 'wirein', mode: 'journal' },
  { name: 'corridor-only', mode: 'journal', take: bareBut('corridor') },
  { name: 'wirein-less-the-vignette', mode: 'journal', take: ['vignette'] },
  { name: 'wirein-less-the-grain', mode: 'journal', take: ['grain'] },
  { name: 'wirein-less-the-caret-glow', mode: 'journal', take: ['caretglow'] },
  { name: 'wirein-less-vignette-and-grain', mode: 'journal', take: ['vignette', 'grain'] },
]);
