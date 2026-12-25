// A PRESET FROM HER NOTES, THE SERVER'S ROAD (TRUST; Fable, Dec 24, preset-from-notes-brief-dec24.md parts 2 and 3). The real server files are transpiled and driven with a stand-in model: what goes, what
// comes back, who is refused. No network. Run (from apps/desktop): node scripts/harness/notes-preset-server-unit-dec24.mjs (a box turn, or Actions)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const SERVER = path.resolve(here, '..', '..', '..', 'server');
const SRC = path.join(SERVER, 'src');
const EXPECTED = 13;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${JSON.stringify(detail).slice(0, 700)}]`}`); };
const verdict = () => { const n = checks.filter(Boolean).length; console.log(n === checks.length && checks.length === EXPECTED ? `\nNOTES-PRESET-SERVER VERIFY: PASS (${n} checks)` : `\nNOTES-PRESET-SERVER VERIFY: FAIL - ${checks.length - n}/${checks.length} failed (of ${EXPECTED})`); process.exit(n === EXPECTED && checks.length === EXPECTED ? 0 : 1); };
if (!['notesPreset.ts', 'notesPresetDrops.ts'].every((f) => fs.existsSync(path.join(SRC, f)))) { ok('N0 the road\'s two server files exist', false); verdict(); }

process.env.TUTOR_API_KEY = 'harness-key-not-real';
process.env.TUTOR_BASE_URL = 'http://127.0.0.1:1';
process.env.TUTOR_DAILY_BUDGET = '5';
process.env.TUTOR_GLOBAL_DAILY_BUDGET = '500';
process.env.SESSION_SECRET = 'harness-secret';
process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgres://unused/unused';

const svRequire = createRequire(path.join(SERVER, 'package.json'));
const svTs = svRequire('typescript');
const tmp = path.join(SERVER, '.notes-preset-scratch');
fs.rmSync(tmp, { recursive: true, force: true });
fs.mkdirSync(tmp, { recursive: true });
for (const rel of ['env.ts', 'asyncHandler.ts', 'tutorPrompts.ts', 'tutorGuard.ts', 'tutor.ts', 'noAiGate.ts', 'studioWords.ts', 'studioDrops.ts', 'studio.ts', 'notesPresetDrops.ts', 'notesPreset.ts']) {
  const out = svTs.transpileModule(fs.readFileSync(path.join(SRC, rel), 'utf8'), { compilerOptions: { module: svTs.ModuleKind.CommonJS, target: svTs.ScriptTarget.ES2020, esModuleInterop: true } }).outputText;
  fs.writeFileSync(path.join(tmp, rel.replace(/\.ts$/, '.js')), out);
}
const logged = [];
globalThis.__notesLogged = logged;
fs.writeFileSync(path.join(tmp, 'logSafe.js'), 'exports.logError = (...a) => { globalThis.__notesLogged.push(a.map((x) => String(x && x.message ? x.message : typeof x === "string" ? x : JSON.stringify(x))).join(" ")); };\n');
fs.writeFileSync(path.join(tmp, 'tutorNotes.js'), 'exports.notesForAsk = async () => [];\n');
fs.writeFileSync(path.join(tmp, 'tutorNotesRoutes.js'), 'exports.sqlNotesStore = {};\n');
fs.writeFileSync(path.join(tmp, 'auth.js'), 'exports.requireAuth = (req, res, next) => next();\n');
fs.writeFileSync(path.join(tmp, 'rateLimit.js'), 'exports.rateLimit = () => (req, res, next) => next();\n');
const L = svRequire(path.join(tmp, 'notesPreset.js')), gate = svRequire(path.join(tmp, 'noAiGate.js'));

