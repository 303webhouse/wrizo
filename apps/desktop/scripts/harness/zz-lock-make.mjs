// TRUST temp (never joined): the lock brought up to date on a hosted machine; the new lock lands in the run's artifact.
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..', '..', '..');
const out = path.join(process.env.RUNNER_TEMP || root, 'suite', 'zz-lock');
mkdirSync(out, { recursive: true });
const want = { 'body-parser': '2.4.0', qs: '6.16.1', 'proxy-addr': '2.0.8', 'react-router': '7.18.5', 'react-router-dom': '7.18.5' };
const run = (c, a) => { const r = spawnSync(c, a, { cwd: root, encoding: 'utf8' }); console.log(`$ ${c} ${a.join(' ')} -> ${r.status}`); console.log(String(r.stdout || '').slice(-3000)); console.log(String(r.stderr || '').slice(-1500)); return r.status === 0; };

const pj = path.join(root, 'package.json');
const was = readFileSync(pj, 'utf8');
const j = JSON.parse(was);
j.pnpm = { ...(j.pnpm || {}), overrides: { ...((j.pnpm || {}).overrides || {}), ...want } };
writeFileSync(pj, JSON.stringify(j, null, 2) + '\n');
let ok = run('pnpm', ['install', '--lockfile-only', '--no-frozen-lockfile']);
writeFileSync(pj, was);   // the ranges in package.json already allow these; only the lock changes
ok = run('pnpm', ['install', '--lockfile-only', '--no-frozen-lockfile']) && ok;
run('git', ['diff', '--stat']);
run('git', ['diff', 'pnpm-lock.yaml']);
const lock = readFileSync(path.join(root, 'pnpm-lock.yaml'), 'utf8');
writeFileSync(path.join(out, 'pnpm-lock.yaml'), lock);
const missing = Object.entries(want).filter(([n, v]) => !lock.includes(`\n  ${n}@${v}`)).map(([n, v]) => `${n}@${v}`);
console.log(ok && !missing.length ? 'ZZ-LOCK VERIFY: PASS (1 checks)' : `ZZ-LOCK VERIFY: FAIL - 1/1 ${missing.join(' ')}`);
process.exit(ok && !missing.length ? 0 : 1);
