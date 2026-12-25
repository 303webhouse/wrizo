// A KEPT PERSON, PAINTED (INK, Dec 24; Fable's 1:16 am: "the colors are three names, not nine: the set, the skin, the hair. The sets' table is frozen from this day as the parts' is; a set that changes gets a new name. In black: no colors at all."). BROWSERLESS.
//   S1  the sets' table is frozen: every set of the frozen table is still there, and its seven colours are the same (a set that changes gets a new name); the table only grows
//   P1  a person (coloured, or black) kept and drawn again is the same person: her seven names, her way, her skin, her hair and every colour of her set, to the letter (45 people of five worlds)
//   P2  what is saved is three colours: the set's NAME, the skin, the hair: none of the set's own colours, and none at all in black
//   P3  a set this copy does not know (an older copy, a set made later) draws her in black, whole, and never throws; a person whose colours are no set of the table is kept in black
//   P4  a press on a set after it was kept changes nothing of the value: it is kept as it was; a new Keep names the new set
// Run: node scripts/harness/silhouettes-kept-dec24.mjs [--freeze]   (from apps/desktop; browserless: needs no box turn; --freeze adds new sets to the table, never changes one)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '..', '..'), SRC = path.join(ROOT, 'src');
const esbuild = createRequire(createRequire(path.join(ROOT, 'package.json')).resolve('vite'))('esbuild');
const lf = (s) => s.split('\r\n').join('\n');
const KEPT = lf(fs.readFileSync(path.join(SRC, 'studio', 'people', 'kept.ts'), 'utf8')), STORE = lf(fs.readFileSync(path.join(SRC, 'store', 'keptPerson.ts'), 'utf8'));
const PALS = JSON.parse(fs.readFileSync(path.join(SRC, 'studio', 'people', 'palettes.json'), 'utf8'));
const FROZEN_FILE = path.join(here, 'silhouettes-sets-frozen-dec24.json');
const J = JSON.stringify;
let n = 0, total = 0, failed = 0;
const fnv = (s) => { let h = 0x811c9dc5; for (const b of Buffer.from(s, 'utf8')) { h ^= b; h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
const ROLES = ['main', 'second', 'trim', 'leather', 'metal', 'item', 'hat'];
const markOf = (q) => fnv(ROLES.map((r) => q[r]).join(','));
if (process.argv.includes('--freeze')) {
  const old = fs.existsSync(FROZEN_FILE) ? JSON.parse(fs.readFileSync(FROZEN_FILE, 'utf8')) : { sets: {} };
  let added = 0; for (const q of PALS.sets) if (!(q.name in old.sets)) { old.sets[q.name] = markOf(q); added += 1; }
  old.note = 'Each set of clothes of palettes.json as shipped: name -> FNV-1a of its seven colours (main, second, trim, leather, metal, item, hat). A kept person names her set, so a set that changes gets a new name: this table only grows. Add a set with node scripts/harness/silhouettes-kept-dec24.mjs --freeze.';
  fs.writeFileSync(FROZEN_FILE, J(old, null, 1) + '\n'); console.log(`frozen: ${added} new, ${Object.keys(old.sets).length} in all`); process.exit(0);
}
const FROZEN = JSON.parse(fs.readFileSync(FROZEN_FILE, 'utf8')).sets;

async function load(over = {}) {
  try {
    const res = await esbuild.build({ stdin: { contents: "export * from './studio/people/kept'; export { keptValue, keptOf } from './store/keptPerson'; export { throwTwelve } from './studio/people/throw'; export { paintLine, pressed, setNameOf, blackOf } from './studio/people/colours'; export { PALETTES } from './studio/people/palettes';", resolveDir: SRC, loader: 'ts' },
      bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent',
      plugins: [{ name: 'src', setup(b) { b.onLoad({ filter: /people[\\/]kept\.ts$/ }, () => ({ contents: over.kept ?? KEPT, loader: 'ts' })); b.onLoad({ filter: /store[\\/]keptPerson\.ts$/ }, () => ({ contents: over.store ?? STORE, loader: 'ts' })); } }] });
    return await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text + `\n//${n++}`).toString('base64'));
  } catch (e) { return { error: String(e.message).split('\n')[0].slice(0, 200) }; }
}
const mutK = (from, to) => { if (!KEPT.includes(from)) throw new Error('mutant anchor missing: ' + from.slice(0, 70)); return { kept: KEPT.split(from).join(to) }; };
const mutS = (from, to) => { if (!STORE.includes(from)) throw new Error('mutant anchor missing: ' + from.slice(0, 70)); return { store: STORE.split(from).join(to) }; };

