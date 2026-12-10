// TRUST, Fable, Dec 9, 4:53 pm (plan A, lines 5, 7 and 8): what the account has no room for stays on the device, everything else still arrives, and she is told.
// The REAL client (reorg/prefsSaved.ts) against the REAL server rules (apps/server/src/prefs.ts: the 128 KB refusal) over an in-memory store; no browser.
// The way it happens: two devices each save presets under the 64 KB cap, and the two sets together are larger than the account takes.
//
//   R1  No AI turned on at the full device reaches the account
//   R2  the account keeps its own presets, the device keeps all of its own, and the device says which fact it holds back
//   R3  once she has made room, the presets go up and nothing is held back
//   R4  Log Out would lose them: asked true while held back, true offline on a device whose copy cannot fit, false otherwise
//   R5  the words, word for word, and where they show: the Settings panel, the presets list, the sign-out sheet; Log Out asks before it wipes
//   C1  the control: the server does refuse the two sets together
//   M1  the mutant: with the second send taken out, R1 turns red (LANDED)
//
// Run: node scripts/harness/prefs-too-big-unit.mjs (from apps/desktop; on Actions via harness.yml). Exit 1 on any failure.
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
const db = { prefs: null, down: false };
const store = {
  async getPrefs() { return clone(db.prefs); },
  async casPrefs(_u, base, next) { if (canon(db.prefs) !== canon(base)) return false; db.prefs = clone(next); return true; },
};
const reply = (r) => new Response(JSON.stringify(r.json ?? {}), { status: r.status, headers: { 'Content-Type': 'application/json' } });
const puts = [];
async function serve(url, opts = {}) {
  const u = new URL(url, 'http://wrizo.test');
  const method = (opts.method || 'GET').toUpperCase();
  if (db.down) throw new TypeError('offline');
  if (u.pathname === '/api/prefs' && method === 'GET') return reply(await rules.prefsGet(store, 'user-1'));
  if (u.pathname === '/api/prefs' && method === 'PUT') { const r = await rules.prefsPut(store, 'user-1', JSON.parse(opts.body)); puts.push(r.status); return reply(r); }
  return new Response('{"error":"not found"}', { status: 404 });
}

globalThis.__apiSync = async () => ({ serverTime: new Date().toISOString(), pull: {} });
const stubApi = { name: 'stub-api', setup(b) {
  b.onResolve({ filter: /(^|\/)api$/ }, (a) => (a.importer.includes(`${path.sep}store${path.sep}`) || a.importer.includes('/store/') ? { path: 'api-stub', namespace: 'stub-api' } : null));
  b.onLoad({ filter: /.*/, namespace: 'stub-api' }, () => ({ contents: 'export class SyncHttpError extends Error { constructor(status) { super("sync failed: " + status); this.status = status; } } export const apiSync = (p) => globalThis.__apiSync(p); export const postJson = async () => ({ ok: true, status: 200, json: async () => ({}) });', loader: 'js' }));
} };
const entry = ["export * as persist from './store/persistence';", "export { syncOnce } from './store/sync';", "export * as saved from './reorg/prefsSaved';"].join(NL);
const bundle = async (mutant) => {
  const built = await esbuild.build({ stdin: { contents: entry, resolveDir: SRC, sourcefile: 'entry-too-big.ts', loader: 'ts' }, bundle: true, format: 'esm', write: false, platform: 'node', logLevel: 'silent', define: { 'process.env.NODE_ENV': '"production"' },
    plugins: [stubApi, { name: 'mutate', setup(b) { b.onLoad({ filter: /prefsSaved\.ts$/ }, (a) => { if (!mutant) return null; const src = fs.readFileSync(a.path, 'utf8').split('\r\n').join(NL); mutant.landed = src.includes(mutant.from); return { contents: src.replace(mutant.from, () => mutant.to), loader: 'ts' }; }); } }] });
  return built.outputFiles[0].text;
};
const code = await bundle(null);

let n = 0;
async function loadDevice(seed = [], text = code) {
  const tag = `d${n += 1}`;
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
  const prelude = ['localStorage', 'location', 'window', 'document', 'setTimeout', 'clearTimeout'].map((name) => `const ${name} = globalThis.__dev[${J(tag)}].${name};`).join(NL)
    + `${NL}const fetch = (u, o) => globalThis.__dev[${J(tag)}].fetch(u, o);${NL}`;
  const mod = await import('data:text/javascript;base64,' + Buffer.from(prelude + text + `${NL}// device ${tag}`).toString('base64'));
  await mod.syncOnce();
  timers.forEach((t) => { t.done = true; });
  return { mod, ls };
}
const round = async (d) => { await d.mod.saved.syncPrefs(); await turns(); };

const AT = '2026-12-09T20:00:00.000Z';
/** `count` presets of about 10 KB each, as the app stores them: one entry per preset, each with its own stamp. */
const presets = (who, count) => {
  const fact = { at: AT, fieldAt: {} };
  for (let i = 0; i < count; i += 1) { fact[`p${who}${i}`] = { kind: 'page', name: `${who} ${i}`, made: AT, sections: [], rows: [{ name: 'x'.repeat(10000), level: 0 }] }; fact.fieldAt[`p${who}${i}`] = AT; }
  return fact;
};
const entriesOf = (fact) => Object.keys(fact || {}).filter((k) => k !== 'at' && k !== 'fieldAt' && fact[k]).length;
const held = (d) => (d.mod.saved.prefsHeldBack ? [...d.mod.saved.prefsHeldBack()] : null);
const wouldLose = (d) => (d.mod.saved.presetsWouldBeLost ? d.mod.saved.presetsWouldBeLost() : null);
const mine = () => [['wrizo-reorg-prefs', J({ presets: presets('here', 7) })]];
const theirs = () => ({ presets: presets('there', 7) });

