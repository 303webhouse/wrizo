// PROBE, NEVER MERGE: as F, then the pieces put back on bare Wire In, one at a time.
const { measure, BARE, bareBut } = await import('./helpers/wirein-key-dec4.mjs');
await measure('WIREIN-KEY-G-DEC5', [
  { name: 'draft', mode: 'drafting' },
  { name: 'bare-wirein', mode: 'journal', take: BARE },
  { name: 'bare-plus-corridor', mode: 'journal', take: bareBut('corridor') },
  { name: 'bare-plus-zoom', mode: 'journal', take: bareBut('zoom') },
  { name: 'bare-plus-band-mask', mode: 'journal', take: bareBut('band') },
  { name: 'bare-plus-dim-ink-and-clip', mode: 'journal', take: bareBut('gradient', 'clip') },
  { name: 'bare-plus-signal-caret-overlays-shadows', mode: 'journal', take: bareBut('signal', 'caret', 'overlays', 'shadows') },
]);
