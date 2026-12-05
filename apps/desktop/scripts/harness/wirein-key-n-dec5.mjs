// PROBE, NEVER MERGE (the box's -l-: taking away any ONE piece of the corridor changes nothing, frames held still included): is it the corridor's window-sized ground itself? On bare Wire In
// with the corridor: its ground alone; its pieces with no ground; and the element alone, empty and clear. helpers/wirein-key-dec4.mjs says what is measured.
const { measure, BARE, bareBut } = await import('./helpers/wirein-key-dec4.mjs');
const base = bareBut('corridor');
await measure('WIREIN-KEY-N-DEC5', [
  { name: 'draft', mode: 'drafting' },
  { name: 'bare-wirein', mode: 'journal', take: BARE },
  { name: 'corridor-only', mode: 'journal', take: base },
  { name: 'corridor-ground-alone', mode: 'journal', take: [...base, 'frames', 'glow', 'lane', 'rails'] },
  { name: 'corridor-pieces-without-ground', mode: 'journal', take: [...base, 'ground'] },
  { name: 'corridor-empty-and-clear', mode: 'journal', take: [...base, 'ground', 'frames', 'glow', 'lane', 'rails'] },
]);
