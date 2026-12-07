// PROBE, NEVER MERGE (FIX, Dec 7; Fable, 1:32 am: "The card-on probe that has waited since Dec 5. Measure a key in Draft, Free Write and Flux's Wire In with the card on beside the card off, same build (live L60), same script.
// In the same turn, the Bar question: Arbor, Free Write, by night, the Bar showing against the instrument hidden, card off and card on. 30 minutes at the most, timed before you start.")
// One visible test window at a time (your own browser, closed when each run ends), CARD OFF = the launcher's usual --disable-gpu but in a visible window, CARD ON = no gpu flag (or the first of a few flags that makes the
// browser's own gpu page say "Hardware accelerated"), so the only difference between a pair is the card. The same script in both: VISUAL-B's cost script for Draft and Free Write (WORK = the key's work + its frame, CLOCK =
// keydown to the second frame), the unchanged flux-wirein-latency for Wire In. Each run is skipped, not started, if it could end after the minutes given. On Actions (WS_CI_RUNNER) it is a DRY RUN: headless, no card switch, two rounds.
// Run (apps/desktop, a box turn, under CHAT 1's grant):   node scripts/harness/card-on-dec7.mjs --minutes 30
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const cwd = path.resolve(here, '..', '..');
const DRY = process.env.WS_CI_RUNNER === '1' || process.argv.includes('--dry');
const mi = process.argv.indexOf('--minutes');
const MINUTES = mi > 0 ? Number(process.argv[mi + 1]) : 30;
const START = Date.now(), END = START + MINUTES * 60000;
const stamp = () => `${Math.round((Date.now() - START) / 1000)} s`;
const log = (s) => console.log(`[${stamp()}] ${s}`);
const ROUNDS = DRY ? '2' : '3';

// one child: its own environment, its output copied through, a ceiling of twice its estimate
const run = (label, script, args, env, estMin) => new Promise((resolve) => {
  if (Date.now() + estMin * 60000 > END) { log(`SKIPPED ${label}: it would end after the ${MINUTES} minutes (estimate ${estMin} min)`); resolve({ label, skipped: true }); return; }
  log(`START ${label} (estimate ${estMin} min)`);
  const t0 = Date.now();
  const p = spawn(process.execPath, [path.join(here, script), ...args], { cwd, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
  const out = [];
  const take = (b) => { const s = String(b); out.push(s); process.stdout.write(s); };
  p.stdout.on('data', take); p.stderr.on('data', take);
  const kill = setTimeout(() => { log(`STOPPED ${label}: past twice its estimate`); try { p.kill(); } catch {} }, estMin * 2 * 60000);
  p.on('exit', (code) => { clearTimeout(kill); log(`END ${label}: exit ${code}, ${Math.round((Date.now() - t0) / 1000)} s`); resolve({ label, code, secs: Math.round((Date.now() - t0) / 1000), out: out.join('') }); });
});

const WINDOW = DRY ? {} : { WS_HEADFUL: '1' };
let on = {};
if (!DRY) {
  // which way of asking turns the card on in a visible window: the first that the browser's own gpu page calls hardware accelerated
  const ON = '--enable-gpu --ignore-gpu-blocklist';
  const TRIES = ['', '--enable-gpu', ON, `${ON} --use-angle=d3d11`, `${ON} --use-angle=d3d11 --enable-gpu-rasterization`, `${ON} --use-angle=gl`];
  let found = null;
  for (const flags of TRIES) {
    const r = await run(`card read, flags "${flags || 'none'}"`, 'card-line-dec7.mjs', [], { ...WINDOW, WS_PROBE_GPU: '1', WS_PROBE_GPU_FLAGS: flags }, 1);
    if (r.out && /compositing: Hardware accelerated/i.test(r.out)) { found = flags; break; }
  }
  if (found === null) { log('NO WAY TURNED THE CARD ON in a visible window: stopping; no key was typed'); console.log('\nCARD-ON-DEC7 DONE - the card could not be used in a visible window'); process.exit(1); }
  on = { WS_PROBE_GPU: '1', WS_PROBE_GPU_FLAGS: found };
  log(`CARD-FLAGS ${found || 'none (the flag taken away was enough)'}`);
}

const CELLS = [
  { name: 'Draft, Arbor, night', script: 'zz-cardon-cost-dec7.mjs', args: ['pages'], env: { RC_ONLY: 'draft-100-night', RC_ROUNDS: ROUNDS }, est: 3 },
  { name: 'Free Write, Arbor, night, the Bar showing', script: 'zz-cardon-cost-dec7.mjs', args: ['pages'], env: { RC_ONLY: 'free-100-night', RC_ROUNDS: ROUNDS }, est: 3 },
  { name: 'Free Write, Arbor, night, the instrument hidden', script: 'zz-cardon-cost-dec7.mjs', args: ['pages'], env: { RC_ONLY: 'free-100-night', RC_ROUNDS: ROUNDS, RC_HIDE: '1' }, est: 3 },
  { name: 'Wire In (Flux)', script: 'flux-wirein-latency.mjs', args: [], env: { FLUX_WIREIN_ROUNDS: ROUNDS }, est: 5 },
];
const results = [];
for (const c of CELLS) {
  // card off, then card on, back to back: the machine's drift falls on both alike
  for (const state of ['off', 'on']) {
    const r = await run(`${c.name} | card ${state}`, c.script, c.args, { ...WINDOW, ...(state === 'on' ? on : {}), ...c.env }, c.est);
    results.push({ cell: c.name, state, ...r });
  }
}
console.log('\n| cell | card | seconds | note |');
console.log('|---|---|---|---|');
for (const r of results) console.log(`| ${r.cell} | ${r.state} | ${r.skipped ? '-' : r.secs} | ${r.skipped ? 'skipped (time)' : r.code === 0 ? 'ran' : 'exit ' + r.code} |`);
console.log(`\nCARD-ON-DEC7 DONE - ${results.filter((r) => !r.skipped).length}/${results.length} runs, ${stamp()}${DRY ? ' (DRY RUN)' : ''}`);
process.exit(0);
