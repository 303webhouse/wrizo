// "BOTH RIGHT", KEPT (TRUST; Fable, Dec 23, continuity-build-brief-dec23.md): the pairs she cleared, with her Doc (a Page that stands alone keeps its own), enough of each to know it again and when she pressed,
// and nothing else; two devices joined pair by pair, the newer press winning. Pure halves with stand-ins; no browser. Run (from apps/desktop): node scripts/harness/continuity-kept-unit-dec23.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const J = (v) => JSON.stringify(v);
const EXPECTED = 7;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 500))); };
const verdict = () => { const n = checks.filter(Boolean).length; console.log(n === checks.length && checks.length === EXPECTED ? `CONTINUITY-KEPT VERIFY: PASS - ${n}/${EXPECTED}` : `CONTINUITY-KEPT VERIFY: FAIL - ${checks.length - n}/${checks.length} failed (of ${EXPECTED})`); process.exit(n === checks.length && checks.length === EXPECTED ? 0 : 1); };
const rd = (p) => fs.readFileSync(new URL('../../' + p, import.meta.url), 'utf8').split('\r\n').join('\n');
function load(path, stubs = {}) {
  const out = ts.transpileModule(rd(path), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => stubs[p] ?? new Proxy({}, { get: () => () => undefined }), m, m.exports);
  return m.exports;
}
let carry, kept, read;
try {
  read = load('src/store/continuityRead.ts');
  carry = load('src/store/carryKept.ts');
} catch (e) { ok('K0 the two files exist', false, String(e.message).slice(0, 200)); verdict(); }

const projects = new Map([['doc', { id: 'doc', docSettings: { styleGuide: 'apa' }, updatedAt: '2026-01-01' }]]);
const pages = new Map([['in', { id: 'in', projectId: 'doc', text: 'x' }], ['alone', { id: 'alone', text: 'y', pageSettings: { name: 'A' } }]]);
const store = {
  getJournalEntry: (id) => pages.get(id), getProject: (id) => projects.get(id), isAutoSet: () => false, flushNow: () => {},
  saveProject: (p) => projects.set(p.id, p), saveJournalEntry: (e) => pages.set(e.id, e),
};
try { kept = load('src/store/continuityKept.ts', { './persistence': store, './continuityRead': read }); } catch (e) { ok('K0 the store half exists', false, String(e.message).slice(0, 200)); verdict(); }

const PAIR = { kind: 'kin', places: [{ in: 'page', section: 'in', at: 3, end: 30, line: 'Her younger brother Jory.' }, { in: 'card', board: 'b1', card: 'c1', at: 0, end: 9, line: 'Born: Ledger 389' }] };
kept.pressBothRight('in', PAIR, '2026-12-23T10:00:00.000Z');
const one = projects.get('doc').docSettings;
ok('K1 Both Right is kept with the Doc: her two lines\' places and letters, the kind, when, and nothing else; the Doc\'s other settings stay', one.styleGuide === 'apa' && one.continuityKept.length === 1
  && J(one.continuityKept[0]) === J({ key: read.pairKey(PAIR), kind: 'kin', lines: [{ in: 'page', section: 'in', line: 'Her younger brother Jory.' }, { in: 'card', board: 'b1', card: 'c1', line: 'Born: Ledger 389' }], at: '2026-12-23T10:00:00.000Z', cleared: true }), one);
kept.pressBringBack('in', read.pairKey(PAIR), '2026-12-23T11:00:00.000Z');
const back = projects.get('doc').docSettings.continuityKept;
ok('K2 her way back is remembered too, with its own time, so the other device learns it', back.length === 1 && back[0].cleared === false && back[0].at === '2026-12-23T11:00:00.000Z' && kept.keptOf('in').length === 1, back);
kept.pressBothRight('alone', PAIR, '2026-12-23T10:00:00.000Z');
const alone = pages.get('alone').pageSettings;
ok('K3 a Page that stands alone keeps its own, beside its other settings', alone.name === 'A' && alone.continuityKept.length === 1 && alone.continuityKept[0].cleared === true && !projects.get('doc').docSettings.continuityKept.some((k) => k.at === '2026-12-23T10:00:00.000Z'), alone);
const r = (key, at, cleared) => ({ key, kind: 'kin', lines: [], at, cleared });
const A = [r('k1', '2026-01-02', true), r('k2', '2026-01-05', false), r('k3', '2026-01-03', true)], B = [r('k1', '2026-01-04', false), r('k2', '2026-01-05', true), r('k4', '2026-01-01', true)];
ok('K4 two devices are joined pair by pair exactly as MOBILE-B\'s rule joins them, either way round', J(carry.joinPairs(A, B)) === J(read.joinKept(A, B)) && J(carry.joinPairs(B, A)) === J(read.joinKept(B, A)) && J(carry.joinPairs(A, B)) === J(carry.joinPairs(B, A)), [carry.joinPairs(A, B), read.joinKept(A, B)]);
const win = { docSettings: { styleGuide: 'mla', continuityKept: A } }, same = { docSettings: { continuityKept: A } };
const took = carry.carryProjectKept(win, { docSettings: { continuityKept: B } }), nothing = carry.carryProjectKept(same, { docSettings: {} }), page = carry.carryPageKept({ pageSettings: { name: 'P' } }, { pageSettings: { continuityKept: B } });
ok('K5 the copy that wins takes the other\'s pairs, keeping its own settings; with nothing new it is untouched', took === true && win.docSettings.styleGuide === 'mla' && win.docSettings.continuityKept.length === 4 && nothing === false && J(page) === J({ name: 'P', continuityKept: carry.joinPairs([], B) }), [win.docSettings, page]);
const sync = rd('src/store/persistence/syncApply.ts'), chain = rd('src/store/carryPageSettings.ts');
ok('K6 the sync carries them: both Project branches, and the Page\'s settings', (sync.match(/carryProjectKept\(/g) || []).length === 2 && /carryPageKept\(/.test(chain));
const server = rd('../server/src/sync.ts');
ok('K7 the account keeps them as settings are kept, and Delete for Good takes them with the Doc', /doc_settings = coalesce\(excluded\.doc_settings, projects\.doc_settings\)/.test(server) && /tutor = null, doc_settings = null/.test(server));
verdict();
