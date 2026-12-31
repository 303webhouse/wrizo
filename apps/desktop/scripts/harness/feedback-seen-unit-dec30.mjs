// WHEN SHE LAST HAD FEEDBACK OPEN (NOMAD; Nick's yes, Dec 30, 10:51 am; Fable, 10:53 am; store/feedbackSeen.ts), without a browser: the real modules on two devices, the server's real rules (apps/server/src/prefs.ts) between them.
//   S1 one moment a Page and nothing beside it; the Page's own record untouched      S2 no moment: seen. A newer answer: unseen. Opened: seen, also when the answer is dated ahead of this clock
//   S3 a Page not made yet leaves none      S4 two devices: both Pages kept; one Page on both: the later wins, whoever speaks first      S5 an app from before this carries it, Page by Page
//   S6 the newest 200, the same from either side      S7 deleted for good: gone here and on the server      S8 nothing can ride along      S9 signed out: gone from the device
//   S10 in Download Everything (the server's own rows), in no words of hers that go out: not in Everything.md      M1 to M3 the lines go red when the rule they ask for is taken out
// Run: node scripts/harness/feedback-seen-unit-dec30.mjs   (from apps/desktop)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const DESKTOP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), SRC = path.join(DESKTOP, 'src'), SERVER = path.resolve(DESKTOP, '..', 'server', 'src');
const { build } = createRequire(createRequire(path.join(DESKTOP, 'package.json')).resolve('vite'))('esbuild'), J = JSON.stringify, LINES = 17;
let n = 0, bad = 0; const ok = (what, pass, got) => { n += 1; if (!pass) bad += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${what}${pass || got === undefined ? '' : `  ${J(got)?.slice(0, 900)}`}`); };
const end = () => { console.log(`FEEDBACK-SEEN-UNIT-DEC30 VERIFY: ${bad || n !== LINES ? 'FAIL' : 'PASS'} - ${n - bad} of ${n}, ${LINES} expected`); process.exit(bad || n !== LINES ? 1 : 0); };
if (!fs.existsSync(path.join(SRC, 'store', 'feedbackSeen.ts'))) { ok('src/store/feedbackSeen.ts is there', false); end(); }

const Real = Date; let now = Real.parse('2026-12-30T18:00:00.000Z');
globalThis.Date = class extends Real { constructor(...a) { if (a.length) super(...a); else super(now); } static now() { return now; } };
const tick = (ms = 60000) => { now += ms; }, iso = (ms = 0) => new Real(now + ms).toISOString(), turns = async () => { for (let i = 0; i < 30; i += 1) await new Promise((r) => setImmediate(r)); };
const canon = (v) => (Array.isArray(v) ? `[${v.map(canon)}]` : v && typeof v === 'object' ? `{${Object.keys(v).sort().map((k) => `${J(k)}:${canon(v[k])}`)}}` : J(v ?? null));
const load = async (text) => import('data:text/javascript;base64,' + Buffer.from(text).toString('base64'));
const plain = async (file) => load((await build({ entryPoints: [file], bundle: true, format: 'esm', write: false, platform: 'node', logLevel: 'silent' })).outputFiles[0].text);
const rules = await plain(path.join(SERVER, 'prefs.ts')), tables = await plain(path.join(SERVER, 'accountTables.ts'));
let db = null; const store = { getPrefs: async () => db && structuredClone(db), casPrefs: async (_u, base, next) => { if (canon(db) !== canon(base)) return false; db = structuredClone(next); return true; } };

/** The app's modules as one text, `cuts` made in memory: [file, from, to]. */
async function bundle(cuts = []) {
  let landed = 0;
  const cut = { name: 'cut', setup(b) { b.onLoad({ filter: /\.ts$/ }, (a) => { const mine = cuts.filter(([f]) => a.path.replaceAll('\\', '/').endsWith(f)); if (!mine.length) return null; let s = fs.readFileSync(a.path, 'utf8').replaceAll('\r\n', '\n'); for (const [, from, to] of mine) { if (s.includes(from)) landed += 1; s = s.replace(from, to); } return { contents: s, loader: 'ts' }; }); } };
  const out = await build({ stdin: { contents: ["export * as persist from './store/persistence';", "export * as prefs from './reorg/prefsSaved';", "export * as seen from './store/feedbackSeen';", "export { clearRailLocal } from './reorg/railSavedKey';", "export { exportEverythingDocument } from './store/pageExport';"].join('\n'), resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', plugins: [cut], nodePaths: [path.join(DESKTOP, 'node_modules')], loader: { '.css': 'empty', '.png': 'empty', '.svg': 'empty', '.woff2': 'empty', '.webp': 'empty' }, define: { 'import.meta.env.DEV': 'false', 'import.meta.env.PROD': 'true', 'import.meta.env.MODE': '"production"', 'process.env.NODE_ENV': '"production"' } });
  return { text: out.outputFiles[0].text, landed };
}
globalThis.__dev = {}; let made = 0;
async function device({ text }) {
  const tag = `d${made += 1}`, ls = new Map([['writer-studio-journal-resync-v1', '1']]), later = [];
  const localStorage = { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), get length() { return ls.size; }, key: (i) => [...ls.keys()][i] ?? null };
  const location = { search: '', hash: '', pathname: '/', href: 'http://wrizo.test/' }, setTimeout = (fn, ms) => { later.push(fn); return ms; }, clearTimeout = () => {}, el = { setAttribute() {}, getAttribute: () => null, removeAttribute() {}, hasAttribute: () => false, style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false } };
  const document = { addEventListener() {}, removeEventListener() {}, visibilityState: 'visible', documentElement: el, body: el, head: { appendChild() {} }, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, createElement: () => ({ ...el, appendChild() {} }) };
  const window = { addEventListener() {}, removeEventListener() {}, setTimeout, clearTimeout, localStorage, location, matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }) };
  const fetch = async (url, o = {}) => { const r = !String(url).endsWith('/api/prefs') ? { status: 404 } : o.method === 'PUT' ? await rules.prefsPut(store, 'u', JSON.parse(o.body)) : await rules.prefsGet(store, 'u'); return new Response(J(r.json ?? {}), { status: r.status }); };
  globalThis.__dev[tag] = { localStorage, location, document, window, setTimeout, clearTimeout, fetch };
  const m = await load(`const { ${Object.keys(globalThis.__dev[tag])} } = globalThis.__dev[${J(tag)}];\n${text}\n// ${tag}`);
  const page = (id, answers = []) => { const e = m.persist.createJournalPage({ id, text: `${id} and its words`, source: 'page', origin: 'loose', createdAt: '2026-04-01T10:00:00.000Z' }); if (answers.length) m.persist.saveJournalEntry({ ...m.persist.getJournalEntry(id), tutor: { messages: answers.flatMap((at, i) => [{ id: `${id}q${i}`, role: 'writer', text: 'Read this.', at, kind: 'feedback' }, { id: `${id}a${i}`, role: 'tutor', text: 'It reads well.', at, kind: 'feedback' }]) } }); return e; };
  return { ...m, ls, page, fact: () => m.prefs.getPref('feedbackSeen'), at: (id) => m.prefs.getPref('feedbackSeen')?.fieldAt?.[id] ?? null, unseen: () => m.seen.unseenAmong(m.persist.getJournalEntries()).map((e) => e.id), round: async () => { await m.prefs.syncPrefs(); await turns(); } };
}
const app = await bundle(), A = await device(app), B = await device(app);

