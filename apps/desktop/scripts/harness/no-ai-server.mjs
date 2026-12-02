// BROWSERLESS CHECK for THE "NO AI" SWITCH, THE SERVER'S HALF (TUTOR-B; PANEL D6, Nick's yes Dec 1, 2:10 pm: "the No AI switch in Settings, saved with the account. When it's on, no text of
// hers goes to any AI"). The switch is the preference fact `noAi: { on, at }` in users.prefs (no new column). The one place the model is reached is tutor.ts's two routes, so the guarantee
// is a gate in front of them (apps/server/src/noAiGate.ts, mounted in index.ts): a signed-in writer whose record says on gets the EXISTING `{ configured: false }` answer, and the model
// is never called and her notes on file are never read. The REAL gate and the REAL routes are run (transpiled, the item215 pattern) against a stand-in model on localhost.
//   NA1  on: POST /tutor/chat and POST /tutor/sprint-prompt answer { configured: false }, the gate does not pass them on, and the model receives nothing
//   NA2  off, never set, or `on` false: both pass through to the real routes and the model is asked
//   NA3  only those two doors are gated: her notes' own routes, sync and the rest pass untouched even when she is on
//   NA4  a failed read of her record is treated as on (closed, never open): nothing goes to the model
//   NA5  not signed in: passed on (requireAuth answers it); the gate reads no record for nobody
//   NA6  index.ts mounts the gate before the Tutor's router
//   MUT1 the gate passes everything: NA1 goes RED
//   MUT2 a failed read passes on: NA4 goes RED
//   NA7  through Express itself: every spelling of either door (a trailing slash, another case, a query) is gated the same (Fable, Dec 1, 10:19 pm)
//   MUT3 the sprint door left off the list: NA1 goes RED
//   MUT4 the path compared exactly: NA7 goes RED
// RED on the tree without the gate. Run (from apps/desktop): node scripts/harness/no-ai-server.mjs
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const SERVER = path.resolve(here, '..', '..', '..', 'server');
const SERVER_SRC = path.join(SERVER, 'src');
let fails = 0;
let checks = 0;
const ok = (cond, msg, detail = '') => { checks += 1; console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}${detail ? `  [${String(detail).slice(0, 600)}]` : ''}`); if (!cond) fails += 1; };
const verdict = () => { console.log(fails === 0 ? `\nNO-AI-SERVER VERIFY: PASS (${checks} checks)` : `\nNO-AI-SERVER VERIFY: FAIL - ${fails}/${checks} failed`); };

const gateFile = path.join(SERVER_SRC, 'noAiGate.ts');
if (!fs.existsSync(gateFile)) {
  ok(false, 'NA1..NA6 the gate apps/server/src/noAiGate.ts exists');
  verdict();
  process.exit(1);
}

// ---- the stand-in model (an Anthropic-format endpoint on localhost) ----
const seenRequests = [];
const model = http.createServer((req, res) => {
  let b = '';
  req.on('data', (c) => { b += c; });
  req.on('end', () => {
    try { seenRequests.push(JSON.parse(b)); } catch { seenRequests.push(null); }
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify({ id: 'msg_1', type: 'message', role: 'assistant', model: 'stand-in', content: [{ type: 'text', text: 'Write about the last door you walked through.' }], stop_reason: 'end_turn', stop_sequence: null, usage: { input_tokens: 10, output_tokens: 10 } }));
  });
});
await new Promise((r) => model.listen(0, '127.0.0.1', r));
const port = model.address().port;
process.env.TUTOR_API_KEY = 'harness-key-not-real';
process.env.TUTOR_BASE_URL = `http://127.0.0.1:${port}`;
process.env.TUTOR_DAILY_BUDGET = '60';
process.env.SESSION_SECRET = 'harness-secret';
process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgres://unused/unused';

const svRequire = createRequire(path.join(SERVER, 'package.json'));
const svTs = svRequire('typescript');
let n = 0;
function load(mutateGate) {
  const tmp = path.join(SERVER, `.no-ai-scratch-${n++}`);
  fs.rmSync(tmp, { recursive: true, force: true });
  fs.mkdirSync(tmp, { recursive: true });
  const put = (rel, text) => {
    const out = svTs.transpileModule(text, { compilerOptions: { module: svTs.ModuleKind.CommonJS, target: svTs.ScriptTarget.ES2020, esModuleInterop: true } }).outputText;
    fs.writeFileSync(path.join(tmp, rel.replace(/\.ts$/, '.js')), out);
  };
  for (const rel of ['env.ts', 'asyncHandler.ts', 'logSafe.ts', 'tutorPrompts.ts', 'tutorGuard.ts', 'tutor.ts']) put(rel, fs.readFileSync(path.join(SERVER_SRC, rel), 'utf8'));
  fs.writeFileSync(path.join(tmp, 'tutorNotes.js'), 'exports.notesForAsk = async () => [];\r\n');
  fs.writeFileSync(path.join(tmp, 'tutorNotesRoutes.js'), 'exports.sqlNotesStore = {};\r\n');
  fs.writeFileSync(path.join(tmp, 'auth.js'), 'exports.requireAuth = (req, res, next) => next();\r\n');
  fs.writeFileSync(path.join(tmp, 'rateLimit.js'), 'exports.rateLimit = () => (req, res, next) => next();\r\n');
  let gate = fs.readFileSync(gateFile, 'utf8');
  if (mutateGate) gate = mutateGate(gate);
  put('noAiGate.ts', gate);
  return { tutor: svRequire(path.join(tmp, 'tutor.js')), gate: svRequire(path.join(tmp, 'noAiGate.js')), tmp };
}
const findHandler = (router, routePath) => {
  for (const layer of router.stack) if (layer.route && layer.route.path === routePath && layer.route.methods.post) { const s = layer.route.stack; return s[s.length - 1].handle; }
  return null;
};
const mutate = (from, to) => (src) => { if (!src.includes(from)) throw new Error(`mutant anchor missing: ${from.slice(0, 60)}`); return src.replace(from, to); };

