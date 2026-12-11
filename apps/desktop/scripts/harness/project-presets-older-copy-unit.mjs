// PROJECT PRESETS, THE OLDER COPY FIRST (PRESETS-B; Fable, Dec 10, 6:25 pm): a copy that does not know `projectPresets` keeps it on load, on save and on arrival from another device.
// The same checks as board-presets-older-copy-unit.mjs, which asked this of `boardPresets` before any product line.
// The REAL client (reorg/prefsSaved.ts) against the REAL server rules (apps/server/src/prefs.ts) over an in-memory store; no browser. Each check runs with the reorg on and off.
//
//   C1  the control: the server takes a record holding the new fact, and there is room for one more fact
//   L1  load: a device whose own copy holds it keeps it, whole
//   S1  save: she changes other preferences, a Page preset among them: the device and the account still hold it, unchanged
//   A1  arrival: another device put it in the account; after a round, and after her own next change, the account still holds it
//   A2  two devices, a different Project preset on each: the account ends with both
//   A3  a Project preset deleted elsewhere stays deleted when an older copy of it meets the account
//   M1  the mutant: a client that keeps only the facts it knows loses it (LANDED)
//
// Run: node scripts/harness/board-presets-older-copy-unit.mjs (from apps/desktop; on Actions via harness.yml). Exit 1 on any failure.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(here, '..', '..', 'src');
const SERVER_PREFS = path.resolve(here, '..', '..', '..', 'server', 'src', 'prefs.ts');
const require = createRequire(import.meta.url);
const esbuild = createRequire(require.resolve('vite'))('esbuild');
const NL = String.fromCharCode(10);

const checks = [];
const ok = (name, pass, detail) => checks.push({ name, pass: !!pass, detail });
const J = (v) => JSON.stringify(v);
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
async function serve(url, opts = {}) {
  const u = new URL(url, 'http://wrizo.test');
  const method = (opts.method || 'GET').toUpperCase();
  if (u.pathname === '/api/prefs' && method === 'GET') return reply(await rules.prefsGet(store, 'user-1'));
  if (u.pathname === '/api/prefs' && method === 'PUT') return reply(await rules.prefsPut(store, 'user-1', JSON.parse(opts.body)));
  return new Response('{"error":"not found"}', { status: 404 });
}

globalThis.__apiSync = async () => ({ serverTime: new Date().toISOString(), pull: {} });
const stubApi = { name: 'stub-api', setup(b) {
  b.onResolve({ filter: /(^|\/)api$/ }, (a) => (a.importer.includes(`${path.sep}store${path.sep}`) || a.importer.includes('/store/') ? { path: 'api-stub', namespace: 'stub-api' } : null));
  b.onLoad({ filter: /.*/, namespace: 'stub-api' }, () => ({ contents: 'export class SyncHttpError extends Error { constructor(status) { super("sync failed: " + status); this.status = status; } } export const apiSync = (p) => globalThis.__apiSync(p);', loader: 'js' }));
} };
const entry = ["export * as persist from './store/persistence';", "export { syncOnce } from './store/sync';", "export * as saved from './reorg/prefsSaved';"].join(NL);
const bundle = async (mutant) => {
  const built = await esbuild.build({ stdin: { contents: entry, resolveDir: SRC, sourcefile: 'entry-project-presets.ts', loader: 'ts' }, bundle: true, format: 'esm', write: false, platform: 'node', logLevel: 'silent', define: { 'process.env.NODE_ENV': '"production"' },
    plugins: [stubApi, { name: 'mutate', setup(b) { b.onLoad({ filter: /prefsSaved\.ts$/ }, (a) => { if (!mutant) return null; const src = fs.readFileSync(a.path, 'utf8').split('\r\n').join(NL); mutant.landed = src.includes(mutant.from); return { contents: src.split(mutant.from).join(mutant.to), loader: 'ts' }; }); } }] });
  return built.outputFiles[0].text;
};
const code = await bundle(null);

let n = 0;
async function loadDevice(reorg, seed = null, text = code) {
  const tag = `d${n += 1}`;
  const ls = new Map([['writer-studio-journal-resync-v1', '1'], ...(seed ? [['wrizo-reorg-prefs', J(seed)]] : [])]);
  const timers = [];
  const location = { search: `?reorg=${reorg}`, hash: '', href: `http://wrizo.test/?reorg=${reorg}` };
  const localStorage = { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), get length() { return ls.size; }, key: (i) => [...ls.keys()][i] ?? null };
  const setTimeoutFake = (fn, ms = 0) => { const t = { fn, ms, done: false }; timers.push(t); return t; };
  const clearTimeoutFake = (t) => { if (t) t.done = true; };
  const window = { addEventListener() {}, removeEventListener() {}, setTimeout: setTimeoutFake, clearTimeout: clearTimeoutFake, localStorage, location };
  const document = { addEventListener() {}, removeEventListener() {}, visibilityState: 'visible', documentElement: { setAttribute() {}, getAttribute() { return null; } }, querySelector() { return null; } };
  globalThis.__dev = globalThis.__dev || {};
  globalThis.__dev[tag] = { localStorage, location, window, document, setTimeout: setTimeoutFake, clearTimeout: clearTimeoutFake, fetch: serve };
  const prelude = ['localStorage', 'location', 'window', 'document', 'setTimeout', 'clearTimeout'].map((name) => `const ${name} = globalThis.__dev[${J(tag)}].${name};`).join(NL)
    + `${NL}const fetch = (u, o) => globalThis.__dev[${J(tag)}].fetch(u, o);${NL}`;
  const mod = await import('data:text/javascript;base64,' + Buffer.from(prelude + text + `${NL}// device ${tag}`).toString('base64'));
  await mod.syncOnce();
  timers.forEach((t) => { t.done = true; });
  return { mod, ls };
}
const round = async (d) => { await d.mod.saved.syncPrefs(); await turns(); };
const copyOf = (d) => JSON.parse(d.ls.get('wrizo-reorg-prefs') || '{}');