const DOOR = '/tutor/notes-preset';
const handlerOf = (router) => { for (const l of router.stack) if (l.route && l.route.path === DOOR && l.route.methods.post) { const s = l.route.stack; return s[s.length - 1].handle; } return null; };
let writer = 0;
async function press(router, body, userId = `w${writer += 1}`) {
  const h = handlerOf(router);
  if (!h) return { status: 404, body: undefined };
  const res = { statusCode: 200, body: undefined };
  let finish; const done = new Promise((r) => { finish = r; });
  res.status = (c) => { res.statusCode = c; return res; };
  res.json = (b) => { res.body = b; finish(); return res; };
  h({ body, session: { userId } }, res, () => finish());
  await Promise.race([done, new Promise((r) => setTimeout(r, 6000))]);
  return { status: res.statusCode, body: res.body };
}
const NOTES = 'A good story turns on the wrong answer in the middle. The hero wants one thing and is afraid of another. What does the hero want at the start? Secretword.';
const calls = [];
let reply = () => ({ text: '{"rows":[]}', stop: 'end_turn' });
const on = L.makeNotesPresetRouter({ on: true, ask: async (system, user, max) => { calls.push({ system, user, max }); return reply(); } });

// PARKED (PRESETS-B, Dec 24: From My Notes is on; Nick's yes of 1:54 pm, Fable 1:59 pm). The former line, verbatim:
//>ok('N1 it is off as shipped, and off it has no door at all', L.NOTES_PRESET_ON === false && handlerOf(L.makeNotesPresetRouter({ on: false })) === null && !!handlerOf(on), [L.NOTES_PRESET_ON]);
ok('N1 [on successor] it is on as shipped; and switched off it has no door at all', L.NOTES_PRESET_ON === true && handlerOf(L.makeNotesPresetRouter({ on: false })) === null && !!handlerOf(on), [L.NOTES_PRESET_ON]);
const bad = [{}, { notes: '' }, { notes: '   ' }, { notes: NOTES, page: 'x' }, { notes: 'y'.repeat(40001) }, { notes: ['a'] }];
const refused = []; for (const b of bad) refused.push((await press(on, b)).status);
ok('N2 her notes and nothing else: any other shape, or past 40,000 letters, is refused and no model is called', refused.every((s) => s === 400) && calls.length === 0, [refused, calls.length]);
reply = () => ({ stop: 'end_turn', text: '```json\n' + JSON.stringify({ rows: [
  { name: 'The Wrong Answer in the Middle', level: 1, question: 'What does the hero want at the start?' },
  { name: 'Inciting Incident', level: 1 },
  { name: 'The hero wants', level: 2, question: 'What should the hero want?' },
  { name: 'the wrong answer in the middle', level: 1 },
  { name: 'Act Two', level: 7 },
  { name: 'The hero is afraid of one more thing at the start', level: 1 },
  { name: 'The End', level: 3, question: 'What does Mordaunt want?' },
], praise: 'Great notes!' }) + '\n```' });
const got = await press(on, { notes: NOTES });
ok('N3 a name with a word neither hers nor on the list is dropped, a name over six words too, one name once, and no other word of the reply comes back',
  got.status === 200 && JSON.stringify(got.body.rows.map((r) => [r.name, r.level])) === JSON.stringify([['The Wrong Answer in the Middle', 1], ['The hero wants', 2], ['The End', 3]]) && !JSON.stringify(got.body).includes('Great'), got.body);
