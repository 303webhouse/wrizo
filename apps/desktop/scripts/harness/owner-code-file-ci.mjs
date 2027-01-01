// TRUST: the file Nick double-clicks to make the dashboard's secret (ops/owner-door/make-owner-code.html; Fable, Dec 15, 2:33 pm, condition 1: "the secret-maker file makes no network request of any kind: every library inside the file, no fonts or scripts fetched from anywhere").
// The file's own script is run here as it stands, and its square code is read back by zbar, a real scanner, on a hosted runner. Off a hosted runner it does nothing and says so.
//   gh workflow run harness.yml --ref ci/actions-harness -f ref=<branch> -f files=owner-code-file-ci.mjs -f leg=default -f shards=1
import { spawnSync } from 'node:child_process';
import { createHmac } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const say = (s) => process.stdout.write(s + '\n');
if (process.env.WS_CI_RUNNER !== '1' || process.platform !== 'linux') {
  say('Not a hosted runner (WS_CI_RUNNER is not 1, or not Linux): there is no scanner here, so nothing is checked.');
  say('\nOWNER-CODE-FILE-CI VERIFY: PASS (0 checks: skipped off a hosted runner)');
  process.exit(0);
}
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; say(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 500)}`}`); };
const done = () => { say(`\nOWNER-CODE-FILE-CI VERIFY: ${fails ? `FAIL - ${fails}/${count}` : `PASS (${count} checks)`}`); process.exit(fails ? 1 : 0); };

const url = new URL('../../../../ops/owner-door/make-owner-code.html', import.meta.url);
if (!fs.existsSync(url)) { ok('S0 the file exists (ops/owner-door/make-owner-code.html)', false, 'no such file yet'); done(); }
const html = fs.readFileSync(url, 'utf8');
ok('S0 the file exists (ops/owner-door/make-owner-code.html)', true);

const csp = /<meta http-equiv="Content-Security-Policy" content="([^"]+)">/.exec(html)?.[1] ?? '';
ok('S1 the browser itself is told to allow no request of any kind: default-src none, and nothing widens it but the file\'s own inline script and style', csp === "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'", csp);
const reaches = [/\bsrc\s*=/i, /\bhref\s*=/i, /url\(/i, /@import/i, /\bfetch\s*\(/, /XMLHttpRequest/, /WebSocket/, /EventSource/, /sendBeacon/, /\bimport\s*[({]/, /https?:\/\//i, /<iframe/i, /<form/i, /<link/i, /location\s*=/, /window\.open/].filter((re) => re.test(html)).map(String);
ok('S2 and nothing in it could ask for one: no address, no source, no link, no form, no way of fetching', reaches.length === 0, reaches);
ok('S3 it keeps nothing: no storage of any kind, no cookie', !/localStorage|sessionStorage|indexedDB|document\.cookie/.test(html), 0);

const script = /<script>([\s\S]*?)<\/script>/.exec(html)?.[1] ?? '';
let api = null;
try { api = new Function(`${script}\nreturn { newSecret, uriFor, qrMatrix };`)(); } catch (e) { ok('S4 the file\'s script runs', false, String(e).slice(0, 300)); done(); }
ok('S4 the file\'s script runs', !!api);
const { webcrypto } = await import('node:crypto');
const secrets = Array.from({ length: 40 }, () => api.newSecret((a) => webcrypto.getRandomValues(a)));
ok('S5 a secret is 32 letters and digits of the standard alphabet (160 bits), and forty of them are forty different ones', secrets.every((s) => /^[A-Z2-7]{32}$/.test(s)) && new Set(secrets).size === 40, secrets.slice(0, 2).map((s) => s.length));
const fixed = api.newSecret((a) => { a.set(Buffer.from('12345678901234567890')); return a; });
ok('S6 the letters are the standard spelling of the random bytes (a published example)', fixed === 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ', fixed);

const apt = spawnSync('bash', ['-c', 'command -v zbarimg || (sudo -n apt-get update -qq && sudo -n apt-get install -y -qq zbar-tools >/dev/null && command -v zbarimg)'], { encoding: 'utf8' });
ok('S7 a scanner is available on this runner', apt.status === 0, String(apt.stderr).slice(0, 300));
if (apt.status !== 0) done();
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'owner-code-'));
const misread = [];
for (let i = 0; i < 25; i += 1) {
  const uri = api.uriFor(secrets[i]);
  const m = api.qrMatrix(uri);
  const scale = 6, quiet = 4, n = (m.length + quiet * 2) * scale;
  const px = Buffer.alloc(n * n, 255);
  for (let y = 0; y < m.length; y += 1) for (let x = 0; x < m.length; x += 1) if (m[y][x]) for (let dy = 0; dy < scale; dy += 1) px.fill(0, ((y + quiet) * scale + dy) * n + (x + quiet) * scale, ((y + quiet) * scale + dy) * n + (x + quiet + 1) * scale);
  const file = path.join(dir, `q${i}.pgm`);
  fs.writeFileSync(file, Buffer.concat([Buffer.from(`P5\n${n} ${n}\n255\n`), px]));
  const r = spawnSync('zbarimg', ['--raw', '-q', file], { encoding: 'utf8' });
  if (String(r.stdout).trim() !== uri) misread.push(i);
}
ok('S8 a real scanner reads the square code back, exactly, for 25 different secrets', misread.length === 0, misread);
ok('S9 what it reads is what an authenticator app expects', api.uriFor(fixed) === 'otpauth://totp/Wrizo:owner?secret=GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ&issuer=Wrizo', api.uriFor(fixed));
done();