// C1
{
  db.prefs = null;
  const both = { presets: { ...presets('here', 7), ...presets('there', 7) } };
  const r = await rules.prefsPut(store, 'user-1', { prefs: both, base: null });
  ok('C1 the control: the server refuses the two sets together', r.status === 413 && db.prefs === null, String(r.status));
}

// R1 - R4
{
  db.prefs = theirs(); puts.length = 0;
  const d = await loadDevice(mine());
  d.mod.saved.setPref('noAi', { on: true });
  await round(d);
  ok('R1 No AI turned on here reaches the account', db.prefs?.noAi?.on === true, J({ noAi: db.prefs?.noAi ?? null, puts }));
  const local = JSON.parse(d.ls.get('wrizo-reorg-prefs') || '{}');
  ok('R2 the account keeps its own presets, the device keeps all, and says what it holds back',
    entriesOf(db.prefs?.presets) === 7 && Object.keys(db.prefs.presets).some((k) => k.startsWith('pthere')) && !Object.keys(db.prefs.presets).some((k) => k.startsWith('phere'))
    && entriesOf(d.mod.saved.getPref('presets')) === 14 && entriesOf(local.presets) >= 7 && J(held(d)) === J(['presets']),
    J({ account: entriesOf(db.prefs?.presets), device: entriesOf(d.mod.saved.getPref('presets')), held: held(d) }));
  const losing = wouldLose(d);
  // she makes room: eight presets go
  const fact = { ...d.mod.saved.getPref('presets') };
  delete fact.at;
  const fieldAt = { ...fact.fieldAt };
  for (const k of Object.keys(fact).filter((k) => k !== 'fieldAt').slice(0, 8)) { fact[k] = null; fieldAt[k] = '2026-12-09T21:00:00.000Z'; }
  d.mod.saved.setPref('presets', { ...fact, fieldAt });
  await round(d);
  ok('R3 once there is room, the presets go up and nothing is held back', entriesOf(db.prefs?.presets) === 6 && J(held(d)) === '[]', J({ account: entriesOf(db.prefs?.presets), held: held(d), puts }));
  const after = wouldLose(d);
  db.down = true;
  const away = await loadDevice([['wrizo-reorg-prefs', J({ presets: { ...presets('here', 7), ...presets('there', 7) } })]]);
  const offline = wouldLose(away);
  db.down = false;
  db.prefs = null;
  const small = await loadDevice([['wrizo-reorg-prefs', J({ presets: presets('here', 3) })]]);
  await round(small);
  ok('R4 Log Out would lose them only while the account lacks them for want of room', losing === true && after === false && offline === true && wouldLose(small) === false, J({ losing, after, offline, small: wouldLose(small) }));
}

// R5 - the words and where they show
{
  const read = (rel) => (fs.existsSync(path.join(SRC, rel)) ? fs.readFileSync(path.join(SRC, rel), 'utf8') : '');
  const words = read('store/lexicon/canonical/chrome.ts');
  const app = read('App.tsx');
  const sheet = read('components/LogoutBlockedSheet.tsx');
  const r = {
    held: words.includes('myPresetsHeld: "Some presets are on this device only. Your account has no room for them. Delete a preset to make room.",'),
    lost: words.includes('myPresetsLost: "Presets kept only on this device will be lost.",'),
    buttons: words.includes('myPresetsLogOut: "Log Out",') && words.includes('myPresetsStay: "Cancel",'),
    settings: read('components/cascade/SettingsPanel.tsx').includes('<PresetsHeldNote'),
    list: read('reorg/backMenu/PresetsMenu.tsx').includes('<PresetsHeldNote'),
    sheet: sheet.includes("t('myPresetsLost')") && sheet.includes("t('myPresetsLogOut')") && sheet.includes("t('myPresetsStay')"),
    asksFirst: app.indexOf('presetsWouldBeLost()') > 0 && app.indexOf('presetsWouldBeLost()') < app.indexOf('resetLocalData(leaving);'),
  };
  ok('R5 the words, and where they show: Settings, the presets list, the sign-out sheet before anything is wiped', Object.values(r).every(Boolean), J(r));
}

// M1
{
  const mutant = { from: 'while (p.status === 413) {', to: 'while (false) {' };
  const text = await bundle(mutant);
  db.prefs = theirs();
  const d = await loadDevice(mine(), text);
  d.mod.saved.setPref('noAi', { on: true });
  await round(d);
  ok('M1 the mutant (no second send): No AI no longer arrives (LANDED)', mutant.landed && db.prefs?.noAi === undefined, J({ landed: mutant.landed, noAi: db.prefs?.noAi ?? null }));
}

for (const c of checks) process.stdout.write(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass || !c.detail ? '' : '  ' + c.detail}\n`);
const failed = checks.filter((c) => !c.pass).length;
process.stdout.write(`\nPREFS-TOO-BIG VERIFY: ${failed ? 'FAIL' : 'PASS'}${failed ? ` - ${failed}/${checks.length} failed` : ` (${checks.length} checks)`}\n`);
process.exit(failed ? 1 : 0);