A.page('one'); A.page('two', [iso(-86400000)]); const was = J(A.persist.getJournalEntry('one')); tick();
A.seen.feedbackOpenOn('one'); const f = A.fact();
ok('S1 one moment for the Page, and nothing beside it', J(Object.keys(f).sort()) === '["at","fieldAt","one"]' && f.one === 1 && J(f.fieldAt) === J({ one: iso() }), f);
ok('S1 the Page itself is as it was: no key on it, not changed, not first in Recent', J(A.persist.getJournalEntry('one')) === was);
ok('S2 a Page with an old answer and no moment counts as seen', J(A.unseen()) === '[]', A.unseen());
A.seen.feedbackOpenOn('two'); tick(); const two = A.persist.getJournalEntry('two'), more = (at) => A.persist.saveJournalEntry({ ...two, tutor: { messages: [...two.tutor.messages, { id: 'late', role: 'tutor', text: 'One more thing.', at, kind: 'feedback' }] } });
more(iso()); const late = A.unseen(); tick(); A.seen.feedbackOpenOn('two'); const then = A.unseen();
ok('S2 an answer after it is one she has not seen, until she opens Feedback there', J([late, then]) === '[["two"],[]]', { late, then });
more(iso(300000)); const ahead = A.unseen(); A.seen.feedbackOpenOn('two'); ok('S2 also one that another device dated five minutes ahead', J([ahead, A.unseen()]) === '[["two"],[]]' && A.at('two') === iso(300000), A.at('two'));
A.seen.feedbackOpenOn('never-made'); ok('S3 a Page that is not made yet leaves no moment', A.at('never-made') === null, A.fact());

