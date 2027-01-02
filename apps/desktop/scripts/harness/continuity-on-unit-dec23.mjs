// THE CONTINUITY CHECK, TURNED ON (TRUST; Fable, Dec 23, 11:13 pm: the notice with its new date, the saving of Both Right, continuityRoad() filled in, and CONTINUITY_ON, in one change). Pure halves with
// stand-ins; no browser. Run (from apps/desktop): node scripts/harness/continuity-on-unit-dec23.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const J = (v) => JSON.stringify(v);
const EXPECTED = 8;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 500))); };
const verdict = () => { const n = checks.filter(Boolean).length; console.log(n === checks.length && checks.length === EXPECTED ? `CONTINUITY-ON VERIFY: PASS - ${n}/${EXPECTED}` : `CONTINUITY-ON VERIFY: FAIL - ${checks.length - n}/${checks.length} failed (of ${EXPECTED})`); process.exit(n === checks.length && checks.length === EXPECTED ? 0 : 1); };
const rd = (p) => fs.readFileSync(new URL('../../' + p, import.meta.url), 'utf8').split('\r\n').join('\n');
function load(path, stubs = {}) {
  const out = ts.transpileModule(rd(path), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => stubs[p] ?? new Proxy({}, { get: () => () => undefined }), m, m.exports);
  return m.exports;
}

// SUCCESSOR (Nick, Jan 1, 2027: the notice says Notes, as the app does). The old line, verbatim:
//> const SENT = 'The Continuity Check. When you press Continuity Check, the Page you are on and up to 200 Cards from its Project go to DeepSeek, a company in China, which reads them and answers with AI. The Cards go with their words and their fields. This happens only at that press, only after you have agreed, and never with No AI on.';
const SENT = 'The Continuity Check. When you press Continuity Check, the Page you are on and up to 200 Notes from its Project go to DeepSeek, a company in China, which reads them and answers with AI. The Notes go with their words and their fields. This happens only at that press, only after you have agreed, and never with No AI on.';
const KEPT = 'Nothing is kept from it but the pairs you clear with Both Right, which stay with your Project so they do not come back.';
const legal = rd('src/store/legalText.ts'), facts = rd('src/store/legalFacts.ts');
const at = legal.indexOf(SENT.slice(0, 60)), none = legal.indexOf('Settings has a No AI switch');
ok('N1 the notice says the Continuity Check word for word, what goes and what is kept, before the No AI line', legal.includes(`${SENT} ${KEPT}`) && at > 0 && at < none, [at, none]);
// PARKED (Dec 30: her profile page is on the notice, and its day moved), the old line verbatim:
//   ok('N2 and it is dated anew, so her card tells her once', /privacyChangedOn: '2026-12-24'/.test(facts), facts.match(/privacyChangedOn: '[^']*'/)?.[0]);
ok('N2 and it is dated anew or later, so her card tells her once', (facts.match(/privacyChangedOn: '([^']*)'/)?.[1] ?? '') >= '2026-12-24', facts.match(/privacyChangedOn: '[^']*'/)?.[0]);
ok('N3 the server\'s door is open, with the notice in the same change', /export const CONTINUITY_ON = true;/.test(rd('../server/src/continuity.ts')));

