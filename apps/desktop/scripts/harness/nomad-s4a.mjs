// nomad-s4a.mjs - BROWSERLESS checks for NOMAD S4a, the pure rules for her kept goals (Fable's S4 rules, Dec 1 9:31 pm; plan Dec 3 12:40 pm). No browser, no box turn.
//   K1  two devices offline each keep theirs; the merge reads the same either way round, and merging again changes nothing (thousands of seeded pairs)
//   K2  one goal seen on both sides is kept once: the later keeping, or the latest restore, stands
//   K3  "Clear the sky" is a stamp every copy obeys: an older goal never comes back, a later one stays
//   K4  a clock that runs ahead or behind: the clear covers every goal it was looking at, and a goal kept after it stays
//   K5  Undo brings the goals back on every device, including one that already saw the clear
//   K6  a goal is kept once
//   K7  a malformed record is dropped, never thrown; a field a newer app added is carried
//   K8  onto a Page record: only the sky is merged, her dress stays; a Page with no sky on either side is not touched
//   MUT mutants each turn their own line red
// Run: node apps/desktop/scripts/harness/nomad-s4a.mjs  ->  "NOMAD-S4A VERIFY: PASS (n checks)" or "NOMAD-S4A VERIFY: FAIL (x of n)".
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const results = [];
const ok = (name, pass, detail = '') => { results.push({ name, pass: !!pass }); console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}${detail ? ' :: ' + detail : ''}`); };
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { transform } = createRequire(require.resolve('vite'))('esbuild');
let n = 0;
const load = async (src) => { const out = await transform(src, { loader: 'ts', format: 'esm' }); return import('data:text/javascript;base64,' + Buffer.from(out.code + `\n//${n++}`).toString('base64')); };
let source = null;
try { source = fs.readFileSync(path.join(DESKTOP, 'src', 'store', 'keptSky.ts'), 'utf8').replace(/\r\n?/g, '\n'); } catch { /* not built yet */ }

const J = JSON.stringify;
const T = (min) => new Date(Date.UTC(2026, 11, 3, 12, 0, 0) + min * 60000).toISOString();
const goal = (seed, min, extra = {}) => ({ seed, section: 'The orchard', at: T(min), ...extra });
const seeds = (sky) => (sky ? sky.goals.map((g) => g.seed).sort().join(',') : 'null');
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function randomSky(r) {
  if (r() < 0.1) return null;
  const sky = { goals: [] };
  const count = Math.floor(r() * 5);
  for (let i = 0; i < count; i++) {
    const g = goal(`p|${Math.floor(r() * 6)}`, Math.floor(r() * 60));
    if (r() < 0.2) g.kept = T(60 + Math.floor(r() * 30));
    sky.goals.push(g);
  }
  if (r() < 0.3) sky.clearedAt = T(Math.floor(r() * 80));
  return sky;
}

