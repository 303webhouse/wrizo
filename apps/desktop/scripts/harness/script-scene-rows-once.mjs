// SCRIPT batch 3, item 14: A SECTION'S SCENES ARE READ ONCE PER SAVE. The Sections list is read again while she types; regrouping every script's lines each time would be work on her keys.
// The real store/scriptScenes.ts and scriptDoc.ts are transpiled and run over one stored row.
//   ONCE   asked again with the stored row unchanged, the same list comes back (nothing is regrouped)
//   NEW    after a save, the list is read again
//   RIGHT  (control) the titles are the sluglines, in capitals
// Run: node scripts/harness/script-scene-rows-once.mjs   (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const read = (rel) => fs.readFileSync(new URL(rel, import.meta.url), 'utf8').split('\r\n').join('\n');
const run = (src, mods) => {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const module = { exports: {} };
  new Function('require', 'exports', 'module', out)((p) => { if (mods && p in mods) return mods[p]; throw new Error('unstubbed import ' + p); }, module.exports, module);
  return module.exports;
};
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });

const scene = (id, head) => ({ id, heading: { id, t: 'scene', text: head }, body: [{ id: id + 'a', t: 'action', text: 'A line.' }] });
let row = { id: 'one', pageType: 'script', updatedAt: 'a', script: { v: 1, scenes: [scene('k', 'int. kitchen - day'), scene('y', 'ext. yard - day')] } };
const S = run(read('../../src/store/scriptScenes.ts'), {
  './scriptDoc': run(read('../../src/store/scriptDoc.ts')),
  './persistence': { getJournalEntry: () => ({ ...row }), saveScriptDoc: () => {}, flushNow: () => {} },
  './persistence/entries': { storedRowToken: () => ({ row, at: row.updatedAt }) },
  '../reorg/search/openScript': { flushOpenScript: () => {}, adoptOpenScript: () => {} },
});
const ask = () => (S.sectionScenes ? S.sectionScenes('one') : S.sceneRows(row.script));

const first = ask(), again = ask();
ok('ONCE: asked again with the stored row unchanged, the same list comes back', first === again, { same: first === again });
ok('RIGHT (control): the titles are the sluglines, in capitals', JSON.stringify(first.map((r) => r.title)) === JSON.stringify(['INT. KITCHEN - DAY', 'EXT. YARD - DAY']), { titles: first.map((r) => r.title) });
row = { ...row, updatedAt: 'b', script: { v: 1, scenes: [scene('h', 'int. hall - night')] } };
const after = ask();
ok('NEW: after a save, the list is read again', after !== first && JSON.stringify(after.map((r) => r.title)) === JSON.stringify(['INT. HALL - NIGHT']), { titles: after.map((r) => r.title) });

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}  [${JSON.stringify(c.detail)}]`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nSCRIPT-SCENE-ROWS-ONCE VERIFY: PASS (${checks.length} checks)` : `\nSCRIPT-SCENE-ROWS-ONCE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
