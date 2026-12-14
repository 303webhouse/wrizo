// TRUST S6a, THE TUTOR'S DAILY COUNT: THE ONE TOUCH ON THE LIVE TUTOR PATH (Fable, Dec 14, 9:31 am: "S6a is the only one that touches the live Tutor path: its own constant, its own full guards, and name it as its own tip so I can read tutor.ts's four places alone. A failed count must never delay or stop an ask; prove that with the route").
// BROWSERLESS, SERVER ONLY, NO KEY: the real routes (apps/server/src/tutor.ts) run against a stand-in model on localhost, with a RECORDING counter set through setTutorCounter(fn). Nothing here reaches a database.
// What tutor.ts does is small: when a call the daily budgets let through is made it says "asked"; when a budget refuses it says "stopped"; each time with that one word and nothing else (no account, no words, no model).
//   TC1  with no counter set (as shipped) the Tutor answers as before and nothing is counted
//   TC2  one chat ask: exactly ["asked"], and the counter is handed that one word and nothing else
//   TC3  one sprint ask: exactly ["asked"]
//   TC4  the per-person budget: the ask over it is 429 and counts "stopped"
//   TC5  the whole-app budget: the ask over it is 429 and counts "stopped" (the person's own budget had room)
//   TC6  a reply the guard sends back for a second call is a second "asked" (it is paid from the same budgets)
//   TC7  a bad request (400) counts nothing
//   TC8  a counter that throws never stops an ask; a counter that returns a rejected promise never stops it and leaves nothing unhandled; a counter that never answers never delays it
//   TC9  tutor.ts takes on no database or dashboard import for this: the count reaches it only by being handed in
// Mutants (each asserted to have LANDED and to turn its own check red): MC1 a refusal by the person's budget not counted; MC2 "asked" counted when the person's budget passes (before the whole-app one); MC3 the counter's throw let out; MC4 a rejected promise from the counter left unhandled.
// Run (from apps/desktop): node scripts/harness/tutor-count.mjs
import fs from 'node:fs';
import path from 'node:path';
import { loadServer, swap, findHandler, callRoute, SERVER_SRC } from '../../../server/scripts/tutor-eval/load-server.mjs';
import { startStandInModel } from '../../../server/scripts/tutor-eval/stand-in-model.mjs';

let fails = 0;
let checks = 0;
const ok = (cond, msg, detail = '') => { checks += 1; console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}${detail ? `  [${String(detail).slice(0, 360)}]` : ''}`); if (!cond) fails += 1; };
const J = (v) => JSON.stringify(v);
const GOOD = 'A reader may lose the thread at the second sentence. Which sentence carries the claim?\nRead: Part 1.';
const BODY = { messages: [{ role: 'writer', text: 'Where does this drag?' }] };
const NOTHING = { text: null, stop: 'max_tokens', thought: true };   // no text at all: the guard sends the route back for a second call

const model = await startStandInModel();
process.env.TUTOR_API_KEY = 'harness-key-not-real';
process.env.TUTOR_BASE_URL = `http://127.0.0.1:${model.port}`;
process.env.SESSION_SECRET = 'harness-secret';
process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgres://unused/unused';
delete process.env.TUTOR_DISABLED;
let unhandled = 0;
process.on('unhandledRejection', () => { unhandled += 1; });

// each run loads a fresh copy of tutor.ts (its budgets are in memory) with its own budgets
const load = ({ person = 500, whole = 5000, mutate } = {}) => {
  process.env.TUTOR_DAILY_BUDGET = String(person);
  process.env.TUTOR_GLOBAL_DAILY_BUDGET = String(whole);
  const s = loadServer(mutate ? { mutate: { 'tutor.ts': mutate } } : {});
  const mod = s.load('tutor.ts');
  return { s, mod, chat: findHandler(mod.tutorRouter, '/tutor/chat'), sprint: findHandler(mod.tutorRouter, '/tutor/sprint-prompt') };
};
const record = (m) => { const calls = []; const args = []; m.mod.setTutorCounter((...a) => { args.push(a.length); calls.push(a[0]); }); return { calls, args }; };
const finish = async () => {
  await model.close();
  console.log(fails === 0 ? `\nTUTOR-COUNT VERIFY: PASS (${checks} checks)` : `\nTUTOR-COUNT VERIFY: FAIL - ${fails}/${checks} failed`);
  process.exit(fails === 0 ? 0 : 1);
};

