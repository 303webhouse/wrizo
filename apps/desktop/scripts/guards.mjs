// THE GUARDS, IN ONE COMMAND (Fable, Dec 24): the checks that read the source and turn red when a new file, word, rule or saved key is not named in their lists. Run before a tip is named; the three slow ones go first, about three minutes in all.
//   node scripts/guards.mjs            all of them, from apps/desktop
//   node scripts/guards.mjs seed off   only those whose name holds one of these
// It opens no browser and needs no turn's word, but a browser check will not start beside it: run it inside your own turn on the PC. Only what is red is printed whole. Exit 1 when anything is.
import { spawn } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ALL = `harness/new-land-unit c13/c13-standing harness/flux-v2 harness/item141 harness/seed-guard harness/off-one-dec22 harness/egress-census-dec22 harness/box-tombstones harness/figures-engine-dec22 harness/figures-chart-unit-dec23
  harness/ink-swatches-sync-unit-dec21 harness/numbered-lists-unit-dec22 harness/has-rules-unit harness/highlight-rules-unit harness/marks-tip0-dec23 harness/marks-engine-dec22 harness/size-s0-dec18
  harness/hooks-order harness/hooks-order-ast harness/scrollbar-flush-source harness/later-words-unit`.split(/\s+/);
// flux-v2's second half opens a browser: without a turn it stops there, and that one line is not a red
const EXPECTED = { 'harness/flux-v2': /^FAIL\s+PART 2 ran to the end/ };
const want = process.argv.slice(2), list = want.length ? ALL.filter((n) => want.some((w) => n.includes(w))) : ALL;

const run = (name) => new Promise((done) => {
  const t0 = Date.now(), env = { ...process.env, WS_CI_RUNNER: '1' };
  delete env.WS_BOX_TURN;
  const p = spawn(process.execPath, [path.join(HERE, `${name}.mjs`)], { cwd: path.dirname(HERE), env });
  let out = '';
  for (const s of [p.stdout, p.stderr]) s.on('data', (d) => { out += d; });
  p.on('close', (code) => {
    const reds = out.split(/\r?\n/).filter((l) => /^(FAIL|✗|not ok)\b/.test(l) && !/VERIFY: FAIL/.test(l) && !EXPECTED[name]?.test(l));
    // a list written as JSON names what failed on the line above "pass": false
    const L = out.split(/\r?\n/);
    L.forEach((l, i) => { if (/"pass": false/.test(l)) reds.push(`${(L[i - 1] ?? '').trim()} ${(L[i + 1] ?? '').trim()}`); });
    done({ name, red: code !== 0 && !(EXPECTED[name] && reds.length === 0), reds, code, s: Math.round((Date.now() - t0) / 1000) });
  });
});

const queue = [...list], reds = [];
await Promise.all(Array.from({ length: Math.max(1, Math.min(4, os.cpus().length - 1)) }, async () => {
  for (let name = queue.shift(); name; name = queue.shift()) {
    const r = await run(name);
    console.log(`${r.red ? 'RED ' : 'ok  '} ${r.name.replace(/^\w+\//, '')} ${r.s}s`);
    if (r.red) { reds.push(r.name); for (const l of r.reds.slice(0, 12)) console.log(`       ${l.slice(0, 700)}`); if (!r.reds.length) console.log(`       stopped with ${r.code}, no line of its own: run it alone`); }
  }
}));
console.log(reds.length ? `GUARDS: ${reds.length} red of ${list.length}` : `GUARDS: all ${list.length} green`);
process.exit(reds.length ? 1 : 0);
