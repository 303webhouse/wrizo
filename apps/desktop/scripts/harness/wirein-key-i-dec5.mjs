// PROBE, NEVER MERGE: as H, each piece put back WITH the corridor.
const { measure, bareBut } = await import('./helpers/wirein-key-dec4.mjs');
await measure('WIREIN-KEY-I-DEC5', [
  { name: 'draft', mode: 'drafting' },
  { name: 'wirein', mode: 'journal' },
  { name: 'corridor-only', mode: 'journal', take: bareBut('corridor') },
  { name: 'corridor-plus-signal', mode: 'journal', take: bareBut('corridor', 'signal') },
  { name: 'corridor-plus-caret-no-glow', mode: 'journal', take: bareBut('corridor', 'caret') },
  { name: 'corridor-plus-caret-with-glow', mode: 'journal', take: bareBut('corridor', 'caret', 'shadows') },
  { name: 'corridor-plus-overlays', mode: 'journal', take: bareBut('corridor', 'overlays') },
  { name: 'corridor-plus-shadows-without-caret', mode: 'journal', take: bareBut('corridor', 'shadows') },
]);
