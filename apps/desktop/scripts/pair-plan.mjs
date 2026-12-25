// PAIR-PLAN (Fable, Dec 24): what a release's full check run sends to the hosted machines, as three files of ten shards each. The workflow and the planner stay as they are: a list of files with shards=10 is what they take.
//   node pair-plan.mjs --tree <repo root under test> --ref <branch or sha> --weights <ci-shard-weights.txt> --out <folder> --name l118
// Writes <name>-default-1.json, <name>-default-2.json (together every file that is not box-only, once) and <name>-parked.json. Send one with:
//   gh workflow run harness.yml --ref ci/actions-harness --json < l118-default-1.json
// ORDER: default-1 and parked first (20 machines); default-2 as soon as parked's ten are free.
//
// WHY TWO HALVES: at 12 shards a leg is 103 minutes of work on every shard (L118, 1,468 files) and the limit is 90. As two halves of ten it is about 62.
// WHY THE PARKED LEG IS SHORT: HARNESS_PARKED=1 is the only thing that differs between the legs, and one file in six knows it: it reads it, or imports a module that reads it, or starts a script that reads it. Every other
// file is the same program in the same surroundings, said twice. It is said once now. A file red on the default leg is still run again alone, twice, before it is believed or let go.
import { readFileSync, readdirSync, writeFileSync, statSync, mkdirSync } from 'node:fs';
import path from 'node:path';
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : d; };
const stop = (m) => { console.error(`PAIR-PLAN: ${m}`); process.exit(1); };
const TREE = arg('tree'), REF = arg('ref'), W = arg('weights'), OUT = arg('out', '.'), NAME = arg('name', 'pair'), SHARDS = arg('shards', '10');
if (!TREE || !REF || !W) stop('--tree, --ref and --weights are needed');
const S = path.join(TREE, 'apps', 'desktop', 'scripts'), H = path.join(S, 'harness');
const lines = (f) => readFileSync(f, 'utf8').split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
const box = new Set(lines(path.join(S, 'ci-box-only.txt')));
const weight = new Map(lines(W).map((l) => { const [f, s] = l.split(/\s+/); return [f, Number(s) || 20]; })), of = (f) => weight.get(f) ?? 20;
const files = readdirSync(H).filter((f) => f.endsWith('.mjs') && !box.has(f)).sort();

// ---- the default leg, in two halves
const halves = [{ s: 0, f: [] }, { s: 0, f: [] }];
for (const f of [...files].sort((a, b) => of(b) - of(a) || a.localeCompare(b))) { const h = halves[0].s <= halves[1].s ? halves[0] : halves[1]; h.f.push(f); h.s += of(f); }
const both = [...halves[0].f, ...halves[1].f].sort();
if (both.length !== files.length || both.some((f, i) => f !== files[i])) stop('the two halves are not every file once');

// ---- the parked leg: the files that know the setting
const all = []; const walk = (d) => { for (const f of readdirSync(d)) { if (f === 'node_modules') continue; const p = path.join(d, f); if (statSync(p).isDirectory()) walk(p); else if (/\.(mjs|cjs|js)$/.test(f)) all.push(p); } };
walk(S);
const code = new Map(all.map((p) => [p, readFileSync(p, 'utf8').replace(/^\s*\/\/.*$/gm, '')]));
const MACHINERY = ['runtime-verify.mjs', 'box-grant.mjs', 'box-take.mjs', 'box-turn.mjs', 'orphan-reaper.mjs'].map((f) => path.join(S, f));   // what every file stands on: they name files in their messages and read no setting
for (const m of MACHINERY) if (code.get(m)?.includes('HARNESS_PARKED')) stop(`${path.basename(m)} reads HARNESS_PARKED now, so every file knows it: send the parked leg whole`);
const byName = new Map(); for (const p of all) byName.set(path.basename(p), [...(byName.get(path.basename(p)) ?? []), p]);
const leads = (p) => {
  const s = code.get(p), to = new Set();
  for (const m of s.matchAll(/(?:from\s*|import\s*\(\s*|import\s+)['"`](\.{1,2}\/[^'"`$]+)['"`]/g)) { const q = path.normalize(path.join(path.dirname(p), m[1])); for (const c of [q, q + '.mjs', q + '.js']) if (code.has(c)) to.add(c); }
  if (/\b(spawn|spawnSync|execFile|execFileSync|exec|execSync|fork)\b/.test(s)) for (const m of s.matchAll(/([A-Za-z0-9_.-]+\.mjs)/g)) for (const q of byName.get(m[1]) ?? []) to.add(q);
  return [...to].filter((q) => q !== p && !MACHINERY.includes(q) && path.basename(q) !== 'run-suite.mjs');
};
const rest = all.filter((p) => !MACHINERY.includes(p) && path.basename(p) !== 'run-suite.mjs'), knows = new Set(rest.filter((p) => code.get(p).includes('HARNESS_PARKED'))), roads = new Map(rest.map((p) => [p, leads(p)]));
for (let grew = true; grew;) { grew = false; for (const p of rest) if (!knows.has(p) && roads.get(p).some((q) => knows.has(q))) { knows.add(p); grew = true; } }
const parked = files.filter((f) => knows.has(path.join(H, f)));

mkdirSync(OUT, { recursive: true });
const send = (tail, leg, list) => { const body = JSON.stringify({ ref: REF, files: [...list].sort().join(','), leg, shards: SHARDS }); if (body.length > 60000) stop(`too long for one send: ${body.length}`); writeFileSync(path.join(OUT, `${NAME}-${tail}.json`), body); };
send('default-1', 'default', halves[0].f); send('default-2', 'default', halves[1].f); send('parked', 'parked', parked);
const say = (n, l) => { const s = l.reduce((t, f) => t + of(f), 0); console.log(`${n}: ${l.length} files, ${(s / 3600).toFixed(2)} h of work, ${Math.round(s / 60 / Number(SHARDS))} minutes a shard`); };
console.log(`PAIR-PLAN: ${files.length} files; box-only left out ${box.size}; not weighed ${files.filter((f) => !weight.has(f)).length}`);
say('default 1', halves[0].f); say('default 2', halves[1].f); say('parked', parked);
