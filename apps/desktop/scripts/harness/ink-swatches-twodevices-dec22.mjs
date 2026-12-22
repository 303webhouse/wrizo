// I2b, TWO DEVICES AND ONE ACCOUNT, BROWSERLESS (Fable, Dec 22, 7:05 am: "Proved, not argued"; ported from `fable-orders/ink-i2b-two-devices-dec22.mjs`). The REAL client (store/sync.ts, persistence, syncApply)
// runs as two devices against a stand-in account that keeps upsertProjects' and upsertJournalEntries' own rule (stored only when updated_at is strictly newer; doc_settings and tutor coalesced; synced_at by the
// account's clock; the pull hands back what was stored since the cursor, less ten seconds). Five scenes, each a check:
//   S1  no swatch: a rename and a font set on the desktop stand when the laptop (offline, with older unsynced writing) comes back
//   S2  the SAME with one colour kept on the desktop: the colour travelling must not let the laptop's older copy win (Fable's line-85 finding)
//   S3  a colour kept, then the Project put in the Trash on the desktop: it stays in the Trash when the laptop comes back
//   S4a/S4b  both devices add a colour offline and one deletes one, either one newer: both new colours survive, the delete stands, the same set everywhere, and the traffic stops
// Run: node scripts/harness/ink-swatches-twodevices-dec22.mjs   (from apps/desktop; browserless: needs no box turn)
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const esbuild = createRequire(createRequire(path.join(DESKTOP, 'package.json')).resolve('vite'))('esbuild');
const out = await esbuild.build({
  stdin: { contents: "export * as P from './store/persistence'; export * as S from './store/sync'; export * as H from './store/inkSwatchHome';", resolveDir: SRC, loader: 'ts' },
  bundle: true, write: false, format: 'iife', globalName: 'APP', platform: 'browser', logLevel: 'error',
  define: { 'import.meta.env': '{}', 'process.env.NODE_ENV': '"test"' }, loader: { '.css': 'empty', '.svg': 'text', '.png': 'empty', '.woff2': 'empty' }, jsx: 'automatic',
  nodePaths: [path.join(DESKTOP, 'node_modules')], external: [],
}).catch((e) => { console.log(`FAIL  the real client would not bundle  ${String(e.message).slice(0, 300)}`); console.log('\nINK-SWATCHES-TWODEVICES-DEC22 VERIFY: FAIL - 5/5 failed'); process.exit(1); });
const code = out.outputFiles[0].text;

let clock = Date.parse('2026-12-22T10:00:00.000Z');
const iso = (ms) => new Date(ms).toISOString();

class Account {
  constructor() { this.rows = { projects: new Map(), journalEntries: new Map() }; }
  sync(body) {
    for (const coll of ['projects', 'journalEntries']) for (const r of body.push?.[coll] ?? []) {
      const had = this.rows[coll].get(r.id);
      if (had && !(r.updatedAt > had.rec.updatedAt)) continue;                                   // excluded.updated_at > projects.updated_at
      const rec = JSON.parse(JSON.stringify(r));
      if (had && coll === 'projects') { rec.docSettings ??= had.rec.docSettings; rec.tutor ??= had.rec.tutor; }
      this.rows[coll].set(r.id, { rec, syncedAt: clock });
    }
    const since = body.lastSyncAt ? Date.parse(body.lastSyncAt) - 10000 : -Infinity;
    const pull = { projects: [], storyPlans: [], sessions: [], drafts: [], drawers: [], journalEntries: [] };
    if (body.pull !== false) for (const coll of ['projects', 'journalEntries']) for (const { rec, syncedAt } of this.rows[coll].values()) if (syncedAt > since) pull[coll].push(JSON.parse(JSON.stringify(rec)));
    return { serverTime: iso(clock), pull };
  }
}

