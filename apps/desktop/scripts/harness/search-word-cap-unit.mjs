// TRUST, Fable, Dec 9, 4:53 pm (plan A, line 6: "the Search word kept to 200 characters: its own tip from main, now").
// The kept Search word is a preference (users.prefs.searchWord) and had no length limit. One very large paste into Search made the WHOLE record larger than the server's 128 KB,
// so every PUT answered 413 and nothing she chose on that device (No AI among it) reached her account again.
//
// The REAL client (reorg/prefsSaved.ts, reorg/search/searchStore.ts) against the REAL server rules (apps/server/src/prefs.ts) over an in-memory store; no browser.
//
//   W1  a word of 200,000 characters left in Search is kept as its first 200, on the device and in the account
//   W2  after that paste, No AI turned on at this device reaches the account
//   W3  a device already holding such a word (kept by the old code) gets through on its next round: the account takes the record and No AI arrives
//   W4  a word of 200 characters or fewer is kept whole; a cut never leaves half of a two-unit character
//   W5  leaving Search twice on the same long word is one act: the second leave stamps nothing new
//   C1  the control: the server's rules do refuse a record over 128 KB (so W2 and W3 can fail)
//
// Run: node scripts/harness/search-word-cap-unit.mjs (from apps/desktop; on Actions via harness.yml). Exit 1 on any failure.
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(here, '..', '..', 'src');
const SERVER_PREFS = path.resolve(here, '..', '..', '..', 'server', 'src', 'prefs.ts');
const require = createRequire(import.meta.url);
const esbuild = createRequire(require.resolve('vite'))('esbuild');
const NL = String.fromCharCode(10);
const MAX = 200;

const checks = [];
const ok = (name, pass, detail) => checks.push({ name, pass: !!pass, detail });
const turns = async (n = 40) => { for (let i = 0; i < n; i += 1) await new Promise((r) => setImmediate(r)); };
const clone = (x) => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));
const canon = (v) => {
  if (Array.isArray(v)) return `[${v.map(canon).join(',')}]`;
  if (v && typeof v === 'object') return `{${Object.keys(v).sort().filter((k) => v[k] !== undefined).map((k) => `${JSON.stringify(k)}:${canon(v[k])}`).join(',')}}`;
  return JSON.stringify(v ?? null);
};

const build = async (entry) => {
  const built = await esbuild.build({ entryPoints: [entry], bundle: true, format: 'esm', write: false, platform: 'node', logLevel: 'silent' });
  return import('data:text/javascript;base64,' + Buffer.from(built.outputFiles[0].text).toString('base64'));
};
const rules = await build(SERVER_PREFS);
const db = { prefs: null };
const store = {
  async getPrefs() { return clone(db.prefs); },
  async casPrefs(_u, base, next) { if (canon(db.prefs) !== canon(base)) return false; db.prefs = clone(next); return true; },
};
const reply = (r) => new Response(JSON.stringify(r.json ?? {}), { status: r.status, headers: { 'Content-Type': 'application/json' } });
const refused = [];
async function serve(url, opts = {}) {
  const u = new URL(url, 'http://wrizo.test');
  const method = (opts.method || 'GET').toUpperCase();
  if (u.pathname === '/api/prefs' && method === 'GET') return reply(await rules.prefsGet(store, 'user-1'));
  if (u.pathname === '/api/prefs' && method === 'PUT') {
    const r = await rules.prefsPut(store, 'user-1', JSON.parse(opts.body));
    if (r.status === 413) refused.push(r.status);
    return reply(r);
  }
  return new Response('{"error":"not found"}', { status: 404 });
}

// the /sync double: nothing to push or pull; it only lets a device's status reach 'synced'
globalThis.__apiSync = async () => ({ serverTime: new Date().toISOString(), pull: {} });
const stubApi = { name: 'stub-api', setup(b) {
  b.onResolve({ filter: /(^|\/)api$/ }, (a) => (a.importer.includes(`${path.sep}store${path.sep}`) || a.importer.includes('/store/') ? { path: 'api-stub', namespace: 'stub-api' } : null));
  b.onLoad({ filter: /.*/, namespace: 'stub-api' }, () => ({ contents: 'export class SyncHttpError extends Error { constructor(status) { super("sync failed: " + status); this.status = status; } } export const apiSync = (p) => globalThis.__apiSync(p); export const postJson = async () => ({ ok: true, status: 200, json: async () => ({}) });', loader: 'js' }));
} };
const entry = ["export * as persist from './store/persistence';", "export { syncOnce } from './store/sync';", "export * as saved from './reorg/prefsSaved';", "export * as search from './reorg/search/searchStore';"].join(NL);
const built = await esbuild.build({ stdin: { contents: entry, resolveDir: SRC, sourcefile: 'entry-word-cap.ts', loader: 'ts' }, bundle: true, format: 'esm', write: false, platform: 'node', plugins: [stubApi], logLevel: 'silent', define: { 'process.env.NODE_ENV': '"production"' } });
const code = built.outputFiles[0].text;

