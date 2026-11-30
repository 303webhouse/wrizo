// TUTOR-B — THE TUTOR ASKS FOR THE MODEL BY THE NAME THE PROVIDER LISTS NOW (Fable, Nov 28, 11:08 am, Q7).
// DeepSeek's pricing page (read Nov 28, 2026): "Use deepseek-flash as the model name"; deepseek-v4-flash is a retired name, still accepted and served by the same model.
// BROWSERLESS, NO KEY, NO BOX TURN: the real env.ts and the real /tutor/chat route against a stand-in model on localhost.
//   MN1 with no TUTOR_MODEL set, the server's model is deepseek-flash
//   MN2 the route sends that name to the model, and names it back to the app for the session meter
//   MN3 the meter can price it: the provider's peak rates (0.30 in, 1.20 out, per million)
//   MN4 the old name is still priced, at the same rates, for a deploy whose settings still name it
//   MN5 TUTOR_MODEL still wins over the default
//   MN6 the live test set asks for the same name unless told otherwise
//   MN7 .env.example names it
// Run (from apps/desktop): node scripts/harness/tutor-model-name.mjs
import fs from 'node:fs';
import path from 'node:path';
import { SERVER, loadServer, findHandler, callRoute, svRequire } from '../../../server/scripts/tutor-eval/load-server.mjs';
import { startStandInModel } from '../../../server/scripts/tutor-eval/stand-in-model.mjs';
import { makeClients } from '../../../server/scripts/tutor-eval/live.mjs';

let fails = 0; let checks = 0;
const ok = (cond, msg, detail = '') => { checks += 1; console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}${detail ? `  [${String(detail).slice(0, 300)}]` : ''}`); if (!cond) fails += 1; };

const NAME = 'deepseek-flash';
const model = await startStandInModel();
process.env.TUTOR_API_KEY = 'harness-key-not-real';
process.env.TUTOR_BASE_URL = `http://127.0.0.1:${model.port}`;
process.env.SESSION_SECRET = 'harness-secret';
process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgres://unused/unused';
delete process.env.TUTOR_MODEL;
delete process.env.TUTOR_DISABLED;

const s = loadServer();
ok(s.load('env.ts').env.tutorModel === NAME, 'MN1 with no TUTOR_MODEL set, the model is deepseek-flash', s.load('env.ts').env.tutorModel);

model.say('Which line carries the turn?');
const res = await callRoute(findHandler(s.load('tutor.ts').tutorRouter, '/tutor/chat'), { messages: [{ role: 'writer', text: 'Where does this drag?' }] });
ok(model.requests[0]?.model === NAME && res.body?.model === NAME, 'MN2 the route sends deepseek-flash and names it back to the app', `${model.requests[0]?.model} / ${res.body?.model}`);

// the cost table is the desktop's own file (no imports), turned into JS with the server's TypeScript
const ts = svRequire('typescript');
const tableSrc = fs.readFileSync(path.join(SERVER, '..', 'desktop', 'src', 'store', 'tutorCostEstimates.ts'), 'utf8');
const table = { exports: {} };
new Function('exports', 'module', ts.transpileModule(tableSrc, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText)(table.exports, table);
const price = (name) => table.exports.estimateTurnCostUSD(name, 1_000_000, 1_000_000);
const near = (v, want) => typeof v === 'number' && Math.abs(v - want) < 1e-9;
ok(near(price(NAME), 1.5), 'MN3 deepseek-flash is priced at 0.30 in and 1.20 out per million', String(price(NAME)));
ok(near(price('deepseek-v4-flash'), 1.5), 'MN4 the old name is still priced, at the same rates', String(price('deepseek-v4-flash')));

process.env.TUTOR_MODEL = 'a-model-of-the-deploy';
const over = loadServer({ files: ['env.ts'] });
ok(over.load('env.ts').env.tutorModel === 'a-model-of-the-deploy', 'MN5 TUTOR_MODEL still wins over the default', over.load('env.ts').env.tutorModel);

ok(makeClients({}).replyModel === NAME, 'MN6 the live test set asks for deepseek-flash unless told otherwise', makeClients({}).replyModel);
ok(/^# TUTOR_MODEL=deepseek-flash\r?$/m.test(fs.readFileSync(path.join(SERVER, '.env.example'), 'utf8')), 'MN7 .env.example names deepseek-flash');

s.cleanup(); over.cleanup(); await model.close();
console.log(fails === 0 ? `\nTUTOR-MODEL-NAME VERIFY: PASS (${checks} checks)` : `\nTUTOR-MODEL-NAME VERIFY: FAIL - ${fails}/${checks} failed`);
process.exit(fails === 0 ? 0 : 1);
