// THE FILE STORE, HER DEVICE'S HALF, BROWSERLESS (INK). The real src/store/filesCore.ts is transpiled and run over stand-ins for the network, the device's waiting box and the picture shrinker; no browser, no server.
// The browser half (the real IndexedDB and the real canvas) is stored-files-client-live.mjs.
//   F1  signed out: nothing is kept or sent ('signed-out')
//   F2  a picture is shrunk before it goes (the shrinker is asked; what is sent is what it gave back); any other file goes as it is; a file over 10 MB, picture or not, is 'too-large' before anything is sent
//   F3  the request: PUT /api/file/<id>, bytes as application/octet-stream, her file's name percent-encoded and its type in their headers, credentials included; the ref handed back is file:<id>
//   F4  offline (or the server busy, or signed out there): the file WAITS on this device and is sent later, once; until then its address is the copy on the device
//   F5  refused for good (too large, full, not a picture): nothing is left waiting, and the answer says why
//   F10 a file already WAITING is named by a record of hers: a later 507 (her room, or the whole store's) never drops it; it waits and goes once there is room
//   F6  only HER waiting files are sent or counted: another writer's stay untouched on the same device
//   F7  removing: the waiting copy goes and the server is asked to delete; dropping (sign-out) empties only her waiting files
//   F8  the wiring: App sends waiting files after sign-in and when the network returns, a sign-out counts them as unsaved and drops them only once it goes through
//   F9  Download everything: her files are fetched into files/ under their own names (never two the same), a download over 200 MB is split into more than one archive, and one that cannot be fetched fails the whole
// Mutants (each asserted to have LANDED and to turn its own check red): MF4 an offline file is dropped; MF6 every writer's files are sent; MF9 no split.
// Run: node apps/desktop/scripts/harness/stored-files-client-unit.mjs
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const src = (rel) => { const u = new URL(`../../src/${rel}`, import.meta.url); return existsSync(u) ? lf(readFileSync(u, 'utf8')) : null; };
const TS_OPTS = { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } };
function load(text, stubs = {}) {
  const out = ts.transpileModule(text, TS_OPTS).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { if (p in stubs) return stubs[p]; throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const J = (v) => JSON.stringify(v);
const MB = 1024 * 1024;

const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10, 0, 0, 0, 0]);
const png = (n = 100) => { const b = new Uint8Array(n); b.set(PNG); return new Blob([b], { type: 'image/png' }); };
const pdf = (n = 100) => new Blob([new Uint8Array(n).fill(37)], { type: 'application/pdf' });

function world({ user = 'u-a', answers = [] } = {}) {
  const state = { user, sent: [], shrunk: [], box: new Map(), ids: 0, answers: [...answers], urls: 0 };
  const deps = {
    user: () => state.user,
    newId: () => `0000000-test-id-${++state.ids}`,
    box: {
      async put(r) { state.box.set(r.id, r); },
      async get(id) { return state.box.get(id) ?? null; },
      async remove(id) { state.box.delete(id); },
      async all() { return [...state.box.values()]; },
    },
    async shrink(blob) { state.shrunk.push(blob.size); return { blob: new Blob([PNG, new Uint8Array(20)], { type: 'image/webp' }) }; },
    async fetch(url, init = {}) {
      const body = init.body ? new Uint8Array(await init.body.arrayBuffer()) : null;
      state.sent.push({ url, method: init.method ?? 'GET', headers: init.headers ?? {}, credentials: init.credentials, length: body ? body.length : 0 });
      const a = state.answers.length ? state.answers.shift() : 201;
      if (a === 'offline') throw new Error('offline');
      return { ok: a >= 200 && a < 300, status: a };
    },
    objectUrl: () => `blob:test-${++state.urls}`,
  };
  return { state, deps };
}