async function loadDevice(tag, seed = []) {
  const ls = new Map([['writer-studio-journal-resync-v1', '1'], ...seed]);
  const timers = [];
  const location = { search: '?reorg=1', hash: '', href: 'http://wrizo.test/?reorg=1' };
  const localStorage = { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), get length() { return ls.size; }, key: (i) => [...ls.keys()][i] ?? null };
  const setTimeoutFake = (fn, ms = 0) => { const t = { fn, ms, done: false }; timers.push(t); return t; };
  const clearTimeoutFake = (t) => { if (t) t.done = true; };
  const window = { addEventListener() {}, removeEventListener() {}, setTimeout: setTimeoutFake, clearTimeout: clearTimeoutFake, localStorage, location };
  const document = { addEventListener() {}, removeEventListener() {}, visibilityState: 'visible', documentElement: { setAttribute() {}, getAttribute() { return null; } }, querySelector() { return null; } };
  globalThis.__dev = globalThis.__dev || {};
  globalThis.__dev[tag] = { localStorage, location, window, document, setTimeout: setTimeoutFake, clearTimeout: clearTimeoutFake, fetch: serve };
  const prelude = ['localStorage', 'location', 'window', 'document', 'setTimeout', 'clearTimeout'].map((n) => `const ${n} = globalThis.__dev[${JSON.stringify(tag)}].${n};`).join(NL)
    + `${NL}const fetch = (u, o) => globalThis.__dev[${JSON.stringify(tag)}].fetch(u, o);${NL}`;
  const mod = await import('data:text/javascript;base64,' + Buffer.from(prelude + code + `${NL}// device ${tag}`).toString('base64'));
  await mod.syncOnce();
  timers.forEach((t) => { t.done = true; });
  return { mod, ls };
}
const round = async (d) => { await d.mod.saved.syncPrefs(); await turns(); };
const leaveSearchOn = (d, q) => { d.mod.search.openSearch('bar'); d.mod.search.setSearchQ(q); d.mod.search.closeSearch(); };
const wordLength = (rec) => (rec && rec.searchWord && typeof rec.searchWord.word === 'string' ? rec.searchWord.word.length : null);
const local = (d) => JSON.parse(d.ls.get('wrizo-reorg-prefs') || 'null');

// C1 - the control
{
  db.prefs = null;
  const over = await rules.prefsPut(store, 'user-1', { prefs: { searchWord: { word: 'x'.repeat(200000), at: '2026-12-09T20:00:00.000Z' } }, base: null });
  ok('C1 the control: the server refuses a record over 128 KB', over.status === 413 && db.prefs === null, String(over.status));
}

// W1, W2, W5
{
  db.prefs = null; refused.length = 0;
  const d = await loadDevice('paste');
  const long = 'toll '.repeat(40000);
  leaveSearchOn(d, long);
  await round(d);
  ok('W1 a 200,000-character word is kept as its first 200, on the device and in the account',
    wordLength(local(d)) === MAX && wordLength(db.prefs) === MAX && long.startsWith(db.prefs.searchWord.word),
    JSON.stringify({ device: wordLength(local(d)), account: wordLength(db.prefs), refused: refused.length }));
  const stamp = d.mod.saved.getPref('searchWord')?.at;
  await new Promise((r) => setTimeout(r, 5));
  leaveSearchOn(d, long);
  ok('W5 leaving Search again on the same long word stamps nothing new', d.mod.saved.getPref('searchWord')?.at === stamp, JSON.stringify({ was: stamp, now: d.mod.saved.getPref('searchWord')?.at }));
  d.mod.saved.setPref('noAi', { on: true });
  await round(d);
  ok('W2 after that paste, No AI turned on here reaches the account', db.prefs?.noAi?.on === true, JSON.stringify({ noAi: db.prefs?.noAi ?? null, refused: refused.length }));
}

// W3 - a device the old code already filled
{
  db.prefs = null; refused.length = 0;
  const held = { searchWord: { word: 'x'.repeat(200000), at: '2026-12-09T20:00:00.000Z' } };
  const d = await loadDevice('stuck', [['wrizo-reorg-prefs', JSON.stringify(held)]]);
  d.mod.saved.setPref('noAi', { on: true });
  await round(d);
  ok('W3 a device already holding such a word gets through: the account takes the record and No AI arrives',
    db.prefs?.noAi?.on === true && wordLength(db.prefs) === MAX,
    JSON.stringify({ noAi: db.prefs?.noAi ?? null, word: wordLength(db.prefs), refused: refused.length }));
}

// W4 - short words whole; no half character
{
  db.prefs = null;
  const d = await loadDevice('short');
  leaveSearchOn(d, 'toll bridge');
  const short = d.mod.saved.getPref('searchWord')?.word;
  leaveSearchOn(d, 'y'.repeat(MAX));
  const exact = d.mod.saved.getPref('searchWord')?.word;
  leaveSearchOn(d, 'z'.repeat(MAX - 1) + String.fromCodePoint(0x1f600) + 'tail');
  const cut = d.mod.saved.getPref('searchWord')?.word ?? '';
  const lone = /[\uD800-\uDBFF]$/.test(cut);
  ok('W4 a short word and a 200-character one are kept whole; a cut never leaves half a character',
    short === 'toll bridge' && exact === 'y'.repeat(MAX) && cut.length === MAX - 1 && !lone,
    JSON.stringify({ short, exact: exact?.length, cut: cut.length, lone }));
}

for (const c of checks) process.stdout.write(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass || !c.detail ? '' : '  ' + c.detail}\n`);
const failed = checks.filter((c) => !c.pass).length;
process.stdout.write(`\nSEARCH-WORD-CAP VERIFY: ${failed ? 'FAIL' : 'PASS'}${failed ? ` - ${failed}/${checks.length} failed` : ` (${checks.length} checks)`}\n`);
process.exit(failed ? 1 : 0);
