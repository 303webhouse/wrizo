// PROBE, NEVER MERGE (-o-: the stills are free; what costs is what keeps moving): does moving LESS OFTEN, or over less of the window, buy it back? helpers/wirein-key-dec4.mjs says what is measured.
const { measure, bareBut } = await import('./helpers/wirein-key-dec4.mjs');
const base = bareBut('corridor');
const only = (piece, ...more) => [...base, ...['frames', 'glow', 'lane', 'rails'].filter((p) => p !== piece), ...more];
await measure('WIREIN-KEY-P-DEC5', [
  { name: 'draft', mode: 'drafting' },
  { name: 'ground-alone', mode: 'journal', take: only('') },
  { name: 'ground-and-frames', mode: 'journal', take: only('frames') },
  { name: 'frames-20-a-second', mode: 'journal', take: only('frames', 'steps20') },
  { name: 'frames-10-a-second', mode: 'journal', take: only('frames', 'steps10') },
  { name: 'ground-and-tiny-square', mode: 'journal', take: only('', 'tiny') },
  { name: 'ground-and-glow-without-its-fade', mode: 'journal', take: only('glow', 'nofade') },
  { name: 'corridor-10-a-second-no-fade', mode: 'journal', take: [...base, 'steps10', 'nofade'] },
]);
