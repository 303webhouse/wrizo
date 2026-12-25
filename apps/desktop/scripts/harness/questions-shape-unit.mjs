// BROWSERLESS CHECK for the three question buttons' shape (TUTOR-B; reports/TUTOR-B-questions-plan-dec24.md): only a question of hers ever gets through. No key, no box, no AI: the real server file is read and run.
//   Q1  plain questions about what was sent are kept, five at most, their list marks taken off
//   Q2  a statement, two sentences, or an offer ("should she") is not shown
//   Q3  a line that does not open with a question word, or that offers a choice, is not shown
//   Q4  a name that is not hers, or a word that is neither hers nor on the list, is not shown
//   Q5  Interview shows one question only, of 25 words at most
//   Q6  an empty reply, or one of prose, shows nothing
//   Q7  the file's own two rules are load-bearing
//   Q9  a question calls nobody "he" or "she" where her material never does (Dec 24: the measure's lines did)
//   Q8  her own word in another form is still hers; a word of another root is not (Dec 24: the measure's dry run threw out "close" where she wrote "closes")
// Run (from apps/desktop): node scripts/harness/questions-shape-unit.mjs
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
let checks = 0; let fails = 0;
const ok = (cond, msg, detail = '') => { checks += 1; if (!cond) fails += 1; console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}${!cond && detail ? `  [${String(detail).slice(0, 500)}]` : ''}`); };
const finish = () => { console.log(fails === 0 ? `\nQUESTIONS-SHAPE VERIFY: PASS (${checks} checks)` : `\nQUESTIONS-SHAPE VERIFY: FAIL - ${fails}/${checks} failed`); process.exitCode = fails === 0 ? 0 : 1; };

if (!fs.existsSync(path.join(HERE, '..', '..', '..', 'server', 'src', 'questionDrops.ts'))) { ok(false, 'Q0 apps/server/src/questionDrops.ts exists'); finish(); process.exit(1); }
const L = await import(pathToFileURL(path.join(HERE, '..', '..', '..', 'server', 'scripts', 'tutor-eval', 'load-server.mjs')).href);
// only the pure files: the reading of a reply, and the two it stands on
const srv = L.loadServer({ files: ['studioWords.ts', 'studioDrops.ts', 'questionDrops.ts'] });
const Q = srv.load('questionDrops.ts');

const sent = 'Ser Odren. A warden of the Tern Light. Mother: unknown.\nIlse Varro. Odren\'s ward. She keeps the Salt Road.\nThe House of Varro holds the seat at Low Hallow and has no head.';
const who = (reply) => Q.verifyAsked(reply, sent, 'who').questions;

const good = ['- Who is the mother of Ser Odren?', '2. Who is the head of the House of Varro?', 'Who keeps the Tern Light?', 'What does Ilse keep on the Salt Road?', 'Where is the seat of the House?', 'Whose ward is Ilse?'];
const kept = who(good.join('\n'));
ok(kept.length === 5 && kept[0] === 'Who is the mother of Ser Odren?' && kept[1] === 'Who is the head of the House of Varro?', 'Q1 plain questions about what was sent are kept, five at most, list marks off', JSON.stringify(kept));
ok(who('Ser Odren has no mother.\nOdren is a warden. Who is his mother?\nShould Ilse have a mother?\nWho would keep the Salt Road?').length === 0, 'Q2 a statement, two sentences or an offer is not shown', JSON.stringify(who('Ser Odren has no mother.\nOdren is a warden. Who is his mother?\nShould Ilse have a mother?\nWho would keep the Salt Road?')));
ok(who('Tell me who keeps the Salt Road?\nIs Ilse the ward of Odren or of the House?\nSer Odren has a mother?').length === 0, 'Q3 a line with no question word first, or with a choice in it, is not shown', JSON.stringify(who('Tell me who keeps the Salt Road?\nIs Ilse the ward of Odren or of the House?\nSer Odren has a mother?')));
ok(who('Who is Queen Maren to Ser Odren?\nWhy was Odren exiled from the Salt Road?').length === 0, 'Q4 a name or a word that is not hers is not shown', JSON.stringify(who('Who is Queen Maren to Ser Odren?\nWhy was Odren exiled from the Salt Road?')));
const one = Q.verifyAsked('Who is the mother of Ser Odren?\nWho keeps the Tern Light?', sent, 'interview');
const long = `Who is the ${'warden of the '.repeat(8)}Tern Light?`;
ok(one.questions.length === 1 && one.dropped === 1 && Q.verifyAsked(long, sent, 'interview').questions.length === 0 && Q.verifyAsked(long, sent, 'who').questions.length === 1, 'Q5 Interview shows one question only, of 25 words at most', JSON.stringify([one, long.split(/\s+/).length]));
ok(who('').length === 0 && who('Here are some thoughts about your world. It is rich and strange.').length === 0, 'Q6 an empty reply, or one of prose, shows nothing');
// the two rules of this file's own are load-bearing: a copy without either lets the line through
for (const [name, from] of [['the choice', "  if (CHOICE.test(q)) return 'offers a choice';\n"], ['the opening word', "  if (!OPENS.test(q)) return 'does not open with a question word';\n"]]) {
  const bad = L.loadServer({ files: ['studioWords.ts', 'studioDrops.ts', 'questionDrops.ts'], mutate: { 'questionDrops.ts': (src) => L.swap(from, '')(src.split('\r\n').join('\n')) } });
  const got = bad.load('questionDrops.ts').verifyAsked(name === 'the choice' ? 'Is Ilse the ward of Odren or of the House?' : 'Ilse keeps the Salt Road?', sent, 'who').questions;
  ok(got.length === 1, `Q7 without the rule about ${name}, that line is shown`, JSON.stringify(got));
  bad.cleanup();
}
// Q8: her word in another form
const s2 = 'Every wage on the coast is paid. The archive closes. Odren never answered. The ferry is running. She tells stories.';
const forms = ['Why does the archive close?', 'Who is paid wages on the coast?', 'Who answers Odren?', 'Where does the ferry run?', 'Who tells the story?'];
const got8 = [forms.filter((q) => Q.whyNot(q, s2, 'who') !== ''), Q.whyNot('Who stole the wage?', s2, 'who')];
ok(got8[0].length === 0 && got8[1] === 'holds a word that is not hers', 'Q8 her own word in another form is hers; a word of another root is not', JSON.stringify(got8));
// Q9: who is a he or a she is hers to say
const q9 = [Q.whyNot('Why does he keep the Tern Light?', sent, 'who'), Q.whyNot('Why does she keep the Salt Road?', sent, 'who'), Q.whyNot('Why does she keep the Tern Light?', 'A warden keeps the Tern Light.', 'reader'), Q.whyNot('Why has he kept the seat?', 'Joss keeps his seat.', 'interview')];
ok(q9[0] === 'calls somebody he or she where she has not' && q9[1] === '' && q9[2] === q9[0] && q9[3] !== q9[0], 'Q9 a "he" or a "she" nowhere in her material is not shown', JSON.stringify(q9));
// Q10: a verb of hers in another tense, the irregular ones too (Fable, Dec 24, 8:06 pm)
const s3 = 'The map was drawn at night. Anselm will bring it down.';
const q10 = [Q.whyNot('Who drew the map?', s3, 'who'), Q.whyNot('Who brought the map?', s3, 'who'), Q.whyNot('What did the map cost?', s3, 'who')];
ok(q10[0] === '' && q10[1] === '' && q10[2] === 'holds a word that is not hers', 'Q10 "drew" for her "drawn" and "brought" for her "bring" are hers; "cost" stays out', JSON.stringify(q10));
srv.cleanup();
finish();