function device(account) {
  const store = new Map();
  const localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => { store.set(k, String(v)); }, removeItem: (k) => { store.delete(k); }, clear: () => store.clear(), key: (i) => [...store.keys()][i] ?? null, get length() { return store.size; } };
  class FDate extends Date { constructor(...a) { if (a.length) super(...a); else super(clock); } static now() { return clock; } }
  const boot = () => {
    const w = { localStorage, sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} }, console, setTimeout, clearTimeout, setInterval: () => 0, clearInterval() {}, TextEncoder, TextDecoder, URL, URLSearchParams, structuredClone, queueMicrotask, performance, AbortController, atob, btoa, Blob, Date: FDate, Math, JSON, crypto: globalThis.crypto,
      addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, CustomEvent: class { constructor(t, o) { this.type = t; Object.assign(this, o); } }, Event: class {}, navigator: { onLine: true, userAgent: 'x' }, location: { search: '', href: 'http://x/', hash: '', origin: 'http://x' }, matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }),
      document: { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, documentElement: { dataset: {}, style: { setProperty() {} }, setAttribute() {}, getAttribute: () => null, classList: { add() {}, remove() {}, toggle() {} } }, createElement: () => ({ style: {}, setAttribute() {}, appendChild() {} }), head: { appendChild() {} }, body: { appendChild() {}, dataset: {} }, querySelector: () => null, getElementById: () => null, cookie: '' },
      fetch: async (url, init) => { const body = init?.body ? JSON.parse(init.body) : {}; const r = /sync/.test(String(url)) ? account.sync(body) : {}; return { ok: true, status: 200, headers: { get: () => 'application/json' }, json: async () => r, text: async () => JSON.stringify(r) }; } };
    w.window = w; w.self = w; w.globalThis = w;
    const ctx = vm.createContext(w);
    vm.runInContext(code + '\n;window.APP = APP;', ctx);
    return w.APP;
  };
  const d = { app: boot(), sync: async (full) => { d.app.P.flushNow(); await d.app.S.syncOnce(!!full); d.app.P.flushNow(); }, restart: async () => { d.app.P.flushNow(); d.app = boot(); await d.sync(true); } };
  return d;
}
const tick = (s) => { clock += s * 1000; };
const show = (p) => p && ({ title: p.title, font: p.docSettings?.font, trashed: !!p.deletedAt, swatches: (p.docSettings?.swatches ?? []).filter((x) => !x.gone).map((x) => x.hex) });
const raw = (d, id) => d.app.P.getDirtyRecords && JSON.parse(JSON.stringify(d.app.P.getProjects().find((x) => x.id === id) ?? null));

async function scene(name, { swatch, act }) {
  const account = new Account();
  const A = device(account), B = device(account);
  const p = A.app.P.createProject('The Glass Abbey', 'creative');
  A.app.P.saveProject({ ...A.app.P.getProject(p.id), docSettings: { font: 'Garamond' } });
  const page = A.app.P.createBinderPage(p.id); A.app.P.saveJournalEntry({ ...A.app.P.getJournalEntry(page.id), text: 'The abbey was made of glass.' });
  await A.sync(true); tick(30); await B.sync(true); tick(30);
  // the laptop goes offline and she WRITES: every save of a Page also stamps its Project's "where she was" (journal.ts stampPageActivity), so the Project is unsynced there, with everything else as it was
  A.app.P.saveJournalEntry({ ...A.app.P.getJournalEntry(page.id), text: 'The abbey was made of glass. Nobody rang the bells.' });
  tick(600);
  // ten minutes LATER, on the desktop, online
  act(B, p.id);
  if (swatch) { tick(5); B.app.H.setHomeSwatches({ kind: 'project', id: p.id }, [{ id: 's1', hex: '#F6C445', at: iso(clock) }]); }
  await B.sync(); tick(60);
  const before = show(account.rows.projects.get(p.id).rec);
  // the laptop comes back online: two ordinary syncs, then both devices are opened again
  await A.sync(); tick(20); await A.sync(); tick(20); await B.sync(); tick(20); await A.restart(); tick(20); await B.restart(); tick(20); await A.sync(); tick(20); await B.sync();
  const end = show(account.rows.projects.get(p.id).rec);
  console.log(`\n${name}`);
  console.log('  the account after the desktop synced :', JSON.stringify(before));
  console.log('  the account after the laptop returned:', JSON.stringify(end));
  console.log('  laptop sees :', JSON.stringify(show(raw(A, p.id))), '\n  desktop sees:', JSON.stringify(show(raw(B, p.id))));
  const words = account.rows.journalEntries.get(page.id).rec.text; console.log('  her words on the Page:', JSON.stringify(words));
  const kept = end.title === before.title && end.font === before.font && end.trashed === before.trashed;
  console.log(`  ${kept ? 'KEPT' : 'LOST'}: the desktop's newer title, font and Trash state ${kept ? 'stand' : 'were overwritten by the laptop\'s older copy'}`);
  return kept;
}
const rename = (d, id) => d.app.P.saveProject({ ...d.app.P.getProject(id), title: 'The Glass Abbey, Book One', docSettings: { ...(d.app.P.getProject(id).docSettings ?? {}), font: 'Courier Prime' } });
const put = (d, id, list) => d.app.H.setHomeSwatches({ kind: 'project', id }, list);
const cur = (d, id) => d.app.H.homeSwatches({ kind: 'project', id });
const sw = (n, hex) => ({ id: n, hex, at: iso(clock) });
const live = (l) => l.filter((x) => !x.gone).map((x) => x.hex).sort();

