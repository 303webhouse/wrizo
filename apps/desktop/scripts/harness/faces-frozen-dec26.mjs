// FACES: A NAME, ONCE SHIPPED, NEVER MEANS ANOTHER DRAWING (INK; Fable's cast\brief.md, section 2). BROWSERLESS: studio/faces/cast.js and pieces.js, as given.
//   F1  the named people of TWELVE draw as they were frozen
//   F2  every choice of every part (KIT), each age and each weight, on one person, draws as it was frozen; no name has left; no new name stands without its mark
//   F3  a person is the same drawing whoever was drawn before her
//   F4  MUT  one point of one head moved by one: the table goes red
// Run: node scripts/harness/faces-frozen-dec26.mjs [--freeze]   (from apps/desktop; needs no box turn. --freeze adds the marks of new names and never changes one.
// Nothing of Faces is live yet: until Nick's yes a changed drawing may be frozen again by deleting the table first.)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '..', '..'), SRC = path.join(ROOT, 'src'), DIR = path.join(SRC, 'studio', 'faces');
const esbuild = createRequire(createRequire(path.join(ROOT, 'package.json')).resolve('vite'))('esbuild');
const TABLE = path.join(here, 'faces-frozen-dec26.json');
const J = JSON.stringify;
const fnv = (s) => { let h = 0x811c9dc5; for (const b of Buffer.from(s, 'utf8')) { h ^= b; h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
let loads = 0;
async function load(pieces = null) {
  const res = await esbuild.build({ stdin: { contents: "export * from './studio/faces/cast.js';", resolveDir: SRC, loader: 'js' }, bundle: true, write: false, format: 'esm', platform: 'neutral', logLevel: 'silent',
    plugins: [{ name: 'faces', setup(b) { if (pieces) b.onLoad({ filter: /faces[\\/]pieces\.js$/ }, () => ({ contents: pieces, loader: 'js' })); } }] });
  return import('data:text/javascript;base64,' + Buffer.from(`${res.outputFiles[0].text}\n//${loads++}`).toString('base64'));
}

/** every row the table holds: [its name, the person it draws] */
function rows(C) {
  const base = C.TWELVE[0].who, out = C.TWELVE.map((p) => [`person:${p.name}`, p.who]);
  for (const [group, list] of Object.entries(C.KIT)) for (const { id } of list) out.push([`${group}:${id}`, { ...base, [group]: group === 'extras' ? (id === null ? [] : [id]) : id }]);
  for (const age of [0, 0.1, 0.25, 0.5, 0.7, 0.85, 1]) out.push([`age:${age}`, { ...base, age }]);
  for (const weight of [-1, -0.5, 0, 0.6, 1]) out.push([`weight:${weight}`, { ...base, weight }]);
  return out;
}
const marks = (C, list = rows(C)) => Object.fromEntries(list.map(([name, who]) => [name, fnv(C.toSVG(who))]));

const C = await load();
if (process.argv.includes('--freeze')) {
  const old = fs.existsSync(TABLE) ? JSON.parse(fs.readFileSync(TABLE, 'utf8')) : { marks: {} };
  let added = 0;
  for (const [k, v] of Object.entries(marks(C))) if (!(k in old.marks)) { old.marks[k] = v; added += 1; }
  old.note = 'Each name of the Faces engine as shipped -> FNV-1a of the drawing it makes (toSVG, 408 x 430, by day). A name never means another drawing: this table only grows. Add a new name by running faces-frozen-dec26.mjs with --freeze.';
  fs.writeFileSync(TABLE, `${J(old, null, 1)}\n`);
  console.log(`frozen: ${added} new, ${Object.keys(old.marks).length} in all`);
  process.exit(0);
}

const frozen = fs.existsSync(TABLE) ? JSON.parse(fs.readFileSync(TABLE, 'utf8')).marks : {};
const checks = [], EXPECTED = 4;
const ok = (name, pass, got) => { checks.push(pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  -- ${J(got).slice(0, 600)}`}`); };
const now = marks(C);
const differ = (a, keys) => keys.filter((k) => a[k] !== frozen[k]);
const people = Object.keys(now).filter((k) => k.startsWith('person:')), names = Object.keys(now).filter((k) => !k.startsWith('person:'));
ok(`F1: the ${people.length} named people draw as they were frozen`, people.length >= 20 && differ(now, people).length === 0 && Object.keys(frozen).filter((k) => k.startsWith('person:')).every((k) => k in now), differ(now, people));
const gone = Object.keys(frozen).filter((k) => !(k in now));
ok(`F2: each of ${names.length} choices, ages and weights draws as frozen; none has left, none stands unmarked`, names.length > 80 && differ(now, names).length === 0 && gone.length === 0, { differ: differ(now, names), gone });
const C2 = await load();
const back = marks(C2, rows(C2).reverse());
ok('F3: a person is the same drawing whoever was drawn before her', Object.keys(now).every((k) => back[k] === now[k]), Object.keys(now).filter((k) => back[k] !== now[k]));
const PIECES = fs.readFileSync(path.join(DIR, 'pieces.js'), 'utf8');
const at = PIECES.indexOf('export const HEADS=');
const moved = at < 0 ? null : PIECES.slice(0, at) + PIECES.slice(at).replace(/(square\s*:\s*['"])(-?\d+)/, (m, lead, n) => `${lead}${Number(n) + 1}`);
if (moved === null || moved === PIECES) ok('F4: MUT one point of the square head moved by one: the table goes red', false, 'mutant anchor missing');
else { const M = await load(moved); const m = marks(M); ok('F4: MUT one point of the square head moved by one: the table goes red', differ(m, people).length > 0 && m['head:square'] !== frozen['head:square'], { differ: differ(m, people).length }); }

const fails = checks.filter((c) => !c).length + (checks.length === EXPECTED ? 0 : 1);
console.log(fails ? `\nFACES-FROZEN VERIFY: FAIL - ${fails}/${EXPECTED} failed` : `\nFACES-FROZEN VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);
