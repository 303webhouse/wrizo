// A NAME THAT BEGINS ANOTHER MUST NOT HIDE IT (TRUST; Fable, Dec 24, 11:06 am: "Tam" hiding "Tamsin" is a live fault). Where Did I Say That? looks for her Cards' first words with one alternation when
// there are few of them, and the first that fits answers: with "Tam" ahead of "Tamsin" on her Boards, "Tamsin" was never looked for. The real modules. No browser.
// Run (from apps/desktop): node scripts/harness/longer-name-dec24-unit.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'src');
const J = (v) => JSON.stringify(v);
const EXPECTED = 3;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 500))); };
const cache = new Map();
function load(file) {
  if (cache.has(file)) return cache.get(file).exports;
  const out = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.React } }).outputText;
  const m = { exports: {} }; cache.set(file, m);
  new Function('require', 'module', 'exports', out)((p) => {
    if (!p.startsWith('.')) return require(p);
    const at = path.resolve(path.dirname(file), p);
    const real = [`${at}.ts`, `${at}.tsx`, path.join(at, 'index.ts')].find((f) => fs.existsSync(f));
    return load(real);
  }, m, m.exports);
  return m.exports;
}
try {
  const M = load(path.join(SRC, 'store', 'mentions.ts'));
  const board = (names) => ({ id: 't', name: 'People', boxes: names.map((name, i) => ({ id: 'c' + i, kind: 'text', x: 0, y: 0, w: 9, h: 9, z: i + 1, cardKind: 'person', text: name })) });
  const count = (names, text) => M.mentionRows([board(names)], [{ id: 'one', sections: [{ id: 'one', text }] }], 'one').map((r) => [r.name, r.lines]).sort();
  const short = count(['Tam', 'Tamsin'], 'Tamsin came. Then Tam left.');
  ok('N1 the shorter first: Tamsin is counted beside Tam', J(short) === J([['Tam', 1], ['Tamsin', 1]]), short);
  const long = count(['Tamsin', 'Tam'], 'Tamsin came. Then Tam left.');
  ok('N2 (the control) the longer first counts them both, as before', J(long) === J([['Tam', 1], ['Tamsin', 1]]), long);
  const three = count(['Al', 'Ald', 'Alder'], 'Alder spoke to Ald, and Al waited.');
  ok('N3 three that begin alike are each counted', J(three) === J([['Al', 1], ['Ald', 1], ['Alder', 1]]), three);
} catch (e) { ok('N0 the modules load', false, String(e.stack || e.message).slice(0, 400)); }
const n = checks.filter(Boolean).length;
console.log(n === checks.length && checks.length === EXPECTED ? `LONGER-NAME VERIFY: PASS - ${n}/${EXPECTED}` : `LONGER-NAME VERIFY: FAIL - ${checks.length - n}/${checks.length} failed (of ${EXPECTED})`);
process.exit(n === checks.length && checks.length === EXPECTED ? 0 : 1);