const saved = [];
const pages = new Map([['s1', { id: 's1', projectId: 'doc1', text: 'x' }], ['s2', { id: 's2', projectId: 'doc2', text: 'y' }], ['lone', { id: 'lone', text: 'z', pageSettings: {} }]]);
const projects = new Map([['doc1', { id: 'doc1', docSettings: {} }], ['doc2', { id: 'doc2', docSettings: { continuityKept: [{ key: 'old', kind: 'kin', lines: [], at: '2026-01-01', cleared: true }] } }]]);
const store = { getJournalEntry: (id) => pages.get(id), getProject: (id) => projects.get(id), isAutoSet: () => false, flushNow: () => {}, saveProject: (p) => { saved.push(p.id); projects.set(p.id, p); }, saveJournalEntry: (e) => pages.set(e.id, e), getJournalEntries: () => [...pages.values()] };
const read = load('src/store/continuityRead.ts'), carry = load('src/store/carryKept.ts');
let off = false, agreed = true;
const posts = [];
let answer = async () => ({ ok: true, status: 200, json: async () => ({ configured: true, pairs: [] }) });
globalThis.fetch = async (path, init) => { posts.push({ path, body: JSON.parse(init.body), credentials: init.credentials }); return answer(); };
let road;
try {
  const kept = load('src/store/continuityKept.ts', { './persistence': store, './continuityRead': read, './carryKept': carry });
  const mod = load('src/store/continuityRoad.ts', { './continuityKept': kept, './carryKept': carry, './persistence': store, './noAi': { noAiOn: () => off }, './tutorDisclosure': { getTutorDisclosureSeen: () => agreed },
    '../reorg/railData': { listOf: (id) => (id === 'P' ? { docs: [{ set: { id: 'doc1' }, parts: [pages.get('s1')], boards: [] }, { set: { id: 'doc2' }, parts: [pages.get('s2')], boards: [] }], boards: [] } : { docs: [], boards: [] }) } });
  road = mod.continuityRoad();
  const stand = { ask: () => null }; globalThis.wrizoContinuityRoad = stand; const stood = mod.continuityRoad(); delete globalThis.wrizoContinuityRoad;
  ok('N4 there is a road, and a harness\'s stand-in still takes its place', !!road && typeof road.ask === 'function' && typeof road.kept === 'function' && typeof road.keep === 'function' && stood === stand, typeof road);
} catch (e) { ok('N4 there is a road', false, String(e.message).slice(0, 200)); verdict(); }
const send = { page: [{ id: 's1', text: 'A line.' }], cards: ['A Card'] };
const good = await road.ask(send);
answer = async () => ({ ok: false, status: 429, json: async () => ({}) }); const busy = await road.ask(send);
answer = async () => ({ ok: true, status: 200, json: async () => ({ configured: false }) }); const not = await road.ask(send);
answer = async () => ({ ok: false, status: 502, json: async () => ({}) }); const bad = await road.ask(send);
answer = async () => { throw new Error('down'); }; const gone = await road.ask(send);
const n = posts.length; off = true; const noai = await road.ask(send); off = false; agreed = false; const unagreed = await road.ask(send); agreed = true;
ok('N5 a press sends her Page and Cards to the one door and nothing else; each answer is said as itself; with No AI on, or before I Agree, nothing is sent',
  posts[0].path === '/api/tutor/continuity' && J(posts[0].body) === J(send) && posts[0].credentials === 'include' && J(good) === J({ ok: true, raw: { configured: true, pairs: [] } })
  && J([busy.why, not.why, bad.why, gone.why]) === J(['limit', 'off', 'error', 'offline']) && posts.length === n && noai.why === 'off' && unagreed.why === 'off', [good, busy, not, bad, gone, noai, unagreed, posts.length - n]);
const pair = (section, at_) => ({ key: `k-${section}`, kind: 'kin', lines: [{ in: 'page', section, line: 'A line of hers.' }, { in: 'card', board: 'b', card: 'c', line: 'A field.' }], at: at_, cleared: true });
road.keep('P', [pair('s1', '2026-02-01'), pair('s2', '2026-02-02')]);
const got = road.kept('P');
ok('N6 a pair is kept with the Doc its Page line stands in, and a Project reads all of its Docs\' pairs; a Doc keeps the others it had', projects.get('doc1').docSettings.continuityKept.map((k) => k.key).join() === 'k-s1'
  && projects.get('doc2').docSettings.continuityKept.map((k) => k.key).join() === 'k-s2,old' && got.map((k) => k.key).sort().join() === 'k-s1,k-s2,old', [projects.get('doc1').docSettings, projects.get('doc2').docSettings, got]);
road.keep('', [pair('lone', '2026-03-01')]);
saved.length = 0;
road.keep('P', [...road.kept('P'), pair('s1', '2026-04-01')]);
ok('N8 one press saves only the Doc whose list changed: the others are not stamped again, so a setting her other machine changed is not lost', J(saved) === J(['doc1']), saved);
ok('N7 a Page that stands alone keeps and reads its own', (pages.get('lone').pageSettings.continuityKept || []).length === 1 && road.kept('').map((k) => k.key).join() === 'k-lone', [pages.get('lone').pageSettings, road.kept('')]);
verdict();
