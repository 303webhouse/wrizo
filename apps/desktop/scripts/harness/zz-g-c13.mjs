// PRESETS-B scratch, hosted: the two source checks that live beside the harness folder
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const APP = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const run = (args) => { const r = spawnSync(process.execPath, args, { cwd: APP, encoding: 'utf8', env: { ...process.env, WS_CI_RUNNER: '1' } }); console.log((r.stdout || '') + (r.stderr || '')); return r.status === 0; };
const a = run(['scripts/c13/c13-standing.mjs']);
const b = run(['scripts/c13/c13-10c-lexicon.mjs', '--base', '01ae2fbc', '--gone', 'docs/cleanup/c13-11-lexicon.txt,docs/cleanup/c13-12b-lexicon.txt,docs/cleanup/c13-12a-lexicon.txt,docs/cleanup/c13-gone-dec5.txt']);
console.log(`ZZ-G-C13 VERIFY: ${a && b ? 'PASS - 2/2' : `FAIL - standing ${a}, lexicon ${b}`}`);
process.exitCode = a && b ? 0 : 1;
