// PROBE, NEVER MERGE (Fable, Dec 5, 4:57 am): THE GRAPHICS CARD ON. Draft, whole Wire In, less the grain, less the corridor, each timed on the first frame after the key (FIRST) and the second (KEY).
// helpers/wirein-key-dec4.mjs says what is measured; the CARD line says how the browser is drawing. Replaces -o-; -m- runs beside it, card off.
process.env.WS_PROBE_GPU = '1';
const { measure } = await import('./helpers/wirein-key-dec4.mjs');
await measure('WIREIN-KEY-R-DEC5', [
  { name: 'draft', mode: 'drafting' },
  { name: 'wirein', mode: 'journal' },
  { name: 'wirein-less-the-grain', mode: 'journal', take: ['grain'] },
  { name: 'wirein-less-the-corridor', mode: 'journal', take: ['corridor'] },
]);
