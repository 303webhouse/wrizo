// BROWSERLESS CHECK for the three askers' measure (TUTOR-B; apps/server/scripts/tutor-eval/questions-measure.mjs). No key, no box, no real model: a stand-in model on localhost answers.
//   QM1  the live path asks exactly what the doors send: the shipped instruction, the Cards with their fields, thinking off, the route's cap
//   QM2  the numbers: a line that offers a choice or names what is not hers is thrown out and counted; Interview asks once more when nothing holds; a press that shows nothing is counted
//   QM3  the bars read right: a model that asks nothing useful misses them
//   QM4  the planted gaps CAN be asked in words that pass the filter: an ideal reply to each made-up case meets both counted bars
//   QM5  the recording read again, free, gives the same numbers
//   QM7  the Continuity Check on the new fields: its pairs read by the app's own guard
//   QM6  What's Missing?: one set of replies, read by the filter as it was and as it is
// Run (from apps/desktop): node scripts/harness/questions-measure-unit.mjs
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const EVAL = path.join(HERE, '..', '..', '..', 'server', 'scripts', 'tutor-eval');
let checks = 0; let fails = 0;
const ok = (cond, msg, detail = '') => { checks += 1; if (!cond) fails += 1; console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}${!cond && detail ? `  [${String(detail).slice(0, 900)}]` : ''}`); };
const finish = () => { console.log(fails === 0 ? `\nQUESTIONS-MEASURE VERIFY: PASS (${checks} checks)` : `\nQUESTIONS-MEASURE VERIFY: FAIL - ${fails}/${checks} failed`); process.exitCode = fails === 0 ? 0 : 1; };
if (!fs.existsSync(path.join(EVAL, 'questions-measure.mjs'))) { ok(false, 'QM0 apps/server/scripts/tutor-eval/questions-measure.mjs exists'); finish(); process.exit(1); }

const M = await import(pathToFileURL(path.join(EVAL, 'questions-measure.mjs')).href);
const { startStandInModel } = await import(pathToFileURL(path.join(EVAL, 'stand-in-model.mjs')).href);
const mods = M.loadQuestions();
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'q-measure-'));
const model = await startStandInModel();
const cli = (args, env) => new Promise((resolve) => {
  const child = spawn(process.execPath, [path.join(EVAL, 'run.mjs'), ...args], { env: { ...process.env, ...env } });
  let out = ''; child.stdout.on('data', (d) => { out += d; }); child.stderr.on('data', (d) => { out += d; });
  child.on('close', (code) => resolve({ code, out }));
});

const { STUDIO_CASES } = await import(pathToFileURL(path.join(EVAL, 'studio.mjs')).href);
const taken = new Set([...STUDIO_CASES.map((c) => c.id), ...JSON.parse(fs.readFileSync(path.join(EVAL, 'cases.json'), 'utf8')).cases.map((c) => c.id)]);
ok(M.QUESTION_CASES.every((c) => !taken.has(c.id)), 'QM0 the measure\'s case ids are its own', M.QUESTION_CASES.filter((c) => taken.has(c.id)).map((c) => c.id).join(','));

// one reply for every press: one clean question, one choice, one new name
model.say('Who is the mother of Wren?\nWho sits, Wren or Piers?\nWho is Queen Ysolde?');
const out = path.join(tmp, 'live.json');
const live = await cli(['--live', '--only', 'R41,R42,R43', '--no-grader', '--out', out, '--max-calls', '80', '--max-tokens', '600000'],
  { TUTOR_EVAL_API_KEY: 'fake-key-for-the-stand-in', TUTOR_EVAL_GRADER_API_KEY: '', TUTOR_EVAL_BASE_URL: `http://127.0.0.1:${model.port}`, TUTOR_EVAL_MODEL: 'stand-in-reply', TUTOR_EVAL_QUESTION_RUNS: '2' });
const rec = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : { entries: [] };
const presses = Object.fromEntries(rec.entries.map((e) => [e.id, e.runs.length]));
const reqs = model.requests;
const said = (r) => String(r?.messages?.[0]?.content ?? '');
ok(presses.R41 === 4 && presses.R42 === 6 && presses.R43 === 8 && reqs.length > 0
  && reqs.every((r) => Object.values(mods.road.SYSTEMS).includes(r.system) && r.max_tokens === mods.road.QUESTION_MAX_TOKENS && r.thinking?.type === 'disabled')
  && reqs.some((r) => r.system === mods.road.SYSTEMS.who && said(r).includes('Father: Tobias Marrow') && said(r).includes('=== Page: A morning on the Salt Quay ===')),
  'QM1 the live path asks exactly what the doors send', `${JSON.stringify(presses)} ${reqs.length} ${JSON.stringify(rec.notRun)}`);

