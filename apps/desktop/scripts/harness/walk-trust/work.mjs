// SOMEONE AT WORK, ON TWO MACHINES AT ONCE (TRUST's second walk; Fable, Dec 25, 5:31 pm): "A memo from New, a table, a colleague's Word file with changes in it, the laptop shut in the middle of a sentence
// and the desktop opened. Machina." One writer, from an empty account on the real server and a real database, no reload between places. Two browsers, each its own device. It is a walk, not a check: it says
// what it saw (SAW lines), takes a picture at each place, and marks only what no writer may lose. Not run by itself (a subfolder); walk-trust-work-dec25.mjs runs it. A hosted runner only.
import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const say = (s) => process.stdout.write(s + '\n');

// a Word file with a colleague's changes in it: one stored zip, made here
function docxWithChanges() {
  const p = (inner) => `<w:p>${inner}</w:p>`;
  const r = (t) => `<w:r><w:t xml:space="preserve">${t}</w:t></w:r>`;
  const ins = (t) => `<w:ins w:id="1" w:author="Dana" w:date="2026-12-20T10:00:00Z">${r(t)}</w:ins>`;
  const del = (t) => `<w:del w:id="2" w:author="Dana" w:date="2026-12-20T10:00:00Z"><w:r><w:delText xml:space="preserve">${t}</w:delText></w:r></w:del>`;
  const body = p(`<w:pPr><w:pStyle w:val="Heading1"/></w:pPr>${r('Ferry schedule, winter')}`)
    + p(r('The first boat leaves at ') + del('six') + ins('half past six') + r(' on weekdays.'))
    + p(r('Weekend sailings stay as they were.') + ins(' DANAADDED the Sunday late boat is cut.'))
    + p(del('DANACUT this whole line goes.'))
    + p(r('Tickets are sold on board.'));
  const files = [
    ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'],
    ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
    ['word/document.xml', `<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}</w:body></w:document>`],
  ];
  const locals = [], centrals = [];
  let at = 0;
  for (const [name, text] of files) {
    const data = Buffer.from(text, 'utf8'), n = Buffer.from(name), crc = zlib.crc32(data);
    const local = Buffer.alloc(30); local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt32LE(crc, 14); local.writeUInt32LE(data.length, 18); local.writeUInt32LE(data.length, 22); local.writeUInt16LE(n.length, 26);
    const central = Buffer.alloc(46); central.writeUInt32LE(0x02014b50, 0); central.writeUInt16LE(20, 4); central.writeUInt16LE(20, 6); central.writeUInt32LE(crc, 16); central.writeUInt32LE(data.length, 20); central.writeUInt32LE(data.length, 24); central.writeUInt16LE(n.length, 28); central.writeUInt32LE(at, 42);
    locals.push(local, n, data); centrals.push(central, n); at += 30 + n.length + data.length;
  }
  const dir = Buffer.concat(centrals), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10); end.writeUInt32LE(dir.length, 12); end.writeUInt32LE(at, 16);
  return Buffer.concat([...locals, dir, end]);
}