B.page('one'); B.page('three'); tick(); B.seen.feedbackOpenOn('three'); await A.round(); await B.round(); await A.round();
ok('S4 two devices, two Pages: both moments on both and on the server', [A.fact(), B.fact(), db.feedbackSeen].every((x) => x?.fieldAt?.one && x.fieldAt.three && x.fieldAt.two), [A.fact(), B.fact()]);
tick(); A.seen.feedbackOpenOn('one'); const early = A.at('one'); tick(); B.seen.feedbackOpenOn('one'); const last = B.at('one'); await B.round(); await A.round(); await B.round();
ok('S4 one Page on two devices: the later moment on both, though the earlier one spoke last', early < last && A.at('one') === last && B.at('one') === last && db.feedbackSeen.fieldAt.one === last, { early, last, a: A.at('one') });

const OLD = [['reorg/prefsSaved.ts', 'name === SEEN_FACT ? cutSeen(fact) :', '']], old = await bundle(OLD), O = await device(old); O.page('four'); await O.round(); tick(); O.prefs.setPref('noAi', { on: false }); await O.round(); await A.round();
ok('S5 an app from before this carries the moments through its own acts', old.landed === 1 && A.at('one') === last && db.feedbackSeen.fieldAt.three && db.noAi?.on === false, db);

const many = (from, to) => { const ids = Array.from({ length: to - from }, (_, i) => `p${String(from + i).padStart(3, '0')}`); return { feedbackSeen: { at: iso(to), ...Object.fromEntries(ids.map((id) => [id, 1])), fieldAt: Object.fromEntries(ids.map((id) => [id, iso(Number(id.slice(1)))])) } }; }, { mergePrefs } = A.prefs;
const capped = (m) => { const x = many(0, 260), y = many(150, 420), xy = m(x, y), yx = m(y, x), ids = Object.keys(xy.feedbackSeen.fieldAt).sort(); return { size: ids.length, first: ids[0], last: ids.at(-1), same: canon(xy) === canon(yx), again: canon(m(xy, xy)) === canon(xy) && canon(m(xy, x)) === canon(xy), bytes: J(xy).length }; };
const cap = capped(mergePrefs); ok('S6 the newest 200 of all, the same from either side, joined again no different', cap.size === 200 && cap.first === 'p220' && cap.last === 'p419' && cap.same && cap.again, cap);

const forGood = async (d) => { d.persist.softDeleteEntry('three'); d.persist.purgeEntry('three'); await d.round(); return { here: d.at('three'), there: db.feedbackSeen?.fieldAt?.three ?? null, value: db.feedbackSeen?.three ?? null, other: !!db.feedbackSeen?.fieldAt?.one }; };
const M2 = await device(await bundle([['reorg/prefsSaved.ts', 'filter((id) => !gone.has(id))', 'filter(() => true || gone)']])); M2.page('three'); await M2.round(); const stays = await forGood(M2);
const gone = await forGood(B); ok('S7 a Page deleted for good leaves no moment, here or on the server', J(gone) === J({ here: null, there: null, value: null, other: true }), gone);
const rider = mergePrefs({ feedbackSeen: { at: iso(), one: { times: 14, first: iso(-9e8) }, fieldAt: { one: iso() }, count: 3 } }, null).feedbackSeen; ok('S8 nothing rides along: a count or a history put in is not taken', rider.one === 1 && J(rider).includes('times') === false && J(rider).includes('3,') === false && rider.count !== 3, rider);
const words = J(A.exportEverythingDocument()); ok("S10 not in Everything.md, and in the server's own rows, which Download Everything holds whole", words.includes('one and its words') && !words.includes('feedbackSeen') && !words.includes(last) && tables.ACCOUNT_TABLES[0].table === 'users' && !tables.EXPORT_NEVER.includes('prefs'), words.slice(0, 300));
A.clearRailLocal(); ok('S9 signed out, the device holds none', A.fact() === null && !J([...A.ls]).includes('feedbackSeen'), A.fact());

const m1 = await device(await bundle([['store/feedbackSeen.ts', 'came > at[e.id]', 'came > at[e.id] && false']])); m1.page('x', [iso(-1000)]); now -= 5000; m1.seen.feedbackOpenOn('x'); const m1b = m1.at('x'); now += 5000; const x = m1.persist.getJournalEntry('x'); m1.persist.saveJournalEntry({ ...x, tutor: { messages: [...x.tutor.messages, { id: 'z', role: 'tutor', text: 'New.', at: iso(), kind: 'feedback' }] } });
ok('M1 without the comparison S2 would go red', !!m1b && J(m1.unseen()) === '[]', { m1b, unseen: m1.unseen() });
ok('M2 without the rule of Delete for Good S7 would go red', stays.here !== null || stays.there !== null, stays);
const m3 = await device(await bundle([['reorg/prefsSaved.ts', '.slice(0, SEEN_MAX)', '']])); ok('M3 without the cut S6 would go red', capped(m3.prefs.mergePrefs).size === 420, capped(m3.prefs.mergePrefs));
end();
