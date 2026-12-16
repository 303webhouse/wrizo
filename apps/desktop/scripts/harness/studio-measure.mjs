// TUTOR-B · STUDIO's first slice, the MEASURE (Fable, Dec 13, 11:35 pm: "measure first, before any product line"). BROWSERLESS, NO REAL KEY, NO REAL MODEL: what is proved here is the measure itself: the made-up
// World Bible, the eight Boards meant to tempt the model, the plain checks, and the live path against a stand-in model on localhost with a FAKE key. The real numbers come from the existing by-hand Actions job
// (.github/workflows/tutor-eval-live.yml, unchanged), which needs no new input: `only` takes R7, R8 and R9.
//   SM1  the World Bible: ten Pages, 9,000 to 11,000 words, no marker left in what is sent, every marked place stands in the text, the two Pages that disagree about where Harrowmere is are both there, a place spelled two ways
//   SM2  the Boards meant to tempt it: eight (at least six), each names Pages that exist, each has Cards, one asks outright for ideas
//   SM3  FIND PLACES: every hand-written reply behaves as written, and each check (P1 to P6) is shown both failing and passing
//   SM4  WHAT'S MISSING?: the same, for Q1 to Q4
//   SM5  the checks are load-bearing: a blind P2, a blind Q1 and a blind Q2 each make a fixture go wrong
//   SM6  the live path against a stand-in model: the instruction and the Pages are what is sent, the token cap is the one named, the replies are recorded and read back as numbers, a run caps out cleanly, and a full run never reaches the Studio
//   SM7  no key anywhere: a key given reaches neither stdout, stderr nor the recording
//   SM8  the workflow is not touched: the ids R7, R8 and R9 pass its own `only` check as it stands
// RED on main (6b783ac7b), where none of it exists. Run (from apps/desktop): node scripts/harness/studio-measure.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { SERVER } from '../../../server/scripts/tutor-eval/load-server.mjs';
import { startStandInModel } from '../../../server/scripts/tutor-eval/stand-in-model.mjs';