const NAMES = {
  F1: 'F1 signed out: nothing is kept or sent',
  F2: 'F2 a picture is shrunk first; another file goes as it is; over 10 MB is refused before anything is sent',
  F3: 'F3 PUT /api/file/<id> as bytes, name and type in headers, credentials included; the ref is file:<id>',
  F4: 'F4 offline it waits on the device and is sent later, once; until then its address is the device copy',
  F5: 'F5 refused for good: nothing is left waiting, and the answer says why',
  F6: 'F6 only her own waiting files are sent or counted',
  F7: 'F7 remove drops the copy and asks the server; a sign-out drops only hers',
  F10: 'F10 a waiting file that is then refused for room stays on the device and goes once there is room',
};

async function suite(text) {
  const R = {};
  let M = null; let why = '';
  try { M = load(text); } catch (e) { why = String(e.message).slice(0, 160); }
  const run = async (k, fn) => { if (!M || !M.createFiles) { R[k] = { pass: false, detail: 'src/store/filesCore.ts missing ' + why }; return; } try { R[k] = await fn(); } catch (e) { R[k] = { pass: false, detail: 'THREW ' + String(e.message).slice(0, 200) }; } };

  await run('F1', async () => {
    const { state, deps } = world({ user: null }); const F = M.createFiles(deps);
    const r = await F.addFile(png(), 'a.png');
    return { pass: r.ok === false && r.why === 'signed-out' && state.sent.length === 0 && state.box.size === 0, detail: J({ r, sent: state.sent.length }) };
  });
  await run('F2', async () => {
    const { state, deps } = world(); const F = M.createFiles(deps);
    const a = await F.addFile(png(5 * MB), 'big.png'); const b = await F.addFile(pdf(300), 'a.pdf');
    const c = await F.addFile(pdf(10 * MB + 1), 'huge.pdf'); const d = await F.addFile(png(10 * MB + 1), 'huge.png'); const e = await F.addFile(new Blob([]), 'none');
    return { pass: a.ok && a.type === 'image/webp' && a.size === 32 && b.ok && b.size === 300 && J(state.shrunk) === J([5 * MB]) && J(state.sent.map((s) => s.length)) === J([32, 300]) && c.why === 'too-large' && d.why === 'too-large' && e.why === 'unreadable', detail: J({ a, b, c, d, e, shrunk: state.shrunk }) };
  });
  await run('F3', async () => {
    const { state, deps } = world(); const F = M.createFiles(deps);
    const r = await F.addFile(pdf(), 'Notes — María & co.pdf');
    const s = state.sent[0];
    return { pass: r.ok && r.waiting === false && r.ref === 'file:0000000-test-id-1' && s.url === '/api/file/0000000-test-id-1' && s.method === 'PUT' && s.credentials === 'include'
      && s.headers['Content-Type'] === 'application/octet-stream' && s.headers['X-File-Name'] === encodeURIComponent('Notes — María & co.pdf') && s.headers['X-File-Type'] === 'application/pdf' && state.box.size === 0
      && M.fileIdOf(r.ref) === '0000000-test-id-1' && M.fileIdOf('file:../x') === null && M.fileIdOf('http://x') === null && (await F.fileUrl(r.ref)) === '/api/file/0000000-test-id-1', detail: J({ r, s }) };
  });
  await run('F4', async () => {
    const out = [];
    for (const answer of ['offline', 503, 429, 401]) {
      const { state, deps } = world({ answers: [answer, answer, 201] }); const F = M.createFiles(deps);
      const r = await F.addFile(pdf(), 'a.pdf');
      const url = await F.fileUrl(r.ref); const n1 = F.waitingNow();
      await F.sendWaiting(); const n2 = F.waitingNow();   // still failing
      await Promise.all([F.sendWaiting(), F.sendWaiting()]); const n3 = F.waitingNow();   // goes, once
      const after = await F.fileUrl(r.ref);
      out.push({ answer, ok: r.ok && r.waiting === true, url: /^blob:/.test(url), n: [n1, n2, n3], puts: state.sent.length, after: after === `/api/file/${M.fileIdOf(r.ref)}` || after === url });
    }
    return { pass: out.every((o) => o.ok && o.url && J(o.n) === J([1, 1, 0]) && o.puts === 3 && o.after), detail: J(out) };
  });
  await run('F5', async () => {
    const out = [];
    for (const [status, why] of [[413, 'too-large'], [507, 'full'], [415, 'unreadable'], [400, 'unreadable'], [409, 'failed']]) {
      const { state, deps } = world({ answers: [status] }); const F = M.createFiles(deps);
      const r = await F.addFile(pdf(), 'a.pdf');
      out.push({ status, why: r.why, ok: r.ok === false && r.why === why && state.box.size === 0 && F.waitingNow() === 0 });
    }
    return { pass: out.every((o) => o.ok), detail: J(out) };
  });
  await run('F6', async () => {
    const { state, deps } = world({ answers: ['offline', 'offline'] }); const F = M.createFiles(deps);
    await F.addFile(pdf(), 'a.pdf');
    state.user = 'u-b'; await F.refresh(); const bSees = F.waitingNow();
    await F.addFile(pdf(), 'b.pdf');
    state.sent.length = 0; await F.sendWaiting();
    const sentFor = state.sent.map((s) => s.url);
    return { pass: bSees === 0 && J(sentFor) === J(['/api/file/0000000-test-id-2']) && state.box.size === 1 && [...state.box.values()][0].user === 'u-a', detail: J({ bSees, sentFor, left: state.box.size }) };
  });
  await run('F7', async () => {
    const { state, deps } = world({ answers: ['offline', 'offline', 200, 'offline'] }); const F = M.createFiles(deps);
    const r = await F.addFile(pdf(), 'a.pdf');
    state.user = 'u-b'; await F.addFile(pdf(), 'b.pdf');
    state.user = 'u-a'; state.sent.length = 0;
    const gone = await F.removeFile(r.ref);
    const asked = state.sent.map((s) => `${s.method} ${s.url}`);
    await F.addFile(pdf(), 'c.pdf');   // offline: waits
    await F.dropWaiting('u-a');
    return { pass: gone === true && J(asked) === J(['DELETE /api/file/0000000-test-id-1']) && state.box.size === 1 && [...state.box.values()][0].user === 'u-b' && F.waitingNow() === 0, detail: J({ gone, asked, left: [...state.box.values()].map((x) => x.user) }) };
  });
  await run('F10', async () => {
    const { state, deps } = world({ answers: ['offline', 507, 507, 201] }); const F = M.createFiles(deps);
    const r = await F.addFile(pdf(), 'a.pdf');
    await F.sendWaiting(); const n1 = F.waitingNow(); await F.sendWaiting(); const n2 = F.waitingNow();   // refused for room, twice
    const url = await F.fileUrl(r.ref);
    await F.sendWaiting(); const n3 = F.waitingNow();   // room again
    return { pass: r.ok && r.waiting === true && J([n1, n2, n3]) === J([1, 1, 0]) && /^blob:/.test(url) && state.sent.length === 4, detail: J({ n: [n1, n2, n3], url, puts: state.sent.length, left: state.box.size }) };
  });
  return R;
}