const TEXT = fs.readFileSync(path.join(SERVER_SRC, 'tutor.ts'), 'utf8').split('\r\n').join('\n');
let a = null;
try { a = load(); } catch (e) { ok(false, 'TC0 the Tutor loads', e.message); await finish(); }
if (typeof a.mod.setTutorCounter !== 'function') {
  ok(false, 'TC0 tutor.ts hands the count out through setTutorCounter(fn)', 'no such export yet');
  a.s.cleanup();
  await finish();
}

// ---- TC1: as shipped, nothing set ----
{ model.reset(); model.say(GOOD); const r = await callRoute(a.chat, BODY, 'u-1');
  ok(r.status === 200 && r.body && r.body.reply === GOOD, 'TC1 with no counter set the Tutor answers as before, and nothing throws', `${r.status} ${J(r.body).slice(0, 120)}`); }
a.s.cleanup();

// ---- TC2, TC3 ----
{ const m = load(); const rec = record(m);
  model.reset(); model.say(GOOD); const r = await callRoute(m.chat, BODY, 'u-2');
  ok(r.status === 200 && J(rec.calls) === J(['asked']) && J(rec.args) === J([1]), 'TC2 one chat ask counts exactly ["asked"], handed that one word and nothing else', `${r.status} ${J(rec.calls)} args=${J(rec.args)}`);
  model.reset(); model.say('Write about a door.'); rec.calls.length = 0;
  const s = await callRoute(m.sprint, { seen: [] }, 'u-2');
  ok(s.status === 200 && J(rec.calls) === J(['asked']), 'TC3 one sprint ask counts exactly ["asked"]', `${s.status} ${J(rec.calls)}`);
  m.s.cleanup(); }

// ---- TC4: the person's budget ----
{ const m = load({ person: 1 }); const rec = record(m);
  model.reset(); model.say(GOOD);
  const r1 = await callRoute(m.chat, BODY, 'u-4'); const r2 = await callRoute(m.chat, BODY, 'u-4');
  ok(r1.status === 200 && r2.status === 429 && J(rec.calls) === J(['asked', 'stopped']), 'TC4 the ask over the person\'s daily budget is 429 and counts "stopped"', `${r1.status} ${r2.status} ${J(rec.calls)}`);
  m.s.cleanup(); }

// ---- TC5: the whole-app budget ----
{ const m = load({ whole: 1 }); const rec = record(m);
  model.reset(); model.say(GOOD);
  const r1 = await callRoute(m.chat, BODY, 'u-5a'); const r2 = await callRoute(m.chat, BODY, 'u-5b');
  ok(r1.status === 200 && r2.status === 429 && J(rec.calls) === J(['asked', 'stopped']), 'TC5 the ask over the whole app\'s daily budget is 429 and counts "stopped" (the person\'s own had room)', `${r1.status} ${r2.status} ${J(rec.calls)}`);
  m.s.cleanup(); }

// ---- TC6: a second call is a second ask ----
{ const m = load(); const rec = record(m);
  model.reset(); model.say(NOTHING, GOOD);
  const r = await callRoute(m.chat, BODY, 'u-6');
  ok(r.status === 200 && model.requests.length === 2 && J(rec.calls) === J(['asked', 'asked']), 'TC6 an empty reply sends the route back for a second call: two model calls, two "asked"', `${r.status} calls=${model.requests.length} ${J(rec.calls)}`);
  m.s.cleanup(); }

// ---- TC7: a bad request ----
{ const m = load(); const rec = record(m);
  const r = await callRoute(m.chat, { messages: 'not a list' }, 'u-7');
  ok(r.status === 400 && rec.calls.length === 0, 'TC7 a bad request is 400 and counts nothing', `${r.status} ${J(rec.calls)}`);
  m.s.cleanup(); }