/** One request through the gate, then (only if the gate passes it on) through the real route. */
async function through(L, store, method, p, userId, body = { seen: [] }) {
  const req = { method, path: p, body, session: userId ? { userId } : {} };
  const res = { statusCode: 200, body: undefined };
  let finish;
  const done = new Promise((r) => { finish = r; });
  res.status = (c) => { res.statusCode = c; return res; };
  res.json = (b) => { res.body = b; finish('answered'); return res; };
  let passed = false;
  const gate = L.gate.makeNoAiGate(store);
  await gate(req, res, () => { passed = true; finish('passed'); });
  const first = await Promise.race([done, new Promise((r) => setTimeout(() => r('timeout'), 4000))]);
  if (first !== 'passed') return { passed: false, status: res.statusCode, body: res.body };
  const handler = findHandler(L.tutor.tutorRouter, p);
  if (!handler) return { passed: true, status: 404, body: undefined };
  const res2 = { statusCode: 200, body: undefined };
  let finish2;
  const done2 = new Promise((r) => { finish2 = r; });
  res2.status = (c) => { res2.statusCode = c; return res2; };
  res2.json = (b) => { res2.body = b; finish2(); return res2; };
  handler({ body, session: { userId: userId || 'nobody' } }, res2, () => finish2());
  await Promise.race([done2, new Promise((r) => setTimeout(r, 8000))]);
  return { passed, status: res2.statusCode, body: res2.body };
}
const storeOf = (prefs, log = []) => ({ async getPrefs(id) { log.push(id); if (prefs instanceof Error) throw prefs; return prefs; } });
const STAMP = '2026-12-01T20:00:00.000Z';
const ON = { noAi: { on: true, at: STAMP } };
const DOORS = [['/tutor/chat', { messages: [{ role: 'writer', text: 'How is my opening?' }] }], ['/tutor/sprint-prompt', { seen: [] }]];

const L = load();

// ---- NA1 ----
seenRequests.length = 0;
const on = [];
const reads = [];
for (const [p, body] of DOORS) on.push(await through(L, storeOf(ON, reads), 'POST', p, 'writer-1', body));
ok(on.every((r) => !r.passed && r.status === 200 && r.body && r.body.configured === false) && seenRequests.length === 0 && reads.length === 2 && reads.every((id) => id === 'writer-1'),
  'NA1 on: the chat and the sprint prompt answer { configured: false }, are not passed on, and the model receives nothing (read by her own id)', JSON.stringify({ on, modelCalls: seenRequests.length, reads }));

// ---- NA2 ----
seenRequests.length = 0;
const off = [];
for (const prefs of [null, {}, { noAi: { on: false, at: STAMP } }, { other: { on: true, at: STAMP } }]) {
  for (const [p, body] of DOORS) off.push(await through(L, storeOf(prefs), 'POST', p, 'writer-2', body));
}
ok(off.every((r) => r.passed && r.status === 200 && r.body && r.body.configured !== false) && seenRequests.length === off.length,
  'NA2 off, never set, or on:false (and another fact on): both doors pass through to the real routes and the model is asked', JSON.stringify({ n: off.length, modelCalls: seenRequests.length, off: off.map((r) => [r.passed, r.status]) }));

// ---- NA3 ----
const other = [];
const log3 = [];
for (const [m, p] of [['GET', '/tutor/notes'], ['POST', '/tutor/notes'], ['DELETE', '/tutor/notes'], ['POST', '/sync'], ['GET', '/prefs'], ['GET', '/tutor/chat'], ['GET', '/tutor/sprint-prompt']]) other.push((await through(L, storeOf(ON, log3), m, p, 'writer-3')).passed);
ok(other.every((x) => x === true) && log3.length === 0, 'NA3 only the two doors are gated: her notes\' routes, sync, prefs and a GET of either door pass untouched (and no record is read for them) even when she is on', JSON.stringify({ other, reads: log3.length }));

