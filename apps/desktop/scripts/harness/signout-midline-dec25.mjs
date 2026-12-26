// SIGN OUT IN THE MIDDLE OF A LINE (TRUST's walk; Fable, Dec 25, 1:38 pm). The walk saw a half sentence that was not on the server after Log Out; this file asks it alone, on the real server and a
// real database, and says at each step where the words are: on the Page, on this computer, on the server. A hosted runner only.
//
//   M1  she types half a sentence with Settings open and presses Log Out at once: the words are on the server when she is signed out
//   M2  the same with Settings opened after the sentence
// SUCCESSOR (Fable, Dec 25, 4:36 pm, TRUST's find 3: "once the change is saved, the question goes and what she pressed is done: she is signed out. No new word."). The old lines, verbatim:
//> //   M3  no network: she types and presses Log Out, is asked, and the network comes back while she reads: the words are on the server before she answers
//> //   M4  ...and if she then presses "Sign out and lose 1 change", the words are still on the server
//> //   M5  the walk's own path: asked with no network, network back, "Stay signed in", another sentence, Log Out at once: both sentences are on the server
//   M3  no network: she is asked; the network comes back; the question goes, she is signed out, and the words are on the server
//   M5  asked with no network, she stays; the network comes back; another sentence, Log Out at once: both are on the server
//   M6  while the network is still away the question stands and she stays signed in
import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const NAME = 'SIGNOUT-MIDLINE-DEC25 VERIFY';
const say = (s) => process.stdout.write(s + '\n');
if (process.env.WS_CI_RUNNER !== '1' || process.platform !== 'linux') {
  say('Not a hosted runner: there is no Postgres here to start.');
  say(`\n${NAME}: PASS (0 checks: skipped off a hosted runner)`);
  process.exit(0);
}
Object.assign(process.env, { WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');
const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '..', '..', '..', '..');
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'signout-midline-dec25');
fs.mkdirSync(FRAMES, { recursive: true });
const serverRequire = createRequire(path.join(ROOT, 'apps', 'server', 'package.json'));
const { Client } = serverRequire('pg');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); say(`${pass ? 'PASS' : 'FAIL'} ${name}${pass || !detail ? '' : '  ' + J(detail).slice(0, 700)}`); };
const saw = (tag, what) => say(`SAW ${tag}  ${(typeof what === 'string' ? what : J(what)).slice(0, 700)}`);
const die = (why) => { say(`\n${NAME}: FAIL - ${why}`); process.exit(1); };

const run = (cmd, args, opts = {}) => spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024, ...opts });
let started = run('sudo', ['-n', 'systemctl', 'start', 'postgresql']);
if (started.status !== 0) started = run('sudo', ['-n', 'service', 'postgresql', 'start']);
let ready = false;
for (let i = 0; i < 30 && !ready; i += 1) { ready = run('sudo', ['-n', '-u', 'postgres', 'psql', '-tAc', 'select 1']).status === 0; if (!ready) run('sleep', ['1']); }
if (!ready) die("the runner's Postgres did not come up");
const PW = 'throwaway-runner-only';
const setup = run('sudo', ['-n', '-u', 'postgres', 'psql', '-v', 'ON_ERROR_STOP=1', '-c', 'drop database if exists midline', '-c', 'drop role if exists midline', '-c', `create role midline login password '${PW}'`, '-c', 'create database midline owner midline']);
if (setup.status !== 0) die('could not make the throwaway role and database');
const built = run('pnpm', ['--filter', '@writer-studio/server', 'build'], { cwd: ROOT });
if (built.status !== 0) die('the server did not build');
const DATABASE_URL = `postgres://midline:${PW}@127.0.0.1:5432/midline`;
const PORT = 3921, ORIGIN = `http://127.0.0.1:${PORT}`, INVITE = 'ci-check-invite', PASS = 'ci-check-pass-1';
const env = { ...process.env, DATABASE_URL, SESSION_SECRET: 'ci-check-only', PORT: String(PORT), INVITE_CODES: INVITE };
delete env.NODE_ENV;
const server = spawn(process.execPath, [path.join(ROOT, 'apps', 'server', 'dist', 'index.js')], { env, cwd: ROOT, stdio: ['ignore', 'ignore', 'ignore'] });
let up = false;
for (let i = 0; i < 150 && !up; i += 1) { try { up = (await fetch(`${ORIGIN}/healthz`)).ok; } catch { /* not yet */ } if (!up) await sleep(200); }
if (!up) die('the server did not answer');
const db = new Client({ connectionString: DATABASE_URL });
await db.connect();
const holds = async (email, marker) => (await db.query('select count(*)::int as n from journal_entries e join users u on u.id = e.user_id where u.email = $1 and e.text like $2', [email, `%${marker}%`])).rows[0].n;
const onServer = async (email, marker, limit = 30000) => { const t0 = Date.now(); for (;;) { const n = await holds(email, marker); if (n > 0 || Date.now() - t0 > limit) return { n, ms: Date.now() - t0 }; await sleep(1000); } };

