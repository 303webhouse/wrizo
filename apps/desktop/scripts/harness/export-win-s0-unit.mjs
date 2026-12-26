// SCRIPT, THE EXPORT WINDOW'S S0 (Fable, Dec 22, 7:05 am: "S0 first: yes"; the plan of 6:40 am): what stands before any screen. The real reorg/exportMemory.ts and docSettings.ts over an in-memory store,
// and the real store/prosePdf.ts with its Courier Prime files; the PDF is read back by this file's own reader.
//   E1  a made Doc keeps her last way out and a typed name in its settings, beside the Plan tick and the Sources; a loose Page keeps them on itself; nothing is kept until she chooses; a value that is
//       not a way out is refused and a stored stray reads as not set; other keys are carried; the same value again writes nothing
//   E2  the file name: kept as typed (spaces tidied), never renames the Page, the Page's own name is not kept, a character a file cannot hold is left out of the file's name only
//   E3  the PDF gives back the pages it was written from: as many as the file holds, and the first one's words where the file puts them
//   E4  "Set as my default" never carries the memory to other Pages
//   E5  (Fable, Dec 22, 2:04 pm) an old Page with no settings of its own shows the plain ones; exporting it writes the memory and leaves it showing them, whatever her Default is
//   E6  (Nick, Dec 26, 2:41 am: "keep the pages export settings saved") her picks and the author she typed stay with the document, every one of them, on a made Doc and on a loose Page; the same again writes nothing; put back, the key is gone and the rest stays
//   E7  read key by key: a value that is not one of ours is not there, the good ones beside it are; an empty author is hers (she wants none); nothing of what goes out, a submission or a cover is kept
//   E8  a loose Page that becomes a document of two Sections takes what was remembered along
// Run: node scripts/harness/export-win-s0-unit.mjs   (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const read = (rel) => lf(fs.readFileSync(new URL(rel, import.meta.url), 'utf8'));
const run = (src, mods, extra) => {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const module = { exports: {} };
  new Function('require', 'exports', 'module', 'window', out)((p) => { if (mods && p in mods) return mods[p]; if (extra) return extra(p); throw new Error('unstubbed import ' + p); }, module.exports, module, undefined);
  return module.exports;
};
const checks = [];
const NAMES = ['E1', 'E2', 'E3', 'E4', 'E5', 'E6', 'E7', 'E8'];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (v) => JSON.stringify(v);
const clone = (v) => (v === undefined ? v : JSON.parse(J(v)));
const done = () => {
  for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${J(c.detail).slice(0, 900)}]`}`);
  const passed = checks.filter((c) => c.pass).length;
  const all = checks.length === NAMES.length;
  console.log(passed === checks.length && all ? `\nEXPORT-WIN-S0-UNIT VERIFY: PASS (${checks.length} checks)` : `\nEXPORT-WIN-S0-UNIT VERIFY: FAIL - ${NAMES.length - passed}/${NAMES.length} failed`);
  process.exit(passed === checks.length && all ? 0 : 1);
};