const AT = '2026-12-10T10:00:00.000Z', LATER = '2026-12-10T11:00:00.000Z';
const preset = (name) => ({ kind: 'project', name, made: AT, box: { letters: 'KG' }, pages: [{ name: 'Saga', sections: [{ level: 0 }], rows: [] }], boards: [{ name: 'Map', lanes: ['North'], kinds: [], cards: [] }] });
/** The fact as it will be written: one entry per preset, each with its own stamp. */
const fact = (entries, at = AT) => ({ ...entries, at, fieldAt: Object.fromEntries(Object.keys(entries).map((k) => [k, at])) });
const mine = () => fact({ here: preset('Mystery board') });
const theirs = () => fact({ there: preset('Kingdom starter') });
const same = (a, b) => canon(a) === canon(b);

// C1
{
  db.prefs = null;
  const r = await rules.prefsPut(store, 'user-1', { prefs: { projectPresets: mine() }, base: null });
  const known = new Set(['split', 'linkedAssets', 'searchWord', 'templates', 'room', 'writing', 'goal', 'flourishOff', 'distractionFree', 'screenTears', 'themeCustom', 'noAi', 'deskTheme', 'presets', 'boardPresets']);
  ok('C1 the control: the server takes a record holding the new fact, and there is room for one more fact', r.status === 200 && !!db.prefs?.projectPresets && rules.PREFS_MAX_FACTS > known.size + 1, J({ status: r.status, cap: rules.PREFS_MAX_FACTS }));
}

for (const reorg of ['1', '0']) {
  const how = `(reorg ${reorg === '1' ? 'on' : 'off'})`;

  db.prefs = null;
  const l = await loadDevice(reorg, { projectPresets: mine() });
  ok(`L1 ${how} load: a device whose own copy holds it keeps it, whole`, same(l.mod.saved.getPref('projectPresets'), mine()) && same(copyOf(l).projectPresets, mine()), J({ memory: l.mod.saved.getPref('projectPresets'), copy: copyOf(l).projectPresets }));

  l.mod.saved.setPref('noAi', { on: true });
  l.mod.saved.setPref('presets', { aPage: { kind: 'page', name: 'Three acts', made: AT, sections: [], rows: [] } });
  await round(l);
  ok(`S1 ${how} save: she changes other preferences: the device and the account still hold it, unchanged`, db.prefs?.noAi?.on === true && !!db.prefs?.presets?.aPage && same(db.prefs?.projectPresets, mine()) && same(copyOf(l).projectPresets, mine()),
    J({ account: db.prefs, copy: copyOf(l).projectPresets }));

  db.prefs = { projectPresets: theirs() };
  const a = await loadDevice(reorg);
  await round(a);
  const arrived = same(db.prefs?.projectPresets, theirs()) && same(a.mod.saved.getPref('projectPresets'), theirs());
  a.mod.saved.setPref('noAi', { on: true });
  await round(a);
  ok(`A1 ${how} arrival: another device put it in the account; it is there after a round and after her own next change`, arrived && db.prefs?.noAi?.on === true && same(db.prefs?.projectPresets, theirs()), J({ arrived, account: db.prefs }));

  db.prefs = { projectPresets: theirs() };
  const two = await loadDevice(reorg, { projectPresets: mine() });
  await round(two);
  ok(`A2 ${how} a different Project preset on each of two devices: the account ends with both`, same(db.prefs?.projectPresets?.here, mine().here) && same(db.prefs?.projectPresets?.there, theirs().there), J(db.prefs));

  db.prefs = { projectPresets: fact({ here: null }, LATER) };
  const gone = await loadDevice(reorg, { projectPresets: mine() });
  await round(gone);
  ok(`A3 ${how} a Project preset deleted elsewhere stays deleted when an older copy meets the account`, db.prefs?.projectPresets?.here === null && gone.mod.saved.getPref('projectPresets')?.here === null, J({ account: db.prefs, memory: gone.mod.saved.getPref('projectPresets') }));
}

// M1
{
  const mutant = { from: 'if (FACT_RE.test(k) && isMap(f) && isStamp(f.at))', to: "if (k !== 'projectPresets' && FACT_RE.test(k) && isMap(f) && isStamp(f.at))" };
  const text = await bundle(mutant);
  db.prefs = { projectPresets: theirs() };
  const d = await loadDevice('1', null, text);
  d.mod.saved.setPref('noAi', { on: true });
  await round(d);
  ok('M1 the mutant (a client that keeps only what it knows) loses it (LANDED)', mutant.landed && db.prefs?.noAi?.on === true && !db.prefs?.projectPresets, J({ landed: mutant.landed, account: db.prefs }));
}

for (const c of checks) process.stdout.write(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass || !c.detail ? '' : '  ' + c.detail}\n`);
const failed = checks.filter((c) => !c.pass).length;
process.stdout.write(`\nPROJECT-PRESETS-OLDER-COPY-UNIT VERIFY: ${failed ? 'FAIL' : 'PASS'}${failed ? ` - ${failed}/${checks.length} failed` : ` (${checks.length} checks)`}\n`);
process.exit(failed ? 1 : 0);