let nth = 0;
const ONLY = ['M1', 'M2', 'M3', 'M5', 'M6'];
for (const [label, theme] of [['arbor', 'plateau'], ['flux', 'flux']]) {
  for (const scene of ONLY) {
    const email = `mid-${label}-${scene}-${Date.now()}-${(nth += 1)}@example.test`.toLowerCase();
    const marker = `ZZ${scene}${label.toUpperCase()}`;
    const tag = `[${label}]`;
    try {
      const made = await fetch(`${ORIGIN}/auth/register`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: J({ email, password: PASS, name: 'mid', code: INVITE, adult: true }) });
      if (!made.ok) { ok(`${tag} ${scene} an account`, false, made.status); continue; }
      await withHarness(async (app) => {
        const ev = (js) => app.evalJs(js);
        const wait = (expr, what, timeout = 20000) => app.waitFor(expr, { label: what, timeout }).then(() => true, () => false);
        const reach = (sel, text) => `(() => { const e = [...document.querySelectorAll(${J(sel)})].find((x) => x.getClientRects().length && (${text ? `x.textContent.trim() === ${J(text)}` : 'true'})); if (!e || e.disabled) return null; e.scrollIntoView({ block: 'center' });
          const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, t = document.elementFromPoint(x, y); return t && (t === e || e.contains(t)) ? { x, y } : null; })()`;
        const press = async (sel, pause = 600, text) => { if (!(await ev(`!!(${reach(sel, text)})`))) { await app.mouseMove(600, 400); await app.mouseMove(700, 360); await sleep(700); } if (!(await wait(`!!(${reach(sel, text)})`, sel, 9000))) { saw('cannot reach', `${sel} ${text || ''}`); return false; }
          const p = await ev(reach(sel, text)); await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(30); await app.mouseUp(p.x, p.y); await sleep(pause); return true; };
        const pressOut = async (pause) => { await ev("(async () => { const e = [...document.querySelectorAll('.wz-set-account button')].find((x) => /^(sign|log) out$/i.test(x.textContent.trim())); if (!e) return false; e.setAttribute('data-walk-out', ''); return true; })()"); return press('[data-walk-out]', pause); };
        const net = (off) => app.cdp('Network.emulateNetworkConditions', { offline: off, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
        const snap = async (n) => { try { fs.writeFileSync(path.join(FRAMES, `${label}-${scene}-${n}.png`), Buffer.from(await app.screenshot(), 'base64')); } catch { /* no picture */ } };
        const where = () => ev(`({ page: (document.querySelector('.forward-only-editor')?.innerText || '').includes(${J(marker)}), here: (localStorage.getItem('writer-studio-journal-entries') || '').includes(${J(marker)}), signedIn: null })`);
        const openSettings = async () => { if (!(await ev("!!document.querySelector('[data-account-fold]')"))) await press('[data-reorg-rail] [data-category="settings"]', 1000);
          if (await ev("document.querySelector('[data-account-fold]')?.getAttribute('aria-expanded') !== 'true'")) await press('[data-account-fold]', 700); };

        await app.cdp('Network.enable', {});
        await app.emulateDpr(1, 1366, 768);
        await app.goto('/');
        await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-first-run-complete', '1'); true");
        await ev(`fetch('/auth/login', { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: ${J(J({ email, password: PASS }))} }).then((r) => r.status)`);
        await app.reload();
        await wait("!document.querySelector('.wz-splash')", 'splash', 30000); await sleep(1500);
        await wait('!!window.wrizoCreateJournalPage && !!window.wrizoTheme', 'the app', 20000);
        await ev(`window.wrizoTheme.set(${J(theme)}); null`); await sleep(1200);
        const id = await ev("window.wrizoCreateJournalPage({ text: 'A Page that is already hers.', origin: 'loose', source: 'page' }).id");
        await ev(`location.hash = '#/page/${id}'; null`); await sleep(2000);
        await wait("!!document.querySelector('.forward-only-editor')", 'the Page', 15000);
        if (await ev("!!document.querySelector('.reorg-top .desk-mode-tab[data-mode-key=\"draft\"]')")) await press('.reorg-top .desk-mode-tab[data-mode-key="draft"]', 1500);
        const up0 = await onServer(email, 'already hers');
        saw(`${tag} ${scene} the Page is on the server`, up0);
        if (!up0.n) { ok(`${tag} ${scene} this check can see the server at all (her earlier Page is there)`, false, up0); return; }
        const type = async () => { await ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const r = document.createRange(); r.selectNodeContents(e); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()"); await app.type(` ${marker} half a sentence and`); };

        if (scene === 'M1' || scene === 'M2') {
          if (scene === 'M1') { await openSettings(); await type(); } else { await type(); await openSettings(); }
          saw(`${tag} ${scene} after typing`, await where());
          const t0 = Date.now();
          const pressed = await pressOut(50);
          saw(`${tag} ${scene} Log Out pressed after ms`, { pressed, ms: Date.now() - t0 });
          await snap('after-press');
          const out = await wait("fetch('/auth/me', { credentials: 'include' }).then((r) => r.status === 401)", 'signed out', 3000).catch(() => false);
          await sleep(8000);
          const me = await ev("fetch('/auth/me', { credentials: 'include' }).then((r) => r.status)");
          const s = await onServer(email, marker);
          saw(`${tag} ${scene} then`, { me, out, server: s, asked: await ev("[...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Stay signed in')?.parentElement.innerText.replace(/\\s+/g, ' ') ?? null"), here: await where() });
          await snap('end');
          ok(`${tag} ${scene} half a sentence, then Log Out at once: the words are on the server when she is signed out`, pressed && me === 401 && s.n > 0, { pressed, me, s });
        } else if (scene === 'M3') {
          await net(true); await ev("window.dispatchEvent(new Event('offline')); null");
          await type(); await openSettings();
          saw(`${tag} M3 after typing, no network`, await where());
          await pressOut(4000);
          const q = () => ev("[...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Stay signed in')?.parentElement.innerText.replace(/\\s+/g, ' ') ?? null");
          saw(`${tag} M3 asked`, await q());
          await net(false); await ev("window.dispatchEvent(new Event('online')); null");
          const s = await onServer(email, marker, 45000);
          // (asked every two seconds: every /auth route stands under one limiter of twenty asks a minute)
          let gone = false;
          for (let i = 0; i < 12 && !gone; i += 1) { await sleep(2500); gone = (await ev("fetch('/auth/me', { credentials: 'include' }).then((r) => r.status)")) === 401; }
          await sleep(1500);
          const left = { server: s, gone, asked: await q(), here: await where() };
          saw(`${tag} M3 network back`, left);
          await snap('after-network');
          // SUCCESSOR (Fable, Dec 25, 4:36 pm): the question goes and she is signed out. The old lines, verbatim:
          //> const s = await onServer(email, marker, 45000);
          //> saw(`${tag} M3 network back`, { server: s, asked: await q() });
          //> await snap('question-after-network');
          //> ok(`${tag} M3 no network, then back while she reads the question: the words are on the server before she answers`, s.n > 0, s);
          //> const lose = await ev("[...document.querySelectorAll('button')].find((b) => /^Sign out and lose/.test(b.textContent.trim()))?.textContent.trim() ?? null");
          //> if (lose) { await press('button', 6000, lose); const me = await ev("fetch('/auth/me', { credentials: 'include' }).then((r) => r.status)"); const s2 = await onServer(email, marker, 30000);
          //> ok(`${tag} M4 ...and after "${lose}" the words are still on the server`, s2.n > 0, { me, s2 }); }
          //> else saw(`${tag} M4`, 'no question to answer');
          ok(`${tag} M3 no network, then back while she reads the question: the question goes, she is signed out, and the words are on the server`, s.n > 0 && gone && left.asked === null, left);
        } else if (scene === 'M6') {
          await net(true); await ev("window.dispatchEvent(new Event('offline')); null");
          await type(); await openSettings(); await pressOut(4000); await sleep(25000);
          const still = { asked: await ev("[...document.querySelectorAll('button')].some((b) => b.textContent.trim() === 'Stay signed in')"), locked: await ev("!!localStorage.getItem('wz.signedOutHere')") };
          await net(false);
          ok(`${tag} M6 while the network is still away the question stands and she stays signed in`, still.asked && !still.locked, still);
        } else {
          await openSettings();
          await net(true); await ev("window.dispatchEvent(new Event('offline')); null");
          await type();
          await pressOut(4000);
          // SUCCESSOR: she answers while the network is still away (once it is back the question goes by itself). The old lines, verbatim:
          //> await net(false); await ev("window.dispatchEvent(new Event('online')); null"); await sleep(25000);
          //> await press('button', 900, 'Stay signed in');
          await press('button', 900, 'Stay signed in');
          await net(false); await ev("window.dispatchEvent(new Event('online')); null"); await sleep(3000);
          await openSettings();
          const second = `${marker}SECOND`;
          await ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const r = document.createRange(); r.selectNodeContents(e); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()");
          await app.type(` ${second} another half and`);
          saw(`${tag} M5 after the second sentence`, { page: await ev(`(document.querySelector('.forward-only-editor')?.innerText || '').includes(${J(second)})`), here: await ev(`(localStorage.getItem('writer-studio-journal-entries') || '').includes(${J(second)})`) });
          const pressed = await pressOut(50);
          await sleep(9000);
          const me = await ev("fetch('/auth/me', { credentials: 'include' }).then((r) => r.status)");
          const s1 = await onServer(email, marker), s2 = await onServer(email, second);
          saw(`${tag} M5 then`, { pressed, me, first: s1, second: s2, asked: await ev("[...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Stay signed in')?.parentElement.innerText.replace(/\\s+/g, ' ') ?? null") });
          await snap('end');
          ok(`${tag} M5 asked, stayed, wrote on, Log Out at once: both sentences are on the server`, pressed && s1.n > 0 && s2.n > 0, { me, s1, s2 });
        }
      }, { targetUrl: ORIGIN, room: 'night' });
    } catch (e) { ok(`${tag} ${scene} ran to its end`, false, String((e && e.message) || e).slice(0, 300)); }
  }
}

await db.end().catch(() => {});
server.kill('SIGKILL');
const failed = checks.filter((c) => !c.pass).length;
say(failed ? `\n${NAME}: FAIL - ${failed}/${checks.length} failed` : `\n${NAME}: PASS (${checks.length} checks)`);
process.exit(failed ? 1 : 0);