// ---- TC8: a count never stops or delays an ask ----
{ const m = load();
  m.mod.setTutorCounter(() => { throw new Error('the count is broken'); });
  model.reset(); model.say(GOOD);
  const r1 = await callRoute(m.chat, BODY, 'u-8a');
  m.mod.setTutorCounter(() => Promise.reject(new Error('rejected')));
  const r2 = await callRoute(m.chat, BODY, 'u-8b');
  m.mod.setTutorCounter(() => new Promise(() => {}));
  const t0 = Date.now(); const r3 = await callRoute(m.chat, BODY, 'u-8c', 3000); const ms = Date.now() - t0;
  await new Promise((r) => setTimeout(r, 50));
  ok(r1.status === 200 && r1.body.reply === GOOD && r2.status === 200 && r2.body.reply === GOOD && r3.status === 200 && ms < 2000 && unhandled === 0,
    'TC8 a counter that throws, one that rejects, and one that never answers: each ask still answers, none is delayed, nothing is left unhandled', `${r1.status} ${r2.status} ${r3.status} ms=${ms} unhandled=${unhandled}`);
  m.s.cleanup(); }

// ---- TC9: nothing new is imported ----
{ const imports = [...TEXT.matchAll(/^import .* from '([^']+)'/gm)].map((x) => x[1]);
  const bare = TEXT.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  ok(!imports.some((i) => /db|dash|tutorCount|pool/i.test(i)) && !/\bpool\b/.test(bare), 'TC9 tutor.ts imports no database and no dashboard file: the count reaches it only by being handed in', J(imports)); }

// ---- mutants ----
const mutantRun = async (name, mutate, scenario) => {
  let m;
  try { m = load({ ...scenario.opts, mutate }); } catch (e) { ok(name, false, 'the anchor was not found: ' + String(e.message).slice(0, 100)); return; }
  let red = false;
  try { red = (await scenario.run(m)) === true; } catch (e) { red = true; } finally { m.s.cleanup(); }
  ok(name, red, 'the mutant was not caught');
};
await mutantRun('MC1 (mutant) a refusal by the person\'s budget not counted: TC4 turns red',
  swap("if (entry.count >= env.tutorDailyBudget) { countTutor('stopped'); return false; }", 'if (entry.count >= env.tutorDailyBudget) return false;'),
  { opts: { person: 1 }, run: async (m) => { const rec = record(m); model.reset(); model.say(GOOD); await callRoute(m.chat, BODY, 'm1'); await callRoute(m.chat, BODY, 'm1'); return J(rec.calls) !== J(['asked', 'stopped']); } });
await mutantRun('MC2 (mutant) "asked" counted when the person\'s budget passes, before the whole app\'s: TC5 turns red',
  swap('dailyTutorUsage.set(userId, { day, count: 1 });\n    return true;', "dailyTutorUsage.set(userId, { day, count: 1 });\n    countTutor('asked');\n    return true;"),
  { opts: { whole: 1 }, run: async (m) => { const rec = record(m); model.reset(); model.say(GOOD); await callRoute(m.chat, BODY, 'm2a'); await callRoute(m.chat, BODY, 'm2b'); return J(rec.calls) !== J(['asked', 'stopped']); } });
await mutantRun('MC3 (mutant) the counter\'s throw let out: TC8 turns red',
  swap('} catch { /* a count never stops an ask */ }', '} finally { /* mutant */ }'),
  { opts: {}, run: async (m) => { m.mod.setTutorCounter(() => { throw new Error('broken'); }); model.reset(); model.say(GOOD); const r = await callRoute(m.chat, BODY, 'm3'); return r.status !== 200; } });
await mutantRun('MC4 (mutant) a rejected promise from the counter left unhandled: TC8 turns red',
  swap("if (r && typeof r.catch === 'function') r.catch(() => {});", ''),
  { opts: {}, run: async (m) => { const before = unhandled; m.mod.setTutorCounter(() => Promise.reject(new Error('rejected'))); model.reset(); model.say(GOOD); await callRoute(m.chat, BODY, 'm4'); await new Promise((r) => setTimeout(r, 80)); return unhandled > before; } });

await finish();
