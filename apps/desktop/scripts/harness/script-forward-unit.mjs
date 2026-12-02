// SCRIPT, item 17a: THE OPEN LINE'S FORWARD RUNS, in the real store/scriptForward.ts over the real store/forwardOnly.ts (both transpiled and run, nothing stubbed but the escape reader).
//   U1  Backspace strikes: the letter stays in the runs, struck, and is left out of what the script keeps
//   U2  the runway: two presses a letter each, the third the rest of the word, the fourth the word before, the fifth the sentence, the sixth is locked
//   U3  typing after a strike goes in at the end, after the struck letters, and starts the runway again
//   U4  with the forward lock off a Backspace erases a letter - no struck run is made
//   U5  a line seeded with her words keeps them as one unstruck run, and an empty line strikes nothing
//   U6  (control) nothing is added to a run: the same two fields the prose page's runs have
// Run: node scripts/harness/script-forward-unit.mjs   (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const read = (rel) => lf(fs.readFileSync(new URL(rel, import.meta.url), 'utf8'));
const run = (src, mods) => {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const module = { exports: {} };
  new Function('require', 'exports', 'module', out)((p) => { if (mods && p in mods) return mods[p]; throw new Error('unstubbed import ' + p); }, module.exports, module);
  return module.exports;
};
const checks = [];
const NAMES = ['U1', 'U2', 'U3', 'U4', 'U5', 'U6'];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const done = () => {
  for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${JSON.stringify(c.detail).slice(0, 900)}]`}`);
  const passed = checks.filter((c) => c.pass).length;
  const all = checks.length === NAMES.length;
  console.log(passed === checks.length && all ? `\nSCRIPT-FORWARD-UNIT VERIFY: PASS (${checks.length} checks)` : `\nSCRIPT-FORWARD-UNIT VERIFY: FAIL - ${NAMES.length - passed}/${NAMES.length} failed`);
  process.exit(passed === checks.length && all ? 0 : 1);
};

let F;
try {
  const engine = run(read('../../src/store/forwardOnly.ts'), { '../types': {}, './markRuns': { readEscapes: () => [] } });
  F = run(read('../../src/store/scriptForward.ts'), { './forwardOnly': engine });
} catch (e) {
  for (const n of NAMES) ok(`${n}: the module loads`, false, String(e && e.message || e));
  done();
}

const shown = (runs) => runs.map((r) => (r.struck ? `[${r.text}]` : r.text)).join('');
const press = (runs, n, lock = true) => { let step = 0; let r = runs; for (let i = 0; i < n; i += 1) { const x = F.forwardBackspace(r, step, lock); r = x.runs; step = x.step; } return { runs: r, step }; };

const base = F.forwardSeed('She waits. Hello brave world');
const one = press(base, 1);
ok('U1: Backspace strikes - the letter stays, struck, and is not kept', shown(one.runs) === 'She waits. Hello brave worl[d]' && F.forwardText(one.runs) === 'She waits. Hello brave worl', { shown: shown(one.runs), kept: F.forwardText(one.runs) });

const three = press(base, 3), four = press(base, 4), five = press(base, 5), six = press(base, 6);
ok('U2: the runway - a letter, a letter, the rest of the word, the word before, the sentence, then locked',
  F.forwardText(three.runs) === 'She waits. Hello brave ' && F.forwardText(four.runs) === 'She waits. Hello ' && F.forwardText(five.runs) === 'She waits.' && F.forwardText(six.runs) === F.forwardText(five.runs) && F.forwardBackspace(five.runs, 5, true).changed === false,
  { three: F.forwardText(three.runs), four: F.forwardText(four.runs), five: F.forwardText(five.runs), six: F.forwardText(six.runs) });

const typed = F.forwardType(three.runs, 'sky');
const again = F.forwardBackspace(typed, 0, true);
ok('U3: typing after a strike goes in at the end, after the struck letters, and the runway starts again',
  shown(typed) === shown(three.runs) + 'sky' && F.forwardText(typed) === 'She waits. Hello brave sky' && again.step === 1 && F.forwardText(again.runs) === 'She waits. Hello brave sk',
  { shown: shown(typed), kept: F.forwardText(typed), step: again.step });

const erased = F.forwardBackspace(base, 0, false);
ok('U4: with the forward lock off a Backspace erases a letter, and no struck run is made', erased.changed && F.forwardText(erased.runs) === 'She waits. Hello brave worl' && erased.runs.every((r) => !r.struck), { shown: shown(erased.runs) });

const empty = F.forwardSeed('');
ok('U5: a line seeded with her words is one unstruck run, and an empty line strikes nothing', base.length === 1 && base[0].struck === false && base[0].text === 'She waits. Hello brave world' && empty.length === 0 && F.forwardBackspace(empty, 0, true).changed === false, { base, empty });

ok('U6 (control): a run carries only its text and whether it is struck', three.runs.every((r) => Object.keys(r).sort().join(',') === 'struck,text'), { keys: three.runs.map((r) => Object.keys(r).join(',')) });
done();
