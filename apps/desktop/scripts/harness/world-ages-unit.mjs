// HOW OLD SOMEONE WAS (PRESETS-B; the World room brief, tip 5; the Wrizors' picture 03c: "built in, never saved"). Browserless: the real store/worldRoom.ts, bundled.
//   A1  an age is the difference of the two numbers, when both are counted the same way (or one is just a number)
//   A2  never a guess: another calendar, no number, or before they were born gives nothing
//   A3  a Person's row carries their Born, so the Timeline can be read against it
// Run:  node apps/desktop/scripts/harness/world-ages-unit.mjs
import { createRequire } from 'node:module';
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
const WANT = 3;

const res = await build({
  stdin: { contents: "export * from './store/worldRoom';", resolveDir: SRC, loader: 'ts' },
  bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')],
});
const m = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
const age = typeof m.ageAt === 'function' ? m.ageAt : () => 'no ageAt';
const run = (cases) => cases.map(([born, when, want]) => ({ born, when, want, got: age(born, when) })).filter((c) => c.got !== c.want);

const same = run([['Ledger 391', 'Ledger 398', 7], ['391', 'Ledger 398', 7], ['Ledger 391', '398', 7], ['Ledger 391', 'ledger  391', 0], ['1204', '1210', 6], ['3rd of May, 1204', '1210', 6], ['Ledger 391', 'Ledger 412, spring', null]]);
ok('A1: an age is the difference of the two numbers, counted the same way', !same.length, J(same));
const never = run([['Year 391', 'Ledger 398', null], ['', 'Ledger 398', null], ['in spring', 'Ledger 398', null], ['Ledger 398', 'Ledger 391', null], ['Ledger 391', '', null], ['Ledger 391', 'the next winter', null]]);
ok('A2: never a guess - another calendar, no number, or before they were born gives nothing', !never.length, J(never));

const T = '2026-04-01T00:00:00.000Z';
const def = { id: 'kind-person', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T, cardKindDef: { id: 'person', name: 'Person', fields: [{ id: 'born', name: 'Born', type: 'text' }] } };
const P = (id, text, fields) => ({ id, kind: 'text', x: 0.1, y: 0.1, w: 0.2, h: 0.1, z: 1, text, updatedAt: T, cardKind: 'person', ...(fields ? { fields } : {}) });
const board = { id: 'cast', name: 'People', boxes: [def, P('m', 'Maren', { born: 'Ledger 391' }), P('j', 'Jory')] };
const rows = m.peopleRows(board, [board]);
ok('A3: a Person\'s row carries their Born, and none where there is none', J(rows.map((r) => r.born ?? null)) === J(['Ledger 391', null]), J(rows.map((r) => [r.name, r.born ?? null])));

const failed = checks.filter((c) => !c.pass);
const good = !failed.length && checks.length === WANT;
console.log(`\nWORLD-AGES-UNIT VERIFY: ${good ? `PASS (${checks.length} checks)` : `FAIL - ${failed.length}/${checks.length} failed`}`);
process.exit(good ? 0 : 1);
