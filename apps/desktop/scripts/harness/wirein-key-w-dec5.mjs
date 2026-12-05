// PROBE, NEVER MERGE (Fable, Dec 5, 3:12 am: whole Wire In read 54.7 and then 36.1 on one bundle): whole Wire In alone, three readings. Run it first AND last in the box turn.
const { measure } = await import('./helpers/wirein-key-dec4.mjs');
await measure('WIREIN-KEY-W-DEC5', [{ name: 'wirein', mode: 'journal' }]);