const a = await scene('1. NO swatch: renamed and re-set on the desktop, ten minutes after the laptop went offline', { swatch: false, act: rename });
const b = await scene('2. The SAME, and she also kept one colour on the desktop', { swatch: true, act: rename });

// 3. the desktop kept a colour, then put the whole Project in the Trash; the laptop's older copy comes back
async function trash() {
  const account = new Account(); const A = device(account), B = device(account);
  const p = A.app.P.createProject('Old Draft', 'creative'); const page = A.app.P.createBinderPage(p.id); A.app.P.saveJournalEntry({ ...A.app.P.getJournalEntry(page.id), text: 'One.' });
  await A.sync(true); tick(30); await B.sync(true); tick(30);
  A.app.P.saveJournalEntry({ ...A.app.P.getJournalEntry(page.id), text: 'One. Two.' }); tick(600);
  put(B, p.id, [sw('t', '#3F9B4B')]); tick(5); B.app.P.softDeleteProject(p.id); await B.sync(); tick(60);
  const before = !!account.rows.projects.get(p.id).rec.deletedAt;
  await A.sync(); tick(20); await A.sync(); tick(20); await B.sync(); tick(20); await A.restart(); tick(20); await B.restart(); tick(20);
  const end = !!account.rows.projects.get(p.id).rec.deletedAt;
  console.log(`\n3. Kept a colour, then put the Project in the Trash on the desktop; the laptop had older unsynced writing\n  in the Trash after the desktop: ${before}   after the laptop came back: ${end}   ${before === end ? 'KEPT' : 'LOST: the Project came back out of the Trash by itself'}`);
  return before === end;
}
const c = await trash();

// 4. both devices add colours offline, one deletes one; every order of return; the same set everywhere, and the traffic stops
async function both(order) {
  const account = new Account(); const A = device(account), B = device(account);
  const p = A.app.P.createProject('Two Inks', 'creative'); put(A, p.id, [sw('base', '#D83A34'), sw('goner', '#707070')]);
  await A.sync(true); tick(30); await B.sync(true); tick(30);
  if (order === 'A newer') { put(B, p.id, [...cur(B, p.id), sw('b', '#2D7FD3')]); tick(60); put(A, p.id, [...cur(A, p.id).map((x) => (x.id === 'goner' ? { ...x, gone: true, at: iso(clock) } : x)), sw('a', '#F2C230')]); }
  else { put(A, p.id, [...cur(A, p.id).map((x) => (x.id === 'goner' ? { ...x, gone: true, at: iso(clock) } : x)), sw('a', '#F2C230')]); tick(60); put(B, p.id, [...cur(B, p.id), sw('b', '#2D7FD3')]); }
  tick(60); await B.sync(); tick(20); await A.sync(); tick(20);
  for (let i = 0; i < 3; i++) { await A.sync(); tick(20); await B.sync(); tick(20); }
  await A.restart(); tick(20); await B.restart(); tick(20); await A.sync(); tick(20); await B.sync(); tick(20);
  const stamp1 = account.rows.projects.get(p.id).rec.updatedAt;
  for (let i = 0; i < 4; i++) { await A.sync(); tick(20); await B.sync(); tick(20); }
  const quiet = stamp1 === account.rows.projects.get(p.id).rec.updatedAt && !A.app.P.hasDirtyRecords() && !B.app.P.hasDirtyRecords();
  const want = JSON.stringify(['#D83A34', '#2D7FD3', '#F2C230'].sort());
  const got = [live(account.rows.projects.get(p.id).rec.docSettings.swatches), live(cur(A, p.id)), live(cur(B, p.id))].map((x) => JSON.stringify(x));
  const good = got.every((g) => g === want);
  console.log(`\n4. Both add a colour offline, one deletes one (${order})\n  account ${got[0]}\n  laptop  ${got[1]}\n  desktop ${got[2]}\n  ${good ? 'BOTH SURVIVE, the delete stands' : 'NOT the same set'}; the traffic ${quiet ? 'stops' : 'DOES NOT STOP'}`);
  return good && quiet;
}
const d1 = await both('A newer'), d2 = await both('B newer');
const checks = [
  ['S1: no swatch: the desktop\'s newer rename and font stand after the laptop returns', a],
  ['S2: with a colour kept on the desktop the same newer rename and font still stand (the laptop\'s older copy does not win because a colour travelled)', b],
  ['S3: a Project put in the Trash on the desktop stays in the Trash when the laptop returns', c],
  ['S4a: both add a colour offline, one deletes one, the laptop newer: both new colours survive, the delete stands, the same set everywhere, the traffic stops', d1],
  ['S4b: the same with the desktop newer', d2],
];
let failed = 0;
for (const [name, pass] of checks) { if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}`); }
console.log(`\nINK-SWATCHES-TWODEVICES-DEC22 VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
