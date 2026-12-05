// PROBE, NEVER MERGE (-p-: a 10 px moving square costs a key what the whole corridor does): is it the page's beat? When does the FIRST frame after the key come, at rest and while anything moves?
const { measure, bareBut } = await import('./helpers/wirein-key-dec4.mjs');
const base = bareBut('corridor');
const only = (piece, ...more) => [...base, ...['frames', 'glow', 'lane', 'rails'].filter((p) => p !== piece), ...more];
await measure('WIREIN-KEY-Q-DEC5', [
  { name: 'draft', mode: 'drafting' },
  { name: 'ground-alone', mode: 'journal', take: only('') },
  { name: 'ground-and-tiny-square', mode: 'journal', take: only('', 'tiny') },
  { name: 'ground-and-frames', mode: 'journal', take: only('frames') },
]);