const FALLBACK = { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' } };
let X, D, PD, P, fonts, S;
// each check's module loads on its own, so a red run says for each what IT lacks (a missing memory module once stopped the PDF and defaults checks too)
const lacking = {};
const load = async (name, fn) => { try { await fn(); } catch (e) { lacking[name] = String((e && e.message) || e).slice(0, 200); } };
{
  S = { rows: [], projects: [], writes: [] };
  const store = {
    getJournalEntry: (id) => clone(S.rows.find((r) => r.id === id) ?? null),
    saveJournalEntry: (e) => { S.writes.push(['entry', e.id]); const i = S.rows.findIndex((r) => r.id === e.id); S.rows[i] = clone(e); },
    peekJournalEntry: (id) => S.rows.find((r) => r.id === id) ?? null, peekJournalEntries: () => S.rows, peekProject: (id) => S.projects.find((p) => p.id === id) ?? null,   // looks (K13): the stored row itself
    getProject: (id) => clone(S.projects.find((p) => p.id === id) ?? null),
    saveProject: (p) => { S.writes.push(['project', p.id]); const i = S.projects.findIndex((r) => r.id === p.id); S.projects[i] = clone(p); },
    isAutoSet: (p) => !!p && p.id.startsWith('auto-set-'),
  };
  const anything = () => ({});
  //> await load('defaults', () => { const whole = run(read('../../src/store/wholePageSettings.ts'), { '../types': { PAGE_SETTINGS_FALLBACK: FALLBACK } }); PD = run(read('../../src/store/pageDefaults.ts'), { './persistence': store, './wholePageSettings': whole, './carryMarks': { withoutMarks: (x) => x } }, anything); });
  // PARKED (EXPORT, Dec 24: `pageDefaults` now takes the kept copy out too, from './track' (TRUST's Track Changes); the successor hands that in beside the marks' one):
  await load('defaults', () => { const whole = run(read('../../src/store/wholePageSettings.ts'), { '../types': { PAGE_SETTINGS_FALLBACK: FALLBACK } }); PD = run(read('../../src/store/pageDefaults.ts'), { './persistence': store, './wholePageSettings': whole, './carryMarks': { withoutMarks: (x) => x }, './track': { withoutTrack: (x) => x } }, anything); });
  await load('memory', () => {
    const names = run(read('../../src/store/pageExport.ts'), {}, anything);
    // SUPERSEDED (POLISH, Dec 23): docSettings.ts reads the type's rule from ./pageTypes (INK, tab words), used by menuTypeOf alone; this loader stands in for it. As it stood, verbatim:
    // const mods = { '../types': { PAGE_SETTINGS_FALLBACK: FALLBACK }, '../store/persistence': store, '../store/pageDefaults': { getUserPageDefaults: () => S.userDefault ?? null }, '../store/wholePageSettings': run(read('../../src/store/wholePageSettings.ts'), { '../types': { PAGE_SETTINGS_FALLBACK: FALLBACK } }), './flag': { REORG: false }, '../store/pageExport': names };
    const mods = { './pageTypes': { typeOf: () => null }, '../types': { PAGE_SETTINGS_FALLBACK: FALLBACK }, '../store/persistence': store, '../store/pageDefaults': { getUserPageDefaults: () => S.userDefault ?? null }, '../store/wholePageSettings': run(read('../../src/store/wholePageSettings.ts'), { '../types': { PAGE_SETTINGS_FALLBACK: FALLBACK } }), './flag': { REORG: false }, '../store/pageExport': names };
    D = run(read('../../src/reorg/docSettings.ts'), mods);
    X = run(read('../../src/reorg/exportMemory.ts'), { ...mods, './docSettings': D });
  });
  await load('pdf', async () => {
  const W = run(read('../../src/store/pdfWriter.ts'), {});
  const marks = run(read('../../src/store/markRuns.ts'), {});
  const T = run(read('../../src/reorg/publishingText.ts'), {});
  const doc = run(read('../../src/store/proseDoc.ts'), { './inkMarks': run(read('../../src/store/inkMarks.ts'), {}), './markRuns': marks, '../reorg/publishingText': T, './fontRoster': { faceForSlug: (s) => ({ name: s }) } });
  P = run(read('../../src/store/prosePdf.ts'), { './inkMarks': run(read('../../src/store/inkMarks.ts'), {}), './proseDoc': doc, './pdfWriter': W });
  const face = async (name) => W.readWoff(new Uint8Array(fs.readFileSync(new URL(`../../node_modules/@fontsource/courier-prime/files/courier-prime-${name}.woff`, import.meta.url))));
  fonts = [];
  for (const style of ['400-normal', '700-normal', '400-italic', '700-italic']) for (const set of ['latin', 'latin-ext']) fonts.push(await face(`${set}-${style}`));
  });
}
// a check whose module did not load is red with the reason; any other error in it is red too
const check = (name, needs, fn) => { if (lacking[needs]) return ok(name, false, 'a module did not load: ' + lacking[needs]); try { fn(); } catch (e) { ok(name, false, String((e && e.message) || e).slice(0, 200)); } };

const seed = () => {
  S.writes.length = 0;
  S.projects = [{ id: 'doc', title: 'The Long Day', docSettings: { export: { includePlan: true, attach: ['a|'] }, styleGuide: 'mla' } }, { id: 'auto-set-1', title: 'loose' }];
  S.rows = [{ id: 'one', projectId: 'doc', text: 'x' }, { id: 'two', projectId: 'doc', text: 'y' }, { id: 'loose', projectId: 'auto-set-1', text: 'z', pageSettings: { ...FALLBACK, margins: 'wide', styleGuide: 'apa' } }, { id: 'bare', text: 'q' }];
};
const exportOf = (id) => S.projects.find((p) => p.id === id).docSettings.export;
const rowOf = (id) => S.rows.find((r) => r.id === id);

check('E1', 'memory', () => {
  seed();
  const empty = [X.exportMemoryOf('one'), X.exportMemoryOf('loose'), X.exportMemoryOf('bare'), X.exportMemoryOf('gone')];
  const made = X.rememberExport('one', { last: 'pdf' });
  const fromTwo = X.exportMemoryOf('two');
  const kept = clone(exportOf('doc'));
  const writesAfter = S.writes.length;
  const again = X.rememberExport('two', { last: 'pdf' });
  const bad = [X.rememberExport('one', { last: 'rtf' }), X.rememberExport('gone', { last: 'md' }), D.setDocSetting('one', { export: { last: '' } }), D.setDocSetting('one', { export: { name: 7 } })];
  const loose = X.rememberExport('loose', { last: 'docx' });
  const bare = X.rememberExport('bare', { last: 'fdx' });
  const ps = rowOf('loose').pageSettings;
  S.projects[0].docSettings.export.last = 'rtf';
  const stray = X.exportMemoryOf('one');
  ok('E1', empty.every((m) => J(m) === '{}') && made && J(fromTwo) === J({ last: 'pdf' }) && J(kept) === J({ includePlan: true, attach: ['a|'], last: 'pdf' }) && !again && S.writes.filter((w) => w[1] === 'doc').length === 1 && writesAfter === 1
    && bad.every((b) => b === false) && loose && bare && J(ps.export) === J({ last: 'docx' }) && ps.margins === 'wide' && ps.styleGuide === 'apa' && J(X.exportMemoryOf('loose')) === J({ last: 'docx' }) && J(X.exportMemoryOf('bare')) === J({ last: 'fdx' }) && J(stray) === '{}',
    { empty, made, fromTwo, kept, again, bad, loose, ps, stray, writes: S.writes });
});
check('E2', 'memory', () => {
  seed();
  const title = S.projects[0].title;
  const set = X.rememberExport('one', { name: '  My   draft: two? ' }, title);
  const m = X.exportMemoryOf('one');
  const file = X.fileNameBase(m.name, title, '2026-01-01');
  const same = X.rememberExport('one', { name: title }, title);
  const afterSame = X.exportMemoryOf('one');
  X.rememberExport('one', { name: 'Kept' }, title);
  const cleared = X.rememberExport('one', { name: null }, title);
  const long = X.rememberExport('loose', { name: 'n'.repeat(400) });
  const looseName = X.exportMemoryOf('loose').name;
  X.rememberExport('loose', { name: '' });
  ok('E2', set && m.name === 'My draft: two?' && file === 'My draft two' && X.fileNameBase(undefined, 'A/B', 'd') === 'A B' && X.fileNameBase(undefined, '', '2026-01-01') === '2026-01-01' && S.projects[0].title === title
    && same && afterSame.name === undefined && cleared && X.exportMemoryOf('one').name === undefined && long && looseName.length === X.NAME_MAX && J(rowOf('loose').pageSettings.export) === '{}',
    { m, file, afterSame, looseName: looseName && looseName.length, loose: rowOf('loose').pageSettings });
});
check('E3', 'pdf', () => {
  const words = Array.from({ length: 90 }, (_, i) => `Paragraph ${i + 1} has a few words of its own in it.`).join('\n\n');
  const parts = [{ id: 'a', name: '', level: 0, md: words, txt: words, html: '' }];
  const out = P.prosePdf('A Title', parts, null, fonts);
  const s = Buffer.from(out.bytes || []).toString('latin1');
  const count = +((/\/Type \/Pages[^>]*\/Count (\d+)/.exec(s) || /\/Count (\d+)/.exec(s) || [])[1] || 0);
  const tds = (s.match(/\d+ 0 obj\n<<[^>]*>>\nstream\n[\s\S]*?endstream/g) || []).find((o) => /BT \/F\d/.test(o)) || '';
  const first = [...tds.matchAll(/BT \/F\d [\d.]+ Tf (-?[\d.]+) (-?[\d.]+) Td/g)].map((m) => [+m[1], +m[2]]);
  const given = (out.pages?.[0]?.runs || []).map((r) => [r.x, r.y]);
  const near = first.length === given.length && first.every((p, i) => Math.abs(p[0] - given[i][0]) < 0.01 && Math.abs(p[1] - given[i][1]) < 0.01);
  ok('E3', !!out.bytes && Array.isArray(out.pages) && count >= 2 && out.pages.length === count && given.length > 3 && near && out.pages[0].runs.some((r) => r.text.includes('Paragraph 1 ')), { count, pages: out.pages?.length, first: first.slice(0, 3), given: given.slice(0, 3) });
});
check('E4', 'defaults', () => {
  PD.setUserPageDefaults({ ...FALLBACK, export: { last: 'pdf', name: 'Mine' }, margins: 'narrow' });
  const d = PD.getUserPageDefaults();
  ok('E4', !!d && d.margins === 'narrow' && !('export' in d), d);
});
check('E5', 'memory', () => {
  seed();
  S.userDefault = { ...FALLBACK, margins: 'wide', lineSpacing: 2 };
  const wrote = X.rememberExport('bare', { last: 'docx' });
  const ps = rowOf('bare').pageSettings;
  S.userDefault = null;
  ok('E5', wrote && ps.margins === 'normal' && ps.lineSpacing === 1.6 && J(ps.export) === J({ last: 'docx' }), ps);
});
const ALL = { face: 'Lora', points: 11, align: 'justify', paras: 'indent', names: 'center', nameSize: 18, caps: true, third: true, fresh: false, breaks: 'hash',
  setup: { margins: 'wide', lineSpacing: 1.4, pageNumbers: { on: true, placement: 'top-right' }, headers: { on: true, text: 'Keepers' }, footers: { on: false, text: '' }, stock: '55x85' } };
check('E6', 'memory', () => {
  seed();
  const one = X.rememberExport('one', { picks: ALL, author: 'M. Oake' }), kept = clone(exportOf('doc')), two = X.exportMemoryOf('two'), n = S.writes.length;
  const again = X.rememberExport('two', { picks: clone(ALL), author: 'M. Oake' }), quiet = S.writes.length === n;
  const off = X.rememberExport('one', { picks: {} }), after = clone(exportOf('doc')), none = X.rememberExport('one', { picks: null });
  const loose = X.rememberExport('loose', { picks: ALL }), ps = clone(rowOf('loose').pageSettings), back = X.rememberExport('loose', { picks: null });
  ok('E6', one && J(kept.picks) === J(ALL) && kept.author === 'M. Oake' && kept.includePlan === true && J(two) === J({ picks: ALL, author: 'M. Oake' }) && !again && quiet && off && !('picks' in after) && after.author === 'M. Oake' && !none
    && loose && J(ps.export.picks) === J(ALL) && ps.margins === 'wide' && ps.lineSpacing === 1.6 && back && !('picks' in rowOf('loose').pageSettings.export), { kept, two, again, after, none, ps });
});
check('E7', 'memory', () => {
  seed();
  const odd = { face: 7, points: 400, align: 'middle', paras: 'indent', names: null, nameSize: '12', caps: 1, third: true, fresh: 'yes', breaks: 'star', off: ['two'], cover: 'x', setup: { margins: 'huge', lineSpacing: 1.8, pageNumbers: { on: true }, headers: 'x', stock: 'a3' } };
  S.projects[0].docSettings.export.picks = odd; S.projects[0].docSettings.export.author = '';
  const m = X.exportMemoryOf('one');
  S.projects[0].docSettings.export.picks = 'nothing'; const stray = X.exportMemoryOf('one');
  const bad = [D.setDocSetting('one', { export: { picks: 'x' } }), D.setDocSetting('one', { export: { picks: [] } }), D.setDocSetting('one', { export: { author: 3 } })];
  X.rememberExport('two', { picks: odd, author: 'n'.repeat(400) }); const w = exportOf('doc');
  ok('E7', J(m) === J({ picks: { paras: 'indent', third: true, setup: { lineSpacing: 1.8 } }, author: '' }) && J(stray) === J({ author: '' }) && bad.every((b) => b === false) && J(w.picks) === J({ paras: 'indent', third: true, setup: { lineSpacing: 1.8 } }) && w.author.length === X.NAME_MAX, { m, stray, bad, w });
});
check('E8', 'memory', () => {
  seed();
  X.rememberExport('loose', { last: 'epub', name: 'Kept', comments: true, picks: { paras: 'indent' }, author: 'M. Oake' });
  S.projects.push({ id: 'grown', title: 'z' }); rowOf('loose').projectId = 'grown';
  const lost = X.exportMemoryOf('loose'); D.carryExport('loose'); const m = X.exportMemoryOf('loose');
  D.carryExport('bare');
  ok('E8', J(lost) === '{}' && J(m) === J({ last: 'epub', name: 'Kept', comments: true, picks: { paras: 'indent' }, author: 'M. Oake' }) && !S.projects.find((p) => p.id === 'auto-set-1').docSettings, { lost, m });
});
done();
