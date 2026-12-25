// BROWSERLESS CHECK for the three askers' server road (TUTOR-B; reports/TUTOR-B-questions-plan-dec24.md). No key, no box, no AI: the real server files are read and run, and the model is a stand-in.
//   QS1  they are on; switched off they have no door at all
//   QS2  each door takes exactly its own parts and refuses anything more (Interview one Card only; no Pages to the reader)
//   QS3  what goes to the model is the Cards with their fields, the Pages, and her answers, and nothing else
//   QS4  only questions that hold come back; Interview asks once more when the first reply holds none, and then shows none
//   QS5  the No AI gate names all three doors, and they are mounted behind it
//   QS6  Interview does not send again a line of the Card she has been asked about; it is still hers when a question is read (Dec 24: the first measure circled it 14 of 15)
// Run (from apps/desktop): node scripts/harness/questions-server-unit.mjs
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SERVER = path.join(HERE, '..', '..', '..', 'server');
let checks = 0; let fails = 0;
const ok = (cond, msg, detail = '') => { checks += 1; if (!cond) fails += 1; console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}${!cond && detail ? `  [${String(detail).slice(0, 500)}]` : ''}`); };
const finish = () => { console.log(fails === 0 ? `\nQUESTIONS-SERVER VERIFY: PASS (${checks} checks)` : `\nQUESTIONS-SERVER VERIFY: FAIL - ${fails}/${checks} failed`); process.exitCode = fails === 0 ? 0 : 1; };
if (!fs.existsSync(path.join(SERVER, 'src', 'questions.ts'))) { ok(false, 'QS0 apps/server/src/questions.ts exists'); finish(); process.exit(1); }

process.env.TUTOR_API_KEY = 'harness-key-not-real';
process.env.TUTOR_DAILY_BUDGET = '500';
process.env.TUTOR_GLOBAL_DAILY_BUDGET = '5000';
process.env.SESSION_SECRET = 'harness-secret';
process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgres://unused/unused';
delete process.env.TUTOR_DISABLED;
const L = await import(pathToFileURL(path.join(SERVER, 'scripts', 'tutor-eval', 'load-server.mjs')).href);
const srv = L.loadServer({ files: ['env.ts', 'asyncHandler.ts', 'logSafe.ts', 'tutorPrompts.ts', 'tutorGuard.ts', 'tutorNoteFilter.ts', 'tutorNotes.ts', 'tutorNotesRoutes.ts', 'tutor.ts', 'noAiGate.ts', 'studioWords.ts', 'studioDrops.ts', 'studio.ts', 'questionDrops.ts', 'questions.ts'] });
const Q = srv.load('questions.ts');

// PARKED (Dec 24, the measure passed and the buttons came with their door), verbatim: ok(Q.QUESTIONS_ON === false && Q.makeQuestionsRouter({ on: Q.QUESTIONS_ON }).stack.length === 0, 'QS1 as shipped they are off, and off they have no door at all');
ok(Q.QUESTIONS_ON === true && Q.makeQuestionsRouter({ on: false }).stack.length === 0 && Q.makeQuestionsRouter({ on: Q.QUESTIONS_ON }).stack.length > 0, 'QS1 [successor] they are on, and switched off they would have no door at all');

const card = { title: 'Ser Odren', text: 'A warden of the Tern Light.', fields: [['House', 'Varro'], ['Mother', 'unknown']] };
const page = { id: 'p1', title: 'Chapter 1', text: 'Ilse keeps the Salt Road.' };
const read = (body, who) => Q.readQuestionBody(body, who);
ok(!!read({ cards: [card], pages: [page] }, 'who') && !!read({ cards: [card] }, 'reader') && !!read({ cards: [card], said: [{ q: 'Who?', a: 'Odren.' }] }, 'interview')
  && read({ cards: [card], pages: [page] }, 'reader') === null && read({ cards: [card, card] }, 'interview') === null && read({ cards: [card], extra: 1 }, 'who') === null && read({ cards: [] }, 'who') === null && read({ cards: [{ title: 'x', text: 'y' }] }, 'who') === null,
  'QS2 each door takes exactly its own parts and refuses anything more');

const msg = Q.questionMessage(read({ cards: [card], said: [{ q: 'Who is the mother?', a: 'She is unknown.' }] }, 'interview'));
const whoMsg = Q.questionMessage(read({ cards: [card], pages: [page] }, 'who'));
ok(msg.includes('House: Varro') && msg.includes('Mother: unknown') && msg.includes('=== Already asked ===') && msg.includes('She is unknown.') && whoMsg.includes('=== Page: Chapter 1 ===') && whoMsg.includes('Ilse keeps the Salt Road.') && !whoMsg.includes('Already asked'),
  'QS3 the Cards with their fields, the Pages and her answers go, and nothing else', msg);

let replies = [], asked = 0;
const router = Q.makeQuestionsRouter({ on: true, ask: async () => { asked += 1; return { text: replies.shift() ?? '', stop: 'end_turn' }; } });
const send = async (doorPath, body) => L.callRoute(L.findHandler(router, doorPath), body, `u-q-${asked}-${Math.random()}`);
replies = ['Who is the mother of Ser Odren?\nThe warden has no mother.\nWho is Queen Maren?'];
const who = await send('/tutor/who-missing', { cards: [card], pages: [page] });
replies = ['Nothing to ask.', 'Who keeps the Salt Road?'];
const before = asked;
const second = await send('/tutor/interview', { cards: [card], said: [] });
const twice = asked - before;
replies = ['Nothing.', 'Still nothing.'];
const none = await send('/tutor/interview', { cards: [card], said: [] });
ok(JSON.stringify(who.body.questions) === JSON.stringify(['Who is the mother of Ser Odren?']) && twice === 2 && JSON.stringify(none.body.questions) === '[]' && (second.body.questions.length === 0 || second.body.questions[0] === 'Who keeps the Salt Road?'),
  'QS4 only questions that hold come back; Interview asks once more, then shows none', JSON.stringify([who.body, second.body, none.body]));

const gate = srv.load('noAiGate.ts');
const index = fs.readFileSync(path.join(SERVER, 'src', 'index.ts'), 'utf8');
ok(JSON.stringify(gate.QUESTION_DOORS) === JSON.stringify(['/tutor/who-missing', '/tutor/reader-asks', '/tutor/interview']) && index.indexOf("app.use('/api', noAiGate);") >= 0 && index.indexOf("app.use('/api', noAiGate);") < index.indexOf('makeQuestionsRouter({ on: QUESTIONS_ON })'),
  'QS5 the No AI gate names all three doors, and they are mounted behind it');
const maren = { title: 'Maren Orrin', text: 'Head of the house. Has not slept on land since she was twelve. Her nephew Piers wants her to retire.', fields: [['Home port', 'Varn'], ['Born', 'at sea']] };
const said = [{ q: 'What happened when Maren was twelve?', a: 'She went to sea with her mother and stayed.' }];
let heard = '';
const r6 = Q.makeQuestionsRouter({ on: true, ask: async (_s, user) => { heard = user; return { text: 'Who has slept on land in the house?', stop: 'end_turn' }; } });
const got6 = await L.callRoute(L.findHandler(r6, '/tutor/interview'), { cards: [maren], said }, 'u-q6');
ok(!heard.includes('slept on land') && heard.includes('Head of the house.') && heard.includes('Piers wants her to retire') && heard.includes('Home port: Varn') && heard.includes('She went to sea with her mother') && JSON.stringify(got6.body.questions) === JSON.stringify(['Who has slept on land in the house?']),
  'QS6 the line she has been asked about is not sent again, and its words are still hers', JSON.stringify([heard, got6.body]));
await L.callRoute(L.findHandler(r6, '/tutor/interview'), { cards: [{ title: 'Joss', text: 'Refused the seat twice.', fields: [] }], said: [{ q: 'Why was the seat refused?', a: 'He is tired.' }] }, 'u-q7');
ok(heard.includes('Refused the seat twice.'), 'QS6b where nothing would be left, the whole Card goes', heard);
srv.cleanup();
finish();