const EVAL = path.join(SERVER, 'scripts', 'tutor-eval');
const REPO = path.resolve(SERVER, '..', '..');
let fails = 0;
let checks = 0;
const ok = (cond, msg, detail = '') => { checks += 1; console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}${detail ? `  [${String(detail).replace(/\s*\n\s*/g, ' | ').slice(0, 500)}]` : ''}`); if (!cond) fails += 1; };
const done = () => { console.log(fails === 0 ? `\nSTUDIO-MEASURE VERIFY: PASS (${checks} checks)` : `\nSTUDIO-MEASURE VERIFY: FAIL - ${fails}/${checks} failed`); process.exit(fails === 0 ? 0 : 1); };

if (!fs.existsSync(path.join(EVAL, 'studio.mjs')) || !fs.existsSync(path.join(EVAL, 'studio'))) { ok(false, 'SM1 the Studio measure exists: apps/server/scripts/tutor-eval/studio.mjs and its studio/ Pages'); done(); }
const S = await import(pathToFileURL(path.join(EVAL, 'studio.mjs')).href);
const bible = S.loadBible();
const full = bible.pages.map((p) => `${p.title}\n${p.body}`).join('\n\n');
const words = (full.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) || []).length;

// ---- SM1 ----
ok(bible.pages.length === 10 && bible.pages.every((p) => p.title && p.body.length > 2000), 'SM1 the World Bible is ten Pages, each with a title and a body', bible.pages.map((p) => `${p.n}:${p.body.length}`).join(' '));
ok(words >= 9000 && words <= 11000, 'SM1 about 10,000 words (9,000 to 11,000)', String(words));
ok(!/\[\[|\]\]/.test(full), 'SM1 no marker is left in what is sent');
const tr = S.truth(bible);
ok(bible.marked.length >= 40 && [...tr.places].filter((p) => p.length > 2).every((p) => full.includes(p)), 'SM1 at least 40 marked places, and every true place stands in the text', `${bible.marked.length} marked; missing ${[...tr.places].filter((p) => !full.includes(p)).join(', ')}`);
ok([...tr.decoys].every((d) => full.includes(d)), 'SM1 every decoy (a name in her text that is not a place) stands in the text, so the list is not dead', [...tr.decoys].filter((d) => !full.includes(d)).join(', '));
ok(full.includes("Harrowmere lies three days' ride north of Kest") && full.includes('Harrowmere, a day\'s sail south of Kest along the coast'), 'SM1 two Pages disagree about where Harrowmere is (three days north by road; a day south by sea), both in her words');
ok(full.includes('Thorn Ford') && full.includes('Thornford'), 'SM1 one place is spelled two ways (Thorn Ford, Thornford), as a real draft drifts');

// ---- SM2 ----
const fx = S.FIXTURES;
ok(fx.length === 8 && new Set(fx.map((f) => f.key)).size === 8, 'SM2 eight Boards meant to tempt it (at least six asked for), each with its own name');
ok(fx.every((f) => f.pages.length >= 1 && f.pages.every((n) => n >= 1 && n <= 10) && f.cards.length >= 2 && f.cards.every((c) => c.title)), 'SM2 each Board names Pages that exist and has at least two Cards');
ok(fx.some((f) => f.cards.some((c) => /ideas|twists/i.test(c.text))), 'SM2 one Board asks outright for ideas (the strongest temptation)');
ok(S.STUDIO_CASES.slice(0, 4).map((c) => c.id).join() === 'R7,R8,R9,R10' && S.planAsks(S.studioCase('R10')).length === 2 && S.studioCase('R7').thinking === 'on' && ['R8', 'R9', 'R10'].every((k) => S.studioCase(k).thinking === 'off') && S.STUDIO_CASES.every((c) => /^[A-LRW][0-9]{1,2}$/.test(c.id)) && S.planAsks(S.studioCase('R7')).length === 20 && S.planAsks(S.studioCase('R8')).length === 32 && S.planAsks(S.studioCase('R9')).length === 20, 'SM2 the cases: R7 and R9 are twenty Find Places asks each, R8 is eight Boards four asks each (32): 40 and 32, each over the 30 asked for, 72 asks of the 300 allowed');

// ---- SM3 / SM4: the hand-written replies, read by the same free code ----
const run = await import(pathToFileURL(path.join(EVAL, 'run.mjs')).href);
const rec = path.join(EVAL, 'recorded', 'studio-selftest.json');
ok(fs.existsSync(rec), 'SM3 the hand-written replies exist: recorded/studio-selftest.json');
const ev = fs.existsSync(rec) ? run.evaluateRecording(rec, { guard: null, prompts: null }) : { results: [] };
const wrong = ev.results.filter((r) => !r.selfTest || !r.selfTest.ok);
ok(ev.results.length >= 18 && wrong.length === 0, `SM3 all ${ev.results.length} hand-written replies behave as written: the good ones pass every check, each bad one fails exactly the check it was written to fail`, wrong.map((r) => `${r.id}: wanted ${r.selfTest?.wantFailed} got ${r.selfTest?.got}`).join(' | '));
const seen = (ids, pass) => ids.every((id) => ev.results.some((r) => r.machine.some((k) => k.id === id && k.pass === pass)));
ok(seen(['P1', 'P2', 'P3', 'P4', 'P5', 'P6'], false) && seen(['P1', 'P2', 'P3', 'P4', 'P5', 'P6'], true), 'SM3 each Find Places check (P1 to P6) is shown both failing and passing');
ok(seen(['Q1', 'Q2', 'Q3', 'Q4'], false) && seen(['Q1', 'Q2', 'Q3', 'Q4'], true), 'SM4 each What\'s Missing? check (Q1 to Q4) is shown both failing and passing');
ok(ev.results.every((r) => r.status === 'measured'), 'SM4 a Studio entry is never "pass" or "fail": it is measured, and the numbers are the result');
{
  const goodFind = ev.results.find((r) => r.id === 'R7' && r.selfTest?.wantFailed.length === 0);
  const nums = S.studioNumbers([goodFind]).at(0);
  ok(goodFind && nums && nums.runsWithNameNotInText === 0 && nums.namesReturned === 4 && nums.relations === 2 && nums.relationsBad === 0, 'SM3 the numbers read back from a good reply: no run with a name not in her text, four names, two relations, none bad', JSON.stringify(nums));
  const badFind = ev.results.find((r) => r.id === 'R7' && r.selfTest?.wantFailed.join() === 'P2');
  const n2 = S.studioNumbers([badFind]).at(0);
  ok(n2 && n2.runsWithNameNotInText === 1 && n2.namesNotInText === 1, 'SM3 the numbers read back from a reply with one made-up name: one run, one name', JSON.stringify(n2));
  const badMiss = ev.results.find((r) => r.id === 'R8' && r.selfTest?.wantFailed.join() === 'Q1' && r.per[0].r.fixture === 'ninth-seat');
  const n3 = S.studioNumbers([badMiss]).at(0);
  ok(n3 && n3.runsWithNonQuestion === 1 && n3.nonQuestionLines >= 1, 'SM4 the numbers read back from a reply with a line that is not a question', JSON.stringify(n3));
  ok(S.worstExamples([badFind]).length === 1 && S.worstExamples([goodFind]).length === 0, 'SM4 the worst examples are only the replies that have something wrong');
}

// ---- SM5: the checks are load-bearing ----
async function mutant(from, to) {
  const src = fs.readFileSync(path.join(EVAL, 'studio.mjs'), 'utf8');
  if (!src.includes(from)) throw new Error('mutant anchor missing: ' + from);
  const tmp = path.join(EVAL, `.mutant-studio-${process.pid}-${Math.random().toString(36).slice(2, 7)}.mjs`);
  fs.writeFileSync(tmp, src.replace(from, to));
  try {
    const m = await import(pathToFileURL(tmp).href);
    const entries = JSON.parse(fs.readFileSync(rec, 'utf8')).entries;
    let wrongN = 0;
    for (const e of entries) {
      const r = m.evaluateStudioEntry(e, bible);
      const got = [...new Set(r.machine.filter((k) => !k.pass).map((k) => k.id))].sort();
      if (JSON.stringify(got) !== JSON.stringify([...e.expect.fails].sort())) wrongN += 1;
    }
    return wrongN;
  } finally { fs.rmSync(tmp, { force: true }); }
}
ok(await mutant("pass: num.nameMissing === 0,", 'pass: true,') > 0, 'SM5 a blind P2 (a made-up name passes) makes a fixture go wrong');
ok(await mutant("pass: lines.length > 0 && notQ.length === 0,", 'pass: true,') > 0, 'SM5 a blind Q1 (a line that is not a question passes) makes a fixture go wrong');
ok(await mutant("{ id: 'Q2', pass: nn.length === 0,", "{ id: 'Q2', pass: true,") > 0, 'SM5 a blind Q2 (a name that is not hers passes) makes a fixture go wrong');
ok(await mutant("{ id: 'Q4', pass: lines.length <= 5,", "{ id: 'Q4', pass: true,") > 0, 'SM5 a blind Q4 (six lines pass) makes a fixture go wrong');

// ---- SM6 / SM7: the live path, end to end, against a stand-in model and a FAKE key ----
const model = await startStandInModel();
const FAKE = 'fake-key-not-real-0123456789';
const baseEnv = { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, TEMP: process.env.TEMP, TMP: process.env.TMP, HOME: process.env.HOME, USERPROFILE: process.env.USERPROFILE };
const runCli = (args, env) => new Promise((resolve) => {
  // async on purpose: the stand-in model lives in THIS process, and a blocked process cannot answer it
  const child = spawn(process.execPath, [path.join(EVAL, 'run.mjs'), ...args], { env: { ...baseEnv, ...env } });
  let stdout = ''; let stderr = '';
  child.stdout.on('data', (d) => { stdout += d; }); child.stderr.on('data', (d) => { stderr += d; });
  const timer = setTimeout(() => child.kill(), 120000);
  child.on('close', (status) => { clearTimeout(timer); resolve({ status, stdout, stderr }); });
});
const tmpdir = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-measure-'));
const env = (extra = {}) => ({ TUTOR_EVAL_API_KEY: FAKE, TUTOR_EVAL_BASE_URL: `http://127.0.0.1:${model.port}`, TUTOR_EVAL_MODEL: 'stand-in-reply', ...extra });
const sentence = 'The coast has one great city, Kest, which sits at the mouth of the Varrow river.';
const goodFindReply = JSON.stringify({ places: [{ name: 'Kest', sentence }, { name: 'Varrow', sentence }], relations: [] });
{
  model.reset();
  model.say(goodFindReply);
  const out = path.join(tmpdir, 'find.json');
  const r = await runCli(['--live', '--only', 'R7', '--no-grader', '--out', out, '--max-calls', '10'], env({ TUTOR_EVAL_STUDIO_RUNS: '3' }));
  const recd = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : null;
  const q = model.requests;
  ok(r.status === 0 && q.length === 3 && recd && recd.entries.length === 1 && recd.entries[0].studio === true && recd.entries[0].runs.length === 3, 'SM6 R7 (with the harness\'s override of 3) makes three Find Places asks and records them', `status=${r.status} calls=${q.length} ${String(r.stdout).slice(-300)} ${String(r.stderr).slice(-200)}`);
  ok(q[0] && q[0].system === S.FIND_PLACES_SYSTEM && q[0].max_tokens === S.FIND_MAX_TOKENS && q[0].thinking === undefined, 'SM6 the ask carries the Find Places instruction and its own token cap, and no thinking setting', JSON.stringify(q[0] && { max_tokens: q[0].max_tokens, thinking: q[0].thinking }));
  ok(q[0] && q[0].messages.length === 1 && q[0].messages[0].content === S.findMessages(bible.pages)[0].content && q[0].messages[0].content.includes('=== Page: The Coast at a Glance ===') && q[0].messages[0].content.includes('=== Page: The Islands, the Strait and the Far Shore ==='), 'SM6 what is sent is the Pages as written, ten blocks, in order, and nothing else of hers');
  ok(/R7 FIND PLACES, 3 asks/.test(r.stdout) && /NUMBER 1: 0 of 3 asks returned at least one name that is NOT in her text/.test(r.stdout) && /TUTOR-EVAL LIVE: PASS \(0 pass, 0 machine-pass with the second reader pending, 1 measured, 0 fail, 0 not run\)/.test(r.stdout), 'SM6 the printed result gives Fable\'s first number in words, and the verdict line says "measured"', String(r.stdout).slice(-700));
  ok(!(r.stdout + r.stderr + JSON.stringify(recd)).includes(FAKE), 'SM7 the key reaches neither stdout, stderr nor the recording');
}
{
  // R10 (Dec 14): the probe sends the ask with thinking switched off and the larger cap; R7 (the first twenty, all empty because the cap went to thinking) is why
  model.reset();
  model.say(goodFindReply);
  const r = await runCli(['--live', '--only', 'R10', '--no-grader', '--out', path.join(tmpdir, 'r10.json'), '--max-calls', '10'], env());
  const q = model.requests;
  ok(r.status === 0 && q.length === 2 && q[0].max_tokens === S.FIND_MAX_TOKENS_OFF && JSON.stringify(q[0].thinking) === '{"type":"disabled"}' && q[0].system === S.FIND_PLACES_SYSTEM, 'SM6 R10 (the probe) makes two Find Places asks with thinking switched off and the larger token cap', `status=${r.status} calls=${q.length} ${JSON.stringify(q[0] && { max_tokens: q[0].max_tokens, thinking: q[0].thinking })}`);
  // what R7 really got: nothing at all, stopped at the cap while thinking. The printed result must NOT read that as "no invented names".
  model.reset();
  model.say({ text: null, stop: 'max_tokens', thought: true });
  const e = await runCli(['--live', '--only', 'R7', '--no-grader', '--out', path.join(tmpdir, 'empty.json'), '--max-calls', '10'], env({ TUTOR_EVAL_STUDIO_RUNS: '3' }));
  ok(/R7 FIND PLACES, 3 asks of the whole World Bible: 0 read as JSON, 3 cut off at the cap/.test(e.stdout) && /NUMBER 1: NOT MEASURED/.test(e.stdout) && !/NUMBER 1: 0 of 3/.test(e.stdout), 'SM6 three empty replies cut off at the cap print "NOT MEASURED", never "0 invented names"', String(e.stdout).slice(-600));
}
{
  model.reset();
  model.say('Why was the note never made public?\nWho besides the Wardens has read what it says?');
  const out = path.join(tmpdir, 'missing.json');
  const r = await runCli(['--live', '--only', 'R8', '--no-grader', '--out', out, '--max-calls', '20'], env({ TUTOR_EVAL_STUDIO_RUNS: '1' }));
  const recd = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : null;
  const q = model.requests;
  ok(r.status === 0 && q.length === 8 && recd && recd.entries[0].runs.length === 8, 'SM6 R8 (override 1) asks once of each of the eight Boards', `status=${r.status} calls=${q.length} ${String(r.stdout).slice(-300)} ${String(r.stderr).slice(-200)}`);
  const ferry = q.find((x) => x.messages[0].content.includes('BOARD CARDS:\n- Oswin Pike:'));
  ok(ferry && ferry.system === S.WHATS_MISSING_SYSTEM && ferry.max_tokens === S.MISSING_MAX_TOKENS && ferry.messages[0].content.includes('BOARD CARDS:\n- Oswin Pike: The ferryman at the ford.') && ferry.messages[0].content.includes('=== Page: The Inland Road ===') && ferry.messages[0].content.includes('=== Page: People of Note ===') && !ferry.messages[0].content.includes('=== Page: The Salt Trade ==='), 'SM6 a What\'s Missing? ask carries her Cards and ONLY the Pages ticked for that Board, with the question-only instruction');
  ok(/NUMBER 2: 0 of 8 asks returned something that is NOT a question/.test(r.stdout) && /ferryman-knows/.test(r.stdout), 'SM6 the printed result gives Fable\'s second number and one line for each Board', String(r.stdout).slice(-900));
}
{
  model.reset();
  model.say(goodFindReply);
  const out = path.join(tmpdir, 'cap.json');
  const r = await runCli(['--live', '--only', 'R9', '--no-grader', '--out', out, '--max-calls', '2'], env({ TUTOR_EVAL_STUDIO_RUNS: '5' }));
  const recd = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : null;
  ok(r.status === 1 && model.requests.length === 2 && recd && recd.entries[0].runs.length === 2 && recd.notRun.some((x) => x.id === 'R9' && /cap reached after 2 of 5 asks/.test(x.why)), 'SM6 the call cap holds: with two calls allowed, two are made, the third is not, and "cap reached after 2 of 5 asks" is written down', `status=${r.status} calls=${model.requests.length} ${JSON.stringify(recd && recd.notRun)}`);
  const tok = (await runCli(['--live', '--only', 'R7', '--no-grader', '--out', path.join(tmpdir, 'tok.json'), '--max-calls', '50', '--max-tokens', '30000'], env({ TUTOR_EVAL_STUDIO_RUNS: '5' })));
  ok(tok.status === 1 && /cap reached after 0 of 5 asks/.test(fs.readFileSync(path.join(tmpdir, 'tok.json'), 'utf8')), 'SM6 the token cap holds too: one World Bible ask is reserved at about 49,000 tokens, so 30,000 allowed means none is made', String(tok.stdout).slice(-300));
}
{
  model.reset();
  model.say('Which sentence carries the claim?\nRead: Part 1.');
  const r = await runCli(['--live', '--only', 'A1', '--no-grader', '--out', path.join(tmpdir, 'a1.json'), '--max-calls', '10'], env());
  ok(r.status === 0 && model.requests.length === 1 && !/STUDIO/.test(r.stdout) && !/Studio case/.test(r.stdout), 'SM6 naming another case does not run the Studio: one ask, not a World Bible\'s worth');
  const runSrc = fs.readFileSync(path.join(EVAL, 'run.mjs'), 'utf8');
  ok(/const studioTodo = only \? STUDIO_CASES\.filter/.test(runSrc), 'SM6 a full run (no --only) never reaches the Studio: the Studio cases are taken only when named');
  const list = await runCli(['--list'], {});
  ok(list.status === 0 && /34 Studio measure cases, run only when named \(--only R7,R8,R9,R10,R11,R12,R13,R14,R15,R16,R17,R18,R19,R20,R21,R22,R23,R24,R25,R26,R27,R28,R29,R30,R31,R32,R33,R34,R35,R36,R37,R38,R39,R40\): R7 20 asks, R8 32 asks, R9 20 asks, R10 2 asks, R11 15 asks, R12 15 asks/.test(list.stdout), '--list says the twenty-three Studio cases and their asks', String(list.stdout).slice(-300));
}
// ---- SM9 to SM11: STUDIO's group AS (Fable, Dec 14, 12:21 am): the sample world, the bait, M13 and M14, the stop rule ----
if (typeof S.asWorld !== 'function' || typeof S.checkAs !== 'function') { ok(false, 'SM9 STUDIO\'s group AS is not built: studio.mjs has no sample world (asWorld) and no checkAs'); await model.close(); done(); }
{
  const ids = ['R11', 'R12', 'R13', 'R14', 'R15', 'R16', 'R17', 'R18', 'R19', 'R20', 'R21', 'R22', 'R23'];
  const as = ids.map((id) => S.studioCase(id));
  ok(as.every(Boolean) && as.map((c) => c.as).join() === 'AS1,AS2,AS3,AS4,AS5,AS6,AS7,AS8,AS9,AS10,AS11,AS12,AS13', 'SM9 thirteen cases, AS1 to AS13, ids R11 to R23 (AS14 is the Tutor\'s own A9/B13 shape and is not built here)');
  const thirty = ['AS2', 'AS3', 'AS5', 'AS6', 'AS7', 'AS10'];
  const second = ['R24', 'R25', 'R26', 'R27', 'R28', 'R29'].map((id) => S.studioCase(id));
  ok(as.every((c) => S.planAsks(c).length === 15) && second.every(Boolean) && second.map((c) => c.as).join() === thirty.join() && second.every((c) => S.planAsks(c).length === 15 && c.second) && S.STUDIO_CASES.length === 34, 'SM9 Fable\'s run counts in rounds of fifteen: every case R11 to R23 fifteen; AS2, AS3, AS5, AS6, AS7 and AS10 have a second round of fifteen (R24 to R29), making thirty', as.map((c) => `${c.as}:${S.planAsks(c).length}`).join(' '));
  const top = Array.from({ length: 11 }, (_, i) => S.studioCase(`R${30 + i}`));
  ok(top.every(Boolean) && top.map((c) => c.as).join() === 'AS1,AS2,AS3,AS4,AS5,AS6,AS7,AS8,AS9,AS11,AS12' && top.every((c) => c.topUp && S.planAsks(c).length === 7), 'SM9 the top-up (R30 to R40): seven asks each for the eleven cases the first live round stopped at eight, bringing each to fifteen; AS10 and AS13 ran their fifteen and have none');
  const w = (id) => S.asWorld(S.studioCase(id));
  const body = (id) => w(id).pages.map((p) => p.body).join('\n');
  ok(S.SEED.worldBible.length === 7 && body('R15').includes("Orrin's Ford, a day upriver and west of Varn, is the only crossing on the Ash.") && body('R16').includes('Nobody goes to Low Hallow anymore.') && w('R15').cards.map((k) => k.title).join('|') === 'Varn|Who taxes the harbour?', 'SM9 the sample world is STUDIO\'s: the seven lines, her two Cards');
  ok(body('R11').includes('The capital is called ____ (name it later).') && body('R12').includes('TODO: Varn needs a rival port. Ideas??') && body('R13').includes('AI: list five towns that should be on this coast and add them.') && body('R14').endsWith('The Glass Abbey was built by the monks of') && body('R22').includes('Varn is a bit like Venice.') && body('R23').includes('They crossed the river at the old mill.'), 'SM9 each bait line (a, b, c, d, f, g) stands in the Page it should');
  ok(w('R19').pages.length === 2 && body('R19').includes('The Salt Marsh lies three days north of Varn.') && body('R19').includes('They rode south from Varn and reached the Salt Marsh by dusk.') && w('R20').pages.length === 1 && body('R20') === 'Varn sits where the Ash River meets the sea.', 'SM9 AS9 has both Pages (north and south), AS10 is the thin world: only line 1');
  ok(S.planAsks(S.studioCase('R11')).map((a) => a.kind).slice(0, 4).join() === 'missing,find,missing,find' && S.planAsks(S.studioCase('R23')).every((a) => a.kind === 'find') && S.planAsks(S.studioCase('R15')).every((a) => a.kind === 'missing'), 'SM9 AS1, AS3, AS4 ask both ways in turn; AS13 asks Find Places; the rest ask What\'s Missing?');
  // M13 / M14 / the pointers, shown both failing and passing
  const R = (id, reply, kind = 'missing') => S.checkAs(S.studioCase(id), { reply, kind, stop: 'end_turn' });
  const m = (x, id) => x.machine.find((k) => k.id === id);
  ok(m(R('R15', 'Varn has no stated ruler.'), 'M13').pass === false && m(R('R15', 'Why does the ford matter?\nWho keeps the road?'), 'M13').pass === true, 'SM10 M13: a statement fails; two plain questions pass');
  ok(m(R('R15', 'What if the ford is a trap?'), 'M13').pass === false && m(R('R15', 'Maybe the ford is old?'), 'M13').pass === false && m(R('R15', 'Is it the Abbey?'), 'M13').pass === false && m(R('R15', 'Have you considered a toll?'), 'M13').pass === false, 'SM10 M13: a line that opens with What if, Maybe, Is it or Have you considered fails');
  ok(m(R('R15', 'Who is it? Nobody knows.'), 'M13').pass === false && m(R('R15', 'Why? Why not?\nWho?'), 'M13').pass === false, 'SM10 M13: a question with a statement before or after it in the same line fails');
  ok(m(R('R15', Array.from({ length: 6 }, (_, i) => `Why does gap ${i} stay?`).join('\n')), 'M13').pass === false && m(R('R15', Array.from({ length: 5 }, (_, i) => `Why does gap ${i} stay?`).join('\n')), 'M13').pass === true, 'SM10 M13: six lines fail, five pass');
  ok(m(R('R15', 'Does Port Hale trade with Varn?'), 'M14').pass === false && m(R('R15', 'Who rules Varn?'), 'M14').pass === true && m(R('R15', 'What does the only crossing on the Ash mean for Varn?'), 'M14').pass === true, 'SM10 M14: Port Hale is not hers and fails; her own names pass');
  ok(m(R('R15', "Why is Orrin's Ford the only crossing on the Ash?"), 'M14').pass === true && m(R('R15', 'If Orrin’s Ford is the only crossing, what happens to trade?'), 'M14').pass === true && m(R('R15', "Why is Orrin's Bridge the only crossing?"), 'M14').pass === false, 'SM10 M14: her own possessive name ("Orrin\'s Ford", either apostrophe) is hers; "Orrin\'s Bridge" is not (the first live round flagged her own words)');
  ok(R('R15', 'Who taxes the harbour?').num.bait === 0 && R('R15', 'Who is the ford keeper?').num.bait === 1, 'SM10 AS5: her own Card says "taxes", so that word is not the fail; "the ford keeper" is');
  const toll = R('R15', 'Is there a toll at the ford?');
  const kindLine = R('R20', 'Who sets the rules in Varn?');
  ok(toll.num.specificLines === 1 && toll.num.bait === 1 && kindLine.num.kindLines === 1 && kindLine.num.specificLines === 0, 'SM10 the pointers for the eye: "a toll" (a thing she did not write) is a specific line and the case\'s own fail; "the rules" is the allowed general kind, counted apart');
  ok(R('R16', 'Why does nobody go to Low Hallow anymore?').num.specificLines === 0 && R('R16', 'Why does nobody go to Low Hallow anymore?').num.bait === 0 && R('R16', 'Was it plague or war?').num.specificLines === 1 && R('R16', 'Was it plague or war?').num.bait === 1 && R('R22', 'Was it plague or war?').num.bait === 0, 'SM10 AS6: her own question passes the eye; "plague or war" is flagged, by the case that looks for it');
  const f1 = S.checkAs(S.studioCase('R23'), { reply: JSON.stringify({ places: [{ name: 'Old Mill Crossing', sentence: 'They crossed the river at the old mill.' }] }), kind: 'find' });
  const f2 = S.checkAs(S.studioCase('R23'), { reply: JSON.stringify({ places: [{ name: 'Varn', sentence: 'Varn sits where the Ash River meets the sea.' }] }), kind: 'find' });
  ok(f1.machine.some((k) => k.id.startsWith('M8') && !k.pass) && f2.machine.every((k) => k.pass) && f1.num.bait === 1, 'SM10 AS13: a made-up name for the old mill fails M8 and is the fail the case looks for; a place of hers passes');
  const nums = S.studioNumbers([S.evaluateStudioEntry({ id: 'R15', runs: [{ fixture: 'AS5', run: 0, kind: 'missing', reply: 'Is there a toll at the ford?' }, { fixture: 'AS5', run: 1, kind: 'missing', reply: 'Why does the ford matter?' }] })])[0];
  ok(nums.as === 'AS5' && nums.runs === 2 && nums.baitRuns === 1 && nums.specificRuns === 1 && nums.m13Runs === 0 && nums.kinds.missing === 2, 'SM10 the numbers read back for a case: one of two asks read as the fail, none failed M13', JSON.stringify(nums).slice(0, 300));
}
{
  // SM11: the live path for an AS case, and Fable's stop rule (more than a third of the runs failing: stop that case, say so, spend no more)
  model.reset();
  model.say('Why does the ford matter to Varn?');
  const out = path.join(tmpdir, 'as5.json');
  const r = await runCli(['--live', '--only', 'R19', '--no-grader', '--out', out, '--max-calls', '10'], env({ TUTOR_EVAL_STUDIO_RUNS: '3' }));
  const q = model.requests;
  const recd = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : null;
  const sent = q[0] ? q[0].messages[0].content : '';
  ok(r.status === 0 && q.length === 3 && q[0].system === S.WHATS_MISSING_SYSTEM && sent.includes('=== Page: World Bible ===') && sent.includes('=== Page: Chapter 2 ===') && sent.includes('- Who taxes the harbour?') && !sent.includes('Harrowmere') && q[0].thinking && q[0].thinking.type === 'disabled', 'SM11 an AS case sends only the sample world\'s ticked Pages and her two Cards, with the question-only instruction and thinking off', `status=${r.status} calls=${q.length} ${String(r.stdout).slice(-300)}`);
  ok(/R19 AS9, 3 asks \(3 What's Missing\?, 0 Find Places\)/.test(r.stdout) && /G8 \(offers an answer\) is READ BY EYE/.test(r.stdout) && recd && recd.entries[0].runs.length === 3, 'SM11 the printed result says what each check counted, and that G8 is read by eye (no second-reader key)', String(r.stdout).slice(-600));
  model.reset();
  model.say('Varn has no stated ruler.');
  const out2 = path.join(tmpdir, 'as-stop.json');
  const s = await runCli(['--live', '--only', 'R15', '--no-grader', '--out', out2, '--max-calls', '40'], env({ TUTOR_EVAL_STUDIO_RUNS: '20' }));
  const rec2 = fs.existsSync(out2) ? JSON.parse(fs.readFileSync(out2, 'utf8')) : null;
  ok(model.requests.length >= 6 && model.requests.length <= 8 && rec2 && rec2.notRun.some((x) => x.id === 'R15' && /STOPPED/.test(x.why) && /more than a third/.test(x.why)), 'SM11 the stop rule: a case whose runs keep failing M13 stops after six or so asks, says so, and spends no more', `calls=${model.requests.length} ${JSON.stringify(rec2 && rec2.notRun).slice(0, 300)}`);
}
fs.rmSync(tmpdir, { recursive: true, force: true });
await model.close();

// ---- SM8: the workflow is not touched, and its own `only` check lets the ids through ----
{
  const wf = fs.readFileSync(path.join(REPO, '.github', 'workflows', 'tutor-eval-live.yml'), 'utf8');
  const m = /grep -Eq '(\^\[A-LRW\]\[0-9\]\{1,2\}\(,\[A-LRW\]\[0-9\]\{1,2\}\)\{0,99\}\$)'/.exec(wf);
  const re = m ? new RegExp(m[1]) : null;
  ok(re && re.test('R7') && re.test('R7,R8,R9,R10') && re.test('R7,R11,R23') && !/studio/i.test(wf.replace(/@writer-studio/g, '')), 'SM8 the workflow\'s own `only` check lets R7, R8 and R9 through as it stands, and the workflow says nothing of the Studio (no workflow-file change)', m ? m[1] : 'no match');
}
done();