// ---- NA4 ----
seenRequests.length = 0;
const bad = [];
for (const [p, body] of DOORS) bad.push(await through(L, storeOf(new Error('the database is down')), 'POST', p, 'writer-4', body));
ok(bad.every((r) => !r.passed && r.body && r.body.configured === false) && seenRequests.length === 0, 'NA4 a failed read of her record is treated as on: closed, nothing goes to the model', JSON.stringify({ bad, modelCalls: seenRequests.length }));

// ---- NA5 ----
const log5 = [];
const anon = [];
for (const [p, body] of DOORS) anon.push(await through(L, storeOf(ON, log5), 'POST', p, null, body));
ok(anon.every((r) => r.passed) && log5.length === 0, 'NA5 not signed in: passed on for requireAuth to answer, and no record is read', JSON.stringify({ anon: anon.map((r) => r.passed), reads: log5.length }));

// ---- NA6 ----
const idx = fs.readFileSync(path.join(SERVER_SRC, 'index.ts'), 'utf8');
const gateAt = idx.search(/app\.use\(\s*'\/api'\s*,\s*noAiGate\s*\)/);
const tutorAt = idx.search(/app\.use\(\s*'\/api'\s*,\s*tutorRouter\s*\)/);
const authAt = idx.search(/app\.use\(sessionMiddleware\)/);
ok(gateAt > 0 && tutorAt > 0 && authAt > 0 && authAt < gateAt && gateAt < tutorAt, 'NA6 index.ts mounts the gate after the session and before the Tutor\'s router', JSON.stringify({ authAt, gateAt, tutorAt }));
// ---- NA7 ---- (Fable, Dec 1, 10:19 pm: Express matches "/tutor/chat/" and "/Tutor/Chat" to the same route, so the gate must read the path the way Express does; run through Express itself)
const express = svRequire('express');
const VARIANTS = ['/api/tutor/chat', '/api/tutor/chat/', '/api/Tutor/Chat', '/api/TUTOR/CHAT/', '/api/tutor/sprint-prompt', '/api/tutor/sprint-prompt/', '/api/tutor/Sprint-Prompt', '/api/tutor/chat?x=1', '/api/tutor/chat/?x=1'];
async function viaExpress(Lx, prefs) {
  const app = express();
  let hits = 0;
  app.use((req, _res, next) => { req.session = { userId: 'writer-7' }; next(); });
  app.use('/api', Lx.gate.makeNoAiGate(storeOf(prefs)));
  const stub = express.Router();
  stub.post('/tutor/chat', (_req, res) => { hits += 1; res.json({ reply: 'x' }); });
  stub.post('/tutor/sprint-prompt', (_req, res) => { hits += 1; res.json({ prompt: 'x' }); });
  app.use('/api', stub);
  const server = await new Promise((r) => { const s = app.listen(0, '127.0.0.1', () => r(s)); });
  const base = `http://127.0.0.1:${server.address().port}`;
  const out = [];
  for (const p of VARIANTS) {
    const before = hits;
    const r = await fetch(base + p, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
    out.push([p, r.status, hits - before]);
  }
  await new Promise((r) => server.close(r));
  return out;
}
const ctlOff = await viaExpress(L, null);
const ctlOn = await viaExpress(L, ON);
ok(ctlOff.every(([, s, h]) => s === 200 && h === 1) && ctlOn.every(([, s, h]) => s === 200 && h === 0),
  'NA7 through Express itself: with it off every spelling of either door (trailing slash, other case, a query) reaches the route; with it on none does, whatever the spelling', JSON.stringify({ off: ctlOff.map((r) => r[2]), on: ctlOn }));
fs.rmSync(L.tmp, { recursive: true, force: true });

// ---- mutants ----
seenRequests.length = 0;
const m1 = load(mutate('if (said) {', 'if (false) {'));
const r1 = await through(m1, storeOf(ON), 'POST', '/tutor/chat', 'writer-m1', DOORS[0][1]);
ok(r1.passed === true, 'MUT1 the gate passes everything: NA1 goes RED');
fs.rmSync(m1.tmp, { recursive: true, force: true });
const m2 = load(mutate('catch { said = true; }', 'catch { said = false; }'));
const r2 = await through(m2, storeOf(new Error('down')), 'POST', '/tutor/chat', 'writer-m2', DOORS[0][1]);
ok(r2.passed === true, 'MUT2 a failed read passes on: NA4 goes RED');
fs.rmSync(m2.tmp, { recursive: true, force: true });
const m3 = load(mutate("'/tutor/sprint-prompt'", "'/tutor/not-a-door'"));
const r3 = await through(m3, storeOf(ON), 'POST', '/tutor/sprint-prompt', 'writer-m3', DOORS[1][1]);
ok(r3.passed === true, 'MUT3 the sprint door left off the list: NA1 goes RED');
fs.rmSync(m3.tmp, { recursive: true, force: true });
const m4 = load(mutate('doorOf(req.path)', 'req.path'));
const r4 = await viaExpress(m4, ON);
ok(r4.some(([, , h]) => h > 0), 'MUT4 the path compared exactly, as before the mend: a trailing slash or another case reaches the route and NA7 goes RED');
fs.rmSync(m4.tmp, { recursive: true, force: true });

model.close();
verdict();
process.exit(fails === 0 ? 0 : 1);
