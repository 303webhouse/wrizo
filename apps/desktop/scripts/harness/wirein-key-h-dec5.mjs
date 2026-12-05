// PROBE, NEVER MERGE (Fable, Dec 5, 2:31 am: split the second group): bare Wire In, then each of the signal blocks, the block cursor, the overlays and the shadows put back ALONE.
// The block cursor wears a glow (a box-shadow), so it is read both ways. helpers/wirein-key-dec4.mjs says what is measured and what BARE is.
const { measure, BARE, bareBut } = await import('./helpers/wirein-key-dec4.mjs');
await measure('WIREIN-KEY-H-DEC5', [
  { name: 'draft', mode: 'drafting' },
  { name: 'bare-wirein', mode: 'journal', take: BARE },
  { name: 'bare-plus-signal', mode: 'journal', take: bareBut('signal') },
  { name: 'bare-plus-caret-no-glow', mode: 'journal', take: bareBut('caret') },
  { name: 'bare-plus-caret-with-glow', mode: 'journal', take: bareBut('caret', 'shadows') },
  { name: 'bare-plus-overlays', mode: 'journal', take: bareBut('overlays') },
  { name: 'bare-plus-shadows-without-caret', mode: 'journal', take: bareBut('shadows') },
]);
