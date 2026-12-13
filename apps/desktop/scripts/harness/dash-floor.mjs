// TRUST step C, first piece (Nick: floor B, strict, Dec 11 5:40 pm default; Fable, Dec 13, 1:07 am F2: "G minus 4 or more of G ... If Nick picks B, strict is built this way").
// THE FLOOR AS A PURE FUNCTION, before any job uses it. apps/server/src/dashFloor.ts decides, for one count and the size of its group, what the dashboard may be told. BROWSERLESS; the real file is transpiled and run, no database.
//   F1  the table of cases: a group under five tells nothing; a true 0 reads "none"; a count of 1 to 4 reads "under 5"; a count of 5 or more is exact when the rest is 0 or 5 or more; when the REST is 1 to 4 it reads "the group less 4, or more" (only if that is itself 5 or more), else "under 5"
//   F2  PRIVACY, by brute force over every group size 0 to 80 and every count in it: no exact number from 1 to 4 is ever given, no exact number whose rest is 1 to 4 is ever given, every count of 1 to 4 reads the same, and every count whose rest is 1 to 4 reads the same ("the rest is 1 to 4" is all that can be learned)
//   F3  the bound is always the group less four, never the group less the true rest, and "none" and "everyone" appear only when the group is five or more
//   F4  a partition of one group (the days a writer wrote, in buckets): a part that would hide is MERGED with its neighbour, never shown with one hidden; and the parts shown add up to the group or say that they do not
//   F5  the page's wording: each result carries the words the dashboard shows ("none", "under 5", "7", "14 or more of 18"), so the page has one place to draw them
// Mutants (each asserted to have LANDED and to turn its own check red): MF1 the bound uses the true rest; MF2 a count of 1 to 4 shown exactly; MF3 "none" for a group under five; MF4 a partition that hides one part and shows the others; MF5 the bound with no floor of five on it.
// Run: node scripts/harness/dash-floor.mjs   (from apps/desktop)
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const serverSrc = (rel) => { const u = new URL(`../../../server/${rel}`, import.meta.url); return existsSync(u) ? lf(readFileSync(u, 'utf8')) : null; };
const TS_OPTS = { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } };
function load(text) {
  const out = ts.transpileModule(text, TS_OPTS).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (v) => JSON.stringify(v);

const src = serverSrc('src/dashFloor.ts');
const NAMES = [
  'F1 the table of cases', 'F2 privacy by brute force: nothing small or small-by-subtraction is ever given, and the hidden cases read alike',
  'F3 the bound is the group less four, and "none" and "everyone" need a group of five or more', 'F4 a partition is merged, never shown with one part hidden', 'F5 the page\'s words come from one place',
  'MF1 (mutant) the bound uses the true rest: F2 turns red (LANDED)', 'MF2 (mutant) a count of 1 to 4 shown exactly: F2 turns red (LANDED)', 'MF3 (mutant) "none" for a group under five: F3 turns red (LANDED)',
  'MF4 (mutant) a partition that hides one part and shows the others: F4 turns red (LANDED)', 'MF5 (mutant) the bound with no floor of five: F1 turns red (LANDED)',
];

const suite = (text) => {
  const M = load(text);
  const R = {};
  const run = (k, fn) => { try { R[k] = fn(); } catch (e) { R[k] = { pass: false, detail: 'THREW ' + String(e.message).slice(0, 160) }; } };
  const cases = [
    // [count, group, kind, value, of, words]
    [0, 0, 'under5', null, null, 'under 5'], [3, 3, 'under5', null, null, 'under 5'], [0, 4, 'under5', null, null, 'under 5'],
    [0, 5, 'none', 0, 5, 'none'], [0, 30, 'none', 0, 30, 'none'],
    [1, 30, 'under5', null, null, 'under 5'], [4, 30, 'under5', null, null, 'under 5'], [4, 4, 'under5', null, null, 'under 5'],
    [5, 5, 'exact', 5, 5, '5'], [30, 30, 'exact', 30, 30, '30'],
    [5, 10, 'exact', 5, 10, '5'], [20, 30, 'exact', 20, 30, '20'],
    [26, 30, 'atleast', 26, 30, '26 or more of 30'], [29, 30, 'atleast', 26, 30, '26 or more of 30'],
    [14, 18, 'atleast', 14, 18, '14 or more of 18'], [17, 18, 'atleast', 14, 18, '14 or more of 18'],
    [5, 9, 'atleast', 5, 9, '5 or more of 9'], [8, 9, 'atleast', 5, 9, '5 or more of 9'],
    [5, 8, 'under5', null, null, 'under 5'], [7, 8, 'under5', null, null, 'under 5'], [5, 6, 'under5', null, null, 'under 5'],
  ];
  run('F1', () => {
    const bad = cases.filter(([c, g, kind, value, of, words]) => { const r = M.dashFloor(c, g); return !(r.kind === kind && r.value === value && r.of === of && r.words === words); }).map(([c, g]) => `${c}/${g}`);
    return { pass: bad.length === 0, detail: J({ bad }) };
  });
  run('F2', () => {
    const wrong = [];
    for (let g = 0; g <= 80; g += 1) {
      const smallOut = new Set(); const subOut = new Set();
      for (let c = 0; c <= g; c += 1) {
        const r = M.dashFloor(c, g); const rest = g - c; const out = J(r);
        if (r.kind === 'exact' && r.value >= 1 && r.value <= 4) wrong.push(`give ${c}/${g}`);
        if (r.kind === 'exact' && rest >= 1 && rest <= 4) wrong.push(`subtract ${c}/${g}`);
        if (r.kind === 'none' && g < 5) wrong.push(`none ${c}/${g}`);
        if (c >= 1 && c <= 4 && g >= 5) smallOut.add(out);
        if (rest >= 1 && rest <= 4 && c >= 5) subOut.add(out);
      }
      if (smallOut.size > 1) wrong.push(`small differ ${g}`);
      if (subOut.size > 1) wrong.push(`rest differ ${g}`);
    }
    return { pass: wrong.length === 0, detail: J({ wrong: wrong.slice(0, 6) }) };
  });
  run('F3', () => {
    const wrong = [];
    for (let g = 0; g <= 80; g += 1) for (let c = 0; c <= g; c += 1) {
      const r = M.dashFloor(c, g);
      if (r.kind === 'atleast' && (r.value !== g - 4 || r.of !== g || r.value < 5)) wrong.push(`bound ${c}/${g} ${J(r)}`);
      if ((r.kind === 'none' || (r.kind === 'exact' && c === g)) && g < 5) wrong.push(`everyone/none ${c}/${g}`);
    }
    return { pass: wrong.length === 0, detail: J({ wrong: wrong.slice(0, 6) }) };
  });
  run('F4', () => {
    const wrong = [];
    const tries = [[[30, 4, 2], 36], [[10, 12, 8], 30], [[3, 3, 3], 9], [[20, 6, 0], 26], [[7, 7, 7], 21], [[2, 1, 30], 33], [[5, 0, 0], 5], [[0, 0, 0], 0], [[9, 1, 1], 11]];
    for (const [parts, g] of tries) {
      const out = M.dashFoldParts(parts, g);
      const sum = out.parts.reduce((a, p) => a + (p.kind === 'exact' ? p.value : 0), 0);
      const hidden = out.parts.filter((p) => p.kind === 'under5');
      // never one part hidden while the others are exact and add up to give it away: if any is hidden, then all exact ones together must not leave exactly one hidden count to be found by subtraction
      const exactN = out.parts.filter((p) => p.kind === 'exact').length;
      if (hidden.length === 1 && exactN >= 1 && out.parts.length > 1 && !out.groupHidden) wrong.push(`one hidden among exact ${J(parts)} -> ${J(out.parts.map((p) => p.kind))}`);
      if (out.parts.some((p) => p.kind === 'exact' && p.value >= 1 && p.value <= 4)) wrong.push(`small exact ${J(parts)}`);
      if (out.parts.some((p) => p.kind === 'exact') && sum > g) wrong.push(`over ${J(parts)}`);
    }
    return { pass: wrong.length === 0, detail: J({ wrong: wrong.slice(0, 6) }) };
  });
  run('F5', () => {
    const r = M.dashFloor(14, 18);
    return { pass: r.words === '14 or more of 18' && M.dashFloor(0, 30).words === 'none' && M.dashFloor(2, 30).words === 'under 5' && M.dashFloor(7, 30).words === '7' && /export function dashFloor/.test(text), detail: J(r) };
  });
  return R;
};

if (!src) {
  for (const n of NAMES) ok(n, false, 'apps/server/src/dashFloor.ts missing');
} else {
  const R = suite(src);
  const L = NAMES;
  ok(L[0], R.F1.pass, R.F1.detail); ok(L[1], R.F2.pass, R.F2.detail); ok(L[2], R.F3.pass, R.F3.detail); ok(L[3], R.F4.pass, R.F4.detail); ok(L[4], R.F5.pass, R.F5.detail);
  const mut = (name, from, to, key) => {
    if (!src.includes(from)) { ok(name, false, 'mutation point not found: ' + from.slice(0, 60)); return; }
    let RM; try { RM = suite(src.replace(from, to)); } catch (e) { RM = { [key]: { pass: false } }; }
    ok(name, RM[key] && RM[key].pass === false, J({ turnedRed: key }));
  };
  mut(L[5], 'value: group - FLOOR_GAP', 'value: count', 'F2');   // the bound taken from the true count (and so from the true rest)
  mut(L[6], 'if (count >= 1 && count <= 4) return under5;', 'if (count >= 1 && count <= 4) return exact(count, group);', 'F2');
  mut(L[7], 'if (group < SHOW_FROM) return under5;', 'if (group < SHOW_FROM && count > 0) return under5;', 'F3');
  mut(L[8], '// MERGE-BEGIN', 'if (parts.length > 1) { const first = parts.map((p) => dashFloor(p, group)); return { groupHidden: false, parts: first }; }\n  // MERGE-BEGIN', 'F4');
  mut(L[9], 'if (bound < SHOW_FROM) return under5;', 'if (bound < 0) return under5;', 'F1');
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${String(c.detail).slice(0, 300)}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nDASH-FLOOR VERIFY: PASS (${checks.length} checks)` : `\nDASH-FLOOR VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
