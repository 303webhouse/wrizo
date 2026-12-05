// PROBE, NEVER MERGE (the box's -i-: with the corridor running, no piece of the second group adds more than 1 ms, yet whole Wire In is 11 ms over corridor-only): which PAGE piece costs on top
// of the running corridor. helpers/wirein-key-dec4.mjs says what is measured and what BARE is.
const { measure, bareBut } = await import('./helpers/wirein-key-dec4.mjs');
await measure('WIREIN-KEY-K-DEC5', [
  { name: 'draft', mode: 'drafting' },
  { name: 'wirein', mode: 'journal' },
  { name: 'corridor-only', mode: 'journal', take: bareBut('corridor') },
  { name: 'corridor-plus-band-mask', mode: 'journal', take: bareBut('corridor', 'band') },
  { name: 'corridor-plus-zoom', mode: 'journal', take: bareBut('corridor', 'zoom') },
  { name: 'corridor-plus-dim-ink-and-clip', mode: 'journal', take: bareBut('corridor', 'gradient', 'clip') },
  { name: 'corridor-plus-band-zoom-ink-clip', mode: 'journal', take: bareBut('corridor', 'band', 'zoom', 'gradient', 'clip') },
  { name: 'wirein-less-shadows', mode: 'journal', take: ['shadows'] },
]);