ok('N4 a question that offers an answer or names what she did not is dropped, and its row stays', !!got.body.rows && got.body.rows[0].question === 'What does the hero want at the start?' && got.body.rows[1].question === undefined && got.body.rows[2].question === undefined, got.body.rows);
ok('N5 what reaches the model is her notes after the one instruction', calls.at(-1).user === 'NOTES:\n' + NOTES && /Write no other words/.test(calls.at(-1).system), calls.at(-1).user.slice(0, 80));
reply = () => ({ stop: 'end_turn', text: 'Here is a plan for you.' });
const prose = await press(on, { notes: NOTES });
reply = () => { throw new Error('model down'); };
const down = await press(on, { notes: NOTES });
ok('N6 a reply that cannot be read is her error line; a failure is logged without a word of her notes', prose.status === 502 && down.status === 502 && logged.length > 0 && !logged.join(' ').includes('Secretword'), [prose.body, down.body, logged]);
reply = () => ({ stop: 'end_turn', text: '{"rows":[]}' });
const n0 = calls.length, day = []; for (let i = 0; i < 7; i += 1) day.push((await press(on, { notes: NOTES }, 'busy')).status);
ok('N7 each press is one of her day\'s Tutor budget, and past it no model is called', JSON.stringify(day) === JSON.stringify([200, 200, 200, 200, 200, 429, 429]) && calls.length === n0 + 5, day);
const g = gate.makeNoAiGate({ getPrefs: async (u) => (u === 'off-switch' ? { noAi: { on: true, at: 1 } } : {}) });
const through = async (p, userId) => { let passed = false, said; await g({ method: 'POST', path: p, session: { userId } }, { json: (b) => { said = b; } }, () => { passed = true; }); return { passed, said }; };
const stopped = await through(DOOR, 'off-switch'), slashed = await through('/Tutor/Notes-Preset/', 'off-switch'), free = await through(DOOR, 'other');
ok('N8 No AI stands in front of the door, however it is spelled', !stopped.passed && stopped.said && stopped.said.configured === false && !slashed.passed && free.passed, [stopped, slashed, free]);
const index = fs.readFileSync(path.join(SRC, 'index.ts'), 'utf8'), own = ['notesPreset.ts', 'notesPresetDrops.ts'].map((f) => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n');
ok('N9 mounted behind that gate, with no model call of its own', index.indexOf("app.use('/api', noAiGate);") >= 0 && index.indexOf('makeNotesPresetRouter({ on: NOTES_PRESET_ON })') > index.indexOf("app.use('/api', noAiGate);") && !/messages\.create\(|@anthropic-ai\/sdk/.test(own));
// THE THREE OF DEC 24, 2:04 pm (Fable, on the first fifteen live runs)
const owed = async (notes, rows) => { reply = () => ({ stop: 'end_turn', text: JSON.stringify({ rows }) }); return (await press(on, { notes })).body?.rows ?? []; };
const w = await owed('The offer comes from someone she owes. The money she owed comes second.', [{ name: 'The offer', level: 1, question: 'Who does she owe?' }, { name: 'The money', level: 1, question: 'What money does she owe?' }]);
ok('N10 a word of hers is hers without its ending: she wrote "owes" and "owed", so a question may say "owe"', w.length === 2 && w[0].question === 'Who does she owe?' && w[1].question === 'What money does she owe?', w);
const o = await owed('Find the rule nobody says aloud. Which birth and which death.', [{ name: 'the rule', level: 1, question: 'Find the rule nobody says aloud?' }, { name: 'birth', level: 1, question: 'Which birth and which death?' }, { name: 'death', level: 1, question: 'Who says the rule aloud?' }]);
// PARKED (PRESETS-B, Dec 24, 2:11 pm: Fable let Which, Do, Did, Are, Was, Were and Can in). The former line, verbatim:
//>ok('N11 a question opens with a question\'s word: an order with a hook on it is dropped, and its row stays', o.length === 3 && o[0].question === undefined && o[1].question === undefined && o[2].question === 'Who says the rule aloud?', o);
ok('N11 [longer list successor] a question opens with a question\'s word: an order with a hook on it is dropped, and its row stays', o.length === 3 && o[0].question === undefined && o[1].question === 'Which birth and which death?' && o[2].question === 'Who says the rule aloud?', o);
ok('N12 the instruction says what to do with loose ideas', calls.at(-1).system.includes('If the notes are loose ideas with no order of a story, reply {"rows":[]}'), calls.at(-1).system.slice(-200));
const h = await owed('Do the flaws save them or sink them. Which clue. Did it. Are they. Was it. Were the clues fair. Can it.', ['Do the flaws save them or sink them?', 'Which clue?', 'Did the clues sink them?', 'Are the clues fair?', 'Was it fair?', 'Were the clues fair?', 'Can the flaws save them?'].map((question, i) => ({ name: ['flaws', 'clue', 'clues', 'fair', 'sink', 'save', 'them'][i], level: 1, question })));
ok('N13 Which, Do, Did, Are, Was, Were and Can open a question too, and "or" may stand between two of her own words', h.length === 7 && h.every((r) => !!r.question), h.map((r) => [r.name, r.question ?? null]));
fs.rmSync(tmp, { recursive: true, force: true });
verdict();
