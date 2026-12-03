// THE INK STUDIO 1b.2, the steps themselves (src/store/inkHistory.ts), without a browser.
// Run: node scripts/harness/visual-1b-undo-unit.mjs   (from apps/desktop)
import fs from 'node:fs';
import { transformWithEsbuild } from 'vite';

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail)}]` : ''}`); };

const src = fs.readFileSync(new URL('../../src/store/inkHistory.ts', import.meta.url), 'utf8');
const { code } = await transformWithEsbuild(src, 'inkHistory.ts', { format: 'esm', target: 'es2020' });
const H = await import(`data:text/javascript,${encodeURIComponent(code)}`);

const st = (n) => ({ points: [{ x: n / 1000, y: 0.5 }, { x: n / 1000 + 0.1, y: 0.5 }] });
const add = (h, list, n) => { const next = [...list, st(n)]; H.inkStep(h, list, next); return next; };

let h = H.inkHistoryFor('a', []);
let now = [];
for (let i = 1; i <= 3; i++) now = add(h, now, i);
const one = H.inkTurn(h, now, 'undo'), two = H.inkTurn(h, one, 'undo'), again = H.inkTurn(h, two, 'redo');
ok('H1 many steps: Undo twice, Redo once, each the array as it stood', one.length === 2 && two.length === 1 && again === one && h.undo.length === 2 && h.redo.length === 1, { undo: h.undo.length, redo: h.redo.length });
const drawn = add(h, again, 9);
ok('H2 a new act empties Redo', h.redo.length === 0 && drawn.length === 3 && H.inkTurn(h, drawn, 'redo') === null);
ok('H3 the sitting: the same drawing asks again and gets its steps; another drawing has its own', H.inkHistoryFor('a', drawn.map((s) => ({ ...s }))).undo.length === 3 && H.inkHistoryFor('b', []).undo.length === 0);
ok('H4 ink changed by another road empties the steps: an old step never writes over newer ink', H.inkHistoryFor('a', [...drawn, st(50)]).undo.length === 0);
const c = H.inkHistoryFor('c', []);
let many = [];
for (let i = 0; i < H.INK_STEPS_MAX + 40; i++) many = add(c, many, i);
ok('H5 no more than 200 steps are held', H.INK_STEPS_MAX === 200 && c.undo.length === 200, { held: c.undo.length });
const code1 = src.replace(/\/\/.*$/gm, '');
ok('H6 nothing saved: the steps touch no storage and send nothing', !/localStorage|sessionStorage|indexedDB|fetch\(|saveJournalEntry|setPref/.test(code1));

const failed = checks.filter((x) => !x.pass).length;
console.log(`\nVISUAL-1B-UNDO-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);