// each line is a function of the module, so a mutant of the module can be put to the same line
const LINES = {
  K1: (m) => {
    const both = seeds(m.mergeSky({ goals: [goal('p|0', 1)] }, { goals: [goal('p|1', 2)] }));
    if (both !== 'p|0,p|1') return `both ${both}`;
    const r = rng(7);
    for (let i = 0; i < 3000; i++) {
      const a = randomSky(r), b = randomSky(r), c = randomSky(r);
      const ab = m.mergeSky(a, b);
      if (J(ab) !== J(m.mergeSky(b, a))) return `order at ${i}`;
      if (J(m.mergeSky(ab, ab)) !== J(ab) || J(m.mergeSky(ab, b)) !== J(ab)) return `again at ${i}`;
      if (J(m.mergeSky(ab, c)) !== J(m.mergeSky(a, m.mergeSky(b, c)))) return `grouping at ${i}`;
    }
    return '';
  },
  K2: (m) => {
    const out = m.mergeSky({ goals: [goal('p|0', 5)] }, { goals: [goal('p|0', 3, { kept: T(9) })] });
    if (!(out.goals.length === 1 && out.goals[0].at === T(3) && out.goals[0].kept === T(9))) return `restored ${J(out)}`;
    const two = m.mergeSky({ goals: [goal('p|0', 5)] }, { goals: [goal('p|0', 3)] });
    return two.goals.length === 1 && two.goals[0].at === T(5) && !two.goals[0].kept ? '' : `two keepings ${J(two)}`;
  },
  K3: (m) => {
    const cleared = { goals: [], clearedAt: T(10) };
    const old = { goals: [goal('p|0', 5), goal('p|1', 15)] };
    const a = m.mergeSky(cleared, old), b = m.mergeSky(old, cleared);
    return seeds(a) === 'p|1' && seeds(b) === 'p|1' && a.clearedAt === T(10) && m.mergeSky(a, old).goals.length === 1 ? '' : J([a, b]);
  },
  K4: (m) => {
    const ahead = { goals: [goal('p|0', 40)] };                      // kept by a device whose clock runs ahead
    const cleared = m.clearSky(ahead, T(10));
    if (seeds(m.mergeSky(cleared, ahead)) !== '') return `the ahead goal came back: ${J(cleared)}`;
    const later = m.keepGoal(cleared, goal('p|1', 0), T(2));          // kept after the clear, by a device whose clock runs behind
    return seeds(m.mergeSky(later, cleared)) === 'p|1' ? '' : `the later goal was dropped: ${J(later)}`;
  },
  K5: (m) => {
    const before = { goals: [goal('p|0', 1), goal('p|1', 2)] };
    const cleared = m.clearSky(before, T(10));
    const undone = m.undoClear(cleared, before.goals, T(10));          // the same minute: the restore must still be after the stamp
    const onOther = m.mergeSky(cleared, undone);                       // another device holds the cleared copy
    const stale = m.mergeSky(before, onOther);
    return seeds(onOther) === 'p|0,p|1' && seeds(stale) === 'p|0,p|1' && undone.goals[0].at === T(1) ? '' : J([undone, onOther]);
  },
  K6: (m) => {
    const one = m.keepGoal(null, goal('p|0', 0), T(1));
    const two = m.keepGoal(one, goal('p|0', 0, { section: 'The city' }), T(5));
    return one.goals.length === 1 && one.goals[0].at === T(1) && one.goals[0].section === 'The orchard' && J(two) === J(one) ? '' : J([one, two]);
  },
  K7: (m) => {
    for (const bad of [undefined, null, 3, 'x', [], {}, { goals: 'x' }, { goals: [null, 4, { seed: '' }, { seed: 'p|9', at: 'never' }] }]) {
      const out = m.readSky(bad);
      if (out !== null && out.goals.length) return `kept ${J(bad)}`;
    }
    const out = m.mergeSky({ goals: [goal('p|0', 1, { room: 'day' })] }, { goals: [goal('p|0', 1)] });
    return out.goals[0].room === 'day' ? '' : J(out);
  },
  K8: (m) => {
    const sky = { goals: [goal('p|0', 1)] };
    const winner = { pageSettings: { size: 14, nomadSky: { goals: [goal('p|1', 2)] } } };
    const other = { pageSettings: { size: 11, nomadSky: sky } };
    const a = m.carrySky(winner, other);
    if (!a || a.size !== 14 || seeds(a.nomadSky) !== 'p|0,p|1') return `dress or union ${J(a)}`;
    const b = m.carrySky({}, other);
    if (!b || b.size !== 11 || seeds(b.nomadSky) !== 'p|0') return `a page that lost its blob ${J(b)}`;
    if (m.carrySky({ pageSettings: { size: 14 } }, { pageSettings: { size: 11 } }) !== null) return 'a page with no sky was touched';
    if (m.carrySky({}, {}) !== null) return 'two bare pages were touched';
    if (m.carrySky({ purgedAt: T(1) }, other) !== null) return 'a page deleted for good was given settings';
    return m.carrySky(other, { pageSettings: { nomadSky: sky } }) === null ? '' : 'nothing new, yet it was written';
  },
};

ok('K0 premise: store/keptSky.ts exists, pure (it imports nothing)', source !== null && !/^\s*import\s/m.test(source));
const run = (m, line) => { try { return LINES[line](m); } catch (e) { return String(e && e.message || e); } };
const NAMES = {
  K1: 'two devices offline each keep theirs; the merge reads the same whatever the order or grouping, and again changes nothing',
  K2: 'one goal seen on both sides is kept once: the later keeping, or the latest restore, stands',
  K3: '"Clear the sky" is a stamp every copy obeys: an older goal never comes back, a later one stays',
  K4: 'a clock running ahead or behind: the clear covers what it was looking at, and a goal kept after it stays',
  K5: 'Undo brings the goals back on every device, one that already saw the clear included',
  K6: 'a goal is kept once',
  K7: 'a malformed record is dropped, never thrown; a field a newer app added is carried',
  K8: 'onto a Page record only the sky is merged, her dress stays, and a Page with no sky is not touched',
};
if (source !== null) {
  const m = await load(source);
  for (const line of Object.keys(NAMES)) { const why = run(m, line); ok(`${line} ${NAMES[line]}`, why === '', why); }
  const MUTANTS = [
    ['MUT1 one side only: K1 goes red', 'K1', 'for (const g of [...one.goals, ...two.goals])', 'for (const g of one.goals)'],
    ['MUT2 the stamp ignored: K3 goes red', 'K3', 'isAfter(g, clearedAt)', 'true'],
    ['MUT3 the clear stamps only its own clock: K4 goes red', 'K4', 'const stamp = latest(now, ', 'const stamp = now || latest(now, '],
    ['MUT4 Undo without a restore time: K5 goes red', 'K5', 'kept: restored', 'kept: g.kept'],
  ];
  for (const [name, line, from, to] of MUTANTS) {
    if (!source.includes(from)) { ok(name, false, 'the mutant\'s text is not in the source'); continue; }
    const why = run(await load(source.replace(from, to)), line);
    ok(name, why !== '', why ? '' : 'the line stayed green');
  }
}

const failed = results.filter((r) => !r.pass);
console.log(failed.length ? `NOMAD-S4A VERIFY: FAIL (${failed.length} of ${results.length})` : `NOMAD-S4A VERIFY: PASS (${results.length} checks)`);
process.exit(failed.length ? 1 : 0);