const real = src('store/filesCore.ts') || '';
const R = await suite(real);
for (const k of Object.keys(NAMES)) ok(NAMES[k], R[k] && R[k].pass, R[k] && R[k].detail);

{
  const app = src('App.tsx') || ''; const files = src('store/files.ts') || '';
  const w = {
    sendsAfterSignIn: (app.match(/startFiles\(\)/g) || []).length >= 2,
    online: /addEventListener\('online'/.test(files),
    counted: /const waiting = await waitingFilesAfterSending\(\);/.test(app) && /count: attempt\.count \+ waiting,/.test(app) && /if \(waiting > 0\) \{ showLogoutBlock\(/.test(app),
    // PARKED, verbatim (TRUST piece D, Dec 5: the wipe names who is leaving, resetLocalData(leaving); the old anchor found nothing, so the order held only by accident):
    // dropped: /dropWaitingFiles\(/.test(app) && app.indexOf('dropWaitingFiles(') > app.indexOf('resetLocalData();'),
    dropped: /dropWaitingFiles\(/.test(app) && app.indexOf('resetLocalData(') > 0 && app.indexOf('dropWaitingFiles(') > app.indexOf('resetLocalData('),
  };
  ok('F8 the wiring: sent after sign-in and when the network returns, counted as unsaved at sign-out, dropped only once it goes through', Object.values(w).every(Boolean), w);
}

// F9 - the download
const archives = (text) => load(text, { './zipStore': load(src('store/zipStore.ts') || '') });
async function download(text) {
  const M = archives(text);
  const rows = [
    { id: 'aaaaaaaa1', name: 'map.png', size: 120 * MB }, { id: 'aaaaaaaa2', name: 'map.png', size: 90 * MB }, { id: 'aaaaaaaa3', name: '../x.pdf', size: 10 * MB },
  ];
  const plan = M.planArchives(rows, 200 * MB);
  return plan.map((group) => group.map((r) => r.id));
}
{
  let detail = ''; let pass = false;
  const exportSrc = src('store/fileArchives.ts') || '';
  try {
    const M = archives(exportSrc);
    const plan = await download(exportSrc);
    const names = M.fileEntryNames([{ name: 'map.png' }, { name: 'map.png' }, { name: '../x.pdf' }, { name: '' }]);
    const act = src('store/accountExport.ts') || '';
    const w = { plan: J(plan) === J([['aaaaaaaa1'], ['aaaaaaaa2', 'aaaaaaaa3']]), names: J(names) === J(['files/map.png', 'files/map (2).png', 'files/-x.pdf', 'files/Untitled']),
      fetched: /\/api\/file\//.test(act) && /planArchives\(/.test(act) && /return 'failed'/.test(act.slice(act.indexOf('/api/file/'))) };
    pass = Object.values(w).every(Boolean); detail = J({ w, plan, names });
  } catch (e) { detail = 'THREW ' + String(e.message).slice(0, 200); }
  ok('F9 Download everything puts her files in files/, never two names the same, splits past 200 MB, and fails whole if one cannot be fetched', pass, detail);
}

const mutants = [
  ['MF4', 'F4', "if (verdict === 'wait') return { sent: false };", "if (verdict === 'wait') { await deps.box.remove(record.id); return { sent: false }; }"],
  ['MF6', 'F6', 'const mine = (r: Waiting) => r.user === deps.user();', 'const mine = (r: Waiting) => !!r;'],
];
for (const [name, target, from, to] of mutants) {
  const landed = real.includes(from);
  const M = landed ? await suite(real.replace(from, to)) : {};
  ok(`${name} (mutant) turns ${target} red (LANDED)`, landed && M[target] && M[target].pass === false, landed ? (M[target] || {}).detail : 'anchor not found');
}
{
  const exportSrc = src('store/fileArchives.ts') || '';
  const from = 'if (group.length && total + row.size > limit) {'; const landed = exportSrc.includes(from);
  let red = false;
  if (landed) { try { red = (await download(exportSrc.replace(from, 'if (false) {'))).length === 1; } catch { red = false; } }
  ok('MF9 (mutant) no split turns F9 red (LANDED)', landed && red, landed ? '' : 'anchor not found');
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `\n      ${String(c.detail).slice(0, 700)}`}`);
const EXPECTED = 13;
const failed = checks.filter((c) => !c.pass).length;
const pass = checks.length === EXPECTED && failed === 0;
console.log(pass ? `\nSTORED-FILES-CLIENT-UNIT VERIFY: PASS (${checks.length} checks)` : `\nSTORED-FILES-CLIENT-UNIT VERIFY: FAIL - ${failed}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
