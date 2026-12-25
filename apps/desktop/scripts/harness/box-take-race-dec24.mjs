// BOX-TAKE SAYS YES ONCE (FIX; NOMAD's find, Fable Dec 24 5:18): `box-take.mjs take` asked whether the grant file was there, then removed it and wrote its own, so two lanes in one second both held the PC.
// Browserless: it opens no browser, takes no box turn and never touches the real grant - HOME/USERPROFILE point at a temp dir for every run.
//   R1  a second take that asked before the first had written (its "is it there?" answered no, by a preload) is refused, and the grant stays the first lane's
//   R2  twelve takes started together: one is granted, eleven are told who holds it
//   R3  release, then take: granted as before
//   Run: node apps/desktop/scripts/harness/box-take-race-dec24.mjs
import { mkdtempSync, writeFileSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import os from 'node:os';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const TAKE = path.join(here, '..', 'box-take.mjs');
const checks = [];
const ok = (name, pass, detail = '') => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${detail}]`}`); };
const tmp = mkdtempSync(path.join(os.tmpdir(), 'ws-take-'));
const env = { ...process.env, HOME: tmp, USERPROFILE: tmp };
delete env.NODE_OPTIONS;
const grant = path.join(tmp, '.wrizo', 'box-turn.json');
const lane = () => { try { return JSON.parse(readFileSync(grant, 'utf8')).lane; } catch { return null; } };
const take = (args, pre = []) => spawnSync(process.execPath, [...pre, TAKE, ...args], { env, encoding: 'utf8' });

// R1 - the other lane's "is the file there?" is answered before the first one writes: the preload answers no for the grant file
const blind = path.join(tmp, 'blind.cjs');
writeFileSync(blind, "const fs = require('fs'); const real = fs.existsSync; fs.existsSync = (p) => (String(p).endsWith('box-turn.json') ? false : real(p)); require('module').syncBuiltinESMExports();\n", 'utf8');
const first = take(['take', 'lane-a', 'token-a-dec24']);
const second = take(['take', 'lane-b', 'token-b-dec24'], ['--require', blind]);
ok('R1 a second take that did not see the file is refused, and the grant stays the first lane\'s', first.status === 0 && second.status === 1 && /HELD/.test(second.stdout) && lane() === 'lane-a', JSON.stringify([first.status, second.status, second.stdout.trim().slice(0, 120), lane()]));

// R2 - started together
rmSync(grant, { force: true });
const all = await Promise.all(Array.from({ length: 12 }, (_, i) => new Promise((done) => { const p = spawn(process.execPath, [TAKE, 'take', `lane-${i}`, `token-${i}-dec24`], { env }); let out = ''; p.stdout.on('data', (d) => { out += d; }); p.on('close', (status) => done({ status, out, i })); })));
const got = all.filter((r) => r.status === 0), held = all.filter((r) => r.status === 1 && /HELD/.test(r.out));
ok('R2 twelve takes started together: one is granted, eleven are told it is held', got.length === 1 && held.length === 11 && lane() === `lane-${got[0]?.i}`, JSON.stringify([got.length, held.length, lane()]));

// R3
const released = take(['release', `token-${got[0]?.i}-dec24`]);
const again = take(['take', 'lane-z', 'token-z-dec24']);
ok('R3 released, then taken again: granted', released.status === 0 && again.status === 0 && lane() === 'lane-z' && existsSync(grant), JSON.stringify([released.status, again.status, lane()]));

rmSync(tmp, { recursive: true, force: true });
const pass = checks.every(Boolean);
console.log(pass ? `\nBOX-TAKE-RACE VERIFY: PASS (${checks.length} checks)` : `\nBOX-TAKE-RACE VERIFY: FAIL - ${checks.filter((c) => !c).length}/${checks.length} failed`);
process.exit(pass ? 0 : 1);
