// CARD FIELDS, THE DATA (PRESETS-B; Fable, Dec 9: the storage plan accepted with four changes (7:10 pm), shape A on three proofs (7:53 pm), the proofs in (9:36 pm)). Browserless: the real store/cardKinds.ts and
// store/boxTombstones.ts bundled with esbuild.
//   D1  a kind is written as a `connection` entry with NO ends, carrying `cardKindDef` and its own updatedAt; no Card changes
//   D2  12 fields a kind: the 13th is refused; a removed field does not count
//   D3  renaming a kind or a field changes one name and no Card
//   D4  removing a field hides it: it is not listed, and its values stay on the Cards
//   D5  a text value is cut at 500 characters; an empty one removes the key; a link is kept as { e, b }
//   D6  NO write to a Card stamps the Card's updatedAt (so a field edit cannot beat words typed later on another device)
//   D7  a value whose definition is missing is still listed, with no name; naming it makes the definition again under the same ids
//   D8  every write that changes nothing returns the same list
//   D9  in a merge of two copies: the newer definition wins; words typed later elsewhere are not beaten by a field edit
//
// Run:  node apps/desktop/scripts/harness/card-fields-data-unit.mjs
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 600)}]` : ''}`); };
const J = (v) => JSON.stringify(v);

if (!fs.existsSync(path.join(SRC, 'store', 'cardKinds.ts'))) {
  console.log('FAIL  src/store/cardKinds.ts does not exist yet\n\nCARD-FIELDS-DATA-UNIT VERIFY: FAIL - 1/1 failed');
  process.exit(1);
}
const res = await build({
  stdin: { contents: "export * from './store/cardKinds';\nexport * from './store/boxTombstones';", resolveDir: SRC, loader: 'ts' },
  bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')],
});
const m = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));

const T1 = '2026-04-01T00:00:00.000Z', T2 = '2026-05-01T00:00:00.000Z', T3 = '2026-06-01T00:00:00.000Z';
const META = { id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T1 };
const card = (id, text, extra = {}) => ({ id, kind: 'text', x: 0.1, y: 0.1, w: 0.3, h: 0.12, z: 1, text, updatedAt: T1, ...extra });
const BASE = [card('a', 'Ser Odren'), card('b', 'Ilse Varro'), META];
const cardsOf = (boxes) => J(boxes.filter((x) => x.kind === 'text'));
const entryOf = (boxes, id) => boxes.find((x) => x.cardKindDef?.id === id);

const made = m.withKind(BASE, { id: 'k1', name: '  Person  ' }, T2);
const e = entryOf(made, 'k1');
ok('D1: a kind is a connection entry with no ends, carrying the definition and its own updatedAt, after the Board\'s own entries; no Card changes',
  !!e && e.kind === 'connection' && e.connA === undefined && e.connB === undefined && e.id === 'kind-k1' && e.updatedAt === T2 && J(e.cardKindDef) === J({ id: 'k1', name: 'Person', fields: [] })
  && made.indexOf(e) > made.findIndex((x) => x.kind === 'board-meta') && cardsOf(made) === cardsOf(BASE) && J(m.kindsOn(made)) === J([{ id: 'k1', name: 'Person', fields: [] }]), J(e));

let full = made;
for (let i = 1; i <= 12; i += 1) full = m.withField(full, 'k1', { id: `f${i}`, name: `Field ${i}`, type: 'text' }, T2);
const thirteenth = m.withField(full, 'k1', { id: 'f13', name: 'One too many', type: 'text' }, T3);
const freed = m.withoutField(full, 'k1', 'f2', T3);
const after = m.withField(freed, 'k1', { id: 'f13', name: 'Room now', type: 'link', to: 'page' }, T3);
ok('D2: 12 fields a kind: the 13th is refused; a removed field does not count', m.fieldsOfKind(full, 'k1').length === 12 && thirteenth === full && m.fieldsOfKind(after, 'k1').length === 12 && m.fieldsOfKind(after, 'k1').at(-1).to === 'page' && m.MAX_FIELDS === 12, J([m.fieldsOfKind(full, 'k1').length, m.fieldsOfKind(after, 'k1').length]));

let two = m.withField(m.withField(made, 'k1', { id: 'role', name: 'Role', type: 'text' }, T2), 'k1', { id: 'home', name: 'Home', type: 'link', to: 'k2' }, T2);
two = m.withCardValue(m.withCardKind(two, 'a', 'k1'), 'a', 'role', 'Guild captain');
const renamed = m.renameKind(m.renameField(two, 'k1', 'role', 'Rank', T3), 'k1', 'People', T3);
ok('D3: renaming a kind or a field changes one name and no Card', cardsOf(renamed) === cardsOf(two) && m.kindsOn(renamed)[0].name === 'People' && m.fieldsOfKind(renamed, 'k1')[0].name === 'Rank' && entryOf(renamed, 'k1').updatedAt === T3, J(m.kindsOn(renamed)));