async function checks(over = {}) {
  const T = await load(over);
  const out = []; const ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  if (T.error) { ok('P0 the modules load', false, T.error); return out; }
  const bad = Object.entries(FROZEN).filter(([name, mark]) => { const q = PALS.sets.find((x) => x.name === name); return !q || markOf(q) !== mark; }).map(([name]) => name);
  ok('S1 every set of the frozen table is still there with the same seven colours (a set that changes gets a new name); the table holds all ' + PALS.sets.length, bad.length === 0 && Object.keys(FROZEN).length >= PALS.sets.length, bad.slice(0, 5));
  const people = []; for (const w of ['f', 'w', 'n', 't', 's']) for (let seed = 1; seed <= 3; seed++) people.push(...T.paintLine(T.throwTwelve({ world: w, locks: {}, seed }), seed, T.PALETTES, w));
  const norm = (o) => Array.isArray(o) ? o.map(norm) : o && typeof o === 'object' ? Object.fromEntries(Object.keys(o).sort().filter((k) => o[k] !== undefined && o[k] !== false).map((k) => [k, norm(o[k])])) : o;
  const same = (a, b) => J(norm(a)) === J(norm(b));
  const roundTrip = (p) => { const v = T.keepValue(p), back = T.personOfKept(v); return { v, back }; };
  let badRt = [], noColour = 0;
  for (const p of people) { const { back } = roundTrip(p); if (!back || !same(back, p)) badRt.push(p.face + '/' + p.hair); const b = T.blackOf(p), r2 = roundTrip(b); if (!r2.back || 'colours' in r2.back || !same(r2.back, b)) noColour += 1; }
  ok('P1 ' + people.length + ' people (five worlds), coloured or black, kept and drawn again are the same person: the seven names, her way, her skin, her hair and every colour of her set', people.length >= 150 && badRt.length === 0 && noColour === 0, { badRt: badRt.slice(0, 3), noColour });
  const sample = people[7], sv = T.keepValue(sample).sil, text = J(T.keepValue(sample));
  const set = T.PALETTES.sets.find((q) => q.name === T.setNameOf(sample, T.PALETTES));
  const leaks = ['main', 'second', 'trim', 'leather', 'metal', 'item', 'hat'].filter((r) => set[r] !== sample.colours.skin && set[r] !== sample.colours.hair && text.includes(set[r]));
  ok('P2 what is saved is three colours: the set\'s name, the skin, the hair; none of the set\'s own colours is written, and a person in black has no colours at all', J(Object.keys(sv.colours)) === J(['set', 'skin', 'hair']) && sv.colours.set === set.name && sv.colours.skin === sample.colours.skin && sv.colours.hair === sample.colours.hair && leaks.length === 0 && !('colours' in T.keepValue(T.blackOf(sample)).sil), { sv: sv.colours, leaks });
  const odd = { ...T.keepValue(sample), sil: { ...sv, colours: { ...sv.colours, set: 'A Set Made Next Year' } } };
  const o2 = T.personOfKept(odd), fake = { ...sample, colours: { ...sample.colours, main: '#010203' } };
  ok('P3 a set this copy does not know draws her in black, whole (her names and her way are hers); a person whose colours are no set of the table is kept in black', !!o2 && !('colours' in o2) && o2.face === sample.face && o2.hat === sample.hat && T.keepValue(fake).sil.colours === undefined && !('colours' in T.personOfKept(T.keepValue(fake))) && T.personOfKept('words') === null && T.personOfKept(null) === null);
  const other = T.PALETTES.sets.find((q) => q.name !== set.name), p2 = T.pressed(sample, { set: T.PALETTES.sets.indexOf(other) }, T.PALETTES);
  const v1 = T.keepValue(sample), v2 = T.keepValue(p2);
  ok('P4 a press on another set after the keep changes nothing of what was kept (it is a value, not a link to her); a new Keep names the new set, and her skin and hair stay', T.personOfKept(v1).colours.main === set.main && v2.sil.colours.set === other.name && v2.sil.colours.skin === sample.colours.skin && v2.sil.colours.hair === sample.colours.hair && T.personOfKept(v2).colours.main === other.main, { was: set.name, now: v2.sil.colours.set });
  // (INK, Dec 25) a newer release may keep a part this copy has no shape for: before this, drawing her stopped the Character screen ("This part could not be drawn")
  const v0 = T.keepValue(sample), strange = ['face', 'hair', 'beard', 'hat', 'build', 'clothes', 'item'].map((k) => ({ ...v0, sil: { ...v0.sil, [k]: 'made-next-year' } })), was = J(strange);
  const drawnAs = strange.map((v) => T.personOfKept(v)), plain = T.personOfKept({ ...v0, sil: { ...v0.sil, clothes: 'body', hair: 'none', beard: 'none', hat: 'none', item: 'none' } });
  ok('P5 a part this copy has no shape for, any of the seven, is no person to draw (her initial stands), her value is as it was, and the body and "none" are still parts', drawnAs.every((x) => x === null) && J(strange) === was && !!plain, drawnAs.map((x) => !!x));
  return out;
}
const MUTANTS = [
  ['a part with no shape is drawn anyway', mutK("if (!k || !drawable(k as Person)) return null;", "if (!k) return null;"), /^P5\b/],
  ['the set is not named', mutK("{ set, skin: c.skin, hair: c.hair }", "{ set: '', skin: c.skin, hair: c.hair }"), /^P1\b|^P2\b|^P4\b/],
  ['the skin is not kept', mutK("const { colours, ...rest } = k, set = colours ? pal.sets.find((q) => q.name === colours.set) : undefined;\n  return set && colours ? { ...rest, colours: { ...coloursOfSet(set), skin: colours.skin, hair: colours.hair } }", "const { colours, ...rest } = k, set = colours ? pal.sets.find((q) => q.name === colours.set) : undefined;\n  return set && colours ? { ...rest, colours: { ...coloursOfSet(set), hair: colours.hair } }"), /^P1\b/],
  ['the hair is not kept', mutK("skin: colours.skin, hair: colours.hair } }", "skin: colours.skin } }"), /^P1\b/],
  ['an unknown set throws', mutK("return set && colours ? {", "if (colours && !set) throw new Error('set'); return set && colours ? {"), /^P3\b/],
  ['an unknown set is drawn in the first set', mutK("const { colours, ...rest } = k, set = colours ? pal.sets.find((q) => q.name === colours.set) : undefined;", "const { colours, ...rest } = k, set = colours ? (pal.sets.find((q) => q.name === colours.set) ?? pal.sets[0]) : undefined;"), /^P3\b/],
  ['colours that are no set are kept anyway', mutK("set = c ? setNameOf(p, pal) : '';", "set = c ? (setNameOf(p, pal) || 'Forest Road') : '';"), /^P3\b/],
  ['the set\'s own colours are written too', mutS("sil.colours = { set: colours.set, skin: colours.skin, hair: colours.hair };", "sil.colours = { set: colours.set, skin: colours.skin, hair: colours.hair, main: (colours as unknown as { main?: string }).main ?? '#000000' };"), /^P2\b|^P1\b/],
  ['a person in black is given a set', mutK("const c = p.colours, set = c ? setNameOf(p, pal) : '';", "const c = p.colours ?? { skin: '#000000', hair: '#000000' }, set = p.colours ? setNameOf(p, pal) : 'Forest Road';"), /^P1\b|^P2\b/],
];
const base = await checks();
for (const [name, pass, detail] of base) { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : '  ' + J(detail ?? {}).slice(0, 700)}`); }
for (const [what, over, re] of MUTANTS) {
  const res = await checks(over).catch((e) => [['CRASH ' + String(e.message).slice(0, 60), false]]);
  const red = res.some(([name, pass]) => (re.test(name) || name.startsWith('CRASH')) && !pass);
  total += 1; if (!red) failed += 1;
  console.log(`${red ? 'PASS' : 'FAIL'}  mutant lands and turns its check red: ${what}`);
}
console.log(`\nSILHOUETTES-KEPT-DEC24 VERIFY: ${failed ? `FAIL - ${failed}/${total} failed` : `PASS (${total} checks)`}`);
process.exit(failed ? 1 : 0);
