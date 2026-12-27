// FACES: A NAME, ONCE FROZEN, DOES NOT LEAVE (INK; Fable's cast\brief.md, section 2; Dec 26, 6:51 pm: "the frozen table freezes each piece's names from today; the drawings themselves are frozen the day it goes out,
// not before"). BROWSERLESS: people/cast.js, figure.js and their files, as given. A kept face is names: a name that left would take somebody's part away. The day Faces goes out, each name's drawing is marked here too.
//   F1  every name frozen is still offered (the faces' KIT, the figures' WEAR)
//   F2  every name draws: each on one person, as a face and as a whole figure, with something on the page
//   F3  a person is the same drawing whoever was drawn before them
//   F4  MUT  one name taken out of a list: the table goes red
// Run: node scripts/harness/faces-frozen-dec26.mjs [--freeze]   (from apps/desktop; needs no box turn. --freeze adds new names and never takes one away.)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '..', '..'), SRC = path.join(ROOT, 'src');
const esbuild = createRequire(createRequire(path.join(ROOT, 'package.json')).resolve('vite'))('esbuild');
const TABLE = path.join(here, 'faces-frozen-dec26.json');
const J = JSON.stringify;
let loads = 0;
async function load() {
  const res = await esbuild.build({ stdin: { contents: "export * from './people/cast.js'; export { WEAR, figureToSVG } from './people/figure.js';", resolveDir: SRC, loader: 'js' }, bundle: true, write: false, format: 'esm', platform: 'neutral', logLevel: 'silent' });
  return import('data:text/javascript;base64,' + Buffer.from(`${res.outputFiles[0].text}\n//${loads++}`).toString('base64'));
}
const C = await load();
const namesOf = (C) => {
  const out = {};
  for (const [g, list] of Object.entries(C.KIT)) out[`KIT.${g}`] = list.map((r) => String(r.id));
  for (const [g, list] of Object.entries(C.WEAR)) out[`WEAR.${g}`] = list.map((r) => String(r.id));
  return out;
};
if (process.argv.includes('--freeze')) {
  const old = fs.existsSync(TABLE) ? JSON.parse(fs.readFileSync(TABLE, 'utf8')) : {};
  const names = old.names ?? {};
  let added = 0;
  for (const [g, ids] of Object.entries(namesOf(C))) for (const id of ids) { names[g] ??= []; if (!names[g].includes(id)) { names[g].push(id); added += 1; } }
  const all = Object.values(names).reduce((n, l) => n + l.length, 0);
  fs.writeFileSync(TABLE, `${J({ note: 'Each name of the Faces kit, frozen (names; the drawings are marked the day it goes out). This table only grows: run faces-frozen-dec26.mjs --freeze after a kit that adds.', names }, null, 1)}\n`);
  console.log(`frozen: ${added} new, ${all} in all`);
  process.exit(0);
}

const frozen = fs.existsSync(TABLE) ? JSON.parse(fs.readFileSync(TABLE, 'utf8')).names ?? {} : {};
const checks = [], EXPECTED = 4;
const ok = (name, pass, got) => { checks.push(pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  -- ${J(got).slice(0, 900)}`}`); };
const gone = (now) => Object.entries(frozen).flatMap(([g, ids]) => ids.filter((id) => !(now[g] ?? []).includes(id)).map((id) => `${g}:${id}`));
const count = Object.values(frozen).reduce((n, l) => n + l.length, 0);
ok(`F1: every one of ${count} frozen names is still offered`, count > 400 && gone(namesOf(C)).length === 0, gone(namesOf(C)).slice(0, 20));

const base = C.TWELVE[0].who;
const drawn = (C) => {
  const bad = [];
  for (const [g, list] of Object.entries(C.KIT)) for (const { id } of list) {
    const who = { ...base, [g]: g === 'extras' ? [id] : id };
    try { if (!/<path/.test(C.toSVG(who))) bad.push(`${g}:${id} empty`); } catch (e) { bad.push(`${g}:${id} ${String(e.message).slice(0, 60)}`); }
  }
  for (const [g, list] of Object.entries(C.WEAR)) for (const { id } of list) {
    const who = { ...base, ...(g === 'extras' ? { extras: [id] } : { [g]: id }) };
    try { const svg = C.figureToSVG(who); if (!/<path/.test(svg) || /NaN|undefined/.test(svg)) bad.push(`WEAR.${g}:${id} broken`); } catch (e) { bad.push(`WEAR.${g}:${id} ${String(e.message).slice(0, 60)}`); }
  }
  return bad;
};
const bad = drawn(C);
ok('F2: every name draws, as a face and as a whole figure', bad.length === 0, bad.slice(0, 12));
const some = [...C.TWELVE.map((p) => p.who), ...C.KIT.top.slice(0, 12).map((r) => ({ ...base, top: r.id }))];
const first = some.map((w) => C.toSVG(w) + C.figureToSVG(w));
const C2 = await load();
const back = [...some].reverse().map((w) => C2.toSVG(w) + C2.figureToSVG(w)).reverse();
ok('F3: a person is the same drawing whoever was drawn before them', first.every((s, i) => s === back[i]), first.flatMap((s, i) => (s === back[i] ? [] : [i])));
const less = namesOf(C); less['KIT.hair'] = less['KIT.hair'].slice(1);
ok('F4: MUT one name taken out of a list: the table goes red', gone(less).length === 1, gone(less));

const fails = checks.filter((c) => !c).length + (checks.length === EXPECTED ? 0 : 1);
console.log(fails ? `\nFACES-FROZEN VERIFY: FAIL - ${fails}/${EXPECTED} failed` : `\nFACES-FROZEN VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);
