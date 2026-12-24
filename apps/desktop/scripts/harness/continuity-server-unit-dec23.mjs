// CONTINUITY CHECK, THE SERVER'S ROAD (TRUST; Fable, Dec 23, continuity-build-brief-dec23.md part 2). The real server files are transpiled and driven with a stand-in model: what goes, what comes back, who is
// refused. No network. Run (from apps/desktop): node scripts/harness/continuity-server-unit-dec23.mjs (a box turn, or Actions)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const SERVER = path.resolve(here, '..', '..', '..', 'server');
const SRC = path.join(SERVER, 'src');
const EXPECTED = 9;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${JSON.stringify(detail).slice(0, 600)}]`}`); };
const verdict = () => { const n = checks.filter(Boolean).length; console.log(n === checks.length && checks.length === EXPECTED ? `\nCONTINUITY-SERVER VERIFY: PASS (${n} checks)` : `\nCONTINUITY-SERVER VERIFY: FAIL - ${checks.length - n}/${checks.length} failed (of ${EXPECTED})`); process.exit(n === checks.length && checks.length === EXPECTED ? 0 : 1); };
if (!['continuity.ts', 'continuityDrops.ts'].every((f) => fs.existsSync(path.join(SRC, f)))) { ok('C0 the Continuity Check\'s two server files exist', false); verdict(); }

process.env.TUTOR_API_KEY = 'harness-key-not-real';
process.env.TUTOR_BASE_URL = 'http://127.0.0.1:1';
process.env.TUTOR_DAILY_BUDGET = '6';
process.env.TUTOR_GLOBAL_DAILY_BUDGET = '500';
process.env.SESSION_SECRET = 'harness-secret';
process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgres://unused/unused';

const svRequire = createRequire(path.join(SERVER, 'package.json'));
const svTs = svRequire('typescript');
const tmp = path.join(SERVER, '.continuity-scratch');
fs.rmSync(tmp, { recursive: true, force: true });
fs.mkdirSync(tmp, { recursive: true });
for (const rel of ['env.ts', 'asyncHandler.ts', 'logSafe.ts', 'tutorPrompts.ts', 'tutorGuard.ts', 'tutor.ts', 'noAiGate.ts', 'studioWords.ts', 'studioDrops.ts', 'studio.ts', 'continuityDrops.ts', 'continuity.ts']) {
  const out = svTs.transpileModule(fs.readFileSync(path.join(SRC, rel), 'utf8'), { compilerOptions: { module: svTs.ModuleKind.CommonJS, target: svTs.ScriptTarget.ES2020, esModuleInterop: true } }).outputText;
  fs.writeFileSync(path.join(tmp, rel.replace(/\.ts$/, '.js')), out);
}
fs.writeFileSync(path.join(tmp, 'tutorNotes.js'), 'exports.notesForAsk = async () => [];\n');
fs.writeFileSync(path.join(tmp, 'tutorNotesRoutes.js'), 'exports.sqlNotesStore = {};\n');
fs.writeFileSync(path.join(tmp, 'auth.js'), 'exports.requireAuth = (req, res, next) => next();\n');
fs.writeFileSync(path.join(tmp, 'rateLimit.js'), 'exports.rateLimit = () => (req, res, next) => next();\n');
const L = svRequire(path.join(tmp, 'continuity.js')), gate = svRequire(path.join(tmp, 'noAiGate.js'));

const DOOR = '/tutor/continuity';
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
const PAGE = [{ id: 's1', text: 'Her younger brother Jory was late, as usual.\nThe ledger closed at Lent.' }, { id: 's2', text: 'Dob brought them down from the Ford.' }];
const CARDS = ['Jory Oake\nBorn: Ledger 389', 'Maren Oake\nShe is the elder.\nBorn: Ledger 391'];
const GOOD = { kind: 'Kin', lines: ['Her younger brother Jory was late, as usual.', 'Born: Ledger 389', 'Born: Ledger 391'] };
const calls = [];
let reply = () => ({ text: JSON.stringify({ pairs: [] }), stop: 'end_turn' });
const on = L.makeContinuityRouter({ on: true, ask: async (system, user, max) => { calls.push({ system, user, max }); return reply(); } });

// SUPERSEDED (TRUST, Dec 23: switched on in the change that carries the notice; Fable, 11:13 pm). The original, verbatim:
//>ok('C1 it is off as shipped, and off it has no door at all', L.CONTINUITY_ON === false && handlerOf(L.makeContinuityRouter({ on: false })) === null && !!handlerOf(on), [L.CONTINUITY_ON]);
ok('C1 [successor] it is on as shipped, with the notice, and off it has no door at all', L.CONTINUITY_ON === true && handlerOf(L.makeContinuityRouter({ on: false })) === null && !!handlerOf(on), [L.CONTINUITY_ON]);
const bad = [{}, { page: PAGE }, { page: PAGE, cards: [] }, { page: [], cards: CARDS }, { page: PAGE, cards: CARDS, notes: 'x' }, { page: [{ id: 's1', text: 'x', title: 't' }], cards: CARDS },
  { page: PAGE, cards: Array(201).fill('a card') }, { page: PAGE, cards: ['x'.repeat(2001)] }, { page: [{ id: 's1', text: 'y'.repeat(120001) }], cards: CARDS }, { page: PAGE, cards: [{ title: 'a', text: 'b' }] }];
