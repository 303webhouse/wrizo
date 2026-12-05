// PROBE, NEVER MERGE (CHAT 1, Dec 5, 5:47 am: taking --disable-gpu away did not turn the card on for the headless browser on Nick's PC). Try a few ways of asking, each a few seconds (TRY lines);
// with the first that composites on the card, take -r-'s four readings. If none does, say so and type nothing. helpers/wirein-key-dec4.mjs says what is measured.
process.env.WS_PROBE_GPU = '1';
const { measure, readCard } = await import('./helpers/wirein-key-dec4.mjs');
const { withHarness } = await import('../runtime-verify.mjs');

const ON = '--enable-gpu --ignore-gpu-blocklist';
const TRIES = ['--enable-gpu', ON, `${ON} --use-angle=d3d11`, `${ON} --use-angle=d3d11 --enable-gpu-rasterization`, `${ON} --use-angle=gl`, `${ON} --use-angle=d3d9`];
let found = null;
for (const flags of TRIES) {
  process.env.WS_PROBE_GPU_FLAGS = flags;
  try {
    await withHarness(async (app) => {
      const c = await readCard(app);
      console.log(`TRY ${flags} | compositing: ${c.compositing} | rasterization: ${c.raster} | webgl drawn by: ${c.webgl}`);
      if (/^hardware accelerated/i.test(c.compositing)) found = flags;
      return [];
    });
  } catch (e) { console.log(`TRY ${flags} | did not run: ${String(e && e.message || e).slice(0, 160)}`); }
  if (found) break;
}
if (!found) { console.log('\nWIREIN-KEY-S-DEC5 VERIFY: FAIL - none of the ways tried turned the card on; no keys were typed'); process.exit(1); }
console.log(`CARD-FLAGS ${found}`);
process.env.WS_PROBE_GPU_FLAGS = found;
await measure('WIREIN-KEY-S-DEC5', [
  { name: 'draft', mode: 'drafting' },
  { name: 'wirein', mode: 'journal' },
  { name: 'wirein-less-the-grain', mode: 'journal', take: ['grain'] },
  { name: 'wirein-less-the-corridor', mode: 'journal', take: ['corridor'] },
]);
