// THE PAGE'S TYPE, ITS ONE WRITER (Fable, Dec 22: a preset gives the Page its type; Page Settings' Type row; "kept where INK says: docSettings.menuType; on a Page with no Doc record, its own pageSettings").
// Browserless: the real reorg/docSettings.ts and store/pageDefaults.ts over a fake store that logs every write.
//   T1  on a made Doc the type and the swapped middle tab are kept on the Doc's record and nowhere else; the same value again writes nothing
//   T2  on a loose Page they are kept in its own pageSettings (its other settings stay, and nothing is taken from her saved Default)
//   T3  null takes the key off: absent, never null; a Doc's record stays {} rather than vanish
//   T4  a type that is not one of the six, or a tab that is not one of the three, is refused and writes nothing
//   T5  "Make Default" never carries a type or a swapped tab into her new Pages
//   T6  the eye's choice is kept the same way: true or gone, nothing else, and never in her Default
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const read = (rel) => fs.readFileSync(new URL(rel, import.meta.url), 'utf8').split('\r\n').join('\n');
const run = (src, mods) => {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const module = { exports: {} };
  new Function('require', 'exports', 'module', 'window', out)((p) => { if (p in mods) return mods[p]; throw new Error('unstubbed import ' + p); }, module.exports, module, undefined);
  return module.exports;
};
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };
const clone = (v) => (v === undefined ? v : JSON.parse(JSON.stringify(v)));
const FALLBACK = { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' } };

try {
  const S = { projects: [{ id: 'doc1', title: 'The Doc', docSettings: undefined }, { id: 'top-set-1', title: 'Top' }], rows: [{ id: 'p1', projectId: 'doc1' }, { id: 'loose', projectId: 'top-set-1', pageSettings: { margins: 'wide' } }], log: [] };
  const store = {
    getJournalEntry: (id) => clone(S.rows.find((x) => x.id === id) ?? null),
    getProject: (id) => clone(S.projects.find((x) => x.id === id) ?? null),
    isAutoSet: (p) => !!p && p.id.startsWith('top-set-'),
    saveProject: (p) => { S.projects[S.projects.findIndex((x) => x.id === p.id)] = clone(p); S.log.push(`project:${p.id}`); },
    saveJournalEntry: (e) => { S.rows[S.rows.findIndex((x) => x.id === e.id)] = clone(e); S.log.push(`entry:${e.id}`); },
    getUserPageDefaults: () => ({ ...FALLBACK, margins: 'narrow' }),
  };
  // SUPERSEDED (POLISH, Dec 23): docSettings.ts reads the type's rule from ./pageTypes (INK, tab words), used by menuTypeOf alone; this loader stands in for it. As it stood, verbatim:
  // const D = run(read('../../src/reorg/docSettings.ts'), { '../types': { PAGE_SETTINGS_FALLBACK: FALLBACK }, '../store/persistence': store, '../store/pageDefaults': store, './flag': { REORG: false } });
  const D = run(read('../../src/reorg/docSettings.ts'), { './pageTypes': { typeOf: () => null }, '../types': { PAGE_SETTINGS_FALLBACK: FALLBACK }, '../store/persistence': store, '../store/pageDefaults': store, './flag': { REORG: false } });
  const doc = () => S.projects[0].docSettings, loose = () => S.rows[1].pageSettings;
  const w1 = D.setDocSetting('p1', { menuType: 'paper' }), w2 = D.setDocSetting('p1', { middleTab: 'figures' });
  S.log.length = 0; const again = D.setDocSetting('p1', { menuType: 'paper' });
  ok('T1 a made Doc keeps the type and the tab on its record; the same again writes nothing', w1 === true && w2 === true && JSON.stringify(doc()) === '{"menuType":"paper","middleTab":"figures"}' && again === false && S.log.length === 0, { doc: doc(), again, log: S.log });
  S.log.length = 0; const l1 = D.setDocSetting('loose', { menuType: 'article' });
  ok('T2 a loose Page keeps it in its own settings, the rest staying hers, nothing taken from her Default', l1 === true && loose().menuType === 'article' && loose().margins === 'wide' && loose().lineSpacing === 1.6 && JSON.stringify(S.log) === '["entry:loose"]', { loose: loose(), log: S.log });
  D.setDocSetting('p1', { middleTab: null }); D.setDocSetting('p1', { menuType: null }); D.setDocSetting('loose', { menuType: null });
  ok('T3 null takes the key off: absent, never null; the Doc stays {}', JSON.stringify(doc()) === '{}' && !('menuType' in loose()) && !JSON.stringify(loose()).includes('null'), { doc: doc(), loose: loose() });
  S.log.length = 0;
  const bad = [D.setDocSetting('p1', { menuType: 'script' }), D.setDocSetting('p1', { menuType: 'sonnet' }), D.setDocSetting('loose', { menuType: '' }), D.setDocSetting('p1', { middleTab: 'sources' })];
  ok('T4 a value outside the lists is refused and writes nothing', bad.every((b) => b === false) && S.log.length === 0, { bad, log: S.log });
  const P = read('../../src/store/pageDefaults.ts');
  const dress = run(`const withoutMarks = (x) => x; const withoutTrack = (x) => x;\n${P.match(/function dressOnly[\s\S]*?\n}\n/)[0]}\nexport const f = dressOnly;`, {}).f({ ...FALLBACK, menuType: 'paper', middleTab: 'figures', margins: 'narrow' });
  ok('T5 Make Default carries neither a type nor a tab', !('menuType' in dress) && !('middleTab' in dress) && dress.margins === 'narrow', dress);
  const s1 = D.setDocSetting('p1', { menuShown: true }), s2 = D.setDocSetting('loose', { menuShown: true });
  const kept = doc().menuShown === true && loose().menuShown === true;
  D.setDocSetting('p1', { menuShown: null }); D.setDocSetting('loose', { menuShown: null });
  const eyed = run(`const withoutMarks = (x) => x; const withoutTrack = (x) => x;\n${P.match(/function dressOnly[\s\S]*?\n}\n/)[0]}\nexport const f = dressOnly;`, {}).f({ ...FALLBACK, menuShown: true });
  ok('T6 the eye is kept true or gone, beside the type, and never in her Default', s1 === true && s2 === true && kept && !('menuShown' in doc()) && !('menuShown' in loose()) && D.setDocSetting('p1', { menuShown: false }) === false && !('menuShown' in eyed), { s1, s2, kept, doc: doc(), loose: loose(), eyed });
} catch (e) {
  count += 1; fails += 1; console.log('HARNESS ERROR: ' + String(e && e.stack || e).slice(0, 800));
}
console.log(fails ? `PAGE-TYPE-WRITE-UNIT-DEC22 VERIFY: FAIL - ${fails}/${count}` : `PAGE-TYPE-WRITE-UNIT-DEC22 VERIFY: PASS (${count} checks)`);
process.exit(fails ? 1 : 0);