export async function walkWork(NAME) {
  if (process.env.WS_CI_RUNNER !== '1' || process.platform !== 'linux') {
    say('Not a hosted runner: there is no Postgres here to start, so nothing is walked.');
    say(`\n${NAME}: PASS (0 checks: skipped off a hosted runner)`);
    process.exit(0);
  }
  Object.assign(process.env, { WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
  const { withHarness } = await import('../../runtime-verify.mjs');
  const here = path.dirname(fileURLToPath(import.meta.url));
  const ROOT = path.resolve(here, '..', '..', '..', '..', '..');
  const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'walk-trust-work');
  fs.mkdirSync(FRAMES, { recursive: true });
  const WORD = path.join(FRAMES, 'colleague-changes.docx');
  fs.writeFileSync(WORD, docxWithChanges());
  const serverRequire = createRequire(path.join(ROOT, 'apps', 'server', 'package.json'));
  const { Client } = serverRequire('pg');
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const J = (v) => JSON.stringify(v);
  const checks = [];
  const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); say(`${pass ? 'PASS' : 'FAIL'} ${name}${pass || !detail ? '' : '  ' + String(typeof detail === 'string' ? detail : J(detail)).slice(0, 700)}`); };
  const saw = (tag, what) => say(`SAW ${tag}  ${String(typeof what === 'string' ? what : J(what)).slice(0, 900)}`);
  const die = (why) => { say(`\n${NAME}: FAIL - ${why}`); process.exit(1); };
  const run = (cmd, args, opts = {}) => spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024, ...opts });
  let started = run('sudo', ['-n', 'systemctl', 'start', 'postgresql']);
  if (started.status !== 0) started = run('sudo', ['-n', 'service', 'postgresql', 'start']);
  let ready = false;
  for (let i = 0; i < 30 && !ready; i += 1) { ready = run('sudo', ['-n', '-u', 'postgres', 'psql', '-tAc', 'select 1']).status === 0; if (!ready) run('sleep', ['1']); }
  if (!ready) die("the runner's Postgres did not come up");
  const PW = 'throwaway-runner-only';
  const setup = run('sudo', ['-n', '-u', 'postgres', 'psql', '-v', 'ON_ERROR_STOP=1', '-c', 'drop database if exists walk_work', '-c', 'drop role if exists walk_work', '-c', `create role walk_work login password '${PW}'`, '-c', 'create database walk_work owner walk_work']);
  if (setup.status !== 0) die('could not make the throwaway role and database');
  const built = run('pnpm', ['--filter', '@writer-studio/server', 'build'], { cwd: ROOT });
  if (built.status !== 0) die('the server did not build');
  const DATABASE_URL = `postgres://walk_work:${PW}@127.0.0.1:5432/walk_work`;
  const PORT = 3923, ORIGIN = `http://127.0.0.1:${PORT}`, INVITE = 'ci-check-invite', PASS = 'ci-check-pass-1';
  const env = { ...process.env, DATABASE_URL, SESSION_SECRET: 'ci-check-only', PORT: String(PORT), INVITE_CODES: INVITE };
  delete env.NODE_ENV;
  const server = spawn(process.execPath, [path.join(ROOT, 'apps', 'server', 'dist', 'index.js')], { env, cwd: ROOT, stdio: ['ignore', 'ignore', 'ignore'] });
  let up = false;
  for (let i = 0; i < 150 && !up; i += 1) { try { up = (await fetch(`${ORIGIN}/healthz`)).ok; } catch { /* not yet */ } if (!up) await sleep(200); }
  if (!up) die('the server did not answer');
  const db = new Client({ connectionString: DATABASE_URL });
  await db.connect();
  const email = `walk-work-${Date.now()}@example.test`;
  const rows = async (marker) => (await db.query('select e.id, e.text, e.deleted_at from journal_entries e join users u on u.id = e.user_id where u.email = $1 and e.text like $2', [email, `%${marker}%`])).rows;
  const onServer = async (marker, limit = 45000) => { const t0 = Date.now(); for (;;) { const n = (await rows(marker)).length; if (n > 0 || Date.now() - t0 > limit) return { n, ms: Date.now() - t0 }; await sleep(1000); } };

  const hands = (app, device) => {
    const ev = (js) => app.evalJs(js);
    const wait = (expr, what, timeout = 20000) => app.waitFor(expr, { label: what, timeout }).then(() => true, () => false);
    const reach = (sel, text) => `(() => { const all = [...document.querySelectorAll(${J(sel)})].filter((x) => x.getClientRects().length && (${text === undefined ? 'true' : `x.textContent.trim().toLowerCase() === ${J(String(text).toLowerCase())}`}));
      const e = all[0]; if (!e || e.disabled) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(), s = getComputedStyle(e), x = r.left + r.width / 2, y = r.top + r.height / 2, t = document.elementFromPoint(x, y);
      return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && t && (t === e || e.contains(t)) ? { x, y } : null; })()`;
    const press = async (sel, pause = 700, text) => {
      if (!(await ev(`!!(${reach(sel, text)})`))) { await app.mouseMove(600, 400); await app.mouseMove(700, 360); await sleep(700); }
      if (!(await wait(`!!(${reach(sel, text)})`, `${sel} ${text ?? ''}`, 9000))) { saw(`${device} cannot reach`, `${sel} ${text ?? ''}`); return false; }
      const p = await ev(reach(sel, text)); await app.mouseMove(p.x - 20, p.y - 12); await app.mouseMove(p.x, p.y); await sleep(350); await app.mouseDown(p.x, p.y); await sleep(30); await app.mouseUp(p.x, p.y); await sleep(pause); return true;
    };
    const snap = async (n) => { try { fs.writeFileSync(path.join(FRAMES, `${device}-${n}.png`), Buffer.from(await app.screenshot(), 'base64')); } catch { saw('no picture', n); } };
    const LIVE = "[...document.querySelectorAll('.forward-only-editor')].find((e) => !e.closest('.wz-letter-measure'))";
    const words = () => ev(`(${LIVE})?.innerText ?? null`);
    const buttons = () => ev("[...document.querySelectorAll('button')].filter((b) => b.getClientRects().length && b.textContent.trim()).map((b) => b.textContent.trim().replace(/\\s+/g, ' ')).slice(0, 40)");
    const caretEnd = () => ev("(() => { const e = [...document.querySelectorAll('.forward-only-editor')].find((x) => !x.closest('.wz-letter-measure')); if (!e) return false; e.focus(); const r = document.createRange(); r.selectNodeContents(e); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()");
    const toDraft = async () => { if (await ev("!!document.querySelector('.reorg-top .desk-mode-tab[data-mode-key=\"draft\"]')")) await press('.reorg-top .desk-mode-tab[data-mode-key="draft"]', 1200); };
    const key = async (k, code, vk, modifiers = 0) => { await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers }); };
    return { app, ev, wait, press, snap, words, buttons, caretEnd, toDraft, key };
  };
  const step = async (name, body) => { say(`\n--- ${name}`); try { await body(); } catch (e) { saw('STEP BROKE ' + name, String((e && e.message) || e).slice(0, 300)); } };

  await withHarness(async (deskApp) => {
    const desk = hands(deskApp, 'desktop');
    await withHarness(async (lapApp) => {
      const lap = hands(lapApp, 'laptop');
      await lapApp.emulateDpr(1, 1366, 768);
      await lapApp.goto('/');
      await lap.ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold', '50'); true");
      await lapApp.reload(); await lap.wait("!document.querySelector('.wz-splash')", 'splash', 30000); await sleep(900);
      let memo = '';

      await step('an empty account, on the laptop', async () => {
        await lap.press('.wz-arrival-write', 2500);
        await lap.wait("!!document.querySelector('.wz-intake .forward-only-editor')", 'the first-time Page', 20000);
        await lap.ev("document.querySelector('.wz-intake .forward-only-editor')?.focus(); null");
        await lapApp.type(Array.from({ length: 101 }, (_, i) => 'work' + (i + 1)).join(' ') + ' ');
        await sleep(1500);
        await lap.press('.wz-intake-pick', 1500);
        await lap.press('.wz-tile[data-tile="machina"]', 2000);
        await lap.press('.wz-popout input[type="text"]', 100); await lapApp.type('Worker');
        await lap.press('.wz-popout input[type="email"]', 100); await lapApp.type(email);
        await lap.press('.wz-popout input[type="password"]', 100); await lapApp.type(PASS);
        if (await lap.ev("document.querySelectorAll('.wz-popout .wz-fieldcol input').length > 3")) { await lap.press('.wz-popout .wz-fieldcol input:nth-child(4)', 100); await lapApp.type(INVITE); }
        await lap.press('.wz-adult-box', 100);
        await lap.press('.wz-popout button[type="submit"]', 4000);
        await lap.ev("window.wrizoTheme && window.wrizoTheme.set('machina'); null"); await sleep(1200);
        saw('laptop signed in', await lap.ev("fetch('/auth/me', { credentials: 'include' }).then((r) => r.status)"));
      });

      await step('a memo from New', async () => {
        await lap.ev("location.hash = '#/journal'; null"); await sleep(1500);
        await lap.press('[data-reorg-rail] [data-category="reorg-docs"]', 1400);
        await lap.press('[data-new="window"]', 1400);
        await lap.snap('01-new');
        saw('New shows', await lap.ev("(document.querySelector('[data-new-window]')?.innerText || '').replace(/\\s+/g, ' ').slice(0, 300)"));
        await lap.press('[data-new-every]', 900);
        await lap.press('[data-new-search]', 200); await lapApp.type('memo'); await sleep(900);
        saw('New, asked for memo', await lap.ev("[...document.querySelectorAll('[data-new-preset]')].filter((b) => b.getClientRects().length).map((b) => b.textContent.trim())"));
        await lap.press('[data-new-preset="memo"]', 1500);
        if (await lap.ev("!!document.querySelector('[data-new-window]')")) { saw('New asks more', await lap.buttons()); await lap.snap('01b-new-asks'); }
        await lap.wait("!!document.querySelector('.forward-only-editor')", 'the memo', 15000); await sleep(1500);
        memo = await lap.ev('location.hash');
        await lap.snap('02-memo');
        saw('the memo opens on', { hash: memo, words: await lap.words(), says: await lap.ev("(document.querySelector('.reorg-top')?.innerText || '').replace(/\\s+/g, ' ').slice(0, 200)") });
        await lap.toDraft(); await lap.caretEnd();
        await lapApp.type('MEMOTOP To: Dana. From: Worker. About the winter ferry.'); await sleep(1200);
        saw('the memo, typed', await lap.words());
      });

      await step('a table in the memo', async () => {
        await lap.key('Enter', 'Enter', 13); await sleep(300);
        if (await lap.ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') !== 'true'")) await lap.press('.wz-sliver-grip', 900);
        saw('the front menu has', await lap.ev("[...document.querySelectorAll('[id^=\"wz-sliver-tab-\"]')].map((e) => e.id.replace('wz-sliver-tab-', '') + ':' + e.textContent.trim())"));
        if (await lap.ev("!!document.querySelector('#wz-sliver-tab-figures')")) await lap.press('#wz-sliver-tab-figures', 900);
        await lap.snap('03-figures');
        await lap.press('[data-figure-make="table"]', 1500);
        await lap.snap('04-table-made');
        saw('after Table', { focus: await lap.ev("document.activeElement ? document.activeElement.tagName + ' ' + String(document.activeElement.className).slice(0, 80) : null"), words: await lap.words() });
        for (const cell of ['Route', 'First boat', 'North', '8:15', 'CELLSOUTH', '9:40']) { await lapApp.type(cell); await sleep(150); await lap.key('Tab', 'Tab', 9); await sleep(350); }
        await sleep(900);
        await lap.snap('05-table-typed');
        saw('the table, typed', await lap.words());
        await lap.toDraft(); await lap.caretEnd(); await lapApp.type(' AFTERTABLE the crossing takes forty minutes.'); await sleep(1500);
        saw('typed after the table', await lap.words());
        saw('the table in her words', (await onServer('CELLSOUTH', 30000)));
      });

      await step("a colleague's Word file with changes in it", async () => {
        await lap.ev("location.hash = '#/import'; null"); await sleep(1800);
        saw('Import shows', await lap.ev("document.body.innerText.replace(/\\s+/g, ' ').slice(0, 300)"));
        saw('Import buttons', await lap.buttons());
        await lap.snap('06-import');
        if (await lap.ev("document.body.innerText.includes('Which project?')")) { await lap.press('button', 1500, 'My Project'); saw('Import, after the project', await lap.ev("document.body.innerText.replace(/\\s+/g, ' ').slice(0, 300)")); saw('its buttons', await lap.buttons()); await lap.snap('06b-import-step'); }
        await lapApp.cdp('DOM.enable', {});
        const doc = await lapApp.cdp('DOM.getDocument', { depth: 1 });
        const found = await lapApp.cdp('DOM.querySelector', { nodeId: doc.root.nodeId, selector: '[data-import-file-input]' });
        if (!found.nodeId) { saw('no file chooser', await lap.buttons()); return; }
        await lapApp.cdp('DOM.setFileInputFiles', { files: [WORD], nodeId: found.nodeId });
        await sleep(3000);
        await lap.snap('07-import-chosen');
        saw('after choosing', await lap.ev("document.body.innerText.replace(/\\s+/g, ' ').slice(0, 500)"));
        saw('buttons then', await lap.buttons());
      });

      await step('the Word file, brought in', async () => {
        for (const sel of ['[data-import-go]', '[data-import-make]', '.import-draft .btn-primary', '[data-import-create]']) { if (await lap.ev(`!!document.querySelector(${J(sel)})`)) { await lap.press(sel, 3000); break; } }
        const t = await lap.ev("(() => { const b = [...document.querySelectorAll('button')].find((x) => x.getClientRects().length && /^(import|bring|add|make)/i.test(x.textContent.trim()) && !x.disabled); if (!b) return null; b.setAttribute('data-walk-go', ''); return b.textContent.trim(); })()");
        if (t) { saw('pressing', t); await lap.press('[data-walk-go]', 3500); }
        await lap.snap('08-imported');
        saw('after bringing in', { hash: await lap.ev('location.hash'), words: await lap.words(), says: await lap.ev("document.body.innerText.replace(/\\s+/g, ' ').slice(0, 500)") });
        const came = await onServer('DANAADDED', 30000);
        saw("Dana's added words on the server", came);
        saw("Dana's cut words on the server", (await rows('DANACUT')).length);
      });

      await step('the laptop is shut in the middle of a sentence', async () => {
        await lap.ev(`location.hash = ${J(memo)}; null`); await sleep(2000);
        await lap.wait("!!document.querySelector('.forward-only-editor')", 'the memo again', 15000);
        await lap.toDraft(); await lap.caretEnd();
        await lapApp.type(' HALFSENTENCE the harbor board meets Thursday and we should');
        await sleep(400);
        await lap.ev("Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); null");
        const t0 = Date.now();
        const sent = await onServer('HALFSENTENCE', 8000);
        saw('shut: on the server within 8 s of the lid', { sent, ms: Date.now() - t0 });
        await lapApp.cdp('Page.setWebLifecycleState', { state: 'frozen' });
      });

      await step('the desktop is opened', async () => {
        await deskApp.emulateDpr(1, 2560, 1250);
        await deskApp.goto('/');
        await desk.ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-first-run-complete', '1'); true");
        await deskApp.reload(); await desk.wait("!document.querySelector('.wz-splash')", 'splash', 30000); await sleep(900);
        await desk.press('.wz-arrival-signin', 900);
        const S = '.wz-popout[data-popout="signin"]';
        await desk.press(`${S} input[name="email"]`, 100); await deskApp.type(email);
        await desk.press(`${S} input[name="password"]`, 100); await deskApp.type(PASS);
        await desk.press(`${S} button[type="submit"]`, 5000);
        await desk.snap('09-signed-in');
        saw('the desktop, signed in, stands at', { hash: await desk.ev('location.hash'), says: await desk.ev("document.body.innerText.replace(/\\s+/g, ' ').slice(0, 300)") });
        await desk.ev(`location.hash = ${J(memo)}; null`); await sleep(2500);
        await desk.wait("!!document.querySelector('.forward-only-editor')", 'the memo on the desktop', 20000); await sleep(2000);
        await desk.snap('10-memo-on-desktop');
        saw('the memo on the desktop', await desk.words());
        await desk.toDraft(); await desk.caretEnd();
        await deskApp.type(' DESKSIDE We agreed it on Tuesday.'); await sleep(1500);
        saw('the desktop added', await onServer('DESKSIDE', 40000));
      });

      await step('the laptop is opened again', async () => {
        await lapApp.cdp('Page.setWebLifecycleState', { state: 'active' });
        await lap.ev("Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' }); Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('online')); window.dispatchEvent(new Event('focus')); null");
        await sleep(30000);
        await lap.snap('11-laptop-again');
        await desk.snap('12-desktop-then');
        const mine = await lap.words(), theirs = await desk.words();
        const both = await rows('HALFSENTENCE');
        saw('30 s after', { laptop: mine, desktop: theirs, server: both.map((r) => r.text.slice(0, 600)) });
        const all = [...(await rows('HALFSENTENCE')), ...(await rows('DESKSIDE'))].map((r) => r.text).join('\n');
        ok('the laptop shut mid-sentence and the desktop opened: the half sentence and what was added on the desktop are both on the server', all.includes('HALFSENTENCE') && all.includes('DESKSIDE'), all.slice(0, 500));
        ok('the laptop, opened again, shows both', !!mine && mine.includes('HALFSENTENCE') && mine.includes('DESKSIDE'), mine);
      });

      await step('both at once', async () => {
        await lap.ev(`location.hash = ${J(memo)}; null`); await desk.ev(`location.hash = ${J(memo)}; null`); await sleep(2000);
        await lap.toDraft(); await desk.toDraft(); await lap.caretEnd(); await desk.caretEnd();
        await lapApp.type(' LAPTOPLINE typed here.'); await deskApp.type(' DESKLINE typed there.');
        await sleep(50000);
        await lap.snap('13-laptop-both'); await desk.snap('14-desktop-both');
        const mine = await lap.words(), theirs = await desk.words();
        const srv = (await db.query('select e.text from journal_entries e join users u on u.id = e.user_id where u.email = $1 and e.deleted_at is null', [email])).rows.map((r) => r.text).join('\n');
        saw('both typed, 50 s after', { laptop: mine, desktop: theirs });
        ok('typed on both at once: nothing is lost on the server', srv.includes('LAPTOPLINE') && srv.includes('DESKLINE'), { l: srv.includes('LAPTOPLINE'), d: srv.includes('DESKLINE') });
        ok('typed on both at once: each machine shows both', !!mine && !!theirs && [mine, theirs].every((x) => x.includes('LAPTOPLINE') && x.includes('DESKLINE')), { mine, theirs });
      });
    }, { targetUrl: ORIGIN, room: 'night' });
  }, { targetUrl: ORIGIN, room: 'night' });

  await db.end().catch(() => {});
  server.kill('SIGKILL');
  const failed = checks.filter((c) => !c.pass).length;
  say(failed ? `\n${NAME}: FAIL - ${failed}/${checks.length} failed` : `\n${NAME}: PASS (${checks.length} checks)`);
  process.exit(failed ? 1 : 0);
}