const hidden = m.withoutField(two, 'k1', 'role', T3);
const a1 = hidden.find((x) => x.id === 'a');
ok('D4: removing a field hides it: not listed, and its values stay on the Cards', J(m.fieldsOfKind(hidden, 'k1').map((f) => f.id)) === J(['home']) && a1.fields.role === 'Guild captain' && !m.rowsOfCard(hidden, a1).some((r) => r.id === 'role') && entryOf(hidden, 'k1').cardKindDef.fields.some((f) => f.id === 'role' && f.hidden), J(m.rowsOfCard(hidden, a1)));

const long = m.withCardValue(two, 'a', 'role', 'x'.repeat(900));
const emptied = m.withCardValue(two, 'a', 'role', '   ');
const linked = m.withCardValue(two, 'a', 'home', { e: 'board-2', b: 'corrow' });
ok('D5: a text value is cut at 500; an empty one removes the key (and the last removes the whole record); a link is kept as { e, b }',
  m.MAX_VALUE === 500 && long.find((x) => x.id === 'a').fields.role.length === 500 && !('fields' in emptied.find((x) => x.id === 'a')) && J(linked.find((x) => x.id === 'a').fields.home) === J({ e: 'board-2', b: 'corrow' }), J(emptied.find((x) => x.id === 'a')));

const writes = [m.withCardKind(two, 'b', 'k1'), m.withCardKind(two, 'a', null), long, emptied, linked];
ok('D6: no write to a Card stamps the Card\'s updatedAt', writes.every((w) => w.filter((x) => x.kind === 'text').every((x) => x.updatedAt === T1)) && !('cardKind' in writes[1].find((x) => x.id === 'a')) && writes[1].find((x) => x.id === 'a').fields.role === 'Guild captain', J(writes[1].find((x) => x.id === 'a')));

const orphan = [card('a', 'Ser Odren', { cardKind: 'gone', fields: { lost: 'Guild captain' } }), META];
const rows = m.rowsOfCard(orphan, orphan[0]);
const again = m.renameField(orphan, 'gone', 'lost', 'Role', T3);
ok('D7: a value whose definition is missing is still listed, with no name; naming it makes the definition again under the same ids',
  J(rows) === J([{ id: 'lost', name: null, type: 'text', to: null, value: 'Guild captain' }]) && m.rowsOfCard(again, again[0])[0].name === 'Role' && entryOf(again, 'gone')?.id === 'kind-gone' && entryOf(again, 'gone').cardKindDef.fields[0].id === 'lost' && cardsOf(again) === cardsOf(orphan), J({ rows, again: entryOf(again, 'gone') }));

ok('D8: a write that changes nothing returns the same list',
  m.withKind(two, { id: 'k1', name: 'Other' }, T3) === two && m.withKind(BASE, { id: 'k9', name: '   ' }, T3) === BASE && m.renameKind(two, 'k1', 'Person', T3) === two && m.renameField(two, 'k1', 'role', 'Role', T3) === two
  && m.renameField(two, 'k1', 'role', '  ', T3) === two && m.withCardKind(two, 'a', 'k1') === two && m.withCardValue(two, 'a', 'role', 'Guild captain') === two && m.withCardValue(two, 'nobody', 'role', 'x') === two && m.withoutField(two, 'k1', 'none', T3) === two && m.moveField(two, 'k1', 'role', 0, T3) === two);

const moved = m.moveField(two, 'k1', 'home', 0, T3);
const older = two, newer = renamed;
const mergedA = m.mergeBoxLists(older, newer), mergedB = m.mergeBoxLists(newer, older);
// device B typed words later and its copy of the Board is the newer one (primary); device A had only filled a field
const A = m.withCardValue(two, 'a', 'role', 'Harbour master');
const B = two.map((x) => (x.id === 'a' ? { ...x, text: 'Ser Odren, the elder' } : x));
const ab = m.mergeBoxLists(B, A).find((x) => x.id === 'a');
ok('D9: in a merge the newer definition wins from either side, and a field edit does not beat words typed later elsewhere; a field can be moved',
  m.kindsOn(mergedA)[0].name === 'People' && m.kindsOn(mergedB)[0].name === 'People' && ab.text === 'Ser Odren, the elder' && J(m.fieldsOfKind(moved, 'k1').map((f) => f.id)) === J(['home', 'role']), J({ a: m.kindsOn(mergedA)[0].name, b: m.kindsOn(mergedB)[0].name, ab: ab.text }));

const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nCARD-FIELDS-DATA-UNIT VERIFY: PASS (${checks.length} checks)` : `\nCARD-FIELDS-DATA-UNIT VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