const refused = []; for (const b of bad) refused.push((await press(on, b)).status);
ok('C2 a body of any other shape, or past What\'s Missing?\'s caps, is refused and no model is called', refused.every((s) => s === 400) && calls.length === 0, [refused, calls.length]);
await press(on, { page: PAGE, cards: CARDS });
const sent = calls[0] || {};
ok('C3 what reaches the model is her Page and her Cards, letter for letter, after the one instruction', calls.length === 1 && PAGE.every((s) => sent.user.includes(s.text)) && CARDS.every((c) => sent.user.includes(c)) && /letter for letter/.test(sent.system) && sent.max === 4000, sent);
reply = () => ({ stop: 'end_turn', text: '```json\n' + JSON.stringify({ pairs: [GOOD, { kind: 'mood', lines: GOOD.lines.slice(0, 2) }, { kind: 'kin', lines: ['Her younger brother Jory was late.', 'Born: Ledger 389'] }, { kind: 'kin', lines: ['The ledger closed at Lent.', 'Dob brought them down from the Ford.'] },
  { kind: 'kin', lines: ['Born: Ledger 389', 'She is the elder.'] }, { kind: 'age', lines: ['Jory was born first, I think.', 'The ledger closed at Lent.'] }, { kind: 'kin', lines: [...GOOD.lines, 'She is the elder.'] }, GOOD], note: 'You might check the dates.' }) + '\n```' });
const got = await press(on, { page: PAGE, cards: CARDS });
ok('C4 only her own lines come back: a kind of the six, two or three places, one on the Page and one in a Card; every other word dropped', got.status === 200 && got.body.configured === true && JSON.stringify(got.body.pairs) === JSON.stringify([{ kind: 'kin', lines: GOOD.lines }]) && Object.keys(got.body).join() === 'configured,pairs', got.body);
reply = () => ({ stop: 'end_turn', text: 'I think her brother is older.' });
const prose = await press(on, { page: PAGE, cards: CARDS });
reply = () => ({ stop: 'max_tokens', text: JSON.stringify({ pairs: [GOOD] }) });
const cut = await press(on, { page: PAGE, cards: CARDS });
ok('C5 a reply that cannot be read, or was cut off, is her error line and nothing of it comes back', prose.status === 502 && cut.status === 502 && !prose.body.pairs && !cut.body.pairs, [prose.body, cut.body]);
reply = () => ({ stop: 'end_turn', text: '{"pairs":[]}' });
const n0 = calls.length, day = []; for (let i = 0; i < 8; i += 1) day.push((await press(on, { page: PAGE, cards: CARDS }, 'busy')).status);
ok('C6 each press is one of her day\'s Tutor budget, and past it no model is called', JSON.stringify(day) === JSON.stringify([200, 200, 200, 200, 200, 200, 429, 429]) && calls.length === n0 + 6, day);
const g = gate.makeNoAiGate({ getPrefs: async (u) => (u === 'off-switch' ? { noAi: { on: true, at: 1 } } : {}) });
const through = async (p, userId) => { let passed = false, said; await g({ method: 'POST', path: p, session: { userId } }, { json: (b) => { said = b; } }, () => { passed = true; }); return { passed, said }; };
const stopped = await through(DOOR, 'off-switch'), slashed = await through('/Tutor/Continuity/', 'off-switch'), free = await through(DOOR, 'other');
ok('C7 No AI stands in front of the door, however it is spelled', !stopped.passed && stopped.said && stopped.said.configured === false && !slashed.passed && free.passed, [stopped, slashed, free]);
const index = fs.readFileSync(path.join(SRC, 'index.ts'), 'utf8');
ok('C8 the server mounts it behind that gate', index.indexOf("app.use('/api', noAiGate);") >= 0 && index.indexOf('makeContinuityRouter({ on: CONTINUITY_ON })') > index.indexOf("app.use('/api', noAiGate);"));
const own = ['continuity.ts', 'continuityDrops.ts'].map((f) => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n');
ok('C9 no model call of its own: it takes studio.ts\'s one road', !/messages\.create\(|@anthropic-ai\/sdk/.test(own) && /askModel/.test(own));
fs.rmSync(tmp, { recursive: true, force: true });
verdict();
