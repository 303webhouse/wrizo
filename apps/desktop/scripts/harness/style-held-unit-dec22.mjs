// STYLE ON A PAPER AND AN ARTICLE, THE RULE (Fable, Dec 22; pictures 07, 08, 15; round 2 section 6). Browserless: the real reorg/styleHeld.ts over the real reorg/docKinds.ts SETUP.
//   H1  None holds nothing
//   H2  a guide holds Margins, Line Spacing and Page Numbers; at the guide's values nothing is changed
//   H3  a value she changed marks its row and says what the guide wants ("APA Says 2.0")
//   H4  page numbers read as Off, Foot or Head: the guides want Head
//   H5  AP sets no page numbers: that row stays awake under AP
//   H6  "Back to APA" writes only the held rows' values (the 12 pt is a start, not a lock; her header and footer are hers)
//   H7  it reads values only: nothing is saved by asking
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const read = (rel) => fs.readFileSync(new URL(rel, import.meta.url), 'utf8').split('\r\n').join('\n');
const run = (src, mods = {}) => {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const module = { exports: {} };
  new Function('require', 'exports', 'module', out)((p) => { if (p in mods) return mods[p]; throw new Error('unstubbed import ' + p); }, module.exports, module);
  return module.exports;
};
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };
const J = JSON.stringify;

try {
  const stub = new Proxy({}, { get: () => () => undefined });
  const K = run(read('../../src/reorg/docKinds.ts'), { './footnotes': stub, '../store/markRuns': stub, './parts': stub, '../store/persistence': stub, '../types': {} });
  const H = run(read('../../src/reorg/styleHeld.ts'), { './docKinds': K });
  const page = (margins, lineSpacing, on, placement = 'top-right') => ({ margins, lineSpacing, pageNumbers: { on, placement }, headers: { on: true, text: 'Mine' }, footers: { on: false, text: '' } });
  const keys = ['margins', 'lineSpacing', 'pageNumbers'];
  const none = H.styleHeld('none', page('wide', 1.3, false));
  ok('H1 None holds nothing', none.changed === 0 && keys.every((k) => !none.rows[k].held && !none.rows[k].changed), none);
  const apa = H.styleHeld('apa', page('normal', 2, true));
  ok('H2 APA holds the three rows and nothing is changed at its values', keys.every((k) => apa.rows[k].held && !apa.rows[k].changed) && apa.changed === 0, apa);
  const sp = H.styleHeld('apa', page('normal', 1.5, true));
  ok('H3 a changed row is marked and says what the guide wants', sp.changed === 1 && sp.rows.lineSpacing.changed && sp.rows.lineSpacing.says === 2 && !sp.rows.margins.changed, sp);
  const foot = H.styleHeld('mla', page('normal', 2, true, 'bottom-center')), gone = H.styleHeld('chicago', page('wide', 2, false));
  ok('H4 page numbers read Off, Foot or Head; the guides want Head', H.numbersAt({ on: false, placement: 'top-right' }) === 'off' && H.numbersAt({ on: true, placement: 'bottom-right' }) === 'foot' && H.numbersAt({ on: true, placement: 'top-right' }) === 'head'
    && foot.rows.pageNumbers.changed && foot.rows.pageNumbers.says === 'head' && gone.changed === 2 && gone.rows.margins.says === 'normal', { foot, gone });
  const ap = H.styleHeld('ap', page('normal', 1, true, 'bottom-right'));
  ok('H5 AP sets no page numbers: that row stays awake', !ap.rows.pageNumbers.held && !ap.rows.pageNumbers.changed && ap.rows.lineSpacing.held && ap.changed === 0, ap);
  const back = H.backToGuide('apa'), backAp = H.backToGuide('ap'), backNone = H.backToGuide('none');
  ok('H6 Back to the guide writes the held rows alone', J(back) === J({ margins: 'normal', lineSpacing: 2, pageNumbers: { on: true, placement: 'top-right' } }) && J(backAp) === J({ margins: 'normal', lineSpacing: 1 }) && J(backNone) === J({}), { back, backAp, backNone });
  const before = page('normal', 1.5, true); const s = J(before); H.styleHeld('apa', before);
  ok('H7 asking writes nothing', J(before) === s);
} catch (e) {
  count += 1; fails += 1; console.log('HARNESS ERROR: ' + String(e && e.stack || e).slice(0, 700));
}
console.log(fails ? `STYLE-HELD-UNIT-DEC22 VERIFY: FAIL - ${fails}/${count}` : `STYLE-HELD-UNIT-DEC22 VERIFY: PASS (${count} checks)`);
process.exit(fails ? 1 : 0);
