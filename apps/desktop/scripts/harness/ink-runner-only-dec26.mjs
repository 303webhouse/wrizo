// TEMPORARY, NOT FOR MERGE (INK, Dec 26): the PC is another lane's turn and CHAT 1's after it, so the wording guard and the names table of Faces are run on a runner. Browserless.
//   R1  c13-standing is green on this head
//   R2  the Faces names table is written; it is printed to be committed on ink/faces
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), SCRIPTS = path.dirname(HERE);
const run = (args) => spawnSync(process.execPath, args, { cwd: SCRIPTS, encoding: 'utf8', maxBuffer: 1 << 26, env: { ...process.env, WS_CI_RUNNER: '1' } });
const a = run(['c13/c13-standing.mjs']);
console.log(`${a.stdout}${a.stderr}`.split(/\r?\n/).filter((l) => !/^\s*(PASS|SAME)\b/.test(l)).join('\n'));
console.log(`${a.status === 0 ? 'PASS' : 'FAIL'}  R1: c13-standing is green`);
const b = run(['harness/faces-frozen-dec26.mjs', '--freeze']);
console.log(b.stdout + b.stderr);
const table = path.join(HERE, 'faces-frozen-dec26.json');
const good = b.status === 0 && fs.existsSync(table);
if (good) console.log(`TABLE>>>${JSON.stringify(JSON.parse(fs.readFileSync(table, 'utf8')))}<<<TABLE`);
console.log(`${good ? 'PASS' : 'FAIL'}  R2: the names table is written`);
const fails = (a.status === 0 ? 0 : 1) + (good ? 0 : 1);
console.log(fails ? `\nINK-RUNNER-ONLY VERIFY: FAIL - ${fails}/2 failed` : '\nINK-RUNNER-ONLY VERIFY: PASS (2 checks)');
process.exit(fails ? 1 : 0);