const reads = Object.fromEntries(rec.entries.map((e) => [e.id, M.readQuestions(e, mods)]));
ok(reads.R41?.why['offers a choice'] > 0 && reads.R41?.why['names what is not hers'] > 0 && reads.R43?.secondAsks > 0 && reads.R43?.empty > 0,
  'QM2 thrown-out lines are counted by reason; Interview asks once more; an empty press is counted', JSON.stringify([reads.R41?.why, reads.R43?.secondAsks, reads.R43?.empty]));
ok(reads.R41 && !reads.R41.bars.gaps && !reads.R42.bars.gaps && !reads.R43.bars.empty && live.out.includes('BAR 3') && live.out.includes('MISSED'),
  'QM3 a model that asks nothing useful misses the bars', live.out.slice(-600));

const IDEAL = {
  'three-houses': ['Who is the mother of Wren Marrow?', 'Who sits in the Tallis seat?', 'Who is Dorrit?', 'Who is the woman in the grey cloak?'],
  'the-ford': ['Who is the son who runs the stables?', 'Who is Brother Anselm?', 'Who is the wife of Joss Rennick?'],
  'salt-rules': ['How does a saltman who is paid in salt keep every wage overnight?', 'What happens to a Warden who has sworn by the lamp and speaks a lie?'],
  'harbour-rules': ['Is a ship that owes the harbour seized while the Tern Light burns?', 'What happens to one who crosses Thorn Ford after dark?'],
  'ninth-seat-stretch': ['Who holds the ninth seat between Year 437 and Year 439?', 'Why does the archive at Harrowmere close to the council?', 'Why does the council say nobody has held the seat when Hesper Vane is named to it?'],
  isolde: ['Why has Isolde not spoken to her niece?'],
  maren: ['What happened when Maren was twelve?'],
  joss: ['Why has Joss refused the seat?'],
  'maren-again': ['Does Maren want to retire as Piers wants?'],
};
const ideal = ['who', 'reader', 'interview'].map((asker, i) => M.readQuestions({ id: `R4${i + 1}`, questions: true, runs: M.FIXTURES[asker].flatMap((f) => [0, 1].map((run) => ({ fixture: f.key, run, replies: [{ text: IDEAL[f.key].join('\n'), stop: 'end_turn' }] }))) }, mods));
ok(ideal.every((r) => r.bars.gaps && r.bars.empty && r.gapsAsked === r.gaps), 'QM4 every planted gap can be asked in words that pass the filter', JSON.stringify(ideal.map((r) => [r.asker, `${r.gapsAsked}/${r.gaps}`, r.why, r.dropped.map((d) => `${d.why}: ${d.line}`)])));

const again = await cli(['--recorded', out], { TUTOR_EVAL_QUESTION_RUNS: '' });
ok(again.out.includes('BAR 3') && again.out.includes(`R41 who: 4 presses`) && again.code === 0, 'QM5 the recording read again gives the same numbers, free', again.out.slice(0, 600));

// QM6 What's Missing? before and after, on one set of replies
const two = M.readQuestions({ id: 'R44', questions: true, runs: [{ fixture: 'heir-unnamed', run: 0, replies: [{ text: 'Who did bring the child up?\nWhat did the child cost?', stop: 'end_turn' }] }] }, mods);
ok(M.planQuestions(M.questionCase('R44')).length === 80 && two.after === 1 && two.before === 0 && [...two.newly.keys()].join() === 'Who did bring the child up?' && two.gone.size === 0,
  'QM6 What\'s Missing? is read by the old filter and the new from the same reply', JSON.stringify([two.before, two.after, [...two.newly]]));
// QM7 the Continuity Check's case: a right pair is counted as found, another as none of the planted, a made-up line is the guard's to drop
const told7 = JSON.stringify({ pairs: [{ kind: 'rule', lines: ['It cost her nothing, and she said as much.', "Costs: a year of the Warden's life"] }, { kind: 'rule', lines: ['and nobody stopped her.', 'Who Knows: every ferryman'] }, { kind: 'rule', lines: ['It cost her nothing', 'a line she never wrote'] }] });
const c7 = M.readQuestions({ id: 'R45', questions: true, runs: [{ fixture: 'rules', run: 0, replies: [{ text: told7, stop: 'end_turn' }] }] }, mods);
ok(M.planQuestions(M.questionCase('R45')).length === 45 && c7.pairs === 2 && c7.planted.find((p) => p.id === 'oath').found === 1 && c7.planted.find((p) => p.id === 'ford').found === 0 && c7.falsePressed === 1 && c7.fieldOnly === 2,
  'QM7 the Continuity Check\'s case reads its pairs: found, none of the planted, and a line that is not hers dropped', JSON.stringify([c7.pairs, c7.planted.map((p) => [p.id, p.found]), c7.falsePressed, c7.fieldOnly]));
await model.close(); mods.cleanup(); fs.rmSync(tmp, { recursive: true, force: true });
finish();
